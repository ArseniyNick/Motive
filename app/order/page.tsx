import Header from "@/components/layout/header"
import Footer from "@/components/layout/footer"
import OrderSection from "@/components/sections/order-section"

export default function OrderPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <OrderSection />
      </main>
      <Footer />
    </div>
  )
}
