'use client';

import { useState, useEffect, useMemo, startTransition } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  BookOpen,
  Briefcase,
  GraduationCap,
  Award,
  Share2,
  Check,
  Building2,
  FileText,
  Sparkles,
  Search,
  Copy,
  Globe,
  MapPin,
  Calendar,
  Languages,
  Users,
  FlaskConical,
  Plane,
  Trophy,
  Camera,
  X,
  ChevronDown,
  ChevronUp,
  Layers,
  Star,
  User,
  Cpu,
  Printer,
  Download,
  Newspaper,
  BookMarked,
  Code2,
  RotateCcw,
} from 'lucide-react';
import { INTEREST_TRANSLATIONS } from '@/lib/interests';
import ScholarAvatar from '@/components/ui/ScholarAvatar';
import SocialLinkIcon, { detectSocialPlatform } from '@/components/ui/SocialLinkIcon';
import CustomSelect from '@/components/ui/CustomSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import { parseAcademicDossier } from '@/lib/academicDossier';

const LABELS = {
  uz: {
    back: 'Olimlar katalogiga qaytish',
    share: 'Profilni ulashish',
    copied: 'Nusxalandi!',
    notFound: 'Olim profili topilmadi.',
    loading: 'Profil yuklanmoqda...',
    bioTitle: 'Olim haqida',
    interestsTitle: 'Ilmiy qiziqishlar',
    languagesTitle: 'Tillar',
    readMore: 'To‘liq o‘qish',
    showLess: 'Qisqartirish',
    moreTags: 'yana',
    tabs: {
      overview: 'Asosiy ma’lumotlar',
      biography: 'Olim haqida',
      research: 'Tadqiqotlar',
      publications: 'Nashrlar',
      teaching: 'O‘qitish',
      activities: 'Faoliyat',
      cv: 'CV',
    },
    sections: {
      aboutSelf: 'O‘zi haqida',
      fullBioBtn: 'To‘liq biografiya',
      researchInterests: 'Tadqiqot qiziqishlari',
      highlightedPositions: 'Asosiy lavozimlar va yutuqlar (Highlight)',
      allPositionsBtn: 'Barcha lavozimlar',
      recentNews: 'So‘nggi yangiliklar',
      allNewsBtn: 'Barcha yangiliklar',
      selectedPubs: 'Tanlangan nashrlar',
      allPubsBtn: 'Barcha nashrlar',
      scientificBio: 'Ilmiy biografiya',
      skills: 'Ko‘nikmalar',
      education: 'Ta’limi',
      positions: 'Lavozimlari',
      experience: 'Ilmiy tajribasi',
      service: 'Ilmiy jamoatchilik faoliyati',
      visits: 'Ilmiy tashriflar',
      languages: 'Tillar',
      researchOverview: 'Tadqiqotlar: Umumiy ma’lumot',
      researchDirections: 'Joriy tadqiqot yo‘nalishlari',
      collaborations: 'Xalqaro hamkorlik',
      teachingCourses: 'O‘qitadigan fanlar va kurslar',
      syllabus: 'O‘quv dasturi (Syllabus)',
      textbooks: 'Tavsiya etilgan adabiyotlar',
      supervisionCallout: 'Ilmiy rahbarlik imkoniyatlari',
      printCv: 'Chop etish / PDF',
      downloadCv: 'CV yuklab olish (PDF)',
    },
    pubSearchPh: 'Nashr nomi, jurnal yoki DOI bo‘yicha qidirish...',
    allYears: 'Barcha yillar',
    allTypes: 'Barcha turlar',
    allTopics: 'Barcha mavzular',
    selectedOnly: 'Faqat tanlanganlar',
    resetFilters: 'Tozalash',
    noPubs: 'Tanlangan filtrlar bo‘yicha nashrlar topilmadi.',
    copyDoi: 'DOI nusxalash',
    copyBibtex: 'BibTeX nusxalash',
    showBibtex: 'BibTeX ko‘rish',
    hideBibtex: 'BibTeX yopish',
    viewPub: 'Batafsil',
    activityFilters: {
      ALL: 'Barchasi',
      news: 'Yangiliklar',
      projects: 'Loyihalar',
      trips: 'Safarlar',
      conferences: 'Ma’ruza va konferensiyalar',
      awards: 'Mukofotlar',
      gallery: 'Lavhalar',
      supervisions: 'Shogirdlar',
    },
    emptyOverview: 'Hozircha asosiy ma’lumotlar kiritilmagan.',
    emptyResearch: 'Hozircha tadqiqotlar va xalqaro hamkorlik ma’lumotlari kiritilmagan.',
    emptyTeaching: 'Hozircha o‘qitadigan fanlar haqida ma’lumot kiritilmagan.',
    emptyActivities: 'Hozircha faoliyat ma’lumotlari kiritilmagan.',
  },
  ru: {
    back: 'Вернуться в каталог учёных',
    share: 'Поделиться',
    copied: 'Скопировано!',
    notFound: 'Профиль учёного не найден.',
    loading: 'Загрузка профиля...',
    bioTitle: 'Об учёном',
    interestsTitle: 'Научные интересы',
    languagesTitle: 'Языки',
    readMore: 'Читать полностью',
    showLess: 'Свернуть',
    moreTags: 'ещё',
    tabs: {
      overview: 'Основная информация',
      biography: 'Об учёном',
      research: 'Исследования',
      publications: 'Публикации',
      teaching: 'Преподавание',
      activities: 'Деятельность',
      cv: 'CV',
    },
    sections: {
      aboutSelf: 'О себе',
      fullBioBtn: 'Полная биография',
      researchInterests: 'Научные интересы',
      highlightedPositions: 'Ключевые должности и достижения',
      allPositionsBtn: 'Все должности',
      recentNews: 'Последние новости',
      allNewsBtn: 'Все новости',
      selectedPubs: 'Избранные публикации',
      allPubsBtn: 'Все публикации',
      scientificBio: 'Научная биография',
      skills: 'Навыки и компетенции',
      education: 'Образование',
      positions: 'Должности',
      experience: 'Научный опыт',
      service: 'Научно-общественная деятельность',
      visits: 'Научные визиты',
      languages: 'Языки',
      researchOverview: 'Общая информация об исследованиях',
      researchDirections: 'Текущие направления исследований',
      collaborations: 'Международное сотрудничество',
      teachingCourses: 'Преподаваемые курсы',
      syllabus: 'Программа курса (Syllabus)',
      textbooks: 'Рекомендуемая литература',
      supervisionCallout: 'Научное руководство',
      printCv: 'Печать / PDF',
      downloadCv: 'Скачать CV (PDF)',
    },
    pubSearchPh: 'Поиск по названию, журналу или DOI...',
    allYears: 'Все годы',
    allTypes: 'Все типы',
    allTopics: 'Все темы',
    selectedOnly: 'Только избранные',
    resetFilters: 'Сбросить',
    noPubs: 'Публикации по выбранным фильтрам не найдены.',
    copyDoi: 'Копировать DOI',
    copyBibtex: 'Копировать BibTeX',
    showBibtex: 'Показать BibTeX',
    hideBibtex: 'Скрыть BibTeX',
    viewPub: 'Подробнее',
    activityFilters: {
      ALL: 'Все',
      news: 'Новости',
      projects: 'Проекты',
      trips: 'Поездки',
      conferences: 'Доклады и конференции',
      awards: 'Награды',
      gallery: 'Фотогалерея',
      supervisions: 'Ученики',
    },
    emptyOverview: 'Подробная информация ещё не добавлена.',
    emptyResearch: 'Информация об исследованиях и сотрудничестве пока не добавлена.',
    emptyTeaching: 'Информация о преподаваемых курсах пока не добавлена.',
    emptyActivities: 'Записи о деятельности пока не добавлены.',
  },
  en: {
    back: 'Back to Scholars Directory',
    share: 'Share Profile',
    copied: 'Copied!',
    notFound: 'Scholar profile not found.',
    loading: 'Loading profile...',
    bioTitle: 'About',
    interestsTitle: 'Research Interests',
    languagesTitle: 'Languages',
    readMore: 'Read more',
    showLess: 'Show less',
    moreTags: 'more',
    tabs: {
      overview: 'Overview',
      biography: 'Biography',
      research: 'Research',
      publications: 'Publications',
      teaching: 'Teaching',
      activities: 'Activities',
      cv: 'CV',
    },
    sections: {
      aboutSelf: 'About',
      fullBioBtn: 'Read full biography',
      researchInterests: 'Research Interests',
      highlightedPositions: 'Highlights & Key Positions',
      allPositionsBtn: 'View all positions',
      recentNews: 'Recent News',
      allNewsBtn: 'All news',
      selectedPubs: 'Selected Publications',
      allPubsBtn: 'All publications',
      scientificBio: 'Scientific Biography',
      skills: 'Skills & Expertise',
      education: 'Education',
      positions: 'Positions & Career',
      experience: 'Research Experience',
      service: 'Academic & Editorial Service',
      visits: 'Academic Visits',
      languages: 'Languages',
      researchOverview: 'Research Overview',
      researchDirections: 'Current Research Directions',
      collaborations: 'International Collaborations',
      teachingCourses: 'Courses & Teaching',
      syllabus: 'Syllabus',
      textbooks: 'Recommended Textbooks',
      supervisionCallout: 'Research Supervision Opportunities',
      printCv: 'Print / Save PDF',
      downloadCv: 'Download CV (PDF)',
    },
    pubSearchPh: 'Search by title, journal, or DOI...',
    allYears: 'All Years',
    allTypes: 'All Types',
    allTopics: 'All Topics',
    selectedOnly: 'Selected only',
    resetFilters: 'Reset',
    noPubs: 'No publications match the selected filters.',
    copyDoi: 'Copy DOI',
    copyBibtex: 'Copy BibTeX',
    showBibtex: 'BibTeX',
    hideBibtex: 'Hide BibTeX',
    viewPub: 'Details',
    activityFilters: {
      ALL: 'All',
      news: 'News',
      projects: 'Projects',
      trips: 'Trips',
      conferences: 'Talks & Conferences',
      awards: 'Awards',
      gallery: 'Photos',
      supervisions: 'Students',
    },
    emptyOverview: 'Overview details have not been added yet.',
    emptyResearch: 'Research overview and collaborations have not been added yet.',
    emptyTeaching: 'Teaching courses have not been added yet.',
    emptyActivities: 'No activity records added yet.',
  },
};

function getCookieLocale() {
  if (typeof document === 'undefined') return 'uz';
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : 'uz';
}

function getPureFullName(rawName = '') {
  return rawName
    .replace(/^(Prof\.|Professor|Dr\.|Dots\.|Dotsent|PhD|DSc)\s+/gi, '')
    .replace(/^(Prof\.|Professor|Dr\.|Dots\.|Dotsent)\s+/gi, '')
    .trim();
}

function cleanPubTitle(rawTitle = '') {
  return rawTitle
    .replace(
      /^(OAK Journal|OAK|Web of Science|Scopus\s*Q[1-4]|Scopus|Patent|Monograph|Textbook|Local Journal|International Journal|Conference)\s*:\s*/i,
      ''
    )
    .trim();
}

function buildBibtex(pub, authorName) {
  const cleanTitle = cleanPubTitle(pub.title);
  const key = `${(authorName.split(/\s+/).pop() || 'tiu').toLowerCase().replace(/[^a-z0-9]/g, '')}${pub.year || ''}`;
  const entryType =
    pub.type === 'CONFERENCE' ? 'inproceedings' : pub.type === 'MONOGRAPH' ? 'book' : 'article';
  return `@${entryType}{${key},\n  title={${cleanTitle}},\n  author={${authorName}},\n  journal={${pub.journalOrPublisher || 'TIU'}},\n  year={${pub.year || ''}}${pub.doi ? `,\n  doi={${pub.doi}}` : ''}\n}`;
}

export default function ScholarProfilePage() {
  const { id } = useParams();
  const [locale, setLocale] = useState('uz');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview | research | publications | activities
  const [activityFilter, setActivityFilter] = useState('ALL');
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState(null);

  // Left card expandables (handles long bio & many tags cleanly)
  const [bioExpanded, setBioExpanded] = useState(false);
  const [tagsExpanded, setTagsExpanded] = useState(false);

  // Publication filters
  const [pubSearch, setPubSearch] = useState('');
  const [pubYear, setPubYear] = useState('ALL');
  const [pubType, setPubType] = useState('ALL');
  const [pubTopic, setPubTopic] = useState('ALL');
  const [pubSelectedOnly, setPubSelectedOnly] = useState(false);
  const [openBibtexIds, setOpenBibtexIds] = useState({});

  const toggleBibtex = (pubId) => {
    setOpenBibtexIds((prev) => ({ ...prev, [pubId]: !prev[pubId] }));
  };

  // Image Lightbox state
  const [lightboxImg, setLightboxImg] = useState(null); // { url, caption }

  const showToast = (text, type = 'success', title = '') => {
    setToast({ text, type, title });
  };

  useEffect(() => {
    const updateLocale = () => setLocale(getCookieLocale());
    updateLocale();
    const interval = setInterval(updateLocale, 400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch(`/api/scholars/${id}`);
        if (res.ok) {
          const json = await res.json();
          startTransition(() => setData(json));
        }
      } catch (err) {
        console.error(err);
      } finally {
        startTransition(() => setLoading(false));
      }
    }
    if (id) fetchProfile();
  }, [id]);

  const L = LABELS[locale] || LABELS.uz;

  const getLocalizedName = (item) => {
    if (!item) return '';
    if (locale === 'ru') return item.nameRu || item.nameUz || item.nameEn;
    if (locale === 'en') return item.nameEn || item.nameUz || item.nameRu;
    return item.nameUz || item.nameEn || item.nameRu;
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Profil havolasi nusxalandi!', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const handleCopyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} nusxalandi!`, 'success');
    } catch {
      showToast('Nusxalashda xatolik', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-slate-500 dark:text-slate-400">
        {L.loading}
      </div>
    );
  }

  if (!data || !data.scholar) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-4">
        <p className="text-slate-500 dark:text-slate-400">{L.notFound}</p>
        <Link
          href="/scholars"
          className="inline-flex items-center gap-2 text-blue-600 dark:text-sky-400 font-semibold hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> {L.back}
        </Link>
      </div>
    );
  }

  const s = data.scholar;
  const pureName = getPureFullName(s.fullName);
  const dossier = parseAcademicDossier(s.academicDossier);
  const degreeLabel =
    String(s.academicDegree || '').toUpperCase() === 'DSC'
      ? 'DSc'
      : String(s.academicDegree || '').toUpperCase() === 'PHD'
      ? 'PhD'
      : '';

  const positionText =
    locale === 'ru'
      ? s.positionRu || s.positionUz
      : locale === 'en'
      ? s.positionEn || s.positionUz
      : s.positionUz;

  // Hero Bio (prefer dossier.heroBio -> fallback to s.bioUz/Ru/En)
  const heroBio =
    (locale === 'ru'
      ? dossier.heroBio.ru || dossier.heroBio.uz || s.bioRu || s.bioUz
      : locale === 'en'
      ? dossier.heroBio.en || dossier.heroBio.uz || s.bioEn || s.bioUz
      : dossier.heroBio.uz || s.bioUz || s.bioEn) || '';
  const isLongBio = heroBio.length > 260;

  let interests = [];
  try {
    const parsed = JSON.parse(s.researchInterests || '[]');
    if (Array.isArray(parsed)) interests = parsed.filter(Boolean);
  } catch {
    interests = [];
  }
  const visibleInterests = tagsExpanded ? interests : interests.slice(0, 6);
  const hiddenInterestCount = Math.max(0, interests.length - 6);

  // Publications filters
  const years = Array.from(new Set((s.publications || []).map((p) => p.year).filter(Boolean))).sort(
    (a, b) => b - a
  );
  const types = Array.from(new Set((s.publications || []).map((p) => p.type).filter(Boolean)));

  const yearOptions = [
    { value: 'ALL', label: L.allYears },
    ...years.map((y) => ({ value: String(y), label: String(y) })),
  ];
  const typeOptions = [
    { value: 'ALL', label: L.allTypes },
    ...types.map((t) => ({ value: t, label: t.replace(/_/g, ' ') })),
  ];
  const topicOptions = [
    { value: 'ALL', label: L.allTopics },
    ...interests.map((tag) => ({
      value: tag,
      label: INTEREST_TRANSLATIONS[tag]?.[locale] || tag,
    })),
  ];

  const explicitSelectedSet = new Set(dossier.selectedPublicationIds || []);
  const allPubs = s.publications || [];
  const selectedPublications =
    explicitSelectedSet.size > 0
      ? allPubs.filter((p) => explicitSelectedSet.has(p.id))
      : allPubs
          .filter((p) => p.type === 'SCOPUS' || p.type === 'WOS' || p.quartile === 'Q1' || p.quartile === 'Q2')
          .slice(0, 5);
  const fallbackSelectedPubs =
    selectedPublications.length > 0 ? selectedPublications : allPubs.slice(0, 5);
  const selectedPubIdSet = new Set(fallbackSelectedPubs.map((p) => p.id));

  const pubSummary = {
    total: allPubs.length,
    journal: allPubs.filter((p) =>
      ['SCOPUS', 'WOS', 'OAK', 'INTERNATIONAL_JOURNAL', 'LOCAL_JOURNAL', 'ARTICLE'].includes(p.type)
    ).length,
    conference: allPubs.filter((p) => p.type === 'CONFERENCE').length,
    monograph: allPubs.filter((p) => ['MONOGRAPH', 'TEXTBOOK', 'BOOK_CHAPTER'].includes(p.type)).length,
    patent: allPubs.filter((p) => ['PATENT', 'SOFTWARE_CERTIFICATE'].includes(p.type)).length,
  };

  const filteredPubs = allPubs.filter((p) => {
    if (pubSelectedOnly && !selectedPubIdSet.has(p.id)) return false;
    if (pubYear !== 'ALL' && String(p.year) !== pubYear) return false;
    if (pubType !== 'ALL' && p.type !== pubType) return false;
    if (pubTopic !== 'ALL') {
      const needle = pubTopic.toLowerCase();
      const hay = `${p.title || ''} ${p.journalOrPublisher || ''}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (pubSearch.trim()) {
      const q = pubSearch.trim().toLowerCase();
      const hay = `${p.title || ''} ${p.journalOrPublisher || ''} ${p.doi || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const groupedPubsByYear = filteredPubs.reduce((acc, pub) => {
    const yr = String(pub.year || 'Boshqa');
    if (!acc[yr]) acc[yr] = [];
    acc[yr].push(pub);
    return acc;
  }, {});
  const sortedPubYears = Object.keys(groupedPubsByYear).sort((a, b) => Number(b) - Number(a));

  // Combine grantProjects + dossier.activities.projects
  const allProjects = [
    ...(dossier.activities.projects || []),
    ...(s.grantProjects || []).map((g) => ({
      id: `grant-${g.id}`,
      title: g.title,
      role: g.role,
      funder: g.fundingSource,
      period: `${g.startYear} – ${g.endYear || 'Hozirgacha'}`,
      description: '',
      images: [],
    })),
  ];

  const allNews = dossier.news || [];
  const allTrips = dossier.activities.trips || [];
  const allConferences = dossier.activities.conferences || [];
  const allAwards = dossier.activities.awards || [];
  const allGallery = dossier.activities.gallery || [];
  const allSupervisions = s.supervisions || [];

  const totalActivitiesCount =
    allNews.length +
    allProjects.length +
    allTrips.length +
    allConferences.length +
    allAwards.length +
    allGallery.length +
    allSupervisions.length;

  const aboutSelfText =
    (locale === 'ru'
      ? dossier.aboutSelf?.ru || dossier.aboutSelf?.uz || dossier.aboutSelf?.en
      : locale === 'en'
      ? dossier.aboutSelf?.en || dossier.aboutSelf?.uz || dossier.aboutSelf?.ru
      : dossier.aboutSelf?.uz || dossier.aboutSelf?.en || dossier.aboutSelf?.ru) ||
    heroBio ||
    '';

  const scientificBioText =
    (locale === 'ru'
      ? dossier.scientificBio?.ru || dossier.scientificBio?.uz || dossier.scientificBio?.en
      : locale === 'en'
      ? dossier.scientificBio?.en || dossier.scientificBio?.uz || dossier.scientificBio?.ru
      : dossier.scientificBio?.uz || dossier.scientificBio?.en || dossier.scientificBio?.ru) ||
    heroBio ||
    '';

  const mergedInterests = Array.from(
    new Set([
      ...(dossier.researchInterests || []),
      ...interests,
    ].filter(Boolean))
  );

  const explicitHighlights = (dossier.positions || []).filter((p) => p.isHighlight);
  const highlightedPositions =
    explicitHighlights.length > 0
      ? explicitHighlights
      : (dossier.positions || []).slice(0, 3);

  const hasOverviewData =
    Boolean(aboutSelfText) ||
    mergedInterests.length > 0 ||
    highlightedPositions.length > 0 ||
    (dossier.highlights || []).length > 0 ||
    allNews.length > 0 ||
    fallbackSelectedPubs.length > 0;

  const hasBiographyData =
    Boolean(scientificBioText) ||
    dossier.education.length > 0 ||
    Boolean(s.educationUz || s.educationRu || s.educationEn) ||
    dossier.positions.length > 0 ||
    (dossier.skills || []).length > 0 ||
    (dossier.languages || []).length > 0 ||
    dossier.researchExperience.length > 0 ||
    dossier.academicService.length > 0 ||
    dossier.academicVisits.length > 0;

  const hasResearchData =
    Boolean(dossier.researchOverview.text) ||
    dossier.researchOverview.images.length > 0 ||
    (dossier.researchDirections || []).length > 0 ||
    dossier.internationalCollaborations.length > 0;

  // Render clickable thumbnail grid for any item's images
  const renderImageGrid = (images = []) => {
    if (!Array.isArray(images) || images.length === 0) return null;
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2.5">
        {images.map((img, idx) => {
          const url = typeof img === 'string' ? img : img?.url;
          const caption = typeof img === 'object' ? img?.caption || '' : '';
          if (!url) return null;
          return (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setLightboxImg({ url, caption })}
              className="group relative rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 aspect-[4/3] cursor-pointer text-left"
            >
              <img
                src={url}
                alt={caption || 'Lavha'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent px-2.5 py-1.5 text-[11px] text-white font-medium truncate">
                  {caption}
                </div>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  // Social links list (Mail, LinkedIn, GitHub, Telegram, Website, Custom)
  const extraSocials = s.socialLinks || {};
  const allSocialUrls = Array.from(
    new Set(
      [
        s.publicEmail,
        s.linkedinUrl || extraSocials.linkedin,
        extraSocials.github,
        s.telegramUrl || extraSocials.telegram,
        extraSocials.website,
        ...(Array.isArray(extraSocials.custom) ? extraSocials.custom.map((c) => c?.url) : []),
      ].filter(Boolean)
    )
  );

  return (
    <>
      <ToastNotification toast={toast} onClose={() => setToast(null)} duration={3000} />

      {/* Fullscreen Image Lightbox */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[200] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full flex flex-col items-center gap-3"
          >
            <img
              src={lightboxImg.url}
              alt={lightboxImg.caption || 'Rasm'}
              className="max-h-[82vh] w-auto rounded-2xl shadow-2xl object-contain"
            />
            {lightboxImg.caption && (
              <p className="text-sm text-white/90 font-medium text-center max-w-2xl">
                {lightboxImg.caption}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/scholars"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0F294A] dark:hover:text-white transition-all shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            {L.back}
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 transition-all shadow-2xs cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-600">{L.copied}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>{L.share}</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT STICKY ACADEMIC PROFILE CARD */}
          <aside className="lg:sticky lg:top-24 min-h-[540px] lg:min-h-[600px] bg-[#EEF2F7] dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-white/80 dark:border-slate-800/80 shadow-[8px_8px_18px_rgba(163,177,198,0.45),-8px_-8px_18px_rgba(255,255,255,0.9)] dark:shadow-[8px_8px_18px_rgba(0,0,0,0.55),-6px_-6px_14px_rgba(30,41,59,0.45)] flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Circular Avatar (No badges underneath) */}
              <div className="flex flex-col items-center text-center space-y-3">
                <ScholarAvatar
                  photoUrl={s.photoUrl}
                  fullName={pureName}
                  index={0}
                  className="w-28 h-28 ring-4 ring-white dark:ring-slate-800 shadow-md"
                />

                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F294A] dark:text-white leading-tight">
                    {pureName}
                  </h1>

                  {positionText && (
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 pt-0.5">
                      {positionText}
                    </p>
                  )}

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5 pt-1">
                    {s.department && (
                      <div>
                        <Link
                          href={`/scholars?dept=${s.department.id}`}
                          className="hover:text-blue-600 dark:hover:text-sky-400 transition-colors inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300"
                        >
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {getLocalizedName(s.department)}
                        </Link>
                      </div>
                    )}
                    {s.department?.faculty && (
                      <div>
                        <Link
                          href={`/scholars?faculty=${s.department.faculty.id}`}
                          className="hover:text-blue-600 dark:hover:text-sky-400 transition-colors"
                        >
                          {getLocalizedName(s.department.faculty)}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Academic Profiles (ORCID, Scopus, Web of Science, Google Scholar, ResearchGate) */}
              <div className="pt-5 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-left">
                  {locale === 'ru'
                    ? 'Научные профили'
                    : locale === 'en'
                    ? 'Academic Profiles'
                    : 'Ilmiy profillar'}
                </h2>

                <div className="space-y-2">
                  {/* ORCID */}
                  {s.orcidId ? (
                    <a
                      href={`https://orcid.org/${s.orcidId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                            ORCID
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 truncate">
                            {s.orcidId}
                          </div>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-slate-400">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/40 shrink-0" />
                        <span className="text-xs font-semibold">ORCID</span>
                      </div>
                      <span className="text-[11px] italic">—</span>
                    </div>
                  )}

                  {/* Scopus */}
                  {s.scopusId ? (
                    <a
                      href={`https://www.scopus.com/authid/detail.uri?authorId=${s.scopusId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-orange-700 dark:group-hover:text-orange-300">
                            Scopus
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 truncate">
                            ID: {s.scopusId}
                          </div>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-slate-400">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500/40 shrink-0" />
                        <span className="text-xs font-semibold">Scopus</span>
                      </div>
                      <span className="text-[11px] italic">—</span>
                    </div>
                  )}

                  {/* Web of Science */}
                  {extraSocials.wos ? (
                    <a
                      href={
                        extraSocials.wos.startsWith('http')
                          ? extraSocials.wos
                          : `https://www.webofscience.com/wos/author/record/${extraSocials.wos}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-300">
                            Web of Science
                          </div>
                          {!extraSocials.wos.startsWith('http') && (
                            <div className="font-mono text-[11px] text-slate-400 truncate">
                              {extraSocials.wos}
                            </div>
                          )}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-slate-400">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500/40 shrink-0" />
                        <span className="text-xs font-semibold">Web of Science</span>
                      </div>
                      <span className="text-[11px] italic">—</span>
                    </div>
                  )}

                  {/* Google Scholar */}
                  {s.googleScholarUrl && (
                    <a
                      href={s.googleScholarUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-blue-400 hover:text-blue-700 dark:hover:text-sky-300 transition-all group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-sky-300">
                          Google Scholar
                        </span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  )}

                  {/* ResearchGate */}
                  {(s.researchGateUrl || extraSocials.researchGate) && (
                    <a
                      href={s.researchGateUrl || extraSocials.researchGate}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 shadow-2xs hover:border-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-all group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shrink-0" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300">
                          ResearchGate
                        </span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Contact & Social Icon Links (Mail, LinkedIn, GitHub, Telegram, Website) */}
            {allSocialUrls.length > 0 && (
              <div className="mt-auto pt-5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2.5">
                {allSocialUrls.map((rawUrl, i) => {
                  const meta = detectSocialPlatform(rawUrl);
                  return (
                    <a
                      key={`${meta.id}-${i}`}
                      href={meta.href}
                      target={meta.id === 'email' ? undefined : '_blank'}
                      rel="noreferrer"
                      title={`${meta.label}: ${rawUrl}`}
                      aria-label={meta.label}
                      className="w-10 h-10 rounded-full bg-white/85 dark:bg-slate-800/85 border border-white dark:border-slate-700 shadow-sm hover:scale-105 hover:-translate-y-0.5 flex items-center justify-center transition-all"
                    >
                      <SocialLinkIcon url={rawUrl} className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </aside>

          {/* RIGHT MAIN CONTENT: 7 RICH ACADEMIC TABS */}
          <main className="min-w-0">
            <div className="min-h-[540px] lg:min-h-[600px] bg-[#EEF2F7] dark:bg-slate-900 rounded-3xl border border-white/80 dark:border-slate-800/80 shadow-[8px_8px_18px_rgba(163,177,198,0.45),-8px_-8px_18px_rgba(255,255,255,0.9)] dark:shadow-[8px_8px_18px_rgba(0,0,0,0.55),-6px_-6px_14px_rgba(30,41,59,0.45)] overflow-hidden">
              {/* Tabs Bar */}
              <div className="flex border-b border-slate-200/90 dark:border-slate-800 overflow-x-auto bg-white/40 dark:bg-slate-950/30">
                {[
                  { id: 'overview', label: L.tabs.overview, icon: Sparkles },
                  { id: 'biography', label: L.tabs.biography, icon: User },
                  { id: 'research', label: L.tabs.research, icon: FlaskConical },
                  {
                    id: 'publications',
                    label: `${L.tabs.publications} (${allPubs.length})`,
                    icon: BookOpen,
                  },
                  {
                    id: 'teaching',
                    label: `${L.tabs.teaching}${dossier.teaching.length > 0 ? ` (${dossier.teaching.length})` : ''}`,
                    icon: BookMarked,
                  },
                  {
                    id: 'activities',
                    label: `${L.tabs.activities}${totalActivitiesCount > 0 ? ` (${totalActivitiesCount})` : ''}`,
                    icon: Award,
                  },
                  { id: 'cv', label: L.tabs.cv, icon: FileText },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-5 py-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? 'border-[#0F294A] dark:border-sky-400 text-[#0F294A] dark:text-sky-400 bg-white/80 dark:bg-slate-900'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-7 space-y-7">
                {/* 1. ASOSIY MA'LUMOTLAR (O'ZI HAQIDA, TADQIQOT QIZIQISHLARI, HIGHLIGHT LAVOZIMLAR) */}
                {activeTab === 'overview' && (
                  <div className="space-y-7">
                    {!hasOverviewData && (
                      <div className="text-center py-14 text-sm text-slate-500 dark:text-slate-400">
                        {L.emptyOverview}
                      </div>
                    )}

                    {/* O'zi haqida */}
                    {aboutSelfText && (
                      <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                            <span>{L.sections.aboutSelf}</span>
                          </h3>
                          <button
                            type="button"
                            onClick={() => setActiveTab('biography')}
                            className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {L.sections.fullBioBtn} →
                          </button>
                        </div>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs">
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                            {aboutSelfText}
                          </p>
                        </div>
                      </section>
                    )}

                    {/* Tadqiqot qiziqishlari */}
                    {mergedInterests.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <span>{L.sections.researchInterests}</span>
                        </h3>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs flex flex-wrap gap-2">
                          {mergedInterests.map((tag, idx) => (
                            <span
                              key={`${tag}-${idx}`}
                              className="inline-flex items-center px-3 py-1.5 rounded-xl bg-blue-50/90 dark:bg-sky-950/50 text-blue-800 dark:text-sky-200 border border-blue-200/70 dark:border-sky-800/60 text-xs font-semibold"
                            >
                              {INTEREST_TRANSLATIONS[tag]?.[locale] || tag}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Highlight: Ma'lum yillar ichidagi asosiy lavozimlari va yutuqlar */}
                    {(highlightedPositions.length > 0 || (dossier.highlights || []).length > 0) && (
                      <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                            <Star className="w-5 h-5 text-amber-500" />
                            <span>{L.sections.highlightedPositions}</span>
                          </h3>
                          {dossier.positions.length > highlightedPositions.length && (
                            <button
                              type="button"
                              onClick={() => setActiveTab('biography')}
                              className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                            >
                              {L.sections.allPositionsBtn} ({dossier.positions.length}) →
                            </button>
                          )}
                        </div>
                        {highlightedPositions.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {highlightedPositions.map((pos, idx) => (
                              <div
                                key={pos.id || idx}
                                className="p-4 rounded-2xl bg-gradient-to-br from-white via-white to-amber-50/50 dark:from-slate-800/85 dark:via-slate-800/75 dark:to-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 shadow-2xs space-y-1.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                                    {pos.role}
                                  </span>
                                  {(pos.startYear || pos.endYear) && (
                                    <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100/80 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                                      {[pos.startYear, pos.endYear || 'Hozirgacha'].filter(Boolean).join(' – ')}
                                    </span>
                                  )}
                                </div>
                                {pos.organization && (
                                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    {pos.organization}
                                  </p>
                                )}
                                {pos.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                                    {pos.description}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        {(dossier.highlights || []).length > 0 && (
                          <ul className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-2">
                            {dossier.highlights.map((hl, idx) => (
                              <li key={hl.id || idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <span className="flex-1">
                                  {hl.year && (
                                    <span className="font-mono font-bold text-amber-700 dark:text-amber-300 mr-1.5">
                                      [{hl.year}]
                                    </span>
                                  )}
                                  {hl.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    )}

                    {/* So'nggi yangiliklar */}
                    {allNews.length > 0 && (
                      <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                            <Newspaper className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                            <span>{L.sections.recentNews}</span>
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setActivityFilter('news');
                              setActiveTab('activities');
                            }}
                            className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {L.sections.allNewsBtn} ({allNews.length}) →
                          </button>
                        </div>
                        <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 overflow-hidden">
                          {allNews.slice(0, 4).map((item, idx) => (
                            <div key={item.id || idx} className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                              <div className="flex items-center gap-2 shrink-0">
                                {item.date && (
                                  <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                                    {item.date}
                                  </span>
                                )}
                                {item.category && (
                                  <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[10px] font-bold uppercase tracking-wider">
                                    {item.category}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex-1">
                                {item.summary}
                              </p>
                              {item.url && (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                                >
                                  {L.viewPub} <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Tanlangan nashrlar (Selected Publications) */}
                    {fallbackSelectedPubs.length > 0 && (
                      <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                            <span>{L.sections.selectedPubs}</span>
                          </h3>
                          <button
                            type="button"
                            onClick={() => setActiveTab('publications')}
                            className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {L.sections.allPubsBtn} ({allPubs.length}) →
                          </button>
                        </div>
                        <div className="space-y-3">
                          {fallbackSelectedPubs.map((pub) => (
                            <div
                              key={pub.id}
                              className="p-4 rounded-2xl bg-white/90 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-2"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                  <Star className="w-2.5 h-2.5 fill-current" /> Selected
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono text-[10px] font-bold">
                                  {pub.type?.replace(/_/g, ' ')}
                                </span>
                                <span className="font-mono text-xs font-bold text-slate-500">
                                  {pub.year}
                                </span>
                              </div>
                              <Link
                                href={`/publications/${pub.id}`}
                                className="block font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-sky-400 leading-snug"
                              >
                                {cleanPubTitle(pub.title)}
                              </Link>
                              {pub.journalOrPublisher && (
                                <p className="text-xs italic text-slate-500 dark:text-slate-400">
                                  {pub.journalOrPublisher}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                {pub.doi && (
                                  <a
                                    href={`https://doi.org/${pub.doi}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-mono font-semibold hover:underline"
                                  >
                                    DOI <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleBibtex(`ov-${pub.id}`)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                  <Code2 className="w-3 h-3" />
                                  {openBibtexIds[`ov-${pub.id}`] ? L.hideBibtex : L.showBibtex}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(buildBibtex(pub, pureName), 'BibTeX')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" /> {L.copyBibtex}
                                </button>
                              </div>
                              {openBibtexIds[`ov-${pub.id}`] && (
                                <pre className="mt-2 p-3 rounded-xl bg-slate-900 text-sky-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                                  {buildBibtex(pub, pureName)}
                                </pre>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {/* 2. OLIM HAQIDA (ILMIY BIOGRAFIYA, TA'LIMI, LAVOZIMLARI, KO'NIKMALAR) */}
                {activeTab === 'biography' && (
                  <div className="space-y-7">
                    {!hasBiographyData && (
                      <div className="text-center py-14 text-sm text-slate-500 dark:text-slate-400">
                        {L.emptyOverview}
                      </div>
                    )}

                    {/* Ilmiy biografiya */}
                    {scientificBioText && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                          <span>{L.sections.scientificBio}</span>
                        </h3>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs">
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                            {scientificBioText}
                          </p>
                        </div>
                      </section>
                    )}

                    {/* Ta'limi */}
                    {(dossier.education.length > 0 || s.educationUz || s.educationRu || s.educationEn) && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <GraduationCap className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                          <span>{L.sections.education}</span>
                        </h3>
                        {dossier.education.length > 0 ? (
                          <div className="space-y-3">
                            {dossier.education.map((ed, idx) => (
                              <div
                                key={ed.id || idx}
                                className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                                    {ed.degree ? `${ed.degree} — ` : ''}
                                    {ed.institution}
                                  </span>
                                  {(ed.startYear || ed.endYear) && (
                                    <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                                      {[ed.startYear, ed.endYear].filter(Boolean).join(' – ')}
                                    </span>
                                  )}
                                </div>
                                {ed.field && (
                                  <p className="text-xs font-semibold text-blue-700 dark:text-sky-400">
                                    {ed.field}
                                  </p>
                                )}
                                {ed.description && (
                                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {ed.description}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                            {locale === 'ru'
                              ? s.educationRu || s.educationUz
                              : locale === 'en'
                              ? s.educationEn || s.educationUz
                              : s.educationUz}
                          </div>
                        )}
                      </section>
                    )}

                    {/* Lavozimlari (yillar oralig'ida) */}
                    {dossier.positions.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span>{L.sections.positions}</span>
                        </h3>
                        <div className="space-y-3">
                          {dossier.positions.map((pos, idx) => (
                            <div
                              key={pos.id || idx}
                              className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                                    {pos.role}
                                  </span>
                                  {pos.isHighlight && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 text-[10px] font-bold">
                                      <Star className="w-2.5 h-2.5 fill-current" /> Highlight
                                    </span>
                                  )}
                                </div>
                                {(pos.startYear || pos.endYear) && (
                                  <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                    {[pos.startYear, pos.endYear || 'Hozirgacha'].filter(Boolean).join(' – ')}
                                  </span>
                                )}
                              </div>
                              {pos.organization && (
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  {pos.organization}
                                </p>
                              )}
                              {pos.description && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {pos.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Ko'nikmalar (ko'plab ko'nikmalar) */}
                    {(dossier.skills || []).length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Cpu className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                          <span>{L.sections.skills}</span>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                            {dossier.skills.length}
                          </span>
                        </h3>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs flex flex-wrap gap-2">
                          {dossier.skills.map((skill, idx) => (
                            <span
                              key={`${skill}-${idx}`}
                              className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold shadow-2xs"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Tillar */}
                    {(dossier.languages || []).length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Languages className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <span>{L.sections.languages}</span>
                        </h3>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs flex flex-wrap gap-2">
                          {dossier.languages.map((lang, idx) => (
                            <span
                              key={lang.id || idx}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs"
                            >
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {lang.name}
                              </span>
                              {lang.level && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                                  {lang.level}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Ilmiy tajribasi */}
                    {dossier.researchExperience.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <FlaskConical className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <span>{L.sections.experience}</span>
                        </h3>
                        <div className="space-y-3">
                          {dossier.researchExperience.map((exp, idx) => (
                            <div
                              key={exp.id || idx}
                              className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                  {exp.role}
                                </span>
                                {exp.period && (
                                  <span className="font-mono text-xs font-semibold text-slate-500">
                                    {exp.period}
                                  </span>
                                )}
                              </div>
                              {exp.institution && (
                                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                  {exp.institution}
                                </p>
                              )}
                              {exp.summary && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {exp.summary}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Ilmiy jamoatchilik faoliyati */}
                    {dossier.academicService.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                          <span>{L.sections.service}</span>
                        </h3>
                        <div className="space-y-2.5">
                          {dossier.academicService.map((srv, idx) => (
                            <div
                              key={srv.id || idx}
                              className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                  {srv.role}
                                </span>
                                {srv.period && (
                                  <span className="font-mono text-xs text-slate-500">{srv.period}</span>
                                )}
                              </div>
                              {srv.organization && (
                                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                  {srv.organization}
                                </p>
                              )}
                              {srv.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {srv.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Ilmiy tashriflar (rasm bilan) */}
                    {dossier.academicVisits.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Plane className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                          <span>{L.sections.visits}</span>
                        </h3>
                        <div className="space-y-3.5">
                          {dossier.academicVisits.map((v, idx) => (
                            <div
                              key={v.id || idx}
                              className="p-4 sm:p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                  {v.institution}
                                </span>
                                {v.date && (
                                  <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500">
                                    <Calendar className="w-3.5 h-3.5" /> {v.date}
                                  </span>
                                )}
                              </div>
                              {v.country && (
                                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5" /> {v.country}
                                </p>
                              )}
                              {v.purpose && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {v.purpose}
                                </p>
                              )}
                              {renderImageGrid(v.images)}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {/* 2. TADQIQOTLAR (RESEARCH & INTERNATIONAL COLLABORATION) */}
                {activeTab === 'research' && (
                  <div className="space-y-7">
                    {!hasResearchData && (
                      <div className="text-center py-14 text-sm text-slate-500 dark:text-slate-400">
                        {L.emptyResearch}
                      </div>
                    )}

                    {/* Umumiy ma'lumot + Rasmlar */}
                    {(dossier.researchOverview.text || dossier.researchOverview.images.length > 0) && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <FlaskConical className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                          <span>{L.sections.researchOverview}</span>
                        </h3>
                        <div className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-3">
                          {dossier.researchOverview.text && (
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                              {dossier.researchOverview.text}
                            </p>
                          )}
                          {renderImageGrid(dossier.researchOverview.images)}
                        </div>
                      </section>
                    )}

                    {/* Joriy tadqiqot yo'nalishlari (Research Directions + Quick TOC) */}
                    {(dossier.researchDirections || []).length > 0 && (
                      <section className="space-y-4">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <span>{L.sections.researchDirections}</span>
                        </h3>

                        {dossier.researchDirections.length > 1 && (
                          <div className="flex flex-wrap gap-1.5">
                            {dossier.researchDirections.map((dir, idx) => (
                              <a
                                key={`toc-${dir.id || idx}`}
                                href={`#research-dir-${idx}`}
                                className="px-3 py-1 rounded-xl bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 transition-colors"
                              >
                                {idx + 1}. {dir.title}
                              </a>
                            ))}
                          </div>
                        )}

                        <div className="space-y-3.5">
                          {dossier.researchDirections.map((dir, idx) => {
                            const dirTags = Array.isArray(dir.tags)
                              ? dir.tags
                              : typeof dir.tags === 'string'
                              ? dir.tags.split(',').map((t) => t.trim()).filter(Boolean)
                              : [];
                            return (
                              <article
                                id={`research-dir-${idx}`}
                                key={dir.id || idx}
                                className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-2.5 scroll-mt-24"
                              >
                                <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                  {dir.title}
                                </h4>
                                {dir.summary && (
                                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                    {dir.summary}
                                  </p>
                                )}
                                {dir.formula && (
                                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 font-mono text-xs text-slate-800 dark:text-sky-200 overflow-x-auto">
                                    {dir.formula}
                                  </div>
                                )}
                                {dirTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {dirTags.map((tg, tIdx) => (
                                      <span
                                        key={`${tg}-${tIdx}`}
                                        className="px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 text-[11px] font-semibold"
                                      >
                                        {tg}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </article>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Xalqaro hamkorlik */}
                    {dossier.internationalCollaborations.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span>{L.sections.collaborations}</span>
                        </h3>
                        <div className="space-y-3.5">
                          {dossier.internationalCollaborations.map((col, idx) => (
                            <div
                              key={col.id || idx}
                              className="p-4 sm:p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                  {col.institution}
                                </span>
                                {col.country && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                                    {col.country}
                                  </span>
                                )}
                              </div>
                              {col.partnerName && (
                                <p className="text-xs font-semibold text-blue-700 dark:text-sky-400">
                                  Hamkor: {col.partnerName}
                                  {col.period ? ` • ${col.period}` : ''}
                                </p>
                              )}
                              {col.topic && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {col.topic}
                                </p>
                              )}
                              {col.url && (
                                <a
                                  href={col.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline pt-1"
                                >
                                  Batafsil havola <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {renderImageGrid(col.images)}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {/* 4. NASHRLAR (SUMMARY + FILTERS + SELECTED ONLY + YEAR GROUPING + INLINE BIBTEX) */}
                {activeTab === 'publications' && (
                  <div className="space-y-5">
                    {/* Summary Metrics Bar */}
                    {pubSummary.total > 0 && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span>
                          Jami: <strong className="font-mono text-[#0F294A] dark:text-white">{pubSummary.total}</strong>
                        </span>
                        {pubSummary.journal > 0 && (
                          <span>
                            · Maqolalar: <strong className="font-mono text-slate-900 dark:text-white">{pubSummary.journal}</strong>
                          </span>
                        )}
                        {pubSummary.conference > 0 && (
                          <span>
                            · Konferensiya: <strong className="font-mono text-slate-900 dark:text-white">{pubSummary.conference}</strong>
                          </span>
                        )}
                        {pubSummary.monograph > 0 && (
                          <span>
                            · Monografiya / Kitob: <strong className="font-mono text-slate-900 dark:text-white">{pubSummary.monograph}</strong>
                          </span>
                        )}
                        {pubSummary.patent > 0 && (
                          <span>
                            · Patent / Guvohnoma: <strong className="font-mono text-slate-900 dark:text-white">{pubSummary.patent}</strong>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Search & Drop-down Filters */}
                    <div className="space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={pubSearch}
                          onChange={(e) => setPubSearch(e.target.value)}
                          placeholder={L.pubSearchPh}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <CustomSelect
                          value={pubYear}
                          onChange={setPubYear}
                          options={yearOptions}
                          placeholder={L.allYears}
                        />
                        <CustomSelect
                          value={pubType}
                          onChange={setPubType}
                          options={typeOptions}
                          placeholder={L.allTypes}
                        />
                        <CustomSelect
                          value={pubTopic}
                          onChange={setPubTopic}
                          options={topicOptions}
                          placeholder={L.allTopics}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setPubSelectedOnly((prev) => !prev)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              pubSelectedOnly
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                : 'bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${pubSelectedOnly ? 'fill-current' : ''}`} />
                            {L.selectedOnly}
                          </button>

                          {(pubSearch || pubYear !== 'ALL' || pubType !== 'ALL' || pubTopic !== 'ALL' || pubSelectedOnly) && (
                            <button
                              type="button"
                              onClick={() => {
                                setPubSearch('');
                                setPubYear('ALL');
                                setPubType('ALL');
                                setPubTopic('ALL');
                                setPubSelectedOnly(false);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> {L.resetFilters}
                            </button>
                          )}
                        </div>

                        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {filteredPubs.length} / {allPubs.length}
                        </span>
                      </div>
                    </div>

                    {/* Year-Grouped Publications List */}
                    {filteredPubs.length === 0 ? (
                      <div className="text-center py-12 text-sm text-slate-500 dark:text-slate-400">
                        {L.noPubs}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {sortedPubYears.map((yr) => (
                          <div key={yr} className="space-y-3">
                            <div className="flex items-center gap-3">
                              <h4 className="font-mono text-sm font-extrabold text-[#0F294A] dark:text-sky-400">
                                {yr}
                              </h4>
                              <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/80" />
                              <span className="font-mono text-[11px] font-semibold text-slate-400">
                                {groupedPubsByYear[yr].length}
                              </span>
                            </div>

                            <div className="space-y-3">
                              {groupedPubsByYear[yr].map((pub) => (
                                <div
                                  key={pub.id}
                                  className="p-5 rounded-2xl bg-white/90 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs hover:shadow-md transition-all space-y-3"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    {selectedPubIdSet.has(pub.id) && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                                        <Star className="w-3 h-3 fill-current" /> Selected
                                      </span>
                                    )}
                                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold">
                                      {pub.type?.replace(/_/g, ' ')}
                                    </span>
                                    {pub.quartile && pub.quartile !== 'NONE' && (
                                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-bold">
                                        {pub.quartile}
                                      </span>
                                    )}
                                    <span className="font-mono text-xs font-bold text-slate-500">
                                      {pub.year}
                                    </span>
                                  </div>

                                  <Link
                                    href={`/publications/${pub.id}`}
                                    className="block font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-400 leading-snug"
                                  >
                                    {cleanPubTitle(pub.title)}
                                  </Link>

                                  <p className="text-xs italic text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                    <FileText className="w-3.5 h-3.5 shrink-0 not-italic" />
                                    <span>{pub.journalOrPublisher}</span>
                                  </p>

                                  {/* 1-Click DOI, Inline BibTeX & View Actions */}
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {pub.doi && (
                                      <>
                                        <a
                                          href={`https://doi.org/${pub.doi}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-xs font-mono font-semibold hover:underline"
                                        >
                                          DOI <ExternalLink className="w-3 h-3" />
                                        </a>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCopyText(`https://doi.org/${pub.doi}`, 'DOI')
                                          }
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                          <span>{L.copyDoi}</span>
                                        </button>
                                      </>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => toggleBibtex(pub.id)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                      <Code2 className="w-3.5 h-3.5" />
                                      <span>{openBibtexIds[pub.id] ? L.hideBibtex : L.showBibtex}</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyText(buildBibtex(pub, pureName), 'BibTeX')
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>{L.copyBibtex}</span>
                                    </button>

                                    <Link
                                      href={`/publications/${pub.id}`}
                                      className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs font-bold transition-colors"
                                    >
                                      <span>{L.viewPub}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </Link>
                                  </div>

                                  {openBibtexIds[pub.id] && (
                                    <pre className="p-3.5 rounded-xl bg-slate-900 text-sky-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                                      {buildBibtex(pub, pureName)}
                                    </pre>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. O'QITISH (TEACHING COURSES, SYLLABUS, TEXTBOOKS) */}
                {activeTab === 'teaching' && (
                  <div className="space-y-5">
                    {dossier.teaching.length === 0 ? (
                      <div className="text-center py-14 text-sm text-slate-500 dark:text-slate-400">
                        {L.emptyTeaching}
                      </div>
                    ) : (
                      <section className="space-y-4">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                          <BookMarked className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                          <span>{L.sections.teachingCourses}</span>
                        </h3>
                        <div className="space-y-4">
                          {dossier.teaching.map((course, idx) => (
                            <div
                              key={course.id || idx}
                              className="p-5 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 shadow-2xs space-y-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {course.code && (
                                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-[#0F294A] text-white">
                                      {course.code}
                                    </span>
                                  )}
                                  {course.level && (
                                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                                      {course.level}
                                    </span>
                                  )}
                                </div>
                                {course.period && (
                                  <span className="font-mono text-xs font-semibold text-slate-500">
                                    {course.period}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {course.title}
                              </h4>
                              {course.syllabus && (
                                <div className="space-y-1">
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    {L.sections.syllabus}
                                  </p>
                                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                    {course.syllabus}
                                  </p>
                                </div>
                              )}
                              {course.textbooks && (
                                <div className="space-y-1 pt-1">
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    {L.sections.textbooks}
                                  </p>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                    {course.textbooks}
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {/* 6. FAOLIYAT (YANGILIKLAR, LOYIHALAR, SAFARLAR, KONFERENSIYALAR, MUKOFOTLAR, LAVHALAR, SHOGIRDLAR) */}
                {activeTab === 'activities' && (
                  <div className="space-y-5">
                    {/* Sub-Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: 'ALL', count: totalActivitiesCount },
                        ...(allNews.length > 0 ? [{ key: 'news', count: allNews.length }] : []),
                        { key: 'projects', count: allProjects.length },
                        { key: 'trips', count: allTrips.length },
                        { key: 'conferences', count: allConferences.length },
                        { key: 'awards', count: allAwards.length },
                        { key: 'gallery', count: allGallery.length },
                        ...(allSupervisions.length > 0 || dossier.supervisionNote
                          ? [{ key: 'supervisions', count: allSupervisions.length }]
                          : []),
                      ].map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setActivityFilter(f.key)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            activityFilter === f.key
                              ? 'bg-[#0F294A] text-white shadow-xs'
                              : 'bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-white'
                          }`}
                        >
                          {L.activityFilters[f.key]} ({f.count})
                        </button>
                      ))}
                    </div>

                    {totalActivitiesCount === 0 && !dossier.supervisionNote ? (
                      <div className="text-center py-12 text-sm text-slate-500 dark:text-slate-400">
                        {L.emptyActivities}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Yangiliklar (News Archive) */}
                        {(activityFilter === 'ALL' || activityFilter === 'news') &&
                          allNews.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Newspaper className="w-4 h-4 text-sky-600" />
                                {L.activityFilters.news}
                              </h4>
                              <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 overflow-hidden">
                                {allNews.map((item, idx) => (
                                  <div key={item.id || idx} className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                    <div className="flex items-center gap-2 shrink-0">
                                      {item.date && (
                                        <span className="font-mono text-xs font-bold text-slate-500">
                                          {item.date}
                                        </span>
                                      )}
                                      {item.category && (
                                        <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[10px] font-bold uppercase">
                                          {item.category}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex-1">
                                      {item.summary}
                                    </p>
                                    {item.url && (
                                      <a
                                        href={item.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                                      >
                                        {L.viewPub} <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}
                        {/* Loyihalar */}
                        {(activityFilter === 'ALL' || activityFilter === 'projects') &&
                          allProjects.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-blue-600" />
                                {L.activityFilters.projects}
                              </h4>
                              <div className="space-y-3">
                                {allProjects.map((pr, idx) => (
                                  <div
                                    key={pr.id || idx}
                                    className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                                        {pr.title}
                                      </span>
                                      {pr.period && (
                                        <span className="font-mono text-xs text-blue-600 dark:text-sky-400 font-semibold">
                                          {pr.period}
                                        </span>
                                      )}
                                    </div>
                                    {(pr.funder || pr.role) && (
                                      <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {[pr.funder, pr.role].filter(Boolean).join(' • ')}
                                      </p>
                                    )}
                                    {pr.description && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {pr.description}
                                      </p>
                                    )}
                                    {renderImageGrid(pr.images)}
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}

                        {/* Safarlar */}
                        {(activityFilter === 'ALL' || activityFilter === 'trips') &&
                          allTrips.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Plane className="w-4 h-4 text-sky-600" />
                                {L.activityFilters.trips}
                              </h4>
                              <div className="space-y-3">
                                {allTrips.map((tr, idx) => (
                                  <div
                                    key={tr.id || idx}
                                    className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                                        {tr.title}
                                      </span>
                                      {tr.date && (
                                        <span className="font-mono text-xs text-slate-500">
                                          {tr.date}
                                        </span>
                                      )}
                                    </div>
                                    {tr.location && (
                                      <p className="text-xs font-semibold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5" /> {tr.location}
                                      </p>
                                    )}
                                    {tr.description && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {tr.description}
                                      </p>
                                    )}
                                    {renderImageGrid(tr.images)}
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}

                        {/* Konferensiyalar */}
                        {(activityFilter === 'ALL' || activityFilter === 'conferences') &&
                          allConferences.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Users className="w-4 h-4 text-indigo-600" />
                                {L.activityFilters.conferences}
                              </h4>
                              <div className="space-y-3">
                                {allConferences.map((cf, idx) => (
                                  <div
                                    key={cf.id || idx}
                                    className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                                        {cf.title}
                                      </span>
                                      {cf.presentationType && (
                                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                                          {cf.presentationType}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      {[cf.location, cf.date].filter(Boolean).join(' • ')}
                                    </p>
                                    {cf.description && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {cf.description}
                                      </p>
                                    )}
                                    {renderImageGrid(cf.images)}
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}

                        {/* Mukofotlar */}
                        {(activityFilter === 'ALL' || activityFilter === 'awards') &&
                          allAwards.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Trophy className="w-4 h-4 text-amber-500" />
                                {L.activityFilters.awards}
                              </h4>
                              <div className="space-y-3">
                                {allAwards.map((aw, idx) => (
                                  <div
                                    key={aw.id || idx}
                                    className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                                        {aw.title}
                                      </span>
                                      {aw.year && (
                                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold">
                                          {aw.year}
                                        </span>
                                      )}
                                    </div>
                                    {aw.issuer && (
                                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        {aw.issuer}
                                      </p>
                                    )}
                                    {aw.description && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {aw.description}
                                      </p>
                                    )}
                                    {renderImageGrid(aw.images)}
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}

                        {/* Lavhalar (Photo Gallery) */}
                        {(activityFilter === 'ALL' || activityFilter === 'gallery') &&
                          allGallery.length > 0 && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Camera className="w-4 h-4 text-rose-500" />
                                {L.activityFilters.gallery}
                              </h4>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {allGallery.map((item, idx) => (
                                  <button
                                    key={item.id || idx}
                                    type="button"
                                    onClick={() =>
                                      setLightboxImg({
                                        url: item.url,
                                        caption: [item.title, item.caption, item.date]
                                          .filter(Boolean)
                                          .join(' — '),
                                      })
                                    }
                                    className="group relative rounded-2xl overflow-hidden border border-white dark:border-slate-700 shadow-xs aspect-[4/3] bg-slate-200 dark:bg-slate-800 cursor-pointer text-left"
                                  >
                                    <img
                                      src={item.url}
                                      alt={item.title || 'Lavha'}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-3 text-white">
                                      {item.title && (
                                        <p className="text-xs font-bold truncate">{item.title}</p>
                                      )}
                                      {item.date && (
                                        <p className="text-[10px] text-white/75 font-mono">
                                          {item.date}
                                        </p>
                                      )}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </section>
                          )}

                        {/* Ilmiy rahbarlik */}
                        {(activityFilter === 'ALL' || activityFilter === 'supervisions') &&
                          (allSupervisions.length > 0 || dossier.supervisionNote) && (
                            <section className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <GraduationCap className="w-4 h-4 text-purple-600" />
                                {L.activityFilters.supervisions}
                              </h4>
                              {dossier.supervisionNote && (
                                <div className="p-4 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/50 space-y-1">
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                                    {L.sections.supervisionCallout}
                                  </p>
                                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                                    {dossier.supervisionNote}
                                  </p>
                                </div>
                              )}
                              <div className="space-y-3">
                                {allSupervisions.map((sup) => (
                                  <div
                                    key={sup.id}
                                    className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/70 border border-white dark:border-slate-700/80 space-y-1"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="px-2 py-0.5 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold rounded">
                                        {sup.degreeType}
                                      </span>
                                      <span className="font-mono text-xs text-slate-500">
                                        {sup.year}
                                      </span>
                                    </div>
                                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                                      {sup.studentName}
                                    </p>
                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                      {sup.dissertationTitle}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}
                      </div>
                    )}
                  </div>
                )}

                {/* 7. CV (STRUCTURED WEB CV + PRINT / PDF) */}
                {activeTab === 'cv' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0F294A] dark:text-white">
                          Curriculum Vitae — {pureName}
                        </h3>
                        {positionText && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{positionText}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        {dossier.cvPdfUrl && (
                          <a
                            href={dossier.cvPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs font-bold shadow-xs transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {L.sections.downloadCv}
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          {L.sections.printCv}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-5 text-xs sm:text-sm">
                      {mergedInterests.length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.researchInterests}
                          </h4>
                          <p className="text-slate-700 dark:text-slate-200">
                            {mergedInterests.map((tag) => INTEREST_TRANSLATIONS[tag]?.[locale] || tag).join(' · ')}
                          </p>
                        </div>
                      )}

                      {dossier.education.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.education}
                          </h4>
                          <ul className="space-y-2">
                            {dossier.education.map((ed, idx) => (
                              <li key={ed.id || idx} className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-xl bg-white/80 dark:bg-slate-800/60">
                                <div>
                                  <strong className="text-slate-900 dark:text-white">
                                    {ed.degree ? `${ed.degree} — ` : ''}{ed.institution}
                                  </strong>
                                  {ed.field && <span className="text-slate-500 dark:text-slate-400"> ({ed.field})</span>}
                                </div>
                                <span className="font-mono text-xs text-slate-500 shrink-0">
                                  {[ed.startYear, ed.endYear].filter(Boolean).join(' – ')}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {dossier.positions.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.positions}
                          </h4>
                          <ul className="space-y-2">
                            {dossier.positions.map((pos, idx) => (
                              <li key={pos.id || idx} className="flex flex-col sm:flex-row sm:justify-between gap-1 p-3 rounded-xl bg-white/80 dark:bg-slate-800/60">
                                <div>
                                  <strong className="text-slate-900 dark:text-white">{pos.role}</strong>
                                  {pos.organization && <span className="text-slate-500 dark:text-slate-400"> · {pos.organization}</span>}
                                </div>
                                <span className="font-mono text-xs text-slate-500 shrink-0">
                                  {[pos.startYear, pos.endYear || 'Hozirgacha'].filter(Boolean).join(' – ')}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {pubSummary.total > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.tabs.publications}
                          </h4>
                          <p className="text-slate-700 dark:text-slate-200">
                            Jami nashrlar: <strong>{pubSummary.total}</strong>
                            {pubSummary.journal > 0 ? ` · Maqolalar: ${pubSummary.journal}` : ''}
                            {pubSummary.conference > 0 ? ` · Konferensiyalar: ${pubSummary.conference}` : ''}
                            {pubSummary.monograph > 0 ? ` · Monografiya/Kitoblar: ${pubSummary.monograph}` : ''}
                            {pubSummary.patent > 0 ? ` · Patent/Guvohnomalar: ${pubSummary.patent}` : ''}
                          </p>
                        </div>
                      )}

                      {dossier.teaching.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.teachingCourses}
                          </h4>
                          <ul className="space-y-1.5">
                            {dossier.teaching.map((c, idx) => (
                              <li key={c.id || idx} className="text-slate-700 dark:text-slate-200">
                                • <strong>{c.code ? `${c.code}: ` : ''}{c.title}</strong>
                                {c.level || c.period ? ` (${[c.level, c.period].filter(Boolean).join(', ')})` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {allAwards.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.activityFilters.awards}
                          </h4>
                          <ul className="space-y-1.5">
                            {allAwards.map((aw, idx) => (
                              <li key={aw.id || idx} className="text-slate-700 dark:text-slate-200">
                                • {aw.year ? `[${aw.year}] ` : ''}<strong>{aw.title}</strong>
                                {aw.issuer ? ` — ${aw.issuer}` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(dossier.skills || []).length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.skills}
                          </h4>
                          <p className="text-slate-700 dark:text-slate-200">{dossier.skills.join(', ')}</p>
                        </div>
                      )}

                      {(dossier.languages || []).length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {L.sections.languages}
                          </h4>
                          <p className="text-slate-700 dark:text-slate-200">
                            {dossier.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' · ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
