import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'narishield.db');
const db = new DatabaseSync(dbPath);

// Enable WAL mode & foreign keys for integrity and performance
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT DEFAULT 'user',
    stealth_pin TEXT DEFAULT '1234',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    relationship TEXT NOT NULL,
    is_primary INTEGER DEFAULT 0,
    notify_sms INTEGER DEFAULT 1,
    notify_call INTEGER DEFAULT 0,
    notify_whatsapp INTEGER DEFAULT 1,
    avatar_color TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS vault_evidence (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    threat_level TEXT NOT NULL,
    threat_tag TEXT NOT NULL,
    file_name TEXT,
    file_path TEXT,
    file_size TEXT,
    file_size_bytes INTEGER DEFAULT 0,
    mime_type TEXT,
    sha256_hash TEXT NOT NULL,
    gps_coordinates TEXT,
    latitude REAL,
    longitude REAL,
    notes TEXT,
    court_admissible INTEGER DEFAULT 1,
    verification_status TEXT DEFAULT 'TAMPER_PROOF',
    timestamp TEXT NOT NULL,
    iso_date TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS cyber_threats (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    input_content TEXT NOT NULL,
    sender_info TEXT,
    classification TEXT NOT NULL,
    risk_score INTEGER NOT NULL,
    confidence INTEGER NOT NULL,
    sentiment TEXT NOT NULL,
    detected_flags TEXT NOT NULL,
    applicable_laws TEXT NOT NULL,
    recommended_actions TEXT NOT NULL,
    fir_draft TEXT NOT NULL,
    evidence_preserved INTEGER DEFAULT 0,
    analyzed_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS medical_profile (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    age INTEGER,
    blood_group TEXT,
    allergies TEXT,
    chronic_conditions TEXT,
    emergency_medications TEXT,
    organ_donor INTEGER DEFAULT 0,
    doctor_name TEXT,
    doctor_phone TEXT,
    hospital_preference TEXT,
    updated_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    severity TEXT NOT NULL,
    risk_level TEXT NOT NULL,
    risk_score INTEGER NOT NULL,
    latitude REAL,
    longitude REAL,
    location_address TEXT,
    trigger_source TEXT,
    siren_activated INTEGER DEFAULT 0,
    notes TEXT,
    created_at TEXT NOT NULL,
    resolved_at TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS incident_timeline (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    incident_id TEXT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    description TEXT NOT NULL,
    location_snapshot TEXT,
    timestamp TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    type TEXT NOT NULL,
    read INTEGER DEFAULT 0,
    link_module TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    language TEXT DEFAULT 'en',
    stealth_pin TEXT DEFAULT '1234',
    perm_location INTEGER DEFAULT 1,
    perm_microphone INTEGER DEFAULT 1,
    perm_sensors INTEGER DEFAULT 1,
    perm_sms_gateway INTEGER DEFAULT 1,
    perm_bluetooth INTEGER DEFAULT 1,
    auto_escalate_seconds INTEGER DEFAULT 30,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    reset_code TEXT NOT NULL,
    token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

console.log('[DB] SQLite database initialized at:', dbPath);

// Verify core auth schema integrity without modifying existing data
try {
  const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  const requiredUserCols = ['id', 'email', 'password_hash', 'full_name', 'phone', 'role', 'stealth_pin', 'created_at', 'updated_at'];
  const missingUserCols = requiredUserCols.filter(col => !userCols.includes(col));
  if (missingUserCols.length > 0) {
    console.warn('[DB] Missing columns in users table detected:', missingUserCols);
    if (!userCols.includes('phone')) db.exec('ALTER TABLE users ADD COLUMN phone TEXT;');
    if (!userCols.includes('role')) db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user';");
    if (!userCols.includes('stealth_pin')) db.exec("ALTER TABLE users ADD COLUMN stealth_pin TEXT DEFAULT '1234';");
  }
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  console.log(`[DB] Schema verified. Existing registered users: ${userCount.count}`);
} catch (schemaErr) {
  console.error('[DB SCHEMA VERIFICATION ERROR]:', schemaErr);
}

export default db;
