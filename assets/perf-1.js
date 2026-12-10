/*
 * Neighbourhood performance patch (perf-1).
 *
 * Loaded by index.html next to the build. It waits for the game, then forces a
 * phone-sized render budget:
 *   - smallest quality tier (no post-processing chain / SMAA render targets)
 *   - 0.7x device-pixel render buffer, self-tuning down to 0.45x
 *   - 5 world chunks instead of 29, short fogged draw distance
 *   - 128 px surface textures instead of 512 px (normal/roughness at 64 px)
 *   - fewer shadows, cars, people and particles
 *   - a watchdog that steps the budget down again if the phone still drops
 *     below 24 fps, and a WebGL context-loss screen instead of a silent crash.
 *
 * It changes nothing on a desktop unless the page asks for ?perf=1.
 * Nothing here writes to the player's save.
 */
(() => {
  const VERSION = '1.0';
  const params = new URLSearchParams(location.search);
  if (params.get('perf') === '0') return;

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const coarse = !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const mem = navigator.deviceMemory || 0;
  const lowMemory = mem > 0 && mem <= 4;
  const forced = params.get('perf') === '1';
  // Phones only. A desktop browser keeps the tier the player chose.
  const enabled = forced || isIOS || (coarse && lowMemory);
  if (!enabled) return;

  const state = { applied: false, steps: 0, appliedAt: 0, reason: forced ? 'forced' : isIOS ? 'ios' : 'low-memory' };

  // ---- settings record, so choosing the light tier keeps touch settings ----
  // The game stores graphics options in IndexedDB (db "neighbourhood", store
  // "settings", key "graphics"). Game.setQuality replaces that record with
  // only { quality }, which would silently reset sensitivity and invert-Y.
  function withDb(fn) {
    return new Promise((resolve) => {
      try {
        if (!('indexedDB' in window)) return resolve(null);
        const req = indexedDB.open('neighbourhood'); // existing version only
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
    return withDb((db) =>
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
    return withDb((db) =>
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

  const CHUNK = 240; // world chunk edge in metres (src/world/Geo.js)
  const TUNED = {
    resolutionScale: 0.7,
    maxDpr: 1,
    // No sun shadow pass: it renders every building and tree a second time,
    // which is the single largest draw-call cost on a phone.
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

  // ------------------------------------------------------------- textures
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
      tex.dispose(); // release the big GPU copy
      tex.needsUpdate = true; // upload the small one on the next frame
      return true;
    } catch {
      return false;
    }
  }

  function shrinkSet(set) {
    if (!set || set.__nbShrunk) return;
    set.__nbShrunk = true;
    let any = false;
    any = shrinkTex(set.map, 128) || any;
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
    // Anything already generated before we attached.
    try {
      for (const set of tex.cache.values()) shrinkSet(set);
    } catch {
      /* cache shape changed: the hook still covers later surfaces */
    }
  }

  // ------------------------------------------------------------ the budget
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
      // Shadow on/off needs fresh shader programs.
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
      // One authored 73k-triangle body near the player at most.
      game.peds.maxAuthored = 1;
      game.peds.authoredRadius = 14;
    }
    if (game.weather) game.weather.preset = preset;
    hookTextures(game);
    trimActors(game);
    rebuildWorld(game);

    state.applied = true;
    state.appliedAt = Date.now();
    state.preset = {
      dpr: engine.renderer.getPixelRatio(),
      viewDistance: preset.viewDistance,
      chunkRadius: preset.chunkRadius,
      shadows: preset.shadows,
    };
    console.info(
      `[perf] v${VERSION} (${state.reason}) · dpr ${engine.renderer.getPixelRatio().toFixed(2)} · ` +
        `view ${preset.viewDistance} m · chunks ${preset.chunkRadius} · postFx ${!!engine.composer}`
    );
  }

  async function waitForGame() {
    for (let i = 0; i < 2400; i++) {
      const g = window.__game;
      if (g && g.engine && g.lib) {
        try {
          hookTextures(g); // start shrinking before boot uploads anything
        } catch {
          /* retry below */
        }
        if (g._booted) {
          // Use the lightest preset first (this also stops the post chain
          // being created on the next launch), then tighten it. Merge the
          // saved options back so sensitivity and invert-Y survive.
          const savedGraphics = await readGraphics();
          try {
            if (g.setQuality) await g.setQuality('low');
          } catch {
            /* keep the current tier */
          }
          if (savedGraphics) await mergeGraphics({ ...savedGraphics, quality: 'low' });
          applyBudget(g);
          // Late materials (interior, garage, cars) appear after boot.
          setTimeout(() => hookTextures(g), 4000);
          setTimeout(() => hookTextures(g), 15000);
          startWatchdog();
          return;
        }
      }
      await new Promise((r) => setTimeout(r, 100));
    }
  }

  /** Remove cars and people that the lighter budget no longer allows. */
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
      /* a different actor shape must not stop the patch */
    }
  }

  /**
   * Chunks built before the patch carry the old (heavy) triangle counts, so
   * rebuild the nearby ring once with the light density. The player is in the
   * menu at this point, so the one-off pause is not visible in gameplay.
   */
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
      // Keep the centre chunk plus its four neighbours (a 5-chunk plus):
      // 190 m of fogged view never reaches the diagonal corners.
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

  // ------------------------------------------------------------- watchdog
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
      // Shadow on/off needs fresh shader programs.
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

  // --------------------------------------------------------- context loss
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
            /* ignore */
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
    /* never block boot */
  }

  window.__nbPerf = {
    version: VERSION,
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
