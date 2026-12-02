import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { InteractiveMap } from '../../common/InteractiveMap';
import { 
  Users, 
  MapPin, 
  Battery, 
  Activity, 
  Phone, 
  Send, 
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Wifi,
  Compass,
  BellRing,
  Navigation
} from 'lucide-react';

export const GuardianDashboardModule: React.FC = () => {
  const { 
    telemetry, 
    contacts, 
    triggerSafetyCheck,
    isGuardianView,
    setIsGuardianView,
    currentUser,
    setActiveModule,
    safeHavens
  } = useApp();

  const [pingSent, setPingSent] = useState(false);

  const handleSendPing = () => {
    setPingSent(true);
    triggerSafetyCheck('A registered family guardian requested a remote safety check-in.');
    setTimeout(() => setPingSent(false), 3000);
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-6xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <Users className="w-4 h-4 text-purple-600" />
            <span>Family & Guardian Remote Supervision Portal</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Live Telemetry for {currentUser?.fullName || 'Active User'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time GPS tracking, battery watchdog, route geofences, and remote safety verification.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleSendPing}
            disabled={pingSent}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{pingSent ? 'Ping Dispatched...' : 'Request Safety Check-In'}</span>
          </button>
        </div>
      </div>

      {/* 2. REAL INTERACTIVE LEAFLET TRACKING MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Map */}
        <div className="lg:col-span-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Live GPS Tracker & Corridor</h3>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Live Signal Locked</span>
            </span>
          </div>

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
            height="380px"
            showControls={true}
            interactive={true}
          />

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>Last Known Location: <strong className="text-slate-800">{telemetry.locationAddress}</strong></span>
            <span>Speed: <strong className="text-slate-800">{telemetry.speedKmh} km/h</strong></span>
          </div>
        </div>

        {/* Right: Telemetry & Geofence Watchdog */}
        <div className="lg:col-span-4 space-y-4 text-xs">
          {/* Hardware Status */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Target Device Telemetry
            </h3>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <Battery className="w-4 h-4 text-emerald-600" />
                  Battery State:
                </span>
                <strong className="text-slate-900">
                  {telemetry.batteryLevel !== null ? `${telemetry.batteryLevel}%` : 'API Unavailable'}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-blue-600" />
                  Cellular Network:
                </span>
                <strong className={telemetry.cellularSignal === 'Connection unavailable' ? 'text-rose-600' : 'text-slate-900'}>
                  {telemetry.cellularSignal}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-purple-600" />
                  GPS Precision:
                </span>
                <strong className="text-slate-900">
                  {telemetry.hasGpsFix ? `±${telemetry.gpsAccuracyMeters} meters` : 'Location permission required'}
                </strong>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  Movement State:
                </span>
                <strong className="text-slate-900">
                  {telemetry.sensorConnected ? (telemetry.speedKmh > 5 ? 'In Vehicle / Transit' : 'Walking / Stationary') : 'Sensor not connected'}
                </strong>
              </div>
            </div>
          </div>

          {/* Geofence Safe Zones */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Designated Geofences
            </h3>

            <div className="p-3 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
              <span className="font-semibold block text-slate-700">No active geofences configured.</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Automated geofencing activates during active SafeStep navigation corridors.</span>
            </div>
          </div>

          {/* Emergency Call Link */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">Direct Contact</h3>
            <p className="text-slate-500 text-[11px]">
              Call directly or activate audio alert on user's device if urgent.
            </p>
            <div className="pt-2 flex items-center gap-2">
              {currentUser?.phone ? (
                <a
                  href={`tel:${currentUser.phone}`}
                  className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-center transition-colors shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {currentUser.fullName || 'User'} ({currentUser.phone})</span>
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
    </div>
  );
};
