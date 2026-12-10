// Optional balance grant. It only acts when the page is opened with
// ?cash=<amount>; every normal launch ignores it.
(function () {
  const params = new URLSearchParams(location.search);
  if (!params.has('cash')) return;
  const amount = Math.floor(Number(params.get('cash')));
  if (!Number.isFinite(amount) || amount <= 0) return;

  let frames = 0;
  (function wait() {
    const game = window.__game;
    if (!game || !game.profile || !game.economy) {
      if (frames++ < 3600) requestAnimationFrame(wait);
      return;
    }
    game.economy.cash = Math.min(1e12, amount);
    game.profile.cash = game.economy.cash;
    if (typeof game._autoSave === 'function') game._autoSave();
    const url = new URL(location.href);
    url.searchParams.delete('cash');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    console.info('[cash] balance set to', game.economy.cash);
  })();
})();
