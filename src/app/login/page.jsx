'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const LABELS = {
  uz: {
    title: 'TIU Scholars tizimiga kirish',
    subtitle: 'Ilmiy salohiyat va olimlar portali',
    emailLabel: 'Elektron pochta',
    emailPlaceholder: 'ism@tiu.uz',
    passwordLabel: 'Parol',
    passwordPlaceholder: 'Parolingizni kiriting',
    submit: 'Kirish',
    submitting: 'Kirilmoqda...',
    loginError: 'Kirishda xatolik yuz berdi',
    noAccount: 'Hisobingiz yo‘qmi?',
    register: 'Olim sifatida ro‘yxatdan o‘tish',
  },
  ru: {
    title: 'Вход в TIU Scholars',
    subtitle: 'Портал научного потенциала и учёных',
    emailLabel: 'Электронная почта',
    emailPlaceholder: 'name@tiu.uz',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Введите пароль',
    submit: 'Войти',
    submitting: 'Вход...',
    loginError: 'Ошибка при входе',
    noAccount: 'Нет аккаунта?',
    register: 'Регистрация учёного',
  },
  en: {
    title: 'Sign In to TIU Scholars',
    subtitle: 'Scientific Potential & Scholars Portal',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@tiu.uz',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    submit: 'Sign In',
    submitting: 'Signing in...',
    loginError: 'Failed to login',
    noAccount: "Don't have an account?",
    register: 'Register as Scholar',
  },
};

function getCookieLocale() {
  if (typeof document === 'undefined') return 'uz';
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]*)/);
  const val = match ? decodeURIComponent(match[1]) : 'uz';
  return LABELS[val] ? val : 'uz';
}

export default function LoginPage() {
  const [locale, setLocale] = useState('uz');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const syncLocale = () => setLocale(getCookieLocale());
    syncLocale();
    const interval = setInterval(syncLocale, 400);
    return () => clearInterval(interval);
  }, []);

  const t = LABELS[locale] || LABELS.uz;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.loginError);
      }

      if (data.user.role === 'SUPER_ADMIN' || data.user.role === 'MODERATOR') {
        router.push('/admin/scholars');
      } else if (data.user.accountStatus !== 'ACTIVE') {
        router.push('/pending-approval');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent px-4 py-12">
      <div className="max-w-md w-full space-y-8 neu-card p-8 rounded-3xl">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center mb-4">
            <img
              src="/tiu-logo.png"
              alt="Tashkent International University"
              className="h-14 w-auto object-contain dark:hidden"
            />
            <img
              src="/tiu-logo-white.png"
              alt="Tashkent International University"
              className="h-14 w-auto object-contain hidden dark:block"
            />
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading">
            {t.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.subtitle}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
              {t.emailLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 transition-all"
                placeholder={t.emailPlaceholder}
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 transition-all"
                placeholder={t.passwordPlaceholder}
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
          >
            {loading ? t.submitting : t.submit}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.noAccount}{' '}
            <Link href="/register" className="font-semibold text-blue-700 dark:text-sky-400 hover:underline">
              {t.register}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
