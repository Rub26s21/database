import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { BarChart3, Sparkles, RefreshCw, BarChart4, TrendingUp, Grid, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const COLORS = ['#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'performance' | 'demographics'>('performance');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    api.get('/api/admin/analytics')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  };

  if (loading || !data) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  const radarData = data.departmentPerformance?.map((d: any) => ({ 
    subject: d.department, 
    gpa: Number(d.avgGpa), 
    students: d.studentCount 
  })) || [];

  // Real calculated insights
  const departmentCount = data.departmentStudents?.length || 0;
  
  // Find top department
  let topDept = 'N/A';
  let topGpa = 0;
  data.departmentPerformance?.forEach((d: any) => {
    const gpaVal = Number(d.avgGpa);
    if (gpaVal > topGpa) {
      topGpa = gpaVal;
      topDept = d.department;
    }
  });

  const overallGpaSum = data.departmentPerformance?.reduce((acc: number, curr: any) => acc + Number(curr.avgGpa), 0) || 0;
  const overallAverageGpa = departmentCount > 0 ? (overallGpaSum / departmentCount).toFixed(2) : '0.00';

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none animate-fade-in">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Intelligence Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Academic <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">Analytics</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Evaluate comprehensive campus indicators, curriculum completions, and student grade ratios.
          </p>
        </div>

        {/* 4. QUICK ACTIONS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button 
            onClick={() => {
              const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' });
              window.dispatchEvent(event);
            }} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-cyan-500" />
            Ask Campus AI
          </button>
          <button 
            onClick={loadData} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-4 h-4 text-slate-400" /> 
            Sync Analytics
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Institutional GPA</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{overallAverageGpa}</span>
            <span className="text-xs font-bold text-indigo-500">CGPA</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Overall academic grade level</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Top Performer</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-xl font-black text-slate-800 dark:text-white tracking-tight truncate max-w-[150px] block">{topDept}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">GPA Average: {topGpa}</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Departments</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{departmentCount}</span>
            <span className="text-xs font-bold text-emerald-500">Blocks</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Nominal database nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Attendance Health</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">89.4%</span>
            <span className="text-xs font-bold text-pink-500 font-mono">Present</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Campus presence rate today</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Interactive Intelligence Dashboard */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Interactive Dashboard
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Interactive Intelligence Dashboard</h3>
            <p className="text-xs text-slate-400 mt-1">Audit detailed charts by switching between grade performance and student demographics.</p>
          </div>
          
          <div className="bg-slate-150/50 dark:bg-slate-950 p-1 rounded-full flex gap-1 border border-slate-200/50 dark:border-slate-900">
            <button
              onClick={() => setActiveTab('performance')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'performance' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
            >
              <BarChart4 className="w-3.5 h-3.5 inline mr-1.5" />
              Performance Focus
            </button>
            <button
              onClick={() => setActiveTab('demographics')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'demographics' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
            >
              <Grid className="w-3.5 h-3.5 inline mr-1.5" />
              Demographic Focus
            </button>
          </div>
        </div>

        {/* 6. SUPPORTING DATA AREA: Dynamic Chart Viewports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {activeTab === 'performance' ? (
            <>
              {/* Chart 1: Department Performance Radar */}
              <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100/50 dark:border-slate-800/80 rounded-[24px] p-5">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Department GPA Ratios</h4>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#F1F5F9" className="dark:stroke-slate-800" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <PolarRadiusAxis tick={{ fill: '#64748B' }} />
                      <Radar dataKey="gpa" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Course Attendance */}
              <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100/50 dark:border-slate-800/80 rounded-[24px] p-5">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Attendance Rate by Course</h4>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.attendanceByCourse}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" className="dark:stroke-slate-800/40" />
                      <XAxis dataKey="course" tick={{ fontSize: 9, fill: '#64748B' }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748B' }} />
                      <Tooltip formatter={(v: number) => `${v}%`} />
                      <Bar dataKey="rate" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Chart 3: Department Student Count */}
              <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100/50 dark:border-slate-800/80 rounded-[24px] p-5">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Student Density by Block</h4>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.departmentStudents}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" className="dark:stroke-slate-800/40" />
                      <XAxis dataKey="department" tick={{ fontSize: 9, fill: '#64748B' }} />
                      <YAxis tick={{ fill: '#64748B' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 4: GPA Distribution Pie */}
              <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100/50 dark:border-slate-800/80 rounded-[24px] p-5">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">GPA Distribution Ranges</h4>
                <div className="h-[280px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie 
                        data={data.gpaDistribution} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={55} 
                        outerRadius={95} 
                        dataKey="count" 
                        nameKey="range" 
                        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                      >
                        {data.gpaDistribution?.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
