// The rules of the fake API. The Node server and the online demo both use this file.
import {
  AUDIT,
  BEST_SELLERS,
  CATEGORIES,
  CUSTOMERS,
  ORDERS,
  PRODUCTS,
  SALES,
  SUPPLIERS,
  USERS,
} from './data.mjs';

// The delays are artificial. They are the same for the slow and the fast app.
const DELAY = 150;
const DETAIL_DELAY = 400;
// A short search text finds more, so it takes longer: 1 letter 2500 ms, 6 letters 200 ms.
const searchDelay = (text) => (text ? Math.max(200, 3000 - text.length * 500) : DELAY);

const LISTS = {
  customers: CUSTOMERS,
  orders: ORDERS,
  users: USERS,
  audit: AUDIT,
  sales: SALES,
  'best-sellers': BEST_SELLERS,
};
const DETAILS = { products: PRODUCTS, suppliers: SUPPLIERS, categories: CATEGORIES };

/** @returns {{ body: unknown, delay: number }} body is undefined when nothing was found */
export function answer(method, path, params, sent) {
  const [, , name, id] = path.split('/');
  if (name === 'orders' && id && method === 'PATCH') {
    const order = ORDERS.find((o) => o.id === Number(id));
    if (order) {
      AUDIT.unshift({
        id: AUDIT[0].id + 1,
        date: '2026-12-28',
        user: USERS[0].name,
        action: `${sent.status}: ${sent.reason}`,
        target: `#${order.id}`,
      });
      order.status = sent.status;
    }
    return { body: order, delay: DELAY };
  }
  if (id && DETAILS[name])
    return { body: DETAILS[name].find((item) => item.id === Number(id)), delay: DETAIL_DELAY };
  if (name === 'products') {
    const text = (params.get('search') ?? '').trim().toLowerCase();
    const found = text ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(text)) : PRODUCTS;
    const size = Number(params.get('size') ?? found.length);
    const page = Number(params.get('page') ?? 1);
    return { body: found.slice((page - 1) * size, page * size), delay: searchDelay(text) };
  }
  return { body: LISTS[name], delay: DELAY };
}
