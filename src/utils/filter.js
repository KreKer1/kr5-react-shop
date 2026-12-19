export function selectProducts(products, filters) {
  const { query = '', category = 'all', min = '', max = '', available, sort } = filters;
  const search = query.trim().toLocaleLowerCase('ru');
  const results = products.filter((p) =>
    p.title.toLocaleLowerCase('ru').includes(search)
    && (category === 'all' || p.category === category)
    && (min === '' || p.price >= Number(min))
    && (max === '' || p.price <= Number(max))
    && (!available || p.isAvailable)
  );
  // filter создаёт новый массив, поэтому сортировка не меняет исходный каталог.
  const comparators = {
    asc: (a, b) => a.price - b.price,
    desc: (a, b) => b.price - a.price,
    name: (a, b) => a.title.localeCompare(b.title, 'ru'),
    rating: (a, b) => b.rating - a.rating,
  };
  return Object.hasOwn(comparators, sort) ? results.sort(comparators[sort]) : results;
}
