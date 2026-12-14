// Fixes links and tablet/laptop layout in SketchXFlow page exports (project a59e2357).
// Reads original/<slug>.html, writes fixed/<slug>.html. Run: node fix.cjs
const { chromium } = require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const EXE = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';

// Runs inside the browser on a parsed (script-free) document.
function transform(html, slug, offscreenForms) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const WA = 'https://wa.me/';
  const report = { links: [], buttons: [], anchors: [], unmapped: [] };
  const root = doc.querySelector('main.page > div');

  // ---- 1. section ids for same-page links: heading text -> id on its nearest section-like ancestor
  const ANCHORS = {
    'home': { 'occasions': /^shop by occasion$/i, 'how-to-order': /^how to order$/i, 'our-story': /^from our home kitchen/i },
    '03-custom-cake-order': { 'cake-form': /^cake specification$/i, 'how-it-works': /^how custom orders work$/i, 'timings': /^delivery timings$/i, 'celebrations': /^celebrations deserve planning/i },
    '04-cart': { 'your-cakes': /^your cakes$/i, 'delivery': /^delivery date, slot/i, 'summary': /^order summary$/i },
    '05-checkout-payment': { 'details': /^delivery details$/i, 'payment': /^payment method$/i, 'summary': /^order summary$/i },
    '07-gallery': { 'occasions': /^cakes by occasion$/i, 'instagram': /^@crumbandcocoa$/i },
    '08-contact-faq': { 'delivery': /^delivery coverage/i, 'cut-off': /^order cut-off policy$/i, 'faq': /^frequently asked questions$/i },
  }[slug] || {};
  for (const [id, re] of Object.entries(ANCHORS)) {
    const notNav = e => !e.closest('.header, [class*="header"], .primary, [class^="primary"], [class^="link"]');
    const h = [...doc.body.querySelectorAll('h1,h2,h3')].find(e => notNav(e) && re.test(norm(e.textContent)))
      || [...doc.body.querySelectorAll('p')].find(e => notNav(e) && re.test(norm(e.textContent)));
    if (!h) { report.anchors.push('MISSING ' + id); continue; }
    const target = h.closest('[class^="section"]') || h.parentElement;
    if (!target.id) target.id = id;
    report.anchors.push(id + ' -> .' + target.classList[0]);
  }
  const hasAnchor = id => !!doc.getElementById(id);

  // ---- 2. label -> destination
  const ADMIN_NAV = [
    [/^(overview|dashboard|live kitchen)$/i, '02-admin-dashboard'],
    [/^(orders|orders queue|incoming cake queue|custom queue)$/i, '03-admin-orders-list'],
    [/^(cake customizer)$/i, '04-admin-order-details'],
    [/^(menu manager|menu & inventory|inventory & menu control|menu & stock)$/i, '05-admin-menu-manager'],
    [/^(deliveries|dispatch & deliveries|today's kitchen run)$/i, '06-admin-deliveries'],
  ];
  function resolve(label, el) {
    const cls = el.classList[0] || '';
    const L = label.toLowerCase();
    const inHeader = !!el.closest('.header, [class*="header"], [class*="navigation"], .primary, [class^="primary"]');
    // icon-only header controls
    if (/whatsapp/.test(cls) && !label) return WA;
    if (/cart/.test(cls) && el.querySelector('svg') && !/add-to-cart|frame/.test(cls)) return '04-cart';
    if (el.querySelector('h2.crumb-cocoa') || (/^crumb & cocoa$/i.test(label) && /^link$|home/.test(cls))) return 'home';
    if (/\?$/.test(label) && /^button/.test(cls)) return null;
    if (/^cart ·/i.test(label)) return '04-cart';
    if (/whatsapp|^instagram$/i.test(L) || /whatsapp/.test(cls)) return /^instagram$/i.test(L) ? 'https://instagram.com/crumbandcocoa' : WA;
    // admin
    if (/^nav-|^step-|^link-(home|loading|empty|error)/.test(cls) || slug.includes('admin')) {
      for (const [re, to] of ADMIN_NAV) if (re.test(label)) return to;
      const step = /^step-/.test(cls) ? label.match(/^\d+\s*(?:\d\.\s*)?(.+)$/) : null;
      if (step) {
        const s = step[1].toLowerCase();
        const map = { 'login': '01-admin-login', 'operator auth': '01-admin-login', 'dashboard': '02-admin-dashboard', 'daily summary': '02-admin-dashboard', 'kitchen dashboard': '02-admin-dashboard',
          'orders': '03-admin-orders-list', 'orders queue': '03-admin-orders-list', 'orders list': '03-admin-orders-list', 'order queue': '03-admin-orders-list',
          'details': '04-admin-order-details', 'order details': '04-admin-order-details', 'order specs': '04-admin-order-details', 'cake specifications': '04-admin-order-details',
          'menu': '05-admin-menu-manager', 'menu controls': '05-admin-menu-manager', 'menu & daily stock': '05-admin-menu-manager',
          'dispatch': '06-admin-deliveries', 'deliveries': '06-admin-deliveries', 'dispatch tracking': '06-admin-deliveries', 'delivery dispatch': '06-admin-deliveries' };
        if (map[s]) return map[s];
      }
      if (slug === '01-admin-login') {
        const st = { 'home': '01-admin-login', 'loading': 'admin-login-loading', 'empty state': 'admin-login-empty-state', 'error': 'admin-login-error' }[L];
        if (st) return st;
        if (L === 'sign in to kitchen') return '02-admin-dashboard';
      }
      if (/^(update dispatch)$/i.test(label)) return '06-admin-deliveries';
    }
    // customer pages
    const same = id => (hasAnchor(id) ? '#' + id : null);
    const table = {
      'home': 'home', 'back to home': 'home',
      'menu': '02-menu', 'order now': '02-menu', 'explore bestsellers': '02-menu',
      'custom cakes': '03-custom-cake-order',
      'gallery': '07-gallery',
      'contact': '08-contact-faq',
      'add to cart': '04-cart',
      'proceed to payment': '05-checkout-payment',
      'change': '04-cart#delivery',
    };
    if (table[L]) return table[L];
    if (/^pay ₹/i.test(label)) return '06-order-confirmed';
    if (L === 'send order request') return WA;
    if (L === 'occasions') return same('occasions') || 'home#occasions';
    if (L === 'how to order') return same('how-to-order') || 'home#how-to-order';
    if (L === 'our story') return same('our-story') || 'home#our-story';
    if (L === 'custom order') return same('cake-form') || '03-custom-cake-order';
    if (L === 'how it works') return same('how-it-works');
    if (L === 'timings') return same('timings');
    if (L === 'celebrations') return same('celebrations') || '07-gallery';
    if (L === 'cart') return same('your-cakes') || '04-cart';
    if (L === 'summary') return same('summary') || '04-cart#summary';
    if (L === 'details') return same('details');
    if (L === 'payment') return same('payment');
    if (L === 'delivery') return same('delivery') || (slug === '05-checkout-payment' ? '#details' : '08-contact-faq#delivery');
    if (L === 'cut-off policy') return same('cut-off');
    if (L === 'faq' || L === 'read faq') return same('faq') || '08-contact-faq#faq';
    // occasion cards on home -> gallery
    if (slug === 'home' && /^(birthday|anniversary|baby shower|festivals|corporate)/i.test(label) && /^link/.test(cls)) return '07-gallery';
    return null;
  }

  // Replace an element with a new tag, keeping attributes and children.
  function retag(el, tag) {
    const n = doc.createElement(tag);
    for (const a of el.attributes) n.setAttribute(a.name, a.value);
    while (el.firstChild) n.appendChild(el.firstChild);
    el.replaceWith(n);
    return n;
  }

  const isCandidate = e => /^(link|button|nav-|chip|step-|order-on-whatsapp|open-cart|view-cart|cart-|crumb-cocoa-home)/.test(e.classList[0] || '')
    && !/^(links|nav-items-drawer)$/.test(e.classList[0]) && !/frame/.test(e.classList[0]);
  // innermost-first so containers don't swallow their children's labels
  const cands = [...doc.body.querySelectorAll('div[class], p[class]')].filter(isCandidate).filter(e => !e.closest('a,button'));
  for (const el of cands) {
    if (![...el.querySelectorAll('*')].every(c => !isCandidate(c))) continue;  // skip wrappers of other controls
    const label = norm([...el.childNodes].length ? el.textContent : '');
    const href = resolve(label, el);
    if (href) {
      const a = retag(el, 'a');
      a.setAttribute('href', href);
      a.setAttribute('data-sxf', '');  // marks links this fix created (see the selector scoping below)
      if (/^https?:/.test(href)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
      if (!label || /^\d+$/.test(label)) a.setAttribute('aria-label', href === WA ? 'Chat on WhatsApp' : href === '04-cart' ? 'Cart' : 'Home');
      report.links.push(`${label || '[icon]'} -> ${href}`);
    } else if (/^(button|chip)/.test(el.classList[0])) {
      // option chips (size, egg/eggless, filters, slots) are toggles, not links: left exactly as designed
      report.buttons.push(label.slice(0, 30));
    } else {
      report.unmapped.push(`.${el.classList[0]} "${label.slice(0, 40)}"`);
    }
  }
  // current page marker on header nav
  doc.querySelectorAll(`a[href="${slug}"]`).forEach(a => { if (a.closest('.primary, [class^="primary"], .navigation-rail, [class^="links"]')) a.setAttribute('aria-current', 'page'); });

  // The AI added rules that style every `a` tag (e.g. "h1, p, span, a, button { height: auto !important }").
  // They were written for real links; the divs turned into links here must keep their designed look,
  // so a bare `a` in any selector becomes `a:not([data-sxf])`. The `:where(...)` resets are left alone.
  report.rewrittenSelectors = 0;
  doc.querySelectorAll('style').forEach(st => {
    st.textContent = st.textContent.replace(/([^{}]+)\{/g, (whole, prelude) => {
      const pre = prelude.trim();
      if (pre.startsWith('@') || pre.startsWith(':where(') || !/(^|[\s,>+~(])a(?=$|[\s,:.\[>+~)])/.test(pre.replace(/"[^"]*"|'[^']*'/g, ''))) return whole;
      report.rewrittenSelectors++;
      return prelude.replace(/(^|[\s,>+~(])a(?=$|[\s,:.\[>+~)])/g, '$1a:not([data-sxf])') + '{';
    });
  });

  // ---- 3. wide tables scroll sideways instead of being clipped
  doc.querySelectorAll('[class^="table-"]').forEach(t => {
    if (t.querySelector('[class^="row"], [class^="table-header"]') && !t.parentElement.closest('.sxf-scroll-x')) t.classList.add('sxf-scroll-x');
  });

  // ---- 4. tablet/laptop layout: reuse the page's own phone rules for 768–1439px
  let mobileCss = '';
  doc.querySelectorAll('style').forEach(st => {
    if (st.hasAttribute('data-precompiled-tailwind')) return;
    const css = st.textContent;
    const re = /@media \(max-width: 767\.98px\) \{([\s\S]*?)\n\}/g;
    let m;
    while ((m = re.exec(css))) mobileCss += m[1] + '\n';
  });
  // drop rules that stack the whole page into one column — those are phone-only decisions
  const rules = mobileCss.split(/\n  }/).map(r => r.trim()).filter(Boolean)
    .filter(r => !/flex-direction:\s*column/.test(r) && !/>\s*\*\s*\{/.test(r) && !/display:\s*block !important/.test(r));
  const tabletCss = rules.map(r => '  ' + r + '\n  }').join('\n');
  // Flex containers drawn at a fixed pixel height: free the height (keep it as a minimum) so content
  // that wraps can grow the box instead of spilling sideways. SketchXFlow does this itself on phones.
  const fixedFlex = new Map();
  doc.querySelectorAll('style').forEach(st => {
    if (st.hasAttribute('data-precompiled-tailwind')) return;
    const re = /(?:^|\})\s*\.([\w-]+)\s*\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(st.textContent))) {
      const h = m[2].match(/(?:^|[;\s])height:\s*([\d.]+)px/);
      if (h && /display:\s*flex/.test(m[2])) fixedFlex.set(m[1], h[1]);
    }
  });
  const freeHeights = [...fixedFlex].map(([c, h]) => `:root:not(#sxf-none) body .${c} { height: auto !important; min-height: ${h}px; }`).join('\n  ');
  // Containers that are columns at tablet widths (no media query, or a max-width query of 768px+) must
  // not wrap: a wrapping column spills into a second column off to the right.
  const colAtTablet = new Map();  // media query ('' = always) -> classes that are columns there
  doc.querySelectorAll('style').forEach(st => {
    if (st.hasAttribute('data-precompiled-tailwind')) return;
    const css = st.textContent;
    let depth = 0, media = [], buf = '', i = 0;
    for (; i < css.length; i++) {
      const ch = css[i];
      if (ch === '{') {
        const prelude = buf.trim(); buf = '';
        if (prelude.startsWith('@')) { media.push(prelude); depth++; continue; }
        const end = css.indexOf('}', i);
        const body = css.slice(i + 1, end); i = end;
        const mq = media.filter(q => q.startsWith('@media')).join(' and ').replace(/@media\s*/g, '');
        const maxW = +(mq.match(/max-width:\s*([\d.]+)px/) || [])[1] || Infinity;
        if (maxW > 768 && /flex-direction:\s*column/.test(body)) {
          if (!colAtTablet.has(mq)) colAtTablet.set(mq, new Set());
          prelude.split(',').forEach(sel => { const c = sel.trim().match(/^\.([\w-]+)$/); if (c) colAtTablet.get(mq).add(c[1]); });
        }
      } else if (ch === '}') { media.pop(); depth--; buf = ''; }
      else buf += ch;
    }
  });
  let noWrapCols = '', noWrapMedia = '';
  for (const [mq, set] of colAtTablet) {
    if (!set.size) continue;
    const rule = `:root:not(#sxf-none) body :is(${[...set].map(c => '.' + c).join(', ')}) { flex-wrap: nowrap; }`;
    if (!mq) noWrapCols += rule + '\n  ';
    else noWrapMedia += `@media ${mq} {\n  ${rule}\n}\n`;
  }
  const rowWrap = `:root:not(#sxf-none) body :is(div, form, section, article, aside, header, footer, nav, ul, ol) { flex-wrap: wrap; }\n  ${noWrapCols}\n  ${freeHeights}`;
  report.colAtTablet = [...colAtTablet.values()].reduce((n, x) => n + x.size, 0);
  report.rowClasses = fixedFlex.size;
  // Forms the AI placed inside a row (e.g. an order-inquiry form next to a banner) end up off-screen at
  // desktop width. Give them their own line at every width, and let their boxes grow to fit them.
  // Only forms measured off-screen in the original at 1440px (passed in as offscreenForms) are moved.
  const fixedHeight = new Map();
  doc.querySelectorAll('style').forEach(st => {
    if (st.hasAttribute('data-precompiled-tailwind')) return;
    const re = /(?:^|\})\s*\.([\w-]+)\s*\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(st.textContent))) {
      const h = m[2].match(/(?:^|[;\s])height:\s*([\d.]+)px/);
      if (h) fixedHeight.set(m[1], h[1]);
    }
  });
  // Forms the AI dropped into a row beside a banner sit off-screen at desktop width, so the design never
  // showed them. Keep them hidden at every width (the real order form is on the Custom Cake page)
  // instead of letting them pop up at some widths only.
  let formRules = '';
  for (const { cls } of offscreenForms) {
    formRules += `:root:not(#sxf-none) body form.${cls} { display: none; }\n`;
    report.forms = (report.forms || 0) + 1;
  }
  // Rows: SketchXFlow writes horizontal spacing as one 'gap' (sometimes hundreds of px). Once a row
  // wraps below 1440px that value would also apply vertically, so cap the vertical gap on rows.
  const rowCls = new Set();
  doc.querySelectorAll('style').forEach(st => {
    if (st.hasAttribute('data-precompiled-tailwind')) return;
    const re = /(?:^|\})\s*\.([\w-]+)\s*\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(st.textContent))) if (/flex-direction:\s*row\b/.test(m[2]) && /(?:^|[;\s])gap:/.test(m[2])) rowCls.add(m[1]);
  });
  const rowGap = rowCls.size ? `:root:not(#sxf-none) body :is(${[...rowCls].map(c => '.' + c).join(', ')}) { row-gap: min(24px, var(--sxf-row-gap, 24px)); }` : '';
  const fix = doc.createElement('style');
  fix.setAttribute('data-sxf-fix', 'links-layout');
  fix.textContent = `
/* Added by local fix: links + 768–1439px layout. Desktop (1440px+) is unchanged. */
a[href] { cursor: pointer; }
${formRules}
@media (max-width: 1439.98px) {
  .sxf-scroll-x { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  /* shrink to fit, minus the element's own left offset (SketchXFlow stores it in --sxf-ml).
     ':root:not(#sxf-none) body' only raises specificity above the export's own max-width:100% rules. */
  :root:not(#sxf-none) body *:not(.sxf-scroll-x *) { max-width: calc(100% - var(--sxf-ml, 0px)) !important; min-width: 0; }
  ${rowWrap}
  ${rowGap}
  :root:not(#sxf-none) body :is(p, h1, h2, h3, h4, h5, h6, li, blockquote, label) { white-space: pre-wrap !important; overflow-wrap: break-word; }
  body img:not([style*="contain"]) { object-fit: cover; }
}
@media (min-width: 768px) and (max-width: 1439.98px) {
${tabletCss}
}
${noWrapMedia}`;
  doc.head.appendChild(fix);
  report.tabletRules = rules.length;
  return { html: '<!doctype html>\n' + doc.documentElement.outerHTML, report };
}

(async () => {
  fs.mkdirSync(path.join(ROOT, 'fixed'), { recursive: true });
  const b = await chromium.launch({ executablePath: EXE });
  const p = await b.newPage();
  const files = fs.readdirSync(path.join(ROOT, 'original')).filter(f => f.endsWith('.html')).sort();
  // Pre-pass: which forms sit off-screen at desktop width in the original?
  const offscreen = {};
  const probe = await b.newPage({ viewport: { width: 1440, height: 900 } });
  for (const f of files) {
    await probe.goto('file://' + path.join(ROOT, 'original', f), { waitUntil: 'load', timeout: 60000 });
    await probe.waitForTimeout(1000);
    offscreen[f] = await probe.evaluate(() => [...document.querySelectorAll('body form[class]')]
      .filter(x => x.getBoundingClientRect().left >= document.documentElement.clientWidth)
      .map(x => { const anc = []; for (let a = x.parentElement; a && a.tagName !== 'BODY'; a = a.parentElement)
        if (a.classList[0]) anc.push([a.classList[0], Math.round(a.getBoundingClientRect().height)]);
        return { cls: x.classList[0], anc }; }));
  }
  await probe.close();
  await p.setContent('<html><body></body></html>');
  for (const f of files) {
    const slug = f.replace('.html', '');
    const src = fs.readFileSync(path.join(ROOT, 'original', f), 'utf8');
    const { html, report } = await p.evaluate(([fn, s, sl, of]) => { const t = eval('(' + fn + ')'); return t(s, sl, of); }, [transform.toString(), src, slug, offscreen[f]]);
    fs.writeFileSync(path.join(ROOT, 'fixed', f), html);
    console.log(`\n== ${slug}: ${report.links.length} links, ${report.tabletRules} tablet rules, ${report.rewrittenSelectors} AI tag rules scoped, off-screen forms moved: ${offscreen[f].map(x => x.cls).join(', ') || 'none'}`);
    console.log('  anchors:', report.anchors.join(', ') || '-');
    console.log('  links:', report.links.join(' | '));
    if (report.unmapped.length) console.log('  UNMAPPED:', report.unmapped.join(' | '));
  }
  await b.close();
})();
