import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

type Row = { id: number; title: string; description: string | null; price: string; image_url: string | null; user_id: number; user_name: string; user_nickname: string | null };

export async function GET(req: NextRequest) {
  try {
    const limit = Math.min(10, Math.max(1, parseInt(req.nextUrl.searchParams.get('limit') || '3', 10)));
    const rows = await query<Row>(
      `SELECT p.id, p.title, p.description, p.price::text as price, p.image_url, p.user_id,
              u.name as user_name, u.nickname as user_nickname
       FROM products p
       JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC
       LIMIT @limit`,
      { limit }
    );
    const products = rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      price: r.price != null ? Number(r.price) : null,
      imageUrl: r.image_url,
      author: {
        id: r.user_id,
        name: r.user_name,
        displayName: r.user_nickname ? `@${r.user_nickname}` : `Мастер #${r.user_id}`,
      },
    }));
    return NextResponse.json({ products });
  } catch (e) {
    console.error('Latest products', e);
    return NextResponse.json({ products: [] });
  }
}
