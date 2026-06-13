import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { 
  Menu, X, Search, LayoutDashboard, Users, GraduationCap, 
  Building2, BookOpen, ClipboardList, CalendarCheck, FileText, 
  Megaphone, BarChart3, TrendingUp, Award, Bot, Bell, UserCircle, 
  MoreHorizontal, Sparkles
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import CommandPalette from './CommandPalette';

export default function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [dynamicMetric, setDynamicMetric] = useState<{ label: string; value: string | number } | null>(null);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const { isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll listener to activate the sticky context header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen to dynamic metric state updates from child routes
  useEffect(() => {
    const handleMetricUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setDynamicMetric({
          label: customEvent.detail.label,
          value: customEvent.detail.value
        });
      }
    };
    window.addEventListener('cc-metric-update', handleMetricUpdate);
    return () => window.removeEventListener('cc-metric-update', handleMetricUpdate);
  }, []);

  // Listen for Ctrl+K shortcut to toggle command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 2;
    const y = (clientY / window.innerHeight - 0.5) * 2;
    setMousePos({ x, y });
  };

  const getPageName = () => {
    const path = location.pathname;
    if (path === '/admin') return 'Dashboard';
    if (path === '/admin/students') return 'Manage Students';
    if (path === '/admin/faculty') return 'Manage Faculty';
    if (path === '/admin/departments') return 'Manage Departments';
    if (path === '/admin/courses') return 'Manage Courses';
    if (path === '/admin/enrollments') return 'Manage Enrollments';
    if (path === '/admin/attendance') return 'View Attendance';
    if (path === '/admin/marks') return 'View Marks';
    if (path === '/admin/announcements') return 'Manage Announcements';
    if (path === '/admin/analytics') return 'Analytics';

    if (path === '/faculty') return 'Console';
    if (path === '/faculty/courses') return 'My Courses';
    if (path === '/faculty/attendance') return 'Manage Attendance';
    if (path === '/faculty/marks') return 'Upload Marks';
    if (path === '/faculty/performance') return 'Performance';
    if (path === '/faculty/announcements') return 'Announcements';

    if (path === '/student') return 'Console';
    if (path === '/student/profile') return 'My Profile';
    if (path === '/student/courses') return 'Enrolled Courses';
    if (path === '/student/attendance') return 'My Attendance';
    if (path === '/student/marks') return 'Marks & Grades';
    if (path === '/student/gpa') return 'GPA Calculator';
    if (path === '/student/progress') return 'Academic Progress';
    if (path === '/student/ai-tools') return 'AI Cognitive Tools';
    if (path === '/student/announcements') return 'Campus Announcements';

    return 'CampusConnect';
  };

  // Mobile Bottom Navigation tabs configuration
  const getMobileTabs = () => {
    const role = user?.role;
    if (role === 'Admin') {
      return [
        { path: '/admin', icon: LayoutDashboard, label: 'Home' },
        { path: '/admin/students', icon: Users, label: 'Students' },
        { path: '/admin/faculty', icon: GraduationCap, label: 'Faculty' },
        { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
      ];
    } else if (role === 'Faculty') {
      return [
        { path: '/faculty', icon: LayoutDashboard, label: 'Home' },
        { path: '/faculty/courses', icon: BookOpen, label: 'Courses' },
        { path: '/faculty/attendance', icon: CalendarCheck, label: 'Attendance' },
        { path: '/faculty/marks', icon: FileText, label: 'Marks' },
      ];
    } else {
      return [
        { path: '/student', icon: LayoutDashboard, label: 'Home' },
        { path: '/student/profile', icon: UserCircle, label: 'Profile' },
        { path: '/student/attendance', icon: CalendarCheck, label: 'Presence' },
        { path: '/student/gpa', icon: Award, label: 'GPA' },
      ];
    }
  };

  const getMobileDrawerLinks = () => {
    const role = user?.role;
    if (role === 'Admin') {
      return [
        { path: '/admin/departments', icon: Building2, label: 'Departments' },
        { path: '/admin/courses', icon: BookOpen, label: 'Courses' },
        { path: '/admin/enrollments', icon: ClipboardList, label: 'Enrollments' },
        { path: '/admin/attendance', icon: CalendarCheck, label: 'Attendance' },
        { path: '/admin/marks', icon: FileText, label: 'Marks Ledger' },
        { path: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
      ];
    } else if (role === 'Faculty') {
      return [
        { path: '/faculty/performance', icon: TrendingUp, label: 'Performance' },
        { path: '/faculty/announcements', icon: Megaphone, label: 'Announcements' },
      ];
    } else {
      return [
        { path: '/student/courses', icon: BookOpen, label: 'Enrolled Courses' },
        { path: '/student/marks', icon: FileText, label: 'Marks & Grades' },
        { path: '/student/progress', icon: TrendingUp, label: 'Progress Curve' },
        { path: '/student/ai-tools', icon: Bot, label: 'AI Tools' },
        { path: '/student/announcements', icon: Bell, label: 'Notifications' },
      ];
    }
  };

  const mobileTabs = getMobileTabs();
  const mobileDrawerLinks = getMobileDrawerLinks();

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-transparent relative overflow-x-hidden transition-colors duration-300 z-10"
    >
      {/* Dynamic Morphing Premium Glow Canvas */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500 opacity-[0.05] blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-500 opacity-[0.04] blur-[130px]" />
      </div>

      {/* Floating Sticky Context Header */}
      <AnimatePresence>
        {isScrolled && (
          <motion.div
            initial={{ y: -70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -70, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`sticky-context-header fixed top-4 z-45 h-14 flex items-center justify-between px-6 shadow-md border 
              bg-white/85 dark:bg-[#121826]/85 border-slate-200/50 dark:border-slate-800/80 rounded-2xl
              left-4 right-4 
              ${isCollapsed ? 'lg:left-[112px] lg:right-6' : 'lg:left-[312px] lg:right-8'}
            `}
          >
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="VSB Logo" className="w-5 h-5 object-contain" />
              <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">CampusConnect</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-sm font-extrabold text-slate-800 dark:text-white tracking-tight">{getPageName()}</span>
            </div>

            {dynamicMetric && (
              <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-blue-950/20 dark:to-cyan-950/20 px-3.5 py-1.5 rounded-full border border-blue-100/40 dark:border-blue-900/30">
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{dynamicMetric.label}:</span>
                <span className="text-xs font-black text-blue-600 dark:text-blue-400">{dynamicMetric.value}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar — desktop only */}
      <div className="hidden lg:block">
        <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </div>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 min-h-screen
          ${isCollapsed ? 'lg:ml-[120px]' : 'lg:ml-[320px]'}
          p-4 md:p-6 lg:p-8 z-10 relative flex flex-col gap-6 pb-24 lg:pb-8`}
      >
        {/* Top Navbar */}
        <header className="top-navbar px-6 py-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="VSB Logo" className="w-7 h-7 object-contain rounded-md bg-white p-0.5" />
              <div className="flex flex-col leading-none">
                <span className="text-xs font-black tracking-wide text-gradient-gold uppercase">V.S.B Engineering College</span>
                <span className="text-[8px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">Campus Portal</span>
              </div>
            </div>
          </div>

          {/* Spotlight-style Search Input Trigger */}
          <button 
            onClick={() => setIsPaletteOpen(true)}
            className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-50 dark:bg-[#0D121F] border border-slate-100 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-900 w-80 text-left text-slate-400 text-xs transition-all duration-200 cursor-pointer shadow-sm"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="flex-1 select-none font-medium">Search or ask Campus AI...</span>
            <span className="text-[9px] font-bold bg-slate-200/65 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 font-mono tracking-tighter shrink-0">Ctrl+K</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-850 dark:text-white leading-tight">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.username}
              </p>
              <p className="text-[9px] text-slate-500 dark:text-slate-450 font-semibold uppercase tracking-wider">{user?.role}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-650 flex items-center justify-center text-white font-semibold text-xs shadow-md">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        {/* Main Giant Glass Panel Container */}
        <div className="dashboard-container flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Global Command Palette search engine */}
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />

      {/* Floating Bottom Navigation (Mobile Only) */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-40 bg-white/90 dark:bg-[#121826]/90 backdrop-blur-md rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800/80 p-2 flex justify-around items-center">
        {mobileTabs.map(t => {
          const isActive = location.pathname === t.path;
          return (
            <button
              key={t.path}
              onClick={() => {
                setShowMobileDrawer(false);
                navigate(t.path);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold' 
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-655 dark:hover:text-slate-350'
              }`}
            >
              <t.icon className="w-5 h-5" />
              <span className="text-[9px] mt-1 font-bold">{t.label}</span>
            </button>
          );
        })}
        {/* More Tab */}
        <button
          onClick={() => setShowMobileDrawer(true)}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
            showMobileDrawer 
              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-655 dark:hover:text-slate-350'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[9px] mt-1 font-bold">More</span>
        </button>
      </div>

      {/* Mobile Drawer Sheet overlay */}
      <AnimatePresence>
        {showMobileDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black z-45"
              onClick={() => setShowMobileDrawer(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-[#121826] border-t border-slate-100 dark:border-slate-800/80 rounded-t-[32px] p-6 shadow-2xl max-h-[75vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-black text-slate-855 dark:text-white tracking-tight">Portal Menu</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">CampusConnect Navigation Console</p>
                </div>
                <button 
                  onClick={() => setShowMobileDrawer(false)}
                  className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 hover:bg-slate-100 text-slate-450 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-8">
                {mobileDrawerLinks.map(link => {
                  const isActive = location.pathname === link.path;
                  return (
                    <button
                      key={link.path}
                      onClick={() => {
                        setShowMobileDrawer(false);
                        navigate(link.path);
                      }}
                      className={`flex items-center gap-3 p-4.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isActive 
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/50 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 font-bold' 
                          : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-100/50 dark:border-slate-850/60 text-slate-655 dark:text-slate-400 font-semibold hover:bg-slate-100'
                      }`}
                    >
                      <link.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-blue-500' : 'text-slate-400'}`} />
                      <span className="text-xs truncate">{link.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// Compact ChevronRight helper used in the sticky header breadcrumb
function ChevronRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      width="24" 
      height="24" 
      stroke="currentColor" 
      strokeWidth="2" 
      fill="none" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
  );
}
