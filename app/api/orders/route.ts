import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type CartRow = { id: number; product_id: number | null; catalog_item_id: number | null; quantity: number; title: string; price: string; image_url: string | null };

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Войдите в аккаунт' }, { status: 401 });
    }
    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    const { customerName, customerEmail, customerPhone, shippingAddress, notes } = body;
    if (!customerName?.trim() || !customerEmail?.trim() || !shippingAddress?.trim()) {
      return NextResponse.json({ message: 'Заполните имя, email и адрес доставки' }, { status: 400 });
    }

    const byProduct = await query<CartRow>(
      `SELECT ci.id, ci.product_id, ci.catalog_item_id, ci.quantity, p.title, p.price::text as price, p.image_url
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = @userId`,
      { userId }
    );
    const byCatalog = await query<CartRow>(
      `SELECT ci.id, ci.product_id, ci.catalog_item_id, ci.quantity, c.name as title, c.price::text as price,
        (SELECT image_url FROM catalog_item_images WHERE catalog_item_id = c.id ORDER BY sort_order LIMIT 1) as image_url
       FROM cart_items ci
       JOIN catalog_items c ON c.id = ci.catalog_item_id
       WHERE ci.user_id = @userId`,
      { userId }
    );
    const cartRows = [...byProduct, ...byCatalog];
    if (cartRows.length === 0) {
      return NextResponse.json({ message: 'Корзина пуста' }, { status: 400 });
    }

    const totalAmount = cartRows.reduce((sum, r) => sum + Number(r.price) * r.quantity, 0);
    const orderNumber = `ORD-${Date.now()}`;

    await query(
      `INSERT INTO orders (user_id, order_number, status, total_amount, shipping_cost, customer_name, customer_email, customer_phone, shipping_address, notes)
       VALUES (@userId, @orderNumber, 'pending', @totalAmount, 0, @customerName, @customerEmail, @customerPhone, @shippingAddress, @notes)`,
      {
        userId,
        orderNumber,
        totalAmount,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone ? String(customerPhone).trim() : null,
        shippingAddress: shippingAddress.trim(),
        notes: notes ? String(notes).trim() : null,
      }
    );

    const orderRows = await query<{ id: number }>('SELECT id FROM orders WHERE order_number = @orderNumber', { orderNumber });
    const orderId = orderRows[0]?.id;
    if (!orderId) {
      return NextResponse.json({ message: 'Ошибка создания заказа' }, { status: 500 });
    }

    for (const r of cartRows) {
      await query(
        `INSERT INTO order_items (order_id, product_id, catalog_item_id, title, price, quantity, image_url)
         VALUES (@orderId, @productId, @catalogItemId, @title, @price, @quantity, @imageUrl)`,
        {
          orderId,
          productId: r.product_id,
          catalogItemId: r.catalog_item_id,
          title: r.title,
          price: Number(r.price),
          quantity: r.quantity,
          imageUrl: r.image_url,
        }
      );
    }

    await query('DELETE FROM cart_items WHERE user_id = @userId', { userId });

    return NextResponse.json({ orderId, orderNumber });
  } catch (e) {
    console.error('Orders POST', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
