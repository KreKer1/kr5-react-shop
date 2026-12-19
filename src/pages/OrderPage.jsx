import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { createOrder } from '../api/ordersApi'
import { useShop } from '../state/ShopContext'
import { money } from '../utils/format'
import {
  emptyOrder, gameModes, localDate, normalizePhone, orderDraft, validateOrder,
} from '../utils/validation'
import './order.css'

const draftKey = 'lightworld.order.draft.v1'

function readDraft() {
  try {
    return { ...emptyOrder, ...orderDraft(JSON.parse(sessionStorage.getItem(draftKey))) }
  } catch {
    return emptyOrder
  }
}

function storeDraft(values) {
  try {
    if (values) sessionStorage.setItem(draftKey, JSON.stringify(orderDraft(values)))
    else sessionStorage.removeItem(draftKey)
    return true
  } catch {
    return false
  }
}

const contacts = [
  { name: 'name', label: 'Имя', placeholder: 'Алексей', autoComplete: 'given-name', maxLength: 60 },
  { name: 'nick', label: 'Игровой ник', placeholder: 'Alex_99', autoComplete: 'nickname', maxLength: 16 },
  { name: 'email', label: 'Электронная почта', placeholder: 'alex@example.com', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'phone', label: 'Телефон', placeholder: '+7 (900) 000-00-00', type: 'tel', autoComplete: 'tel', maxLength: 24 },
]

function Field({ name, label, error, children }) {
  return (
    <div className={`order-field order-field-${name}`}>
      {label && <label htmlFor={`order-${name}`}>{label}</label>}
      {children}
      {error && <span className="order-error" id={`order-${name}-error`}>{error}</span>}
    </div>
  )
}

function OrderSummary({ items, subtotal, discount, total, promo, direct }) {
  return (
    <aside className="order-summary panel" aria-label="Состав заявки">
      <div className="order-heading">
        <h2>Твоя заявка</h2>
        <Link to={direct ? '/catalog' : '/cart'}>{direct ? 'В каталог' : 'Изменить'}</Link>
      </div>
      <ul className="order-list">
        {items.map(({ product, quantity }) => (
          <li key={product.id}>
            <img src={product.icon} width="40" height="40" alt="" />
            <div>
              <strong>{product.title}</strong>
              <span className="muted">{quantity} шт. × {money(product.price)}</span>
            </div>
            <span>{money(product.price * quantity)}</span>
          </li>
        ))}
      </ul>
      {discount > 0 && (
        <>
          <div className="order-amount"><span>Товары</span><span>{money(subtotal)}</span></div>
          <div className="order-amount order-discount"><span>Скидка {promo}</span><span>−{money(discount)}</span></div>
        </>
      )}
      <div className="order-amount order-total"><strong>Итого</strong><strong>{money(total)}</strong></div>
      <p className="muted">Это учебная заявка. Деньги не спишутся, а предметы не появятся в игре.</p>
    </aside>
  )
}

export default function OrderPage() {
  const [params] = useSearchParams()
  // При смене товара заново открываем форму, сохраняя общий черновик контактов.
  const productId = params.get('product')
  return <Checkout key={productId === null ? 'cart' : 'product-' + productId} productId={productId} />
}

function Checkout({ productId }) {
  const { products, lines, subtotal, discount, total, clearCart, promo } = useShop()
  const [values, setValues] = useState(readDraft)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [storageFailed, setStorageFailed] = useState(false)
  const inFlight = useRef(null)
  const receiptHeading = useRef(null)
  const direct = productId !== null
  const selected = direct && products.find(item => String(item.id) === productId)
  const items = direct ? (selected ? [{ product: selected, quantity: 1 }] : []) : lines
  const amount = direct ? selected?.price : total
  const today = localDate()

  useEffect(() => {
    if (receipt) receiptHeading.current?.focus()
  }, [receipt])

  // При уходе со страницы старый запрос не должен очистить новую корзину.
  useEffect(() => () => inFlight.current?.abort(), [])

  function change(event) {
    const { name, value, checked } = event.target
    const next = { ...values, [name]: name === 'consent' ? checked : value }
    setValues(next)
    setFailure('')
    if (name !== 'consent') setStorageFailed(!storeDraft(next))
    if (errors[name]) setErrors({ ...errors, [name]: validateOrder(next)[name] })
  }

  function inputProps(name) {
    return {
      id: 'order-' + name,
      name,
      required: !['activationDate', 'comment'].includes(name),
      ...(name === 'consent' ? { checked: values.consent } : { value: values[name] }),
      onChange: change,
      onBlur: () => setErrors(previous => ({ ...previous, [name]: validateOrder(values)[name] })),
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `order-${name}-error` : undefined,
    }
  }

  function reset(event) {
    event.preventDefault()
    if (inFlight.current) return
    setValues(emptyOrder)
    setErrors({})
    setFailure('')
    setStorageFailed(!storeDraft(null))
    event.currentTarget.elements.namedItem('name')?.focus()
  }

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return
    const problems = validateOrder(values)
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) {
      event.currentTarget.elements.namedItem(first)?.focus()
      return
    }
    const request = new AbortController()
    inFlight.current = request
    setSending(true)
    setFailure('')
    try {
      const { id } = await createOrder({
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        customer: {
          name: values.name.trim(), nick: values.nick.trim(),
          email: values.email.trim(), phone: normalizePhone(values.phone),
        },
        mode: values.mode,
        activationDate: values.activationDate || null,
        comment: values.comment.trim(),
        promo: direct ? '' : promo,
        total: amount,
      }, { signal: request.signal })
      if (request.signal.aborted) return
      if (!id) throw new Error('В ответе нет номера заявки')
      setReceipt({ id, amount })
      storeDraft(null)
      if (!direct) clearCart()
    } catch {
      if (request.signal.aborted) return
      inFlight.current = null
      setSending(false)
      setFailure('Не удалось отправить заявку. Данные остались в форме. Попробуй ещё раз.')
    }
  }

  if (receipt) {
    return (
      <section className="order-result panel">
        <p className="eyebrow">Заявка № {receipt.id}</p>
        <h1 className="page-title" tabIndex={-1} ref={receiptHeading}>Заявка принята</h1>
        <p>Итого <strong>{money(receipt.amount)}</strong>. Оплата и выдача предметов в демоверсии отключены.</p>
        <Link className="btn primary" to="/catalog">Вернуться в каталог</Link>
      </section>
    )
  }

  if (!items.length || items.some(({ product }) => !product.isAvailable)) {
    const empty = !items.length && !direct
    const missing = direct && !selected
    return (
      <section className="order-result panel">
        <h1 className="page-title">{empty ? 'Корзина пуста' : missing ? 'Товар не найден' : 'Товар недоступен'}</h1>
        <p className="muted">
          {empty ? 'Добавь товары из каталога, чтобы оформить заявку.'
            : direct ? 'Выбери другой товар из каталога.'
              : 'Удали недоступные товары из корзины и вернись к оформлению.'}
        </p>
        <Link className="btn primary" to={direct || empty ? '/catalog' : '/cart'}>
          {direct || empty ? 'Открыть каталог' : 'В корзину'}
        </Link>
      </section>
    )
  }

  return (
    <section className="order-page">
      <h1 className="page-title">Оформление заявки</h1>
      <div className="order-layout">
        <form className="order-form panel" noValidate onSubmit={submit} onReset={reset} aria-busy={sending}>
          <h2>Данные игрока</h2>
          <p className="muted">Введи вымышленные контакты. Для учебного заказа они нужны только для проверки формы.</p>
          <fieldset className="order-grid" disabled={sending}>
            <legend className="order-sr-only">Контакты и параметры активации</legend>
            {contacts.map(({ name, label, ...attributes }) => (
              <Field key={name} name={name} label={label} error={errors[name]}>
                <input {...inputProps(name)} {...attributes} />
              </Field>
            ))}
            <Field name="mode" label="Режим игры" error={errors.mode}>
              <select {...inputProps('mode')}>
                <option value="">Выбери режим</option>
                {Object.entries(gameModes).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
              </select>
            </Field>
            <Field name="activationDate" label="Дата активации (по желанию)" error={errors.activationDate}>
              <input {...inputProps('activationDate')} type="date" min={today} />
            </Field>
            <Field name="comment" label="Комментарий (по желанию)" error={errors.comment}>
              <textarea {...inputProps('comment')} rows={3} maxLength={500} placeholder="Например, подарок для друга" />
              <small className="muted order-count">{values.comment.length} / 500</small>
            </Field>
            <Field name="consent" error={errors.consent}>
              <label className="order-consent" htmlFor="order-consent">
                <input type="checkbox" {...inputProps('consent')} />
                <span>Подтверждаю, что использую вымышленные данные и оформляю учебную заявку.</span>
              </label>
            </Field>
          </fieldset>
          {storageFailed && <p role="status" className="muted">Браузер заблокировал сохранение черновика.</p>}
          {failure && <p className="order-error" role="alert">{failure}</p>}
          <div className="order-actions">
            <button type="submit" className="btn primary" disabled={sending}>
              {sending ? 'Отправляем…' : 'Отправить заявку'}
            </button>
            <button type="reset" className="btn secondary" disabled={sending}>Очистить форму</button>
          </div>
        </form>
        <OrderSummary items={items} subtotal={direct ? amount : subtotal} discount={direct ? 0 : discount}
          total={amount} promo={promo} direct={direct} />
      </div>
    </section>
  )
}
