import React, { useMemo } from 'react';
import { DORData, ReportStatus, VesselStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';

interface InfographicDashboardProps {
  data: DORData;
  onDateChange?: (date: string) => void;
}

/**
 * Premium Executive Bullet Graph Component
 * Features:
 * 1. Professional Gradient Card Background
 * 2. Full-height Actual Bar with L-R Gradients
 * 3. Integrated Target Labeling and High-Precision Track
 * 4. Micro-metric Footer for detailed audit review
 */
const BulletGraph: React.FC<{
  value: number;
  target: number;
  label: string;
  unit: string;
  isLossMetric?: boolean;
}> = ({ value, target, label, unit, isLossMetric }) => {
  const achievement = value / (target || 1);
  const variance = ((value - target) / (target || 1)) * 100;

  // COLOR LOGIC (Muted Enterprise Palette)
  let barGradient = "from-amber-400 to-amber-500";
  let glowColor = "rgba(245, 158, 11, 0.2)";
  
  if (isLossMetric && value > 0) {
    barGradient = "from-rose-500 to-rose-600";
    glowColor = "rgba(225, 29, 72, 0.2)";
  } else if (!isLossMetric) {
    if (achievement >= 0.9 && achievement <= 1.0) {
      barGradient = "from-teal-400 to-teal-500";
      glowColor = "rgba(20, 184, 166, 0.2)";
    } else if (achievement > 1.0) {
      barGradient = "from-indigo-500 to-indigo-600";
      glowColor = "rgba(79, 70, 229, 0.3)";
    }
  }

  // Visual scaling logic (115% buffer for overflow visibility)
  const scaleMax = Math.max(target, value) * 1.15 || 100;
  const actualWidth = (value / scaleMax) * 100;
  const targetLeft = (target / scaleMax) * 100;

  return (
    <div className="w-full bg-gradient-to-b from-white to-slate-50/50 p-8 rounded-[24px] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
      {/* Subtle Card Glow Effect */}
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full blur-3xl opacity-10 bg-indigo-500"></div>

      {/* Header: Title and Large Value */}
      <div className="flex flex-col mb-8">
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2 leading-none">
          {label}
        </h4>
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline space-x-3">
            <span className="text-5xl font-black text-slate-900 tracking-tighter leading-none drop-shadow-sm">
              {value.toFixed(1)}
            </span>
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{unit}</span>
          </div>
          <div className={`flex items-center space-x-1 font-black text-sm px-3 py-1 rounded-full border ${
            variance >= 0 ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-rose-50 text-rose-600 border-rose-100'
          }`}>
            <span className="text-[10px]">{variance >= 0 ? '▲' : '▼'}</span>
            <span>{Math.abs(variance).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Bullet Graph Visualization */}
      <div className="relative mb-6">
        {/* Graph Track (Background) */}
        <div className="relative h-[18px] w-full bg-slate-200/40 rounded-full border border-slate-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] overflow-visible">
          
          {/* Actual Bar (Primary Focus) */}
          <div 
            className={`absolute top-0 left-0 h-full bg-gradient-to-r ${barGradient} rounded-full transition-all duration-700 ease-out`}
            style={{ 
                width: `${actualWidth}%`,
                boxShadow: `0 4px 12px ${glowColor}`
            }}
          >
            {/* Overflow Highlight Cap */}
            {achievement > 1 && (
                <div className="absolute right-0 top-0 h-full w-4 bg-white/20 blur-[1px] rounded-r-full"></div>
            )}
          </div>

          {/* Target Marker (Thin Vertical Line) */}
          <div 
            className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-slate-800 z-10 transition-all duration-700"
            style={{ left: `calc(${targetLeft}% - 1px)` }}
          >
            {/* Target Label Above Marker */}
            <div className="absolute -top-5 left-1/2 -translate-x-1/2">
               <span className="text-[8px] font-black text-slate-800 uppercase tracking-tighter whitespace-nowrap bg-white px-1.5 py-0.5 rounded shadow-sm border border-slate-100">
                  TARGET
               </span>
            </div>
          </div>
        </div>
      </div>

      {/* Supporting Micro-metrics Footer */}
      <div className="flex items-center justify-center space-x-4 pt-4 border-t border-slate-100/80">
        <div className="flex items-center space-x-1.5">
           <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Actual:</span>
           <span className="text-[10px] font-black text-slate-700">{value.toFixed(1)}</span>
        </div>
        <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
        <div className="flex items-center space-x-1.5">
           <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Target:</span>
           <span className="text-[10px] font-black text-slate-700">{target.toFixed(1)}</span>
        </div>
        <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
        <div className="flex items-center space-x-1.5">
           <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Yield:</span>
           <span className={`text-[10px] font-black ${achievement >= 1 ? 'text-indigo-600' : 'text-slate-700'}`}>
             {(achievement * 100).toFixed(1)}%
           </span>
        </div>
      </div>
    </div>
  );
};

const InfographicDashboard: React.FC<InfographicDashboardProps> = ({ data, onDateChange }) => {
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

  const dashboardData = useMemo(() => {
    return data.ilpPlans.map(plan => {
      const dayActual = data.pumping
        .filter(p => {
          const pDate = new Date(p.entryDate);
          return p.destination === plan.location && pDate.getDate() === reportDay && pDate.getMonth() === reportMonth && pDate.getFullYear() === reportYear;
        })
        .reduce((sum, p) => sum + p.readings.receipt.calculated, 0);

      const mtdActual = data.pumping
        .filter(p => {
          const pDate = new Date(p.entryDate);
          return p.destination === plan.location && pDate.getMonth() === reportMonth && pDate.getFullYear() === reportYear;
        })
        .reduce((sum, p) => sum + p.readings.receipt.calculated, 0);

      return {
        location: plan.location,
        dayActual: dayActual / 1000,
        dayILP: plan.dailyTarget / 1000,
        dayAOP: (plan.aopDailyTarget || (plan.monthlyTarget * 12 / 365)) / 1000,
        mtdActual: mtdActual / 1000,
        mtdILP: (plan.dailyTarget * reportDay) / 1000,
        mtdAOP: ((plan.aopDailyTarget || (plan.monthlyTarget * 12 / 365)) * reportDay) / 1000
      };
    });
  }, [data.pumping, data.ilpPlans, reportDay, reportMonth, reportYear]);

  const totals = useMemo(() => {
    return dashboardData.reduce((acc, curr) => ({
      dayActual: acc.dayActual + curr.dayActual,
      dayILP: acc.dayILP + curr.dayILP,
      mtdActual: acc.mtdActual + curr.mtdActual,
      mtdILP: acc.mtdILP + curr.mtdILP,
    }), { dayActual: 0, dayILP: 0, mtdActual: 0, mtdILP: 0 });
  }, [dashboardData]);

  const shutdownStats = useMemo(() => {
    const totalAttrMins = data.shutdowns
      .filter(s => s.category === 'Attributable')
      .reduce((acc, s) => {
        const [h, m] = s.duration.split(':').map(Number);
        return acc + (h * 60 + m);
      }, 0);
    return { usedHours: totalAttrMins / 60 };
  }, [data.shutdowns]);

  const stockPerformanceData = useMemo(() => {
    return data.locationStocks.map(loc => {
      const totalCapacity = loc.vessels.reduce((sum, v) => sum + v.capacity, 0);
      const totalStock = loc.vessels.reduce((sum, v) => sum + v.stock, 0);
      const totalPumpable = loc.vessels.reduce((sum, v) => {
        return sum + (v.status === VesselStatus.SERVICE ? Math.max(0, v.stock - (v.capacity * 0.05)) : 0);
      }, 0);
      const offtakeVal = parseFloat(data.overrides.offtake[loc.location] || '1.0');
      return {
        location: loc.location,
        pumpable: totalPumpable,
        utilization: totalCapacity > 0 ? (totalPumpable / totalCapacity) * 100 : 0,
        coverage: totalStock / (offtakeVal || 1)
      };
    });
  }, [data.locationStocks, data.overrides.offtake]);

  const COLORS = {
    ACTUAL: "#38bdf8", // Vibrant Sky
    MTD: "#a855f7",    // Vibrant Purple
  };

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      {/* Header Section */}
      <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Operational Analytics</h1>
          <p className="text-blue-400 text-[11px] font-black uppercase tracking-[0.4em] mt-2 flex items-center">
            <span className="w-3 h-3 bg-blue-500 rounded-full mr-3 animate-pulse"></span>
            Unified Control Dashboard (UCSPL)
          </p>
        </div>
        <div className="flex space-x-6 mt-8 md:mt-0 relative z-10">
          <div className="bg-slate-800/60 backdrop-blur-2xl px-8 py-4 rounded-[2rem] border border-white/20 text-center shadow-inner group hover:border-blue-400/50 transition-all">
             <span className="block text-[9px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2 opacity-80">Operational Period</span>
             <div className="relative flex items-center justify-center">
               <input 
                 type="date"
                 className="bg-transparent text-lg font-black text-white outline-none cursor-pointer appearance-none w-full text-center"
                 value={data.date}
                 onChange={(e) => onDateChange && onDateChange(e.target.value)}
               />
               <div className="absolute right-[-10px] pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity">
                  <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
               </div>
             </div>
          </div>
          <div className={`px-8 py-4 rounded-3xl border-2 font-black uppercase text-xs tracking-widest flex items-center shadow-lg ${
            data.status === ReportStatus.APPROVED ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : 'bg-amber-500/20 text-amber-400 border-amber-500/50'
          }`}>
            {data.status}
          </div>
        </div>
      </div>

      {/* Premium Bullet Graph KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <BulletGraph 
            value={totals.dayActual} 
            target={totals.dayILP} 
            label="Daily Throughput" 
            unit="TMT" 
        />
        <BulletGraph 
            value={totals.mtdActual} 
            target={totals.mtdILP} 
            label="MTD Cumulative Throughput" 
            unit="TMT" 
        />
        <BulletGraph 
            value={shutdownStats.usedHours} 
            target={48} 
            label="Attributable Shutdown Tracker" 
            unit="Hours" 
            isLossMetric={true}
        />
      </div>

      {/* Breakdown Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-xl h-[560px] flex flex-col">
           <div className="mb-10 flex justify-between items-center">
             <div>
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Day Performance</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location-wise Throughput (TMT)</p>
             </div>
             <div className="flex space-x-4">
                <LegendItem color={COLORS.ACTUAL} label="Actual" />
                <LegendItem color="#fcd34d" label="ILP" />
                <LegendItem color="#d8b4fe" label="AOP" />
             </div>
           </div>
           <div className="flex-1">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={dashboardData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="location" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900 }} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900 }} />
                 <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', fontWeight: 900, textTransform: 'uppercase' }} />
                 <Bar dataKey="dayActual" name="Actual" fill={COLORS.ACTUAL} radius={[8, 8, 0, 0]} barSize={28}>
                    <LabelList dataKey="dayActual" position="top" fill="#64748b" fontSize={10} fontWeight={900} />
                 </Bar>
                 <Bar dataKey="dayILP" name="ILP" fill="#fcd34d" radius={[8, 8, 0, 0]} barSize={28} />
                 <Bar dataKey="dayAOP" name="AOP" fill="#d8b4fe" radius={[8, 8, 0, 0]} barSize={28} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-xl h-[560px] flex flex-col">
           <div className="mb-10 flex justify-between items-center">
             <div>
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">MTD Progress</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Cumulative Variance (TMT)</p>
             </div>
             <div className="flex space-x-4">
                <LegendItem color={COLORS.MTD} label="Actual" />
                <LegendItem color="#fcd34d" label="ILP" />
                <LegendItem color="#d8b4fe" label="AOP" />
             </div>
           </div>
           <div className="flex-1">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={dashboardData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="location" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900 }} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 900 }} />
                 <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', fontWeight: 900, textTransform: 'uppercase' }} />
                 <Bar dataKey="mtdActual" name="MTD Actual" fill={COLORS.MTD} radius={[8, 8, 0, 0]} barSize={28}>
                    <LabelList dataKey="mtdActual" position="top" fill="#64748b" fontSize={10} fontWeight={900} />
                 </Bar>
                 <Bar dataKey="mtdILP" name="MTD ILP" fill="#fcd34d" radius={[8, 8, 0, 0]} barSize={28} />
                 <Bar dataKey="mtdAOP" name="MTD AOP" fill="#d8b4fe" radius={[8, 8, 0, 0]} barSize={28} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Inventory Visualization */}
      <div className="bg-white p-16 rounded-[4rem] border border-slate-200 shadow-xl overflow-hidden relative">
         <div className="mb-14">
           <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Terminal Inventory</h3>
           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Pumpable Batch Availability (TMT)</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
           {stockPerformanceData.map((item) => (
             <div key={item.location} className="group p-10 bg-slate-50 rounded-[3.5rem] border border-slate-100 flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-500">
                <span className="text-xl font-black text-slate-800 uppercase mb-6 tracking-tighter">{item.location}</span>
                
                <div className="flex items-baseline space-x-1 mb-4">
                  <span className="text-xl font-black text-slate-900 tracking-tighter">{item.pumpable.toFixed(3)}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">TMT</span>
                </div>
                
                {/* MSV Bullet Visual */}
                <div className="w-full h-24 relative bg-slate-200 rounded-full border-4 border-slate-300 overflow-hidden shadow-inner mt-4 flex items-end">
                  <div 
                    className="w-full transition-all duration-1500 ease-in-out relative"
                    style={{ 
                      height: `${Math.min(100, item.utilization)}%`, 
                      backgroundColor: '#facc15' 
                    }}
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/40 shadow-sm"></div>
                  </div>
                  <div className="absolute inset-0 rounded-full pointer-events-none border border-black/5 shadow-[inset_0_8px_16px_rgba(0,0,0,0.05)]"></div>
                  <div className="absolute top-3 left-1/4 right-1/4 h-2 bg-white/20 rounded-full blur-[2px]"></div>
                </div>
                
                <div className="mt-8 flex flex-col items-center space-y-4">
                   <div className="bg-white px-6 py-2 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Utilization</span>
                      <span className="text-lg font-black text-slate-900">{(item.utilization).toFixed(1)}%</span>
                   </div>
                   <div className="bg-white px-6 py-2 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Coverage</span>
                      <span className="text-lg font-black text-slate-900">{item.coverage.toFixed(1)} <span className="text-[10px]">Days</span></span>
                   </div>
                </div>
             </div>
           ))}
         </div>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center space-x-2">
    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></div>
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
  </div>
);

export default InfographicDashboard;