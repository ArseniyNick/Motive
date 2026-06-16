'use client'

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { AddToWishlistCart } from "@/components/add-to-wishlist-cart"

type Product = {
  id: number
  title: string
  imageUrl: string | null
  author: { id: number; name: string; displayName: string }
}

export default function ProductsSection({ products = [] }: { products?: Product[] }) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <h2 className="text-4xl font-bold text-left mb-12 font-inter">НОВИНКИ</h2>

        {products.length === 0 ? (
          <p className="text-gray-500 mb-6">Пока нет новинок. Мастера добавляют товары в своих профилях.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {products.map((product) => (
              <Card
                key={product.id}
                className="group cursor-pointer border-0 shadow-lg hover:shadow-xl transition-shadow"
              >
                <CardContent className="p-0 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <AddToWishlistCart productId={product.id} />
                  </div>
                  <Link href={`/users/${product.author.id}`} className="block">
                    <div className="relative aspect-square overflow-hidden rounded-lg">
                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground text-sm">
                          Нет фото
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm text-gray-700 leading-tight font-inter">{product.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{product.author.displayName}</p>
                    </div>
                  </Link>
                  <div className="px-4 pb-4">
                    <AddToCartButton productId={product.id} className="w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-left">
          <Button variant="outline" className="px-8 py-2 rounded-full font-antiqua" asChild>
            <Link href="/catalog">Перейти в каталог</Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-16">
          <div className="h-full relative rounded-lg overflow-hidden aspect-[4/3]">
            <Image src="/images/bracelet-hand.png" alt="Браслет на руке" fill className="object-cover" />
          </div>
          <div className="space-y-4">
            <div className="aspect-square relative rounded-lg overflow-hidden">
              <Image src="/images/earrings-hand.png" alt="Серьги в руке" fill className="object-cover" />
            </div>
            <div className="aspect-[3/2] relative rounded-lg overflow-hidden">
              <Image src="/images/necklace.png" alt="Колье" fill className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
