'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Info } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Tanlang...',
  disabled = false,
  disabledHint = '',
  icon: Icon = null,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));
  const hasSelection = Boolean(selectedOption && String(selectedOption.value) !== '');
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen((prev) => !prev);
    }
  };

  return (
    <div ref={containerRef} className={`relative group/select ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        title={disabled && disabledHint ? disabledHint : displayLabel}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-all outline-none ${
          disabled
            ? 'bg-slate-100/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            : open
            ? 'bg-white dark:bg-slate-900 border-slate-900 dark:border-blue-400 ring-2 ring-slate-900/10 dark:ring-blue-400/20 text-slate-900 dark:text-white shadow-xs cursor-pointer'
            : 'bg-white dark:bg-slate-900/90 hover:border-slate-400 dark:hover:border-slate-500 border-slate-200/90 dark:border-slate-700 text-slate-900 dark:text-slate-100 cursor-pointer'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {Icon && (
            <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
          )}
          <span
            className={`truncate ${
              hasSelection
                ? 'font-medium text-slate-900 dark:text-white'
                : 'font-normal text-slate-400 dark:text-slate-500'
            }`}
          >
            {displayLabel}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open
              ? 'rotate-180 text-slate-900 dark:text-blue-400'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        />
      </button>

      {disabled && disabledHint && (
        <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-600/90 dark:text-amber-400/90 font-medium px-1">
          <Info className="w-3 h-3 shrink-0" />
          <span className="truncate">{disabledHint}</span>
        </div>
      )}

      <AnimatePresence>
        {open && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-full mt-1.5 z-[60] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-700 shadow-2xl shadow-slate-900/12 p-1.5 max-h-64 overflow-y-auto space-y-0.5"
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-slate-900 dark:text-blue-400 shrink-0 stroke-[2.2]" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
