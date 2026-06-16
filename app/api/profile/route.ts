import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { query } from '@/lib/db';

type UserRow = { id: number; name: string; email: string; nickname: string | null; avatar_url: string | null };

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }
    const id = parseInt(session.user.id, 10);
    const rows = await query<UserRow>('SELECT id, name, email, nickname, avatar_url FROM users WHERE id = @id', { id });
    if (!rows.length) return NextResponse.json({ message: 'Пользователь не найден' }, { status: 404 });
    const u = rows[0];
    return NextResponse.json({
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        nickname: u.nickname,
        displayName: u.nickname ? `@${u.nickname}` : `Мастер #${u.id}`,
        avatarUrl: u.avatar_url ?? null,
      },
    });
  } catch (e) {
    console.error('Profile GET', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необходима авторизация' }, { status: 401 });
    }
    const userId = parseInt(session.user.id, 10);
    const body = await req.json();
    let nickname: string | null = typeof body.nickname === 'string' ? body.nickname.trim().replace(/^@/, '').toLowerCase() : null;
    if (nickname === '') nickname = null;

    if (nickname) {
      const existing = await query<{ id: number }>('SELECT id FROM users WHERE nickname = @nick AND id != @userId', { nick: nickname, userId });
      if (existing.length > 0) {
        return NextResponse.json({ message: 'Этот ник уже занят' }, { status: 409 });
      }
    }

    await query('UPDATE users SET nickname = @nickname WHERE id = @userId', { nickname, userId });
    return NextResponse.json({ displayName: nickname ? `@${nickname}` : `Мастер #${userId}` });
  } catch (e) {
    console.error('Profile PATCH', e);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
