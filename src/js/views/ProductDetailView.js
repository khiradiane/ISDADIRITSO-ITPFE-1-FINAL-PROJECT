// src/js/views/ProductDetailView.js
// The listing details page, including seller listing controls.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { formatDate, formatQuantity } from '../format.js';
import { priceTag, deadlineBadge } from './markup.js';

class ProductDetailView extends View {
  // Publisher: asks the user to confirm, then calls handler() to delete the listing.
  addHandlerDelete(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      if (!target.closest('[data-action="delete"]')) return;
      if (window.confirm(`Delete "${this._data.name}"? This cannot be undone.`)) handler();
    });
  }

  _generateMarkup() {
    const {
      id, name, description, price, unit, image, categoryName, sellerName,
      minOrderQty, maxOrderQty, quantityAvailable, allowDelivery, allowPickup,
      fishingMethod, harvestLocation, availableDate, preorderDeadline, isOpen, canEdit,
    } = this._data;

    const fulfillment = [allowDelivery && 'Delivery', allowPickup && 'Pickup'].filter(Boolean).join(' or ');

    return `
      <img src="${escapeHTML(image)}" alt="${escapeHTML(name)}" width="640" height="480">
      <div>
        <p class="tag">${escapeHTML(categoryName)}</p>
        <h1>${escapeHTML(name)}</h1>
        ${priceTag(price, unit)}
        ${deadlineBadge(isOpen, preorderDeadline)}
        <p>${escapeHTML(description)}</p>
        <dl class="facts">
          <dt>Seller</dt><dd>${escapeHTML(sellerName)}</dd>
          <dt>Available on</dt><dd>${formatDate(availableDate)}</dd>
          <dt>Order limits</dt><dd>${formatQuantity(minOrderQty, unit)} – ${formatQuantity(maxOrderQty, unit)}</dd>
          <dt>Expected stock</dt><dd>${formatQuantity(quantityAvailable, unit)}</dd>
          <dt>Fulfillment</dt><dd>${fulfillment}</dd>
          <dt>Method</dt><dd>${escapeHTML(fishingMethod || '—')}</dd>
          <dt>Caught at</dt><dd>${escapeHTML(harvestLocation || '—')}</dd>
        </dl>
        ${!isOpen ? '<p class="alert alert--info">Pre-orders for this catch are closed.</p>' : ''}
        ${canEdit ? `
        <div class="actions">
          <a class="btn btn--outline" href="product-form.html?id=${id}">Edit listing</a>
          <button class="btn btn--danger" type="button" data-action="delete">Delete listing</button>
        </div>` : ''}
      </div>`;
  }
}

export default new ProductDetailView('#product-detail');