import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Check, Star } from 'lucide-react';
import { useShop } from '../state/ShopContext';
import { money, categoryName } from '../utils/format';

export function FavoriteButton({ product }) {
  const { favorites, toggleFavorite } = useShop();
  const active = favorites.includes(product.id);
  return <button type="button" className={'heart icon-btn' + (active ? ' saved' : '')}
    aria-label={(active ? 'Убрать из избранного' : 'В избранное') + ' — ' + product.title}
    aria-pressed={active} onClick={() => toggleFavorite(product.id)}>
    <Heart size={19} fill={active ? 'currentColor' : 'none'} />
  </button>;
}

export function ProductArt({ product, large = false }) {
  return <div className={'product-art art-' + product.category + (large ? ' art-large' : '')}>
    <img className="item-image" src={product.icon || product.image} alt="" draggable="false" />
  </div>;
}

export function AddButton({ product, full = false }) {
  const { lines, addToCart } = useShop();
  const quantity = lines.find(line => line.product.id === product.id)?.quantity;
  if (!product.isAvailable) return <button disabled className="btn secondary sold">Нет в наличии</button>;
  if (quantity) return <Link to="/cart" className="btn added" aria-label={'В корзине ' + quantity + ' шт. — ' + product.title}>
    <Check size={18} />{full ? 'В корзине · ' + quantity : quantity + ' шт.'}
  </Link>;
  return <button className={'btn primary add' + (full ? ' wide-add' : '')}
    aria-label={'В корзину — ' + product.title} onClick={() => addToCart(product)}>
    <ShoppingCart size={18} /><span>В корзину</span>
  </button>;
}

export function Price({ product }) {
  return <div className="price"><strong>{money(product.price)}</strong>
    {product.oldPrice > product.price && <del>{money(product.oldPrice)}</del>}
  </div>;
}

export function ProductCard({ product }) {
  const path = '/catalog/' + product.id;
  return <article className="product-card panel">
    <div className="art-wrap">
      <Link to={path} aria-label={'Подробнее — ' + product.title} tabIndex={-1}><ProductArt product={product} /></Link>
      {product.badge && <span className={'badge' + (product.oldPrice ? ' sale' : '')}>{product.badge}</span>}
      <FavoriteButton product={product} />
    </div>
    <div className="card-body">
      <div className="card-meta"><span>{categoryName(product.category)}</span>
        {product.rating && <span className="rating"><Star size={13} fill="currentColor"/>{product.rating.toFixed(1)}</span>}
      </div>
      <h3><Link to={path}>{product.title}</Link></h3>
      <p className="muted">{product.shortDescription}</p>
      <div className="buy-row"><Price product={product} /><AddButton product={product} /></div>
    </div>
  </article>;
}

export function ProductList({ products }) {
  return <div className="product-grid">
    {products.map(product => <ProductCard key={product.id} product={product} />)}
  </div>;
}
