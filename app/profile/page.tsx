import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SignOutButton } from '@/components/auth-buttons';
import { ProfileProducts } from '@/components/profile-products';
import { ProfileNickname } from '@/components/profile-nickname';
import { ProfileAvatar } from '@/components/profile-avatar';
import Link from 'next/link';

type UserRow = { nickname: string | null };

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  const userId = parseInt(session.user?.id ?? '0', 10);
  const userRows = await query<UserRow>('SELECT nickname FROM users WHERE id = @id', { id: userId });
  const nickname = userRows[0]?.nickname ?? null;
  const displayName = nickname ? `@${nickname}` : `Мастер #${userId}`;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container max-w-3xl mx-auto py-8 px-4">
          <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
            <Card className="flex-1 min-w-[200px]">
              <CardHeader>
                <CardTitle>Профиль</CardTitle>
                <CardDescription>Ваша личная информация.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-start gap-4">
                  <ProfileAvatar />
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-medium text-gray-500">Имя</p>
                    <p>{session.user?.name ?? 'Не указано'}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-500">Ник для поиска</p>
                  <ProfileNickname initialNickname={nickname} initialDisplayName={displayName} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p>{session.user?.email}</p>
                </div>
                <SignOutButton />
                <Link href="/profile/orders" className="text-sm text-primary hover:underline block mt-2">
                  История заказов
                </Link>
              </CardContent>
            </Card>
            <Link href="/search" className="text-sm text-primary hover:underline">
              Поиск пользователей →
            </Link>
          </div>
          <ProfileProducts />
        </div>
      </main>
      <Footer />
    </div>
  );
} 