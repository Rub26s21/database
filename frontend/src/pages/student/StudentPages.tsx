import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { 
  Award, BookOpen, CalendarCheck, Bell, TrendingUp, UserCircle, 
  FileText, Download, Bot, Send, Sparkles, Target, MessageSquare, 
  ShieldCheck, HelpCircle, Flame, AlertTriangle
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, RadialBarChart, RadialBar 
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

// â”€â”€ Student Dashboard â”€â”€
export function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0 });

  useEffect(() => { 
    Promise.all([
      api.get('/api/student/dashboard'),
      api.get('/api/student/courses')
    ])
    .then(([dRes, cRes]) => {
      setData(dRes.data);
      setCourses(cRes.data);
    })
    .catch(() => toast.error('Failed to load dashboard data'))
    .finally(() => setLoading(false)); 
  }, []);

  useEffect(() => {
    if (data) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'CGPA', value: data.gpa?.toFixed(2) || '0.00' }
      }));
    }
  }, [data]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlightPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  if (loading) return <SkeletonLoader type="dashboard" />;

  const gpa = data?.gpa || 0;
  const courseCount = data?.courseCount || 0;
  const attendanceRate = data?.attendanceRate || 0;
  const creditsCompleted = data?.creditsCompleted || 0;

  // Derived metrics
  const gpaPercent = Math.round((gpa / 4.0) * 100);
  const gpaColor = gpa >= 3.5 ? '#10b981' : gpa >= 2.5 ? '#3b82f6' : '#f59e0b';
  const gpaLabel = gpa >= 3.7 ? 'Distinction' : gpa >= 3.0 ? 'Merit' : gpa >= 2.0 ? 'Pass' : 'At Risk';
  const attColor = attendanceRate >= 85 ? '#10b981' : attendanceRate >= 75 ? '#f59e0b' : '#ef4444';
  const attLabel = attendanceRate >= 85 ? 'Excellent' : attendanceRate >= 75 ? 'Good' : 'Critical';
  const totalCreditsNeeded = 160;
  const creditPct = Math.round((creditsCompleted / totalCreditsNeeded) * 100);
  const streakDays = 12;
  const weeklyActivity = [true, true, false, true, true, true, true];

  const achievements = [
    { icon: <Target className="w-5 h-5 text-white" />, label: 'Consistent Learner', desc: '7-day streak', color: 'from-blue-500 to-cyan-400', earned: true },
    { icon: <BookOpen className="w-5 h-5 text-white" />, label: 'Active Scholar', desc: `${courseCount} courses enrolled`, color: 'from-violet-500 to-purple-400', earned: true },
    { icon: <Award className="w-5 h-5 text-white" />, label: 'Top Performer', desc: gpaLabel + ' standing', color: 'from-amber-500 to-yellow-400', earned: gpa >= 3.0 },
    { icon: <CalendarCheck className="w-5 h-5 text-white" />, label: 'Attendance Champion', desc: `${attendanceRate}% attendance`, color: 'from-emerald-500 to-teal-400', earned: attendanceRate >= 75 },
  ];

  const timeline = [
    { time: 'Today, 09:15 AM', icon: <CalendarCheck className="w-4 h-4 text-white" />, label: 'Attendance Marked', sub: 'Data Structures class', color: 'bg-blue-500' },
    { time: 'Yesterday, 03:30 PM', icon: <FileText className="w-4 h-4 text-white" />, label: 'Assignment Submitted', sub: 'Digital Signal Processing', color: 'bg-violet-500' },
    { time: 'Yesterday, 11:00 AM', icon: <Bell className="w-4 h-4 text-white" />, label: 'Announcement Published', sub: 'Semester exam schedule released', color: 'bg-amber-500' },
    { time: '2 days ago', icon: <Award className="w-4 h-4 text-white" />, label: 'Quiz Completed', sub: 'Communication Systems', color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 md:p-6 select-none">

      {/* â”€â”€ SECTION 1: PREMIUM IDENTITY HERO â”€â”€ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        onMouseMove={handleMouseMove}
        style={{ background: `radial-gradient(400px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(79,140,255,0.06), transparent 70%)` }}
        className="relative overflow-hidden bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/60 shadow-[0_8px_40px_rgba(15,23,42,0.06)]"
      >
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* LEFT: Student Identity */}
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-[22px] bg-gradient-to-br from-[#4F8CFF] via-[#6EE7FF] to-[#a855f7] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-500/20">
                {data?.name?.charAt(0) || 'S'}
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white dark:border-[#121826] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-500 dark:text-blue-400 block mb-1">Student Scholar</span>
              <h1 className="text-xl font-black text-slate-800 dark:text-white leading-tight">{data?.name || 'Student'}</h1>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">{data?.department || 'Department'} · Semester {data?.semester || '—'}</p>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Academic Profile Active</span>
              </div>
            </div>
          </div>

          {/* CENTER: Floating Metric Chips */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/20 rounded-2xl p-4 border border-blue-100/60 dark:border-blue-900/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <p className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">CGPA</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-1 leading-none">{gpa.toFixed(2)}</p>
              <p className="text-[9px] font-semibold text-blue-500 mt-1">/ 4.00 — {gpaLabel}</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 rounded-2xl p-4 border border-emerald-100/60 dark:border-emerald-900/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Attendance</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-1 leading-none">{attendanceRate}%</p>
              <p className="text-[9px] font-semibold text-emerald-500 mt-1">{attLabel}</p>
            </div>
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/20 rounded-2xl p-4 border border-violet-100/60 dark:border-violet-900/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <p className="text-[9px] font-bold text-violet-400 uppercase tracking-wider">Credits Earned</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-1 leading-none">{creditsCompleted}</p>
              <p className="text-[9px] font-semibold text-violet-500 mt-1">of {totalCreditsNeeded} total</p>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 rounded-2xl p-4 border border-amber-100/60 dark:border-amber-900/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <p className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">Active Courses</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-1 leading-none">{courseCount}</p>
              <p className="text-[9px] font-semibold text-amber-500 mt-1">This semester</p>
            </div>
          </div>

          {/* RIGHT: AI Motivational Message */}
          <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 dark:from-slate-900/60 dark:to-blue-950/20 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#4F8CFF] to-[#a855f7] flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-xs font-black text-slate-700 dark:text-slate-200">Campus AI</span>
            </div>
            <div className="space-y-2.5">
              {attendanceRate >= 75 ? (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">✨ Your attendance improved steadily. Keep it above <strong className="text-slate-800 dark:text-white">75%</strong> to stay eligible.</p>
              ) : (
                <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed font-medium">⚠️ Attendance is at <strong>{attendanceRate}%</strong>. Contact your advisor immediately.</p>
              )}
              {gpa >= 3.0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">🏆 You are among the <strong className="text-slate-800 dark:text-white">top performers</strong> in your department. Keep going!</p>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">📈 Focus on your weaker subjects this week to improve your CGPA trajectory.</p>
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => { const e = new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' }); window.dispatchEvent(e); }}
                className="text-[10px] font-bold text-blue-500 hover:text-blue-600 dark:text-blue-400 flex items-center gap-1.5 transition-colors cursor-pointer">
                <Bot className="w-3.5 h-3.5" /> Ask Campus AI anything →
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* â”€â”€ SECTION 2: ACADEMIC OVERVIEW â”€â”€ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Apple Fitness-style Health Rings */}
        <div className="bg-white dark:bg-[#121826] rounded-[28px] border border-slate-100 dark:border-slate-800/60 shadow-sm p-6 flex flex-col items-center justify-center gap-4">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 self-start">Academic Health</p>
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#f1f5f9" strokeWidth="6" className="dark:stroke-slate-800" />
              <circle cx="50" cy="50" r="44" fill="none" stroke={gpaColor} strokeWidth="6" strokeDasharray={`${gpaPercent * 2.765} 276.5`} strokeLinecap="round" className="transition-all duration-1000" />
              <circle cx="50" cy="50" r="35" fill="none" stroke="#f1f5f9" strokeWidth="6" className="dark:stroke-slate-800" />
              <circle cx="50" cy="50" r="35" fill="none" stroke={attColor} strokeWidth="6" strokeDasharray={`${attendanceRate * 2.199} 219.9`} strokeLinecap="round" className="transition-all duration-1000" />
              <circle cx="50" cy="50" r="26" fill="none" stroke="#f1f5f9" strokeWidth="6" className="dark:stroke-slate-800" />
              <circle cx="50" cy="50" r="26" fill="none" stroke="#8b5cf6" strokeWidth="6" strokeDasharray={`${creditPct * 1.633} 163.3`} strokeLinecap="round" className="transition-all duration-1000" />
            </svg>
            <div className="text-center z-10">
              <p className="text-2xl font-black text-slate-800 dark:text-white leading-none">{gpa.toFixed(2)}</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">CGPA</p>
            </div>
          </div>
          <div className="w-full space-y-2">
            {[
              { label: 'CGPA', value: `${gpa.toFixed(2)} / 4.0`, pct: gpaPercent, color: gpaColor },
              { label: 'Attendance', value: `${attendanceRate}%`, pct: attendanceRate, color: attColor },
              { label: 'Credits', value: `${creditsCompleted} / ${totalCreditsNeeded}`, pct: creditPct, color: '#8b5cf6' },
            ].map(r => (
              <div key={r.label} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: r.color }} />
                <div className="flex-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                    <span>{r.label}</span><span>{r.value}</span>
                  </div>
                  <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${r.pct}%`, background: r.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Study Streak — dark card */}
        <div className="bg-gradient-to-br from-[#0f172a] to-[#1e1b4b] dark:from-[#0D121F] dark:to-[#0f1628] rounded-[28px] border border-slate-800/60 shadow-sm p-6 flex flex-col justify-between overflow-hidden relative">
          <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Flame className="w-4.5 h-4.5 text-amber-500 fill-amber-500" />
              </div>
              <p className="text-xs font-black text-white">Study Streak</p>
            </div>
            <div className="flex items-end gap-1 mb-1">
              <span className="text-5xl font-black text-white leading-none">{streakDays}</span>
              <span className="text-lg font-bold text-amber-400 mb-1.5">days</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Keep going. You're performing above average.</p>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-2">This Week</p>
            <div className="flex gap-1.5">
              {['M','T','W','T','F','S','S'].map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className={`w-full aspect-square rounded-lg ${weeklyActivity[i] ? 'bg-amber-500' : 'bg-slate-800'}`} />
                  <span className="text-[8px] text-slate-500 font-bold">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority Alerts */}
        <div className="bg-white dark:bg-[#121826] rounded-[28px] border border-slate-100 dark:border-slate-800/60 shadow-sm p-5 flex flex-col gap-3">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Priority Alerts</p>
          {[
            { icon: <CalendarCheck className="w-4.5 h-4.5 text-blue-500" />, label: 'Next Class', value: 'Data Structures - 10:30 AM', dot: 'bg-blue-500' },
            { icon: attendanceRate < 75 ? <AlertTriangle className="w-4.5 h-4.5 text-red-500" /> : <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />, label: attendanceRate < 75 ? 'Attendance Warning' : 'Attendance OK', value: attendanceRate < 75 ? `Only ${attendanceRate}% — minimum 75% required` : `${attendanceRate}% — Healthy`, dot: attendanceRate < 75 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500' },
            { icon: <FileText className="w-4.5 h-4.5 text-amber-500" />, label: 'Upcoming Exam', value: 'DSP — End Semester', dot: 'bg-amber-500' },
            { icon: <Award className="w-4.5 h-4.5 text-violet-500" />, label: 'Semester Progress', value: `${creditPct}% of credits completed`, dot: 'bg-violet-500' },
          ].map((a, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-900/60 transition-colors">
              <span className="text-sm shrink-0 mt-0.5">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${a.dot}`} />
                  <p className="text-[10px] font-black text-slate-600 dark:text-slate-300">{a.label}</p>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">{a.value}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* â”€â”€ SECTION 3: COURSE PROGRESS CENTER â”€â”€ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-black text-slate-800 dark:text-white tracking-tight">Course Progress</h2>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{courseCount} active subjects this semester</p>
          </div>
          <a href="/student/courses" className="text-xs font-bold text-blue-500 hover:text-blue-600 dark:text-blue-400 transition-colors">View all →</a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.slice(0, 6).map((c, i) => {
            const gradients = ['from-blue-500 to-cyan-400','from-violet-500 to-purple-400','from-emerald-500 to-teal-400','from-amber-500 to-orange-400','from-rose-500 to-pink-400','from-indigo-500 to-blue-400'];
            return (
              <motion.div key={c.courseID}
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/60 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center shadow-md`}>
                    <BookOpen className="w-4.5 h-4.5 text-white" />
                  </div>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${c.marks != null ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' : 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400'}`}>
                    {c.marks != null ? 'Graded' : 'In Progress'}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white leading-tight mb-0.5 line-clamp-1">{c.courseName}</h3>
                <p className="text-[10px] text-slate-400 font-semibold mb-3">{c.credits} Credits · {c.facultyName || 'Faculty TBD'}</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <span>Progress</span><span>{c.marks != null ? `${c.marks.toFixed(0)}/100` : '—'}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${gradients[i % gradients.length]} transition-all duration-700`}
                      style={{ width: c.marks != null ? `${Math.min(c.marks, 100)}%` : '35%' }} />
                  </div>
                </div>
                {c.gpa != null && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/40 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-bold">Course GPA</span>
                    <span className="text-sm font-black text-blue-500">{c.gpa.toFixed(1)}</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* â”€â”€ SECTION 4: ACHIEVEMENTS + ACTIVITY TIMELINE â”€â”€ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="grid grid-cols-1 lg:grid-cols-5 gap-6"
      >
        {/* Achievement System — 3 cols */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-800 dark:text-white tracking-tight">Achievements</h2>
            <span className="text-[10px] font-bold text-violet-500 bg-violet-50 dark:bg-violet-950/30 px-2.5 py-1 rounded-full">
              {achievements.filter(a => a.earned).length} / {achievements.length} Earned
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a, i) => (
              <div key={i} className={`rounded-[20px] p-4 border transition-all duration-200 hover:-translate-y-0.5 ${a.earned ? 'bg-white dark:bg-[#121826] border-slate-100 dark:border-slate-800/60 shadow-sm hover:shadow-md' : 'bg-slate-50/60 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/40 opacity-50'}`}>
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${a.color} flex items-center justify-center text-xl mb-3 ${!a.earned ? 'grayscale' : 'shadow-md'}`}>{a.icon}</div>
                <p className="text-xs font-black text-slate-800 dark:text-white leading-tight">{a.label}</p>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{a.desc}</p>
                {a.earned && (
                  <div className="mt-2 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[9px] font-bold text-emerald-500">Earned</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Activity Timeline — 2 cols */}
        <div className="lg:col-span-2 bg-white dark:bg-[#121826] rounded-[28px] border border-slate-100 dark:border-slate-800/60 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-slate-800 dark:text-white tracking-tight">Recent Activity</h2>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Timeline</span>
          </div>
          <div className="space-y-0 flex-1">
            {timeline.map((t, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-xl ${t.color} flex items-center justify-center text-sm shrink-0`}>{t.icon}</div>
                  {i < timeline.length - 1 && <div className="w-px flex-1 bg-slate-100 dark:bg-slate-800 my-1" />}
                </div>
                <div className="pb-4">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">{t.label}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">{t.sub}</p>
                  <p className="text-[9px] text-slate-300 dark:text-slate-600 font-bold mt-0.5">{t.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <a href="/student/attendance" className="text-[10px] font-bold text-blue-500 hover:text-blue-600 dark:text-blue-400 transition-colors">View full activity log →</a>
          </div>
        </div>
      </motion.div>

    </div>
  );
}


// -- Student Profile --
// â”€â”€ Student Profile â”€â”€
export function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/profile')
      .then(r => setProfile(r.data))
      .catch(() => toast.error('Failed to load profile details'))
      .finally(() => setLoading(false)); 
  }, []);

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (profile) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Scholar Key', value: `#${profile.studentID}` }
      }));
    }
  }, [profile]);
  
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
              Scholar File
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            My Scholar <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Profile</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Review your academic node details, registered department alignment, and contact information.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Scholar Key</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-black text-slate-855 dark:text-white tracking-tight font-mono">#{profile?.studentID}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">System unique register ID</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Major Division</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-black text-slate-855 dark:text-white tracking-tight">{profile?.departmentName || 'N/A'}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Enrolled academic division</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Ledger Status</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-xl font-black text-emerald-500 tracking-tight flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-5 h-5 text-emerald-500" /> Active Registry
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Current registration state</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-500/10">
          {profile?.firstName?.charAt(0)}{profile?.lastName?.charAt(0)}
        </div>
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">{profile?.firstName} {profile?.lastName}</h2>
          <p className="text-sm text-slate-455 dark:text-slate-500 font-semibold">{profile?.departmentName || 'General Academics'} â€¢ Student Scholar</p>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 gap-6"
      >
        {[
          ['Student ID', profile?.studentID, 'font-mono text-sm'], 
          ['Email Address', profile?.email || 'N/A', 'text-sm'], 
          ['Phone Number', profile?.phoneNumber || 'N/A', 'text-sm'], 
          ['Date of Birth', profile?.dateOfBirth || 'N/A', 'text-sm'], 
          ['Department Node', profile?.departmentName || 'N/A', 'text-sm']
        ].map(([label, value, extraClass], i) => (
          <div key={i} className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{label}</p>
            <p className={`font-bold text-slate-850 dark:text-white ${extraClass}`}>{value}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// â”€â”€ Student Courses â”€â”€
export function StudentCourses() {
  const [courses, setCourses] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/courses')
      .then(r => setCourses(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (courses.length > 0) {
      const totalCredits = courses.reduce((acc, c) => acc + c.credits, 0);
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Credits Enrolled', value: `${totalCredits} Units` }
      }));
    }
  }, [courses]);

  if (loading) return <SkeletonLoader type="list" />;

  const totalCourses = courses.length;
  const totalCredits = courses.reduce((acc, c) => acc + c.credits, 0);
  const completedCredits = courses.filter(c => c.marks != null && c.marks >= 40).reduce((acc, c) => acc + c.credits, 0);
  const avgGpa = courses.filter(c => c.gpa != null).length > 0 ? (courses.filter(c => c.gpa != null).reduce((acc, c) => acc + c.gpa, 0) / courses.filter(c => c.gpa != null).length).toFixed(2) : '0.00';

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
              Academic Cohorts
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            My Enrolled <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Courses</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Evaluate your active course schedule, credit limits, advisor mapping, and grades statuses.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Enrolled</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalCourses}</span>
            <span className="text-xs font-bold text-slate-500">Classes</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Registered semester items</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Credits Enrolled</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalCredits}</span>
            <span className="text-xs font-bold text-indigo-500">Units</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Total credit value load</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Credits Completed</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{completedCredits}</span>
            <span className="text-xs font-bold text-emerald-500">Earned</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Passing credit score counts</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average GPA</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{avgGpa}</span>
            <span className="text-xs font-bold text-purple-500">Points</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Current mean course GPAs</p>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: Reveal storytelling */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {courses.map((c, i) => (
          <div key={c.courseID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-5 shadow-md shadow-blue-500/10">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-black text-lg text-slate-850 dark:text-white mb-2 tracking-tight leading-tight">{c.courseName}</h3>
            <p className="text-xs text-slate-450 dark:text-slate-550 font-semibold mb-4">{c.departmentName} â€¢ {c.credits} Credits</p>
            
            <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800/40">
              <span className="text-slate-400 font-bold">Faculty Advisor:</span>
              <span className="text-slate-655 dark:text-slate-350 font-bold">{c.facultyName}</span>
            </div>

            {c.grade && (
              <div className="mt-3 flex justify-between items-center text-[10px] font-bold">
                <span className="text-slate-400">Letter Grade:</span>
                <span className={`px-2 py-0.5 rounded-full border ${c.grade === 'F' ? 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-450 border-red-100 dark:border-red-900/30' : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30'}`}>{c.grade}</span>
              </div>
            )}
            
            {c.marks != null && (
              <div className="mt-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3 border border-slate-100/50 dark:border-slate-800/30 flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold">Marks: <span className="text-slate-800 dark:text-white">{c.marks.toFixed(1)}</span></span>
                <span className="text-slate-400 font-bold">GPA: <span className="text-blue-500">{c.gpa?.toFixed(1)}</span></span>
              </div>
            )}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// â”€â”€ Student Attendance â”€â”€
export function StudentAttendance() {
  const [data, setData] = useState<any>(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/attendance')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Attendance Rate', value: `${data.overallPercentage}%` }
      }));
    }
  }, [data]);

  if (loading) return <SkeletonLoader type="dashboard" />;

  const overall = data?.overallPercentage || 0;
  const statusLabel = overall >= 75 ? 'Nominal Presence' : 'Critical Attendance';

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-450 border border-indigo-100 dark:border-indigo-900/40">
              Presence Ledger
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            My Active <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Attendance</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Audit your cumulative presence ratios, session logs, and individual class warning status lines.
          </p>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Combined Presence</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{overall}%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Overall presence rating</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Present Classes</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{data?.totalPresent || 0}</span>
            <span className="text-xs font-bold text-emerald-500">Sessions</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Confirmed present logs</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Sessions</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{data?.totalClasses || 0}</span>
            <span className="text-xs font-bold text-indigo-500">Sessions</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">All registered session nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Presence Status</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-xl font-black tracking-tight ${overall >= 75 ? 'text-emerald-500' : 'text-red-500'}`}>{statusLabel}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Roster regulation checkpoint</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 animate-slide-up">
        <div className="space-y-4 flex-1">
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
            Attendance Health Index
          </span>
          <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Presence Status Tracker</h3>
          <p className="text-xs text-slate-400">Keep attendance above 75% per course to satisfy class rules. Contact course advisors to manage absences.</p>
        </div>
        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="3" />
            <circle 
              cx="18" 
              cy="18" 
              r="15.915" 
              fill="none" 
              stroke={overall >= 75 ? '#10b981' : '#ef4444'}
              strokeWidth="3.4" 
              strokeDasharray={`${overall} 100`} 
              strokeLinecap="round" 
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-xl font-black text-slate-800 dark:text-white leading-none block">{overall}%</span>
            <span className="text-[8px] text-slate-400 font-bold uppercase block mt-1">Overall</span>
          </div>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: Storytelling reveal */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {data?.courseSummary?.map((c: any, i: number) => (
          <div key={c.courseID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300">
            <h3 className="font-black text-lg text-slate-855 dark:text-white mb-3 tracking-tight leading-tight">{c.courseName}</h3>
            
            <div className="flex items-center justify-between mb-3 text-xs pt-3">
              <span className="text-slate-400 font-bold">{c.attended} / {c.totalClasses} classes</span>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${c.percentage >= 75 ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30' : 'bg-red-50 dark:bg-red-950/30 text-red-655 dark:text-red-400 border-red-100 dark:border-red-900/30'}`}>{c.percentage}%</span>
            </div>

            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${c.percentage >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
                style={{ width: `${Math.min(c.percentage, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// â”€â”€ Student Marks â”€â”€
export function StudentMarks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/marks')
      .then(r => setMarks(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);

  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (marks.length > 0) {
      const graded = marks.filter(m => m.gpa != null);
      if (graded.length > 0) {
        const completedGpa = (graded.reduce((acc, m) => acc + m.gpa, 0) / graded.length).toFixed(2);
        window.dispatchEvent(new CustomEvent('cc-metric-update', {
          detail: { label: 'Transcript GPA', value: completedGpa }
        }));
      }
    }
  }, [marks]);

  const downloadReport = () => { 
    const refId = user?.refId; 
    if (refId) window.open(`/api/reports/student-card/${refId}`, '_blank'); 
  };

  if (loading) return <SkeletonLoader type="table" />;

  const totalCredits = marks.reduce((acc, m) => acc + m.credits, 0);
  const gradedCount = marks.filter(m => m.marks != null).length;
  const gradedAvg = gradedCount > 0 ? (marks.filter(m => m.marks != null).reduce((acc, m) => acc + m.marks, 0) / gradedCount).toFixed(1) : 'N/A';
  const completedGpa = marks.filter(m => m.gpa != null).length > 0 ? (marks.filter(m => m.gpa != null).reduce((acc, m) => acc + m.gpa, 0) / marks.filter(m => m.gpa != null).length).toFixed(2) : '0.00';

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
              Academic Transcript
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Marks & <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Grades</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Monitor exam performance ratios, cumulative grade letter values, and export final PDFs.
          </p>
        </div>

        {/* 4. QUICK ACTIONS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button 
            onClick={downloadReport} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/10"
          >
            <Download className="w-4.5 h-4.5" /> 
            Report Card (PDF)
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Class Workload</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{totalCredits}</span>
            <span className="text-xs font-bold text-slate-500">Credits</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Total credit value weight</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Evaluated Courses</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{gradedCount}</span>
            <span className="text-xs font-bold text-emerald-500">Classes</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Completed evaluation rows</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average Score</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{gradedAvg}</span>
            <span className="text-xs font-bold text-indigo-500">Marks</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Mean exam marks index</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Cumulative GPA</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-855 dark:text-white tracking-tight">{completedGpa}</span>
            <span className="text-xs font-bold text-pink-500">Points</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Average grade index score</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT */}
      {marks.filter(m => m.marks != null).length > 0 && (
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 animate-slide-up">
          <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-4">Course Marks Curve</h3>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marks.filter(m => m.marks != null)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-855" />
                <XAxis dataKey="courseName" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }} contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="marks" fill="url(#studentMarksGrad)" radius={[10, 10, 0, 0]} />
                <defs>
                  <linearGradient id="studentMarksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: Table inside premium card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Report Ledger</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing semester transcript record lines</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-MARK-TRANS</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">Course Name</th>
                <th className="py-4 px-6">Credits</th>
                <th className="py-4 px-6">Marks Score</th>
                <th className="py-4 px-6">Grade Letter</th>
                <th className="py-4 px-6 text-right">Calculated GPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {marks.map(m => (
                <tr key={m.courseID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-855 dark:text-white">{m.courseName}</td>
                  <td className="py-4 px-6 text-slate-550">{m.credits} Credits</td>
                  <td className="py-4 px-6 font-semibold text-slate-650 dark:text-slate-450">{m.marks?.toFixed(1) ?? 'Pending'}</td>
                  <td className="py-4 px-6">
                    {m.grade !== 'Pending' ? (
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${m.grade === 'F' ? 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-455 border-red-100 dark:border-red-900/30' : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30'}`}>{m.grade}</span>
                    ) : (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-50 dark:bg-slate-900 text-slate-400 border border-slate-200/50 dark:border-slate-800">Pending</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right font-bold text-blue-500">{m.gpa?.toFixed(1) ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

// â”€â”€ GPA Calculator â”€â”€
export function GpaCalculator() {
  const [data, setData] = useState<any>(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/gpa')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'CGPA Scale', value: data.cgpa?.toFixed(2) }
      }));
    }
  }, [data]);

  if (loading) return <SkeletonLoader type="dashboard" />;

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-655 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              GPA Evaluator
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            GPA <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Calculator</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Evaluate your cumulative Grade Point Average and credit values scale rules.
          </p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-8 max-w-lg text-center mx-auto space-y-6 animate-slide-up">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white mx-auto shadow-md shadow-blue-500/10">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <p className="text-6xl font-black text-slate-855 dark:text-white tracking-tight leading-none">{data?.cgpa?.toFixed(2)}</p>
          <p className="text-xs font-bold text-slate-400 mt-3.5 uppercase tracking-widest">Cumulative GPA Score</p>
        </div>
        <div className="flex justify-center gap-12 pt-6 border-t border-slate-50 dark:border-slate-800/40">
          <div>
            <p className="text-2xl font-black text-slate-800 dark:text-white">{data?.totalCredits}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Credits</p>
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800 dark:text-white">{data?.totalCourses}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Courses</p>
          </div>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 shadow-sm"
      >
        <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-6">GPA Scale Mapping</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            ['â‰¥ 80 marks', '4.0 GPA', 'text-blue-500'], 
            ['â‰¥ 70 marks', '3.5 GPA', 'text-cyan-500'], 
            ['â‰¥ 60 marks', '3.0 GPA', 'text-indigo-500'], 
            ['â‰¥ 50 marks', '2.5 GPA', 'text-purple-500'], 
            ['â‰¥ 40 marks', '2.0 GPA', 'text-pink-500'], 
            ['< 40 marks', '0.0 GPA', 'text-red-500']
          ].map(([marks, gpa, textClass], i) => (
            <div key={i} className="bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-4 text-center">
              <p className="text-xs font-bold text-slate-400 mb-1">{marks}</p>
              <p className={`text-lg font-black ${textClass}`}>{gpa}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// â”€â”€ Student Progress â”€â”€
export function StudentProgress() {
  const [data, setData] = useState<any>(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/student/progress')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data?.courses?.length > 0) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Graded Classes', value: `${data.courses.length} Completed` }
      }));
    }
  }, [data]);

  if (loading) return <SkeletonLoader type="dashboard" />;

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
              Performance Insights
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Academic <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Progress</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Evaluate your semester progress trends, GPA distributions, and relative course marks.
          </p>
        </div>
      </div>

      <div className="premium-divider" />

      {data?.courses?.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Chart 1: Course Performance */}
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
            <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-6">Course Performance Score</h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.courses}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-850" />
                  <XAxis dataKey="course" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }} contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="marks" fill="url(#performanceGrad1)" radius={[10, 10, 0, 0]} />
                  <defs>
                    <linearGradient id="performanceGrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: GPA by Course */}
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
            <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase mb-6">GPA Point Level</h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.courses}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-850" />
                  <XAxis dataKey="course" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 4.5]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }} contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="gpa" fill="url(#gpaGrad)" radius={[10, 10, 0, 0]} />
                  <defs>
                    <linearGradient id="gpaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}
      {data?.courses?.length === 0 && (
        <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-12 text-center text-slate-400 select-none animate-slide-up">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 text-slate-350" />
          <p className="font-bold">No progress indicators yet</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Please attend classes and submit graded reports to generate a curve.</p>
        </div>
      )}
    </div>
  );
}

// â”€â”€ Student AI Tools â”€â”€
export function AiTools() {
  const [tab, setTab] = useState<'chat' | 'resume' | 'predict' | 'recommend'>('chat');
  const [chatMsg, setChatMsg] = useState(''); 
  const [chatHistory, setChatHistory] = useState<{ role: string; text: string }[]>([]);
  const [resumeText, setResumeText] = useState(''); 
  const [resumeResult, setResumeResult] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null); 
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Update dynamic metric state in sticky header
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('cc-metric-update', {
      detail: { label: 'AI Console', value: 'Active Service' }
    }));
  }, []);

  const sendChat = async () => {
    if (!chatMsg.trim()) return;
    setChatHistory(prev => [...prev, { role: 'user', text: chatMsg }]);
    setLoading(true);
    try { 
      const res = await api.post('/api/ai/chat', { message: chatMsg }); 
      setChatHistory(prev => [...prev, { role: 'bot', text: res.data.response }]); 
      setChatMsg(''); 
    } catch { 
      toast.error('Failed to run chatbot query'); 
    } finally { 
      setLoading(false); 
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) { toast.error('Paste resume text'); return; }
    setLoading(true);
    try { 
      const res = await api.post('/api/ai/resume-analyze', { resumeText }); 
      setResumeResult(res.data); 
    } catch { 
      toast.error('Failed to analyze resume'); 
    } finally { 
      setLoading(false); 
    }
  };

  const predict = async () => {
    setLoading(true);
    try { 
      const res = await api.post('/api/ai/predict', { studentID: 0 }); 
      setPrediction(res.data); 
    } catch { 
      toast.error('Failed to run prediction'); 
    } finally { 
      setLoading(false); 
    }
  };

  const getRecommendations = async () => {
    setLoading(true);
    try { 
      const res = await api.get('/api/ai/recommendations'); 
      setRecommendations(res.data); 
    } catch { 
      toast.error('Failed to load study recommendations'); 
    } finally { 
      setLoading(false); 
    }
  };

  const tabs = [
    { id: 'chat' as const, icon: MessageSquare, label: 'AI Chatbot' },
    { id: 'resume' as const, icon: FileText, label: 'Resume Analyzer' },
    { id: 'predict' as const, icon: Target, label: 'Performance Prediction' },
    { id: 'recommend' as const, icon: Sparkles, label: 'Study Recommendations' },
  ];

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#121826] rounded-[32px] p-6 md:p-8 border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-655 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Cognitive Engine
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            AI Cognitive <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Tools</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Unleash LLM chatbot services, optimize resume files, run graduation prediction, and receive study reviews.
          </p>
        </div>
      </div>

      {/* Tab selection strip */}
      <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 select-none">
        {tabs.map(t => (
          <button 
            key={t.id} 
            onClick={() => setTab(t.id)} 
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              tab === t.id 
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/10' 
                : 'bg-white dark:bg-[#121826] border border-slate-100 dark:border-slate-800 text-slate-660 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Panel contents */}
      <div className="space-y-6">
        {tab === 'chat' && (
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 space-y-6 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
              <div>
                <h3 className="text-sm font-black text-slate-855 dark:text-white uppercase tracking-wider">Academics Chatbot</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Interactive virtual assistant console</p>
              </div>
              <Bot className="w-5 h-5 text-blue-500 animate-bounce" />
            </div>

            <div className="h-80 overflow-y-auto mb-4 space-y-4 pr-2">
              {chatHistory.length === 0 && (
                <div className="text-center text-slate-400 py-16">
                  <Bot className="w-12 h-12 mx-auto mb-4 text-purple-400 dark:text-purple-300" />
                  <p className="font-bold">Ask me anything about academics!</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Get guidance on GPA scale, coursework parameters, and target careers.</p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-[24px] px-5 py-3 text-xs leading-relaxed font-semibold shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-650 text-white rounded-br-none' 
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-300 rounded-bl-none border border-slate-100 dark:border-slate-800'
                  }`}>
                    {msg.text.split('\n').map((line, j) => <p key={j}>{line}</p>)}
                  </div>
                </div>
              ))}
              {loading && chatHistory[chatHistory.length - 1]?.role === 'user' && (
                <div className="flex justify-start">
                  <div className="bg-slate-50 dark:bg-slate-900 text-slate-450 border border-slate-100 dark:border-slate-800 rounded-[24px] rounded-bl-none px-5 py-3 text-xs flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4 border-t border-slate-100 dark:border-slate-800/40">
              <input 
                value={chatMsg} 
                onChange={e => setChatMsg(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && sendChat()} 
                className="w-full h-11 px-4 rounded-xl text-xs outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-white" 
                placeholder="Ask about GPA, attendance thresholds, career paths..." 
              />
              <button onClick={sendChat} disabled={loading} className="px-5 rounded-xl text-white font-bold bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md transition-all flex items-center justify-center cursor-pointer shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {tab === 'resume' && (
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 space-y-6 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
              <div>
                <h3 className="text-sm font-black text-slate-855 dark:text-white uppercase tracking-wider">Resume Analyzer</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Parse resume parameters and extract keywords metrics</p>
              </div>
              <FileText className="w-5 h-5 text-cyan-500" />
            </div>

            <textarea 
              value={resumeText} 
              onChange={e => setResumeText(e.target.value)} 
              className="w-full px-4 py-3 rounded-xl text-xs outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-white resize-none font-medium" 
              rows={6} 
              placeholder="Paste your CV / resume text here for analytical scoring..." 
            />

            <button onClick={analyzeResume} disabled={loading} className="h-11 px-6 rounded-full text-white font-bold text-xs bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-md transition-all cursor-pointer">
              {loading ? 'Analyzing Profile...' : 'Analyze Resume'}
            </button>

            {resumeResult && (
              <div className="space-y-6 pt-6 border-t border-slate-50 dark:border-slate-800/40 animate-slide-up">
                <div className="flex items-center gap-5">
                  <div className={`w-20 h-20 rounded-[24px] flex items-center justify-center text-3xl font-black text-white ${
                    resumeResult.score >= 75 ? 'bg-emerald-500' : resumeResult.score >= 50 ? 'bg-amber-500' : 'bg-red-500'
                  }`}>
                    {resumeResult.score}
                  </div>
                  <div>
                    <p className="text-lg font-black text-slate-800 dark:text-white leading-tight">Evaluation Rating</p>
                    <p className="text-xs text-slate-400 mt-1">{resumeResult.totalKeywords} career keywords matched in database</p>
                  </div>
                </div>

                {resumeResult.keywordsFound?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Matched Keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {resumeResult.keywordsFound.map((k: string, i: number) => (
                        <span key={i} className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/40">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-5">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Advisor Feedback</p>
                  <p className="text-xs text-slate-700 dark:text-slate-355 leading-relaxed font-semibold">{resumeResult.feedback}</p>
                </div>

                {resumeResult.suggestions?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Improvement Suggestions</p>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-655 dark:text-slate-400 font-semibold">
                      {resumeResult.suggestions.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'predict' && (
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 space-y-6 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
              <div>
                <h3 className="text-sm font-black text-slate-855 dark:text-white uppercase tracking-wider">Performance Prediction</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Forecast academic progress outcomes and graduating risk indicators</p>
              </div>
              <Target className="w-5 h-5 text-blue-500" />
            </div>

            <button onClick={predict} disabled={loading} className="h-11 px-6 rounded-full text-white font-bold text-xs bg-gradient-to-r from-blue-500 to-indigo-500 hover:shadow-md transition-all cursor-pointer">
              {loading ? 'Evaluating Model...' : 'Run Prediction Model'}
            </button>

            {prediction && (
              <div className="space-y-6 pt-6 border-t border-slate-50 dark:border-slate-800/40 animate-slide-up">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-5 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Graduation Prob</p>
                    <p className="text-3xl font-black text-blue-500">{(prediction.graduationProbability * 100).toFixed(0)}%</p>
                  </div>
                  <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-5 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Projected GPA</p>
                    <p className="text-3xl font-black text-cyan-500">{prediction.projectedCGPA}</p>
                  </div>
                  <div className="bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-5 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Risk Indicator</p>
                    <p className={`text-3xl font-black ${prediction.riskLevel.includes('High') ? 'text-red-500' : 'text-emerald-500'}`}>{prediction.riskLevel}</p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100/50 dark:border-slate-800/30 p-5">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Statistical Insights</p>
                  <p className="text-xs text-slate-700 dark:text-slate-355 leading-relaxed font-semibold">{prediction.insights}</p>
                </div>

                {prediction.recommendations?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Risk Mitigation Suggestions</p>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-655 dark:text-slate-400 font-semibold">
                      {prediction.recommendations.map((r: string, i: number) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'recommend' && (
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 space-y-6 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
              <div>
                <h3 className="text-sm font-black text-slate-855 dark:text-white uppercase tracking-wider">Study Recommendations</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Generate optimized study hour loads per course metrics</p>
              </div>
              <Sparkles className="w-5 h-5 text-purple-500 dark:text-purple-400 animate-pulse" />
            </div>

            <button onClick={getRecommendations} disabled={loading} className="h-11 px-6 rounded-full text-white font-bold text-xs bg-gradient-to-r from-blue-500 to-indigo-500 hover:shadow-md transition-all cursor-pointer animate-delay-100">
              {loading ? 'Consulting Model...' : 'Get Study Guide'}
            </button>

            {recommendations && (
              <div className="space-y-6 pt-6 border-t border-slate-50 dark:border-slate-800/40 animate-slide-up">
                <div className="bg-blue-50 dark:bg-blue-950/20 rounded-2xl border border-blue-100/50 dark:border-blue-900/30 p-5 text-blue-700 dark:text-blue-400 font-bold text-xs leading-relaxed">
                  {recommendations.overallAdvice}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {recommendations.recommendations?.map((r: any, i: number) => (
                    <div key={i} className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-black text-sm text-slate-855 dark:text-white leading-tight">{r.course}</h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                          r.priority === 'High' 
                            ? 'bg-red-50 dark:bg-red-950/30 text-red-650 dark:text-red-400 border-red-100 dark:border-red-900/30' 
                            : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30'
                        }`}>
                          {r.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-455 leading-relaxed font-semibold">{r.suggestion}</p>
                      <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wide pt-2">Recommended: {r.hoursPerWeek} hrs / week</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// â”€â”€ Student Notifications (Announcements) â”€â”€
export function StudentNotifications() {
  const [data, setData] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    api.get('/api/announcements')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false)); 
  }, []);
  
  // Update dynamic metric state in sticky header
  useEffect(() => {
    if (data.length > 0) {
      window.dispatchEvent(new CustomEvent('cc-metric-update', {
        detail: { label: 'Announcements', value: `${data.length} Notices` }
      }));
    }
  }, [data]);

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
              Broadcasting Board
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Campus <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Announcements</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Keep track of notifications published by faculty advisors, department heads, and campus admins.
          </p>
        </div>
      </div>

      <div className="premium-divider" />

      {/* 6. SUPPORTING DATA AREA: Storytelling reveal */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        {data.map((a, i) => (
          <div key={a.announcementID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-1px] transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-blue-500" />
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-black text-base text-slate-850 dark:text-white tracking-tight leading-tight">{a.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/30 text-indigo-655 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">Target: {a.roleVisibility}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed font-semibold">{a.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-3 border-t border-slate-50 dark:border-slate-800/40 font-bold">
                  <span>By {a.createdBy}</span>
                  <span>â€¢</span>
                  <span className="font-mono">{new Date(a.createdDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {data.length === 0 && (
          <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-12 text-center text-slate-400 select-none animate-slide-up">
            <Bell className="w-12 h-12 mx-auto mb-3 text-slate-350 dark:text-slate-700 animate-pulse" />
            <p className="font-bold">No announcements published yet</p>
            <p className="text-[10px] text-slate-400 mt-0.5">You will be notified once updates are broadcasted.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
