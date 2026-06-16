import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import bcrypt from 'bcrypt';

export async function POST(req: NextRequest) {
  try {
    const { email, name, password, nickname } = await req.json();

    if (!email || !name || !password) {
      return NextResponse.json({ message: 'Не все поля заполнены' }, { status: 400 });
    }

    const existingUser = await query('SELECT * FROM users WHERE email = @email', { email });
    if (existingUser && existingUser.length > 0) {
      return NextResponse.json({ message: 'Пользователь с таким email уже существует' }, { status: 409 });
    }

    const cleanNick = typeof nickname === 'string' ? nickname.trim().replace(/^@/, '').toLowerCase() : null;
    if (cleanNick) {
      const existingNick = await query('SELECT id FROM users WHERE nickname = @nick', { nick: cleanNick });
      if (existingNick && existingNick.length > 0) {
        return NextResponse.json({ message: 'Этот ник уже занят' }, { status: 409 });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await query(
      'INSERT INTO users (email, name, password_hash, nickname) VALUES (@email, @name, @passwordHash, @nickname)',
      { email, name, passwordHash, nickname: cleanNick || null }
    );

    return NextResponse.json({ message: 'Пользователь успешно создан' }, { status: 201 });

  } catch (error) {
    console.error('Ошибка регистрации:', error);
    return NextResponse.json({ message: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
} 