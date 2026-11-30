'use client';

import { useState, useEffect, useRef } from 'react';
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
  Globe,
  Plus,
  Eye,
  EyeOff,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import ScholarAvatar from '@/components/ui/ScholarAvatar';

export default function ScholarProfileSettingsModal({
  isOpen,
  onClose,
  initialTab = 'personal',
  user,
  onProfileUpdated,
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // personal | bio | integrations | security
  const [bioLang, setBioLang] = useState('uz'); // uz | ru | en
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingOrcid, setSyncingOrcid] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  // Profile data
  const [profile, setProfile] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);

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

  // Password change state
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

  // Keep active tab in sync when opened from different menu items
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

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

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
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
      const payload = {
        ...profile,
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
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ORCID Sync
  const handleSyncOrcid = async () => {
    if (!profile?.orcidId) {
      showToast('Avval ORCID ID kiriting', 'error');
      return;
    }
    setSyncingOrcid(true);
    try {
      const res = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          researchInterests: interestTags,
          syncOrcid: true,
        }),
      });
      if (!res.ok) throw new Error('ORCID sinxronizatsiyasida xatolik');
      showToast('ORCID dan nashrlar muvaffaqiyatli yuklab olindi!');
      loadProfileData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSyncingOrcid(false);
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
    } catch (err) {
      setPwError(err.message);
    } finally {
      setChangingPw(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Olim profili va sozlamalari
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Shaxsiy, ilmiy biografiya, integratsiya va xavfsizlik sozlamalari
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-5 pt-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 sm:gap-2 overflow-x-auto bg-white dark:bg-slate-900">
            {[
              { id: 'personal', label: 'Shaxsiy', icon: User },
              { id: 'bio', label: 'Biografiya', icon: BookOpen },
              { id: 'integrations', label: 'Integratsiya', icon: Link2 },
              { id: 'security', label: 'Xavfsizlik', icon: ShieldCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all relative whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/50'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Toast Notification */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mx-5 mt-3 p-3 rounded-xl flex items-center gap-2.5 text-xs font-medium ${
                  toast.type === 'error'
                    ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                }`}
              >
                {toast.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                )}
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Modal Body / Tab Contents */}
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-xs">Profil ma'lumotlari yuklanmoqda...</span>
              </div>
            ) : (
              <>
                {/* 1. SHAXSIY BO'LIM */}
                {activeTab === 'personal' && (
                  <div className="space-y-6">
                    {/* Yumaloq Profil Rasmi va Ramka */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-5">
                      <div className="relative group">
                        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-indigo-500 shadow-md">
                          <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-900">
                            <ScholarAvatar
                              fullName={profile?.fullName || ''}
                              photoUrl={profile?.photoUrl}
                              academicDegree={profile?.academicDegree}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>

                        {uploadingPhoto && (
                          <div className="absolute inset-0 rounded-full bg-slate-900/60 flex items-center justify-center text-white">
                            <RefreshCw className="w-5 h-5 animate-spin" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 text-center sm:text-left space-y-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Profil surati
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Dumaloq ramkali rasm formati: JPG, PNG yoki WEBP (max 5MB)
                          </p>
                        </div>

                        <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-1">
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
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>{uploadingPhoto ? 'Yuklanmoqda...' : 'Rasm yuklash'}</span>
                          </button>

                          {profile?.photoUrl && (
                            <button
                              type="button"
                              onClick={handleRemovePhoto}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>O'chirish</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Ism Familiya (Qalam iconi orqali edit) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          To'liq ism-sharif (F.I.Sh.)
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsEditingName(!isEditingName)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditingName ? 'Yopish' : 'Tahrirlash'}</span>
                        </button>
                      </div>

                      {isEditingName ? (
                        <div className="relative">
                          <input
                            type="text"
                            value={profile?.fullName || ''}
                            onChange={(e) =>
                              setProfile((prev) => ({ ...prev, fullName: e.target.value }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-blue-400 dark:border-blue-600 bg-blue-50/20 dark:bg-blue-950/20 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            placeholder="Familiya Ism Sharif"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <div
                          onClick={() => setIsEditingName(true)}
                          className="px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-900 dark:text-white flex items-center justify-between cursor-pointer group hover:border-blue-400"
                        >
                          <span className="font-semibold">{profile?.fullName || 'Ism kiritilmagan'}</span>
                          <Edit3 className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                        </div>
                      )}
                    </div>

                    {/* Fakultet va Kafedra Dropdownlari */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Fakultet (Drop-down)
                        </label>
                        <select
                          value={selectedFacultyId}
                          onChange={(e) => {
                            const newFacId = e.target.value;
                            setSelectedFacultyId(newFacId);
                            const fac = faculties.find((f) => f.id === newFacId);
                            if (fac && fac.departments?.length > 0) {
                              setProfile((prev) => ({ ...prev, departmentId: fac.departments[0].id }));
                            }
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Fakultetni tanlang...</option>
                          {faculties.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.nameUz}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Kafedra / Departament (Drop-down)
                        </label>
                        <select
                          value={profile?.departmentId || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, departmentId: e.target.value }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Kafedrani tanlang...</option>
                          {availableDepartments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.nameUz}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Ilmiy daraja va Ilmiy unvon Dropdownlari */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Ilmiy daraja (Degree drop-down)
                        </label>
                        <select
                          value={profile?.academicDegree || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, academicDegree: e.target.value }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Tanlang...</option>
                          <option value="DSc">DSc (Fan doktori)</option>
                          <option value="PhD">PhD (Falsafa doktori / Fan nomzodi)</option>
                          <option value="Magistr">Magistr</option>
                          <option value="Yo'q">Ilmiy darajasiz</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                          Ilmiy unvon (Title drop-down)
                        </label>
                        <select
                          value={profile?.academicTitle || ''}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, academicTitle: e.target.value }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Tanlang...</option>
                          <option value="Professor">Professor</option>
                          <option value="Dotsent">Dotsent</option>
                          <option value="Katta ilmiy xodim">Katta ilmiy xodim</option>
                          <option value="Yo'q">Ilmiy unvonsiz</option>
                        </select>
                      </div>
                    </div>

                    {/* Lavozimi (Labelda kiritish) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Lavozimi (Masalan: IT department rahbari, Kafedra mudiri, Dotsent)
                      </label>
                      <input
                        type="text"
                        value={profile?.positionUz || ''}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, positionUz: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        placeholder="Masalan: IT department rahbari / Kafedra mudiri"
                      />
                    </div>
                  </div>
                )}

                {/* 2. BIOGRAFIYA BO'LIMI */}
                {activeTab === 'bio' && (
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
                            Har bir til yorlig'ini tanlab, tegishli tildagi matnni kiriting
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

                      <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3">
                        {/* Chiplar ro'yxati */}
                        <div className="flex flex-wrap gap-2 min-h-8 items-center">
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
                                  className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-600 dark:text-blue-300 transition-colors"
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        {/* Input */}
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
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

                {/* 3. INTEGRATSIYA BO'LIMI */}
                {activeTab === 'integrations' && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60">
                      <h4 className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Xalqaro ilmiy ma'lumotlar bazalari bilan integratsiya</span>
                      </h4>
                      <p className="text-xs text-blue-700 dark:text-blue-300/80 mt-1">
                        ORCID, Scopus va Google Scholar profilingizni ulang. Tizim avtomatik tarzda maqolalar, iqtiboslar va h-indeks ko'rsatkichlaringizni yangilab boradi.
                      </p>
                    </div>

                    {/* ORCID */}
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#A6CE39] text-white flex items-center justify-center font-bold text-xs">
                            iD
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            ORCID ID
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleSyncOrcid}
                          disabled={syncingOrcid}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${syncingOrcid ? 'animate-spin' : ''}`} />
                          <span>{syncingOrcid ? 'Sinxronlanmoqda...' : 'ORCID dan nashrlarni yuklab olish'}</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        value={profile?.orcidId || ''}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, orcidId: e.target.value }))
                        }
                        placeholder="0000-0002-1825-0097"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>

                    {/* Scopus Author ID */}
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#FF6C00] text-white font-bold text-[10px]">
                          Scopus
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          Scopus Author ID
                        </span>
                      </div>
                      <input
                        type="text"
                        value={profile?.scopusId || ''}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, scopusId: e.target.value }))
                        }
                        placeholder="Masalan: 57215489600"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>

                    {/* Google Scholar URL */}
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                          G
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          Google Scholar Profil Havolasi
                        </span>
                      </div>
                      <input
                        type="text"
                        value={profile?.googleScholarUrl || ''}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, googleScholarUrl: e.target.value }))
                        }
                        placeholder="https://scholar.google.com/citations?user=..."
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* ResearchGate va Web of Science */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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
                )}

                {/* 4. XAVFSIZLIK BO'LIMI */}
                {activeTab === 'security' && (
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
                      <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                          Kabinet xavfsizligi va parol yangilash
                        </h4>
                        <p className="text-xs text-amber-700 dark:text-amber-300/80 mt-0.5">
                          Profil parolingizni muntazam ravishda yangilab turing. Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak.
                        </p>
                      </div>
                    </div>

                    {pwError && (
                      <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{pwError}</span>
                      </div>
                    )}

                    {pwSuccess && (
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{pwSuccess}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={changingPw}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer"
                      >
                        <Lock className="w-4 h-4" />
                        <span>{changingPw ? 'Yangilanmoqda...' : 'Parolni yangilash'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              Yopish
            </button>

            {activeTab !== 'security' && (
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Save className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} />
                <span>{saving ? 'Saqlanmoqda...' : 'O\'zgarishlarni saqlash'}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
