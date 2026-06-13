import React, { useEffect, useState } from 'react';
import { Download, X, Smartphone, Monitor, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Detect iOS
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(ios);

    // Dismiss state — don't show again if dismissed in last 7 days
    const dismissedAt = localStorage.getItem('pwa-banner-dismissed');
    if (dismissedAt) {
      const diff = Date.now() - parseInt(dismissedAt);
      if (diff < 7 * 24 * 60 * 60 * 1000) return;
    }

    if (ios) {
      // Show iOS guide after 3s
      const t = setTimeout(() => setShowBanner(true), 3000);
      return () => clearTimeout(t);
    }

    // Chrome/Edge install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setShowBanner(true), 2000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Track successful installs
    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setShowBanner(false);
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    setShowIOSGuide(false);
    localStorage.setItem('pwa-banner-dismissed', Date.now().toString());
  };

  if (isInstalled) return null;

  return (
    <>
      {/* Install Success Toast */}
      <AnimatePresence>
        {installed && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold"
          >
            <CheckCircle className="w-5 h-5" />
            CampusConnect installed successfully!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Install Banner */}
      <AnimatePresence>
        {showBanner && !showIOSGuide && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 22, stiffness: 200 }}
            className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-[380px] z-[9999]"
          >
            <div className="bg-white dark:bg-[#121826] rounded-[24px] shadow-[0_24px_64px_rgba(0,0,0,0.18)] border border-slate-100 dark:border-slate-800/80 overflow-hidden">
              {/* Gradient header bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#4F8CFF] via-[#6EE7FF] to-[#a855f7]" />
              
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4F8CFF] to-[#6EE7FF] flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                      <img src="/logo.png" alt="CampusConnect" className="w-8 h-8 object-contain" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 dark:text-white leading-tight">
                        Install CampusConnect
                      </h3>
                      <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                        {isIOS ? 'Add to Home Screen for the best experience' : 'Install as a desktop or mobile app'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {[
                    { icon: '⚡', text: 'Instant launch' },
                    { icon: '📱', text: 'Works offline' },
                    { icon: '🔒', text: 'Secure & fast' },
                    { icon: '🔔', text: 'Notifications' },
                  ].map((f) => (
                    <span key={f.text} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      <span>{f.icon}</span> {f.text}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={handleInstall}
                    className="flex-1 h-10 rounded-xl text-xs font-black text-white bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] hover:shadow-md hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isIOS ? (
                      <>
                        <Smartphone className="w-4 h-4" />
                        How to Install
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Install App
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="px-4 h-10 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Later
                  </button>
                </div>

                <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                    <Monitor className="w-3 h-3" />
                    Desktop
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                    <Smartphone className="w-3 h-3" />
                    Android · iOS
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="text-[9px] font-bold text-emerald-500">Free · No store needed</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Step-by-Step Guide Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={handleDismiss}
          >
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white dark:bg-[#121826] rounded-[28px] p-6 shadow-2xl border border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-black text-slate-800 dark:text-white">Install on iPhone / iPad</h3>
                <button onClick={handleDismiss} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { step: '1', icon: '📤', title: 'Tap the Share button', desc: 'Find the share icon (box with arrow) in Safari\'s toolbar at the bottom of the screen.' },
                  { step: '2', icon: '➕', title: 'Tap "Add to Home Screen"', desc: 'Scroll down in the share sheet and tap "Add to Home Screen".' },
                  { step: '3', icon: '✅', title: 'Tap "Add" to confirm', desc: 'Give the app a name (or keep CampusConnect) and tap Add in the top-right corner.' },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F8CFF] to-[#6EE7FF] flex items-center justify-center text-white font-black text-xs shrink-0">
                      {s.step}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{s.icon}</span>
                        <span className="text-xs font-black text-slate-800 dark:text-white">{s.title}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleDismiss}
                className="w-full mt-5 h-11 rounded-2xl text-xs font-black text-white bg-gradient-to-r from-[#4F8CFF] to-[#6EE7FF] hover:shadow-md transition-all"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
