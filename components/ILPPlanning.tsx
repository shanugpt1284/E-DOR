import React, { useMemo } from 'react';
import { ILPPlan } from '../types';

interface ILPPlanningProps {
  plans: ILPPlan[];
  onUpdate: (plans: ILPPlan[]) => void;
  reportDate?: string;
}

const ILPPlanning: React.FC<ILPPlanningProps> = ({ plans, onUpdate, reportDate }) => {
  // Calculate days in the month for the current DOR date
  const daysInMonth = useMemo(() => {
    let date = new Date();
    if (reportDate) {
      const parsed = new Date(reportDate);
      if (!isNaN(parsed.getTime())) {
        date = parsed;
      } else {
        // Handle DD/MM/YYYY format fallback
        const parts = reportDate.split('/');
        if (parts.length === 3) {
          date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        }
      }
    }
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }, [reportDate]);

  const handleILPUpdate = (index: number, value: number) => {
    const newPlans = [...plans];
    newPlans[index] = { 
      ...newPlans[index], 
      monthlyTarget: value,
      dailyTarget: value / daysInMonth
    };
    onUpdate(newPlans);
  };

  const handleCombinedAOPUpdate = (totalMonthlyAOP: number) => {
    const count = plans.length || 1;
    const share = totalMonthlyAOP / count;
    const dailyShare = share / daysInMonth;

    const newPlans = plans.map(plan => ({
      ...plan,
      aopMonthlyTarget: share,
      aopDailyTarget: dailyShare
    }));
    onUpdate(newPlans);
  };

  const totals = plans.reduce(
    (acc, plan) => ({
      monthlyILP: acc.monthlyILP + plan.monthlyTarget,
      dailyILP: acc.dailyILP + plan.dailyTarget,
      aopMonthly: acc.aopMonthly + (plan.aopMonthlyTarget || 0),
      aopDaily: acc.aopDaily + (plan.aopDailyTarget || 0),
    }),
    { monthlyILP: 0, dailyILP: 0, aopMonthly: 0, aopDaily: 0 }
  );

  return (
    <div className="space-y-8 max-w-[1550px] mx-auto pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Logistic Targets Planning</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Configure Operational & Annual Operating Plan Thresholds</p>
        </div>
        
        {/* Combined AOP Configuration Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] shadow-2xl w-full md:w-auto min-w-[320px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-emerald-500/20 transition-colors"></div>
          <div className="relative z-10">
            <label className="block text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-3">Network AOP Target (Monthly MT)</label>
            <div className="flex items-center space-x-4">
              <input 
                type="number" 
                className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white font-mono text-xl font-black outline-none focus:ring-2 ring-emerald-500 w-full md:w-48 shadow-inner"
                value={totals.aopMonthly}
                onChange={(e) => handleCombinedAOPUpdate(+e.target.value)}
              />
              <div className="text-right">
                <span className="block text-[8px] font-black text-slate-500 uppercase">Daily Network AOP</span>
                <span className="text-emerald-400 font-mono font-black text-sm">{totals.aopDaily.toFixed(1)} MT</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* ILP Planning Table */}
        <div className="lg:col-span-3 bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-indigo-900 text-white px-8 py-5 flex justify-between items-center">
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Industry Logistics Plan (ILP) Matrix</h3>
            <span className="text-[10px] font-bold opacity-60 px-3 py-1 bg-white/10 rounded-full uppercase">
              {daysInMonth} Days Operational Cycle
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase font-black text-[10px] border-b divide-x divide-slate-100">
                  <th className="px-8 py-5 text-left w-[300px]">Location</th>
                  <th className="px-8 py-5 text-center">Monthly Target (MT)</th>
                  <th className="px-8 py-5 text-center">Daily Target (MT)</th>
                  <th className="px-8 py-5 text-center">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold">
                {plans.map((plan, idx) => (
                  <tr key={plan.location} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-4">
                        <div className="w-3 h-3 rounded-full bg-indigo-500 shadow-sm shadow-indigo-200"></div>
                        <span className="text-slate-900 uppercase font-black tracking-tight text-base">{plan.location}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <input 
                        type="number" 
                        className="w-40 p-3 border border-slate-200 rounded-2xl font-mono text-center bg-white focus:ring-2 ring-indigo-500 outline-none shadow-sm transition-all text-sm font-black"
                        value={plan.monthlyTarget}
                        onChange={(e) => handleILPUpdate(idx, +e.target.value)}
                      />
                    </td>
                    <td className="px-8 py-5 text-center font-mono text-indigo-700 text-base">
                      {plan.dailyTarget.toFixed(2)}
                    </td>
                    <td className="px-8 py-5 text-center text-[10px] font-black text-slate-300 uppercase">Metric Tons</td>
                  </tr>
                ))}
                <tr className="bg-indigo-50 text-indigo-900 font-black uppercase text-xs">
                  <td className="px-8 py-6">Consolidated ILP Throughput</td>
                  <td className="px-8 py-6 text-center font-mono text-lg">{totals.monthlyILP.toFixed(0)}</td>
                  <td className="px-8 py-6 text-center font-mono text-lg">{totals.dailyILP.toFixed(1)}</td>
                  <td className="px-8 py-6 text-center">RECONCILED</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Cards Side Column */}
        <div className="space-y-6">
          <div className="p-8 bg-white rounded-[2rem] border border-slate-200 shadow-lg">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Target Logic</h4>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              <span className="text-indigo-600 font-black">ILP:</span> Industry Logistic Plans are location-specific and define the daily operational variance in the DOR Summary.
            </p>
            <div className="h-[1px] bg-slate-100 my-4"></div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              <span className="text-slate-900 font-black">AOP:</span> The Annual Operating Plan is a single unified goal for the entire UCSPL network. Changing the combined target automatically re-distributes metrics for the executive dashboard.
            </p>
          </div>

          <div className="p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100 shadow-lg">
             <span className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Network Capacity Utilization</span>
             <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-black text-emerald-700 tracking-tighter">
                  {((totals.monthlyILP / 140000) * 100).toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-emerald-500 uppercase">of Nominal</span>
             </div>
             <div className="w-full h-1.5 bg-emerald-200 rounded-full mt-4 overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (totals.monthlyILP / 140000) * 100)}%` }}></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ILPPlanning;