import { useShop } from '../state/ShopContext';
import { LoaderCircle, RefreshCw } from 'lucide-react';

export default function DataState({ children }) {
  const { loading, error, retry } = useShop();
  if (loading) return <div className="state-box" role="status"><LoaderCircle className="spinner" /> Загружаем товары…</div>;
  if (error) return <div className="state-box panel" role="alert">
    <h2>Проблема с загрузкой</h2><p>{error}</p>
    <button className="btn secondary" onClick={retry}><RefreshCw size={17} />Повторить загрузку</button>
  </div>;
  return children;
}
