import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppModule } from '../../types';
import { 
  Home,
  Navigation, 
  Radio, 
  BarChart2, 
  Lock, 
  ShieldCheck, 
  HeartPulse, 
  Zap, 
  Users, 
  Settings,
  LogOut
} from 'lucide-react';

interface NavItem {
  id: AppModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isAlert?: boolean;
}

export const Sidebar: React.FC = () => {
  const { 
    activeModule, 
    setActiveModule, 
    isSOSActive, 
    riskLevel,
    setCurrentView,
    currentUser,
    isLoggedIn,
    logoutUser,
    setProfileModalOpen 
  } = useApp();

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'safestep', label: 'SafeStep AI', icon: Navigation },
    { id: 'narishield', label: 'Live Safety', icon: Radio },
    { id: 'riskengine', label: 'Risk Engine', icon: BarChart2, isAlert: riskLevel !== 'LOW' },
    { id: 'shevault', label: 'SHE-Vault', icon: Lock },
    { id: 'cyberthreat', label: 'Cyber Threat AI', icon: ShieldCheck },
    { id: 'healthcare', label: 'Healthcare AI', icon: HeartPulse },
    { id: 'response', label: 'Response Engine', icon: Zap },
    { id: 'guardian', label: 'Guardian Portal', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-52 xl:w-60 bg-white/95 backdrop-blur-md border-r border-[#EFE8F9] flex flex-col justify-between p-2.5 xl:p-3 select-none shrink-0 hidden lg:flex h-screen sticky top-0 shadow-[2px_0_12px_rgba(147,51,234,0.03)] z-30 overflow-y-auto custom-scrollbar">
      <div>
        {/* Compact Logo matching reference image */}
        <div 
          onClick={() => {
            setCurrentView('app');
            setActiveModule('dashboard');
          }}
          className="flex flex-col items-center text-center pt-0.5 pb-2 mb-1.5 border-b border-[#F3E8FF]/80 cursor-pointer group"
          title="NARI-SHIELD 360 - Dashboard"
        >
          <img 
            src="/logo.png" 
            alt="NARI-SHIELD 360" 
            className="w-28 xl:w-32 max-w-full h-auto object-contain rounded-xl transition-all group-hover:scale-[1.02]" 
          />
        </div>

        {/* Compact Navigation Items */}
        <nav className="space-y-0.5 xl:space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView('app');
                  setActiveModule(item.id);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1 xl:px-3 xl:py-1.5 rounded-xl text-left transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#9333EA] to-[#A855F7] text-white font-bold shadow-[0_3px_12px_rgba(147,51,234,0.28)]'
                    : 'text-[#4A2875] hover:text-[#2E0F57] hover:bg-[#F5EEFF]/70 font-semibold'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#7C3AED]'}`} />
                  <span className="text-xs">{item.label}</span>
                </div>

                {item.isAlert && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                )}
                {item.id === 'narishield' && isSOSActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Illustration matching reference image */}
      <div className="pt-1 flex flex-col items-center select-none pointer-events-none shrink-0">
        <div className="w-24 h-16 xl:w-32 xl:h-24 relative flex items-center justify-center">
          <svg viewBox="0 0 160 130" className="w-full h-full drop-shadow-xs">
            <g fill="#F7AEC5" opacity="0.85">
              <path d="M 32 110 C 20 102 12 90 14 78 C 22 84 28 94 32 110 Z" />
              <path d="M 24 100 C 14 94 8 82 12 72 C 20 78 24 88 24 100 Z" />
              <path d="M 40 115 C 30 112 22 104 20 94 C 28 98 34 106 40 115 Z" />
              <path d="M 128 110 C 140 102 148 90 146 78 C 138 84 132 94 128 110 Z" />
              <path d="M 136 100 C 146 94 152 82 148 72 C 140 78 136 88 136 100 Z" />
              <path d="M 120 115 C 130 112 138 104 140 94 C 132 98 126 106 120 115 Z" />
            </g>
            <g stroke="#7C3AED" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 52 128 C 55 110 65 96 74 92 C 78 78 80 68 84 62" />
              <path d="M 108 128 C 105 110 95 96 86 92" />
              <path d="M 84 62 C 87 64 94 65 98 61 C 102 57 100 52 98 50 C 103 48 104 43 101 40 C 97 36 90 38 86 40 C 82 42 78 44 74 44" />
              <path d="M 92 48 Q 95 50 97 48" strokeWidth="2" stroke="#9333EA" />
              <path d="M 94 56 Q 97 58 99 56" strokeWidth="1.5" stroke="#9333EA" />
              <path d="M 74 44 C 64 36 48 42 40 56 C 30 72 32 96 46 112" stroke="#7C3AED" strokeWidth="3" />
              <path d="M 68 48 C 56 46 44 58 40 76 C 36 94 48 114 62 124" stroke="#8B5CF6" strokeWidth="2.5" />
            </g>
            <ellipse cx="90" cy="52" rx="4" ry="2.5" fill="#F472B6" opacity="0.45" />
          </svg>
        </div>
      </div>
    </aside>
  );
};
