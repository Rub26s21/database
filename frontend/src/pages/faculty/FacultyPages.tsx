import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { 
  BookOpen, Users, CalendarCheck, FileText, TrendingUp, Plus, X, 
  Sparkles, Award, Search, ChevronRight, CheckCircle2, Megaphone,
  ShieldAlert
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { motion } from 'framer-motion';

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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          <div className="lg:col-span-2 h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }
  
  if (type === 'list') {
    return (
      <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-8 animate-pulse select-none">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-10 w-72 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          ))}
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

// ── Faculty Dashboard ──
export function FacultyDashboard() {
  const [data, setData] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0 });

  useEffect(() => { 
    Promise.all([
      api.get('/api/faculty/dashboard'),
      api.get('/api/faculty/courses')
    ])
    .then(([dRes, cRes]) => {
      setData(dRes.data);
      setCourses(cRes.data);
    })
    .catch(() => toast.error('Failed to load dashboard data'))
    .finally(() => setLoading(false)); 
  }, []);

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Attendance Rate', value: `${data.attendanceRate}%` }
      }));
    }
  }, [data]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlightPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  if (loading) return <SkeletonLoader type="dashboard" />;

  const courseCount = data?.courseCount || 0;
  const totalStudents = data?.totalStudents || 0;
  const attendanceRate = data?.attendanceRate || 0;
  const pendingMarks = data?.pendingMarks || 0;

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION WITH SPOTLIGHT */}
      <div 
        onMouseMove={handleMouseMove}
        style={{
          background: `radial-gradient(350px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(99, 102, 241, 0.05), transparent 80%)`
        }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)] relative overflow-hidden"
      >
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Faculty Advisor
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Faculty <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Console</span>
          </h1>
          <p className="text-sm text-slate-405 dark:text-slate-500 max-w-xl">
            Welcome, Faculty Advisor 👋 • Review your assigned courses, student presence metrics, and submit outstanding marks.
          </p>
        </div>

        {/* 4. QUICK ACTIONS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <button 
            onClick={() => {
              const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' });
              window.dispatchEvent(event);
            }} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
            Ask Campus AI
          </button>
          <a href="/faculty/attendance" className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm">
            <CalendarCheck className="w-4.5 h-4.5 text-slate-450" /> 
            Mark Attendance
          </a>
          <a href="/faculty/marks" className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/10">
            <FileText className="w-4.5 h-4.5" /> 
            Upload Marks
          </a>
        </div>
      </div>

      {/* 2 & 3. ASYMMETRIC BENTO GRID */}
      <div className="bento-grid">
        
        {/* Visual Hero spans 2 columns */}
        <div className="bento-span-2 bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                Assigned Courses
              </span>
              <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Teaching Load Visualizer</h3>
              <p className="text-xs text-slate-400 mt-1">Tracks enrolled student headcount load ratios across assigned courses.</p>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-FAC-LOAD</span>
          </div>

          <div className="space-y-4">
            {courses.map((c, idx) => {
              const capacityPercent = Math.min(Math.round((c.enrolledCount / 80) * 100), 100);
              return (
                <div key={c.courseID}>
                  <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    <span>{c.courseName} <span className="text-[10px] text-slate-450">({c.departmentName})</span></span>
                    <span>{c.enrolledCount} Students ({capacityPercent}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${
                        idx % 3 === 0 ? 'from-blue-500 to-cyan-500' :
                        idx % 3 === 1 ? 'from-indigo-500 to-purple-500' : // Purple/indigo kept as accent load
                        'from-emerald-450 to-teal-500'
                      }`}
                      style={{ width: `${capacityPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {courses.length === 0 && (
              <p className="text-sm text-slate-450 text-center py-6">No courses assigned to your profile.</p>
            )}
          </div>
        </div>

        {/* Dynamic Warning Card (Bento Grid Col 3) - Layered Card with dynamic alert accents */}
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm flex flex-col justify-between h-full relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 dark:bg-red-500/10 rounded-bl-[48px] flex items-center justify-center text-red-500">
            <ShieldAlert className="w-8.5 h-8.5" />
          </div>
          
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">Action Ledger</p>
            <span className="text-4xl font-black text-slate-855 dark:text-white tracking-tight mt-2 block">{pendingMarks}</span>
            <p className="text-[10px] text-slate-450 dark:text-slate-550 mt-1 font-medium leading-relaxed">Assigned courses grade ledger submissions still pending upload validation.</p>
          </div>

          <a href="/faculty/marks" className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-purple-650 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/30 px-3 py-1.5 rounded-full w-max border border-purple-100/50 dark:border-purple-900/30 shadow-sm transition-transform hover:scale-102">
            <span>⚡</span> Submit Grades Console
          </a>
        </div>

      </div>

      {/* Secondary metrics grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Attendance card */}
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Class Attendance</p>
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight mt-1 block">{attendanceRate}%</span>
            <p className="text-[10px] text-slate-400 mt-1">Combined roster average</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-500 shrink-0 border border-blue-100/50 dark:border-blue-900/30">
            <Users className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Assigned Courses count */}
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">My Assigned Courses</p>
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight mt-1 block">{courseCount}</span>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1">Curriculum load blocks</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-500 shrink-0 border border-indigo-100/50 dark:border-indigo-900/30">
            <BookOpen className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Total students roster */}
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Combined Roster</p>
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight mt-1 block">{totalStudents}</span>
            <p className="text-[10px] text-slate-450 dark:text-slate-550 mt-1">Enrolled scholar nodes</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 shrink-0 border border-emerald-100/50 dark:border-emerald-900/30">
            <Users className="w-5.5 h-5.5" />
          </div>
        </div>

      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: Storytelling scroll reveals */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-4"
      >
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono px-2">Assigned Courses Grid</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c, i) => (
            <div key={c.courseID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-5 shadow-md shadow-blue-500/10">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-black text-lg text-slate-855 dark:text-white mb-2 tracking-tight leading-tight">{c.courseName}</h3>
              <p className="text-xs text-slate-455 dark:text-slate-500 font-semibold mb-4">{c.departmentName} • {c.credits} Credits</p>
              
              <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800/40">
                <span className="text-slate-400 font-bold">Roster count:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100/40 dark:border-indigo-900/30">{c.enrolledCount} Students</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ── Faculty Courses ──
export function FacultyCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/faculty/courses')
      .then(r => setCourses(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (courses.length > 0) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Assigned Courses', value: `${courses.length} Classes` }
      }));
    }
  }, [courses]);

  if (loading) return <SkeletonLoader type="list" />;
  
  const totalCourses = courses.length;
  const totalStudents = courses.reduce((acc, c) => acc + c.enrolledCount, 0);
  const averageSize = totalCourses > 0 ? Math.round(totalStudents / totalCourses) : 0;
  const totalCredits = courses.reduce((acc, c) => acc + c.credits, 0);

  const chartData = courses.map(c => ({
    name: c.courseName.length > 15 ? c.courseName.substring(0, 15) + '...' : c.courseName,
    students: c.enrolledCount,
  }));

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Course Catalog
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            My Assigned <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Courses</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Examine your active teaching load, course credits, student rosters, and departments mapping.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Sections</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalCourses}</span>
            <span className="text-xs font-bold text-slate-500">Classes</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Assigned curriculum items</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Combined Roster</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalStudents}</span>
            <span className="text-xs font-bold text-indigo-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Total student headcount</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average Class Size</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{averageSize}</span>
            <span className="text-xs font-bold text-emerald-500">Enrolled</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Mean students per class</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Teaching Credits</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalCredits}</span>
            <span className="text-xs font-bold text-pink-500">Units</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Total credits workload value</p>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 3. VISUAL HERO COMPONENT */}
      {chartData.length > 0 && (
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
          <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-4">Course Headcount Distribution</h3>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-850" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }} contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="students" fill="url(#coursesGrad)" radius={[10, 10, 0, 0]} />
                <defs>
                  <linearGradient id="coursesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 6. SUPPORTING DATA AREA: scroll reveals */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <h3 className="text-xs font-black text-slate-455 dark:text-slate-400 uppercase tracking-widest font-mono px-2">Assigned Courses Grid</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c, i) => (
            <div key={c.courseID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-5 shadow-md shadow-blue-500/10">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-black text-lg text-slate-855 dark:text-white mb-2 tracking-tight leading-tight">{c.courseName}</h3>
              <p className="text-xs text-slate-450 dark:text-slate-550 font-semibold mb-4">{c.departmentName} • {c.credits} Credits</p>
              
              <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800/40">
                <span className="text-slate-400 font-bold">Roster count:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100/40 dark:border-indigo-900/30">{c.enrolledCount} Students</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ── Faculty Attendance ──
export function FacultyAttendance() {
  const [courses, setCourses] = useState<any[]>([]); 
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState<any[]>([]); 
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true); 
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { 
    api.get('/api/faculty/courses')
      .then(r => setCourses(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);

  const loadStudents = async (courseId: string) => {
    setSelectedCourse(courseId);
    if (!courseId) {
      setStudents([]);
      setRecords([]);
      return;
    }
    try {
      const [sRes, aRes] = await Promise.all([
        api.get(`/api/faculty/students/${courseId}`), 
        api.get(`/api/faculty/attendance/${courseId}`)
      ]);
      setStudents(sRes.data); 
      setRecords(aRes.data);
    } catch { 
      toast.error('Failed to load students'); 
    }
  };

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (selectedCourse && students.length > 0) {
      const presentToday = records.filter(r => r.date === date && r.status === 'Present').length;
      const percentToday = students.length > 0 ? Math.round((presentToday / students.length) * 100) : 0;
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Session Presence', value: `${percentToday}% Today` }
      }));
    }
  }, [selectedCourse, students, records, date]);

  const markAttendance = async (studentID: number, status: string) => {
    try {
      await api.post('/api/faculty/attendance', { studentID, courseID: parseInt(selectedCourse), date, status });
      toast.success(`Marked ${status}`);
      loadStudents(selectedCourse);
    } catch { 
      toast.error('Failed to mark attendance'); 
    }
  };

  // CALCULATE REAL INSIGHTS
  const totalStudents = students.length;
  const presentToday = records.filter(r => r.date === date && r.status === 'Present').length;
  const absentToday = records.filter(r => r.date === date && r.status === 'Absent').length;
  const percentToday = totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

  if (loading) return <SkeletonLoader type="table" />;
  
  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Presence Ledger
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Attendance</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Select a class, define the calendar date, and log student present/absent credentials.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Class Roster</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalStudents}</span>
            <span className="text-xs font-bold text-slate-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Assigned class capacity</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Present Today</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{presentToday}</span>
            <span className="text-xs font-bold text-emerald-500">Attending</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Confirmed presence count</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Absent Today</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{absentToday}</span>
            <span className="text-xs font-bold text-red-500">Excused</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Confirmed absent count</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Presence Rate</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{percentToday}%</span>
            <span className="text-xs font-bold text-indigo-500">Ratio</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Current date attendance rate</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT */}
      {selectedCourse && totalStudents > 0 && (
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 flex-1">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-655 dark:text-indigo-400 border border-indigo-100/40 dark:border-indigo-900/30">
              Live Session Analytics
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Daily Session Stats</h3>
            <p className="text-xs text-slate-400">Visual mapping of today's attendance checklist state. Log all student nodes to achieve 100% data fidelity.</p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Present: {presentToday}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Absent: {absentToday}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-350 dark:bg-slate-755" /> Unmarked: {totalStudents - presentToday - absentToday}</span>
            </div>
          </div>
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="3" />
              <circle 
                cx="18" 
                cy="18" 
                r="15.915" 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="3.4" 
                strokeDasharray={`${percentToday} 100`} 
                strokeLinecap="round" 
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-xl font-black text-slate-800 dark:text-white leading-none block">{percentToday}%</span>
              <span className="text-[8px] text-slate-400 font-bold uppercase block mt-1">Present</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Class Select</label>
          <select value={selectedCourse} onChange={e => loadStudents(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-750 dark:text-slate-300 outline-none focus:bg-white focus:border-primary-400 cursor-pointer font-semibold">
            <option value="">Select Course Roster</option>
            {courses.map(c => <option key={c.courseID} value={c.courseID}>{c.courseName}</option>)}
          </select>
        </div>
        <div className="w-full sm:w-64">
          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Session Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-750 dark:text-slate-300 outline-none focus:bg-white focus:border-primary-400 font-semibold" />
        </div>
      </div>

      <div className="premium-divider" />

      {/* Roster table */}
      {selectedCourse && students.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Class Roster Presence</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Toggle student status nodes for {date}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <th className="py-4 px-6">Student ID</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6 text-right">Action Credentials</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {students.map(s => {
                  const record = records.find(r => r.studentID === s.studentID && r.date === date);
                  const status = record?.status;

                  return (
                    <tr key={s.studentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-slate-400">{s.studentID}</td>
                      <td className="py-4 px-6 font-bold text-slate-880 dark:text-white">{s.firstName} {s.lastName}</td>
                      <td className="py-4 px-6 text-slate-550">{s.email || '-'}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => markAttendance(s.studentID, 'Present')} className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${status === 'Present' ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/15' : 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-450 border border-slate-200/50 dark:border-slate-800 hover:bg-slate-100'}`}>Present</button>
                          <button onClick={() => markAttendance(s.studentID, 'Absent')} className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${status === 'Absent' ? 'bg-red-500 text-white shadow-sm shadow-red-500/15' : 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-455 border border-slate-200/50 dark:border-slate-800 hover:bg-slate-100'}`}>Absent</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {records.length > 0 && (
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Historical Presence Log</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing last 20 logged operations</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <th className="py-4 px-6">Student Node</th>
                  <th className="py-4 px-6">Session Date</th>
                  <th className="py-4 px-6 text-right">Status Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {records.slice(0, 20).map(r => (
                  <tr key={r.attendanceID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-850 dark:text-white">{r.studentName}</td>
                    <td className="py-4 px-6 text-slate-500">{r.date}</td>
                    <td className="py-4 px-6 text-right"><span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${r.status === 'Present' ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-455 border-emerald-100 dark:border-emerald-900/30' : 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-450 border-red-100 dark:border-red-900/30'}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Faculty Upload Marks ──
export function FacultyMarks() {
  const [courses, setCourses] = useState<any[]>([]); 
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [marks, setMarks] = useState<Record<number, string>>({});

  useEffect(() => { 
    api.get('/api/faculty/courses')
      .then(r => setCourses(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);

  const loadStudents = async (courseId: string) => {
    setSelectedCourse(courseId); if (!courseId) { setStudents([]); return; }
    try {
      const res = await api.get(`/api/faculty/students/${courseId}`); 
      setStudents(res.data);
      const m: Record<number, string> = {}; 
      res.data.forEach((s: any) => { m[s.studentID] = s.marks?.toString() || ''; }); 
      setMarks(m);
    } catch { 
      toast.error('Failed to load student roster'); 
    }
  };

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (selectedCourse && students.length > 0) {
      const gradedCount = students.filter(s => s.marks !== null).length;
      const classAvg = gradedCount > 0 ? (students.reduce((acc, s) => acc + (s.marks || 0), 0) / gradedCount).toFixed(1) : '0.0';
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Class Average', value: `${classAvg} Marks` }
      }));
    }
  }, [selectedCourse, students]);

  const submitMarks = async (studentID: number) => {
    const val = marks[studentID];
    if (!val || isNaN(parseFloat(val))) { toast.error('Enter valid marks'); return; }
    try {
      const res = await api.post('/api/faculty/marks', { studentID, courseID: parseInt(selectedCourse), marks: parseFloat(val) });
      toast.success(`Grade: ${res.data.grade}, GPA: ${res.data.gpa}`);
      loadStudents(selectedCourse);
    } catch { 
      toast.error('Failed to submit marks'); 
    }
  };

  // INSIGHT CALCULATIONS
  const rosterCount = students.length;
  const gradedCount = students.filter(s => s.marks !== null).length;
  const ungradedCount = rosterCount - gradedCount;
  const classAvg = gradedCount > 0 ? (students.reduce((acc, s) => acc + (s.marks || 0), 0) / gradedCount).toFixed(1) : 'N/A';

  if (loading) return <SkeletonLoader type="table" />;
  
  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Grade Ledger
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Upload student <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Marks</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Register scores for student exam performance and generate cumulative GPAs and letter grades.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Course Roster</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{rosterCount}</span>
            <span className="text-xs font-bold text-slate-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Enrolled in this class</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Graded Scores</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{gradedCount}</span>
            <span className="text-xs font-bold text-emerald-500">Completed</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Grades mapped successfully</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Pending Uploads</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{ungradedCount}</span>
            <span className="text-xs font-bold text-red-500">Todo</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Grades still required</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average Score</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{classAvg}</span>
            <span className="text-xs font-bold text-indigo-500">Marks</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Current mean course marks</p>
        </div>
      </div>

      {/* 4. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Class Select</label>
        <select value={selectedCourse} onChange={e => loadStudents(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-750 dark:text-slate-300 outline-none focus:bg-white focus:border-primary-400 cursor-pointer font-semibold">
          <option value="">Select Course Roster</option>
          {courses.map(c => <option key={c.courseID} value={c.courseID}>{c.courseName}</option>)}
        </select>
      </div>

      <div className="premium-divider" />

      {selectedCourse && students.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-sm font-black text-slate-855 dark:text-white uppercase tracking-wider">Performance Roster</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Submit individual marks data lines below</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <th className="py-4 px-6">Student</th>
                  <th className="py-4 px-6">Current Marks</th>
                  <th className="py-4 px-6">Letter Grade</th>
                  <th className="py-4 px-6">Calculated GPA</th>
                  <th className="py-4 px-6">Input Score (0-100)</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {students.map(s => (
                  <tr key={s.studentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-855 dark:text-white">{s.firstName} {s.lastName}</td>
                    <td className="py-4 px-6 font-semibold text-slate-600 dark:text-slate-400">{s.marks?.toFixed(1) ?? '-'}</td>
                    <td className="py-4 px-6">
                      {s.grade ? (<span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${s.grade === 'F' ? 'bg-red-50 dark:bg-red-950/30 text-red-655 dark:text-red-455 border-red-100 dark:border-red-900/30' : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-455 border-emerald-100 dark:border-emerald-900/30'}`}>{s.grade}</span>) : '-'}
                    </td>
                    <td className="py-4 px-6 font-bold text-blue-500">{s.gpa?.toFixed(1) ?? '-'}</td>
                    <td className="py-4 px-6">
                      <input type="number" min="0" max="100" step="0.5" value={marks[s.studentID] || ''} onChange={e => setMarks({...marks, [s.studentID]: e.target.value})} className="w-24 h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-white outline-none focus:border-primary-400" placeholder="Marks" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button onClick={() => submitMarks(s.studentID)} className="px-4 py-1.5 rounded-full text-[10px] font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md transition-all cursor-pointer shadow-blue-500/10">Submit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ── Faculty Performance View ──
export function FacultyPerformance() {
  const [courses, setCourses] = useState<any[]>([]); 
  const [selectedCourse, setSelectedCourse] = useState('');
  const [data, setData] = useState<any>(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/faculty/courses')
      .then(r => setCourses(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);

  const loadPerformance = async (courseId: string) => {
    setSelectedCourse(courseId); if (!courseId) { setData(null); return; }
    try { 
      const res = await api.get(`/api/faculty/performance/${courseId}`); 
      setData(res.data); 
    } catch { 
      toast.error('Failed to load performance metrics'); 
    }
  };

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (selectedCourse && data) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Top Class Mark', value: `${data.classStats?.highestMarks ?? 'N/A'} Marks` }
      }));
    }
  }, [selectedCourse, data]);

  const averageMarks = data?.classStats?.averageMarks ?? 'N/A';
  const highestMarks = data?.classStats?.highestMarks ?? 'N/A';
  const lowestMarks = data?.classStats?.lowestMarks ?? 'N/A';
  const totalGraded = data?.classStats?.totalGraded ?? 0;

  if (loading) return <SkeletonLoader type="table" />;
  
  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Class Analytics
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Academic <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Performance</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Select a class to evaluate exam score distribution ranges, graded subsets, and rosters.
          </p>
        </div>
      </div>

      {/* 4. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Class Select</label>
        <select value={selectedCourse} onChange={e => loadPerformance(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-755 dark:text-slate-300 outline-none focus:bg-white focus:border-primary-400 cursor-pointer font-semibold">
          <option value="">Select Course Roster</option>
          {courses.map(c => <option key={c.courseID} value={c.courseID}>{c.courseName}</option>)}
        </select>
      </div>

      <div className="premium-divider" />

      {data && (
        <>
          {/* 2. CAMPUS INSIGHT SECTION */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Class Mean</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{averageMarks}</span>
                <span className="text-xs font-bold text-slate-500">Marks</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Average grades scorecard</p>
            </div>

            <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Highest Mark</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{highestMarks}</span>
                <span className="text-xs font-bold text-emerald-500">Top Peak</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Max score in exam roster</p>
            </div>

            <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Lowest Mark</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{lowestMarks}</span>
                <span className="text-xs font-bold text-red-500">Floor</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Min score in exam roster</p>
            </div>

            <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Graded</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalGraded}</span>
                <span className="text-xs font-bold text-indigo-500">Students</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Completed evaluation rows</p>
            </div>
          </div>

          {/* 3. VISUAL HERO COMPONENT */}
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
            <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-4">Class Performance Curve</h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.students.filter((s: any) => s.marks != null)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-855" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }} contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="marks" fill="url(#performanceGrad)" radius={[10, 10, 0, 0]} />
                  <defs>
                    <linearGradient id="performanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. SUPPORTING DATA AREA: Table inside premium card wrapper */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-wider uppercase">Performance Ledger</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Showing performance statistics for {data.students.length} students</p>
              </div>
              <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-CLASS-LEDR</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <th className="py-4 px-6">Student Name</th>
                    <th className="py-4 px-6">Score</th>
                    <th className="py-4 px-6">Letter Grade</th>
                    <th className="py-4 px-6">Calculated GPA</th>
                    <th className="py-4 px-6 text-right">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {data.students.map((s: any) => (
                    <tr key={s.studentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-855 dark:text-white">{s.name}</td>
                      <td className="py-4 px-6 font-semibold text-slate-650 dark:text-slate-450">{s.marks?.toFixed(1) ?? '-'}</td>
                      <td className="py-4 px-6">
                        {s.grade ? (<span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${s.grade === 'F' ? 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-400 border-red-100 dark:border-red-900/30' : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-455 border-emerald-100 dark:border-emerald-900/30'}`}>{s.grade}</span>) : '-'}
                      </td>
                      <td className="py-4 px-6 font-bold text-indigo-500">{s.gpa?.toFixed(1) ?? '-'}</td>
                      <td className="py-4 px-6 text-right">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${s.attendanceRate >= 75 ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30' : 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-400 border-red-100 dark:border-red-900/30'}`}>{s.attendanceRate}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}

// ── Faculty Announcements ──
export function FacultyAnnouncements() {
  const [data, setData] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false); 
  const [form, setForm] = useState({ title: '', description: '', visibility: 'Student' });

  useEffect(() => { load(); }, []);

  const load = async () => { 
    try { 
      const res = await api.get('/api/announcements'); 
      setData(res.data); 
    } catch { 
      toast.error('Failed to load announcements'); 
    } finally { 
      setLoading(false); 
    } 
  };

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data.length > 0) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Broadcasting Feed', value: `${data.length} Notices` }
      }));
    }
  }, [data]);
  
  const handleCreate = async () => {
    if (!form.title) { toast.error('Title required'); return; }
    try {
      await api.post('/api/announcements', form); 
      toast.success('Published announcement'); 
      setShowModal(false);
      setForm({ title: '', description: '', visibility: 'Student' }); 
      load();
    } catch (e: any) { 
      toast.error(e.response?.data?.message || 'Failed to publish'); 
    }
  };

  const totalAnnouncements = data.length;
  const targetStudents = data.filter(a => a.roleVisibility === 'Student').length;
  const targetFaculty = data.filter(a => a.roleVisibility === 'Faculty').length;
  const targetAll = data.filter(a => a.roleVisibility === 'All').length;

  if (loading) return <SkeletonLoader type="list" />;
  
  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Broadcasting Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Announcements</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Broadcast messages, specify role visibility targets, and review published announcements feeds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button onClick={() => setShowModal(true)} className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/10">
            <Plus className="w-4.5 h-4.5" /> Publish Announcement
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Broadcasts</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalAnnouncements}</span>
            <span className="text-xs font-bold text-slate-500">Notices</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active broadcast messages</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Student Target</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{targetStudents}</span>
            <span className="text-xs font-bold text-indigo-500">Notices</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Visible to student portals</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Faculty Target</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{targetFaculty}</span>
            <span className="text-xs font-bold text-pink-500">Notices</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Visible to faculty consoles</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Global Target</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{targetAll}</span>
            <span className="text-xs font-bold text-emerald-500">Global</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Visible to all registers</p>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: scroll reveal feed */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-6"
      >
        <h3 className="text-xs font-black text-slate-455 dark:text-slate-400 uppercase tracking-widest font-mono px-2">Broadcasting Feed</h3>
        <div className="space-y-4">
          {data.map((a, i) => (
            <div key={a.announcementID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-1px] transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 text-blue-600 dark:text-blue-455" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-black text-base text-slate-850 dark:text-white tracking-tight leading-tight">{a.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/30 text-indigo-655 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">To: {a.roleVisibility}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed font-semibold">{a.description}</p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-3 border-t border-slate-50 dark:border-slate-800/40">
                    <span className="font-bold">By {a.createdBy}</span><span>•</span><span className="font-mono">{new Date(a.createdDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {data.length === 0 && (
            <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-12 text-center text-slate-400 select-none animate-slide-up">
              <Megaphone className="w-12 h-12 mx-auto mb-3 text-slate-350 dark:text-slate-700 animate-pulse" />
              <p className="font-bold">No announcements published yet</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Publish your first broadcast update using the button above.</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal dialog */}
      {showModal && (
        <div className="modal-overlay flex items-center justify-center fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-50 p-4 animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-[500px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-850 dark:text-slate-100" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-855 dark:text-white tracking-tight">Publish Announcement</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-450 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Announcement Title *</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" placeholder="Notice Title" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Detailed Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white resize-none" rows={4} placeholder="Notice contents..." />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Visible To Target</label>
                <select value={form.visibility} onChange={e => setForm({...form, visibility: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="All">All Roles</option><option value="Student">Student Roster Only</option><option value="Faculty">Faculty Advisor Only</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleCreate} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md transition-all flex-1 cursor-pointer shadow-blue-500/10">Publish Notice</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-650 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
