import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectProducts } from '../src/utils/filter.js';

const products = JSON.parse(readFileSync(new URL('../public/products.json', import.meta.url), 'utf8'));
test('Поиск учитывает категорию и границы цены, но игнорирует регистр и пробелы', () => {
  const results = selectProducts(products, { query: '  НАБОР ', category: 'kit', min: 640, max: 790, sort: 'desc' });
  assert.deepEqual(results.map(item => item.id), [5, 3]);
});
test('Сортировка не меняет порядок данных, фильтр исключает недоступные товары', () => {
  const sorted = selectProducts(products, { sort: 'asc', available: true });
  assert.ok(sorted.every((p, i) => p.isAvailable && (!i || p.price >= sorted[i-1].price)));
  assert.equal(sorted.length, 9);
  assert.deepEqual(products.map(p => p.id), [1,2,3,4,5,6,7,8,9,10]);
});
test('Нет совпадений, нет результатов', () => {
  assert.deepEqual(selectProducts(products, {query: '<script>123</script>'}), []);
});
