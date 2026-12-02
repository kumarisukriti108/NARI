import { 
  ResponseEngineStage,
  MedicalEmergencyProfile,
  SafeHaven
} from '../types';

export const INITIAL_RESPONSE_STAGES: ResponseEngineStage[] = [
  {
    id: 1,
    key: 'detect_risk',
    name: '1. Signal Acquisition & Threat Scoring',
    description: 'Autonomous fusion of hardware accelerometer, microphone decibels, and GPS trajectory.',
    status: 'idle',
    actionSummary: 'Evaluating sensor telemetry against anomaly models'
  },
  {
    id: 2,
    key: 'verify_safety',
    name: '2. User Safety Verification Check',
    description: '30-second silent vibration and on-screen prompt requiring anti-duress PIN.',
    status: 'idle',
    actionSummary: 'Awaiting user acknowledgment or expiration'
  },
  {
    id: 3,
    key: 'capture_telemetry',
    name: '3. Snapshot Hardware Telemetry',
    description: 'Locks current GPS coordinates, cellular signal, battery percentage, and speed.',
    status: 'idle',
    actionSummary: 'High-accuracy satellite fix recorded'
  },
  {
    id: 4,
    key: 'notify_guardians',
    name: '4. Emergency Circle Multi-Channel Broadcast',
    description: 'Direct SMS, WhatsApp, and automated automated phone call alerts to registered guardians.',
    status: 'idle',
    actionSummary: 'Encrypted distress payload dispatched to guardians'
  },
  {
    id: 5,
    key: 'escalate_emergency',
    name: '5. Police 112 & ERSS CAD Escalation',
    description: 'Dispatches emergency incident data packet directly to nearest Emergency Response Center.',
    status: 'idle',
    actionSummary: 'Emergency CAD handshake initiated'
  },
  {
    id: 6,
    key: 'preserve_evidence',
    name: '6. Cryptographic Evidence Lock',
    description: 'Stores tamper-proof audit trail and SHA-256 evidence package in She-Vault.',
    status: 'idle',
    actionSummary: 'Section 65B Indian Evidence Act package sealed'
  }
];

export const EMPTY_MEDICAL_PROFILE: MedicalEmergencyProfile = {
  fullName: '',
  age: 0,
  gender: 'Female',
  bloodGroup: 'Not set',
  allergies: [],
  medications: [],
  chronicConditions: [],
  emergencyNotes: 'No special emergency instructions provided.',
  organDonor: false,
  primaryPhysician: '',
  physicianPhone: '',
  insuranceProvider: '',
  insurancePolicyId: ''
};

// Verified Government Emergency Hotlines
export const NATIONAL_EMERGENCY_SERVICES: SafeHaven[] = [
  {
    id: 'gov-112',
    name: 'National Emergency Response Support System (ERSS)',
    type: 'police',
    distance: 'Nationwide 24/7',
    distanceMeters: 0,
    address: 'Direct Emergency Police & First Responder Dispatch',
    contact: '112',
    open247: true,
    verified: true,
    lat: 0,
    lng: 0
  },
  {
    id: 'gov-1091',
    name: 'National Women Helpline (All-India)',
    type: 'police',
    distance: 'Toll-Free 24/7',
    distanceMeters: 0,
    address: 'Dedicated Ministry of Women & Child Development Support',
    contact: '1091',
    open247: true,
    verified: true,
    lat: 0,
    lng: 0
  },
  {
    id: 'gov-102',
    name: 'National Ambulance Emergency Service',
    type: 'hospital',
    distance: 'Immediate Dispatch',
    distanceMeters: 0,
    address: 'National Health Mission Emergency Ambulance Care',
    contact: '102 / 108',
    open247: true,
    verified: true,
    lat: 0,
    lng: 0
  }
];
