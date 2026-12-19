import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyOrder, localDate, normalizePhone, orderDraft, validateOrder } from '../src/utils/validation.js'

const today = '2026-12-19'
const valid = {
  ...emptyOrder,
  name: ' Анна-Мария ', nick: 'Alex_99', email: 'alex+test@example.com',
  phone: '8 (900) 000-00-00', mode: 'survival', consent: true,
}

test('Можно отправить заявку без даты и комментария', () => {
  assert.deepEqual(validateOrder(valid, today), {})
  assert.deepEqual(Object.keys(validateOrder(emptyOrder, today)), ['name', 'nick', 'email', 'phone', 'mode', 'consent'])
})

test('Телефон приводится к формату +7 и десять цифр', () => {
  for (const phone of ['+7 900 000 00 00', '8 (900) 000-00-00', '+79000000000']) {
    assert.equal(normalizePhone(phone), '+79000000000')
    assert.deepEqual(validateOrder({ ...valid, phone }, today), {})
  }
  for (const phone of ['+7 123', '+7900000000a', '+1 900 000-00-00', '890000000000']) {
    assert.ok(validateOrder({ ...valid, phone }, today).phone)
  }
})

test('Отклоняются некорректные контакты, чужой режим и согласие из строки', () => {
  for (const [field, value] of [
    ['name', '    '], ['name', '7X'], ['nick', 'Игрок'], ['nick', 'ab'], ['nick', 'a'.repeat(17)],
    ['email', 'a@b'], ['email', 'ab..cd@example.ru'], ['mode', 'toString'], ['consent', 'true'],
    ['comment', 'я'.repeat(501)],
  ]) {
    assert.deepEqual(Object.keys(validateOrder({ ...valid, [field]: value }, today)), [field])
  }
  assert.deepEqual(validateOrder({ ...valid, nick: 'a'.repeat(16), comment: 'я'.repeat(500) }, today), {})
})

test('Дата активации существует и не предшествует местному дню', () => {
  assert.equal(localDate(new Date(2026, 0, 2, 0, 5)), '2026-01-02')
  for (const activationDate of ['2026-12-18', '2027-02-29', '2027-13-01', 'bad-date']) {
    assert.ok(validateOrder({ ...valid, activationDate }, today).activationDate)
  }
  for (const activationDate of [today, '2028-02-29']) {
    assert.deepEqual(validateOrder({ ...valid, activationDate }, today), {})
  }
})

test('Черновик исключает согласие, неизвестные поля и значения неверного типа', () => {
  assert.deepEqual(orderDraft(null), {})
  assert.deepEqual(orderDraft({ name: 'Иван', consent: true, mode: 17, total: 0 }), { name: 'Иван' })
  const restored = { ...emptyOrder, ...orderDraft(valid) }
  assert.deepEqual(restored, { ...valid, consent: false })
})
