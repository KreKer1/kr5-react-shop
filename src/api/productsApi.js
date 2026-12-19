// В статической сборке читаем JSON рядом с index.html. Для сервера задайте
// VITE_API_URL до сборки, например https://example.org/api.
export const API_URL = (import.meta.env?.VITE_API_URL || "").trim().replace(/\/+$/, "");
const catalogUrl = (import.meta.env?.BASE_URL || "./") + "products.json";

async function loadJson(url, signal, allowMissing = false) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === "AbortError" || signal?.aborted) throw error;
    throw new Error("Не удалось загрузить каталог. Проверь подключение к сети.");
  }
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`Не удалось загрузить товары (HTTP ${response.status}).`);
  try {
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError" || signal?.aborted) throw error;
    throw new Error("Не удалось прочитать данные каталога.");
  }
}

function isProduct(item) {
  return (
    Number.isSafeInteger(item?.id) && item.id > 0 &&
    typeof item.title === "string" && item.title.trim() !== "" &&
    typeof item.category === "string" && item.category.trim() !== "" &&
    Number.isFinite(item.price) && item.price >= 0 &&
    (item.rating == null || Number.isFinite(item.rating)) &&
    (item.oldPrice == null || Number.isFinite(item.oldPrice)) &&
    [item.badge, item.description, item.shortDescription, item.icon, item.image]
      .every(value => value == null || typeof value === "string") &&
    typeof item.isAvailable === "boolean" &&
    Array.isArray(item.features) && item.features.every(feature => typeof feature === "string")
  );
}

export async function getProducts({ signal } = {}) {
  const data = await loadJson(API_URL ? `${API_URL}/products` : catalogUrl, signal);
  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new Error("Каталог содержит некорректные данные о товарах.");
  }
  const ids = new Set(data.map(product => product.id));
  if (ids.size !== data.length) throw new Error("В каталоге повторяются номера товаров.");
  return data;
}

export async function getProductById(id, { signal } = {}) {
  if (typeof id !== "number" && (typeof id !== "string" || !/^\d+$/.test(id))) return null;
  const number = Number(id);
  if (!Number.isSafeInteger(number) || number <= 0) return null;
  if (!API_URL) {
    const products = await getProducts({ signal });
    return products.find(product => product.id === number) ?? null;
  }
  const item = await loadJson(`${API_URL}/products/${number}`, signal, true);
  if (item === null) return null;
  if (!isProduct(item) || item.id !== number) throw new Error("Получены неверные данные товара.");
  return item;
}
