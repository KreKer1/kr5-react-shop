import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, Routes, Route } from 'react-router-dom';
import { Heart, Menu, X, ShoppingCart, Sun, Moon, ArrowRight } from 'lucide-react';
import { useShop } from './state/ShopContext';
import DataState from './components/DataState';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import ContactsPage from './pages/ContactsPage';
import OrderPage from './pages/OrderPage';
import NewsPage from './pages/NewsPage';
import { Empty } from './components/Empty';

const routes = [
  ['/', 'Главная'], ['/catalog', 'Каталог'], ['/news', 'Новости'], ['/contacts', 'Контакты'],
];

function Brand() {
  return <Link className="brand" to="/" aria-label="LightWorld, на главную">
    <img src="./images/logo.png" width="38" height="38" alt="" />
    <span>Light<b>World</b></span>
  </Link>;
}

function Header() {
  const { count, favorites } = useShop();
  const [mobile, setMobile] = useState(false);
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem('lw5-theme') === 'light'; } catch { return false; }
  });
  const button = useRef(null);
  const location = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    try { localStorage.setItem('lw5-theme', light ? 'light' : 'dark'); } catch { /* режим на время сеанса */ }
  }, [light]);
  useEffect(() => { setMobile(false); }, [location]);
  return <header className="site-header" onKeyDown={e => {
    if (e.key === 'Escape' && mobile) { setMobile(false); button.current.focus(); }
  }}>
    <div className="container header-row">
      <Brand />
      <nav id="navigation" className={'nav' + (mobile ? ' open' : '')} aria-label="Основное меню">
        {routes.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setMobile(false)}>{label}</NavLink>)}
      </nav>
      <div className="tools">
        <button className="icon-btn theme" aria-label={light ? 'Тёмная тема' : 'Светлая тема'} onClick={() => setLight(!light)}>
          {light ? <Moon /> : <Sun />}
        </button>
        <NavLink className="icon-btn fav-link" to="/favorites" aria-label={'Избранное, товаров ' + favorites.length}>
          <Heart />{favorites.length > 0 && <span className="counter">{favorites.length}</span>}
        </NavLink>
        <NavLink className="btn basket" to="/cart" aria-label={'Корзина, товаров ' + count}>
          <ShoppingCart size={18}/><span>Корзина</span><b>{count}</b>
        </NavLink>
        <button ref={button} className="icon-btn burger" aria-controls="navigation" aria-expanded={mobile}
          aria-label={mobile ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>;
}

function Footer() {
  return <footer className="footer"><div className="container foot-row">
    <Brand /><span>Учебная лавка. Оплата и выдача предметов отключены.</span>
    <Link to="/contacts">Помощь <ArrowRight size={16}/></Link>
  </div></footer>;
}

export default function App() {
  const { pathname } = useLocation();
  const { toast } = useShop();
  const main = useRef(null);
  useEffect(() => {
    const title = routes.find(([path]) => path === pathname)?.[1] ||
      ({ '/cart': 'Корзина', '/favorites': 'Избранное', '/order': 'Заявка' })[pathname] ||
      (pathname.startsWith('/catalog/') || pathname.startsWith('/product/') ? 'Товар' : 'Страница не найдена');
    document.title = title + ' · Лавка LightWorld';
    main.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current.focus(); }}>К содержимому</a>
    <Header />
    <main ref={main} id="main" className="container" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/favorites" element={<CatalogPage favoritesOnly />} />
        <Route path="/catalog/:productId" element={<ProductPage />} />
        <Route path="/product/:productId" element={<ProductPage />} />
        <Route path="/cart" element={<DataState><CartPage /></DataState>} />
        <Route path="/order" element={<DataState><OrderPage /></DataState>} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="*" element={<Empty title="404 · Страница не найдена" text="Проверь адрес или вернись в лавку." to="/" action="На главную" />} />
      </Routes>
    </main>
    <div className="toasts" aria-live="polite" aria-atomic="true">{toast && <div>{toast}</div>}</div>
    <Footer />
  </>;
}
