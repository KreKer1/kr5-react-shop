import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Star } from 'lucide-react';
import { getProductById } from '../api/productsApi';
import { useShop } from '../state/ShopContext';
import { categoryName } from '../utils/format';
import { ProductArt, FavoriteButton, Price, AddButton, ProductList } from '../components/ProductCard';
import { Empty } from '../components/Empty';
import DataState from '../components/DataState';

function ProductDetails({ id }) {
  const { products } = useShop();
  const [item, setItem] = useState(undefined);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError('');
    getProductById(id, { signal })
      .then(product => { if (!signal.aborted) setItem(product); })
      .catch(reason => { if (!signal.aborted) setError(reason.message); });
    return () => controller.abort();
  }, [id, attempt]);
  if (error) return <Empty title="Не удалось открыть товар" text={error} action="Повторить" onReset={() => setAttempt(n => n + 1)} />;
  if (item === undefined) return <p className="state-box" role="status">Загружаем товар…</p>;
  if (!item) return <Empty title="Товар не найден" text="Проверь ссылку или выбери другой товар." />;
  const related = products.filter(p => p.id !== item.id && p.category === item.category);
  return <>
    <Link to="/catalog" className="back"><ArrowLeft size={17}/> Все товары</Link>
    <article className="detail panel">
      <div className="art-wrap"><ProductArt product={item} large /><FavoriteButton product={item} /></div>
      <div className="details">
        <div className="card-meta"><span className="eyebrow">{categoryName(item.category)}</span>
          {item.rating && <span className="rating"><Star size={15} fill="currentColor"/>{item.rating.toFixed(1)}</span>}
        </div>
        <h1 className="page-title">{item.title}</h1>
        <p className="muted">{item.description}</p>
        <ul>{item.features.map(feature => <li key={feature}><Check size={18}/>{feature}</li>)}</ul>
        <div className="detail-price"><Price product={item}/><span className={item.isAvailable ? 'on' : 'muted'}>{item.isAvailable ? 'В наличии' : 'Временно недоступно'}</span></div>
        <div className="detail-actions"><AddButton full product={item} />
          {item.isAvailable && <Link className="btn secondary" to={'/order?product=' + item.id}>Оформить сразу</Link>}
        </div>
      </div>
    </article>
    {related.length > 0 && <section><div className="section-head"><h2>Похожие товары</h2></div><ProductList products={related} /></section>}
  </>;
}

export default function ProductPage() {
  const { productId } = useParams();
  return <DataState><ProductDetails key={productId} id={productId} /></DataState>;
}
