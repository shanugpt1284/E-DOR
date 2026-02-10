
import React, { useMemo } from 'react';
import { DORData } from '../types';

interface MonthlyLedgerProps {
  data: DORData;
}

const MonthlyLedger: React.FC<MonthlyLedgerProps> = ({ data }) => {
  const currentDay = new Date().getDate();
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Defined structure to match DOR Summary groupings and labels
  const DESTINATIONS = [
    { 
      name: 'HPC CHAKAN', 
      key: 'Chakan', 
      sources: [
        { label: 'HPCL-MR (DIRECT)', match: 'HPCL-MR' },
        { label: 'HPCL-MR-AEGIS', match: 'AEGIS' },
        { label: 'HPCL-URAN MSV', match: 'URAN' }
      ] 
    },
    { 
      name: 'HPC PATALGANGA', 
      key: 'Patalganga', 
      sources: [
        { label: 'HPCL-MR (DIRECT)', match: 'HPCL-MR' },
        { label: 'HPCL-MR-AEGIS', match: 'AEGIS' },
        { label: 'HPCL-URAN MSV', match: 'URAN' }
      ] 
    },
    { 
      name: 'BPC SHIKRAPUR', 
      key: 'Shikrapur', 
      sources: [
        { label: 'BPCL-MR (DIRECT)', match: 'BPCL-MR' },
        { label: 'BPCL-URAN MSV', match: 'URAN' }
      ] 
    },
    { 
      name: 'BPC RASAYANI', 
      key: 'Rasayani', 
      sources: [
        { label: 'BPCL-MR (DIRECT)', match: 'BPCL-MR' },
        { label: 'BPCL-URAN MSV', match: 'URAN' }
      ] 
    }
  ];

  /**
   * RECONCILIATION ALGORITHM:
   * 1. Aggregate receipts based on Pumping Authorization data.
   * 2. Map source/destination pairs to the specific display routes.
   */
  const reconciledMatrix = useMemo(() => {
    const matrix: Record<number, Record<string, Record<string, number>>> = {};
    
    // Initialize all 31 days with 0
    for (let d = 1; d <= 31; d++) {
      matrix[d] = {};
      DESTINATIONS.forEach(dest => {
        matrix[d][dest.name] = {};
        dest.sources.forEach(src => {
          matrix[d][dest.name][src.label] = 0;
        });
      });
    }

    // Populate matrix from Pumping Authorization entries
    data.pumping.forEach(entry => {
      const entryDate = new Date(entry.entryDate);
      const entryDay = entryDate.getDate();
      const entryMonth = entryDate.getMonth();
      const entryYear = entryDate.getFullYear();

      if (entryMonth === currentMonth && entryYear === currentYear) {
        DESTINATIONS.forEach(dest => {
          // Check if entry destination matches the terminal group
          if (entry.destination === dest.key) {
            dest.sources.forEach(src => {
              // Match source based on keywords in the pumping entry source string
              if (entry.source.toUpperCase().includes(src.match.toUpperCase())) {
                matrix[entryDay][dest.name][src.label] += (entry.readings.receipt.calculated / 1000);
              }
            });
          }
        });
      }
    });

    return matrix;
  }, [data.pumping, currentMonth, currentYear]);

  return (
    <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xl overflow-hidden min-h-screen">
      <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center rounded-t-2xl shadow-lg mb-4 border-b-4 border-amber-500">
        <div className="flex flex-col">
          <span className="text-[12px] font-black uppercase tracking-widest flex items-center">
            <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
            Monthly Throughput Ledger (Day-Wise Reconciliation)
          </span>
          <span className="text-[9px] font-bold text-slate-400">Pumping Authorization Source Data Only</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-bold uppercase opacity-60 block">PLAN = ILP (Industry Logistic Plan)</span>
          <span className="text-xs font-black">Month: {new Date().toLocaleString('default', { month: 'long' })} {currentYear}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-300 shadow-inner">
        <table className="w-full border-collapse text-center table-fixed min-w-[2500px]">
          <thead>
            <tr className="bg-slate-100 font-black text-[9px] uppercase divide-x divide-slate-400 border-b border-slate-400">
              <th className="w-[180px] py-3 px-4 bg-slate-200">PUMPING LOCATION</th>
              <th className="w-[180px] py-3 bg-slate-200">RECIEPT LOCATION</th>
              <th className="w-[80px] py-3">DAYS / दिन</th>
              {Array.from({length: 31}, (_, i) => (
                <th key={i} className={`w-[55px] py-3 ${i + 1 === currentDay ? 'bg-amber-400 text-slate-900 border-x-2 border-amber-600' : ''}`}>
                  {i + 1}
                </th>
              ))}
              <th className="w-[120px] py-3 bg-indigo-50 text-indigo-900">MTH CUM</th>
            </tr>
          </thead>
          <tbody className="text-[8.5px] font-bold divide-y divide-slate-400">
            {DESTINATIONS.map((dest) => (
              <React.Fragment key={dest.name}>
                {dest.sources.map((source, sIdx) => {
                  // Calculate cumulative month-to-date for this specific source/dest route
                  let mthCum = 0;
                  for (let d = 1; d <= 31; d++) {
                    mthCum += reconciledMatrix[d][dest.name][source.label];
                  }
                  
                  return (
                    <tr key={source.label} className="divide-x divide-slate-400 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-2 text-left bg-slate-50 font-black text-slate-700">{source.label}</td>
                      
                      {sIdx === 0 && (
                        <td rowSpan={dest.sources.length} className="px-4 py-2 text-center bg-white font-black text-slate-900 text-[10px] uppercase align-middle border-x-2 border-slate-200">
                          {dest.name}
                        </td>
                      )}
                      
                      <td className="py-2 bg-slate-50 text-[8px] font-black uppercase">TMT / टी एम टी</td>
                      {Array.from({length: 31}, (_, i) => {
                        const day = i + 1;
                        const dayVal = reconciledMatrix[day][dest.name][source.label];
                        const isToday = day === currentDay;

                        return (
                          <td 
                            key={i} 
                            className={`py-2 font-mono ${dayVal > 0 ? 'bg-yellow-100 text-slate-900' : 'text-slate-400'} ${isToday ? 'bg-amber-100 font-black text-amber-900 text-[9.5px]' : ''}`}
                          >
                            {dayVal.toFixed(3)}
                          </td>
                        );
                      })}
                      <td className="py-2 bg-indigo-50/50 text-indigo-900 font-black border-l-2 border-indigo-200">{mthCum.toFixed(3)}</td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
            
            {/* Summary Row Aggregated Directly from Matrix */}
            <tr className="bg-slate-900 text-white font-black text-[10px] uppercase divide-x divide-slate-400 border-t-4 border-slate-700">
              <td className="px-4 py-3 text-left" colSpan={2}>Total UDS Pumping / कुल पंपिंग</td>
              <td className="py-3">Total / कुल</td>
              {Array.from({length: 31}, (_, i) => {
                const day = i + 1;
                let dayTotal = 0;
                DESTINATIONS.forEach(dest => {
                  dest.sources.forEach(src => {
                    dayTotal += reconciledMatrix[day][dest.name][src.label];
                  });
                });
                return <td key={i} className="py-3 font-mono">{dayTotal.toFixed(3)}</td>;
              })}
              <td className="py-3 bg-indigo-800">
                {Array.from({length: 31}, (_, i) => {
                  const day = i + 1;
                  let daySum = 0;
                  DESTINATIONS.forEach(dest => {
                    dest.sources.forEach(src => {
                      daySum += reconciledMatrix[day][dest.name][src.label];
                    });
                  });
                  return daySum;
                }).reduce((a, b) => a + b, 0).toFixed(3)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 shadow-sm">
          <h4 className="text-[10px] font-black text-amber-600 uppercase mb-4 tracking-widest flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            Reconciliation Logic
          </h4>
          <p className="text-[11px] text-amber-800 leading-relaxed font-bold">
            All historical and current date figures are dynamically derived from the <span className="underline italic">Pumping Authorization Module</span>. Dates without authorized batch entries for a specific route are strictly displayed as 0.000 to ensure audit integrity.
          </p>
        </div>
        <div className="bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-6 shadow-sm">
          <h4 className="text-[10px] font-black text-emerald-600 uppercase mb-4 tracking-widest">MTD Accuracy Note</h4>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
            <span className="text-[11px] font-black text-emerald-800 uppercase">SYSTEM AS ON DAY {currentDay}</span>
          </div>
          <p className="mt-4 text-[11px] text-emerald-700 font-medium">
            MTH CUM (Monthly Cumulative) is the sum of all reconciled quantities received at terminal ends for the current month.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MonthlyLedger;
