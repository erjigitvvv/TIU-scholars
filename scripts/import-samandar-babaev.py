#!/usr/bin/env python3
"""
Import complete academic profile, dossier, 59 publications, supervision, and photo
for Dr. Samandar Babaev (Babayev Samandar Samiyevich) from
https://bssamandar.github.io/BabaevSamandar_HomePage/
into TIU Scholars (prisma/dev.db + data/scholar-links.json + public/uploads/dossier/).
"""

import json
import re
import sqlite3
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(r"C:\Users\user\.gemini\antigravity\scratch\TIU-scholars")
DB_PATH = ROOT / "prisma" / "dev.db"
LINKS_PATH = ROOT / "data" / "scholar-links.json"
DOSSIER_IMG_DIR = ROOT / "public" / "uploads" / "dossier"
PAGES_DIR = Path(
    r"C:\Users\user\.gemini\antigravity\brain\8495e30c-efb4-416d-aad0-a20063cc7194\scratch\babaev_pages"
)
BASE_URL = "https://bssamandar.github.io/BabaevSamandar_HomePage"


def clean(txt):
    return re.sub(r"\s+", " ", txt or "").strip()


def uid(prefix="sb"):
    return f"{prefix}-{uuid.uuid4().hex[:10]}"


def load_soup(fname):
    return BeautifulSoup((PAGES_DIR / fname).read_text(encoding="utf-8"), "html.parser")


def extract_home_about(fname):
    soup = load_soup(fname)
    main = soup.find("main") or soup
    sec = main.find("section")
    if not sec:
        return ""
    ps = []
    for p in sec.find_all("p"):
        t = clean(p.get_text(" ", strip=True))
        if t and not t.lower().startswith(("read more", "batafsil", "подробнее")):
            ps.append(t)
    return "\n\n".join(ps)


def extract_bio_summary(fname):
    soup = load_soup(fname)
    main = soup.find("main") or soup
    secs = main.find_all("section")
    if not secs:
        return ""
    ps = [clean(p.get_text(" ", strip=True)) for p in secs[0].find_all("p")]
    return "\n\n".join([p for p in ps if p])


def parse_talks():
    soup = load_soup("en_talks.html")
    main = soup.find("main") or soup
    conferences = []
    for sec in main.find_all("section"):
        h2 = sec.find("h2")
        year_heading = clean(h2.get_text()) if h2 else ""
        for li in sec.find_all("li"):
            text = clean(li.get_text(" ", strip=True))
            if not text:
                continue
            # Try to separate title, type, location, date
            strong = li.find(["strong", "h3", "span"])
            ptype = "Ma’ruza / Seminar"
            for kw, label in [
                ("Conference", "Konferensiya ma’ruzasi"),
                ("Workshop", "Workshop / Seminar"),
                ("Seminar", "Ilmiy seminar"),
            ]:
                if kw.lower() in text.lower():
                    ptype = label
                    break
            conferences.append(
                {
                    "id": uid("conf"),
                    "title": text[:220],
                    "location": "",
                    "date": year_heading if year_heading.isdigit() else "Doimiy seminar",
                    "presentationType": ptype,
                    "description": text if len(text) > 220 else "",
                    "images": [],
                }
            )
    return conferences


def parse_visits():
    soup = load_soup("en_visits.html")
    main = soup.find("main") or soup
    visits = []
    for art in main.find_all("article"):
        h2 = art.find(["h2", "h3"])
        institution = clean(h2.get_text()) if h2 else ""
        if not institution:
            continue
        full_text = clean(art.get_text(" | ", strip=True))
        # Extract date & location hints
        date_m = re.search(r"(\d{1,2}\s+\w+\s+\d{4}\s*[–-]\s*\d{1,2}\s+\w+\s+\d{4}|\w+\s+\d{4}\s*[–-]\s*\w+\s+\d{4}|\d{2}\.\d{4}\s*[–-]\s*\d{2}\.\d{4}|\b20\d{2}\b)", full_text)
        date_str = date_m.group(1) if date_m else ""
        country = ""
        for c in ["Republic of Korea", "Türkiye", "Turkey", "Russia", "Italy", "Lithuania"]:
            if c.lower() in full_text.lower():
                country = c
                break
        # Remove heading from description
        purpose = full_text.replace(institution, "").strip(" |·-")
        visits.append(
            {
                "id": uid("visit"),
                "institution": institution,
                "country": country,
                "date": date_str,
                "purpose": purpose[:500],
                "images": [],
            }
        )
    return visits


def parse_publications():
    soup = load_soup("en_publications.html")
    main = soup.find("main") or soup
    pubs = []
    for art in main.find_all("article"):
        h3 = art.find("h3")
        title = clean(h3.get_text(" ", strip=True)) if h3 else ""
        if not title:
            continue

        year_el = art.find(attrs={"itemprop": "datePublished"})
        year = 2024
        if year_el:
            ym = re.search(r"\d{4}", year_el.get_text())
            if ym:
                year = int(ym.group(0))
        else:
            ym = re.search(r"\b(19|20)\d{2}\b", art.get_text())
            if ym:
                year = int(ym.group(0))

        em = art.find("em")
        journal = clean(em.get_text(" ", strip=True)) if em else "Academic Publication"

        doi = None
        for a in art.find_all("a", href=True):
            href = a["href"]
            if "doi.org/" in href:
                doi = href.split("doi.org/", 1)[1].strip()
                break

        full_text = clean(art.get_text(" ", strip=True))
        lower = full_text.lower()
        is_selected = "selected" in lower or "★" in full_text

        # Map type
        if "web of science" in lower and "scopus" in lower:
            pub_type = "SCOPUS"
        elif "scopus" in lower:
            pub_type = "SCOPUS"
        elif "web of science" in lower:
            pub_type = "WOS"
        elif "certificate" in lower or "software" in lower or "dgu" in lower:
            pub_type = "PATENT"
        elif "monograph" in lower or "book chapter" in lower:
            pub_type = "MONOGRAPH"
        elif "conference" in lower or "proceedings" in lower or "symposium" in lower or "congress" in lower:
            pub_type = "CONFERENCE"
        else:
            pub_type = "INTERNATIONAL_JOURNAL"

        pubs.append(
            {
                "title": title,
                "year": year,
                "journal": journal,
                "doi": doi,
                "type": pub_type,
                "is_selected": is_selected,
            }
        )
    return pubs


def download_barcelona_photo():
    DOSSIER_IMG_DIR.mkdir(parents=True, exist_ok=True)
    target = DOSSIER_IMG_DIR / "samandar-barcelona.webp"
    if not target.exists():
        url = f"{BASE_URL}/photos/uploads/Barselona.webp"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            target.write_bytes(r.read())
        print("Downloaded Barcelona photo:", target)
    return "/uploads/dossier/samandar-barcelona.webp"


def main():
    barcelona_url = download_barcelona_photo()
    about_uz = extract_home_about("uz.html")
    about_ru = extract_home_about("ru.html")
    about_en = extract_home_about("en.html")

    bio_uz = extract_bio_summary("uz_biography.html")
    bio_ru = extract_bio_summary("ru_biography.html")
    bio_en = extract_bio_summary("en_biography.html")

    visits = parse_visits()
    conferences = parse_talks()
    pubs = parse_publications()

    print(f"Parsed: {len(pubs)} publications, {len(visits)} visits, {len(conferences)} talks/conferences")

    research_interests = [
        "Computational Mathematics",
        "Numerical Analysis",
        "Quadrature and Cubature Formulas",
        "Approximation Theory",
        "Interpolation Theory",
        "Spline Theory",
        "Numerical Solutions of Differential Equations",
        "Numerical Solutions of Integral Equations",
        "Computed Tomography",
    ]

    education = [
        {
            "id": "sb-edu-1",
            "degree": "DSc (Fizika-matematika fanlari doktori)",
            "institution": "O‘zFA V.I. Romanovskiy nomidagi Matematika instituti, Toshkent",
            "field": "Hisoblash matematikasi va diskret matematika",
            "startYear": "2022",
            "endYear": "2026",
            "description": "Doctor of Sciences in Physics and Mathematics.",
        },
        {
            "id": "sb-edu-2",
            "degree": "PhD (Fizika-matematika fanlari bo‘yicha falsafa doktori)",
            "institution": "Buxoro davlat universiteti, Buxoro",
            "field": "Hisoblash matematikasi va diskret matematika",
            "startYear": "2019",
            "endYear": "2021",
            "description": "Ilmiy rahbar: Professor A.R. Hayotov.",
        },
        {
            "id": "sb-edu-3",
            "degree": "Magistratura",
            "institution": "Buxoro davlat universiteti, Buxoro",
            "field": "Amaliy matematika va axborot texnologiyalari",
            "startYear": "2010",
            "endYear": "2012",
            "description": "Master's degree in Applied Mathematics and Information Technologies.",
        },
        {
            "id": "sb-edu-4",
            "degree": "Bakalavriat",
            "institution": "Buxoro davlat universiteti, Buxoro",
            "field": "Amaliy matematika va informatika",
            "startYear": "2006",
            "endYear": "2010",
            "description": "Ulug‘bek nomidagi davlat stipendiyasi sohibi (2009).",
        },
    ]

    positions = [
        {
            "id": "sb-pos-1",
            "role": "Dotsent, Aniq fanlar va raqamli texnologiyalar kafedrasi mudiri",
            "organization": "Toshkent xalqaro universiteti (TIU), Toshkent",
            "startYear": "09.2024",
            "endYear": "Hozirgacha",
            "description": "Associate Professor and Head of the Department of Exact Sciences and Digital Technologies.",
            "isHighlight": True,
        },
        {
            "id": "sb-pos-2",
            "role": "Dotsent",
            "organization": "Toshkent xalqaro universiteti (TIU), Toshkent",
            "startYear": "09.2023",
            "endYear": "07.2024",
            "description": "Associate Professor at Tashkent International University.",
            "isHighlight": True,
        },
        {
            "id": "sb-pos-3",
            "role": "Dotsent, Amaliy matematika va axborot texnologiyalari kafedrasi",
            "organization": "Buxoro davlat universiteti, Fizika-matematika fakulteti, Buxoro",
            "startYear": "09.2012",
            "endYear": "01.2023",
            "description": "10 yildan ortiq pedagogik va ilmiy faoliyat (2012–2021; 2021–2023).",
            "isHighlight": True,
        },
        {
            "id": "sb-pos-4",
            "role": "O‘qituvchi / Assistent",
            "organization": "Buxoro davlat universiteti, Buxoro",
            "startYear": "2010",
            "endYear": "2012",
            "description": "Amaliy matematika va informatika fanlaridan mashg‘ulotlar.",
            "isHighlight": False,
        },
    ]

    research_experience = [
        {
            "id": "sb-re-1",
            "role": "DSc doktorant / Tadqiqotchi",
            "institution": "O‘zFA V.I. Romanovskiy nomidagi Matematika instituti, Toshkent",
            "period": "2022 – 2026",
            "summary": "Hilbert va Sobolev fazolarida optimal kvadratura, kubatura va splayn usullari.",
        },
        {
            "id": "sb-re-2",
            "role": "Katta ilmiy xodim",
            "institution": "O‘zFA V.I. Romanovskiy nomidagi Matematika instituti Buxoro bo‘limi",
            "period": "06.2020 – 01.2022",
            "summary": "Hisoblash matematikasi va sonli tahlil bo‘yicha fundamental tadqiqotlar.",
        },
        {
            "id": "sb-re-3",
            "role": "PhD tadqiqotchi, Amaliy matematika kafedrasi",
            "institution": "Buxoro davlat universiteti",
            "period": "01.2019 – 05.2021",
            "summary": "Differensial va integral tenglamalarni taqribiy yechishning optimal usullari.",
        },
        {
            "id": "sb-re-4",
            "role": "Taklif etilgan tadqiqotchi (Visiting Researcher)",
            "institution": "KAIST (Koreya, 2019) & University of Pisa (Italiya, 2017)",
            "period": "2017 – 2019",
            "summary": "Prof. Chang-Ock Lee (KAIST) va Prof. Dario A. Bini (Pisa) ilmiy guruhlarida tadqiqot.",
        },
    ]

    academic_service = [
        {
            "id": "sb-srv-1",
            "role": "Olimpiada va abituriyentlar ustozi",
            "organization": "Respublika va xalqaro matematika olimpiadalari",
            "period": "Doimiy",
            "description": "Yuqori sinf o‘quvchilarini matematika olimpiadalari va universitetlarga kirish imtihonlariga tayyorlash.",
        },
        {
            "id": "sb-srv-2",
            "role": "PhD nomzodlar maslahatchisi",
            "organization": "Xalqaro yetakchi universitetlar",
            "period": "Doimiy",
            "description": "Matematika yo‘nalishidagi bo‘lajak PhD nomzodlarga yetakchi xorijiy universitetlarga hujjat topshirishda yo‘l-yo‘riq ko‘rsatish.",
        },
    ]

    research_directions = [
        {
            "id": "sb-rd-1",
            "title": "Optimal quadrature and cubature formulas",
            "summary": "Berilgan funksional fazoda (Sobolev va Hilbert fazolari) optimal kvadratura va kubatura formulalarini qurish hamda xatolik funksionalini tahlil qilish.",
            "formula": "∫₀¹ φ(x) f(x) dx ≈ ∑_{β=0}^N C_β f(x_β)",
            "tags": ["quadrature", "cubature", "error functional", "Hilbert spaces", "Sobolev spaces"],
        },
        {
            "id": "sb-rd-2",
            "title": "Approximation, interpolation and spline theory",
            "summary": "Hosila qatnashgan optimal interpolyatsiya formulalari, diskret va uzluksiz splaynlar hamda yaqinlashtirish nazariyasi.",
            "formula": "min ||S^(m)||_{L₂}  subject to  S(x_β) = f(x_β)",
            "tags": ["approximation", "interpolation", "splines", "discrete analogues"],
        },
        {
            "id": "sb-rd-3",
            "title": "Numerical solution of differential and integral equations",
            "summary": "Fredgolm va Volterra integral tenglamalari hamda differensial tenglamalarning yuqori aniqlikdagi sonli yechim usullari.",
            "formula": "u(x) - λ ∫_a^b K(x, t) u(t) dt = f(x)",
            "tags": ["differential equations", "Fredholm equations", "numerical methods"],
        },
        {
            "id": "sb-rd-4",
            "title": "Computed tomography",
            "summary": "Radon almashtirishini sonli teskarilash va kompyuter tomografiyasida tasvirlarni qayta tiklash algoritmlari.",
            "formula": "Rf(θ, s) = ∫_{x·θ = s} f(x) dx",
            "tags": ["computed tomography", "Radon transform", "image reconstruction"],
        },
    ]

    international_collaborations = [
        {
            "id": "sb-col-1",
            "institution": "KAIST — Korea Advanced Institute of Science and Technology",
            "country": "Republic of Korea (Daejeon)",
            "partnerName": "Professor Chang-Ock Lee",
            "topic": "Computational mathematics, El-Yurt Umidi Foundation fellowship",
            "period": "08.2019 – 10.2019",
            "url": "https://www.kaist.ac.kr",
            "images": [],
        },
        {
            "id": "sb-col-2",
            "institution": "University of Pisa",
            "country": "Italy (Pisa)",
            "partnerName": "Professor Dario A. Bini",
            "topic": "Numerical linear algebra & computational mathematics (Erasmus+)",
            "period": "09.2017 – 12.2017",
            "url": "https://www.unipi.it",
            "images": [],
        },
        {
            "id": "sb-col-3",
            "institution": "DGIST — Daegu Gyeongbuk Institute of Science and Technology",
            "country": "Republic of Korea (Daegu)",
            "partnerName": "Mathematical Sciences Group",
            "topic": "Scientific research visit in computational mathematics",
            "period": "4 – 19 July 2026",
            "url": "https://www.dgist.ac.kr",
            "images": [],
        },
        {
            "id": "sb-col-4",
            "institution": "Istanbul Ticaret University",
            "country": "Türkiye (Istanbul)",
            "partnerName": "Department of Mathematics",
            "topic": "Orhun Exchange Program — academic staff mobility & seminar talk",
            "period": "November 2025",
            "url": "https://ticaret.edu.tr",
            "images": [],
        },
    ]

    teaching = [
        {
            "id": "sb-t-1",
            "code": "Math201",
            "level": "Bakalavriat (Undergraduate)",
            "period": "2026–2027",
            "title": "Linear Algebra and Differential Equations",
            "syllabus": "Matrices and Systems of Linear Algebraic Equations, Vector Spaces, Eigenvalues and Eigenvectors, First- and Higher-Order Differential Equations, Systems of Linear Differential Equations.",
            "textbooks": "Stephen W. Goode and Scott A. Annin. Differential Equations and Linear Algebra. Pearson, 2017.",
        }
    ]

    news = [
        {
            "id": "sb-n-1",
            "date": "4 Jul 2026",
            "category": "Research visit",
            "summary": "Scientific visit to DGIST (Daegu Gyeongbuk Institute of Science and Technology), Daegu, Republic of Korea, 4–19 July 2026.",
            "url": "",
        },
        {
            "id": "sb-n-2",
            "date": "2026",
            "category": "Publication",
            "summary": "Two papers with A.R. Hayotov and co-authors published in Russian Mathematics, Vol. 70 (2026).",
            "url": "",
        },
        {
            "id": "sb-n-3",
            "date": "2 Nov 2025",
            "category": "Research visit",
            "summary": "Academic staff mobility at Istanbul Ticaret University (Orhun Exchange Program), including a talk at the Department of Mathematics seminar.",
            "url": "",
        },
        {
            "id": "sb-n-4",
            "date": "Sept 2024",
            "category": "Appointment",
            "summary": "Appointed Head of the Department of Exact Sciences and Digital Technologies, Tashkent International University.",
            "url": "",
        },
    ]

    highlights = [
        {
            "id": "sb-hl-1",
            "year": "2026",
            "text": "Fizika-matematika fanlari doktori (DSc) — O‘zFA V.I. Romanovskiy nomidagi Matematika instituti.",
        },
        {
            "id": "sb-hl-2",
            "year": "2017–2026",
            "text": "KAIST (Janubiy Koreya), University of Pisa (Italiya), DGIST (Janubiy Koreya) va Istanbul Ticaret University (Turkiya) da ilmiy tashriflar va tadqiqotlar.",
        },
        {
            "id": "sb-hl-3",
            "year": "2017–2019",
            "text": "«El-Yurt Umidi» jamg‘armasi (2019) va Erasmus+ (2017) xalqaro ilmiy stipendiyalari sovrindori.",
        },
    ]

    skills = [
        "MATLAB",
        "Python",
        "Maple",
        "MathCAD",
        "Visual C++",
        "C#",
        "Java",
        "Computational Mathematics",
        "Numerical Analysis",
        "Optimal Quadrature & Cubature",
        "Spline Theory",
        "Computed Tomography",
        "Informatics & CS Teaching",
        "Programming Olympiad Coaching",
        "Chess Team Coaching",
    ]

    languages = [
        {"id": "sb-lang-1", "name": "O‘zbek tili", "level": "Ona tili"},
        {"id": "sb-lang-2", "name": "Ingliz tili", "level": "B2 (CEFR)"},
        {"id": "sb-lang-3", "name": "Rus tili", "level": "B1–B2 (CEFR)"},
    ]

    projects = [
        {
            "id": "sb-pr-1",
            "title": "Construction of Optimal Methods for Approximate Solution of Differential and Integral Equations in Hilbert Spaces",
            "role": "Loyiha ishtirokchisi (Project member)",
            "funder": "Fundamental ilmiy tadqiqot loyihasi",
            "period": "2017 – 2020",
            "description": "Hilbert fazolarida differensial va integral tenglamalarni taqribiy yechishning optimal usullarini yaratish.",
            "url": "",
            "images": [],
        }
    ]

    awards = [
        {
            "id": "sb-aw-1",
            "title": "«El-Yurt Umidi» jamg‘armasi stipendiyasi",
            "issuer": "O‘zbekiston Respublikasi «El-Yurt Umidi» jamg‘armasi (KAIST, Janubiy Koreya)",
            "year": "2019",
            "description": "KAIST (Korea Advanced Institute of Science and Technology) da ilmiy tadqiqot stajirovkasi uchun stipendiya.",
            "images": [],
        },
        {
            "id": "sb-aw-2",
            "title": "Erasmus+ xalqaro ilmiy tadqiqot stipendiyasi (3 oy)",
            "issuer": "Erasmus+ project 2016-1-IT02-KA107-023568, University of Pisa (Italiya)",
            "year": "2017",
            "description": "Piza universiteti Matematika departamentida Prof. Dario A. Bini guruhida ilmiy tadqiqot.",
            "images": [],
        },
        {
            "id": "sb-aw-3",
            "title": "Ulug‘bek nomidagi davlat stipendiyasi",
            "issuer": "O‘zbekiston Respublikasi",
            "year": "2009",
            "description": "Bakalavriat bosqichidagi yuqori ilmiy va o‘quv natijalari uchun davlat stipendiyasi.",
            "images": [],
        },
    ]

    trips = [
        {
            "id": uid("trip"),
            "title": v["institution"],
            "location": v["country"],
            "date": v["date"],
            "description": v["purpose"],
            "images": [],
        }
        for v in visits
    ]

    gallery = [
        {
            "id": "sb-gal-1",
            "title": "Copa del Rey: FC Barcelona vs Real Murcia",
            "date": "11 Nov 2017",
            "caption": "Barcelona, Spain — Memorable moment during the Erasmus+ research visit in Europe (2017).",
            "url": barcelona_url,
        }
    ]

    # Connect to SQLite DB and update Samandar Babaev's profile + insert publications & supervision
    con = sqlite3.connect(str(DB_PATH))
    cur = con.cursor()

    cur.execute(
        "SELECT sp.id, sp.userId FROM ScholarProfile sp WHERE lower(sp.fullName) LIKE '%babayev samandar%' OR lower(sp.fullName) LIKE '%babaev samandar%'"
    )
    row = cur.fetchone()
    if not row:
        raise RuntimeError("Samandar Babaev profile not found in ScholarProfile!")
    scholar_id, user_id = row
    print(f"Updating ScholarProfile id={scholar_id}, userId={user_id}")

    # Insert all 59 publications (idempotent by normalized title)
    cur.execute(
        """
        SELECT p.id, lower(trim(p.title))
        FROM Publication p
        JOIN PublicationAuthor pa ON pa.publicationId = p.id
        WHERE pa.scholarId = ?
        """,
        (scholar_id,),
    )
    existing_pub_map = {t: pid for pid, t in cur.fetchall()}

    now_ms = int(datetime.now(timezone.utc).timestamp() * 1000)
    selected_pub_ids = []
    inserted_pubs = 0

    for idx, pub in enumerate(pubs):
        norm_title = pub["title"].strip().lower()
        if norm_title in existing_pub_map:
            pid = existing_pub_map[norm_title]
        else:
            pid = f"sbpub{uuid.uuid4().hex[:18]}"
            cur.execute(
                """
                INSERT INTO Publication (
                    id, title, type, quartile, journalOrPublisher, year, doi,
                    citationsCount, isScopusIndexed, isOrcidVerified, isScholarIndexed,
                    source, status, currentStage, submittedById, createdAt, updatedAt
                ) VALUES (?, ?, ?, 'NONE', ?, ?, ?, 0, ?, 1, 0, 'MANUAL', 'APPROVED', 3, ?, ?, ?)
                """,
                (
                    pid,
                    pub["title"],
                    pub["type"],
                    pub["journal"],
                    pub["year"],
                    pub["doi"],
                    1 if pub["type"] in ("SCOPUS", "WOS") else 0,
                    user_id,
                    now_ms,
                    now_ms,
                ),
            )
            pa_id = f"sbpa{uuid.uuid4().hex[:18]}"
            cur.execute(
                """
                INSERT INTO PublicationAuthor (id, publicationId, scholarId, authorOrder, approvalStatus)
                VALUES (?, ?, ?, 1, 'APPROVED')
                """,
                (pa_id, pid, scholar_id),
            )
            existing_pub_map[norm_title] = pid
            inserted_pubs += 1

        if pub["is_selected"]:
            selected_pub_ids.append(pid)

    print(f"Publications: {inserted_pubs} newly inserted, {len(existing_pub_map)} total linked, {len(selected_pub_ids)} selected")

    # Ensure Supervision record for ELMURODOVA SITORA SAIDMURODOVNA
    cur.execute(
        "SELECT id FROM Supervision WHERE scholarId = ? AND lower(studentName) LIKE '%elmurodova%'",
        (scholar_id,),
    )
    if not cur.fetchone():
        sup_id = f"sbsup{uuid.uuid4().hex[:16]}"
        cur.execute(
            """
            INSERT INTO Supervision (id, scholarId, studentName, degreeType, dissertationTitle, year, status, createdAt, updatedAt)
            VALUES (?, ?, ?, 'PHD', ?, 2026, 'APPROVED', ?, ?)
            """,
            (
                sup_id,
                scholar_id,
                "ELMURODOVA SITORA SAIDMURODOVNA",
                "Ph.D. dissertation in Computational Mathematics (2026–2029)",
                now_ms,
                now_ms,
            ),
        )
        print("Inserted PhD supervision record: ELMURODOVA SITORA SAIDMURODOVNA")

    dossier = {
        "heroBio": {"uz": about_uz, "ru": about_ru, "en": about_en},
        "aboutSelf": {"uz": about_uz, "ru": about_ru, "en": about_en},
        "scientificBio": {"uz": bio_uz, "ru": bio_ru, "en": bio_en},
        "researchInterests": research_interests,
        "highlights": highlights,
        "skills": skills,
        "languages": languages,
        "education": education,
        "positions": positions,
        "researchExperience": research_experience,
        "academicService": academic_service,
        "academicVisits": visits,
        "researchOverview": {
            "text": "Research is in computational mathematics, centred on the construction and analysis of numerical methods. Main themes are optimal quadrature and cubature formulas, approximation, interpolation and spline methods, numerical solution of differential and integral equations, and their applications, including image reconstruction in computed tomography.",
            "images": [],
        },
        "researchDirections": research_directions,
        "internationalCollaborations": international_collaborations,
        "teaching": teaching,
        "news": news,
        "selectedPublicationIds": selected_pub_ids,
        "supervisionNote": "Motivated students interested in numerical analysis, quadrature and cubature formulas, splines, or computed tomography are welcome to get in touch to discuss possible thesis topics.",
        "cvPdfUrl": f"{BASE_URL}/documents/Babaev_Samandar_CV.pdf",
        "activities": {
            "projects": projects,
            "trips": trips,
            "conferences": conferences,
            "awards": awards,
            "gallery": gallery,
        },
    }

    cur.execute(
        """
        UPDATE ScholarProfile
        SET academicDegree = 'DSC',
            academicTitle = 'DOCENT',
            positionUz = 'Kafedra mudiri, DSc, dotsent',
            positionRu = 'Заведующий кафедрой, DSc, доцент',
            positionEn = 'Head of Department, DSc, Associate Professor',
            bioUz = ?,
            bioRu = ?,
            bioEn = ?,
            researchInterests = ?,
            publicEmail = 'samandar.babayev@tiumail.uz',
            orcidId = '0000-0002-1511-0945',
            scopusId = '57214047589',
            isOrcidConnected = 1,
            isScopusConnected = 1,
            academicDossier = ?,
            updatedAt = ?
        WHERE id = ?
        """,
        (
            about_uz,
            about_ru,
            about_en,
            json.dumps(research_interests, ensure_ascii=False),
            json.dumps(dossier, ensure_ascii=False),
            now_ms,
            scholar_id,
        ),
    )

    con.commit()
    con.close()

    # Update data/scholar-links.json with Web of Science & Homepage URL
    links_data = {}
    if LINKS_PATH.exists():
        links_data = json.loads(LINKS_PATH.read_text(encoding="utf-8") or "{}")
    existing_links = links_data.get(scholar_id, {})
    links_data[scholar_id] = {
        "position": "Kafedra mudiri, DSc, dotsent",
        "scientificActivity": existing_links.get("scientificActivity", ""),
        "linkedin": existing_links.get("linkedin", ""),
        "telegram": existing_links.get("telegram", ""),
        "researchGate": existing_links.get("researchGate", ""),
        "wos": "AAW-7818-2020",
        "website": f"{BASE_URL}/",
        "custom": existing_links.get("custom", []),
    }
    LINKS_PATH.write_text(json.dumps(links_data, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Updated data/scholar-links.json with WoS AAW-7818-2020 and Homepage URL")
    print(f"\nSUCCESS! Profile URL: http://localhost:3000/scholars/{scholar_id}")


if __name__ == "__main__":
    main()
