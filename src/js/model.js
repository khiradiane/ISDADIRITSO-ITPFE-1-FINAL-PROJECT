
// src/js/model.js
// The MODEL holds the application state and the functions that change it.
// It never touches the DOM. Data comes from the Express API with fetch;
// business rules come from logic.js.

import {
  API_URL, PAGE_SIZE, AUTH_STORAGE_KEY, IMAGES,
} from './config.js';

import { getJSON, sendJSON } from './helpers.js';

import {
  isPreorderOpen, quantityStep, validateListing,
  validateRegistration, validateLogin, canCancelOrder,
} from './logic.js';

export const state = {
  auth: null,
  categories: [],
  images: IMAGES,
  products: [],
  pagination: { page: 1, totalPages: 1, total: 0 },
  filters: { search: '', categoryId: 0, page: 1 },
  product: null,
  orders: [],
};

/* ---------------- Talking to the API ---------------- */

const api = async (path, method = 'GET', body = undefined) => {
  const token = state.auth?.token;

  try {
    return method === 'GET'
      ? await getJSON(`${API_URL}${path}`, token)
      : await sendJSON(`${API_URL}${path}`, method, body, token);
  } catch (error) {
    if (error.status === 401 && token) logout();
    throw error;
  }
};

/* ---------------- Accounts ---------------- */

const persistAuth = () => {
  if (state.auth) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.auth));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const loadAuth = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    state.auth = saved?.token && saved?.user ? saved : null;
  } catch {
    state.auth = null;
  }
};

export const login = async (values) => {
  state.auth = await api('/auth/login', 'POST', validateLogin(values));
  persistAuth();
  return state.auth.user;
};

export const register = async (values) => {
  state.auth = await api('/auth/register', 'POST', validateRegistration(values));
  persistAuth();
  return state.auth.user;
};

export function logout() {
  state.auth = null;
  persistAuth();
}

export const isSeller = () =>
  ['seller', 'admin'].includes(state.auth?.user.role);

/* ---------------- Catalog and listings ---------------- */

const decorate = (product) => ({
  ...product,
  isOpen: isPreorderOpen(product.preorderDeadline, new Date()),
  quantityStep: quantityStep(product.unit),
  canEdit: Boolean(state.auth) &&
    (state.auth.user.id === product.sellerId ||
      state.auth.user.role === 'admin'),
});

export const loadCategories = async () => {
  if (state.categories.length === 0) {
    state.categories = await api('/categories');
  }
};

export const loadProducts = async () => {
  const { search, categoryId, page } = state.filters;
  const params = new URLSearchParams({ page, limit: PAGE_SIZE });

  if (search.trim()) params.set('search', search.trim());
  if (categoryId) params.set('categoryId', categoryId);

  const { data, page: current, totalPages, total } =
    await api(`/products?${params}`);

  state.products = data.map(decorate);
  state.pagination = { page: current, totalPages, total };
};

export const setFilters = (filters) => {
  state.filters = { ...state.filters, page: 1, ...filters };
};

export const loadProduct = async (id) => {
  state.product = decorate(await api(`/products/${id}`));
  return state.product;
};

/* ---------------- My orders ---------------- */

export const loadMyOrders = async () => {
  const orders = await api('/orders/mine');

  state.orders = orders.map((order) => ({
    ...order,
    canCancel: canCancelOrder(order.status),
  }));
};

export const cancelOrder = async (orderId) => {
  const updated = await api(`/orders/${orderId}/cancel`, 'PATCH');

  state.orders = state.orders.map((order) =>
    order.id === orderId
      ? { ...updated, canCancel: false }
      : order
  );

  return updated;
};

/* ---------------- Seller listing management ---------------- */

export const saveListing = async (values) => {
  const listing = validateListing(values, new Date());
  const id = Number(values.id);

  return id
    ? api(`/products/${id}`, 'PUT', listing)
    : api('/products', 'POST', listing);
};

export const deleteListing = async (id) => {
  await api(`/products/${id}`, 'DELETE');
};
