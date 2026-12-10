/**
 * Academic Dossier (Full Scholar CV, Research, Collaborations, Visits, Activities, Languages & Photo Galleries)
 */

export function createEmptyDossier() {
  return {
    heroBio: { uz: '', ru: '', en: '' },
    aboutSelf: { uz: '', ru: '', en: '' },
    scientificBio: { uz: '', ru: '', en: '' },
    researchInterests: [], // ['Machine Learning', 'Numerical Analysis', ...]
    highlights: [], // [{ id, text, year }]
    skills: [], // ['Python', 'MATLAB', 'LaTeX', ...]
    languages: [], // [{ id, name, level }]
    education: [], // [{ id, degree, institution, field, startYear, endYear, description }]
    positions: [], // [{ id, role, organization, startYear, endYear, description, isHighlight }]
    researchExperience: [], // [{ id, role, institution, period, summary }]
    academicService: [], // [{ id, role, organization, period, description }]
    academicVisits: [], // [{ id, institution, country, date, category, hostDepartment, purpose, activities, url, images: [{ url, caption }] }]
    researchOverview: {
      text: '',
      images: [], // [{ url, caption }]
    },
    researchDirections: [], // [{ id, title, summary, formula, tags: [] }]
    internationalCollaborations: [], // [{ id, institution, country, partnerName, topic, period, url, images: [{ url, caption }] }]
    teaching: [], // [{ id, title, code, level, period, syllabus, textbooks }]
    news: [], // [{ id, date, category, summary, url }]
    selectedPublicationIds: [], // ['pub-id-1', ...]
    supervisionNote: '',
    cvPdfUrl: '',
    activities: {
      projects: [], // [{ id, title, role, funder, period, members, description, url, images: [{ url, caption }] }]
      trips: [], // [{ id, title, location, date, description, images: [{ url, caption }] }]
      conferences: [], // [{ id, title, location, date, presentationType, description, images: [{ url, caption }] }]
      awards: [], // [{ id, title, issuer, year, category, description, images: [{ url, caption }] }]
      gallery: [], // [{ id, title, date, location, caption, url }] — Lavhalar
    },
  };
}

function safeArr(val) {
  return Array.isArray(val) ? val : [];
}

function safeStrList(val) {
  return Array.isArray(val)
    ? val
        .map((item) => (typeof item === 'string' ? item.trim() : String(item?.name || '').trim()))
        .filter(Boolean)
    : [];
}

export function parseAcademicDossier(raw) {
  const base = createEmptyDossier();
  if (!raw) return base;

  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return base;
    }
  }
  if (!parsed || typeof parsed !== 'object') return base;

  return {
    heroBio: {
      uz: String(parsed.heroBio?.uz || ''),
      ru: String(parsed.heroBio?.ru || ''),
      en: String(parsed.heroBio?.en || ''),
    },
    aboutSelf: {
      uz: String(parsed.aboutSelf?.uz || ''),
      ru: String(parsed.aboutSelf?.ru || ''),
      en: String(parsed.aboutSelf?.en || ''),
    },
    scientificBio: {
      uz: String(parsed.scientificBio?.uz || ''),
      ru: String(parsed.scientificBio?.ru || ''),
      en: String(parsed.scientificBio?.en || ''),
    },
    researchInterests: safeStrList(parsed.researchInterests),
    highlights: safeArr(parsed.highlights),
    skills: safeStrList(parsed.skills),
    languages: safeArr(parsed.languages),
    education: safeArr(parsed.education),
    positions: safeArr(parsed.positions),
    researchExperience: safeArr(parsed.researchExperience),
    academicService: safeArr(parsed.academicService),
    academicVisits: safeArr(parsed.academicVisits),
    researchOverview: {
      text: String(parsed.researchOverview?.text || ''),
      images: safeArr(parsed.researchOverview?.images),
    },
    researchDirections: safeArr(parsed.researchDirections),
    internationalCollaborations: safeArr(parsed.internationalCollaborations),
    teaching: safeArr(parsed.teaching),
    news: safeArr(parsed.news),
    selectedPublicationIds: safeStrList(parsed.selectedPublicationIds),
    supervisionNote: String(parsed.supervisionNote || ''),
    cvPdfUrl: String(parsed.cvPdfUrl || ''),
    activities: {
      projects: safeArr(parsed.activities?.projects),
      trips: safeArr(parsed.activities?.trips),
      conferences: safeArr(parsed.activities?.conferences),
      awards: safeArr(parsed.activities?.awards),
      gallery: safeArr(parsed.activities?.gallery),
    },
  };
}
