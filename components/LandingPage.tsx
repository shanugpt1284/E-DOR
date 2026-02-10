import React, { useState, useEffect } from 'react';

interface LandingPageProps {
  onEnter: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [displayText, setDisplayText] = useState('---');
  const [isResolved, setIsResolved] = useState(false);
  const targetText = 'DOR';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';

  useEffect(() => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(prev => 
        targetText.split('')
          .map((letter, index) => {
            if (index < iteration) return targetText[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      if (iteration >= targetText.length) {
        clearInterval(interval);
        setIsResolved(true);
      }
      iteration += 1 / 10;
    }, 40);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#1e40af] flex flex-col items-center justify-center relative overflow-hidden font-['Outfit']">
      {/* Immersive Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]"></div>
      </div>
      
      {/* Kinetic Energy Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-400/20 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-900/40 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>

      {/* Optimized Content Box */}
      <div className="relative z-10 bg-white p-12 md:p-14 rounded-[2.5rem] shadow-[0_40px_100px_-15px_rgba(0,0,0,0.6)] max-w-sm md:max-w-md w-full mx-4 flex flex-col items-center animate-in fade-in zoom-in duration-1000">
        
        {/* Top-Edge Detail */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1.5 bg-blue-100 rounded-b-full"></div>

        {/* Corporate Branding - HPCL Logo from logo.wine */}
        <div className="w-44 md:w-52 mb-8 transition-all hover:scale-105">
          <img 
            src="https://www.logo.wine/a/logo/Hindustan_Petroleum/Hindustan_Petroleum-Logo.wine.svg" 
            alt="HPCL Logo" 
            className="w-full h-auto drop-shadow-sm"
          />
        </div>

        {/* Digital Initiative Tag */}
        <div className="mb-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">
            A Digital Initiative by UCSPL
          </p>
        </div>

        {/* The Animated "Report Platform" Interface */}
        <div className="relative mb-10 p-8 group w-full">
          {/* HUD Corner Brackets */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-blue-600/20 rounded-tl-lg group-hover:border-blue-600 transition-colors duration-500"></div>
          <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-blue-600/20 rounded-tr-lg group-hover:border-blue-600 transition-colors duration-500"></div>
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-blue-600/20 rounded-bl-lg group-hover:border-blue-600 transition-colors duration-500"></div>
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-blue-600/20 rounded-br-lg group-hover:border-blue-600 transition-colors duration-500"></div>

          {/* Core Branding reveal */}
          <div className="flex items-center justify-center space-x-2">
            <div className="relative">
              {/* Pulsing Status Ring for the E */}
              <div className="absolute inset-0 bg-blue-600/10 rounded-full scale-150 blur-xl animate-pulse"></div>
              <span className="font-['Noto_Sans_Devanagari'] text-6xl md:text-7xl font-black text-[#1e40af] drop-shadow-sm relative z-10 block animate-[bounce-subtle_3s_ease-in-out_infinite]">
                ई
              </span>
            </div>
            
            <div className="flex flex-col items-start">
               <div className="h-[2px] w-8 bg-blue-600/30 mb-2"></div>
               <h1 className={`text-5xl md:text-6xl font-black tracking-tighter transition-all duration-700 ${isResolved ? 'text-[#1e40af] translate-x-0' : 'text-slate-300 translate-x-2'}`}>
                -{displayText}
               </h1>
            </div>
          </div>
          
          {/* Data Processing Indicator */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex space-x-1">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full ${isResolved ? 'bg-emerald-400' : 'bg-blue-100 animate-pulse'}`} style={{ animationDelay: `${i * 0.2}s` }}></div>
            ))}
          </div>
        </div>

        {/* Action Interface */}
        <div className="w-full">
          <button 
            onClick={onEnter}
            className="group relative w-full px-8 py-5 bg-[#1e40af] text-white rounded-2xl font-black uppercase text-xs tracking-[0.4em] overflow-hidden transition-all shadow-[0_20px_40px_-10px_rgba(30,64,175,0.4)] hover:shadow-[0_25px_50px_-12px_rgba(30,64,175,0.5)] hover:-translate-y-1 active:scale-95"
          >
            <span className="relative z-10 flex items-center justify-center">
              ACCESS PORTAL
              <svg className="w-4 h-4 ml-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </span>
            <div className="absolute inset-0 bg-blue-700 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500 ease-out"></div>
          </button>
        </div>
      </div>

      {/* Institutional Footer */}
      <div className="absolute bottom-8 left-0 w-full flex flex-col items-center opacity-40 space-y-2">
        <div className="h-[1px] w-12 bg-white/50"></div>
        <p className="text-[8px] font-black uppercase tracking-[0.6em] text-white whitespace-nowrap">
          UNIFIED PIPELINE CONTROL • DAILY OPERATING REPORT
        </p>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}} />
    </div>
  );
};

export default LandingPage;