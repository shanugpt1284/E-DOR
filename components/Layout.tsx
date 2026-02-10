
import React from 'react';
import { UserRole, ReportStatus } from '../types';
import { IMS_INFO } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout?: () => void;
  onExport?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeRole, setActiveRole, activeTab, setActiveTab, onLogout, onExport }) => {
  // All modules are now visible to all roles as per user request
  const tabs = [
    { id: 'dashboard', name: 'Operational Summary Dashboard' },
    { id: 'summary', name: 'DOR Summary' },
    { id: 'ledger', name: 'Monthly Ledger' },
    { id: 'pumping', name: 'Pumping Authorization' },
    { id: 'batch', name: 'Batch Tracking' },
    { id: 'ci', name: 'CI Management' },
    { id: 'stock', name: 'Stock Entry' },
    { id: 'ilp', name: 'ILP Planning' },
    { id: 'shutdown', name: 'Shutdowns' },
    { id: 'yearly', name: 'Year Cumulative' },
    { id: 'review', name: 'Review & Approve' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
              <img 
                src="https://www.logo.wine/a/logo/Hindustan_Petroleum/Hindustan_Petroleum-Logo.wine.svg" 
                alt="HPCL Logo" 
                className="h-10 w-auto mr-3"
              />
              <div className="h-6 w-[2px] bg-slate-200 mr-3"></div>
              <span className="font-black text-slate-900 uppercase tracking-tighter text-lg">e-DOR</span>
            </div>
            {/* Global format numbers removed from here as they should only appear in DOR Summary module */}
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={onExport} className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black uppercase rounded-lg shadow-sm hover:bg-emerald-700 transition">Export HQO</button>
            <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
            <div className="text-right">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Active Session</div>
              <div className="text-xs font-bold text-slate-900">{activeRole}</div>
            </div>
            <button onClick={onLogout} className="p-2 text-slate-400 hover:text-red-500 transition" title="Logout">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-[1600px] mx-auto w-full">
        <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:block">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id)} 
                className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-[#1e40af] text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </aside>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
