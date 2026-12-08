// Strona porównania loaderów: skaluje podgląd 1440x900 do ramki i pozwala odtworzyć loader ponownie.
const items = [...document.querySelectorAll('.lp__item')];
const fit = () => items.forEach((it) => {
  const frame = it.querySelector('.lp__frame');
  it.querySelector('iframe').style.transform = `scale(${frame.clientWidth / 1440})`;
});
const play = (it) => { it.querySelector('iframe').src = `index.html?loader=${it.dataset.v}&t=${Date.now()}`; };
items.forEach((it) => {
  it.querySelector('[data-replay]').addEventListener('click', () => play(it));
  play(it);
});
fit();
window.addEventListener('resize', fit);
