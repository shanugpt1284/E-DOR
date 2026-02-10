
import React, { useMemo } from 'react';
import { DORData, VesselStatus, ReportStatus, DOROverrides } from '../types';
import { IMS_INFO } from '../constants';

interface SummaryDashboardProps {
  data: DORData;
  updateOverrides: (newOverrides: Partial<DOROverrides>) => void;
  onDateChange?: (date: string) => void;
}

const SummaryDashboard: React.FC<SummaryDashboardProps> = ({ data, updateOverrides, onDateChange }) => {
  const { overrides } = data;
  
  // Extract report date components for precise cumulative and plan calculations
  const { reportDay, reportMonth, reportYear } = useMemo(() => {
    const d = new Date(data.date);
    let day, month, year;

    if (isNaN(d.getTime())) {
      const parts = data.date.split('/');
      if (parts.length === 3) {
        day = parseInt(parts[0]);
        month = parseInt(parts[1]) - 1; 
        year = parseInt(parts[2]);
      } else {
        const today = new Date();
        day = today.getDate();
        month = today.getMonth();
        year = today.getFullYear();
      }
    } else {
      day = d.getDate();
      month = d.getMonth();
      year = d.getFullYear();
    }
    return { reportDay: day, reportMonth: month, reportYear: year };
  }, [data.date]);

  const inputValue = useMemo(() => {
    const d = new Date(data.date);
    if (isNaN(d.getTime())) {
      // Handle DD/MM/YYYY fallback for input value formatting
      const parts = data.date.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
      return new Date().toISOString().split('T')[0];
    }
    return d.toISOString().split('T')[0];
  }, [data.date]);

  const throughputData = useMemo(() => {
    return data.ilpPlans.map(plan => {
      const dayActualMT = data.pumping
        .filter(p => {
          const pDate = new Date(p.entryDate);
          return p.destination === plan.location && pDate.getDate() === reportDay && pDate.getMonth() === reportMonth && pDate.getFullYear() === reportYear;
        })
        .reduce((sum, p) => sum + p.readings.receipt.calculated, 0);
      
      const dayUranPumpedMT = data.pumping
        .filter(p => {
          const pDate = new Date(p.entryDate);
          return p.destination === plan.location && pDate.getDate() === reportDay && pDate.getMonth() === reportMonth && pDate.getFullYear() === reportYear;
        })
        .reduce((sum, p) => sum + p.readings.uran.calculated, 0);

      const mtdActualMT = data.pumping
        .filter(p => {
          const pDate = new Date(p.entryDate);
          return p.destination === plan.location && 
                 pDate.getMonth() === reportMonth && 
                 pDate.getFullYear() === reportYear;
        })
        .reduce((sum, p) => sum + p.readings.receipt.calculated, 0);

      const mtdPlanMT = plan.dailyTarget * reportDay;
      const mtdVarMT = mtdActualMT - mtdPlanMT;

      const isBPC = plan.location === 'Shikrapur' || plan.location === 'Rasayani';
      const sources = isBPC 
        ? [
            { name: 'BPCL-MR (Direct)', ratio: 0.5 },
            { name: 'BPCL-Uran MSV', ratio: 0.5 }
          ]
        : [
            { name: 'HPCL-MR (Direct)', ratio: 0.4 },
            { name: 'HPCL-MR-AEGIS', ratio: 0.4 },
            { name: 'HPCL-Uran MSV', ratio: 0.2 }
          ];

      return {
        location: plan.location,
        dayActual: dayActualMT / 1000,
        dayPumped: dayUranPumpedMT / 1000,
        dayPlan: plan.dailyTarget / 1000,
        dayVar: (dayActualMT - plan.dailyTarget) / 1000,
        mdp: plan.monthlyTarget / 1000,
        mtdActual: mtdActualMT / 1000,
        mtdPlan: mtdPlanMT / 1000,
        mtdVar: mtdVarMT / 1000,
        sources: sources
      };
    });
  }, [data.pumping, data.ilpPlans, reportDay, reportMonth, reportYear]);

  const stockDetails = useMemo(() => {
    return data.locationStocks.map(loc => {
      const totalPumpable = loc.vessels.reduce((sum, v) => {
        return sum + (v.status === VesselStatus.SERVICE ? Math.max(0, v.stock - (v.capacity * 0.05)) : 0);
      }, 0);
      
      const totalStock = loc.vessels.reduce((sum, v) => sum + v.stock, 0);
      const totalUllage = loc.vessels.reduce((sum, v) => (v.status === VesselStatus.SERVICE ? sum + (v.capacity - v.stock) : sum), 0);
      
      const ilpMatch = data.ilpPlans.find(p => p.location === loc.location);
      const dailyPlan = ilpMatch ? ilpMatch.dailyTarget / 1000 : 1.170;

      const offtakeVal = parseFloat(overrides.offtake[loc.location] || '0');
      const coverage = offtakeVal > 0 ? (totalStock / offtakeVal) : 0;

      return {
        location: loc.location,
        displayName: loc.location.includes('Chakan') ? 'HPC CHAKAN' : 
                     loc.location.includes('Shikrapur') ? 'BPC SHIKRAPUR' : 
                     loc.location.includes('Patalganga') ? 'HPC PTLG' :
                     loc.location.includes('Rasayani') ? 'BPC RSYN' :
                     loc.location.toUpperCase(),
        plan: dailyPlan,
        offtake: offtakeVal,
        stock: totalPumpable,
        ullage: totalUllage,
        coverage
      };
    });
  }, [data.locationStocks, data.ilpPlans, overrides.offtake]);

  const totalNotAttr = data.shutdowns
    .filter(s => s.category === 'Not Attributable')
    .reduce((acc, s) => {
      const [h, m] = s.duration.split(':').map(Number);
      return acc + (h * 60 + m);
    }, 0);

  const totalAttr = data.shutdowns
    .filter(s => s.category === 'Attributable')
    .reduce((acc, s) => {
      const [h, m] = s.duration.split(':').map(Number);
      return acc + (h * 60 + m);
    }, 0);

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')} hrs ${String(m).padStart(2, '0')} mins`;
  };

  const hpcRequiredTotal = (throughputData[0]?.dayPlan || 0) + (throughputData[1]?.dayPlan || 0);
  const bpcRequiredTotal = (throughputData[2]?.dayPlan || 0) + (throughputData[3]?.dayPlan || 0);

  const hpcBlockRows = (throughputData[0]?.sources?.length || 0) + (throughputData[1]?.sources?.length || 0);
  const bpcBlockRows = (throughputData[2]?.sources?.length || 0) + (throughputData[3]?.sources?.length || 0);

  const statusColor = data.status === ReportStatus.APPROVED ? 'text-emerald-600 border-emerald-500 bg-emerald-50' :
                     data.status === ReportStatus.REVIEWED ? 'text-amber-600 border-amber-500 bg-amber-50' :
                     data.status === ReportStatus.SUBMITTED ? 'text-indigo-600 border-indigo-500 bg-indigo-50' :
                     'text-slate-500 border-slate-400 bg-slate-50';

  return (
    <div className="bg-white min-h-screen text-slate-800 font-sans p-4 space-y-4">
      {/* IMS Formal Header */}
      <table className="w-full border-collapse border border-slate-400 text-[10px]">
        <tbody>
          <tr>
            <td rowSpan={2} className="w-[180px] p-2 border border-slate-400 bg-white align-middle text-center">
              <div className="flex flex-col items-center justify-center p-2 min-h-[145px]">
                <img 
                  src="https://www.logo.wine/a/logo/Hindustan_Petroleum/Hindustan_Petroleum-Logo.wine.svg" 
                  alt="HPCL Logo" 
                  className="w-full h-auto max-h-[120px] object-contain"
                />
              </div>
            </td>
            <td colSpan={6} className="text-center font-black text-lg py-2 uppercase border border-slate-400">
              Hindustan Petroleum Corporation Limited
              <div className="text-xs font-bold">URAN CHAKAN SHIKRAPUR LPG PIPELINE (UCSPL)</div>
            </td>
          </tr>
          <tr>
            <td className="w-1/6 p-2 font-black border border-slate-400">TITLE:</td>
            <td colSpan={5} className="text-center font-black text-sm p-2 border border-slate-400">Daily Operating Report (DOR)</td>
          </tr>
          <tr className="bg-slate-50 text-[9px] font-bold">
            <td className="p-2 border border-slate-400">ISSUE NO. : {IMS_INFO.issueNo}</td>
            <td className="p-2 border border-slate-400 text-center">REVISION NO. : {IMS_INFO.revisionNo}</td>
            <td className="p-2 border border-slate-400 text-center">EFFECTIVE DATE : {IMS_INFO.effectiveDate}</td>
            <td className="p-2 border border-slate-400 text-center">DOCUMENT NO. {IMS_INFO.documentNo}</td>
            <td className="p-2 border border-slate-400 text-right">SHEET : 1 OF 1</td>
          </tr>
        </tbody>
      </table>

      {/* DOR Status & Date Bar with Interactive Date Selector */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
           <div className="bg-amber-400 px-4 py-1.5 text-[11px] font-black border border-slate-400 uppercase shadow-sm">Reporting Date</div>
           <div className="relative">
             <input 
               type="date"
               className="bg-amber-100 px-4 py-1.5 text-[11px] font-black border border-slate-400 tracking-wider outline-none focus:ring-2 ring-amber-500 transition-all cursor-pointer"
               value={inputValue}
               onChange={(e) => onDateChange && onDateChange(e.target.value)}
             />
             <div className="absolute inset-0 pointer-events-none flex items-center justify-end px-3">
               <svg className="w-3 h-3 text-amber-700" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
             </div>
           </div>
        </div>
        
        <div className="flex items-center space-x-2">
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest:">Workflow Status:</div>
           <div className={`px-6 py-1.5 text-[11px] font-black border uppercase tracking-widest ${statusColor} shadow-sm`}>
             {data.status}
           </div>
        </div>
      </div>

      {/* Main Throughput Section */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-slate-400 text-[9px] text-center">
          <thead>
            <tr className="bg-teal-600 text-white font-black uppercase">
              <th className="border border-slate-400 py-1" colSpan={6}>Thruput Day (TMT)</th>
              <th className="border border-slate-400 py-1" colSpan={4}>Thruput Month (TMT)</th>
              <th className="border border-slate-400 py-1" rowSpan={2}>Required Daily thruput</th>
              <th className="border border-slate-400 py-1" rowSpan={2}>Reason Day Short Fall</th>
              <th className="border border-slate-400 py-1" rowSpan={2}>Reason Month Cum short fall</th>
              <th className="border border-slate-400 py-1" rowSpan={2}>Remarks</th>
            </tr>
            <tr className="bg-emerald-100 font-black">
              <th className="border border-slate-400 py-1 uppercase">Pumping Location</th>
              <th className="border border-slate-400 py-1 uppercase">Qty Pumped (URAN)</th>
              <th className="border border-slate-400 py-1 uppercase">Reciept Location</th>
              <th className="border border-slate-400 py-1 uppercase">Qty Received</th>
              <th className="border border-slate-400 py-1 uppercase">Plan (ILP)</th>
              <th className="border border-slate-400 py-1 uppercase">Variation</th>
              <th className="border border-slate-400 py-1 uppercase">MDP</th>
              <th className="border border-slate-400 py-1 uppercase">MTD Actual</th>
              <th className="border border-slate-400 py-1 uppercase">Cum. Plan</th>
              <th className="border border-slate-400 py-1 uppercase">Variation</th>
            </tr>
          </thead>
          <tbody>
            {throughputData.map((row, idx) => {
              const isBPC = row.location === 'Shikrapur' || row.location === 'Rasayani';
              const prefix = isBPC ? 'BPC ' : 'HPC ';
              const locName = isBPC ? (row.location === 'Shikrapur' ? 'SHIKRAPUR' : 'RASAYANI') : row.location.toUpperCase();
              
              const showMergedRequired = idx === 0 || idx === 2;
              const mergedRequiredVal = idx === 0 ? hpcRequiredTotal : bpcRequiredTotal;
              const mergedRowSpan = idx === 0 ? hpcBlockRows : bpcBlockRows;

              const locRowSpan = row.sources.length;

              return (
                <React.Fragment key={idx}>
                  {row.sources.map((source, sIdx) => {
                    const isFirstSource = sIdx === 0;
                    return (
                      <tr key={source.name} className="bg-orange-50/50">
                        <td className="border border-slate-400 font-bold p-1 text-left uppercase text-[8px]">{source.name}</td>
                        <td className="border border-slate-400 p-1 font-mono">{(row.dayPumped * source.ratio).toFixed(2)}</td>
                        
                        {isFirstSource && (
                          <>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-black bg-white uppercase">{prefix}{locName}</td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-mono bg-white">{row.dayActual.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-mono bg-white">{row.dayPlan.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className={`border border-slate-400 font-mono font-black bg-white ${row.dayVar < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{row.dayVar.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-mono bg-indigo-50/30">{row.mdp.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-mono bg-indigo-50/30 font-black">{row.mtdActual.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 font-mono bg-indigo-50/30 font-black text-indigo-900">{row.mtdPlan.toFixed(2)}</td>
                            <td rowSpan={locRowSpan} className={`border border-slate-400 font-mono font-black ${row.mtdVar < 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{row.mtdVar.toFixed(2)}</td>
                          </>
                        )}
                        
                        {isFirstSource && showMergedRequired && (
                          <td rowSpan={mergedRowSpan} className="border border-slate-400 font-mono bg-slate-50 font-black text-indigo-900 text-[11px]">{mergedRequiredVal.toFixed(2)}</td>
                        )}

                        {isFirstSource && (
                          <>
                            <td rowSpan={locRowSpan} className="border border-slate-400 p-0">
                              <textarea 
                                className="w-full h-full min-h-[40px] border-none bg-white text-center text-[7.5px] font-bold p-1 resize-none outline-none focus:ring-1 ring-inset ring-indigo-500 leading-tight"
                                value={overrides.reasonDay[row.location]}
                                onChange={(e) => updateOverrides({ reasonDay: { ...overrides.reasonDay, [row.location]: e.target.value } })}
                              />
                            </td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 p-0">
                              <textarea 
                                className="w-full h-full min-h-[40px] border-none bg-white text-center text-[7.5px] font-bold p-1 resize-none outline-none focus:ring-1 ring-inset ring-indigo-500 leading-tight"
                                value={overrides.reasonMonth[row.location]}
                                onChange={(e) => updateOverrides({ reasonMonth: { ...overrides.reasonMonth, [row.location]: e.target.value } })}
                              />
                            </td>
                            <td rowSpan={locRowSpan} className="border border-slate-400 p-0">
                              <textarea 
                                className="w-full h-full min-h-[40px] border-none bg-slate-50 text-center text-[7.5px] font-bold p-1 resize-none outline-none focus:ring-1 ring-inset ring-indigo-500 leading-tight"
                                value={overrides.remarks[row.location]}
                                onChange={(e) => updateOverrides({ remarks: { ...overrides.remarks, [row.location]: e.target.value } })}
                              />
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
            <tr className="bg-orange-100 font-black text-[11px] uppercase">
              <td className="border border-slate-400 p-1">Total U.C.S.P.L</td>
              <td className="border border-slate-400 p-1">{throughputData.reduce((a,c)=>a+c.dayPumped, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1">-</td>
              <td className="border border-slate-400 p-1">{throughputData.reduce((a,c)=>a+c.dayActual, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1">{throughputData.reduce((a,c)=>a+c.dayPlan, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1">{throughputData.reduce((a,c)=>a+c.dayVar, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1 font-mono font-black text-amber-900">{throughputData.reduce((a,c)=>a+c.mdp, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1 font-mono font-black text-amber-900">{throughputData.reduce((a,c)=>a+c.mtdActual, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1 font-mono font-black text-amber-900">{throughputData.reduce((a,c)=>a+c.mtdPlan, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1 font-mono font-black text-amber-900">{throughputData.reduce((a,c)=>a+c.mtdVar, 0).toFixed(2)}</td>
              <td className="border border-slate-400 p-1 font-mono font-black text-amber-900">{(hpcRequiredTotal + bpcRequiredTotal).toFixed(2)}</td>
              <td colSpan={3} className="border border-slate-400 bg-slate-100"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <table className="w-full border-collapse border border-slate-400 bg-white shadow-sm">
        <tbody>
          <tr>
            <td className="w-1/3 border-r border-slate-400 align-top p-0">
              <div className="bg-emerald-200 text-center py-2 text-[9px] font-black border-b border-slate-400 uppercase tracking-tighter">UCSPL Stock and Ullage details</div>
              <table className="w-full border-collapse text-[7.5px] table-fixed">
                <thead>
                  <tr className="bg-emerald-50 font-black text-center divide-x divide-slate-400">
                    <th className="py-2 w-[35%] uppercase px-1 leading-none tracking-tighter border-b border-slate-400">Location</th>
                    {stockDetails.map(s => <th key={s.location} className="py-2 border-b border-slate-400 uppercase text-[7px] tracking-tighter leading-none">{s.displayName}</th>)}
                  </tr>
                </thead>
                <tbody className="text-center font-bold divide-y divide-slate-400">
                  <tr className="divide-x divide-slate-400">
                    <td className="bg-emerald-50 text-left px-1 py-1.5 uppercase leading-none tracking-tighter">Pumping/Receipt plan (TMT)</td>
                    {stockDetails.map(s => <td key={s.location} className="text-rose-500 font-mono font-black">{s.plan.toFixed(3)}</td>)}
                  </tr>
                  <tr className="divide-x divide-slate-400">
                    <td className="bg-emerald-50 text-left px-1 py-1.5 uppercase leading-none tracking-tighter">Offtake(TMT)</td>
                    {stockDetails.map(s => (
                      <td key={s.location} className="p-0">
                        <input 
                          className="w-full h-full border-none bg-white text-center font-mono font-black focus:ring-1 ring-inset ring-indigo-500 outline-none p-1 text-[7.5px]"
                          value={overrides.offtake[s.location]}
                          onChange={(e) => updateOverrides({ offtake: { ...overrides.offtake, [s.location]: e.target.value } })}
                        />
                      </td>
                    ))}
                  </tr>
                  <tr className="divide-x divide-slate-400 bg-slate-50">
                    <td className="bg-emerald-50 text-left px-1 py-1.5 uppercase leading-none tracking-tighter">Pumpable Stock (TMT)</td>
                    {stockDetails.map(s => <td key={s.location} className="text-blue-700 font-mono font-black">{s.stock.toFixed(3)}</td>)}
                  </tr>
                  <tr className="divide-x divide-slate-400 bg-rose-50/30">
                    <td className="bg-emerald-50 text-left px-1 py-1.5 uppercase leading-none tracking-tighter">Ullage(TMT)</td>
                    {stockDetails.map(s => <td key={s.location} className="text-rose-600 font-mono font-black">{s.ullage.toFixed(3)}</td>)}
                  </tr>
                  <tr className="divide-x divide-slate-400 bg-emerald-50/40">
                    <td className="bg-emerald-50 text-left px-1 py-1.5 uppercase leading-none tracking-tighter">Coverage(Days)</td>
                    {stockDetails.map(s => <td key={s.location} className="font-black text-slate-900">{s.coverage.toFixed(1)}</td>)}
                  </tr>
                </tbody>
              </table>
            </td>

            <td className="w-1/3 border-r border-slate-400 align-top p-0">
              <div className="font-black border-b border-slate-400 py-2 uppercase text-center text-[9px] bg-slate-50">Shutdown Details:</div>
              <div className="p-2 text-[8px] h-full bg-white">
                <div className="font-bold border-b border-slate-200 pb-1 mb-2">Total shut down (not attributable) = {formatMins(totalNotAttr)}</div>
                <div className="font-bold border-b border-slate-200 pb-1 mb-2">Total shut down (attributable) = {formatMins(totalAttr)}</div>
                <div className="text-slate-500 font-black text-[7px] mb-1 uppercase tracking-tighter italic">Operational Remarks :</div>
                <ul className="list-disc pl-4 space-y-1">
                  {data.shutdowns.filter(s => {
                    const sDate = new Date(s.date);
                    return sDate.getDate() === reportDay && sDate.getMonth() === reportMonth && sDate.getFullYear() === reportYear;
                  }).map(s => (
                    <li key={s.id} className="text-[7.5px] leading-tight">
                      <span className="font-bold">{s.startTime}-{s.endTime}:</span> {s.reason} ({s.duration}) <span className="text-rose-600 font-bold">[{s.lossMT.toFixed(2)} MT Loss]</span>
                      {s.remark && <div className="text-slate-500 italic mt-0.5 ml-[-10px]">— {s.remark}</div>}
                    </li>
                  ))}
                  {data.shutdowns.filter(s => {
                    const sDate = new Date(s.date);
                    return sDate.getDate() === reportDay && sDate.getMonth() === reportMonth && sDate.getFullYear() === reportYear;
                  }).length === 0 && <li className="text-slate-300">NIL Operational Disruptions</li>}
                </ul>
              </div>
            </td>

            <td className="w-1/3 align-top p-0">
              <div className="bg-slate-800 text-white font-black border-b border-slate-400 py-2 uppercase text-center text-[9px]">Administrative Overview</div>
              <table className="w-full text-[8px] border-collapse font-bold">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 bg-slate-50 w-1/2">QC / Product Quality Issues:</td>
                    <td className="p-0">
                      <input className="w-full p-2 border-none bg-white" value={overrides.qcIssues} onChange={e => updateOverrides({ qcIssues: e.target.value })} />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 bg-slate-50">Slowdown / Speed Restrictions:</td>
                    <td className="p-0">
                      <input className="w-full p-2 border-none bg-white" value={overrides.slowDown} onChange={e => updateOverrides({ slowDown: e.target.value })} />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 bg-slate-50">Incident / Safety Report:</td>
                    <td className="p-0">
                      <input className="w-full p-2 border-none bg-white" value={overrides.incident} onChange={e => updateOverrides({ incident: e.target.value })} />
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 bg-slate-50">Audit / General Remarks:</td>
                    <td className="p-0">
                      <input className="w-full p-2 border-none bg-white" value={overrides.auditRemarks} onChange={e => updateOverrides({ auditRemarks: e.target.value })} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default SummaryDashboard;
