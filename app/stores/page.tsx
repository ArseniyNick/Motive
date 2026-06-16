import Header from "@/components/layout/header"
import Footer from "@/components/layout/footer"
import OfflineSection from "@/components/sections/offline-section"

export default function StoresPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <OfflineSection />
      </main>
      <Footer />
    </div>
  )
}
