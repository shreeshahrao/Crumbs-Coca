/* Checkout: collects contact + address, creates the order and hands it to WhatsApp. */
(function () {
  const { cart, delivery, inr, esc, earliestDate, store, ICONS } = window.CC;
  const { normalisePhone, formatPhone, setError } = window.CCForms;
  const { totals, summaryHtml, slotText, message } = window.CCOrder;

  const form = document.getElementById('checkout-form');
  const lines = cart.lines();
  const d = delivery.get();

  if (!lines.length) {
    document.getElementById('checkout-empty').hidden = false;
    return;
  }
  // Delivery choices are made on the cart page; send people back if they are missing or stale.
  if (!d.date || d.date < earliestDate(false) || !d.area || !d.slot) {
    location.replace('cart.html#delivery');
    return;
  }
  form.hidden = false;

  const t = totals(lines, d);
  const pickup = t.area.id === 'pickup';
  form.querySelectorAll('[data-address]').forEach(el => { el.hidden = pickup; });
  document.getElementById('chosen-slot').textContent = slotText(d);
  document.getElementById('chosen-area').textContent = t.area.label;
  document.getElementById('mini-list').innerHTML = lines.map(l => `
    <li><img src="${l.product.img.replace("/web/", "/thumb/")}" alt="" width="56" height="56"><span><strong>${esc(l.product.name)}</strong><span class="muted small">${esc(l.optionLabel)} · ${esc(l.style)} · Qty ${l.qty}</span></span><span>${inr(l.total)}</span></li>`).join('');
  document.getElementById('summary').innerHTML = summaryHtml(t, lines);
  document.getElementById('place-btn').textContent = `Place order · ${inr(t.total)}${t.feeKnown ? '' : '*'}`;

  // Restore details typed earlier in this browser.
  const savedCustomer = store.get('cc_customer_v1', {});
  ['name', 'phone', 'address', 'landmark'].forEach(k => { if (savedCustomer[k]) form.elements[k].value = savedCustomer[k]; });

  function validate() {
    const f = form.elements;
    let ok = true;
    ok = setError(form, 'name', f.name.value.trim().length < 2 ? 'Please enter your full name.' : '') && ok;
    ok = setError(form, 'phone', normalisePhone(f.phone.value) ? '' : 'Enter a 10-digit mobile number.') && ok;
    if (!pickup) ok = setError(form, 'address', f.address.value.trim().length < 8 ? 'Please enter your full delivery address.' : '') && ok;
    return ok;
  }

  function orderId() {
    const n = Math.floor(1000 + Math.random() * 9000);
    return `CC-${new Date().getFullYear()}-${n}`;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) {
      document.getElementById('place-error').textContent = 'Please fix the highlighted fields.';
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    document.getElementById('place-error').textContent = '';
    const f = form.elements;
    const customer = {
      name: f.name.value.trim(),
      phone: formatPhone(normalisePhone(f.phone.value)),
      address: pickup ? '' : f.address.value.trim(),
      landmark: pickup ? '' : f.landmark.value.trim(),
    };
    store.set('cc_customer_v1', customer);
    const payment = form.querySelector('input[name="payment"]:checked').value;
    const id = orderId();
    const text = message({ lines, d, t, customer, payment, orderId: id });
    store.set('cc_last_order_v1', {
      id, createdAt: new Date().toISOString(), customer, payment, delivery: d,
      area: t.area.label, slot: t.slot.label, feeKnown: t.feeKnown, total: t.total,
      items: lines.map(l => ({ name: l.product.name, option: l.optionLabel, style: l.style, qty: l.qty, total: l.total, message: l.message })),
      whatsappText: text,
    });
    // If the pop-up is blocked, the confirmation page leads with a "Send on WhatsApp" button instead.
    const w = window.open(window.CC.waLink(text), '_blank');
    if (w) w.opener = null;
    cart.clear();
    location.href = 'order-confirmed.html' + (w ? '' : '?send=1');
  });

  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') validate(); });
  document.querySelectorAll('[data-icon]').forEach(el => { if (!el.innerHTML) el.innerHTML = ICONS[el.dataset.icon] || ''; });
})();
