import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

// Stylized premium avatar for the digital student ID card
const StudentPhoto = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 rounded-full border-2 border-white/80 object-cover shadow-sm bg-slate-100/10">
    <defs>
      <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#avatarGrad)" />
    <circle cx="50" cy="40" r="18" fill="#FFFFFF" opacity="0.9" />
    <path d="M 22 78 C 22 64, 78 64, 78 78" fill="#FFFFFF" opacity="0.9" />
  </svg>
);

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      toast.success('Welcome back!');
      const token = localStorage.getItem('cc_token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
        if (role === 'Admin') navigate('/admin');
        else if (role === 'Faculty') navigate('/faculty');
        else navigate('/student');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setLoading(true);
    try {
      await login(user, pass);
      toast.success('Welcome back!');
      const token = localStorage.getItem('cc_token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
        if (role === 'Admin') navigate('/admin');
        else if (role === 'Faculty') navigate('/faculty');
        else navigate('/student');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative p-6 md:p-12 lg:p-16 overflow-x-hidden bg-[#F8FAFC] dark:bg-[#090D16] transition-colors duration-500">
      {/* Dreamy Ambient Glow Canvas */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-gradient-to-tr from-[#E2E8F0] via-[#EEF2FF] to-[#E0F2FE] opacity-75 dark:opacity-20 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[65%] h-[65%] rounded-full bg-gradient-to-br from-[#E0F2FE] via-[#E3FAF5] to-[#F0FDFA] opacity-70 dark:opacity-15 blur-[140px]" />
        <div className="absolute top-[25%] right-[15%] w-[45%] h-[45%] rounded-full bg-[#F5F3FF] dark:bg-[#1E1B4B] opacity-60 dark:opacity-10 blur-[150px]" />
      </div>

      {/* Spacious Main Layout Grid */}
      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center">
        
        {/* Left Column: Premium Interactive Hero Product Showcase */}
        <div className="lg:col-span-7 flex flex-col justify-center text-left space-y-10 select-none hidden lg:flex">
          {/* Top Branding Header */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#121826] shadow-[0_4px_12px_rgba(15,23,42,0.03)] flex items-center justify-center p-1 border border-slate-100 dark:border-slate-800/60">
              <img src="/logo.png" alt="CampusConnect Logo" className="w-9 h-9 object-contain rounded-lg" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400 dark:text-slate-500 block">V.S.B Engineering College</span>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 block leading-tight">CampusConnect</span>
            </div>
          </div>

          {/* Inspirational Headlines */}
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
              Your Campus Experience <br />
              <span className="bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] bg-clip-text text-transparent">Starts Here</span>
            </h1>
            <p className="text-base text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              Unlock a beautifully structured interface built for higher learning. Experience the tools that elevate student, faculty, and academic life.
            </p>
          </div>

          {/* Visual Showcase Stack - Overlapping Floating Cards */}
          <div className="relative h-[420px] w-full max-w-md mt-6">
            
            {/* Card 1: Digital Student ID (rotate(-8deg)) */}
            <motion.div
              style={{ rotate: -8 }}
              animate={{ y: [0, -10, 0], rotate: [-8, -7.5, -8] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="absolute left-[20px] top-[10px] z-10 w-[270px] h-[168px] rounded-3xl p-5 bg-gradient-to-br from-[#1E40AF] via-[#3B82F6] to-[#60A5FA] text-white shadow-[0_16px_36px_rgba(30,64,175,0.12)] flex flex-col justify-between border border-white/10"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[8px] font-bold tracking-[0.2em] opacity-80 uppercase block">V.S.B Campus Pass</span>
                  <span className="text-[11px] font-bold tracking-wide">Digital ID</span>
                </div>
                <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <img src="/logo.png" alt="Logo" className="w-5 h-5 object-contain invert brightness-200" />
                </div>
              </div>
              
              <div className="flex gap-4 items-center my-2">
                <div className="relative">
                  <StudentPhoto />
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#3B82F6]" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-bold tracking-wide">Alex Mercer</div>
                  <div className="text-[10px] text-blue-100 font-medium opacity-90">Computer Science Dept</div>
                  <div className="text-[9px] font-mono tracking-widest text-blue-200">#VSB-2026-928</div>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-2 border-t border-white/10">
                <span className="text-[8px] font-mono tracking-widest text-blue-100 opacity-60">MEMBER ACCESS</span>
                <div className="flex gap-0.5">
                  <div className="w-1.5 h-3 bg-[#F59E0B] rounded-sm opacity-80" />
                  <div className="w-4 h-3 bg-white/20 rounded-sm" />
                </div>
              </div>
            </motion.div>

            {/* Card 3: Academic Performance (rotated 8deg, positioned under Card 2 but overlapping) */}
            <motion.div
              style={{ rotate: 8 }}
              animate={{ y: [0, -8, 0], rotate: [8, 8.5, 8] }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute left-[40px] top-[240px] z-20 w-[260px] h-[154px] rounded-3xl p-5 bg-white dark:bg-[#121826] text-slate-800 dark:text-slate-100 shadow-[0_16px_36px_rgba(15,23,42,0.06)] border border-slate-100 dark:border-slate-800/60 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Academic Score</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">3.92</span>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">GPA</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                  Top 5%
                </span>
              </div>

              {/* Sparkline Curve Chart */}
              <div className="w-full h-12 relative mt-1">
                <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(99, 102, 241, 0.25)" />
                      <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
                    </linearGradient>
                  </defs>
                  <path 
                    d="M0,25 Q15,22 30,18 T60,10 T90,4 T100,2 L100,30 L0,30 Z" 
                    fill="url(#chartGrad)" 
                  />
                  <path 
                    d="M0,25 Q15,22 30,18 T60,10 T90,4 T100,2" 
                    fill="none" 
                    stroke="#6366F1" 
                    strokeWidth="2" 
                    strokeLinecap="round"
                  />
                  <circle cx="30" cy="18" r="2.5" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1" />
                  <circle cx="60" cy="10" r="2.5" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1" />
                  <circle cx="100" cy="2" r="3" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1.5" />
                </svg>
              </div>

              <div className="flex justify-between items-center text-[9px] text-slate-400 dark:text-slate-500 font-semibold pt-1">
                <span>Sem 1</span>
                <span>Sem 2</span>
                <span>Sem 3 (Active)</span>
              </div>
            </motion.div>

            {/* Card 2: Attendance Progress Card (rotate(0deg), sits highest on top z-30) */}
            <motion.div
              style={{ rotate: 0 }}
              animate={{ y: [0, 8, 0], rotate: [0, 0.5, 0] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
              className="absolute left-[120px] top-[130px] z-30 w-[240px] h-[142px] rounded-3xl p-5 bg-white dark:bg-[#121826] text-slate-800 dark:text-slate-100 shadow-[0_20px_40px_rgba(15,23,42,0.08)] border border-slate-100/80 dark:border-slate-800/60 flex justify-between items-center"
            >
              <div className="flex flex-col justify-between h-full w-3/5">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Attendance Rate</span>
                  <div className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mt-0.5">94.2%</div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    On Track for Honors
                  </div>
                  <div className="text-[8px] text-slate-500 dark:text-slate-400">142 of 150 sessions</div>
                </div>
              </div>
              
              <div className="relative w-[68px] h-[68px] flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="3" />
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="url(#attendGrad)" 
                    strokeWidth="3.2" 
                    strokeDasharray="94.2 100" 
                    strokeLinecap="round" 
                  />
                  <defs>
                    <linearGradient id="attendGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4F8CFF" />
                      <stop offset="100%" stopColor="#06B6D4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-[9px] font-black text-slate-600 dark:text-slate-300">
                  +2.4%
                </div>
              </div>
            </motion.div>

          </div>
        </div>

        {/* Right Column: Premium Floating Login Card */}
        <div className="lg:col-span-5 flex justify-center items-center w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[420px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_20px_50px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.01)] border border-slate-100/60 dark:border-slate-800/40 p-8 md:p-10 transition-all duration-300 relative z-10"
          >
            {/* Mobile Logo Branding (only visible on mobile layout) */}
            <div className="flex items-center gap-2.5 mb-6 lg:hidden">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center p-1 border border-slate-100 dark:border-slate-800/80">
                <img src="/logo.png" alt="CampusConnect Logo" className="w-8 h-8 object-contain rounded-md" />
              </div>
              <div>
                <span className="text-[8px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">V.S.B Engineering College</span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block leading-tight">CampusConnect</span>
              </div>
            </div>

            {/* Apple-style Welcome copy */}
            <div className="mb-8">
              <h2 className="text-[28px] font-black text-slate-800 dark:text-white tracking-tight leading-tight">
                Welcome Back
              </h2>
              <h3 className="text-base font-semibold text-primary-500 dark:text-primary-400 mt-1">
                Continue Your Academic Journey
              </h3>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                Access your personalized academic experience.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-username" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
                  Username or Email
                </label>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-[56px] px-5 rounded-2xl text-base outline-none transition-all duration-300 bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-primary-400 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-950/20"
                  placeholder="Enter your username"
                  autoComplete="username"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-[56px] pl-5 pr-12 rounded-2xl text-base outline-none transition-all duration-300 bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-primary-400 focus:bg-white dark:focus:bg-slate-950 focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-950/20"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    className="w-4.5 h-4.5 rounded border-slate-200/80 text-primary-500 focus:ring-primary-100 focus:ring-offset-0 transition-colors cursor-pointer dark:bg-slate-950 dark:border-slate-800" 
                  />
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-semibold transition-colors">
                  Forgot password?
                </Link>
              </div>

              {/* The Sign In Hero button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[56px] rounded-full text-white font-bold text-base bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] shadow-lg shadow-blue-500/15 hover:shadow-xl hover:shadow-blue-500/25 hover:translate-y-[-2px] active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* iOS style segmented control for quick logins */}
            <div className="mt-8 border-t border-slate-100 dark:border-slate-800/60 pt-6">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center mb-3">Quick Demo Access</p>
              <div className="bg-slate-50 dark:bg-slate-950 p-1 rounded-full flex gap-1 border border-slate-100/50 dark:border-slate-900">
                <button
                  type="button"
                  onClick={() => quickLogin('admin', 'Admin@123')}
                  className="flex-1 py-2 rounded-full text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-all duration-200"
                  disabled={loading}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => quickLogin('faculty', 'Faculty@123')}
                  className="flex-1 py-2 rounded-full text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-all duration-200"
                  disabled={loading}
                >
                  Faculty
                </button>
                <button
                  type="button"
                  onClick={() => quickLogin('student', 'Student@123')}
                  className="flex-1 py-2 rounded-full text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-all duration-200"
                  disabled={loading}
                >
                  Student
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-bold transition-colors">
                Sign Up
              </Link>
            </p>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
