/**
 * Academic Dossier (Full Scholar CV, Research, Collaborations, Visits, Activities, Languages & Photo Galleries)
 */

export function createEmptyDossier() {
  return {
    heroBio: { uz: '', ru: '', en: '' },
    languages: [], // [{ id, name, level }]
    education: [], // [{ id, degree, institution, field, startYear, endYear, description }]
    positions: [], // [{ id, role, organization, startYear, endYear, description }]
    researchExperience: [], // [{ id, role, institution, period, summary }]
    academicService: [], // [{ id, role, organization, period, description }]
    academicVisits: [], // [{ id, institution, country, date, purpose, images: [{ url, caption }] }]
    researchOverview: {
      text: '',
      images: [], // [{ url, caption }]
    },
    internationalCollaborations: [], // [{ id, institution, country, partnerName, topic, period, url, images: [{ url, caption }] }]
    activities: {
      projects: [], // [{ id, title, role, funder, period, description, url, images: [{ url, caption }] }]
      trips: [], // [{ id, title, location, date, description, images: [{ url, caption }] }]
      conferences: [], // [{ id, title, location, date, presentationType, description, images: [{ url, caption }] }]
      awards: [], // [{ id, title, issuer, year, description, images: [{ url, caption }] }]
      gallery: [], // [{ id, title, date, caption, url }] — Lavhalar
    },
  };
}

function safeArr(val) {
  return Array.isArray(val) ? val : [];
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
    internationalCollaborations: safeArr(parsed.internationalCollaborations),
    activities: {
      projects: safeArr(parsed.activities?.projects),
      trips: safeArr(parsed.activities?.trips),
      conferences: safeArr(parsed.activities?.conferences),
      awards: safeArr(parsed.activities?.awards),
      gallery: safeArr(parsed.activities?.gallery),
    },
  };
}
