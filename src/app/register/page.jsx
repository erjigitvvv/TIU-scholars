'use client';

import { useState, useEffect, startTransition } from 'react';
import Link from 'next/link';
import {
  Mail,
  Lock,
  User,
  Phone,
  Building2,
  Layers,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react';

const COPY = {
  uz: {
    title: "Olim sifatida ro'yxatdan o'tish",
    subtitle: 'Tashkent International University ilmiy salohiyat portali',
    firstName: 'Ism',
    firstNamePh: 'Masalan: Alisher',
    lastName: 'Familiya',
    lastNamePh: "Masalan: Turg'unov",
    email: 'Email manzil',
    emailPh: 'ism.familiya@tiu.uz',
    phone: 'Telefon raqam',
    phonePh: '+998 90 123 45 67',
    faculty: 'Fakultet',
    facultyPh: 'Fakultetni tanlang...',
    department: 'Kafedra',
    departmentPh: 'Kafedrani tanlang...',
    selectFacultyFirst: 'Avval fakultetni tanlang...',
    password: 'Parol yarating',
    passwordPh: 'Masalan: Scholar2026',
    confirmPassword: 'Parolni qayta kiriting',
    confirmPasswordPh: 'Parolni qayta kiriting',
    reqMinLength: 'Kamida 6 ta belgi',
    reqUppercase: 'Kamida 1 ta katta harf',
    reqNumber: 'Kamida 1 ta raqam',
    reqMatch: 'Parollar mos keldi',
    submit: "Ro'yxatdan o'tish",
    submitting: 'Yuborilmoqda...',
    already: 'Hisobingiz bormi?',
    signIn: 'Kirish',
    nameRequired: 'Ism va familiyangizni kiriting.',
    facultyRequired: 'Fakultet va kafedrani tanlang.',
    passInvalid: "Parol barcha talablarga javob berishi kerak (kamida 6 ta belgi, 1 ta katta harf va 1 ta raqam).",
    passMismatch: 'Parollar mos kelmadi. Iltimos, qayta tekshiring.',
    successTitle: 'Arizangiz adminga yuborildi!',
    successDesc:
      "Ma'lumotlaringiz moderator va administratorga tekshirish uchun yuborildi. Hisobingiz tasdiqlangandan so'ng sizga email orqali avtomatik xabar keladi — shundan keyin kabinetingizga kirib qolgan ma'lumotlarni to'ldirishingiz mumkin.",
    sentToEmail: 'Xabarnoma yuboriladigan email:',
    goLogin: "Kirish sahifasiga o'tish",
    goHome: 'Bosh sahifaga qaytish',
  },
  ru: {
    title: 'Регистрация учёного',
    subtitle: 'Научный портал Tashkent International University',
    firstName: 'Имя',
    firstNamePh: 'Например: Алишер',
    lastName: 'Фамилия',
    lastNamePh: 'Например: Тургунов',
    email: 'Email адрес',
    emailPh: 'name@tiu.uz',
    phone: 'Номер телефона',
    phonePh: '+998 90 123 45 67',
    faculty: 'Факультет',
    facultyPh: 'Выберите факультет...',
    department: 'Кафедра',
    departmentPh: 'Выберите кафедру...',
    selectFacultyFirst: 'Сначала выберите факультет...',
    password: 'Создайте пароль',
    passwordPh: 'Например: Scholar2026',
    confirmPassword: 'Повторите пароль',
    confirmPasswordPh: 'Повторите пароль',
    reqMinLength: 'Минимум 6 символов',
    reqUppercase: 'Минимум 1 заглавная буква',
    reqNumber: 'Минимум 1 цифра',
    reqMatch: 'Пароли совпадают',
    submit: 'Зарегистрироваться',
    submitting: 'Отправка...',
    already: 'Уже есть аккаунт?',
    signIn: 'Войти',
    nameRequired: 'Введите имя и фамилию.',
    facultyRequired: 'Выберите факультет и кафедру.',
    passInvalid: 'Пароль должен соответствовать всем требованиям (минимум 6 символов, 1 заглавная буква и 1 цифра).',
    passMismatch: 'Пароли не совпадают. Проверьте ввод.',
    successTitle: 'Заявка отправлена администратору!',
    successDesc:
      'Ваша заявка отправлена администратору на проверку. После подтверждения аккаунта вам придёт автоматическое уведомление на email, и вы сможете войти в кабинет.',
    sentToEmail: 'Email для уведомления:',
    goLogin: 'Перейти ко входу',
    goHome: 'На главную',
  },
  en: {
    title: 'Scholar Registration',
    subtitle: 'Join Tashkent International University Scientific Portal',
    firstName: 'First Name',
    firstNamePh: 'e.g. Alisher',
    lastName: 'Last Name',
    lastNamePh: 'e.g. Turgunov',
    email: 'Email Address',
    emailPh: 'name@tiu.uz',
    phone: 'Phone Number',
    phonePh: '+998 90 123 45 67',
    faculty: 'Faculty',
    facultyPh: 'Select faculty...',
    department: 'Department',
    departmentPh: 'Select department...',
    selectFacultyFirst: 'Select faculty first...',
    password: 'Create Password',
    passwordPh: 'e.g. Scholar2026',
    confirmPassword: 'Confirm Password',
    confirmPasswordPh: 'Re-enter password',
    reqMinLength: 'Minimum 6 characters',
    reqUppercase: 'At least 1 uppercase',
    reqNumber: 'At least 1 number',
    reqMatch: 'Passwords match',
    submit: 'Register Scholar',
    submitting: 'Submitting...',
    already: 'Already have an account?',
    signIn: 'Sign In',
    nameRequired: 'Please enter your first and last name.',
    facultyRequired: 'Please select a faculty and department.',
    passInvalid: 'Password must meet all requirements (minimum 6 characters, 1 uppercase letter, and 1 number).',
    passMismatch: 'Passwords do not match. Please check again.',
    successTitle: 'Application Sent to Admin!',
    successDesc:
      'Your registration has been submitted to the administrator for review. Once approved, you will automatically receive an email notification and can sign in to complete your profile.',
    sentToEmail: 'Notification email:',
    goLogin: 'Go to Sign In',
    goHome: 'Back to Home',
  },
};

function getCookieLocale() {
  if (typeof document === 'undefined') return 'uz';
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/);
  return match ? match[1] : 'uz';
}

export default function RegisterPage() {
  const [locale, setLocale] = useState('uz');
  const [faculties, setFaculties] = useState([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    facultyId: '',
    departmentId: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const t = COPY[locale] || COPY.uz;

  useEffect(() => {
    startTransition(() => {
      setLocale(getCookieLocale());
    });
    fetch('/api/departments')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.faculties)) {
          setFaculties(data.faculties);
        }
      })
      .catch(() => {});
  }, []);

  const getLocalizedName = (item) =>
    locale === 'ru'
      ? item?.nameRu || item?.nameUz || item?.nameEn
      : locale === 'en'
      ? item?.nameEn || item?.nameUz
      : item?.nameUz || item?.nameEn;

  const selectedFaculty = faculties.find((f) => f.id === formData.facultyId) || null;
  const availableDepartments = selectedFaculty?.departments || [];

  // Real-time password validation rules
  const hasMinLength = formData.password.length >= 6;
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasNumber = /\d/.test(formData.password);
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber;
  const passwordsMatch =
    formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanFirst = formData.firstName.trim();
    const cleanLast = formData.lastName.trim();
    if (!cleanFirst || !cleanLast) {
      setError(t.nameRequired);
      return;
    }

    if (!formData.facultyId || !formData.departmentId) {
      setError(t.facultyRequired);
      return;
    }

    if (!isPasswordValid) {
      setError(t.passInvalid);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t.passMismatch);
      return;
    }

    setLoading(true);
    try {
      const fullName = `${cleanFirst} ${cleanLast}`;
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: cleanFirst,
          lastName: cleanLast,
          fullName,
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          departmentId: formData.departmentId,
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent px-4 py-12">
      <div className="max-w-lg w-full space-y-6 neu-card p-7 sm:p-8 rounded-3xl">
        {/* Backgroundless TIU Logo */}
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
          {!submitted && (
            <>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading">
                {t.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.subtitle}</p>
            </>
          )}
        </div>

        {submitted ? (
          <div className="neu-card-sm p-6 rounded-2xl text-center space-y-4 border border-emerald-200/80 dark:border-emerald-900/50">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t.successTitle}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t.successDesc}</p>
            <div className="px-3.5 py-2.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 text-xs text-blue-800 dark:text-blue-300 font-medium">
              {t.sentToEmail} <span className="font-bold">{formData.email}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 max-w-sm mx-auto">
              <Link
                href="/login"
                className="w-full py-2 px-3 bg-blue-900 hover:bg-blue-800 text-white font-medium rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5 text-xs truncate"
              >
                <span>{t.goLogin}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
              <Link
                href="/"
                className="w-full py-2 px-3 bg-white/90 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium rounded-lg shadow-xs transition-all flex items-center justify-center text-xs truncate"
              >
                <span>{t.goHome}</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Ism va Familiya alohida labellarda */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.firstName}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      autoComplete="given-name"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.firstNamePh}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.lastName}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      autoComplete="family-name"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.lastNamePh}
                    />
                  </div>
                </div>
              </div>

              {/* Email manzil */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.email}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="block w-full pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t.emailPh}
                  />
                </div>
              </div>

              {/* Telefon raqam */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.phone}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="block w-full pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t.phonePh}
                  />
                </div>
              </div>

              {/* Fakultet drop-down */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.faculty}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <select
                    required
                    value={formData.facultyId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        facultyId: e.target.value,
                        departmentId: '',
                      })
                    }
                    className="block w-full pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t.facultyPh}</option>
                    {faculties.map((f) => (
                      <option key={f.id} value={f.id}>
                        {getLocalizedName(f)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Kafedra drop-down (fakultetga mos dinamik) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.department}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <select
                    required
                    disabled={!formData.facultyId}
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="block w-full pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {formData.facultyId ? t.departmentPh : t.selectFacultyFirst}
                    </option>
                    {availableDepartments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {getLocalizedName(d)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Parol yaratish + Interaktiv talablar (yashil pilllar) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.password}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`block w-full pl-10 pr-10 py-2.5 bg-white/80 dark:bg-slate-900/70 border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 transition-colors ${
                      formData.password.length === 0
                        ? 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'
                        : isPasswordValid
                        ? 'border-emerald-400 dark:border-emerald-600 focus:ring-emerald-500'
                        : 'border-amber-300 dark:border-amber-700 focus:ring-blue-500'
                    }`}
                    placeholder={t.passwordPh}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Requirement Pills (yashil bo'ladi faqat bajarilganda) */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all duration-200 ${
                      hasMinLength
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <Check
                      className={`w-3 h-3 ${
                        hasMinLength ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                    {t.reqMinLength}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all duration-200 ${
                      hasUppercase
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <Check
                      className={`w-3 h-3 ${
                        hasUppercase ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                    {t.reqUppercase}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all duration-200 ${
                      hasNumber
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <Check
                      className={`w-3 h-3 ${
                        hasNumber ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                    {t.reqNumber}
                  </span>
                </div>
              </div>

              {/* Parolni qayta kiritish */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.confirmPassword}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`block w-full pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-900/70 border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 transition-colors ${
                      formData.confirmPassword.length === 0
                        ? 'border-slate-200 dark:border-slate-700 focus:ring-blue-500'
                        : passwordsMatch
                        ? 'border-emerald-400 dark:border-emerald-600 focus:ring-emerald-500'
                        : 'border-red-300 dark:border-red-700 focus:ring-red-500'
                    }`}
                    placeholder={t.confirmPasswordPh}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isPasswordValid}
                className="w-full py-3 px-4 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
              >
                {loading ? t.submitting : t.submit}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2">
              {t.already}{' '}
              <Link href="/login" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                {t.signIn}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
