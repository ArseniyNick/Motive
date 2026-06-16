import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: 'Войдите в аккаунт' }, { status: 401 });
    const id = parseInt((await params).id, 10);
    if (isNaN(id)) return NextResponse.json({ message: 'Неверный ID' }, { status: 400 });
    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    const quantity = Math.max(0, parseInt(body.quantity, 10));
    if (quantity === 0) {
      await query('DELETE FROM cart_items WHERE id = @id AND user_id = @userId', { id, userId });
      return NextResponse.json({ message: 'Удалено' });
    }
    await query('UPDATE cart_items SET quantity = @quantity, updated_at = NOW() WHERE id = @id AND user_id = @userId', { quantity, id, userId });
    return NextResponse.json({ message: 'Обновлено' });
  } catch (e) {
    console.error('Cart PATCH', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: 'Войдите в аккаунт' }, { status: 401 });
    const id = parseInt((await params).id, 10);
    if (isNaN(id)) return NextResponse.json({ message: 'Неверный ID' }, { status: 400 });
    const userId = parseInt(session.user.id, 10);
    await query('DELETE FROM cart_items WHERE id = @id AND user_id = @userId', { id, userId });
    return NextResponse.json({ message: 'Удалено' });
  } catch (e) {
    console.error('Cart DELETE', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
