import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Shield, Lock, Mail, User, Check, X, ArrowRight, AlertCircle, Phone, Sparkles } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, loginUser, registerUser } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        await loginUser(email, password);
      } else {
        await registerUser({
          email,
          password,
          fullName: name,
          phone,
          bloodGroup
        });
      }
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        setAuthModalOpen(false);
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#260E45]/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in text-xs">
      <div className="w-full max-w-md bg-white border border-[#EFE8F9] rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#F0EAF8] flex items-center justify-between bg-gradient-to-r from-[#FAF7FF] to-white">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="NARI-SHIELD 360" 
              className="w-11 h-11 object-contain rounded-2xl border border-[#E8DEFC] shadow-soft shrink-0" 
            />
            <div>
              <h3 className="text-sm font-bold text-[#260E45]">NARI-SHIELD 360 Account</h3>
              <p className="text-[11px] text-[#7A619A]">Secure authentication & safety synchronization</p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            className="w-7 h-7 rounded-full bg-[#FAF7FF] text-[#7A619A] hover:text-[#260E45] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-[#F0EAF8] text-xs font-bold bg-[#FAF7FF]/50">
          <button
            onClick={() => { setTab('login'); setErrorMsg(null); }}
            className={`flex-1 py-3 text-center transition-all border-b-2 ${
              tab === 'login' ? 'border-[#8B5CF6] text-[#8B5CF6] bg-white' : 'border-transparent text-[#7A619A] hover:text-[#260E45]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setErrorMsg(null); }}
            className={`flex-1 py-3 text-center transition-all border-b-2 ${
              tab === 'register' ? 'border-[#8B5CF6] text-[#8B5CF6] bg-white' : 'border-transparent text-[#7A619A] hover:text-[#260E45]'
            }`}
          >
            Create Protected Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'register' && (
            <>
              <div>
                <label className="block text-[#4A2875] mb-1 font-bold">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#4A2875] mb-1 font-bold">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-2.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#4A2875] mb-1 font-bold">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] text-xs focus:outline-none focus:border-[#8B5CF6]"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-[#4A2875] mb-1 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#4A2875] mb-1 font-bold">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                placeholder="Enter account password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-soft disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating with server...</span>
            ) : successMsg ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Authenticated Successfully</span>
              </>
            ) : (
              <>
                <span>{tab === 'login' ? 'Sign In to Account' : 'Register & Protect Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
