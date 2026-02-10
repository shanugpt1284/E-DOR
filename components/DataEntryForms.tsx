import React, { useState, useEffect, useMemo } from 'react';
import { HPCL_SOURCES, BPCL_SOURCES, MUPL_SOURCES, HPCL_RECEIPTS, BPCL_RECEIPTS, MUPL_RECEIPTS, SHUTDOWN_CATEGORIES, RECEIPT_LOCATIONS } from '../constants';
import { calculateDuration, calculateCIMT, calculatePPM } from '../utils/calculations';
import { PumpingEntry, ShutdownEntry, LocationStock, VesselStatus, VesselEntry } from '../types';

export const PumpingForm: React.FC<{ 
  entries: PumpingEntry[], 
  onAdd: (entry: PumpingEntry) => void,
  onDelete: (id: string) => void
}> = ({ entries, onAdd, onDelete }) => {
  const [company, setCompany] = useState<'HPCL' | 'BPCL' | 'MUPL'>('HPCL');
  
  const sources = company === 'HPCL' ? HPCL_SOURCES : company === 'BPCL' ? BPCL_SOURCES : MUPL_SOURCES;
  const receipts = company === 'HPCL' ? HPCL_RECEIPTS : company === 'BPCL' ? BPCL_RECEIPTS : MUPL_RECEIPTS;

  const [form, setForm] = useState({
    entryDate: new Date().toISOString().split('T')[0],
    batch: '', bullet: '1F', source: sources[0], dest: receipts[0],
    startTime: '08:00', endTime: '14:00',
    sourceInit: 0, sourceFinal: 0,
    uranInit: 0, uranFinal: 0,
    receiptInit: 0, receiptFinal: 0,
    ciInit: 0, ciFinal: 0
  });

  useEffect(() => {
    setForm(prev => ({
      ...prev,
      source: sources[0],
      dest: receipts[0]
    }));
  }, [company, sources, receipts]);

  const sourceQty = form.sourceFinal - form.sourceInit;
  const uranQty = form.uranFinal - form.uranInit;
  const receiptQty = company === 'MUPL' ? uranQty : (form.receiptFinal - form.receiptInit);
  const runHours = calculateDuration(form.startTime, form.endTime);
  
  const ciLiters = form.ciFinal - form.ciInit;
  const ciMT = calculateCIMT(ciLiters);
  const ppm = calculatePPM(ciMT, sourceQty);

  const muplVar = uranQty - sourceQty; 
  const ucsplVar = company === 'MUPL' ? 0 : (receiptQty - uranQty);
  const pltDetail = company === 'MUPL' ? `${form.source} to ${form.dest} (MUPL)` : `${form.source} to ${form.dest} PLT`;

  // Cumulative PTL summary logic
  const cumulativePTL = useMemo(() => {
    const summary: Record<string, number> = {};
    RECEIPT_LOCATIONS.forEach(loc => summary[loc] = 0);
    entries.forEach(e => {
      if (summary[e.destination] !== undefined) {
        summary[e.destination] += e.readings.receipt.calculated;
      }
    });
    return summary;
  }, [entries]);

  return (
    <div className="space-y-8 max-w-[1550px] mx-auto pb-12">
      {/* Cumulative PTL Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {RECEIPT_LOCATIONS.map(loc => (
          <div key={loc} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between transition-all hover:border-indigo-200">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{loc} Cumulative PTL</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-black text-slate-800 tracking-tighter">{cumulativePTL[loc].toFixed(2)}</span>
              <span className="text-[10px] font-bold text-slate-400">MT</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center">
            <span className="bg-indigo-600 w-2 h-6 mr-3 rounded-full"></span>
            Batch Authorization & MFM Reconciliation
          </h2>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setCompany('HPCL')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${company === 'HPCL' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-200'}`}>HPCL Ops</button>
            <button onClick={() => setCompany('BPCL')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${company === 'BPCL' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-200'}`}>BPCL Ops</button>
            <button onClick={() => setCompany('MUPL')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${company === 'MUPL' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-200'}`}>MUPL Ops</button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Entry Date</label>
            <input type="date" className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" value={form.entryDate} onChange={e => setForm({...form, entryDate: e.target.value})} />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Batch No.</label>
            <input className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" placeholder="A101" value={form.batch} onChange={e => setForm({...form, batch: e.target.value})} />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Source Location</label>
            <select className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" value={form.source} onChange={e => setForm({...form, source: e.target.value})}>
              {sources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
             <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Destination</label>
             <select className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" value={form.dest} onChange={e => setForm({...form, dest: e.target.value})}>
               {receipts.map(l => <option key={l} value={l}>{l}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Pump Start</label>
             <input type="time" className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} />
          </div>
          <div>
             <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Pump Stop</label>
             <input type="time" className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium text-sm" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-tight">Running Hrs</label>
            <div className="w-full p-2.5 border border-indigo-200 rounded-xl bg-indigo-50 font-black text-indigo-700 text-sm text-center shadow-inner">{runHours}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
              <span className="w-4 h-[2px] bg-slate-300 mr-2"></span> Product MFM Volumetrics (MT)
            </h3>
            <MFMInputGroup title={company === 'MUPL' ? "MR SOURCE MFM" : "MR SOURCE MFM"} init={form.sourceInit} final={form.sourceFinal} calculated={sourceQty} onChange={(i: number, f: number) => setForm({...form, sourceInit: i, sourceFinal: f})} />
            <MFMInputGroup title={company === 'MUPL' ? "URAN RECEIPT MFM" : "URAN MIDDLE MFM"} init={form.uranInit} final={form.uranFinal} calculated={uranQty} onChange={(i: number, f: number) => setForm({...form, uranInit: i, uranFinal: f})} />
            {company !== 'MUPL' && (
              <MFMInputGroup title="RECEIPT END MFM" init={form.receiptInit} final={form.receiptFinal} calculated={receiptQty} onChange={(i: number, f: number) => setForm({...form, receiptInit: i, receiptFinal: f})} />
            )}
          </div>

          <div className="space-y-4">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
               <span className="w-4 h-[2px] bg-slate-300 mr-2"></span> CI Dosing Control
             </h3>
             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <div className="grid grid-cols-2 gap-6 mb-6">
                   <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase mb-2">CI Opening Reading</label>
                      <input type="number" className="w-full p-3 border rounded-xl font-mono text-sm bg-white shadow-sm focus:ring-2 ring-indigo-100 outline-none" value={form.ciInit} onChange={e => setForm({...form, ciInit: +e.target.value})} />
                   </div>
                   <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase mb-2">CI Closing Reading</label>
                      <input type="number" className="w-full p-3 border rounded-xl font-mono text-sm bg-white shadow-sm focus:ring-2 ring-indigo-100 outline-none" value={form.ciFinal} onChange={e => setForm({...form, ciFinal: +e.target.value})} />
                   </div>
                </div>
                <div className="flex justify-between items-center bg-indigo-900 text-white p-4 rounded-xl shadow-lg border-b-4 border-indigo-500">
                   <div className="flex flex-col">
                     <span className="text-[9px] font-bold uppercase opacity-60">Target: 12.0 PPM</span>
                     <span className="text-xs font-black uppercase">Actual Injection PPM</span>
                   </div>
                   <span className="text-3xl font-mono font-black">{ppm.toFixed(2)}</span>
                </div>
             </div>
          </div>
        </div>

        <button 
          className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.4em] shadow-2xl hover:bg-black transition-all hover:scale-[1.005] active:scale-[0.995]"
          onClick={() => {
            if (form.batch && sourceQty > 0) {
              onAdd({
                id: Date.now().toString(),
                company: company,
                entryDate: form.entryDate,
                batchNumber: form.batch,
                sourceBullet: form.bullet,
                source: form.source,
                destination: form.dest,
                pltDetail: pltDetail,
                pumpStartTime: form.startTime,
                pumpEndTime: form.endTime,
                runningHours: runHours,
                readings: {
                  source: { initial: form.sourceInit, final: form.sourceFinal, calculated: sourceQty },
                  uran: { initial: form.uranInit, final: form.uranFinal, calculated: uranQty },
                  receipt: { initial: company === 'MUPL' ? form.uranInit : form.receiptInit, final: company === 'MUPL' ? form.uranFinal : form.receiptFinal, calculated: receiptQty }
                },
                ciDosing: { initialReading: form.ciInit, finalReading: form.ciFinal, consumptionLiters: ciLiters, consumptionMT: ciMT, calculatedPPM: ppm },
                variations: { mupl: muplVar, ucspl: ucsplVar }
              });
              setForm({...form, batch: '', sourceInit: form.sourceFinal, uranInit: form.uranFinal, receiptInit: form.receiptFinal, ciInit: form.ciFinal});
            } else {
              alert("Critical Validation: Ensure Batch Number and Positive MT quantities.");
            }
          }}
        >
          Authorize Batch Transfer
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
           <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Master Pumping & Audit Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse min-w-[2100px]">
            <thead className="bg-slate-100 text-slate-500 uppercase font-black text-[10px] border-b">
              <tr>
                <th className="px-3 py-4 text-left">Date</th>
                <th className="px-3 py-4 text-left">Batch</th>
                <th className="px-3 py-4 text-left">Route / Details</th>
                <th className="px-3 py-4 text-center">Start</th>
                <th className="px-3 py-4 text-center">Stop</th>
                <th className="px-3 py-4 text-center">Duration</th>
                <th className="px-2 py-4 text-center border-l bg-slate-50/80" colSpan={3}>MR MFM (Source)</th>
                <th className="px-2 py-4 text-center border-l bg-indigo-50/30" colSpan={3}>URAN MFM (Middle/Receipt)</th>
                <th className="px-2 py-4 text-center border-l bg-slate-50/80" colSpan={3}>RECEIPT MFM (Terminal)</th>
                <th className="px-3 py-4 text-right border-l">MUPL Var</th>
                <th className="px-3 py-4 text-right">UCSPL Var</th>
                <th className="px-3 py-4 text-center border-l bg-emerald-50/50">PPM</th>
                <th className="px-3 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-bold">
              {entries.map(e => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-3 py-4 text-slate-400">{e.entryDate}</td>
                  <td className={`px-3 py-4 ${e.company === 'HPCL' ? 'text-indigo-700' : e.company === 'BPCL' ? 'text-amber-600' : 'text-emerald-700'}`}>{e.batchNumber}</td>
                  <td className="px-3 py-4 text-[10px] uppercase text-slate-700 font-black">{e.pltDetail}</td>
                  <td className="px-3 py-4 text-center font-mono text-slate-500">{e.pumpStartTime}</td>
                  <td className="px-3 py-4 text-center font-mono text-slate-500">{e.pumpEndTime}</td>
                  <td className="px-3 py-4 text-center font-mono text-indigo-600 bg-indigo-50/10">{e.runningHours}</td>
                  <td className="px-1 py-4 text-right font-mono text-slate-400 border-l">{e.readings.source.initial.toFixed(1)}</td>
                  <td className="px-1 py-4 text-right font-mono text-slate-400">{e.readings.source.final.toFixed(1)}</td>
                  <td className="px-3 py-4 text-right font-mono font-black text-indigo-900 bg-slate-50/50">{e.readings.source.calculated.toFixed(2)}</td>
                  <td className="px-1 py-4 text-right font-mono text-indigo-300 border-l">{e.readings.uran.initial.toFixed(1)}</td>
                  <td className="px-1 py-4 text-right font-mono text-indigo-300">{e.readings.uran.final.toFixed(1)}</td>
                  <td className="px-3 py-4 text-right font-mono font-black text-indigo-900 bg-indigo-50/20">{e.readings.uran.calculated.toFixed(2)}</td>
                  <td className="px-1 py-4 text-right font-mono text-slate-400 border-l">{e.company === 'MUPL' ? '-' : e.readings.receipt.initial.toFixed(1)}</td>
                  <td className="px-1 py-4 text-right font-mono text-slate-400">{e.company === 'MUPL' ? '-' : e.readings.receipt.final.toFixed(1)}</td>
                  <td className="px-3 py-4 text-right font-mono font-black text-indigo-900 bg-slate-50/50">{e.company === 'MUPL' ? '-' : e.readings.receipt.calculated.toFixed(2)}</td>
                  <td className="px-3 py-4 text-right font-mono text-indigo-600 border-l">{e.variations.mupl.toFixed(3)}</td>
                  <td className="px-3 py-4 text-right font-mono text-indigo-600">{e.company === 'MUPL' ? '-' : e.variations.ucspl.toFixed(3)}</td>
                  <td className={`px-3 py-4 text-center font-mono font-black border-l ${e.ciDosing.calculatedPPM < 11.5 || e.ciDosing.calculatedPPM > 12.5 ? 'text-red-500' : 'text-emerald-700'}`}>{e.ciDosing.calculatedPPM.toFixed(1)}</td>
                  <td className="px-3 py-4 text-center">
                    <button onClick={() => onDelete(e.id)} className="text-rose-300 hover:text-rose-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MFMInputGroup = ({ title, init, final, calculated, onChange }: any) => (
  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between transition-all hover:border-indigo-200">
    <div className="w-1/4">
      <h3 className="text-[10px] font-black text-slate-500 uppercase leading-tight tracking-wider">{title}</h3>
    </div>
    <div className="flex-1 grid grid-cols-2 gap-3 mx-6">
      <div className="relative">
        <span className="absolute left-3 top-1 text-[8px] font-bold text-slate-400 uppercase">Initial</span>
        <input type="number" className="w-full pt-4 pb-1.5 px-3 border rounded-xl font-mono text-xs bg-white text-center shadow-sm focus:ring-2 ring-indigo-100 outline-none" value={init} onChange={e => onChange(+e.target.value, final)} />
      </div>
      <div className="relative">
        <span className="absolute left-3 top-1 text-[8px] font-bold text-slate-400 uppercase">Final</span>
        <input type="number" className="w-full pt-4 pb-1.5 px-3 border rounded-xl font-mono text-xs bg-white text-center shadow-sm focus:ring-2 ring-indigo-100 outline-none" value={final} onChange={e => onChange(init, +e.target.value)} />
      </div>
    </div>
    <div className="w-1/5 text-right flex flex-col items-end">
      <span className="text-[8px] font-black text-indigo-400 uppercase">Net MT</span>
      <p className="text-sm font-mono font-black text-indigo-700">{calculated.toFixed(2)}</p>
    </div>
  </div>
);

export const ShutdownForm: React.FC<{ 
  entries: ShutdownEntry[], 
  onAdd: (entry: ShutdownEntry) => void, 
  onDelete: (id: string) => void 
}> = ({ entries, onAdd, onDelete }) => {
  const [form, setForm] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    startTime: '08:00', 
    endTime: '09:00', 
    reason: SHUTDOWN_CATEGORIES.NOT_ATTRIBUTABLE[0],
    remark: '' 
  });

  const durationStr = calculateDuration(form.startTime, form.endTime);
  const [h, m] = durationStr.split(':').map(Number);
  const totalMinutes = h * 60 + m;
  const lossMT = (totalMinutes / 60) * 160;

  const handleAdd = () => {
    const isAttributable = SHUTDOWN_CATEGORIES.ATTRIBUTABLE.includes(form.reason);
    onAdd({
      id: Date.now().toString(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      reason: form.reason,
      category: isAttributable ? 'Attributable' : 'Not Attributable',
      remark: form.remark,
      duration: durationStr,
      lossMT: lossMT
    });
    setForm({ ...form, startTime: form.endTime, remark: '' });
  };

  return (
    <div className="space-y-8 max-w-[1550px] mx-auto pb-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
        <div className="mb-8">
           <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Pump Shutdown Management</h2>
           <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mt-1">Audit-ready downtime classification</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div>
            <label className="text-[10px] font-black text-slate-400 mb-2 uppercase">Shutdown Date</label>
            <input type="date" className="w-full p-3 border rounded-xl font-mono bg-slate-50 text-sm shadow-inner outline-none focus:ring-2 ring-indigo-100" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 mb-2 uppercase">Shutdown Start</label>
            <input type="time" className="w-full p-3 border rounded-xl font-mono bg-slate-50 text-sm shadow-inner outline-none focus:ring-2 ring-indigo-100" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 mb-2 uppercase">Restart Stop</label>
            <input type="time" className="w-full p-3 border rounded-xl font-mono bg-slate-50 text-sm shadow-inner outline-none focus:ring-2 ring-indigo-100" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} />
          </div>
          <div className="md:col-span-2">
            <label className="text-[10px] font-black text-slate-400 mb-2 uppercase">Shutdown Reason (Segregated)</label>
            <select 
              className="w-full p-3 border rounded-xl font-bold bg-slate-50 text-[11px] shadow-inner outline-none focus:ring-2 ring-indigo-100 h-[46px]" 
              value={form.reason} 
              onChange={e => setForm({...form, reason: e.target.value})}
            >
              <optgroup label="Not Attributable to Pipeline">
                {SHUTDOWN_CATEGORIES.NOT_ATTRIBUTABLE.map(r => <option key={r} value={r}>{r}</option>)}
              </optgroup>
              <optgroup label="Attributable to Pipeline">
                {SHUTDOWN_CATEGORIES.ATTRIBUTABLE.map(r => <option key={r} value={r}>{r}</option>)}
              </optgroup>
            </select>
          </div>
        </div>

        <div className="mb-10">
          <label className="text-[10px] font-black text-slate-400 mb-2 uppercase">Event Remarks / Detailed Reason</label>
          <textarea 
            className="w-full p-4 border rounded-2xl font-medium bg-slate-50 text-sm shadow-inner outline-none focus:ring-2 ring-indigo-100"
            placeholder="Enter specific details about the shutdown (e.g., Thruput loss, maintenance ticket ID)..."
            rows={2}
            value={form.remark}
            onChange={e => setForm({...form, remark: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
             <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Duration</span>
             <p className="text-3xl font-mono font-black text-indigo-700">{durationStr}</p>
          </div>
          <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100">
             <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest block mb-1">Estimated Thruput Loss</span>
             <p className="text-3xl font-mono font-black text-rose-700">{lossMT.toFixed(2)} <span className="text-sm">MT</span></p>
          </div>
        </div>

        <button 
          onClick={handleAdd}
          className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:bg-black transition-all"
        >
          Record Shutdown Event
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
           <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Master Shutdown & Operational Loss Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse min-w-[1200px]">
            <thead className="bg-slate-100 text-slate-500 uppercase font-black text-[10px] border-b">
              <tr>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-left">Category</th>
                <th className="px-6 py-4 text-left">Reason</th>
                <th className="px-6 py-4 text-left">Remarks</th>
                <th className="px-6 py-4 text-center">Start</th>
                <th className="px-6 py-4 text-center">End</th>
                <th className="px-6 py-4 text-center">Duration</th>
                <th className="px-6 py-4 text-right">Loss (MT)</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-bold">
              {entries.map(e => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-500 font-mono">{e.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${e.category === 'Attributable' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                      {e.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-800">{e.reason}</td>
                  <td className="px-6 py-4 text-slate-400 font-medium italic">{e.remark || '-'}</td>
                  <td className="px-6 py-4 text-center font-mono text-slate-500">{e.startTime}</td>
                  <td className="px-6 py-4 text-center font-mono text-slate-500">{e.endTime}</td>
                  <td className="px-6 py-4 text-center font-mono text-indigo-600 bg-indigo-50/10">{e.duration}</td>
                  <td className="px-6 py-4 text-right font-mono font-black text-rose-600">-{e.lossMT.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => onDelete(e.id)} className="text-rose-300 hover:text-rose-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-slate-300 italic font-black uppercase tracking-widest opacity-40">Zero Operational Downtime Recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const StockEntryForm: React.FC<{ 
  locationStocks: LocationStock[], 
  onUpdate: (ls: LocationStock[]) => void 
}> = ({ locationStocks, onUpdate }) => {
  const [localState, setLocalState] = useState([...locationStocks]);

  const handleUpdateVessel = (locIdx: number, vIdx: number, field: keyof VesselEntry, value: any) => {
    const newState = [...localState];
    const vessel = { ...newState[locIdx].vessels[vIdx], [field]: value };
    
    // Freeze stock if in maintenance mode
    if (field === 'status' && (value === VesselStatus.MAINTENANCE || value === VesselStatus.HYDRO_TESTING)) {
      vessel.stock = 0;
    }
    
    newState[locIdx].vessels[vIdx] = vessel;
    setLocalState(newState);
  };

  return (
    <div className="space-y-12 max-w-[1550px] mx-auto pb-12">
      <div className="flex justify-between items-end mb-4 px-2">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Terminal Inventory Report</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Sphere & MSV granular stock management</p>
        </div>
        <button 
          onClick={() => onUpdate(localState)}
          className="bg-indigo-600 text-white px-10 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 transition active:scale-95"
        >
          Commit Final Stock Report
        </button>
      </div>

      {localState.map((loc, locIdx) => (
        <div key={loc.location} className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className={`px-8 py-4 flex justify-between items-center ${loc.company === 'HPCL' ? 'bg-indigo-900 text-white' : 'bg-slate-900 text-white'}`}>
             <h3 className="text-[12px] font-black uppercase tracking-[0.3em]">{loc.company} - {loc.location.toUpperCase()}</h3>
             <span className="text-[10px] font-bold opacity-60">LPG / एल पी जी</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-500 uppercase font-black text-[10px] border-b">
                  <th className="px-6 py-4 text-left w-1/6">MSV / SPHERE No.</th>
                  <th className="px-6 py-4 text-center">CAPACITY (TMT)</th>
                  <th className="px-6 py-4 text-center">TOTAL STOCK (TMT)</th>
                  <th className="px-6 py-4 text-center">PUMPABLE STOCK (TMT)</th>
                  <th className="px-6 py-4 text-center">ULLAGE (TMT)</th>
                  <th className="px-6 py-4 text-center">STATUS / MODE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold">
                {loc.vessels.map((v, vIdx) => {
                  const isMaintenance = v.status !== VesselStatus.SERVICE;
                  const ullage = isMaintenance ? 0 : (v.capacity - v.stock);
                  const pumpable = Math.max(0, v.stock - (v.capacity * 0.05));

                  return (
                    <tr key={v.id} className={`${isMaintenance ? 'bg-slate-50/80 grayscale' : 'hover:bg-indigo-50/30'} transition-colors`}>
                      <td className="px-6 py-4 text-slate-900 font-black">{v.name}</td>
                      <td className="px-6 py-4 text-center font-mono text-slate-500">{v.capacity.toFixed(3)}</td>
                      <td className="px-6 py-4 text-center">
                        <input 
                          type="number" 
                          step="0.001"
                          disabled={isMaintenance}
                          className={`w-32 p-2 border rounded-lg font-mono font-black text-center outline-none ${isMaintenance ? 'bg-slate-200 text-slate-400 border-slate-300' : 'bg-white border-indigo-100 focus:ring-2 ring-indigo-500 text-indigo-700 shadow-sm'}`}
                          value={v.stock}
                          onChange={(e) => handleUpdateVessel(locIdx, vIdx, 'stock', +e.target.value)}
                        />
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-emerald-600">
                        {isMaintenance ? '0.000' : pumpable.toFixed(3)}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-rose-500">
                        {ullage.toFixed(3)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <select 
                          className={`p-2 rounded-lg text-[10px] font-black uppercase tracking-tight outline-none border transition-all ${isMaintenance ? 'bg-rose-500 text-white border-rose-600' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}
                          value={v.status}
                          onChange={(e) => handleUpdateVessel(locIdx, vIdx, 'status', e.target.value as VesselStatus)}
                        >
                          {Object.values(VesselStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
                {/* Total row matching Excel */}
                <tr className="bg-rose-600 text-white font-black uppercase text-[10px]">
                  <td className="px-6 py-3">TOTAL / कुल</td>
                  <td className="px-6 py-3 text-center">{loc.vessels.reduce((a,c)=>a+c.capacity, 0).toFixed(3)}</td>
                  <td className="px-6 py-3 text-center">{loc.vessels.reduce((a,c)=>a+c.stock, 0).toFixed(3)}</td>
                  <td className="px-6 py-3 text-center">
                    {loc.vessels.reduce((a,v) => a + (v.status === VesselStatus.SERVICE ? Math.max(0, v.stock - (v.capacity * 0.05)) : 0), 0).toFixed(3)}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {loc.vessels.reduce((a,v) => {
                      const isM = v.status !== VesselStatus.SERVICE;
                      return a + (isM ? 0 : v.capacity - v.stock);
                    }, 0).toFixed(3)}
                  </td>
                  <td className="px-6 py-3 text-center">RECONCILED</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};