'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

type Props = {
  productId?: number | null;
  catalogItemId?: number | null;
  size?: 'sm' | 'default' | 'icon';
  className?: string;
};

export function AddToWishlistCart({ productId, catalogItemId, size = 'icon', className }: Props) {
  const { data: session, status } = useSession();
  const [wishlistMsg, setWishlistMsg] = useState<string | null>(null);
  const [cartMsg, setCartMsg] = useState<string | null>(null);

  const hasId = (productId != null && productId > 0) || (catalogItemId != null && catalogItemId > 0);
  if (!hasId) return null;

  const addToWishlist = async () => {
    if (status !== 'authenticated') {
      setWishlistMsg('Войдите');
      return;
    }
    setWishlistMsg(null);
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: productId ?? undefined, catalogItemId: catalogItemId ?? undefined }),
    });
    const data = await res.json();
    setWishlistMsg(data.message || (res.ok ? 'Добавлено' : 'Ошибка'));
    if (res.ok) window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
  };

  const addToCart = async () => {
    if (status !== 'authenticated') {
      setCartMsg('Войдите');
      return;
    }
    setCartMsg(null);
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: productId ?? undefined, catalogItemId: catalogItemId ?? undefined, quantity: 1 }),
    });
    const data = await res.json();
    setCartMsg(data.message || (res.ok ? 'В корзину' : 'Ошибка'));
    if (res.ok) window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
  };

  if (status !== 'authenticated') {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <Link href="/login">
          <Button variant="ghost" size={size} className="h-8 w-8 p-0" title="В избранное">
            <Heart className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/login">
          <Button variant="ghost" size={size} className="h-8 w-8 p-0" title="В корзину">
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <Button variant="ghost" size={size} className="h-8 w-8 p-0" title="В избранное" onClick={addToWishlist}>
        <Heart className="w-4 h-4" />
      </Button>
      {wishlistMsg && <span className="text-xs text-green-600">{wishlistMsg}</span>}
      <Button variant="ghost" size={size} className="h-8 w-8 p-0" title="В корзину" onClick={addToCart}>
        <ShoppingBag className="w-4 h-4" />
      </Button>
      {cartMsg && <span className="text-xs text-green-600">{cartMsg}</span>}
    </div>
  );
}
