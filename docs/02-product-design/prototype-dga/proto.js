// CR-05 DGA prototype: opens / closes the side drawer below 1024 px (DR-29: focus to Close, Esc closes, focus back)
// and the filter panel (DR-35).
// No framework; the only script of the prototype.
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.menu-btn'), side = document.querySelector('.side'), dim = document.querySelector('.backdrop');
  const close = document.querySelector('.drawer-close button');
  const ft = document.querySelector('.filters-toggle'), fl = document.querySelector('.filters');
  if (ft && fl) ft.addEventListener('click', () => { const o = !fl.classList.contains('open'); fl.classList.toggle('open', o); ft.setAttribute('aria-expanded', String(o)); });
  if (!menu || !side) return;
  const set = (open) => { side.classList.toggle('open', open); dim.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); (open ? close : menu).focus(); };
  menu.addEventListener('click', () => set(true));
  close.addEventListener('click', () => set(false));
  dim.addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('open')) set(false); });
});
