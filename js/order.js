/* Order totals and the WhatsApp order message, shared by Cart, Checkout and Confirmation. */
(function () {
  const { C, D, cart, delivery, inr, prettyDate } = window.CC;

  // Everything the summary needs, computed from the cart and delivery choices.
  function totals(lines = cart.lines(), d = delivery.get()) {
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const { fee, known, area, slotExtra } = delivery.fee(d);
    const slot = D.slots.find(s => s.id === d.slot);
    const total = subtotal + (known ? fee : 0) + slotExtra;
    return { subtotal, fee, feeKnown: known, area, slot, slotExtra, total };
  }

  function summaryHtml(t, lines) {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const feeText = !t.area ? 'Select area' : t.feeKnown ? (t.fee === 0 ? 'Free' : inr(t.fee)) : 'Confirmed on WhatsApp';
    return `
      <div class="summary-row"><span>Items (${count})</span><span>${inr(t.subtotal)}</span></div>
      <div class="summary-row"><span>${t.area ? (t.area.id === 'pickup' ? 'Pickup' : 'Delivery (' + t.area.label.split(' (')[0] + ')') : 'Delivery'}</span><span>${feeText}</span></div>
      ${t.slotExtra ? `<div class="summary-row"><span>Midnight slot</span><span>${inr(t.slotExtra)}</span></div>` : ''}
      <div class="summary-row summary-total"><span>Total</span><span>${inr(t.total)}${t.area && !t.feeKnown ? '*' : ''}</span></div>
      ${t.area && !t.feeKnown ? '<p class="hint">* Plus delivery, confirmed on WhatsApp.</p>' : ''}`;
  }

  function slotText(d = delivery.get()) {
    const slot = D.slots.find(s => s.id === d.slot);
    return [d.date ? prettyDate(d.date) : 'Pick a date', slot ? slot.label : 'pick a slot'].join(' · ');
  }

  function message({ lines, d, t, customer, payment, orderId }) {
    const out = [`Hi ${C.name}! I'd like to place ${orderId ? 'order ' + orderId : 'an order'}:`, ''];
    lines.forEach(l => {
      out.push(`• ${l.product.name} — ${l.optionLabel}, ${l.style} × ${l.qty} = ${inr(l.total)}`);
      if (l.message) out.push(`   Message on cake: "${l.message}"`);
    });
    out.push('', `Delivery: ${slotText(d)}`);
    if (t.area) out.push(`Area: ${t.area.label}`);
    if (customer) {
      out.push(`Name: ${customer.name}`, `Phone: ${customer.phone}`);
      if (t.area && t.area.id !== 'pickup') out.push(`Address: ${customer.address}${customer.landmark ? ' (near ' + customer.landmark + ')' : ''}`);
    }
    if (payment) out.push(`Payment preference: ${payment}`);
    out.push('', `Total: ${inr(t.total)}${t.area && !t.feeKnown ? ' + delivery (please confirm)' : ''}`);
    return out.join('\n');
  }

  window.CCOrder = { totals, summaryHtml, slotText, message };
})();
