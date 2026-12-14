/* Custom cake order form: validates, then sends the request as a pre-filled WhatsApp message. */
(function () {
  const { C, D, esc, earliestDate, prettyDate, toast } = window.CC;
  const { normalisePhone, formatPhone, setError, chipGroup, openWhatsApp } = window.CCForms;
  const form = document.getElementById('custom-form');

  form.elements.flavour.innerHTML = '<option value="">Choose a flavour</option>' + D.flavours.map(f => `<option>${esc(f)}</option>`).join('');
  form.elements.area.innerHTML = '<option value="">Select area</option>' + D.areas.map(a => `<option value="${a.id}">${esc(a.label)}</option>`).join('');
  chipGroup(document.getElementById('cf-weight'), 'weight', D.customWeights.map(w => ({ value: w, label: w })), '1 kg');
  chipGroup(document.getElementById('cf-egg'), 'egg', D.styles.map(s => ({ value: s, label: s })), 'Eggless');
  chipGroup(document.getElementById('cf-slot'), 'slot', D.slots.map(s => ({ value: s.id, label: s.id === 'midnight' ? 'Midnight' : s.label })), 'evening');

  const minDate = earliestDate(true);
  form.elements.date.min = minDate;

  // Prefill from "Customise this" links on the Gallery page.
  const design = new URLSearchParams(location.search).get('design');
  if (design) form.elements.notes.value = `Similar to "${design}" from your gallery.`;

  // Slot table
  document.getElementById('slot-table').innerHTML = D.slots.map(s =>
    `<div class="summary-row"><span>${esc(s.name)}</span><span>${esc(s.label)}${s.extra ? ` <span class="muted small">(+₹${s.extra})</span>` : ''}</span></div>`).join('');

  // Character counter
  const msg = form.elements.message;
  msg.addEventListener('input', () => { document.getElementById('msg-count').textContent = msg.value.length; });

  // Reference photo preview (kept in the browser; the customer attaches it in WhatsApp).
  const photo = form.elements.photo;
  photo.addEventListener('change', () => {
    const box = document.getElementById('upload-box');
    box.querySelectorAll('img, .file-name').forEach(n => n.remove());
    const f = photo.files[0];
    if (!f) return;
    const img = document.createElement('img');
    img.alt = 'Your reference photo';
    img.src = URL.createObjectURL(f);
    const name = document.createElement('span');
    name.className = 'hint file-name';
    name.textContent = f.name + ' — remember to attach it in WhatsApp';
    box.append(img, name);
  });

  function validate() {
    const f = form.elements;
    let ok = true;
    ok = setError(form, 'name', f.name.value.trim().length < 2 ? 'Please enter your name.' : '') && ok;
    ok = setError(form, 'phone', normalisePhone(f.phone.value) ? '' : 'Enter a 10-digit mobile number.') && ok;
    ok = setError(form, 'flavour', f.flavour.value ? '' : 'Choose a flavour.') && ok;
    const dateErr = !f.date.value ? 'Pick a delivery date.' : f.date.value < minDate ? `Custom cakes need 2 days — the earliest date is ${prettyDate(minDate)}.` : '';
    ok = setError(form, 'date', dateErr) && ok;
    ok = setError(form, 'area', f.area.value ? '' : 'Choose your delivery area.') && ok;
    return ok;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const f = form.elements;
    const area = D.areas.find(a => a.id === f.area.value);
    const slot = D.slots.find(s => s.id === form.querySelector('input[name="slot"]:checked').value);
    const lines = [
      `Hi ${C.name}! I'd like to order a custom cake.\n`,
      `Name: ${f.name.value.trim()}`,
      `Phone: ${formatPhone(normalisePhone(f.phone.value))}`,
      `Flavour: ${f.flavour.value}`,
      `Weight: ${form.querySelector('input[name="weight"]:checked').value}`,
      `Egg / Eggless: ${form.querySelector('input[name="egg"]:checked').value}`,
      `Delivery: ${prettyDate(f.date.value)}, ${slot.label}`,
      `Area: ${area.label}`,
      f.message.value.trim() && `Message on cake: "${f.message.value.trim()}"`,
      f.notes.value.trim() && `Design idea: ${f.notes.value.trim()}`,
      photo.files[0] && 'I will attach a reference photo in this chat.',
      `WhatsApp updates: ${f.updates.checked ? 'Yes' : 'No'}`,
    ].filter(Boolean);
    openWhatsApp(lines.join('\n'));
    toast('WhatsApp opened with your request — press send to reach us.');
  });

  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') validate(); });
})();
