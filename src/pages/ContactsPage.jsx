import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, ChevronDown, Mail, MessageSquare, X } from 'lucide-react'
import './contacts.css'

const questions = [
  {
    title: 'Как применить промокод?',
    answer: 'Открой корзину, введи LIGHT10 и нажми «Применить». Сумма уменьшится на 10%. Для одного заказа действует один промокод.',
  },
  {
    title: 'Сохранятся ли товары после перезагрузки?',
    answer: 'Корзина и избранное сохраняются в этом браузере, если разрешено локальное хранилище. После очистки данных сайта списки станут пустыми.',
  },
  {
    title: 'Почему я не получил предмет в игре?',
    answer: 'Лавка работает в учебном режиме. Здесь можно собрать корзину и оформить пробную заявку. Деньги не списываются, игровые предметы не выдаются.',
  },
  {
    title: 'Чем сезонная проходка отличается от постоянной?',
    answer: 'Сезонная проходка действует до конца текущего сезона. Проходка «Навсегда» сохраняет доступ и в следующих сезонах.',
  },
]

function FeedbackDialog({ dialog }) {
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const closeButton = useRef(null)

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const next = {}
    if (data.get('name').trim().length < 2) next.name = 'Укажи имя или ник минимум из двух символов.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.get('email').trim())) next.email = 'Укажи почту в формате player@example.com.'
    if (data.get('message').trim().length < 10) next.message = 'Опиши вопрос подробнее, минимум 10 символов.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      form.elements.namedItem(first).focus()
      return
    }
    // В учебном режиме сообщение не уходит на сервер и не сохраняется.
    setSent(true)
    closeButton.current.focus()
  }

  function field(name) {
    return {
      id: 'contact-' + name,
      name,
      required: true,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? 'contact-' + name + '-error' : undefined,
      onChange: () => { if (errors[name]) setErrors({ ...errors, [name]: '' }) },
    }
  }

  return (
    <dialog className="contact-dialog" ref={dialog} aria-labelledby="contact-dialog-title"
      onClose={() => { setSent(false); setErrors({}) }}>
      <div className="contact-modal-head">
        <h2 id="contact-dialog-title">{sent ? 'Проверка пройдена' : 'Написать в поддержку'}</h2>
        <button type="button" ref={closeButton} className="contact-close" aria-label="Закрыть окно"
          onClick={() => dialog.current.close()}><X size={21} /></button>
      </div>
      {sent ? (
        <div className="contact-success" role="status">
          <CheckCircle2 size={44} aria-hidden="true" />
          <p>Пробное обращение оформлено. В учебной версии сообщение остаётся в браузере и никто не получит письмо.</p>
          <button type="button" className="btn primary" onClick={() => dialog.current.close()}>Готово</button>
        </div>
      ) : (
        <form className="contact-form" noValidate onSubmit={submit} autoComplete="off">
          <p className="muted">Это учебная форма. Используй вымышленные данные. Сообщение никуда не отправится.</p>
          <div>
            <label htmlFor="contact-name">Имя или ник</label>
            <input {...field('name')} type="text" maxLength={60} placeholder="Steve_42" />
            {errors.name && <span id="contact-name-error" role="alert">{errors.name}</span>}
          </div>
          <div>
            <label htmlFor="contact-email">Электронная почта</label>
            <input {...field('email')} type="email" maxLength={254} placeholder="player@example.com" />
            {errors.email && <span id="contact-email-error" role="alert">{errors.email}</span>}
          </div>
          <div>
            <label htmlFor="contact-message">Сообщение</label>
            <textarea {...field('message')} rows={4} maxLength={1000} placeholder="Расскажи, что произошло" />
            {errors.message && <span id="contact-message-error" role="alert">{errors.message}</span>}
          </div>
          <button className="btn primary" type="submit">Отправить сообщение</button>
        </form>
      )}
    </dialog>
  )
}

export default function ContactsPage() {
  const dialog = useRef(null)

  return (
    <section className="contact-page" aria-labelledby="contact-title">
      <h1 className="page-title" id="contact-title">Контакты</h1>
      <div className="contact-layout">
        <div className="contact-support panel">
          <img className="contact-book" src="./images/icons/writable-book.png" width="72" height="72" alt="" />
          <h2>Поддержка игроков</h2>
          <p className="muted">Задай вопрос о товарах, промокодах или оформлении заявки.</p>
          <button className="btn primary" type="button" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
            <MessageSquare size={18} aria-hidden="true" /> Написать в поддержку
          </button>
          <div className="contact-email">
            <Mail size={18} aria-hidden="true" />
            <div><small>Почта для примера</small><span>support@lightworld.example</span></div>
          </div>
        </div>
        <div className="contact-aside">
          <section className="contact-faq" aria-labelledby="contact-faq-title">
            <h2 id="contact-faq-title">Частые вопросы</h2>
            {questions.map(({ title, answer }) => (
              <details key={title}>
                <summary>{title}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p className="muted">{answer}</p>
              </details>
            ))}
          </section>
          <Link className="contact-news" to="/news">
            <img src="./images/icons/bell.png" width="36" height="36" alt="" />
            <div><strong>Новости LightWorld</strong><small>Обновления лавки и события сервера</small></div>
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <FeedbackDialog dialog={dialog} />
    </section>
  )
}
