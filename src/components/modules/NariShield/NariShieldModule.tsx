import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Activity, 
  Smartphone, 
  Compass, 
  Volume2, 
  Mic, 
  Vibrate, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Radio,
  RefreshCw,
  ShieldCheck,
  Battery,
  Wifi,
  Waves,
  Sliders,
  Play,
  Square
} from 'lucide-react';

export const NariShieldModule: React.FC = () => {
  const { 
    telemetry, 
    triggerHardwareShake, 
    voiceListenerActive, 
    setVoiceListenerActive, 
    triggerSafetyCheck,
    requestGeolocationFix,
    gpsPermissionStatus,
    isSOSActive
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
    <div className="space-y-5 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* 1. HEADER CARD */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 text-purple-600" />
            <span>NARI-SHIELD Telemetry & Sensor Defense</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Device Sensors & Autonomous Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time accelerometer vectors, ambient decibel monitoring, and autonomous duress triggers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setVoiceListenerActive(!voiceListenerActive)}
            className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-xs flex items-center gap-2 ${
              voiceListenerActive
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Mic className={`w-3.5 h-3.5 ${voiceListenerActive ? 'animate-pulse' : ''}`} />
            <span>{voiceListenerActive ? 'Voice Guard: Active' : 'Enable Voice Guard'}</span>
          </button>
        </div>
      </div>

      {/* 2. REAL HARDWARE SENSOR TELEMETRY METERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Accelerometer Card */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-bold text-slate-800">Motion Vectors</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              telemetry.sensorConnected ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'
            }`}>
              {telemetry.sensorConnected ? '3-Axis Live' : 'Disconnected'}
            </span>
          </div>

          {telemetry.sensorConnected ? (
            <div className="space-y-1 text-xs">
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
            <div className="py-2 text-center">
              <span className="text-xs font-bold text-slate-700 block">Sensor not connected.</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Motion hardware stream inactive</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <div className="flex justify-between text-[11px] text-slate-500 mb-1">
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
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Acoustic Level</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              telemetry.micConnected ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'
            }`}>
              {telemetry.micConnected ? 'Mic dB Live' : 'Muted'}
            </span>
          </div>

          <div className="text-center py-2">
            {telemetry.ambientNoiseDb !== null ? (
              <>
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {telemetry.ambientNoiseDb} <span className="text-xs font-semibold text-slate-500">dB</span>
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  {telemetry.ambientNoiseDb > 80 ? 'Elevated / Duress Spike' : 'Normal Ambient Sound'}
                </span>
              </>
            ) : (
              <>
                <span className="text-xs font-bold text-slate-700 block">Sensor not connected.</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Enable Voice Guard for decibels</span>
              </>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100">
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
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-800">GPS Precision</span>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              telemetry.hasGpsFix ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {telemetry.hasGpsFix ? 'Fix Locked' : 'No Fix'}
            </span>
          </div>

          {telemetry.hasGpsFix ? (
            <div className="space-y-1 text-xs">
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
            <div className="py-2 text-center">
              <span className="text-xs font-bold text-slate-700 block">Location permission required.</span>
              <button
                onClick={requestGeolocationFix}
                className="mt-1 text-[10px] font-bold text-purple-700 hover:underline"
              >
                Enable GPS Fix
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Fix Status:</span>
            <span className="font-bold text-slate-800">{telemetry.hasGpsFix ? 'Live GPS Active' : 'Permission Required'}</span>
          </div>
        </div>

        {/* Battery & Health Telemetry */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-pink-600" />
              <span className="text-xs font-bold text-slate-800">Device State</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-pink-100 text-pink-700">
              {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'Status'}
            </span>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Battery Level:</span>
              <span className="font-bold text-slate-900">
                {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'API Unavailable'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Cellular Link:</span>
              <span className={`font-bold ${telemetry.cellularSignal === 'Connection unavailable' ? 'text-rose-600' : 'text-slate-900'}`}>
                {telemetry.cellularSignal}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Heart Rate Sensor:</span>
              <span className="font-bold text-slate-600">
                {telemetry.heartRateBpm !== null ? `${telemetry.heartRateBpm} BPM` : 'Sensor not connected'}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full rounded-full bg-pink-600 transition-all duration-300"
                style={{ width: `${telemetry.batteryLevel !== null ? telemetry.batteryLevel : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. HARDWARE TRIGGER SIMULATORS */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-purple-600" />
              Hardware Emergency Triggers & Gesture Testing
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Simulate or calibrate physical hardware triggers (Shake to SOS, Rapid Movement, Duress Acoustic Spike).
            </p>
          </div>
          <span className="text-xs text-slate-400">Autonomous Triggers Armed</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => triggerHardwareShake()}
            className="p-3.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-100 text-left transition-colors flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
              <Vibrate className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">Test Shake Trigger</span>
              <span className="text-[10px] text-slate-500 block">Simulate rapid phone shake</span>
            </div>
          </button>

          <button
            onClick={() => triggerSafetyCheck('Simulated sudden fall impact detected')}
            className="p-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-left transition-colors flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">Test Fall / Impact</span>
              <span className="text-[10px] text-slate-500 block">Simulate sudden acceleration drop</span>
            </div>
          </button>

          <button
            onClick={() => triggerSafetyCheck('Acoustic spike above 85 dB detected')}
            className="p-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-left transition-colors flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">Test Acoustic Spike</span>
              <span className="text-[10px] text-slate-500 block">Simulate scream or loud crash</span>
            </div>
          </button>
        </div>
      </div>

      {/* 4. VOICE RECOGNITION CONSOLE */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Voice Guard Duress Keyword Log
            </h3>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            voiceListenerActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
          }`}>
            {voiceListenerActive ? 'Listening Active' : 'Standby'}
          </span>
        </div>

        {speechRecognizedText && (
          <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-100 text-xs text-purple-900">
            <span className="font-bold text-[10px] uppercase text-purple-600 block mb-0.5">Live Speech Buffer:</span>
            <span>"{speechRecognizedText}"</span>
          </div>
        )}

        <div className="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
          {voiceLog.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-purple-400 select-none">&gt;</span>
              <span className="leading-relaxed">{log}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
