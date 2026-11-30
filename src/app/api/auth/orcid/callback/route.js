import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { connectScholarOrcid, syncScholarAcademicDossier } from '@/lib/academicSync';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';

    if (error || !code) {
      return NextResponse.redirect(
        new URL(`/dashboard?error=${encodeURIComponent(error || 'ORCID ulanishi bekor qilindi')}`, appUrl)
      );
    }

    let userId = null;
    if (state) {
      try {
        const decoded = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));
        userId = decoded.userId;
      } catch {}
    }

    const scholar = await prisma.scholarProfile.findFirst({
      where: userId ? { userId } : {},
    });

    if (!scholar) {
      return NextResponse.redirect(new URL('/dashboard?error=scholar_not_found', appUrl));
    }

    const clientId = process.env.ORCID_CLIENT_ID;
    const clientSecret = process.env.ORCID_CLIENT_SECRET;
    const redirectUri = `${appUrl}/api/auth/orcid/callback`;

    // Exchange authorization code for token and verified ORCID ID
    const tokenRes = await fetch('https://orcid.org/oauth/token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.orcid) {
      return NextResponse.redirect(
        new URL(
          `/dashboard?error=${encodeURIComponent(tokenData.error_description || 'ORCID tasdiqlashda xatolik')}`,
          appUrl
        )
      );
    }

    const verifiedOrcid = tokenData.orcid;

    // Connect with strict verification and anti-cheating
    const connectResult = await connectScholarOrcid(scholar.id, verifiedOrcid);
    if (!connectResult.success) {
      return NextResponse.redirect(
        new URL(`/dashboard?error=${encodeURIComponent(connectResult.error)}`, appUrl)
      );
    }

    // Auto sync works
    await syncScholarAcademicDossier(scholar.id).catch(console.error);

    return NextResponse.redirect(new URL('/dashboard?orcid_verified=1', appUrl));
  } catch (err) {
    console.error('ORCID Callback Error:', err);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
    return NextResponse.redirect(new URL('/dashboard?error=server_error', appUrl));
  }
}
