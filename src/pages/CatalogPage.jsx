import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useShop } from '../state/ShopContext';
import { categories } from '../utils/format';
import { selectProducts } from '../utils/filter';
import { ProductList } from '../components/ProductCard';
import DataState from '../components/DataState';
import { Empty } from '../components/Empty';

function CatalogControls({ filters, change, reset, invalid, dirty }) {
  return <section className="catalog-controls" aria-label="Фильтры каталога">
    <div className="filter-top">
      <div className="tabs" role="group" aria-label="Категории">
        {Object.entries(categories).map(([id, title]) =>
          <button key={id} type="button" aria-pressed={filters.category === id}
            onClick={() => change('category', id)}>{title}</button>)}
      </div>
      <label className="search-field"><Search size={19} />
        <input aria-label="Поиск по названию" type="search" placeholder="Найти товар" value={filters.query}
          onChange={e => change('q', e.target.value)} />
      </label>
    </div>
    <div className="filter-bottom">
      <div className="range"><span>Цена, ₽</span>
        <input type="number" aria-label="Цена от" min="0" placeholder="От" value={filters.min} onChange={e => change('min', e.target.value)} />
        <span>–</span>
        <input type="number" aria-label="Цена до" min="0" placeholder="До" value={filters.max} onChange={e => change('max', e.target.value)} />
      </div>
      <label className="stock-only"><input type="checkbox" checked={filters.available}
        onChange={e => change('stock', e.target.checked ? '1' : '')} /> В наличии</label>
      {dirty && <button className="text-button" onClick={reset}><X size={15}/>Сбросить</button>}
      <label className="sort"><SlidersHorizontal size={16}/>
        <select value={filters.sort} aria-label="Сортировка" onChange={e => change('sort', e.target.value)}>
          <option value="default">По умолчанию</option><option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option><option value="name">По названию</option>
          <option value="rating">По рейтингу</option>
        </select>
      </label>
    </div>
    {invalid && <p role="alert" className="warning">Укажи неотрицательные цены. Нижняя граница не должна превышать верхнюю.</p>}
  </section>;
}

export default function CatalogPage({ favoritesOnly = false }) {
  const { products, favorites } = useShop();
  const [params, setParams] = useSearchParams();
  const filters = {
    query: params.get('q') || '', category: params.get('category') || 'all',
    min: params.get('min') || '', max: params.get('max') || '',
    available: params.get('stock') === '1', sort: params.get('sort') || 'default',
  };
  function change(key, value) {
    const next = new URLSearchParams(params);
    if (!value || (key === 'category' && value === 'all') || (key === 'sort' && value === 'default')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }
  const reset = () => setParams({}, { replace: true });
  const source = favoritesOnly ? products.filter(p => favorites.includes(p.id)) : products;
  const invalid = [filters.min, filters.max].some(val => !Number.isFinite(+val) || +val < 0)
    || (filters.max !== '' && Number(filters.min) > Number(filters.max));
  const results = invalid ? [] : selectProducts(source, filters);
  return <>
    <div className="section-head page-head">
      <h1 className="page-title">{favoritesOnly ? 'Избранное' : 'Каталог'}</h1>
      {favoritesOnly && <Link to="/catalog">В каталог</Link>}
    </div>
    <DataState>
      {!source.length ? <Empty title={favoritesOnly ? 'Здесь пока пусто' : 'Товары ещё не добавлены'}
        text={favoritesOnly ? 'Нажми на сердечко на карточке товара, чтобы сохранить его здесь.' : 'Загляни в лавку позже.'}
        to={favoritesOnly ? '/catalog' : '/'} action={favoritesOnly ? 'Выбрать товары' : 'На главную'} /> : <>
        <CatalogControls {...{ filters, change, reset, invalid }} dirty={params.size > 0} />
        <p className="result-count muted" role="status">Найдено товаров: {results.length} из {source.length}</p>
        {results.length ? <ProductList products={results} /> : <Empty title="Ничего не найдено"
          text={filters.query.trim() ? 'Нет совпадений по запросу «' + filters.query.trim() + '» с этими фильтрами.' : 'Попробуй изменить условия поиска.'}
          onReset={reset} action="Сбросить фильтры" />}
      </>}
    </DataState>
  </>;
}
