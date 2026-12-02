import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Siren, 
  Volume2, 
  VolumeX, 
  PhoneCall, 
  ShieldCheck, 
  MapPin, 
  Radio, 
  Mic, 
  FileText,
  AlertTriangle
} from 'lucide-react';

export const SOSModal: React.FC = () => {
  const { 
    isSOSActive, 
    isSilentSOS, 
    isSirenOn, 
    toggleSiren, 
    deactivateSOS, 
    telemetry, 
    contacts,
    setActiveModule,
    setCurrentView 
  } = useApp();

  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isSOSActive) return null;

  const handleDeactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await deactivateSOS(pin);
    if (!success) {
      setError(true);
      setTimeout(() => setError(false), 2000);
    } else {
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#260E45]/80 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 overflow-y-auto animate-fade-in text-xs">
      <div className="w-full max-w-xl mx-auto flex flex-col items-center text-center my-auto">
        {/* Top Priority Banner */}
        <div className="w-full flex items-center justify-between py-2.5 px-4 bg-white/90 rounded-2xl border border-rose-200 mb-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-bold text-rose-600 tracking-wider uppercase">
              Emergency SOS Active
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#7A619A]">
            {new Date().toLocaleTimeString()} IST
          </span>
        </div>

        {/* Central Panic Card */}
        <div className="w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-rose-100 flex flex-col items-center">
          {/* Central Panic Emblem */}
          <div className="mb-4 relative flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-rose-100/70 animate-pulse absolute" />
            <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#FF3B6F] to-[#FF5E8E] flex items-center justify-center shadow-sos-ring text-white p-4">
              <Siren className="w-9 h-9 animate-bounce" />
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#260E45] tracking-tight">
            EMERGENCY DISPATCH INITIATED
          </h1>
          <p className="text-xs text-[#523B6E] max-w-md mt-1.5 leading-relaxed">
            {isSilentSOS
              ? 'Silent SOS is active. Audio telemetry streaming in background. No audible siren is sounding.'
              : 'Audible siren active. GPS location and distress payload broadcasted to family circle and police.'}
          </p>

          {/* Live Broadcast Cards */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-left">
            <div className="p-4 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8]">
              <div className="flex items-center gap-1.5 text-rose-600 font-bold mb-1">
                <MapPin className="w-4 h-4" />
                <span>Current GPS Fix</span>
              </div>
              <p className="text-[#260E45] font-bold truncate text-xs">
                {telemetry.locationAddress}
              </p>
              <p className="text-[11px] font-mono text-[#7A619A] mt-1">
                {telemetry.latitude !== null && telemetry.longitude !== null
                  ? `Lat: ${telemetry.latitude.toFixed(4)}°, Lng: ${telemetry.longitude.toFixed(4)}°`
                  : 'Location fix pending'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8]">
              <div className="flex items-center gap-1.5 text-emerald-600 font-bold mb-1">
                <Radio className="w-4 h-4" />
                <span>Telemetry Status</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#260E45] text-xs font-semibold">
                <span>Battery: <strong>{telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'Unavailable'}</strong></span>
                <span>Speed: <strong>{telemetry.speedKmh > 0 ? `${telemetry.speedKmh} km/h` : 'Stationary'}</strong></span>
                <span className="flex items-center gap-1 text-rose-600 font-bold">
                  <Mic className="w-3.5 h-3.5 animate-pulse" /> Rec
                </span>
              </div>
              <p className="text-[11px] text-[#7A619A] mt-1">
                Dispatched to {contacts.length} guardians via SMS/WhatsApp.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
            <a
              href="tel:112"
              className="p-3 rounded-2xl bg-gradient-to-r from-[#FF5E8E] to-[#FF3B6F] text-white font-bold flex flex-col items-center justify-center gap-1 shadow-soft-pink transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Police 112</span>
            </a>

            <button
              onClick={toggleSiren}
              className={`p-3 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-all border ${
                isSirenOn 
                  ? 'bg-amber-50 text-amber-700 border-amber-200' 
                  : 'bg-[#FAF7FF] text-[#4A2875] border-[#EFE8F9] hover:bg-[#F4EFFE]'
              }`}
            >
              {isSirenOn ? <VolumeX className="w-4 h-4 text-amber-600" /> : <Volume2 className="w-4 h-4 text-[#8B5CF6]" />}
              <span>{isSirenOn ? 'Mute Siren' : 'Sound Siren'}</span>
            </button>

            <button
              onClick={() => {
                setCurrentView('app');
                setActiveModule('shevault');
              }}
              className="p-3 rounded-2xl bg-[#FAF7FF] hover:bg-[#F4EFFE] text-[#4A2875] border border-[#EFE8F9] font-bold flex flex-col items-center justify-center gap-1 col-span-2 sm:col-span-1"
            >
              <FileText className="w-4 h-4 text-[#8B5CF6]" />
              <span>View She-Vault</span>
            </button>
          </div>

          {/* PIN Deactivate */}
          <div className="w-full mt-5 p-4 rounded-2xl bg-[#FFF1F2] border border-rose-200">
            <form onSubmit={handleDeactivate} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-full text-left">
                <label className="block text-rose-800 font-bold text-xs">
                  Cancel Emergency with PIN (Default: 1234):
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 4-digit PIN"
                  className={`w-full mt-1.5 py-2 px-3 bg-white border rounded-xl text-[#260E45] text-center sm:text-left font-mono font-bold tracking-widest focus:outline-none ${
                    error ? 'border-rose-500 bg-rose-50' : 'border-rose-200 focus:border-[#8B5CF6]'
                  }`}
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 mt-1 sm:mt-5 py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Deactivate SOS</span>
              </button>
            </form>
            {error && (
              <p className="text-rose-600 mt-2 text-left text-xs font-bold">
                Invalid PIN code. Try 1234.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
