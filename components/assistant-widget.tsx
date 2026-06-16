'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, ChevronDown, Send } from 'lucide-react';
import Link from 'next/link';

const DEFAULT_QA: { q: string; a: string }[] = [
  {
    q: 'Как сделать заказ?',
    a: 'Добавьте понравившиеся товары в корзину (кнопка «В корзину» на карточке). Перейдите в корзину по кнопке «Купить» в шапке сайта, заполните форму (имя, email, адрес доставки) и нажмите «Купить». Мы свяжемся с вами для уточнения деталей.',
  },
  {
    q: 'Как оплатить?',
    a: 'После оформления заказа мы свяжемся с вами по email и подскажем варианты оплаты: банковская карта, перевод или наличные при получении (в зависимости от способа доставки).',
  },
  {
    q: 'Доставка',
    a: 'Доставка обсуждается индивидуально после оформления заказа. Возможна отправка почтой или курьером по России, а также самовывоз в оффлайн-магазинах. Подробнее об адресах магазинов — в разделе «Оффлайн магазины».',
  },
  {
    q: 'Где оффлайн-магазины?',
    a: 'Адреса наших оффлайн-магазинов «Полка Чудес» вы найдёте в разделе «Оффлайн магазины» в меню: Казань (ТЦ ГУМ, Санта Холл) и Екатеринбург (ТЦ Красный Леопард).',
  },
  {
    q: 'Как связаться с поддержкой?',
    a: 'Напишите нам на email, указанный в разделе «О нас» или «Как сделать заказ». Мы отвечаем в рабочие дни в течение 24 часов.',
  },
];

function getAnswerByScript(question: string): string {
  const q = question.toLowerCase().trim();
  if (/заказ|оформить|купить|корзин/.test(q)) {
    return 'Добавьте товары в корзину и нажмите «Купить» в шапке сайта. Заполните форму — мы свяжемся с вами для уточнения оплаты и доставки.';
  }
  if (/оплат|оплатить|деньги|карт/.test(q)) {
    return 'Варианты оплаты мы подскажем после оформления заказа по email: карта, перевод или наличные при получении.';
  }
  if (/доставк|отправк|почт|курьер/.test(q)) {
    return 'Доставка согласовывается после заказа. Возможна отправка по России и самовывоз в оффлайн-магазинах (раздел «Оффлайн магазины»).';
  }
  if (/магазин|оффлайн|адрес|казань|екатеринбург/.test(q)) {
    return 'Оффлайн-магазины «Полка Чудес»: Казань (ул. Баумана 51 и 86), Екатеринбург (ул. Вайнера 8). Подробнее — в разделе «Оффлайн магазины».';
  }
  if (/контакт|связаться|поддержк|email|телефон/.test(q)) {
    return 'Связаться с нами можно по email или через раздел «О нас». Мы отвечаем в рабочие дни.';
  }
  if (/каталог|товар|мастер/.test(q)) {
    return 'В разделе «Каталог» собраны товары мастеров. Выберите автора и перейдите в его профиль, чтобы увидеть все работы и добавить их в корзину.';
  }
  return 'По этому вопросу лучше написать нам напрямую: используйте контакты в разделе «О нас» или «Как сделать заказ». Мы постараемся ответить в ближайшее время.';
}

type HistoryEntry = { type: 'user' | 'assistant'; text: string };

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [input, setInput] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, history]);

  const showAnswer = (answer: string, question?: string) => {
    if (question) setHistory((h) => [...h, { type: 'user', text: question }, { type: 'assistant', text: answer }]);
    else setHistory((h) => [...h, { type: 'assistant', text: answer }]);
  };

  const handleCustomQuestion = () => {
    const q = input.trim();
    if (!q) return;
    setHistory((h) => [...h, { type: 'user', text: q }]);
    setInput('');
    const answer = getAnswerByScript(q);
    setHistory((h) => [...h, { type: 'assistant', text: answer }]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#6b21a8] text-white shadow-lg hover:bg-[#7c3aed] flex items-center justify-center"
        aria-label="Помощник"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {open && (
        <div
          ref={panelRef}
          className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-3rem)] rounded-2xl bg-white border border-gray-200 shadow-xl flex flex-col max-h-[70vh]"
        >
          <div className="rounded-t-2xl bg-gradient-to-br from-[#6b21a8] to-[#7c3aed] text-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-lg">Интеллектуальный Помощник от Яндекса</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-full hover:bg-white/20"
                aria-label="Свернуть"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
            <p className="text-white/90 text-sm mt-1">Помогаем с навигацией, заказами и частыми вопросами</p>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[200px]">
            {history.length === 0 && (
              <div className="text-center py-6 text-muted-foreground">
                <p className="font-medium text-foreground">Мы с вами ещё не общались</p>
                <p className="text-sm mt-1">Выберите частый вопрос ниже или задайте свой</p>
              </div>
            )}
            {history.map((entry, i) => (
              <div
                key={i}
                className={`flex ${entry.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    entry.type === 'user'
                      ? 'bg-[#6b21a8] text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {entry.text}
                </div>
              </div>
            ))}

            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-muted-foreground">Частые вопросы</p>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_QA.map((item, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="rounded-full text-xs h-8"
                    onClick={() => showAnswer(item.a, item.q)}
                  >
                    {item.q}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 border-t flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomQuestion()}
              placeholder="Задайте свой вопрос..."
              className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b21a8]"
            />
            <Button
              type="button"
              size="icon"
              className="rounded-full shrink-0 bg-[#6b21a8] hover:bg-[#7c3aed]"
              onClick={handleCustomQuestion}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

          <p className="text-[10px] text-muted-foreground text-center pb-2">
            Работает на Мотив
          </p>
        </div>
      )}
    </>
  );
}
