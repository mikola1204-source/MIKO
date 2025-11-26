import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import AttendancePanel from './components/AttendancePanel';
import PayrollView from './components/PayrollView';
import KPIView from './components/KPIView';
import SmartAssistant from './components/SmartAssistant';
import { MOCK_EMPLOYEES, Employee, Attendance } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State acting as database
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [attendance, setAttendance] = useState<Attendance[]>([]);

  // Initialize some mock attendance data on first load for visualization
  useEffect(() => {
    const today = new Date();
    const mockAtt: Attendance[] = [];
    
    // Create 5 days of history for existing employees
    for (let i = 0; i < 5; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        
        employees.forEach(emp => {
            // Randomize arrival slightly
            const isLate = Math.random() > 0.8;
            const checkIn = isLate ? '08:15' : '06:55';
            const checkOut = '17:00';
            
            mockAtt.push({
                id: Math.random().toString(36),
                employeeId: emp.id,
                date: dateStr,
                checkIn,
                checkOut,
                statusIn: isLate ? 'Terlambat' : 'Tepat Waktu',
                statusOut: 'Normal',
                isAlpha: false
            });
        });
    }
    setAttendance(mockAtt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard employees={employees} attendance={attendance} />;
      case 'employees':
        return <EmployeeList employees={employees} setEmployees={setEmployees} />;
      case 'attendance':
        return <AttendancePanel employees={employees} attendance={attendance} setAttendance={setAttendance} />;
      case 'payroll':
        return <PayrollView employees={employees} attendance={attendance} />;
      case 'kpi':
        return <KPIView employees={employees} attendance={attendance} />;
      case 'ai':
        return <SmartAssistant employees={employees} attendance={attendance} />;
      default:
        return <Dashboard employees={employees} attendance={attendance} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;