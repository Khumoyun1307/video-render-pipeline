/* BATCH LIBRARY (ep.js) - loaded after the kit, before scene.js, in every Short. Put here what recurs across the batch (a hero object, a recurring card,
   a person set-up), built from the kit's helpers (K.obj, K.mk, K.sv, K.ft, K.enter, K.doodle ...), so every Short draws it identically.
   Deterministic only: no Math.random, no Date, no timers (random-looking things take K.rng(seed) or a seed argument). Synced into each Short as assets/ep/ep.js.
   Empty on purpose until the first Short needs something shared. */
(function () {
  window.EP = window.EP || {};
})();
