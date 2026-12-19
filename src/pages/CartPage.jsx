import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Tag, Trash2, X } from 'lucide-react'
import { useShop } from '../state/ShopContext'
import { Empty } from '../components/Empty'
import { MAX_QUANTITY, PROMO_CODES } from '../utils/cart'
import { money } from '../utils/format'
import './cart.css'

function CartLine({ product, quantity }) {
  const { setQuantity, notify } = useShop()
  const { id, title, icon, price } = product
  const update = value => setQuantity(id, value)

  function remove() {
    update(0)
    notify(`Удалено из корзины — ${title}`)
  }

  return (
    <li className="cart-line">
      <Link to={`/catalog/${id}`} className="cart-item">
        <span className="cart-art"><img src={icon} width="46" height="46" alt="" /></span>
        <span><strong>{title}</strong><small>{money(price)} за шт.</small></span>
      </Link>
      <div className="cart-counter" role="group" aria-label={`Количество — ${title}`}>
        <button type="button" disabled={quantity <= 1} aria-label={`Уменьшить количество — ${title}`}
          onClick={() => update(quantity - 1)}><Minus size={16} /></button>
        <output>{quantity}</output>
        <button type="button" disabled={quantity >= MAX_QUANTITY} aria-label={`Увеличить количество — ${title}`}
          onClick={() => update(quantity + 1)}><Plus size={16} /></button>
      </div>
      <strong className="cart-price">{money(price * quantity)}</strong>
      <button type="button" className="cart-remove" onClick={remove} aria-label={`Удалить из корзины — ${title}`}>
        <Trash2 size={18} />
      </button>
    </li>
  )
}

function PromoForm() {
  const { promo, applyPromo, clearPromo, notify } = useShop()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!applyPromo(code)) {
      setError(code.trim() ? 'Такого промокода нет. Проверь написание.' : 'Введи промокод.')
      return
    }
    setCode('')
    setError('')
    notify('Промокод применён')
  }

  if (promo) {
    return (
      <div className="cart-applied">
        <Check size={18} aria-hidden="true" />
        <strong>{promo} · −{PROMO_CODES[promo]}%</strong>
        <button type="button" onClick={clearPromo} aria-label="Убрать промокод"><X size={18} /></button>
      </div>
    )
  }

  return (
    <form className="cart-promo" onSubmit={submit}>
      <label htmlFor="cart-code"><Tag size={16} aria-hidden="true" /> Промокод</label>
      <div>
        <input id="cart-code" type="text" value={code} autoComplete="off" maxLength={32}
          placeholder="Например, LIGHT10" spellCheck={false} aria-invalid={Boolean(error)}
          aria-describedby={error ? 'cart-promo-error' : undefined}
          onChange={event => { setCode(event.target.value); setError('') }} />
        <button className="btn secondary" type="submit">Применить</button>
      </div>
      {error && <span id="cart-promo-error" role="alert">{error}</span>}
    </form>
  )
}

export default function CartPage() {
  const { lines, count, subtotal, discount, total, clearCart, notify } = useShop()
  const confirmation = useRef(null)

  function clear() {
    confirmation.current.close()
    clearCart()
    notify('Корзина очищена')
  }

  return (
    <section className="cart-page" aria-labelledby="cart-title">
      <div className="cart-heading">
        <h1 className="page-title" id="cart-title">Корзина</h1>
        {count > 0 && (
          <button type="button" className="cart-clear" onClick={() => confirmation.current.showModal()}>
            <Trash2 size={16} aria-hidden="true" /> Очистить корзину
          </button>
        )}
      </div>
      {count === 0 ? (
        <Empty title="Корзина пока пуста" text="Загляни в каталог и выбери, что взять с собой в игру." />
      ) : (
        <div className="cart-layout">
          <div className="cart-content">
            <ul className="cart-lines panel" aria-label="Товары в корзине">
              {lines.map(line => <CartLine key={line.product.id} {...line} />)}
            </ul>
            <Link className="cart-return" to="/catalog"><ArrowLeft size={17} /> Продолжить покупки</Link>
          </div>
          <aside className="cart-summary panel" aria-label="Стоимость заказа">
            <h2>Твой заказ</h2>
            <div className="cart-amount"><span>Товары, {count} шт.</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="cart-amount cart-discount"><span>Скидка</span><span>−{money(discount)}</span></div>}
            <PromoForm />
            <div className="cart-amount cart-total" aria-live="polite" aria-atomic="true">
              <strong>Итого</strong><strong>{money(total)}</strong>
            </div>
            <Link className="btn primary" to="/order">Оформить заказ <ArrowRight size={18} /></Link>
            <small className="muted">Учебный магазин. Реальной оплаты нет.</small>
          </aside>
        </div>
      )}
      <dialog className="cart-confirm" ref={confirmation} aria-labelledby="cart-confirm-title">
        <h2 id="cart-confirm-title">Очистить корзину?</h2>
        <p className="muted">Все товары и применённый промокод будут удалены.</p>
        <div>
          <button type="button" className="btn secondary" onClick={() => confirmation.current.close()}>Отмена</button>
          <button type="button" className="btn primary" onClick={clear}>Очистить</button>
        </div>
      </dialog>
    </section>
  )
}
