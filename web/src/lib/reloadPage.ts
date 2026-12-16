// Reloads the current page (same URL). A module of its own so tests can replace it (BUG-12).
export function reloadPage() {
  window.location.reload();
}
