/* =========================================================
   EVERGREEN — product-detail.js
   Fills product-detail.html from window.EG_PRODUCTS.
   The page markup (design) is in the HTML; this file only
   inserts data. URL: product-detail.html?product=<id>
   (also accepts #<id>). Unknown/missing id → first product.
   Runs before main.js so the text is in place before any
   animation splits it.
   ========================================================= */
(function () {
  'use strict';
  const list = window.EG_PRODUCTS || [];
  if (!list.length) return;

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- which product? ---------- */
  const params = new URLSearchParams(location.search);
  const wanted = (params.get('product') || location.hash.replace('#', '') || '').toLowerCase();
  const index = Math.max(0, list.findIndex(p => p.id === wanted));
  const p = list[index];

  /* ---------- derived values ---------- */
  const ratingsText = p.ratings.length ? p.ratings.join(' · ') : 'As per site';
  const ratingsShort = p.ratings.length ? (p.ratings.length > 1 ? `${p.ratings[0]}–${p.ratings[p.ratings.length - 1].replace('IP', '')}` : p.ratings[0]) : 'Custom';
  const values = {
    ...p,
    ratingsText,
    ratingsShort,
    featureCount: String(p.features.length).padStart(2, '0'),
    benefitCount: String(p.benefits.length).padStart(2, '0')
  };
  const quoteHref = `contact.html?product=${p.id}`;

  /* ---------- page meta ---------- */
  document.title = `${p.name} — ${p.fullName} | Evergreen Electrical Services`;
  const meta = $('meta[name="description"]'); if (meta) meta.setAttribute('content', p.intro);

  /* ---------- simple bindings ---------- */
  $$('[data-bind]').forEach(el => { const v = values[el.dataset.bind]; if (v != null) el.textContent = v; });
  $$('[data-bind-src]').forEach(img => { img.src = p.image; img.alt = `${p.name} — ${p.fullName}`; });
  $$('[data-bind-quote]').forEach(a => { a.href = quoteHref; });
  $$('[data-bind-crumb]').forEach(el => { el.textContent = p.name; });
  $$('[data-bind-ghost]').forEach(el => { el.textContent = p.code; });
  $$('[data-bind-ratings]').forEach(ul => {
    ul.innerHTML = (p.ratings.length ? p.ratings : ['Custom build']).map(r => `<li>${r}</li>`).join('');
  });

  /* ---------- template helper ---------- */
  function stamp(tplId, data) {
    const node = $('#' + tplId).content.firstElementChild.cloneNode(true);
    $$('[data-field]', node).concat(node.matches('[data-field]') ? [node] : []).forEach(el => {
      const key = el.dataset.field, v = data[key];
      if (key === 'icon') { el.classList.add('fa-' + v); }
      else if (key === 'href') { el.setAttribute('href', v); }
      else if (key === 'img') { el.src = v; el.alt = data.alt || ''; }
      else if (v == null || v === '') { el.remove(); }
      else el.textContent = v;
      el.removeAttribute('data-field');
    });
    return node;
  }

  /* ---------- features ---------- */
  const fGrid = $('#featureGrid');
  p.features.forEach(f => fGrid.appendChild(stamp('tplFeature', { title: f.title, note: f.note })));

  /* ---------- benefits ---------- */
  const bList = $('#benefitList');
  p.benefits.forEach(b => bList.appendChild(stamp('tplBenefit', { title: b.title, note: b.note })));

  /* ---------- FAQs (product + common) ---------- */
  const faqs = p.faqs.concat(window.EG_COMMON_FAQS || []);
  const fList = $('#faqList');
  faqs.forEach((f, i) => {
    const item = stamp('tplFaq', { q: f.q, a: f.a });
    const btn = $('.faq__q', item), panel = $('.faq__a', item);
    const id = `faq-${p.id}-${i}`;
    btn.setAttribute('aria-controls', id); panel.id = id;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq__q', fList).forEach(b => { b.setAttribute('aria-expanded', 'false'); b.closest('.faq__item').classList.remove('is-open'); });
      if (!open) { btn.setAttribute('aria-expanded', 'true'); item.classList.add('is-open'); }
    });
    fList.appendChild(item);
  });
  const first = $('.faq__q', fList); if (first) first.click();

  /* ---------- related: the next three panels ---------- */
  const rGrid = $('#relatedGrid');
  [1, 2, 3].map(k => list[(index + k) % list.length]).forEach(r => {
    rGrid.appendChild(stamp('tplRelated', { href: `product-detail.html?product=${r.id}`, img: r.image, alt: r.name, code: r.code, name: r.name, tagline: r.tagline }));
  });

  /* ---------- quick switcher chips ---------- */
  const sw = $('#pdSwitch');
  list.forEach(r => {
    const chip = stamp('tplSwitch', { href: `product-detail.html?product=${r.id}`, code: r.code });
    if (r.id === p.id) { chip.classList.add('is-current'); chip.setAttribute('aria-current', 'page'); }
    sw.appendChild(chip);
  });

  /* ---------- section tabs: highlight the section in view ---------- */
  const tabs = $$('#pdTabs a');
  const sections = tabs.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        tabs.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

})();
