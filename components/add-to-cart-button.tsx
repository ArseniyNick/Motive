'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ShoppingBag } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

type Props = {
  productId?: number | null;
  catalogItemId?: number | null;
  variant?: 'default' | 'outline';
  className?: string;
};

export function AddToCartButton({ productId, catalogItemId, variant = 'default', className }: Props) {
  const { status } = useSession();
  const [added, setAdded] = useState(false);

  const hasId = (productId != null && productId > 0) || (catalogItemId != null && catalogItemId > 0);
  if (!hasId) return null;

  const addToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (status !== 'authenticated') return;
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: productId ?? undefined,
        catalogItemId: catalogItemId ?? undefined,
        quantity: 1,
      }),
    });
    if (res.ok) {
      setAdded(true);
      window.dispatchEvent(new CustomEvent('cart-wishlist-update'));
    }
  };

  if (status !== 'authenticated') {
    return (
      <Button variant={variant} className={className} asChild>
        <Link href="/login">
          <ShoppingBag className="w-4 h-4 mr-1.5" />
          В корзину
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      className={className}
      onClick={addToCart}
      disabled={added}
    >
      <ShoppingBag className="w-4 h-4 mr-1.5" />
      {added ? 'В корзине' : 'В корзину'}
    </Button>
  );
}
