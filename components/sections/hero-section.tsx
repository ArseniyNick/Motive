import Image from "next/image"

export default function HeroSection() {
  return (
    <section className="hero-section">
      {/* Фоновое изображение */}
      <div className="absolute inset-0">
        <Image src="/images/hero-background.png" alt="Браслет ручной работы" fill className="object-cover" priority />
        {/* Затемнение для лучшей читаемости текста */}
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center text-center text-white">
        <div className="max-w-2xl px-4">
          <div className="flex items-center justify-center mb-6">
            <Image src="/images/logo-hero.svg" alt="Мотив" width={200} height={80} className="h-20 w-auto" />
          </div>
          <p className="text-xl opacity-90">Украшения ручной работы с натуральными камнями</p>
        </div>
      </div>
    </section>
  )
}
