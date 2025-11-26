import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Employee, Attendance, SalarySlip } from '../types';
import { calculateSlip } from '../services/logic';
import { Bot, Send, Loader2 } from 'lucide-react';

interface SmartAssistantProps {
  employees: Employee[];
  attendance: Attendance[];
}

const SmartAssistant: React.FC<SmartAssistantProps> = ({ employees, attendance }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse('');

    try {
      // Prepare context data
      const slips = employees.map(emp => calculateSlip(emp, attendance, new Date().getMonth(), new Date().getFullYear()));
      
      const contextData = {
        employees: employees.map(e => ({ name: e.name, id: e.id, pos: e.position, type: e.type, mistakes: e.mistakes })),
        attendanceSummary: attendance.slice(-10), // only last 10 for brevity in context
        payrollSummary: slips.map(s => ({ name: s.employeeName, net: s.netSalary, totalDeduction: s.totalDeductions }))
      };

      const systemPrompt = `
        You are an HR Assistant for "SistemAbsensi&SlipGajiKaryawan".
        Here is the current database in JSON:
        ${JSON.stringify(contextData)}
        
        Answer questions about employees, salary, and attendance based ONLY on this data.
        If asking about salary, refer to 'net' in payrollSummary.
        Keep answers concise and helpful. Use Bahasa Indonesia.
      `;

      // NOTE: In a real production app, API keys should be handled via backend proxies.
      // This implementation assumes process.env.API_KEY is available as per instructions.
      const apiKey = process.env.API_KEY;
      
      if (!apiKey) {
        setResponse("API Key Gemini tidak ditemukan. Harap konfigurasi environment variable.");
        setLoading(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemPrompt}\n\nUser Question: ${query}`,
      });

      setResponse(result.text || "Maaf, saya tidak dapat memproses permintaan tersebut.");
    } catch (error) {
      console.error(error);
      setResponse("Terjadi kesalahan saat menghubungi AI. Pastikan API Key valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-[600px] flex flex-col bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-blue-600 p-4 text-white flex items-center gap-2">
            <Bot size={24} />
            <div>
                <h3 className="font-bold">Smart HR Assistant</h3>
                <p className="text-blue-100 text-xs">Tanyakan tentang data karyawan, gaji, atau absensi</p>
            </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
            {response ? (
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {response}
                </div>
            ) : (
                <div className="text-center text-gray-400 mt-20">
                    <Bot size={48} className="mx-auto mb-4 opacity-20" />
                    <p>Halo! Saya siap membantu analisis data HR Anda.</p>
                    <p className="text-sm mt-2">Contoh: "Siapa karyawan dengan gaji tertinggi?" atau "Berapa orang yang terlambat hari ini?"</p>
                </div>
            )}
        </div>

        <div className="p-4 bg-white border-t border-gray-200">
            <form onSubmit={handleAsk} className="flex gap-2">
                <input 
                    type="text" 
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Ketik pertanyaan Anda..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    disabled={loading}
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                </button>
            </form>
        </div>
    </div>
  );
};

export default SmartAssistant;