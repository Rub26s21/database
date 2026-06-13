import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, Users, GraduationCap, Building2, BookOpen, ClipboardList,
  CalendarCheck, FileText, Megaphone, BarChart3, Settings, LogOut,
  ChevronLeft, ChevronRight, Sun, Moon, Bot, Award, TrendingUp,
  Menu, X, UserCircle, Bell, Download
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

const adminLinks = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { path: '/admin/students', icon: Users, label: 'Students' },
  { path: '/admin/faculty', icon: GraduationCap, label: 'Faculty' },
  { path: '/admin/departments', icon: Building2, label: 'Departments' },
  { path: '/admin/courses', icon: BookOpen, label: 'Courses' },
  { path: '/admin/enrollments', icon: ClipboardList, label: 'Enrollments' },
  { path: '/admin/attendance', icon: CalendarCheck, label: 'Attendance' },
  { path: '/admin/marks', icon: FileText, label: 'Marks' },
  { path: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
];

const facultyLinks = [
  { path: '/faculty', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { path: '/faculty/courses', icon: BookOpen, label: 'My Courses' },
  { path: '/faculty/attendance', icon: CalendarCheck, label: 'Attendance' },
  { path: '/faculty/marks', icon: FileText, label: 'Upload Marks' },
  { path: '/faculty/performance', icon: TrendingUp, label: 'Performance' },
  { path: '/faculty/announcements', icon: Megaphone, label: 'Announcements' },
];

const studentLinks = [
  { path: '/student', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { path: '/student/profile', icon: UserCircle, label: 'Profile' },
  { path: '/student/courses', icon: BookOpen, label: 'Courses' },
  { path: '/student/attendance', icon: CalendarCheck, label: 'Attendance' },
  { path: '/student/marks', icon: FileText, label: 'Marks & Grades' },
  { path: '/student/gpa', icon: Award, label: 'GPA Calculator' },
  { path: '/student/progress', icon: TrendingUp, label: 'Progress' },
  { path: '/student/ai-tools', icon: Bot, label: 'AI Tools' },
  { path: '/student/announcements', icon: Bell, label: 'Notifications' },
];

export default function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const links = user?.role === 'Admin' ? adminLinks
    : user?.role === 'Faculty' ? facultyLinks
    : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-20' : 'w-[280px]'}
        sidebar-container flex flex-col`}
    >
      {/* Logo + Toggle Row */}
      <div className={`flex items-center py-4 border-b border-surface-100 dark:border-surface-800 ${isCollapsed ? 'flex-col gap-2 px-2' : 'justify-between px-4'}`}>
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="CampusConnect Logo" className="w-9 h-9 object-contain rounded-lg bg-white p-0.5 shrink-0" />
              <div className="flex flex-col leading-none min-w-0">
                <span className="text-[10px] font-black tracking-wide text-gradient-gold uppercase">V.S.B Engineering</span>
                <span className="text-[8px] font-bold text-surface-400 uppercase tracking-widest mt-0.5">Campus Portal</span>
              </div>
            </div>
            <button
              onClick={() => setIsCollapsed(true)}
              className="hidden lg:flex items-center justify-center w-8 h-8 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors shrink-0"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4 text-surface-400" />
            </button>
          </>
        ) : (
          <>
            <img src="/logo.png" alt="CampusConnect Logo" className="w-9 h-9 object-contain rounded-lg bg-white p-0.5" />
            <button
              onClick={() => setIsCollapsed(false)}
              className="hidden lg:flex items-center justify-center w-8 h-8 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              title="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4 text-surface-400" />
            </button>
          </>
        )}
      </div>

      {/* User Info — expanded only */}
      {!isCollapsed && (
        <div className="px-4 py-3 border-b border-surface-100 dark:border-surface-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate text-surface-900 dark:text-white">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.username}
              </p>
              <p className="text-[10px] text-surface-400 truncate font-semibold">{user?.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* User avatar — collapsed only */}
      {isCollapsed && (
        <div className="flex justify-center py-2 border-b border-surface-100 dark:border-surface-800">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-semibold text-sm">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={`flex-1 overflow-y-auto py-3 space-y-0.5 ${isCollapsed ? 'px-2' : 'px-3'}`}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.end}
            title={link.label}
            className={({ isActive }) =>
              isCollapsed
                ? `flex items-center justify-center w-full h-11 rounded-2xl transition-all duration-200 relative group
                   ${isActive
                     ? 'bg-primary-50 dark:bg-primary-950/30 text-primary-500 dark:text-primary-400'
                     : 'text-surface-400 dark:text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800/60 hover:text-primary-500 dark:hover:text-primary-400'
                   }`
                : `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <link.icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span>{link.label}</span>}
            {isCollapsed && (
              <span className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-lg z-50">
                {link.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className={`border-t border-surface-100 dark:border-surface-800 py-3 space-y-0.5 ${isCollapsed ? 'px-2' : 'px-3'}`}>
        <button
          onClick={toggleTheme}
          title={isDark ? 'Light Mode' : 'Dark Mode'}
          className={
            isCollapsed
              ? `flex items-center justify-center w-full h-11 rounded-2xl text-surface-400 dark:text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800/60 hover:text-primary-500 dark:hover:text-primary-400 transition-all duration-200 relative group`
              : `sidebar-link w-full`
          }
        >
          {isDark ? <Sun className="w-5 h-5 flex-shrink-0" /> : <Moon className="w-5 h-5 flex-shrink-0" />}
          {!isCollapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
          {isCollapsed && (
            <span className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-lg z-50">
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </button>
        <button
          onClick={handleLogout}
          title="Logout"
          className={
            isCollapsed
              ? `flex items-center justify-center w-full h-11 rounded-2xl text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500 transition-all duration-200 relative group`
              : `sidebar-link w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20`
          }
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span>Logout</span>}
          {isCollapsed && (
            <span className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-lg z-50">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
