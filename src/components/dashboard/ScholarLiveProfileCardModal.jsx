'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Edit3,
  Trash2,
  Camera,
  Check,
  Award,
  Building2,
  ExternalLink,
  Sparkles,
  Plus,
  RefreshCw,
} from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import SocialLinkIcon, { detectSocialPlatform } from '@/components/ui/SocialLinkIcon';

function getInitials(fullName = '') {
  const clean = String(fullName || '')
    .replace(/^(Prof\.|Professor|Dr\.|Dots\.|Dotsent|PhD|DSc)\s+/gi, '')
    .trim();
  if (!clean) return 'TI';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

const DEGREE_OPTIONS = [
  { value: 'NONE', label: 'Ilmiy darajasiz' },
  { value: 'PHD', label: 'PhD' },
  { value: 'DSC', label: 'DSc' },
];

const TITLE_OPTIONS = [
  { value: 'NONE', label: 'Ilmiy unvonsiz' },
  { value: 'ASSISTANT', label: 'Assistant' },
  { value: 'DOCENT', label: 'Docent' },
  { value: 'PROFESSOR', label: 'Professor' },
];

export default function ScholarLiveProfileCardModal({
  isOpen,
  onClose,
  onProfileUpdated,
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [socialLinks, setSocialLinks] = useState({
    scientificActivity: '',
    linkedin: '',
    telegram: '',
    researchGate: '',
    wos: '',
    website: '',
    custom: [],
  });
  const [interestTags, setInterestTags] = useState([]);

  // Inline edit section toggles
  const [editingSection, setEditingSection] = useState(null);
  // 'name' | 'titleDegree' | 'dept' | 'orcid' | 'scopus' | 'scholar' | 'activity' | 'interests' | 'addSocial'

  // Temp form states for inline editing
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [tempDegree, setTempDegree] = useState('NONE');
  const [tempTitle, setTempTitle] = useState('NONE');
  const [tempLinkInput, setTempLinkInput] = useState('');
  const [tempActivity, setTempActivity] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  const showToast = (text, type = 'success', title = '') => {
    setToast({ text, type, title });
  };

  useEffect(() => {
    if (!isOpen) {
      setEditingSection(null);
      return;
    }
    loadData();
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/profile');
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
        const parts = String(data.profile.fullName || '').trim().split(/\s+/).filter(Boolean);
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' ') || '');
        setSelectedFacultyId(data.profile.department?.facultyId || '');
        setSelectedDeptId(data.profile.departmentId || '');
        setTempDegree(String(data.profile.academicDegree || 'NONE').toUpperCase());
        setTempTitle(String(data.profile.academicTitle || 'NONE').toUpperCase());

        // Parse tags
        let tags = [];
        const raw = data.profile.researchInterests;
        if (Array.isArray(raw)) tags = raw.filter(Boolean);
        else if (typeof raw === 'string' && raw.trim()) {
          try {
            const p = JSON.parse(raw);
            tags = Array.isArray(p) ? p.filter(Boolean) : raw.split(',').map((s) => s.trim()).filter(Boolean);
          } catch {
            tags = raw.split(',').map((s) => s.trim()).filter(Boolean);
          }
        }
        setInterestTags(tags);
      }
      if (Array.isArray(data.faculties)) setFaculties(data.faculties);
      if (data.ratingSummary) setRatingSummary(data.ratingSummary);
      if (data.socialLinks) {
        setSocialLinks({
          scientificActivity: data.socialLinks.scientificActivity || data.profile?.bioUz || '',
          linkedin: data.socialLinks.linkedin || '',
          telegram: data.socialLinks.telegram || '',
          researchGate: data.socialLinks.researchGate || '',
          wos: data.socialLinks.wos || '',
          website: data.socialLinks.website || '',
          custom: Array.isArray(data.socialLinks.custom) ? data.socialLinks.custom : [],
        });
        setTempActivity(data.socialLinks.scientificActivity || data.profile?.bioUz || '');
      }
    } catch {
      showToast('Profil ma’lumotlarini yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Persist partial update directly to /api/dashboard/profile
  const persistUpdate = async (profileOverrides = {}, socialOverrides = {}, tagsOverride = null) => {
    setSaving(true);
    try {
      const nextProfile = { ...profile, ...profileOverrides };
      const nextSocial = { ...socialLinks, ...socialOverrides };
      const nextTags = tagsOverride !== null ? tagsOverride : interestTags;

      const res = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nextProfile,
          researchInterests: nextTags,
          socialLinks: nextSocial,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Saqlashda xatolik');

      setProfile(nextProfile);
      setSocialLinks(nextSocial);
      if (tagsOverride !== null) setInterestTags(nextTags);

      if (onProfileUpdated) {
        onProfileUpdated(nextProfile);
      }
      showToast('Profil muvaffaqiyatli yangilandi!', 'success', 'Saqlandi');
      return true;
    } catch (err) {
      showToast(err.message, 'error', 'Xatolik');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Photo Upload & Remove
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/dashboard/profile/photo', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rasm yuklashda xatolik');
      setProfile((prev) => ({ ...prev, photoUrl: data.photoUrl }));
      if (onProfileUpdated) onProfileUpdated({ ...profile, photoUrl: data.photoUrl });
      showToast('Profil rasmi yangilandi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    const ok = await persistUpdate({ photoUrl: null });
    if (ok) showToast('Profil rasmi o‘chirildi', 'info');
  };

  // Save Name
  const handleSaveName = async () => {
    const combined = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    if (!combined) return;
    const ok = await persistUpdate({ fullName: combined });
    if (ok) setEditingSection(null);
  };

  // Save Degree & Title
  const handleSaveTitleDegree = async () => {
    const ok = await persistUpdate({ academicDegree: tempDegree, academicTitle: tempTitle });
    if (ok) setEditingSection(null);
  };

  // Save Faculty & Department
  const handleSaveDept = async () => {
    if (!selectedDeptId) return;
    const fac = faculties.find((f) => f.id === selectedFacultyId);
    const dept = fac?.departments?.find((d) => d.id === selectedDeptId);
    const ok = await persistUpdate({
      departmentId: selectedDeptId,
      department: dept ? { ...dept, faculty: fac } : profile?.department,
    });
    if (ok) setEditingSection(null);
  };

  // Connect ORCID / Scopus / Google Scholar inline
  const handleSaveAcademicLink = async (platform) => {
    const val = tempLinkInput.trim();
    if (!val) {
      showToast('ID yoki havolani kiriting', 'warning');
      return;
    }
    setSaving(true);
    try {
      let endpoint = '';
      let body = {};
      if (platform === 'orcid') {
        endpoint = '/api/dashboard/academic-sync/connect-orcid';
        body = { orcidId: val };
      } else if (platform === 'scopus') {
        endpoint = '/api/dashboard/academic-sync/connect-scopus';
        body = { scopusId: val };
      } else {
        endpoint = '/api/dashboard/academic-sync/connect-scholar';
        body = { scholarUrlOrId: val };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ulanishda xatolik');

      showToast(data.message || 'Muvaffaqiyatli ulandi!', 'success', 'Integratsiya');
      setEditingSection(null);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error', 'Ulanish xatoligi');
    } finally {
      setSaving(false);
    }
  };

  // Save Scientific Activity
  const handleSaveActivity = async () => {
    const ok = await persistUpdate(
      { bioUz: tempActivity.trim() },
      { scientificActivity: tempActivity.trim() }
    );
    if (ok) setEditingSection(null);
  };

  // Add / Remove Interest Tags
  const handleAddTag = async () => {
    const val = tagInput.trim().replace(/^,+|,+$/g, '');
    if (!val) return;
    if (interestTags.includes(val)) {
      setTagInput('');
      return;
    }
    const next = [...interestTags, val];
    setTagInput('');
    await persistUpdate({}, {}, next);
  };

  const handleRemoveTag = async (tag) => {
    const next = interestTags.filter((t) => t !== tag);
    await persistUpdate({}, {}, next);
  };

  // Build unified social list for bottom icon bar
  const buildSocialItems = () => {
    const items = [];
    if (profile?.publicEmail) {
      items.push({ key: 'email', url: profile.publicEmail, field: 'publicEmail' });
    }
    if (socialLinks.linkedin) {
      items.push({ key: 'linkedin', url: socialLinks.linkedin, field: 'linkedin' });
    }
    if (socialLinks.telegram) {
      items.push({ key: 'telegram', url: socialLinks.telegram, field: 'telegram' });
    }
    if (socialLinks.website) {
      items.push({ key: 'website', url: socialLinks.website, field: 'website' });
    }
    (socialLinks.custom || []).forEach((c, idx) => {
      if (c?.url) {
        items.push({ key: `custom-${idx}`, url: c.url, field: 'custom', customIndex: idx });
      }
    });
    return items;
  };

  // Add new social link (auto-detects LinkedIn, GitHub, Facebook, Instagram, Telegram, Email, Website!)
  const handleAddSocialLink = async () => {
    const raw = newSocialUrl.trim();
    if (!raw) return;
    const detected = detectSocialPlatform(raw);

    let ok = false;
    if (detected.id === 'email') {
      ok = await persistUpdate({ publicEmail: raw.replace(/^mailto:/i, '') });
    } else if (detected.id === 'linkedin') {
      ok = await persistUpdate({}, { linkedin: detected.href });
    } else if (detected.id === 'telegram') {
      ok = await persistUpdate({}, { telegram: detected.href });
    } else {
      const nextCustom = [
        ...(socialLinks.custom || []),
        { label: detected.label, url: detected.href },
      ];
      ok = await persistUpdate({}, { custom: nextCustom });
    }
    if (ok) {
      setNewSocialUrl('');
      setEditingSection(null);
    }
  };

  const handleRemoveSocialItem = async (item) => {
    if (item.field === 'publicEmail') {
      await persistUpdate({ publicEmail: '' });
    } else if (item.field === 'linkedin') {
      await persistUpdate({}, { linkedin: '' });
    } else if (item.field === 'telegram') {
      await persistUpdate({}, { telegram: '' });
    } else if (item.field === 'website') {
      await persistUpdate({}, { website: '' });
    } else if (item.field === 'custom') {
      const nextCustom = (socialLinks.custom || []).filter((_, i) => i !== item.customIndex);
      await persistUpdate({}, { custom: nextCustom });
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  const selectedFaculty = faculties.find((f) => f.id === selectedFacultyId);
  const availableDepts = selectedFaculty?.departments || [];
  const degreeBadge =
    String(profile?.academicDegree || '').toUpperCase() === 'DSC'
      ? 'DSc'
      : String(profile?.academicDegree || '').toUpperCase() === 'PHD'
      ? 'PhD'
      : '';
  const titleBadge =
    profile?.academicTitle && String(profile.academicTitle).toUpperCase() !== 'NONE'
      ? String(profile.academicTitle).toLowerCase().replace('_', ' ')
      : '';
  const socialItems = buildSocialItems();
  const displayActivity =
    socialLinks.scientificActivity || profile?.bioUz || "Ilmiy faoliyat haqida ma'lumot kiritilmagan...";

  return createPortal(
    <>
      <ToastNotification toast={toast} onClose={() => setToast(null)} duration={3000} />

      <AnimatePresence>
        <div className="fixed inset-0 z-[130] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="fixed inset-0" onClick={onClose} />

          {/* Exact Public Scholar Card Replica — Live Inline Editable */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#EEF2F7] dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-white/80 dark:border-slate-800 shadow-2xl space-y-5 my-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Yopish"
            >
              <X className="w-5 h-5" />
            </button>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-xs font-medium">Profil kartasi yuklanmoqda...</span>
              </div>
            ) : (
              <>
                {/* 1. AVATAR (Rangli halqasiz, yonida korzinka + kamera, ostida kichik unvon/daraja) */}
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <div className="relative flex items-center justify-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />

                    {/* Clean Circular Avatar — NO colored ring */}
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 ring-4 ring-white dark:ring-slate-800 shadow-md flex items-center justify-center relative">
                      {profile?.photoUrl ? (
                        <img
                          src={profile.photoUrl}
                          alt={profile?.fullName || 'Avatar'}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <span className="text-2xl font-extrabold tracking-tight text-[#0F294A] dark:text-white select-none uppercase">
                          {getInitials(profile?.fullName)}
                        </span>
                      )}
                      {uploadingPhoto && (
                        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                          <RefreshCw className="w-5 h-5 animate-spin text-white" />
                        </div>
                      )}
                    </div>

                    {/* Camera icon (left-bottom) */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      title="Rasm yuklash"
                      className="absolute -left-2 bottom-1 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-blue-600 dark:text-blue-400 hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>

                    {/* Trash / Korzinka icon right next to avatar */}
                    {profile?.photoUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        disabled={saving}
                        title="Rasmni o‘chirish"
                        className="absolute -right-2 bottom-1 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-red-200 dark:border-red-900 shadow-sm flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/60 hover:scale-105 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Small Degree Badge strictly BELOW circle */}
                  {degreeBadge && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      {degreeBadge}
                    </span>
                  )}

                  {/* 2. FULL NAME + Pencil Icon */}
                  <div className="w-full space-y-2">
                    {editingSection === 'name' ? (
                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-left shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">Ism</label>
                            <input
                              type="text"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                              autoFocus
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">Familiya</label>
                            <input
                              type="text"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                          >
                            Bekor
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveName}
                            disabled={saving}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Saqlash
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-1.5 group">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F294A] dark:text-white leading-tight">
                          {profile?.fullName || 'Ism kiritilmagan'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setEditingSection('name')}
                          title="Ism va familiyani tahrirlash"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* 3. TITLE & RANK PILLS + Pencil for Title/Degree Dropdown */}
                    {editingSection === 'titleDegree' ? (
                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5 text-left shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Ilmiy daraja
                            </label>
                            <CustomSelect
                              value={tempDegree}
                              onChange={setTempDegree}
                              options={DEGREE_OPTIONS}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Ilmiy unvon
                            </label>
                            <CustomSelect
                              value={tempTitle}
                              onChange={setTempTitle}
                              options={TITLE_OPTIONS}
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                          >
                            Bekor
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveTitleDegree}
                            disabled={saving}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Saqlash
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <span className="px-3 py-1 bg-[#0F294A] dark:bg-sky-900/60 text-white dark:text-sky-200 text-xs font-bold rounded-full capitalize">
                          {titleBadge || 'Ilmiy unvon'}
                        </span>
                        {ratingSummary?.rank && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                            <Award className="w-3.5 h-3.5 text-slate-500" /> #{ratingSummary.rank} /{' '}
                            {ratingSummary.totalScholars}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingSection('titleDegree')}
                          title="Ilmiy daraja va unvonni o‘zgartirish"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* 4. DEPARTMENT & FACULTY + Pencil for Cascading Dropdowns */}
                    {editingSection === 'dept' ? (
                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5 text-left shadow-sm">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            Fakultet
                          </label>
                          <CustomSelect
                            value={selectedFacultyId}
                            onChange={(val) => {
                              setSelectedFacultyId(val);
                              const fac = faculties.find((f) => f.id === val);
                              setSelectedDeptId(fac?.departments?.[0]?.id || '');
                            }}
                            placeholder="Fakultetni tanlang..."
                            options={faculties.map((f) => ({ value: f.id, label: f.nameUz }))}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            Kafedra
                          </label>
                          <CustomSelect
                            value={selectedDeptId}
                            onChange={setSelectedDeptId}
                            disabled={!selectedFacultyId}
                            placeholder="Kafedrani tanlang..."
                            options={availableDepts.map((d) => ({ value: d.id, label: d.nameUz }))}
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                          >
                            Bekor
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveDept}
                            disabled={saving}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Saqlash
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-1 space-y-0.5">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {profile?.department?.nameUz || 'Kafedra tanlanmagan'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingSection('dept')}
                            title="Fakultet va kafedrani o‘zgartirish"
                            className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {profile?.department?.faculty?.nameUz && (
                          <p className="text-xs text-slate-400">
                            {profile.department.faculty.nameUz}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. ORCID / SCOPUS / GOOGLE SCHOLAR PILLS (Click to link/edit) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSection(editingSection === 'orcid' ? null : 'orcid');
                        setTempLinkInput(profile?.orcidId || '');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs ${
                        profile?.orcidId
                          ? 'bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-white'
                          : 'bg-white/70 dark:bg-slate-800/60 border-white/80 dark:border-slate-700 text-slate-500 hover:border-emerald-300'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                      <span>ORCID</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingSection(editingSection === 'scopus' ? null : 'scopus');
                        setTempLinkInput(profile?.scopusId || '');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs ${
                        profile?.scopusId
                          ? 'bg-white dark:bg-slate-800 border-orange-200 dark:border-orange-800 text-slate-800 dark:text-white'
                          : 'bg-white/70 dark:bg-slate-800/60 border-white/80 dark:border-slate-700 text-slate-500 hover:border-orange-300'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-orange-500" />
                      <span>Scopus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingSection(editingSection === 'scholar' ? null : 'scholar');
                        setTempLinkInput(profile?.googleScholarUrl || '');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs ${
                        profile?.googleScholarUrl
                          ? 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800 text-slate-800 dark:text-white'
                          : 'bg-white/70 dark:bg-slate-800/60 border-white/80 dark:border-slate-700 text-slate-500 hover:border-blue-300'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      <span>Scholar</span>
                    </button>
                  </div>

                  {/* Inline connect input for ORCID / Scopus / Google Scholar */}
                  {['orcid', 'scopus', 'scholar'].includes(editingSection) && (
                    <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 shadow-sm">
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {editingSection === 'orcid' && 'ORCID ID raqamingizni kiriting (0000-0002-...)'}
                        {editingSection === 'scopus' && 'Scopus Author ID raqamingizni kiriting'}
                        {editingSection === 'scholar' && 'Google Scholar profil havolasini kiriting'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tempLinkInput}
                          onChange={(e) => setTempLinkInput(e.target.value)}
                          placeholder={
                            editingSection === 'orcid'
                              ? '0000-0002-1825-0097'
                              : editingSection === 'scopus'
                              ? '57215489600'
                              : 'https://scholar.google.com/citations?user=...'
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAcademicLink(editingSection)}
                          disabled={saving}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shrink-0 disabled:opacity-50"
                        >
                          {saving ? '...' : 'Ulash'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. ILMIY FAOLIYAT HAQIDA + Pencil Icon */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      ILMIY FAOLIYAT HAQIDA
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTempActivity(socialLinks.scientificActivity || profile?.bioUz || '');
                        setEditingSection(editingSection === 'activity' ? null : 'activity');
                      }}
                      title="Ilmiy faoliyat matnini tahrirlash"
                      className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {editingSection === 'activity' ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={tempActivity}
                        onChange={(e) => setTempActivity(e.target.value)}
                        placeholder="Ilmiy tadqiqot yo‘nalishlaringiz va asosiy natijalaringiz..."
                        className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-blue-400 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingSection(null)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-white cursor-pointer"
                        >
                          Bekor
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveActivity}
                          disabled={saving}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Saqlash
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {displayActivity}
                    </p>
                  )}
                </div>

                {/* 7. ILMIY YO'NALISHLAR (Tags) + Pencil Icon */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      ILMIY YO‘NALISHLAR
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSection(editingSection === 'interests' ? null : 'interests')
                      }
                      title="Ilmiy yo‘nalishlarni tahrirlash"
                      className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {interestTags.length === 0 ? (
                      <span className="text-xs text-slate-400 italic">Yo‘nalishlar kiritilmagan</span>
                    ) : (
                      interestTags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs"
                        >
                          <span>{tag}</span>
                          {editingSection === 'interests' && (
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="text-slate-400 hover:text-red-500 ml-0.5 cursor-pointer"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))
                    )}
                  </div>

                  {editingSection === 'interests' && (
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                        placeholder="Yo‘nalish yozing va Enter bosing (masalan: FinTech, AI)..."
                        className="flex-1 px-3 py-1.5 rounded-xl text-xs border border-blue-400 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>

                {/* 8. SOCIAL ACCOUNTS BAR (Auto-icon detection + '+' button to add) */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {socialItems.map((item) => {
                      const meta = detectSocialPlatform(item.url);
                      return (
                        <div key={item.key} className="relative group">
                          <a
                            href={meta.href}
                            target={meta.id === 'email' ? undefined : '_blank'}
                            rel="noreferrer"
                            title={`${meta.label}: ${item.url}`}
                            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                          >
                            <SocialLinkIcon url={item.url} className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRemoveSocialItem(item)}
                            title="O‘chirish"
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}

                    {/* '+' Button to add any social link */}
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSection(editingSection === 'addSocial' ? null : 'addSocial')
                      }
                      title="Ijtimoiy tarmoq yoki email qo‘shish"
                      className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-500 text-slate-500 hover:text-blue-600 shadow-xs flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {editingSection === 'addSocial' && (
                    <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 shadow-sm text-left">
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        Ijtimoiy tarmoq havolasi yoki Email (LinkedIn, GitHub, Instagram, Facebook, Telegram...)
                      </label>
                      <div className="flex gap-2 items-center">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center shrink-0">
                          <SocialLinkIcon url={newSocialUrl} className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={newSocialUrl}
                          onChange={(e) => setNewSocialUrl(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSocialLink();
                            }
                          }}
                          placeholder="https://linkedin.com/in/... yoki email@tiu.uz"
                          className="flex-1 px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleAddSocialLink}
                          disabled={saving || !newSocialUrl.trim()}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer disabled:opacity-50"
                        >
                          Qo‘shish
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 9. FULL ACADEMIC PORTFOLIO LINK */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                  <Link
                    href="/dashboard/portfolio"
                    onClick={() => onClose()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:opacity-95 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    Akademik Portfolio (CV, Tadqiqot, Lavhalar)
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </AnimatePresence>
    </>,
    document.body
  );
}
