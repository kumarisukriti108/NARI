import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  SlidersHorizontal, 
  Users, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  EyeOff, 
  Globe, 
  Key, 
  Check,
  X,
  Phone,
  Settings,
  Bell,
  Lock,
  Smartphone
} from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const { 
    contacts, 
    addContact, 
    deleteContact, 
    permissions, 
    togglePermission, 
    setIsStealthMode, 
    stealthPin, 
    setStealthPin, 
    language, 
    setLanguage,
    telemetry
  } = useApp();

  const [addModal, setAddModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family / Parent');
  const [isPrimary, setIsPrimary] = useState(false);

  const [pinInput, setPinInput] = useState(stealthPin);
  const [pinSaved, setPinSaved] = useState(false);

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    await addContact({
      name,
      phone,
      relationship,
      isPrimary,
      notifySMS: true,
      notifyCall: isPrimary,
      notifyWhatsApp: true
    });

    setAddModal(false);
    setName('');
    setPhone('');
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setStealthPin(pinInput);
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <Settings className="w-4 h-4 text-purple-600" />
            <span>Preferences & Security Protocol Configuration</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Settings & Emergency Guardians
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure emergency contacts, stealth duress PIN, hardware sensor permissions, and audio alert frequencies.
          </p>
        </div>

        <button
          onClick={() => setIsStealthMode(true)}
          className="px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-2 transition-all shadow-xs shrink-0"
        >
          <EyeOff className="w-4 h-4 text-purple-600" />
          <span>Launch Stealth Mode</span>
        </button>
      </div>

      {/* 2. GUARDIANS & SECURITY CONTROLS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-xs">
        {/* Left: Guardians Management */}
        <div className="md:col-span-7 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-600" />
                <span>Emergency Guardians & Contacts</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Synchronized with encrypted SQLite backend storage.
              </p>
            </div>

            <button
              onClick={() => setAddModal(true)}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Contact</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {contacts.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-100 text-slate-500">
                No emergency contacts added yet. Add trusted family members or friends.
              </div>
            ) : (
              contacts.map(c => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 truncate">
                    <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {c.name ? c.name[0].toUpperCase() : 'C'}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 truncate">{c.name}</span>
                        {c.isPrimary && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-100 text-purple-700">
                            Primary SOS
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block">{c.relationship} &bull; {c.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${c.phone}`}
                      className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                      title="Test Call"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => deleteContact(c.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete Contact"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Stealth PIN & Sensor Permissions */}
        <div className="md:col-span-5 space-y-4">
          {/* Stealth PIN Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Key className="w-4 h-4 text-purple-600" />
              <span>Stealth Quick-Exit PIN</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Enter this 4-digit PIN inside the Camouflage Calculator to unlock your real defense dashboard.
            </p>

            <form onSubmit={handleSavePin} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                maxLength={4}
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                className="w-28 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center font-mono font-bold tracking-widest text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
              <button
                type="submit"
                className="flex-1 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors shadow-xs"
              >
                {pinSaved ? 'Saved ✓' : 'Update PIN'}
              </button>
            </form>
          </div>

          {/* Hardware Sensor Permissions */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Hardware Sensor Permissions</span>
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">GPS Geolocation (High Accuracy)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  telemetry.hasGpsFix ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'
                }`}>
                  {telemetry.hasGpsFix ? 'Location Granted' : 'Location permission required'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">Motion & Accelerometer (Shake Detection)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  telemetry.sensorConnected ? 'text-emerald-700 bg-emerald-100' : 'text-slate-600 bg-slate-200'
                }`}>
                  {telemetry.sensorConnected ? 'Sensor Connected' : 'Sensor not connected'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-700 font-medium">Microphone Ambient Duress Trigger</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  telemetry.micConnected ? 'text-emerald-700 bg-emerald-100' : 'text-slate-600 bg-slate-200'
                }`}>
                  {telemetry.micConnected ? 'Active' : 'Sensor not connected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ADD CONTACT MODAL */}
      {addModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl p-6 space-y-4 animate-fade-in text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                <h3 className="font-bold text-slate-900 text-sm">Add Emergency Guardian</h3>
              </div>
              <button onClick={() => setAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-3.5">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Guardian Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Phone Number (with Country Code)</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Relationship</label>
                <select
                  value={relationship}
                  onChange={e => setRelationship(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                >
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Sister">Sister</option>
                  <option value="Brother">Brother</option>
                  <option value="Spouse">Spouse / Partner</option>
                  <option value="Close Friend">Close Friend / Roommate</option>
                  <option value="Colleague">Colleague / Mentor</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="primaryContactCheck"
                  checked={isPrimary}
                  onChange={e => setIsPrimary(e.target.checked)}
                  className="rounded text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="primaryContactCheck" className="text-slate-700 font-semibold text-xs cursor-pointer">
                  Designate as Primary SOS Responder (Direct Phone Auto-Dial)
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-xs"
                >
                  Save Guardian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
