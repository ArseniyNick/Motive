import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Войдите в аккаунт' }, { status: 401 });
    }
    const id = parseInt((await params).id, 10);
    if (isNaN(id)) return NextResponse.json({ message: 'Неверный ID' }, { status: 400 });
    const userId = parseInt(session.user.id, 10);
    await query('DELETE FROM wishlist WHERE id = @id AND user_id = @userId', { id, userId });
    return NextResponse.json({ message: 'Удалено' });
  } catch (e) {
    console.error('Wishlist DELETE', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
