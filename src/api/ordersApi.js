import { API_URL } from "./productsApi.js";

export async function createOrder(payload, { signal } = {}) {
  if (!API_URL) {
    // В учебном режиме контактные данные остаются только в форме.
    await new Promise(resolve => setTimeout(resolve, 450));
    signal?.throwIfAborted();
    return { id: "LW-" + Date.now().toString(36).toUpperCase() };
  }

  let response;
  try {
    response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError" || signal?.aborted) throw error;
    throw new Error("Не удалось отправить заявку. Проверь подключение к сети.");
  }
  if (!response.ok) throw new Error(`Ошибка отправки заявки (HTTP ${response.status}).`);
  const data = await response.json().catch(() => null);
  signal?.throwIfAborted();
  if (!(typeof data?.id === "string" && data.id.trim()) && !Number.isSafeInteger(data?.id)) {
    throw new Error("Сервер не вернул номер заявки.");
  }
  return { id: String(data.id) };
}
