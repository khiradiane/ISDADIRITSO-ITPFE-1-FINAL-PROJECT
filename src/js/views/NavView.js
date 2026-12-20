
// src/js/views/NavView.js
// The site header and links shown to guests, users and sellers.
import View from './View.js';

class NavView extends View {
  renderAuth(user) {
    const visible = {
      guest: !user,
      user: Boolean(user),
      seller: Boolean(user) && ['seller', 'admin'].includes(user.role),
    };

    this._parentElement.querySelectorAll('[data-auth]').forEach((item) => {
      item.hidden = !visible[item.dataset.auth];
    });

    this.updateFields({
      userName: user ? `(${user.fullName.split(' ')[0]})` : '',
    });
  }

  addHandlerLogout(handler) {
    this._parentElement.addEventListener('click', (event) => {
      if (event.target.closest('[data-action="logout"]')) handler();
    });
  }

  _generateMarkup() {
    return '';
  }
}

export default new NavView('.site-header');
