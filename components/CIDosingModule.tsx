
import React, { useMemo } from 'react';
import { DORData, CIStockManagement } from '../types';

interface CIDosingModuleProps {
  data: DORData;
  updateCIStock: (stock: CIStockManagement) => void;
}

const CIDosingModule: React.FC<CIDosingModuleProps> = ({ data, updateCIStock }) => {
  const { ciStock, pumping } = data;
  
  const totalConsumedLiters = pumping.reduce((acc, p) => acc + p.ciDosing.consumptionLiters, 0);
  const netStockLiters = (ciStock.openingStock + ciStock.monthlyReceipt) - totalConsumedLiters;
  
  // dailyConsumption standard = 70L for coverage calculation
  const coverageDays = netStockLiters / ciStock.dailyConsumptionAvg;

  // Reconciliation for total row
  const { totalLiters, totalMT, avgPPM, totalProductMT } = useMemo(() => {
    const liters = pumping.reduce((sum, e) => sum + e.ciDosing.consumptionLiters, 0);
    const mt = pumping.reduce((sum, e) => sum + e.ciDosing.consumptionMT, 0);
    const prodMT = pumping.reduce((sum, e) => sum + e.readings.source.calculated, 0);
    const avg = pumping.length > 0 
      ? pumping.reduce((sum, e) => sum + e.ciDosing.calculatedPPM, 0) / pumping.length 
      : 0;
    
    return { totalLiters: liters, totalMT: mt, avgPPM: avg, totalProductMT: prodMT };
  }, [pumping]);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Corrosion Inhibitor (CI) Management</h1>
        <p className="text-slate-500 text-sm font-medium">Standard Dosing Target: 12.00 PPM</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border bg-white border-slate-200 shadow-sm">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Opening Stock (1st)</p>
           <input 
             type="number" 
             className="text-2xl font-black text-blue-600 bg-transparent w-full outline-none focus:ring-1 ring-blue-100 rounded"
             value={ciStock.openingStock}
             onChange={(e) => updateCIStock({...ciStock, openingStock: +e.target.value})}
           />
           <span className="text-[10px] text-slate-400 font-bold uppercase">Liters</span>
        </div>
        <div className="p-5 rounded-2xl border bg-white border-slate-200 shadow-sm">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Monthly Receipts</p>
           <input 
             type="number" 
             className="text-2xl font-black text-indigo-600 bg-transparent w-full outline-none focus:ring-1 ring-indigo-100 rounded"
             value={ciStock.monthlyReceipt}
             onChange={(e) => updateCIStock({...ciStock, monthlyReceipt: +e.target.value})}
           />
           <span className="text-[10px] text-slate-400 font-bold uppercase">Liters</span>
        </div>
        <CIStatCard title="Net Available" value={`${netStockLiters.toFixed(1)} L`} color="emerald" highlight />
        <CIStatCard title="Coverage (Days)" value={`${coverageDays.toFixed(1)} Days`} color={coverageDays < 5 ? "red" : "emerald"} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Batch-wise CI Consumption Analytics</h3>
        </div>
        <table className="w-full text-[11px] border-collapse">
          <thead className="bg-slate-800 text-white uppercase text-[9px] font-black">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Batch No.</th>
              <th className="px-4 py-3 text-left">Product Qty (MT)</th>
              <th className="px-4 py-3 text-right">CI MFM Start</th>
              <th className="px-4 py-3 text-right">CI MFM Stop</th>
              <th className="px-4 py-3 text-right">Net Liters</th>
              <th className="px-4 py-3 text-right">CI Weight (MT)</th>
              <th className="px-4 py-3 text-right">Actual PPM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-bold">
            {pumping.map(e => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-400 font-mono">{e.entryDate}</td>
                <td className="px-4 py-3 text-indigo-700">{e.batchNumber}</td>
                <td className="px-4 py-3 text-slate-800">{e.readings.source.calculated.toFixed(2)}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-400">{e.ciDosing.initialReading.toFixed(1)}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-400">{e.ciDosing.finalReading.toFixed(1)}</td>
                <td className="px-4 py-3 text-right font-mono text-indigo-600">{e.ciDosing.consumptionLiters.toFixed(2)}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-900">{e.ciDosing.consumptionMT.toFixed(4)}</td>
                <td className={`px-4 py-3 text-right font-mono font-black ${e.ciDosing.calculatedPPM < 11.5 || e.ciDosing.calculatedPPM > 12.5 ? 'text-red-500' : 'text-emerald-600'}`}>
                  {e.ciDosing.calculatedPPM.toFixed(2)}
                </td>
              </tr>
            ))}
            {pumping.length > 0 ? (
              <tr className="bg-slate-900 text-white font-black uppercase text-[10px]">
                <td className="px-4 py-3" colSpan={2}>TOTAL CONSUMPTION / कुल खपत</td>
                <td className="px-4 py-3 text-left font-mono">{totalProductMT.toFixed(2)}</td>
                <td className="px-4 py-3 text-right" colSpan={2}>-</td>
                <td className="px-4 py-3 text-right font-mono text-emerald-400">{totalLiters.toFixed(2)} L</td>
                <td className="px-4 py-3 text-right font-mono">{totalMT.toFixed(4)}</td>
                <td className={`px-4 py-3 text-right font-mono ${avgPPM < 11.5 || avgPPM > 12.5 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  AVG: {avgPPM.toFixed(2)}
                </td>
              </tr>
            ) : (
              <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic">No batch dosing data available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CIStatCard = ({ title, value, color, highlight }: any) => {
  const textColorClass = color === 'red' ? 'text-red-600' : color === 'emerald' ? 'text-emerald-600' : 'text-slate-900';
  return (
    <div className={`p-5 rounded-2xl border bg-white shadow-sm ${highlight ? `border-emerald-200 ring-2 ring-emerald-50` : 'border-slate-200'}`}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className={`text-2xl font-black ${textColorClass}`}>{value}</p>
    </div>
  );
};

export default CIDosingModule;
