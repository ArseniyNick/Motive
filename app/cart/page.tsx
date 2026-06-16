'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

type CartItem = { id: number; type: string; title: string; price: number | null; imageUrl: string | null; quantity: number };

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '', shippingAddress: '', notes: '' });

  const load = useCallback(async () => {
    const res = await fetch('/api/cart');
    const data = await res.json();
    setItems(data.items || []);
    setTotal(data.total ?? 0);
    window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const updateQty = async (id: number, quantity: number) => {
    await fetch(`/api/cart/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity }) });
    await load();
  };

  const remove = async (id: number) => {
    await fetch(`/api/cart/${id}`, { method: 'DELETE' });
    await load();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.customerEmail.trim() || !form.shippingAddress.trim()) {
      alert('Заполните имя, email и адрес доставки');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          customerEmail: form.customerEmail.trim(),
          customerPhone: form.customerPhone.trim() || undefined,
          shippingAddress: form.shippingAddress.trim(),
          notes: form.notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
        router.push('/order/success');
      } else {
        alert(data.message || 'Ошибка оформления заказа');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
          <ShoppingBag className="w-8 h-8" />
          Корзина
        </h1>
        {loading ? (
          <p className="text-gray-500">Загрузка...</p>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="mb-4">Корзина пуста.</p>
            <Link href="/catalog">
              <Button>Перейти в каталог</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-4 mb-8">
              {items.map((item) => (
                <Card key={item.id} className="flex flex-row overflow-hidden">
                  {item.imageUrl && (
                    <div className="w-24 h-24 flex-shrink-0 bg-muted">
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 p-4 flex flex-wrap items-center justify-between gap-4">
                    <CardHeader className="p-0">
                      <CardTitle className="text-base">{item.title}</CardTitle>
                    </CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Кол-во:</span>
                      <Input
                        type="number"
                        min={1}
                        defaultValue={item.quantity}
                        onBlur={(e) => {
                          const v = Math.max(1, parseInt(e.target.value, 10) || 1);
                          updateQty(item.id, v);
                        }}
                        className="w-16"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {item.price != null && <span className="font-medium">{(item.price * item.quantity).toLocaleString('ru-RU')} ₽</span>}
                      <Button variant="outline" size="sm" onClick={() => remove(item.id)}>Удалить</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div className="border-t pt-6 space-y-6">
              <p className="text-xl font-semibold">Итого: {total.toLocaleString('ru-RU')} ₽</p>
              <form onSubmit={handleCheckout} className="max-w-md space-y-3">
                <h3 className="font-semibold">Оформление заказа</h3>
                <div>
                  <Label htmlFor="customerName">Имя *</Label>
                  <Input
                    id="customerName"
                    value={form.customerName}
                    onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                    placeholder="Как к вам обращаться"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerEmail">Email *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))}
                    placeholder="email@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerPhone">Телефон</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="+7 ..."
                  />
                </div>
                <div>
                  <Label htmlFor="shippingAddress">Адрес доставки *</Label>
                  <Input
                    id="shippingAddress"
                    value={form.shippingAddress}
                    onChange={(e) => setForm((f) => ({ ...f, shippingAddress: e.target.value }))}
                    placeholder="Город, улица, дом, квартира"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Комментарий к заказу</Label>
                  <Input
                    id="notes"
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Пожелания, особые условия"
                  />
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Отправка...' : 'Купить'}
                </Button>
              </form>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
