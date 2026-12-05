import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Bell, 
  Users, 
  User,
  ShieldCheck, 
  EyeOff,
  Volume2, 
  VolumeX, 
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    isSOSActive, 
    isSirenOn, 
    toggleSiren, 
    setIsStealthMode, 
    isGuardianView, 
    setIsGuardianView, 
    setActiveModule,
    notifications,
    markNotificationRead,
    clearNotifications,
    currentUser,
    setProfileModalOpen,
    setCurrentView,
    telemetry
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const displayName = currentUser?.fullName || 'Kumari Sukriti';
  const userInitials = currentUser?.fullName
    ? currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'KS';

  return (
    <header className="sticky top-0 z-20 bg-gradient-to-r from-[#FBF7FE] via-[#F8F1FD] to-[#FBF6FE] backdrop-blur-md px-3 sm:px-5 py-1.5 select-none border-b border-[#EFE8F9] shadow-[0_2px_8px_rgba(139,92,246,0.03)] relative overflow-visible shrink-0">
      {/* Decorative floral element on the far left matching reference image */}
      <div className="absolute left-0 bottom-0 top-0 w-20 pointer-events-none overflow-hidden flex items-end z-0">
        <svg className="w-16 h-11 -ml-2 -mb-1 opacity-70" viewBox="0 0 90 60" fill="none">
          <path d="M -5 65 C 10 38, 26 28, 48 38 C 26 54, 10 65, -5 65 Z" fill="#E9D5FF" opacity="0.6" />
          <path d="M -8 60 C 6 22, 22 8, 38 12 C 24 34, 10 50, -8 60 Z" fill="#C084FC" opacity="0.75" />
          <path d="M -5 65 C 16 32, 32 22, 56 32 C 34 46, 16 58, -5 65 Z" fill="#A855F7" opacity="0.45" />
          <path d="M 32 16 C 36 10, 42 12, 40 18 C 37 21, 31 19, 32 16 Z" fill="#F472B6" opacity="0.6" />
        </svg>
      </div>

      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-3 relative z-10 min-w-0">
        
        {/* ========================================================= */}
        {/* 1. LEFT SECTION: Greeting & Subtitle                      */}
        {/* ========================================================= */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-1.5 sm:pl-2.5 min-w-0 shrink">
          <img 
            src="/logo.png" 
            alt="NARI-SHIELD 360" 
            className="w-7 h-7 object-contain rounded-xl border border-[#EFE8F9] shadow-xs lg:hidden cursor-pointer shrink-0"
            onClick={() => {
              setCurrentView('app');
              setActiveModule('dashboard');
            }}
            title="NARI-SHIELD 360"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="text-sm sm:text-[15px] font-black text-[#260E45] tracking-tight leading-tight flex items-center gap-1 truncate">
                <span className="truncate">Hello, {displayName}</span>
                <span className="text-sm sm:text-base inline-block transform hover:rotate-12 transition-transform cursor-default shrink-0">👋</span>
              </h1>
            </div>
            <p className="text-[10px] sm:text-[11px] font-semibold text-[#7A619A] mt-0.5 leading-none truncate">
              You're Safe Here &mdash; AI-Powered Safety &amp; Response
            </p>
          </div>
        </div>

        {/* Divider visible on desktop between Left and Center */}
        <div className="hidden xl:block h-5 w-px bg-[#E9D5FF]/60 mx-0.5 shrink-0" />

        {/* ========================================================= */}
        {/* 2. CENTER QUOTE SECTION: Compact Banner with Heart Swirl   */}
        {/* ========================================================= */}
        <div className="hidden xl:flex items-center justify-center flex-1 px-1 min-w-0">
          <div className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-[#FAF0F8] via-[#F5EDFC] to-[#FAF2F9] border border-[#F0E4F7] shadow-[0_2px_6px_rgba(139,92,246,0.04)] flex flex-col items-center justify-center text-center max-w-full overflow-hidden">
            <div className="flex items-center gap-1 text-[11px] font-medium text-[#2E1065] italic tracking-wide select-none whitespace-nowrap">
              <span className="text-[#6B21A8] font-serif text-sm font-black leading-none -mt-0.5 select-none">“</span>
              <span className="font-serif">Your dreams deserve a safe journey.</span>
              <span className="text-[#6B21A8] font-serif text-sm font-black leading-none -mt-0.5 select-none">”</span>
            </div>

            {/* Flourish with delicate heart swirl matching reference image */}
            <svg viewBox="0 0 160 12" className="w-28 h-2 mx-auto mt-0.5 pointer-events-none" fill="none">
              <path d="M 12 6 C 32 4, 52 7, 72 6" stroke="#9333EA" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
              {/* Center Heart Loop */}
              <path d="M 80 10 C 76 7.5, 74 5, 76 3 C 78 1, 80 2.5, 80 4 C 80 2.5, 82 1, 84 3 C 86 5, 84 7.5, 80 10 Z" fill="#A855F7" opacity="0.8" />
              <path d="M 88 6 C 108 7, 128 4, 148 6" stroke="#9333EA" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
            </svg>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. RIGHT SECTION: Controls, Switcher, Privacy, Bell, Profile */}
        {/* ========================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Green System Armed: Live Indicator */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold shadow-xs transition-colors ${
            isSOSActive
              ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
              : telemetry.hasGpsFix
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              isSOSActive ? 'bg-rose-500 animate-ping' : telemetry.hasGpsFix ? 'bg-[#10B981] animate-pulse' : 'bg-amber-500'
            }`} />
            <span className="whitespace-nowrap">
              {isSOSActive ? 'Emergency Active' : telemetry.hasGpsFix ? 'System Armed: Live' : 'Location Required'}
            </span>
            <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${isSOSActive ? 'text-rose-600' : telemetry.hasGpsFix ? 'text-[#059669]' : 'text-amber-600'}`} />
          </div>

          {/* User / Guardian Switcher Pill */}
          <div className="flex items-center bg-white/90 p-0.5 rounded-full border border-[#E9D5FF] shadow-xs text-[11px] font-semibold">
            <button
              onClick={() => {
                setCurrentView('app');
                setIsGuardianView(false);
              }}
              className={`flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full transition-all text-[11px] ${
                !isGuardianView
                  ? 'bg-white text-[#260E45] font-extrabold shadow-xs border border-[#E2D4F0]'
                  : 'text-[#6D4A94] hover:text-[#260E45]'
              }`}
            >
              <User className="w-3 h-3 text-[#7C3AED]" />
              <span>User</span>
            </button>
            <button
              onClick={() => {
                setCurrentView('app');
                setIsGuardianView(true);
                setActiveModule('guardian');
              }}
              className={`flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full transition-all text-[11px] ${
                isGuardianView
                  ? 'bg-white text-[#260E45] font-extrabold shadow-xs border border-[#E2D4F0]'
                  : 'text-[#6D4A94] hover:text-[#260E45]'
              }`}
            >
              <Users className="w-3 h-3 text-[#7C3AED]" />
              <span>Guardian</span>
            </button>
          </div>

          {/* Siren Mute Toggle if active */}
          {isSOSActive && (
            <button
              onClick={toggleSiren}
              className={`p-1.5 rounded-full border transition-all ${
                isSirenOn 
                  ? 'bg-rose-500 text-white border-rose-400 animate-pulse shadow-sm' 
                  : 'bg-white text-slate-700 border-slate-200 shadow-xs'
              }`}
              title={isSirenOn ? 'Mute Siren' : 'Test Siren'}
            >
              {isSirenOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Privacy Visibility / Stealth Button */}
          <button
            onClick={() => setIsStealthMode(true)}
            className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-white hover:bg-[#F5EDFC] text-[#5B3A82] hover:text-[#260E45] border border-[#E9D5FF] flex items-center justify-center transition-all shadow-xs shrink-0"
            title="Stealth Mode (Calculator Camouflage)"
          >
            <EyeOff className="w-3.5 h-3.5 text-[#5B3A82]" />
          </button>

          {/* Notification Bell with indicator */}
          <div className="relative shrink-0">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-white hover:bg-[#F5EDFC] text-[#5B3A82] hover:text-[#260E45] border border-[#E9D5FF] flex items-center justify-center relative transition-all shadow-xs"
              title="Notifications"
            >
              <Bell className="w-3.5 h-3.5 text-[#5B3A82]" />
              {unreadCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#FF4D82] border border-white absolute top-1 right-1" />
              )}
            </button>

            {/* Notification Drawer */}
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-[#E9D5FF] rounded-2xl shadow-xl p-3 z-50 animate-fade-in text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#F3E8FF] mb-2">
                  <span className="font-bold text-[#2D0D52]">Notifications & Alerts</span>
                  <button
                    onClick={clearNotifications}
                    className="text-[11px] text-[#A855F7] hover:text-[#7E22CE] font-semibold"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-1.5 max-h-52 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-center text-slate-400 py-3">No new notifications</p>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.linkModule) {
                            setCurrentView('app');
                            setActiveModule(n.linkModule);
                            setNotifOpen(false);
                          }
                        }}
                        className={`p-2 rounded-xl cursor-pointer transition-colors ${
                          n.read ? 'bg-[#FAF8FF] text-slate-500' : 'bg-[#F5EEFF] text-[#2D0D52] border border-[#E9D5FF]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-slate-400 font-normal">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Purple Profile Avatar with Dropdown Arrow */}
          <div 
            onClick={() => setProfileModalOpen(true)}
            className="flex items-center gap-1 cursor-pointer group shrink-0"
            title={currentUser ? `Profile (${currentUser.fullName})` : 'User Profile'}
          >
            <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white flex items-center justify-center font-extrabold text-[11px] xl:text-xs shadow-xs transition-transform group-hover:scale-105 border-2 border-white shrink-0">
              {userInitials}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#5B3A82] group-hover:text-[#260E45] transition-colors" />
          </div>

        </div>
      </div>
    </header>
  );
};
