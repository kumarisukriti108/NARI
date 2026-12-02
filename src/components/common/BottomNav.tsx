import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppModule } from '../../types';
import { 
  Home,
  Navigation, 
  Radio, 
  Lock, 
  LayoutGrid, 
  BarChart2, 
  ShieldCheck, 
  HeartPulse, 
  Zap, 
  Users, 
  Settings,
  X,
  ChevronRight,
  RadioTower
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { 
    activeModule, 
    setActiveModule, 
    triggerSOS, 
    isSOSActive,
    setCurrentView 
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const allModules = [
    { id: 'dashboard' as AppModule, label: 'Dashboard', desc: 'Safety overview, quick actions & map', icon: Home, color: 'bg-purple-100 text-purple-600' },
    { id: 'safestep' as AppModule, label: 'SafeStep AI Navigation', desc: 'Safe street-lit routes & verified havens', icon: Navigation, color: 'bg-indigo-100 text-indigo-600' },
    { id: 'narishield' as AppModule, label: 'Live Safety Sensors', desc: 'Fall, shake & duress voice tracking', icon: Radio, color: 'bg-rose-100 text-rose-600' },
    { id: 'riskengine' as AppModule, label: 'AI Risk Engine', desc: 'Real-time threat evaluation & check-in', icon: BarChart2, color: 'bg-amber-100 text-amber-600' },
    { id: 'shevault' as AppModule, label: 'SHE-Vault Evidence', desc: 'SHA-256 encrypted forensic locker', icon: Lock, color: 'bg-emerald-100 text-emerald-600' },
    { id: 'cyberthreat' as AppModule, label: 'Cyber Threat AI', desc: 'Message scanner & police FIR generator', icon: ShieldCheck, color: 'bg-cyan-100 text-cyan-600' },
    { id: 'healthcare' as AppModule, label: 'Healthcare AI', desc: 'Medical card, trauma ERs & triage', icon: HeartPulse, color: 'bg-pink-100 text-pink-600' },
    { id: 'response' as AppModule, label: 'Response Engine', desc: '6-stage crisis escalation workflow', icon: Zap, color: 'bg-yellow-100 text-yellow-600' },
    { id: 'guardian' as AppModule, label: 'Guardian Dashboard', desc: 'Family tracking & safety check-in ping', icon: Users, color: 'bg-blue-100 text-blue-600' },
    { id: 'settings' as AppModule, label: 'Settings', desc: 'Emergency contacts & stealth mode', icon: Settings, color: 'bg-purple-100 text-purple-600' }
  ];

  return (
    <>
      {/* Mobile Bottom Dock matching light aesthetic */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFE8F9] px-4 py-2 pb-safe shadow-[0_-4px_20px_rgba(147,51,234,0.06)]">
        <div className="flex items-center justify-around relative">
          <button
            onClick={() => {
              setCurrentView('app');
              setActiveModule('dashboard');
            }}
            className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
              activeModule === 'dashboard' ? 'text-[#9333EA] font-bold scale-105' : 'text-[#7D669B]'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Home</span>
          </button>

          <button
            onClick={() => {
              setCurrentView('app');
              setActiveModule('safestep');
            }}
            className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
              activeModule === 'safestep' ? 'text-[#9333EA] font-bold scale-105' : 'text-[#7D669B]'
            }`}
          >
            <Navigation className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Routes</span>
          </button>

          {/* Center Prominent SOS Button matching reference */}
          <div className="-mt-6">
            <button
              onClick={() => {
                setCurrentView('app');
                if (isSOSActive) {
                  setActiveModule('sos');
                } else {
                  triggerSOS(false, 'Mobile Dock Center Button Pressed');
                }
              }}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center text-white shadow-soft-pink transition-transform active:scale-95 border-2 border-white select-none ${
                isSOSActive
                  ? 'bg-gradient-to-tr from-[#FF2E63] to-[#FF5E85] ring-8 ring-pink-200 animate-pulse'
                  : 'bg-gradient-to-tr from-[#FF4370] to-[#FF6B8B] hover:scale-105'
              }`}
            >
              <RadioTower className="w-6 h-6 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-wider">
                {isSOSActive ? 'ACTIVE' : 'SOS'}
              </span>
            </button>
          </div>

          <button
            onClick={() => {
              setCurrentView('app');
              setActiveModule('shevault');
            }}
            className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
              activeModule === 'shevault' ? 'text-[#9333EA] font-bold scale-105' : 'text-[#7D669B]'
            }`}
          >
            <Lock className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Vault</span>
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center py-1 px-2.5 rounded-xl text-[#7D669B] hover:text-[#2D0D52] transition-colors"
          >
            <LayoutGrid className="w-5 h-5 mb-0.5 text-[#9333EA]" />
            <span className="text-[10px]">All</span>
          </button>
        </div>
      </div>

      {/* Slide-up Module Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#2D0D52]/40 backdrop-blur-sm flex flex-col justify-end lg:hidden animate-fade-in">
          <div className="bg-white border-t border-[#EFE8F9] rounded-t-3xl max-h-[82vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-[#F3E8FF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img 
                  src="/logo.png" 
                  alt="NARI-SHIELD 360" 
                  className="w-8 h-8 object-contain rounded-xl border border-[#E8DEFC] shadow-xs" 
                />
                <span className="font-extrabold text-sm text-[#2D0D52]">NARI-SHIELD 360 Modules</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full bg-[#F3E8FF] text-[#7E22CE] hover:bg-[#E9D5FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto space-y-2 custom-scrollbar">
              {allModules.map(mod => {
                const Icon = mod.icon;
                const isActive = activeModule === mod.id;

                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      setCurrentView('app');
                      setActiveModule(mod.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] text-white font-bold shadow-md'
                        : 'bg-[#FAF7FF] hover:bg-[#F3E8FF]/80 text-[#2D0D52] border border-[#F0EBF8]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${isActive ? 'bg-white/20 text-white' : mod.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">{mod.label}</p>
                        <p className={`text-[10px] ${isActive ? 'text-purple-100' : 'text-slate-500'}`}>{mod.desc}</p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
