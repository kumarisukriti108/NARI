import React from 'react';
import { useApp } from '../../../context/AppContext';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  BarChart2, 
  BellRing,
  Sliders,
  Clock,
  Activity,
  Compass,
  TrendingUp,
  MapPin,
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
    <ModulePage>
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<BarChart2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="AI Risk Assessment & Threat Modeling"
        title="Threat Evaluation & Risk Modeling"
        subtitle="Continuously evaluates live hardware telemetry, route corridors, movement intensity, and local time."
        actions={
          <button
            onClick={() => triggerSafetyCheck('Manual safety verification check from AI Risk Engine')}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shrink-0 shadow-xs active:scale-95"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Prompt "Are You Safe?" Check</span>
          </button>
        }
      />

      {/* 2. MAIN SINGLE-SCREEN GRID: LEFT GAUGE | RIGHT FACTORS + LOG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0">
        {/* Left: Score Gauge & Classification */}
        <div className="lg:col-span-4 p-3 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col items-center justify-between text-center gap-2 min-h-0 min-w-0">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
            Composite Threat Score
          </span>

          {riskCalculationAvailable ? (
            <div className="relative w-36 h-36 xl:w-40 xl:h-40 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  stroke={riskLevel === 'HIGH' ? '#E11D48' : riskLevel === 'MEDIUM' ? '#F59E0B' : '#10B981'}
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 64}
                  strokeDashoffset={2 * Math.PI * 64 * (1 - riskScore / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                <span className={`text-3xl xl:text-4xl font-extrabold ${
                  riskLevel === 'HIGH' ? 'text-rose-600' : riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-600'
                }`}>
                  {riskScore}
                  <span className="text-sm font-normal text-slate-400">/100</span>
                </span>
                <span className="text-[10px] xl:text-xs font-sans font-bold text-slate-700 uppercase tracking-wider mt-0.5">
                  {riskLevel} RISK LEVEL
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 max-w-xs space-y-1.5">
              <AlertCircle className="w-7 h-7 text-amber-500 mx-auto" />
              <h4 className="text-xs font-bold text-slate-800">Insufficient data to calculate risk.</h4>
              <p className="text-[11px] text-slate-500">
                Connect hardware sensors or grant GPS permissions to calculate genuine real-time risk scores.
              </p>
              {!telemetry.hasGpsFix && (
                <button
                  onClick={requestGeolocationFix}
                  className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold shadow-xs"
                >
                  Enable GPS Location
                </button>
              )}
            </div>
          )}

          <p className="text-[11px] sm:text-xs text-slate-600 max-w-xs leading-snug">
            {riskMessage}
          </p>

          <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium shrink-0 gap-2">
            <span className="truncate">Model: <strong className="text-slate-800">Deterministic Signal Fusion</strong></span>
            <span className="shrink-0">Mode: <strong className={isNightTime ? 'text-amber-600' : 'text-emerald-600'}>{isNightTime ? 'Night Watch' : 'Daylight Hours'}</strong></span>
          </div>
        </div>

        {/* Right: Top 2x2 Signal Decomposition | Bottom Event Log */}
        <div className="lg:col-span-8 flex flex-col lg:grid lg:grid-rows-[auto_minmax(0,1fr)] gap-2 xl:gap-2.5 min-h-0 min-w-0">
          {/* Signal Decomposition Matrix (2x2 compact grid) */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-2 text-xs shrink-0">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-purple-600" />
                Real-Time Signal Decomposition
              </h2>
              <span className="text-slate-400 text-[11px]">Hardware Evaluated</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Factor 1: Motion */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">Movement &amp; Struggle</span>
                    <span className="text-slate-500 text-[10px] block truncate">
                      {telemetry.sensorConnected
                        ? `${telemetry.motionIntensity}% • (${telemetry.accelerometer.x.toFixed(1)}, ${telemetry.accelerometer.y.toFixed(1)}, ${telemetry.accelerometer.z.toFixed(1)})`
                        : 'Sensor not connected'}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  !telemetry.sensorConnected
                    ? 'bg-slate-200 text-slate-600'
                    : telemetry.motionIntensity > 60
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {!telemetry.sensorConnected ? 'Unavailable' : telemetry.motionIntensity > 60 ? 'Elevated (+25)' : 'Nominal (0)'}
                </span>
              </div>

              {/* Factor 2: Temporal */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">Time-of-Night Exposure</span>
                    <span className="text-slate-500 text-[10px] block truncate">
                      {currentHour}:00 ({isNightTime ? 'Night Watch Period' : 'Daylight Corridor'})
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  isNightTime ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {isNightTime ? 'Night (+15)' : 'Nominal (0)'}
                </span>
              </div>

              {/* Factor 3: Route Deviation */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">Route Corridor Integrity</span>
                    <span className="text-slate-500 text-[10px] block truncate">
                      {telemetry.routeDeviationMeters !== null ? `Drift: ${telemetry.routeDeviationMeters}m` : 'No active journey'}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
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
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">Emergency SOS Dispatcher</span>
                    <span className="text-slate-500 text-[10px] block truncate">
                      {isSOSActive ? 'BEACON DISPATCHED' : 'Standby / Armed'}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  isSOSActive ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {isSOSActive ? 'CRITICAL (96)' : 'ARMED'}
                </span>
              </div>
            </div>
          </div>

          {/* Verified Event Log */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-[150px] lg:min-h-0 min-w-0">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <TrendingUp className="w-4 h-4 text-purple-600 shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  Verified Event Log &amp; Historical Risk Records ({incidentTimeline.length})
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 shrink-0">Real Timeline Events</span>
            </div>

            {incidentTimeline.length === 0 ? (
              <div className="flex-1 py-4 px-3 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 flex flex-col items-center justify-center space-y-1">
                <p className="font-semibold text-slate-700">No historical risk incidents logged yet.</p>
                <p className="text-[11px] text-slate-400">Events will be cryptographically recorded when triggers or safety checks occur.</p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-1.5 pr-0.5 text-xs">
                {incidentTimeline.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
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
      </div>
    </ModulePage>
  );
};
