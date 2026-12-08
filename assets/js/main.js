// ICONICS - makieta, runda 5. GSAP + ScrollTrigger (animacje), Lenis (jedyny silnik płynnego przewijania).
// Zasada: bez JS, bez GSAP albo przy ograniczonym ruchu treść jest od razu widoczna.

import { runLoader } from './loader.js?v=1';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
const motion = !reduced && gsap && ScrollTrigger;
let lenis = null;

/* Płynne przewijanie i kotwice */
function initScroll() {
  const hdrH = () => document.querySelector('[data-hdr]').offsetHeight;
  if (motion && Lenis) {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : document.querySelector(id);
    if (!el || id === '#') return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: id === '#top' ? 0 : -hdrH() + 1 });
    else window.scrollTo({ top: id === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY - hdrH() + 1, behavior: reduced ? 'auto' : 'smooth' });
    if (el !== document.body) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });
}

/* Nagłówek: przezroczysty nad hero, jasny dalej, chowa się przy przewijaniu w dół */
function initHeader() {
  const hdr = document.querySelector('[data-hdr]');
  const hero = document.querySelector('[data-hero]');
  const bar = document.querySelector('.mbar');
  let last = window.scrollY;
  let nearEnd = false;
  const ends = new Set();
  const io = new IntersectionObserver((list) => {
    list.forEach((e) => (e.isIntersecting ? ends.add(e.target) : ends.delete(e.target)));
    nearEnd = ends.size > 0;
    onScroll();
  });
  document.querySelectorAll('.form, .ftr').forEach((n) => io.observe(n));
  const onScroll = () => {
    const y = window.scrollY;
    const open = document.body.classList.contains('is-drawer');
    const past = y > hero.offsetHeight - hdr.offsetHeight;
    hdr.classList.toggle('is-solid', past && !open);
    if (!open && past && y > last + 4) hdr.classList.add('is-hidden');
    else if (y < last - 4 || !past) hdr.classList.remove('is-hidden');
    bar?.classList.toggle('is-on', y > hero.offsetHeight * 0.8 && !nearEnd);
    last = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initDrawer() {
  const btn = document.querySelector('[data-burger]');
  const drawer = document.querySelector('[data-drawer]');
  const set = (open) => {
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    document.body.classList.toggle('is-drawer', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { lenis?.stop(); drawer.querySelector('a')?.focus(); } else lenis?.start();
    window.dispatchEvent(new Event('scroll'));
  };
  btn.addEventListener('click', () => set(drawer.hidden));
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { set(false); btn.focus(); } });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => { if (e.matches && !drawer.hidden) set(false); });
}

function initFaq() {
  document.querySelectorAll('[data-faq] details').forEach((d) => {
    const body = d.querySelector('.faq__a');
    d.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault();
      if (reduced) { d.open = !d.open; d.classList.toggle('is-open', d.open); return; }
      if (!d.open) {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      } else {
        d.classList.remove('is-open');
        body.addEventListener('transitionend', () => { if (!d.classList.contains('is-open')) d.open = false; }, { once: true });
      }
      setTimeout(() => ScrollTrigger?.refresh(), 500);
    });
  });
}

function initForm() {
  const form = document.querySelector('[data-form]');
  const err = form.querySelector('[data-err]');
  const check = () => {
    let first = null;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = !f.value.trim();
      f.closest('.field').classList.toggle('is-bad', bad);
      f.setAttribute('aria-invalid', String(bad));
      if (bad && !first) first = f;
    });
    first?.focus();
    return !first;
  };
  form.addEventListener('input', (e) => {
    const field = e.target.closest('.field');
    if (field?.classList.contains('is-bad') && e.target.value.trim()) {
      field.classList.remove('is-bad');
      e.target.setAttribute('aria-invalid', 'false');
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = check();
    err.hidden = ok;
    if (!ok) return;
    form.querySelector('[data-fields]').hidden = true;
    const done = form.querySelector('[data-done]');
    done.hidden = false;
    done.focus();
  });
}

/* Dzieli nagłówek na słowa. Pełny tekst zostaje w aria-label, słowa są ukryte przed czytnikami. */
function splitWords(el) {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.setAttribute('aria-hidden', 'true');
          const i = document.createElement('span');
          i.textContent = part;
          w.append(i);
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return el.querySelectorAll('.w > span');
}

function initMotion() {
  if (!motion) return;

  // Hero: panele odsłaniają się od dołu, potem słowa i reszta
  const panes = gsap.utils.toArray('.hero__pane');
  const heroWords = splitWords(document.querySelector('.hero__h'));
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  intro
    .from(panes, { clipPath: 'inset(100% 0 0 0)', duration: 1.6, stagger: 0.14 })
    .from(panes.map((p) => p.querySelector('img')), { scale: 1.25, duration: 2.2, stagger: 0.14 }, 0)
    .from(heroWords, { yPercent: 110, duration: 1.2, stagger: 0.07 }, 0.5)
    .from('[data-hero] [data-fade]', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.9);

  runLoader({ gsap, lenis, done: () => intro.play() });

  // Hero przy przewijaniu: obrazy delikatnie się przybliżają, treść odjeżdża
  gsap.to('.hero__pane img', { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__in', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'center center', end: 'bottom top', scrub: true } });

  // Nagłówki sekcji: słowo po słowie
  document.querySelectorAll('main [data-split]:not(.hero__h)').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  // Tekst, wiersze i kafle: wejście od dołu
  const groups = ['.lead', '.sec-head p', '.facts > div', '.tile', '.mosaic > li', '.steps li', '.price', '.safe > div', '.partners a', '.faq details', '.faq__side > p', '.contact__list li'];
  groups.forEach((sel) => {
    gsap.utils.toArray(sel).forEach((el, i) => {
      gsap.from(el, { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', delay: (i % 4) * 0.07, scrollTrigger: { trigger: el, start: 'top 92%' } });
    });
  });

  // Zdjęcia w sekcjach dzielonych: odsłonięcie kurtyną + lekka paralaksa
  gsap.utils.toArray('[data-parallax]').forEach((fig) => {
    const img = fig.querySelector('img');
    gsap.from(fig, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 85%' } });
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.form', { y: 48, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.form', start: 'top 88%' } });
  gsap.from('.ftr__logo', { yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ftr__logo', start: 'top 95%' } });
}

initScroll();
initHeader();
initDrawer();
initFaq();
initForm();
initMotion();
