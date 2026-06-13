import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 2;
    const y = (clientY / window.innerHeight - 0.5) * 2;
    setMousePos({ x, y });
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error('Please enter your email'); return; }
    setLoading(true);
    try {
      const res = await api.post('/api/auth/forgot-password', { email });
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
        setStep('reset');
        toast.success('Reset token generated (dev mode)');
      } else {
        setSent(true);
        toast.success('If an account exists, a reset link has been sent');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', { token: resetToken, newPassword });
      toast.success('Password reset successfully!');
      setStep('done');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full flex items-center justify-center relative p-4 md:p-6 lg:p-8 overflow-hidden"
    >
      {/* Subtle ambient glows for forgot password page */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full bg-blue-500 opacity-[0.12] blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-purple-500 opacity-[0.10] blur-[130px]" />
      </div>

      {/* Forgot Password Box */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md glass-card p-6 md:p-8"
      >
        {/* Logo and Branding header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center mb-4">
            <img src="/logo.png" alt="CampusConnect Logo" className="w-11 h-11 object-contain rounded-lg bg-white p-0.5" />
          </div>
          <h2 className="text-2xl font-extrabold text-gradient-gold">V.S.B Engineering College</h2>
          <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">Campus Portal</p>
        </div>

        {step === 'email' && (
          <>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-white mb-1">Forgot Password?</h1>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSendReset} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="form-label">Email Address</label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="Enter your email"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}

        {step === 'reset' && (
          <>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-white mb-1">Reset Password</h1>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">Enter your new password below.</p>
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="form-label">Reset Token</label>
                <input
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="form-input font-mono text-xs"
                  readOnly
                />
              </div>
              <div>
                <label htmlFor="new-password" className="form-label">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input"
                  placeholder="At least 6 characters"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Reset Password'}
              </button>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="text-center py-4">
            <CheckCircle className="w-16 h-16 text-accent-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white mb-2">Password Reset!</h2>
            <p className="text-surface-500 mb-6">You can now sign in with your new password.</p>
            <Link to="/login" className="btn-primary w-full">Go to Sign In</Link>
          </div>
        )}

        <div className="mt-6 text-center border-t border-surface-200 dark:border-surface-700/50 pt-4">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
