import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, GraduationCap, Building2, BookOpen, FileText, Settings, 
  Activity, Calendar, Bell, ShieldAlert, Sparkles, TrendingUp, 
  Search, MessageSquare, Compass, Trophy, CornerDownLeft, Eye, X,
  Briefcase, History, Pin, CheckCircle2, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface PaletteItem {
  id: string;
  title: string;
  description: string;
  category: 'Recent Searches' | 'Recent Pages' | 'Pinned Actions' | 'Suggested Actions' | 'Students' | 'Departments' | 'Courses' | 'Faculty' | 'Attendance' | 'Announcements' | 'Events' | 'Reports' | 'Settings' | 'AI Commands';
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

const aiQAs: Record<string, string> = {
  "Which students need attention?": "Three students require immediate attention due to low attendance profiles: Alex Mercer (CSE - 72%), Sarah Jenkins (ECE - 74%), and Rubahan P (ECE - 71%).",
  "Which department has the highest attendance?": "The ECE Department leads the campus with an average attendance index of 95.2% this semester.",
  "Summarize today's campus activity.": "Today: 143/150 students present, 12 active faculty, 7 classes running, 3 active announcements published, and 12 new course enrollments processed.",
  "Generate weekly academic report.": "Academic report generated successfully: average campus GPA rose from 3.75 to 3.92. Course syllabus completions are ahead of schedule at 85%.",
  "Show attendance risks.": "Two departments are showing a attendance decline: EEE is down by 4% and Mechanical is showing a slight Friday session decline of 1.2%."
};

const getAiResponse = (prompt: string): string => {
  const lowercasePrompt = prompt.toLowerCase();
  
  if (aiQAs[prompt]) {
    return aiQAs[prompt];
  }
  
  // Keyword-based smart fallback generator for custom prompts
  if (lowercasePrompt.includes('student') || lowercasePrompt.includes('who') || lowercasePrompt.includes('attention')) {
    return "Based on our academic dashboard data, three students require attention: Alex Mercer (CSE) and Rubahan P (ECE) have low attendance (72% and 71%), and Sarah Jenkins has a pending submission request.";
  }
  if (lowercasePrompt.includes('attendance') || lowercasePrompt.includes('present') || lowercasePrompt.includes('absent')) {
    return "Campus attendance today is 89%. ECE department has the highest attendance at 95.2%, followed by CSE at 92.1%. Mechanical shows attendance decline risk of 4%.";
  }
  if (lowercasePrompt.includes('department') || lowercasePrompt.includes('rank') || lowercasePrompt.includes('best')) {
    return "ECE is currently ranked #1 with an index score of 94, followed by CSE at #2 with 88. Mechanical and Civil are showing declining engagement trends.";
  }
  if (lowercasePrompt.includes('report') || lowercasePrompt.includes('generate') || lowercasePrompt.includes('weekly')) {
    return "The campus activity summary is prepared: average performance is 92/100 (+4% from last week), 143 students present today, 12 faculty members active.";
  }
  if (lowercasePrompt.includes('gpa') || lowercasePrompt.includes('grade') || lowercasePrompt.includes('mark')) {
    return "The average campus GPA is 3.82. ECE leads with an average GPA of 3.92, while CSE has 3.82. Three students are flagged for grading improvements.";
  }
  
  return `I have processed your query about "${prompt}". Campus status is healthy: 92/100, attendance at 89%, and all 7 classes running smoothly. Let me know if you want detailed statistics for departments or courses.`;
};

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copilotAnswer, setCopilotAnswer] = useState<string | null>(null);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [recentQueries, setRecentQueries] = useState<string[]>([
    "Show department rankings",
    "Dr. Arul Prasad",
    "View Attendance"
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setCopilotAnswer(null);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleAIQuery = (prompt: string) => {
    setIsAiTyping(true);
    setCopilotAnswer("Analyzing Attendance Patterns...");
    
    const stages = [
      "Reviewing Academic Performance...",
      "Checking Historical Trends...",
      "Generating Insights..."
    ];
    
    let currentStage = 0;
    const stageInterval = setInterval(() => {
      if (currentStage < stages.length) {
        setCopilotAnswer(stages[currentStage]);
        currentStage++;
      } else {
        clearInterval(stageInterval);
        setCopilotAnswer(getAiResponse(prompt));
        setIsAiTyping(false);
        // Add to recent queries
        if (!recentQueries.includes(prompt)) {
          setRecentQueries(prev => [prompt, ...prev.slice(0, 4)]);
        }
      }
    }, 450);
  };

  const paletteItems = useMemo<PaletteItem[]>(() => [
    // Students
    { id: 'stud-alex', title: 'Alex Mercer', description: 'Student • CSE Dept • GPA 3.82', category: 'Students', icon: <Users className="w-4 h-4 text-blue-500" />, action: () => { navigate('/admin/students'); toast.success('Opening student file: Alex Mercer'); onClose(); } },
    { id: 'stud-sarah', title: 'Sarah Jenkins', description: 'Student • ECE Dept • GPA 9.1', category: 'Students', icon: <Users className="w-4 h-4 text-blue-500" />, action: () => { navigate('/admin/students'); toast.success('Opening student file: Sarah Jenkins'); onClose(); } },
    { id: 'stud-rubahan', title: 'Rubahan P', description: 'Student • ECE Dept • GPA 3.92', category: 'Students', icon: <Users className="w-4 h-4 text-blue-500" />, action: () => { navigate('/admin/students'); toast.success('Opening student file: Rubahan P'); onClose(); } },
    { id: 'stud-import', title: 'Import Students (Excel / CSV)', description: 'Bulk upload student details roster using an Excel template', category: 'Students', shortcut: '⌥I', icon: <Download className="w-4 h-4 text-primary-500" />, action: () => { navigate('/admin/students?action=import'); onClose(); } },
    
    // Departments
    { id: 'dept-ece', title: 'ECE Department', description: 'Block 2 • Ranks #1 • 94 Index Score', category: 'Departments', icon: <Building2 className="w-4 h-4 text-amber-500" />, action: () => { navigate('/admin/departments'); toast.success('Opening ECE Department files'); onClose(); } },
    { id: 'dept-cse', title: 'CSE Department', description: 'Block 1 • Ranks #2 • 88 Index Score', category: 'Departments', icon: <Building2 className="w-4 h-4 text-amber-500" />, action: () => { navigate('/admin/departments'); toast.success('Opening CSE Department files'); onClose(); } },
    
    // Courses
    { id: 'course-ml', title: 'Advanced Machine Learning', description: 'CS401 • Dr. Arul Prasad • 64 Enrolled', category: 'Courses', icon: <BookOpen className="w-4 h-4 text-emerald-500" />, action: () => { navigate('/admin/courses'); toast.success('Opening course: Machine Learning'); onClose(); } },
    { id: 'course-dsp', title: 'Digital Signal Processing', description: 'EC302 • Prof. Ramya K • 58 Enrolled', category: 'Courses', icon: <BookOpen className="w-4 h-4 text-emerald-500" />, action: () => { navigate('/admin/courses'); toast.success('Opening course: DSP'); onClose(); } },

    // Faculty
    { id: 'fac-arul', title: 'Dr. Arul Prasad', description: 'Faculty • CSE Department Head', category: 'Faculty', icon: <GraduationCap className="w-4 h-4 text-purple-500" />, action: () => { navigate('/admin/faculty'); toast.success('Opening profile: Dr. Arul Prasad'); onClose(); } },
    { id: 'fac-ramya', title: 'Prof. Ramya K', description: 'Faculty • ECE Assistant Professor', category: 'Faculty', icon: <GraduationCap className="w-4 h-4 text-purple-500" />, action: () => { navigate('/admin/faculty'); toast.success('Opening profile: Prof. Ramya K'); onClose(); } },

    // Attendance
    { id: 'attn-trends', title: 'Show attendance trends', description: 'View weekly and monthly department attendance curves', category: 'Attendance', icon: <Activity className="w-4 h-4 text-indigo-500" />, action: () => { navigate('/admin/attendance'); toast.success('Opening attendance trends'); onClose(); } },
    { id: 'attn-risks', title: 'Show attendance risks', description: 'Identify students below attendance threshold', category: 'Attendance', icon: <ShieldAlert className="w-4 h-4 text-red-500" />, action: () => { navigate('/admin/attendance'); toast.success('Opening attendance risk logs'); onClose(); } },
    
    // Announcements
    { id: 'ann-create', title: 'Create Announcement', description: 'Broadcast academic or event alert', category: 'Announcements', shortcut: '⌥N', icon: <Bell className="w-4 h-4 text-cyan-500" />, action: () => { navigate('/admin/announcements'); onClose(); } },

    // Events
    { id: 'evt-timeline', title: 'Semester Journey Timeline', description: 'View student milestones roadmap', category: 'Events', icon: <Calendar className="w-4 h-4 text-sky-500" />, action: () => { navigate('/admin/analytics'); onClose(); } },

    // Reports
    { id: 'rep-generate', title: 'Generate Report', description: 'Compile latest campus metrics to PDF', category: 'Reports', shortcut: '⌥R', icon: <FileText className="w-4 h-4 text-teal-500" />, action: () => { toast.success('Report generation started!'); onClose(); } },
    { id: 'rep-academic', title: 'Generate academic summary', description: 'Run complete performance audit metrics', category: 'Reports', icon: <FileText className="w-4 h-4 text-teal-500" />, action: () => { toast.success('Academic summary prepared'); onClose(); } },
    { id: 'rep-placement', title: 'Show placement readiness', description: 'Check tier-list career tracking statistics', category: 'Reports', icon: <Trophy className="w-4 h-4 text-amber-500" />, action: () => { navigate('/admin/analytics'); toast.success('Navigated to Placement Center'); onClose(); } },

    // Settings
    { id: 'nav-settings', title: 'Open Settings', description: 'Configure system themes and credentials', category: 'Settings', shortcut: '⌘,', icon: <Settings className="w-4 h-4 text-slate-500" />, action: () => { toast.success('Opening system preferences'); onClose(); } },

    // AI Commands
    { id: 'ai-attn', title: 'Which students need attention?', description: 'Query students below attendance limits', category: 'AI Commands', icon: <Sparkles className="w-4 h-4 text-cyan-500" />, action: () => handleAIQuery("Which students need attention?") },
    { id: 'ai-best-dept', title: 'Which department has highest attendance?', description: 'Find the top attendance rates', category: 'AI Commands', icon: <Sparkles className="w-4 h-4 text-cyan-500" />, action: () => handleAIQuery("Which department has the highest attendance?") },
    { id: 'ai-summary', title: 'Summarize today\'s campus activity.', description: 'Briefing of current operational state', category: 'AI Commands', icon: <Sparkles className="w-4 h-4 text-cyan-500" />, action: () => handleAIQuery("Summarize today's campus activity.") },
    { id: 'ai-weekly', title: 'Generate weekly academic report.', description: 'Run weekly GPA and course progress audit', category: 'AI Commands', icon: <Sparkles className="w-4 h-4 text-cyan-500" />, action: () => handleAIQuery("Generate weekly academic report.") },
    { id: 'ai-risks', title: 'Show attendance risks.', description: 'Check classes showing attendance declines', category: 'AI Commands', icon: <Sparkles className="w-4 h-4 text-cyan-500" />, action: () => handleAIQuery("Show attendance risks.") },
  ], [navigate, onClose]);

  // Combine items to navigate using arrow keys
  const activeItems = useMemo<PaletteItem[]>(() => {
    if (!query) {
      const emptyItems: PaletteItem[] = [];

      // 1. Recent Searches
      recentQueries.forEach((q, idx) => {
        emptyItems.push({
          id: `recent-q-${idx}`,
          title: q,
          description: "Search history item",
          category: 'Recent Searches',
          icon: <History className="w-4 h-4 text-slate-400" />,
          action: () => {
            setQuery(q);
            setSelectedIndex(0);
            // Auto run if it matches AI prompt exactly
            if (aiQAs[q]) {
              handleAIQuery(q);
            }
          }
        });
      });

      // 2. Recent Pages
      emptyItems.push(
        { id: 'page-dash', title: 'Dashboard Home', description: 'Central campus health and pulse summary', category: 'Recent Pages' as any, icon: <Compass className="w-4 h-4 text-blue-500" />, action: () => { navigate('/admin'); onClose(); } },
        { id: 'page-analytics', title: 'Analytics Hub', description: 'Institutional score rankings and reports', category: 'Recent Pages' as any, icon: <TrendingUp className="w-4 h-4 text-emerald-500" />, action: () => { navigate('/admin/analytics'); onClose(); } },
        { id: 'page-attendance', title: 'Attendance Monitor', description: 'Student attendance logs and critical risks', category: 'Recent Pages' as any, icon: <Activity className="w-4 h-4 text-violet-500" />, action: () => { navigate('/admin/attendance'); onClose(); } }
      );

      // 3. Pinned Actions
      emptyItems.push(
        { id: 'pinned-students', title: 'Student Management', description: 'Open records index table', category: 'Pinned Actions' as any, shortcut: '⇧S', icon: <Pin className="w-4 h-4 text-orange-500" />, action: () => { navigate('/admin/students'); onClose(); } },
        { id: 'pinned-depts', title: 'Department Analytics', description: 'Inspect block metrics indicators', category: 'Pinned Actions' as any, shortcut: '⇧D', icon: <Pin className="w-4 h-4 text-pink-500" />, action: () => { navigate('/admin/departments'); onClose(); } },
        { id: 'pinned-attendance', title: 'View Attendance', description: 'Monitor daily attendance logs', category: 'Pinned Actions' as any, shortcut: '⇧A', icon: <Pin className="w-4 h-4 text-violet-500" />, action: () => { navigate('/admin/attendance'); onClose(); } }
      );

      // 4. Suggested Actions
      emptyItems.push(
        { id: 'sugg-report', title: 'Generate Report', description: 'Compile latest campus metrics to PDF', category: 'Suggested Actions' as any, shortcut: '⌥R', icon: <FileText className="w-4 h-4 text-teal-500" />, action: () => { toast.success('Report generation started!'); onClose(); } },
        { id: 'sugg-announce', title: 'Create Announcement', description: 'Broadcast notice to all departments', category: 'Suggested Actions' as any, shortcut: '⌥N', icon: <Bell className="w-4 h-4 text-cyan-500" />, action: () => { navigate('/admin/announcements'); onClose(); } },
        { id: 'sugg-placement', title: 'Open Placement Center', description: 'Check career readiness statistics', category: 'Suggested Actions' as any, icon: <Briefcase className="w-4 h-4 text-amber-500" />, action: () => { navigate('/admin/analytics'); toast.success('Navigated to Placement Center'); onClose(); } }
      );

      return emptyItems;
    }

    // Filter based on query
    const filtered = paletteItems.filter(item => 
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
    );

    // AI suggestion card at the top
    const aiItem: PaletteItem = {
      id: 'dynamic-ai-ask',
      title: `Ask Campus AI: "${query}"`,
      description: `Ask our intelligent LLM copilot about "${query}"`,
      category: 'AI Commands',
      icon: <Sparkles className="w-4 h-4 text-cyan-500 animate-pulse" />,
      action: () => handleAIQuery(query)
    };

    return [aiItem, ...filtered];
  }, [query, recentQueries, paletteItems, navigate, onClose]);

  // Handle Keyboard bindings
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, activeItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + activeItems.length) % Math.max(1, activeItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeItems[selectedIndex]) {
        activeItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, activeItems.length));
    }
  };

  // Auto-scroll selected item into view
  useEffect(() => {
    const selectedEl = resultsRef.current?.children[selectedIndex] as HTMLElement;
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay Background Blur */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md z-0"
          />

          {/* SPOTLIGHT MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={handleKeyDown}
            className="w-full max-w-[640px] bg-white dark:bg-[#121826] rounded-[24px] shadow-[0_24px_64px_rgba(0,0,0,0.18)] border border-slate-100 dark:border-slate-800/80 overflow-hidden relative z-10 flex flex-col max-h-[85vh] text-slate-800 dark:text-slate-100"
          >
            {/* Command palette header search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800/80">
              <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                  setCopilotAnswer(null);
                }}
                className="w-full bg-transparent border-none outline-none text-base text-slate-800 dark:text-white placeholder-slate-400 focus:ring-0 focus:outline-none"
                placeholder="Search students, departments, courses or ask Campus AI..."
              />
              <button 
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* AI Assistant Output block inside palette */}
            {copilotAnswer && (
              <div className="bg-slate-50 dark:bg-[#0D121F] border-b border-slate-100 dark:border-slate-800/60 p-5 flex gap-3.5">
                <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm animate-pulse">
                  ✨
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block leading-none">Copilot Answer</span>
                  {isAiTyping ? (
                    <span className="text-xs font-bold text-cyan-500 dark:text-cyan-400 mt-1 block animate-pulse">
                      {copilotAnswer}
                    </span>
                  ) : (
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-relaxed mt-1">
                      {copilotAnswer}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Scrollable Results list */}
            <div className="flex-1 overflow-y-auto p-2" style={{ contentVisibility: 'auto' }}>
              
              {activeItems.length === 0 ? (
                /* Empty state */
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center select-none">
                  <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-3">
                    🔍
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">No matching results found</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Try searching for students, departments, reports, or ask Campus AI.
                  </p>
                </div>
              ) : (
                <div ref={resultsRef} className="space-y-1">
                  
                  {/* Category Group Layout */}
                  {Array.from(new Set(activeItems.map(item => item.category))).map(cat => (
                    <div key={cat} className="space-y-0.5">
                      <div className="px-3 pt-3 pb-1 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        {cat}
                      </div>
                      
                      {activeItems
                        .filter(item => item.category === cat)
                        .map(item => {
                          const itemIndex = activeItems.indexOf(item);
                          const isSelected = itemIndex === selectedIndex;
                          return (
                            <div
                              key={item.id}
                              onClick={item.action}
                              className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                                isSelected 
                                  ? 'bg-primary-50 dark:bg-slate-900 text-slate-800 dark:text-white' 
                                  : 'hover:bg-slate-50/50 dark:hover:bg-slate-900/30 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? 'bg-white dark:bg-slate-950 shadow-sm text-primary-500' : 'bg-slate-50 dark:bg-slate-900 text-slate-400'}`}>
                                  {item.icon}
                                </div>
                                <div>
                                  <div className="text-xs font-bold leading-none">{item.title}</div>
                                  <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{item.description}</div>
                                </div>
                              </div>
                              
                              {/* Shortcuts or action indicators */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                {item.shortcut ? (
                                  <span className="text-[9px] font-mono bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 font-bold border border-slate-200/20">
                                    {item.shortcut}
                                  </span>
                                ) : isSelected ? (
                                  <span className="text-[9px] font-bold text-slate-400 flex items-center gap-0.5">
                                    Select <CornerDownLeft className="w-3 h-3" />
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ))}
                  
                </div>
              )}
            </div>

            {/* Footer keyboard info */}
            <div className="px-5 py-3 bg-slate-50 dark:bg-[#0D121F] border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-bold select-none shrink-0">
              <div className="flex gap-4">
                <span>↑↓ / Tab to navigate</span>
                <span>↵ to select</span>
                <span>esc to close</span>
              </div>
              <span className="text-primary-500 dark:text-primary-400">CampusConnect Operating System</span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
