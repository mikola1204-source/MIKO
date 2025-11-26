export enum Position {
  STAFF_LAUNDRY = 'Staff Laundry',
  SPV_LAUNDRY = 'SPV Laundry'
}

export enum EmployeeType {
  TETAP = 'Karyawan Tetap',
  TRAINING = 'Karyawan Training'
}

export enum ShiftType {
  PAGI = 'Pagi (07:00 - 16:00)',
  SORE = 'Sore (15:00 - 23:00)',
  FULL_TIME = 'Full Time (07:00 - 17:00)'
}

export interface Employee {
  no: number;
  id: string; // Generated
  name: string;
  position: Position;
  type: EmployeeType;
  shift: ShiftType;
  startDate: string; // YYYY-MM-DD
  dayOff: string;
  mistakes: number; // Counter for 'Kesalahan'
  kasbon: number;
}

export interface Attendance {
  id: string; // uuid
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // HH:mm
  checkOut: string; // HH:mm
  statusIn: 'Tepat Waktu' | 'Terlambat';
  statusOut: 'Normal' | 'Lembur' | 'Pulang Cepat';
  isAlpha: boolean;
}

export interface SalarySlip {
  employeeId: string;
  employeeName: string;
  position: Position;
  period: string; // Month YYYY
  
  // Income
  baseSalary: number;
  tenureIncentive: number; // 500 * total days worked
  overtimePay: number; // 20k per significant overtime
  yearBonus: number; // 150k if > 365 days
  
  // Deductions
  latePenalty: number;
  earlyLeavePenalty: number;
  mistakePenalty: number;
  alphaPenalty: number;
  kasbonPotongan: number;
  
  totalIncome: number;
  totalDeductions: number;
  netSalary: number;
}

// For Mock Data Generation
export const MOCK_EMPLOYEES: Employee[] = [
  {
    no: 1,
    id: 'EMP-001',
    name: 'Budi Santoso',
    position: Position.SPV_LAUNDRY,
    type: EmployeeType.TETAP,
    shift: ShiftType.FULL_TIME,
    startDate: '2022-01-15',
    dayOff: 'Minggu',
    mistakes: 0,
    kasbon: 0
  },
  {
    no: 2,
    id: 'EMP-002',
    name: 'Siti Aminah',
    position: Position.STAFF_LAUNDRY,
    type: EmployeeType.TETAP,
    shift: ShiftType.PAGI,
    startDate: '2023-05-20',
    dayOff: 'Senin',
    mistakes: 1,
    kasbon: 50000
  },
  {
    no: 3,
    id: 'EMP-003',
    name: 'Rudi Hartono',
    position: Position.STAFF_LAUNDRY,
    type: EmployeeType.TRAINING,
    shift: ShiftType.SORE,
    startDate: '2024-02-01',
    dayOff: 'Selasa',
    mistakes: 2,
    kasbon: 0
  }
];

export const MOCK_ATTENDANCE: Attendance[] = [
  // Generated dynamically in service mostly, but initial logic here
];