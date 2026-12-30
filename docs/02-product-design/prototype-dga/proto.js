// CR-05 prototype round 3 (D-127): docked panel collapse, status filter on the dashboard map, user menu, phone menu,
// bottom-sheet tabs and handle, dialogs (Esc), toast. No framework; the only script of the prototype; no inline style
// (classes and ARIA attributes only). Keyboard: every control is a real button / link; Esc closes menus; sheet tabs
// follow the ARIA tabs pattern (arrow keys, Home / End). Motion respects prefers-reduced-motion (CSS, tokens.css).
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dock = $('.dock');
  // docked panel: collapse / expand from the footer button (aria-expanded; animated in CSS, instant with reduced motion)
  const toggle = $('.dock-toggle');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open)); dock.classList.toggle('collapsed', !open);
  });
  // a scrolling panel area can be reached and scrolled with the keyboard (WCAG 2.1.1)
  $$('.dock-body, .dock.wide .s-list').forEach((a) => { if (a.scrollHeight > a.clientHeight + 1 && !a.hasAttribute('tabindex')) a.tabIndex = 0; });
  // dashboard: a status row filters the map by that status (the existing status filter, DC-15); again = all statuses
  const stage = $('.stage'), live = $('#map-live');
  $$('.srow').forEach((row) => row.addEventListener('click', () => {
    const on = row.getAttribute('aria-pressed') !== 'true';
    $$('.srow').forEach((r) => r.setAttribute('aria-pressed', String(r === row && on)));
    if (on) stage.dataset.filter = row.dataset.filter; else delete stage.dataset.filter;
    if (live) live.textContent = on ? live.dataset.one.replace('{s}', row.dataset.label) : live.dataset.all;
  }));
  // pop-up menus (user menu, phone menu)
  $$('[data-menu]').forEach((b) => {
    const pop = document.getElementById(b.getAttribute('aria-controls'));
    const set = (o) => { b.setAttribute('aria-expanded', String(o)); pop.hidden = !o; pop.classList.toggle('open', o); if (o) pop.querySelector('a, button')?.focus(); };
    b.addEventListener('click', () => set(pop.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { set(false); b.focus(); } });
    document.addEventListener('click', (e) => { if (!pop.hidden && !pop.contains(e.target) && !b.contains(e.target)) set(false); });
  });
  // bottom sheet (< 1024 px): tabs and the handle (shrink / expand)
  const tabs = $$('.dock-tabs [role=tab]');
  const show = (t, focus) => {
    tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-active', on); });
    dock.classList.remove('min'); $('.dock-grip button')?.setAttribute('aria-expanded', 'true'); if (focus) t.focus();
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
  const grip = $('.dock-grip button');
  grip?.addEventListener('click', () => { const min = !dock.classList.contains('min'); dock.classList.toggle('min', min); grip.setAttribute('aria-expanded', String(!min)); });
  // dialogs (C-32): Esc = Cancel / Stay (design 4.9); focus stays inside because the page behind is inert
  const cancel = $('.dim [data-cancel]');
  if (cancel) document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); cancel.click(); } });
  // toast (C-21): closes with its button or by itself after about 5 s (design 4.0)
  const host = $('#toast-host');
  if (host) { const close = () => { host.remove(); document.body.classList.remove('has-toast'); }; $('.toast-close', host).addEventListener('click', close); setTimeout(close, 5000); }
});
