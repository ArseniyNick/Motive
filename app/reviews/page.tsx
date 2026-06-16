import Header from "@/components/layout/header"
import Footer from "@/components/layout/footer"
import ReviewsSection from "@/components/sections/reviews-section"

export default function ReviewsPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <ReviewsSection />
      </main>
      <Footer />
    </div>
  )
}
