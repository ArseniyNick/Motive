import Image from "next/image"

export default function OrderSection() {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex justify-center lg:justify-start">
            <Image
              src="/images/order-illustration.svg"
              alt="Как сделать заказ"
              width={250}
              height={344}
              className="w-full max-w-[250px] h-auto"
            />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-8 font-inter">КАК СДЕЛАТЬ ЗАКАЗ</h2>
            <div className="text-gray-700 leading-relaxed font-antiqua">
              <p>В разделе Каталог вы можете посмотреть все изделия, которые есть в наличии.</p>
              <p>При заказе готового изделия сроки доставки 1-5 рабочих дней.</p>
              <p>
                При заказе индивидуального изделия мы отдельно обговариваем сроки изготовления и доставки
                (приблизительно от 7 до 10 дней).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
