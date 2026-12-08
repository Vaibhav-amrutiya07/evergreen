/* =========================================================
   EVERGREEN ELECTRICAL SERVICES — main.js (v2)
   GSAP + ScrollTrigger + Lenis interactions for the home page.
   3D scenes live in js/preloader3d.js and js/panel3d.js and
   talk to this file through custom events.
   ========================================================= */
(function () {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer  = window.matchMedia('(pointer: fine)').matches;
  const isDesktop    = () => window.matchMedia('(min-width: 992px)').matches;
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));

  const yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* GSAP missing → keep the page usable */
  if (typeof window.gsap === 'undefined') {
    const pre = $('#preloader'); if (pre) pre.remove();
    window.__heroProgress = 1; emit('hero:progress', 1);
    return;
  }
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  gsap.defaults({ ease: 'power3.out' });

  /* =============================================
     SMOOTH SCROLL (Lenis)
  ============================================= */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;                  // used by inner pages (article contents)
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // After a programmatic scroll, make sure every pinned section (hero,
  // testimonials) has caught up with the final position. Without this the
  // hero could stay parked at the end of its pin and leave a blank screen.
  function resyncPins() {
    ScrollTrigger.update();
    requestAnimationFrame(() => {
      ScrollTrigger.update();
      if (window.scrollY < 2) emit('hero:progress', 0);
    });
  }
  function scrollToY(y, duration = 1.4, onDone) {
    const done = () => { resyncPins(); if (onDone) onDone(); };
    if (lenis) {
      lenis.scrollTo(y, {
        duration, force: true, lock: true,              // user wheel can't fight the trip
        easing: t => 1 - Math.pow(1 - t, 4),
        onComplete: done
      });
    } else {
      gsap.to(window, { scrollTo: y, duration: reduceMotion ? 0 : duration, ease: 'power3.inOut', onComplete: done });
    }
  }

  /* =============================================
     TEXT ROLL (hover effect on nav, buttons, footer)
  ============================================= */
  // Nav: every letter rolls on its own, one after another
  $$('.nav-roll > span').forEach(el => {
    const t = el.textContent.trim();
    el.parentElement.setAttribute('aria-label', t);
    el.setAttribute('aria-hidden', 'true');
    el.classList.add('chs');
    el.innerHTML = Array.from(t).map((c, i) =>
      `<span class="ch" style="--d:${i}"><span>${c}</span><span>${c}</span></span>`).join('');
  });
  $$('.btn-eg__text, .footer-links a span').forEach(el => {
    const t = el.textContent.trim();
    el.classList.add('roll');
    el.innerHTML = `<span class="roll__inner"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  });

  /* =============================================
     WORD SPLITTER
  ============================================= */
  function splitWords(el, cls = 'split-line') {
    const out = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            if (cls === 'split-line') {
              const o = document.createElement('span'); o.className = 'split-line';
              const i = document.createElement('span'); i.textContent = part;
              o.appendChild(i); frag.appendChild(o); out.push(i);
            } else {
              const w = document.createElement('span'); w.className = cls; w.textContent = part;
              frag.appendChild(w); out.push(w);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
    return out;
  }

  /* =============================================
     PRELOADER — counter, status, then doors open
  ============================================= */
  function runPreloader() {
    return new Promise(resolve => {
      const pre = $('#preloader');
      if (!pre || reduceMotion) { if (pre) pre.remove(); emit('preloader:gone'); resolve(); return; }
      document.body.classList.add('is-loading');
      if (lenis) lenis.stop();

      const pct = $('#preloaderPct'), status = $('#preloaderStatus'), fill = $('#preloaderFill');
      const phases = $$('.preloader__phases .ph');
      const word = $('#preloaderWord');
      const chars = word.textContent.split('').map(c => `<span class="ch">${c}</span>`).join('');
      word.innerHTML = chars;
      gsap.from('.preloader__word .ch', { yPercent: 120, opacity: 0, rotateX: -90, duration: 1, stagger: .06, ease: 'expo.out', delay: .9 });
      gsap.from('.preloader__tag', { opacity: 0, letterSpacing: '1.2em', duration: 1.4, delay: 1.3, ease: 'expo.out' });
      gsap.from('.preloader__meter > *, .preloader__phases', { y: 16, opacity: 0, duration: .8, stagger: .08, delay: .3 });

      const labels = ['Checking busbars', 'Testing breakers', 'Energising panel', 'System ready'];
      const state = { v: 0 };
      let loaded = document.readyState === 'complete';
      window.addEventListener('load', () => { loaded = true; }, { once: true });

      const paint = () => {
        const v = state.v;
        if (pct) pct.textContent = Math.round(v);
        if (fill) fill.style.transform = `scaleX(${v / 100})`;
        const label = labels[v >= 100 ? 3 : Math.min(2, Math.floor(v / 33.4))];
        if (status.textContent !== label) {
          status.textContent = label;
          gsap.fromTo(status, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 });
        }
        phases.forEach((p, i) => p.style.setProperty('--p', Math.min(1, Math.max(0, (v - i * 33.33) / 33.33))));
      };

      gsap.to(state, {
        v: 88, duration: 2.4, ease: 'power2.inOut', onUpdate: paint,
        onComplete: () => {
          const t0 = performance.now();
          (function wait() {
            if (loaded || performance.now() - t0 > 2500) finish(); else requestAnimationFrame(wait);
          })();
        }
      });

      function finish() {
        gsap.timeline({
          onComplete: () => {
            pre.remove(); document.body.classList.remove('is-loading');
            if (lenis) lenis.start();
            emit('preloader:gone'); resolve();
          }
        })
          .to(state, { v: 100, duration: .4, ease: 'power1.in', onUpdate: paint })
          .add(() => emit('preloader:complete'))
          .to('.preloader__meter, .preloader__brand, .preloader__phases', { opacity: 0, y: -16, duration: .5, stagger: .05 }, '+=.55')
          .to('.preloader__stage', { scale: .7, opacity: 0, duration: .7, ease: 'power3.in' }, '<')
          .to('.preloader__seam', { opacity: 1, duration: .25 }, '-=.25')
          .to('.preloader__seam', { opacity: 0, duration: .4 }, '+=.15')
          .to('.preloader__door--left',  { rotateY: -105, duration: 1.3, ease: 'power3.inOut' }, '-=.4')
          .to('.preloader__door--right', { rotateY: 105, duration: 1.3, ease: 'power3.inOut' }, '<')
          .add(() => heroIntro(), '-=1.0');
      }
    });
  }

  /* =============================================
     CUSTOM CURSOR
  ============================================= */
  function initCursor() {
    if (!finePointer || reduceMotion) return;
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('pointermove', e => { cur.classList.remove('is-hidden'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const view = e.target.closest('.note, .case');
      const link = e.target.closest('a, button, [data-tilt]');
      cur.classList.toggle('is-view', !!view);
      cur.classList.toggle('is-link', !view && !!link);
      label.textContent = view ? (view.classList.contains('note') ? 'Read' : 'View') : '';
    });
    document.addEventListener('mouseleave', () => cur.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => cur.classList.remove('is-hidden'));
  }

  /* =============================================
     MAGNETIC ELEMENTS
  ============================================= */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$('[data-magnetic]').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .3);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* =============================================
     HEADER — scroll states, indicator, mega menu
  ============================================= */
  const header = $('#siteHeader');
  function initHeader() {
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      const busy = $('.mega.is-open') || $('#mobileNav.show');
      const heroEnd = window.__heroEnd || window.innerHeight;
      if (!busy && y > lastY + 4 && y > heroEnd + 200) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 200) header.classList.remove('is-hidden');
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // Indicator that glides between links
    const list = $('#mainNav'), ind = $('#navIndicator');
    if (list && ind) {
      const links = $$('.nav-roll', list);
      const active = $('.nav-roll.is-active', list);
      const moveTo = (el, show = true) => {
        const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
        gsap.to(ind, { x: r.left - lr.left - 2, width: r.width + 4, opacity: show ? 1 : 0, duration: .55, ease: 'power3.out' });
      };
      links.forEach(l => {
        l.addEventListener('mouseenter', () => moveTo(l));
        l.addEventListener('focus', () => moveTo(l));
        l.addEventListener('click', () => { l.classList.remove('is-zap'); void l.offsetWidth; l.classList.add('is-zap'); });
      });
      list.addEventListener('mouseleave', () => { if (active) moveTo(active, false); });
      const place = () => { if (!active) return; const lr = list.getBoundingClientRect(), r = active.getBoundingClientRect(); gsap.set(ind, { x: r.left - lr.left - 2, width: r.width + 4 }); };
      place(); window.addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
    }

    // Mega menu
    const toggle = $('#megaToggle'), mega = $('#megaMenu'), li = toggle && toggle.closest('.has-mega');
    if (!toggle || !mega) return;
    let closeT;
    const open = () => {
      clearTimeout(closeT);
      if (mega.classList.contains('is-open')) return;
      mega.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true');
      gsap.fromTo($$('.mega-link', mega), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .035, delay: .15 });
      gsap.fromTo('.mega__preview', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, delay: .2 });
    };
    const close = () => { mega.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
    const closeSoon = () => { closeT = setTimeout(close, 220); };
    toggle.addEventListener('click', () => mega.classList.contains('is-open') ? close() : open());
    li.addEventListener('mouseenter', () => { if (isDesktop()) open(); });
    li.addEventListener('mouseleave', () => { if (isDesktop()) closeSoon(); });
    mega.addEventListener('mouseenter', () => clearTimeout(closeT));
    mega.addEventListener('mouseleave', () => { if (isDesktop()) closeSoon(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', e => { if (!e.target.closest('.has-mega, .mega')) close(); });

    const img = $('#megaImg'), title = $('#megaTitle'), desc = $('#megaDesc'), link = $('#megaLink');
    $$('.mega-link', mega).forEach(a => {
      const swap = () => {
        if (a.classList.contains('is-current')) return;
        $$('.mega-link', mega).forEach(x => x.classList.toggle('is-current', x === a));
        gsap.timeline()
          .to([img, title, desc], { opacity: 0, y: -8, duration: .18, ease: 'power2.in' })
          .add(() => { img.src = a.dataset.img; title.textContent = a.dataset.title; desc.textContent = a.dataset.desc; link.href = a.getAttribute('href'); })
          .fromTo([img, title, desc], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, stagger: .05 });
      };
      a.addEventListener('mouseenter', swap);
      a.addEventListener('focus', swap);
    });
  }

  // Header tone: dark glass over dark sections, light glass elsewhere
  function initHeaderTheme() {
    const dark = new Set();
    const apply = () => header.classList.toggle('on-light', dark.size === 0);
    // hero is white now → only the logo-grey sections switch the header to dark glass
    const darkEls = ['#products', '#testimonials', '.site-footer'].map(sel => [sel, $(sel)])
      .concat($$('[data-header-dark]').map((el, i) => ['dark-' + i, el]));
    darkEls.forEach(([sel, el]) => {
      if (!el) return;
      // a pinned element's own box excludes its pin duration — use its spacer
      if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) el = el.parentElement;
      ScrollTrigger.create({
        trigger: el, start: 'top 50px', end: 'bottom 50px',
        onToggle: self => { self.isActive ? dark.add(sel) : dark.delete(sel); apply(); }
      });
    });
    apply();
  }

  /* =============================================
     HERO — pinned; scroll drives the 3D build
  ============================================= */
  const STAGES = [
    ['Design', 'Conceptualisation & blueprint', 'BLUEPRINT'],
    ['Fabrication', 'CRCA sheet enclosure', 'FABRICATION'],
    ['Busbar', 'High-conductivity busbar system', 'BUSBAR'],
    ['Switchgear', 'Protection & control devices', 'SWITCHGEAR'],
    ['Wiring', 'Precision wiring & testing', 'WIRING'],
    ['Commissioning', 'Powered, tested, delivered', 'COMMISSIONED']
  ];
  const segs = $$('.build__bar i');
  let curStage = -1;
  function setHeroProgress(p) {
    window.__heroProgress = p;
    emit('hero:progress', p);
    const hudPct = $('#hudPct'); if (hudPct) hudPct.textContent = String(Math.round(p * 100)).padStart(2, '0');
    segs.forEach((s, i) => s.style.setProperty('--f', Math.min(1, Math.max(0, p * 6 - i))));
    const s = Math.min(5, Math.floor(p * 6 + 1e-4));
    if (s === curStage) return;
    curStage = s;
    const hudTag = $('#hudTag'); if (hudTag) hudTag.textContent = 'DWG-EES-00' + (s + 1) + ' · ' + STAGES[s][2];
    const num = $('#buildNum'), name = $('#buildName'), desc = $('#buildDesc');
    if (!name || !desc) return;               // build card removed from the hero
    if (num) num.textContent = '0' + (s + 1);
    gsap.timeline()
      .to([name, desc], { yPercent: -40, opacity: 0, duration: .15, ease: 'power2.in' })
      .add(() => { name.textContent = STAGES[s][0]; desc.textContent = STAGES[s][1]; })
      .fromTo([name, desc], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35, stagger: .04 });
  }

  function initHero() {
    if (!$('#hero')) return;                 // inner pages have no 3D hero
    if (reduceMotion) { setHeroProgress(1); return; }
    const mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 992px)', mobile: '(max-width: 991.98px)' }, ctx => {
      ScrollTrigger.create({
        trigger: '#hero', start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * (ctx.conditions.desktop ? 3 : 2.2)),
        pin: true, scrub: true,
        onUpdate: self => setHeroProgress(self.progress),
        onRefresh: self => { window.__heroEnd = self.end; }
      });
      gsap.to('.hero__glow', { xPercent: 35, yPercent: -10, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=250%', scrub: true } });
    });
    setHeroProgress(0);
  }

  let heroIntroDone = false;
  function heroIntro() {
    if (heroIntroDone || reduceMotion) return; heroIntroDone = true;
    const words = $$('.hero__line').flatMap(l => splitWords(l));
    if (!words.length) {                     // inner page: only the header drops in
      gsap.from('.site-header .header-shell', { y: -40, opacity: 0, duration: 1, ease: 'expo.out' });
      emit('page:intro'); return;
    }
    // keep the shimmer on the split word(s) of "Priority."
    $$('.shine').forEach(sh => { $$('.split-line > span', sh).forEach(w => w.classList.add('shine')); sh.classList.remove('shine'); });
    gsap.timeline()
      .from('.site-header .header-shell', { y: -40, opacity: 0, duration: 1, ease: 'expo.out' }, 0)
      .from(words, { yPercent: 115, rotate: 4, duration: 1.2, stagger: .07, ease: 'expo.out' }, .1)
      .from('.hero-reveal', { y: 30, opacity: 0, duration: 1, stagger: .1 }, .35)
      .from('.hud-corner', { scale: 0, opacity: 0, duration: .6, stagger: .08 }, .4)
      .from('.trace-base path, .trace-nodes circle', { opacity: 0, duration: 1.2, stagger: .08 }, .2)
      .from('.hero__scroll-cue', { opacity: 0, y: 10, duration: .8 }, 1);
    emit('page:intro');                      // inner pages start their banner animation here
  }

  /* =============================================
     GENERIC REVEALS + COUNTERS
  ============================================= */
  function initReveals() {
    if (reduceMotion) return;
    $$('[data-split]').forEach(el => {
      const w = splitWords(el);
      gsap.from(w, { yPercent: 115, rotate: 3, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    $$('[data-reveal="up"]').forEach(el => {
      gsap.from(el, { y: 50, opacity: 0, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
  }
  function initCounters() {
    $$('[data-count]').filter(el => !el.closest('.tcard')).forEach(el => {
      const end = +el.dataset.count, o = { v: 0 };
      if (reduceMotion) { el.textContent = end; return; }
      gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); }, scrollTrigger: { trigger: el, start: 'top 92%' } });
    });
  }

  /* =============================================
     ABOUT — words light up as you scroll + bento
  ============================================= */
  function initAbout() {
    const st = $('#statement');
    if (st) {
      const words = splitWords(st, 'w');
      if (reduceMotion) words.forEach(w => w.classList.add('is-lit'));
      else ScrollTrigger.create({
        trigger: st, start: 'top 82%', end: 'bottom 45%', scrub: true,
        onUpdate: self => {
          const n = Math.round(self.progress * words.length);
          words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
        }
      });
    }

    const cards = $$('.bento__card');
    if (!reduceMotion && cards.length) {
      gsap.from(cards, { y: 80, opacity: 0, rotateX: -12, transformOrigin: '50% 100%', duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 82%' } });
      if ($('.bento__card--photo')) gsap.to('.bento__photo img', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.bento__card--photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // tilt
    if (finePointer && !reduceMotion) {
      $$('[data-tilt]').forEach(card => {
        const rx = gsap.quickTo(card, 'rotateX', { duration: .6 }), ry = gsap.quickTo(card, 'rotateY', { duration: .6 });
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - .5) * 8);
          rx(-((e.clientY - r.top) / r.height - .5) * 8);
        });
        card.addEventListener('pointerleave', () => { rx(0); ry(0); });
        gsap.set(card, { transformPerspective: 900 });
      });
    }

    // IP meter climbs 42 → 65
    const ipVal = $('#ipVal'), bars = $$('.ip-meter__scale i');
    if (ipVal) {
      const steps = ['42', '54', '55', '65'];
      ScrollTrigger.create({
        trigger: '.ip-meter', start: 'top 88%', once: true,
        onEnter: () => steps.forEach((v, i) => setTimeout(() => { ipVal.textContent = v; bars[i].classList.add('on'); }, reduceMotion ? 0 : 300 + i * 420))
      });
    }
  }

  /* =============================================
     PRODUCTS — breaker-board selector
  ============================================= */
  function initProducts() {
    const board = $('#board');
    if (!board) return;
    const feeders = $$('.feeder', board), shots = $$('.shot', board), info = $('#boardInfo');
    const title = $('#boardTitle'), desc = $('#boardDesc'), tags = $('#boardTags'), link = $('#boardLink'), plate = $('#plateText');
    let active = 0;

    const select = (i) => {
      i = (i + feeders.length) % feeders.length;
      if (i === active) return;
      const f = feeders[i].dataset;
      feeders.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); });
      const prev = shots[active], next = shots[i];
      shots.forEach(s => s.classList.remove('is-prev'));
      prev.classList.remove('is-on'); prev.classList.add('is-prev');
      next.classList.add('is-on');
      setTimeout(() => prev.classList.remove('is-prev'), 950);
      plate.textContent = `${f.q} · ${f.code} · ON`;
      title.textContent = f.title; desc.textContent = f.desc; link.href = f.href;
      tags.innerHTML = f.tags.split('|').map(t => `<span>${t}</span>`).join('');
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
      active = i;
    };

    feeders.forEach((b, k) => {
      b.addEventListener('click', () => select(k));
      b.addEventListener('focus', () => select(k));
      if (finePointer) b.addEventListener('pointerenter', () => select(k));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const n = (k + (e.key === 'ArrowDown' ? 1 : -1) + feeders.length) % feeders.length;
          feeders[n].focus();
        }
      });
    });

    // Power-up: feeders slide in one by one when the board scrolls into view
    if (reduceMotion || !('IntersectionObserver' in window)) { board.classList.add('is-live'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { board.classList.add('is-live'); io.disconnect(); } }, { threshold: .2 });
    io.observe(board);
  }

  /* =============================================
     TESTIMONIALS — the section holds still; only the cards scroll
     Desktop: section pins, the card stream slides up inside its window.
     Tablet/mobile: no pin, cards swipe sideways.
  ============================================= */
  function initStories() {
    const section = $('#testimonials'), win = $('#storyWindow'), stream = $('#tstream');
    if (!section || !win || !stream) return;
    const cards = $$('.tcard', stream), N = cards.length;
    const idxEl = $('#storyIndex'), totEl = $('#storyTotal'), bar = $('#storyBar');
    if (totEl) totEl.textContent = String(N).padStart(2, '0');
    let current = -1;
    const setIndex = (i) => {
      if (i === current) return; current = i;
      idxEl.textContent = String(i + 1).padStart(2, '0');
      gsap.to(bar, { scaleX: (i + 1) / N, duration: .5 });
      gsap.fromTo(idxEl, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .4 });
      // count the stats up when a card reaches the centre
      const c = cards[i];
      if (c && !c.dataset.counted) {
        c.dataset.counted = '1';
        $$('[data-count]', c).forEach(el => {
          const end = +el.dataset.count, o = { v: 0 };
          if (reduceMotion) { el.textContent = end; return; }
          gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
        });
      }
    };

    // skew / scale / drift each card by its distance from the window centre
    const shape = () => {
      const sr = section.getBoundingClientRect();
      if (sr.bottom < 0 || sr.top > window.innerHeight * .6) return;   // only while on screen
      const wr = win.getBoundingClientRect(), mid = wr.top + wr.height / 2;
      let best = 0, bd = Infinity;
      cards.forEach((c, k) => {
        const r = c.getBoundingClientRect(), cm = r.top + r.height / 2;
        const d = Math.abs(cm - mid); if (d < bd) { bd = d; best = k; }
        if (reduceMotion) return;
        const t = Math.max(-1, Math.min(1, (cm - mid) / (wr.height * .75)));
        const side = c.classList.contains('tcard--l') ? -1 : c.classList.contains('tcard--r') ? 1 : 0;
        c.style.setProperty('--sk', (-t * 4).toFixed(2) + 'deg');
        c.style.setProperty('--sc', (1 - Math.abs(t) * .06).toFixed(3));
        c.style.setProperty('--x', (side * Math.abs(t) * 40).toFixed(1) + 'px');
      });
      setIndex(best);
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 992px)', () => {
      if (reduceMotion) { win.style.overflowY = 'auto'; win.addEventListener('scroll', shape, { passive: true }); shape(); return; }
      const distance = () => Math.max(0, stream.scrollHeight - win.clientHeight);
      gsap.to(stream, {
        y: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top',
          end: () => '+=' + Math.round(distance() * 1.15),
          pin: '.stories__pin', scrub: 1, invalidateOnRefresh: true
        }
      });
      gsap.ticker.add(shape);
      shape();
      return () => { gsap.ticker.remove(shape); gsap.set(stream, { clearProps: 'transform' }); cards.forEach(c => c.removeAttribute('style')); };
    });
    mm.add('(max-width: 991.98px)', () => {
      const onS = () => {
        const sr = stream.getBoundingClientRect(), mid = sr.left + sr.width / 2;
        let best = 0, bd = Infinity;
        cards.forEach((c, k) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } });
        setIndex(best);
      };
      stream.addEventListener('scroll', onS, { passive: true });
      const st = ScrollTrigger.create({ trigger: stream, start: 'top 85%', once: true, onEnter: () => { current = -1; onS(); } });
      return () => { stream.removeEventListener('scroll', onS); st.kill(); };
    });

    if (!reduceMotion) {
      gsap.from(win, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: section, start: 'top 70%' } });
    }
  }

  /* =============================================
     CLIENTS — marquee reacts to scroll velocity
  ============================================= */
  function initMarquee() {
    const loops = [];
    $$('.marquee').forEach(m => {
      const inner = $('.marquee__inner', m), group = $('.marquee__group', inner);
      const clone = group.cloneNode(true); clone.setAttribute('aria-hidden', 'true'); inner.appendChild(clone);
      const dir = +m.dataset.direction || 1;
      const tw = gsap.fromTo(inner, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 34, ease: 'none', repeat: -1 });
      loops.push(tw);
      m.addEventListener('mouseenter', () => gsap.to(tw, { timeScale: .15, duration: .6 }));
      m.addEventListener('mouseleave', () => gsap.to(tw, { timeScale: 1, duration: .6 }));
    });
    if (reduceMotion) { loops.forEach(t => t.pause()); return; }
    if (!$('#clients')) return;
    ScrollTrigger.create({
      trigger: '#clients', start: 'top bottom', end: 'bottom top',
      onUpdate: self => {
        const v = Math.min(6, 1 + Math.abs(self.getVelocity()) / 400);
        loops.forEach(t => { gsap.to(t, { timeScale: v, duration: .2, overwrite: true }); gsap.to(t, { timeScale: 1, duration: 1.2, delay: .2 }); });
      }
    });
  }

  /* =============================================
     BLOG — datasheet cards
  ============================================= */
  function initBlog() {
    const notes = $$('.note');
    if (!reduceMotion && notes.length) gsap.from(notes, { y: 40, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '#blogList', start: 'top 85%' } });
  }

  /* =============================================
     FOOTER — clock, copy tiles, circuit draw
  ============================================= */
  function initFooter() {
    const clock = $('#clock');
    if (clock) {
      const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
      const tick = () => { clock.textContent = fmt.format(new Date()); };
      tick(); setInterval(tick, 20000);
    }
    const toast = $('#toast');
    const showToast = (msg) => { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove('is-on'), 1800); };
    $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try { await navigator.clipboard.writeText(val); } catch (e) { /* clipboard blocked */ }
      btn.classList.add('is-copied'); setTimeout(() => btn.classList.remove('is-copied'), 1600);
      showToast(val + ' copied');
    }));
    if (reduceMotion) return;
    $$('.footer-circuit path').forEach(p => {
      const len = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.site-footer', start: 'top 85%' } });
    });
    gsap.from('.footer-main .row > *', { y: 50, opacity: 0, duration: 1, stagger: .1, scrollTrigger: { trigger: '.footer-main', start: 'top 88%' } });
  }

  /* =============================================
     BACK TO TOP — pull-cord plug
  ============================================= */
  function initPullCord() {
    const cord = $('#pullCord'), cable = $('#pullCable'), pct = $('#pullPct'), plug = cord && $('.pull-cord__plug', cord);
    if (!cord) return;
    let busy = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      cable.style.height = (30 + p * window.innerHeight * .42) + 'px';
      pct.textContent = Math.round(p * 100) + '%';
      cord.classList.toggle('is-visible', window.scrollY > window.innerHeight * .8 || busy);
    };
    window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();

    const sparks = () => {
      const r = plug.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.bottom - 6;
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('span'); s.className = 'spark'; s.style.left = cx + 'px'; s.style.top = cy + 'px';
        document.body.appendChild(s);
        const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
        gsap.to(s, { x: Math.cos(a) * d, y: Math.sin(a) * d + 30, opacity: 0, scale: .2, duration: .5 + Math.random() * .4, ease: 'power2.out', onComplete: () => s.remove() });
      }
    };
    const goTop = () => {
      if (busy) return; busy = true; sparks();
      gsap.timeline().to(plug, { y: 26, duration: .14, ease: 'power2.out' }).to(plug, { y: 0, duration: .6, ease: 'elastic.out(1.2, .35)' });
      setTimeout(() => scrollToY(0, 1.8, () => {
        // safety net: if anything is still out of place at the top, recalculate the pins once
        const hero = $('#hero');
        if (hero && Math.abs(hero.getBoundingClientRect().top) > 2) ScrollTrigger.refresh();
        busy = false; update();
      }), 120);
      setTimeout(() => { if (busy) { busy = false; resyncPins(); update(); } }, 2600);  // fallback
    };
    let startY = null, pulled = 0;
    cord.addEventListener('pointerdown', e => { startY = e.clientY; pulled = 0; cord.setPointerCapture(e.pointerId); });
    cord.addEventListener('pointermove', e => { if (startY === null) return; pulled = Math.max(0, Math.min(90, e.clientY - startY)); gsap.set(plug, { y: pulled * .8 }); });
    cord.addEventListener('pointerup', () => {
      if (startY === null) return; startY = null;
      if (pulled > 4) { gsap.to(plug, { y: 0, duration: .7, ease: 'elastic.out(1.2, .3)' }); if (pulled > 28) goTop(); }
      else goTop();
    });
    cord.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTop(); } });
  }

  /* =============================================
     ANCHORS
  ============================================= */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    const st = ScrollTrigger.getAll().find(s => s.trigger === t && s.pin);
    const offset = +(t.dataset.offset || 0);
    scrollToY(st ? st.start : t.getBoundingClientRect().top + window.scrollY - offset, 1.4);
  }));

  /* =============================================
     BOOT
  ============================================= */
  initHeader();
  initCursor();
  initMagnetic();
  initHero();
  initReveals();
  initAbout();
  initProducts();
  initCounters();
  initMarquee();
  initBlog();
  initStories();
  initFooter();
  initPullCord();
  initHeaderTheme();

  runPreloader().then(() => {
    window.__egReady = true;
    emit('eg:ready');
    heroIntro();
    ScrollTrigger.refresh();
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();