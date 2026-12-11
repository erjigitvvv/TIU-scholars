'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  LogOut,
  Globe,
  ChevronDown,
  ExternalLink,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Megaphone,
  Sparkles,
  FileText,
  FlaskConical,
  BookMarked,
  Award,
} from 'lucide-react';
import ScholarAvatar from '@/components/ui/ScholarAvatar';
import NotificationBell from '@/components/shared/NotificationBell';
import LanguageFlagSwitcher from '@/components/shared/LanguageFlagSwitcher';
import ScholarAccountDropdown from '@/components/dashboard/ScholarAccountDropdown';
import TelegramReminderToast from '@/components/dashboard/TelegramReminderToast';
import FloatingTelegramChatWidget from '@/components/moderator/FloatingTelegramChatWidget';

const LABELS = {
  uz: {
    portalTag: 'Muallif Kabineti',
    overview: "Umumiy ko'rsatkichlar",
    portfolio: 'Ilmiy profilim',
    portfolioSub: {
      bio: 'Asosiy & Biografiya',
      cv: 'Ta’lim, Lavozim & Ko‘nikma',
      research: 'Tadqiqotlar & Hamkorlik',
      teaching: 'O‘qitish & Yangiliklar',
      activities: 'Faoliyat & Lavhalar',
    },
    publications: 'Nashrlarim',
    announcements: "E'lonlar",
    profile: 'Profil sozlamalari',
    publicProfile: 'Ommaviy profil',
    publicPortal: 'Asosiy portal',
    signOut: 'Chiqish',
    toggleNav: 'Menyuni yashirish / ochish',
  },
  ru: {
    portalTag: 'Кабинет автора',
    overview: 'Обзор показателей',
    portfolio: 'Мой научный профиль',
    portfolioSub: {
      bio: 'Основное и биография',
      cv: 'Образование, должности и навыки',
      research: 'Исследования и сотрудничество',
      teaching: 'Преподавание и новости',
      activities: 'Деятельность и фото',
    },
    publications: 'Мои публикации',
    announcements: 'Объявления',
    profile: 'Настройки профиля',
    publicProfile: 'Публичный профиль',
    publicPortal: 'Главный портал',
    signOut: 'Выйти',
    toggleNav: 'Скрыть / показать меню',
  },
  en: {
    portalTag: 'Scholar Cabinet',
    overview: 'Overview',
    portfolio: 'My Academic Profile',
    portfolioSub: {
      bio: 'Overview & Biography',
      cv: 'Education, Career & Skills',
      research: 'Research & Collaborations',
      teaching: 'Teaching & News',
      activities: 'Activities & Gallery',
    },
    publications: 'My Publications',
    announcements: 'Announcements',
    profile: 'Profile Settings',
    publicProfile: 'Public Profile',
    publicPortal: 'Public Portal',
    signOut: 'Sign Out',
    toggleNav: 'Toggle sidebar',
  },
};

function renderTwoToneName(fullName) {
  if (!fullName) return '';
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length <= 1) return <span className="font-bold">{fullName}</span>;
  return (
    <>
      <span className="font-medium text-slate-600 dark:text-slate-300">{parts[0]}</span>{' '}
      <span className="font-bold text-slate-900 dark:text-white">{parts.slice(1).join(' ')}</span>
    </>
  );
}

export default function DashboardShell({ user, locale = 'uz', children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState(user);
  const t = LABELS[locale] || LABELS.uz;
  const scholar = currentUser?.scholarProfile;

  useEffect(() => {
    if (pathname?.startsWith('/dashboard/portfolio')) {
      setPortfolioOpen(true);
    }
  }, [pathname]);

  const handleProfileChange = (updated) => {
    setCurrentUser((prev) => ({
      ...prev,
      scholarProfile: {
        ...prev?.scholarProfile,
        ...updated,
      },
    }));
  };

  const handleLogout = async (e) => {
    e?.preventDefault();
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: { Accept: 'application/json' } });
    } catch {}
    window.location.href = '/login';
  };

  const portfolioChildren = [
    { href: '/dashboard/portfolio/bio', label: t.portfolioSub.bio, icon: FileText },
    { href: '/dashboard/portfolio/career', label: t.portfolioSub.cv, icon: GraduationCap },
    { href: '/dashboard/portfolio/research', label: t.portfolioSub.research, icon: FlaskConical },
    { href: '/dashboard/portfolio/teaching', label: t.portfolioSub.teaching, icon: BookMarked },
    { href: '/dashboard/portfolio/activities', label: t.portfolioSub.activities, icon: Award },
  ];

  const navItems = [
    { href: '/dashboard', label: t.overview, icon: LayoutDashboard, exact: true },
    { href: '/dashboard/portfolio', label: t.portfolio, icon: Sparkles, children: portfolioChildren },
    { href: '/dashboard/publications', label: t.publications, icon: BookOpen },
    { href: '/dashboard/announcements', label: t.announcements, icon: Megaphone },
  ];

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname?.startsWith(item.href);

  const activeItem = navItems.find(isActive) || navItems[0];

  const renderSidebarInner = (isMobile = false) => (
    <div className="flex flex-col h-full w-72">
      {/* Brand */}
      <div className="p-5 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/tiu-logo.png"
            alt="TIU"
            className="h-8 w-auto object-contain dark:hidden"
          />
          <img
            src="/tiu-logo-white.png"
            alt="TIU"
            className="h-8 w-auto object-contain hidden dark:block"
          />
          <div className="border-l border-slate-200 dark:border-slate-700 pl-2.5">
            <span className="text-sm font-bold text-slate-900 dark:text-white block leading-none">
              TIU Scholars
            </span>
            <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
              {t.portalTag}
            </span>
          </div>
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scholar Mini Card */}
      {scholar && (
        <div
          className="p-3.5 mx-3 mt-4 neu-card-sm rounded-2xl flex items-center gap-3"
        >
          <ScholarAvatar
            fullName={scholar.fullName}
            photoUrl={scholar.photoUrl}
            academicDegree={scholar.academicDegree}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-snug truncate">
              {renderTwoToneName(scholar.fullName)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {scholar.academicDegree} • {scholar.tiuScore?.toFixed ? scholar.tiuScore.toFixed(1) : scholar.tiuScore} ball
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1.5 mt-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          if (item.children) {
            return (
              <div key={item.href} className="space-y-1">
                <div
                  className={`w-full flex items-center justify-between gap-1 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#0F294A] to-[#1B4275] text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Link
                    href={item.href}
                    onClick={() => isMobile && setMobileOpen(false)}
                    className="flex-1 flex items-center gap-3 pl-4 py-2.5 min-w-0"
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPortfolioOpen((prev) => !prev)}
                    aria-label="Toggle submenu"
                    className="p-2.5 pr-3 cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        portfolioOpen ? 'rotate-180' : ''
                      } ${active ? 'text-blue-200' : 'text-slate-400'}`}
                    />
                  </button>
                </div>

                {portfolioOpen && (
                  <div className="ml-4 pl-3 border-l-2 border-slate-200/80 dark:border-slate-700/80 space-y-1 py-0.5">
                    {item.children.map((sub) => {
                      const SubIcon = sub.icon;
                      const subActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => isMobile && setMobileOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            subActive
                              ? 'bg-blue-50 dark:bg-sky-950/60 text-[#0F294A] dark:text-sky-300 border border-blue-200/70 dark:border-sky-800/60 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-white/75 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <SubIcon className={`w-3.5 h-3.5 shrink-0 ${subActive ? 'text-blue-600 dark:text-sky-400' : 'text-slate-400'}`} />
                          <span className="truncate">{sub.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? 'bg-gradient-to-r from-[#0F294A] to-[#1B4275] text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
        {scholar && (
          <Link
            href={`/scholars/${scholar.id}`}
            className="w-full inline-flex items-center justify-start gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/80 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 shadow-xs transition-all whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{t.publicProfile}</span>
          </Link>
        )}
        <Link
          href="/"
          className="w-full inline-flex items-center justify-start gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/80 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 shadow-xs transition-all whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>{t.publicPortal}</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-start gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50/90 dark:hover:bg-red-950/40 transition-all whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent flex">
      {/* Desktop Animated Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarOpen ? 288 : 0,
          opacity: sidebarOpen ? 1 : 0,
        }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:block shrink-0 bg-[#E8EDF5]/80 dark:bg-slate-950/80 backdrop-blur-xl border-r border-white/75 dark:border-slate-800 sticky top-0 h-screen overflow-hidden"
      >
        {renderSidebarInner(false)}
      </motion.aside>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-72 max-w-[85vw] bg-[#E8EDF5] dark:bg-slate-950 h-full shadow-2xl z-10 flex flex-col"
            >
              {renderSidebarInner(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#E8EDF5]/75 dark:bg-slate-950/75 backdrop-blur-xl border-b border-white/75 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xs"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              title={t.toggleNav}
              className="hidden lg:inline-flex items-center justify-center p-2 rounded-xl bg-white/80 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xs transition-all"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {activeItem.label}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageFlagSwitcher locale={locale} />
            <NotificationBell locale={locale} />
            <ScholarAccountDropdown
              user={currentUser}
              locale={locale}
              onProfileChange={handleProfileChange}
            />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
        <TelegramReminderToast />
        <FloatingTelegramChatWidget user={user} />
      </div>
    </div>
  );
}
