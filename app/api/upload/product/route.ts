import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'products');
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }
    const userId = session.user.id;
    const formData = await req.formData();
    const file = formData.get('image') as File | null;
    if (!file || !file.size) {
      return NextResponse.json({ message: 'Выберите файл' }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ message: 'Допустимы только JPEG, PNG, WebP, GIF' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: 'Размер файла не более 5 МБ' }, { status: 400 });
    }
    const ext = path.extname(file.name) || (file.type === 'image/png' ? '.png' : '.jpg');
    const filename = `u${userId}-${Date.now()}${ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filepath = path.join(UPLOAD_DIR, filename);
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buf);
    const url = `/uploads/products/${filename}`;
    return NextResponse.json({ url });
  } catch (e) {
    console.error('Upload product image', e);
    return NextResponse.json({ message: 'Ошибка загрузки' }, { status: 500 });
  }
}
