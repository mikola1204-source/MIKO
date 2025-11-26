import React from 'react';
import { Employee, Attendance } from '../types';
import { Users, Clock, AlertTriangle, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  employees: Employee[];
  attendance: Attendance[];
}

const Dashboard: React.FC<DashboardProps> = ({ employees, attendance }) => {
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter(a => a.date === today);
  
  const presentCount = todayAttendance.filter(a => !a.isAlpha).length;
  const lateCount = todayAttendance.filter(a => a.statusIn === 'Terlambat').length;
  
  // Total Estimated Payroll (Rough calculation for visual)
  const totalBaseSalary = employees.reduce((acc, curr) => {
      // Simplified for dashboard speed
      return acc + (curr.position.includes('SPV') ? 2500000 : 1200000); 
  }, 0);

  const stats = [
    { title: 'Total Karyawan', value: employees.length, icon: Users, color: 'bg-blue-500' },
    { title: 'Hadir Hari Ini', value: `${presentCount}/${employees.length}`, icon: Clock, color: 'bg-green-500' },
    { title: 'Terlambat Hari Ini', value: lateCount, icon: AlertTriangle, color: 'bg-amber-500' },
    { title: 'Est. Gaji Pokok', value: `Rp ${totalBaseSalary.toLocaleString('id-ID')}`, icon: Wallet, color: 'bg-indigo-500' },
  ];

  // Chart Data: Attendance per day (Last 5 days mocked)
  const data = [
    { name: 'Sen', hadir: employees.length - 1, alpha: 1 },
    { name: 'Sel', hadir: employees.length, alpha: 0 },
    { name: 'Rab', hadir: employees.length - 2, alpha: 2 },
    { name: 'Kam', hadir: employees.length, alpha: 0 },
    { name: 'Jum', hadir: presentCount, alpha: employees.length - presentCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
          <p className="text-gray-500">Ringkasan performa dan absensi hari ini.</p>
        </div>
        <div className="px-4 py-2 bg-white rounded-lg shadow text-sm font-medium text-gray-600">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
                </div>
                <div className={`${stat.color} p-3 rounded-lg text-white`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Chart Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Tren Kehadiran Minggu Ini</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                    cursor={{fill: '#f9fafb'}}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="hadir" name="Hadir" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="alpha" name="Tidak Hadir" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-800 mb-4">Aktivitas Terkini</h3>
           <div className="space-y-4">
              {todayAttendance.slice(0, 5).map((att, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${att.statusIn === 'Terlambat' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                          <div>
                              <p className="font-medium text-gray-700 text-sm">{employees.find(e => e.id === att.employeeId)?.name || att.employeeId}</p>
                              <p className="text-xs text-gray-500">Check-in: {att.checkIn}</p>
                          </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${att.statusIn === 'Terlambat' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {att.statusIn}
                      </span>
                  </div>
              ))}
              {todayAttendance.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Belum ada data absensi hari ini.</p>}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;