import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  RadioTower, 
  Volume2, 
  VolumeX, 
  Power, 
  Vibrate, 
  ShieldAlert, 
  ShieldCheck, 
  BellRing,
  Lock,
  PhoneCall,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const SOSSystemModule: React.FC = () => {
  const { 
    isSOSActive, 
    isSirenOn, 
    triggerSOS, 
    deactivateSOS, 
    toggleSiren, 
    triggerHardwareShake 
  } = useApp();

  const [powerButtonTaps, setPowerButtonTaps] = useState(0);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const handlePowerTap = () => {
    const next = powerButtonTaps + 1;
    setPowerButtonTaps(next);
    if (next >= 3) {
      setPowerButtonTaps(0);
      triggerSOS(false, 'Power-button 3x hardware shortcut');
    } else {
      setTimeout(() => setPowerButtonTaps(0), 1500);
    }
  };

  const handleDeactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await deactivateSOS(pin);
    if (!success) {
      setPinError(true);
      setTimeout(() => setPinError(false), 2000);
    } else {
      setPin('');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 uppercase tracking-wider mb-1">
            <RadioTower className="w-4 h-4 text-rose-600" />
            <span>Emergency Panic Command & Distress Broadcasting</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Emergency SOS Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Instantly alerts your family circle and local police authorities with live GPS coordinates.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 border ${
            isSOSActive 
              ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse' 
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isSOSActive ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
            <span>{isSOSActive ? 'BEACON TRANSMITTING' : 'SOS READY: ARMED'}</span>
          </span>
        </div>
      </div>

      {/* 2. MAIN PANIC TRIGGER */}
      <div className="p-8 sm:p-10 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center justify-between text-center relative">
        <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">
          Direct Distress Activation
        </span>

        {/* Large Central Emergency Button */}
        <div className="my-8 relative flex items-center justify-center">
          <button
            onClick={() => {
              if (!isSOSActive) {
                triggerSOS(false, 'Primary SOS Button Pressed');
              } else {
                toggleSiren();
              }
            }}
            className={`w-36 h-36 rounded-full flex flex-col items-center justify-center text-white transition-all active:scale-95 border-4 border-white select-none shadow-md ${
              isSOSActive
                ? 'bg-rose-600 ring-8 ring-rose-200 animate-pulse'
                : 'bg-gradient-to-tr from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 hover:scale-105'
            }`}
          >
            <RadioTower className="w-10 h-10 mb-1" />
            <span className="text-2xl font-black tracking-tight leading-none">
              {isSOSActive ? 'ACTIVE' : 'SOS'}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 mt-1">
              {isSOSActive ? 'Tap to Mute Siren' : 'Emergency SOS'}
            </span>
          </button>
        </div>

        {/* 2 Clean Options */}
        <div className="w-full max-w-sm grid grid-cols-2 gap-3 text-xs">
          <button
            onClick={() => triggerSOS(true, 'Discreet Silent SOS Activated')}
            className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
          >
            <VolumeX className="w-4 h-4 text-purple-600" />
            <span>Silent SOS (No Siren)</span>
          </button>

          <button
            onClick={toggleSiren}
            className={`py-2.5 px-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all border ${
              isSirenOn 
                ? 'bg-rose-600 text-white border-rose-500 shadow-xs' 
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {isSirenOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{isSirenOn ? 'Siren Playing' : 'Test Siren Sound'}</span>
          </button>
        </div>

        {/* Deactivate PIN form */}
        {isSOSActive && (
          <form onSubmit={handleDeactivate} className="w-full max-w-sm mt-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs animate-fade-in">
            <span className="text-rose-700 font-bold block mb-2 text-center">
              Enter Safety PIN to Silence (Default: 1234):
            </span>
            <div className="flex gap-2">
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="••••"
                className="flex-1 py-2 px-3 bg-white border border-rose-200 rounded-lg text-center text-slate-900 font-mono font-bold text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs"
              >
                Turn Off
              </button>
            </div>
            {pinError && <p className="text-[11px] text-rose-600 mt-1.5 font-bold text-center">Invalid PIN. Try 1234.</p>}
          </form>
        )}
      </div>

      {/* 3. HARDWARE SHORTCUTS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Power className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Power Button Triple-Tap</h4>
              <p className="text-[11px] text-slate-500">Rapidly press phone's power key 3 times</p>
            </div>
          </div>
          <button
            onClick={handlePowerTap}
            className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-purple-700 border border-slate-200 font-semibold text-xs"
          >
            Tap ({powerButtonTaps})
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <Vibrate className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Shake-to-SOS Trigger</h4>
              <p className="text-[11px] text-slate-500">Vigorous movement triggers emergency alert</p>
            </div>
          </div>
          <button
            onClick={triggerHardwareShake}
            className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-purple-700 border border-slate-200 font-semibold text-xs"
          >
            Test Shake
          </button>
        </div>
      </div>
    </div>
  );
};
