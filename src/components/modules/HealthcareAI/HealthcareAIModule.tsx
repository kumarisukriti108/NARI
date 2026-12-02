import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  HeartPulse, 
  Bed, 
  Phone, 
  Ambulance, 
  User, 
  Edit3, 
  Wind, 
  Bandage, 
  Eye,
  CheckCircle,
  MapPin,
  Save,
  X,
  ShieldAlert,
  Clock,
  Sparkles
} from 'lucide-react';

export const HealthcareAIModule: React.FC = () => {
  const { medicalProfile, updateMedicalProfile, hospitals, telemetry } = useApp();

  const [activeTriage, setActiveTriage] = useState<'panic' | 'bleeding' | 'spray'>('panic');
  const [breathingStep, setBreathingStep] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [tempFullName, setTempFullName] = useState(medicalProfile.fullName);
  const [tempAge, setTempAge] = useState(medicalProfile.age.toString());
  const [tempBloodGroup, setTempBloodGroup] = useState(medicalProfile.bloodGroup);
  const [tempAllergies, setTempAllergies] = useState(medicalProfile.allergies.join(', '));
  const [tempMedications, setTempMedications] = useState(medicalProfile.medications.join(', '));
  const [tempConditions, setTempConditions] = useState(medicalProfile.chronicConditions.join(', '));
  const [tempDoctorName, setTempDoctorName] = useState(medicalProfile.primaryPhysician);
  const [tempDoctorPhone, setTempDoctorPhone] = useState(medicalProfile.physicianPhone);
  const [tempNotes, setTempNotes] = useState(medicalProfile.emergencyNotes);
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    let step = 0;
    const interval = setInterval(() => {
      step = (step + 1) % 3;
      if (step === 0) setBreathingStep('Inhale');
      else if (step === 1) setBreathingStep('Hold');
      else setBreathingStep('Exhale');
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenEdit = () => {
    setTempFullName(medicalProfile.fullName);
    setTempAge(medicalProfile.age.toString());
    setTempBloodGroup(medicalProfile.bloodGroup);
    setTempAllergies(medicalProfile.allergies.join(', '));
    setTempMedications(medicalProfile.medications.join(', '));
    setTempConditions(medicalProfile.chronicConditions.join(', '));
    setTempDoctorName(medicalProfile.primaryPhysician);
    setTempDoctorPhone(medicalProfile.physicianPhone);
    setTempNotes(medicalProfile.emergencyNotes);
    setEditProfileOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await updateMedicalProfile({
      fullName: tempFullName,
      age: parseInt(tempAge) || 24,
      bloodGroup: tempBloodGroup,
      allergies: tempAllergies ? tempAllergies.split(',').map(s => s.trim()).filter(Boolean) : [],
      medications: tempMedications ? tempMedications.split(',').map(s => s.trim()).filter(Boolean) : [],
      chronicConditions: tempConditions ? tempConditions.split(',').map(s => s.trim()).filter(Boolean) : [],
      primaryPhysician: tempDoctorName,
      physicianPhone: tempDoctorPhone,
      emergencyNotes: tempNotes
    });
    setIsSaving(false);
    setEditProfileOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-6xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>Healthcare AI &bull; Emergency Triage & First Response</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Emergency Health Profile & Trauma Facilities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Vital health telemetry, 24/7 hospital bed availability, and panic/hyperventilation stabilization.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:108"
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all"
          >
            <Ambulance className="w-3.5 h-3.5" />
            <span>Call Ambulance (108)</span>
          </a>
        </div>
      </div>

      {/* 2. MEDICAL PROFILE CARD & BOX BREATHING STABILIZER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Verified Medical Profile Card */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Emergency Medical Profile</h3>
            </div>
            <button
              onClick={handleOpenEdit}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Profile</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-medium">Blood Group</span>
              <span className="text-lg font-black text-rose-600">{medicalProfile.bloodGroup || 'O+'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-medium">Age</span>
              <span className="text-lg font-black text-slate-900">{medicalProfile.age || 24} yrs</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-medium">Allergies</span>
              <span className="text-xs font-bold text-slate-800 block truncate mt-1">
                {medicalProfile.allergies.length > 0 ? medicalProfile.allergies.join(', ') : 'None Reported'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-medium">Conditions</span>
              <span className="text-xs font-bold text-slate-800 block truncate mt-1">
                {medicalProfile.chronicConditions.length > 0 ? medicalProfile.chronicConditions.join(', ') : 'None'}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Primary Physician:</span>
              <strong className="text-slate-900">{medicalProfile.primaryPhysician || 'Not specified'}</strong>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Physician Contact:</span>
              {medicalProfile.physicianPhone ? (
                <a href={`tel:${medicalProfile.physicianPhone}`} className="text-purple-600 font-bold hover:underline">
                  {medicalProfile.physicianPhone}
                </a>
              ) : (
                <span className="text-slate-400">Not set</span>
              )}
            </div>
            <div className="flex items-start justify-between text-slate-600 pt-1">
              <span>Emergency Notes:</span>
              <span className="text-slate-800 text-right max-w-xs">{medicalProfile.emergencyNotes || 'None recorded'}</span>
            </div>
          </div>
        </div>

        {/* Right: Panic / Box Breathing Stabilizer */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center justify-between text-center space-y-4">
          <div className="w-full flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5 text-purple-700 text-xs font-bold">
              <Wind className="w-4 h-4 text-purple-600" />
              <span>Panic & Hyperventilation Stabilizer</span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">4-4-4 Rhythm</span>
          </div>

          <div className="relative w-36 h-36 flex items-center justify-center my-1">
            <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all duration-1000 ${
              breathingStep === 'Inhale' 
                ? 'scale-110 border-purple-500 bg-purple-50 text-purple-700' 
                : breathingStep === 'Hold' 
                ? 'scale-105 border-indigo-500 bg-indigo-50 text-indigo-700' 
                : 'scale-90 border-slate-300 bg-slate-50 text-slate-600'
            }`}>
              <div className="text-center">
                <span className="text-base font-extrabold block">{breathingStep}</span>
                <span className="text-[10px] text-slate-400">4 seconds</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 max-w-xs">
            Follow the pacing circle to stabilize heart rate and counter anxiety during an emergency.
          </p>

          <div className="w-full flex items-center justify-center gap-2 text-xs">
            {['panic', 'bleeding', 'spray'].map(type => (
              <button
                key={type}
                onClick={() => setActiveTriage(type as any)}
                className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-colors ${
                  activeTriage === type ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. VERIFIED NEARBY HOSPITALS & TRAUMA UNITS */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Bed className="w-4 h-4 text-rose-600" />
              Verified 24/7 Hospital Emergency Trauma Units
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live distance, emergency room contact, and ambulance triage links.
            </p>
          </div>
          <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
            {hospitals.length} Trauma Units Active
          </span>
        </div>

        {hospitals.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 space-y-1">
            <Bed className="w-6 h-6 text-rose-400 mx-auto" />
            <p className="font-semibold text-slate-700">No emergency trauma units detected in immediate vicinity.</p>
            <p className="text-[11px] text-slate-400">Ensure GPS location fix is enabled to scan nearby verified hospital ERs.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {hospitals.map(h => (
              <div
                key={h.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-1.5 mb-1">
                    <span className="font-bold text-slate-900 text-xs leading-snug">{h.name}</span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase bg-rose-100 text-rose-700 shrink-0">
                      24/7 ER
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{h.address}</span>
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Emergency Care:</span>
                    <strong className="text-slate-800 font-semibold">24/7 Emergency Triage</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Distance:</span>
                    <strong className="text-slate-800">{h.distance}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                  <a
                    href={`tel:${h.ambulanceContact}`}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call ER ({h.ambulanceContact})</span>
                  </a>
                  <span className="text-[11px] text-slate-500 font-medium">Wait: {h.erWaitTime}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. EDIT MEDICAL PROFILE MODAL */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl p-6 space-y-4 animate-fade-in text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-sm">Update Emergency Medical Profile</h3>
              </div>
              <button onClick={() => setEditProfileOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={tempFullName}
                    onChange={e => setTempFullName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    required
                    value={tempAge}
                    onChange={e => setTempAge(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Blood Group</label>
                  <input
                    type="text"
                    required
                    value={tempBloodGroup}
                    onChange={e => setTempBloodGroup(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Allergies (comma-separated)</label>
                  <input
                    type="text"
                    value={tempAllergies}
                    onChange={e => setTempAllergies(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Primary Physician</label>
                  <input
                    type="text"
                    value={tempDoctorName}
                    onChange={e => setTempDoctorName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Physician Phone</label>
                  <input
                    type="tel"
                    value={tempDoctorPhone}
                    onChange={e => setTempDoctorPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Emergency Notes</label>
                <textarea
                  rows={2}
                  value={tempNotes}
                  onChange={e => setTempNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold disabled:opacity-50 transition-colors shadow-xs"
                >
                  {isSaving ? 'Saving...' : 'Save Health Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
