import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getProducts } from "../api/productsApi.js";
import { cartSummary, MAX_QUANTITY, normalizePromo, restoreShop, updateQuantity } from "../utils/cart.js";

const ShopContext = createContext(null);
const STORAGE_KEY = "lightworld-shop-v1";

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [shop, setShop] = useState({ cart: [], favorites: [], promo: "" });
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  const retry = useCallback(() => setAttempt(value => value + 1), []);
  const notify = useCallback(message => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(""), 2700);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError("");
    getProducts({ signal })
      .then(items => {
        if (signal.aborted) return;
        setProducts(items);
        setShop(restoreShop(readStorage(), items));
      })
      .catch(reason => {
        if (!signal.aborted) setError(reason.message || "Не удалось загрузить каталог.");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    // Сбой загрузки каталога не должен стирать уже сохранённые покупки.
    if (loading || error) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shop));
    } catch {
      // Если браузер запретил хранилище, корзина работает до закрытия страницы.
    }
  }, [shop, loading, error]);

  const summary = useMemo(
    () => cartSummary(shop.cart, products, shop.promo),
    [shop.cart, products, shop.promo],
  );

  function addToCart(product, quantity = 1) {
    const item = products.find(entry => entry.id === product?.id);
    if (!item?.isAvailable || !Number.isSafeInteger(quantity) || quantity <= 0) return;
    const current = shop.cart.find(row => row.id === item.id)?.quantity ?? 0;
    if (current >= MAX_QUANTITY) return notify("В корзине уже 99 шт. этого товара");
    setShop(prev => {
      const before = prev.cart.find(row => row.id === item.id)?.quantity ?? 0;
      const cart = updateQuantity(prev.cart, item.id, before + Math.min(quantity, MAX_QUANTITY));
      return { ...prev, cart };
    });
    notify(current + quantity > MAX_QUANTITY ? "Количество ограничено до 99 шт." : `В корзине — ${item.title}`);
  }

  function setQuantity(id, quantity) {
    if (!products.some(product => product.id === id && product.isAvailable)) return;
    setShop(prev => {
      const cart = updateQuantity(prev.cart, id, quantity);
      return { ...prev, cart, promo: cart.length ? prev.promo : "" };
    });
  }

  function toggleFavorite(id) {
    if (!products.some(product => product.id === id)) return;
    setShop(prev => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter(item => item !== id)
        : [...prev.favorites, id],
    }));
  }

  function applyPromo(code) {
    const promo = normalizePromo(code);
    if (!promo || !shop.cart.length) return false;
    setShop(prev => ({ ...prev, promo }));
    return true;
  }

  const clearPromo = useCallback(() => setShop(prev => ({ ...prev, promo: "" })), []);
  const clearCart = useCallback(() => setShop(prev => ({ ...prev, cart: [], promo: "" })), []);

  const value = {
    products, loading, error, retry, ...summary, promo: shop.promo, favorites: shop.favorites,
    addToCart, setQuantity, clearCart, toggleFavorite, applyPromo, clearPromo, notify, toast,
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop доступен только внутри ShopProvider.");
  return context;
}
