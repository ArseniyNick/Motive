import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type OrderRow = { id: number; order_number: string; status: string; total_amount: string; created_at: Date };
type ItemRow = { order_id: number; title: string; price: string; quantity: number };

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }
    const userId = parseInt(session.user.id, 10);

    const orders = await query<OrderRow>(
      `SELECT id, order_number, status, total_amount, created_at
       FROM orders WHERE user_id = @userId ORDER BY created_at DESC`,
      { userId }
    );

    const orderIds = orders.map((o) => o.id);
    let items: ItemRow[] = [];
    if (orderIds.length > 0) {
      const placeholders = orderIds.map((_, i) => `$${i + 1}`).join(',');
      items = await query<ItemRow>(
        `SELECT order_id, title, price, quantity FROM order_items WHERE order_id IN (${placeholders})`,
        orderIds
      );
    }

    const itemsByOrder = new Map<number, { title: string; price: number; quantity: number }[]>();
    for (const i of items) {
      if (!itemsByOrder.has(i.order_id)) itemsByOrder.set(i.order_id, []);
      itemsByOrder.get(i.order_id)!.push({
        title: i.title,
        price: Number(i.price),
        quantity: i.quantity,
      });
    }

    const result = orders.map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      status: o.status,
      totalAmount: Number(o.total_amount),
      createdAt: o.created_at,
      items: itemsByOrder.get(o.id) ?? [],
    }));

    return NextResponse.json({ orders: result });
  } catch (e) {
    console.error('Profile orders GET', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
