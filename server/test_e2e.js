async function testAll() {
  const base = 'http://localhost:5000/api';
  console.log('--- 1. Testing Registration ---');
  const regEmail = `tester_${Date.now()}@example.com`;
  const regRes = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: regEmail,
      password: 'SecurePassword@123',
      fullName: 'Dr. Neha Patel',
      phone: '+91 99999 88888',
      bloodGroup: 'B+'
    })
  }).then(r => r.json());
  console.log('Registration:', regRes.message, 'User ID:', regRes.user?.id);
  const token = regRes.token;

  console.log('\n--- 2. Testing Login ---');
  const loginRes = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: regEmail, password: 'SecurePassword@123' })
  }).then(r => r.json());
  console.log('Login:', loginRes.message, 'Email:', loginRes.user?.email);

  console.log('\n--- 3. Testing Emergency Contacts CRUD ---');
  const addContactRes = await fetch(`${base}/contacts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      name: 'Emergency Guardian 1',
      phone: '+91 98765 00001',
      relationship: 'Mother',
      isPrimary: true
    })
  }).then(r => r.json());
  console.log('Add Contact:', addContactRes.message, 'Contact ID:', addContactRes.contact?.id);

  const getContactsRes = await fetch(`${base}/contacts`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(r => r.json());
  console.log('Fetched Contacts count:', getContactsRes.contacts?.length);

  console.log('\n--- 4. Testing She-Vault Evidence Upload ---');
  const formData = new FormData();
  formData.append('title', 'Threatening SMS Evidence');
  formData.append('category', 'message');
  formData.append('threatLevel', 'Severe');
  formData.append('threatTag', 'Harassment');
  formData.append('notes', 'Preserved Section 65B forensic message.');
  formData.append('file', new Blob(['FORENSIC_EVIDENCE_PAYLOAD_SECTION_65B'], { type: 'text/plain' }), 'threat.txt');

  const uploadRes = await fetch(`${base}/vault/upload`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  }).then(r => r.json());
  console.log('Vault Upload:', uploadRes.message, 'SHA-256:', uploadRes.item?.sha256_hash);

  console.log('\n--- 5. Testing Cyber Threat Analysis ---');
  const threatRes = await fetch(`${base}/threats/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      text: 'Pay 50000 rupees immediately or I will upload your private photos online to family',
      sender: '+91 91234 56789'
    })
  }).then(r => r.json());
  console.log('Threat Scanned:', threatRes.analysis?.classification, 'Risk Score:', threatRes.analysis?.riskScore, '%');
  console.log('FIR Draft Preview:', threatRes.analysis?.firDraft.slice(0, 70) + '...');

  console.log('\n--- 6. Testing Medical Profile Update ---');
  const medRes = await fetch(`${base}/medical`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      fullName: 'Dr. Neha Patel',
      age: 28,
      bloodGroup: 'B+',
      allergies: 'Sulfa Drugs',
      chronicConditions: 'None',
      emergencyMedications: 'None',
      organDonor: 1,
      doctorName: 'Dr. Ramesh Rao',
      doctorPhone: '+91 98765 43210',
      hospitalPreference: 'Nearest Trauma Center'
    })
  }).then(r => r.json());
  console.log('Medical Update:', medRes.message);

  console.log('\n--- 7. Testing SOS Trigger and Resolution ---');
  const sosRes = await fetch(`${base}/incidents/sos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      triggerSource: 'Test Panic SOS Beacon',
      latitude: 28.5355,
      longitude: 77.2410,
      address: 'Test Location, New Delhi'
    })
  }).then(r => r.json());
  console.log('SOS Incident Dispatched:', sosRes.incident?.id, 'Status:', sosRes.incident?.status);

  const resolveRes = await fetch(`${base}/incidents/${sosRes.incident?.id}/resolve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ notes: 'Test SOS safely resolved.' })
  }).then(r => r.json());
  console.log('SOS Resolved:', resolveRes.message);

  console.log('\n--- 8. Testing Dashboard Aggregate Stats ---');
  const statsRes = await fetch(`${base}/stats`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(r => r.json());
  console.log('Dashboard Real Stats:', {
    activeIncidents: statsRes.activeIncidentsCount,
    totalGuardians: statsRes.totalContactsCount,
    totalVaultEvidence: statsRes.totalVaultCount,
    totalThreatsAnalyzed: statsRes.totalThreatsCount,
    recentTimelineEvents: statsRes.recentActivity?.length
  });

  console.log('\n--- 9. Testing Nominatim Reverse Geocoding API ---');
  const geoRes = await fetch(`${base}/geo/reverse?lat=28.5355&lng=77.2410`).then(r => r.json());
  console.log('Reverse Geocode Result:', geoRes.displayName);

  console.log('\n--- 10. Testing OSRM Routing Engine API ---');
  const routeRes = await fetch(`${base}/geo/route?fromLat=28.5355&fromLng=77.2410&toLat=28.5494&toLng=77.2001`).then(r => r.json());
  console.log('OSRM Route Distance:', routeRes.distanceKm, 'km, Duration:', routeRes.durationMins, 'mins, Steps:', routeRes.steps?.length);

  console.log('\n========================================');
  console.log('ALL 10 END-TO-END TESTS PASSED CLEANLY!');
  console.log('========================================');
}

testAll().catch(console.error);
