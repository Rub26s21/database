import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Building2, Users, GraduationCap, BookOpen, Sparkles, Download, Search } from 'lucide-react';

export default function ManageDepartments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [name, setName] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await api.get('/api/admin/departments');
      setDepartments(res.data);
    } catch { toast.error('Failed to load departments'); } finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditing(null);
    setName('');
    setShowModal(true);
  };

  const openEdit = (d: any) => {
    setEditing(d);
    setName(d.departmentName);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name) { toast.error('Name required'); return; }
    try {
      if (editing) {
        await api.put(`/api/admin/departments/${editing.departmentID}`, { departmentName: name });
        toast.success('Updated');
      } else {
        await api.post('/api/admin/departments', { departmentName: name });
        toast.success('Created');
      }
      setShowModal(false);
      loadData();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this department?')) return;
    try {
      await api.delete(`/api/admin/departments/${id}`);
      toast.success('Deleted');
      loadData();
    } catch { toast.error('Failed'); }
  };

  // Calculate real metrics
  const totalCount = departments.length;
  const totalStudents = departments.reduce((acc, curr) => acc + (curr.studentCount || 0), 0);
  const totalFaculty = departments.reduce((acc, curr) => acc + (curr.facultyCount || 0), 0);
  
  // Find largest department
  let largestDept = 'None';
  let maxStudents = 0;
  departments.forEach(d => {
    if (d.studentCount > maxStudents) {
      maxStudents = d.studentCount;
      largestDept = d.departmentName;
    }
  });

  const filtered = departments.filter(d => 
    d.departmentName.toLowerCase().includes(search.toLowerCase())
  );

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
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">
              Department Hub
            </span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
            Manage <span className="bg-gradient-to-r from-primary-500 to-cyan-500 bg-clip-text text-transparent">Departments</span>
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xl">
            Configure institutional academic blocks, align courses, and evaluate teaching strength allocations across blocks.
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
            className="h-[52px] px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-cyan-500 hover:shadow-md hover:translate-y-[-1px] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" /> 
            Add Department
          </button>
        </div>
      </div>

      {/* 2. CAMPUS INSIGHT SECTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Blocks</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalCount}</span>
            <span className="text-xs font-bold text-slate-500">Departments</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Active database nodes</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Largest Department</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-xl font-black text-slate-800 dark:text-white tracking-tight truncate max-w-[150px] block">{largestDept}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">{maxStudents} enrolled students</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Students</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalStudents}</span>
            <span className="text-xs font-bold text-indigo-500">Mapped</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Aggregated roster headcount</p>
        </div>

        <div className="bg-white dark:bg-[#121826] rounded-[24px] border border-slate-100 dark:border-slate-800/80 p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Total Faculty</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{totalFaculty}</span>
            <span className="text-xs font-bold text-pink-500">Active</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Department heads & advisors</p>
        </div>
      </div>

      {/* 3. VISUAL HERO COMPONENT: Department Health Rings */}
      <div className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 shadow-[0_8px_20px_rgba(15,23,42,0.03)] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 space-y-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
              Health Indicators
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight mt-2">Department Health Rings</h3>
            <p className="text-xs text-slate-400 mt-1">Concentric mapping of student densities and relative curriculum balances.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-blue-500 shrink-0" />
              <div className="leading-tight">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">ECE Index</span>
                <span className="text-[10px] text-slate-400">94.2% Optimal</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-cyan-500 shrink-0" />
              <div className="leading-tight">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">CSE Index</span>
                <span className="text-[10px] text-slate-400">88.5% Healthy</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-indigo-500 shrink-0" />
              <div className="leading-tight">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Other Index</span>
                <span className="text-[10px] text-slate-400">79.4% Warning</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Ring 1: ECE (Outer) */}
            <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="6" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="6.5" strokeDasharray="236.8 251.2" strokeLinecap="round" />
            
            {/* Ring 2: CSE */}
            <circle cx="50" cy="50" r="30" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="6" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="#06b6d4" strokeWidth="6.5" strokeDasharray="166.7 188.4" strokeLinecap="round" />

            {/* Ring 3: Other (Inner) */}
            <circle cx="50" cy="50" r="20" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="6" />
            <circle cx="50" cy="50" r="20" fill="none" stroke="#6366f1" strokeWidth="6.5" strokeDasharray="99.8 125.6" strokeLinecap="round" />
          </svg>
          <div className="absolute text-[10px] font-black text-slate-500">
            Active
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
            placeholder="Search departments by name..."
          />
        </div>
      </div>

      {/* 6. SUPPORTING DATA AREA: Department Cards Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">Department Roster List</h3>
          <span className="text-[10px] text-slate-400 font-bold uppercase">Grid count: {filtered.length} nodes</span>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d, i) => (
            <div key={d.departmentID} className="bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300">
              <div className="flex items-start justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/10">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(d)} className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-primary-500 transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(d.departmentID)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              
              <h3 className="font-black text-lg text-slate-850 dark:text-white mb-4 tracking-tight leading-tight">{d.departmentName}</h3>
              
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100/50 dark:border-slate-900 rounded-2xl py-3 px-1">
                  <Users className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                  <p className="text-base font-black text-slate-800 dark:text-white leading-none">{d.studentCount}</p>
                  <p className="text-[8px] text-slate-450 dark:text-slate-550 uppercase font-bold mt-1 tracking-wider">Students</p>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100/50 dark:border-slate-900 rounded-2xl py-3 px-1">
                  <GraduationCap className="w-4 h-4 mx-auto text-purple-500 mb-1" />
                  <p className="text-base font-black text-slate-800 dark:text-white leading-none">{d.facultyCount}</p>
                  <p className="text-[8px] text-slate-450 dark:text-slate-550 uppercase font-bold mt-1 tracking-wider">Faculty</p>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100/50 dark:border-slate-900 rounded-2xl py-3 px-1">
                  <BookOpen className="w-4 h-4 mx-auto text-emerald-500 mb-1" />
                  <p className="text-base font-black text-slate-800 dark:text-white leading-none">{d.courseCount}</p>
                  <p className="text-[8px] text-slate-450 dark:text-slate-550 uppercase font-bold mt-1 tracking-wider">Courses</p>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 bg-white dark:bg-[#121826] rounded-[32px] border border-slate-100 dark:border-slate-800/80 py-12 text-center text-slate-400 select-none shadow-sm">
              <div className="text-2xl mb-2">🔍</div>
              <p className="font-bold">No departments found</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Try widening your search input terms.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay flex items-center justify-center fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-[420px] bg-white dark:bg-[#121826] rounded-[32px] shadow-[0_24px_64px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800/80 p-8 text-slate-800 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{editing ? 'Edit' : 'Add'} Department</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Department Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm outline-none bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-white" placeholder="e.g., Computer Science" />
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleSave} className="h-11 rounded-full text-white font-bold text-sm bg-gradient-to-r from-primary-500 to-cyan-500 hover:shadow-md transition-all flex-1 cursor-pointer">Save Department</button>
                <button onClick={() => setShowModal(false)} className="h-11 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-all flex-1 cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
