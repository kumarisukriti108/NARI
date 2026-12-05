import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  Users, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  EyeOff, 
  Key, 
  X,
  Phone,
  Settings
} from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const { 
    contacts, 
    addContact, 
    deleteContact, 
    setIsStealthMode, 
    stealthPin, 
    setStealthPin, 
    telemetry
  } = useApp();

  const [addModal, setAddModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Mother');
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
    <ModulePage>
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<Settings className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="Preferences & Security Protocol Configuration"
        title="Settings & Emergency Guardians"
        subtitle="Configure emergency contacts, stealth duress PIN, hardware sensor permissions, and audio alert frequencies."
        actions={
          <button
            onClick={() => setIsStealthMode(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs shrink-0"
          >
            <EyeOff className="w-3.5 h-3.5 text-purple-600" />
            <span>Launch Stealth Mode</span>
          </button>
        }
      />

      {/* 2. SINGLE-SCREEN SPLIT: LEFT GUARDIANS | RIGHT PIN & HARDWARE PERMISSIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0 text-xs">
        {/* Left: Guardians Management */}
        <div className="lg:col-span-7 p-2.5 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2.5 min-h-[200px] lg:min-h-0 min-w-0">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="truncate">Emergency Guardians &amp; Contacts ({contacts.length})</span>
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                Synchronized with encrypted SQLite backend storage.
              </p>
            </div>

            <button
              onClick={() => setAddModal(true)}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1 transition-colors shadow-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Contact</span>
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-0.5">
            {contacts.length === 0 ? (
              <div className="h-full min-h-[140px] p-5 text-center rounded-xl bg-slate-50 border border-slate-100 text-slate-500 flex flex-col items-center justify-center space-y-2">
                <Users className="w-6 h-6 text-purple-400" />
                <p className="font-semibold text-slate-700">No emergency contacts added yet.</p>
                <p className="text-[11px] text-slate-400 max-w-xs">Add trusted family members or friends to notify automatically during SOS.</p>
              </div>
            ) : (
              contacts.map(c => (
                <div
                  key={c.id}
                  className="p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {c.name ? c.name[0].toUpperCase() : 'C'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 truncate">{c.name}</span>
                        {c.isPrimary && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 shrink-0">
                            Primary SOS
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block truncate">{c.relationship} &bull; {c.phone}</span>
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

        {/* Right: Stealth PIN & Hardware Sensor Permissions */}
        <div className="lg:col-span-5 flex flex-col gap-2 xl:gap-2.5 min-h-0 min-w-0 overflow-y-auto custom-scrollbar">
          {/* Stealth PIN Card */}
          <div className="p-2.5 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-2.5 shrink-0">
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
              <Key className="w-4 h-4 text-purple-600" />
              <span>Stealth Quick-Exit PIN</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-snug">
              Enter this 4-digit PIN inside the Camouflage Calculator to unlock your real defense dashboard.
            </p>

            <form onSubmit={handleSavePin} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={4}
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                className="w-24 py-2 px-2 bg-slate-50 border border-slate-200 rounded-xl text-center font-mono font-bold tracking-widest text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors shadow-xs"
              >
                {pinSaved ? 'Saved ✓' : 'Update PIN'}
              </button>
            </form>
          </div>

          {/* Hardware Sensor Permissions */}
          <div className="p-2.5 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft space-y-2.5 flex-1 min-h-0">
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Hardware Sensor Permissions</span>
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 gap-2">
                <span className="text-slate-700 font-medium truncate">GPS Geolocation (High Accuracy)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  telemetry.hasGpsFix ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'
                }`}>
                  {telemetry.hasGpsFix ? 'Location Granted' : 'Permission Required'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 gap-2">
                <span className="text-slate-700 font-medium truncate">Motion &amp; Accelerometer (Shake)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  telemetry.sensorConnected ? 'text-emerald-700 bg-emerald-100' : 'text-slate-600 bg-slate-200'
                }`}>
                  {telemetry.sensorConnected ? 'Sensor Connected' : 'Not Connected'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 gap-2">
                <span className="text-slate-700 font-medium truncate">Microphone Ambient Duress Trigger</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  telemetry.micConnected ? 'text-emerald-700 bg-emerald-100' : 'text-slate-600 bg-slate-200'
                }`}>
                  {telemetry.micConnected ? 'Active' : 'Not Connected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ADD CONTACT MODAL */}
      {addModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto custom-scrollbar border border-slate-200 shadow-xl p-5 space-y-3.5 animate-fade-in text-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                <h3 className="font-bold text-slate-900 text-sm">Add Emergency Guardian</h3>
              </div>
              <button onClick={() => setAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-3">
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

              <div className="pt-1 flex items-center justify-end gap-2">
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
    </ModulePage>
  );
};
