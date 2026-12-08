// ICONICS - 5 wariantów loadera pod markę. Wybór: ?loader=1..5 (0 wyłącza). Bez parametru: DEFAULT, raz na sesję.
// Loader dokłada tylko JS, więc bez JS i przy ograniczonym ruchu go nie ma. Ukryty przed czytnikami (aria-hidden).

export const DEFAULT = 3;
const LOGO = 'assets/img/logo.png';

const html = {
  1: `<div class="ld__half ld__half--top"></div><div class="ld__half ld__half--bot"></div>
      <div class="ld__c"><img src="${LOGO}" alt="" width="877" height="267"><span class="ld__line"></span></div>`,
  2: `<img class="ld__corner" src="${LOGO}" alt="" width="877" height="267"><span class="ld__num">0</span><span class="ld__bar"></span>`,
  3: `<span class="ld__col"></span><span class="ld__col"></span><span class="ld__col"></span>
      <div class="ld__c"><img src="${LOGO}" alt="" width="877" height="267"></div>`,
  4: `<p class="ld__slogan"><span class="w"><span>Twój</span></span> <span class="w"><span>spokój</span></span> <em><span class="w"><span>pod</span></span> <span class="w"><span>klucz.</span></span></em></p>`,
  5: `<div class="ld__door ld__door--l"></div><div class="ld__door ld__door--r"></div>
      <div class="ld__frame"><i class="ld__t"></i><i class="ld__r"></i><i class="ld__b"></i><i class="ld__l"></i><img src="${LOGO}" alt="" width="877" height="267"></div>`,
};

const variants = {
  // 1. Kurtyna: logo, brązowa linia, ekran rozchodzi się w pionie
  1(tl, el, done) {
    tl.from(el.querySelector('img'), { opacity: 0, y: 12, duration: 0.7, ease: 'power3.out' })
      .from(el.querySelector('.ld__line'), { scaleX: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.3')
      .to(el.querySelector('.ld__c'), { opacity: 0, duration: 0.3 })
      .add(done)
      .to(el.querySelector('.ld__half--top'), { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .to(el.querySelector('.ld__half--bot'), { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
  },
  // 2. Licznik: kursywa 0-100 i linia postępu, potem ekran odjeżdża w górę
  2(tl, el, done) {
    const num = el.querySelector('.ld__num');
    const o = { v: 0 };
    tl.from(el.querySelector('.ld__corner'), { opacity: 0, duration: 0.5 })
      .to(o, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); } }, 0)
      .from(el.querySelector('.ld__bar'), { scaleX: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
      .add(done)
      .to(el, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<');
  },
  // 3. Tryptyk: logo, potem trzy kolumny unoszą się jak panele zdjęć w hero
  3(tl, el, done) {
    tl.from(el.querySelector('img'), { opacity: 0, scale: 0.96, duration: 0.7, ease: 'power3.out' })
      .to(el.querySelector('img'), { opacity: 0, duration: 0.35 }, '+=0.35')
      .add(done)
      .to(el.querySelectorAll('.ld__col'), { yPercent: -100, duration: 1.1, stagger: 0.12, ease: 'expo.inOut' }, '<');
  },
  // 4. Hasło: „Twój spokój pod klucz.” słowo po słowie, potem kurtyna w górę
  4(tl, el, done) {
    const words = el.querySelectorAll('.w > span');
    tl.from(words, { yPercent: 110, duration: 0.9, stagger: 0.09, ease: 'expo.out' })
      .to(words, { yPercent: -110, duration: 0.6, stagger: 0.05, ease: 'power3.in' }, '+=0.35')
      .add(done)
      .fromTo(el, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, '-=0.15');
  },
  // 5. Rama: brązowa rama rysuje się wokół logo jak futryna, drzwi rozsuwają się na boki
  5(tl, el, done) {
    const q = (s) => el.querySelector(s);
    tl.from(q('.ld__t'), { scaleX: 0, duration: 0.35, ease: 'power2.in' })
      .from(q('.ld__r'), { scaleY: 0, duration: 0.3, ease: 'none' })
      .from(q('.ld__b'), { scaleX: 0, duration: 0.35, ease: 'none' })
      .from(q('.ld__l'), { scaleY: 0, duration: 0.3, ease: 'power2.out' })
      .from(q('.ld__frame img'), { opacity: 0, duration: 0.6 }, 0.4)
      .to(q('.ld__frame'), { opacity: 0, scale: 1.06, duration: 0.4 }, '+=0.25')
      .add(done)
      .to(q('.ld__door--l'), { xPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .to(q('.ld__door--r'), { xPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
  },
};

export function runLoader({ gsap, lenis, done }) {
  const param = new URLSearchParams(location.search).get('loader');
  const v = param === null ? DEFAULT : Number(param);
  if (!variants[v]) { done(); return; }
  if (param === null) {
    if (sessionStorage.getItem('ic-loader')) { done(); return; }
    sessionStorage.setItem('ic-loader', '1');
  }
  const el = document.createElement('div');
  el.className = `ld ld--${v}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = html[v];
  document.body.append(el);
  lenis?.stop();
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const tl = gsap.timeline({ onComplete: () => { el.remove(); lenis?.start(); } });
    variants[v](tl, el, done);
  };
  document.fonts?.ready.then(start);
  setTimeout(start, 600);
}
