const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0,
});
export const money = (value) => currency.format(value);
export const categories = {
  all: 'Все товары', pass: 'Проходки', kit: 'Наборы', currency: 'Люмены', cosmetic: 'Косметика',
};
export const categoryName = (id) => categories[id] || id;
