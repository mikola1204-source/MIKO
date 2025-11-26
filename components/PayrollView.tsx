import React, { useState } from 'react';
import { Employee, Attendance, SalarySlip } from '../types';
import { calculateSlip } from '../services/logic';
import { Printer, DollarSign } from 'lucide-react';

interface PayrollViewProps {
  employees: Employee[];
  attendance: Attendance[];
}

const PayrollView: React.FC<PayrollViewProps> = ({ employees, attendance }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedSlip, setSelectedSlip] = useState<SalarySlip | null>(null);

  const slips = employees.map(emp => calculateSlip(emp, attendance, selectedMonth, selectedYear));

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  if (viewMode === 'detail' && selectedSlip) {
    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold uppercase tracking-widest text-gray-900">Slip Gaji</h1>
                    <p className="text-gray-500 text-sm">Periode: {selectedSlip.period}</p>
                </div>
                <div className="text-right">
                    <h2 className="font-bold text-lg">{selectedSlip.employeeName}</h2>
                    <p className="text-gray-500 text-sm">{selectedSlip.position}</p>
                    <p className="text-xs text-gray-400">{selectedSlip.employeeId}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-6">
                <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Penerimaan</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Gaji Pokok</span> <span className="font-medium">{formatIDR(selectedSlip.baseSalary)}</span></div>
                        <div className="flex justify-between"><span>Tunj. Masa Kerja</span> <span className="font-medium">{formatIDR(selectedSlip.tenureIncentive)}</span></div>
                        <div className="flex justify-between"><span>Uang Lembur</span> <span className="font-medium">{formatIDR(selectedSlip.overtimePay)}</span></div>
                        <div className="flex justify-between"><span>Bonus Tahunan</span> <span className="font-medium">{formatIDR(selectedSlip.yearBonus)}</span></div>
                        <div className="border-t pt-2 flex justify-between font-bold text-green-600">
                            <span>Total Pendapatan</span>
                            <span>{formatIDR(selectedSlip.totalIncome)}</span>
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Potongan</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Keterlambatan</span> <span className="text-red-500">-{formatIDR(selectedSlip.latePenalty)}</span></div>
                        <div className="flex justify-between"><span>Pulang Cepat</span> <span className="text-red-500">-{formatIDR(selectedSlip.earlyLeavePenalty)}</span></div>
                        <div className="flex justify-between"><span>Kesalahan</span> <span className="text-red-500">-{formatIDR(selectedSlip.mistakePenalty)}</span></div>
                        <div className="flex justify-between"><span>Alpa</span> <span className="text-red-500">-{formatIDR(selectedSlip.alphaPenalty)}</span></div>
                        <div className="flex justify-between"><span>Kasbon</span> <span className="text-red-500">-{formatIDR(selectedSlip.kasbonPotongan)}</span></div>
                        <div className="border-t pt-2 flex justify-between font-bold text-red-600">
                            <span>Total Potongan</span>
                            <span>-{formatIDR(selectedSlip.totalDeductions)}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center border border-gray-200">
                <span className="font-bold text-gray-700 text-lg">Gaji Bersih (Take Home Pay)</span>
                <span className="font-bold text-2xl text-blue-700">{formatIDR(selectedSlip.netSalary)}</span>
            </div>

            <div className="mt-8 flex gap-4 no-print">
                <button onClick={() => setViewMode('list')} className="px-4 py-2 border rounded hover:bg-gray-50">Kembali</button>
                <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2">
                    <Printer size={16} /> Cetak Slip
                </button>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold flex items-center gap-2"><DollarSign /> Penggajian</h2>
        <div className="flex gap-2">
            <select className="border rounded-lg p-2 text-sm" value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))}>
                {['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].map((m, i) => (
                    <option key={i} value={i}>{m}</option>
                ))}
            </select>
            <select className="border rounded-lg p-2 text-sm" value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                {[2023, 2024, 2025].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 uppercase text-xs font-semibold text-gray-500">
                <tr>
                    <th className="px-6 py-3">ID & Nama</th>
                    <th className="px-6 py-3">Gaji Pokok</th>
                    <th className="px-6 py-3">Pendapatan Lain</th>
                    <th className="px-6 py-3">Potongan</th>
                    <th className="px-6 py-3">Total Bersih</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {slips.map((slip) => (
                    <tr key={slip.employeeId} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3">
                            <div className="font-medium text-gray-900">{slip.employeeName}</div>
                            <div className="text-xs text-gray-400">{slip.employeeId}</div>
                        </td>
                        <td className="px-6 py-3">{formatIDR(slip.baseSalary)}</td>
                        <td className="px-6 py-3 text-green-600">+{formatIDR(slip.totalIncome - slip.baseSalary)}</td>
                        <td className="px-6 py-3 text-red-500">-{formatIDR(slip.totalDeductions)}</td>
                        <td className="px-6 py-3 font-bold text-gray-800">{formatIDR(slip.netSalary)}</td>
                        <td className="px-6 py-3 text-right">
                            <button 
                                onClick={() => { setSelectedSlip(slip); setViewMode('detail'); }}
                                className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50"
                            >
                                Lihat Detail
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default PayrollView;