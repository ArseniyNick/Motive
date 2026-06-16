import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type Row = { id: number; product_id: number | null; catalog_item_id: number | null; quantity: number; title: string; price: string | null; image_url: string | null };

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id ? parseInt(session.user.id, 10) : null;

    if (!userId) {
      return NextResponse.json({ items: [], total: 0 });
    }

    const byProduct = await query<Row>(
      `SELECT ci.id, ci.product_id, ci.catalog_item_id, ci.quantity, p.title, p.price::text as price, p.image_url
       FROM cart_items ci
       LEFT JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = @userId AND ci.product_id IS NOT NULL`,
      { userId }
    );
    const byCatalog = await query<Row>(
      `SELECT ci.id, ci.product_id, ci.catalog_item_id, ci.quantity, c.name as title, c.price::text as price,
        (SELECT image_url FROM catalog_item_images WHERE catalog_item_id = c.id ORDER BY sort_order LIMIT 1) as image_url
       FROM cart_items ci
       LEFT JOIN catalog_items c ON c.id = ci.catalog_item_id
       WHERE ci.user_id = @userId AND ci.catalog_item_id IS NOT NULL`,
      { userId }
    );

    const items = [
      ...byProduct.map((r) => ({ id: r.id, type: 'product' as const, productId: r.product_id, catalogItemId: null, title: r.title, price: r.price != null ? Number(r.price) : null, imageUrl: r.image_url, quantity: r.quantity })),
      ...byCatalog.map((r) => ({ id: r.id, type: 'catalog' as const, productId: null, catalogItemId: r.catalog_item_id, title: r.title, price: r.price != null ? Number(r.price) : null, imageUrl: r.image_url, quantity: r.quantity })),
    ];
    const total = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
    return NextResponse.json({ items, total });
  } catch (e) {
    console.error('Cart GET', e);
    return NextResponse.json({ items: [], total: 0 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Войдите в аккаунт, чтобы добавить в корзину' }, { status: 401 });
    }
    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    const { productId, catalogItemId, quantity = 1 } = body;
    if (!productId && !catalogItemId) {
      return NextResponse.json({ message: 'Укажите товар' }, { status: 400 });
    }

    const pid = productId != null ? parseInt(productId, 10) : null;
    const cid = catalogItemId != null ? parseInt(catalogItemId, 10) : null;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const existing = pid != null
      ? await query<{ id: number }>('SELECT id FROM cart_items WHERE user_id = @userId AND product_id = @pid', { userId, pid })
      : await query<{ id: number }>('SELECT id FROM cart_items WHERE user_id = @userId AND catalog_item_id = @cid', { userId, cid: cid! });
    if (existing.length > 0) {
      await query('UPDATE cart_items SET quantity = quantity + @qty, updated_at = NOW() WHERE id = @id', { qty, id: existing[0].id });
    } else {
      await query(
        'INSERT INTO cart_items (user_id, product_id, catalog_item_id, quantity) VALUES (@userId, @pid, @cid, @qty)',
        { userId, pid: pid ?? null, cid: cid ?? null, qty }
      );
    }
    return NextResponse.json({ message: 'Добавлено в корзину' });
  } catch (e) {
    console.error('Cart POST', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
