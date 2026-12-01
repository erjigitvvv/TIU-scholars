'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudUpload,
  FolderOpen,
  FileText,
  X,
  Search,
  UserPlus,
  Users,
  Calendar,
  Link2,
  Sparkles,
  BookOpen,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Trash2,
  RefreshCw,
  ExternalLink,
  Bell,
  Quote,
  Plus,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';
import ScholarAvatar from '@/components/ui/ScholarAvatar';
import ToastNotification from '@/components/ui/ToastNotification';

const TYPE_OPTIONS = [
  { value: 'ARTICLE', label: 'Ilmiy maqola (Scopus / WoS / OAK / Xalqaro)' },
  { value: 'DISSERTATION', label: 'Dissertatsiya (PhD / DSc)' },
  { value: 'AUTOREFERAT', label: 'Avtoreferat' },
  { value: 'THESIS', label: 'Konferensiya tezisi' },
  { value: 'MONOGRAPH', label: 'Monografiya' },
  { value: 'TEXTBOOK', label: 'Darslik / O‘quv qo‘llanma' },
  { value: 'PATENT', label: 'Patent / Guvohnoma' },
  { value: 'GRANT', label: 'Grant arizasi' },
];

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function NewAcademicProjectModal({ isOpen, onClose, onCreated }) {
  // Wizard step: 1 = Form, 2 = Review & Confirm, 3 = Success Screen
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState(null);

  // File Upload State
  const [noFileMode, setNoFileMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null); // { url, fileName, fileSize }
  const fileInputRef = useRef(null);

  // Form Metadata State
  const [type, setType] = useState('ARTICLE');
  const [title, setTitle] = useState('');
  const [doi, setDoi] = useState('');
  const [resolvingDoi, setResolvingDoi] = useState(false);
  const [journal, setJournal] = useState('');
  const [volume, setVolume] = useState('');
  const [issue, setIssue] = useState('');
  const [pages, setPages] = useState('');
  const [publicationDate, setPublicationDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [externalUrl, setExternalUrl] = useState('');
  const [abstract, setAbstract] = useState('');

  // Co-authors State (Platform search + External manual entry)
  const [authorQuery, setAuthorQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingAuthors, setSearchingAuthors] = useState(false);
  const [coAuthors, setCoAuthors] = useState([]); // [{ key, scholarId, userId, fullName, email, photoUrl, department, isExternal }]
  const [externalAuthorName, setExternalAuthorName] = useState('');
  const [externalAuthorEmail, setExternalAuthorEmail] = useState('');

  // References State
  const [references, setReferences] = useState([]); // [{ id, formatted, doi, title, year }]
  const [refInput, setRefInput] = useState('');
  const [resolvingRef, setResolvingRef] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  const showToast = (text, type = 'success', title = '') => {
    setToast({ text, type, title });
  };

  // Reset modal when closed
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setNoFileMode(false);
      setUploadedFile(null);
      setType('ARTICLE');
      setTitle('');
      setDoi('');
      setJournal('');
      setVolume('');
      setIssue('');
      setPages('');
      setPublicationDate(new Date().toISOString().slice(0, 10));
      setExternalUrl('');
      setAbstract('');
      setAuthorQuery('');
      setSearchResults([]);
      setCoAuthors([]);
      setExternalAuthorName('');
      setExternalAuthorEmail('');
      setReferences([]);
      setRefInput('');
      setCreatedResult(null);
    }
  }, [isOpen]);

  // Debounced scholar search
  useEffect(() => {
    if (!isOpen) return;
    const q = authorQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingAuthors(true);
      try {
        const res = await fetch(`/api/scholars/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setSearchResults(data.data);
        } else if (Array.isArray(data.scholars)) {
          setSearchResults(data.scholars);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearchingAuthors(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [authorQuery, isOpen]);

  // Upload file handler (Click or Drag & Drop)
  const uploadSelectedFile = async (file) => {
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/dashboard/publications/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Faylni yuklashda xatolik');

      setUploadedFile({
        url: data.url,
        fileName: data.fileName || file.name,
        fileSize: data.fileSize || file.size,
      });
      setNoFileMode(false);
      showToast(`${file.name} muvaffaqiyatli yuklandi!`, 'success', 'Fayl yuklandi');
    } catch (err) {
      showToast(err.message, 'error', 'Yuklash xatoligi');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadSelectedFile(file);
  };

  // CrossRef DOI Auto-fill
  const handleResolveDoi = async () => {
    const clean = doi.trim();
    if (!clean) {
      showToast('Iltimos, avval DOI raqamini kiriting', 'warning', 'DOI kiritilmagan');
      return;
    }
    setResolvingDoi(true);
    try {
      const res = await fetch('/api/academic-projects/doi-resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doi: clean }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'CrossRef bazasidan ma’lumot topilmadi');
      }
      const d = json.data;
      if (d.title) setTitle(d.title);
      if (d.journal) setJournal(d.journal);
      if (d.volume) setVolume(d.volume);
      if (d.issue) setIssue(d.issue);
      if (d.page) setPages(d.page);
      if (d.publishedDate) setPublicationDate(d.publishedDate);
      if (d.url && !externalUrl) setExternalUrl(d.url);
      if (Array.isArray(d.references) && d.references.length > 0) {
        setReferences((prev) => {
          const existing = new Set(prev.map((r) => r.formatted));
          const fresh = d.references.filter((r) => !existing.has(r.formatted));
          return [...prev, ...fresh];
        });
      }
      showToast(
        `Jurnal (${d.journal || 'CrossRef'}), soni, sahifalari${
          d.references?.length ? ` va ${d.references.length} ta adabiyot` : ''
        } avtomatik to‘ldirildi!`,
        'success',
        'CrossRef muvaffaqiyatli tortildi'
      );
    } catch (err) {
      showToast(err.message, 'error', 'CrossRef xatoligi');
    } finally {
      setResolvingDoi(false);
    }
  };

  // Add platform co-author
  const handleAddPlatformAuthor = (scholar) => {
    const exists = coAuthors.some(
      (a) => a.scholarId && a.scholarId === scholar.id
    );
    if (exists) {
      showToast(`${scholar.fullName} allaqachon ro‘yxatda`, 'info');
      return;
    }
    setCoAuthors((prev) => [
      ...prev,
      {
        key: `plat-${scholar.id}`,
        scholarId: scholar.id,
        userId: scholar.userId,
        fullName: scholar.fullName,
        email: scholar.email || '',
        photoUrl: scholar.photoUrl || null,
        department: scholar.department || '',
        isExternal: false,
      },
    ]);
    setAuthorQuery('');
    setSearchResults([]);
  };

  // Add external (off-platform) co-author
  const handleAddExternalAuthor = () => {
    const name = externalAuthorName.trim();
    if (!name) {
      showToast('Tashqi muallifning ism va familiyasini kiriting', 'warning');
      return;
    }
    setCoAuthors((prev) => [
      ...prev,
      {
        key: `ext-${Date.now()}`,
        scholarId: null,
        userId: null,
        fullName: name,
        email: externalAuthorEmail.trim(),
        isExternal: true,
      },
    ]);
    setExternalAuthorName('');
    setExternalAuthorEmail('');
  };

  const handleRemoveCoAuthor = (key) => {
    setCoAuthors((prev) => prev.filter((a) => a.key !== key));
  };

  // Add Reference (by DOI or plain text)
  const handleAddReference = async () => {
    const val = refInput.trim();
    if (!val) return;

    // If looks like a DOI (starts with 10. or contains doi.org/)
    const looksLikeDoi = /^(https?:\/\/(dx\.)?doi\.org\/)?10\.\d{4,9}\//i.test(val);
    if (looksLikeDoi) {
      setResolvingRef(true);
      try {
        const res = await fetch('/api/academic-projects/doi-resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ doi: val }),
        });
        const json = await res.json();
        if (res.ok && json.success && json.data) {
          const d = json.data;
          const plainApa = (d.citations?.apa || `${d.authorsFormatted} (${d.year}). ${d.title}. ${d.journal}`).replace(/<[^>]+>/g, '');
          setReferences((prev) => [
            ...prev,
            {
              id: `ref-${Date.now()}`,
              formatted: plainApa,
              doi: d.doi,
              title: d.title,
              year: d.year,
            },
          ]);
          setRefInput('');
          showToast('DOI orqali adabiyot iqtibosi qo‘shildi!', 'success');
          return;
        }
      } catch {
        // fallback to plain text
      } finally {
        setResolvingRef(false);
      }
    }

    setReferences((prev) => [
      ...prev,
      {
        id: `ref-${Date.now()}`,
        formatted: val,
        doi: '',
        title: val,
        year: '',
      },
    ]);
    setRefInput('');
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Maqola / loyiha sarlavhasini kiriting', 'warning', 'Sarlavha majburiy');
      return;
    }
    setStep(2);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/academic-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          type,
          doi: doi.trim(),
          url: externalUrl.trim(),
          journalOrPublisher: journal.trim(),
          targetJournal: journal.trim(),
          volume: volume.trim(),
          issue: issue.trim(),
          pages: pages.trim(),
          publicationDate,
          abstract: abstract.trim(),
          fileUrl: uploadedFile?.url || '',
          fileName: uploadedFile?.fileName || '',
          fileSize: uploadedFile?.fileSize || null,
          coAuthors,
          referencesList: references,
          autoAddPublication: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Loyihani saqlashda xatolik yuz berdi');
      }

      setCreatedResult(data);
      setStep(3);
      if (onCreated) onCreated(data.data);
    } catch (err) {
      showToast(err.message, 'error', 'Xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const platformCoAuthors = coAuthors.filter((c) => !c.isExternal);
  const externalCoAuthors = coAuthors.filter((c) => c.isExternal);

  return (
    <>
      <ToastNotification toast={toast} onClose={() => setToast(null)} duration={3000} />

      <AnimatePresence>
        <div className="fixed inset-0 z-[100] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="fixed inset-0" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto"
          >
            {/* Header + Stepper */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                  {step === 1 && 'Yangi Ilmiy Loyiha va Nashr Qo‘shish'}
                  {step === 2 && 'Ma’lumotlarni Tekshirish va Tasdiqlash'}
                  {step === 3 && 'Muvaffaqiyatli Tasdiqlandi!'}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  {[
                    { n: 1, label: '1. Fayl & Ma’lumot' },
                    { n: 2, label: '2. Tasdiqlash' },
                    { n: 3, label: '3. Tayyor' },
                  ].map((s) => (
                    <span
                      key={s.n}
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                        step === s.n
                          ? 'bg-blue-600 text-white'
                          : step > s.n
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* STEP 1: UPLOAD & FORM */}
              {step === 1 && (
                <form id="new-project-form" onSubmit={handleProceedToReview} className="space-y-5">
                  {/* 1. Upload Box (matching uploaded Drag & Drop UI) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Maqola / Loyiha fayli (PDF, DOC, DOCX)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNoFileMode(!noFileMode);
                          if (!noFileMode) setUploadedFile(null);
                        }}
                        className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {noFileMode
                          ? '+ Fayl yuklash oynasini ochish'
                          : 'PDF faylsiz davom etish (faqat metama’lumotlar)'}
                      </button>
                    </div>

                    {!noFileMode ? (
                      uploadedFile ? (
                        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {uploadedFile.fileName}
                              </p>
                              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                                Yuklandi • {formatBytes(uploadedFile.fileSize)}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUploadedFile(null)}
                            className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="Faylni olib tashlash"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-center space-y-3">
                          <div className="space-y-0.5">
                            <div className="inline-flex items-center gap-2 text-slate-800 dark:text-white font-extrabold text-base">
                              <CloudUpload className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                              <span>Faylni yuklang</span>
                            </div>
                            <p className="text-xs text-slate-400">
                              Fayl formati: PDF, DOC, DOCX (20 MB gacha)
                            </p>
                          </div>

                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={(e) => uploadSelectedFile(e.target.files?.[0])}
                            className="hidden"
                          />

                          <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            className={`rounded-2xl border-2 border-dashed px-6 py-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
                              isDragging
                                ? 'border-blue-500 bg-blue-50/90 dark:bg-blue-950/40 scale-[1.01]'
                                : 'border-slate-300/90 dark:border-slate-700 bg-[#EEF4FF]/70 dark:bg-slate-800/50 hover:border-blue-400 hover:bg-[#E7F0FF]'
                            }`}
                          >
                            {uploadingFile ? (
                              <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
                            ) : (
                              <FolderOpen className="w-11 h-11 text-blue-500 fill-blue-500/20" />
                            )}
                            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-300">
                              {uploadingFile
                                ? 'Fayl yuklanmoqda...'
                                : 'Faylni shu yerga tashlang (Drag & Drop) yoki tanlang'}
                            </p>
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-xs text-blue-800 dark:text-blue-200 flex items-center gap-2.5">
                        <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>
                          <strong>Faqat metama’lumotlar rejimi:</strong> PDF fayl yuklamasdan sarlavha, DOI va tashqi havola orqali maqolani qo‘shishingiz mumkin.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 2. DOI (Ixtiyoriy) + CrossRef Auto-Fill */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      DOI raqami (Ixtiyoriy — CrossRef’dan avtomatik to‘ldirish)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={doi}
                        onChange={(e) => setDoi(e.target.value)}
                        placeholder="Masalan: 10.1016/j.compedu.2024.105012"
                        className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleResolveDoi}
                        disabled={resolvingDoi}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F294A] hover:bg-blue-900 text-white shadow-xs transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${resolvingDoi ? 'animate-spin' : ''}`} />
                        <span>{resolvingDoi ? 'Tortilmoqda...' : 'CrossRef’dan tortish'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Title & Project Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Sarlavha (Title) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Maqola yoki ilmiy loyiha sarlavhasini kiriting..."
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Nashr / Loyiha turi
                      </label>
                      <CustomSelect
                        value={type}
                        onChange={setType}
                        options={TYPE_OPTIONS}
                        placeholder="Turini tanlang..."
                      />
                    </div>
                  </div>

                  {/* 4. Journal, Volume, Issue, Pages & Publication Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Jurnal / Nashriyot nomi
                      </label>
                      <input
                        type="text"
                        value={journal}
                        onChange={(e) => setJournal(e.target.value)}
                        placeholder="Masalan: IEEE Access, Elsevier, OAK..."
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Nashr sanasi
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={publicationDate}
                          onChange={(e) => setPublicationDate(e.target.value)}
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Jild (Volume)
                      </label>
                      <input
                        type="text"
                        value={volume}
                        onChange={(e) => setVolume(e.target.value)}
                        placeholder="Masalan: 12"
                        className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Soni (Issue)
                      </label>
                      <input
                        type="text"
                        value={issue}
                        onChange={(e) => setIssue(e.target.value)}
                        placeholder="Masalan: 4"
                        className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Sahifalar (Pages)
                      </label>
                      <input
                        type="text"
                        value={pages}
                        onChange={(e) => setPages(e.target.value)}
                        placeholder="112-128"
                        className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* External Link (URL) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Maqola havolasi / URL (Ixtiyoriy)
                    </label>
                    <div className="relative">
                      <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="url"
                        value={externalUrl}
                        onChange={(e) => setExternalUrl(e.target.value)}
                        placeholder="https://doi.org/... yoki jurnal sahifasi havolasi"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* 5. Co-Authors (Search Platform Scholars + Add External Authors) */}
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/30 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Hammualliflar (Co-Authors)</span>
                      </label>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Platforma olimlariga avtomatik bildirishnoma boradi
                      </span>
                    </div>

                    {/* Live Search Platform Scholars */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={authorQuery}
                        onChange={(e) => setAuthorQuery(e.target.value)}
                        placeholder="Platformadagi olimni ism, familiya yoki kafedra bo‘yicha qidiring..."
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />

                      {/* Search Dropdown */}
                      {(searchResults.length > 0 || searchingAuthors) && authorQuery.trim().length >= 2 && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-1.5 max-h-52 overflow-y-auto space-y-0.5">
                          {searchingAuthors ? (
                            <div className="p-3 text-center text-xs text-slate-400">Qidirilmoqda...</div>
                          ) : (
                            searchResults.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => handleAddPlatformAuthor(s)}
                                className="w-full p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <ScholarAvatar
                                    fullName={s.fullName}
                                    photoUrl={s.photoUrl}
                                    size="sm"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      {s.fullName}
                                    </p>
                                    <p className="text-[11px] text-slate-500 truncate">
                                      {s.department || s.email}
                                    </p>
                                  </div>
                                </div>
                                <span className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[11px] font-bold shrink-0">
                                  + Qo‘shish
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    {/* External Off-Platform Co-Author Input */}
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                        Platformadan tashqari hammuallif bo‘lsa (ixtiyoriy):
                      </span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={externalAuthorName}
                          onChange={(e) => setExternalAuthorName(e.target.value)}
                          placeholder="Ism Familiya (masalan: John Smith)"
                          className="flex-1 px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="email"
                          value={externalAuthorEmail}
                          onChange={(e) => setExternalAuthorEmail(e.target.value)}
                          placeholder="Email (ixtiyoriy)"
                          className="sm:w-44 px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddExternalAuthor}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition-colors shrink-0 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Qo‘shish</span>
                        </button>
                      </div>
                    </div>

                    {/* Added Co-Authors Pills */}
                    {coAuthors.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {coAuthors.map((ca) => (
                          <span
                            key={ca.key}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                              ca.isExternal
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                            }`}
                          >
                            <span>{ca.fullName}</span>
                            <span className="text-[10px] opacity-75">
                              ({ca.isExternal ? 'Tashqi' : 'TIU'})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCoAuthor(ca.key)}
                              className="w-4 h-4 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 6. References (Adabiyotlar ro'yxati va iqtiboslar) */}
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Quote className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Adabiyotlar ro‘yxati (References / Iqtiboslar)</span>
                      </label>
                      {references.length > 0 && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                          {references.length} ta manba
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={refInput}
                        onChange={(e) => setRefInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddReference();
                          }
                        }}
                        placeholder="Manba matni yoki DOI raqamini kiriting (masalan: 10.1109/...)"
                        className="flex-1 px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddReference}
                        disabled={resolvingRef}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        {resolvingRef ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        <span>Bog‘lash</span>
                      </button>
                    </div>

                    {references.length > 0 && (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {references.map((r, idx) => (
                          <div
                            key={r.id || idx}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-300"
                          >
                            <span className="leading-snug">
                              <strong className="text-indigo-600 dark:text-indigo-400">
                                [{idx + 1}]
                              </strong>{' '}
                              {r.formatted}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setReferences((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </form>
              )}

              {/* STEP 2: REVIEW & CONFIRM */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-900 dark:text-blue-200 space-y-0.5">
                      <p className="font-bold">Tasdiqlashdan oldin ma’lumotlarni tekshiring</p>
                      <p className="opacity-85">
                        Tasdiqlash tugmasini bosganingizdan so‘ng maqola sizning olim kartangizda va shaxsiy kabinetingizda avtomatik paydo bo‘ladi.
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 space-y-3.5 text-sm">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                        Sarlavha
                      </span>
                      <p className="font-bold text-slate-900 dark:text-white mt-0.5">{title}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-400 font-semibold block">Fayl holati</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {uploadedFile
                            ? `📄 ${uploadedFile.fileName}`
                            : 'Faqat metama’lumotlar (PDF faylsiz)'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold block">Nashr sanasi</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {publicationDate || 'Ko‘rsatilmagan'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold block">Jurnal / Nashriyot</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {journal || 'TIU Ilmiy Nashr'}
                          {(volume || issue || pages) &&
                            ` (${[
                              volume && `Vol. ${volume}`,
                              issue && `No. ${issue}`,
                              pages && `pp. ${pages}`,
                            ]
                              .filter(Boolean)
                              .join(', ')})`}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold block">DOI / Havola</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400 break-all">
                          {doi || externalUrl || 'Kiritilmagan'}
                        </span>
                      </div>
                    </div>

                    {/* Co-authors summary */}
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs space-y-2">
                      <span className="text-slate-400 font-semibold block">
                        Hammualliflar ({coAuthors.length} nafar)
                      </span>
                      {coAuthors.length === 0 ? (
                        <p className="text-slate-500 italic">Yakka mualliflik</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {coAuthors.map((ca) => (
                            <span
                              key={ca.key}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                ca.isExternal
                                  ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  : 'bg-blue-100/80 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                              }`}
                            >
                              {ca.fullName} {ca.isExternal ? '(Tashqi)' : '(TIU • Bildirishnoma boradi)'}
                            </span>
                          ))}
                        </div>
                      )}
                      {platformCoAuthors.length > 0 && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 rounded-xl border border-amber-200/70 dark:border-amber-800/60">
                          <Bell className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {platformCoAuthors.length} nafar platforma hammuallifiga bildirishnoma yuboriladi. Maqola ular tasdiqlaganidan keyingina ularning profilida ko‘rinadi.
                          </span>
                        </p>
                      )}
                    </div>

                    {/* References summary */}
                    {references.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                        <span className="text-slate-400 font-semibold block">
                          Bog‘langan adabiyotlar (References)
                        </span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {references.length} ta ilmiy manba va iqtibos biriktirilgan
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: SUCCESS CONFIRMATION SCREEN */}
              {step === 3 && createdResult && (
                <div className="py-6 text-center space-y-5">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20"
                  >
                    <CheckCircle2 className="w-9 h-9" />
                  </motion.div>

                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Maqola va Loyiha Muvaffaqiyatli Qo‘shildi!
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>«{title}»</strong> avtomatik ravishda sizning olim kartangizga va shaxsiy kabinetingizga joylashtirildi.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                    <span>Loyiha kodi:</span>
                    <span className="text-blue-600 dark:text-blue-400">
                      {createdResult.data?.code}
                    </span>
                  </div>

                  {createdResult.notifiedCoAuthorsCount > 0 && (
                    <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200 flex items-center justify-center gap-2">
                      <Bell className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>
                        <strong>{createdResult.notifiedCoAuthorsCount} nafar</strong> hammuallifga tasdiqlash bildirishnomasi yuborildi.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    {createdResult.scholarId && (
                      <Link
                        href={`/scholars/${createdResult.scholarId}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F294A] hover:bg-blue-900 text-white shadow-md transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Olim kartamda ko‘rish</span>
                      </Link>
                    )}
                    <Link
                      href="/dashboard/publications"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Nashrlarim kabineti</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3">
              {step === 1 && (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    form="new-project-form"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer"
                  >
                    <span>Tasdiqlashga o‘tish</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Orqaga qaytish</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{submitting ? 'Saqlanmoqda...' : 'Tasdiqlash va Qo‘shish'}</span>
                  </button>
                </>
              )}

              {step === 3 && (
                <div className="w-full flex justify-center">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white shadow-sm transition-colors cursor-pointer"
                  >
                    Yopish va ro‘yxatga qaytish
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </>
  );
}
