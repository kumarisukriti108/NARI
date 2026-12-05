import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { InteractiveMap } from '../../common/InteractiveMap';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  Users, 
  MapPin, 
  Battery, 
  Activity, 
  Phone, 
  Wifi, 
  Compass, 
  BellRing
} from 'lucide-react';

export const GuardianDashboardModule: React.FC = () => {
  const { 
    telemetry, 
    triggerSafetyCheck,
    currentUser,
    safeHavens
  } = useApp();

  const [pingSent, setPingSent] = useState(false);

  const handleSendPing = () => {
    setPingSent(true);
    triggerSafetyCheck('A registered family guardian requested a remote safety check-in.');
    setTimeout(() => setPingSent(false), 3000);
  };

  return (
    <ModulePage>
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<Users className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="Family & Guardian Remote Supervision Portal"
        title={`Live Telemetry for ${currentUser?.fullName || 'Active User'}`}
        subtitle="Real-time GPS tracking, battery watchdog, route geofences, and remote safety verification."
        actions={
          <button
            onClick={handleSendPing}
            disabled={pingSent}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{pingSent ? 'Ping Dispatched...' : 'Request Safety Check-In'}</span>
          </button>
        }
      />

      {/* 2. SINGLE-SCREEN SPLIT: LEFT LIVE TRACKING MAP | RIGHT TELEMETRY & GEOFENCE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0">
        {/* Left: Map */}
        <div className="lg:col-span-8 p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-[260px] lg:min-h-0 min-w-0">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-purple-600" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">Live GPS Tracker &amp; Corridor</h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Live Signal Locked</span>
            </span>
          </div>

          <div className="flex-1 min-h-[200px] rounded-xl overflow-hidden border border-[#E9DDF5]">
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
              showControls={true}
              interactive={true}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5 gap-2 shrink-0">
            <span className="truncate">Last Known Location: <strong className="text-slate-800">{telemetry.locationAddress}</strong></span>
            <span className="shrink-0">Speed: <strong className="text-slate-800">{telemetry.speedKmh} km/h</strong></span>
          </div>
        </div>

        {/* Right: Telemetry, Geofence & Direct Contact */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-2 xl:gap-2.5 min-h-0 min-w-0 text-xs overflow-y-auto custom-scrollbar">
          {/* Hardware Status */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-2 shrink-0">
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm pb-1.5 border-b border-slate-100">
              Target Device Telemetry
            </h3>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between text-slate-600 gap-2">
                <span className="flex items-center gap-1.5">
                  <Battery className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Battery State:
                </span>
                <strong className="text-slate-900">
                  {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'API Unavailable'}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600 gap-2">
                <span className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Cellular Network:
                </span>
                <strong className={`truncate max-w-[140px] ${telemetry.cellularSignal === 'Connection unavailable' ? 'text-rose-600' : 'text-slate-900'}`}>
                  {telemetry.cellularSignal}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600 gap-2">
                <span className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  GPS Precision:
                </span>
                <strong className="text-slate-900 truncate max-w-[140px]">
                  {telemetry.hasGpsFix ? `±${telemetry.gpsAccuracyMeters} meters` : 'Location permission required'}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600 gap-2">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  Movement State:
                </span>
                <strong className="text-slate-900 truncate max-w-[140px]">
                  {telemetry.sensorConnected ? (telemetry.speedKmh > 5 ? 'In Vehicle / Transit' : 'Walking / Stationary') : 'Sensor not connected'}
                </strong>
              </div>
            </div>
          </div>

          {/* Geofence Safe Zones */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-2 flex-1 flex flex-col justify-between min-h-0">
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm pb-1.5 border-b border-slate-100 shrink-0">
              Designated Geofences
            </h3>

            <div className="flex-1 p-2.5 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 flex flex-col items-center justify-center">
              <span className="font-semibold block text-slate-700">No active geofences configured.</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Automated geofencing activates during active SafeStep navigation corridors.</span>
            </div>
          </div>

          {/* Emergency Call Link */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-1.5 shrink-0">
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm">Direct Contact</h3>
            <p className="text-slate-500 text-[11px]">
              Call directly or activate audio alert on user's device if urgent.
            </p>
            <div className="pt-1 flex items-center gap-2">
              {currentUser?.phone ? (
                <a
                  href={`tel:${currentUser.phone}`}
                  className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-center transition-colors shadow-xs flex items-center justify-center gap-1.5 text-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span className="truncate">Call {currentUser.fullName || 'User'} ({currentUser.phone})</span>
                </a>
              ) : (
                <div className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-500 text-center font-medium text-xs">
                  No phone number configured on user profile
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ModulePage>
  );
};
