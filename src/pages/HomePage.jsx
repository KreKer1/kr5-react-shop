import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { ProductList } from '../components/ProductCard';
import DataState from '../components/DataState';
import { Empty } from '../components/Empty';
import { useShop } from '../state/ShopContext';

export default function HomePage() {
  const { products, notify } = useShop();
  const [copied, setCopied] = useState(false);
  const featured = [1, 3, 5, 7].map(id => products.find(p => p.id === id)).filter(Boolean);
  async function copyPromo() {
    try {
      await navigator.clipboard.writeText('LIGHT10');
      setCopied(true);
      notify('Промокод LIGHT10 скопирован');
    } catch { notify('Введи код LIGHT10 в корзине'); }
  }
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="overline"><span /> Minecraft Java Edition</p>
        <h1>Лавка <em>LightWorld</em></h1>
        <p className="hero-text">Выбери проходку на сервер, собери набор для старта или обнови свой образ.</p>
        <Link to="/catalog" className="btn primary hero-cta">Открыть каталог <ArrowRight size={19}/></Link>
      </div>
    </section>
    <section className="featured">
      <div className="section-head"><h2>Популярные товары</h2><Link to="/catalog">Весь каталог <ArrowRight size={17} /></Link></div>
      <DataState>{products.length ? <ProductList products={featured.length === 4 ? featured : products.slice(0, 4)} /> :
        <Empty title="Лавка пока пуста" text="Загляни позже." to="/news" action="Читать новости" />}</DataState>
    </section>
    <section className="deal panel">
      <img width="54" height="54" src="./images/icons/experience-bottle.png" alt="" />
      <div><h2>Скидка 10% на всю корзину</h2><p className="muted">Укажи промокод при оформлении заказа.</p></div>
      <button className="btn secondary" onClick={copyPromo} aria-label="Скопировать промокод LIGHT10">LIGHT10 {copied ? <Check size={16}/> : <Copy size={16}/>}</button>
    </section>
  </>;
}
