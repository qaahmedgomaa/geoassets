// CR-05 prototype (DC-13): draggable floating panels, "Hide / Show panels" toggle and "Reset layout".
// CSP: this is a separate self-hosted file; panels are moved with element.style.transform (CSSOM) only — no inline
// script, no style="" attribute, no setAttribute('style'). Positions are kept for the session only (sessionStorage).
// Dragging only from 1024 px (below that the panels are a bottom sheet). WCAG 2.5.7: every move can also be done with
// the arrow keys on the handle, and "Reset layout" puts all panels back without dragging.
(() => {
  const KEY = 'ga-proto-panels';
  const overlay = document.querySelector('.overlay');
  if (!overlay) return;
  const desk = window.matchMedia('(min-width: 1024px)');
  const panels = [...overlay.querySelectorAll('.float')];
  let pos = {};
  try { pos = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { pos = {}; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) { /* storage blocked: positions not kept */ } };
  const apply = (el, x, y) => { el.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''; };

  // keep the panel's box inside the map area (the overlay starts under the top bar)
  const clamp = (el, x, y) => {
    const [cx, cy] = pos[el.id] || [0, 0];
    const r = el.getBoundingClientRect(), o = overlay.getBoundingClientRect();
    const left = r.left - cx, top = r.top - cy; // place without the current move
    x = Math.min(Math.max(x, o.left - left), o.right - r.width - left);
    y = Math.min(Math.max(y, o.top - top), o.bottom - r.height - top);
    return [Math.round(x), Math.round(y)];
  };
  const move = (el, x, y) => {
    [x, y] = clamp(el, x, y);
    if (x || y) pos[el.id] = [x, y]; else delete pos[el.id];
    apply(el, x, y);
  };
  const reclampAll = () => panels.forEach((el) => { if (!desk.matches) { el.style.transform = ''; return; } const p = pos[el.id]; if (p) move(el, p[0], p[1]); });

  overlay.querySelectorAll('.drag-handle').forEach((h) => {
    const el = document.getElementById(h.dataset.drag);
    let start = null;
    h.addEventListener('pointerdown', (e) => {
      if (!desk.matches || e.button !== 0) return;
      e.preventDefault(); h.setPointerCapture(e.pointerId); h.focus();
      const [x, y] = pos[el.id] || [0, 0];
      start = { px: e.clientX, py: e.clientY, x, y }; el.classList.add('dragging');
    });
    h.addEventListener('pointermove', (e) => { if (start) move(el, start.x + e.clientX - start.px, start.y + e.clientY - start.py); });
    const end = () => { if (!start) return; start = null; el.classList.remove('dragging'); save(); };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); h.addEventListener('lostpointercapture', end);
    h.addEventListener('keydown', (e) => { // keyboard alternative: arrows move 16 px, Shift + arrows 64 px
      if (!desk.matches) return;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault(); const step = e.shiftKey ? 64 : 16; const [x, y] = pos[el.id] || [0, 0];
      move(el, x + d[0] * step, y + d[1] * step); save();
    });
  });

  // Reset layout: every panel back to its region
  document.getElementById('reset-layout')?.addEventListener('click', () => { pos = {}; panels.forEach((el) => apply(el, 0, 0)); save(); });

  // Hide / Show panels (aria-pressed = panels hidden)
  const toggle = document.getElementById('toggle-panels');
  toggle?.addEventListener('click', () => {
    const off = toggle.getAttribute('aria-pressed') !== 'true';
    overlay.classList.toggle('panels-off', off);
    toggle.setAttribute('aria-pressed', String(off));
    toggle.querySelector('span').textContent = off ? toggle.dataset.show : toggle.dataset.hide;
  });

  // a panel that grows (expand) or a smaller window must not push a moved panel out of the map area
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => reclampAll()); panels.forEach((el) => ro.observe(el)); }
  window.addEventListener('resize', reclampAll);
  desk.addEventListener('change', reclampAll);
  requestAnimationFrame(reclampAll);
})();
