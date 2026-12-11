'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Sparkles,
  Save,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  GraduationCap,
  Briefcase,
  FlaskConical,
  Users,
  Plane,
  Globe,
  FolderKanban,
  Presentation,
  Award,
  Languages,
  ExternalLink,
  RefreshCw,
  FileText,
  Camera,
  Star,
  Cpu,
  X,
  User,
  BookMarked,
  Newspaper,
} from 'lucide-react';
import { createEmptyDossier, parseAcademicDossier } from '@/lib/academicDossier';
import CustomSelect from '@/components/ui/CustomSelect';
import ToastNotification from '@/components/ui/ToastNotification';

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const LANGUAGE_LEVELS = [
  { value: 'Ona tili', label: 'Ona tili (Native)' },
  { value: 'C2 — Mukammal', label: 'C2 — Mukammal' },
  { value: 'C1 — Erkin', label: 'C1 — Erkin (Fluent)' },
  { value: 'B2 — Yuqori o‘rta', label: 'B2 — Yuqori o‘rta' },
  { value: 'B1 — O‘rta', label: 'B1 — O‘rta' },
  { value: 'A2 — Boshlang‘ich', label: 'A2 — Boshlang‘ich' },
];

const PRESENTATION_TYPES = [
  { value: 'Keynote / Plenar ma’ruza', label: 'Keynote / Plenar ma’ruza' },
  { value: 'Og‘zaki ma’ruza (Oral)', label: 'Og‘zaki ma’ruza (Oral)' },
  { value: 'Poster taqdimot', label: 'Poster taqdimot' },
  { value: 'Taklif etilgan ma’ruzachi', label: 'Taklif etilgan ma’ruzachi' },
  { value: 'Sessiya raisi / Moderator', label: 'Sessiya raisi / Moderator' },
];

async function uploadDossierImage(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/dashboard/profile/dossier-image', {
    method: 'POST',
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Rasm yuklashda xatolik');
  return data.url;
}

function MultiPhotoUploader({ images = [], onChange, label = 'Rasmlar (ixtiyoriy)', onError }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadDossierImage(file);
        uploaded.push({ url, caption: '' });
      }
      onChange([...(images || []), ...uploaded]);
    } catch (err) {
      if (onError) onError(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const updateCaption = (idx, caption) => {
    const next = [...images];
    next[idx] = { ...next[idx], caption };
    onChange(next);
  };

  const removeImg = (idx) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5 pt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
          {label} ({images.length})
        </span>
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer">
          {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? 'Yuklanmoqda...' : 'Rasm qo‘shish'}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
            >
              <div className="relative h-32 bg-slate-100 dark:bg-slate-800">
                <img src={img.url} alt={img.caption || 'Lavha'} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImg(idx)}
                  title="Rasmni o‘chirish"
                  className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-2">
                <input
                  type="text"
                  value={img.caption || ''}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  placeholder="Rasm izohi (masalan: Ma’ruza jarayoni)..."
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500';
const labelCls = 'block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1';

const SECTION_META = {
  bio: {
    tab: 'bio',
    title: 'Asosiy & Biografiya',
    subtitle: 'O‘zingiz haqingizda, tadqiqot qiziqishlari, ilmiy biografiya va biladigan tillaringizni boshqaring.',
    icon: FileText,
    keys: ['aboutSelf', 'researchInterests', 'scientificBio', 'heroBio', 'languages'],
  },
  career: {
    tab: 'cv',
    title: 'Ta’lim, Lavozim & Ko‘nikma',
    subtitle: 'Ta’lim, yillar oralig‘idagi lavozimlar (Highlight), ko‘nikmalar, ilmiy tajriba va tashriflarni tahrirlang.',
    icon: GraduationCap,
    keys: ['education', 'positions', 'skills', 'researchExperience', 'academicService', 'academicVisits'],
  },
  cv: {
    tab: 'cv',
    title: 'Ta’lim, Lavozim & Ko‘nikma',
    subtitle: 'Ta’lim, yillar oralig‘idagi lavozimlar (Highlight), ko‘nikmalar, ilmiy tajriba va tashriflarni tahrirlang.',
    icon: GraduationCap,
    keys: ['education', 'positions', 'skills', 'researchExperience', 'academicService', 'academicVisits'],
  },
  research: {
    tab: 'research',
    title: 'Tadqiqotlar & Hamkorlik',
    subtitle: 'Tadqiqotlar umumiy ma’lumoti, joriy yo‘nalishlar va xalqaro hamkorliklarni alohida sozlang.',
    icon: FlaskConical,
    keys: ['researchOverview', 'researchDirections', 'internationalCollaborations'],
  },
  teaching: {
    tab: 'teaching',
    title: 'O‘qitish & Yangiliklar',
    subtitle: 'O‘qitadigan kurslar, shaxsiy ilmiy yangiliklar, muhim yutuqlar va ilmiy rahbarlik e’lonini boshqaring.',
    icon: BookMarked,
    keys: ['teaching', 'news', 'highlights', 'supervisionNote'],
  },
  activities: {
    tab: 'activities',
    title: 'Faoliyat & Lavhalar',
    subtitle: 'Loyihalar, ilmiy safarlar, konferensiyalar, mukofotlar va fotolavhalarni rasmlari bilan yuklang.',
    icon: Award,
    keys: ['activities'],
  },
};

export default function PortfolioSectionEditor({ section = 'bio' }) {
  const meta = SECTION_META[section] || SECTION_META.bio;
  const activeTab = meta.tab;
  const SectionIcon = meta.icon;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState('');
  const [dossier, setDossier] = useState(createEmptyDossier());
  const [bioLang, setBioLang] = useState('uz');
  const [newInterest, setNewInterest] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [activitySubTab, setActivitySubTab] = useState('projects'); // projects | trips | conferences | awards | gallery
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const galleryInputRef = useRef(null);
  const [toast, setToast] = useState(null);

  const showToast = (text, type = 'success', title = '') => {
    setToast({ text, type, title });
  };

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/dashboard/profile');
        const data = await res.json();
        if (data.profile) {
          setProfileId(data.profile.id);
          setDossier(parseAcademicDossier(data.profile.academicDossier));
        }
      } catch (err) {
        console.error(err);
        showToast('Ma’lumotlarni yuklashda xatolik', 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Section-scoped save: merges only this section's keys into the latest saved dossier
  const handleSave = async () => {
    setSaving(true);
    try {
      const latestRes = await fetch('/api/dashboard/profile');
      const latestData = await latestRes.json();
      const baseDossier = latestData?.profile
        ? parseAcademicDossier(latestData.profile.academicDossier)
        : dossier;

      const merged = { ...baseDossier };
      for (const key of meta.keys) {
        merged[key] = dossier[key];
      }

      const res = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ academicDossier: merged }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Saqlashda xatolik');
      setDossier(merged);
      showToast(`«${meta.title}» bo‘limi muvaffaqiyatli saqlandi!`, 'success', 'Saqlandi');
    } catch (err) {
      showToast(err.message, 'error', 'Xatolik');
    } finally {
      setSaving(false);
    }
  };

  // Generic list helpers
  const addItem = (key, template) => {
    setDossier((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), { id: uid(), ...template }],
    }));
  };

  const updateItem = (key, id, field, value) => {
    setDossier((prev) => ({
      ...prev,
      [key]: (prev[key] || []).map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const removeItem = (key, id) => {
    setDossier((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((item) => item.id !== id),
    }));
  };

  // Multi-tag string list helpers (researchInterests, skills)
  const addStringTags = (key, rawText) => {
    const parts = String(rawText || '')
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setDossier((prev) => {
      const existing = Array.isArray(prev[key]) ? prev[key] : [];
      const existingLower = new Set(existing.map((s) => s.toLowerCase()));
      const uniqueNew = parts.filter((p) => !existingLower.has(p.toLowerCase()));
      if (!uniqueNew.length) return prev;
      return { ...prev, [key]: [...existing, ...uniqueNew] };
    });
  };

  const removeStringTag = (key, index) => {
    setDossier((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== index),
    }));
  };

  // Activity list helpers
  const addActivity = (subKey, template) => {
    setDossier((prev) => ({
      ...prev,
      activities: {
        ...prev.activities,
        [subKey]: [...(prev.activities?.[subKey] || []), { id: uid(), ...template }],
      },
    }));
  };

  const updateActivity = (subKey, id, field, value) => {
    setDossier((prev) => ({
      ...prev,
      activities: {
        ...prev.activities,
        [subKey]: (prev.activities?.[subKey] || []).map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      },
    }));
  };

  const removeActivity = (subKey, id) => {
    setDossier((prev) => ({
      ...prev,
      activities: {
        ...prev.activities,
        [subKey]: (prev.activities?.[subKey] || []).filter((item) => item.id !== id),
      },
    }));
  };

  const handleUploadGalleryFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingGallery(true);
    try {
      const items = [];
      for (const file of files) {
        const url = await uploadDossierImage(file);
        items.push({ id: uid(), url, title: '', date: '', caption: '' });
      }
      setDossier((prev) => ({
        ...prev,
        activities: {
          ...prev.activities,
          gallery: [...(prev.activities?.gallery || []), ...items],
        },
      }));
      showToast(`${items.length} ta lavha yuklandi. Saqlash tugmasini bosing.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-8 text-center text-slate-500 text-sm">
        Akademik portfolio yuklanmoqda...
      </div>
    );
  }

  const tabs = [
    { id: 'bio', label: 'Asosiy & Biografiya', icon: FileText },
    { id: 'cv', label: 'Ta’lim, Lavozim & Ko‘nikma', icon: GraduationCap },
    { id: 'research', label: 'Tadqiqotlar & Hamkorlik', icon: FlaskConical },
    { id: 'teaching', label: 'O‘qitish & Yangiliklar', icon: BookMarked },
    { id: 'activities', label: 'Faoliyat & Lavhalar', icon: Award },
  ];

  const activityTabs = [
    { id: 'projects', label: 'Loyihalar', icon: FolderKanban, count: dossier.activities.projects.length },
    { id: 'trips', label: 'Safarlar', icon: Plane, count: dossier.activities.trips.length },
    { id: 'conferences', label: 'Konferensiyalar', icon: Presentation, count: dossier.activities.conferences.length },
    { id: 'awards', label: 'Mukofotlar', icon: Award, count: dossier.activities.awards.length },
    { id: 'gallery', label: 'Lavhalar (Foto)', icon: Camera, count: dossier.activities.gallery.length },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-14">
      <ToastNotification toast={toast} onClose={() => setToast(null)} duration={3000} />

      {/* Dedicated Section Header */}
      <div className="neu-card p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0F294A] to-[#2563EB] text-white flex items-center justify-center shadow-md shrink-0">
            <SectionIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Link
                href="/dashboard/portfolio"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline"
              >
                <ArrowLeft className="w-3 h-3" /> Ilmiy profilim
              </Link>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {profileId && (
            <Link
              href={`/scholars/${profileId}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              Ommaviy profil
            </Link>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-md disabled:opacity-60 transition-all cursor-pointer"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saqlanmoqda...' : 'Bo‘limni saqlash'}
          </button>
        </div>
      </div>

      {/* TAB 1: ASOSIY MA'LUMOTLAR, BIOGRAFIYA & TILLAR */}
      {activeTab === 'bio' && (
        <div className="space-y-5">
          {/* Language Switcher for Bio fields */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Matnli bo‘limlar uchun tilni tanlang (O‘zbekcha / Русский / English):
            </p>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
              {[
                { id: 'uz', label: 'O‘zbekcha' },
                { id: 'ru', label: 'Русский' },
                { id: 'en', label: 'English' },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setBioLang(l.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    bioLang === l.id
                      ? 'bg-white dark:bg-slate-700 text-[#0F294A] dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. O'zi haqida (1-tab: Asosiy ma'lumotlar) */}
          <div className="neu-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  O‘zi haqida (1-tab: Asosiy ma’lumotlar)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Asosiy ma’lumotlar bo‘limining boshida chiqadigan o‘zingiz haqingizdagi qisqa tanishtiruv.
                </p>
              </div>
            </div>
            <textarea
              rows={4}
              value={dossier.aboutSelf?.[bioLang] || ''}
              onChange={(e) =>
                setDossier((prev) => ({
                  ...prev,
                  aboutSelf: { ...prev.aboutSelf, [bioLang]: e.target.value },
                }))
              }
              placeholder={
                bioLang === 'uz'
                  ? 'O‘zingiz, ilmiy yo‘nalishingiz va asosiy faoliyatingiz haqida qisqacha yozing...'
                  : bioLang === 'ru'
                  ? 'Кратко расскажите о себе и своей научной деятельности...'
                  : 'Write a short introduction about yourself and your academic focus...'
              }
              className={inputCls}
            />
          </div>

          {/* 2. Tadqiqot qiziqishlari (1-tab: Asosiy ma'lumotlar) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Tadqiqot qiziqishlari ({(dossier.researchInterests || []).length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bir nechta qiziqishni vergul bilan ajratib yozishingiz va Enter bosishingiz mumkin.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStringTags('researchInterests', newInterest);
                    setNewInterest('');
                  }
                }}
                placeholder="Masalan: Sun’iy intellekt, Matematik modellashtirish, Raqamli iqtisodiyot..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => {
                  addStringTags('researchInterests', newInterest);
                  setNewInterest('');
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Qo‘shish
              </button>
            </div>
            {(dossier.researchInterests || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {dossier.researchInterests.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-sky-950/50 text-blue-800 dark:text-sky-200 border border-blue-200/70 dark:border-sky-800/60 text-xs font-semibold"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeStringTag('researchInterests', idx)}
                      className="text-blue-500 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 3. Ilmiy biografiya (2-tab: Olim haqida) */}
          <div className="neu-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Ilmiy biografiya (2-tab: Olim haqida)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ilmiy yo‘lingiz, erishgan natijalaringiz va tadqiqot maktabingiz haqida batafsil biografiya.
                </p>
              </div>
            </div>
            <textarea
              rows={6}
              value={dossier.scientificBio?.[bioLang] || ''}
              onChange={(e) =>
                setDossier((prev) => ({
                  ...prev,
                  scientificBio: { ...prev.scientificBio, [bioLang]: e.target.value },
                }))
              }
              placeholder={
                bioLang === 'uz'
                  ? 'Batafsil ilmiy biografiyangizni kiriting...'
                  : bioLang === 'ru'
                  ? 'Подробная научная биография...'
                  : 'Detailed scientific biography...'
              }
              className={inputCls}
            />
          </div>

          {/* 4. Chap karta qisqa tavsifi (Hero Bio) */}
          <div className="neu-card p-6 rounded-3xl space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Profil kartasi qisqa tavsifi (Hero Bio)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ommaviy profil chap kartasida ko‘rinadigan qisqa akademik tanishtiruv.
              </p>
            </div>

            <textarea
              rows={4}
              value={dossier.heroBio?.[bioLang] || ''}
              onChange={(e) =>
                setDossier((prev) => ({
                  ...prev,
                  heroBio: { ...prev.heroBio, [bioLang]: e.target.value },
                }))
              }
              placeholder={
                bioLang === 'uz'
                  ? 'Masalan: Toshkent xalqaro universiteti dotsenti, Aniq fanlar va raqamli texnologiyalar kafedrasi mudiri...'
                  : bioLang === 'ru'
                  ? 'Краткое академическое описание учёного...'
                  : 'Short academic introduction for the profile sidebar...'
              }
              className={inputCls}
            />
          </div>

          {/* Languages */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Languages className="w-5 h-5 text-blue-600" />
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Tillar</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Biladigan tillaringiz va darajangizni kiriting.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => addItem('languages', { name: '', level: 'C1 — Erkin' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Til qo‘shish
              </button>
            </div>

            {dossier.languages.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Hozircha til qo‘shilmagan.</p>
            ) : (
              <div className="space-y-2.5">
                {dossier.languages.map((lang) => (
                  <div
                    key={lang.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-center p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <input
                      type="text"
                      value={lang.name || ''}
                      onChange={(e) => updateItem('languages', lang.id, 'name', e.target.value)}
                      placeholder="Til nomi (masalan: O‘zbek tili, Ingliz tili)"
                      className={inputCls}
                    />
                    <CustomSelect
                      value={lang.level || 'C1 — Erkin'}
                      onChange={(val) => updateItem('languages', lang.id, 'level', val)}
                      options={LANGUAGE_LEVELS}
                      placeholder="Darajani tanlang"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('languages', lang.id)}
                      className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer justify-self-end"
                      title="O‘chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ASOSIY MA'LUMOTLAR (CV) */}
      {activeTab === 'cv' && (
        <div className="space-y-5">
          {/* 1. Ta'lim */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" /> Ta’lim ({dossier.education.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('education', {
                    degree: '',
                    institution: '',
                    field: '',
                    startYear: '',
                    endYear: '',
                    description: '',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Qo‘shish
              </button>
            </div>
            {dossier.education.map((ed) => (
              <div
                key={ed.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Daraja / Bosqich</label>
                    <input
                      type="text"
                      value={ed.degree || ''}
                      onChange={(e) => updateItem('education', ed.id, 'degree', e.target.value)}
                      placeholder="Masalan: DSc / PhD / Magistratura"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Ta’lim muassasasi</label>
                    <input
                      type="text"
                      value={ed.institution || ''}
                      onChange={(e) => updateItem('education', ed.id, 'institution', e.target.value)}
                      placeholder="Masalan: O‘zFA V.I. Romanovskiy nomidagi Matematika instituti"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Mutaxassislik / Yo‘nalish</label>
                    <input
                      type="text"
                      value={ed.field || ''}
                      onChange={(e) => updateItem('education', ed.id, 'field', e.target.value)}
                      placeholder="Masalan: Hisoblash va diskret matematika"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Boshlanish yili</label>
                      <input
                        type="text"
                        value={ed.startYear || ''}
                        onChange={(e) => updateItem('education', ed.id, 'startYear', e.target.value)}
                        placeholder="2018"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Tugash yili</label>
                      <input
                        type="text"
                        value={ed.endYear || ''}
                        onChange={(e) => updateItem('education', ed.id, 'endYear', e.target.value)}
                        placeholder="2021"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Qo‘shimcha tavsif (dissertatsiya mavzusi va h.k.)</label>
                  <textarea
                    rows={2}
                    value={ed.description || ''}
                    onChange={(e) => updateItem('education', ed.id, 'description', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('education', ed.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 2. Lavozimlar */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" /> Lavozimlar ({dossier.positions.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('positions', {
                    role: '',
                    organization: '',
                    startYear: '',
                    endYear: '',
                    description: '',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Qo‘shish
              </button>
            </div>
            {dossier.positions.map((pos) => (
              <div
                key={pos.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Lavozim</label>
                    <input
                      type="text"
                      value={pos.role || ''}
                      onChange={(e) => updateItem('positions', pos.id, 'role', e.target.value)}
                      placeholder="Masalan: Kafedra mudiri, Dotsent"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tashkilot</label>
                    <input
                      type="text"
                      value={pos.organization || ''}
                      onChange={(e) => updateItem('positions', pos.id, 'organization', e.target.value)}
                      placeholder="Masalan: Toshkent xalqaro universiteti"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Boshlanish yili</label>
                    <input
                      type="text"
                      value={pos.startYear || ''}
                      onChange={(e) => updateItem('positions', pos.id, 'startYear', e.target.value)}
                      placeholder="2023"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tugash yili (yoki Hozirgi)</label>
                    <input
                      type="text"
                      value={pos.endYear || ''}
                      onChange={(e) => updateItem('positions', pos.id, 'endYear', e.target.value)}
                      placeholder="Hozirgi"
                      className={inputCls}
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={pos.description || ''}
                  onChange={(e) => updateItem('positions', pos.id, 'description', e.target.value)}
                  placeholder="Vazifa va yutuqlar..."
                  className={inputCls}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => updateItem('positions', pos.id, 'isHighlight', !pos.isHighlight)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      pos.isHighlight
                        ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-amber-300'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${pos.isHighlight ? 'fill-current' : ''}`} />
                    {pos.isHighlight
                      ? 'Highlight (Asosiy tabda ko‘rinadi)'
                      : 'Highlight sifatida belgilash'}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeItem('positions', pos.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 2.5 Ko'nikmalar (ko'plab ko'nikmalar) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-violet-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Ko‘nikmalar ({(dossier.skills || []).length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ko‘plab texnik, metodologik va akademik ko‘nikmalarni vergul bilan ajratib tez qo‘shing.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStringTags('skills', newSkill);
                    setNewSkill('');
                  }
                }}
                placeholder="Masalan: Python, MATLAB, LaTeX, SPSS, Machine Learning, Statistik tahlil..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => {
                  addStringTags('skills', newSkill);
                  setNewSkill('');
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Qo‘shish
              </button>
            </div>
            {(dossier.skills || []).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {dossier.skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 border border-violet-200/70 dark:border-violet-800/60 text-xs font-semibold"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeStringTag('skills', idx)}
                      className="text-violet-500 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Hozircha ko‘nikmalar qo‘shilmagan. Yuqoridagi maydonga yozib Enter bosing.
              </p>
            )}
          </div>

          {/* 3. Ilmiy tajriba */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-emerald-600" /> Ilmiy tajriba ({dossier.researchExperience.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('researchExperience', { role: '', institution: '', period: '', summary: '' })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Qo‘shish
              </button>
            </div>
            {dossier.researchExperience.map((exp) => (
              <div
                key={exp.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Rol / Lavozim</label>
                    <input
                      type="text"
                      value={exp.role || ''}
                      onChange={(e) => updateItem('researchExperience', exp.id, 'role', e.target.value)}
                      placeholder="Katta ilmiy xodim"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Muassasa / Laboratoriya</label>
                    <input
                      type="text"
                      value={exp.institution || ''}
                      onChange={(e) => updateItem('researchExperience', exp.id, 'institution', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Davr</label>
                    <input
                      type="text"
                      value={exp.period || ''}
                      onChange={(e) => updateItem('researchExperience', exp.id, 'period', e.target.value)}
                      placeholder="2020 — 2024"
                      className={inputCls}
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={exp.summary || ''}
                  onChange={(e) => updateItem('researchExperience', exp.id, 'summary', e.target.value)}
                  placeholder="Tadqiqot yo‘nalishi va natijalar..."
                  className={inputCls}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('researchExperience', exp.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 4. Ilmiy jamoatchilik faoliyati */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" /> Ilmiy jamoatchilik faoliyati ({dossier.academicService.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('academicService', { role: '', organization: '', period: '', description: '' })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Qo‘shish
              </button>
            </div>
            {dossier.academicService.map((srv) => (
              <div
                key={srv.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Vazifa (Tahririyat / Taqrizchi / Kengash)</label>
                    <input
                      type="text"
                      value={srv.role || ''}
                      onChange={(e) => updateItem('academicService', srv.id, 'role', e.target.value)}
                      placeholder="Ilmiy kengash a’zosi / Reviewer"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Jurnal / Tashkilot</label>
                    <input
                      type="text"
                      value={srv.organization || ''}
                      onChange={(e) => updateItem('academicService', srv.id, 'organization', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Davr</label>
                    <input
                      type="text"
                      value={srv.period || ''}
                      onChange={(e) => updateItem('academicService', srv.id, 'period', e.target.value)}
                      placeholder="2022 — hozirgi"
                      className={inputCls}
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={srv.description || ''}
                  onChange={(e) => updateItem('academicService', srv.id, 'description', e.target.value)}
                  placeholder="Qo‘shimcha ma’lumot..."
                  className={inputCls}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('academicService', srv.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 5. Ilmiy tashriflar (rasm bilan) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plane className="w-5 h-5 text-sky-600" /> Ilmiy tashriflar ({dossier.academicVisits.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('academicVisits', {
                    institution: '',
                    country: '',
                    date: '',
                    purpose: '',
                    images: [],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tashrif qo‘shish
              </button>
            </div>
            {dossier.academicVisits.map((visit) => (
              <div
                key={visit.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Universitet / Institut</label>
                    <input
                      type="text"
                      value={visit.institution || ''}
                      onChange={(e) => updateItem('academicVisits', visit.id, 'institution', e.target.value)}
                      placeholder="Masalan: University of Oxford"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Davlat / Shahar</label>
                    <input
                      type="text"
                      value={visit.country || ''}
                      onChange={(e) => updateItem('academicVisits', visit.id, 'country', e.target.value)}
                      placeholder="Buyuk Britaniya"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Sana / Davr</label>
                    <input
                      type="text"
                      value={visit.date || ''}
                      onChange={(e) => updateItem('academicVisits', visit.id, 'date', e.target.value)}
                      placeholder="May 2024"
                      className={inputCls}
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={visit.purpose || ''}
                  onChange={(e) => updateItem('academicVisits', visit.id, 'purpose', e.target.value)}
                  placeholder="Tashrif maqsadi va natijalari..."
                  className={inputCls}
                />
                <MultiPhotoUploader
                  images={visit.images || []}
                  onChange={(imgs) => updateItem('academicVisits', visit.id, 'images', imgs)}
                  label="Tashrif lavhalari"
                  onError={(msg) => showToast(msg, 'error')}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('academicVisits', visit.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TADQIQOTLAR & XALQARO HAMKORLIK */}
      {activeTab === 'research' && (
        <div className="space-y-5">
          {/* Research Overview */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-blue-600" /> Tadqiqotlar — Umumiy ma’lumot
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Asosiy ilmiy tadqiqot yo‘nalishlaringiz, metodologiya, grafiklar va laboratoriya rasmlarini joylashtiring.
              </p>
            </div>
            <textarea
              rows={6}
              value={dossier.researchOverview?.text || ''}
              onChange={(e) =>
                setDossier((prev) => ({
                  ...prev,
                  researchOverview: { ...prev.researchOverview, text: e.target.value },
                }))
              }
              placeholder="Ilmiy tadqiqotlaringiz mazmuni, asosiy muammolar va erishilgan natijalar..."
              className={inputCls}
            />
            <MultiPhotoUploader
              images={dossier.researchOverview?.images || []}
              onChange={(imgs) =>
                setDossier((prev) => ({
                  ...prev,
                  researchOverview: { ...prev.researchOverview, images: imgs },
                }))
              }
              label="Tadqiqot rasmlari / diagrammalar"
              onError={(msg) => showToast(msg, 'error')}
            />
          </div>

          {/* Research Directions */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" /> Joriy tadqiqot yo‘nalishlari ({(dossier.researchDirections || []).length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Har bir asosiy yo‘nalish uchun sarlavha, tavsif, formula (ixtiyoriy) va kalit so‘zlar kiriting.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  addItem('researchDirections', { title: '', summary: '', formula: '', tags: '' })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Yo‘nalish qo‘shish
              </button>
            </div>
            {(dossier.researchDirections || []).map((dir) => (
              <div
                key={dir.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div>
                  <label className={labelCls}>Yo‘nalish nomi</label>
                  <input
                    type="text"
                    value={dir.title || ''}
                    onChange={(e) => updateItem('researchDirections', dir.id, 'title', e.target.value)}
                    placeholder="Masalan: Optimal quadrature and cubature formulas"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tavsif</label>
                  <textarea
                    rows={3}
                    value={dir.summary || ''}
                    onChange={(e) => updateItem('researchDirections', dir.id, 'summary', e.target.value)}
                    placeholder="Ushbu yo‘nalishdagi asosiy tadqiqot masalalari..."
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Formula / Model (ixtiyoriy)</label>
                    <input
                      type="text"
                      value={dir.formula || ''}
                      onChange={(e) => updateItem('researchDirections', dir.id, 'formula', e.target.value)}
                      placeholder="Masalan: I(f) = ∫ p(x)f(x)dx ≈ ∑ C_k f(x_k)"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Kalit so‘zlar (vergul bilan)</label>
                    <input
                      type="text"
                      value={Array.isArray(dir.tags) ? dir.tags.join(', ') : dir.tags || ''}
                      onChange={(e) => updateItem('researchDirections', dir.id, 'tags', e.target.value)}
                      placeholder="quadrature, Hilbert spaces, splines"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('researchDirections', dir.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* International Collaborations */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-600" /> Xalqaro hamkorlik ({dossier.internationalCollaborations.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Xorijiy universitetlar, ilmiy markazlar va hamkor olimlar haqida ma’lumotlar.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  addItem('internationalCollaborations', {
                    institution: '',
                    country: '',
                    partnerName: '',
                    topic: '',
                    period: '',
                    url: '',
                    images: [],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Hamkorlik qo‘shish
              </button>
            </div>

            {dossier.internationalCollaborations.map((col) => (
              <div
                key={col.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Hamkor universitet / markaz</label>
                    <input
                      type="text"
                      value={col.institution || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'institution', e.target.value)}
                      placeholder="Masalan: KAIST / MIT / TU Munich"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Davlat</label>
                    <input
                      type="text"
                      value={col.country || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'country', e.target.value)}
                      placeholder="Masalan: Germaniya"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hamkor olim / rahbar</label>
                    <input
                      type="text"
                      value={col.partnerName || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'partnerName', e.target.value)}
                      placeholder="Prof. Dr. ..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Davr</label>
                    <input
                      type="text"
                      value={col.period || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'period', e.target.value)}
                      placeholder="2023 — 2026"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Hamkorlik mavzusi</label>
                    <input
                      type="text"
                      value={col.topic || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'topic', e.target.value)}
                      placeholder="Qo‘shma ilmiy loyiha yoki tadqiqot yo‘nalishi"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Havola (ixtiyoriy)</label>
                    <input
                      type="url"
                      value={col.url || ''}
                      onChange={(e) => updateItem('internationalCollaborations', col.id, 'url', e.target.value)}
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </div>
                </div>
                <MultiPhotoUploader
                  images={col.images || []}
                  onChange={(imgs) => updateItem('internationalCollaborations', col.id, 'images', imgs)}
                  label="Hamkorlik rasmlari"
                  onError={(msg) => showToast(msg, 'error')}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('internationalCollaborations', col.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: O'QITISH, YANGILIKLAR, HIGHLIGHTLAR & CV */}
      {activeTab === 'teaching' && (
        <div className="space-y-5">
          {/* 1. O'qitadigan fanlar (Teaching) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-blue-600" /> O‘qitadigan kurslar ({(dossier.teaching || []).length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('teaching', {
                    title: '',
                    code: '',
                    level: 'Bakalavriat',
                    period: '2026–2027',
                    syllabus: '',
                    textbooks: '',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Kurs qo‘shish
              </button>
            </div>
            {(dossier.teaching || []).map((course) => (
              <div
                key={course.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Kurs kodi</label>
                    <input
                      type="text"
                      value={course.code || ''}
                      onChange={(e) => updateItem('teaching', course.id, 'code', e.target.value)}
                      placeholder="Math201"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bosqich</label>
                    <input
                      type="text"
                      value={course.level || ''}
                      onChange={(e) => updateItem('teaching', course.id, 'level', e.target.value)}
                      placeholder="Bakalavriat / Magistratura / PhD"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>O‘quv yili / Semestr</label>
                    <input
                      type="text"
                      value={course.period || ''}
                      onChange={(e) => updateItem('teaching', course.id, 'period', e.target.value)}
                      placeholder="2026–2027"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Fan nomi</label>
                  <input
                    type="text"
                    value={course.title || ''}
                    onChange={(e) => updateItem('teaching', course.id, 'title', e.target.value)}
                    placeholder="Masalan: Linear Algebra and Differential Equations"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Syllabus / Asosiy mavzular</label>
                  <textarea
                    rows={2}
                    value={course.syllabus || ''}
                    onChange={(e) => updateItem('teaching', course.id, 'syllabus', e.target.value)}
                    placeholder="Asosiy mavzular va laboratoriya mashg‘ulotlari..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tavsiya etilgan darsliklar</label>
                  <textarea
                    rows={2}
                    value={course.textbooks || ''}
                    onChange={(e) => updateItem('teaching', course.id, 'textbooks', e.target.value)}
                    placeholder="Muallif, kitob nomi, nashriyot, yil..."
                    className={inputCls}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('teaching', course.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 2. So'nggi yangiliklar (News) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-sky-600" /> Shaxsiy ilmiy yangiliklar ({(dossier.news || []).length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  addItem('news', { date: '', category: 'Publication', summary: '', url: '' })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Yangilik qo‘shish
              </button>
            </div>
            {(dossier.news || []).map((nw) => (
              <div
                key={nw.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Sana</label>
                    <input
                      type="text"
                      value={nw.date || ''}
                      onChange={(e) => updateItem('news', nw.id, 'date', e.target.value)}
                      placeholder="2026-yil, Dekabr"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Kategoriya</label>
                    <input
                      type="text"
                      value={nw.category || ''}
                      onChange={(e) => updateItem('news', nw.id, 'category', e.target.value)}
                      placeholder="Nashr / Tashrif / Tayinlov / Grant"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Havola (ixtiyoriy)</label>
                    <input
                      type="url"
                      value={nw.url || ''}
                      onChange={(e) => updateItem('news', nw.id, 'url', e.target.value)}
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={nw.summary || ''}
                  onChange={(e) => updateItem('news', nw.id, 'summary', e.target.value)}
                  placeholder="Yangilik matni..."
                  className={inputCls}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem('news', nw.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 3. Asosiy yutuqlar (Highlights) */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" /> Muhim yutuqlar — Highlights ({(dossier.highlights || []).length})
              </h2>
              <button
                type="button"
                onClick={() => addItem('highlights', { year: '', text: '' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Yutuq qo‘shish
              </button>
            </div>
            {(dossier.highlights || []).map((hl) => (
              <div
                key={hl.id}
                className="grid grid-cols-1 sm:grid-cols-[120px_1fr_auto] gap-3 items-center p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70"
              >
                <input
                  type="text"
                  value={hl.year || ''}
                  onChange={(e) => updateItem('highlights', hl.id, 'year', e.target.value)}
                  placeholder="2026"
                  className={inputCls}
                />
                <input
                  type="text"
                  value={hl.text || ''}
                  onChange={(e) => updateItem('highlights', hl.id, 'text', e.target.value)}
                  placeholder="Masalan: KAIST va University of Pisa universitetlarida ilmiy stajirovka..."
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => removeItem('highlights', hl.id)}
                  className="p-2 text-red-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* 4. Ilmiy rahbarlik taklifi */}
          <div className="neu-card p-6 rounded-3xl space-y-4">
            <div>
              <label className={labelCls}>Ilmiy rahbarlik imkoniyatlari (PhD / Magistrantlar uchun e’lon)</label>
              <textarea
                rows={3}
                value={dossier.supervisionNote || ''}
                onChange={(e) => setDossier((prev) => ({ ...prev, supervisionNote: e.target.value }))}
                placeholder="Masalan: Hisoblash matematikasi va sun’iy intellekt yo‘nalishida PhD va magistrlik dissertatsiyalari uchun talabalarni qabul qilaman..."
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FAOLIYAT & LAVHALAR */}
      {activeTab === 'activities' && (
        <div className="space-y-5">
          {/* Sub-pills */}
          <div className="flex flex-wrap gap-2">
            {activityTabs.map((sub) => {
              const Icon = sub.icon;
              const active = activitySubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActivitySubTab(sub.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F294A] text-white shadow-sm'
                      : 'bg-white/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {sub.label}
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sub.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4.1 Loyihalar */}
          {activitySubTab === 'projects' && (
            <div className="neu-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FolderKanban className="w-5 h-5 text-blue-600" /> Loyihalar
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addActivity('projects', {
                      title: '',
                      role: '',
                      funder: '',
                      period: '',
                      description: '',
                      url: '',
                      images: [],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Loyiha qo‘shish
                </button>
              </div>
              {dossier.activities.projects.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Loyiha nomi</label>
                      <input type="text" value={p.title || ''} onChange={(e) => updateActivity('projects', p.id, 'title', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Rolingiz (Rahbar / Ijrochi)</label>
                      <input type="text" value={p.role || ''} onChange={(e) => updateActivity('projects', p.id, 'role', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Moliyalashtiruvchi tashkilot</label>
                      <input type="text" value={p.funder || ''} onChange={(e) => updateActivity('projects', p.id, 'funder', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Davr</label>
                      <input type="text" value={p.period || ''} onChange={(e) => updateActivity('projects', p.id, 'period', e.target.value)} placeholder="2024 — 2026" className={inputCls} />
                    </div>
                  </div>
                  <textarea rows={2} value={p.description || ''} onChange={(e) => updateActivity('projects', p.id, 'description', e.target.value)} placeholder="Loyiha tavsifi..." className={inputCls} />
                  <MultiPhotoUploader
                    images={p.images || []}
                    onChange={(imgs) => updateActivity('projects', p.id, 'images', imgs)}
                    label="Loyiha rasmlari"
                    onError={(msg) => showToast(msg, 'error')}
                  />
                  <div className="flex justify-end">
                    <button type="button" onClick={() => removeActivity('projects', p.id)} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4.2 Safarlar */}
          {activitySubTab === 'trips' && (
            <div className="neu-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Plane className="w-5 h-5 text-sky-600" /> Ilmiy safarlar
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addActivity('trips', { title: '', location: '', date: '', description: '', images: [] })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Safar qo‘shish
                </button>
              </div>
              {dossier.activities.trips.map((tr) => (
                <div key={tr.id} className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Safar nomi</label>
                      <input type="text" value={tr.title || ''} onChange={(e) => updateActivity('trips', tr.id, 'title', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Manzil (Shahar, Davlat)</label>
                      <input type="text" value={tr.location || ''} onChange={(e) => updateActivity('trips', tr.id, 'location', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Sana</label>
                      <input type="text" value={tr.date || ''} onChange={(e) => updateActivity('trips', tr.id, 'date', e.target.value)} placeholder="Oktyabr 2025" className={inputCls} />
                    </div>
                  </div>
                  <textarea rows={2} value={tr.description || ''} onChange={(e) => updateActivity('trips', tr.id, 'description', e.target.value)} placeholder="Safar tafsilotlari..." className={inputCls} />
                  <MultiPhotoUploader
                    images={tr.images || []}
                    onChange={(imgs) => updateActivity('trips', tr.id, 'images', imgs)}
                    label="Safar rasmlari"
                    onError={(msg) => showToast(msg, 'error')}
                  />
                  <div className="flex justify-end">
                    <button type="button" onClick={() => removeActivity('trips', tr.id)} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4.3 Konferensiyalar */}
          {activitySubTab === 'conferences' && (
            <div className="neu-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Presentation className="w-5 h-5 text-purple-600" /> Konferensiyalar
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addActivity('conferences', {
                      title: '',
                      location: '',
                      date: '',
                      presentationType: 'Og‘zaki ma’ruza (Oral)',
                      description: '',
                      images: [],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Konferensiya qo‘shish
                </button>
              </div>
              {dossier.activities.conferences.map((cf) => (
                <div key={cf.id} className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Konferensiya nomi</label>
                      <input type="text" value={cf.title || ''} onChange={(e) => updateActivity('conferences', cf.id, 'title', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Ishtirok turi</label>
                      <CustomSelect
                        value={cf.presentationType || 'Og‘zaki ma’ruza (Oral)'}
                        onChange={(val) => updateActivity('conferences', cf.id, 'presentationType', val)}
                        options={PRESENTATION_TYPES}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Joyi</label>
                      <input type="text" value={cf.location || ''} onChange={(e) => updateActivity('conferences', cf.id, 'location', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Sana</label>
                      <input type="text" value={cf.date || ''} onChange={(e) => updateActivity('conferences', cf.id, 'date', e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <textarea rows={2} value={cf.description || ''} onChange={(e) => updateActivity('conferences', cf.id, 'description', e.target.value)} placeholder="Ma’ruza mavzusi va tafsilotlar..." className={inputCls} />
                  <MultiPhotoUploader
                    images={cf.images || []}
                    onChange={(imgs) => updateActivity('conferences', cf.id, 'images', imgs)}
                    label="Konferensiya rasmlari / sertifikat"
                    onError={(msg) => showToast(msg, 'error')}
                  />
                  <div className="flex justify-end">
                    <button type="button" onClick={() => removeActivity('conferences', cf.id)} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4.4 Mukofotlar */}
          {activitySubTab === 'awards' && (
            <div className="neu-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" /> Mukofotlar va e’tiroflar
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addActivity('awards', { title: '', issuer: '', year: '', description: '', images: [] })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Mukofot qo‘shish
                </button>
              </div>
              {dossier.activities.awards.map((aw) => (
                <div key={aw.id} className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Mukofot / Diplom nomi</label>
                      <input type="text" value={aw.title || ''} onChange={(e) => updateActivity('awards', aw.id, 'title', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Beruvchi tashkilot</label>
                      <input type="text" value={aw.issuer || ''} onChange={(e) => updateActivity('awards', aw.id, 'issuer', e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Yil</label>
                      <input type="text" value={aw.year || ''} onChange={(e) => updateActivity('awards', aw.id, 'year', e.target.value)} placeholder="2025" className={inputCls} />
                    </div>
                  </div>
                  <textarea rows={2} value={aw.description || ''} onChange={(e) => updateActivity('awards', aw.id, 'description', e.target.value)} placeholder="Mukofot tafsiloti..." className={inputCls} />
                  <MultiPhotoUploader
                    images={aw.images || []}
                    onChange={(imgs) => updateActivity('awards', aw.id, 'images', imgs)}
                    label="Diplom / Sertifikat / Taqdirlash rasmlari"
                    onError={(msg) => showToast(msg, 'error')}
                  />
                  <div className="flex justify-end">
                    <button type="button" onClick={() => removeActivity('awards', aw.id)} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4.5 Lavhalar (Fotogalereya) */}
          {activitySubTab === 'gallery' && (
            <div className="neu-card p-6 rounded-3xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Camera className="w-5 h-5 text-blue-600" /> Lavhalar (Ilmiy fotogalereya)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ma’ruzalar, seminarlar, laboratoriyalar va unutilmas ilmiy lahzalardan fotolavhalar yuklang.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#1B4275] text-white text-xs font-bold shadow-sm cursor-pointer">
                  {uploadingGallery ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploadingGallery ? 'Yuklanmoqda...' : 'Lavha yuklash'}
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadGalleryFiles}
                    disabled={uploadingGallery}
                    className="hidden"
                  />
                </label>
              </div>

              {dossier.activities.gallery.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-xs">
                  Hozircha fotolavhalar yuklanmagan. Yuqoridagi tugma orqali rasm qo‘shing.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dossier.activities.gallery.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs flex flex-col"
                    >
                      <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                        <img src={item.url} alt={item.title || 'Lavha'} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeActivity('gallery', item.id)}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-xl bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center shadow-sm cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-3 space-y-2">
                        <input
                          type="text"
                          value={item.title || ''}
                          onChange={(e) => updateActivity('gallery', item.id, 'title', e.target.value)}
                          placeholder="Sarlavha (masalan: Xalqaro simpozium)"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={item.date || ''}
                          onChange={(e) => updateActivity('gallery', item.id, 'date', e.target.value)}
                          placeholder="Sana (masalan: Mart 2025)"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={item.caption || ''}
                          onChange={(e) => updateActivity('gallery', item.id, 'caption', e.target.value)}
                          placeholder="Qisqa izoh..."
                          className={inputCls}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] hover:opacity-95 text-white text-sm font-bold shadow-lg disabled:opacity-60 transition-all cursor-pointer"
        >
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saqlanmoqda...' : 'Barcha o‘zgarishlarni saqlash'}
        </button>
      </div>
    </div>
  );
}
