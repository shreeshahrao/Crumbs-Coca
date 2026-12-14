/* Small form helpers shared by the custom-cake, cart and checkout pages. */
(function () {
  // Accepts "+91 98450 12345", "098450-12345", "9845012345". Normalises first, then checks length.
  function normalisePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return d.length === 10 ? d : null;
  }
  const formatPhone = d => `+91 ${d.slice(0, 5)} ${d.slice(5)}`;

  function setError(form, name, msg) {
    const el = form.querySelector(`[data-error-for="${name}"]`);
    const input = form.elements[name];
    if (el) el.textContent = msg || '';
    if (input && input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  // Radio chips built from a list of { value, label }.
  function chipGroup(host, name, items, checked) {
    host.innerHTML = items.map(it =>
      `<label class="chip"><input type="radio" name="${name}" value="${CC.esc(it.value)}"${it.value === checked ? ' checked' : ''}><span>${CC.esc(it.label)}</span></label>`).join('');
  }

  // Opens WhatsApp in a new tab; falls back to the same tab if pop-ups are blocked.
  function openWhatsApp(text) {
    const url = CC.waLink(text);
    // No 'noopener' feature: with it window.open always returns null and we couldn't detect a blocked pop-up.
    const w = window.open(url, '_blank');
    if (w) w.opener = null;
    else location.href = url;
    return url;
  }

  window.CCForms = { normalisePhone, formatPhone, setError, chipGroup, openWhatsApp };
})();
