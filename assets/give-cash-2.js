// Optional balance grant, used only when the page is opened with
// ?cash=<amount> (or #cash=<amount>). Every normal launch ignores it.
(function () {
  const fromQuery = new URLSearchParams(location.search).get('cash');
  const fromHash = new URLSearchParams(location.hash.replace(/^#/, '')).get('cash');
  const raw = fromQuery !== null ? fromQuery : fromHash;
  if (raw === null) return;
  const amount = Math.floor(Number(raw));
  if (!Number.isFinite(amount) || amount <= 0) return;
  const target = Math.min(1e12, amount);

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
