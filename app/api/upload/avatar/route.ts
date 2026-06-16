import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'avatars');
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }
    const userId = session.user.id;
    const formData = await req.formData();
    const file = formData.get('avatar') as File | null;
    if (!file || !file.size) {
      return NextResponse.json({ message: 'Выберите файл' }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ message: 'Допустимы только JPEG, PNG, WebP, GIF' }, { status: 400 });
    }
    if (file.size > 3 * 1024 * 1024) {
      return NextResponse.json({ message: 'Размер файла не более 3 МБ' }, { status: 400 });
    }
    const ext = path.extname(file.name) || (file.type === 'image/png' ? '.png' : '.jpg');
    const filename = `${userId}-${Date.now()}${ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filepath = path.join(UPLOAD_DIR, filename);
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buf);
    const url = `/uploads/avatars/${filename}`;
    await query('UPDATE users SET avatar_url = @url WHERE id = @id', { url, id: parseInt(userId, 10) });
    return NextResponse.json({ url });
  } catch (e) {
    console.error('Upload avatar', e);
    return NextResponse.json({ message: 'Ошибка загрузки' }, { status: 500 });
  }
}
