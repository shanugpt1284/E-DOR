
import React from 'react';
import { PipelineSegment } from '../types';

interface BatchTrackingProps {
  segments: PipelineSegment[];
}

const BatchTracking: React.FC<BatchTrackingProps> = ({ segments }) => {
  const sequence = [
    'MUPL (Mahul → Uran)',
    'URAN → SV4',
    'SV4 → SV11',
    'SV11 → Shikrapur'
  ];

  const trunkSegments = sequence.map(name => segments.find(s => s.name === name)).filter(Boolean) as PipelineSegment[];
  const spurSegments = segments.filter(s => s.isSpur);

  // Constants for accurate scaling
  const TOTAL_TRUNK_CAPACITY = 7355;

  return (
    <div className="space-y-16 max-w-[1750px] mx-auto pb-12 overflow-hidden">
      <div className="flex justify-between items-center px-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">LPG Volumetric Displacement Model</h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">IMS Compliant Batch Integrity tracking</p>
        </div>
        <div className="flex space-x-6">
          <LegendItem color="bg-indigo-600" label="HPCL Batch" />
          <LegendItem color="bg-amber-500" label="BPCL Batch" />
          <LegendItem color="bg-slate-300" label="Initial Linefill" />
        </div>
      </div>

      {/* Main Continuous Trunk Line Visualization */}
      <div className="bg-white p-12 rounded-[40px] border border-slate-200 shadow-2xl flex flex-col relative min-h-[580px] overflow-hidden">
        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4 text-center">TRUNK PIPELINE CHAIN: MAHUL → URAN → SV4 → SV11 → SKR</h3>
        
        {/* Scrollable container for the horizontal visualization */}
        <div className="relative overflow-x-auto overflow-y-hidden pb-10 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          
          {/* 
            HORIZONTAL MARGIN FIX:
            Reduced padding from px-[400px] to px-20 to eliminate excessive empty space
            at the start and end of the track while maintaining a safe margin for labels.
          */}
          <div className="flex min-w-[3200px] items-center relative pt-48 pb-32 px-20">
            
            {/* 
               PIPELINE TRACK WRAPPER
               Defines the coordinate system from 0 to 100% of the trunk pipeline.
            */}
            <div className="relative w-full flex items-center h-32">

              {/* STATION BIFURCATION MARKERS (Nodes) - Anchored strictly to the Track edges */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-30">
                <NodeLabel name="MAHUL" pos="0%" color="slate" />
                <NodeLabel name="URAN" pos={`${(737 / TOTAL_TRUNK_CAPACITY) * 100}%`} color="slate" />
                <NodeLabel name="SV-4" pos={`${(1936 / TOTAL_TRUNK_CAPACITY) * 100}%`} color="indigo" />
                <NodeLabel name="SV-11" pos={`${(5697 / TOTAL_TRUNK_CAPACITY) * 100}%`} color="indigo" />
                <NodeLabel name="SHIKRAPUR" pos="100%" color="slate" />
              </div>

              {/* PIPE TRUNK - Dynamic segments filling the track exactly from 0 to 100% */}
              <div className="flex w-full h-full">
                {trunkSegments.map((seg) => {
                  const widthPercentage = (seg.capacity / TOTAL_TRUNK_CAPACITY) * 100;
                  return (
                    <div 
                      key={seg.name} 
                      className="relative h-full bg-slate-100 border-y-[4px] border-slate-200 flex overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] transition-all" 
                      style={{ width: `${widthPercentage}%` }}
                    >
                      {/* Segment Info Label */}
                      <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-center text-slate-400 scale-[0.7] opacity-60 pointer-events-none whitespace-nowrap">
                        <span className="text-[9px] font-black uppercase">{seg.name.split('(')[0].trim()}</span>
                      </div>

                      {seg.batches.map((batch, bIdx) => {
                        const batchWidthPercent = (batch.quantity / seg.capacity) * 100;
                        const isLinefill = batch.batchNumber.includes('LINEFILL');
                        return (
                          <div 
                            key={bIdx}
                            className={`h-full flex items-center justify-center relative group/batch overflow-hidden border-r border-white/10
                              ${isLinefill ? 'bg-slate-300' : (batch.company === 'HPCL' ? (bIdx % 2 === 0 ? 'bg-indigo-600' : 'bg-indigo-500') : (bIdx % 2 === 0 ? 'bg-amber-500' : 'bg-amber-400'))}`}
                            style={{ width: `${batchWidthPercent}%` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-black/5 pointer-events-none"></div>
                            <div className="flex flex-col items-center leading-tight p-2 relative z-10 text-center">
                               <span className={`text-[12px] font-black ${isLinefill ? 'text-slate-600' : 'text-white'} drop-shadow-sm mb-0.5 uppercase tracking-tighter`}>{batch.batchNumber}</span>
                               <span className={`text-[9px] ${isLinefill ? 'text-slate-500' : 'text-white/95'} font-mono font-black ${isLinefill ? 'bg-white/40' : 'bg-black/10'} px-2 py-0.5 rounded shadow-sm`}>{batch.quantity.toFixed(1)} MT</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Spur Lines Visualization Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {spurSegments.map(spur => (
          <div key={spur.name} className="bg-white p-8 rounded-[32px] border-2 border-slate-100 shadow-2xl flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 scale-150 pointer-events-none group-hover:scale-125 transition-transform">
               <svg className="w-24 h-24 text-indigo-500" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14H11V21L20 10H13Z" /></svg>
            </div>
            
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-[13px] font-black text-slate-800 uppercase tracking-tight">{spur.name}</h4>
              <span className="text-[10px] font-black bg-indigo-600 px-4 py-1.5 rounded-full text-white uppercase shadow-md border border-white/20">{spur.capacity} MT CAP</span>
            </div>
            
            <div className="h-24 bg-slate-50 rounded-2xl border-4 border-dashed border-slate-200 flex overflow-hidden shadow-inner flex-1">
              {spur.batches.map((batch, idx) => {
                const isLinefill = batch.batchNumber.includes('LINEFILL');
                return (
                  <div 
                    key={idx}
                    className={`h-full border-r border-white/30 flex flex-col items-center justify-center transition-all hover:brightness-110 relative
                      ${isLinefill ? 'bg-slate-300' : (batch.company === 'HPCL' ? 'bg-indigo-600' : 'bg-amber-500')}`}
                    style={{ width: `${(batch.quantity / spur.capacity) * 100}%`, minWidth: '90px' }}
                  >
                     <span className={`text-[12px] font-black ${isLinefill ? 'text-slate-600' : 'text-white'} tracking-tighter z-10`}>{batch.batchNumber}</span>
                     <span className={`text-[9px] font-mono font-black ${isLinefill ? 'text-slate-500 bg-white/40' : 'text-white/90 bg-black/20'} px-2 py-0.5 rounded mt-1 z-10`}>{batch.quantity.toFixed(1)} MT</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const NodeLabel = ({ name, pos, color }: { name: string, pos: string, color: 'slate' | 'indigo' }) => {
  const baseColor = color === 'indigo' ? 'bg-indigo-600' : 'bg-slate-800';
  const lineColor = 'bg-slate-300/40';

  

  return (
    <div 
      className="flex flex-col items-center h-full" 
      style={{ 
        left: pos, 
        position: 'absolute', 
        transform: 'translateX(-50%)' 
      }}
    >
      <div 
        className="absolute bottom-full flex flex-col items-center pointer-events-auto"
        style={{ 
  transform: 'translateY(-16px)',
  zIndex: 50
}}

      >
        <div className={`${baseColor} px-8 py-3 rounded-2xl shadow-xl border-2 border-white flex flex-col items-center text-center`}>

          <span className="text-[18px] font-black text-white uppercase tracking-tighter whitespace-nowrap leading-none">
            {name}
          </span>
        </div>
      </div>
      
      <div className={`absolute bottom-[-16px] w-[2px] h-[144px] ${lineColor} pointer-events-none`}>
          <div className={`absolute bottom-[80px] left-1/2 -translate-x-1/2 translate-y-1/2 w-5 h-5 rounded-full border-[3px] border-white ${baseColor} z-40 shadow-sm opacity-50`}></div>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center space-x-2">
    <div className={`w-5 h-5 ${color} rounded-md shadow-md border border-white`}></div>
    <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{label}</span>
  </div>
);

export default BatchTracking;
