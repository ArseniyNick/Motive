import Image from "next/image"

export default function AboutSection() {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="two-column-section">
          <div>
            <h2 className="text-4xl font-bold mb-8 font-inter">О НАС</h2>
            <div className="text-gray-700 leading-relaxed font-antiqua">
              <p>
                Бренд Мотив представляет украшения ручной работы с натуральными камнями в технике макраме. В основе
                изделий заложены смыслы национальных мотивов.
              </p>
              <p>Украшения состоят из множества узелков.</p>
              <p>Каждый узел - это шаг к построению чего-то большего.</p>
              <p>Только из множества узелков складывается изделие.</p>
              <p>Точно также как из множества культур и судеб складывается наша история.</p>
            </div>
          </div>
          <div className="flex justify-center">
            <Image src="/images/about-us.svg" alt="О нас" width={300} height={300} className="w-full max-w-sm h-auto" />
          </div>
        </div>
      </div>
    </section>
  )
}
