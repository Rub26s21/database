import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Auth pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/guards/ProtectedRoute';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageCourses from './pages/admin/ManageCourses';
import Analytics from './pages/admin/Analytics';
import { ManageEnrollments, ViewAttendance, ViewMarks, ManageAnnouncements } from './pages/admin/AdminPages';

// Faculty pages
import { FacultyDashboard, FacultyCourses, FacultyAttendance, FacultyMarks, FacultyPerformance, FacultyAnnouncements } from './pages/faculty/FacultyPages';

// Student pages
import { StudentDashboard, StudentProfile, StudentCourses, StudentAttendance, StudentMarks, GpaCalculator, StudentProgress, AiTools, StudentNotifications } from './pages/student/StudentPages';

export default function App() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-surface-500 font-medium">Loading V.S.B Campus Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={isAuthenticated ? <RoleRedirect /> : <Landing />} />
      <Route path="/login" element={isAuthenticated ? <RoleRedirect /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <RoleRedirect /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="faculty" element={<ManageFaculty />} />
        <Route path="departments" element={<ManageDepartments />} />
        <Route path="courses" element={<ManageCourses />} />
        <Route path="enrollments" element={<ManageEnrollments />} />
        <Route path="attendance" element={<ViewAttendance />} />
        <Route path="marks" element={<ViewMarks />} />
        <Route path="announcements" element={<ManageAnnouncements />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>

      {/* Faculty Routes */}
      <Route path="/faculty" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<FacultyDashboard />} />
        <Route path="courses" element={<FacultyCourses />} />
        <Route path="attendance" element={<FacultyAttendance />} />
        <Route path="marks" element={<FacultyMarks />} />
        <Route path="performance" element={<FacultyPerformance />} />
        <Route path="announcements" element={<FacultyAnnouncements />} />
      </Route>

      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="courses" element={<StudentCourses />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="marks" element={<StudentMarks />} />
        <Route path="gpa" element={<GpaCalculator />} />
        <Route path="progress" element={<StudentProgress />} />
        <Route path="ai-tools" element={<AiTools />} />
        <Route path="announcements" element={<StudentNotifications />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function RoleRedirect() {
  const { user } = useAuth();
  if (user?.role === 'Admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'Faculty') return <Navigate to="/faculty" replace />;
  return <Navigate to="/student" replace />;
}
