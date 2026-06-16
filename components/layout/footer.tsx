import Link from "next/link"
import Image from "next/image"
import { Send, Mail, Phone } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-[#637F63] text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Logo and brand */}
          <div className="flex flex-col">
            <Image
              src="/images/motiv-logo.svg"
              alt="Мотив"
              width={120}
              height={40}
              className="h-10 w-auto filter brightness-0 invert mb-4"
            />
          </div>

          {/* Menu */}
          <div className="flex flex-col">
            <h3 className="font-semibold mb-4 text-lg font-inter">Меню</h3>
            <div className="space-y-3">
              <Link href="/" className="block hover:text-green-200 transition-colors text-sm">
                Главная
              </Link>
              <Link href="/catalog" className="block hover:text-green-200 transition-colors text-sm">
                Каталог
              </Link>
            </div>
          </div>

          {/* About */}
          <div className="flex flex-col">
            <h3 className="font-semibold mb-4 text-lg font-inter">О нас</h3>
            <div className="space-y-3">
              <Link href="/stores" className="block hover:text-green-200 transition-colors text-sm">
                Оффлайн магазины
              </Link>
              <Link href="/order" className="block hover:text-green-200 transition-colors text-sm">
                Как сделать заказ
              </Link>
            </div>
          </div>

          {/* Contacts */}
          <div className="flex flex-col">
            <h3 className="font-semibold mb-4 text-lg font-inter">Контакты</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 flex-shrink-0" />
                <a href="https://t.me/motiv_magazine" className="text-sm hover:text-green-200 transition-colors">
                  Telegram
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:motiv_magazine@gmail.com" className="text-sm hover:text-green-200 transition-colors">
                  Email
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <a href="tel:+79197860171" className="text-sm hover:text-green-200 transition-colors">
                  +7 919 786-01-71
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#5a7359] mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <span>© Мотив 2025</span>
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-green-200 transition-colors">
              Все права защищены
            </Link>
            <Link href="/privacy" className="hover:text-green-200 transition-colors">
              Политика конфиденциальности
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
