import Link from "next/link"
import Header from "@/components/layout/header"
import Footer from "@/components/layout/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { query } from "@/lib/db"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { AddToWishlistCart } from "@/components/add-to-wishlist-cart"
import Image from "next/image"

type Row = {
  id: number
  title: string
  description: string | null
  price: string
  image_url: string | null
  user_id: number
  user_name: string
  user_nickname: string | null
  user_avatar_url: string | null
}

export default async function CatalogPage() {
  const rows = await query<Row>(
    `SELECT p.id, p.title, p.description, p.price::text as price, p.image_url, p.user_id,
            u.name as user_name, u.nickname as user_nickname, u.avatar_url as user_avatar_url
     FROM products p
     JOIN users u ON u.id = p.user_id
     ORDER BY p.created_at DESC`
  )

  const byUser = new Map<number, { user: { id: number; name: string; displayName: string; avatarUrl: string | null }; products: Row[] }>()
  for (const r of rows) {
    if (!byUser.has(r.user_id)) {
      byUser.set(r.user_id, {
        user: {
          id: r.user_id,
          name: r.user_name,
          displayName: r.user_nickname ? `@${r.user_nickname}` : `Мастер #${r.user_id}`,
          avatarUrl: r.user_avatar_url ?? null,
        },
        products: [],
      })
    }
    const section = byUser.get(r.user_id)!
    if (section.products.length < 6) section.products.push(r)
  }
  const sections = Array.from(byUser.values())

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 py-16 px-4">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold text-center mb-12">Каталог</h1>
          <p className="text-center text-gray-600 mb-12">
            Товары мастеров. В каждой секции — автор и его работы. Переходите в профиль, чтобы купить.
          </p>

          {sections.length === 0 ? (
            <p className="text-center text-gray-500">Пока нет товаров. Мастера добавляют их в своих профилях.</p>
          ) : (
            <div className="space-y-16">
              {sections.map((section) => (
                <section key={section.user.id} className="border-b border-gray-100 pb-12 last:border-0">
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    {section.user.avatarUrl ? (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-muted shrink-0">
                        <Image src={section.user.avatarUrl} alt={section.user.name} fill className="object-cover" unoptimized />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-muted shrink-0 flex items-center justify-center font-semibold text-muted-foreground">
                        {section.user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-wrap items-baseline justify-between gap-2 flex-1">
                      <h2 className="text-2xl font-semibold">{section.user.name}</h2>
                      <span className="text-muted-foreground">{section.user.displayName}</span>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                    {section.products.map((p) => (
                      <Card key={p.id} className="overflow-hidden">
                        {p.image_url ? (
                          <div className="aspect-video bg-muted relative">
                            <img
                              src={p.image_url}
                              alt={p.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 right-2">
                              <AddToWishlistCart productId={p.id} />
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-video bg-muted relative flex items-center justify-center text-muted-foreground text-sm">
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
                          {p.description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{p.description}</p>}
                          {p.price != null && <p className="font-medium">{Number(p.price).toLocaleString("ru-RU")} ₽</p>}
                          <AddToCartButton productId={p.id} className="w-full" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Button asChild variant="outline" className="rounded-full">
                    <Link href={`/users/${section.user.id}`}>
                      Перейти в профиль чтобы купить →
                    </Link>
                  </Button>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
