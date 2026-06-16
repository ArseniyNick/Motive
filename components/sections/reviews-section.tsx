"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const reviews = [
  // Первый слайд - оригинальные отзывы
  [
    {
      id: 1,
      text: "Ага... Посмотрела какую красоту мне сделала Катя 😍 пока снимала это видео распаковки, сдерживала свои эмоции, чтобы не зашкалить в видео 😅 Блин, это безумно красиво. Это украшение полностью ассоциация со мной! А не говорила про цвет, камень, узор. Так она меня увидела 🖤 Я в восторге! Если вы хотите что-то особенное, покупайте украшения у Кати, вы будете очень рады этой красоте!",
      position: "top-0 left-0",
      size: "max-w-lg",
    },
    {
      id: 2,
      text: "Дорогая моя Катя, благодарю тебя за уникальный узор, который ты используешь в плетении сережек, мне очень понравились все варианты, а особенно серьги с жемчугом и твоим плетением, мне очень нравится твоя индивидуальность, так быстро ты исполнила мой заказ, благодарю, получилось нежнейшие сережки 🖤 🖤 настоящее произведение искусства!",
      position: "top-32 right-0",
      size: "max-w-xl",
    },
    {
      id: 3,
      text: "Подарили очень милый и нежный браслетик, сделан потрясающе!! спасибо за чудесные старания в подарок",
      position: "top-80 left-16",
      size: "max-w-md",
    },
  ],
  // Второй слайд - новые отзывы
  [
    {
      id: 4,
      text: "Заказывала колье для особого случая - получилось просто волшебно! Качество работы на высшем уровне, каждый узелок выполнен с любовью. Носила на свадьбе подруги - все спрашивали, где такое можно купить. Катя, ты настоящий мастер своего дела! ✨",
      position: "top-4 right-8",
      size: "max-w-lg",
    },
    {
      id: 5,
      text: "Купила браслет в подарок маме на день рождения. Она была в слезах от счастья! Говорит, что никогда не видела таких красивых украшений. Камни подобраны идеально, плетение очень аккуратное. Обязательно закажу еще что-нибудь 💎",
      position: "top-40 left-4",
      size: "max-w-md",
    },
    {
      id: 6,
      text: "Долго искала украшения, которые бы отражали мою индивидуальность. Нашла у Кати! Серьги получились именно такими, как я мечтала. Натуральные камни, качественная работа, быстрая доставка. Рекомендую всем! 🌟",
      position: "top-72 right-12",
      size: "max-w-lg",
    },
  ],
  // Третий слайд - еще больше отзывов
  [
    {
      id: 7,
      text: "Заказала набор: серьги + браслет из одной коллекции. Получился потрясающий комплект! Ношу уже месяц - качество отличное, ничего не потускнело, не сломалось. Очень довольна покупкой! Катя, спасибо за твое творчество! 🎨",
      position: "top-10 left-8",
      size: "max-w-xl",
    },
    {
      id: 8,
      text: "Подруга посоветовала этот магазин, и я не пожалела! Заказала кольцо с аметистом - просто сказка! Размер подошел идеально, камень переливается на солнце. Упаковка тоже очень красивая. Буду заказывать еще! 💜",
      position: "top-72 right-40",
      size: "max-w-md",
    },
    {
      id: 9,
      text: "Искала что-то особенное для выпускного. Катя создала для меня уникальное колье, которого больше ни у кого нет! Все одноклассницы были в восторге. Чувствовала себя настоящей принцессой! Спасибо за волшебство! ✨👑",
      position: "top-10 right-20",
      size: "max-w-lg",
    },
  ],
]

export default function ReviewsSection() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const nextSlide = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrentSlide((prev) => (prev + 1) % reviews.length)
  }

  const prevSlide = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrentSlide((prev) => (prev - 1 + reviews.length) % reviews.length)
  }

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentSlide) return
    setIsAnimating(true)
    setCurrentSlide(index)
  }

  // Сброс анимации через 500мс
  useEffect(() => {
    if (isAnimating) {
      const timer = setTimeout(() => setIsAnimating(false), 500)
      return () => clearTimeout(timer)
    }
  }, [isAnimating])

  // Автоматическое переключение слайдов каждые 8 секунд
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating) {
        nextSlide()
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [isAnimating])

  return (
    <section className="reviews-section">
      <div className="container mx-auto">
        <div className="bg-[#B4BFA1] rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-4xl font-bold font-inter text-left">ВАШИ ОТЗЫВЫ</h2>

            {/* Навигационные кнопки */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={prevSlide}
                disabled={isAnimating}
                className="bg-white/80 hover:bg-white border-gray-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              {/* Индикаторы слайдов */}
              <div className="flex gap-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    disabled={isAnimating}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentSlide ? "bg-white w-6" : "bg-white/50 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={nextSlide}
                disabled={isAnimating}
                className="bg-white/80 hover:bg-white border-gray-300"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Контейнер для слайдов */}
          <div className="relative overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {reviews.map((slideReviews, slideIndex) => (
                <div key={slideIndex} className="w-full flex-shrink-0">
                  <div className="relative">
                    {slideReviews.map((review) => (
                      <Card
                        key={review.id}
                        className={`absolute ${review.position} ${review.size} shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}
                      >
                        <CardContent className="p-6">
                          <p className="text-sm leading-relaxed text-gray-700 font-antiqua">{review.text}</p>
                        </CardContent>
                      </Card>
                    ))}

                    {/* Спейсер для создания нужной высоты контейнера */}
                    <div className="h-96 md:h-[500px]"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Мобильная навигация (внизу) */}
          <div className="flex justify-center mt-8 md:hidden">
            <div className="flex items-center gap-4 bg-white/20 rounded-full px-6 py-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevSlide}
                disabled={isAnimating}
                className="text-white hover:bg-white/20"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              <div className="flex gap-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    disabled={isAnimating}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentSlide ? "bg-white w-6" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={nextSlide}
                disabled={isAnimating}
                className="text-white hover:bg-white/20"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
