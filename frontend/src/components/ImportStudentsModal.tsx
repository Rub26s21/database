import React, { useState, useEffect, useRef } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { 
  X, Download, Upload, AlertTriangle, Check, Trash2, HelpCircle, 
  Sparkles, FileText, CheckCircle, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImportStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface ParsedStudent {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  departmentName: string;
  departmentID: number | null;
  validationStatus: 'success' | 'warning' | 'error';
  validationErrors: string[];
}

interface Dept {
  departmentID: number;
  departmentName: string;
}

export default function ImportStudentsModal({ isOpen, onClose, onSuccess }: ImportStudentsModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [parsedStudents, setParsedStudents] = useState<ParsedStudent[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'alignment' | 'contact'>('profile');
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importLogs, setImportLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadDepartments();
      // Reset states
      setParsedStudents([]);
      setIsImporting(false);
      setImportProgress(0);
      setImportLogs([]);
    }
  }, [isOpen]);

  const loadDepartments = async () => {
    try {
      const res = await api.get('/api/admin/departments');
      setDepartments(res.data);
    } catch {
      toast.error('Failed to load departments for mapping');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const downloadTemplate = () => {
    const headers = "First Name,Last Name,Email,Phone Number,Date Of Birth (YYYY-MM-DD),Department";
    const sampleRows = [
      "Alex,Mercer,alex.mercer@vsb.edu,9876543210,2005-04-12,CSE",
      "Sarah,Jenkins,sarah.jenkins@vsb.edu,9876543211,2005-09-21,ECE",
      "Rubahan,P,rubahan.p@vsb.edu,9876543212,2004-11-05,IT",
      "Karthik,R,karthik.r@vsb.edu,,2005-01-30,EEE"
    ];
    
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent([headers, ...sampleRows].join("\n"));
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", "campusconnect_student_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Excel/CSV Template downloaded successfully!');
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) {
        toast.error('Empty file selected');
        return;
      }
      parseCSV(text);
    };
    reader.onerror = () => {
      toast.error('Failed to read the file');
    };
    reader.readAsText(file);
  };

  const parseCSV = (csvText: string) => {
    try {
      const lines = csvText.split(/\r?\n/);
      if (lines.length <= 1) {
        toast.error('CSV contains no data rows');
        return;
      }

      // Check headers
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      // Simple parser for standard format or header position mapping
      // Standard format: First Name, Last Name, Email, Phone Number, Date Of Birth, Department
      let fNameIdx = 0;
      let lNameIdx = 1;
      let emailIdx = 2;
      let phoneIdx = 3;
      let dobIdx = 4;
      let deptIdx = 5;

      const parsed: ParsedStudent[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue; // Skip empty rows

        // Handle CSV split respecting quotes (basic implementation)
        const columns: string[] = [];
        let currentField = '';
        let insideQuote = false;
        
        for (let charIdx = 0; charIdx < line.length; charIdx++) {
          const char = line[charIdx];
          if (char === '"') {
            insideQuote = !insideQuote;
          } else if (char === ',' && !insideQuote) {
            columns.push(currentField.trim());
            currentField = '';
          } else {
            currentField += char;
          }
        }
        columns.push(currentField.trim());

        // Fill remaining empty columns
        while (columns.length < 6) {
          columns.push('');
        }

        const firstName = columns[fNameIdx] || '';
        const lastName = columns[lNameIdx] || '';
        const email = columns[emailIdx] || '';
        const phoneNumber = columns[phoneIdx] || '';
        const dateOfBirth = columns[dobIdx] || '';
        const departmentName = columns[deptIdx] || '';

        // Validate Row details
        const errors: string[] = [];
        let status: 'success' | 'warning' | 'error' = 'success';

        if (!firstName) errors.push('First Name is required');
        if (!lastName) errors.push('Last Name is required');
        
        // Match department
        let matchedDept = departments.find(d => 
          d.departmentName.toLowerCase() === departmentName.toLowerCase().trim()
        );
        
        // If not found, do an abbreviation match or default
        if (!matchedDept && departmentName) {
          matchedDept = departments.find(d => 
            d.departmentName.toLowerCase().includes(departmentName.toLowerCase().trim()) ||
            departmentName.toLowerCase().trim().includes(d.departmentName.toLowerCase())
          );
        }

        if (!departmentName) {
          errors.push('Department name is required');
          status = 'error';
        } else if (!matchedDept) {
          errors.push(`Department '${departmentName}' doesn't match campus database`);
          status = 'warning';
        }

        if (email && !email.includes('@')) {
          errors.push('Invalid email format (needs @)');
          if (status !== 'error') status = 'warning';
        }

        if (dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
          errors.push('DOB must match YYYY-MM-DD');
          if (status !== 'error') status = 'warning';
        }

        if (errors.length > 0 && status === 'success') {
          status = 'warning';
        }
        if (!firstName || !lastName || !departmentName) {
          status = 'error';
        }

        parsed.push({
          id: `parsed-${i}-${Date.now()}`,
          firstName,
          lastName,
          email,
          phoneNumber,
          dateOfBirth,
          departmentName,
          departmentID: matchedDept ? matchedDept.departmentID : null,
          validationStatus: status,
          validationErrors: errors
        });
      }

      setParsedStudents(parsed);
      toast.success(`Parsed ${parsed.length} student records from CSV`);
    } catch (err) {
      toast.error('Failed to parse CSV file format');
    }
  };

  const removeRow = (id: string) => {
    setParsedStudents(prev => prev.filter(s => s.id !== id));
  };

  const handleBulkImport = async () => {
    const hasErrors = parsedStudents.some(s => s.validationStatus === 'error');
    if (hasErrors) {
      toast.error('Please resolve validation errors or remove invalid rows before uploading.');
      return;
    }

    if (parsedStudents.length === 0) {
      toast.error('No student records to import.');
      return;
    }

    setIsImporting(true);
    setImportProgress(0);
    setImportLogs(['Starting roster import sequence...']);

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < parsedStudents.length; i++) {
      const student = parsedStudents[i];
      setImportProgress(Math.round(((i) / parsedStudents.length) * 100));
      
      const logMsg = `[Roster Sync] Adding ${student.firstName} ${student.lastName} (${student.departmentName})...`;
      setImportLogs(prev => [...prev, logMsg]);

      try {
        const payload = {
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email || null,
          phoneNumber: student.phoneNumber || null,
          dateOfBirth: student.dateOfBirth || null,
          departmentID: student.departmentID
        };

        await api.post('/api/admin/students', payload);
        successCount++;
      } catch (err: any) {
        failCount++;
        const errMsg = err.response?.data?.message || 'Server connection rejected';
        setImportLogs(prev => [...prev, `❌ Failed for ${student.firstName}: ${errMsg}`]);
      }

      // Quick pause to show logs nicely
      await new Promise(r => setTimeout(r, 200));
    }

    setImportProgress(100);
    const finalMsg = `🎉 Import complete. Success: ${successCount}, Failures: ${failCount}`;
    setImportLogs(prev => [...prev, finalMsg]);
    
    if (successCount > 0) {
      toast.success(`Successfully imported ${successCount} students!`);
      // Trigger a metric update event so other components refresh their states
      window.dispatchEvent(new CustomEvent('cc-students-imported'));
      if (onSuccess) onSuccess();
    } else {
      toast.error('Roster import failed completely.');
    }

    setTimeout(() => {
      setIsImporting(false);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Background glass overlay */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-md"
        onClick={() => !isImporting && onClose()}
      />

      {/* Main dialog box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="relative bg-white dark:bg-[#121826] border border-slate-100 dark:border-slate-800/80 rounded-[32px] w-full max-w-4xl shadow-[0_24px_70px_rgba(0,0,0,0.18)] z-10 overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800/50 flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500 animate-pulse" />
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Bulk Student Roster Sync</h2>
            </div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
              Sync campus registry records using an Excel-formatted template
            </p>
          </div>
          <button 
            type="button" 
            disabled={isImporting}
            onClick={onClose} 
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal content body */}
        <div className="p-8 overflow-y-auto flex-1 space-y-6">
          
          {/* Main loader screen */}
          {isImporting ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-6 h-96">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" stroke="#F1F5F9" className="dark:stroke-slate-800" strokeWidth="2.5" />
                  <circle 
                    cx="18" cy="18" r="16" fill="none" stroke="#3B82F6" 
                    strokeWidth="3" 
                    strokeDasharray={`${importProgress} 100`} 
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-bold text-lg text-slate-800 dark:text-white">
                  {importProgress}%
                </div>
              </div>
              <div className="space-y-2 text-center w-full max-w-md">
                <h3 className="text-base font-black text-slate-800 dark:text-white">Executing Roster Ingestion...</h3>
                <p className="text-xs text-slate-450">Connecting with core DB layers to assign student identifiers.</p>
              </div>

              {/* Live console logging logs */}
              <div className="w-full max-w-lg bg-slate-950 text-slate-300 font-mono text-[10px] p-4 rounded-xl h-40 overflow-y-auto border border-slate-800/80 flex flex-col gap-1 text-left">
                {importLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed whitespace-pre-wrap">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          ) : parsedStudents.length === 0 ? (
            /* Upload dropzone and instructions */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Instructions side panel */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Template Guidelines</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Your Excel/CSV sheet must contain columns matching each student field category.
                  </p>
                </div>

                {/* Section Field Tabs */}
                <div className="flex bg-slate-50 dark:bg-slate-900/40 p-1 rounded-xl border border-slate-100 dark:border-slate-800/60 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`flex-1 py-2 rounded-lg transition-all ${activeTab === 'profile' ? 'bg-white dark:bg-slate-950 text-slate-850 dark:text-white shadow-sm border border-slate-100 dark:border-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Academic Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('alignment')}
                    className={`flex-1 py-2 rounded-lg transition-all ${activeTab === 'alignment' ? 'bg-white dark:bg-slate-950 text-slate-850 dark:text-white shadow-sm border border-slate-100 dark:border-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    College Alignment
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className={`flex-1 py-2 rounded-lg transition-all ${activeTab === 'contact' ? 'bg-white dark:bg-slate-950 text-slate-850 dark:text-white shadow-sm border border-slate-100 dark:border-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Contact Info
                  </button>
                </div>

                {/* Field Details */}
                <div className="bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/40 space-y-4">
                  {activeTab === 'profile' && (
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">First Name</span>
                          <span className="text-[8px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Required</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">First Name</code></p>
                        <p className="text-[10px] text-slate-400">First name of the student. E.g. "Alex"</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Last Name</span>
                          <span className="text-[8px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Required</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">Last Name</code></p>
                        <p className="text-[10px] text-slate-400">Last or family name of the student. E.g. "Mercer"</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'alignment' && (
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Department</span>
                          <span className="text-[8px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Required</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">Department</code></p>
                        <p className="text-[10px] text-slate-400">Must match a registered campus name (CSE, ECE, IT, EEE). Case insensitive.</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Date of Birth</span>
                          <span className="text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Optional</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">Date Of Birth</code></p>
                        <p className="text-[10px] text-slate-400">Format: YYYY-MM-DD. E.g. "2005-04-12"</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'contact' && (
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Email</span>
                          <span className="text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Optional</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">Email</code></p>
                        <p className="text-[10px] text-slate-400">Campus or personal email. Must contain '@'. E.g. "alex@vsb.edu"</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Phone Number</span>
                          <span className="text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Optional</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Excel Header: <code className="font-mono text-slate-600 dark:text-slate-300">Phone Number</code></p>
                        <p className="text-[10px] text-slate-400">Active mobile number digit string. E.g. "9876543210"</p>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  type="button" 
                  onClick={downloadTemplate}
                  className="w-full h-12 rounded-2xl text-xs font-bold border border-slate-200 hover:bg-slate-50 dark:border-slate-800/80 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  Download Excel Template (.csv)
                </button>
              </div>

              {/* Upload area */}
              <div className="lg:col-span-7 flex flex-col h-full">
                <div 
                  className={`flex-1 border-2 border-dashed rounded-[28px] flex flex-col items-center justify-center p-8 transition-all h-80 cursor-pointer ${
                    dragActive 
                      ? 'border-blue-500 bg-blue-50/10 dark:bg-blue-950/10' 
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/20 dark:bg-slate-900/10'
                  }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden" 
                    accept=".csv"
                  />
                  <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-500 mb-4 shadow-inner">
                    <Upload className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Drag & drop your cohort file here</h4>
                  <p className="text-[10px] text-slate-400 mt-1.5 text-center max-w-[240px]">
                    Supported formats: CSV / Excel exported sheet. Click anywhere to select a file.
                  </p>
                </div>
              </div>

            </div>
          ) : (
            /* Roster preview list & validation summary */
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-50 dark:bg-[#0D121F] p-4 rounded-2xl border border-slate-100 dark:border-slate-850/50">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-750 dark:text-slate-350">
                  <FileText className="w-4.5 h-4.5 text-blue-500" />
                  <span>Roster File parsed successfully: <strong>{parsedStudents.length} rows</strong> detected</span>
                </div>
                <button
                  type="button"
                  onClick={() => setParsedStudents([])}
                  className="text-[10px] font-bold text-red-500 hover:text-red-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Clear & Re-upload
                </button>
              </div>

              {/* Columns headers & rows grid */}
              <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email / Phone</th>
                      <th className="py-3 px-4">DOB</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Validation</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                    {parsedStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/5 text-slate-700 dark:text-slate-300">
                        <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-white">
                          {student.firstName} {student.lastName}
                        </td>
                        <td className="py-3.5 px-4 space-y-0.5">
                          <div className="text-[11px]">{student.email || '-'}</div>
                          <div className="text-[10px] text-slate-450 font-medium">{student.phoneNumber}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                          {student.dateOfBirth || '-'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${student.departmentID ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'}`}>
                            {student.departmentName || 'Not Set'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {student.validationStatus === 'success' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                              <CheckCircle className="w-3.5 h-3.5" /> Ready
                            </span>
                          )}
                          {student.validationStatus === 'warning' && (
                            <span 
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500 cursor-help"
                              title={student.validationErrors.join(', ')}
                            >
                              <AlertTriangle className="w-3.5 h-3.5" /> Warning
                            </span>
                          )}
                          {student.validationStatus === 'error' && (
                            <span 
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-red-500 cursor-help"
                              title={student.validationErrors.join(', ')}
                            >
                              <AlertTriangle className="w-3.5 h-3.5" /> Error
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button 
                            type="button"
                            onClick={() => removeRow(student.id)}
                            className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Quick dynamic mapping checklist visual info */}
              <div className="bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl p-4 text-[11px] text-slate-600 dark:text-slate-400 space-y-2">
                <h4 className="font-extrabold text-slate-800 dark:text-slate-200">Mapping Diagnostics & Auto-Matching</h4>
                <p>
                  ✓ The uploader resolves department names directly (e.g. "CSE" resolves to Department ID {departments.find(d => d.departmentName === 'CSE')?.departmentID || 1}).
                </p>
                {parsedStudents.some(s => s.validationStatus === 'warning') && (
                  <p className="text-amber-600 dark:text-amber-400 font-medium">
                    ⚠️ Some rows contain warnings (e.g., department strings matching closely but not exactly). We will attempt to import them using mapped fallbacks.
                  </p>
                )}
                {parsedStudents.some(s => s.validationStatus === 'error') && (
                  <p className="text-red-500 font-bold">
                    ❌ Some rows contain errors (e.g. missing First or Last names). You must remove these rows or correct the CSV data structure before proceeding.
                  </p>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer actions */}
        <div className="px-8 py-5 border-t border-slate-100 dark:border-slate-800/50 flex justify-end gap-3 shrink-0 bg-slate-50/50 dark:bg-[#0D121F]/40">
          {!isImporting && (
            <>
              <button 
                type="button" 
                onClick={onClose}
                className="h-11 px-5 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-550 dark:text-slate-400 transition-all cursor-pointer"
              >
                Close
              </button>
              {parsedStudents.length > 0 && (
                <button 
                  type="button" 
                  onClick={handleBulkImport}
                  disabled={parsedStudents.some(s => s.validationStatus === 'error')}
                  className={`h-11 px-6 rounded-full text-xs font-bold text-white transition-all flex items-center gap-2 cursor-pointer shadow-md ${
                    parsedStudents.some(s => s.validationStatus === 'error')
                      ? 'bg-slate-350 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-primary-500 to-cyan-500 hover:shadow-lg hover:translate-y-[-1px]'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync & Ingest {parsedStudents.length} Students
                </button>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
