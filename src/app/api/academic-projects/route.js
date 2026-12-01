import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { recalculateScholarMetrics } from '@/lib/scoring';
import { sendTelegramMessage } from '@/lib/telegram';
import { sendMail } from '@/lib/mailer';

function getCodePrefix(type) {
  switch (type) {
    case 'ARTICLE':
      return 'TIU-ART';
    case 'THESIS':
      return 'TIU-THS';
    case 'DISSERTATION':
      return 'TIU-DIS';
    case 'AUTOREFERAT':
      return 'TIU-AUT';
    case 'MONOGRAPH':
      return 'TIU-MNG';
    case 'GRANT':
      return 'TIU-GRT';
    default:
      return 'TIU-PRJ';
  }
}

function mapProjectTypeToPubType(type, doi) {
  if (type === 'THESIS') return 'CONFERENCE';
  if (type === 'MONOGRAPH') return 'MONOGRAPH';
  if (type === 'DISSERTATION' || type === 'AUTOREFERAT') return 'LOCAL_JOURNAL';
  if (doi && String(doi).trim()) return 'SCOPUS';
  return 'INTERNATIONAL_JOURNAL';
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Avtorizatsiyadan o‘tilmagan' }, { status: 401 });
    }

    const projects = await prisma.academicProject.findMany({
      where: {
        OR: [
          { creatorId: user.id },
          {
            collaborators: {
              some: {
                OR: [{ userId: user.id }, { scholarEmail: user.email }],
              },
            },
          },
        ],
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            scholarProfile: {
              select: {
                id: true,
                fullName: true,
                photoUrl: true,
                academicDegree: true,
                academicTitle: true,
              },
            },
          },
        },
        collaborators: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                scholarProfile: {
                  select: {
                    id: true,
                    fullName: true,
                    photoUrl: true,
                    telegramUsername: true,
                  },
                },
              },
            },
          },
        },
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 3,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: projects });
  } catch (err) {
    console.error('GET /api/academic-projects error:', err);
    return NextResponse.json({ success: false, error: 'Loyihalarni yuklashda xatolik' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Avtorizatsiyadan o‘tilmagan' }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      type = 'ARTICLE',
      abstract = '',
      keywords = '',
      targetJournal = '',
      journalOrPublisher = '',
      volume = '',
      issue = '',
      pages = '',
      targetConference = '',
      grantFunder = '',
      budgetTotal = null,
      doi = '',
      url = '',
      publicationDate = '',
      fileUrl = '',
      fileName = '',
      fileSize = null,
      coAuthors = [],
      referencesList = [],
      contentBlocks = null,
      autoAddPublication = true,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { success: false, error: 'Loyiha mavzusi / sarlavhasi kiritilishi shart' },
        { status: 400 }
      );
    }

    const cleanTitle = title.trim();
    const cleanDoi = doi ? String(doi).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : null;
    const cleanUrl = url ? String(url).trim() : null;
    const resolvedJournalBase = (journalOrPublisher || targetJournal || targetConference || '').trim();
    const volIssuePages = [
      volume ? `Vol. ${volume}` : '',
      issue ? `No. ${issue}` : '',
      pages ? `pp. ${pages}` : '',
    ]
      .filter(Boolean)
      .join(', ');
    const fullJournalDisplay = [resolvedJournalBase, volIssuePages].filter(Boolean).join(' — ') || 'TIU Ilmiy Nashr';

    const parsedYear = publicationDate
      ? parseInt(String(publicationDate).slice(0, 4), 10) || new Date().getFullYear()
      : new Date().getFullYear();

    // Generate unique project code
    const year = new Date().getFullYear();
    const prefix = getCodePrefix(type);
    const count = await prisma.academicProject.count({ where: { type } });
    const randomSuffix = String(Math.floor(100 + Math.random() * 900));
    const code = `${prefix}-${year}-${String(count + 1).padStart(4, '0')}`;

    const creatorProfile = await prisma.scholarProfile.findFirst({
      where: { userId: user.id },
      select: { id: true, fullName: true },
    });

    const creatorName = creatorProfile?.fullName || user.email;

    // Normalize coAuthors (platform + external)
    const normalizedCoAuthors = Array.isArray(coAuthors)
      ? coAuthors.filter((c) => c && (c.fullName || c.email || c.scholarId))
      : [];

    const totalAuthors = 1 + normalizedCoAuthors.length;
    const equalShare = parseFloat((100 / totalAuthors).toFixed(1));

    // Build ProjectCollaborator create array (deduplicated by email)
    const usedEmails = new Set([user.email.toLowerCase()]);
    const collaboratorCreates = [
      {
        userId: user.id,
        scholarEmail: user.email,
        scholarName: creatorName,
        role: 'CORRESPONDING',
        creditRoles: JSON.stringify(['Conceptualization', 'Writing - original draft']),
        sharePercent: equalShare,
        inviteStatus: 'ACCEPTED',
        consentSignedAt: new Date(),
      },
    ];

    const platformCoAuthorsToNotify = [];

    for (let i = 0; i < normalizedCoAuthors.length; i += 1) {
      const ca = normalizedCoAuthors[i];
      const isExternal = Boolean(ca.isExternal || !ca.scholarId);
      let email = String(ca.email || '').trim().toLowerCase();
      if (!email) {
        email = `external-${Date.now()}-${i}-${randomSuffix}@external.tiu.uz`;
      }
      if (usedEmails.has(email)) continue;
      usedEmails.add(email);

      const inviteToken = crypto.randomBytes(16).toString('hex');
      collaboratorCreates.push({
        userId: isExternal ? null : ca.userId || null,
        scholarEmail: email,
        scholarName: String(ca.fullName || email).trim(),
        role: 'CO_AUTHOR',
        creditRoles: JSON.stringify(['Investigation', 'Writing - review & editing']),
        sharePercent: equalShare,
        inviteStatus: isExternal ? 'ACCEPTED' : 'PENDING',
        inviteToken,
        consentSignedAt: isExternal ? new Date() : null,
      });

      if (!isExternal && ca.scholarId && ca.scholarId !== creatorProfile?.id) {
        platformCoAuthorsToNotify.push({
          scholarId: ca.scholarId,
          userId: ca.userId || null,
          fullName: ca.fullName || email,
          email,
          inviteToken,
        });
      }
    }

    const defaultBlocks = contentBlocks || {
      introduction: '',
      methodology: '',
      results: '',
      discussion: '',
      conclusion: '',
      metadata: {
        publicationDate: publicationDate || null,
        volume: volume || null,
        issue: issue || null,
        pages: pages || null,
        externalUrl: cleanUrl || null,
        fileUrl: fileUrl || null,
        fileName: fileName || null,
        externalAuthors: normalizedCoAuthors
          .filter((c) => c.isExternal || !c.scholarId)
          .map((c) => c.fullName),
      },
    };

    const normalizedRefs = Array.isArray(referencesList) ? referencesList : [];

    const project = await prisma.academicProject.create({
      data: {
        code,
        title: cleanTitle,
        type,
        status: autoAddPublication ? 'PUBLISHED' : 'DRAFT',
        abstract: abstract?.trim() || null,
        keywords: keywords?.trim() || null,
        targetJournal: fullJournalDisplay || null,
        targetConference: targetConference?.trim() || null,
        grantFunder: grantFunder?.trim() || null,
        budgetTotal: budgetTotal ? parseFloat(budgetTotal) : null,
        doi: cleanDoi,
        contentBlocks: typeof defaultBlocks === 'string' ? defaultBlocks : JSON.stringify(defaultBlocks),
        referencesList: JSON.stringify(normalizedRefs),
        creatorId: user.id,
        collaborators: {
          create: collaboratorCreates,
        },
        versions: {
          create: {
            versionTag: 'v1.0',
            fileUrl: fileUrl || null,
            fileName: fileName || null,
            fileSize: fileSize ? parseInt(fileSize, 10) : null,
            changesSummary: fileUrl
              ? `Qo'lyozma fayl (${fileName || 'PDF'}) yuklandi va loyiha tasdiqlandi.`
              : 'Loyiha metama’lumotlari (faylsiz) yaratildi va tasdiqlandi.',
            createdById: user.id,
          },
        },
      },
      include: {
        collaborators: true,
        versions: true,
      },
    });

    // Automatically add Publication to creator's scholar card & cabinet, and attach platform co-authors as PENDING
    let createdPublication = null;
    if (autoAddPublication && creatorProfile) {
      const pubUrl = fileUrl || cleanUrl || (cleanDoi ? `https://doi.org/${cleanDoi}` : null);
      const pubAuthorsCreate = [
        {
          scholarId: creatorProfile.id,
          authorOrder: 1,
          approvalStatus: 'APPROVED',
          approvedAt: new Date(),
        },
      ];

      const seenScholarIds = new Set([creatorProfile.id]);
      let orderCounter = 2;
      for (const co of platformCoAuthorsToNotify) {
        if (!seenScholarIds.has(co.scholarId)) {
          seenScholarIds.add(co.scholarId);
          pubAuthorsCreate.push({
            scholarId: co.scholarId,
            authorOrder: orderCounter++,
            approvalStatus: 'PENDING', // Faqat hammuallif tasdiqlagandan so'ng uning profilida ko'rinadi!
          });
        }
      }

      createdPublication = await prisma.publication.create({
        data: {
          title: cleanTitle,
          type: mapProjectTypeToPubType(type, cleanDoi),
          journalOrPublisher: fullJournalDisplay,
          year: parsedYear,
          doi: cleanDoi,
          url: pubUrl,
          source: cleanDoi ? 'CROSSREF' : 'MANUAL',
          status: 'APPROVED',
          submittedById: user.id,
          authors: {
            create: pubAuthorsCreate,
          },
        },
        include: {
          authors: true,
        },
      });

      await recalculateScholarMetrics(creatorProfile.id).catch((e) =>
        console.warn('Creator metrics recalc warning:', e.message)
      );
    }

    // Send automatic notifications (In-App + Telegram + Email) to all platform co-authors
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://scholar.tiu.uz').replace(/\/+$/, '');
    let notifiedCount = 0;

    for (const co of platformCoAuthorsToNotify) {
      try {
        const coProfile = await prisma.scholarProfile.findUnique({
          where: { id: co.scholarId },
          select: {
            userId: true,
            fullName: true,
            telegramChatId: true,
            user: { select: { email: true } },
          },
        });

        const targetUserId = coProfile?.userId || co.userId;
        if (!targetUserId) continue;

        notifiedCount += 1;

        // 1. In-app Notification
        await prisma.notification.create({
          data: {
            userId: targetUserId,
            type: 'COAUTHOR_INVITE',
            title: '🤝 Yangi hammualliflik taklifi',
            message: `${creatorName} sizni «${cleanTitle}» ilmiy nashriga hammuallif sifatida qo‘shdi. Profilingizda ko‘rinishi uchun tasdiqlang.`,
            link: '/dashboard/publications',
          },
        });

        // 2. Telegram Notification
        if (coProfile?.telegramChatId) {
          await sendTelegramMessage({
            chatId: coProfile.telegramChatId,
            text: `🤝 <b>Hammualliflik taklifi!</b>\n\nOlim <b>${creatorName}</b> sizni <b>«${cleanTitle}»</b> nomli ilmiy maqolaga hammuallif sifatida kiritdi.\n\nMaqola sizning ommaviy profilingizda ko‘rinishi uchun kabinetingizdagi <b>Nashrlarim</b> bo‘limidan tasdiqlang:\n${appUrl}/dashboard/publications`,
          }).catch(() => {});
        }

        // 3. Email Notification
        const recipientEmail = coProfile?.user?.email || co.email;
        if (recipientEmail && !recipientEmail.endsWith('@external.tiu.uz')) {
          await sendMail({
            to: recipientEmail,
            subject: `TIU Scholars: Siz «${cleanTitle}» maqolasiga hammuallif sifatida qo‘shildingiz`,
            text: `Assalomu alaykum, ${coProfile?.fullName || co.fullName}! ${creatorName} sizni «${cleanTitle}» nomli ilmiy nashrga hammuallif sifatida qo‘shdi. Tasdiqlash uchun kabinetingizga kiring: ${appUrl}/dashboard/publications`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background: #fff;">
                <h2 style="color: #0F294A; margin: 0 0 8px;">TIU Scholars — Hammualliflik xabarnomasi</h2>
                <p style="font-size: 14px; color: #334155; line-height: 1.6;">
                  Assalomu alaykum, <strong>${coProfile?.fullName || co.fullName}</strong>!
                </p>
                <p style="font-size: 14px; color: #334155; line-height: 1.6;">
                  <strong>${creatorName}</strong> sizni <strong>«${cleanTitle}»</strong> nomli ilmiy ishga hammuallif sifatida qo‘shdi.
                  Maqola sizning shaxsiy sahifangizda va reytingingizda ko‘rinishi uchun hammualliflikni tasdiqlashingiz kerak.
                </p>
                <div style="text-align: center; margin: 22px 0;">
                  <a href="${appUrl}/dashboard/publications" style="display: inline-block; padding: 12px 26px; background: #0F294A; color: #fff; text-decoration: none; font-weight: 700; border-radius: 12px; font-size: 14px;">
                    Hammualliflikni tasdiqlash →
                  </a>
                </div>
              </div>
            `,
          }).catch(() => {});
        }
      } catch (notifyErr) {
        console.warn('Coauthor notify warning:', notifyErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      data: project,
      publication: createdPublication,
      scholarId: creatorProfile?.id || null,
      notifiedCoAuthorsCount: notifiedCount,
    });
  } catch (err) {
    console.error('POST /api/academic-projects error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Loyiha yaratishda xatolik' },
      { status: 500 }
    );
  }
}
