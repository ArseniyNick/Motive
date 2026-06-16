'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from "next/link"
import Image from "next/image"
import { Heart, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSession } from "next-auth/react"
import { SignInButton, SignOutButton } from "@/components/auth-buttons"

function AuthArea() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/profile">
            <span className="text-sm">{session.user?.name}</span>
        </Link>
        <SignOutButton />
      </div>
    )
  }

  return <SignInButton />
}

function CartWishlistIcons() {
  const { data: session, status } = useSession();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  const fetchCounts = useCallback(async () => {
    if (status !== 'authenticated') return;
    try {
      const [wRes, cRes] = await Promise.all([fetch('/api/wishlist'), fetch('/api/cart')]);
      const wData = await wRes.json();
      const cData = await cRes.json();
      setWishlistCount(Array.isArray(wData.items) ? wData.items.length : 0);
      setCartCount(Array.isArray(cData.items) ? cData.items.length : 0);
    } catch {
      setWishlistCount(0);
      setCartCount(0);
    }
  }, [status]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  useEffect(() => {
    const onFocus = () => fetchCounts();
    const onUpdate = () => fetchCounts();
    window.addEventListener('focus', onFocus);
    window.addEventListener('cart-wishlist-update', onUpdate);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('cart-wishlist-update', onUpdate);
    };
  }, [fetchCounts]);

  const badge = (n: number) =>
    n > 0 ? (
      <span className="absolute -top-0.5 -right-0.5 min-w-[1.25rem] h-5 px-1 flex items-center justify-center rounded-full bg-green-600 text-white text-xs font-medium">
        {n > 99 ? '99+' : n}
      </span>
    ) : null;

  if (status !== 'authenticated') {
    return (
      <>
        <Link href="/login">
          <Button variant="ghost" size="icon" className="h-8 w-8 relative" title="Избранное">
            <Heart className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/login">
          <Button variant="ghost" size="icon" className="h-8 w-8 relative" title="Корзина">
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/cart">
          <Button size="sm" className="rounded-full" title="Купить">
            Купить
          </Button>
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href="/wishlist" className="relative inline-flex">
        <Button variant="ghost" size="icon" className="h-8 w-8 relative" title="Избранное">
          <Heart className="w-4 h-4" />
          {badge(wishlistCount)}
        </Button>
      </Link>
      <Link href="/cart" className="relative inline-flex">
        <Button variant="ghost" size="icon" className="h-8 w-8 relative" title="Корзина">
          <ShoppingBag className="w-4 h-4" />
          {badge(cartCount)}
        </Button>
      </Link>
      <Link href="/cart">
        <Button size="sm" className="rounded-full" title="Купить">
          Купить
        </Button>
      </Link>
    </>
  );
}

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-baseline justify-between">
          {/* Logo и Navigation - слева */}
          <div className="flex items-baseline gap-8">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo-header.svg"
                alt="Мотив"
                width={70}
                height={20}
                className="h-5 w-auto object-contain -mt-0.5"
              />
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-baseline gap-8 header-nav">
              <Link href="/" className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua">
                Главная
              </Link>
              <Link
                href="/catalog"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                Каталог
              </Link>
              <Link
                href="/about"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                О нас
              </Link>
              <Link
                href="/stores"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                Оффлайн магазины
              </Link>
              <Link
                href="/order"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                Как сделать заказ
              </Link>
              <Link
                href="/reviews"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                Ваши отзывы
              </Link>
              <Link
                href="/search"
                className="text-gray-700 hover:text-green-600 transition-colors text-base font-antiqua"
              >
                Поиск людей
              </Link>
            </nav>
          </div>

          {/* User actions - справа */}
          <div className="flex items-center gap-2">
            <AuthArea />
            <CartWishlistIcons />
          </div>
        </div>
      </div>
    </header>
  )
}
