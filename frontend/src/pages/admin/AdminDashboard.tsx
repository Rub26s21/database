import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { 
  Users, GraduationCap, Building2, BookOpen, BarChart3, TrendingUp, 
  Calendar, Award, Bell, CheckCircle, AlertTriangle, ArrowUpRight, 
  ArrowDownRight, Activity, Clock, ShieldAlert, Sparkles, ChevronRight, Check,
  CloudSun, FileText, Briefcase, Trophy, Zap, MessageSquare, Flame, Settings,
  Download, Upload
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import ImportStudentsModal from '../../components/ImportStudentsModal';

interface DashboardData {
  studentCount: number; 
  facultyCount: number; 
  departmentCount: number;
  courseCount: number; 
  enrollmentCount: number; 
  attendanceRate: number; 
  averageGpa: number;
}

interface Analytics {
  departmentStudents: { department: string; count: number }[];
  gpaDistribution: { range: string; count: number }[];
  topStudents: { studentId: number; name: string; department: string; gpa: number }[];
  attendanceByCourse: { course: string; total: number; present: number; rate: number }[];
}

const COLORS = ['#4F8CFF', '#6EE7FF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const copilotQAs: Record<string, string> = {
  "Show attendance trends": "Attendance is showing a strong upward trend of +4.2% week-over-week. ECE leads the campus at 95.2%, while Mechanical shows a slight dip of 1.2% in Friday sessions.",
  "Which students need support?": "Three students have fallen below the 75% attendance threshold: Alex M. (CSE - 72%), Sarah J. (ECE - 74%), and Rubahan P. (IT - 71%). Automated alerts have been generated.",
  "Generate academic summary": "Overall campus success score is 92/100. Average GPA has improved from 3.75 to 3.92. Course completion rates are ahead of schedule at 85% with low dropout rates.",
  "Show top departments": "Rank #1: ECE (Success Index: 94). Rank #2: CSE (Success Index: 88). Rank #3: IT (Success Index: 82). ECE leads in overall engagement growth this week.",
  "Display pending approvals": "Five pending approvals: 3 course syllabus updates (CSE Dept), 1 faculty leave request (EEE Dept), and 1 laboratory hardware procurement request (ECE Dept)."
};

// Animated Skeleton Loader Placeholder component to keep layout stable during fetch
const SkeletonLoader = ({ type = 'dashboard' }: { type?: 'dashboard' | 'list' | 'table' }) => {
  if (type === 'dashboard') {
    return (
      <div className="space-y-8 max-w-7xl mx-auto p-4 md:p-8 animate-pulse select-none">
        <div className="flex justify-between items-center gap-4">
          <div className="space-y-3">
            <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-4 w-80 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
          <div className="h-12 w-40 bg-slate-200 dark:bg-slate-800 rounded-xl hidden md:block" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mt-8">
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-8 animate-pulse select-none">
      <div className="space-y-2">
        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md" />
        <div className="h-10 w-72 bg-slate-200 dark:bg-slate-800 rounded-lg" />
      </div>
      <div className="bg-slate-200 dark:bg-slate-800 rounded-[32px] h-[400px] w-full mt-8" />
    </div>
  );
};

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0 });
  const [isImportOpen, setIsImportOpen] = useState(false);
  
  // Custom states for living experience
  const [scheduleMode, setScheduleMode] = useState<string>('Normal'); // Normal, Exam, Holiday
  const [hoveredRing, setHoveredRing] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [fabOpen, setFabOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Copilot simulated thinking state
  const [copilotAnswer, setCopilotAnswer] = useState<string>('Select an action question below to interact with the Campus AI Copilot.');
  const [copilotQuery, setCopilotQuery] = useState<string>('');
  const [isCopilotTyping, setIsCopilotTyping] = useState<boolean>(false);

  useEffect(() => {
    loadData();
    const handleImported = () => loadData();
    window.addEventListener('cc-students-imported', handleImported);
    return () => window.removeEventListener('cc-students-imported', handleImported);
  }, []);

  const loadData = async () => {
    try {
      const [dashRes, analyticsRes] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/analytics'),
      ]);
      setData(dashRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data) {
      const calculatedScore = Math.round((data.attendanceRate * 0.4) + ((data.averageGpa / 4.0) * 100 * 0.6));
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Success Score', value: `${calculatedScore}%` }
      }));
    }
  }, [data]);

  const getGreeting = () => {
    if (scheduleMode === 'Exam') return "Examination Week Active 📚";
    if (scheduleMode === 'Holiday') return "Holiday Schedule Active 🎉";
    
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good Morning 👋";
    if (hour >= 12 && hour < 18) return "Good Afternoon ☀️";
    return "Good Evening 🌙";
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlightPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleCopilotQuery = (query: string) => {
    setCopilotQuery(query);
    setIsCopilotTyping(true);
    
    const stages = [
      "Analyzing Attendance Patterns...",
      "Reviewing Academic Performance...",
      "Checking Historical Trends...",
      "Generating Insights..."
    ];
    
    let currentStage = 0;
    setCopilotAnswer(stages[0]);
    
    const stageInterval = setInterval(() => {
      currentStage++;
      if (currentStage < stages.length) {
        setCopilotAnswer(stages[currentStage]);
      } else {
        clearInterval(stageInterval);
        setCopilotAnswer(copilotQAs[query] || 'I am processing your query...');
        setIsCopilotTyping(false);
      }
    }, 450);
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 4500);
  };

  // Autoplay achievement carousel slideshow
  const spotlightStudent = analytics?.topStudents?.[0] || {
    name: "Rubahan P",
    department: "ECE Department",
    gpa: 9.1
  };

  const achievementSlides = [
    { title: "Top Student of the Week", value: `${spotlightStudent.name} (${spotlightStudent.gpa.toFixed(2)} GPA)`, desc: "Earned highest grades in semester assessments and published an outstanding academic research framework." },
    { title: "Best Department", value: "ECE Department", desc: "Leads with a department success score index of 94% and highest overall attendance rate." },
    { title: "Highest Attendance", value: "CSE Department (96.5%)", desc: "Maximum student hours recorded with minimal unexcused session absences." },
    { title: "Most Improved Department", value: "Mechanical Department (+12%)", desc: "Significant rise in classroom engagement and lab exercise attendance records." }
  ];

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % achievementSlides.length);
    }, 4500);
    return () => clearInterval(slideInterval);
  }, [achievementSlides.length]);

  const totalStudents = data?.studentCount || 8;
  const totalFaculty = data?.facultyCount || 12;
  const runningClasses = data?.courseCount || 7;
  const approvalsPending = 5;
  const announcementsPublished = 3;
  const newEnrollments = data?.enrollmentCount || 12;
  const attendanceRate = data?.attendanceRate || 79.4;
  const activeStudents = Math.round(totalStudents * (attendanceRate / 100));

  // Department race leader data
  const deptRaceData = [
    { name: 'ECE', percentage: 94, attendance: 95.2, shift: 'up' },
    { name: 'CSE', percentage: 88, attendance: 93.5, shift: 'down' },
    { name: 'IT', percentage: 82, attendance: 91.0, shift: 'none' },
    { name: 'EEE', percentage: 72, attendance: 88.6, shift: 'none' },
  ];

  // Campus status grid nodes
  const statusGridItems = [
    { name: "Library Status", status: "Healthy", color: "bg-emerald-500", desc: "Digital systems nominal" },
    { name: "Laboratory Status", status: "Healthy", color: "bg-emerald-500", desc: "Equipment ready" },
    { name: "Department Status", status: "Healthy", color: "bg-emerald-500", desc: "All classes online" },
    { name: "Examination Status", status: "Attention", color: "bg-amber-500", desc: "Seating plans pending" },
    { name: "Placement Cell", status: "Healthy", color: "bg-emerald-500", desc: "Drive sync in progress" },
    { name: "Events Status", status: "Healthy", color: "bg-emerald-500", desc: "Symposium setup complete" }
  ];

  if (loading) return <SkeletonLoader type="dashboard" />;

  return (
    <div className="page-container space-y-8 pb-20 select-none animate-fade-in relative max-w-7xl mx-auto p-4 md:p-8">
      
      {/* Dynamic Confetti Burst overlay for major achievements */}
      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {Array.from({ length: 80 }).map((_, i) => {
              const color = ['#4F8CFF', '#6EE7FF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][i % 6];
              const left = Math.random() * 100; // %
              const delay = Math.random() * 1.5; // s
              const duration = Math.random() * 2.5 + 2; // s
              const size = Math.random() * 8 + 6; // px
              return (
                <motion.div
                  key={i}
                  initial={{ top: -20, left: `${left}%`, rotate: 0, opacity: 1 }}
                  animate={{ top: '105vh', rotate: Math.random() * 360 + 360, opacity: 0 }}
                  transition={{ duration, delay, ease: "easeOut" }}
                  className="absolute rounded-full"
                  style={{ width: size, height: size, backgroundColor: color }}
                />
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Center (FAB) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 select-none">
        <AnimatePresence>
          {fabOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.9 }}
              className="bg-white dark:bg-[#121826] p-3 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col gap-1 w-48 text-left"
            >
              <button 
                type="button" 
                onClick={() => { setFabOpen(false); handleCopilotQuery("Generate academic summary"); }} 
                className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors text-left flex items-center gap-2 cursor-pointer"
              >
                <span>✨</span> Ask AI
              </button>
              <button 
                type="button" 
                onClick={() => { setFabOpen(false); setIsImportOpen(true); }} 
                className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors text-left flex items-center gap-2 cursor-pointer"
              >
                <span>📥</span> Bulk Import Students
              </button>
              <button 
                type="button" 
                onClick={() => { setFabOpen(false); triggerConfetti(); toast.success('Milestone celebration triggered!'); }} 
                className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors text-left flex items-center gap-2 cursor-pointer"
              >
                <span>🎉</span> Simulate Celebration
              </button>
              <button 
                type="button" 
                onClick={() => { setFabOpen(false); toast.success('Report generation started!'); }} 
                className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors text-left flex items-center gap-2 cursor-pointer"
              >
                <span>📊</span> Generate Report
              </button>
              <button 
                type="button" 
                onClick={() => { setFabOpen(false); toast.success('Announcement draft created!'); }} 
                className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors text-left flex items-center gap-2 cursor-pointer"
              >
                <span>📢</span> Create Announcement
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setFabOpen(!fabOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] text-white flex items-center justify-center shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <Activity className={`w-6 h-6 transition-transform duration-300 ${fabOpen ? 'rotate-45' : ''}`} />
        </button>
      </div>

      {/* ================================================= */
      /* SECTION 1: WELCOME EXPERIENCE & DYNAMIC GREETING */
      /* ================================================= */}
      <div 
        onMouseMove={handleMouseMove}
        style={{
          background: `radial-gradient(350px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(79, 140, 255, 0.05), transparent 80%)`
        }}
        className="flex items-center justify-between gap-4 bg-white dark:bg-[#121826] rounded-[32px] px-6 py-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100/60 dark:border-slate-800/40 relative overflow-hidden"
      >
        {/* LEFT: Greeting text */}
        <div className="flex flex-col gap-0.5 relative z-10 min-w-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 truncate">
              CampusConnect • EIOS
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">
            {getGreeting()}
          </h1>
          <p className="text-xs font-semibold text-primary-500 dark:text-primary-400 truncate">
            The Digital Brain of Modern Campuses
          </p>
        </div>

        {/* RIGHT: Controls row */}
        <div className="flex items-center gap-3 relative z-10 shrink-0">
          {/* Schedule Mode Switcher */}
          <div className="flex gap-1 bg-slate-50 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-100 dark:border-slate-800/40 select-none">
            <button 
              type="button"
              onClick={() => setScheduleMode('Normal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${scheduleMode === 'Normal' ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Normal
            </button>
            <button 
              type="button"
              onClick={() => setScheduleMode('Exam')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${scheduleMode === 'Exam' ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Exams 📚
            </button>
            <button 
              type="button"
              onClick={() => setScheduleMode('Holiday')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${scheduleMode === 'Holiday' ? 'bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Holiday 🎉
            </button>
          </div>

          <button 
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="h-9 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Roster
          </button>

          {/* Campus Mood Pill */}
          <div className="flex items-center gap-2.5 bg-emerald-50/60 dark:bg-emerald-950/20 px-4 py-2.5 rounded-2xl border border-emerald-100/50 dark:border-emerald-900/30 shrink-0">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-sm shadow-sm">
              😊
            </div>
            <div className="hidden xl:block">
              <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none">Campus Mood</span>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 leading-tight">Excellent</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */
      /* SECTION 1.5: TODAY'S AI DAILY BRIEFING            */
      /* ================================================= */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-indigo-50/40 via-blue-50/30 to-purple-50/20 dark:from-indigo-950/10 dark:via-[#121826] dark:to-purple-950/10 rounded-[32px] p-6 border border-slate-100 dark:border-slate-800/40 shadow-sm relative overflow-hidden"
      >
        <div className="absolute top-4 right-4 text-indigo-500">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div className="max-w-3xl space-y-2">
          <span className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block leading-none">AI Briefing Center</span>
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 tracking-tight">Today's AI Briefing</h3>
          <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium space-y-1.5">
            <p>✨ Campus attendance rate is currently sitting at <strong className="text-slate-800 dark:text-white">{attendanceRate}%</strong>.</p>
            <p>📈 ECE department continues to lead academic performance indexes across classrooms.</p>
            <p>⚠️ Three approvals require director attention. Two student files may require immediate academic support.</p>
            <p>✅ No critical campus system alerts or operational issues detected today.</p>
          </div>
        </div>
      </motion.div>

      {/* ================================================= */
      /* SECTION 2: TODAY AT A GLANCE (Bento Grid)         */
      /* ================================================= */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">

          {/* Students Present */}
          <div className="bg-white dark:bg-[#121826] px-4 py-4 rounded-2xl border border-slate-100 dark:border-slate-800/40 group hover:shadow-md transition-all duration-300 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-500 shrink-0">
                <Users className="w-4.5 h-4.5" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 whitespace-nowrap">
                Live
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none mb-1">Students Present</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">{activeStudents}<span className="text-sm font-semibold text-slate-400"> / {totalStudents}</span></span>
            </div>
          </div>

          {/* Faculty Active */}
          <div className="bg-white dark:bg-[#121826] px-4 py-4 rounded-2xl border border-slate-100 dark:border-slate-800/40 group hover:shadow-md transition-all duration-300 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/40 flex items-center justify-center text-violet-500 shrink-0">
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 whitespace-nowrap">
                Full Duty
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none mb-1">Faculty Active</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">{totalFaculty}<span className="text-sm font-semibold text-slate-400"> Online</span></span>
            </div>
          </div>

          {/* Classes Running */}
          <div className="bg-white dark:bg-[#121826] px-4 py-4 rounded-2xl border border-slate-100 dark:border-slate-800/40 group hover:shadow-md transition-all duration-300 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-500 shrink-0">
                <BookOpen className="w-4.5 h-4.5" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 whitespace-nowrap">
                Online
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none mb-1">Classes Running</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">{runningClasses}<span className="text-sm font-semibold text-slate-400"> Rooms</span></span>
            </div>
          </div>

          {/* Announcements */}
          <div className="bg-white dark:bg-[#121826] px-4 py-4 rounded-2xl border border-slate-100 dark:border-slate-800/40 group hover:shadow-md transition-all duration-300 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 shrink-0">
                <Bell className="w-4.5 h-4.5" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 animate-pulse whitespace-nowrap">
                New
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none mb-1">Announcements</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">{announcementsPublished}<span className="text-sm font-semibold text-slate-400"> Today</span></span>
            </div>
          </div>

          {/* Approvals Pending */}
          <div className="bg-white dark:bg-[#121826] px-4 py-4 rounded-2xl border border-rose-100/60 dark:border-rose-900/30 group hover:shadow-md transition-all duration-300 flex flex-col gap-3 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-500 shrink-0">
                <ShieldAlert className="w-4.5 h-4.5" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 whitespace-nowrap">
                Action Req.
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block leading-none mb-1">Approvals Pending</span>
              <span className="text-xl font-black text-rose-600 dark:text-rose-400">{approvalsPending}<span className="text-sm font-semibold text-rose-400"> Actions</span></span>
            </div>
          </div>

        </div>
      </motion.div>

      {/* Main OS Command layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Alerts, Rings, Twin status, heatmap and achievements */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* ================================================= */
          /* SECTION 3: NEEDS YOUR ATTENTION                   */
          /* ================================================= */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-rose-50/30 dark:bg-rose-950/10 rounded-[32px] p-6 border border-rose-100/40 dark:border-rose-900/20 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">Needs Your Attention</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="p-4 rounded-2xl bg-white dark:bg-[#121826] border border-rose-100/60 dark:border-rose-900/20 flex gap-3 items-center hover:scale-[1.01] transition-transform duration-250 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-500 font-bold text-sm">3</div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Students below attendance threshold</div>
                  <div className="text-[10px] text-slate-400">Mechanical Dept • Trigger alerts</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#121826] border border-rose-100/60 dark:border-rose-900/20 flex gap-3 items-center hover:scale-[1.01] transition-transform duration-250 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-500 font-bold text-sm">2</div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Departments showing attendance decline</div>
                  <div className="text-[10px] text-slate-400">Mechanical and EEE departments</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#121826] border border-rose-100/60 dark:border-rose-900/20 flex gap-3 items-center hover:scale-[1.01] transition-transform duration-250 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-500 font-bold text-sm">5</div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Pending Director Approvals</div>
                  <div className="text-[10px] text-slate-400">Requires academic credentials check</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#121826] border border-rose-100/60 dark:border-rose-900/20 flex gap-3 items-center hover:scale-[1.01] transition-transform duration-250 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-500 font-bold text-sm">1</div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Semester exam cutoff date</div>
                  <div className="text-[10px] text-slate-400">Deadline registration cutoff</div>
                </div>
              </div>

            </div>
          </motion.div>

          {/* ================================================= */
          /* SECTION 4: CAMPUS SUCCESS SCORE & INTERACTIVE RINGS*/
          /* ================================================= */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/40 shadow-[0_12px_40px_rgba(15,23,42,0.03)] flex flex-col md:flex-row items-center gap-8"
          >
            
            {/* Interactive Concentric Rings visual */}
            <div className="relative w-[190px] h-[190px] flex items-center justify-center shrink-0 select-none">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                {/* 1. Attendance (Cyan) */}
                <circle cx="18" cy="18" r="16.5" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="1.5" />
                <circle 
                  cx="18" cy="18" r="16.5" fill="none" stroke="#06B6D4" 
                  strokeWidth={hoveredRing === 'attendance' ? 2.5 : 1.8} 
                  strokeDasharray="94 100" strokeLinecap="round" 
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRing('attendance')}
                  onMouseLeave={() => setHoveredRing(null)}
                />
                
                {/* 2. Performance (Blue) */}
                <circle cx="18" cy="18" r="14.2" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="1.8" opacity="0.8" />
                <circle 
                  cx="18" cy="18" r="14.2" fill="none" stroke="#4F8CFF" 
                  strokeWidth={hoveredRing === 'performance' ? 2.8 : 2} 
                  strokeDasharray="88 100" strokeLinecap="round" 
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRing('performance')}
                  onMouseLeave={() => setHoveredRing(null)}
                />

                {/* 3. Engagement (Orange) */}
                <circle cx="18" cy="18" r="11.9" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="2" opacity="0.6" />
                <circle 
                  cx="18" cy="18" r="11.9" fill="none" stroke="#F59E0B" 
                  strokeWidth={hoveredRing === 'engagement' ? 3 : 2.2} 
                  strokeDasharray="92 100" strokeLinecap="round" 
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRing('engagement')}
                  onMouseLeave={() => setHoveredRing(null)}
                />

                {/* 4. Course Completion (Emerald) */}
                <circle cx="18" cy="18" r="9.6" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="2.2" opacity="0.4" />
                <circle 
                  cx="18" cy="18" r="9.6" fill="none" stroke="#10B981" 
                  strokeWidth={hoveredRing === 'completion' ? 3.2 : 2.4} 
                  strokeDasharray="85 100" strokeLinecap="round" 
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRing('completion')}
                  onMouseLeave={() => setHoveredRing(null)}
                />

                {/* 5. Participation (Purple) */}
                <circle cx="18" cy="18" r="7.3" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="2.4" opacity="0.3" />
                <circle 
                  cx="18" cy="18" r="7.3" fill="none" stroke="#8B5CF6" 
                  strokeWidth={hoveredRing === 'participation' ? 3.4 : 2.6} 
                  strokeDasharray="90 100" strokeLinecap="round" 
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRing('participation')}
                  onMouseLeave={() => setHoveredRing(null)}
                />
              </svg>
              
              {/* Dynamic Center Score details on hover */}
              <div className="absolute flex flex-col items-center justify-center text-center p-2">
                {hoveredRing ? (
                  <>
                    <span className="text-xl font-black text-[#4F8CFF] dark:text-[#6EE7FF] leading-none">
                      {hoveredRing === 'attendance' ? '94%' :
                       hoveredRing === 'performance' ? '88%' :
                       hoveredRing === 'engagement' ? '92%' :
                       hoveredRing === 'completion' ? '85%' : '90%'}
                    </span>
                    <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">
                      {hoveredRing}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">92</span>
                    <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none">SUCCESS</span>
                  </>
                )}
              </div>
            </div>

            {/* Explanation index */}
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Campus Success Index</h3>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                  Hover individual rings to display stats • Educational KPI Score
                </span>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div 
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-default ${hoveredRing === 'attendance' ? 'bg-slate-50 dark:bg-slate-900 scale-102' : ''}`}
                  onMouseEnter={() => setHoveredRing('attendance')}
                  onMouseLeave={() => setHoveredRing(null)}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold leading-none">Attendance</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">94%</span>
                  </div>
                </div>

                <div 
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-default ${hoveredRing === 'performance' ? 'bg-slate-50 dark:bg-slate-900 scale-102' : ''}`}
                  onMouseEnter={() => setHoveredRing('performance')}
                  onMouseLeave={() => setHoveredRing(null)}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#4F8CFF]" />
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold leading-none">Performance</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">88%</span>
                  </div>
                </div>

                <div 
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-default ${hoveredRing === 'engagement' ? 'bg-slate-50 dark:bg-slate-900 scale-102' : ''}`}
                  onMouseEnter={() => setHoveredRing('engagement')}
                  onMouseLeave={() => setHoveredRing(null)}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold leading-none">Engagement</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">92%</span>
                  </div>
                </div>

                <div 
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-default ${hoveredRing === 'completion' ? 'bg-slate-50 dark:bg-slate-900 scale-102' : ''}`}
                  onMouseEnter={() => setHoveredRing('completion')}
                  onMouseLeave={() => setHoveredRing(null)}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold leading-none">Completion</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">85%</span>
                  </div>
                </div>

                <div 
                  className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-default ${hoveredRing === 'participation' ? 'bg-slate-50 dark:bg-slate-900 scale-102' : ''}`}
                  onMouseEnter={() => setHoveredRing('participation')}
                  onMouseLeave={() => setHoveredRing(null)}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]" />
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold leading-none">Participation</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">90%</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ================================================= */
          /* SECTION 5: CAMPUS ORBIT (ELEGANT FLOAT NODES)      */
          /* ================================================= */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)] flex flex-col items-center justify-center relative min-h-[360px] overflow-hidden"
          >
            <div className="absolute top-4 left-4">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Operational Heartbeat</span>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-200">Campus Orbit</h3>
            </div>

            {/* Orbit Track Area with subtle drift */}
            <div className="relative w-72 h-72 flex items-center justify-center mt-6 select-none">
              
              {/* Center Hub Card */}
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-[#4F8CFF] to-[#6EE7FF] shadow-lg shadow-blue-500/15 flex flex-col items-center justify-center text-white z-20 hover:scale-102 transition-transform duration-300">
                <span className="text-3xl font-black tracking-tight">92%</span>
                <span className="text-[8px] font-extrabold uppercase tracking-widest leading-none mt-1 text-blue-50">Success Rate</span>
              </div>

              {/* Symmetrically arranged satellite nodes with subtle out-of-phase floating animations */}
              
              {/* 1. Students (Top, 0deg) */}
              <motion.div 
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                className="absolute top-0 w-14 h-14 rounded-2xl bg-white dark:bg-[#1C2434] shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center z-10"
              >
                <Users className="w-4 h-4 text-blue-500" />
                <span className="text-[8px] font-extrabold text-slate-600 dark:text-slate-400 mt-1">Students</span>
              </motion.div>

              {/* 2. Faculty (Top Right, 72deg) */}
              <motion.div 
                animate={{ y: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="absolute top-[22%] right-2 w-14 h-14 rounded-2xl bg-white dark:bg-[#1C2434] shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center z-10"
              >
                <GraduationCap className="w-4 h-4 text-purple-500" />
                <span className="text-[8px] font-extrabold text-slate-600 dark:text-slate-400 mt-1">Faculty</span>
              </motion.div>

              {/* 3. Departments (Bottom Right, 144deg) */}
              <motion.div 
                animate={{ y: [0, -3, 0] }}
                transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}
                className="absolute bottom-[10%] right-10 w-14 h-14 rounded-2xl bg-white dark:bg-[#1C2434] shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center z-10"
              >
                <Building2 className="w-4 h-4 text-amber-500" />
                <span className="text-[8px] font-extrabold text-slate-600 dark:text-slate-400 mt-1">Depts</span>
              </motion.div>

              {/* 4. Courses (Bottom Left, 216deg) */}
              <motion.div 
                animate={{ y: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
                className="absolute bottom-[10%] left-10 w-14 h-14 rounded-2xl bg-white dark:bg-[#1C2434] shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center z-10"
              >
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <span className="text-[8px] font-extrabold text-slate-600 dark:text-slate-400 mt-1">Courses</span>
              </motion.div>

              {/* 5. Attendance (Top Left, 288deg) */}
              <motion.div 
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 6.5, ease: "easeInOut" }}
                className="absolute top-[22%] left-2 w-14 h-14 rounded-2xl bg-white dark:bg-[#1C2434] shadow-[0_8px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center z-10"
              >
                <Calendar className="w-4 h-4 text-[#F59E0B]" />
                <span className="text-[8px] font-extrabold text-slate-600 dark:text-slate-400 mt-1">Attendance</span>
              </motion.div>

            </div>
          </motion.div>

          {/* ================================================= */
          /* SECTION 6: CAMPUS STATUS GRID                    */
          /* ================================================= */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <span className="text-lg">📊</span>
                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Campus Status Grid</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Operational State</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {statusGridItems.map((item) => (
                <div key={item.name} className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100/50 dark:border-slate-800/40 flex flex-col justify-between hover:border-slate-200 dark:hover:border-slate-800 transition-colors duration-200">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300">{item.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${item.color} animate-pulse`} />
                      <span className="text-[9px] font-bold text-slate-400">{item.status}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-3">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ================================================= */
          /* SECTION 10: CAMPUS HEATMAP                        */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <span className="text-lg">🗺️</span>
                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Campus Heatmap</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Health Ratings</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/50 pb-2">
                    <th className="text-left font-bold text-slate-400 dark:text-slate-500 pb-2 text-[10px] uppercase">Department</th>
                    <th className="text-center font-bold text-slate-400 dark:text-slate-500 pb-2 text-[10px] uppercase">Attendance</th>
                    <th className="text-center font-bold text-slate-400 dark:text-slate-500 pb-2 text-[10px] uppercase">Performance</th>
                    <th className="text-center font-bold text-slate-400 dark:text-slate-500 pb-2 text-[10px] uppercase">Participation</th>
                    <th className="text-center font-bold text-slate-400 dark:text-slate-500 pb-2 text-[10px] uppercase">Engagement</th>
                  </tr>
                </thead>
                <tbody>
                  
                  <tr className="border-b border-slate-50 dark:border-slate-800/20">
                    <td className="font-extrabold py-3 text-slate-800 dark:text-slate-200">ECE Block</td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">95% (High)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">91% (High)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">94% (High)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">96% (High)</span>
                    </td>
                  </tr>

                  <tr className="border-b border-slate-50 dark:border-slate-800/20">
                    <td className="font-extrabold py-3 text-slate-800 dark:text-slate-200">CSE Block</td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">93% (High)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">88% (Med)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">90% (High)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">86% (Med)</span>
                    </td>
                  </tr>

                  <tr className="border-b border-slate-50 dark:border-slate-800/20">
                    <td className="font-extrabold py-3 text-slate-800 dark:text-slate-200">IT Block</td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">89% (Med)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">82% (Med)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">79% (Alert)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">81% (Med)</span>
                    </td>
                  </tr>

                  <tr className="border-b border-slate-50 dark:border-slate-800/20">
                    <td className="font-extrabold py-3 text-slate-800 dark:text-slate-200">EEE Block</td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">72% (Critical)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">80% (Med)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">78% (Alert)</span>
                    </td>
                    <td className="text-center py-3">
                      <span className="px-3 py-1.5 rounded-xl font-extrabold text-xs bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">74% (Critical)</span>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* ================================================= */
          /* SECTION 11: PLACEMENT INTELLIGENCE CENTER         */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary-500" />
                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Placement Intelligence</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Workforce Metrics</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="p-4 rounded-2xl bg-[#eff6ff] dark:bg-[#1e3a8a]/20 border border-blue-100/30 dark:border-blue-900/30 text-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Placement Readiness</span>
                <span className="text-3xl font-black text-blue-600 dark:text-blue-400 block mt-2">84%</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#f0fdf4] dark:bg-[#14532d]/25 border border-emerald-100/30 dark:border-emerald-900/30 text-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Resume Complete</span>
                <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 block mt-2">91%</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#fdf2f8] dark:bg-[#701a75]/15 border border-pink-100/30 dark:border-pink-900/30 text-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Internship Rate</span>
                <span className="text-3xl font-black text-pink-600 dark:text-pink-400 block mt-2">68%</span>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Certification Index: 82%</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Eligible Candidates: 142</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-pink-500" />
                <span>Interview Ready: 88%</span>
              </div>
            </div>
          </div>

          {/* ================================================= */
          /* SECTION 12: STUDENT JOURNEY MAP                   */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              Student Journey Map (Milestones)
            </h3>
            
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 md:px-6">
              <div className="hidden md:block absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 dark:bg-slate-800/60 z-0" />
              
              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold shadow-sm">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 block">Admission</span>
                  <span className="text-[8px] font-bold text-emerald-500 block uppercase tracking-wider">Completed</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold shadow-sm">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 block">Semester 1</span>
                  <span className="text-[8px] font-bold text-emerald-500 block uppercase tracking-wider">Completed</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold shadow-sm">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 block">Semester 2</span>
                  <span className="text-[8px] font-bold text-emerald-500 block uppercase tracking-wider">Completed</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-[#4F8CFF] text-white flex items-center justify-center font-bold shadow-sm animate-pulse">
                  🔄
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 block">Semester 3</span>
                  <span className="text-[8px] font-bold text-primary-500 block uppercase tracking-wider">Active</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold border border-slate-200/40">
                  ⏳
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 block">Internship</span>
                  <span className="text-[8px] text-slate-400 block uppercase tracking-wider">S3 Break</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold border border-slate-200/40">
                  ⏳
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 block">Placement</span>
                  <span className="text-[8px] text-slate-400 block uppercase tracking-wider">Upcoming</span>
                </div>
              </div>

              <div className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-bold border border-slate-200/40">
                  🎓
                </div>
                <div>
                  <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 block">Graduation</span>
                  <span className="text-[8px] text-slate-400 block uppercase tracking-wider">Target 2028</span>
                </div>
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION: ACHIEVEMENT CAROUSEL SHOWCASE            */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)] relative overflow-hidden min-h-[160px] flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-[#F59E0B]" />
              <h3 className="text-base font-black text-slate-800 dark:text-white tracking-tight">Achievements Spotlight</h3>
            </div>
            
            {/* Carousel slide transition */}
            <div className="p-4 rounded-2xl bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-900/20 relative">
              <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest block mb-1">
                {achievementSlides[activeSlide].title}
              </span>
              <h4 className="text-base font-black text-slate-800 dark:text-slate-100">
                {achievementSlides[activeSlide].value}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {achievementSlides[activeSlide].desc}
              </p>
            </div>

            {/* Slider dot indicators */}
            <div className="flex gap-1.5 justify-center mt-3">
              {achievementSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${activeSlide === idx ? 'bg-indigo-500 w-3' : 'bg-slate-200 dark:bg-slate-700'}`}
                />
              ))}
            </div>
          </div>

          {/* ================================================= */
          /* SECTION 13: GENERAL ACHIEVEMENT BADGES WALL       */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F59E0B]" />
                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Badge & Achievement System</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Achievements Status</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              
              <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100/50 dark:border-slate-800/40 flex flex-col items-center text-center hover:shadow-md transition-shadow duration-200">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg font-bold mb-2">
                  💯
                </div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Perfect Attendance</h4>
                <p className="text-[9px] text-slate-400 mt-0.5">14 students holding 100%</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100/50 dark:border-slate-800/40 flex flex-col items-center text-center hover:shadow-md transition-shadow duration-200">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center text-lg font-bold mb-2">
                  🏆
                </div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Top Performer</h4>
                <p className="text-[9px] text-slate-400 mt-0.5">Sarah J. holds highest score</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100/50 dark:border-slate-800/40 flex flex-col items-center text-center hover:shadow-md transition-shadow duration-200">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg font-bold mb-2">
                  ⚡
                </div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Fast Learner</h4>
                <p className="text-[9px] text-slate-400 mt-0.5">96% lab project speed rate</p>
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION 17: HISTORICAL TRENDS (Database Analytics)*/
          /* ================================================= */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Department Students Chart */}
            <div className="chart-container">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-4.5 h-4.5 text-primary-500" />
                Department Student Metric
              </h3>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={analytics?.departmentStudents || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800/60" />
                  <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                  <Bar dataKey="count" fill="#4F8CFF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* GPA Distribution Chart */}
            <div className="chart-container">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-accent-500" />
                GPA Distribution Data
              </h3>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie
                    data={analytics?.gpaDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="range"
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {analytics?.gpaDistribution?.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" iconSize={8} formatter={(val) => <span className="text-[10px] text-slate-500 font-bold">{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: AI Copilot, Actions, Risks, Insights & Feeds */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* ================================================= */
          /* SECTION 7: CAMPUS AI COPILOT                      */
          /* ================================================= */}
          <div className="bg-gradient-to-br from-slate-900 via-[#1e293b] to-slate-900 text-white rounded-[32px] p-6 shadow-xl border border-slate-950 relative overflow-hidden">
            <div className="absolute top-4 right-4 text-cyan-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            
            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2 text-cyan-300">
                <MessageSquare className="w-4.5 h-4.5 text-cyan-400" />
                <span className="text-xs font-black uppercase tracking-widest">Campus AI Copilot</span>
              </div>
              
              <div>
                <h4 className="text-base font-black tracking-tight leading-tight">Interactive Decision Assistant</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Click any query block to prompt conversational answers:</p>
              </div>

              {/* Action query triggers */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.keys(copilotQAs).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleCopilotQuery(q)}
                    className={`text-[9px] font-bold px-2.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer ${
                      copilotQuery === q 
                        ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-md shadow-cyan-500/10' 
                        : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Output screen with thinking simulation */}
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 min-h-[96px] relative flex items-center justify-center">
                {isCopilotTyping ? (
                  <div className="flex flex-col gap-2 items-center text-center">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase animate-pulse">
                      {copilotAnswer}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-cyan-100/90 font-medium leading-relaxed w-full">
                    {copilotAnswer}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ================================================= */
          /* SECTION 8: RECOMMENDED ACTIONS                    */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-4 tracking-tight">Recommended Actions</h3>
            <div className="space-y-3">
              
              <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex items-start justify-between hover:scale-[1.01] transition-transform duration-200 cursor-pointer">
                <div>
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">Priority High</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Review Mechanical Department attendance</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex items-start justify-between hover:scale-[1.01] transition-transform duration-200 cursor-pointer">
                <div>
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">Priority Medium</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Approve 3 pending lab request filings</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-100/50 dark:border-slate-800/40 flex items-start justify-between hover:scale-[1.01] transition-transform duration-200 cursor-pointer">
                <div>
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">Priority Low</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Contact students below threshold limit</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION 9: AI RISK DETECTION                      */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-4 tracking-tight">AI Risk Detection (Prevention)</h3>
            <div className="space-y-4">
              
              <div className="flex gap-3 items-start">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Students at Attendance Risk</h4>
                  <p className="text-[10px] text-slate-400">3 candidates holding attendance rate below 75% threshold limit.</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Students at Academic Risk</h4>
                  <p className="text-[10px] text-slate-400">2 candidates showing declining performance trends across lab exercises.</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Declining Engagement (EEE Block)</h4>
                  <p className="text-[10px] text-slate-400">EEE class participation rate fell by 14% this month.</p>
                </div>
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION: DEPARTMENT COMPETITIVE RACE              */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4.5 h-4.5 text-orange-500 animate-pulse" />
                <h3 className="text-base font-black text-slate-800 dark:text-white tracking-tight">Department Race</h3>
              </div>
              <span className="text-[9px] font-bold text-[#F59E0B] uppercase tracking-widest">Active League</span>
            </div>
            
            <div className="space-y-4">
              {deptRaceData.map((dept) => (
                <div key={dept.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      {dept.name}
                      {dept.name === 'ECE' && <Trophy className="w-3 h-3 text-[#F59E0B]" />}
                    </span>
                    <span>{dept.percentage}% score</span>
                  </div>
                  <div className="h-2.5 bg-slate-50 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-100/50 dark:border-slate-800/50">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${dept.percentage}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ================================================= */
          /* SECTION 14: CAMPUS INSIGHTS ENGINE                */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-4 tracking-tight">Campus Insights</h3>
            <div className="space-y-3 pt-1">
              
              <div className="flex gap-2.5 items-start">
                <span className="text-xs mt-0.5">📈</span>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Overall student attendance rate is showing positive growth.
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="text-xs mt-0.5">⚡</span>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Average student engagement metrics increased by 8% this month.
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="text-xs mt-0.5">⚠️</span>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Mechanical department attendance levels require director attention.
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="text-xs mt-0.5">🎓</span>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Average placement readiness index grew to 84% campus wide.
                </p>
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION 15: SMART CAMPUS EVENTS & WEATHER         */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-slate-800/50">
              <h3 className="text-base font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-primary-500" />
                Smart Schedule
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold bg-slate-50 dark:bg-slate-900/60 px-2.5 py-1 rounded-full border border-slate-100/50 dark:border-slate-800/40">
                <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                <span>28°C • Sunny</span>
              </div>
            </div>
            
            <div className="space-y-4">
              
              <div className="flex gap-3.5 items-start">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-500 text-xs font-bold shrink-0">
                  JUN 18
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Department Head Meet</h4>
                  <p className="text-[10px] text-slate-400">Discussion on next-gen AI syllabus additions</p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-500 text-xs font-bold shrink-0">
                  JUN 22
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Vite-React Hackathon</h4>
                  <p className="text-[10px] text-slate-400">All engineering departments register cutoff</p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 text-xs font-bold shrink-0">
                  JUN 26
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Symposium 2026</h4>
                  <p className="text-[10px] text-slate-400">National level research submissions lock</p>
                </div>
              </div>

            </div>
          </div>

          {/* ================================================= */
          /* SECTION 16: CAMPUS STORY FEED (Today at VSB)      */
          /* ================================================= */}
          <div className="bg-white dark:bg-[#121826] rounded-3xl p-6 border border-slate-100 dark:border-slate-800/40 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-4 tracking-tight flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-emerald-500 animate-pulse" />
              Today at CampusConnect
            </h3>
            
            <div className="relative border-l-2 border-slate-100 dark:border-slate-800/60 ml-3.5 pl-6 space-y-5">
              
              <div className="relative">
                <div className="absolute left-[-31px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#121826] shadow-sm" />
                <div className="text-[10px] font-bold text-slate-400">10:00 AM</div>
                <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-200 mt-0.5">Faculty uploaded marks</h4>
              </div>

              <div className="relative">
                <div className="absolute left-[-31px] top-1 w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white dark:border-[#121826] shadow-sm" />
                <div className="text-[10px] font-bold text-slate-400">10:45 AM</div>
                <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-200 mt-0.5">New student enrolled</h4>
              </div>

              <div className="relative">
                <div className="absolute left-[-31px] top-1 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-white dark:border-[#121826] shadow-sm" />
                <div className="text-[10px] font-bold text-slate-400">11:20 AM</div>
                <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-200 mt-0.5">Attendance updated</h4>
              </div>

              <div className="relative">
                <div className="absolute left-[-31px] top-1 w-3.5 h-3.5 rounded-full bg-purple-500 border-2 border-white dark:border-[#121826] shadow-sm" />
                <div className="text-[10px] font-bold text-slate-400">12:00 PM</div>
                <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-200 mt-0.5">Department achievement unlocked</h4>
              </div>

            </div>
          </div>

        </div>

      </div>

      <ImportStudentsModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} onSuccess={loadData} />
    </div>
  );
}
