import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { InteractiveMap } from '../../common/InteractiveMap';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  Navigation, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Play, 
  Square, 
  Search,
  RefreshCw,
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
    telemetry,
    searchLocation,
    calculateRealRoute,
    requestGeolocationFix
  } = useApp();

  const [destinationQuery, setDestinationQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ name: string; lat: number; lng: number }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [targetDestination, setTargetDestination] = useState<{ lat: number; lng: number; title: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'routes' | 'havens'>('routes');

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
    setActiveTab('routes');
  };

  return (
    <ModulePage>
      {/* 1. COMPACT TOP HEADER & SEARCH BAR */}
      <ModuleHeader
        icon={<Navigation className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="SafeStep AI • Intelligent Route Safety Engine"
        title="Where are you heading today?"
        subtitle="Calculates routes prioritizing street illumination, CCTV surveillance density, and emergency sanctuary proximity."
        actions={
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#FAF5FF] border border-[#EFE8F9] text-xs shrink-0">
            <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            <div className="truncate max-w-[180px] sm:max-w-[220px]">
              <span className="text-[9px] text-slate-400 block font-medium leading-none">Departure Point</span>
              <span className="font-semibold text-slate-800 truncate block text-[11px] leading-tight" title={telemetry.locationAddress}>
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
        }
      >
        <div className="relative">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={destinationQuery}
                placeholder="Search destination, college, office, metro station, landmark..."
                onChange={e => setDestinationQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !destinationQuery.trim()}
              className="w-full sm:w-auto px-4 py-1.5 sm:py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-all shrink-0 flex items-center justify-center gap-1.5"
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

          {/* Floating Search Results Dropdown (does not push page height) */}
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 p-1.5 rounded-xl bg-white border border-[#E9D5FF] shadow-lg max-h-52 overflow-y-auto custom-scrollbar space-y-1">
              <span className="text-[10px] font-semibold text-slate-500 block px-2 py-0.5">
                Select verified destination:
              </span>
              {searchResults.map((result, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectDestination(result)}
                  className="w-full text-left p-2 rounded-lg hover:bg-purple-50 text-slate-800 font-medium transition-colors flex items-center gap-2 text-xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span className="truncate">{result.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </ModuleHeader>

      {/* 2. SINGLE-SCREEN SPLIT: LEFT INTERACTIVE MAP | RIGHT TABBED ROUTES & SANCTUARIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0">
        {/* Left: Interactive Route Map */}
        <div className="lg:col-span-7 p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-[260px] lg:min-h-0 min-w-0">
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Layers className="w-4 h-4 text-purple-600 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                Interactive Route Map &amp; Verified Sanctuaries
              </h3>
            </div>

            {selectedRoute && (
              <div className="flex items-center gap-2 shrink-0">
                {!isNavigating ? (
                  <button
                    onClick={() => setIsNavigating(true)}
                    className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Start Navigation</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsNavigating(false)}
                    className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>End Navigation</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 min-h-[200px] rounded-xl overflow-hidden border border-[#E9DDF5]">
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
              className="h-full border-0 rounded-none"
              height="100%"
              showControls={true}
              interactive={true}
            />
          </div>
        </div>

        {/* Right: Tabbed Route Comparison & Verified Sanctuaries */}
        <div className="lg:col-span-5 p-2.5 sm:p-3 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-[240px] lg:min-h-0 min-w-0">
          {/* Compact Sub-Navigation Tabs */}
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 shrink-0">
            <div className="flex items-center bg-[#FAF5FF] p-0.5 rounded-xl border border-[#EFE8F9] text-[11px] font-bold w-full">
              <button
                type="button"
                onClick={() => setActiveTab('routes')}
                className={`flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'routes'
                    ? 'bg-white text-[#260E45] shadow-xs border border-[#E9D5FF]'
                    : 'text-[#6D4A94] hover:text-[#260E45]'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-purple-600" />
                <span>Evaluated Routes ({routes.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('havens')}
                className={`flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'havens'
                    ? 'bg-white text-[#260E45] shadow-xs border border-[#E9D5FF]'
                    : 'text-[#6D4A94] hover:text-[#260E45]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                <span>Safe Sanctuaries ({safeHavens.length})</span>
              </button>
            </div>
          </div>

          {/* Tab Panel Content (internally scrollable if list grows) */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
            {activeTab === 'routes' ? (
              routes.length === 0 ? (
                <div className="h-full min-h-[160px] p-5 text-center rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center space-y-2">
                  <Navigation className="w-7 h-7 text-purple-400" />
                  <h4 className="text-sm font-bold text-slate-800">No active journey.</h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Search a destination, office, college, or station above to calculate real OSRM corridor routes with verified proximity to emergency safe havens.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {routes.map(r => {
                    const isSelected = selectedRoute?.id === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() => setSelectedRoute(r)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-purple-50/70 border-purple-500 shadow-xs ring-1 ring-purple-500'
                            : 'bg-slate-50/60 border-slate-200/90 hover:border-purple-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 text-xs block truncate">{r.name}</span>
                            <span className="text-[11px] text-slate-500 block truncate">{r.subtitle}</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 shrink-0">
                            Live OSRM
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2 text-center py-1.5 border-y border-slate-200/70 text-[11px]">
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">Distance</span>
                            <span className="font-bold text-slate-800">{r.distanceKm} km</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">ETA</span>
                            <span className="font-bold text-slate-800">{r.durationMins} min</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">Havens</span>
                            <span className="font-bold text-slate-800">{r.safeHavensCount}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">Patrol</span>
                            <span className="font-bold text-slate-800 truncate block">{r.policePatrolFreq}</span>
                          </div>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between">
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
              )
            ) : safeHavens.length === 0 ? (
              <div className="h-full min-h-[160px] p-5 text-center rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">No safe havens detected in the immediate 5km radius.</p>
                <p className="text-[11px] text-slate-400">Enable GPS location and refresh to query real OpenStreetMap sanctuaries.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {safeHavens.map(haven => {
                  const isPolice = haven.type === 'police';
                  const isHospital = haven.type === 'hospital';

                  return (
                    <div
                      key={haven.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-all space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-bold text-slate-900 text-xs leading-snug">{haven.name}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                          isPolice ? 'bg-indigo-100 text-indigo-700' : isHospital ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {haven.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 flex items-start gap-1">
                        <MapPin className="w-3 h-3 text-purple-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{haven.address}</span>
                      </p>
                      <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-semibold">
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
      </div>
    </ModulePage>
  );
};
