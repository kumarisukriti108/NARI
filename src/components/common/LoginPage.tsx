import React, { useState, useId } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ArrowLeft,
  ShieldCheck,
  Check,
  ShieldAlert,
  KeyRound,
  FileText,
  Heart,
  Loader2,
  RefreshCw
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { 
    loginUser, 
    registerUser, 
    forgotPassword,
    resetPassword,
    setCurrentView, 
    setActiveModule,
    currentUser 
  } = useApp();

  // Mode: 'login' | 'register' | 'forgot' | 'reset'
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Password Recovery Fields
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Password Visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // State Feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Password strength calculator
  const calculatePasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 33, label: 'Weak', color: 'bg-rose-400', textColor: 'text-rose-600' };
    if (score <= 4) return { score: 66, label: 'Moderate', color: 'bg-amber-400', textColor: 'text-amber-600' };
    return { score: 100, label: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-600' };
  };

  const strength = calculatePasswordStrength(mode === 'register' ? password : newPassword);

  // --- Handlers ---

  // Login Submit
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      setSuccessMsg('Welcome back! Initializing your safety dashboard...');
      setTimeout(() => {
        setCurrentView('app');
        setActiveModule('dashboard');
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Register Submit
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full legal name.');
      return;
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify your password confirmation.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please agree to the Terms of Service & Privacy Policy to protect your account.');
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: mobileNumber.trim()
      });

      setSuccessMsg('Protected account created successfully! Entering dashboard...');
      setTimeout(() => {
        setCurrentView('app');
        setActiveModule('dashboard');
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. An account with this email may already exist.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Request
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setErrorMsg('Please enter the registered email address associated with your account.');
      return;
    }

    setLoading(true);
    try {
      const result = await forgotPassword(email.trim());
      setSuccessMsg(`${result.message} Verification Code: ${result.resetCode}`);
      setRecoveryCode(result.resetCode);
      setMode('reset');
    } catch (err: any) {
      setErrorMsg(err.message || 'No registered account found with that email address.');
    } finally {
      setLoading(false);
    }
  };

  // Reset Password Submit
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!recoveryCode.trim()) {
      setErrorMsg('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    try {
      const msg = await resetPassword(email.trim(), recoveryCode.trim(), newPassword);
      setSuccessMsg(`${msg} Redirecting to login...`);
      setTimeout(() => {
        setPassword(newPassword);
        setMode('login');
        setSuccessMsg('Password reset successfully! Please sign in with your new password.');
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification code is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4FD] text-[#260E45] flex flex-col font-sans selection:bg-[#8B5CF6] selection:text-white relative overflow-hidden">
      {/* Lavender Dream Ambient Glows */}
      <div className="absolute top-0 -left-20 w-[30rem] h-[30rem] rounded-full bg-[#E9D5FF]/35 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-[32rem] h-[32rem] rounded-full bg-[#FCE7F3]/40 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-[24rem] h-[24rem] rounded-full bg-[#F3E8FF]/20 blur-3xl pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="px-6 sm:px-12 py-5 flex items-center justify-between relative z-10">
        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-2 text-xs font-bold text-[#7A619A] hover:text-[#260E45] transition-colors bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl border border-[#EFE8F9] shadow-soft"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Landing Page</span>
        </button>
      </header>

      {/* Main Authentication Card Grid */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <div className="w-full max-w-5xl bg-white border border-[#EFE8F9] rounded-3xl shadow-soft grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          
          {/* LEFT SIDE: Brand Showcase with Shield & Woman Illustration */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#FAF7FF] via-[#F5EDFD] to-[#FFF1F6] p-8 sm:p-10 flex flex-col justify-between items-center text-center relative border-b lg:border-b-0 lg:border-r border-[#EFE8F9]">
            {/* Top Logo Container */}
            <div className="space-y-4 flex flex-col items-center">
              <div className="p-2.5 bg-white/95 rounded-3xl border border-[#E8DEFC] shadow-soft hover:shadow-soft-hover transition-all">
                <img 
                  src="/logo.png" 
                  alt="NARI-SHIELD 360 Official Brand Logo" 
                  className="w-44 sm:w-52 h-auto object-contain rounded-2xl" 
                />
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#E8DEFC] text-[11px] font-bold text-[#8B5CF6] shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Autonomous Women's Safety Ecosystem</span>
                </span>
                <p className="text-xs text-[#7A619A] max-w-xs pt-1 leading-relaxed">
                  Real-time GPS telemetry, Section 65B forensic evidence locker, and autonomous emergency CAD dispatch.
                </p>
              </div>
            </div>

            {/* Middle: Subtle Elegant Illustration - Woman Protected by Shield */}
            <div className="my-6 relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#E9D5FF]/40 to-[#FCE7F3]/40 blur-xl pointer-events-none" />
              
              <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm relative z-10" fill="none">
                <defs>
                  <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#F472B6" stopOpacity="0.3" />
                  </linearGradient>
                  <linearGradient id="womanHair" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4A1D96" />
                    <stop offset="100%" stopColor="#831843" />
                  </linearGradient>
                  <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>
                </defs>

                {/* Outer Protective Heraldic Shield */}
                <path 
                  d="M100 15 L165 42 C165 110, 100 178, 100 185 C100 178, 35 110, 35 42 Z" 
                  fill="url(#shieldGrad)" 
                  stroke="url(#shieldBorder)" 
                  strokeWidth="2.5" 
                  strokeLinecap="round"
                />

                {/* Inner Glow Contour */}
                <path 
                  d="M100 28 L152 50 C152 104, 100 158, 100 168 C100 158, 48 104, 48 50 Z" 
                  fill="#FFFFFF" 
                  fillOpacity="0.5"
                />

                {/* Flowing Woman Silhouette Protected Inside */}
                {/* Shoulders */}
                <path d="M68 152 C72 128, 128 128, 132 152 Z" fill="#9333EA" fillOpacity="0.8" />
                {/* Neck */}
                <path d="M92 125 L108 125 L106 112 L94 112 Z" fill="#FDE2E4" />
                {/* Face Profile */}
                <ellipse cx="100" cy="94" rx="20" ry="24" fill="#FDE2E4" />
                {/* Flowing Majestic Hair Waves */}
                <path 
                  d="M80 82 C72 58, 128 58, 120 82 C128 95, 124 122, 115 135 C106 110, 108 95, 104 90 C98 102, 78 102, 72 90 C70 95, 72 110, 62 135 C54 122, 52 95, 80 82 Z" 
                  fill="url(#womanHair)" 
                />
                {/* Peaceful Eye & Smile */}
                <path d="M92 92 Q96 88 100 92" stroke="#4C1D95" strokeWidth="2" strokeLinecap="round" />
                <path d="M94 102 Q98 106 102 102" stroke="#4C1D95" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="88" cy="97" r="3.5" fill="#FF80A0" opacity="0.6" />
                <circle cx="112" cy="97" r="3.5" fill="#FF80A0" opacity="0.6" />

                {/* Lotus Blossom at Base of Shield */}
                <path d="M100 138 C90 128, 78 138, 88 148 C94 148, 98 144, 100 138 Z" fill="#F472B6" />
                <path d="M100 138 C110 128, 122 138, 112 148 C106 148, 102 144, 100 138 Z" fill="#F472B6" />
                <path d="M100 134 C94 126, 106 126, 100 134 Z" fill="#FBCFE8" />

                {/* Star / Sparkle */}
                <path d="M142 48 L145 42 L148 48 L154 51 L148 54 L145 60 L142 54 L136 51 Z" fill="#EC4899" />
              </svg>
            </div>

            {/* Bottom Quote */}
            <div className="pt-2 text-center text-xs font-semibold text-[#8B75A9] flex items-center justify-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-current" />
              <span>Always By Your Side ♡</span>
            </div>
          </div>

          {/* RIGHT SIDE: Dynamic Form Container */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            
            {/* 1. Header & Switcher Tabs */}
            <div>
              {/* Logo & Branding at Top */}
              <div className="flex items-center gap-3 mb-5">
                <img 
                  src="/logo.png" 
                  alt="NARI-SHIELD 360" 
                  className="w-12 h-12 object-contain rounded-2xl border border-[#E8DEFC] shadow-soft shrink-0" 
                />
                <div>
                  <h3 className="text-base font-extrabold text-[#260E45] tracking-tight leading-tight">
                    NARI-SHIELD 360
                  </h3>
                  <p className="text-[11px] font-semibold text-[#8B75A9]">
                    AI-Powered Women Safety Ecosystem
                  </p>
                </div>
              </div>

              {mode !== 'forgot' && mode !== 'reset' && (
                <div className="flex bg-[#FAF7FF] p-1.5 rounded-2xl border border-[#F0EAF8] text-xs font-bold mb-6">
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
                    className={`flex-1 py-2.5 rounded-xl transition-all text-center ${
                      mode === 'login'
                        ? 'bg-white text-[#8B5CF6] shadow-soft'
                        : 'text-[#7A619A] hover:text-[#260E45]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setErrorMsg(null); setSuccessMsg(null); }}
                    className={`flex-1 py-2.5 rounded-xl transition-all text-center ${
                      mode === 'register'
                        ? 'bg-white text-[#8B5CF6] shadow-soft'
                        : 'text-[#7A619A] hover:text-[#260E45]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {/* Title & Subtitle based on mode */}
              <div className="space-y-1">
                {mode === 'login' && (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#260E45] tracking-tight">
                      Welcome Back! 👋
                    </h2>
                    <p className="text-xs sm:text-sm text-[#7A619A]">
                      Your safety journey starts here.
                    </p>
                  </>
                )}

                {mode === 'register' && (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#260E45] tracking-tight">
                      Create Protected Account 🛡️
                    </h2>
                    <p className="text-xs sm:text-sm text-[#7A619A]">
                      Join the autonomous AI-powered safety defense ecosystem.
                    </p>
                  </>
                )}

                {mode === 'forgot' && (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#260E45] tracking-tight">
                      Forgot Password? 🔑
                    </h2>
                    <p className="text-xs sm:text-sm text-[#7A619A]">
                      Enter your registered email to receive a secure recovery verification code.
                    </p>
                  </>
                )}

                {mode === 'reset' && (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#260E45] tracking-tight">
                      Reset Password 🔒
                    </h2>
                    <p className="text-xs sm:text-sm text-[#7A619A]">
                      Enter the 6-digit recovery code and choose a new secure password.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Error Message Banner */}
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2.5 text-xs animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span className="font-semibold">{errorMsg}</span>
              </div>
            )}

            {/* Success Message Banner */}
            {successMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-2.5 text-xs animate-fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span className="font-semibold">{successMsg}</span>
              </div>
            )}

            {/* ========================================================= */}
            {/* MODE 1: LOGIN FORM                                        */}
            {/* ========================================================= */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#4A2875] mb-1.5 font-bold">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                      placeholder="e.g. yourname@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#4A2875] mb-1.5 font-bold">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                      placeholder="Enter your account password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-[#A594C9] hover:text-[#260E45] transition-colors"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password Row */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-[#8B5CF6] border-[#EFE8F9] focus:ring-[#8B5CF6]"
                    />
                    <span className="text-[#523B6E] font-medium text-xs">Remember Me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setErrorMsg(null); setSuccessMsg(null); }}
                    className="text-xs text-[#8B5CF6] hover:text-[#7C3AED] font-bold hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-soft disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating with server...</span>
                    </>
                  ) : (
                    <>
                      <span>Login to NARI-SHIELD</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Switch to Register */}
                <div className="text-center pt-2">
                  <span className="text-[#7A619A]">Don't have an account? </span>
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setErrorMsg(null); setSuccessMsg(null); }}
                    className="text-[#8B5CF6] hover:text-[#7C3AED] font-bold hover:underline"
                  >
                    Create Account
                  </button>
                </div>
              </form>
            )}

            {/* ========================================================= */}
            {/* MODE 2: REGISTRATION FORM                                 */}
            {/* ========================================================= */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
                {/* Full Name */}
                <div>
                  <label className="block text-[#4A2875] mb-1 font-bold">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                      placeholder="e.g. Kumari Sukriti"
                    />
                  </div>
                </div>

                {/* Email Address & Mobile Number in 2 columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="user@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">Mobile Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        autoComplete="tel"
                        value={mobileNumber}
                        onChange={e => setMobileNumber(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                </div>

                {/* Password & Confirm Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full pl-10 pr-9 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-[#A594C9] hover:text-[#260E45]"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">Confirm Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-9 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="Re-enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3 text-[#A594C9] hover:text-[#260E45]"
                      >
                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#7A619A]">Password Strength:</span>
                      <span className={`font-bold ${strength.textColor}`}>{strength.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#FAF7FF] rounded-full overflow-hidden border border-[#EFE8F9]">
                      <div 
                        className={`h-full ${strength.color} transition-all duration-300 rounded-full`} 
                        style={{ width: `${strength.score}%` }} 
                      />
                    </div>
                  </div>
                )}

                {/* Terms and Privacy Policy acceptance */}
                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      required
                      checked={agreeTerms}
                      onChange={e => setAgreeTerms(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-[#8B5CF6] border-[#EFE8F9] focus:ring-[#8B5CF6]"
                    />
                    <span className="text-[#523B6E] leading-snug text-xs">
                      I agree to the <strong className="text-[#8B5CF6]">Terms of Service</strong> and <strong className="text-[#8B5CF6]">Privacy Policy</strong>, and authorize emergency location broadcasting during SOS activations.
                    </span>
                  </label>
                </div>

                {/* Create Account Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-soft disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating secure account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Protected Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Switch to Login */}
                <div className="text-center pt-1">
                  <span className="text-[#7A619A]">Already have an account? </span>
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
                    className="text-[#8B5CF6] hover:text-[#7C3AED] font-bold hover:underline"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            )}

            {/* ========================================================= */}
            {/* MODE 3: FORGOT PASSWORD REQUEST                           */}
            {/* ========================================================= */}
            {mode === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#4A2875] mb-1.5 font-bold">Registered Account Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                      placeholder="Enter the email you registered with"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF7FF] border border-[#F0EAF8] text-xs text-[#523B6E] leading-relaxed">
                  We'll generate a secure 6-digit verification code linked to your account to verify your identity and let you reset your credentials.
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-soft disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending reset code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Password Reset Request</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
                    className="text-xs text-[#8B5CF6] hover:text-[#7C3AED] font-bold hover:underline"
                  >
                    ← Return to Login
                  </button>
                </div>
              </form>
            )}

            {/* ========================================================= */}
            {/* MODE 4: RESET PASSWORD VERIFICATION                       */}
            {/* ========================================================= */}
            {mode === 'reset' && (
              <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#4A2875] mb-1.5 font-bold">6-Digit Verification Code</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={recoveryCode}
                      onChange={e => setRecoveryCode(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] font-mono tracking-widest text-center text-sm font-bold focus:outline-none focus:border-[#8B5CF6]"
                      placeholder="123456"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        className="w-full pl-10 pr-9 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-3 text-[#A594C9] hover:text-[#260E45]"
                      >
                        {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#4A2875] mb-1 font-bold">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#A594C9] absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={e => setConfirmNewPassword(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7FF] border border-[#EFE8F9] rounded-2xl text-[#260E45] placeholder-[#A594C9] text-xs focus:outline-none focus:border-[#8B5CF6]"
                        placeholder="Re-enter new password"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#7A619A]">Password Strength:</span>
                      <span className={`font-bold ${strength.textColor}`}>{strength.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#FAF7FF] rounded-full overflow-hidden border border-[#EFE8F9]">
                      <div 
                        className={`h-full ${strength.color} transition-all duration-300 rounded-full`} 
                        style={{ width: `${strength.score}%` }} 
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-soft disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating password...</span>
                    </>
                  ) : (
                    <>
                      <span>Set New Password & Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
                    className="text-xs text-[#8B5CF6] hover:text-[#7C3AED] font-bold hover:underline"
                  >
                    ← Return to Login
                  </button>
                </div>
              </form>
            )}

            {/* Bottom Security Assurance */}
            <div className="pt-2 text-center text-xs text-[#7A619A] border-t border-[#F0EAF8] flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>All authentication sessions are cryptographically encrypted with bcrypt & JWT.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
