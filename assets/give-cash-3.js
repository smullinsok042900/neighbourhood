// Balance grant. A ?cash=<amount> or #cash=<amount> link sets that amount.
// With no link, the game grants $1,000,000,000 once on this device, then never
// again. Every later launch ignores it.
(function () {
  const TARGET = 1000000000;
  const FLAG = 'neighbourhood-cash-grant-1';

  const rawQuery = new URLSearchParams(location.search).get('cash');
  const rawHash = new URLSearchParams(location.hash.replace(/^#/, '')).get('cash');
  const raw = rawQuery !== null ? rawQuery : rawHash;

  let target = null;
  if (raw !== null) {
    const n = Math.floor(Number(raw));
    if (Number.isFinite(n) && n > 0) target = Math.min(1e12, n);
  }
  const granted = (() => {
    try { return localStorage.getItem(FLAG) === '1'; } catch { return false; }
  })();
  if (target === null) {
    if (granted) return;
    target = TARGET;
  }

  // Wait until boot has finished, then set the balance and save it.
  const apply = () => {
    const game = window.__game;
    if (!game || !game.profile || !game.economy || !game._booted) return false;
    game.economy.cash = target;
    game.profile.cash = target;
    if (typeof game._autoSave === 'function') game._autoSave();
    return true;
  };

  let frames = 0;
  (function wait() {
    if (apply()) {
      try { localStorage.setItem(FLAG, '1'); } catch {}
      // Confirm twice more in case the boot writes the old balance after us.
      setTimeout(apply, 1200);
      setTimeout(apply, 3500);
      const url = new URL(location.href);
      url.searchParams.delete('cash');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      console.info('[cash] balance set to', target);
      return;
    }
    if (frames++ < 7200) requestAnimationFrame(wait);
  })();
})();
