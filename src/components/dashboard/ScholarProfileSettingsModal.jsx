'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  BookOpen,
  Link2,
  ShieldCheck,
  Camera,
  Trash2,
  Edit3,
  X,
  Check,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Plus,
  Eye,
  EyeOff,
  Sparkles,
  Mail,
  ExternalLink,
  Shield,
  Unlink,
} from 'lucide-react';
import ScholarAvatar from '@/components/ui/ScholarAvatar';
import CustomSelect from '@/components/ui/CustomSelect';
import ToastNotification from '@/components/ui/ToastNotification';

const MODAL_CONFIG = {
  personal: {
    title: "Shaxsiy ma'lumotlar",
    subtitle: "Profil surati, F.I.Sh., fakultet, kafedra, daraja va lavozim sozlamalari",
    icon: User,
    iconColor: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/60',
  },
  bio: {
    title: "Ilmiy biografiya va yo'nalishlar",
    subtitle: "Ilmiy faoliyat haqida sharh, 3 tildagi biografiya va tadqiqot yo'nalishlari",
    icon: BookOpen,
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800/60',
  },
  integrations: {
    title: "Xalqaro ilmiy integratsiyalar",
    subtitle: "ORCID, Scopus, Google Scholar, ResearchGate va Web of Science profillarini ulash",
    icon: Link2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/60',
  },
  security: {
    title: "Xavfsizlik va hisob",
    subtitle: "Kirish emaili va kabinet parolini boshqarish",
    icon: ShieldCheck,
    iconColor: 'text-amber-600 dark:text-amber-400',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/60',
  },
};

export default function ScholarProfileSettingsModal({
  isOpen,
  onClose,
  initialTab = 'personal',
  user,
  onProfileUpdated,
}) {
  const mode = initialTab || 'personal'; // personal | bio | integrations | security
  const config = MODAL_CONFIG[mode] || MODAL_CONFIG.personal;
  const HeaderIcon = config.icon;

  const [bioLang, setBioLang] = useState('uz'); // uz | ru | en
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingOrcid, setSyncingOrcid] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  // Profile data
  const [profile, setProfile] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const orcidInputRef = useRef(null);

  // Research interests tags
  const [tagInput, setTagInput] = useState('');
  const [interestTags, setInterestTags] = useState([]);

  // Social links / Scientific Activity
  const [scientificActivity, setScientificActivity] = useState('');
  const [socialLinks, setSocialLinks] = useState({
    linkedin: '',
    telegram: '',
    researchGate: '',
    wos: '',
    website: '',
  });

  // Password change state & toggle
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  // Email change state & toggle
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailForm, setEmailForm] = useState({
    newEmail: '',
    currentPassword: '',
  });
  const [showEmailPw, setShowEmailPw] = useState(false);
  const [changingEmail, setChangingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');

  // Integration States & Errors
  const [connectingOrcid, setConnectingOrcid] = useState(false);
  const [disconnectingOrcid, setDisconnectingOrcid] = useState(false);
  const [orcidError, setOrcidError] = useState('');

  const [connectingScopus, setConnectingScopus] = useState(false);
  const [disconnectingScopus, setDisconnectingScopus] = useState(false);
  const [scopusError, setScopusError] = useState('');

  const [connectingScholar, setConnectingScholar] = useState(false);
  const [disconnectingScholar, setDisconnectingScholar] = useState(false);
  const [scholarError, setScholarError] = useState('');

  // Check for ORCID OAuth redirect params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('orcid_verified') === '1') {
        showToast("✓ ORCID hisobingiz OAuth 2.0 orqali rasman tasdiqlandi va bog'landi!");
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
        loadProfileData();
      } else if (params.get('error')) {
        showToast(decodeURIComponent(params.get('error')), 'error');
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, []);

  // Reset scroll to top when modal opens or mode changes
  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [isOpen, mode]);

  // Load initial data
  useEffect(() => {
    if (!isOpen) return;
    loadProfileData();
  }, [isOpen]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/profile');
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
        setSelectedFacultyId(data.profile.department?.facultyId || '');

        // Split fullName into firstName and lastName
        const parts = String(data.profile.fullName || '').trim().split(/\s+/).filter(Boolean);
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' ') || '');

        // Parse tags
        let tags = [];
        const rawInterests = data.profile.researchInterests;
        if (Array.isArray(rawInterests)) {
          tags = rawInterests.filter(Boolean);
        } else if (typeof rawInterests === 'string') {
          const trimmed = rawInterests.trim();
          if (trimmed.startsWith('[')) {
            try {
              tags = JSON.parse(trimmed);
            } catch {
              tags = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
            }
          } else {
            tags = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
          }
        }
        setInterestTags(tags);
      }

      if (Array.isArray(data.faculties)) {
        setFaculties(data.faculties);
      }

      if (data.socialLinks) {
        setScientificActivity(data.socialLinks.scientificActivity || '');
        setSocialLinks({
          linkedin: data.socialLinks.linkedin || '',
          telegram: data.socialLinks.telegram || '',
          researchGate: data.socialLinks.researchGate || '',
          wos: data.socialLinks.wos || '',
          website: data.socialLinks.website || '',
        });
      }
    } catch (err) {
      console.error('Error loading profile in modal:', err);
      showToast('Ma\'lumotlarni yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (text, type = 'success', title = '') => {
    setToast({ text, type, title });
  };

  // ORCID OAuth 2.0 smart handler
  const handleOAuthOrcid = async () => {
    try {
      const res = await fetch('/api/auth/orcid/authorize?check=1');
      const data = await res.json();
      if (data.configured && data.authorizeUrl) {
        window.location.href = data.authorizeUrl;
      } else {
        showToast(
          data.message ||
            "ORCID OAuth 2.0 kaliti hali ulanmagan. Pastdagi ORCID ID maydoni orqali to'g'ridan-to'g'ri orcid.org bilan tasdiqlab ulashingiz mumkin.",
          'info',
          'ORCID qo‘lda tasdiqlash faol'
        );
        orcidInputRef.current?.focus();
      }
    } catch {
      showToast("ORCID xizmatiga ulanishda xatolik yuz berdi. Pastdagi ORCID ID maydonidan foydalaning.", 'error');
    }
  };

  // Photo upload
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/dashboard/profile/photo', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rasm yuklashda xatolik');
      setProfile((prev) => ({ ...prev, photoUrl: data.photoUrl }));
      showToast('Profil rasmi muvaffaqiyatli yuklandi!');
      if (onProfileUpdated) {
        onProfileUpdated({ ...profile, photoUrl: data.photoUrl });
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setProfile((prev) => ({ ...prev, photoUrl: '' }));
  };

  // Add / Remove interest tag
  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^,+|,+$/g, '');
      if (val && !interestTags.includes(val)) {
        setInterestTags([...interestTags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setInterestTags(interestTags.filter((t) => t !== tagToRemove));
  };

  // Selected faculty's departments
  const currentFaculty = faculties.find((f) => f.id === selectedFacultyId);
  const availableDepartments = currentFaculty?.departments || [];

  // Save profile changes
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const combinedName =
        [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || profile?.fullName || '';
      const payload = {
        ...profile,
        fullName: combinedName,
        researchInterests: interestTags,
        socialLinks: {
          ...socialLinks,
          scientificActivity,
        },
      };

      const res = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Saqlashda xatolik yuz berdi');
      }

      showToast('O\'zgarishlar muvaffaqiyatli saqlandi!');
      setIsEditingName(false);

      if (onProfileUpdated) {
        onProfileUpdated(payload);
      }

      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ORCID Connect Manual with Anti-Cheating
  const handleConnectOrcid = async () => {
    if (!profile?.orcidId || !profile.orcidId.trim()) {
      setOrcidError("Iltimos, ORCID ID raqamingizni kiriting (masalan: 0000-0002-1825-0097)");
      return;
    }
    setOrcidError('');
    setConnectingOrcid(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/connect-orcid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orcidId: profile.orcidId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ORCID profilini bog'lashda xatolik yuz berdi");
      }
      showToast("ORCID muvaffaqiyatli bog'landi va maqolalar sinxronlandi!");
      await loadProfileData();
    } catch (err) {
      setOrcidError(err.message);
      showToast(err.message, 'error');
    } finally {
      setConnectingOrcid(false);
    }
  };

  // ORCID Disconnect
  const handleDisconnectOrcid = async () => {
    if (!window.confirm("Haqiqatan ham ORCID profilingizni uzmoqchimisiz?")) return;
    setDisconnectingOrcid(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'orcid' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ulanishni uzishda xatolik");
      showToast("ORCID ulanishi bekor qilindi");
      await loadProfileData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDisconnectingOrcid(false);
    }
  };

  // ORCID Sync All
  const handleSyncOrcid = async () => {
    if (!profile?.orcidId) {
      showToast("Avval ORCID profilini ulang", 'error');
      return;
    }
    setSyncingOrcid(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/sync-all', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ORCID sinxronizatsiyasida xatolik');
      showToast("ORCID dan barcha nashrlar va iqtiboslar yangilandi!");
      await loadProfileData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSyncingOrcid(false);
    }
  };

  // Scopus Connect & Disconnect
  const handleConnectScopus = async () => {
    if (!profile?.scopusId || !profile.scopusId.trim()) {
      setScopusError("Scopus Author ID raqamini kiriting (masalan: 57215489600)");
      return;
    }
    setScopusError('');
    setConnectingScopus(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/connect-scopus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scopusId: profile.scopusId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scopus bog'lashda xatolik");
      showToast("Scopus muvaffaqiyatli bog'landi!");
      await loadProfileData();
    } catch (err) {
      setScopusError(err.message);
      showToast(err.message, 'error');
    } finally {
      setConnectingScopus(false);
    }
  };

  const handleDisconnectScopus = async () => {
    if (!window.confirm("Haqiqatan ham Scopus profilingizni uzmoqchimisiz?")) return;
    setDisconnectingScopus(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'scopus' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ulanishni uzishda xatolik");
      showToast("Scopus ulanishi bekor qilindi");
      await loadProfileData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDisconnectingScopus(false);
    }
  };

  // Google Scholar Connect & Disconnect
  const handleConnectScholar = async () => {
    if (!profile?.googleScholarUrl || !profile.googleScholarUrl.trim()) {
      setScholarError("Google Scholar profil havolasi yoki ID raqamini kiriting");
      return;
    }
    setScholarError('');
    setConnectingScholar(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/connect-scholar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scholarUrlOrId: profile.googleScholarUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Google Scholar bog'lashda xatolik");
      showToast("Google Scholar muvaffaqiyatli bog'landi!");
      await loadProfileData();
    } catch (err) {
      setScholarError(err.message);
      showToast(err.message, 'error');
    } finally {
      setConnectingScholar(false);
    }
  };

  const handleDisconnectScholar = async () => {
    if (!window.confirm("Haqiqatan ham Google Scholar profilingizni uzmoqchimisiz?")) return;
    setDisconnectingScholar(true);
    try {
      const res = await fetch('/api/dashboard/academic-sync/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'scholar' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ulanishni uzishda xatolik");
      showToast("Google Scholar ulanishi bekor qilindi");
      await loadProfileData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDisconnectingScholar(false);
    }
  };

  // Change email
  const handleChangeEmail = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');

    if (!emailForm.newEmail || !emailForm.newEmail.includes('@')) {
      setEmailError('To\'g\'ri email manzilini kiriting');
      return;
    }
    if (!emailForm.currentPassword) {
      setEmailError('Joriy parolingizni kiriting');
      return;
    }

    setChangingEmail(true);
    try {
      const res = await fetch('/api/dashboard/profile/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Emailni o\'zgartirishda xatolik');

      setEmailSuccess('Emailingiz muvaffaqiyatli yangilandi!');
      if (user) user.email = emailForm.newEmail.trim().toLowerCase();
      setProfile((prev) => ({ ...prev, publicEmail: emailForm.newEmail.trim().toLowerCase() }));
      showToast('Email muvaffaqiyatli yangilandi!');

      setTimeout(() => {
        setIsEditingEmail(false);
        setEmailForm({ newEmail: '', currentPassword: '' });
      }, 1000);
    } catch (err) {
      setEmailError(err.message);
    } finally {
      setChangingEmail(false);
    }
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (!pwForm.currentPassword) {
      setPwError('Joriy parolni kiriting');
      return;
    }
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) {
      setPwError('Yangi parol kamida 6 ta belgidan iborat bo\'lishi kerak');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Yangi parollar bir-biriga mos kelmadi');
      return;
    }

    setChangingPw(true);
    try {
      const res = await fetch('/api/dashboard/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Parolni o\'zgartirishda xatolik');

      setPwSuccess('Parolingiz muvaffaqiyatli yangilandi!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Parolingiz yangilandi!');

      setTimeout(() => {
        setIsEditingPassword(false);
        onClose();
      }, 1000);
    } catch (err) {
      setPwError(err.message);
    } finally {
      setChangingPw(false);
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Floating Pastel Toast Notification (3s duration + smooth animation) */}
      <ToastNotification toast={toast} onClose={() => setToast(null)} duration={3000} />

      <AnimatePresence>
        <div className="fixed inset-0 z-[120] overflow-y-auto bg-slate-950/70 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center min-h-screen">
        {/* Backdrop click dismiss */}
        <div className="fixed inset-0" onClick={onClose} />

        {/* Modal Card - Dedicated Section Modal (Perfect Centering) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10 my-auto max-h-[90vh]"
        >
          {/* Header - Centered & Customized for this specific section */}
          <div className="relative p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-center">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Yopish"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl border ${config.iconBg} ${config.iconColor} mb-2 shadow-xs`}
            >
              <HeaderIcon className="w-5 h-5" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {config.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-0.5">
              {config.subtitle}
            </p>
          </div>

          {/* Modal Body / Dedicated Section Content */}
          <div ref={scrollRef} className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-xs">Ma'lumotlar yuklanmoqda...</span>
              </div>
            ) : (
              <>
                {/* 1. SHAXSIY MA'LUMOTLAR BO'LIMI */}
                {mode === 'personal' && (
                  <div className="space-y-6">
                    {/* Markazdagi Yumaloq Profil Rasmi va F.I.Sh. */}
                    <div className="flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-slate-50 to-white dark:from-slate-950/60 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3.5">
                      {/* Yumaloq Avatar va Ramka (To'liq 1:1 markazlashgan rasm) */}
                      <div className="relative group mx-auto">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-blue-600 via-indigo-500 to-sky-400 shadow-xl shadow-blue-500/20">
                          <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-900 flex items-center justify-center">
                            {profile?.photoUrl ? (
                              <img
                                src={profile.photoUrl}
                                alt={profile?.fullName || 'Avatar'}
                                className="w-full h-full object-cover object-center"
                              />
                            ) : (
                              <ScholarAvatar
                                fullName={profile?.fullName || ''}
                                photoUrl={null}
                                academicDegree=""
                                className="w-full h-full"
                              />
                            )}
                          </div>
                        </div>

                        {uploadingPhoto && (
                          <div className="absolute inset-0 rounded-full bg-slate-950/70 flex items-center justify-center text-white">
                            <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
                          </div>
                        )}
                      </div>

                      {/* Rasm yuklash va O'chirish tugmalari (Markazda) */}
                      <div className="flex items-center justify-center gap-2 pt-0.5">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingPhoto}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>{uploadingPhoto ? 'Yuklanmoqda...' : 'Rasm yuklash'}</span>
                        </button>

                        {profile?.photoUrl && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>O'chirish</span>
                          </button>
                        )}
                      </div>

                      {/* Ism va Familiya (Alohida tahrirlash - Qalam iconi bilan) */}
                      <div className="w-full max-w-md mx-auto pt-1">
                        {isEditingName ? (
                          <div className="space-y-2.5 text-left">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                                  Ism
                                </label>
                                <input
                                  type="text"
                                  value={firstName}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFirstName(val);
                                    setProfile((prev) => ({
                                      ...prev,
                                      fullName: [val.trim(), lastName.trim()].filter(Boolean).join(' '),
                                    }));
                                  }}
                                  className="w-full font-semibold text-sm px-3 py-2 rounded-xl border border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                                  placeholder="Ismingiz"
                                  autoFocus
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                                  Familiya
                                </label>
                                <input
                                  type="text"
                                  value={lastName}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setLastName(val);
                                    setProfile((prev) => ({
                                      ...prev,
                                      fullName: [firstName.trim(), val.trim()].filter(Boolean).join(' '),
                                    }));
                                  }}
                                  className="w-full font-semibold text-sm px-3 py-2 rounded-xl border border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                                  placeholder="Familiyangiz"
                                />
                              </div>
                            </div>
                            <div className="flex justify-center">
                              <button
                                type="button"
                                onClick={() => setIsEditingName(false)}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shadow-xs"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Tasdiqlash</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div
                            onClick={() => setIsEditingName(true)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
                            title="Ism va familiyani tahrirlash"
                          >
                            <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white text-center">
                              {profile?.fullName || 'Ism kiritilmagan'}
                            </h4>
                            <Edit3 className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                          </div>
                        )}

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {profile?.academicDegree && profile.academicDegree !== 'NONE'
                            ? `${profile.academicDegree} • `
                            : ''}
                          {profile?.positionUz || 'Ilmiy xodim'}
                        </p>
                      </div>
                    </div>

                    {/* Fakultet va Kafedra (Zamonaviy CustomSelect Dropdownlar) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Fakultet
                        </label>
                        <CustomSelect
                          value={selectedFacultyId}
                          onChange={(newFacId) => {
                            setSelectedFacultyId(newFacId);
                            const fac = faculties.find((f) => f.id === newFacId);
                            if (fac && fac.departments?.length > 0) {
                              setProfile((prev) => ({ ...prev, departmentId: fac.departments[0].id }));
                            } else {
                              setProfile((prev) => ({ ...prev, departmentId: '' }));
                            }
                          }}
                          placeholder="Fakultetni tanlang..."
                          options={faculties.map((f) => ({
                            value: f.id,
                            label: f.nameUz,
                          }))}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Kafedra / Departament
                        </label>
                        <CustomSelect
                          value={profile?.departmentId || ''}
                          onChange={(val) =>
                            setProfile((prev) => ({ ...prev, departmentId: val }))
                          }
                          placeholder="Kafedrani tanlang..."
                          disabled={!selectedFacultyId}
                          disabledHint="Avval fakultetni tanlang"
                          options={availableDepartments.map((d) => ({
                            value: d.id,
                            label: d.nameUz,
                          }))}
                        />
                      </div>
                    </div>

                    {/* Ilmiy daraja va Ilmiy unvon (Zamonaviy CustomSelect Dropdownlar) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Ilmiy daraja
                        </label>
                        <CustomSelect
                          value={String(profile?.academicDegree || 'NONE').toUpperCase()}
                          onChange={(val) =>
                            setProfile((prev) => ({ ...prev, academicDegree: val }))
                          }
                          placeholder="Tanlang..."
                          options={[
                            { value: 'NONE', label: 'Ilmiy darajasiz' },
                            { value: 'PHD', label: 'PhD (Falsafa doktori)' },
                            { value: 'DSC', label: 'DSc (Fan doktori)' },
                          ]}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Ilmiy unvon
                        </label>
                        <CustomSelect
                          value={String(profile?.academicTitle || 'NONE').toUpperCase()}
                          onChange={(val) =>
                            setProfile((prev) => ({ ...prev, academicTitle: val }))
                          }
                          placeholder="Tanlang..."
                          options={[
                            { value: 'NONE', label: 'Ilmiy unvonsiz' },
                            { value: 'ASSISTANT', label: 'Assistant' },
                            { value: 'DOCENT', label: 'Dotsent' },
                            { value: 'PROFESSOR', label: 'Professor' },
                          ]}
                        />
                      </div>
                    </div>

                    {/* Lavozimi */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Lavozimi
                      </label>
                      <input
                        type="text"
                        value={profile?.positionUz || ''}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, positionUz: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        placeholder="Masalan: IT departamenti rahbari, Kafedra mudiri"
                      />
                    </div>
                  </div>
                )}

                {/* 2. BIOGRAFIYA VA YO'NALISHLAR BO'LIMI */}
                {mode === 'bio' && (
                  <div className="space-y-6">
                    {/* Ilmiy faoliyat haqida */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ilmiy faoliyat haqida umumiy sharh
                      </label>
                      <textarea
                        rows={3}
                        value={scientificActivity}
                        onChange={(e) => setScientificActivity(e.target.value)}
                        placeholder="Ilmiy rahbarlik yo'nalishlari, loyihalar, tajriba va asosiy ilmiy natijalar..."
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-y"
                      />
                    </div>

                    {/* Biografiya matni 3 tilda (UZB, RUS, ENG) */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                            Biografiya matni (3 ta tilda)
                          </label>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Tegishli til yorlig'ini tanlab, matnni kiriting
                          </span>
                        </div>

                        {/* Til almashtirish tugmachalari */}
                        <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
                          {[
                            { id: 'uz', label: "🇺🇿 O'zbek" },
                            { id: 'ru', label: '🇷🇺 Русский' },
                            { id: 'en', label: '🇬🇧 English' },
                          ].map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => setBioLang(l.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                bioLang === l.id
                                  ? 'bg-blue-600 text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                              }`}
                            >
                              {l.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {bioLang === 'uz' && (
                        <textarea
                          rows={4}
                          value={profile?.bioUz || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, bioUz: e.target.value }))
                          }
                          placeholder="O'zbek tilidagi to'liq akademik biografiyangiz..."
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                      {bioLang === 'ru' && (
                        <textarea
                          rows={4}
                          value={profile?.bioRu || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, bioRu: e.target.value }))
                          }
                          placeholder="Академическая биография на русском языке..."
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                      {bioLang === 'en' && (
                        <textarea
                          rows={4}
                          value={profile?.bioEn || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, bioEn: e.target.value }))
                          }
                          placeholder="Full academic biography in English..."
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                    </div>

                    {/* Ilmiy yo'nalishlar (Tags/Chips) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ilmiy yo'nalishlar (Interactive Tags)
                      </label>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                        Teg qo'shish uchun yo'nalish nomini yozib <span className="font-semibold text-blue-600">Enter</span> yoki vergul <span className="font-semibold text-blue-600">,</span> bosing.
                      </p>

                      <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
                        {/* Chiplar ro'yxati (Markazlashgan) */}
                        <div className="flex flex-wrap gap-2 min-h-8 items-center justify-center">
                          {interestTags.length === 0 ? (
                            <span className="text-xs text-slate-400 italic">Hali yo'nalishlar kiritilmagan</span>
                          ) : (
                            interestTags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-xs"
                              >
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTag(tag)}
                                  className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-600 dark:text-blue-300 transition-colors cursor-pointer"
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        {/* Input */}
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                          <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                          <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleAddTag}
                            placeholder="Masalan: Sun'iy intellekt, Raqamli iqtisodiyot, Kiberxavfsizlik..."
                            className="flex-1 text-xs sm:text-sm bg-transparent border-none text-slate-900 dark:text-white focus:outline-hidden"
                          />
                          {tagInput.trim() && (
                            <button
                              type="button"
                              onClick={() => {
                                const val = tagInput.trim().replace(/^,+|,+$/g, '');
                                if (val && !interestTags.includes(val)) {
                                  setInterestTags([...interestTags, val]);
                                  setTagInput('');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                            >
                              Qo'shish
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. XALQARO INTEGRATSIYALAR BO'LIMI (Anti-Cheating & Auto-Sync) */}
                {mode === 'integrations' && (
                  <div className="space-y-5">
                    {/* Yuqori bildirishnoma */}
                    <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-center">
                      <h4 className="text-xs sm:text-sm font-bold text-blue-900 dark:text-blue-200 inline-flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Xalqaro ilmiy ma'lumotlar bazalari va Anti-Cheating tizimi</span>
                      </h4>
                      <p className="text-xs text-blue-700 dark:text-blue-300/80 mt-1 max-w-lg mx-auto">
                        ORCID, Scopus va Google Scholar profilingizni rasman bog'lang. Tizim avtomatik ilmiy bazalar bilan yangilanadi va begonalar ID raqamini o'zlashtirishdan qat'iy himoyalangan.
                      </p>
                    </div>

                    {/* 1. ORCID INTEGRATSIYASI (Rasmiy OAuth 2.0 & Anti-Cheating) */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-[#A6CE39] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                            iD
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                ORCID Integratsiyasi
                              </span>
                              {profile?.isOrcidConnected ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>Anti-Cheating Tasdiqlangan</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                  Ulanmagan
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Xalqaro ochiq tadqiqotchi va ilmiy hissador identifikatori (orcid.org)
                            </p>
                          </div>
                        </div>
                      </div>

                      {profile?.isOrcidConnected ? (
                        /* Holat: ORCID Bog'langan va Anti-Cheating tekshiruvidan o'tgan */
                        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                              Rasman tasdiqlangan ORCID iD
                            </span>
                            <div className="flex items-center gap-2">
                              <a
                                href={`https://orcid.org/${profile.orcidId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm sm:text-base font-mono font-bold text-emerald-700 dark:text-emerald-200 hover:underline inline-flex items-center gap-1.5"
                              >
                                <span>{profile.orcidId}</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                              ✓ Ushbu hisob rasmiy tekshiruvdan o'tgan va sizning F.I.Sh. profilingizga qat'iy biriktirilgan.
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={handleSyncOrcid}
                              disabled={syncingOrcid}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${syncingOrcid ? 'animate-spin' : ''}`} />
                              <span>{syncingOrcid ? 'Sinxronlanmoqda...' : 'Nashrlarni sinxronlash'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleDisconnectOrcid}
                              disabled={disconnectingOrcid}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 transition-colors cursor-pointer disabled:opacity-50"
                              title="ORCID profilini uzish"
                            >
                              <Unlink className="w-3.5 h-3.5" />
                              <span>{disconnectingOrcid ? 'Uzilmoqda...' : 'Uzish'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Holat: ORCID Bog'lanmagan - 1-variant (OAuth 2.0) va 2-variant (Qo'lda tekshirish) */
                        <div className="space-y-3.5">
                          {/* 1-variant: Rasmiy OAuth 2.0 (Tavsiya etiladi) */}
                          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50/80 to-teal-50/50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2.5">
                            <div className="flex items-start gap-2.5">
                              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              <div className="text-left">
                                <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                  1-variant: Rasmiy ORCID OAuth 2.0 orqali biriktirish (Tavsiya etiladi)
                                </h5>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                                  ORCID rasmiy tizimiga kirasiz va hisobingiz 1 marta tasdiqlanadi. Begona shaxsning hisobini kiritish (cheating) to'liq istisno qilinadi.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={handleOAuthOrcid}
                              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#A6CE39] hover:bg-[#96bd2d] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#A6CE39]/20 transition-all cursor-pointer text-center"
                            >
                              <span className="w-4 h-4 rounded-full bg-white text-[#A6CE39] flex items-center justify-center font-bold text-[10px]">
                                iD
                              </span>
                              <span>ORCID orqali rasman bog'lash (OAuth 2.0)</span>
                            </button>
                          </div>

                          {/* 2-variant: ORCID ID raqamini kiritish (Anti-Cheating tekshiruvi bilan) */}
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                            <div className="text-left">
                              <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                Yoki: ORCID ID raqamini qo'lda tekshirib bog'lash
                              </h5>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                🛡️ <b>Anti-Cheating:</b> Tizim kiritilgan ID ning egasi (F.I.Sh.) sizning ismingizga mos kelishini orcid.org reyestridan avtomatik tekshiradi.
                              </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                ref={orcidInputRef}
                                type="text"
                                value={profile?.orcidId || ''}
                                onChange={(e) => {
                                  setProfile((prev) => ({ ...prev, orcidId: e.target.value }));
                                  setOrcidError('');
                                }}
                                placeholder="0000-0002-1825-0097"
                                className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                              />
                              <button
                                type="button"
                                onClick={handleConnectOrcid}
                                disabled={connectingOrcid}
                                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${connectingOrcid ? 'animate-spin' : ''}`} />
                                <span>{connectingOrcid ? 'Tekshirilmoqda...' : 'Tekshirish va Bog‘lash'}</span>
                              </button>
                            </div>

                            {orcidError && (
                              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2 text-left">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                <span>{orcidError}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. SCOPUS AUTHOR ID INTEGRATSIYASI */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 rounded-md bg-[#FF6C00] text-white font-bold text-xs shadow-xs">
                            Scopus
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                Scopus Author ID
                              </span>
                              {profile?.isScopusConnected ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>Tasdiqlangan</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                  Ulanmagan
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Elsevier Scopus xalqaro bazasidagi 8-12 xonali muallif ID raqami
                            </p>
                          </div>
                        </div>
                      </div>

                      {profile?.isScopusConnected ? (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                              Biriktirilgan Scopus ID
                            </span>
                            <div className="flex items-center gap-3">
                              <a
                                href={`https://www.scopus.com/authid/detail.uri?authorId=${profile.scopusId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm sm:text-base font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5"
                              >
                                <span>{profile.scopusId}</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
                                H-Index: {profile.hIndexScopus || 0}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
                                Iqtiboslar: {profile.totalCitationsScopus || 0}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleDisconnectScopus}
                            disabled={disconnectingScopus}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                            <span>{disconnectingScopus ? 'Uzilmoqda...' : 'Uzish'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={profile?.scopusId || ''}
                              onChange={(e) => {
                                setProfile((prev) => ({ ...prev, scopusId: e.target.value }));
                                setScopusError('');
                              }}
                              placeholder="Masalan: 57215489600"
                              className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                            <button
                              type="button"
                              onClick={handleConnectScopus}
                              disabled={connectingScopus}
                              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FF6C00] hover:bg-[#e66100] text-white shadow-xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${connectingScopus ? 'animate-spin' : ''}`} />
                              <span>{connectingScopus ? 'Tekshirilmoqda...' : 'Tekshirish va Bog‘lash'}</span>
                            </button>
                          </div>

                          {scopusError && (
                            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2 text-left">
                              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                              <span>{scopusError}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 3. GOOGLE SCHOLAR INTEGRATSIYASI */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                            G
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                Google Scholar
                              </span>
                              {profile?.isScholarConnected ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>Tasdiqlangan</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                  Ulanmagan
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Google Scholar iqtiboslar va H-Index ko'rsatkichlari
                            </p>
                          </div>
                        </div>
                      </div>

                      {profile?.isScholarConnected ? (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                              Biriktirilgan Google Scholar profili
                            </span>
                            <div className="flex items-center gap-3">
                              <a
                                href={profile.googleScholarUrl || `https://scholar.google.com/citations?user=${profile.googleScholarId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5 max-w-xs truncate"
                              >
                                <span>{profile.googleScholarId || 'Profil havolasi'}</span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              </a>
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
                                H-Index: {profile.hIndexScholar || 0}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
                                Iqtiboslar: {profile.totalCitationsScholar || 0}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleDisconnectScholar}
                            disabled={disconnectingScholar}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                            <span>{disconnectingScholar ? 'Uzilmoqda...' : 'Uzish'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={profile?.googleScholarUrl || ''}
                              onChange={(e) => {
                                setProfile((prev) => ({ ...prev, googleScholarUrl: e.target.value }));
                                setScholarError('');
                              }}
                              placeholder="https://scholar.google.com/citations?user=..."
                              className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                              type="button"
                              onClick={handleConnectScholar}
                              disabled={connectingScholar}
                              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${connectingScholar ? 'animate-spin' : ''}`} />
                              <span>{connectingScholar ? 'Tekshirilmoqda...' : 'Tekshirish va Bog‘lash'}</span>
                            </button>
                          </div>

                          {scholarError && (
                            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2 text-left">
                              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                              <span>{scholarError}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 4. QO'SHIMCHA ILMIY HAVOLALAR (ResearchGate va Web of Science) */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 shadow-xs space-y-3">
                      <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Boshqa ilmiy tarmoqlar
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                            ResearchGate profili
                          </label>
                          <input
                            type="text"
                            value={socialLinks.researchGate}
                            onChange={(e) =>
                              setSocialLinks((prev) => ({ ...prev, researchGate: e.target.value }))
                            }
                            placeholder="https://www.researchgate.net/profile/..."
                            className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                            Web of Science (ResearcherID)
                          </label>
                          <input
                            type="text"
                            value={socialLinks.wos}
                            onChange={(e) =>
                              setSocialLinks((prev) => ({ ...prev, wos: e.target.value }))
                            }
                            placeholder="Masalan: AAB-1234-2024"
                            className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. XAVFSIZLIK VA HISOB BO'LIMI */}
                {mode === 'security' && (
                  <div className="space-y-4 max-w-lg mx-auto">
                    {/* Kirish Emaili Kartasi (Qalam iconi bilan o'zgartirish rejimi) */}
                    {!isEditingEmail ? (
                      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3 shadow-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                            <Mail className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 text-left">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                              Kirish emaili (Login Email)
                            </span>
                            <span className="text-sm font-bold text-slate-900 dark:text-white truncate block">
                              {user?.email || profile?.publicEmail || 'scholar@tiu.uz'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingEmail(true);
                            setEmailForm({
                              newEmail: user?.email || profile?.publicEmail || '',
                              currentPassword: '',
                            });
                            setEmailError('');
                            setEmailSuccess('');
                          }}
                          className="p-2.5 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-transparent hover:border-blue-200 dark:border-blue-800 transition-colors cursor-pointer group shrink-0"
                          title="Emailni o'zgartirish"
                        >
                          <Edit3 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        </button>
                      </div>
                    ) : (
                      /* Qalam bosilganda ochiladigan Email yangilash formasi */
                      <form
                        onSubmit={handleChangeEmail}
                        className="p-4 sm:p-5 rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-950/20 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-blue-100 dark:border-blue-900/50">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                            <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span>Kirish emailini o'zgartirish</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsEditingEmail(false)}
                            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
                          >
                            Bekor qilish
                          </button>
                        </div>

                        {emailError && (
                          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center justify-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{emailError}</span>
                          </div>
                        )}

                        {emailSuccess && (
                          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{emailSuccess}</span>
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-left">
                            Yangi email manzili
                          </label>
                          <input
                            type="email"
                            value={emailForm.newEmail}
                            onChange={(e) =>
                              setEmailForm((prev) => ({ ...prev, newEmail: e.target.value }))
                            }
                            placeholder="nomi@tiu.uz"
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-left">
                            Joriy hisob paroli (tasdiqlash uchun)
                          </label>
                          <div className="relative">
                            <input
                              type={showEmailPw ? 'text' : 'password'}
                              value={emailForm.currentPassword}
                              onChange={(e) =>
                                setEmailForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                              }
                              placeholder="Joriy parolingiz..."
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 pr-10"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowEmailPw(!showEmailPw)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              {showEmailPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="pt-1 text-center">
                          <button
                            type="submit"
                            disabled={changingEmail}
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Mail className="w-4 h-4" />
                            <span>{changingEmail ? 'Yangilanmoqda...' : 'Emailni yangilash'}</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Parol kartasi (Qalam iconi bilan o'zgartirish rejimi) */}
                    {!isEditingPassword ? (
                      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 flex items-center justify-between gap-3 shadow-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                            <Lock className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 text-left">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                              Hisob paroli
                            </span>
                            <span className="text-sm font-mono tracking-widest text-slate-800 dark:text-slate-200 font-bold block">
                              ••••••••••••
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingPassword(true);
                            setPwError('');
                            setPwSuccess('');
                          }}
                          className="p-2.5 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-transparent hover:border-blue-200 dark:border-blue-800 transition-colors cursor-pointer group shrink-0"
                          title="Parolni o'zgartirish"
                        >
                          <Edit3 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        </button>
                      </div>
                    ) : (
                      /* Qalam bosilganda ochiladigan Parolni yangilash formasi */
                      <form
                        onSubmit={handleChangePassword}
                        className="p-4 sm:p-5 rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-950/20 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-blue-100 dark:border-blue-900/50">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span>Parolni yangilash</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsEditingPassword(false)}
                            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
                          >
                            Bekor qilish
                          </button>
                        </div>

                        {pwError && (
                          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center justify-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{pwError}</span>
                          </div>
                        )}

                        {pwSuccess && (
                          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{pwSuccess}</span>
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-left">
                            Joriy parol
                          </label>
                          <div className="relative">
                            <input
                              type={showCurrentPw ? 'text' : 'password'}
                              value={pwForm.currentPassword}
                              onChange={(e) =>
                                setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                              }
                              placeholder="Joriy parolingiz..."
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPw(!showCurrentPw)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-left">
                              Yangi parol
                            </label>
                            <div className="relative">
                              <input
                                type={showNewPw ? 'text' : 'password'}
                                value={pwForm.newPassword}
                                onChange={(e) =>
                                  setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                                }
                                placeholder="Kamida 6 ta belgi"
                                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 pr-10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPw(!showNewPw)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                              >
                                {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-left">
                              Yangi parolni tasdiqlash
                            </label>
                            <input
                              type={showNewPw ? 'text' : 'password'}
                              value={pwForm.confirmPassword}
                              onChange={(e) =>
                                setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                              }
                              placeholder="Parolni qayta kiriting"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>

                        <div className="pt-2 text-center">
                          <button
                            type="submit"
                            disabled={changingPw}
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer"
                          >
                            <Lock className="w-4 h-4" />
                            <span>{changingPw ? 'Yangilanmoqda...' : 'Parolni yangilash'}</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Modal Footer - Markazlashgan */}
          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Yopish
            </button>

            {mode !== 'security' && (
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Save className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} />
                <span>{saving ? 'Saqlanmoqda...' : 'O\'zgarishlarni saqlash'}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
    </>,
    document.body
  );
}
