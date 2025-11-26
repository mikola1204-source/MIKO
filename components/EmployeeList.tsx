import React, { useState } from 'react';
import { Employee, Position, EmployeeType, ShiftType } from '../types';
import { generateEmployeeId } from '../services/logic';
import { Plus, Search, Trash2 } from 'lucide-react';

interface EmployeeListProps {
  employees: Employee[];
  setEmployees: (emps: Employee[]) => void;
}

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, setEmployees }) => {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  
  const initialFormState = {
    name: '',
    position: Position.STAFF_LAUNDRY,
    type: EmployeeType.TETAP,
    shift: ShiftType.PAGI,
    startDate: '',
    dayOff: 'Minggu'
  };

  const [formData, setFormData] = useState(initialFormState);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newNo = employees.length > 0 ? Math.max(...employees.map(e => e.no)) + 1 : 1;
    const newEmployee: Employee = {
      no: newNo,
      id: generateEmployeeId(newNo - 1), // simplified logic
      name: formData.name,
      position: formData.position,
      type: formData.type,
      shift: formData.shift,
      startDate: formData.startDate,
      dayOff: formData.dayOff,
      mistakes: 0,
      kasbon: 0
    };
    setEmployees([...employees, newEmployee]);
    setShowForm(false);
    setFormData(initialFormState);
  };

  const handleDelete = (id: string) => {
    if(confirm('Hapus karyawan ini? Data yang sudah ada mungkin akan error.')) {
        setEmployees(employees.filter(e => e.id !== id));
    }
  };

  const filtered = employees.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.id.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Dataset Karyawan</h2>
        <button 
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors"
        >
          <Plus size={16} /> Tambah Karyawan
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-bold">Form Karyawan Baru</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input required type="text" className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
                    <select className="w-full border rounded-lg p-2" value={formData.position} onChange={e => setFormData({...formData, position: e.target.value as Position})}>
                        {Object.values(Position).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipe</label>
                    <select className="w-full border rounded-lg p-2" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as EmployeeType})}>
                        {Object.values(EmployeeType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
                <select className="w-full border rounded-lg p-2" value={formData.shift} onChange={e => setFormData({...formData, shift: e.target.value as ShiftType})}>
                    {Object.values(ShiftType).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai</label>
                    <input required type="date" className="w-full border rounded-lg p-2" 
                        value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hari Libur</label>
                    <select className="w-full border rounded-lg p-2" value={formData.dayOff} onChange={e => setFormData({...formData, dayOff: e.target.value})}>
                        {['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Search size={18} className="text-gray-400" />
            <input 
                type="text" 
                placeholder="Cari nama atau ID..." 
                className="flex-1 outline-none text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 uppercase text-xs font-semibold text-gray-500">
                <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Nama</th>
                <th className="px-6 py-3">Jabatan & Tipe</th>
                <th className="px-6 py-3">Shift</th>
                <th className="px-6 py-3">Mulai Kerja</th>
                <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">{emp.id}</td>
                    <td className="px-6 py-3">
                        <div className="font-medium text-gray-800">{emp.name}</div>
                        <div className="text-xs text-gray-500">Libur: {emp.dayOff}</div>
                    </td>
                    <td className="px-6 py-3">
                        <div className="text-gray-800">{emp.position}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full border border-blue-100">{emp.type}</span>
                    </td>
                    <td className="px-6 py-3">{emp.shift}</td>
                    <td className="px-6 py-3">{emp.startDate}</td>
                    <td className="px-6 py-3 text-right">
                        <button onClick={() => handleDelete(emp.id)} className="text-red-400 hover:text-red-600 p-1">
                            <Trash2 size={16} />
                        </button>
                    </td>
                </tr>
                ))}
                {filtered.length === 0 && (
                    <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-gray-400">Tidak ada data karyawan ditemukan.</td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeeList;