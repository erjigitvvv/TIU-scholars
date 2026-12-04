import { promises as fs } from 'fs';
import path from 'path';
import { getActiveScholar } from '@/lib/auth';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(request) {
  try {
    const scholar = await getActiveScholar();
    if (!scholar) {
      return Response.json({ error: 'Avtorizatsiyadan o‘tilmagan' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Rasm tanlanmadi' }, { status: 400 });
    }

    const lowerName = String(file.name || '').toLowerCase();
    const validExt = /\.(jpe?g|png|webp|gif)$/.test(lowerName);
    if (!ALLOWED_MIME.includes(file.type) && !validExt) {
      return Response.json(
        { error: 'Faqat JPG, PNG, WEBP yoki GIF formatidagi rasm yuklash mumkin' },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      return Response.json({ error: 'Rasm hajmi 5 MB dan oshmasligi kerak' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = lowerName.match(/\.(jpe?g|png|webp|gif)$/)?.[0] || '.jpg';
    const filename = `${scholar.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'dossier');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return Response.json({
      success: true,
      url: `/uploads/dossier/${filename}`,
    });
  } catch (error) {
    console.error('Dossier image upload error:', error);
    return Response.json({ error: error.message || 'Rasm yuklashda xatolik' }, { status: 500 });
  }
}
