import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const isCheck = searchParams.get('check') === '1';

    const user = await getCurrentUser();
    if (!user) {
      if (isCheck) {
        return NextResponse.json({ configured: false, error: 'Avtorizatsiyadan o‘tilmagan' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const clientId = process.env.ORCID_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const redirectUri = `${appUrl}/api/auth/orcid/callback`;
    const state = Buffer.from(JSON.stringify({ userId: user.id, t: Date.now() })).toString('base64');

    if (!clientId) {
      if (isCheck) {
        return NextResponse.json(
          {
            configured: false,
            message:
              'ORCID OAuth 2.0 kaliti (.env) hali ulanmagan. Pastdagi ORCID ID maydoni orqali to‘g‘ridan-to‘g‘ri orcid.org bilan tasdiqlab ulashingiz mumkin.',
          },
          { status: 200 }
        );
      }
      return NextResponse.redirect(
        new URL(
          `/dashboard?orcid_notice=${encodeURIComponent(
            'ORCID OAuth 2.0 kaliti hali ulanmagan — ORCID ID raqamingizni qo‘lda kiritib tasdiqlashingiz mumkin.'
          )}`,
          appUrl
        )
      );
    }

    const orcidAuthUrl = `https://orcid.org/oauth/authorize?client_id=${clientId}&response_type=code&scope=/authenticate&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}`;

    if (isCheck) {
      return NextResponse.json({ configured: true, authorizeUrl: orcidAuthUrl });
    }

    return NextResponse.redirect(orcidAuthUrl);
  } catch (err) {
    console.error('ORCID Authorize Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
