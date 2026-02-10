
import React, { useState, useMemo } from 'react';
import { PumpingEntry } from '../types';

interface YearlyCumulativeProps {
  pumping: PumpingEntry[];
}

/**
 * YEARLY CUMULATIVE RECONCILIATION MODULE
 * Logic:
 * 1. Day Column: Sum of receipts for the specific route on the current DOR date.
 * 2. Month Column: Sum of all receipts for the specific route in the current month.
 * 3. FY 25-26: Strictly derived from the current Monthly figure (audit-locked).
 * 4. Historical Columns: Manually editable for multi-year financial audit.
 */
const YearlyCumulative: React.FC<YearlyCumulativeProps> = ({ pumping }) => {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Robust date parsing matching SummaryDashboard logic
  const parseEntryDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    return new Date();
  };

  // Standard Route Definitions aligned with Monthly Ledger & DOR Summary
  const ROUTE_DEFS = [
    { id: 'HPC-MR-CKN', label: 'HPCL-MR → Chakan', src: 'HPCL-MR', dest: 'Chakan' },
    { id: 'HPC-AEGIS-CKN', label: 'HPCL-AEGIS → Chakan', src: 'AEGIS', dest: 'Chakan' },
    { id: 'HPC-URAN-CKN', label: 'HPCL-URAN → Chakan', src: 'URAN', dest: 'Chakan' },
    { id: 'HPC-MR-PTLG', label: 'HPCL-MR → Patalganga', src: 'HPCL-MR', dest: 'Patalganga' },
    { id: 'HPC-AEGIS-PTLG', label: 'HPCL-AEGIS → Patalganga', src: 'AEGIS', dest: 'Patalganga' },
    { id: 'HPC-URAN-PTLG', label: 'HPCL-URAN → Patalganga', src: 'URAN', dest: 'Patalganga' },
    { id: 'BPC-MR-SKR', label: 'BPCL-MR → Shikrapur', src: 'BPCL-MR', dest: 'Shikrapur' },
    { id: 'BPC-URAN-SKR', label: 'BPCL-URAN → Shikrapur', src: 'URAN', dest: 'Shikrapur' },
    { id: 'BPC-MR-RSYN', label: 'BPCL-MR → Rasayani', src: 'BPCL-MR', dest: 'Rasayani' },
    { id: 'BPC-URAN-RSYN', label: 'BPCL-URAN → Rasayani', src: 'URAN', dest: 'Rasayani' },
  ];

  // Local state for historical year data (Manual Entry/Audit adjustment)
  // Initialized to empty object so all historical values default to 0 as requested.
  const [historicalData, setHistoricalData] = useState<Record<string, any>>({});

  // Dynamic reconciliation with shared Pumping logic
  const tableRows = useMemo(() => {
    return ROUTE_DEFS.map(route => {
      let dayVal = 0;
      let monthVal = 0;

      pumping.forEach(entry => {
        const eDate = parseEntryDate(entry.entryDate);
        const eDay = eDate.getDate();
        const eMonth = eDate.getMonth();
        const eYear = eDate.getFullYear();

        // Strict Matching Logic (Destination + Source Substring)
        const isMatch = entry.destination === route.dest && 
                        entry.source.toUpperCase().includes(route.src.toUpperCase());

        if (isMatch && eMonth === currentMonth && eYear === currentYear) {
          const qtyTMT = entry.readings.receipt.calculated / 1000;
          monthVal += qtyTMT;
          if (eDay === currentDay) {
            dayVal += qtyTMT;
          }
        }
      });

      const historical = historicalData[route.id] || { y24: 0, y23: 0, y22: 0, y21: 0 };

      return {
        id: route.id,
        label: route.label,
        day: dayVal,
        month: monthVal,
        y25: monthVal, // FY 25-26 same as monthly figure as requested
        ...historical
      };
    });
  }, [pumping, historicalData, currentDay, currentMonth, currentYear]);

  const updateHistorical = (id: string, field: string, val: number) => {
    setHistoricalData(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { y24: 0, y23: 0, y22: 0, y21: 0 }),
        [field]: val
      }
    }));
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl overflow-hidden min-h-[80vh]">
      <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-8">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-100">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Financial Cumulative Summary (TMT)</h2>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Multi-year Audit Reconciliation Engine</p>
          </div>
        </div>
        <div className="flex space-x-3">
           <div className="bg-slate-50 border border-slate-200 px-6 py-2 rounded-xl text-center">
             <span className="block text-[8px] font-black text-slate-400 uppercase">FY Total (Locked)</span>
             <span className="text-sm font-mono font-black text-indigo-700">
               {tableRows.reduce((a,c) => a+c.y25, 0).toFixed(3)}
             </span>
           </div>
           <button className="bg-slate-900 text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all active:scale-95">Commit Audit Log</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-inner">
        <table className="w-full text-[10px] border-collapse min-w-[1300px]">
          <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[9px] tracking-widest border-b border-slate-200">
            <tr>
              <th className="px-6 py-5 text-left bg-white">Operational Route</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center">Day (Ledger)</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center">Month (MTD)</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center bg-indigo-600 text-white">FY 25-26 (Cum)</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center bg-slate-900 text-white">FY 24-25</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center bg-slate-800 text-white">FY 23-24</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center bg-slate-700 text-white">FY 22-23</th>
              <th className="px-2 py-5 border-l border-slate-200 text-center">FY 21-22</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-bold text-slate-600">
            {tableRows.map((r) => (
              <tr key={r.id} className="hover:bg-indigo-50/20 transition-colors group">
                <td className="px-6 py-4 bg-slate-50/30 border-r border-slate-100">
                  <span className="text-slate-400 mr-2 opacity-40">#</span>
                  {r.label}
                </td>
                <td className={`px-2 py-4 text-center font-mono ${r.day > 0 ? 'text-indigo-600 font-black' : 'text-slate-300'}`}>
                  {r.day.toFixed(3)}
                </td>
                <td className={`px-2 py-4 text-center font-mono ${r.month > 0 ? 'text-indigo-900 font-black' : 'text-slate-300'}`}>
                  {r.month.toFixed(3)}
                </td>
                <td className="px-1 py-4 bg-indigo-50/50 border-l border-indigo-100 text-center font-mono font-black text-indigo-900 text-[11px]">
                  {r.y25.toFixed(3)}
                </td>
                <td className="px-1 py-4 bg-slate-50/30 border-l border-slate-100">
                   <input 
                     type="number" step="0.001" 
                     className="w-full bg-transparent p-1 text-center font-mono font-black text-slate-800 outline-none focus:bg-white focus:ring-1 ring-slate-200 rounded transition-all" 
                     value={r.y24} 
                     onChange={e => updateHistorical(r.id, 'y24', +e.target.value)} 
                   />
                </td>
                <td className="px-1 py-4 border-l border-slate-100">
                   <input 
                     type="number" step="0.001" 
                     className="w-full bg-transparent p-1 text-center font-mono font-black text-slate-600 outline-none focus:bg-white focus:ring-1 ring-slate-200 rounded transition-all" 
                     value={r.y23} 
                     onChange={e => updateHistorical(r.id, 'y23', +e.target.value)} 
                   />
                </td>
                <td className="px-1 py-4 border-l border-slate-100">
                   <input 
                     type="number" step="0.001" 
                     className="w-full bg-transparent p-1 text-center font-mono font-black text-slate-600 outline-none focus:bg-white focus:ring-1 ring-slate-200 rounded transition-all" 
                     value={r.y22} 
                     onChange={e => updateHistorical(r.id, 'y22', +e.target.value)} 
                   />
                </td>
                <td className="px-1 py-4 border-l border-slate-100">
                   <input 
                     type="number" step="0.001" 
                     className="w-full bg-transparent p-1 text-center font-mono text-slate-400 outline-none focus:bg-white focus:ring-1 ring-slate-200 rounded transition-all" 
                     value={r.y21} 
                     onChange={e => updateHistorical(r.id, 'y21', +e.target.value)} 
                   />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-900 text-white font-black uppercase text-[10px]">
             <tr className="divide-x divide-slate-700">
                <td className="px-6 py-4">Consolidated System Total</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.day, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.month, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono bg-indigo-700">{tableRows.reduce((a,c)=>a+c.y25, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.y24, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.y23, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.y22, 0).toFixed(3)}</td>
                <td className="px-2 py-4 text-center font-mono">{tableRows.reduce((a,c)=>a+c.y21, 0).toFixed(3)}</td>
             </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100">
          <h4 className="text-[10px] font-black text-indigo-700 uppercase mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Audit Rule: Data Persistence
          </h4>
          <p className="text-[11px] text-indigo-900 font-bold leading-relaxed">
            Current 'Day' and 'Month' figures are fetched in real-time from the <span className="underline italic">Monthly Ledger</span> and synchronized with authorized pumping logs. The 'FY 25-26' column is strictly mapped to the Monthly cumulative total to prevent reconciliation drift.
          </p>
        </div>
        <div className="p-6 bg-amber-50/50 rounded-2xl border border-amber-100">
          <h4 className="text-[10px] font-black text-amber-700 uppercase mb-3 flex items-center tracking-widest">
            Audit-Compliant Historical Data
          </h4>
          <p className="text-[11px] text-amber-900 font-medium">
            Historical Financial Year (FY) columns allow for manual adjustments to account for past audit corrections or manual receipts not captured in the real-time pumping interface.
          </p>
        </div>
      </div>
    </div>
  );
};

export default YearlyCumulative;
