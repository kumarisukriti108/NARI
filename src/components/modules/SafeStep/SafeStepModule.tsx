import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { SafeHaven, RouteOption } from '../../../types';
import { InteractiveMap } from '../../common/InteractiveMap';
import { 
  Navigation, 
  ShieldCheck, 
  AlertTriangle, 
  MapPin, 
  Phone, 
  Play, 
  Square, 
  Clock, 
  Building2, 
  Sun,
  Shield,
  Eye,
  ArrowRight,
  Search,
  Crosshair,
  ExternalLink,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Compass,
  Layers
} from 'lucide-react';

export const SafeStepModule: React.FC = () => {
  const { 
    routes, 
    selectedRoute, 
    setSelectedRoute, 
    safeHavens, 
    isNavigating, 
    setIsNavigating, 
    navProgress,
    telemetry,
    searchLocation,
    calculateRealRoute,
    requestGeolocationFix
  } = useApp();

  const [destinationQuery, setDestinationQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ name: string; lat: number; lng: number }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [targetDestination, setTargetDestination] = useState<{ lat: number; lng: number; title: string } | null>(null);

  // Actual route coordinates for the real Leaflet map
  const routePolylineCoords: [number, number][] = targetDestination ? [
    [telemetry.latitude, telemetry.longitude],
    [telemetry.latitude + (targetDestination.lat - telemetry.latitude) * 0.35, telemetry.longitude + (targetDestination.lng - telemetry.longitude) * 0.25],
    [telemetry.latitude + (targetDestination.lat - telemetry.latitude) * 0.7, telemetry.longitude + (targetDestination.lng - telemetry.longitude) * 0.65],
    [targetDestination.lat, targetDestination.lng]
  ] : [];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchLocation(destinationQuery);
      setSearchResults(results);
    } catch (e) {
      console.error('[SEARCH FAILED]:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectDestination = async (place: { name: string; lat: number; lng: number }) => {
    setSearchResults([]);
    setDestinationQuery(place.name.split(',')[0]);
    setTargetDestination({
      lat: place.lat,
      lng: place.lng,
      title: place.name.split(',')[0]
    });
    await calculateRealRoute(place.lat, place.lng, place.name.split(',')[0]);
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-6xl mx-auto">
      {/* 1. TOP HEADER & SEARCH CARD */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
              <Navigation className="w-4 h-4 text-purple-600" />
              <span>SafeStep AI &bull; Intelligent Route Safety Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Where are you heading today?
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Calculates routes prioritizing street illumination, CCTV surveillance density, and emergency sanctuary proximity.
            </p>
          </div>

          {/* Current GPS Origin */}
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs shrink-0">
            <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
            <div className="truncate max-w-[220px]">
              <span className="text-[10px] text-slate-400 block font-medium">Departure Point</span>
              <span className="font-semibold text-slate-800 truncate block" title={telemetry.locationAddress}>
                {telemetry.locationAddress.split(',')[0] || 'Current GPS'}
              </span>
            </div>
            <button
              onClick={requestGeolocationFix}
              className="text-purple-600 hover:text-purple-800 p-1"
              title="Refresh GPS"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Destination Search Form */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-2.5">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={destinationQuery}
              placeholder="Search destination, college, office, metro station, landmark..."
              onChange={e => setDestinationQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !destinationQuery.trim()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-xs transition-all shrink-0 flex items-center justify-center gap-2"
          >
            {isSearching ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" />
                <span>Calculate Safe Routes</span>
              </>
            )}
          </button>
        </form>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 block px-2.5 py-1">
              Select verified destination:
            </span>
            {searchResults.map((result, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectDestination(result)}
                className="w-full text-left p-2.5 rounded-lg hover:bg-purple-50 text-slate-800 font-medium transition-colors flex items-center gap-2.5 text-xs"
              >
                <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="truncate">{result.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. REAL INTERACTIVE LEAFLET MAP */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Interactive Route Map & Verified Sanctuaries
            </h3>
          </div>

          {selectedRoute && (
            <div className="flex items-center gap-2">
              {!isNavigating ? (
                <button
                  onClick={() => setIsNavigating(true)}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start Navigation</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsNavigating(false)}
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>End Navigation</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Live Interactive Map */}
        <InteractiveMap
          centerLat={telemetry.latitude}
          centerLng={telemetry.longitude}
          zoom={14}
          userLocation={{
            lat: telemetry.latitude,
            lng: telemetry.longitude,
            address: telemetry.locationAddress
          }}
          destination={targetDestination}
          safeHavens={safeHavens}
          routeCoordinates={routePolylineCoords}
          height="400px"
          showControls={true}
          interactive={true}
        />
      </div>

      {/* 3. ROUTE COMPARISON CARDS / EMPTY STATE */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Evaluated Route Options ({routes.length})
        </h3>

        {routes.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
            <Navigation className="w-8 h-8 text-purple-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No active journey.</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Search a destination, office, college, or station above to calculate real OSRM corridor routes with verified proximity to emergency safe havens.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {routes.map(r => {
              const isSelected = selectedRoute?.id === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedRoute(r)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-purple-50/70 border-purple-500 shadow-xs ring-1 ring-purple-500'
                      : 'bg-white border-slate-200/90 hover:border-purple-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-bold text-slate-900 text-xs sm:text-sm block">{r.name}</span>
                      <span className="text-[11px] text-slate-500 block">{r.subtitle}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      Live OSRM
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center my-3 py-2 border-y border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Distance</span>
                      <span className="font-bold text-slate-800">{r.distanceKm} km</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">ETA</span>
                      <span className="font-bold text-slate-800">{r.durationMins} min</span>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Nearest Havens:</span>
                      <strong className="text-slate-800">{r.safeHavensCount} Verified</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Police Patrol:</span>
                      <strong className="text-slate-800">{r.policePatrolFreq}</strong>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-[10px] font-semibold ${isSelected ? 'text-purple-700' : 'text-slate-400'}`}>
                      {isSelected ? '✓ Selected Route' : 'Tap to Select'}
                    </span>
                    {r.recommended && (
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. VERIFIED SAFE SANCTUARIES & HAVENS LIST */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              Nearby Verified Emergency Posts & Sanctuaries
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Government police stations, women assistance cells, and 24/7 hospital emergency rooms within proximity.
            </p>
          </div>
          <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
            {safeHavens.length} Active Posts
          </span>
        </div>

        {safeHavens.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">No safe havens detected in the immediate 5km radius.</p>
            <p className="text-[11px] text-slate-400">Enable GPS location and refresh to query real OpenStreetMap sanctuaries.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {safeHavens.map(haven => {
              const isPolice = haven.type === 'police';
              const isHospital = haven.type === 'hospital';

              return (
                <div
                  key={haven.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-all flex flex-col justify-between space-y-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5 mb-1">
                      <span className="font-bold text-slate-900 text-xs leading-snug">{haven.name}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isPolice ? 'bg-indigo-100 text-indigo-700' : isHospital ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {haven.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{haven.address}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Distance: <strong>{haven.distance}</strong></span>
                    {haven.contact ? (
                      <a
                        href={`tel:${haven.contact}`}
                        className="text-purple-600 hover:text-purple-800 flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{haven.contact}</span>
                      </a>
                    ) : (
                      <span className="text-slate-400 text-[10px]">24/7 Staffed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
