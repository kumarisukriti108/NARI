import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  Activity, 
  Compass, 
  Volume2, 
  Mic, 
  Vibrate, 
  AlertTriangle, 
  Zap, 
  Radio,
  Battery
} from 'lucide-react';

export const NariShieldModule: React.FC = () => {
  const { 
    telemetry, 
    triggerHardwareShake, 
    voiceListenerActive, 
    setVoiceListenerActive, 
    triggerSafetyCheck,
    requestGeolocationFix
  } = useApp();

  const [voiceLog, setVoiceLog] = useState<string[]>([
    'Voice Guard: Armed for emergency phrases ["HELP ME", "BACHAO", "POLICE", "SHIELD ACTIVATE"]'
  ]);
  const [speechRecognizedText, setSpeechRecognizedText] = useState('');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Real Web Speech API initialization
  useEffect(() => {
    if (!voiceListenerActive) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript.toLowerCase();
          setSpeechRecognizedText(transcript);

          const time = new Date().toLocaleTimeString();
          if (transcript.includes('help') || transcript.includes('bachao') || transcript.includes('police') || transcript.includes('shield')) {
            setVoiceLog(prev => [`[${time}] MATCHED EMERGENCY KEYWORD: "${transcript}"`, ...prev.slice(0, 9)]);
            triggerSafetyCheck(`Voice Recognition Match: detected "${transcript}"`);
          }
        };

        recognition.onstart = () => setIsListeningMic(true);
        recognition.onend = () => {
          setIsListeningMic(false);
          if (voiceListenerActive) {
            try { recognition.start(); } catch (e) { /* ignore */ }
          }
        };

        try {
          recognition.start();
          recognitionRef.current = recognition;
        } catch (e) { /* ignore */ }
      } catch (err) {
        console.warn('[SPEECH RECOGNITION NOT AVAILABLE]:', err);
      }
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { /* ignore */ }
      }
    };
  }, [voiceListenerActive, triggerSafetyCheck]);

  return (
    <ModulePage rowsClass="lg:grid-rows-[auto_auto_minmax(0,1fr)]">
      {/* 1. COMPACT HEADER */}
      <ModuleHeader
        icon={<Radio className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="NARI-SHIELD Telemetry & Sensor Defense"
        title="Device Sensors & Autonomous Monitoring"
        subtitle="Real-time accelerometer vectors, ambient decibel monitoring, and autonomous duress triggers."
        actions={
          <button
            onClick={() => setVoiceListenerActive(!voiceListenerActive)}
            className={`px-3.5 py-2 rounded-xl font-semibold text-xs transition-all shadow-xs flex items-center gap-1.5 ${
              voiceListenerActive
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Mic className={`w-3.5 h-3.5 ${voiceListenerActive || isListeningMic ? 'animate-pulse' : ''}`} />
            <span>{voiceListenerActive ? 'Voice Guard: Active' : 'Enable Voice Guard'}</span>
          </button>
        }
      />

      {/* 2. HARDWARE SENSOR TELEMETRY METERS (4-col compact grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 xl:gap-2.5">
        {/* Accelerometer Card */}
        <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-1.5 min-w-0">
              <Activity className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 truncate">Motion Vectors</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
              telemetry.sensorConnected ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'
            }`}>
              {telemetry.sensorConnected ? '3-Axis Live' : 'Disconnected'}
            </span>
          </div>

          {telemetry.sensorConnected ? (
            <div className="space-y-0.5 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>X-Axis:</span>
                <span className="font-mono font-bold text-slate-900">{telemetry.accelerometer.x.toFixed(2)} m/s²</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Y-Axis:</span>
                <span className="font-mono font-bold text-slate-900">{telemetry.accelerometer.y.toFixed(2)} m/s²</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Z-Axis:</span>
                <span className="font-mono font-bold text-slate-900">{telemetry.accelerometer.z.toFixed(2)} m/s²</span>
              </div>
            </div>
          ) : (
            <div className="py-1 text-center">
              <span className="text-xs font-bold text-slate-700 block">Sensor not connected.</span>
              <span className="text-[10px] text-slate-400 block">Motion hardware stream inactive</span>
            </div>
          )}

          <div className="pt-1.5 border-t border-slate-100">
            <div className="flex justify-between text-[10px] text-slate-500 mb-1">
              <span>Motion Intensity</span>
              <span className="font-bold text-slate-800">{telemetry.sensorConnected ? `${telemetry.motionIntensity}%` : 'Unavailable'}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  telemetry.motionIntensity > 75 ? 'bg-rose-500' : 'bg-purple-600'
                }`}
                style={{ width: `${telemetry.sensorConnected ? Math.min(100, telemetry.motionIntensity) : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Ambient Noise / Acoustic Meter */}
        <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-1.5 min-w-0">
              <Volume2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 truncate">Acoustic Level</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
              telemetry.micConnected ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'
            }`}>
              {telemetry.micConnected ? 'Mic dB Live' : 'Muted'}
            </span>
          </div>

          <div className="text-center py-1">
            {telemetry.ambientNoiseDb !== null ? (
              <>
                <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {telemetry.ambientNoiseDb} <span className="text-xs font-semibold text-slate-500">dB</span>
                </span>
                <span className="block text-[10px] text-slate-500">
                  {telemetry.ambientNoiseDb > 80 ? 'Elevated / Duress Spike' : 'Normal Ambient Sound'}
                </span>
              </>
            ) : (
              <>
                <span className="text-xs font-bold text-slate-700 block">Sensor not connected.</span>
                <span className="block text-[10px] text-slate-400">Enable Voice Guard for decibels</span>
              </>
            )}
          </div>

          <div className="pt-1.5 border-t border-slate-100">
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  (telemetry.ambientNoiseDb || 0) > 80 ? 'bg-rose-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${telemetry.ambientNoiseDb !== null ? Math.min(100, (telemetry.ambientNoiseDb / 110) * 100) : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* High Precision GPS Telemetry */}
        <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-1.5 min-w-0">
              <Compass className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 truncate">GPS Precision</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
              telemetry.hasGpsFix ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {telemetry.hasGpsFix ? 'Fix Locked' : 'No Fix'}
            </span>
          </div>

          {telemetry.hasGpsFix ? (
            <div className="space-y-0.5 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>Accuracy:</span>
                <span className="font-bold text-slate-900">&plusmn;{telemetry.gpsAccuracyMeters} meters</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Speed:</span>
                <span className="font-bold text-slate-900">{telemetry.speedKmh} km/h</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Route Corridor:</span>
                <span className={`font-bold ${telemetry.isDeviated ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {telemetry.routeDeviationMeters !== null ? `${telemetry.routeDeviationMeters} m` : 'On track'}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-1 text-center">
              <span className="text-xs font-bold text-slate-700 block">Location permission required.</span>
              <button
                onClick={requestGeolocationFix}
                className="mt-0.5 text-[10px] font-bold text-purple-700 hover:underline"
              >
                Enable GPS Fix
              </button>
            </div>
          )}

          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Fix Status:</span>
            <span className="font-bold text-slate-800">{telemetry.hasGpsFix ? 'Live GPS Active' : 'Permission Required'}</span>
          </div>
        </div>

        {/* Battery & Health Telemetry */}
        <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-1.5 min-w-0">
              <Battery className="w-3.5 h-3.5 text-pink-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 truncate">Device State</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-pink-100 text-pink-700 shrink-0">
              {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'Status'}
            </span>
          </div>

          <div className="space-y-0.5 text-[11px]">
            <div className="flex justify-between text-slate-600">
              <span>Battery Level:</span>
              <span className="font-bold text-slate-900">
                {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'API Unavailable'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Cellular Link:</span>
              <span className={`font-bold truncate max-w-[130px] ${telemetry.cellularSignal === 'Connection unavailable' ? 'text-rose-600' : 'text-slate-900'}`}>
                {telemetry.cellularSignal}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Heart Rate:</span>
              <span className="font-bold text-slate-600">
                {telemetry.heartRateBpm !== null ? `${telemetry.heartRateBpm} BPM` : 'Sensor not connected'}
              </span>
            </div>
          </div>

          <div className="pt-1.5 border-t border-slate-100">
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full rounded-full bg-pink-600 transition-all duration-300"
                style={{ width: `${telemetry.batteryLevel !== null ? telemetry.batteryLevel : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM SPLIT: HARDWARE TRIGGERS (LEFT) | VOICE RECOGNITION CONSOLE (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0">
        {/* Hardware Trigger Simulators */}
        <div className="lg:col-span-6 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-2 min-h-0 min-w-0">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 shrink-0">
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="truncate">Hardware Emergency Triggers &amp; Gesture Testing</span>
              </h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                Simulate or calibrate physical triggers (Shake to SOS, Rapid Movement, Acoustic Spike).
              </p>
            </div>
            <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full shrink-0">Armed</span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-1 gap-2 content-center overflow-y-auto custom-scrollbar">
            <button
              onClick={() => triggerHardwareShake()}
              className="p-2.5 sm:p-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-100 text-left transition-colors flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                <Vibrate className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 block">Test Shake Trigger</span>
                <span className="text-[10px] text-slate-500 block">Simulate rapid phone shake to initiate SOS countdown</span>
              </div>
            </button>

            <button
              onClick={() => triggerSafetyCheck('Simulated sudden fall impact detected')}
              className="p-2.5 sm:p-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-left transition-colors flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 block">Test Fall / Impact</span>
                <span className="text-[10px] text-slate-500 block">Simulate sudden acceleration drop &amp; safety check</span>
              </div>
            </button>

            <button
              onClick={() => triggerSafetyCheck('Acoustic spike above 85 dB detected')}
              className="p-2.5 sm:p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-left transition-colors flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 block">Test Acoustic Spike</span>
                <span className="text-[10px] text-slate-500 block">Simulate scream or loud crash threshold breach</span>
              </div>
            </button>
          </div>
        </div>

        {/* Voice Recognition Console */}
        <div className="lg:col-span-6 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-[180px] lg:min-h-0 min-w-0">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-purple-600 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Voice Guard Duress Keyword Log
              </h3>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              voiceListenerActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
            }`}>
              {voiceListenerActive ? 'Listening Active' : 'Standby'}
            </span>
          </div>

          {speechRecognizedText && (
            <div className="p-2 rounded-xl bg-purple-50 border border-purple-100 text-xs text-purple-900 shrink-0">
              <span className="font-bold text-[10px] uppercase text-purple-600 block">Live Speech Buffer:</span>
              <span>"{speechRecognizedText}"</span>
            </div>
          )}

          <div className="flex-1 min-h-0 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] space-y-1 overflow-y-auto custom-scrollbar">
            {voiceLog.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-purple-400 select-none">&gt;</span>
                <span className="leading-relaxed">{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModulePage>
  );
};
