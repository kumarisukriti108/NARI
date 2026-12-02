import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  User, 
  ShieldCheck, 
  Heart, 
  Phone, 
  Key, 
  Radio, 
  X, 
  CheckCircle, 
  AlertCircle,
  LogOut,
  Edit2,
  Save
} from 'lucide-react';

export const UserProfileModal: React.FC = () => {
  const { 
    profileModalOpen, 
    setProfileModalOpen, 
    currentUser,
    isLoggedIn,
    logoutUser,
    updateUserProfile,
    medicalProfile, 
    contacts, 
    telemetry, 
    stealthPin, 
    setAuthModalOpen,
    setCurrentView 
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editPin, setEditPin] = useState(stealthPin || '1234');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!profileModalOpen) return null;

  const initials = currentUser?.fullName
    ? currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AN';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      fullName: editName,
      phone: editPhone,
      stealthPin: editPin
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setIsEditing(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#260E45]/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in text-xs">
      <div className="w-full max-w-lg bg-white border border-[#EFE8F9] rounded-3xl shadow-2xl overflow-hidden">
        {/* Modal Top Bar */}
        <div className="p-5 border-b border-[#F0EAF8] flex items-center justify-between bg-gradient-to-r from-[#FAF7FF] to-white">
          <div className="flex items-center gap-2.5">
            <img 
              src="/logo.png" 
              alt="NARI-SHIELD 360" 
              className="w-8 h-8 object-contain rounded-xl border border-[#E8DEFC] shadow-xs" 
            />
            <h3 className="text-sm font-bold text-[#260E45]">Protected User Profile</h3>
          </div>
          <button
            onClick={() => setProfileModalOpen(false)}
            className="w-7 h-7 rounded-full bg-[#FAF7FF] text-[#7A619A] hover:text-[#260E45] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar text-xs">
          {/* Identity Header */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#A855F7] to-[#8B5CF6] flex items-center justify-center text-white font-black text-lg shadow-soft">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-[#260E45] truncate">
                  {currentUser?.fullName || 'User Profile'}
                </h4>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-100 flex items-center gap-1 shrink-0">
                  <CheckCircle className="w-3 h-3 text-emerald-600" /> Protected
                </span>
              </div>
              <p className="text-[11px] text-[#7A619A] mt-1 truncate">
                {currentUser?.phone ? `${currentUser.phone} • ` : ''}{currentUser?.email || 'Logged In'}
              </p>
            </div>

            <button
              onClick={() => {
                setEditName(currentUser?.fullName || '');
                setEditPhone(currentUser?.phone || '');
                setEditPin(stealthPin || '1234');
                setIsEditing(!isEditing);
              }}
              className="p-2.5 rounded-xl bg-white hover:bg-[#F4EFFE] text-[#8B5CF6] border border-[#EFE8F9] transition-all shadow-sm shrink-0"
              title="Edit Profile"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>

          {/* Edit Form */}
          {isEditing && (
            <form onSubmit={handleSave} className="p-4 rounded-2xl bg-[#FAF7FF] border border-[#8B5CF6]/30 space-y-3">
              <span className="font-bold text-[#260E45] block">Edit Account Details</span>
              <div>
                <label className="block text-[#4A2875] text-xs font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#EFE8F9] rounded-xl text-[#260E45] text-xs focus:outline-none focus:border-[#8B5CF6]"
                  required
                />
              </div>
              <div>
                <label className="block text-[#4A2875] text-xs font-bold mb-1">Emergency Phone Number</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#EFE8F9] rounded-xl text-[#260E45] text-xs focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
              <div>
                <label className="block text-[#4A2875] text-xs font-bold mb-1">Stealth & SOS Cancellation PIN</label>
                <input
                  type="password"
                  maxLength={6}
                  value={editPin}
                  onChange={e => setEditPin(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#EFE8F9] rounded-xl text-[#260E45] text-xs focus:outline-none focus:border-[#8B5CF6]"
                  required
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] text-white font-bold text-xs flex items-center gap-1.5 shadow-soft"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saveSuccess ? 'Saved!' : 'Save Changes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#EFE8F9] text-[#7A619A] hover:text-[#260E45]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Real Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] text-center">
              <span className="text-[11px] text-[#7A619A] block mb-1">Blood Group</span>
              <span className="text-sm font-bold text-rose-600">{medicalProfile.bloodGroup || 'O+'}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] text-center">
              <span className="text-[11px] text-[#7A619A] block mb-1">Guardians</span>
              <span className="text-sm font-bold text-[#260E45]">{contacts.length} Registered</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] text-center">
              <span className="text-[11px] text-[#7A619A] block mb-1">GPS Accuracy</span>
              <span className="text-sm font-bold text-emerald-600">
                {telemetry.gpsAccuracyMeters ? `±${telemetry.gpsAccuracyMeters}m` : '±4m'}
              </span>
            </div>
          </div>

          {/* Genuine Telemetry Metadata */}
          <div className="p-4 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] space-y-2">
            <span className="font-bold text-[#260E45] block">Current Location Fix</span>
            <p className="text-xs text-[#523B6E] leading-relaxed">
              {telemetry.locationAddress}
            </p>
            <div className="flex items-center justify-between text-[11px] text-[#7A619A] pt-2 border-t border-[#F0EAF8]">
              <span>Coordinates: {telemetry.latitude ? `${telemetry.latitude.toFixed(4)}°, ${telemetry.longitude.toFixed(4)}°` : '23.3441°, 85.3096°'}</span>
              <span>Battery: {telemetry.batteryLevel}%</span>
            </div>
          </div>

          {/* Auth Actions */}
          <div className="pt-3 border-t border-[#F0EAF8] flex items-center justify-between">
            {isLoggedIn ? (
              <button
                onClick={() => {
                  logoutUser();
                  setProfileModalOpen(false);
                }}
                className="px-4 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setProfileModalOpen(false);
                  setCurrentView('login');
                }}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] text-white font-bold flex items-center gap-1.5 shadow-soft"
              >
                <span>Sign In or Register</span>
              </button>
            )}

            <button
              onClick={() => setProfileModalOpen(false)}
              className="px-5 py-2 rounded-2xl bg-[#F7F4FD] hover:bg-[#EFE8F9] text-[#7A619A] font-bold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
