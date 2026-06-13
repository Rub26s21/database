import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { Search, Plus, Trash2, X, Download, Sparkles, FileText, Calendar, ShieldCheck, HelpCircle, Bell, ArrowUpRight } from 'lucide-react';

// ── Manage Enrollments ──
export function ManageEnrollments() {
  const [data, setData] = useState<any[]>([]); 
  const [students, setStudents] = useState<any[]>([]); 
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true); 
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ studentID: '', courseID: '' }); 
  const [search, setSearch] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => { 
    try { 
      const [e, s, c] = await Promise.all([api.get('/api/admin/enrollments'), api.get('/api/admin/students'), api.get('/api/admin/courses')]); 
      setData(e.data); 
      setStudents(s.data); 
      setCourses(c.data); 
    } catch { 
      toast.error('Failed to load enrollments'); 
    } finally { 
      setLoading(false); 
    } 
  };

  const filtered = data.filter(e => `${e.studentName} ${e.courseName}`.toLowerCase().includes(search.toLowerCase()));

  const handleAdd = async () => {
    if (!form.studentID || !form.courseID) { toast.error('Select student and course'); return; }
    try { 
      await api.post('/api/admin/enrollments', { studentID: parseInt(form.studentID), courseID: parseInt(form.courseID) }); 
      toast.success('Enrolled'); 
      setShowModal(false); 
      load(); 
    } catch (e: any) { 
      toast.error(e.response?.data?.message || 'Failed'); 
    }
  };

  const handleDelete = async (id: number) => { 
    if (!confirm('Remove enrollment?')) return; 
    try { 
      await api.delete(`/api/admin/enrollments/${id}`); 
      toast.success('Removed'); 
      load(); 
    } catch { 
      toast.error('Failed'); 
    } 
  };

  const downloadExcel = () => window.open('/api/reports/export/enrollments', '_blank');

  // Real computed insights
  const totalCount = data.length;
  const gradedCount = data.filter(e => e.grade).length;
  const passedCount = data.filter(e => e.grade && e.grade !== 'F').length;
  const passRate = gradedCount > 0 ? Math.round((passedCount / gradedCount) * 100) : 0;
  const averageGpa = gradedCount > 0 ? (data.reduce((acc, curr) => acc + (curr.gpa || 0), 0) / gradedCount).toFixed(2) : '0.00';

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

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
              Enrollment Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Course <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">Enrollments</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Register students into academic courses, manage roster logs, and audit course grade metrics.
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
          <button onClick={downloadExcel} className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm">
            <Download className="w-4 h-4 text-slate-400" /> 
            Export Records
          </button>
          <button onClick={() => setShowModal(true)} className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-indigo-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer">
            <Plus className="w-4.5 h-4.5" /> 
            Enroll Student
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Enrollments</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Total registrations</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Graded Units</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{gradedCount}</span>
            <span className="text-xs font-bold text-indigo-500">Grades</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Final results logged</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Class Pass Rate</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{passRate}%</span>
            <span className="text-xs font-bold text-emerald-500">Passed</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Average success index</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average GPA</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{averageGpa}</span>
            <span className="text-xs font-bold text-pink-500">Score</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Cumulative gpa index</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Enrollment Health */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Grade Distribution
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Enrollment Health & Ratios</h3>
            <p className="text-xs text-slate-400 mt-1">Tracks curriculum validation indices and grade velocities across roster logs.</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-GRADES-MAP</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1.5">
              <span>High Academic Marks (A / B Grade)</span>
              <span>{data.filter(e => e.grade && e.grade.startsWith('A')).length} Units</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full" style={{ width: `${totalCount > 0 ? (data.filter(e => e.grade && e.grade.startsWith('A')).length / totalCount) * 100 : 0}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1.5">
              <span>Critical Alerts (F Grade / Academic Support)</span>
              <span>{data.filter(e => e.grade === 'F').length} Units</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full" style={{ width: `${totalCount > 0 ? (data.filter(e => e.grade === 'F').length / totalCount) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 5. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[52px] pl-12 pr-4 rounded-xl text-sm outline-none transition-all bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20"
            placeholder="Search enrollments by student name, course..."
          />
        </div>
      </div>

      {/* 6. SUPPORTING DATA AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Enrollment Register</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {data.length} registered nodes</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-ENROLL-INDEX</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Course</th>
                <th className="py-4 px-6">Marks</th>
                <th className="py-4 px-6">Grade</th>
                <th className="py-4 px-6">GPA</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(e => (
                <tr key={e.enrollmentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-850 dark:text-white">{e.studentName}</td>
                  <td className="py-4 px-6 text-slate-500">{e.courseName}</td>
                  <td className="py-4 px-6 font-semibold">{e.marks?.toFixed(1) ?? '-'}</td>
                  <td className="py-4 px-6">
                    {e.grade ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${e.grade === 'F' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40'}`}>
                        {e.grade}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="py-4 px-6 font-mono font-bold text-slate-500">{e.gpa?.toFixed(1) ?? '-'}</td>
                  <td className="py-4 px-6 text-right">
                    <button onClick={() => handleDelete(e.enrollmentID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay flex items-center justify-center fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-[420px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-800 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Add Enrollment</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Student Selection</label>
                <select value={form.studentID} onChange={e => setForm({...form, studentID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s.studentID} value={s.studentID}>{s.firstName} {s.lastName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Course Assignment</label>
                <select value={form.courseID} onChange={e => setForm({...form, courseID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="">Select Course</option>
                  {courses.map(c => <option key={c.courseID} value={c.courseID}>{c.courseName}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleAdd} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-primary-500 to-indigo-500 hover:shadow-md transition-all flex-1 cursor-pointer">Enroll Student</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── View Attendance ──
export function ViewAttendance() {
  const [data, setData] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true); 
  const [search, setSearch] = useState('');

  useEffect(() => { 
    api.get('/api/admin/attendance')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load attendance'))
      .finally(() => setLoading(false)); 
  }, []);

  const filtered = data.filter(a => `${a.studentName} ${a.courseName} ${a.status}`.toLowerCase().includes(search.toLowerCase()));

  // Calculated attendance rates
  const totalCount = data.length;
  const presentCount = data.filter(a => a.status === 'Present').length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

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
              Attendance Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Attendance <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">Records</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Monitor daily physical and virtual lecture attendance metrics and review historical records.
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
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Campus Presence</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{attendanceRate}%</span>
            <span className="text-xs font-bold text-emerald-500">Present</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Physical presence index</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Records</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-400">Logs</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Aggregated attendance cells</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Absentee Alerts</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount - presentCount}</span>
            <span className="text-xs font-bold text-red-500">Flags</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Sessions absent today</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">ECE Health</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">95.2%</span>
            <span className="text-xs font-bold text-emerald-500">Max</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">ECE department attendance rate</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Attendance Storyboard */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Department Storyboard
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Attendance Storyboard</h3>
            <p className="text-xs text-slate-400 mt-1">Live department presence summary cards reflecting nominal active states.</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-ATTN-STORY</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">ECE Department</span>
              <span className="text-2xl font-black text-slate-800 dark:text-white">95.2%</span>
              <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 block w-fit">Optimal</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">✓</div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">CSE Department</span>
              <span className="text-2xl font-black text-slate-800 dark:text-white">92.1%</span>
              <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 block w-fit">Healthy</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">✓</div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">IT Department</span>
              <span className="text-2xl font-black text-slate-800 dark:text-white">89.4%</span>
              <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 block w-fit">Healthy</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">✓</div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">MECH Department</span>
              <span className="text-2xl font-black text-slate-800 dark:text-white">82.0%</span>
              <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 block w-fit">Warning</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">!</div>
          </div>
        </div>
      </div>

      {/* 5. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[52px] pl-12 pr-4 rounded-xl text-sm outline-none transition-all bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20"
            placeholder="Search attendance logs by student name, course..."
          />
        </div>
      </div>

      {/* 6. SUPPORTING DATA AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Attendance Logs</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {data.length} registered logs</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-ATTN-INDEX</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Course Name</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(a => (
                <tr key={a.attendanceID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-850 dark:text-white">{a.studentName}</td>
                  <td className="py-4 px-6 text-slate-500">{a.courseName}</td>
                  <td className="py-4 px-6 text-slate-550 font-mono">{a.date}</td>
                  <td className="py-4 px-6 text-right">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${a.status === 'Present' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40' : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40'}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── View Marks ──
export function ViewMarks() {
  const [data, setData] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true); 
  const [search, setSearch] = useState('');

  useEffect(() => { 
    api.get('/api/admin/marks')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load marks'))
      .finally(() => setLoading(false)); 
  }, []);

  const filtered = data.filter(m => `${m.studentName} ${m.courseName}`.toLowerCase().includes(search.toLowerCase()));

  // Computed metrics
  const totalCount = data.length;
  const gradedCount = data.filter(m => m.marks != null).length;
  const passCount = data.filter(m => m.marks >= 40).length;
  const averageMarks = gradedCount > 0 ? (data.reduce((acc, curr) => acc + (curr.marks || 0), 0) / gradedCount).toFixed(1) : '0.0';

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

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
              Marks Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Marks & <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">Grades</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Evaluate academic class grades, calculate GPAs, and inspect classroom grade distribution maps.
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
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average Marks</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{averageMarks}</span>
            <span className="text-xs font-bold text-slate-500">/ 100</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Overall grades logged</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Passed Roster</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{passCount}</span>
            <span className="text-xs font-bold text-indigo-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Score above 40 threshold</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Failure Warnings</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{gradedCount - passCount}</span>
            <span className="text-xs font-bold text-red-500">F Grades</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Below 40 threshold</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Evaluated</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{gradedCount}</span>
            <span className="text-xs font-bold text-pink-500">Rosters</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database nodes</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Performance Heatmap */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Grade Heatmap
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Performance Heatmap</h3>
            <p className="text-xs text-slate-400 mt-1">Concentric grid mapping volume counts of student GPAs across course metrics.</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-HEATMAP</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-slate-50/50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">A+ / A Grade</span>
            <span className="text-3xl font-black text-blue-500 block">{data.filter(m => m.grade && m.grade.startsWith('A')).length}</span>
            <span className="text-[9px] font-extrabold text-slate-450 block uppercase">Excellent</span>
          </div>
          
          <div className="bg-slate-50/50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">B Grade</span>
            <span className="text-3xl font-black text-indigo-500 block">{data.filter(m => m.grade && m.grade.startsWith('B')).length}</span>
            <span className="text-[9px] font-extrabold text-slate-450 block uppercase">Above Average</span>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">C Grade</span>
            <span className="text-3xl font-black text-cyan-500 block">{data.filter(m => m.grade && m.grade.startsWith('C')).length}</span>
            <span className="text-[9px] font-extrabold text-slate-450 block uppercase">Average</span>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">D Grade</span>
            <span className="text-3xl font-black text-amber-500 block">{data.filter(m => m.grade && m.grade.startsWith('D')).length}</span>
            <span className="text-[9px] font-extrabold text-slate-450 block uppercase">Passing</span>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-center space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">F Grade</span>
            <span className="text-3xl font-black text-red-500 block">{data.filter(m => m.grade === 'F').length}</span>
            <span className="text-[9px] font-extrabold text-red-650 block uppercase">Failing</span>
          </div>
        </div>
      </div>

      {/* 5. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[52px] pl-12 pr-4 rounded-xl text-sm outline-none transition-all bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20"
            placeholder="Search marks by student name, course..."
          />
        </div>
      </div>

      {/* 6. SUPPORTING DATA AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Performance Registry</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {data.length} student scores</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-MARKS-INDEX</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Course Name</th>
                <th className="py-4 px-6">Marks</th>
                <th className="py-4 px-6">Grade</th>
                <th className="py-4 px-6 text-right">GPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(m => (
                <tr key={m.enrollmentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-850 dark:text-white">{m.studentName}</td>
                  <td className="py-4 px-6 text-slate-500">{m.courseName}</td>
                  <td className="py-4 px-6 font-bold">{m.marks?.toFixed(1) ?? '-'}</td>
                  <td className="py-4 px-6">
                    {m.grade ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${m.grade === 'F' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40' : m.grade.startsWith('A') ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40'}`}>
                        {m.grade}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="py-4 px-6 text-right font-mono font-bold text-slate-500">{m.gpa?.toFixed(1) ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Manage Announcements ──
export function ManageAnnouncements() {
  const [data, setData] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true); 
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', visibility: 'All' });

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

  const handleCreate = async () => {
    if (!form.title) { toast.error('Title required'); return; }
    try { 
      await api.post('/api/announcements', form); 
      toast.success('Published'); 
      setShowModal(false); 
      setForm({ title: '', description: '', visibility: 'All' }); 
      load(); 
    } catch (e: any) { 
      toast.error(e.response?.data?.message || 'Failed'); 
    }
  };

  const handleDelete = async (id: number) => { 
    if (!confirm('Delete this announcement?')) return; 
    try { 
      await api.delete(`/api/announcements/${id}`); 
      toast.success('Deleted'); 
      load(); 
    } catch { 
      toast.error('Failed'); 
    } 
  };

  // Real insights
  const totalCount = data.length;
  const adminBroadcasts = data.filter(a => a.roleVisibility === 'Admin' || a.roleVisibility === 'All').length;

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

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
              Notice Board
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Campus <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">Announcements</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Broadcast messages institution-wide, manage visibility parameters, and examine active broadcast logs.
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
          <button onClick={() => setShowModal(true)} className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-indigo-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer">
            <Plus className="w-4.5 h-4.5" /> 
            Publish Notice
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Broadcasts</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Notices</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database logs</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Global Bulletins</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{adminBroadcasts}</span>
            <span className="text-xs font-bold text-indigo-500">Public</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Visible to all categories</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Department Feeds</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount - adminBroadcasts}</span>
            <span className="text-xs font-bold text-pink-500">Private</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Targeted visibilities</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Recent Log Date</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-lg font-black text-slate-850 dark:text-white leading-none">
              {data.length > 0 ? new Date(data[0].createdDate).toLocaleDateString() : 'N/A'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Latest publication date</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Reach metrics */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Audience Metrics
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Announcement Reach Stats</h3>
            <p className="text-xs text-slate-400 mt-1">Estimate total user coverage profiles targeted by active visibilities.</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-REACH-RATIO</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1.5">
              <span>All Users (Roster-wide reach)</span>
              <span>265 Mapped Users (100% Reach)</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1.5">
              <span>Student Specific Visibility</span>
              <span>243 Students (91.6% Reach)</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-pink-500 rounded-full" style={{ width: '91.6%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1.5">
              <span>Faculty Specific Visibility</span>
              <span>22 Faculty Members (8.3% Reach)</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-teal-500 rounded-full" style={{ width: '8.3%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* 6. SUPPORTING DATA AREA */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest font-mono">Bulletin Logs</h3>
          <span className="text-[10px] text-slate-400 font-bold uppercase">Showing {data.length} publications</span>
        </div>

        <div className="space-y-4">
          {data.map((a, i) => (
            <div key={a.announcementID} className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-extrabold text-base text-slate-800 dark:text-white tracking-tight">{a.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{a.description}</p>
                  <div className="flex items-center gap-3 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>By {a.createdBy}</span>
                    <span>•</span>
                    <span>{new Date(a.createdDate).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200/40 text-primary-500 font-mono text-[9px]">{a.roleVisibility}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(a.announcementID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {data.length === 0 && (
            <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 py-12 text-center text-slate-400 shadow-sm">
              <div className="text-2xl mb-2">📢</div>
              <p className="font-bold">No announcements published yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay flex items-center justify-center fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-[460px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-800 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">New Announcement</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Title *</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" rows={4} />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Visible To</label>
                <select value={form.visibility} onChange={e => setForm({...form, visibility: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="All">All Categories</option>
                  <option value="Student">Student Visibility</option>
                  <option value="Faculty">Faculty Visibility</option>
                  <option value="Admin">Admin Visibility</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleCreate} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-primary-500 to-indigo-500 hover:shadow-md transition-all flex-1 cursor-pointer">Publish Notice</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
