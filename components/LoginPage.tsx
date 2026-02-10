import React, { useState } from 'react';
import { UserRole } from '../types';

interface LoginPageProps {
  onLogin: (role: UserRole, username: string) => void;
  onBack: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack }) => {
  const [role, setRole] = useState<UserRole>(UserRole.SHIFT_OFFICER);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }
    // Simple mock authentication
    onLogin(role, username);
  };

  return (
    <div className="min-h-screen bg-[#1e40af] flex flex-col items-center justify-center relative overflow-hidden font-['Outfit']">
      {/* Background patterns matching LandingPage */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]"></div>
      </div>
      
      <div className="relative z-10 bg-white p-10 md:p-12 rounded-[2.5rem] shadow-[0_40px_100px_-15px_rgba(0,0,0,0.6)] max-w-md w-full mx-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        <div className="flex flex-col items-center mb-10">
          <img 
            src="https://www.logo.wine/a/logo/Hindustan_Petroleum/Hindustan_Petroleum-Logo.wine.svg" 
            alt="HPCL Logo" 
            className="w-32 h-auto mb-4"
          />
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Portal Authentication</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">UCSPL e-DOR Operating Environment</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Select Operational Role</label>
            <div className="relative">
              <select 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-700 outline-none focus:ring-2 ring-blue-500 appearance-none transition-all cursor-pointer"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                {Object.values(UserRole).map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Username</label>
            <input 
              type="text" 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-blue-500 transition-all"
              placeholder="e.g. employee_id"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Password</label>
            <input 
              type="password" 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-blue-500 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-[10px] font-black text-rose-500 uppercase text-center bg-rose-50 py-2 rounded-lg animate-pulse">
              {error}
            </p>
          )}

          <button 
            type="submit"
            className="w-full bg-[#1e40af] text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.4em] shadow-xl hover:bg-blue-700 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            Authenticate & Enter
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100">
          <p className="text-[9px] text-center text-slate-400 font-bold leading-relaxed uppercase tracking-tighter">
            Unauthorized access to this system is strictly prohibited.<br/>
            All sessions are monitored and logged for security compliance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;