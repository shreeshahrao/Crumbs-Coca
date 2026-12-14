/* Cart page: quantities, cake messages, delivery choices and live totals. */
(function () {
  const { D, cart, delivery, inr, esc, earliestDate, prettyDate, ICONS, waLink } = window.CC;
  const { setError, chipGroup } = window.CCForms;
  const { totals, summaryHtml, slotText, message } = window.CCOrder;

  const form = document.getElementById('delivery-form');
  const list = document.getElementById('cart-list');
  const minDate = earliestDate(false);

  // Delivery controls
  form.elements.date.min = minDate;
  form.elements.area.innerHTML = '<option value="">Select area</option>' + D.areas.map(a =>
    `<option value="${a.id}">${esc(a.label)}${a.fee === null ? '' : a.fee === 0 ? ' — free' : ' — ' + inr(a.fee)}</option>`).join('');
  const saved = delivery.get();
  // Drop a saved date that is now in the past.
  if (saved.date && saved.date < minDate) delivery.set({ date: '' });
  chipGroup(document.getElementById('d-slot'), 'slot', D.slots.map(s => ({ value: s.id, label: s.extra ? `Midnight (+ ${inr(s.extra)})` : s.label })), saved.slot);
  form.elements.date.value = delivery.get().date;
  form.elements.area.value = saved.area;

  form.addEventListener('change', () => {
    const slot = form.querySelector('input[name="slot"]:checked');
    delivery.set({ date: form.elements.date.value, area: form.elements.area.value, slot: slot ? slot.value : '' });
    if (validateDelivery(false)) document.getElementById('checkout-error').textContent = '';
    renderSummary();
  });

  function validateDelivery(show) {
    const d = delivery.get();
    const dateErr = !d.date ? 'Pick a delivery date.' : d.date < minDate ? `The earliest delivery date is ${prettyDate(minDate)}.` : '';
    const areaErr = d.area ? '' : 'Choose your delivery area.';
    if (show || form.elements.date.getAttribute('aria-invalid') === 'true') setError(form, 'date', dateErr);
    if (show || form.elements.area.getAttribute('aria-invalid') === 'true') setError(form, 'area', areaErr);
    return !dateErr && !areaErr && !!d.slot;
  }

  function renderItems() {
    const lines = cart.lines();
    document.getElementById('cart-empty').hidden = lines.length > 0;
    document.getElementById('cart-full').hidden = lines.length === 0;
    if (!lines.length) return;
    const n = lines.reduce((s, l) => s + l.qty, 0);
    document.getElementById('item-count').textContent = `${n} item${n === 1 ? '' : 's'}`;
    list.innerHTML = lines.map(l => `
      <li class="cart-item" data-key="${l.key}">
        <img src="${l.product.img.replace("/web/", "/thumb/")}" alt="${esc(l.product.alt)}" width="120" height="120" loading="lazy">
        <div class="cart-item-body">
          <div class="row-between">
            <h3>${esc(l.product.name)} <span class="tag">${esc(l.style)}</span></h3>
            <span class="price">${inr(l.total)}</span>
          </div>
          <p class="muted small">${esc(l.optionLabel)} · ${inr(l.unit)} each · Standard decoration included</p>
          <div class="field">
            <label for="msg-${l.key}" class="small-label">Message on the cake <span class="opt"><span data-count>${l.message.length}</span>/25</span></label>
            <input class="input" id="msg-${l.key}" data-message maxlength="25" value="${esc(l.message)}" placeholder="e.g. Happy Birthday Ananya">
          </div>
          <div class="row-between">
            <div class="stepper" role="group" aria-label="Quantity for ${esc(l.product.name)}">
              <button type="button" data-step="-1" aria-label="Decrease quantity">−</button>
              <output aria-live="polite">${l.qty}</output>
              <button type="button" data-step="1" aria-label="Increase quantity"${l.qty >= 20 ? ' disabled' : ''}>+</button>
            </div>
            <button class="link-btn small" type="button" data-remove>Remove</button>
          </div>
        </div>
      </li>`).join('');
  }

  list.addEventListener('click', e => {
    const li = e.target.closest('[data-key]');
    if (!li) return;
    const key = li.dataset.key;
    const item = cart.items().find(i => i.key === key);
    if (e.target.closest('[data-step]')) {
      const qty = item.qty + Number(e.target.closest('[data-step]').dataset.step);
      if (qty < 1) cart.remove(key); else cart.update(key, { qty: Math.min(qty, 20) });
      renderAll();
    } else if (e.target.closest('[data-remove]')) {
      cart.remove(key);
      renderAll();
    }
  });
  list.addEventListener('input', e => {
    if (!e.target.matches('[data-message]')) return;
    const li = e.target.closest('[data-key]');
    cart.update(li.dataset.key, { message: e.target.value });
    li.querySelector('[data-count]').textContent = e.target.value.length;
    updateWhatsApp();
  });

  function updateWhatsApp() {
    const lines = cart.lines();
    const d = delivery.get();
    document.getElementById('cart-wa').href = waLink(message({ lines, d, t: totals(lines, d) }));
    document.getElementById('cart-wa').target = '_blank';
  }

  function renderSummary() {
    const lines = cart.lines();
    if (!lines.length) return;
    document.getElementById('summary').innerHTML = summaryHtml(totals(lines), lines);
    document.getElementById('slot-text').textContent = slotText();
    updateWhatsApp();
  }

  function renderAll() { renderItems(); renderSummary(); }

  document.getElementById('to-checkout').addEventListener('click', () => {
    const err = document.getElementById('checkout-error');
    if (!validateDelivery(true)) {
      err.textContent = 'Choose a delivery date, area and slot to continue.';
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    err.textContent = '';
    location.href = 'checkout.html';
  });

  // Icons inside the dynamic summary block
  document.querySelectorAll('[data-icon]').forEach(el => { if (!el.innerHTML) el.innerHTML = ICONS[el.dataset.icon] || ''; });
  renderAll();
  window.addEventListener('storage', renderAll);
})();
