import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Shield, 
  ArrowRight, 
  Navigation, 
  Activity, 
  Cpu, 
  Lock, 
  MessageSquareWarning, 
  HeartPulse, 
  GitBranch, 
  Users, 
  RadioTower, 
  SlidersHorizontal,
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Play,
  FileCheck2,
  ExternalLink,
  Heart
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setCurrentView, setActiveModule } = useApp();

  const modules = [
    { id: 'safestep', name: 'SafeStep AI', category: 'Smart GIS Routing', desc: 'Real-time multi-route intelligence weighting lighting indexes, CCTV coverage, crowd density, and verified safe sanctuaries.', icon: Navigation, stat: 'Live GIS Analysis' },
    { id: 'narishield', name: 'NARI-Shield', category: 'Sensor Guard', desc: 'Tri-axis accelerometer tracking, high-G struggle detection, route detour alerts (>100m), and duress voice keywords.', icon: Activity, stat: 'Device Sensor Tri-Axis' },
    { id: 'riskengine', name: 'AI Risk Engine', category: 'Multi-Signal Fusion', desc: 'Fuses environmental, geospatial, and biometric vectors into calibrated LOW, MEDIUM, or HIGH risk with 30s confirmation checks.', icon: Cpu, stat: '250ms Processing' },
    { id: 'shevault', name: 'She-Vault', category: 'Cryptographic Evidence', desc: 'Tamper-proof storage stamped with immutable SHA-256 hashes, GPS coordinates, and millisecond timestamps for Section 65B court admissibility.', icon: Lock, stat: 'SHA-256 Validated' },
    { id: 'cyberthreat', name: 'Cyber Threat AI', category: 'Legal Intelligence', desc: 'Scans SMS, WhatsApp, and DMs to classify extortion, stalking, or harassment with BNS 78/308 statutes and pre-filled FIR drafts.', icon: MessageSquareWarning, stat: 'Statutory Matching' },
    { id: 'healthcare', name: 'Healthcare AI', category: 'Emergency Trauma', desc: 'Instant medical ID, live trauma center ICU bed availability, 1-tap 102 ambulance dispatch, and 4-4-4 box breathing pacer.', icon: HeartPulse, stat: 'Level 1 ER Sync' },
    { id: 'response', name: 'Response Engine', category: 'Autonomous Pipeline', desc: '6-stage deterministic crisis workflow: Detect → Verify → Telemetry → Guardians → Police CAD 112 → She-Vault Hashing.', icon: GitBranch, stat: '6 Deterministic Stages' },
    { id: 'guardian', name: 'Guardian Dashboard', category: 'Protector Network', desc: 'Protector view with live breadcrumb trails, vehicle speed, phone battery status, remote safety pings, and patrol car dispatch.', icon: Users, stat: 'Live Breadcrumbs' },
    { id: 'sos', name: 'SOS System', category: 'Panic Command', desc: 'Omni-channel emergency beacon: Web Audio API oscillating siren, discreet silent SOS, power key 3x tap, and BLE smart ring.', icon: RadioTower, stat: 'Multi-Trigger Armed' },
    { id: 'settings', name: 'Settings & Stealth', category: 'Security & Disguise', desc: 'Emergency contacts circle, hardware sensor permissions, multilingual audio, and full mathematical calculator camouflage.', icon: SlidersHorizontal, stat: 'Camouflage PIN' }
  ];

  return (
    <div className="min-h-screen bg-[#F7F4FD] text-[#260E45] flex flex-col font-sans selection:bg-[#8B5CF6] selection:text-white">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#EFE8F9] px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('app')}>
            <img 
              src="/logo.png" 
              alt="NARI-SHIELD 360" 
              className="w-11 h-11 object-cover rounded-2xl border border-[#EFE8F9] shadow-soft" 
            />
            <div>
              <span className="font-black text-lg tracking-tight text-[#260E45]">NARI-SHIELD</span>
              <span className="text-[10px] ml-1.5 px-2 py-0.5 rounded-full bg-[#F4EFFE] text-[#8B5CF6] font-bold border border-[#E8DEFC]">
                360
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('login')}
              className="px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FAF7FF] text-[#4A2875] border border-[#EFE8F9] font-bold text-xs transition-all shadow-soft"
            >
              <span>Sign In / Register</span>
            </button>
            <button
              onClick={() => setCurrentView('app')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-soft"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-24 px-4 sm:px-8 overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-6 flex flex-col items-center">
          <img 
            src="/logo.png" 
            alt="NARI-SHIELD 360 Emblem" 
            className="w-44 sm:w-52 h-auto object-contain rounded-3xl shadow-soft hover:scale-105 transition-transform" 
          />
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#EFE8F9] text-xs font-bold text-[#8B5CF6] shadow-soft">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI-Powered Autonomous Women's Safety Ecosystem</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-current ml-0.5" />
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#260E45] tracking-tight leading-tight">
            Your Safety is Our Priority. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">
              Always by Your Side ♡
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#7A619A] max-w-2xl mx-auto leading-relaxed">
            NARI-SHIELD 360 fuses continuous mobile sensor telemetry, multi-route GIS safety scoring, tamper-proof cryptographic evidence vaulting, and emergency authority CAD dispatch into one friendly, elegant ecosystem.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => {
                setCurrentView('app');
                setActiveModule('safestep');
              }}
              className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-sm shadow-soft transition-all flex items-center gap-2.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Enter Safety Dashboard</span>
            </button>
            <button
              onClick={() => {
                setCurrentView('app');
                setActiveModule('shevault');
              }}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-[#FAF7FF] text-[#4A2875] border border-[#EFE8F9] font-bold text-sm shadow-soft transition-all flex items-center gap-2"
            >
              <FileCheck2 className="w-4 h-4 text-[#8B5CF6]" />
              <span>Inspect She-Vault Evidence</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 max-w-4xl mx-auto text-left">
            <div className="p-5 rounded-3xl bg-white border border-[#EFE8F9] shadow-soft">
              <span className="text-[11px] text-[#7A619A] block font-medium">GIS Route Analysis</span>
              <span className="text-2xl font-black font-mono text-emerald-600 mt-0.5 block">Live OSM</span>
              <span className="text-[11px] text-[#A594C9] block mt-0.5">Overpass & Safe Havens</span>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#EFE8F9] shadow-soft">
              <span className="text-[11px] text-[#7A619A] block font-medium">Cryptographic Hash</span>
              <span className="text-2xl font-black font-mono text-[#8B5CF6] mt-0.5 block">SHA-256</span>
              <span className="text-[11px] text-[#A594C9] block mt-0.5">Section 65B Admissible</span>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#EFE8F9] shadow-soft">
              <span className="text-[11px] text-[#7A619A] block font-medium">Crisis Response</span>
              <span className="text-2xl font-black font-mono text-teal-600 mt-0.5 block">6 Stages</span>
              <span className="text-[11px] text-[#A594C9] block mt-0.5">Deterministic Pipeline</span>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#EFE8F9] shadow-soft">
              <span className="text-[11px] text-[#7A619A] block font-medium">Authority Escalation</span>
              <span className="text-2xl font-black font-mono text-rose-500 mt-0.5 block">112 / CAD</span>
              <span className="text-[11px] text-[#A594C9] block mt-0.5">Direct Police Routing</span>
            </div>
          </div>
        </div>
      </section>

      {/* 10 Functional Modules Showcase */}
      <section className="py-12 px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            System Specifications
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#260E45]">
            10 Fully Operational Engineering Modules
          </h2>
          <p className="text-xs sm:text-sm text-[#7A619A] max-w-xl mx-auto">
            Every module is interactive with genuine database persistence, hardware sensor APIs, and cryptographic hashing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map(mod => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                onClick={() => {
                  setCurrentView('app');
                  setActiveModule(mod.id as any);
                }}
                className="p-6 rounded-3xl bg-white border border-[#EFE8F9] hover:border-[#8B5CF6]/40 shadow-soft hover:shadow-soft-hover transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#F4EFFE] text-[#8B5CF6] group-hover:bg-[#8B5CF6] group-hover:text-white transition-colors flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#FAF7FF] text-[#523B6E] font-mono font-bold border border-[#EFE8F9]">
                      {mod.stat}
                    </span>
                  </div>

                  <span className="text-[10px] uppercase font-bold text-[#8B5CF6] tracking-wider">
                    {mod.category}
                  </span>
                  <h3 className="text-base font-bold text-[#260E45] mt-1 mb-2 group-hover:text-[#8B5CF6] transition-colors">
                    {mod.name}
                  </h3>
                  <p className="text-xs text-[#7A619A] leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#F0EAF8] flex items-center justify-between text-xs text-[#8B5CF6] font-bold">
                  <span>Open Module</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#EFE8F9] py-8 px-4 sm:px-8 text-center text-xs text-[#7A619A] bg-white flex flex-col items-center gap-3">
        <img 
          src="/logo.png" 
          alt="NARI-SHIELD 360" 
          className="w-16 h-16 object-contain rounded-2xl shadow-sm" 
        />
        <p>© 2026 NARI-SHIELD 360 Ecosystem. Built for personal security, forensic evidence preservation, and autonomous emergency response.</p>
      </footer>
    </div>
  );
};
