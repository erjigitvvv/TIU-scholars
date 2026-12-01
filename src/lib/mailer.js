import nodemailer from 'nodemailer';

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || 'https://scholar.tiu.uz').replace(/\/+$/, '');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendMail({ to, subject, html, text }) {
  if (!to) return { sent: false, reason: 'missing_recipient' };
  const normalized = String(to).trim().toLowerCase();
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || `"TIU Scholars" <${process.env.SMTP_USER || 'no-reply@tiu.uz'}>`;

  if (!transporter) {
    console.log('\n========================================');
    console.log('[EMAIL NOTIFICATION - SMTP NOT CONFIGURED]');
    console.log(`To: ${normalized}`);
    console.log(`Subject: ${subject}`);
    if (text) console.log(`Message: ${text}`);
    console.log('========================================\n');
    return { sent: false, simulated: true };
  }

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: normalized,
      subject,
      html,
      text,
    });
    console.log(`[Email Sent] To: ${normalized} | Subject: ${subject}`);
    return { sent: true };
  } catch (err) {
    console.error('[Email Send Error]', err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Moderator olim arizasini qabul qilganida (ACTIVE) yoki rad etganida (REJECTED)
 * avtomatik email xabarnoma yuborish
 */
export async function sendScholarStatusEmail({
  to,
  fullName,
  status,
  rejectionReason = '',
  facultyName = '',
  departmentName = '',
}) {
  const appUrl = getAppUrl();
  const safeName = escapeHtml(fullName || 'Hurmatli olim');
  const safeDept = escapeHtml([facultyName, departmentName].filter(Boolean).join(' — '));

  if (status === 'ACTIVE') {
    const subject = 'TIU Scholars: Hisobingiz moderator tomonidan tasdiqlandi!';
    const text = `Assalomu alaykum, ${fullName || 'Hurmatli olim'}! Tashkent International University Ilmiy salohiyat portalida (TIU Scholars) ro'yxatdan o'tish arizangiz moderator tomonidan muvaffaqiyatli qabul qilindi va tasdiqlandi. Endi shaxsiy kabinetingizga kirishingiz mumkin: ${appUrl}/login`;
    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 18px; background-color: #ffffff; color: #0f172a;">
        <div style="text-align: center; padding-bottom: 18px; border-bottom: 1px solid #f1f5f9;">
          <h2 style="color: #0F294A; margin: 0; font-size: 20px;">Tashkent International University</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">Ilmiy salohiyat va tadqiqotchilar portali (TIU Scholars)</p>
        </div>

        <div style="padding: 22px 0;">
          <div style="display: inline-block; padding: 6px 14px; border-radius: 999px; background-color: #ecfdf5; color: #047857; font-size: 12px; font-weight: 700; border: 1px solid #a7f3d0; margin-bottom: 14px;">
            ✓ Ariza tasdiqlandi
          </div>
          <h3 style="margin: 0 0 10px; font-size: 18px; color: #0F294A;">Assalomu alaykum, ${safeName}!</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 14px;">
            Sizning <strong>TIU Scholars</strong> portalida ro‘yxatdan o‘tish arizangiz Ilmiy bo‘lim moderatori tomonidan muvaffaqiyatli qabul qilindi va tasdiqlandi.
          </p>
          ${
            safeDept
              ? `<div style="padding: 12px 16px; background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; font-size: 13px; color: #475569; margin-bottom: 18px;">
                  <strong>Biriktirilgan bo‘linma:</strong> ${safeDept}
                </div>`
              : ''
          }
          <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 22px;">
            Endi ro‘yxatdan o‘tishda kiritgan email manzilingiz va parolingiz orqali shaxsiy kabinetingizga kirib, ilmiy maqolalaringiz, grantlaringiz va xalqaro profillaringizni boshqarishingiz mumkin.
          </p>
          <div style="text-align: center;">
            <a href="${appUrl}/login" style="display: inline-block; padding: 12px 28px; background-color: #0F294A; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 12px;">
              Shaxsiy kabinetga kirish →
            </a>
          </div>
        </div>

        <div style="padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
          Ushbu xabar TIU Scholars tizimi tomonidan avtomatik yuborildi.
        </div>
      </div>
    `;
    return sendMail({ to, subject, html, text });
  }

  if (status === 'REJECTED') {
    const safeReason = escapeHtml(rejectionReason || 'Ma’lumotlarni aniqlashtirish talab etiladi.');
    const subject = 'TIU Scholars: Ro‘yxatdan o‘tish arizangiz holati';
    const text = `Assalomu alaykum, ${fullName || 'Hurmatli olim'}. TIU Scholars portalidagi arizangiz moderator tomonidan rad etildi. Sabab: ${rejectionReason || 'Ko‘rsatilmagan'}`;
    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 18px; background-color: #ffffff; color: #0f172a;">
        <div style="text-align: center; padding-bottom: 18px; border-bottom: 1px solid #f1f5f9;">
          <h2 style="color: #0F294A; margin: 0; font-size: 20px;">Tashkent International University</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">Ilmiy salohiyat va tadqiqotchilar portali (TIU Scholars)</p>
        </div>

        <div style="padding: 22px 0;">
          <div style="display: inline-block; padding: 6px 14px; border-radius: 999px; background-color: #fef2f2; color: #b91c1c; font-size: 12px; font-weight: 700; border: 1px solid #fecaca; margin-bottom: 14px;">
            Ariza rad etildi
          </div>
          <h3 style="margin: 0 0 10px; font-size: 18px; color: #0F294A;">Assalomu alaykum, ${safeName}!</h3>
          <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 14px;">
            Sizning ro‘yxatdan o‘tish arizangiz Ilmiy bo‘lim moderatori tomonidan ko‘rib chiqildi va hozircha tasdiqlanmadi.
          </p>
          <div style="padding: 12px 16px; background-color: #fef2f2; border-radius: 12px; border: 1px solid #fecaca; font-size: 13px; color: #991b1b; margin-bottom: 18px;">
            <strong>Sabab:</strong> ${safeReason}
          </div>
          <p style="font-size: 13px; line-height: 1.6; color: #475569; margin: 0;">
            Qo‘shimcha ma’lumot olish yoki qayta topshirish uchun universitet Ilmiy bo‘limiga murojaat qilishingiz mumkin.
          </p>
        </div>

        <div style="padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
          Ushbu xabar TIU Scholars tizimi tomonidan avtomatik yuborildi.
        </div>
      </div>
    `;
    return sendMail({ to, subject, html, text });
  }

  return { sent: false, reason: 'unsupported_status' };
}

/**
 * Moderator nashr, grant, ilmiy rahbarlik yoki loyihani tasdiqlaganida/rad etganida
 * olim pochtasiga avtomatik xabarnoma yuborish
 */
export async function sendModerationStatusEmail({
  to,
  fullName,
  itemLabel = 'Ilmiy ish',
  itemTitle = '',
  isApproved = true,
  rejectionReason = '',
  link = '/dashboard',
}) {
  const appUrl = getAppUrl();
  const safeName = escapeHtml(fullName || 'Hurmatli olim');
  const safeLabel = escapeHtml(itemLabel);
  const safeTitle = escapeHtml(itemTitle || itemLabel);
  const safeReason = escapeHtml(rejectionReason || '');

  const subject = `TIU Scholars: ${itemLabel} ${isApproved ? 'tasdiqlandi' : 'rad etildi'}`;
  const text = isApproved
    ? `Assalomu alaykum, ${fullName || 'Hurmatli olim'}! Sizning "${itemTitle || itemLabel}" nomli arizangiz moderator tomonidan tasdiqlandi. Kabinet: ${appUrl}${link}`
    : `Assalomu alaykum, ${fullName || 'Hurmatli olim'}. "${itemTitle || itemLabel}" moderator tomonidan rad etildi. Sabab: ${rejectionReason || 'Ko‘rsatilmagan'}`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 18px; background-color: #ffffff; color: #0f172a;">
      <div style="text-align: center; padding-bottom: 18px; border-bottom: 1px solid #f1f5f9;">
        <h2 style="color: #0F294A; margin: 0; font-size: 20px;">Tashkent International University</h2>
        <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">TIU Scholars — Moderatsiya xabarnomasi</p>
      </div>

      <div style="padding: 22px 0;">
        <div style="display: inline-block; padding: 6px 14px; border-radius: 999px; background-color: ${isApproved ? '#ecfdf5' : '#fef2f2'}; color: ${isApproved ? '#047857' : '#b91c1c'}; font-size: 12px; font-weight: 700; border: 1px solid ${isApproved ? '#a7f3d0' : '#fecaca'}; margin-bottom: 14px;">
          ${isApproved ? `✓ ${safeLabel} tasdiqlandi` : `${safeLabel} rad etildi`}
        </div>
        <h3 style="margin: 0 0 10px; font-size: 17px; color: #0F294A;">Assalomu alaykum, ${safeName}!</h3>
        <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 14px;">
          ${
            isApproved
              ? `Siz yuborgan <strong>“${safeTitle}”</strong> moderator tomonidan muvaffaqiyatli tasdiqlandi va ilmiy reyting ko‘rsatkichlaringiz avtomatik yangilandi.`
              : `Siz yuborgan <strong>“${safeTitle}”</strong> moderator tomonidan qayta ko‘rib chiqish uchun rad etildi.`
          }
        </p>
        ${
          !isApproved && safeReason
            ? `<div style="padding: 12px 16px; background-color: #fef2f2; border-radius: 12px; border: 1px solid #fecaca; font-size: 13px; color: #991b1b; margin-bottom: 18px;">
                <strong>Sabab:</strong> ${safeReason}
              </div>`
            : ''
        }
        <div style="text-align: center; margin-top: 20px;">
          <a href="${appUrl}${link}" style="display: inline-block; padding: 12px 26px; background-color: #0F294A; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 12px;">
            Kabinetda ko‘rish →
          </a>
        </div>
      </div>

      <div style="padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
        Ushbu xabar TIU Scholars tizimi tomonidan avtomatik yuborildi.
      </div>
    </div>
  `;

  return sendMail({ to, subject, html, text });
}
