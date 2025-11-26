import React, { useState } from 'react';
import { Employee, Attendance } from '../types';
import { analyzeAttendance } from '../services/logic';
import { Clock, CheckCircle } from 'lucide-react';

interface AttendancePanelProps {
  employees: Employee[];
  attendance: Attendance[];
  setAttendance: (att: Attendance[]) => void;
}

const AttendancePanel: React.FC<AttendancePanelProps> = ({ employees, attendance, setAttendance }) => {
  const [selectedEmp, setSelectedEmp] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [isAlpha, setIsAlpha] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === selectedEmp);
    if (!emp) return;

    let statusIn: any = '-';
    let statusOut: any = '-';

    if (!isAlpha) {
        const analysis = analyzeAttendance(checkIn, checkOut, emp.shift);
        statusIn = analysis.statusIn;
        statusOut = analysis.statusOut;
    }

    const newRecord: Attendance = {
      id: Math.random().toString(36).substr(2, 9),
      employeeId: selectedEmp,
      date,
      checkIn: isAlpha ? '-' : checkIn,
      checkOut: isAlpha ? '-' : checkOut,
      statusIn: isAlpha ? 'Terlambat' : statusIn, // Alpha implies missed/bad record logically for deductions later
      statusOut: isAlpha ? 'Normal' : statusOut,
      isAlpha
    };

    // Replace if exists for same day/emp or add new
    const filtered = attendance.filter(a => !(a.employeeId === selectedEmp && a.date === date));
    setAttendance([...filtered, newRecord]);
    
    // Reset partial
    setCheckIn('');
    setCheckOut('');
    setIsAlpha(false);
    alert('Data Absensi Tersimpan!');
  };

  const filteredAttendance = attendance.filter(a => a.date === date);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Input Form */}
      <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="text-blue-500" size={20} />
            Input Absensi
        </h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input type="date" required className="w-full border rounded-lg p-2" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Karyawan</label>
            <select required className="w-full border rounded-lg p-2" value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)}>
                <option value="">Pilih Karyawan</option>
                {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.shift})</option>
                ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2 py-2">
            <input type="checkbox" id="alpha" className="w-4 h-4" checked={isAlpha} onChange={e => setIsAlpha(e.target.checked)} />
            <label htmlFor="alpha" className="text-sm font-medium text-red-600">Tandai sebagai Alpa (Absen)</label>
          </div>

          {!isAlpha && (
            <>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam Datang</label>
                    <input type="time" required={!isAlpha} className="w-full border rounded-lg p-2" value={checkIn} onChange={e => setCheckIn(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam Pulang</label>
                    <input type="time" required={!isAlpha} className="w-full border rounded-lg p-2" value={checkOut} onChange={e => setCheckOut(e.target.value)} />
                </div>
            </>
          )}

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors">
            Simpan Absensi
          </button>
        </form>
      </div>

      {/* Daily Log Table */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold">Log Absensi: {date}</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 uppercase text-xs font-semibold text-gray-500">
                    <tr>
                        <th className="px-4 py-3">Nama</th>
                        <th className="px-4 py-3">Datang</th>
                        <th className="px-4 py-3">Pulang</th>
                        <th className="px-4 py-3">Status Masuk</th>
                        <th className="px-4 py-3">Status Keluar</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredAttendance.map((att) => {
                        const empName = employees.find(e => e.id === att.employeeId)?.name || att.employeeId;
                        return (
                            <tr key={att.id}>
                                <td className="px-4 py-3 font-medium text-gray-900">{empName}</td>
                                <td className="px-4 py-3">{att.isAlpha ? '-' : att.checkIn}</td>
                                <td className="px-4 py-3">{att.isAlpha ? '-' : att.checkOut}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs ${att.statusIn === 'Terlambat' || att.isAlpha ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                        {att.isAlpha ? 'Alpa' : att.statusIn}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs ${att.statusOut === 'Lembur' ? 'bg-indigo-100 text-indigo-700' : (att.statusOut === 'Pulang Cepat' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600')}`}>
                                        {att.statusOut}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                    {filteredAttendance.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-400">Belum ada data untuk tanggal ini.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AttendancePanel;