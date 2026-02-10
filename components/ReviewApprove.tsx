import React from 'react';
import { UserRole, ReportStatus, DORData } from '../types';

interface ReviewApproveProps {
  data: DORData;
  activeRole: UserRole;
  onStatusUpdate: (status: ReportStatus) => void;
}

const ReviewApprove: React.FC<ReviewApproveProps> = ({ data, activeRole, onStatusUpdate }) => {
  const statusSteps = [
    { status: ReportStatus.DRAFT, label: 'Drafted' },
    { status: ReportStatus.SUBMITTED, label: 'Submitted' },
    { status: ReportStatus.REVIEWED, label: 'Reviewed' },
    { status: ReportStatus.APPROVED, label: 'Approved' }
  ];

  const currentStepIndex = statusSteps.findIndex(s => s.status === data.status);

  const canSubmit = activeRole === UserRole.SHIFT_OFFICER && data.status === ReportStatus.DRAFT;
  const canReview = activeRole === UserRole.OPERATIONS_IN_CHARGE && data.status === ReportStatus.SUBMITTED;
  const canApprove = activeRole === UserRole.LOCATION_IN_CHARGE && data.status === ReportStatus.REVIEWED;

  const renderActionCard = () => {
    if (canSubmit) {
      return (
        <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2.5rem] flex flex-col items-center text-center animate-in fade-in zoom-in">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-xl font-black text-indigo-900 uppercase tracking-tighter">Submit for Review</h3>
          <p className="text-indigo-700/60 text-xs font-bold uppercase tracking-widest mt-2 mb-8">Shift Officer Authorization Required</p>
          <button 
            onClick={() => onStatusUpdate(ReportStatus.SUBMITTED)}
            className="px-12 py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-[0.3em] hover:bg-indigo-700 transition-all shadow-xl hover:-translate-y-1"
          >
            Submit Report
          </button>
        </div>
      );
    }

    if (canReview) {
      return (
        <div className="bg-amber-50 border border-amber-100 p-8 rounded-[2.5rem] flex flex-col items-center text-center animate-in fade-in zoom-in">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          </div>
          <h3 className="text-xl font-black text-amber-900 uppercase tracking-tighter">Verification & Review</h3>
          <p className="text-amber-700/60 text-xs font-bold uppercase tracking-widest mt-2 mb-8">Operational In-Charge (Reviewer) Audit</p>
          <button 
            onClick={() => onStatusUpdate(ReportStatus.REVIEWED)}
            className="px-12 py-4 bg-amber-500 text-white rounded-xl font-black uppercase text-xs tracking-[0.3em] hover:bg-amber-600 transition-all shadow-xl hover:-translate-y-1"
          >
            Acknowledge Review
          </button>
        </div>
      );
    }

    if (canApprove) {
      return (
        <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] flex flex-col items-center text-center animate-in fade-in zoom-in">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h3 className="text-xl font-black text-emerald-900 uppercase tracking-tighter">Final Approval</h3>
          <p className="text-emerald-700/60 text-xs font-bold uppercase tracking-widest mt-2 mb-8">Location In-Charge (Approver) Sanction</p>
          <button 
            onClick={() => onStatusUpdate(ReportStatus.APPROVED)}
            className="px-12 py-4 bg-emerald-600 text-white rounded-xl font-black uppercase text-xs tracking-[0.3em] hover:bg-emerald-700 transition-all shadow-xl hover:-translate-y-1"
          >
            Approve & Lock DOR
          </button>
        </div>
      );
    }

    return (
      <div className="bg-slate-50 border border-slate-200 p-8 rounded-[2.5rem] text-center">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {data.status === ReportStatus.APPROVED 
            ? 'Report Fully Audited & Finalized' 
            : 'Pending Workflow Actions for other roles'}
        </p>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Workflow Authorization</h1>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.3em] mt-2">DOR Integrity Lifecycle Management</p>
      </div>

      {/* Progress Timeline */}
      <div className="relative flex justify-between items-center px-4">
        <div className="absolute h-1 bg-slate-200 left-10 right-10 top-1/2 -translate-y-1/2 z-0"></div>
        <div 
          className="absolute h-1 bg-emerald-500 left-10 top-1/2 -translate-y-1/2 z-0 transition-all duration-1000"
          style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * (100 - 20)}%` }}
        ></div>
        
        {statusSteps.map((step, idx) => {
          const isActive = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div key={step.status} className="relative z-10 flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
                isActive ? 'bg-emerald-500 border-white text-white shadow-lg scale-110' : 'bg-white border-slate-200 text-slate-300'
              }`}>
                {isActive && <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
              </div>
              <span className={`text-[10px] font-black uppercase mt-4 tracking-tighter ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                {step.label}
              </span>
              {isCurrent && (
                <div className="absolute -bottom-6 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 mt-16">
        {renderActionCard()}

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Report Status Audit Log</h3>
             <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-600 uppercase">System Time: {new Date().toLocaleTimeString()}</span>
           </div>
           
           <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-black text-slate-500 uppercase">Current Status</span>
                <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full ${
                  data.status === ReportStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 
                  data.status === ReportStatus.REVIEWED ? 'bg-amber-100 text-amber-700' :
                  data.status === ReportStatus.SUBMITTED ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
                }`}>
                  {data.status}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-black text-slate-500 uppercase">Assigned Workflow</span>
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">{activeRole} Session</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewApprove;