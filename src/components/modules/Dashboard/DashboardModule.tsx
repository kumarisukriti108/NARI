import React from 'react';
import { useApp } from '../../../context/AppContext';
import { InteractiveMap } from '../../common/InteractiveMap';
import { 
  ShieldCheck, 
  MapPin, 
  Clock, 
  RadioTower, 
  LayoutGrid, 
  Navigation, 
  Radio, 
  Lock, 
  HeartPulse, 
  Zap, 
  Users, 
  ChevronRight, 
  Check, 
  Car, 
  Flag, 
  Plus, 
  Phone, 
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  FileText
} from 'lucide-react';

export const DashboardModule: React.FC = () => {
  const { 
    isSOSActive, 
    triggerSOS, 
    toggleSiren, 
    telemetry, 
    contacts, 
    safeHavens, 
    triggerSafetyCheck, 
    setActiveModule, 
    requestGeolocationFix,
    isNavigating,
    selectedRoute,
    incidentTimeline
  } = useApp();

  const handleCompanionAsk = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    triggerSafetyCheck('NARI AI Companion query: How can I help you today?');
    setActiveModule('safestep');
  };

  return (
    <div className="w-full lg:h-full min-h-0 flex flex-col lg:grid lg:grid-rows-[auto_auto_minmax(0,1fr)] gap-2 xl:gap-2.5 animate-fade-in select-none">
      {/* ========================================================= */}
      {/* ROW 1: WELCOME BANNER | SAFETY STATUS | EMERGENCY SOS | AI COMPANION */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 xl:gap-2.5 items-stretch">
        {/* 1. Welcome / Priority Banner (lg:col-span-4) */}
        <div className="lg:col-span-4 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft relative overflow-hidden flex items-center justify-between gap-2 group min-w-0">
          {/* Soft lavender-pink ambient background layers */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF2F8] via-[#F4EBFC] to-[#FFF0F6] opacity-95" />
          
          {/* Subtle decorative background glows */}
          <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-pink-200/35 blur-xl pointer-events-none" />
          <div className="absolute top-1/2 right-4 -translate-y-1/2 w-32 h-32 rounded-full bg-gradient-to-br from-pink-300/30 to-purple-300/25 blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 right-16 w-20 h-20 rounded-full bg-pink-400/20 blur-lg pointer-events-none" />

          {/* Soft Decorative Floral Petals around the illustration */}
          <svg className="absolute right-0 top-0 w-32 h-full pointer-events-none z-10 opacity-70" viewBox="0 0 140 100" fill="none">
            <path d="M125 18 C128 12, 134 14, 132 20 C130 24, 122 22, 125 18 Z" fill="#F472B6" opacity="0.6" />
            <path d="M110 8 C114 4, 118 7, 116 11 C113 14, 108 12, 110 8 Z" fill="#FBCFE8" opacity="0.8" />
            <path d="M35 75 C38 68, 46 72, 42 78 C39 82, 33 80, 35 75 Z" fill="#F472B6" opacity="0.45" />
            <path d="M22 45 C25 40, 30 42, 28 47 C26 50, 20 49, 22 45 Z" fill="#C084FC" opacity="0.5" />
            <path d="M130 82 C134 78, 138 82, 135 86 C132 89, 128 86, 130 82 Z" fill="#F472B6" opacity="0.5" />
            <circle cx="120" cy="38" r="1.5" fill="#EC4899" opacity="0.6" />
            <circle cx="28" cy="25" r="1.2" fill="#A855F7" opacity="0.5" />
            <circle cx="45" cy="85" r="1.5" fill="#F472B6" opacity="0.7" />
          </svg>

          {/* LEFT: Heading and Subtitle */}
          <div className="relative z-10 space-y-1 flex-1 min-w-0">
            <h2 className="text-[13px] sm:text-sm xl:text-[15px] font-black text-[#260E45] tracking-tight leading-tight flex items-center gap-1">
              <span>Your Safety is Our Priority</span>
              <span className="text-[#9333EA] shrink-0">💜</span>
            </h2>
            <p className="text-[10px] xl:text-[11px] font-semibold text-[#6D4A94] leading-snug">
              Real-time protection, alert &amp; assistance &mdash; anytime, anywhere.
            </p>
          </div>

          {/* RIGHT: Authentic Flowing Woman Illustration */}
          <div className="relative z-10 w-20 h-16 xl:w-28 xl:h-20 shrink-0 flex items-center justify-end overflow-visible">
            <div className="absolute inset-0 -m-1.5 rounded-full bg-gradient-to-tr from-pink-300/35 via-purple-300/25 to-pink-200/40 blur-md pointer-events-none" />
            <img 
              src="/woman-banner.png" 
              alt="Protected Woman" 
              className="relative z-10 w-full h-full object-contain object-right drop-shadow-[0_4px_10px_rgba(236,72,153,0.18)] transition-transform duration-300 group-hover:scale-105" 
            />
          </div>
        </div>

        {/* 2. Safety Status Card (lg:col-span-3) */}
        <div className="lg:col-span-3 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          {/* Top Status */}
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-7 h-7 xl:w-8 xl:h-8 rounded-full flex items-center justify-center shrink-0 border shadow-xs ${
              isSOSActive
                ? 'bg-rose-50 text-rose-600 border-rose-200'
                : telemetry.hasGpsFix
                ? 'bg-[#EBFBF3] text-[#10B981] border-[#C5F2D9]'
                : 'bg-amber-50 text-amber-600 border-amber-200'
            }`}>
              {isSOSActive ? <ShieldAlert className="w-3.5 h-3.5 xl:w-4 xl:h-4" /> : <ShieldCheck className="w-3.5 h-3.5 xl:w-4 xl:h-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-xs xl:text-[13px] font-extrabold text-[#260E45] leading-tight truncate">
                {isSOSActive ? 'SOS Distress Active' : telemetry.hasGpsFix ? 'Live Monitoring Active' : 'Setup Required'}
              </h3>
              <div className="flex items-center gap-1.5 text-[10px] xl:text-[11px] font-bold mt-0.5 leading-none">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isSOSActive ? 'bg-rose-500 animate-ping' : telemetry.hasGpsFix ? 'bg-[#10B981] animate-pulse' : 'bg-amber-500'
                }`} />
                <span className={isSOSActive ? 'text-rose-600' : telemetry.hasGpsFix ? 'text-[#10B981]' : 'text-amber-600'}>
                  {isSOSActive ? 'Distress Signal Sent' : telemetry.hasGpsFix ? 'GPS: Locked' : 'GPS Fix Required'}
                </span>
              </div>
            </div>
          </div>

          {/* Location & Last Update */}
          <div className="space-y-0.5 pt-1 border-t border-[#F3E8FF] text-[10px] xl:text-[11px]">
            <div className="flex items-center gap-1 text-[#260E45] font-bold truncate">
              <MapPin className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#9333EA] shrink-0" />
              <span className="truncate">{telemetry.locationAddress}</span>
            </div>
            <div className="flex items-center justify-between gap-1 text-[#8B75A9] font-medium text-[10px]">
              <div className="flex items-center gap-1 min-w-0 truncate">
                <Clock className="w-3 h-3 text-[#9333EA] shrink-0" />
                <span className="truncate">Last Fix: {telemetry.lastFixTimestamp || 'No fix recorded yet'}</span>
              </div>
              {!telemetry.hasGpsFix && (
                <button
                  onClick={requestGeolocationFix}
                  className="text-[#9333EA] font-extrabold hover:underline shrink-0"
                >
                  Enable GPS
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. Emergency SOS Card (lg:col-span-2) */}
        <div className="lg:col-span-2 p-2 xl:p-2.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col items-center justify-center text-center relative overflow-hidden min-w-0">
          {/* Glowing Concentric Rings & SOS Button */}
          <div className="relative flex items-center justify-center my-0.5">
            <div className="w-16 h-16 xl:w-[72px] xl:h-[72px] rounded-full bg-[#FFE8EF]/70 absolute pointer-events-none animate-pulse" />
            <div className="w-[52px] h-[52px] xl:w-14 xl:h-14 rounded-full bg-[#FFD3E1]/70 absolute pointer-events-none" />

            <button
              onClick={() => {
                if (!isSOSActive) {
                  triggerSOS(false, 'Dashboard Center Emergency SOS');
                } else {
                  toggleSiren();
                }
              }}
              className={`w-11 h-11 xl:w-12 xl:h-12 rounded-full flex flex-col items-center justify-center text-white font-black shadow-[0_4px_16px_rgba(255,59,107,0.4)] border-2 border-white transition-transform active:scale-95 relative z-10 select-none ${
                isSOSActive
                  ? 'bg-gradient-to-tr from-[#FF1A4E] to-[#FF4D75] ring-4 ring-pink-300 animate-pulse'
                  : 'bg-gradient-to-tr from-[#FF2B5E] via-[#FF406E] to-[#FF6B8B] hover:scale-105'
              }`}
            >
              <RadioTower className="w-4 h-4" />
              <span className="text-[9px] xl:text-[10px] font-black tracking-wider leading-none">
                {isSOSActive ? 'ACTIVE' : 'SOS'}
              </span>
            </button>
          </div>

          <span className="text-[10px] xl:text-[11px] font-black text-[#260E45] mt-1 tracking-wide">
            Emergency SOS
          </span>
        </div>

        {/* 4. AI Safety Companion Card (lg:col-span-3) */}
        <div className="lg:col-span-3 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          {/* Header Title */}
          <div className="flex items-center gap-1.5 text-[11px] xl:text-xs font-black text-[#260E45]">
            <span className="w-4 h-4 xl:w-5 xl:h-5 rounded-lg bg-[#FAF5FF] border border-[#E9D5FF] text-[#9333EA] flex items-center justify-center text-[9px] xl:text-[10px] shrink-0">
              🔮
            </span>
            <span className="truncate">AI Safety Companion</span>
          </div>

          {/* Robot Mascot & Speech Bubble */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 xl:w-10 xl:h-10 shrink-0 relative flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xs">
                <rect x="24" y="20" width="52" height="42" rx="14" fill="#8B5CF6" />
                <rect x="30" y="26" width="40" height="28" rx="8" fill="#1E1633" />
                <path d="M 38 40 Q 43 45 48 40" stroke="#38BDF8" strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M 52 40 Q 57 45 62 40" stroke="#38BDF8" strokeWidth="3" fill="none" strokeLinecap="round" />
                <rect x="17" y="32" width="7" height="16" rx="3.5" fill="#C084FC" />
                <rect x="76" y="32" width="7" height="16" rx="3.5" fill="#C084FC" />
                <rect x="34" y="66" width="32" height="26" rx="8" fill="#A855F7" />
                <circle cx="50" cy="78" r="4" fill="#F472B6" />
                <path d="M 28 72 Q 22 78 26 84" stroke="#8B5CF6" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 72 72 Q 80 64 82 56" stroke="#8B5CF6" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            </div>

            <div 
              onClick={handleCompanionAsk}
              className="flex-1 min-w-0 bg-[#FAF5FF] hover:bg-[#F3E8FF] border border-[#F0E6FC] rounded-xl p-1.5 xl:p-2 cursor-pointer transition-colors flex items-center justify-between gap-1.5"
            >
              <div className="text-[10px] xl:text-[11px] font-semibold text-[#4A2875] leading-tight min-w-0">
                <span className="font-extrabold block text-[#260E45]">Hi! I'm NARI AI 👋</span>
                <span className="block">How can I help you today?</span>
              </div>
              <div className="w-5 h-5 xl:w-6 xl:h-6 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ArrowRight className="w-3 h-3 xl:w-3.5 xl:h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ROW 2: QUICK ACTIONS (LEFT ~67%) | TRUSTED CONTACTS (RIGHT ~33%) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 items-stretch">
        {/* Quick Actions Card (lg:col-span-8) */}
        <div className="lg:col-span-8 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#9333EA] shrink-0" />
            <h3 className="text-xs xl:text-[13px] font-black text-[#260E45]">
              Quick Actions
            </h3>
          </div>

          {/* 6 Pastel Quick Action Pills */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 xl:gap-2">
            {/* 1. Safe Route */}
            <button
              onClick={() => setActiveModule('safestep')}
              className="py-1.5 px-1.5 xl:py-2 xl:px-2 rounded-xl xl:rounded-2xl bg-[#F5EEFF] hover:bg-[#ECE0FC] border border-[#EBDCFC] transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#9333EA] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Navigation className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] xl:text-[11px] font-extrabold text-[#3B1C5A] leading-tight truncate w-full">Safe Route</span>
            </button>

            {/* 2. Live Safety */}
            <button
              onClick={() => setActiveModule('narishield')}
              className="py-1.5 px-1.5 xl:py-2 xl:px-2 rounded-xl xl:rounded-2xl bg-[#FFE8EF] hover:bg-[#FED4DF] border border-[#FDC5D3] transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#E11D48] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Radio className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] xl:text-[11px] font-extrabold text-[#3B1C5A] leading-tight truncate w-full">Live Safety</span>
            </button>

            {/* 3. SHE-Vault */}
            <button
              onClick={() => setActiveModule('shevault')}
              className="py-1.5 px-1.5 xl:py-2 xl:px-2 rounded-xl xl:rounded-2xl bg-[#EDE9FE] hover:bg-[#E0D8FE] border border-[#D5CCFC] transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#7C3AED] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] xl:text-[11px] font-extrabold text-[#3B1C5A] leading-tight truncate w-full">SHE-Vault</span>
            </button>

            {/* 4. Cyber Protection */}
            <button
              onClick={() => setActiveModule('cyberthreat')}
              className="py-1.5 px-1 xl:py-2 xl:px-1.5 rounded-xl xl:rounded-2xl bg-[#E6F9F0] hover:bg-[#D4F5E4] border border-[#C2EED7] transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#059669] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-[9.5px] xl:text-[10.5px] font-extrabold text-[#3B1C5A] leading-tight tracking-tight w-full" title="Cyber Protection">Cyber Protection</span>
            </button>

            {/* 5. Healthcare */}
            <button
              onClick={() => setActiveModule('healthcare')}
              className="py-1.5 px-1.5 xl:py-2 xl:px-2 rounded-xl xl:rounded-2xl bg-[#FCE7F3] hover:bg-[#F9D2E9] border border-[#F7BCDC] transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#DB2777] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <HeartPulse className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] xl:text-[11px] font-extrabold text-[#3B1C5A] leading-tight truncate w-full">Healthcare</span>
            </button>

            {/* 6. Response */}
            <button
              onClick={() => setActiveModule('response')}
              className="py-1.5 px-1.5 xl:py-2 xl:px-2 rounded-xl xl:rounded-2xl bg-[#FEF3C7] hover:bg-[#FDEBB0] border border-[#FCD34D]/60 transition-all hover:-translate-y-0.5 shadow-xs flex flex-col items-center justify-center text-center gap-1 group min-w-0"
            >
              <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg xl:rounded-xl bg-white text-[#D97706] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] xl:text-[11px] font-extrabold text-[#3B1C5A] leading-tight truncate w-full">Response</span>
            </button>
          </div>
        </div>

        {/* Trusted Contacts Card (lg:col-span-4) */}
        <div className="lg:col-span-4 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Users className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#9333EA] shrink-0" />
              <h3 className="text-xs xl:text-[13px] font-black text-[#260E45] truncate">
                Trusted Contacts ({contacts.length})
              </h3>
            </div>
            <button
              onClick={() => setActiveModule('settings')}
              className="text-[10px] xl:text-[11px] font-extrabold text-[#9333EA] hover:text-[#7E22CE] flex items-center gap-0.5 shrink-0"
            >
              <span>Manage</span>
              <ChevronRight className="w-3 h-3 xl:w-3.5 xl:h-3.5" />
            </button>
          </div>

          {/* Contacts Row or Clean Empty State */}
          {contacts.length === 0 ? (
            <div className="py-1.5 px-2.5 rounded-xl bg-[#FAF5FF] border border-[#F0E6FC] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10.5px] xl:text-[11px] font-bold text-[#260E45] leading-tight">No emergency contacts added yet.</p>
                <p className="text-[9.5px] xl:text-[10px] text-[#7D669B] leading-tight mt-0.5">Add guardians to notify during SOS.</p>
              </div>
              <button
                onClick={() => setActiveModule('settings')}
                className="px-2.5 py-1 rounded-lg bg-[#9333EA] text-white text-[10px] font-bold shadow-xs hover:bg-[#7E22CE] transition-colors shrink-0"
              >
                + Add
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-start gap-2.5 xl:gap-3 py-0.5 overflow-x-auto custom-scrollbar">
              {contacts.slice(0, 4).map((c) => (
                <div key={c.id} className="flex flex-col items-center shrink-0">
                  <div className="relative">
                    <div className="w-8 h-8 xl:w-9 xl:h-9 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-extrabold text-[11px] xl:text-xs flex items-center justify-center border-2 border-white shadow-soft">
                      {c.name ? c.name[0].toUpperCase() : 'C'}
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="w-3.5 h-3.5 rounded-full bg-[#10B981] text-white flex items-center justify-center absolute -bottom-0.5 -right-0.5 border border-white shadow-xs"
                      title={`Call ${c.name}`}
                    >
                      <Phone className="w-2 h-2 fill-current" />
                    </a>
                  </div>
                  <span className="text-[10px] font-bold text-[#4A2875] mt-0.5 max-w-[48px] truncate" title={c.name}>
                    {c.name.split(' ')[0]}
                  </span>
                </div>
              ))}
              <div className="flex flex-col items-center shrink-0">
                <button
                  onClick={() => setActiveModule('settings')}
                  className="w-8 h-8 xl:w-9 xl:h-9 rounded-full bg-[#FAF5FF] hover:bg-[#F3E8FF] border border-[#E9D5FF] text-[#9333EA] flex items-center justify-center transition-colors shadow-xs"
                  title="Add Contact"
                >
                  <Plus className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                </button>
                <span className="text-[10px] font-bold text-[#4A2875] mt-0.5">Add</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* ROW 3: SAFETY MAP (LEFT ~42%) | MY JOURNEY TODAY (MIDDLE ~33%) | RECENT ACTIVITY (RIGHT ~25%) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-2 xl:gap-2.5 items-stretch min-h-0">
        {/* 1. Safety Map Card (lg:col-span-5) */}
        <div className="md:col-span-1 lg:col-span-5 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-h-0 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#9333EA] shrink-0" />
              <h3 className="text-xs xl:text-[13px] font-black text-[#260E45]">
                Safety Map
              </h3>
            </div>
            <button
              onClick={() => setActiveModule('safestep')}
              className="text-[10px] xl:text-[11px] font-extrabold text-[#9333EA] hover:text-[#7E22CE] flex items-center gap-0.5 shrink-0"
            >
              <span>Explore Map</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Interactive Leaflet Map with dynamic flex height */}
          <div className="flex-1 min-h-[135px] relative rounded-xl overflow-hidden border border-[#E9DDF5] bg-[#F4F6F9]">
            {telemetry.hasGpsFix ? (
              <InteractiveMap
                centerLat={telemetry.latitude}
                centerLng={telemetry.longitude}
                zoom={15}
                userLocation={{
                  lat: telemetry.latitude,
                  lng: telemetry.longitude,
                  address: telemetry.locationAddress
                }}
                safeHavens={safeHavens}
                className="h-full border-0 rounded-none"
                height="100%"
                showControls={false}
                interactive={true}
              />
            ) : (
              <div className="h-full min-h-[135px] flex flex-col items-center justify-center p-3 text-center space-y-1 bg-slate-50">
                <MapPin className="w-4 h-4 xl:w-5 xl:h-5 text-purple-500" />
                <span className="text-xs font-bold text-[#260E45]">Location permission required.</span>
                <p className="text-[10px] text-[#7D669B]">Enable GPS to view live map and nearby sanctuaries.</p>
                <button
                  onClick={requestGeolocationFix}
                  className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] shadow-xs transition-colors"
                >
                  Enable Location Fix
                </button>
              </div>
            )}
          </div>

          {/* Map Legend Chips */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] font-extrabold text-[#4A2875] pt-0.5 shrink-0">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-600 border border-white" />
              <span>You</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] text-white flex items-center justify-center text-[7px] font-black">✚</span>
              <span>Hospital ({safeHavens.filter(h => h.type === 'hospital').length})</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-[7px]">★</span>
              <span>Police ({safeHavens.filter(h => h.type === 'police').length})</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#10B981] border border-white" />
              <span>Safe Place</span>
            </span>
          </div>
        </div>

        {/* 2. My Journey Today (lg:col-span-4) */}
        <div className="md:col-span-1 lg:col-span-4 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-1.5 min-h-0 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Navigation className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#9333EA] shrink-0" />
              <h3 className="text-xs xl:text-[13px] font-black text-[#260E45] truncate">
                My Journey Today
              </h3>
            </div>
            {isNavigating && selectedRoute ? (
              <span className="px-2 py-0.5 rounded-full bg-[#EBFBF3] border border-[#C5F2D9] text-[#0E7A46] text-[10px] font-extrabold shrink-0">
                Active Navigation
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold shrink-0">
                Idle
              </span>
            )}
          </div>

          {/* Real Journey Stepper or Clean Empty State */}
          <div className="flex-1 min-h-0 flex flex-col justify-center overflow-y-auto custom-scrollbar">
            {isNavigating && selectedRoute ? (
              <div className="space-y-0.5 relative pl-1 text-xs py-0.5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[#260E45] text-[11px] xl:text-xs leading-tight">Origin</h4>
                      <p className="text-[10px] font-semibold text-[#7D669B] line-clamp-1">{telemetry.locationAddress.split(',')[0] || 'Current Location'}</p>
                    </div>
                  </div>
                </div>

                <div className="w-0.5 h-2.5 bg-[#10B981] ml-[9px]" />

                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-[#9333EA] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 shadow-xs">
                      <Car className="w-3 h-3" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[#260E45] text-[11px] xl:text-xs leading-tight">In Transit</h4>
                      <p className="text-[10px] font-semibold text-[#7D669B]">{selectedRoute.distanceKm} km &bull; ~{selectedRoute.durationMins} mins</p>
                    </div>
                  </div>
                </div>

                <div className="w-0.5 h-2.5 bg-[#E9D5FF] ml-[9px]" />

                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="w-5 h-5 rounded-full border border-[#CBD5E1] bg-white text-[#94A3B8] flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      <Flag className="w-2.5 h-2.5 text-[#94A3B8]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[#260E45] text-[11px] xl:text-xs leading-tight">Destination</h4>
                      <p className="text-[10px] font-semibold text-[#7D669B] line-clamp-1">{selectedRoute.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[120px] py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center text-center space-y-1">
                <Navigation className="w-4 h-4 xl:w-5 xl:h-5 text-purple-400" />
                <h4 className="text-xs font-bold text-[#260E45]">No active journey.</h4>
                <p className="text-[10px] text-[#7D669B] max-w-[200px]">Plan a route to start live corridor safety tracking.</p>
                <button
                  onClick={() => setActiveModule('safestep')}
                  className="mt-0.5 px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] transition-colors shadow-xs"
                >
                  Plan Safe Route
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. Recent Activity (lg:col-span-3) */}
        <div className="md:col-span-2 lg:col-span-3 p-2.5 xl:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-1.5 min-h-0 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Clock className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#9333EA] shrink-0" />
              <h3 className="text-xs xl:text-[13px] font-black text-[#260E45] truncate">
                Recent Activity
              </h3>
            </div>
            {incidentTimeline.length > 0 && (
              <span className="text-[10px] font-bold text-[#9333EA] shrink-0">
                {incidentTimeline.length} events
              </span>
            )}
          </div>

          {/* Real Events or Clean Empty State */}
          {incidentTimeline.length === 0 ? (
            <div className="flex-1 min-h-[120px] py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center text-center space-y-1">
              <FileText className="w-4 h-4 xl:w-5 xl:h-5 text-purple-400" />
              <h4 className="text-xs font-bold text-[#260E45]">No recent activity recorded yet.</h4>
              <p className="text-[10px] text-[#7D669B] max-w-[200px]">Safety checks, evidence logs, and alerts will appear here.</p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-1.5 pr-0.5 text-xs">
              {incidentTimeline.slice(0, 3).map((event) => (
                <div key={event.id} className="p-1.5 xl:p-2 rounded-xl bg-[#FAF7FF] border border-[#F3E8FF] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-6 h-6 xl:w-7 xl:h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                      event.severity === 'critical' || event.severity === 'high'
                        ? 'bg-[#FFF1F2] text-[#FF4D82] border-[#FFE4E6]'
                        : 'bg-[#EBFBF3] text-[#10B981] border-[#C5F2D9]'
                    }`}>
                      {event.type === 'evidence' ? <FileText className="w-3 h-3 xl:w-3.5 xl:h-3.5" /> : <ShieldAlert className="w-3 h-3 xl:w-3.5 xl:h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[#260E45] text-[11px] leading-tight truncate">{event.title}</h4>
                      <p className="text-[10px] text-[#7D669B] leading-tight truncate">{event.description}</p>
                    </div>
                  </div>
                  <span className="text-[9px] xl:text-[10px] font-semibold text-[#8B75A9] shrink-0">{event.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
