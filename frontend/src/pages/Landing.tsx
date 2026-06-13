import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  GraduationCap, Users, BookOpen, BarChart3, Shield, Bot,
  ArrowRight, Sun, Moon, Star, Zap, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const features = [
  {
    icon: Users,
    title: 'Student Management',
    description: 'Complete student lifecycle management with profiles, enrollment tracking, and academic records.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: GraduationCap,
    title: 'Faculty Portal',
    description: 'Empower faculty with tools to manage attendance, upload marks, and track student performance.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: BookOpen,
    title: 'Course Management',
    description: 'Organize courses, departments, and enrollments with seamless academic workflow.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Interactive charts and insights for academic performance, attendance, and department metrics.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Shield,
    title: 'Secure Access',
    description: 'JWT authentication with role-based access control for Admin, Faculty, and Students.',
    color: 'from-rose-500 to-red-500',
  },
  {
    icon: Bot,
    title: 'AI-Powered Features',
    description: 'Smart academic assistant, resume analyzer, performance prediction, and study recommendations.',
    color: 'from-indigo-500 to-violet-500',
  },
];

const stats = [
  { value: '10K+', label: 'Students Managed' },
  { value: '500+', label: 'Faculty Members' },
  { value: '200+', label: 'Courses' },
  { value: '99.9%', label: 'Uptime' },
];

export default function Landing() {
  const { isDark, toggleTheme } = useTheme();
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });
  const [loading, setLoading] = React.useState(true);
  const [progress, setProgress] = React.useState(0);
  const [statusText, setStatusText] = React.useState('Establishing connection...');

  React.useEffect(() => {
    if (!loading) return;
    
    const statusSteps = [
      { pct: 15, text: 'Resolving gateway hosts...' },
      { pct: 35, text: 'Synchronizing student directories...' },
      { pct: 55, text: 'Loading academic intelligence matrix...' },
      { pct: 75, text: 'Finalizing secure portal encryption...' },
      { pct: 95, text: 'System ready.' }
    ];

    const totalDuration = 3000; // Exactly 3 seconds
    const intervalTime = 30; // 30ms per percent
    let currentPct = 0;

    const interval = setInterval(() => {
      currentPct += 1;
      if (currentPct >= 100) {
        clearInterval(interval);
        setProgress(100);
        setStatusText('System ready.');
        setTimeout(() => {
          setLoading(false);
        }, 150); // slight transition offset
      } else {
        setProgress(currentPct);
        const matchingStep = statusSteps.find(step => currentPct >= step.pct && currentPct - 15 < step.pct);
        if (matchingStep) {
          setStatusText(matchingStep.text);
        }
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 2;
    const y = (clientY / window.innerHeight - 0.5) * 2;
    setMousePos({ x, y });
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* 3D Animated Logo Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="logo-loader-container"
          >
            {/* Ambient Background Glows */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
              <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-500/10 blur-[130px]" />
              <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[140px]" />
            </div>

            {/* Rotating 3D Logo Scene */}
            <div className="logo-3d-scene relative z-10">
              <div className="logo-glow-ring" />
              <div className="logo-glow-ring-inner" />
              
              {/* Sparkles orbiting the coin */}
              <div className="absolute inset-0 pointer-events-none">
                <span className="logo-sparkle font-bold text-lg" style={{ top: '15%', left: '25%', animationDelay: '0.2s' }}>✦</span>
                <span className="logo-sparkle logo-sparkle-purple font-bold text-sm" style={{ top: '20%', left: '75%', animationDelay: '0.8s' }}>✦</span>
                <span className="logo-sparkle font-bold text-xl" style={{ top: '75%', left: '20%', animationDelay: '0.5s' }}>✦</span>
                <span className="logo-sparkle logo-sparkle-purple font-bold text-sm" style={{ top: '80%', left: '70%', animationDelay: '1.2s' }}>✦</span>
                <span className="logo-sparkle font-bold text-md" style={{ top: '45%', left: '10%', animationDelay: '1.5s' }}>✦</span>
                <span className="logo-sparkle logo-sparkle-purple font-bold text-lg" style={{ top: '40%', left: '85%', animationDelay: '0.1s' }}>✦</span>
                <span className="logo-sparkle font-bold text-sm" style={{ top: '10%', left: '50%', animationDelay: '0.9s' }}>✦</span>
                <span className="logo-sparkle logo-sparkle-purple font-bold text-xl" style={{ top: '85%', left: '45%', animationDelay: '1.7s' }}>✦</span>
              </div>

              <div className="logo-3d-object">
                <div className="logo-3d-inner" />
                <div className="logo-3d-face logo-3d-front">
                  <img src="/logo-3d.png" alt="Logo Front" className="w-[80%] h-[80%] object-contain" />
                </div>
                <div className="logo-3d-face logo-3d-back">
                  <img src="/logo-3d.png" alt="Logo Back" className="w-[80%] h-[80%] object-contain transform -scale-x-100" />
                </div>
              </div>
              <div className="hologram-projector" />
            </div>

            {/* Progress indicators */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="loader-progress-bar">
                <div className="loader-progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="loader-status-text">{statusText}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Navigation */}
      <nav className="top-navbar fixed top-4 left-4 right-4 z-50 px-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="VSB Logo" className="w-9 h-9 object-contain rounded-lg bg-white p-0.5" />
              <span className="text-xl font-bold text-gradient-gold">V.S.B Engineering College Campus Portal</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <Link to="/login" className="btn-secondary text-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary text-sm">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with 3D Parallax */}
      <section 
        onMouseMove={handleMouseMove}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Subtle ambient glows for landing page hero */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500 opacity-[0.12] blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-500 opacity-[0.10] blur-[130px]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4">
          {/* Main Giant Glass Panel Container (Monstera Design layout) */}
          <div className="glass-card p-8 md:p-12 lg:p-16 text-center animate-slide-up rounded-[32px]">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 dark:bg-white/10 backdrop-blur-sm border border-primary-200 dark:border-white/20 text-surface-600 dark:text-white/80 text-sm mb-8">
              <Zap className="w-4 h-4 text-primary-500 dark:text-secondary-400" />
              Smart Academic Management System
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold text-surface-900 dark:text-white leading-tight mb-6">
              Manage Your
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 via-primary-500 to-cyan-500 dark:from-secondary-400 dark:via-amber-300 dark:to-primary-300">
                Academic World
              </span>
            </h1>

            <p className="text-lg md:text-xl text-surface-500 dark:text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
              A comprehensive platform for universities to manage students, faculty, courses,
              attendance, grades, and more — all in one beautiful interface.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="btn-primary text-lg px-8 py-4"
              >
                Start Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="btn-secondary text-lg px-8 py-4"
              >
                Sign In
              </Link>
            </div>

            {/* Stats (Rendered inside the main glass container for clean alignment) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 animate-fade-in" style={{ animationDelay: '0.5s' }}>
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="glass-card p-4"
                >
                  <div className="text-3xl font-bold text-surface-900 dark:text-white">{stat.value}</div>
                  <div className="text-sm text-surface-500 dark:text-white/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white mb-4">
              Everything You Need to
              <span className="text-gradient"> Succeed</span>
            </h2>
            <p className="text-surface-500 dark:text-surface-400 text-lg max-w-2xl mx-auto">
              A complete academic management ecosystem designed for modern universities
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 pt-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group glass-card px-6 pb-6 pt-10 hover:shadow-glow hover:-translate-y-2 transition-all duration-300 animate-slide-up relative mt-6"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Popped-out icon mimicking the overlapping image effect in Monstera reference */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center absolute -top-6 left-6 shadow-lg shadow-primary-500/10
                  group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-surface-500 dark:text-surface-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 gradient-primary opacity-5" />
            <div className="relative">
              <h2 className="text-3xl font-bold text-surface-900 dark:text-white mb-4">
                Ready to Transform Your Campus?
              </h2>
              <p className="text-surface-500 dark:text-surface-400 mb-8 max-w-lg mx-auto">
                Join thousands of institutions using the V.S.B Engineering College Campus Portal to streamline their academic management.
              </p>
              <Link
                to="/register"
                className="btn-primary text-lg px-8 py-4"
              >
                Get Started Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About the Creator Section */}
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card p-8 md:p-10 rounded-[28px] border border-surface-200 dark:border-surface-800 shadow-sm relative overflow-hidden">
            <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-primary-500/5 dark:bg-primary-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-3xl pointer-events-none" />
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Creator details card */}
              <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left md:border-r md:border-surface-200 md:dark:border-surface-800 md:pr-8">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-500 dark:text-secondary-400 block mb-2">About the Creator</span>
                <h3 className="text-2xl font-black text-surface-900 dark:text-white leading-tight">Rubahan P</h3>
                <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 mt-1">B.E. Electronics & Communication Engineering</p>
                <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5 font-medium">V.S.B Engineering College</p>
                <p className="text-[11px] text-surface-400 dark:text-surface-500 font-bold mt-1">Palani, Tamil Nadu</p>
                
                <div className="mt-6 pt-4 border-t border-surface-150 dark:border-surface-850 w-full flex flex-col items-center md:items-start">
                  <p className="text-[10px] font-black text-gradient-gold uppercase tracking-widest leading-none mb-1.5 font-mono">Mission</p>
                  <p className="text-xs italic text-surface-500 dark:text-surface-300 font-semibold leading-relaxed">
                    "Building the Future of Educational Intelligence."
                  </p>
                </div>
              </div>
              
              {/* Initiative Description */}
              <div className="md:col-span-7 space-y-4">
                <p className="text-sm text-surface-600 dark:text-white/80 leading-relaxed font-semibold">
                  CampusConnect is an independent educational technology initiative designed and developed by Rubahan P.
                </p>
                <p className="text-sm text-surface-500 dark:text-white/70 leading-relaxed font-medium">
                  As an Electronics and Communication Engineering student at V.S.B Engineering College, the vision behind CampusConnect is to transform traditional campus management systems into intelligent, student-centric digital experiences.
                </p>
                <p className="text-sm text-surface-500 dark:text-white/70 leading-relaxed font-medium">
                  By combining modern SaaS design principles, educational intelligence, analytics, and AI-powered insights, CampusConnect aims to become the digital brain of modern campuses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-surface-200 dark:border-surface-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="VSB Logo" className="w-6 h-6 object-contain rounded bg-white p-0.5" />
            <span className="font-semibold text-gradient-gold">V.S.B Engineering College Campus Portal</span>
          </div>
          <p className="text-sm text-surface-400">
            © 2026 V.S.B Engineering College. Campus Portal.
          </p>
        </div>
      </footer>
    </div>
  );
}
