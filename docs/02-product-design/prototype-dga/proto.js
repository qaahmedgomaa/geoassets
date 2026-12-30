// CR-05 prototype (DC-10): collapsible panels, user menu, phone menu, bottom-sheet tabs, item selection.
// No framework; the only script of the prototype. Keyboard: every control is a real button / link; Esc closes menus;
// sheet tabs follow the ARIA tabs pattern (arrow keys, Home / End).
document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // collapsible panels
  $$('[data-collapse]').forEach((b) => b.addEventListener('click', () => {
    const body = document.getElementById(b.getAttribute('aria-controls')); const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    // 200 ms ease-out (CSS animation); instant with prefers-reduced-motion
    const instant = reduce.matches;
    body.classList.remove('anim-in', 'anim-out');
    if (open) { body.hidden = false; if (!instant) { body.classList.add('anim-in'); body.addEventListener('animationend', () => body.classList.remove('anim-in'), { once: true }); } }
    else if (instant) body.hidden = true;
    else { body.classList.add('anim-out'); body.addEventListener('animationend', () => { body.classList.remove('anim-out'); body.hidden = true; }, { once: true }); }
    b.setAttribute('aria-label', b.dataset[open ? 'hide' : 'show']); b.title = b.getAttribute('aria-label');
    b.querySelector('span').textContent = open ? '−' : '+';
  }));
  // pop-up menus (user menu, phone menu)
  $$('[data-menu]').forEach((b) => {
    const pop = document.getElementById(b.getAttribute('aria-controls'));
    const set = (o) => { b.setAttribute('aria-expanded', String(o)); pop.hidden = !o; pop.classList.toggle('open', o); if (o) pop.querySelector('a, button')?.focus(); };
    b.addEventListener('click', () => set(pop.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { set(false); b.focus(); } });
    document.addEventListener('click', (e) => { if (!pop.hidden && !pop.contains(e.target) && !b.contains(e.target)) set(false); });
  });
  // bottom sheet tabs (phones)
  const tabs = $$('.sheet-tabs [role=tab]');
  const show = (t, focus) => {
    tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-active', on); });
    $('.sheet')?.classList.remove('min'); if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const rtl = document.dir === 'rtl'; let j = null;
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) j = (i + 1) % tabs.length;
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0; if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  const handle = $('.sheet-handle button');
  handle?.addEventListener('click', () => { const min = !$('.sheet').classList.contains('min'); $('.sheet').classList.toggle('min', min); handle.setAttribute('aria-expanded', String(!min)); });
  // select an asset in the list or on the map → details panel (static sample: the details show the first asset)
  $$('[data-asset]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); const id = a.dataset.asset;
    $$('.slist a').forEach((x) => x.setAttribute('aria-current', String(x.dataset.asset === id)));
    $$('.mk').forEach((x) => x.classList.toggle('sel', x.dataset.asset === id));
    const det = $('#p-details'); det.hidden = false;
    const tab = tabs.find((x) => x.getAttribute('aria-controls') === 'p-details'); if (tab && getComputedStyle(tab).display !== 'none') show(tab); else det.focus();
  }));
  // dialogs (C-32): Esc = Cancel / Stay (design 4.9); focus stays inside because the page behind is inert
  const cancel = $('.dim [data-cancel]');
  if (cancel) document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); cancel.click(); } });
  // toast (C-21): closes with its button or by itself after about 5 s (design 4.0)
  const host = $('#toast-host');
  if (host) { const close = () => host.remove(); $('.toast-close', host).addEventListener('click', close); setTimeout(close, 5000); }
});
