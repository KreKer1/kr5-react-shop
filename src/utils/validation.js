export const gameModes = {
  survival: 'Выживание',
  anarchy: 'Анархия',
  minigames: 'Мини-игры',
}

export const emptyOrder = {
  name: '', nick: '', email: '', phone: '', mode: '',
  activationDate: '', comment: '', consent: false,
}

// Дата в календаре игрока может отличаться от даты в UTC.
export function localDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, '').replace(/^8/, '+7')
}

export function validateOrder(values, today = localDate()) {
  const errors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Укажи имя.'
  else if (name.length < 2 || name.length > 60 || !/^[\p{L}]+(?:[ ’'-][\p{L}]+)*$/u.test(name)) {
    errors.name = 'Введи имя от 2 до 60 букв. Можно использовать пробел, апостроф и дефис.'
  }

  if (!/^[a-zA-Z0-9_]{3,16}$/.test(values.nick.trim())) {
    errors.nick = 'Для ника нужны 3–16 символов. Подойдут латинские буквы, цифры и знак _.'
  }
  const email = values.email.trim()
  if (email.length > 254 || !/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(email)) {
    errors.email = 'Введи адрес почты, например alex@example.com.'
  }
  if (!/^\+7\d{10}$/.test(normalizePhone(values.phone))) {
    errors.phone = 'Укажи +7 или 8 и ещё 10 цифр.'
  }
  if (!Object.hasOwn(gameModes, values.mode)) errors.mode = 'Выбери игровой режим.'

  const date = values.activationDate
  if (date) {
    const parsed = new Date(`${date}T00:00:00Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
      errors.activationDate = 'Проверь дату активации.'
    } else if (date < today) {
      errors.activationDate = 'Выбери сегодня или более позднюю дату.'
    }
  }
  if (values.comment.length > 500) errors.comment = 'Сократи комментарий до 500 символов.'
  if (values.consent !== true) errors.consent = 'Подтверди, что используешь вымышленные данные.'
  return errors
}

// Храним только текстовые поля. Согласие каждый раз нужно давать заново.
export function orderDraft(values) {
  return Object.fromEntries(
    Object.keys(emptyOrder)
      .filter(key => key !== 'consent' && typeof values?.[key] === 'string')
      .map(key => [key, values[key]]),
  )
}
