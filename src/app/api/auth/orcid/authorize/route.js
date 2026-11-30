import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const clientId = process.env.ORCID_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
    const redirectUri = `${appUrl}/api/auth/orcid/callback`;
    const state = Buffer.from(JSON.stringify({ userId: user.id, t: Date.now() })).toString('base64');

    if (!clientId) {
      // Production kalit hali .env ga kiritilmagan bo'lsa
      return NextResponse.json(
        {
          configured: false,
          message: 'ORCID OAuth 2.0 Client ID hali tizim .env fayliga kiritilmagan.',
          hint: 'Anti-cheating himoyasi faol: Olimlar o‘z ORCID ID larini kiritganda, tizim F.I.Sh. va orcid.org orqali rasman solishtirib tekshiradi.',
        },
        { status: 200 }
      );
    }

    const orcidAuthUrl = `https://orcid.org/oauth/authorize?client_id=${clientId}&response_type=code&scope=/authenticate&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}`;

    return NextResponse.redirect(orcidAuthUrl);
  } catch (err) {
    console.error('ORCID Authorize Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
