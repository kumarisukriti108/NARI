import db from './db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'nari-shield-production-secret-key-2026';

async function testRegistration() {
  const req = {
    body: {
      email: `test_${Date.now()}@example.com`,
      password: 'password123',
      fullName: 'Test User',
      phone: '+91 99999 11111'
    }
  };

  console.log('Testing registration with payload:', req.body);
  try {
    const { email, password, fullName, phone, bloodGroup } = req.body;
    if (!email || !password || !fullName) {
      throw new Error('Email, password, and full name are required');
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existing) {
      throw new Error('An account with this email already exists');
    }

    const userId = `usr-${Date.now()}`;
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const now = new Date().toISOString();

    console.log('1. Inserting into users...');
    db.prepare(`
      INSERT INTO users (id, email, password_hash, full_name, phone, role, stealth_pin, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'user', '1234', ?, ?)
    `).run(userId, email.toLowerCase().trim(), passwordHash, fullName.trim(), phone || '', now, now);
    console.log('User inserted successfully.');

    // Initialize user medical profile
    console.log('2. Inserting into medical_profile...');
    const medId = `med-${Date.now()}`;
    db.prepare(`
      INSERT INTO medical_profile (id, user_id, full_name, age, blood_group, allergies, chronic_conditions, emergency_medications, organ_donor, doctor_name, doctor_phone, hospital_preference, updated_at)
      VALUES (?, ?, ?, ?, ?, '', '', '', 0, '', '', '', ?)
    `).run(medId, userId, fullName.trim(), 24, bloodGroup || 'O+', now);
    console.log('Medical profile inserted successfully.');

    // Initialize user settings
    console.log('3. Inserting into user_settings...');
    const settsId = `set-${Date.now()}`;
    db.prepare(`
      INSERT INTO user_settings (id, user_id, language, stealth_pin, perm_location, perm_microphone, perm_sensors, perm_sms_gateway, perm_bluetooth, auto_escalate_seconds)
      VALUES (?, ?, 'en', '1234', 1, 1, 1, 1, 1, 30)
    `).run(settsId, userId);
    console.log('User settings inserted successfully.');

    console.log('4. Generating JWT token...');
    const token = jwt.sign(
      { id: userId, email: email.toLowerCase().trim(), fullName: fullName.trim(), role: 'user' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );
    console.log('Token generated:', token.slice(0, 20) + '...');
    console.log('SUCCESS! Registration logic completed without error.');
  } catch (error) {
    console.error('--- REGISTRATION ERROR CAUGHT ---');
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testRegistration();
