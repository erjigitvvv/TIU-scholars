'use client';

import { useState } from 'react';
import { Copy, Check, Quote, BookMarked, ExternalLink } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';

const CITATION_OPTIONS = [
  { value: 'APA', label: 'APA 7th Edition' },
  { value: 'IEEE', label: 'IEEE Style' },
  { value: 'HARVARD', label: 'Harvard Style' },
  { value: 'MLA', label: 'MLA 9th Edition' },
  { value: 'BIBTEX', label: 'BibTeX (.bib)' },
];

export default function PublicationCitationBox({
  publication = null,
  title: titleProp,
  authorsText: authorsTextProp,
  bibtexAuthors: bibtexAuthorsProp,
  journal: journalProp,
  year: yearProp,
  doi: doiProp,
  type: typeProp,
  labelTitle = 'Iqtibos keltirish (Citation)',
  copyLabel = 'Nusxalash',
  copiedLabel = 'Nusxalandi',
  references = [],
}) {
  const [format, setFormat] = useState('APA');
  const [copied, setCopied] = useState(false);

  const pubAuthors = Array.isArray(publication?.authors)
    ? publication.authors.map((a) => a?.scholar?.fullName).filter(Boolean)
    : [];
  const title = titleProp || publication?.title || 'Sarlavhasiz';
  const authorsText = authorsTextProp || pubAuthors.join(', ') || 'TIU Scholar';
  const bibtexAuthors = bibtexAuthorsProp || pubAuthors.join(' and ') || authorsText || 'TIU Scholar';
  const journal = journalProp || publication?.journalOrPublisher || 'TIU';
  const year = yearProp || publication?.year || new Date().getFullYear();
  const doi = doiProp !== undefined ? doiProp : publication?.doi || '';
  const type = typeProp || publication?.type || 'SCOPUS';

  const apaText = `${authorsText} (${year}). ${title}. ${journal}.${doi ? ` https://doi.org/${doi}` : ''}`;
  const ieeeText = `${authorsText}, "${title}," ${journal}, ${year}.${doi ? ` doi: ${doi}.` : ''}`;
  const harvardText = `${authorsText} (${year}) '${title}', ${journal}.${doi ? ` Available at: https://doi.org/${doi}` : ''}`;
  const mlaText = `${authorsText}. "${title}." ${journal}, ${year}.${doi ? ` https://doi.org/${doi}.` : ''}`;
  const key = `${(String(bibtexAuthors).split(',')[0] || 'tiu').trim().split(' ').pop()?.toLowerCase() || 'tiu'}${year}`;
  const entryType =
    type === 'CONFERENCE' ? 'inproceedings' : type === 'MONOGRAPH' ? 'book' : 'article';
  const bibtexText = `@${entryType}{${key},\n  title={${title}},\n  author={${bibtexAuthors}},\n  journal={${journal}},\n  year={${year}}${doi ? `,\n  doi={${doi}}` : ''}\n}`;

  const activeText =
    format === 'APA'
      ? apaText
      : format === 'IEEE'
      ? ieeeText
      : format === 'HARVARD'
      ? harvardText
      : format === 'MLA'
      ? mlaText
      : bibtexText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl neu-card-sm p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Quote className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{labelTitle}</h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Iqtibos kategoriyasi Drop-down */}
            <div className="w-44">
              <CustomSelect
                value={format}
                onChange={setFormat}
                options={CITATION_OPTIONS}
                placeholder="Iqtibos uslubi..."
              />
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl glass-btn text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">{copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>{copyLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 rounded-xl p-3.5 whitespace-pre-wrap break-words font-mono leading-relaxed">
          {activeText}
        </pre>
      </div>

      {/* Keltirilgan iqtiboslar / Adabiyotlar ro'yxati (References) */}
      {Array.isArray(references) && references.length > 0 && (
        <div className="rounded-2xl neu-card-sm p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Keltirilgan iqtiboslar va adabiyotlar ro‘yxati ({references.length})</span>
            </h3>
          </div>

          <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            {references.map((ref, idx) => {
              const text = typeof ref === 'string' ? ref : ref.formatted || ref.title || '';
              const refDoi = typeof ref === 'object' ? ref.doi : '';
              return (
                <li
                  key={ref.id || idx}
                  className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3 leading-relaxed"
                >
                  <span>
                    <strong className="text-indigo-600 dark:text-indigo-400 mr-1.5">
                      [{idx + 1}]
                    </strong>
                    {text}
                  </span>
                  {refDoi && (
                    <a
                      href={`https://doi.org/${refDoi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-blue-600 dark:text-sky-400 hover:underline shrink-0"
                    >
                      DOI <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
