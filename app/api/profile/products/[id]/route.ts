import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }

    const { id: paramId } = await params;
    const productId = parseInt(paramId, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ message: 'Неверный ID товара' }, { status: 400 });
    }

    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    const { title, description, price, imageUrl } = body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json({ message: 'Укажите название товара' }, { status: 400 });
    }

    const result = await query<{ id: number }>(
      `UPDATE products SET title = @title, description = @description, price = @price, image_url = @imageUrl
       WHERE id = @productId AND user_id = @userId RETURNING id`,
      {
        productId,
        userId,
        title: title.trim(),
        description: description != null && typeof description === 'string' ? description.trim() || null : null,
        price: price != null && !Number.isNaN(Number(price)) ? Number(price) : null,
        imageUrl: imageUrl != null && typeof imageUrl === 'string' ? imageUrl.trim() || null : null,
      }
    );

    if (result.length === 0) {
      return NextResponse.json({ message: 'Товар не найден или доступ запрещён' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Товар обновлён' });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }

    const { id: paramId } = await params;
    const productId = parseInt(paramId, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ message: 'Неверный ID товара' }, { status: 400 });
    }

    const userId = parseInt(session.user.id, 10);
    const result = await query<{ user_id: number }>(
      'DELETE FROM products WHERE id = @productId AND user_id = @userId RETURNING user_id',
      { productId, userId }
    );

    if (result.length === 0) {
      return NextResponse.json({ message: 'Товар не найден или доступ запрещён' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Товар удалён' });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
