import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type Row = { id: number; product_id: number | null; catalog_item_id: number | null; title: string; price: string | null; image_url: string | null };

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ items: [] });
    }
    const userId = parseInt(session.user.id, 10);

    const byProduct = await query<Row>(
      `SELECT w.id, w.product_id, w.catalog_item_id, p.title, p.price::text as price, p.image_url
       FROM wishlist w
       LEFT JOIN products p ON p.id = w.product_id
       WHERE w.user_id = @userId AND w.product_id IS NOT NULL`,
      { userId }
    );
    const byCatalog = await query<Row>(
      `SELECT w.id, w.product_id, w.catalog_item_id, c.name as title, c.price::text as price,
        (SELECT image_url FROM catalog_item_images WHERE catalog_item_id = c.id ORDER BY sort_order LIMIT 1) as image_url
       FROM wishlist w
       LEFT JOIN catalog_items c ON c.id = w.catalog_item_id
       WHERE w.user_id = @userId AND w.catalog_item_id IS NOT NULL`,
      { userId }
    );

    const items = [
      ...byProduct.map((r) => ({ id: r.id, type: 'product' as const, productId: r.product_id, catalogItemId: null, title: r.title, price: r.price != null ? Number(r.price) : null, imageUrl: r.image_url })),
      ...byCatalog.map((r) => ({ id: r.id, type: 'catalog' as const, productId: null, catalogItemId: r.catalog_item_id, title: r.title, price: r.price != null ? Number(r.price) : null, imageUrl: r.image_url })),
    ];
    return NextResponse.json({ items });
  } catch (e) {
    console.error('Wishlist GET', e);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Войдите в аккаунт' }, { status: 401 });
    }
    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    const { productId, catalogItemId } = body;
    if (!productId && !catalogItemId) {
      return NextResponse.json({ message: 'Укажите товар' }, { status: 400 });
    }

    const pid = productId != null ? parseInt(productId, 10) : null;
    const cid = catalogItemId != null ? parseInt(catalogItemId, 10) : null;
    if ((pid != null && isNaN(pid)) || (cid != null && isNaN(cid))) {
      return NextResponse.json({ message: 'Неверный ID' }, { status: 400 });
    }

    const exists = pid != null
      ? await query<{ id: number }>('SELECT id FROM wishlist WHERE user_id = @userId AND product_id = @pid', { userId, pid })
      : await query<{ id: number }>('SELECT id FROM wishlist WHERE user_id = @userId AND catalog_item_id = @cid', { userId, cid: cid! });
    if (exists.length > 0) {
      return NextResponse.json({ message: 'Уже в избранном' });
    }
    await query(
      'INSERT INTO wishlist (user_id, product_id, catalog_item_id) VALUES (@userId, @pid, @cid)',
      { userId, pid: pid ?? null, cid: cid ?? null }
    );
    return NextResponse.json({ message: 'Добавлено в избранное' });
  } catch (e) {
    console.error('Wishlist POST', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
