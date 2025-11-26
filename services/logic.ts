import { Employee, Attendance, SalarySlip, Position, EmployeeType, ShiftType } from '../types';

export const generateEmployeeId = (lastNo: number): string => {
  return `EMP-${String(lastNo + 1).padStart(3, '0')}`;
};

export const calculateDaysWorked = (startDate: string): number => {
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
};

export const getBaseSalary = (position: Position, type: EmployeeType): number => {
  if (position === Position.STAFF_LAUNDRY) {
    return type === EmployeeType.TETAP ? 1200000 : 1000000;
  } else { // SPV
    return type === EmployeeType.TETAP ? 2500000 : 1800000;
  }
};

export const getShiftHours = (shift: ShiftType): { start: number, end: number } => {
  switch (shift) {
    case ShiftType.PAGI: return { start: 7, end: 16 };
    case ShiftType.SORE: return { start: 15, end: 23 };
    case ShiftType.FULL_TIME: return { start: 7, end: 17 };
    default: return { start: 9, end: 17 };
  }
};

export const analyzeAttendance = (
  checkInTime: string, // HH:mm
  checkOutTime: string, // HH:mm
  shift: ShiftType
): { statusIn: 'Tepat Waktu' | 'Terlambat', statusOut: 'Normal' | 'Lembur' | 'Pulang Cepat' } => {
  const { start, end } = getShiftHours(shift);
  
  const [inHour, inMin] = checkInTime.split(':').map(Number);
  const [outHour, outMin] = checkOutTime.split(':').map(Number);
  
  // Late logic: If arrived after start hour (tolerance 0 min for strictness based on rules)
  const isLate = (inHour > start) || (inHour === start && inMin > 0);
  
  // Overtime logic: "minimal lewat batas jam kerja 4 jam"
  // If end is 16, checkout must be >= 20 to count as strict overtime bonus based on prompt
  const hoursStayedAfterShift = (outHour + outMin/60) - end;
  const isOvertime = hoursStayedAfterShift >= 4;

  // Early leave logic
  const isEarly = (outHour < end);

  return {
    statusIn: isLate ? 'Terlambat' : 'Tepat Waktu',
    statusOut: isOvertime ? 'Lembur' : (isEarly ? 'Pulang Cepat' : 'Normal')
  };
};

export const calculateSlip = (employee: Employee, attendances: Attendance[], currentMonth: number, currentYear: number): SalarySlip => {
  // Filter attendance for specific month
  const monthlyAttendance = attendances.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const baseSalary = getBaseSalary(employee.position, employee.type);
  
  // Tenure Incentive: 500 * days since joined
  const daysWorkedTotal = calculateDaysWorked(employee.startDate);
  const tenureIncentive = daysWorkedTotal * 500;

  // Bonus: 150k if > 365 days
  const yearBonus = daysWorkedTotal > 365 ? 150000 : 0;

  let overtimePay = 0;
  let latePenalty = 0;
  let earlyLeavePenalty = 0;
  let alphaPenalty = 0;

  // Calculate based on attendance log
  monthlyAttendance.forEach(att => {
    if (att.isAlpha) {
      alphaPenalty += (employee.position === Position.SPV_LAUNDRY ? 100000 : 50000);
    } else {
      // Late
      if (att.statusIn === 'Terlambat') {
        latePenalty += (employee.position === Position.SPV_LAUNDRY ? 30000 : 15000);
      }
      // Early
      if (att.statusOut === 'Pulang Cepat') {
        earlyLeavePenalty += (employee.position === Position.SPV_LAUNDRY ? 10000 : 5000);
      }
      // Overtime
      if (att.statusOut === 'Lembur') {
        overtimePay += 20000;
      }
    }
  });

  // Mistakes
  const mistakePenalty = employee.mistakes * (employee.position === Position.SPV_LAUNDRY ? 50000 : 20000);

  const totalIncome = baseSalary + tenureIncentive + overtimePay + yearBonus;
  const totalDeductions = latePenalty + earlyLeavePenalty + mistakePenalty + alphaPenalty + employee.kasbon;

  return {
    employeeId: employee.id,
    employeeName: employee.name,
    position: employee.position,
    period: `${currentMonth + 1}-${currentYear}`,
    baseSalary,
    tenureIncentive,
    overtimePay,
    yearBonus,
    latePenalty,
    earlyLeavePenalty,
    mistakePenalty,
    alphaPenalty,
    kasbonPotongan: employee.kasbon,
    totalIncome,
    totalDeductions,
    netSalary: totalIncome - totalDeductions
  };
};