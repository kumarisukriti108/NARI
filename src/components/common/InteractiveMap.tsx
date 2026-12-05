import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { SafeHaven } from '../../types';
import { 
  Maximize2, 
  Minimize2, 
  LocateFixed, 
  Layers, 
  Shield, 
  Crosshair, 
  Navigation,
  Hospital,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Phone
} from 'lucide-react';

interface InteractiveMapProps {
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  userLocation?: {
    lat: number;
    lng: number;
    address?: string;
  };
  safeHavens?: SafeHaven[];
  destination?: {
    lat: number;
    lng: number;
    title: string;
  } | null;
  routeCoordinates?: [number, number][];
  className?: string;
  height?: string;
  showControls?: boolean;
  interactive?: boolean;
  filterType?: 'all' | 'police' | 'hospital' | 'haven';
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  centerLat = 23.3441,
  centerLng = 85.3096,
  zoom = 14,
  userLocation,
  safeHavens = [],
  destination,
  routeCoordinates,
  className = '',
  height = '340px',
  showControls = true,
  interactive = true,
  filterType = 'all'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'police' | 'hospital' | 'haven'>(filterType);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation?.lat || centerLat, userLocation?.lng || centerLng],
        zoom: zoom,
        zoomControl: false,
        dragging: interactive,
        touchZoom: interactive,
        scrollWheelZoom: false,
        doubleClickZoom: interactive
      });

      // Add high-clarity OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      // Add zoom control to bottom right
      if (interactive) {
        L.control.zoom({ position: 'bottomright' }).addTo(map);
      }

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    const containerEl = mapContainerRef.current;
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerEl) {
      observer = new ResizeObserver(() => {
        mapInstanceRef.current?.invalidateSize();
      });
      observer.observe(containerEl);
    }

    return () => {
      observer?.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers and Routes dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. User Location Marker (Pulse Dot)
    const curLat = userLocation?.lat || centerLat;
    const curLng = userLocation?.lng || centerLng;

    const userIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 28px; height: 28px; border-radius: 50%; background: rgba(59, 130, 246, 0.25); animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 14px; height: 14px; border-radius: 50%; background: #2563EB; border: 2.5px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const userMarker = L.marker([curLat, curLng], { icon: userIcon });
    userMarker.bindPopup(`
      <div style="font-family: inherit; padding: 4px 2px;">
        <div style="font-weight: 700; color: #1E1B4B; font-size: 13px; margin-bottom: 2px;">Your Current Location</div>
        <div style="font-size: 11px; color: #64748B;">${userLocation?.address || 'Active GPS Fix Locked'}</div>
        <div style="margin-top: 6px; font-size: 10px; font-weight: 600; color: #16A34A; display: flex; align-items: center; gap: 4px;">
          <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #16A34A;"></span>
          Telemetry & Geofence Active
        </div>
      </div>
    `);
    markersGroup.addLayer(userMarker);

    // 2. Add Safe Havens / Emergency Posts
    safeHavens.forEach(haven => {
      if (activeFilter === 'police' && haven.type !== 'police') return;
      if (activeFilter === 'hospital' && haven.type !== 'hospital') return;
      if (activeFilter === 'haven' && haven.type !== 'safe_cafe' && haven.type !== 'pharmacy' && haven.type !== 'metro') return;

      const isPolice = haven.type === 'police';
      const isHospital = haven.type === 'hospital';

      const bgColor = isPolice ? '#4F46E5' : isHospital ? '#E11D48' : '#059669';
      const label = isPolice ? 'POLICE' : isHospital ? 'HOSPITAL' : 'SAFE HAVEN';

      const havenIcon = L.divIcon({
        className: 'custom-haven-marker',
        html: `
          <div style="background: ${bgColor}; color: white; width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 8px rgba(0,0,0,0.25); border: 2px solid #FFFFFF;">
            <span style="font-size: 10px; font-weight: 900;">${isPolice ? 'P' : isHospital ? 'H' : 'S'}</span>
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      const marker = L.marker([haven.lat, haven.lng], { icon: havenIcon });
      marker.bindPopup(`
        <div style="font-family: inherit; padding: 4px 2px; min-width: 170px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 2px;">
            <span style="font-weight: 700; color: #1E1B4B; font-size: 13px;">${haven.name}</span>
            <span style="font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px; background: ${isPolice ? '#EEF2FF' : isHospital ? '#FFE4E6' : '#ECFDF5'}; color: ${bgColor};">${label}</span>
          </div>
          <div style="font-size: 11px; color: #64748B; margin-bottom: 4px;">${haven.address}</div>
          <div style="font-size: 11px; font-weight: 600; color: #475569; display: flex; align-items: center; justify-content: space-between; margin-top: 6px; padding-top: 6px; border-top: 1px solid #F1F5F9;">
            <span>Distance: <strong>${haven.distance}</strong></span>
            ${haven.contact ? `<a href="tel:${haven.contact}" style="color: ${bgColor}; font-weight: 700; text-decoration: none;">Call 📞</a>` : ''}
          </div>
        </div>
      `);
      markersGroup.addLayer(marker);
    });

    // 3. Add Destination Marker if set
    if (destination) {
      const destIcon = L.divIcon({
        className: 'custom-dest-marker',
        html: `
          <div style="background: #9333EA; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(147,51,234,0.4); border: 2.5px solid #FFFFFF;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      });

      const destMarker = L.marker([destination.lat, destination.lng], { icon: destIcon });
      destMarker.bindPopup(`
        <div style="font-family: inherit; padding: 4px 2px;">
          <div style="font-weight: 700; color: #1E1B4B; font-size: 13px;">${destination.title}</div>
          <div style="font-size: 11px; color: #64748B; margin-top: 2px;">Target Destination</div>
        </div>
      `);
      markersGroup.addLayer(destMarker);
    }

    // 4. Draw Route Polyline if present
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (routeCoordinates && routeCoordinates.length > 1) {
      const polyline = L.polyline(routeCoordinates, {
        color: '#9333EA',
        weight: 5,
        opacity: 0.85,
        dashArray: '8, 8',
        lineCap: 'round'
      }).addTo(map);

      routeLayerRef.current = polyline;
      map.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    }
  }, [userLocation, safeHavens, destination, routeCoordinates, activeFilter]);

  // Recenter helper
  const handleRecenter = () => {
    if (!mapInstanceRef.current) return;
    const lat = userLocation?.lat || centerLat;
    const lng = userLocation?.lng || centerLng;
    mapInstanceRef.current.setView([lat, lng], 15, { animate: true });
  };

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs bg-slate-50 ${className}`}>
      {/* Interactive Map Surface */}
      <div 
        ref={mapContainerRef} 
        style={{ height: isFullscreen ? '100vh' : height, width: '100%' }}
        className="z-0"
      />

      {/* Floating Map Controls & Filters */}
      {showControls && (
        <>
          {/* Top Filter Chips */}
          <div className="absolute top-3 left-3 z-[400] flex items-center gap-1.5 bg-white/95 backdrop-blur-sm p-1 rounded-xl border border-slate-200/80 shadow-xs text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                activeFilter === 'all' 
                  ? 'bg-purple-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              All ({safeHavens.length + 1})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('police')}
              className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                activeFilter === 'police' 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Shield className="w-3 h-3" />
              <span>Police</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('hospital')}
              className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                activeFilter === 'hospital' 
                  ? 'bg-rose-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Hospital className="w-3 h-3" />
              <span>Hospitals</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('haven')}
              className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                activeFilter === 'haven' 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <MapPin className="w-3 h-3" />
              <span>Safe Havens</span>
            </button>
          </div>

          {/* Top Right Quick Action Buttons */}
          <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleRecenter}
              title="Recenter on current GPS position"
              className="p-2 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-xs text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors"
            >
              <LocateFixed className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
              className="p-2 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-xs text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Bottom Left Legend */}
          <div className="absolute bottom-3 left-3 z-[400] hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-xs text-[11px] font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 border border-white ring-1 ring-blue-300"></span>
              You
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-indigo-600"></span>
              Police Station
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-rose-600"></span>
              Hospital ER
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-emerald-600"></span>
              Safe Sanctuary
            </span>
          </div>
        </>
      )}
    </div>
  );
};
