import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim() || '';
    if (!q) {
      return NextResponse.json({ users: [] });
    }

    const searchPattern = `%${q}%`;
    const isNumeric = /^\d+$/.test(q);
    const idMatch = isNumeric ? parseInt(q, 10) : null;

    // Поиск по имени, нику или точному ID (почту не возвращаем)
    const users = await query<{ id: number; name: string; nickname: string | null }>(
      `SELECT id, name, nickname FROM users
       WHERE name ILIKE @search
          OR (nickname IS NOT NULL AND nickname ILIKE @search)
          OR (id = @id AND @id IS NOT NULL)
       ORDER BY name
       LIMIT 20`,
      { search: searchPattern, id: idMatch }
    );

    return NextResponse.json({
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        nickname: u.nickname,
        displayName: u.nickname ? `@${u.nickname}` : `Мастер #${u.id}`,
      })),
    });
  } catch (error) {
    console.error('Search users error:', error);
    return NextResponse.json({ message: 'Ошибка поиска' }, { status: 500 });
  }
}
