'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  BookOpen,
  Link2,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  ChevronRight,
  IdCard,
} from 'lucide-react';
import ScholarAvatar from '@/components/ui/ScholarAvatar';
import ScholarProfileSettingsModal from './ScholarProfileSettingsModal';
import ScholarLiveProfileCardModal from './ScholarLiveProfileCardModal';

export default function ScholarAccountDropdown({ user, locale = 'uz', onProfileChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [liveCardOpen, setLiveCardOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeModalSection, setActiveModalSection] = useState('personal'); // personal | bio | integrations | security
  const [darkMode, setDarkMode] = useState(false);
  const [scholar, setScholar] = useState(user?.scholarProfile || null);

  const containerRef = useRef(null);

  // Sync scholar info when user prop changes
  useEffect(() => {
    if (user?.scholarProfile) {
      setScholar(user.scholarProfile);
    }
  }, [user]);

  // Dark mode status check
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark');
      setDarkMode(isDark);
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tiu-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tiu-theme', 'light');
    }
  };

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Har bir bo'limni alohida modalda ochish
  const openSectionModal = (sectionName) => {
    setActiveModalSection(sectionName);
    setIsOpen(false);
    setModalOpen(true);
  };

  const handleLogout = async (e) => {
    e?.preventDefault();
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: { Accept: 'application/json' } });
    } catch {}
    window.location.href = '/login';
  };

  const fullName = scholar?.fullName || user?.name || 'TIU Olimi';
  const email = user?.email || scholar?.publicEmail || 'scholar@tiu.uz';
  const degree = scholar?.academicDegree || '';
  const position = scholar?.positionUz || 'Ilmiy xodim';

  return (
    <>
      <div ref={containerRef} className="relative inline-block text-left">
        {/* Round Avatar Button: BOSILGANDA OCHILADI (onClick toggle) */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="relative flex items-center justify-center p-0.5 rounded-full transition-transform hover:scale-105 active:scale-95 focus:outline-hidden group cursor-pointer"
          title="Profil menyusi"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 bg-gradient-to-tr from-blue-600 via-indigo-500 to-sky-400 group-hover:shadow-md group-hover:shadow-blue-500/25 transition-all">
            <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-900">
              <ScholarAvatar
                fullName={fullName}
                photoUrl={scholar?.photoUrl}
                academicDegree={degree}
                size="md"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Active Status Green Dot */}
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full shadow-xs" />
        </button>

        {/* Floating Animated DropDown Panel (Faqat bosilganda ochiladi) */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-full mt-2.5 w-72 sm:w-80 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xl p-4 space-y-2.5 z-[110]"
            >
              {/* Top User Info Header */}
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-blue-500 to-indigo-500 shadow-xs shrink-0">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-900">
                    <ScholarAvatar
                      fullName={fullName}
                      photoUrl={scholar?.photoUrl}
                      academicDegree={degree}
                      size="md"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {fullName}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {email}
                  </p>
                </div>
              </div>

              {/* Navigation Menu Items with Icons (Har biri alohida modalda ochiladi) */}
              <div className="space-y-1">
                {/* Mening profilim (Jonli karta modal) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setLiveCardOpen(true);
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 border border-blue-200/70 dark:border-blue-800/60 transition-colors group cursor-pointer mb-1.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <IdCard className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white block">
                        Mening profilim
                      </span>
                      <span className="text-[10px] text-blue-700/80 dark:text-blue-300/80 block truncate">
                        Jonli profil kartasi va tezkor tahrirlash
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-500 group-hover:translate-x-0.5 transition-all" />
                </button>

                {[
                  {
                    tab: 'personal',
                    title: 'Shaxsiy',
                    subtitle: 'Ism, fakultet, kafedra, lavozim',
                    icon: User,
                  },
                  {
                    tab: 'bio',
                    title: 'Biografiya',
                    subtitle: 'Ilmiy faoliyat va yo\'nalishlar',
                    icon: BookOpen,
                  },
                  {
                    tab: 'integrations',
                    title: 'Integratsiya',
                    subtitle: 'ORCID, Scopus, Google Scholar',
                    icon: Link2,
                  },
                  {
                    tab: 'security',
                    title: 'Xavfsizlik',
                    subtitle: 'Parolni yangilash & himoya',
                    icon: ShieldCheck,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => openSectionModal(item.tab)}
                      className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-600 dark:group-hover:bg-blue-950/60 dark:group-hover:text-blue-400 flex items-center justify-center transition-colors shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white block group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>

              {/* Theme Toggle (Dark Mode switch) */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between px-2.5 py-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {darkMode ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  <span>Tungi rejim</span>
                </div>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    darkMode ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      darkMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Bottom Logout Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 p-2.5 rounded-2xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50/90 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Tizimdan chiqish</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Jonli Mening Profilim kartasi modali */}
      <ScholarLiveProfileCardModal
        isOpen={liveCardOpen}
        onClose={() => setLiveCardOpen(false)}
        onProfileUpdated={(updated) => {
          setScholar((prev) => ({ ...prev, ...updated }));
          if (onProfileChange) {
            onProfileChange(updated);
          }
        }}
      />

      {/* Har bir bo'lim uchun alohida ochiladigan modal */}
      <ScholarProfileSettingsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTab={activeModalSection}
        user={user}
        onProfileUpdated={(updated) => {
          setScholar((prev) => ({ ...prev, ...updated }));
          if (onProfileChange) {
            onProfileChange(updated);
          }
        }}
      />
    </>
  );
}
