import Image from "next/image"

export default function OfflineSection() {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="two-column-section">
          <div>
            <h2 className="text-4xl font-bold mb-8 font-inter">ОФФЛАЙН</h2>
            <div className="text-gray-700 font-antiqua">
              <p className="font-medium mb-4">Помимо онлайн мы ждем вас в оффлайн магазинах по адресам:</p>
              <div>
                <p>г.Казань, ул.Баумана 51, ТЦ ГУМ 2 этаж, магазин Полка Чудес</p>
                <p>г.Казань, ул.Баумана 86, Санта Холл, 2 этаж, магазин Полка Чудес</p>
                <p>г.Екатеринбург, ул. Вайнера 8, ТЦ Красный Леопард, магазин Полка Чудес</p>
              </div>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <Image
              src="/images/offline-illustration.svg"
              alt="Оффлайн магазины"
              width={600}
              height={475}
              className="offline-illustration h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
