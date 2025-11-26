import React from 'react';
import { Employee, Attendance } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface KPIViewProps {
  employees: Employee[];
  attendance: Attendance[];
}

const KPIView: React.FC<KPIViewProps> = ({ employees, attendance }) => {
  // 1. Attendance Rate per Employee
  const attendanceData = employees.map(emp => {
    const totalDays = attendance.filter(a => a.employeeId === emp.id).length;
    const lateDays = attendance.filter(a => a.employeeId === emp.id && a.statusIn === 'Terlambat').length;
    const onTimeDays = totalDays - lateDays; // Simplified
    return {
        name: emp.name.split(' ')[0],
        TepatWaktu: onTimeDays,
        Terlambat: lateDays
    };
  });

  // 2. Mistakes Distribution
  const mistakeData = employees.map(emp => ({
    name: emp.name,
    value: emp.mistakes
  })).filter(d => d.value > 0);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-gray-800 mb-6">Key Performance Indicators (KPI)</h2>
       
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Attendance Discipline */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Kedisiplinan Absensi</h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={attendanceData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={80} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="TepatWaktu" name="Tepat Waktu" fill="#10b981" stackId="a" />
                            <Bar dataKey="Terlambat" name="Terlambat" fill="#f43f5e" stackId="a" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Chart 2: Mistakes (Kesalahan) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Distribusi Kesalahan (Mistakes)</h3>
                <div className="h-72 flex items-center justify-center">
                    {mistakeData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={mistakeData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {mistakeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-400">Tidak ada data kesalahan karyawan.</p>
                    )}
                </div>
            </div>
       </div>

       {/* Performance Table */}
       <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
            <div className="p-4 bg-gray-50 border-b border-gray-200">
                <h3 className="font-bold text-gray-700">Rapor Kinerja</h3>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100">
                    <tr>
                        <th className="p-4">Karyawan</th>
                        <th className="p-4 text-center">Kehadiran Total</th>
                        <th className="p-4 text-center">Terlambat</th>
                        <th className="p-4 text-center">Lembur</th>
                        <th className="p-4 text-center">Skor Kinerja</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map(emp => {
                        const logs = attendance.filter(a => a.employeeId === emp.id);
                        const late = logs.filter(a => a.statusIn === 'Terlambat').length;
                        const overtime = logs.filter(a => a.statusOut === 'Lembur').length;
                        // Simple score logic: 100 - (late * 5) - (mistakes * 10) + (overtime * 2)
                        const score = Math.min(100, Math.max(0, 100 - (late * 5) - (emp.mistakes * 10) + (overtime * 2)));
                        
                        let scoreColor = 'text-green-600';
                        if (score < 70) scoreColor = 'text-red-600';
                        else if (score < 85) scoreColor = 'text-yellow-600';

                        return (
                            <tr key={emp.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                <td className="p-4 font-medium">{emp.name}</td>
                                <td className="p-4 text-center">{logs.length} hari</td>
                                <td className="p-4 text-center text-red-500">{late}</td>
                                <td className="p-4 text-center text-blue-500">{overtime}</td>
                                <td className={`p-4 text-center font-bold ${scoreColor} text-lg`}>{score}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
       </div>
    </div>
  );
};

export default KPIView;