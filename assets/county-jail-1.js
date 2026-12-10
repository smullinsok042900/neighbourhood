/* County Jail — arrest, booking and cell time.
 *
 * The published build ended a police chase with "Busted — fine paid": a fine,
 * a teleport to spawn, no custody. This module puts the cell back. It hooks the
 * game's own busted path, freezes the world, runs booking and a sentence clock,
 * and returns the player to the street on release.
 *
 * It changes nothing in the bundle. It only calls the public game object
 * (window.__game): economy, wanted, world spawn, ui.toast and pause/resume.
 */
(function () {
  'use strict';
  if (window.__countyJail) return;

  var SAVE_KEY = 'neighbourhood-jail-1';
  var STARS_SENTENCE_MS = 25000; // one star = 25 s of real custody
  var BOND_PER_STAR = 400;
  var BROKER = 1.2; // a bondsman costs more than the set bond
  var WORK_PAY = 85;
  var WORK_MS = 12000;
  var SLEEP_MS = 20000;

  var root = null;
  var game = null;
  var jailed = false;
  var custody = null;
  var ticker = null;
  var clockTimer = null;
  var cellLogTimer = 0;

  var CHARGES = [
    'Reckless driving',
    'Evading a police officer',
    'Assault',
    'Grand theft auto',
    'Aggravated assault',
  ];

  var FLAVOUR = [
    'You pace three steps to the bars and back.',
    'The tier lights buzz. Someone down the block coughs and stops.',
    'A trustee rolls a cart past your cell without looking in.',
    'You count the bars again. Eleven.',
    'The clock on the wall is four minutes fast. It always is.',
    'Rain ticks on the roof vent above your bunk.',
  ];

  var css = [
    '.nbj-root{position:fixed;inset:0;z-index:2147483000;display:none;overflow:hidden;background:#05070a;color:#e9edf2;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}',
    '.nbj-root.nbj-on{display:block}',
    '.nbj-bg{position:absolute;inset:0;background:radial-gradient(85% 60% at 74% 4%,rgba(176,198,224,.16),rgba(12,16,21,0) 62%),linear-gradient(180deg,#131820 0%,#0d1117 52%,#080b0f 100%)}',
    '.nbj-wall{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.022) 0 2px,rgba(0,0,0,0) 2px 96px),repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 2px,rgba(0,0,0,0) 2px 148px)}',
    '.nbj-gate{position:absolute;left:-6%;right:-6%;top:18%;height:62%;opacity:.75;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(160,180,204,.34) 0 7px,rgba(0,0,0,0) 7px 56px);-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,0),#000 16%,#000 84%,rgba(0,0,0,0));mask-image:linear-gradient(180deg,rgba(0,0,0,0),#000 16%,#000 84%,rgba(0,0,0,0))}',
    '.nbj-gate:before,.nbj-gate:after{content:"";position:absolute;left:0;right:0;height:7px;background:linear-gradient(90deg,rgba(160,180,204,.1),rgba(178,198,222,.5),rgba(160,180,204,.1))}',
    '.nbj-gate:before{top:9%}',
    '.nbj-gate:after{bottom:7%}',
    '.nbj-floor{position:absolute;left:0;right:0;bottom:0;height:26%;background:linear-gradient(180deg,rgba(8,11,15,0),rgba(5,7,10,.92))}',
    '.nbj-vign{position:absolute;inset:0;background:radial-gradient(115% 85% at 50% 38%,rgba(4,6,9,.2) 0%,rgba(4,6,9,.72) 58%,rgba(2,3,5,.96) 100%)}',
    '.nbj-grain{position:absolute;inset:0;opacity:.35;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none}',
    '.nbj-stage{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))}',
    '.nbj-screen{display:none;width:100%;max-width:480px;animation:nbj-in .45s ease both}',
    '.nbj-screen.nbj-active{display:block}',
    '@keyframes nbj-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '.nbj-kicker{font-size:10px;letter-spacing:.28em;text-transform:uppercase;color:#a8b6c6;margin:0 0 10px}',
    '.nbj-card{position:relative;border:1px solid rgba(168,182,198,.28);background:linear-gradient(180deg,rgba(10,14,20,.9),rgba(6,9,13,.96));border-radius:14px;padding:18px 16px;box-shadow:0 24px 60px rgba(0,0,0,.6)}',
    '.nbj-card:before{content:"";position:absolute;left:0;right:0;top:0;height:2px;border-radius:14px 14px 0 0;background:linear-gradient(90deg,transparent,#c9a227,transparent)}',
    '.nbj-title{margin:0;font-size:clamp(26px,8vw,38px);line-height:1.02;font-weight:800;letter-spacing:.02em}',
    '.nbj-sub{margin:8px 0 0;font-size:13px;line-height:1.5;color:#b9c6d4}',
    '.nbj-bars{display:flex;gap:5px;margin-top:14px}',
    '.nbj-bars i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.16)}',
    '.nbj-bars i.on{background:#e05252;box-shadow:0 0 8px rgba(224,82,82,.8)}',
    '.nbj-row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed rgba(168,182,198,.18);font-size:13px}',
    '.nbj-row:last-of-type{border-bottom:0}',
    '.nbj-row b{font-weight:700;color:#f2f6fa}',
    '.nbj-label{color:#9dafc1}',
    '.nbj-note{margin:12px 0 0;font-size:11px;line-height:1.5;color:#8fa0b2}',
    '.nbj-btn{display:block;width:100%;margin-top:10px;padding:15px 16px;border-radius:11px;border:1px solid rgba(201,162,39,.55);background:linear-gradient(180deg,#c9a227,#9c7c15);color:#14100a;font:inherit;font-size:15px;font-weight:800;letter-spacing:.02em;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.nbj-btn:active{transform:translateY(1px)}',
    '.nbj-btn.ghost{background:rgba(255,255,255,.04);color:#dfe7ef;border-color:rgba(168,182,198,.35);font-weight:600}',
    '.nbj-btn:disabled{opacity:.42}',
    '.nbj-mug{display:flex;gap:14px;align-items:center;padding:12px;border:1px solid rgba(168,182,198,.22);border-radius:10px;background:rgba(255,255,255,.02)}',
    '.nbj-mug svg{flex:0 0 auto;width:60px;height:74px;border-radius:6px;background:#121a22}',
    '.nbj-mug .nbj-id{font-size:10px;letter-spacing:.18em;color:#9dafc1;text-transform:uppercase}',
    '.nbj-mug .nbj-name{font-size:17px;font-weight:700;margin:2px 0 3px}',
    '.nbj-mug .nbj-meta{font-size:11px;color:#93a4b6}',
    '.nbj-flash{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(60,110,255,.5),rgba(255,40,40,.35) 70%)}',
    '.nbj-flash.on{animation:nbj-siren 1.1s linear infinite}',
    '@keyframes nbj-siren{0%{opacity:.05}25%{opacity:.55}50%{opacity:.1}75%{opacity:.5}100%{opacity:.05}}',
    '.nbj-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}',
    '.nbj-cell{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#9dafc1}',
    '.nbj-clock{font-variant-numeric:tabular-nums;font-size:12px;color:#cbd6e2}',
    '.nbj-progress{height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin:12px 0 8px}',
    '.nbj-progress i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#c9a227,#e8c96a);transition:width .3s linear}',
    '.nbj-remain{display:flex;justify-content:space-between;font-size:12px;color:#a9b9c9;font-variant-numeric:tabular-nums}',
    '.nbj-remain b{color:#f3f7fb;font-size:13px}',
    '.nbj-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}',
    '.nbj-act{border:1px solid rgba(168,182,198,.28);background:rgba(255,255,255,.035);border-radius:10px;padding:12px 10px;color:#e6edf4;font:inherit;font-size:12px;line-height:1.35;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.nbj-act b{display:block;font-size:13px;margin-bottom:2px}',
    '.nbj-act span{color:#93a4b6;font-size:11px}',
    '.nbj-act:active{background:rgba(201,162,39,.16)}',
    '.nbj-log{margin:12px 0 0;min-height:34px;font-size:12px;line-height:1.45;color:#c8d4e0;border-left:2px solid rgba(201,162,39,.55);padding-left:10px}',
    '.nbj-release .nbj-title{color:#e8c96a}',
    '.nbj-hide{visibility:hidden!important}',
  ].join('');

  function money(n) {
    var v = Math.max(0, Math.round(Number(n) || 0));
    return '$' + v.toLocaleString('en-US');
  }

  function clock(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(t / 60);
    var s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function inject() {
    var style = document.createElement('style');
    style.id = 'nbj-style';
    style.textContent = css;
    document.head.appendChild(style);

    root = document.createElement('div');
    root.id = 'nbj-root';
    root.className = 'nbj-root';
    root.innerHTML =
      '<div class="nbj-bg"></div>' +
      '<div class="nbj-wall"></div>' +
      '<div class="nbj-gate"></div>' +
      '<div class="nbj-floor"></div>' +
      '<div class="nbj-vign"></div>' +
      '<div class="nbj-grain"></div>' +
      '<div class="nbj-flash" id="nbjFlash"></div>' +
      '<div class="nbj-stage">' +
      // --- arrest
      '<section class="nbj-screen" data-s="arrest">' +
      '<div class="nbj-card">' +
      '<p class="nbj-kicker">Choctaw County Sheriff\u2019s Office</p>' +
      '<h2 class="nbj-title">BUSTED</h2>' +
      '<p class="nbj-sub" id="nbjArrestLine">You are under arrest. Hands on the car.</p>' +
      '<div class="nbj-bars" id="nbjArrestStars"></div>' +
      '<p class="nbj-note">You have the right to remain silent. Anything you say can be used against you.</p>' +
      '<button class="nbj-btn" id="nbjArrestNext">Continue</button>' +
      '</div></section>' +
      // --- booking
      '<section class="nbj-screen" data-s="booking">' +
      '<div class="nbj-card">' +
      '<p class="nbj-kicker">County Jail \u00b7 Booking</p>' +
      '<div class="nbj-mug">' +
      '<svg viewBox="0 0 60 74" aria-hidden="true"><rect width="60" height="74" fill="#121a22"/><circle cx="30" cy="27" r="13" fill="#33414f"/><path d="M8 74c0-14 10-22 22-22s22 8 22 22z" fill="#33414f"/></svg>' +
      '<div><div class="nbj-id">Inmate 4471-B</div><div class="nbj-name">Driver</div>' +
      '<div class="nbj-meta" id="nbjMugMeta">Choctaw County \u00b7 booked tonight</div></div>' +
      '</div>' +
      '<div id="nbjChargeList" style="margin-top:14px"></div>' +
      '<div class="nbj-row"><span class="nbj-label">Court costs</span><b id="nbjFine">$0</b></div>' +
      '<div class="nbj-row"><span class="nbj-label">Set bond</span><b id="nbjBond">$0</b></div>' +
      '<div class="nbj-row"><span class="nbj-label">Sentence</span><b id="nbjSentence">0:00</b></div>' +
      '<button class="nbj-btn" id="nbjPayBond">Pay bond</button>' +
      '<button class="nbj-btn ghost" id="nbjServe">Serve the sentence</button>' +
      '<p class="nbj-note">The sentence runs in real time. Reloading the page does not shorten it.</p>' +
      '</div></section>' +
      // --- cell
      '<section class="nbj-screen" data-s="cell">' +
      '<div class="nbj-card">' +
      '<div class="nbj-head"><span class="nbj-cell" id="nbjCellName">Cell 14 \u00b7 County Jail</span><span class="nbj-clock" id="nbjCellClock">21:40</span></div>' +
      '<div class="nbj-progress"><i id="nbjBar"></i></div>' +
      '<div class="nbj-remain"><span>Time remaining</span><b id="nbjRemain">0:00</b></div>' +
      '<div class="nbj-actions">' +
      '<button class="nbj-act" data-act="bunk"><b>Bunk</b><span>Sleep off 20 s</span></button>' +
      '<button class="nbj-act" data-act="work"><b>Work detail</b><span>' + money(WORK_PAY) + ' and 12 s off</span></button>' +
      '<button class="nbj-act" data-act="phone"><b>Phone</b><span>Call a bondsman</span></button>' +
      '<button class="nbj-act" data-act="pace"><b>Pace the cell</b><span>Think it over</span></button>' +
      '</div>' +
      '<p class="nbj-log" id="nbjLog">The door closes. The lock throws with a heavy clack.</p>' +
      '</div></section>' +
      // --- release
      '<section class="nbj-screen nbj-release" data-s="release">' +
      '<div class="nbj-card">' +
      '<p class="nbj-kicker">County Jail \u00b7 Release</p>' +
      '<h2 class="nbj-title">RELEASED</h2>' +
      '<p class="nbj-sub" id="nbjReleaseLine">Your time is served.</p>' +
      '<div id="nbjReleaseRows" style="margin-top:12px"></div>' +
      '<button class="nbj-btn" id="nbjOut">Step outside</button>' +
      '<p class="nbj-note">Your garage, cash and character are untouched.</p>' +
      '</div></section>' +
      '</div>';

    document.body.appendChild(root);

    root.querySelector('#nbjArrestNext').addEventListener('click', toBooking);
    root.querySelector('#nbjPayBond').addEventListener('click', payBond);
    root.querySelector('#nbjServe').addEventListener('click', serveSentence);
    root.querySelector('#nbjOut').addEventListener('click', leaveJail);
    root.querySelectorAll('.nbj-act').forEach(function (b) {
      b.addEventListener('click', function () { act(b.getAttribute('data-act')); });
    });
  }

  function show(name) {
    root.querySelectorAll('.nbj-screen').forEach(function (s) {
      s.classList.toggle('nbj-active', s.getAttribute('data-s') === name);
    });
  }

  function stars(n) {
    var html = '';
    for (var i = 0; i < 5; i++) html += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return html;
  }

  function hud(showHud) {
    var ui = document.getElementById('ui');
    if (ui) ui.classList.toggle('nbj-hide', !showHud);
  }

  function readSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeSave(data) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  function stopTimers() {
    if (ticker) { clearInterval(ticker); ticker = null; }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  }

  // ------------------------------------------------------------------ arrest
  function beginArrest(starsNow, line) {
    if (jailed || !game) return;
    jailed = true;
    var n = Math.max(1, Math.min(5, Math.round(starsNow || 1)));

    // End the pursuit exactly as the old handler did, but keep the player here.
    game.wanted = 0;
    game.wantedCooldown = 45;
    if (game.traffic && game.traffic.police) {
      for (var i = 0; i < game.traffic.police.length; i++) {
        var p = game.traffic.police[i];
        try {
          if (p && p.model) {
            if (p.model.group && game.traffic.group) game.traffic.group.remove(p.model.group);
            if (p.model.dispose) p.model.dispose();
          }
        } catch (e) {}
      }
      game.traffic.police.length = 0;
    }
    if (game.mode === 'driving' && game.exitVehicle) {
      try { game.exitVehicle(); } catch (e) {}
    }
    try { game.pause(); } catch (e) {}

    hud(false);
    root.classList.add('nbj-on');
    root.querySelector('#nbjFlash').classList.add('on');
    root.querySelector('#nbjArrestLine').textContent = line || 'You are under arrest. Hands on the car.';
    root.querySelector('#nbjArrestStars').innerHTML = stars(n);
    show('arrest');

    custody = {
      stars: n,
      bond: BOND_PER_STAR * n,
      sentenceMs: STARS_SENTENCE_MS * n,
      fine: 0,
      until: 0,
      startedAt: Date.now(),
      stage: 'arrest',
      paidBond: false,
      finePaid: 0,
    };
    setTimeout(function () {
      if (jailed && custody && custody.stage === 'arrest') toBooking();
    }, 3400);
  }

  // ----------------------------------------------------------------- booking
  function toBooking() {
    if (!jailed || !custody) return;
    custody.stage = 'booking';
    root.querySelector('#nbjFlash').classList.remove('on');
    var list = '';
    for (var i = 0; i < custody.stars; i++) {
      list += '<div class="nbj-row"><span class="nbj-label">' + CHARGES[i] + '</span><b>' +
        ['Misdemeanour', 'Misdemeanour', 'Felony', 'Felony', 'Felony'][i] + '</b></div>';
    }
    var cash = game.economy ? game.economy.cash : 0;
    custody.fine = Math.min(Math.round(cash * 0.12), 1200);
    root.querySelector('#nbjChargeList').innerHTML = list;
    root.querySelector('#nbjMugMeta').textContent = 'Choctaw County \u00b7 ' +
      custody.stars + ' charge' + (custody.stars > 1 ? 's' : '') + ' \u00b7 ' + game.location.label;
    root.querySelector('#nbjFine').textContent = money(custody.fine);
    root.querySelector('#nbjBond').textContent = money(custody.bond);
    root.querySelector('#nbjSentence').textContent = clock(custody.sentenceMs);
    var pay = root.querySelector('#nbjPayBond');
    pay.textContent = 'Pay bond ' + money(custody.bond);
    pay.disabled = cash < custody.bond;
    if (pay.disabled) pay.textContent = 'Bond ' + money(custody.bond) + ' \u2014 not enough cash';
    writeSave({
      stars: custody.stars, bond: custody.bond, sentenceMs: custody.sentenceMs,
      fine: custody.fine, until: Date.now() + custody.sentenceMs, stage: 'cell',
      startedAt: custody.startedAt,
    });
    show('booking');
  }

  function payBond() {
    if (!custody) return;
    if (!game.economy.spend(custody.bond, 'Bond')) {
      root.querySelector('#nbjLog').textContent = 'The clerk shakes her head. Not enough cash.';
      return;
    }
    custody.paidBond = true;
    finish('bond');
  }

  // -------------------------------------------------------------------- cell
  function serveSentence() {
    if (!jailed || !custody) return;
    custody.stage = 'cell';
    custody.until = Date.now() + custody.sentenceMs;
    if (custody.fine > 0) {
      if (game.economy.spend(custody.fine, 'Court costs')) custody.finePaid = custody.fine;
    }
    writeSave({
      stars: custody.stars, bond: custody.bond, sentenceMs: custody.sentenceMs,
      fine: custody.fine, finePaid: custody.finePaid, until: custody.until,
      stage: 'cell', startedAt: custody.startedAt,
    });
    root.querySelector('#nbjCellName').textContent = 'Cell ' + (10 + custody.stars) + ' \u00b7 County Jail';
    show('cell');
    paintCell();
    stopTimers();
    ticker = setInterval(paintCell, 250);
    clockTimer = setInterval(paintCellClock, 1000);
  }

  function paintCellClock() {
    if (!jailed || !custody || custody.stage !== 'cell') return;
    var mins = 21 * 60 + 40 + Math.floor((Date.now() - custody.startedAt) / 1000) * 4;
    var h = Math.floor(mins / 60) % 24;
    var m = mins % 60;
    root.querySelector('#nbjCellClock').textContent =
      (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function paintCell() {
    if (!jailed || !custody || custody.stage !== 'cell') return;
    var left = Math.max(0, custody.until - Date.now());
    var pct = 100 - (left / custody.sentenceMs) * 100;
    root.querySelector('#nbjBar').style.width = Math.min(100, Math.max(0, pct)) + '%';
    root.querySelector('#nbjRemain').textContent = clock(left);
    paintCellClock();
    if (left <= 0) finish('served');
  }

  function log(text) {
    var el = root.querySelector('#nbjLog');
    if (el) el.textContent = text;
  }

  function act(kind) {
    if (!jailed || !custody || custody.stage !== 'cell') return;
    var left = Math.max(0, custody.until - Date.now());
    if (kind === 'bunk') {
      if (left < 5000) { log('You lie down. The buzzer wakes you before you settle.'); return; }
      custody.until -= SLEEP_MS;
      log('You sleep fitfully on the steel bunk. Twenty seconds gone.');
    } else if (kind === 'work') {
      game.economy.add(WORK_PAY, 'Jail work detail');
      custody.until = Math.max(Date.now() + 1000, custody.until - WORK_MS);
      log('You scrub the chow trays. The deputy pays you ' + money(WORK_PAY) + ' and knocks twelve seconds off.');
    } else if (kind === 'phone') {
      var fee = Math.round(custody.bond * BROKER);
      if (game.economy.cash >= fee) {
        if (game.economy.spend(fee, 'Bail bondsman')) {
          custody.paidBond = true;
          custody.bondFee = fee;
          finish('bondsman');
          return;
        }
      }
      log('The bondsman wants ' + money(fee) + ' and you have ' + money(game.economy.cash) + '. He hangs up.');
    } else {
      cellLogTimer = (cellLogTimer + 1) % FLAVOUR.length;
      log(FLAVOUR[cellLogTimer]);
    }
    if (custody.until - Date.now() <= 0) finish('served');
  }

  // ----------------------------------------------------------------- release
  function finish(reason) {
    if (!custody) return;
    stopTimers();
    custody.stage = 'release';
    custody.reason = reason;
    clearSave();
    root.querySelector('#nbjFlash').classList.remove('on');

    var servedMs = Math.max(0, Date.now() - custody.startedAt);
    var title = reason === 'served' ? 'Your time is served.' :
      reason === 'bond' ? 'Bond is posted. The gate opens.' :
        'The bondsman signs you out.';
    root.querySelector('#nbjReleaseLine').textContent = title;

    var rows = '';
    rows += '<div class="nbj-row"><span class="nbj-label">Charges</span><b>' +
      (CHARGES[custody.stars - 1] || 'Disorderly conduct') + '</b></div>';
    rows += '<div class="nbj-row"><span class="nbj-label">Time in custody</span><b>' + clock(servedMs) + '</b></div>';
    rows += '<div class="nbj-row"><span class="nbj-label">Court costs paid</span><b>' + money(custody.finePaid) + '</b></div>';
    if (custody.paidBond) {
      rows += '<div class="nbj-row"><span class="nbj-label">' + (reason === 'bondsman' ? 'Bondsman' : 'Bond') +
        '</span><b>' + money(custody.bondFee || custody.bond) + '</b></div>';
    }
    root.querySelector('#nbjReleaseRows').innerHTML = rows;
    show('release');
  }

  function leaveJail() {
    var g = game;
    jailed = false;
    custody = null;
    stopTimers();
    root.classList.remove('nbj-on');
    root.querySelector('#nbjFlash').classList.remove('on');
    hud(true);
    if (!g) return;
    try { g.resume(); } catch (e) {}
    var s = g.world && g.world.spawn;
    if (s) {
      g.player.pos.set(s.x, 0, s.z + 6);
      g.player.heading = 0;
      g.player.speed = 0;
      if (g._placePlayerOnGround) {
        try { g._placePlayerOnGround(g.player.pos.x, g.player.pos.z); } catch (e) {}
      }
    }
    g.wanted = 0;
    g.wantedCooldown = 30;
    if (g.ui && g.ui.toast) g.ui.toast({ text: 'Released from county jail', kind: 'good' });
  }

  // ------------------------------------------------------------------- hookup
  function hook(g) {
    if (!g || g.__nbJailHooked) return;
    g.__nbJailHooked = true;
    g._busted = function () {
      beginArrest(g.wanted, 'You are under arrest. Hands on the car.');
    };
  }

  function restore(saved) {
    if (jailed || !game) return;
    var left = saved.until - Date.now();
    if (left <= 0) { clearSave(); return; }
    jailed = true;
    hud(false);
    root.classList.add('nbj-on');
    custody = {
      stars: saved.stars || 1,
      bond: saved.bond || BOND_PER_STAR,
      sentenceMs: saved.sentenceMs || STARS_SENTENCE_MS,
      fine: saved.fine || 0,
      finePaid: saved.finePaid || 0,
      until: saved.until,
      startedAt: saved.startedAt || Date.now(),
      stage: 'cell',
    };
    try { game.pause(); } catch (e) {}
    root.querySelector('#nbjCellName').textContent = 'Cell ' + (10 + custody.stars) + ' \u00b7 County Jail';
    show('cell');
    log('You are still inside. ' + clock(left) + ' left on the sentence.');
    paintCell();
    ticker = setInterval(paintCell, 250);
    clockTimer = setInterval(paintCellClock, 1000);
  }

  function boot() {
    var g = window.__game;
    if (!g || !g._booted) { setTimeout(boot, 400); return; }
    game = g;
    hook(g);

    // A reload during a sentence resumes the same stay; it is not a way out.
    var saved = readSave();
    if (saved && saved.until > Date.now()) {
      var wait = function () {
        if (window.__game !== g) return;
        if (g.mode === 'menu') { setTimeout(wait, 700); return; }
        restore(saved);
      };
      setTimeout(wait, 1500);
    } else if (saved) {
      clearSave();
    }
  }

  window.__countyJail = {
    version: '1.0',
    arrest: function (n) { beginArrest(n || 2); },
    release: function () { if (custody) finish('served'); },
    inJail: function () { return jailed; },
    _finish: finish,
  };

  function start() {
    if (document.getElementById('nbj-root')) return;
    inject();
    boot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
