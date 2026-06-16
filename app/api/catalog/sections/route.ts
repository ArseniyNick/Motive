import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

type ProductRow = { id: number; title: string; description: string | null; price: string; image_url: string | null; user_id: number; user_name: string; user_nickname: string | null };

export async function GET() {
  try {
    const rows = await query<ProductRow>(
      `SELECT p.id, p.title, p.description, p.price::text as price, p.image_url, p.user_id,
              u.name as user_name, u.nickname as user_nickname
       FROM products p
       JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC`
    );
    const byUser = new Map<number, { user: { id: number; name: string; displayName: string }; products: typeof rows }>();
    for (const r of rows) {
      if (!byUser.has(r.user_id)) {
        byUser.set(r.user_id, {
          user: { id: r.user_id, name: r.user_name, displayName: r.user_nickname ? `@${r.user_nickname}` : `Мастер #${r.user_id}` },
          products: [],
        });
      }
      const section = byUser.get(r.user_id)!;
      if (section.products.length < 6) section.products.push(r);
    }
    const sections = Array.from(byUser.values()).map((s) => ({
      user: s.user,
      products: s.products.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price != null ? Number(p.price) : null,
        imageUrl: p.image_url,
      })),
    }));
    return NextResponse.json({ sections });
  } catch (e) {
    console.error('Catalog sections', e);
    return NextResponse.json({ sections: [] });
  }
}
