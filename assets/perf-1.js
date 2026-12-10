/*
 * Neighbourhood performance patch (perf-1).
 * Light render budget for weak phones; the player's Graphics choice wins.
 * ?perf=1 forces it, ?perf=0 disables it.
 */
(() => {
  const V = '1.1';
  const q = new URLSearchParams(location.search);
  if (q.get('perf') === '0') return;
  const ua = navigator.userAgent || '';
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const coarse = !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 0;
  const dpr = window.devicePixelRatio || 1;
  const weak = ios ? dpr < 3 : coarse && ((mem > 0 && mem <= 4) || cores <= 6);
  const forced = q.get('perf') === '1';
  if (!(forced || ios || coarse)) return;
  const state = {
    applied: false,
    skipped: null,
    steps: 0,
    reason: forced ? 'forced' : weak ? 'weak-phone' : 'strong-phone',
  };
  function withDb(fn) {
    return new Promise((resolve) => {
      try {
        if (!('indexedDB' in window)) return resolve(null);
        const req = indexedDB.open('neighbourhood');
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('settings')) {
            db.close();
            return resolve(null);
          }
          try {
            resolve(fn(db));
          } catch {
            db.close();
            resolve(null);
          }
        };
      } catch {
        resolve(null);
      }
    });
  }
  function readGraphics() {
    return withDb(
      (db) =>
        new Promise((resolve) => {
          let done = false;
          const finish = (v) => {
            if (done) return;
            done = true;
            db.close();
            resolve(v);
          };
          const tx = db.transaction('settings', 'readonly');
          const req = tx.objectStore('settings').get('graphics');
          req.onsuccess = () => finish(req.result || null);
          req.onerror = () => finish(null);
          tx.onabort = () => finish(null);
        })
    ).catch(() => null);
  }
  function mergeGraphics(patch) {
    return withDb(
      (db) =>
        new Promise((resolve) => {
          let done = false;
          const finish = (v) => {
            if (done) return;
            done = true;
            db.close();
            resolve(v);
          };
          const tx = db.transaction('settings', 'readwrite');
          const store = tx.objectStore('settings');
          const get = store.get('graphics');
          get.onsuccess = () => store.put({ ...(get.result || {}), ...patch }, 'graphics');
          tx.oncomplete = () => finish(true);
          tx.onerror = () => finish(false);
          tx.onabort = () => finish(false);
        })
    ).catch(() => false);
  }
  const CHUNK = 240;
  const TUNED = {
    resolutionScale: 0.7,
    maxDpr: 1,
    shadows: false,
    shadowMapSize: 512,
    shadowDistance: 34,
    viewDistance: 190,
    fogDensity: 0.006,
    grassDensity: 0.1,
    treeDensity: 0.35,
    trafficDensity: 0.25,
    pedDensity: 0.25,
    anisotropy: 1,
    postFx: false,
    bloom: false,
    ssao: false,
    environmentUpdates: false,
    reflections: false,
    chunkRadius: 1,
    particleBudget: 260,
  };
  function shrinkTex(tex, size) {
    try {
      if (!tex || !tex.image) return false;
      const img = tex.image;
      if (!img.width || !img.height || img.width <= size) return false;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      if (!ctx) return false;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, 0, 0, size, size);
      tex.image = c;
      tex.anisotropy = 1;
      tex.dispose();
      tex.needsUpdate = true;
      return true;
    } catch {
      return false;
    }
  }
  function shrinkSet(set) {
    if (!set || set.__nbShrunk) return;
    set.__nbShrunk = true;
    let any = shrinkTex(set.map, 128);
    any = shrinkTex(set.normalMap, 64) || any;
    any = shrinkTex(set.roughnessMap, 64) || any;
    if (any && set.size) set.size = 128;
  }
  function hookTextures(game) {
    const tex = game.lib && game.lib.textures;
    if (!tex || tex.__nbPerf) return;
    tex.__nbPerf = true;
    const orig = tex.get.bind(tex);
    tex.get = (name) => {
      const set = orig(name);
      shrinkSet(set);
      return set;
    };
    try {
      for (const set of tex.cache.values()) shrinkSet(set);
    } catch {
    }
  }
  function applyBudget(game) {
    const engine = game.engine;
    if (!engine || !engine.preset || !engine.adaptive) return;
    const preset = engine.preset;
    Object.assign(preset, TUNED);
    engine.adaptive.preset = preset;
    engine.adaptive.scale = preset.resolutionScale;
    engine.adaptive.min = 0.5;
    engine.adaptive.max = 0.85;
    engine.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, preset.maxDpr) * engine.adaptive.scale
    );
    engine.camera.far = preset.viewDistance * 1.6;
    engine.camera.updateProjectionMatrix();
    if (engine.scene.fog) engine.scene.fog.density = preset.fogDensity;
    engine.applyShadowSettings && game.sky && engine.applyShadowSettings(game.sky.sun);
    if (!preset.shadows) {
      engine.renderer.shadowMap.enabled = false;
      engine.scene.traverse((o) => {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m) m.needsUpdate = true;
      });
    }
    engine.resize();
    game.world && game.world.setQuality(preset);
    game.traffic && game.traffic.setDensity(preset.trafficDensity);
    if (game.peds) {
      game.peds.setDensity(preset.pedDensity);
      game.peds.maxAuthored = 1;
      game.peds.authoredRadius = 14;
    }
    if (game.weather) game.weather.preset = preset;
    hookTextures(game);
    trimActors(game);
    rebuildWorld(game);
    state.applied = true;
    state.preset = {
      dpr: engine.renderer.getPixelRatio(),
      viewDistance: preset.viewDistance,
      chunkRadius: preset.chunkRadius,
      shadows: preset.shadows,
    };
    console.info(
      `[perf] v${V} (${state.reason}) · dpr ${engine.renderer.getPixelRatio().toFixed(2)} · ` +
        `view ${preset.viewDistance} m · chunks ${preset.chunkRadius} · postFx ${!!engine.composer}`
    );
  }
  async function decideBudget(game) {
    if (forced) {
      try {
        await game.setQuality('low');
      } catch {
      }
      applyBudget(game);
      return;
    }
    const saved = await readGraphics();
    const chosen = saved && saved.quality;
    if (chosen) {
      if (chosen === 'low') applyBudget(game);
      else {
        state.skipped = `saved ${chosen}`;
        console.info(`[perf] v${V}: keeping the saved ${chosen} tier`);
      }
      return;
    }
    if (!weak) {
      state.skipped = 'strong phone';
      console.info(`[perf] v${V}: strong phone, keeping the automatic tier`);
      return;
    }
    try {
      await game.setQuality('low');
    } catch {
    }
    await mergeGraphics({ ...(saved || {}), quality: 'low' });
    applyBudget(game);
  }
  async function waitForGame() {
    for (let i = 0; i < 2400; i++) {
      const g = window.__game;
      if (g && g.engine && g.lib && g._booted) {
        await decideBudget(g);
        if (state.applied) {
          setTimeout(() => hookTextures(g), 4000);
          setTimeout(() => hookTextures(g), 15000);
          startWatchdog();
        }
        return;
      }
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  function trimActors(game) {
    try {
      const t = game.traffic;
      if (t) {
        while (t.agents.length > t.maxAgents) {
          const a = t.agents.pop();
          t.group.remove(a.model.group);
          a.dispose();
        }
        while (t.police.length > 2) {
          const p = t.police.pop();
          t.group.remove(p.model.group);
          p.model.dispose();
        }
      }
      const p = game.peds;
      if (p) {
        while (p.peds.length > p.maxPeds) {
          const ped = p.peds.pop();
          p.group.remove(ped.npc.group);
          ped.npc.dispose?.();
        }
      }
    } catch {
    }
  }
  async function rebuildWorld(game) {
    const w = game.world;
    if (!w || !w.chunks || !w.prime || w.__nbPerfRebuilt) return;
    w.__nbPerfRebuilt = true;
    const x = game.player.pos.x;
    const z = game.player.pos.z;
    try {
      for (const c of [...w.chunks.values()]) w._disposeChunk(c);
      w.queue.length = 0;
      await w.prime(x, z);
      const cx = Math.floor(x / CHUNK);
      const cz = Math.floor(z / CHUNK);
      for (const c of [...w.chunks.values()]) {
        if (Math.abs(c.cx - cx) + Math.abs(c.cz - cz) > 1) w._disposeChunk(c);
      }
      console.info(`[perf] world rebuilt with ${w.chunks.size} light chunks`);
    } catch (err) {
      console.warn('[perf] world rebuild skipped', err);
    }
  }
  let lowHits = 0;
  let watchdog = null;
  function startWatchdog() {
    if (watchdog) return;
    watchdog = setInterval(() => {
      const g = window.__game;
      if (!g || !g.engine || !g.engine.stats) return;
      if (document.hidden || g.paused) {
        lowHits = 0;
        return;
      }
      const fps = g.engine.stats.fps || 0;
      if (!fps) return;
      if (fps < 24) lowHits++;
      else lowHits = Math.max(0, lowHits - 1);
      if (lowHits >= 5) {
        lowHits = 0;
        stepDown(g);
      }
    }, 1000);
  }
  function stepDown(game) {
    const engine = game.engine;
    const preset = engine.preset;
    const renderer = engine.renderer;
    state.steps++;
    if (state.steps === 1) {
      engine.adaptive.scale = Math.max(0.5, engine.adaptive.scale - 0.1);
      engine.adaptive.min = 0.45;
      renderer.shadowMap.enabled = false;
      if (game.sky && game.sky.sun) game.sky.sun.castShadow = false;
      if (game.peds) game.peds.maxAuthored = 0;
      engine.scene.traverse((o) => {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m) m.needsUpdate = true;
      });
      game.ui && game.ui.toast && game.ui.toast({ text: 'Performance mode: shadows off to stop the lag', kind: 'good' });
    } else if (state.steps === 2) {
      preset.viewDistance = 150;
      preset.fogDensity = 0.0078;
      preset.chunkRadius = 1;
      preset.trafficDensity = 0.15;
      preset.pedDensity = 0.15;
      engine.camera.far = preset.viewDistance * 1.6;
      engine.camera.updateProjectionMatrix();
      if (engine.scene.fog) engine.scene.fog.density = preset.fogDensity;
      engine.adaptive.scale = 0.5;
      engine.adaptive.min = 0.4;
      game.world && game.world.setQuality(preset);
      game.traffic && game.traffic.setDensity(preset.trafficDensity);
      game.peds && game.peds.setDensity(preset.pedDensity);
      trimActors(game);
      game.ui && game.ui.toast && game.ui.toast({ text: 'Performance mode: shorter view distance', kind: 'good' });
    } else {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.maxDpr) * engine.adaptive.scale);
    engine.resize();
    state.preset && (state.preset.dpr = renderer.getPixelRatio());
    console.info(`[perf] step ${state.steps}: dpr ${renderer.getPixelRatio().toFixed(2)}, shadows ${renderer.shadowMap.enabled}`);
  }
  function showLost() {
    if (document.getElementById('nbPerfLost')) return;
    const el = document.createElement('div');
    el.id = 'nbPerfLost';
    el.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;' +
      'justify-content:center;gap:18px;padding:28px;text-align:center;background:rgba(6,9,13,.94);' +
      'color:#eaf0f6;font:16px/1.45 -apple-system,BlinkMacSystemFont,sans-serif';
    el.innerHTML =
      '<div style="font-size:20px;font-weight:700">The game ran out of graphics memory</div>' +
      '<div style="max-width:340px;opacity:.78">Your progress is saved. Reload to continue with the lighter graphics settings.</div>' +
      '<button id="nbPerfReload" style="appearance:none;border:0;border-radius:12px;padding:14px 26px;font:inherit;' +
      'font-weight:700;background:#e8c56a;color:#14181d">Reload game</button>';
    document.body.appendChild(el);
    el.querySelector('#nbPerfReload').addEventListener('click', () => location.reload());
  }
  try {
    const canvas = document.getElementById('scene');
    if (canvas) {
      canvas.addEventListener(
        'webglcontextlost',
        (ev) => {
          ev.preventDefault();
          try {
            window.__game && window.__game.pause && window.__game.pause();
          } catch {
          }
          showLost();
        },
        false
      );
    }
    window.addEventListener('unhandledrejection', (ev) => {
      const msg = String(ev && ev.reason && ev.reason.message ? ev.reason.message : '');
      if (/context lost|out of memory|webgl/i.test(msg)) showLost();
    });
  } catch {
  }
  window.__nbPerf = {
    version: V,
    state,
    stats() {
      const g = window.__game;
      const r = g && g.engine && g.engine.renderer;
      if (!r) return null;
      return {
        fps: g.engine.stats.fps,
        ms: g.engine.stats.ms,
        calls: g.engine.stats.calls,
        triangles: g.engine.stats.triangles,
        textures: r.info.memory.textures,
        geometries: r.info.memory.geometries,
        dpr: r.getPixelRatio(),
        quality: g.engine.qualityName,
        shadows: r.shadowMap.enabled,
        view: g.engine.preset.viewDistance,
        chunks: g.world ? g.world.chunks.size : 0,
      };
    },
  };
  waitForGame().catch((err) => console.warn('[perf] not applied', err));
})();
