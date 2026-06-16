'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';

type Item = { id: number; type: string; productId: number | null; catalogItemId: number | null; title: string; price: number | null; imageUrl: string | null };

export default function WishlistPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch('/api/wishlist');
    const data = await res.json();
    setItems(data.items || []);
  }, []);

  const addToCart = async (item: Item) => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: item.productId ?? undefined,
        catalogItemId: item.catalogItemId ?? undefined,
        quantity: 1,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
      alert('Добавлено в корзину');
    } else {
      alert(data.message || 'Ошибка');
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const remove = async (id: number) => {
    await fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
    await load();
    window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
          <Heart className="w-8 h-8 text-red-500" />
          Избранное
        </h1>
        {loading ? (
          <p className="text-gray-500">Загрузка...</p>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="mb-4">В избранном пока ничего нет.</p>
            <Link href="/catalog">
              <Button>Перейти в каталог</Button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Card key={item.id}>
                {item.imageUrl && (
                  <div className="aspect-square bg-muted rounded-t-lg overflow-hidden relative">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2">
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => remove(item.id)}>
                    <Heart className="w-5 h-5 fill-current" />
                  </Button>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  {item.price != null && <p className="font-medium">{item.price.toLocaleString('ru-RU')} ₽</p>}
                  <Button variant="outline" size="sm" className="w-full gap-1" onClick={() => addToCart(item)}>
                    <ShoppingBag className="w-4 h-4" />
                    В корзину
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
