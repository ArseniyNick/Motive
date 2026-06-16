import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type ProductRow = { id: number; title: string; description: string | null; price: string | null; image_url: string | null; created_at: Date };

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }

    const userId = parseInt(session.user.id, 10);
    const rows = await query<ProductRow>(
      'SELECT id, title, description, price, image_url, created_at FROM products WHERE user_id = @userId ORDER BY created_at DESC',
      { userId }
    );

    const products = rows.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price != null ? Number(p.price) : null,
      imageUrl: p.image_url,
      createdAt: p.created_at,
    }));

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Get my products error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, price, imageUrl } = body;
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json({ message: 'Укажите название товара' }, { status: 400 });
    }

    const userId = parseInt(session.user.id, 10);
    await query(
      'INSERT INTO products (user_id, title, description, price, image_url) VALUES (@userId, @title, @description, @price, @imageUrl)',
      {
        userId,
        title: title.trim(),
        description: description && typeof description === 'string' ? description.trim() : null,
        price: price != null && !Number.isNaN(Number(price)) ? Number(price) : null,
        imageUrl: imageUrl && typeof imageUrl === 'string' ? imageUrl.trim() : null,
      }
    );

    return NextResponse.json({ message: 'Товар добавлен' }, { status: 201 });
  } catch (error) {
    console.error('Add product error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
