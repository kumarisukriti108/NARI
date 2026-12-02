export type AppModule = 
  | 'dashboard'
  | 'safestep'
  | 'narishield'
  | 'riskengine'
  | 'shevault'
  | 'cyberthreat'
  | 'healthcare'
  | 'response'
  | 'guardian'
  | 'sos'
  | 'settings';

export type AppView = 'app' | 'landing' | 'login';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  read: boolean;
  linkModule?: AppModule;
}

export interface RouteOption {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  safetyScore: number; // 0 - 100
  durationMins: number;
  distanceKm: number;
  lightingScore: number; // percentage
  crowdDensity: 'High' | 'Moderate' | 'Sparse' | 'Isolated';
  cctvCoverage: number; // percentage
  policePatrolFreq: string;
  riskFactors: string[];
  recommended: boolean;
  color: string;
  safeHavensCount: number;
}

export interface SafeHaven {
  id: string;
  name: string;
  type: 'police' | 'hospital' | 'pharmacy' | 'safe_cafe' | 'metro';
  distance: string;
  distanceMeters: number;
  address: string;
  contact: string;
  open247: boolean;
  verified: boolean;
  lat: number;
  lng: number;
}

export interface SensorTelemetry {
  accelerometer: { x: number; y: number; z: number };
  motionIntensity: number; // 0 - 100
  sensorConnected: boolean; // Indicates if hardware motion sensor is actively streaming
  fallDetected: boolean;
  suddenJerkDetected: boolean;
  ambientNoiseDb: number | null; // null if microphone is inactive or permission not given
  micConnected: boolean;
  heartRateBpm: number | null; // null when wearable sensor is not connected
  speedKmh: number;
  routeDeviationMeters: number | null;
  isDeviated: boolean;
  abnormalHalt: boolean;
  haltDurationSeconds: number;
  batteryLevel: number | null; // null if Battery API unsupported
  batteryCharging?: boolean;
  gpsAccuracyMeters: number | null;
  cellularSignal: string; // Real navigator.connection or Online/Offline
  latitude: number;
  longitude: number;
  locationAddress: string;
  hasGpsFix: boolean;
  lastFixTimestamp: string | null;
}

export interface SheVaultItem {
  id: string;
  title: string;
  category: 'screenshot' | 'photo' | 'audio' | 'message' | 'video' | 'sensor_log';
  timestamp: string;
  isoDate: string;
  fileSize: string;
  sha256Hash: string;
  verificationStatus: 'VERIFIED' | 'TAMPER_PROOF' | 'SYNCED_BLOCKCHAIN';
  gpsCoordinates: string;
  threatLevel: 'Critical' | 'Severe' | 'Elevated' | 'Informational';
  threatTag: string;
  notes: string;
  previewUrl?: string;
  audioDuration?: string;
  courtAdmissible: boolean;
}

export interface CyberThreatAnalysis {
  id: string;
  inputContent: string;
  senderInfo?: string;
  classification: 'harassment' | 'blackmail' | 'stalking' | 'suspicious' | 'safe';
  riskScore: number; // 0 - 100
  confidence: number; // 0 - 100
  sentiment: 'Hostile' | 'Intimidating' | 'Manipulative' | 'Neutral' | 'Supportive';
  detectedFlags: string[];
  applicableLaws: {
    section: string;
    description: string;
    penalty: string;
  }[];
  recommendedActions: string[];
  firDraft: string;
  evidencePreserved: boolean;
  analyzedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
  notifySMS: boolean;
  notifyCall: boolean;
  notifyWhatsApp: boolean;
  avatarColor: string;
  status: 'Active' | 'Ready' | 'Muted';
}

export interface MedicalEmergencyProfile {
  fullName: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string[];
  medications: string[];
  chronicConditions: string[];
  emergencyNotes: string;
  organDonor: boolean;
  primaryPhysician: string;
  physicianPhone: string;
  insuranceProvider: string;
  insurancePolicyId: string;
}

export interface HospitalEmergency {
  id: string;
  name: string;
  distance: string;
  erWaitTime: string;
  icuBedsAvailable: number;
  traumaLevel: string;
  ambulanceContact: string;
  specialties: string[];
  address: string;
  lat: number;
  lng: number;
}

export interface ResponseEngineStage {
  id: number;
  key: string;
  name: string;
  description: string;
  status: 'idle' | 'executing' | 'completed' | 'alert';
  elapsedTime?: string;
  actionSummary: string;
  telemetrySnapshot?: Record<string, any>;
}

export interface IncidentTimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  type: 'trigger' | 'telemetry' | 'notification' | 'dispatch' | 'evidence' | 'resolution';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  locationSnapshot?: string;
}
