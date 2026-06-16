import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { AddToWishlistCart } from '@/components/add-to-wishlist-cart';
import Image from 'next/image';

type UserRow = { id: number; name: string; nickname: string | null; avatar_url: string | null };
type ProductRow = { id: number; title: string; description: string | null; price: string; image_url: string | null; created_at: Date };

export default async function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const id = parseInt(idParam, 10);
  if (isNaN(id)) notFound();

  const users = await query<UserRow>('SELECT id, name, nickname, avatar_url FROM users WHERE id = @id', { id });
  if (!users.length) notFound();
  const u = users[0];
  const user = { ...u, displayName: u.nickname ? `@${u.nickname}` : `Мастер #${u.id}` };

  const products = await query<ProductRow>(
    'SELECT id, title, description, price, image_url, created_at FROM products WHERE user_id = @userId ORDER BY created_at DESC',
    { userId: id }
  );

  return (
    <>
      <Header />
      <div className="container max-w-3xl mx-auto py-8 px-4">
      <Link href="/search" className="text-sm text-muted-foreground hover:underline mb-4 inline-block">
        ← Назад к поиску
      </Link>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Профиль</CardTitle>
          <CardContent className="pt-0 flex flex-wrap items-center gap-4">
            {user.avatar_url ? (
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-muted shrink-0">
                <Image src={user.avatar_url} alt={user.name} fill className="object-cover" unoptimized />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-muted shrink-0 flex items-center justify-center text-xl font-semibold text-muted-foreground">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.displayName}</p>
            </div>
          </CardContent>
        </CardHeader>
      </Card>
      <h2 className="text-xl font-semibold mb-4">Товары на продажу</h2>
      {products.length === 0 ? (
        <p className="text-muted-foreground">Пользователь пока не выложил товары.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <Card key={p.id}>
              {p.image_url ? (
                <div className="aspect-video bg-muted rounded-t-lg overflow-hidden relative">
                  <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2">
                    <AddToWishlistCart productId={p.id} />
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-muted rounded-t-lg overflow-hidden relative flex items-center justify-center text-muted-foreground text-sm">
                  Нет фото
                  <div className="absolute top-2 right-2">
                    <AddToWishlistCart productId={p.id} />
                  </div>
                </div>
              )}
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{p.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div>
                  {p.description && <p className="text-sm text-muted-foreground mb-2">{p.description}</p>}
                  {p.price != null && <p className="font-medium">{Number(p.price).toLocaleString('ru-RU')} ₽</p>}
                </div>
                <AddToCartButton productId={p.id} className="w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
    <Footer />
    </>
  );
}
