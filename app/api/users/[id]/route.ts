import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

type UserRow = { id: number; name: string; nickname: string | null };
type ProductRow = { id: number; title: string; description: string | null; price: string | null; image_url: string | null; created_at: Date };

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam, 10);
    if (isNaN(id)) {
      return NextResponse.json({ message: 'Неверный ID' }, { status: 400 });
    }

    const users = await query<UserRow>('SELECT id, name, nickname FROM users WHERE id = @id', { id });
    if (!users.length) {
      return NextResponse.json({ message: 'Пользователь не найден' }, { status: 404 });
    }

    const products = await query<ProductRow>(
      'SELECT id, title, description, price, image_url, created_at FROM products WHERE user_id = @userId ORDER BY created_at DESC',
      { userId: id }
    );

    const u = users[0];
    return NextResponse.json({
      user: { id: u.id, name: u.name, nickname: u.nickname, displayName: u.nickname ? `@${u.nickname}` : `Мастер #${u.id}` },
      products: products.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price != null ? Number(p.price) : null,
        imageUrl: p.image_url,
        createdAt: p.created_at,
      })),
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
