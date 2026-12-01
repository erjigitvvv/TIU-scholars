import { promises as fs } from 'fs';
import path from 'path';

const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
const ALLOWED_EXTS = ['.pdf', '.doc', '.docx'];

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Fayl tanlanmadi' }, { status: 400 });
    }

    const lowerName = String(file.name || '').toLowerCase();
    const isAllowedExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
    const isAllowedMime =
      file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    if (!isAllowedExt && !isAllowedMime) {
      return Response.json(
        { error: 'Faqat .pdf, .doc yoki .docx formatidagi fayllarni yuklash mumkin' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return Response.json({ error: 'Fayl hajmi 20 MB dan oshmasligi kerak' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeBase = String(file.name || 'publication.pdf')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(-80);
    const filename = `${Date.now()}-${safeBase}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'publications');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return Response.json({
      url: `/uploads/publications/${filename}`,
      fileName: file.name,
      fileSize: file.size,
    });
  } catch (error) {
    console.error('File upload error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
