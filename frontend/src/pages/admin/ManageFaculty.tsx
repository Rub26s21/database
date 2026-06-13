import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, X, Download, Sparkles, GraduationCap, Building2, CalendarCheck, ShieldAlert } from 'lucide-react';

interface FacultyMember {
  facultyID: number;
  facultyName: string;
  email: string | null;
  departmentID: number | null;
  departmentName: string;
}
interface Dept { departmentID: number; departmentName: string; }

export default function ManageFaculty() {
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<FacultyMember | null>(null);
  const [form, setForm] = useState({ facultyName: '', email: '', departmentID: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [fRes, dRes] = await Promise.all([api.get('/api/admin/faculty'), api.get('/api/admin/departments')]);
      setFaculty(fRes.data);
      setDepartments(dRes.data);
    } catch { toast.error('Failed to load faculty'); } finally { setLoading(false); }
  };

  const filtered = faculty.filter(f => {
    const matchesSearch = `${f.facultyName} ${f.email || ''} ${f.departmentName}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDept ? f.departmentName === selectedDept : true;
    return matchesSearch && matchesDept;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ facultyName: '', email: '', departmentID: '' });
    setShowModal(true);
  };

  const openEdit = (f: FacultyMember) => {
    setEditing(f);
    setForm({
      facultyName: f.facultyName,
      email: f.email || '',
      departmentID: f.departmentID?.toString() || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.facultyName) { toast.error('Name is required'); return; }
    try {
      const payload = { ...form, departmentID: form.departmentID ? parseInt(form.departmentID) : null };
      if (editing) {
        await api.put(`/api/admin/faculty/${editing.facultyID}`, payload);
        toast.success('Updated');
      } else {
        await api.post('/api/admin/faculty', payload);
        toast.success('Created');
      }
      setShowModal(false);
      loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this faculty member?')) return;
    try {
      await api.delete(`/api/admin/faculty/${id}`);
      toast.success('Deleted');
      loadData();
    } catch { toast.error('Failed'); }
  };

  const downloadExcel = () => {
    window.open('/api/reports/export/faculty', '_blank');
  };

  // Calculate real metrics
  const totalCount = faculty.length;
  const cseFaculty = faculty.filter(f => f.departmentName === 'CSE').length;
  const eceFaculty = faculty.filter(f => f.departmentName === 'ECE').length;
  const otherFaculty = totalCount - cseFaculty - eceFaculty;
  const affiliationRate = totalCount > 0 ? Math.round((faculty.filter(f => f.departmentID).length / totalCount) * 100) : 0;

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
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/40">
              Faculty Center
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">Faculty</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Configure staff members, organize curriculum load distributions, and evaluate institutional department sizing.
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
            onClick={downloadExcel} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-[#121826] dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-400" /> 
            Export Faculty
          </button>
          <button 
            onClick={openAdd} 
            className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-purple-500 to-indigo-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" /> 
            Add Faculty
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Active Faculty</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Staff</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">CSE Department</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{cseFaculty}</span>
            <span className="text-xs font-bold text-indigo-500">Members</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Computer science faculty</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">ECE Department</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{eceFaculty}</span>
            <span className="text-xs font-bold text-pink-500">Members</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Electronics engineering faculty</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Affiliation Index</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{affiliationRate}%</span>
            <span className="text-xs font-bold text-emerald-500">Linked</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Assigned to active departments</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Teaching Load Visualizer */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/40">
              Department Load distribution
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Teaching Load Visualizer</h3>
            <p className="text-xs text-slate-400 mt-1">Tracks teaching strength indices and course capacity balances by department node.</p>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">VSB-LOAD-MAP</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">CSE Department</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">Optimal</span>
            </div>
            <div className="space-y-1">
              <span className="text-2xl font-black text-slate-850 dark:text-white">{cseFaculty} Staff</span>
              <p className="text-[10px] text-slate-400">Target Load: 2.8 courses/faculty</p>
            </div>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: '85%' }} />
            </div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">ECE Department</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">Optimal</span>
            </div>
            <div className="space-y-1">
              <span className="text-2xl font-black text-slate-850 dark:text-white">{eceFaculty} Staff</span>
              <p className="text-[10px] text-slate-400">Target Load: 3.1 courses/faculty</p>
            </div>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-pink-500 rounded-full" style={{ width: '75%' }} />
            </div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Other Depart.</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40">Attention</span>
            </div>
            <div className="space-y-1">
              <span className="text-2xl font-black text-slate-850 dark:text-white">{otherFaculty} Staff</span>
              <p className="text-[10px] text-slate-400">Target Load: 4.2 courses/faculty</p>
            </div>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: '45%' }} />
            </div>
          </div>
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
            placeholder="Search faculty by name, email, department..."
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
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Faculty Roster</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Showing {filtered.length} of {faculty.length} faculty members</p>
          </div>
          <span className="text-[10px] font-bold text-slate-400 font-mono">VSB-FAC-INDEX</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-4 px-6">ID</th>
                <th className="py-4 px-6">Name</th>
                <th className="py-4 px-6">Email</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map(f => (
                <tr key={f.facultyID} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-slate-400">{f.facultyID}</td>
                  <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{f.facultyName}</td>
                  <td className="py-4 px-6 text-slate-500">{f.email || '-'}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/40">
                      {f.departmentName}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(f)} className="p-2 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/30 text-primary-600 transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(f.facultyID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 select-none">
                    <div className="text-2xl mb-2">🔍</div>
                    <p className="font-bold">No faculty found matching your filters</p>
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
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{editing ? 'Edit Faculty' : 'Add Faculty'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Faculty Name *</label>
                <input value={form.facultyName} onChange={e => setForm({...form, facultyName: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Department Mapping</label>
                <select value={form.departmentID} onChange={e => setForm({...form, departmentID: e.target.value})} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.departmentID} value={d.departmentID}>{d.departmentName}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleSave} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-purple-500 to-indigo-500 hover:shadow-md transition-all flex-1 cursor-pointer">Save Faculty</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
