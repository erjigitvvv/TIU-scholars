/**
 * Google Scholar Integratsiya moduli
 * SerpAPI va OpenAlex orqali Google Scholar ko'rsatkichlarini tortish
 */

export function extractScholarId(input) {
  if (!input) return null;
  const str = String(input).trim();
  // https://scholar.google.com/citations?user=AbCdEfGAAAAJ
  const match = str.match(/user=([a-zA-Z0-9_-]{8,16})/);
  if (match) return match[1];

  // Agar to'g'ridan-to'g'ri 8-16 xonali ID berilgan bo'lsa
  const rawMatch = str.match(/^([a-zA-Z0-9_-]{10,14})$/);
  return rawMatch ? rawMatch[1] : null;
}

/**
 * Google Scholar mualliflik profili (Citations, H-index, i10-index)
 */
export async function fetchScholarProfile(scholarIdOrUrl) {
  const scholarId = extractScholarId(scholarIdOrUrl);
  if (!scholarId) return null;

  const SERPAPI_KEY = process.env.SERPAPI_KEY;

  // 1. Agar SerpAPI kaliti mavjud bo'lsa
  if (SERPAPI_KEY) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const url = `https://serpapi.com/search.json?engine=google_scholar_author&author_id=${scholarId}&api_key=${SERPAPI_KEY}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const author = data.author || {};
        const citedBy = data.cited_by?.table?.[0] || {}; // citations: [all, since_year]
        const hIndexObj = data.cited_by?.table?.[1] || {};
        const i10IndexObj = data.cited_by?.table?.[2] || {};

        return {
          scholarId,
          fullName: author.name || 'Google Scholar Muallifi',
          affiliation: author.affiliations || 'TIU',
          totalCitations: parseInt(citedBy.citations?.all || '0', 10),
          hIndex: parseInt(hIndexObj.h_index?.all || '0', 10),
          i10Index: parseInt(i10IndexObj.i10_index?.all || '0', 10),
          interests: author.interests?.map((i) => i.title) || [],
          url: `https://scholar.google.com/citations?user=${scholarId}`,
          source: 'SERPAPI_GOOGLE_SCHOLAR',
        };
      }
    } catch (err) {
      console.warn('SerpAPI Google Scholar xatosi:', err.message);
    }
  }

  // 2. Google Scholar ommaviy profilidan xavfsiz o'qish (SERPAPI_KEY bo'lmaganda)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const htmlRes = await fetch(`https://scholar.google.com/citations?user=${encodeURIComponent(scholarId)}&hl=en`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const nameMatch = html.match(/<div id="gsc_prf_in"[^>]*>([^<]+)<\/div>/i);
      const statsMatches = [...html.matchAll(/<td class="gsc_rsb_std">(\d+)<\/td>/gi)].map((m) =>
        parseInt(m[1], 10)
      );
      if (nameMatch || statsMatches.length >= 2) {
        return {
          scholarId,
          fullName: nameMatch ? nameMatch[1].trim() : `Google Scholar User (${scholarId})`,
          affiliation: 'Tashkent International University',
          totalCitations: statsMatches[0] || 0,
          hIndex: statsMatches[2] || 0,
          i10Index: statsMatches[4] || 0,
          url: `https://scholar.google.com/citations?user=${scholarId}`,
          source: 'GOOGLE_SCHOLAR_PUBLIC',
        };
      }
    }
  } catch (err) {
    console.warn('Google Scholar public fetch fallback:', err.message);
  }

  // Standart qaytish
  return {
    scholarId,
    fullName: `Google Scholar User (${scholarId})`,
    affiliation: 'Tashkent International University',
    totalCitations: 0,
    hIndex: 0,
    i10Index: 0,
    url: `https://scholar.google.com/citations?user=${scholarId}`,
    source: 'BASIC',
  };
}

/**
 * Google Scholardagi maqolalar ro'yxatini olish
 */
export async function fetchScholarWorks(scholarIdOrUrl) {
  const scholarId = extractScholarId(scholarIdOrUrl);
  if (!scholarId) return [];

  const works = [];
  const SERPAPI_KEY = process.env.SERPAPI_KEY;

  if (SERPAPI_KEY) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const url = `https://serpapi.com/search.json?engine=google_scholar_author&author_id=${scholarId}&api_key=${SERPAPI_KEY}&num=30`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const articles = data.articles || [];
        for (const art of articles) {
          const title = art.title || 'Scholar Article';
          const year = parseInt(art.year || '0', 10) || new Date().getFullYear();
          const citations = parseInt(art.cited_by?.value || '0', 10);
          const publication = art.publication || 'Google Scholar Source';

          works.push({
            title,
            journalOrPublisher: publication,
            year,
            doi: null,
            url: art.link || null,
            type: 'INTERNATIONAL_JOURNAL',
            citationsCount: citations,
            quartile: 'NONE',
            source: 'SCHOLAR',
            isScholarIndexed: true,
          });
        }
      }
    } catch (err) {
      console.warn('SerpAPI Scholar works error:', err.message);
    }
  }

  return works;
}
