/**
 * ORCID Public API v3.0 Integratsiya moduli
 * Rasmiy hujjat: https://pub.orcid.org/v3.0/
 */

export function cleanOrcidId(orcidId) {
  if (!orcidId) return null;
  const raw = String(orcidId).trim();
  const dashed = raw.match(/(\d{4}-\d{4}-\d{4}-[\dX]{4})/i);
  if (dashed) return dashed[1].toUpperCase();

  // 16 xonali chiziqsiz kiritilgan bo'lsa avtomatik formatlash (0000000218250097 -> 0000-0002-1825-0097)
  const digitsOnly = raw.replace(/^https?:\/\/orcid\.org\//i, '').replace(/[\s-]/g, '');
  if (/^\d{15}[\dX]$/i.test(digitsOnly)) {
    const up = digitsOnly.toUpperCase();
    return `${up.slice(0, 4)}-${up.slice(4, 8)}-${up.slice(8, 12)}-${up.slice(12, 16)}`;
  }

  return null;
}

/**
 * Ism-sharifni taqqoslash uchun harflarni normallashtirish (Kirill/Lotin transliteratsiya)
 */
export function normalizeScholarName(raw = '') {
  if (!raw) return '';
  const cyrMap = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j',
    з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
    п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts',
    ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
    ў: "o", ғ: "g", қ: 'q', ҳ: 'h',
  };
  let str = String(raw).toLowerCase().trim();
  str = str.replace(/^(prof\.|professor|dr\.|dots\.|dotsent|phd|dsc)\s+/gi, '');
  let res = '';
  for (const ch of str) {
    res += cyrMap[ch] !== undefined ? cyrMap[ch] : ch;
  }
  return res.replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Anti-Cheating: Kiritilgan ORCID dagi ism-sharif olimning TIU profiliga mos kelishini tekshirish
 */
export function verifyOrcidNameMatch(scholarName, orcidFullName) {
  if (!scholarName || !orcidFullName) return { match: true, reason: 'NAME_EMPTY' };
  const normA = normalizeScholarName(scholarName).split(' ').filter((w) => w.length >= 3);
  const normB = normalizeScholarName(orcidFullName).split(' ').filter((w) => w.length >= 3);

  if (normA.length === 0 || normB.length === 0) return { match: true, reason: 'TOO_SHORT' };

  for (const wA of normA) {
    for (const wB of normB) {
      if (wA === wB) return { match: true, sharedWord: wA };
      // Boshlanishi o'xshash bo'lsa (masalan: sadikov vs sadikova yoki sodiqov vs sadikov)
      if (wA.length >= 5 && wB.length >= 5) {
        if (wA.startsWith(wB.slice(0, 4)) || wB.startsWith(wA.slice(0, 4))) {
          return { match: true, sharedWord: wA };
        }
      }
    }
  }

  return { match: false, scholarName, orcidFullName };
}

/**
 * Olimning rasmiy ORCID profilini va tashqi ID larini (Scopus ID, ResearcherID) olish
 */
export async function fetchOrcidProfile(orcidId) {
  const cleanOrcid = cleanOrcidId(orcidId);
  if (!cleanOrcid) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(`https://pub.orcid.org/v3.0/${encodeURIComponent(cleanOrcid)}/record`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'TIUScholarsPortal/1.0 (mailto:admin@tiu.uz)',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 404 || response.status === 400) {
      return { notFound: true, orcidId: cleanOrcid };
    }

    if (!response.ok) {
      return { networkError: true, status: response.status, orcidId: cleanOrcid };
    }

    const data = await response.json();
    const person = data.person || {};
    const nameObj = person.name || {};
    const givenNames = nameObj['given-names']?.value || '';
    const familyName = nameObj['family-name']?.value || '';
    const creditName = nameObj['credit-name']?.value || '';
    const fullName = [givenNames, familyName].filter(Boolean).join(' ') || creditName || null;

    const otherNames = (person['other-names']?.['other-name'] || [])
      .map((n) => n?.content)
      .filter(Boolean);
    const allNames = [fullName, creditName, ...otherNames].filter(Boolean);

    const biography = person.biography?.content || '';

    // Tashqi identifikatorlarni (Scopus, ResearcherID) qidirish
    let scopusId = null;
    let researcherId = null;
    const externalIds = person['external-identifiers']?.['external-identifier'] || [];

    for (const ext of externalIds) {
      const type = (ext['external-id-type'] || '').toLowerCase();
      const val = ext['external-id-value'] || '';
      if (type.includes('scopus') || type.includes('scopus-author-id')) {
        scopusId = val;
      } else if (type.includes('researcherid') || type.includes('wos') || type.includes('publons')) {
        researcherId = val;
      }
    }

    const activities = data['activities-summary'] || {};
    const worksCount = activities.works?.group?.length || 0;

    return {
      orcidId: cleanOrcid,
      fullName,
      allNames,
      biography,
      scopusId,
      researcherId,
      worksCount,
      url: `https://orcid.org/${cleanOrcid}`,
    };
  } catch (err) {
    console.error('ORCID profile fetch error:', err.message);
    return { networkError: true, message: err.message, orcidId: cleanOrcid };
  }
}

/**
 * Olimning ORCID profilidagi barcha maqolalarini tortish
 */
export async function fetchOrcidWorks(orcidId) {
  const cleanOrcid = cleanOrcidId(orcidId);
  if (!cleanOrcid) return [];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(`https://pub.orcid.org/v3.0/${encodeURIComponent(cleanOrcid)}/works`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'TIUScholarsPortal/1.0 (mailto:admin@tiu.uz)',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    const groups = data.group || [];
    const works = [];

    for (const group of groups) {
      const summary = group['work-summary'] && group['work-summary'][0];
      if (!summary) continue;

      const titleObj = summary.title?.title?.value;
      const title = titleObj ? titleObj.trim() : 'Untitled ORCID Work';

      let year = new Date().getFullYear();
      if (summary['publication-date']?.year?.value) {
        year = parseInt(summary['publication-date'].year.value, 10) || year;
      }

      const journalOrPublisher = summary['journal-title']?.value
        ? summary['journal-title'].value.trim()
        : 'ORCID Repository';

      // DOI ni ajratib olish
      let doi = null;
      let eid = null;
      const externalIds = summary['external-ids']?.['external-id'] || [];
      if (Array.isArray(externalIds)) {
        for (const extId of externalIds) {
          const extType = (extId['external-id-type'] || '').toLowerCase();
          const extVal = extId['external-id-value'] || '';
          if (extType === 'doi') {
            doi = extVal.trim().replace(/^https?:\/\/doi\.org\//i, '');
          } else if (extType.includes('eid') || extType.includes('scopus')) {
            eid = extVal.trim();
          }
        }
      }

      works.push({
        title,
        journalOrPublisher,
        year,
        doi,
        scopusEID: eid,
        url: doi ? `https://doi.org/${doi}` : null,
        type: 'INTERNATIONAL_JOURNAL',
        citationsCount: 0,
        quartile: 'NONE',
        source: 'ORCID',
        isOrcidVerified: true,
      });
    }

    return works;
  } catch (err) {
    console.error('ORCID fetch error:', err.message);
    return [];
  }
}
