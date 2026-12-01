'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertTriangle, Info, X } from 'lucide-react';

const VARIANTS = {
  success: {
    container:
      'bg-[#EAFBF2] dark:bg-emerald-950/95 border-emerald-200/80 dark:border-emerald-800/80',
    iconBg: 'bg-white dark:bg-emerald-900/60 shadow-xs',
    badge: 'bg-emerald-500 text-white',
    title: 'text-slate-900 dark:text-emerald-50',
    desc: 'text-slate-600 dark:text-emerald-200/80',
    defaultTitle: 'Muvaffaqiyatli bajarildi',
    Icon: Check,
  },
  error: {
    container:
      'bg-[#FEF0F0] dark:bg-red-950/95 border-red-200/80 dark:border-red-800/80',
    iconBg: 'bg-white dark:bg-red-900/60 shadow-xs',
    badge: 'bg-red-500 text-white',
    title: 'text-slate-900 dark:text-red-50',
    desc: 'text-slate-600 dark:text-red-200/80',
    defaultTitle: 'Xatolik yuz berdi',
    Icon: AlertTriangle,
  },
  warning: {
    container:
      'bg-[#FFF8EA] dark:bg-amber-950/95 border-amber-200/80 dark:border-amber-800/80',
    iconBg: 'bg-white dark:bg-amber-900/60 shadow-xs',
    badge: 'bg-amber-400 text-white',
    title: 'text-slate-900 dark:text-amber-50',
    desc: 'text-slate-600 dark:text-amber-200/80',
    defaultTitle: 'Diqqat!',
    Icon: Info,
  },
  info: {
    container:
      'bg-[#EAF6FE] dark:bg-sky-950/95 border-sky-200/80 dark:border-sky-800/80',
    iconBg: 'bg-white dark:bg-sky-900/60 shadow-xs',
    badge: 'bg-sky-500 text-white',
    title: 'text-slate-900 dark:text-sky-50',
    desc: 'text-slate-600 dark:text-sky-200/80',
    defaultTitle: "Ma'lumot",
    Icon: Info,
  },
};

export default function ToastNotification({
  toast,
  onClose,
  duration = 3000,
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, duration, onClose]);

  const type = toast?.type && VARIANTS[toast.type] ? toast.type : 'success';
  const style = VARIANTS[type];
  const IconComp = style.Icon;

  return (
    <div className="fixed top-5 right-5 z-[250] pointer-events-none max-w-md w-[calc(100vw-2rem)]">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={`${type}-${toast.title || ''}-${toast.text || ''}`}
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto rounded-2xl border px-4 py-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-md flex items-center gap-3.5 ${style.container}`}
          >
            {/* White Circular Icon Badge */}
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${style.iconBg}`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center ${style.badge}`}
              >
                <IconComp className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            </div>

            {/* Title & Description */}
            <div className="flex-1 min-w-0 text-left">
              <p className={`text-sm font-bold leading-snug ${style.title}`}>
                {toast.title || style.defaultTitle}
              </p>
              {toast.text && (
                <p className={`text-xs leading-relaxed mt-0.5 ${style.desc}`}>
                  {toast.text}
                </p>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 self-start cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
