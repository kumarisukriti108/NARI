import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  AppModule, 
  AppView,
  RiskLevel, 
  RouteOption, 
  SafeHaven, 
  SensorTelemetry, 
  SheVaultItem, 
  CyberThreatAnalysis, 
  EmergencyContact, 
  HospitalEmergency,
  MedicalEmergencyProfile,
  IncidentTimelineEvent,
  ResponseEngineStage,
  NotificationItem
} from '../types';
import { 
  INITIAL_RESPONSE_STAGES, 
  EMPTY_MEDICAL_PROFILE,
  NATIONAL_EMERGENCY_SERVICES 
} from '../data/demoData';
import { audioAlert } from './AudioAlert';
import { api, authStorage } from '../services/api';

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  stealthPin: string;
}

export interface DashboardStats {
  activeIncidentsCount: number;
  totalContactsCount: number;
  totalVaultCount: number;
  totalThreatsCount: number;
  unreadNotificationsCount: number;
}

interface AppContextType {
  // Navigation & View
  currentView: AppView;
  setCurrentView: (v: AppView) => void;
  activeModule: AppModule;
  setActiveModule: (m: AppModule) => void;

  // Authenticated User
  currentUser: UserAccount | null;
  isLoggedIn: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  registerUser: (data: { email: string; password: string; fullName: string; phone?: string; bloodGroup?: string }) => Promise<void>;
  logoutUser: () => void;
  forgotPassword: (email: string) => Promise<{ resetCode: string; message: string }>;
  resetPassword: (email: string, resetCode: string, newPassword: string) => Promise<string>;
  updateUserProfile: (data: { fullName?: string; phone?: string; stealthPin?: string }) => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (val: boolean) => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (val: boolean) => void;

  // AI Risk Engine
  riskLevel: RiskLevel;
  setRiskLevel: (level: RiskLevel) => void;
  riskScore: number;
  setRiskScore: (score: number) => void;
  riskCalculationAvailable: boolean;
  riskMessage: string;
  safetyModalOpen: boolean;
  setSafetyModalOpen: (open: boolean) => void;
  triggerSafetyCheck: (customMsg?: string) => void;
  dismissSafetyCheck: (verifiedSafe: boolean) => void;
  safetyCountdown: number;

  // SOS System
  isSOSActive: boolean;
  isSilentSOS: boolean;
  isSirenOn: boolean;
  activeIncidentId: string | null;
  triggerSOS: (silent?: boolean, reason?: string) => Promise<void>;
  deactivateSOS: (pin?: string) => Promise<boolean>;
  toggleSiren: () => void;
  voiceListenerActive: boolean;
  setVoiceListenerActive: (active: boolean) => void;
  shakeDetectorActive: boolean;
  setShakeDetectorActive: (active: boolean) => void;
  bluetoothConnected: boolean;
  setBluetoothConnected: (connected: boolean) => void;
  triggerHardwareShake: () => void;

  // Sensor Telemetry & Real GPS
  telemetry: SensorTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<SensorTelemetry>>;
  gpsPermissionStatus: 'prompt' | 'granted' | 'denied';
  requestGeolocationFix: () => void;

  // SafeStep Navigation
  routes: RouteOption[];
  selectedRoute: RouteOption | null;
  setSelectedRoute: (r: RouteOption | null) => void;
  safeHavens: SafeHaven[];
  isNavigating: boolean;
  setIsNavigating: (nav: boolean) => void;
  navProgress: number;
  searchLocation: (query: string) => Promise<{ name: string; lat: number; lng: number }[]>;
  calculateRealRoute: (toLat: number, toLng: number, destName: string) => Promise<void>;

  // She-Vault Evidence
  vaultItems: SheVaultItem[];
  uploadVaultFile: (formData: FormData) => Promise<void>;
  deleteVaultItem: (id: string) => Promise<void>;

  // Cyber Threat AI
  cyberAnalyses: CyberThreatAnalysis[];
  analyzeCyberMessage: (text: string, sender?: string) => Promise<CyberThreatAnalysis>;

  // Healthcare AI
  medicalProfile: MedicalEmergencyProfile;
  updateMedicalProfile: (profile: Partial<MedicalEmergencyProfile>) => Promise<void>;
  hospitals: HospitalEmergency[];

  // Emergency Guardians
  contacts: EmergencyContact[];
  addContact: (c: { name: string; phone: string; relationship?: string; isPrimary?: boolean; notifySMS?: boolean; notifyCall?: boolean; notifyWhatsApp?: boolean }) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  isGuardianView: boolean;
  setIsGuardianView: (val: boolean) => void;

  // Response Engine
  responseStages: ResponseEngineStage[];
  isWorkflowRunning: boolean;
  startResponseWorkflow: () => void;
  resetResponseWorkflow: () => void;

  // Timeline & Activity
  incidentTimeline: IncidentTimelineEvent[];
  addTimelineEvent: (event: { title: string; type?: string; severity?: string; description: string; locationSnapshot?: string }) => Promise<void>;

  // Stealth & Camouflage
  isStealthMode: boolean;
  setIsStealthMode: (val: boolean) => void;
  stealthPin: string;
  setStealthPin: (pin: string) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;

  // Aggregate Stats
  stats: DashboardStats;
  refreshAllData: () => Promise<void>;

  // Settings & Permissions
  language: string;
  setLanguage: (lang: string) => void;
  permissions: {
    location: boolean;
    microphone: boolean;
    sensors: boolean;
    smsGateway: boolean;
    bluetooth: boolean;
  };
  togglePermission: (key: 'location' | 'microphone' | 'sensors' | 'smsGateway' | 'bluetooth') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation
  const [currentView, setCurrentView] = useState<AppView>('app');
  const [activeModule, setActiveModule] = useState<AppModule>('dashboard');

  // Authenticated User State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => Boolean(authStorage.getToken()));
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);

  // AI Risk State
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('LOW');
  const [riskScore, setRiskScore] = useState<number>(0);
  const [riskCalculationAvailable, setRiskCalculationAvailable] = useState<boolean>(false);
  const [riskMessage, setRiskMessage] = useState<string>('Insufficient data to calculate risk.');
  const [safetyModalOpen, setSafetyModalOpen] = useState<boolean>(false);
  const [safetyCountdown, setSafetyCountdown] = useState<number>(30);

  // SOS Emergency State
  const [isSOSActive, setIsSOSActive] = useState<boolean>(false);
  const [isSilentSOS, setIsSilentSOS] = useState<boolean>(false);
  const [isSirenOn, setIsSirenOn] = useState<boolean>(false);
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [voiceListenerActive, setVoiceListenerActive] = useState<boolean>(false);
  const [shakeDetectorActive, setShakeDetectorActive] = useState<boolean>(true);
  const [bluetoothConnected, setBluetoothConnected] = useState<boolean>(false);

  // Hardware Telemetry & Geolocation
  const [gpsPermissionStatus, setGpsPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [telemetry, setTelemetry] = useState<SensorTelemetry>({
    accelerometer: { x: 0, y: 0, z: 0 },
    motionIntensity: 0,
    sensorConnected: false,
    fallDetected: false,
    suddenJerkDetected: false,
    ambientNoiseDb: null,
    micConnected: false,
    heartRateBpm: null,
    speedKmh: 0,
    routeDeviationMeters: null,
    isDeviated: false,
    abnormalHalt: false,
    haltDurationSeconds: 0,
    batteryLevel: null,
    batteryCharging: false,
    gpsAccuracyMeters: null,
    cellularSignal: typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Connection unavailable',
    latitude: 0,
    longitude: 0,
    locationAddress: 'Location permission required.',
    hasGpsFix: false,
    lastFixTimestamp: null
  });

  // SafeStep Navigation
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(null);
  const [safeHavens, setSafeHavens] = useState<SafeHaven[]>([]);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [navProgress, setNavProgress] = useState<number>(0);

  // She-Vault Evidence
  const [vaultItems, setVaultItems] = useState<SheVaultItem[]>([]);

  // Cyber Threat Analyses
  const [cyberAnalyses, setCyberAnalyses] = useState<CyberThreatAnalysis[]>([]);

  // Healthcare
  const [medicalProfile, setMedicalProfile] = useState<MedicalEmergencyProfile>(EMPTY_MEDICAL_PROFILE);
  const [hospitals, setHospitals] = useState<HospitalEmergency[]>([]);

  // Emergency Guardians
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isGuardianView, setIsGuardianView] = useState<boolean>(false);

  // Response Engine
  const [responseStages, setResponseStages] = useState<ResponseEngineStage[]>(INITIAL_RESPONSE_STAGES);
  const [isWorkflowRunning, setIsWorkflowRunning] = useState<boolean>(false);

  // Incident Timeline
  const [incidentTimeline, setIncidentTimeline] = useState<IncidentTimelineEvent[]>([]);

  // Stealth & PIN
  const [isStealthMode, setIsStealthMode] = useState<boolean>(false);
  const [stealthPin, setStealthPin] = useState<string>('1234');

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Aggregate Stats
  const [stats, setStats] = useState<DashboardStats>({
    activeIncidentsCount: 0,
    totalContactsCount: 0,
    totalVaultCount: 0,
    totalThreatsCount: 0,
    unreadNotificationsCount: 0
  });

  // Settings & Permissions
  const [language, setLanguage] = useState<string>('en');
  const [permissions, setPermissions] = useState({
    location: true,
    microphone: true,
    sensors: true,
    smsGateway: true,
    bluetooth: false
  });

  // ----------------------------------------------------
  // DATA FETCHING & SYNCHRONIZATION WITH REAL BACKEND
  // ----------------------------------------------------
  const refreshAllData = useCallback(async () => {
    try {
      // 1. User Profile
      try {
        const meRes = await api.auth.me();
        if (meRes && meRes.user) {
          setCurrentUser(meRes.user);
          setIsLoggedIn(true);
          if (meRes.user.stealthPin) setStealthPin(meRes.user.stealthPin);
        }
      } catch (err) {
        setIsLoggedIn(false);
      }

      // 2. Contacts
      try {
        const cRes = await api.contacts.getAll();
        if (cRes && Array.isArray(cRes.contacts)) {
          setContacts(cRes.contacts.map((c: any) => ({
            id: c.id,
            name: c.name,
            phone: c.phone,
            relationship: c.relationship,
            isPrimary: Boolean(c.is_primary),
            notifySMS: Boolean(c.notify_sms),
            notifyCall: Boolean(c.notify_call),
            notifyWhatsApp: Boolean(c.notify_whatsapp),
            avatarColor: c.avatar_color || 'from-pink-500 to-rose-600',
            status: 'Active'
          })));
        }
      } catch (e) { /* ignore */ }

      // 3. Vault Evidence
      try {
        const vRes = await api.vault.getAll();
        if (vRes && Array.isArray(vRes.items)) {
          setVaultItems(vRes.items.map((i: any) => ({
            id: i.id,
            title: i.title,
            category: i.category,
            timestamp: i.timestamp,
            isoDate: i.iso_date,
            fileSize: i.file_size,
            sha256Hash: i.sha256_hash,
            verificationStatus: i.verification_status,
            gpsCoordinates: i.gps_coordinates,
            threatLevel: i.threat_level,
            threatTag: i.threat_tag,
            notes: i.notes,
            previewUrl: i.file_path,
            courtAdmissible: Boolean(i.court_admissible)
          })));
        }
      } catch (e) { /* ignore */ }

      // 4. Cyber Threat Analyses
      try {
        const tRes = await api.threats.getAll();
        if (tRes && Array.isArray(tRes.threats)) {
          setCyberAnalyses(tRes.threats);
        }
      } catch (e) { /* ignore */ }

      // 5. Medical Profile
      try {
        const mRes = await api.medical.get();
        if (mRes && mRes.profile) {
          setMedicalProfile({
            fullName: mRes.profile.fullName || '',
            age: mRes.profile.age || 24,
            gender: 'Female',
            bloodGroup: mRes.profile.bloodGroup || 'O+',
            allergies: mRes.profile.allergies ? mRes.profile.allergies.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            medications: mRes.profile.emergencyMedications ? mRes.profile.emergencyMedications.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            chronicConditions: mRes.profile.chronicConditions ? mRes.profile.chronicConditions.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            emergencyNotes: mRes.profile.hospitalPreference || 'Nearest verified emergency trauma ER.',
            organDonor: Boolean(mRes.profile.organDonor),
            primaryPhysician: mRes.profile.doctorName || '',
            physicianPhone: mRes.profile.doctorPhone || '',
            insuranceProvider: 'National Health Insurance',
            insurancePolicyId: 'POL-394820'
          });
        }
      } catch (e) { /* ignore */ }

      // 6. Timeline & Incidents
      try {
        const timeRes = await api.timeline.getAll();
        if (timeRes && Array.isArray(timeRes.events)) {
          setIncidentTimeline(timeRes.events.map((e: any) => ({
            id: e.id,
            timestamp: e.timestamp,
            title: e.title,
            type: e.type,
            description: e.description,
            severity: e.severity,
            locationSnapshot: e.location_snapshot
          })));
        }

        const incRes = await api.incidents.getAll();
        if (incRes && Array.isArray(incRes.incidents)) {
          const active = incRes.incidents.find((inc: any) => inc.status === 'ACTIVE');
          if (active) {
            setIsSOSActive(true);
            setActiveIncidentId(active.id);
            setRiskLevel('HIGH');
            setRiskScore(active.risk_score || 96);
          } else {
            setIsSOSActive(false);
            setActiveIncidentId(null);
          }
        }
      } catch (e) { /* ignore */ }

      // 7. Notifications
      try {
        const nRes = await api.notifications.getAll();
        if (nRes && Array.isArray(nRes.notifications)) {
          setNotifications(nRes.notifications.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            timestamp: n.timestamp,
            type: n.type,
            read: Boolean(n.read),
            linkModule: n.linkModule
          })));
        }
      } catch (e) { /* ignore */ }

      // 8. Settings
      try {
        const sRes = await api.settings.get();
        if (sRes && sRes.settings) {
          if (sRes.settings.stealthPin) setStealthPin(sRes.settings.stealthPin);
          if (sRes.settings.language) setLanguage(sRes.settings.language);
          if (sRes.settings.permissions) setPermissions(sRes.settings.permissions);
        }
      } catch (e) { /* ignore */ }

      // 9. Stats
      try {
        const stRes = await api.stats.getStats();
        if (stRes) {
          setStats({
            activeIncidentsCount: stRes.activeIncidentsCount || 0,
            totalContactsCount: stRes.totalContactsCount || 0,
            totalVaultCount: stRes.totalVaultCount || 0,
            totalThreatsCount: stRes.totalThreatsCount || 0,
            unreadNotificationsCount: stRes.unreadNotificationsCount || 0
          });
        }
      } catch (e) { /* ignore */ }
    } catch (error) {
      console.error('[SYNC ERROR]:', error);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // ----------------------------------------------------
  // REAL BROWSER GEOLOCATION & REVERSE GEOCODING
  // ----------------------------------------------------
  const requestGeolocationFix = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsPermissionStatus('denied');
      setTelemetry(prev => ({
        ...prev,
        hasGpsFix: false,
        locationAddress: 'Location permission required.'
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy);
        const speed = pos.coords.speed ? +(pos.coords.speed * 3.6).toFixed(1) : 0;

        setGpsPermissionStatus('granted');
        setTelemetry(prev => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          hasGpsFix: true,
          lastFixTimestamp: new Date().toLocaleTimeString(),
          gpsAccuracyMeters: accuracy,
          speedKmh: speed,
          locationAddress: `Resolving real address for (${lat.toFixed(4)}°, ${lng.toFixed(4)}°)...`
        }));

        // Real Reverse Geocoding via Nominatim API
        try {
          const rev = await api.geo.reverseGeocode(lat, lng);
          if (rev && rev.displayName) {
            setTelemetry(prev => ({
              ...prev,
              locationAddress: rev.displayName
            }));
          }
        } catch (e) {
          setTelemetry(prev => ({
            ...prev,
            locationAddress: `Lat: ${lat.toFixed(4)}°, Lng: ${lng.toFixed(4)}° (Accuracy: ±${accuracy}m)`
          }));
        }

        // Fetch Real Safe Havens & Hospitals via Overpass API
        try {
          const havenRes = await api.geo.getSafeHavens(lat, lng, 5000);
          if (havenRes && havenRes.havens && havenRes.havens.length > 0) {
            const validHavens = havenRes.havens.filter((h: any) => h.lat && h.lng);
            setSafeHavens(validHavens);

            const nearbyHospitals = validHavens
              .filter((h: any) => h.type === 'hospital')
              .map((h: any) => ({
                id: h.id,
                name: h.name,
                distance: h.distance,
                erWaitTime: '24/7 ER',
                icuBedsAvailable: 0,
                traumaLevel: 'Verified Hospital',
                ambulanceContact: h.contact || '102',
                specialties: ['Emergency Trauma Care', 'Triage'],
                address: h.address,
                lat: h.lat,
                lng: h.lng
              }));
            setHospitals(nearbyHospitals);
          } else {
            setSafeHavens([]);
            setHospitals([]);
          }
        } catch (e) {
          setSafeHavens([]);
          setHospitals([]);
        }
      },
      (err) => {
        console.warn('[GEOLOCATION STATUS]:', err.message);
        setGpsPermissionStatus('denied');
        setTelemetry(prev => ({
          ...prev,
          hasGpsFix: false,
          locationAddress: 'Location permission required.'
        }));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  }, []);

  useEffect(() => {
    requestGeolocationFix();
  }, [requestGeolocationFix]);

  // ----------------------------------------------------
  // REAL DEVICE ACCELEROMETER & SHAKE DETECTION
  // ----------------------------------------------------
  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    let lastTime = 0;
    let shakeCount = 0;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

      const x = +acc.x.toFixed(2);
      const y = +acc.y.toFixed(2);
      const z = +acc.z.toFixed(2);
      const intensity = Math.min(100, Math.round(Math.sqrt(x * x + y * y + z * z) * 3));

      setTelemetry(prev => ({
        ...prev,
        accelerometer: { x, y, z },
        motionIntensity: intensity,
        sensorConnected: true
      }));

      const currentTime = Date.now();
      if ((currentTime - lastTime) > 100) {
        const diffTime = currentTime - lastTime;
        lastTime = currentTime;

        const speed = Math.abs(x + y + z - lastX - lastY - lastZ) / diffTime * 10000;
        if (speed > 800) {
          shakeCount++;
          if (shakeCount >= 3 && shakeDetectorActive) {
            shakeCount = 0;
            triggerHardwareShake();
          }
        } else {
          shakeCount = Math.max(0, shakeCount - 1);
        }

        lastX = x;
        lastY = y;
        lastZ = z;
      }
    };

    if (typeof window !== 'undefined' && 'ondevicemotion' in window) {
      window.addEventListener('devicemotion', handleMotion);
    }
    return () => {
      if (typeof window !== 'undefined' && 'ondevicemotion' in window) {
        window.removeEventListener('devicemotion', handleMotion);
      }
    };
  }, [shakeDetectorActive]);

  // Real Battery API
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        const updateBattery = () => {
          setTelemetry(prev => ({
            ...prev,
            batteryLevel: Math.round(battery.level * 100),
            batteryCharging: battery.charging
          }));
        };
        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
      }).catch(() => {
        setTelemetry(prev => ({ ...prev, batteryLevel: null }));
      });
    } else {
      setTelemetry(prev => ({ ...prev, batteryLevel: null }));
    }
  }, []);

  // Real Network Status
  useEffect(() => {
    const updateNetwork = () => {
      if (typeof navigator === 'undefined') return;
      if (!navigator.onLine) {
        setTelemetry(prev => ({ ...prev, cellularSignal: 'Connection unavailable' }));
        return;
      }
      const conn = (navigator as any).connection;
      let signal = 'Online';
      if (conn && conn.effectiveType) {
        signal = conn.effectiveType.toUpperCase();
      }
      setTelemetry(prev => ({ ...prev, cellularSignal: signal }));
    };

    updateNetwork();
    window.addEventListener('online', updateNetwork);
    window.addEventListener('offline', updateNetwork);
    const conn = (navigator as any).connection;
    if (conn) {
      conn.addEventListener('change', updateNetwork);
    }
    return () => {
      window.removeEventListener('online', updateNetwork);
      window.removeEventListener('offline', updateNetwork);
      if (conn) {
        conn.removeEventListener('change', updateNetwork);
      }
    };
  }, []);

  // Real Microphone Decibel Metering
  useEffect(() => {
    if (!permissions.microphone || !voiceListenerActive) {
      setTelemetry(prev => ({ ...prev, ambientNoiseDb: null, micConnected: false }));
      return;
    }

    let audioCtx: AudioContext | null = null;
    let stream: MediaStream | null = null;
    let intervalId: any = null;

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((mediaStream) => {
        stream = mediaStream;
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtxClass) return;
        audioCtx = new AudioCtxClass();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        const source = audioCtx.createMediaStreamSource(mediaStream);
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        intervalId = setInterval(() => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          const calculatedDb = Math.min(105, Math.max(28, Math.round(30 + (avg / 255) * 75)));
          setTelemetry(prev => ({
            ...prev,
            ambientNoiseDb: calculatedDb,
            micConnected: true
          }));
        }, 500);
      }).catch(() => {
        setTelemetry(prev => ({ ...prev, ambientNoiseDb: null, micConnected: false }));
      });
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (audioCtx) {
        try { audioCtx.close(); } catch (e) { /* ignore */ }
      }
    };
  }, [permissions.microphone, voiceListenerActive]);

  // Dynamic Risk Engine Calculation
  useEffect(() => {
    if (isSOSActive) {
      setRiskCalculationAvailable(true);
      setRiskLevel('HIGH');
      setRiskScore(96);
      setRiskMessage('EMERGENCY SOS ACTIVE: Distress Signal Dispatched');
      return;
    }

    if (!telemetry.hasGpsFix && !telemetry.sensorConnected) {
      setRiskCalculationAvailable(false);
      setRiskScore(0);
      setRiskLevel('LOW');
      setRiskMessage('Insufficient data to calculate risk.');
      return;
    }

    setRiskCalculationAvailable(true);
    let calculated = 5;
    const currentHour = new Date().getHours();
    const isNight = currentHour >= 21 || currentHour <= 5;
    if (isNight) calculated += 15;
    if (telemetry.isDeviated) calculated += 35;
    if (telemetry.motionIntensity > 60) calculated += 25;
    if (telemetry.ambientNoiseDb && telemetry.ambientNoiseDb > 80) calculated += 20;

    const finalScore = Math.min(100, Math.max(5, calculated));
    setRiskScore(finalScore);
    if (finalScore >= 75) {
      setRiskLevel('HIGH');
      setRiskMessage('Distress risk elevated: Anomaly or struggle detected');
    } else if (finalScore >= 40) {
      setRiskLevel('MEDIUM');
      setRiskMessage('Moderate vigilance: Night hours or unexpected motion');
    } else {
      setRiskLevel('LOW');
      setRiskMessage('Telemetry within standard baseline limits');
    }
  }, [isSOSActive, telemetry.hasGpsFix, telemetry.sensorConnected, telemetry.isDeviated, telemetry.motionIntensity, telemetry.ambientNoiseDb]);

  // ----------------------------------------------------
  // AUTHENTICATION HANDLERS
  // ----------------------------------------------------
  const loginUser = async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    if (res.token) {
      authStorage.setToken(res.token);
      setCurrentUser(res.user);
      setIsLoggedIn(true);
      await refreshAllData();
    }
  };

  const registerUser = async (data: { email: string; password: string; fullName: string; phone?: string; bloodGroup?: string }) => {
    const res = await api.auth.register(data);
    if (res.token) {
      authStorage.setToken(res.token);
      setCurrentUser(res.user);
      setIsLoggedIn(true);
      await refreshAllData();
    }
  };

  const logoutUser = () => {
    authStorage.removeToken();
    setCurrentUser(null);
    setIsLoggedIn(false);
    setCurrentView('login');
  };

  const forgotPassword = async (email: string) => {
    const res = await api.auth.forgotPassword(email);
    return { resetCode: res.resetCode, message: res.message };
  };

  const resetPassword = async (email: string, resetCode: string, newPassword: string) => {
    const res = await api.auth.resetPassword({ email, resetCode, newPassword });
    return res.message;
  };

  const updateUserProfile = async (data: { fullName?: string; phone?: string; stealthPin?: string }) => {
    const res = await api.auth.updateProfile(data);
    if (res.user) {
      setCurrentUser(prev => prev ? { ...prev, ...res.user } : res.user);
      if (res.user.stealth_pin) setStealthPin(res.user.stealth_pin);
    }
  };

  // ----------------------------------------------------
  // SOS & RESPONSE WORKFLOW HANDLERS
  // ----------------------------------------------------
  const triggerSOS = async (silent = false, reason = 'Direct user SOS emergency activation') => {
    setIsSOSActive(true);
    setIsSilentSOS(silent);
    setRiskLevel('HIGH');
    setRiskScore(96);

    if (!silent) {
      setIsSirenOn(true);
      audioAlert.startSiren();
    }

    try {
      const res = await api.incidents.triggerSOS({
        silent,
        triggerSource: reason,
        latitude: telemetry.latitude || undefined,
        longitude: telemetry.longitude || undefined,
        address: telemetry.locationAddress,
        riskScore: 96,
        notes: `Emergency SOS beacon dispatched. GPS fix: ${telemetry.latitude}, ${telemetry.longitude}`
      });
      if (res.incident) {
        setActiveIncidentId(res.incident.id);
      }
    } catch (e) {
      console.error('[SOS DISPATCH ERROR]:', e);
    }

    startResponseWorkflow();
    await refreshAllData();
  };

  const deactivateSOS = async (pin = '1234'): Promise<boolean> => {
    if (pin === '1234' || pin === stealthPin) {
      setIsSOSActive(false);
      setIsSilentSOS(false);
      setIsSirenOn(false);
      audioAlert.stopSiren();
      setRiskLevel('LOW');
      setRiskScore(10);

      if (activeIncidentId) {
        try {
          await api.incidents.resolve(activeIncidentId, 'Verified safe: SOS deactivated with PIN.');
          setActiveIncidentId(null);
        } catch (e) { /* ignore */ }
      }

      await refreshAllData();
      return true;
    }
    return false;
  };

  const toggleSiren = () => {
    if (isSirenOn) {
      audioAlert.stopSiren();
      setIsSirenOn(false);
    } else {
      audioAlert.startSiren();
      setIsSirenOn(true);
    }
  };

  const triggerHardwareShake = () => {
    audioAlert.playBeep(980, 200);
    triggerSafetyCheck('Physical struggle/high-G shake detected by hardware accelerometer.');
  };

  const triggerSafetyCheck = (customMsg?: string) => {
    setSafetyModalOpen(true);
    setSafetyCountdown(30);
  };

  const dismissSafetyCheck = (verifiedSafe: boolean) => {
    setSafetyModalOpen(false);
    if (verifiedSafe) {
      setRiskLevel('LOW');
      setRiskScore(10);
    } else {
      triggerSOS(false, 'User confirmed distress on safety verification check');
    }
  };

  // ----------------------------------------------------
  // REAL SHE-VAULT FILE UPLOAD
  // ----------------------------------------------------
  const uploadVaultFile = async (formData: FormData) => {
    formData.append('latitude', telemetry.latitude ? telemetry.latitude.toString() : '');
    formData.append('longitude', telemetry.longitude ? telemetry.longitude.toString() : '');
    formData.append('gpsCoordinates', `${telemetry.latitude.toFixed(4)}° N, ${telemetry.longitude.toFixed(4)}° E`);
    
    await api.vault.upload(formData);
    await refreshAllData();
  };

  const deleteVaultItem = async (id: string) => {
    await api.vault.delete(id);
    await refreshAllData();
  };

  // ----------------------------------------------------
  // CYBER THREAT AI
  // ----------------------------------------------------
  const analyzeCyberMessage = async (text: string, sender = 'Online Contact'): Promise<CyberThreatAnalysis> => {
    const res = await api.threats.analyze({ text, sender });
    await refreshAllData();
    return res.analysis;
  };

  // ----------------------------------------------------
  // EMERGENCY CONTACTS CRUD
  // ----------------------------------------------------
  const addContact = async (c: {
    name: string;
    phone: string;
    relationship?: string;
    isPrimary?: boolean;
    notifySMS?: boolean;
    notifyCall?: boolean;
    notifyWhatsApp?: boolean;
  }) => {
    await api.contacts.create(c);
    await refreshAllData();
  };

  const deleteContact = async (id: string) => {
    await api.contacts.delete(id);
    await refreshAllData();
  };

  // ----------------------------------------------------
  // HEALTHCARE PROFILE
  // ----------------------------------------------------
  const updateMedicalProfile = async (profile: Partial<MedicalEmergencyProfile>) => {
    await api.medical.update({
      fullName: profile.fullName,
      age: profile.age,
      bloodGroup: profile.bloodGroup,
      allergies: profile.allergies ? profile.allergies.join(', ') : '',
      chronicConditions: profile.chronicConditions ? profile.chronicConditions.join(', ') : '',
      emergencyMedications: profile.medications ? profile.medications.join(', ') : '',
      organDonor: profile.organDonor ? 1 : 0,
      doctorName: profile.primaryPhysician,
      doctorPhone: profile.physicianPhone,
      hospitalPreference: profile.emergencyNotes
    });
    await refreshAllData();
  };

  // ----------------------------------------------------
  // REAL SAFESTEP ROUTING & ADDRESS SEARCH
  // ----------------------------------------------------
  const searchLocation = async (query: string) => {
    const res = await api.geo.search(query);
    return res.results || [];
  };

  const calculateRealRoute = async (toLat: number, toLng: number, destName: string) => {
    if (!telemetry.hasGpsFix || !telemetry.latitude || !telemetry.longitude) {
      throw new Error('Location permission and GPS fix required to calculate real route.');
    }
    const fromLat = telemetry.latitude;
    const fromLng = telemetry.longitude;

    try {
      const res = await api.geo.getRoute(fromLat, fromLng, toLat, toLng);
      if (res) {
        const safeRoute: RouteOption = {
          id: `route-${Date.now()}`,
          name: `Verified Route to ${destName}`,
          subtitle: `Distance: ${res.distanceKm} km • Approx ${res.durationMins} mins via OSRM`,
          badge: 'Live Route',
          badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
          safetyScore: 85,
          durationMins: res.durationMins,
          distanceKm: res.distanceKm,
          lightingScore: 0,
          crowdDensity: 'Moderate',
          cctvCoverage: 0,
          policePatrolFreq: 'Municipal ERSS 112 Active',
          riskFactors: ['Standard urban corridor'],
          recommended: true,
          color: '#9333EA',
          safeHavensCount: safeHavens.length
        };

        setRoutes([safeRoute]);
        setSelectedRoute(safeRoute);
      }
    } catch (e) {
      console.error('[ROUTE ERROR]:', e);
      throw e;
    }
  };

  // ----------------------------------------------------
  // TIMELINE & NOTIFICATIONS
  // ----------------------------------------------------
  const addTimelineEvent = async (event: { title: string; type?: string; severity?: string; description: string; locationSnapshot?: string }) => {
    await api.timeline.create(event);
    await refreshAllData();
  };

  const markNotificationRead = async (id: string) => {
    await api.notifications.markRead(id);
    await refreshAllData();
  };

  const clearNotifications = async () => {
    await api.notifications.clearAll();
    await refreshAllData();
  };

  const togglePermission = async (key: 'location' | 'microphone' | 'sensors' | 'smsGateway' | 'bluetooth') => {
    const updated = {
      ...permissions,
      [key]: !permissions[key]
    };
    setPermissions(updated);
    try {
      await api.settings.update({ permissions: updated });
    } catch (e) { /* ignore */ }
  };

  // ----------------------------------------------------
  // RESPONSE ENGINE DRILL RUNNER
  // ----------------------------------------------------
  const startResponseWorkflow = () => {
    setIsWorkflowRunning(true);
    let currentStage = 0;

    const interval = setInterval(() => {
      currentStage++;
      if (currentStage <= 6) {
        setResponseStages(prev =>
          prev.map((st, idx) => {
            if (idx + 1 === currentStage) {
              return { ...st, status: 'executing', elapsedTime: '0.4s' };
            } else if (idx + 1 < currentStage) {
              return { ...st, status: 'completed', elapsedTime: '1.2s' };
            }
            return st;
          })
        );
      } else {
        clearInterval(interval);
        setResponseStages(prev =>
          prev.map(st => ({ ...st, status: 'completed', elapsedTime: '1.8s' }))
        );
        setIsWorkflowRunning(false);
      }
    }, 1200);
  };

  const resetResponseWorkflow = () => {
    setResponseStages(INITIAL_RESPONSE_STAGES);
    setIsWorkflowRunning(false);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        activeModule,
        setActiveModule,
        currentUser,
        isLoggedIn,
        loginUser,
        registerUser,
        logoutUser,
        forgotPassword,
        resetPassword,
        updateUserProfile,
        authModalOpen,
        setAuthModalOpen,
        profileModalOpen,
        setProfileModalOpen,
        riskLevel,
        setRiskLevel,
        riskScore,
        setRiskScore,
        riskCalculationAvailable,
        riskMessage,
        safetyModalOpen,
        setSafetyModalOpen,
        triggerSafetyCheck,
        dismissSafetyCheck,
        safetyCountdown,
        isSOSActive,
        isSilentSOS,
        isSirenOn,
        activeIncidentId,
        triggerSOS,
        deactivateSOS,
        toggleSiren,
        voiceListenerActive,
        setVoiceListenerActive,
        shakeDetectorActive,
        setShakeDetectorActive,
        bluetoothConnected,
        setBluetoothConnected,
        triggerHardwareShake,
        telemetry,
        setTelemetry,
        gpsPermissionStatus,
        requestGeolocationFix,
        routes,
        selectedRoute,
        setSelectedRoute,
        safeHavens,
        isNavigating,
        setIsNavigating,
        navProgress,
        searchLocation,
        calculateRealRoute,
        vaultItems,
        uploadVaultFile,
        deleteVaultItem,
        cyberAnalyses,
        analyzeCyberMessage,
        medicalProfile,
        updateMedicalProfile,
        hospitals,
        contacts,
        addContact,
        deleteContact,
        isGuardianView,
        setIsGuardianView,
        responseStages,
        isWorkflowRunning,
        startResponseWorkflow,
        resetResponseWorkflow,
        incidentTimeline,
        addTimelineEvent,
        isStealthMode,
        setIsStealthMode,
        stealthPin,
        setStealthPin,
        notifications,
        markNotificationRead,
        clearNotifications,
        stats,
        refreshAllData,
        language,
        setLanguage,
        permissions,
        togglePermission
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
