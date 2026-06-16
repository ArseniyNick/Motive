'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShoppingBag, ChevronLeft } from 'lucide-react';

type OrderItem = { title: string; price: number; quantity: number };
type Order = { id: number; orderNumber: string; status: string; totalAmount: number; createdAt: string; items: OrderItem[] };

const statusLabel: Record<string, string> = {
  pending: 'Ожидает обработки',
  processing: 'В работе',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

export default function ProfileOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch('/api/profile/orders');
    const data = await res.json();
    setOrders(data.orders ?? []);
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 container max-w-2xl mx-auto py-8 px-4">
        <Link href="/profile" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline mb-6">
          <ChevronLeft className="w-4 h-4" />
          В профиль
        </Link>
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <ShoppingBag className="w-7 h-7" />
          История заказов
        </h1>
        {loading ? (
          <p className="text-muted-foreground">Загрузка...</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="mb-4">У вас пока нет заказов.</p>
            <Button asChild>
              <Link href="/catalog">Перейти в каталог</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    Заказ {order.orderNumber}
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {statusLabel[order.status] ?? order.status}
                  </span>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <ul className="text-sm space-y-1">
                    {order.items.map((item, i) => (
                      <li key={i}>
                        {item.title} × {item.quantity} — {(item.price * item.quantity).toLocaleString('ru-RU')} ₽
                      </li>
                    ))}
                  </ul>
                  <p className="font-semibold pt-2 border-t">
                    Итого: {order.totalAmount.toLocaleString('ru-RU')} ₽
                  </p>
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
