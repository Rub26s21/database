import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, X, Sparkles, Download, BookOpen, GraduationCap, Users } from 'lucide-react';

interface Course {
  courseID: number;
  courseName: string;
  credits: number;
  departmentID: number | null;
  departmentName: string;
  facultyID: number | null;
  facultyName: string;
  enrolledCount: number;
}
interface Dept { departmentID: number; departmentName: string; }
interface FacultyMember { facultyID: number; facultyName: string; }

export default function ManageCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState({ courseName: '', credits: '3', departmentID: '', facultyID: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [c, d, f] = await Promise.all([api.get('/api/admin/courses'), api.get('/api/admin/departments'), api.get('/api/admin/faculty')]);
      setCourses(c.data); 
      setDepartments(d.data); 
      setFaculty(f.data);
    } catch { toast.error('Failed to load courses'); } finally { setLoading(false); }
  };

  const filtered = courses.filter(c => {
    const matchesSearch = `${c.courseName} ${c.departmentName} ${c.facultyName}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDept ? c.departmentName === selectedDept : true;
    return matchesSearch && matchesDept;
  });

  const openAdd = () => { 
    setEditing(null); 
    setForm({ courseName: '', credits: '3', departmentID: '', facultyID: '' }); 
    setShowModal(true); 
  };

  const openEdit = (c: Course) => { 
    setEditing(c); 
    setForm({ 
      courseName: c.courseName, 
      credits: c.credits.toString(), 
      departmentID: c.departmentID?.toString() || '', 
      facultyID: c.facultyID?.toString() || '' 
    }); 
    setShowModal(true); 
  };

  const handleSave = async () => {
    if (!form.courseName) { toast.error('Course name required'); return; }
    try {
      const payload = { 
        courseName: form.courseName, 
        credits: parseInt(form.credits) || 3, 
        departmentID: form.departmentID ? parseInt(form.departmentID) : null, 
        facultyID: form.facultyID ? parseInt(form.facultyID) : null 
      };
      if (editing) { 
        await api.put(`/api/admin/courses/${editing.courseID}`, payload); 
        toast.success('Updated'); 
      }
      else { 
        await api.post('/api/admin/courses', payload); 
        toast.success('Created'); 
      }
      setShowModal(false); 
      loadData();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: number) => { 
    if (!confirm('Delete this course?')) return; 
    try { 
      await api.delete(`/api/admin/courses/${id}`); 
      toast.success('Deleted'); 
      loadData(); 
    } catch { toast.error('Failed'); } 
  };

  // Calculate real metrics
  const totalCount = courses.length;
  const totalCredits = courses.reduce((acc, curr) => acc + (curr.credits || 0), 0);
  const avgClassSize = totalCount > 0 ? (courses.reduce((acc, curr) => acc + (curr.enrolledCount || 0), 0) / totalCount).toFixed(1) : '0';

  // Find course with highest enrollment
  let topCourseName = 'None';
  let topCourseCount = 0;
  courses.forEach(c => {
    if (c.enrolledCount > topCourseCount) {
      topCourseCount = c.enrolledCount;
      topCourseName = c.courseName;
    }
  });

  if (loading) return <div className="flex justify-center py-12"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  return (
    <div className="page-container space-y-10 max-w-7xl mx-auto p-4 md:p-8 select-none">
      
      {/* 1. HERO SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              CampusConnect OS
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Course Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-indigo-500 to-cyan-500 bg-clip-text text-transparent">Courses</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Configure academic curriculum courses, credit weights, faculty assignees, and classroom enrollment thresholds.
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
            onClick={openAdd} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" /> 
            Add Course
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Classes</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Courses</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Top Enrollment</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-base font-black text-slate-800 dark:text-white tracking-tight truncate max-w-[150px] block">{topCourseName}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">{topCourseCount} enrolled students</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Accumulated Credits</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCredits}</span>
            <span className="text-xs font-bold text-indigo-500">Points</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Curriculum credit score sum</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Average Capacity</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{avgClassSize}</span>
            <span className="text-xs font-bold text-pink-500">Ratio</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Students per course averages</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Course Popularity Distribution */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Enrollment Velocity
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Course Popularity Distribution</h3>
            <p className="text-xs text-slate-400 mt-1">Live tracking of student occupancy rates against class seat capacity limits (Max 80 seats).</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-COURSE-CAP</span>
        </div>

        <div className="space-y-4">
          {courses.slice(0, 4).map((c, idx) => {
            const pct = Math.min(Math.round((c.enrolledCount / 80) * 100), 100);
            return (
              <div key={c.courseID}>
                <div className="flex justify-between text-xs font-bold text-slate-650 dark:text-slate-450 mb-1">
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                    {c.courseName} <span className="text-[10px] font-mono text-slate-400">({c.departmentName})</span>
                  </span>
                  <span>{c.enrolledCount} Enrolled ({pct}%)</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${
                      idx === 0 ? 'from-indigo-500 to-blue-500' :
                      idx === 1 ? 'from-pink-500 to-purple-500' :
                      idx === 2 ? 'from-teal-400 to-emerald-500' :
                      'from-amber-400 to-orange-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          {courses.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-6">Register courses to view seat distribution graphics.</p>
          )}
        </div>
      </div>

      {/* 5. PRIMARY ACTION AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[52px] pl-12 pr-4 rounded-xl text-sm outline-none transition-all bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20"
            placeholder="Search courses by name, department, faculty..."
          />
        </div>
        <select 
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="h-[52px] px-4 rounded-xl text-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20 max-w-xs cursor-pointer font-medium"
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.departmentID} value={d.departmentName}>{d.departmentName}</option>)}
        </select>
      </div>

      {/* 6. SUPPORTING DATA AREA */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Course Syllabus Index</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {courses.length} courses</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-COURSE-INDEX</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">ID</th>
                <th className="py-4 px-6">Course Name</th>
                <th className="py-4 px-6">Credits</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Faculty Assignee</th>
                <th className="py-4 px-6">Seat Count</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(c => (
                <tr key={c.courseID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-slate-400">{c.courseID}</td>
                  <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{c.courseName}</td>
                  <td className="py-4 px-6 font-bold text-slate-500">{c.credits} Credits</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                      {c.departmentName}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">{c.facultyName || 'Unassigned'}</td>
                  <td className="py-4 px-6 font-mono font-bold text-slate-800 dark:text-white">{c.enrolledCount} Enrolled</td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(c)} className="p-2 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/30 text-primary-600 transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(c.courseID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 select-none">
                    <div className="text-2xl mb-2">🔍</div>
                    <p className="font-bold">No courses found matching your filters</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Try widening your search keywords or clearing department filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay flex items-center justify-center fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-[460px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-800 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{editing ? 'Edit Course' : 'Add Course'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Course Name *</label>
                <input value={form.courseName} onChange={e => setForm({...form, courseName: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Credits</label>
                <input type="number" min="1" max="6" value={form.credits} onChange={e => setForm({...form, credits: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Department Alignment</label>
                <select value={form.departmentID} onChange={e => setForm({...form, departmentID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-750 dark:text-slate-300 cursor-pointer">
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.departmentID} value={d.departmentID}>{d.departmentName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Faculty Assignee</label>
                <select value={form.facultyID} onChange={e => setForm({...form, facultyID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-755 dark:text-slate-345 cursor-pointer">
                  <option value="">Unassigned</option>
                  {faculty.map(f => <option key={f.facultyID} value={f.facultyID}>{f.facultyName}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleSave} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-indigo-500 to-cyan-500 hover:shadow-md transition-all flex-1 cursor-pointer">Save Course</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
