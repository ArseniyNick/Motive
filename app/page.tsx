import Header from "@/components/layout/header"
import HeroSection from "@/components/sections/hero-section"
import ProductsSection from "@/components/sections/products-section"
import ReviewsSection from "@/components/sections/reviews-section"
import AboutSection from "@/components/sections/about-section"
import OfflineSection from "@/components/sections/offline-section"
import OrderSection from "@/components/sections/order-section"
import Footer from "@/components/layout/footer"
import { query } from "@/lib/db"

type ProductRow = { id: number; title: string; image_url: string | null; user_id: number; user_name: string; user_nickname: string | null }

export default async function HomePage() {
  const rows = await query<ProductRow>(
    `SELECT p.id, p.title, p.image_url, p.user_id, u.name as user_name, u.nickname as user_nickname
     FROM products p JOIN users u ON u.id = p.user_id
     ORDER BY p.created_at DESC LIMIT 3`
  )
  const novinki = rows.map((r) => ({
    id: r.id,
    title: r.title,
    imageUrl: r.image_url,
    author: { id: r.user_id, name: r.user_name, displayName: r.user_nickname ? `@${r.user_nickname}` : `Мастер #${r.user_id}` },
  }))

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <HeroSection />
        <ProductsSection products={novinki} />
        <ReviewsSection />
        <AboutSection />
        <OfflineSection />
        <OrderSection />
      </main>
      <Footer />
    </div>
  )
}
