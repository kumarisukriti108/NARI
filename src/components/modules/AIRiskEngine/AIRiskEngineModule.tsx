import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  BarChart2, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  BellRing,
  Sliders,
  Clock,
  Activity,
  Compass,
  TrendingUp,
  MapPin,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AIRiskEngineModule: React.FC = () => {
  const { 
    riskLevel, 
    riskScore, 
    riskCalculationAvailable,
    riskMessage,
    triggerSafetyCheck, 
    telemetry,
    isSOSActive,
    incidentTimeline,
    requestGeolocationFix
  } = useApp();

  const currentHour = new Date().getHours();
  const isNightTime = currentHour >= 21 || currentHour <= 5;

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <BarChart2 className="w-4 h-4 text-purple-600" />
            <span>AI Risk Assessment & Threat Modeling</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Threat Evaluation & Risk Modeling
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Continuously evaluates live hardware telemetry, route corridors, movement intensity, and local time.
          </p>
        </div>

        <button
          onClick={() => triggerSafetyCheck('Manual safety verification check from AI Risk Engine')}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-2 transition-all shrink-0 shadow-xs active:scale-95"
        >
          <BellRing className="w-3.5 h-3.5" />
          <span>Prompt "Are You Safe?" Check</span>
        </button>
      </div>

      {/* 2. MAIN GRID: GAUGE + FACTOR DECOMPOSITION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Score Gauge & Classification */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center justify-between text-center space-y-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Composite Threat Score
          </span>

          {riskCalculationAvailable ? (
            <div className="my-2 relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="88"
                  cy="88"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100"
                  fill="transparent"
                />
                <circle
                  cx="88"
                  cy="88"
                  r="70"
                  stroke={riskLevel === 'HIGH' ? '#E11D48' : riskLevel === 'MEDIUM' ? '#F59E0B' : '#10B981'}
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 70}
                  strokeDashoffset={2 * Math.PI * 70 * (1 - riskScore / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                <span className={`text-4xl font-extrabold ${
                  riskLevel === 'HIGH' ? 'text-rose-600' : riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-600'
                }`}>
                  {riskScore}
                  <span className="text-lg font-normal text-slate-400">/100</span>
                </span>
                <span className="text-xs font-sans font-bold text-slate-700 uppercase tracking-wider mt-0.5">
                  {riskLevel} RISK LEVEL
                </span>
              </div>
            </div>
          ) : (
            <div className="my-4 p-6 rounded-2xl bg-slate-50 border border-slate-100 max-w-xs space-y-2">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
              <h4 className="text-xs font-bold text-slate-800">Insufficient data to calculate risk.</h4>
              <p className="text-[11px] text-slate-500">
                Connect hardware sensors or grant GPS permissions to calculate genuine real-time risk scores.
              </p>
              {!telemetry.hasGpsFix && (
                <button
                  onClick={requestGeolocationFix}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold shadow-xs mt-1"
                >
                  Enable GPS Location
                </button>
              )}
            </div>
          )}

          <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
            {riskMessage}
          </p>

          <div className="w-full pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Model: <strong className="text-slate-800">Deterministic Signal Fusion</strong></span>
            <span>Mode: <strong className={isNightTime ? 'text-amber-600' : 'text-emerald-600'}>{isNightTime ? 'Night Watch' : 'Daylight Hours'}</strong></span>
          </div>
        </div>

        {/* Right: Factor Decomposition Matrix */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-600" />
              Real-Time Signal Decomposition
            </h2>
            <span className="text-slate-400 text-[11px]">Hardware Evaluated</span>
          </div>

          <div className="space-y-2.5">
            {/* Factor 1: Motion */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Movement & Struggle Variance</span>
                  <span className="text-slate-500 text-[11px]">
                    {telemetry.sensorConnected ? (
                      `Intensity: ${telemetry.motionIntensity}% • Vector: (${telemetry.accelerometer.x.toFixed(1)}, ${telemetry.accelerometer.y.toFixed(1)}, ${telemetry.accelerometer.z.toFixed(1)})`
                    ) : (
                      'Sensor not connected'
                    )}
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                !telemetry.sensorConnected
                  ? 'bg-slate-200 text-slate-600'
                  : telemetry.motionIntensity > 60
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {!telemetry.sensorConnected ? 'Sensor Unavailable' : telemetry.motionIntensity > 60 ? 'Elevated (+25)' : 'Nominal (0)'}
              </span>
            </div>

            {/* Factor 2: Temporal */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Time-of-Night Exposure</span>
                  <span className="text-slate-500 text-[11px]">
                    Current Local Time: {currentHour}:00 ({isNightTime ? 'Night Watch Period' : 'Daylight Corridor'})
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isNightTime ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {isNightTime ? 'Night Vigilance (+15)' : 'Daytime Nominal (0)'}
              </span>
            </div>

            {/* Factor 3: Route Deviation */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Route Corridor Integrity</span>
                  <span className="text-slate-500 text-[11px]">
                    {telemetry.routeDeviationMeters !== null ? (
                      `Drift: ${telemetry.routeDeviationMeters} meters off safe corridor`
                    ) : (
                      'No active journey'
                    )}
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                telemetry.routeDeviationMeters === null
                  ? 'bg-slate-200 text-slate-600'
                  : telemetry.isDeviated
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {telemetry.routeDeviationMeters === null ? 'No Journey' : telemetry.isDeviated ? 'Off Track (+35)' : 'On Path (0)'}
              </span>
            </div>

            {/* Factor 4: SOS State */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Emergency SOS Dispatcher</span>
                  <span className="text-slate-500 text-[11px]">
                    Status: {isSOSActive ? 'BEACON DISPATCHED' : 'Standby / Armed'}
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isSOSActive ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {isSOSActive ? 'CRITICAL (96)' : 'ARMED'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. RECENT RISK INCIDENTS & LOGGED EVENTS */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Verified Event Log & Historical Risk Records ({incidentTimeline.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">Real Timeline Events</span>
        </div>

        {incidentTimeline.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">No historical risk incidents logged yet.</p>
            <p className="text-[11px] text-slate-400">Events will be cryptographically recorded when triggers or safety checks occur.</p>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            {incidentTimeline.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
              >
                <div className="truncate">
                  <span className="font-bold text-slate-900 block truncate">{item.title}</span>
                  <span className="text-slate-500 text-[11px] truncate block">{item.description}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    item.severity === 'critical' ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {item.severity}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{item.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
