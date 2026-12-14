/* Shared header, footer, cart store and WhatsApp helpers for every page. */
(function () {
  const C = window.CC_CONFIG;
  const D = window.CC_DATA;

  // ---------- Icons ----------
  const ICONS = {
    whisk: '<svg viewBox="0 0 26 34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M13 21v11"/><path d="M13 21c-5 0-8-6-8-11a8 8 0 0 1 16 0c0 5-3 11-8 11Z"/><path d="M13 21c-2.4 0-4-6-4-11s1.6-8 4-8 4 3 4 8-1.6 11-4 11Z"/><path d="M13 2v19"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    insta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5" fill="currentColor"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
    cake: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 54h40M16 54V38h32v16M20 38V28h24v10M32 28v-8"/><path d="M32 20c-2-2-2-5 0-8 2 3 2 6 0 8Z"/><path d="M16 44c4 3 8 3 12 0s8-3 12 0 8 3 8 0"/></svg>',
  };

  // ---------- Formatting ----------
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const prettyDate = iso => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Earliest delivery date: next day if ordered before the cut-off, else the day after.
  // Custom cakes need customLeadDays.
  function earliestDate(custom) {
    const now = new Date();
    const days = custom ? D.rules.customLeadDays : (now.getHours() < D.rules.cutoffHour ? 1 : 2);
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return isoDate(d);
  }

  // ---------- Storage (fails safe in private mode) ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; }
    },
    // Returns false when the browser blocks storage (some private modes), so callers can say so.
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
    },
  };

  // ---------- Cart ----------
  const CART_KEY = 'cc_cart_v1';
  const DELIVERY_KEY = 'cc_delivery_v1';
  const product = id => D.products.find(p => p.id === id);

  const cart = {
    items() {
      return store.get(CART_KEY, []).filter(i => product(i.productId) && product(i.productId).options[i.option]);
    },
    save(items) { const ok = store.set(CART_KEY, items); updateBadge(); return ok; },
    add(productId, option, style, qty = 1) {
      const items = cart.items();
      const hit = items.find(i => i.productId === productId && i.option === option && i.style === style);
      if (hit) hit.qty = Math.min(hit.qty + qty, 20);
      else items.push({ key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), productId, option, style, qty, message: '' });
      return cart.save(items);
    },
    update(key, patch) {
      const items = cart.items().map(i => (i.key === key ? { ...i, ...patch } : i)).filter(i => i.qty > 0);
      cart.save(items);
    },
    remove(key) { cart.save(cart.items().filter(i => i.key !== key)); },
    clear() { cart.save([]); },
    count() { return cart.items().reduce((n, i) => n + i.qty, 0); },
    line(i) {
      const p = product(i.productId), o = p.options[i.option];
      return { ...i, product: p, optionLabel: o.label, unit: o.price, total: o.price * i.qty };
    },
    lines() { return cart.items().map(cart.line); },
    subtotal() { return cart.lines().reduce((s, l) => s + l.total, 0); },
  };

  const delivery = {
    get() { return store.get(DELIVERY_KEY, { date: '', area: '', slot: 'evening' }); },
    set(patch) { store.set(DELIVERY_KEY, { ...delivery.get(), ...patch }); },
    // Returns { fee, known } — fee is null when the area needs WhatsApp confirmation.
    fee(d = delivery.get()) {
      const area = D.areas.find(a => a.id === d.area);
      const slot = D.slots.find(s => s.id === d.slot);
      if (!area) return { fee: 0, known: false, area: null, slotExtra: slot && slot.extra || 0 };
      return { fee: area.fee, known: area.fee !== null, area, slotExtra: slot && slot.extra || 0 };
    },
  };

  // ---------- WhatsApp ----------
  function waLink(text) {
    const q = text ? '?text=' + encodeURIComponent(text) : '';
    return C.whatsapp ? `https://wa.me/${C.whatsapp}${q}` : `https://wa.me/${q}`;
  }
  const WA_DEFAULT = `Hi ${C.name}! I'd like to place an order.`;

  // Any element with data-wa gets a WhatsApp link; the attribute value is the message.
  function wireWhatsApp(root = document) {
    root.querySelectorAll('[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.wa || WA_DEFAULT);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  // ---------- Toast ----------
  let toastTimer;
  function toast(html) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = html;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  // ---------- Header & footer ----------
  const NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'menu', label: 'Menu', href: 'menu.html' },
    { id: 'custom', label: 'Custom Cakes', href: 'custom-cake.html' },
    { id: 'gallery', label: 'Gallery', href: 'gallery.html' },
    { id: 'contact', label: 'Contact & FAQ', href: 'contact.html' },
  ];

  function renderHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;
    const page = document.body.dataset.page;
    const links = NAV.map(n => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');
    host.outerHTML = `
<header class="site-header">
  <div class="container">
    <a class="brand" href="index.html" aria-label="${esc(C.name)} home">${ICONS.whisk}<span>${esc(C.name)}</span></a>
    <nav class="main-nav" aria-label="Main">${links}</nav>
    <div class="header-actions">
      <a class="icon-btn" data-wa aria-label="Chat on WhatsApp">${ICONS.chat}</a>
      <a class="icon-btn" href="cart.html" aria-label="Cart">${ICONS.bag}<span class="badge" data-cart-count>0</span></a>
      <a class="btn btn-primary btn-sm header-cta" href="menu.html">Order Now</a>
      <button class="icon-btn menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">${ICONS.menu}</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">${links}<a class="btn btn-primary" href="menu.html">Order Now</a></nav>
</header>`;
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('mobile-nav');
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.innerHTML = open ? ICONS.close : ICONS.menu;
    });
  }

  function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    const contact = [
      `<li><a data-wa>WhatsApp us</a></li>`,
      C.phone && `<li><a href="tel:${C.phone.replace(/[^\d+]/g, '')}">${esc(C.phone)}</a></li>`,
      C.email && `<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`,
      C.instagram && `<li><a href="https://instagram.com/${esc(C.instagram)}" target="_blank" rel="noopener">@${esc(C.instagram)}</a></li>`,
    ].filter(Boolean).join('');
    host.outerHTML = `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="brand" href="index.html">${ICONS.whisk}<span>${esc(C.name)}</span></a>
        <p class="small" style="margin-top:12px;max-width:34ch">Home bakery in Mangaluru. Custom cakes, cupcakes and brownies — freshly baked, made to order.</p>
      </div>
      <div>
        <h2 class="footer-h">Explore</h2>
        <ul>${NAV.slice(1).map(n => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}<li><a href="policies.html">Policies</a></li></ul>
      </div>
      <div>
        <h2 class="footer-h">Delivery</h2>
        <ul>
          <li>Daily 10 AM – 9 PM</li>
          <li>Midnight slot 11:30 PM – 12 AM</li>
          <li>Order by 6 PM for next-day delivery</li>
          <li>Custom cakes: 2 days' notice</li>
        </ul>
      </div>
      <div>
        <h2 class="footer-h">Contact</h2>
        <ul>${contact}<li>${esc(C.area)}</li></ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(C.name)}. All rights reserved.${C.fssai ? ' · FSSAI Reg. No. ' + esc(C.fssai) : ''}</span>
      <span>UPI, cards &amp; net banking accepted · Made with love in Mangaluru</span>
    </div>
  </div>
</footer>`;
  }

  function updateBadge() {
    const n = cart.count();
    document.querySelectorAll('[data-cart-count]').forEach(b => {
      b.textContent = n;
      b.dataset.count = n;
    });
  }

  // Product card markup shared by Home and Menu.
  function productCard(p) {
    const opts = p.options.map((o, i) => `<label class="chip"><input type="radio" name="opt-${p.id}" value="${i}"${i === 0 ? ' checked' : ''}><span>${o.label} · ${inr(o.price)}</span></label>`).join('');
    const styles = D.styles.map((s, i) => `<label class="chip"><input type="radio" name="style-${p.id}" value="${s}"${i === 0 ? ' checked' : ''}><span>${s}</span></label>`).join('');
    return `
<article class="card product" data-product="${p.id}" data-category="${p.category.join(' ')}">
  <div class="product-media"><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" width="600" height="450"><span class="tag">Eggless available</span></div>
  <div class="product-body">
    <div class="product-title"><h3>${esc(p.name)}</h3><span class="price" data-price>${inr(p.options[0].price)}</span></div>
    <p>${esc(p.desc)}</p>
    <div class="option-row"><span>${p.optionLabel}</span><div class="chips" role="radiogroup" aria-label="${p.optionLabel}">${opts}</div></div>
    <div class="option-row"><span>Style</span><div class="chips" role="radiogroup" aria-label="Style">${styles}</div></div>
    <div class="product-actions">
      <button class="btn btn-primary" type="button" data-add>Add to Cart</button>
      <a class="btn btn-outline" data-wa-product aria-label="Order ${esc(p.name)} on WhatsApp">${ICONS.chat}<span>WhatsApp</span></a>
    </div>
  </div>
</article>`;
  }

  function wireProductCards(root = document) {
    root.querySelectorAll('[data-product]').forEach(card => {
      const p = product(card.dataset.product);
      const sel = () => ({
        option: Number(card.querySelector(`input[name="opt-${p.id}"]:checked`).value),
        style: card.querySelector(`input[name="style-${p.id}"]:checked`).value,
      });
      const refresh = () => {
        const { option, style } = sel();
        card.querySelector('[data-price]').textContent = inr(p.options[option].price);
        const wa = card.querySelector('[data-wa-product]');
        wa.href = waLink(`Hi ${C.name}! I'd like to order ${p.name} (${p.options[option].label}, ${style}) — ${inr(p.options[option].price)}.`);
        wa.target = '_blank';
        wa.rel = 'noopener';
      };
      card.addEventListener('change', refresh);
      card.querySelector('[data-add]').addEventListener('click', () => {
        const { option, style } = sel();
        if (cart.add(p.id, option, style)) {
          toast(`Added ${esc(p.name)} (${p.options[option].label}) to your cart <a href="cart.html">View cart</a>`);
        } else {
          const wa = waLink(`Hi ${C.name}! I'd like to order ${p.name} (${p.options[option].label}, ${style}).`);
          toast(`Your browser is blocking the cart. <a href="${wa}" target="_blank" rel="noopener">Order on WhatsApp</a>`);
        }
      });
      refresh();
    });
  }

  window.CC = { C, D, ICONS, inr, esc, isoDate, prettyDate, earliestDate, store, cart, delivery, product, waLink, wireWhatsApp, toast, productCard, wireProductCards, updateBadge };

  renderHeader();
  renderFooter();
  // Pages can mark icons with data-icon="name".
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = ICONS[el.dataset.icon] || ''; });
  updateBadge();
  wireWhatsApp();
  window.addEventListener('storage', updateBadge);
})();
