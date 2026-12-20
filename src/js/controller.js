
import filterView from './views/FilterView.js';
import productListView from './views/ProductListView.js';
import resultCountView from './views/ResultCountView.js';
import paginationView from './views/PaginationView.js';
import productDetailView from './views/ProductDetailView.js';
import MessageView from './views/MessageView.js';
import listingFormView from './views/ListingFormView.js';
import { loginView, registerView } from './views/AuthFormView.js';
import orderListView from './views/OrderListView.js';

const ordersMessageView = new MessageView('#orders-message');

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get('id'));

const goToLogin = (page) => window.location.assign(`login.html?next=${page}`);

const nextPage = () => {
  const next = new URLSearchParams(window.location.search).get('next') ?? '';
  return /^[a-z-]+\.html$/.test(next) ? next : 'index.html';
};

const expectValidation = (error) => {
  if (!(error instanceof ValidationError)) throw error;
};

/* ---------------- Catalog page ---------------- */

const loadAndRenderCatalog = async () => {
  productListView.renderSpinner();
  try {
    await model.loadProducts();
    const { products, pagination } = model.state;
    productListView.render(products);
    resultCountView.render({ shown: products.length, total: pagination.total });
    paginationView.render(pagination);
  } catch (error) {
    productListView.renderError(error.message);
    paginationView.clear();
  }
};

const controlFilters = (filters) => {
  model.setFilters(filters);
  loadAndRenderCatalog();
};

const controlPage = (page) => {
  model.setFilters({ page });
  loadAndRenderCatalog();
};

const initCatalog = async () => {
  filterView.addHandlerFilter(controlFilters);
  paginationView.addHandlerPage(controlPage);
  try {
    await model.loadCategories();
    filterView.renderCategories(model.state.categories);
  } catch (error) {
    productListView.renderError(error.message);
    return;
  }
  loadAndRenderCatalog();
};

/* ---------------- Listing details page ---------------- */

const controlDeleteListing = async () => {
  try {
    const { id, name } = model.state.product;
    await model.deleteListing(id);
    productDetailView.renderMessage(`"${name}" was deleted.`);
  } catch (error) {
    productDetailView.showMessage(error.message, 'error');
  }
};

const initDetail = async () => {
  productDetailView.addHandlerDelete(controlDeleteListing);
  productDetailView.renderSpinner();
  try {
    const product = await model.loadProduct(idFromUrl());
    document.title = `${product.name} — IsdaDiretso`;
    productDetailView.render(product);
  } catch (error) {
    productDetailView.renderError(error.message);
  }
};

/* ---------------- Create / edit listing page ---------------- */

const controlSaveListing = async (values) => {
  listingFormView.setBusy(true);
  try {
    const saved = await model.saveListing(values);
    window.location.assign(`product.html?id=${saved.id}`);
  } catch (error) {
    if (error.field) listingFormView.showFieldError(error.field, error.message);
    listingFormView.showMessage(error.message, 'error');
    listingFormView.setBusy(false);
  }
};

const initListingForm = async () => {
  if (!model.isSeller()) {
    listingFormView.renderError('Please log in with a seller account to post or edit listings.');
    return;
  }
  listingFormView.addHandlerSubmit(controlSaveListing);
  try {
    await model.loadCategories();
    listingFormView.renderOptions({
      categories: model.state.categories,
      units: UNITS,
      images: model.state.images,
    });
    const id = idFromUrl();
    if (id) {
      const listing = await model.loadProduct(id);
      if (!listing.canEdit) {
        listingFormView.renderError('You can only edit your own listings.');
        return;
      }
      listingFormView.fill(listing);
    }
  } catch (error) {
    listingFormView.renderError(error.message);
  }
};

/* ---------------- My orders page ---------------- */

const controlCancelOrder = async (orderId) => {
  try {
    const order = await model.cancelOrder(orderId);
    orderListView.render(model.state.orders);
    ordersMessageView.renderMessage(`${order.orderNumber} was cancelled.`);
  } catch (error) {
    ordersMessageView.renderMessage(error.message, 'error');
  }
};

const initOrders = async () => {
  if (!model.state.auth) {
    goToLogin('orders.html');
    return;
  }
  orderListView.addHandlerCancel(controlCancelOrder);
  orderListView.renderSpinner();
  try {
    await model.loadMyOrders();
    orderListView.render(model.state.orders);
  } catch (error) {
    orderListView.renderError(error.message);
  }
};

/* ---------------- Login / register pages ---------------- */

const controlAuth = (view, action) => async (values) => {
  try {
    await action(values);
    window.location.assign(nextPage());
  } catch (error) {
    if (error.field) view.showFieldError(error.field, error.message);
    view.showMessage(error.message, 'error');
  }
};

const initLogin = () => {
  loginView.addHandlerSubmit(controlAuth(loginView, model.login));
};

const initRegister = () => {
  registerView.addRoleToggle();
  registerView.addHandlerSubmit(controlAuth(registerView, model.register));
};

const controlLogout = () => {
  model.logout();
  window.location.assign('index.html');
};

/* ---------------- Start-up ---------------- */

const pages = {
  catalog: initCatalog,
  detail: initDetail,
  orders: initOrders,
  'listing-form': initListingForm,
  login: initLogin,
  register: initRegister,
};

const init = () => {
  model.loadAuth();
  navView.renderAuth(model.state.auth?.user ?? null);
  navView.addHandlerLogout(controlLogout);
  pages[document.body.dataset.page]?.();
};

init();
