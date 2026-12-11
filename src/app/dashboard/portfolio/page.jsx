'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  FileText,
  GraduationCap,
  FlaskConical,
  BookMarked,
  Award,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { createEmptyDossier, parseAcademicDossier } from '@/lib/academicDossier';

export default function ScholarProfileHubPage() {
  const [loading, setLoading] = useState(true);
  const [profileId, setProfileId] = useState('');
  const [dossier, setDossier] = useState(createEmptyDossier());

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
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const sections = [
    {
      href: '/dashboard/portfolio/bio',
      title: 'Asosiy & Biografiya',
      description: 'O‘zingiz haqingizda, tadqiqot qiziqishlari, ilmiy biografiya va tillar.',
      icon: FileText,
      accent: 'from-blue-600 to-indigo-600',
      stats: [
        dossier.aboutSelf?.uz || dossier.heroBio?.uz ? 'Bio kiritilgan' : 'Bio bo‘sh',
        `${(dossier.researchInterests || []).length} ta qiziqish`,
        `${(dossier.languages || []).length} ta til`,
      ],
      filled: Boolean(
        dossier.aboutSelf?.uz ||
          dossier.scientificBio?.uz ||
          (dossier.researchInterests || []).length > 0
      ),
    },
    {
      href: '/dashboard/portfolio/career',
      title: 'Ta’lim, Lavozim & Ko‘nikma',
      description: 'Yillar oralig‘ida ta’lim, lavozimlar (Highlight), ko‘nikmalar, tajriba va tashriflar.',
      icon: GraduationCap,
      accent: 'from-emerald-600 to-teal-600',
      stats: [
        `${dossier.education.length} ta ta’lim`,
        `${dossier.positions.length} ta lavozim`,
        `${(dossier.skills || []).length} ta ko‘nikma`,
      ],
      filled:
        dossier.education.length > 0 ||
        dossier.positions.length > 0 ||
        (dossier.skills || []).length > 0,
    },
    {
      href: '/dashboard/portfolio/research',
      title: 'Tadqiqotlar & Hamkorlik',
      description: 'Tadqiqotlar umumiy ma’lumoti, joriy yo‘nalishlar (formula, teglar) va xalqaro hamkorlik.',
      icon: FlaskConical,
      accent: 'from-indigo-600 to-violet-600',
      stats: [
        `${(dossier.researchDirections || []).length} ta yo‘nalish`,
        `${dossier.internationalCollaborations.length} ta hamkorlik`,
      ],
      filled:
        Boolean(dossier.researchOverview?.text) ||
        (dossier.researchDirections || []).length > 0 ||
        dossier.internationalCollaborations.length > 0,
    },
    {
      href: '/dashboard/portfolio/teaching',
      title: 'O‘qitish & Yangiliklar',
      description: 'O‘qitadigan kurslar (syllabus, darsliklar), shaxsiy yangiliklar, Highlights va rahbarlik.',
      icon: BookMarked,
      accent: 'from-sky-600 to-blue-600',
      stats: [
        `${(dossier.teaching || []).length} ta kurs`,
        `${(dossier.news || []).length} ta yangilik`,
        `${(dossier.highlights || []).length} ta highlight`,
      ],
      filled:
        (dossier.teaching || []).length > 0 ||
        (dossier.news || []).length > 0 ||
        (dossier.highlights || []).length > 0,
    },
    {
      href: '/dashboard/portfolio/activities',
      title: 'Faoliyat & Lavhalar',
      description: 'Loyihalar, ilmiy safarlar, konferensiyalar, mukofotlar va fotogalereya (rasmlar bilan).',
      icon: Award,
      accent: 'from-amber-500 to-orange-600',
      stats: [
        `${dossier.activities.projects.length} loyiha`,
        `${dossier.activities.trips.length} safar`,
        `${dossier.activities.conferences.length} konferensiya`,
        `${dossier.activities.gallery.length} lavha`,
      ],
      filled:
        dossier.activities.projects.length > 0 ||
        dossier.activities.trips.length > 0 ||
        dossier.activities.conferences.length > 0 ||
        dossier.activities.awards.length > 0 ||
        dossier.activities.gallery.length > 0,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-14">
      <div className="neu-card p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F294A] to-[#2563EB] text-white flex items-center justify-center shadow-md shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Ilmiy profilim
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Har bir bo‘limni alohida sahifada tahrirlang va mustaqil saqlang.
            </p>
          </div>
        </div>

        {profileId && (
          <Link
            href={`/scholars/${profileId}`}
            target="_blank"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Ommaviy profilni ko‘rish
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="neu-card p-6 rounded-3xl h-44 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <Link
                key={sec.href}
                href={sec.href}
                className="group neu-card p-6 rounded-3xl hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${sec.accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {sec.filled && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> To‘ldirilgan
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors">
                      {sec.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sec.stats.map((st, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A] dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
                    Sozlash va tahrirlash <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
