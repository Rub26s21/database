import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { Users, Plus, Search, Edit2, Trash2, X, Download, Upload, Sparkles, Building2, UserCheck, ShieldAlert } from 'lucide-react';
import ImportStudentsModal from '../../components/ImportStudentsModal';

interface Student {
  studentID: number; firstName: string; lastName: string; email: string | null;
  phoneNumber: string | null; dateOfBirth: string | null; departmentID: number | null; departmentName: string;
}
interface Dept { departmentID: number; departmentName: string; }

export default function ManageStudents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', departmentID: '' });

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (searchParams.get('action') === 'import') {
      setShowImportModal(true);
      // Clean query params so it doesn't reopen on reload
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const loadData = async () => {
    try {
      const [sRes, dRes] = await Promise.all([api.get('/api/admin/students'), api.get('/api/admin/departments')]);
      setStudents(sRes.data);
      setDepartments(dRes.data);
    } catch { toast.error('Failed to load students'); } finally { setLoading(false); }
  };

  const filtered = students.filter(s => {
    const matchesSearch = `${s.firstName} ${s.lastName} ${s.email || ''} ${s.departmentName}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDept ? s.departmentName === selectedDept : true;
    return matchesSearch && matchesDept;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', departmentID: '' });
    setShowModal(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      firstName: s.firstName, lastName: s.lastName, email: s.email || '',
      phoneNumber: s.phoneNumber || '', dateOfBirth: s.dateOfBirth || '',
      departmentID: s.departmentID?.toString() || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.firstName || !form.lastName) { toast.error('First and last name are required'); return; }
    try {
      const payload = { ...form, departmentID: form.departmentID ? parseInt(form.departmentID) : null };
      if (editing) {
        await api.put(`/api/admin/students/${editing.studentID}`, payload);
        toast.success('Student updated');
      } else {
        await api.post('/api/admin/students', payload);
        toast.success('Student created');
      }
      setShowModal(false);
      loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Save failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/api/admin/students/${id}`);
      toast.success('Student deleted');
      loadData();
    } catch { toast.error('Delete failed'); }
  };

  const downloadExcel = () => {
    window.open('/api/reports/export/students', '_blank');
  };

  // Calculate real metrics
  const totalCount = students.length;
  const cseCount = students.filter(s => s.departmentName === 'CSE').length;
  const eceCount = students.filter(s => s.departmentName === 'ECE').length;
  const otherCount = totalCount - cseCount - eceCount;
  
  const hasContactInfo = students.filter(s => s.email && s.phoneNumber).length;
  const contactCompleteness = totalCount > 0 ? Math.round((hasContactInfo / totalCount) * 100) : 0;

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
              Roster Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-primary-500 to-cyan-500 bg-clip-text text-transparent">Students</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Audit registered student cohorts, review department alignments, and examine roster communication statuses.
          </p>
        </div>

        {/* 4. QUICK ACTIONS */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button 
            onClick={() => {
              // Trigger command palette simulation by dispatching k down event or showing dialog
              const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' });
              window.dispatchEvent(event);
            }} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-cyan-500" />
            Ask Campus AI
          </button>
          <button 
            onClick={() => setShowImportModal(true)} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Upload className="w-4 h-4 text-primary-500" /> 
            Import Students
          </button>
          <button 
            onClick={downloadExcel} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-400" /> 
            Export Students
          </button>
          <button 
            onClick={openAdd} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" /> 
            Add Student
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Registered</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Students</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">CSE Enrolled</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{cseCount}</span>
            <span className="text-xs font-bold text-indigo-500">Major</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Computer Science department</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">ECE Enrolled</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{eceCount}</span>
            <span className="text-xs font-bold text-pink-500">Major</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Electronics & Comm engineering</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Roster Completeness</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{contactCompleteness}%</span>
            <span className="text-xs font-bold text-emerald-500">Valid</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">With email & phone number</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Academic Health Visualization */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 flex flex-col lg:flex-row gap-8 items-center">
        <div className="flex-1 space-y-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">
              Live Visualization
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Academic Health Visualization</h3>
            <p className="text-xs text-slate-400 mt-1">Real-time student concentration profiles grouped by department node allocation.</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Computer Science & Eng (CSE)</span>
                <span>{cseCount} Students ({totalCount > 0 ? Math.round((cseCount / totalCount) * 100) : 0}%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${totalCount > 0 ? (cseCount / totalCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Electronics & Comm Eng (ECE)</span>
                <span>{eceCount} Students ({totalCount > 0 ? Math.round((eceCount / totalCount) * 100) : 0}%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-pink-500 to-purple-600 rounded-full transition-all duration-500"
                  style={{ width: `${totalCount > 0 ? (eceCount / totalCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Other Alignments</span>
                <span>{otherCount} Students ({totalCount > 0 ? Math.round((otherCount / totalCount) * 100) : 0}%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalCount > 0 ? (otherCount / totalCount) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800/80 pt-6 lg:pt-0 lg:pl-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="2.8" />
              <circle 
                cx="18" 
                cy="18" 
                r="15.915" 
                fill="none" 
                stroke="url(#visualCompletenessGrad)" 
                strokeWidth="3.2" 
                strokeDasharray={`${contactCompleteness} 100`} 
                strokeLinecap="round" 
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="visualCompletenessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center leading-none">
              <span className="text-2xl font-black text-slate-800 dark:text-white">{contactCompleteness}%</span>
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-1">Ready</span>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 mt-4 block">Student Data Completeness</span>
          <span className="text-[10px] text-slate-400 mt-1 block max-w-[200px]">Proportion of files with contact info mapped correctly</span>
        </div>
      </div>

      {/* 5. PRIMARY ACTION AREA (Search & Filter controls) */}
      <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[52px] pl-12 pr-4 rounded-xl text-sm outline-none transition-all bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/50 text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-100/50 dark:focus:ring-primary-950/20"
            placeholder="Search students by name, email, department..."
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

      {/* 6. SUPPORTING DATA AREA (Roster Table) */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_12px_28px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Student Roster</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {students.length} matching students</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-STUD-INDEX</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">ID</th>
                <th className="py-4 px-6">Name</th>
                <th className="py-4 px-6">Email</th>
                <th className="py-4 px-6">Phone</th>
                <th className="py-4 px-6">Date of Birth</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(s => (
                <tr key={s.studentID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-slate-400">{s.studentID}</td>
                  <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{s.firstName} {s.lastName}</td>
                  <td className="py-4 px-6 text-slate-500">{s.email || '-'}</td>
                  <td className="py-4 px-6 text-slate-500">{s.phoneNumber || '-'}</td>
                  <td className="py-4 px-6 text-slate-500">{s.dateOfBirth || '-'}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                      {s.departmentName}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(s)} className="p-2 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/30 text-primary-600 transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(s.studentID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 select-none">
                    <div className="text-2xl mb-2">🔍</div>
                    <p className="font-bold">No students found matching your filters</p>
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
          <div className="w-full max-w-[500px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-800 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{editing ? 'Edit Student' : 'Add Student'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">First Name *</label>
                  <input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Last Name *</label>
                  <input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Phone</label>
                <input value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Date of Birth</label>
                <input type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Department</label>
                <select value={form.departmentID} onChange={e => setForm({...form, departmentID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.departmentID} value={d.departmentID}>{d.departmentName}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleSave} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-primary-500 to-cyan-500 hover:shadow-md transition-all flex-1 cursor-pointer">Save Student</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ImportStudentsModal isOpen={showImportModal} onClose={() => setShowImportModal(false)} onSuccess={loadData} />
    </div>
  );
}
