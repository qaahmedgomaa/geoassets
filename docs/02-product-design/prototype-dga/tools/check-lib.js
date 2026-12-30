// Shared by capture.js and review-check.js (round 3, D-127).
// Views: app screens (kind 'map') at 1440 x 900, 1366 x 660, 960 x 900, 375 x 812; login at 1440 x 900, 1366 x 660,
// 375 x 812; prototype pages (index, logo sheet) at 1440 x 900 and 375 x 812 (they scroll; full-page shots).
const VIEWS = {
  map: [[1440, 900], [1366, 660], [960, 900], [375, 812]],
  login: [[1440, 900], [1366, 660], [375, 812]],
  page: [[1440, 900], [375, 812]],
};
const viewName = (w, h) => (w === 1366 ? '1366x660' : String(w));
// Runs in the page. Returns { overlaps, pageScroll, clipped }:
//  overlaps   — any two of: top bar, docked panel / sheet, map popup, map message, map controls, attribution, toast,
//               review banner (each must be visible to count);
//  pageScroll — the document is taller or wider than the window (app screens must fill it exactly);
//  clipped    — the panel or the login card ends outside the window.
function layoutCheck() {
  const vis = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const parts = [['top bar', '.nav'], ['panel', '.dock'], ['map popup', '.map-popup'], ['map message', '.map-msg'], ['map controls', '.map-controls'],
    ['attribution', '.attribution'], ['toast', '#toast-host .toast'], ['review banner', '.rv-banner'], ['login card', '.login-card']]
    .map(([n, s]) => [n, document.querySelector(s)]).filter(([, e]) => vis(e)).map(([n, e]) => [n, e.getBoundingClientRect()]);
  const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
  const overlaps = [];
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) if (hit(parts[i][1], parts[j][1])) overlaps.push(`${parts[i][0]} x ${parts[j][0]}`);
  const de = document.documentElement;
  const pageScroll = de.scrollHeight > innerHeight + 0.5 || de.scrollWidth > innerWidth + 0.5;
  const clipped = parts.filter(([n, r]) => (n === 'panel' || n === 'login card') && (r.bottom > innerHeight + 0.5 || r.top < -0.5)).map(([n]) => n);
  return { overlaps, pageScroll, clipped };
}
module.exports = { VIEWS, viewName, layoutCheck };
