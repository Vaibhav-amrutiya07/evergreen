/* =========================================================
   EVERGREEN — inner.js
   Interactions for the inner pages (About, Product detail,
   Blog, Blog detail, Contact). Loaded after main.js, which
   already provides: smooth scroll, header, cursor, reveals
   ([data-split], [data-reveal="up"]), counters, copy buttons,
   footer and back-to-top.
   ========================================================= */
(function () {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const io = (cb, opts) => ('IntersectionObserver' in window) ? new IntersectionObserver(cb, opts) : null;

  /* split text into word spans (keeps <em> etc.) */
  function words(el, cls) {
    const out = [];
    (function walk(node) {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = cls; w.textContent = part;
            frag.appendChild(w); out.push(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) walk(child);
      });
    })(el);
    return out;
  }

  /* =============================================
     PAGE BANNER — intro once the page is ready
  ============================================= */
  function bannerIntro() {
    const head = $('.pagehead');
    if (!head || !hasGSAP || reduceMotion) return;
    const title = $('.pagehead__title', head);
    const ws = words(title, 'ph-word');
    ws.forEach(w => { const m = document.createElement('span'); m.className = 'split-line'; w.parentNode.insertBefore(m, w); m.appendChild(w); });
    gsap.timeline()
      .from('.crumbs__item', { y: 14, opacity: 0, duration: .6, stagger: .1, ease: 'power3.out' }, 0)
      .from(ws, { yPercent: 115, rotate: 3, duration: 1.1, stagger: .06, ease: 'expo.out' }, .1)
      .from('.pagehead__sub', { y: 20, opacity: 0, duration: .9 }, .4)
      .from('.nameplate', { x: 40, opacity: 0, rotate: 2, duration: 1.1, ease: 'expo.out' }, .3)
      .from('.nameplate__rows > div', { x: 16, opacity: 0, duration: .5, stagger: .07 }, .6)
      .from('.pagehead .trace-base path, .pagehead .trace-nodes circle', { opacity: 0, duration: 1, stagger: .06 }, .2);
    gsap.to('.pagehead__ghost', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: head, start: 'top top', end: 'bottom top', scrub: true } });
  }
  if (window.__egReady) bannerIntro(); else document.addEventListener('eg:ready', bannerIntro, { once: true });

  /* =============================================
     GENERIC: image clip reveal + floating card
  ============================================= */
  if (hasGSAP && !reduceMotion) {
    $$('[data-clip]').forEach(el => {
      const img = $('img', el);
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%' } })
        .from(el, { clipPath: 'inset(100% 0 0 0 round 30px)', duration: 1.3, ease: 'power4.inOut' })
        .from(img, { scale: 1.3, duration: 1.6, ease: 'power3.out' }, 0);
    });
    $$('[data-float]').forEach(el => {
      gsap.fromTo(el, { y: 60 }, { y: -30, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* =============================================
     ABOUT
  ============================================= */
  // Vision — words light up as you scroll
  const vision = $('#visionText');
  if (vision) {
    const ws = words(vision, 'w');
    if (!hasGSAP || reduceMotion) ws.forEach(w => w.classList.add('is-lit'));
    else ScrollTrigger.create({
      trigger: vision, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: self => { const n = Math.round(self.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('is-lit', i < n)); }
    });
    if (hasGSAP && !reduceMotion) gsap.from('.ab-vision__values li', { y: 20, opacity: 0, duration: .7, stagger: .08, scrollTrigger: { trigger: '.ab-vision__values', start: 'top 90%' } });
  }

  // Mission — breakers switch ON one after another
  const breakers = $$('.breaker');
  if (breakers.length) {
    const on = (b, d) => setTimeout(() => { b.classList.add('is-on'); const s = $('.breaker__state', b); if (s) s.textContent = 'ON'; }, d);
    const obs = io(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      on(e.target, reduceMotion ? 0 : 250 + breakers.indexOf(e.target) * 260);
      obs.unobserve(e.target);
    }), { threshold: .45 });
    breakers.forEach(b => obs ? obs.observe(b) : on(b, 0));
  }

  // What we do — main bus fills, each feeder goes live
  const sld = $('#sld');
  if (sld) {
    const feeds = $$('.feed', sld), fill = $('#sldFill');
    if (!hasGSAP || reduceMotion) { fill.style.transform = 'scaleY(1)'; feeds.forEach(f => f.classList.add('is-live')); }
    else {
      gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: sld, start: 'top 70%', end: 'bottom 60%', scrub: .5 } });
      feeds.forEach(f => ScrollTrigger.create({
        trigger: f, start: 'top 62%',
        onEnter: () => f.classList.add('is-live'), onLeaveBack: () => f.classList.remove('is-live')
      }));
      gsap.from(feeds, { x: 50, opacity: 0, duration: 1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: sld, start: 'top 85%' } });
    }
  }

  /* =============================================
     PRODUCT DETAIL — entrance of generated items
  ============================================= */
  if (hasGSAP && !reduceMotion && $('#featureGrid')) {
    gsap.from('#featureGrid .feat', { y: 30, opacity: 0, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '#featureGrid', start: 'top 88%' } });
    gsap.from('#benefitList .ben', { y: 30, opacity: 0, duration: .8, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '#benefitList', start: 'top 88%' } });
    gsap.from('.pd-stage', { scale: .92, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.pd-stage', start: 'top 85%' } });
    gsap.from('#relatedGrid .rel-card', { y: 60, opacity: 0, duration: 1, stagger: .1, scrollTrigger: { trigger: '#relatedGrid', start: 'top 88%' } });
    gsap.from('#faqList .faq__item', { y: 30, opacity: 0, duration: .7, stagger: .06, scrollTrigger: { trigger: '#faqList', start: 'top 88%' } });
  }

  /* =============================================
     BLOG LIST — cards rise in
  ============================================= */
  const grid = $('#postGrid');
  if (grid && hasGSAP && !reduceMotion) {
    gsap.from($$('.post-card', grid), { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: grid, start: 'top 98%' } });
  }

  /* =============================================
     BLOG DETAIL — progress, table of contents, share
  ============================================= */
  const article = $('#article');
  if (article) {
    const bar = $('#readProgress');
    const onScroll = () => {
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight * .6;
      const p = Math.min(1, Math.max(0, (-r.top + window.innerHeight * .2) / Math.max(1, total)));
      bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // share
    const url = encodeURIComponent(location.href), title = encodeURIComponent(document.title);
    const targets = {
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`
    };
    $$('[data-share]').forEach(b => {
      const kind = b.dataset.share;
      if (targets[kind]) { b.href = targets[kind]; b.target = '_blank'; b.rel = 'noopener'; }
      else b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(location.href); } catch (err) { /* blocked */ }
        b.classList.add('is-copied'); setTimeout(() => b.classList.remove('is-copied'), 1500);
        const toast = $('#toast'); if (toast) { toast.textContent = 'Link copied'; toast.classList.add('is-on'); setTimeout(() => toast.classList.remove('is-on'), 1600); }
      });
    });
  }

  /* =============================================
     CONTACT — inquiry form
     ------------------------------------------------
     sendInquiry() is where the form gets delivered.
     Connect it to your backend (PHP mailer, Formspree,
     EmailJS, etc.). It currently just simulates success.
  ============================================= */
  const form = $('#inquiryForm');
  if (form) {
    const done = $('#woDone'), msg = $('#fMsg'), msgCount = $('#msgCount');

    // pre-select a product from ?product=apfc (links from product pages)
    const pre = new URLSearchParams(location.search).get('product');
    if (pre) { const box = form.querySelector(`input[name="interest"][value="${pre}"]`); if (box) box.checked = true; }

    msg.setAttribute('maxlength', '600');
    const required = $$('[required]', form).filter(el => el.type !== 'checkbox');

    const check = (el) => {
      const ok = el.checkValidity() && el.value.trim() !== '';
      const field = el.closest('.field');
      field.classList.toggle('is-invalid', !ok);
      field.classList.toggle('is-valid', ok);
      return ok;
    };
    required.forEach(el => {
      el.addEventListener('blur', () => { if (el.value) check(el); });
      el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-invalid')) check(el); });
    });
    msg.addEventListener('input', () => { msgCount.textContent = msg.value.length; });

    async function sendInquiry(data) {
      // TODO: replace with a real request, e.g.
      // return fetch('/send-inquiry.php', { method: 'POST', body: data });
      return new Promise(res => setTimeout(res, 900));
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const okFields = required.map(check).every(Boolean);
      const consent = $('#fConsent'), cLabel = consent.closest('.consent');
      cLabel.classList.toggle('is-invalid', !consent.checked);
      if (!okFields || !consent.checked) {
        const firstBad = $('.field.is-invalid input, .field.is-invalid textarea', form) || consent;
        firstBad.focus({ preventScroll: false });
        return;
      }
      const btn = $('.wo__submit', form), label = $('.power-btn__text', btn);
      btn.disabled = true; label.textContent = 'Sending…';
      const data = new FormData(form);
      try {
        await sendInquiry(data);
        done.hidden = false;
        const top = form.getBoundingClientRect().top + window.scrollY - 120;
        if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1 }); else window.scrollTo({ top, behavior: 'smooth' });
        if (hasGSAP && !reduceMotion) gsap.from('.wo__done > *', { y: 20, opacity: 0, duration: .6, stagger: .08 });
      } finally {
        btn.disabled = false; label.textContent = 'Send inquiry';
      }
    });

    $('#woAgain').addEventListener('click', () => {
      form.reset(); done.hidden = true; msgCount.textContent = '0';
      $$('.field', form).forEach(f => f.classList.remove('is-valid', 'is-invalid'));
    });

    if (hasGSAP && !reduceMotion) {
      gsap.from('.ct-info, .ct-map', { y: 50, opacity: 0, duration: 1, stagger: .12, scrollTrigger: { trigger: '.ct', start: 'top 85%' } });
      gsap.from('.wo', { y: 60, opacity: 0, duration: 1.1, scrollTrigger: { trigger: '.wo', start: 'top 88%' } });
    }
  }
})();
