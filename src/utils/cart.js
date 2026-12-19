export const MAX_QUANTITY = 99;
export const PROMO_CODES = { LIGHT10: 10, NEWBIE15: 15, MINECRAFT: 20 };

export function normalizePromo(code) {
  const key = typeof code === "string" ? code.trim().toUpperCase() : "";
  return Object.hasOwn(PROMO_CODES, key) ? key : "";
}

// В хранилище нужны только идентификаторы и количество. Цены и доступность
// при каждом открытии сверяем с актуальным каталогом.
export function restoreShop(saved, products) {
  const byId = new Map(products.map(product => [product.id, product]));
  const quantities = new Map();
  for (const row of Array.isArray(saved?.cart) ? saved.cart : []) {
    if (!byId.get(row?.id)?.isAvailable) continue;
    if (!Number.isSafeInteger(row.quantity) || row.quantity <= 0) continue;
    const sum = (quantities.get(row.id) ?? 0) + row.quantity;
    quantities.set(row.id, Math.min(MAX_QUANTITY, sum));
  }
  const cart = Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
  const ids = Array.isArray(saved?.favorites) ? saved.favorites : [];
  const favorites = [...new Set(ids.filter(id => byId.has(id)))];
  return { cart, favorites, promo: cart.length ? normalizePromo(saved?.promo) : "" };
}

export function updateQuantity(cart, id, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 0) return cart;
  if (quantity === 0) return cart.filter(row => row.id !== id);
  const item = { id, quantity: Math.min(MAX_QUANTITY, quantity) };
  if (!cart.some(row => row.id === id)) return [...cart, item];
  return cart.map(row => row.id === id ? item : row);
}

export function cartSummary(cart, products, promo) {
  const byId = new Map(products.map(product => [product.id, product]));
  const lines = cart
    .map(({ id, quantity }) => ({ product: byId.get(id), quantity }))
    .filter(line => line.product?.isAvailable);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const percent = PROMO_CODES[normalizePromo(promo)] ?? 0;
  const discount = Math.round(subtotal * percent / 100);
  return { lines, count, subtotal, discount, total: subtotal - discount };
}
