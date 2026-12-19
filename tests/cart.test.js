import test from "node:test";
import assert from "node:assert/strict";
import { cartSummary, normalizePromo, restoreShop, updateQuantity } from "../src/utils/cart.js";

const products = [
  { id: 1, price: 399, isAvailable: true },
  { id: 2, price: 149, isAvailable: true },
  { id: 3, price: 500, isAvailable: false },
];

test("Изменение количества не создаёт дубликаты и не меняет исходный массив", () => {
  const first = updateQuantity([], 1, 2);
  const next = updateQuantity(first, 1, 120);
  assert.deepEqual(first, [{ id: 1, quantity: 2 }]);
  assert.deepEqual(next, [{ id: 1, quantity: 99 }]);
  for (const n of [-1, 1.5, NaN, "2", Infinity]) assert.deepEqual(updateQuantity(next, 1, n), next);
  assert.deepEqual(updateQuantity(next, 1, 0), []);
});

test("Восстановление убирает пропавшие и недоступные товары, объединяет повторы", () => {
  const saved = {
    cart: [null, { id: 1, quantity: 2, price: 1 }, { id: 1, quantity: 100 },
      { id: 2, quantity: -1 }, { id: 3, quantity: 5 }, { id: 9, quantity: 1 }],
    favorites: [2, 2, 3, 10, null],
    promo: "  light10 ",
  };
  const restored = restoreShop(saved, products);
  assert.deepEqual(restored, { cart: [{ id: 1, quantity: 99 }], favorites: [2, 3], promo: "LIGHT10" });
  assert.equal(cartSummary(restored.cart, products).subtotal, 399 * 99);
});

test("Повреждённые записи не мешают открыть магазин", () => {
  for (const saved of [null, "ошибка", { cart: {}, favorites: 1, promo: "MINECRAFT" }]) {
    assert.deepEqual(restoreShop(saved, products), { cart: [], favorites: [], promo: "" });
  }
  for (const code of ["", null, "constructor", "__proto__", "LIGHT100"]) {
    assert.equal(normalizePromo(code), "");
  }
});

test("Промокоды действуют на всю корзину, скидка округляется до рублей", () => {
  const cart = [{ id: 1, quantity: 1 }, { id: 2, quantity: 2 }];
  for (const [promo, discount] of [["LIGHT10", 70], ["newbie15", 105], ["MINECRAFT", 139], ["нет", 0]]) {
    const result = cartSummary(cart, products, promo);
    assert.equal(result.count, 3);
    assert.equal(result.subtotal, 697);
    assert.equal(result.discount, discount);
    assert.equal(result.total, 697 - discount);
  }
});
