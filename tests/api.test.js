import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getProducts, getProductById } from "../src/api/productsApi.js";
import { createOrder } from "../src/api/ordersApi.js";

const catalog = JSON.parse(await readFile(new URL("../public/products.json", import.meta.url), "utf8"));

test("Демонстрационный каталог загружается, товар находится по параметру маршрута", async t => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json(catalog));
  assert.deepEqual(await getProducts(), catalog);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "./products.json");
  assert.deepEqual(await getProductById(String(catalog[0].id)), catalog[0]);
  assert.equal(await getProductById(999999), null);
  assert.equal(await getProductById("abc"), null);
  assert.equal(await getProductById("1e0"), null);
});

test("Пустой каталог допустим, неверные записи и повтор id вызывают ошибку", async t => {
  let data = [];
  t.mock.method(globalThis, "fetch", async () => Response.json(data));
  assert.deepEqual(await getProducts(), []);
  for (data of [{}, [null], [{ ...catalog[0], price: -1 }], [{ ...catalog[0], rating: "5" }], [catalog[0], catalog[0]]]) {
    await assert.rejects(getProducts(), /некорректные данные|повторяются/);
  }
});

test("Ошибки сети, HTTP и JSON дают разные сообщения", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => { throw new TypeError("offline"); });
  await assert.rejects(getProducts(), /подключение/);
  request.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(getProducts(), /HTTP 503/);
  request.mock.mockImplementation(async () => new Response("<html>"));
  await assert.rejects(getProducts(), /прочитать данные/);
});

test("Сигнал отмены передаётся в fetch, отмена не превращается в ошибку сети", async t => {
  const signal = AbortSignal.abort();
  t.mock.method(globalThis, "fetch", async (_, options) => options.signal.throwIfAborted());
  await assert.rejects(getProducts({ signal }), { name: "AbortError" });
});

test("Локальная заявка получает номер без передачи контактов в сеть", async t => {
  const request = t.mock.method(globalThis, "fetch", () => assert.fail("Неожиданный сетевой запрос"));
  const result = await createOrder({ items: [{ id: 1, quantity: 1 }] });
  assert.match(result.id, /^LW-[A-Z0-9]+$/);
  assert.equal(request.mock.callCount(), 0);
});
