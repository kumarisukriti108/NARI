import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, ShieldCheck, Siren } from 'lucide-react';

export const SafetyConfirmationModal: React.FC = () => {
  const { 
    safetyModalOpen, 
    safetyCountdown, 
    dismissSafetyCheck, 
    triggerSOS, 
    telemetry,
    stealthPin 
  } = useApp();

  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  if (!safetyModalOpen) return null;

  const handleVerifySafe = () => {
    if (enteredPin === '1234' || enteredPin === stealthPin || enteredPin === '') {
      dismissSafetyCheck(true);
      setEnteredPin('');
      setPinError(false);
    } else {
      setPinError(true);
      setTimeout(() => setPinError(false), 2000);
    }
  };

  const handlePanicNow = () => {
    dismissSafetyCheck(false);
    triggerSOS(false, 'User confirmed distress on safety verification prompt');
  };

  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (safetyCountdown / 30) * circumference;

  return (
    <div className="fixed inset-0 z-50 bg-[#260E45]/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in text-xs">
      <div className="w-full max-w-sm bg-white border border-[#EFE8F9] rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col items-center text-center">
          {/* Circular Countdown Display */}
          <div className="relative w-20 h-20 mb-3 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="currentColor"
                strokeWidth="5"
                className="text-[#FAF7FF]"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="#FF4D82"
                strokeWidth="5"
                className="transition-all duration-1000 ease-linear"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className="text-2xl font-black text-[#260E45]">
                {safetyCountdown}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#7A619A]">
                sec
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold mb-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>AI ANOMALY DETECTED</span>
          </div>

          <h2 className="text-xl font-bold text-[#260E45]">
            Are You Safe?
          </h2>
          <p className="text-xs text-[#7A619A] mt-1 max-w-xs leading-relaxed">
            Abnormal movement detected. If timer expires, <strong className="text-rose-600">Emergency SOS will dispatch</strong> to your guardians.
          </p>

          {/* Telemetry Snapshot */}
          <div className="w-full mt-4 p-3 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] text-left text-xs space-y-1">
            <div className="flex justify-between text-[#7A619A]">
              <span>Location:</span>
              <span className="text-[#260E45] font-semibold truncate max-w-[170px]">
                {telemetry.locationAddress}
              </span>
            </div>
            <div className="flex justify-between text-[#7A619A]">
              <span>Trigger:</span>
              <span className="text-amber-700 font-bold">
                Motion Anomaly Check
              </span>
            </div>
          </div>

          {/* PIN Input if Anti-Duress */}
          <div className="w-full mt-4">
            <input
              type="password"
              maxLength={4}
              placeholder="PIN to confirm safe (Default: 1234)"
              value={enteredPin}
              onChange={e => setEnteredPin(e.target.value)}
              className="w-full py-2 px-3 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-center text-[#260E45] font-mono tracking-widest text-xs focus:outline-none focus:border-[#8B5CF6]"
            />
            {pinError && (
              <p className="text-[11px] text-rose-500 font-bold mt-1">
                Invalid PIN. Enter 1234 to verify.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="w-full grid grid-cols-2 gap-2.5 mt-4">
            <button
              onClick={handleVerifySafe}
              className="py-2.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>I Am Safe</span>
            </button>

            <button
              onClick={handlePanicNow}
              className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#FF5E8E] to-[#FF3B6F] hover:opacity-95 text-white font-bold flex items-center justify-center gap-1.5 shadow-soft-pink transition-all"
            >
              <Siren className="w-4 h-4" />
              <span>SOS Alert</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
