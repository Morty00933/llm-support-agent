import { useState } from 'react';
import Suggestion from '../components/Suggestion';
import { initialReview, summary } from '../utils/review';

const queue = [
  {
    id:401, title:'Смена даты доставки', channel:'Чат', priority:'Обычный',
    question:'Заказ ещё собирают. Можно перенести доставку с пятницы на понедельник?',
    article:'Доставка · 4.1',
    rule:'Пока заказ собирается, дату можно изменить в разделе «Заказы». Перенос возможен на любой свободный интервал.',
    draft:'Да, пока заказ собирают, откройте «Заказы» и нажмите «Изменить дату». Выберите свободное время на понедельник и подтвердите перенос.',
    escalate:null,
  },
  {
    id:402, title:'Чек за покупку', channel:'Почта', priority:'Обычный',
    question:'Не могу найти электронный чек за вчерашний заказ. Где скачать копию?',
    article:'Оплата · 2.6',
    rule:'После оплаты копия чека доступна в карточке заказа по кнопке «Скачать чек». Повторная рассылка писем не предусмотрена.',
    draft:'Копия чека автоматически придёт повторным письмом через несколько минут. Проверьте раздел «Спам».',
    escalate:null,
  },
  {
    id:403, title:'Двойное списание', channel:'Чат', priority:'Высокий',
    question:'В банковском приложении вижу два платежа за один заказ. Что делать?',
    article:'Оплата · 3.2',
    rule:'Повторные списания проверяет платёжная группа. Передать ей номер заказа. Не запрашивать реквизиты карты и коды подтверждения.',
    draft:'Уточните, пожалуйста, номер заказа. Передам обращение специалисту по оплате для проверки двух операций.',
    escalate:'Для проверки списания нужен специалист по оплате.',
  },
];

export default function Demo() {
  const [selected,select] = useState(0);
  const [reviews, setReviews] = useState(()=>queue.map(ticket=>initialReview(ticket.draft)));
  const totals = summary(reviews);
  const ticket = queue[selected];
  return <div className="min-h-screen bg-slate-100 text-slate-900">
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between p-5 gap-4">
        <strong className="text-xl tracking-tight">LLM Support Agent</strong>
        <a className="text-indigo-700 hover:underline" href="https://github.com/Morty00933/llm-support-agent">Код и запуск ↗</a>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
      <h1 className="text-3xl font-semibold tracking-tight">Кабинет оператора</h1>
      <p className="text-slate-600 mt-2">Три учебных обращения с готовыми подсказками. Сверь ответ с инструкцией, исправь ошибки или передай вопрос специалисту.</p>
      <dl className="my-6 grid grid-cols-2 md:grid-cols-4 border-y border-slate-300 py-4 gap-4" aria-live="polite">
        {Object.entries({'Проверено':totals.total+' из '+queue.length,'Без правок':totals.accepted,
          'После правки':totals.edited,'На эскалацию':totals.escalated}).map(([name,value])=>
          <div key={name}><dt className="text-sm text-slate-600">{name}</dt><dd className="font-semibold text-2xl tabular-nums">{value}</dd></div>)}
      </dl>
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <nav className="lg:col-span-3 space-y-2" aria-label="Обращения">
          {queue.map((item,i)=><button type="button" key={item.id} onClick={()=>select(i)}
            aria-pressed={i===selected}
            className={'p-4 block text-left w-full rounded-lg border '+(selected===i ?
              'border-indigo-600 bg-indigo-50 text-indigo-900' : 'bg-white border-slate-200 hover:border-indigo-400')}>
            <span className="text-sm">№{item.id} · {reviews[i].decision?'Проверено':item.channel}</span>
            <span className="block font-semibold mt-1">{item.title}</span>
          </button>)}
        </nav>
        <div className="lg:col-span-9 grid gap-4 md:grid-cols-3 items-start">
          <article className="rounded-xl bg-white border border-slate-200 p-5 space-y-5 md:col-span-2">
            <div>
              <span className="text-sm text-slate-600">№{ticket.id} · {ticket.priority} приоритет</span>
              <h2 className="text-xl font-semibold">{ticket.title}</h2>
            </div>
            <p className="border-l-4 border-slate-300 pl-4">{ticket.question}</p>
            <div className="md:hidden">
              <strong>{ticket.article}</strong>
              <p>{ticket.rule}</p>
            </div>
            <Suggestion key={ticket.id} demo value={reviews[selected]} original={ticket.draft}
              escalate={!!ticket.escalate} reason={ticket.escalate}
              change={review=>setReviews(prev=>prev.map((r,i)=>i===selected?review:r))}/>
          </article>
          <aside className="hidden md:block p-5 bg-slate-800 text-white rounded-xl space-y-3">
            <h2 className="text-sm text-indigo-200">База знаний</h2>
            <strong className="block">{ticket.article}</strong>
            <p className="text-sm leading-6">{ticket.rule}</p>
          </aside>
        </div>
      </div>
    </main>
  </div>;
}
