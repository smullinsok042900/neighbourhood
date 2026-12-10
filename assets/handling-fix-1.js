// Vehicle handling patch for an already-built game bundle.
// It changes only the steering and stability behaviour; no other file is
// touched. Safe to load before the game finishes booting.
(function () {
  const G = 9.81;
  let patched = false;

  function apply(proto) {
    if (!proto || patched || proto.__handlingFix) return;
    proto.__handlingFix = true;
    patched = true;

    // Steering lock falls away with speed so a full turn stays inside the
    // grip the tyres have. Full lock at rest is unchanged, so parking is easy.
    proto.maxSteerAtSpeed = function (speed) {
      const s = Math.abs(speed);
      return this.maxSteer / (1 + s * 0.09 + s * s * 0.009);
    };

    const base = proto.update;
    proto.update = function (dt, input, world, env = {}) {
      base.call(this, dt, input, world, env);
      if (!(dt > 0) || this.handbrake) return;
      // The body may not turn faster than the tyres can hold, and sideways
      // speed bleeds off, so the car settles instead of whipping or sliding.
      const grip = env.grip ?? 0.98;
      const cap = Math.min(2.8, (grip * G * 1.05) / Math.max(5, Math.abs(this.vLong)));
      if (Math.abs(this.yawRate) > cap) {
        this.yawRate += (Math.sign(this.yawRate) * cap - this.yawRate) * Math.min(1, dt * 8);
      }
      this.vLat -= this.vLat * Math.min(0.6, dt * 2);
    };
  }

  function tryPatch() {
    const g = window.__game;
    const v = g && g.vehicles && g.vehicles[0];
    if (!v || !v.physics) return false;
    apply(Object.getPrototypeOf(v.physics));
    return patched;
  }

  let frames = 0;
  (function wait() {
    if (tryPatch() || frames++ > 3600) return;
    requestAnimationFrame(wait);
  })();
})();
