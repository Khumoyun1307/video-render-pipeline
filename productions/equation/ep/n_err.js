/* N-ERR (storyboard section 3, N-ERR): EP.err.  OWNER: B4, and only B4 edits this file.
   Used by: ch09 (they load assets/ep/comp/n_err.js and call EP.err; they never edit it; it needs n_sieve.js loaded too). STATUS: BUILT (B4, 2026-12-07).

   var e = EP.err(parent, { cols: 18 })
   Methods (tl, t, opts) -> end time:
     e.column(tl, t, {dur:0.5})     the column of sieves at 0.5 scale on the right (x 1150..1700, running past the bottom edge, an ink tick at the
                                    end of each, no label, no count), fades in
     e.rain(tl, t, {to, gap:0.09})  the rain of lines falls through the column until time `to`
     e.slip(tl, t)                  the slip `ANDREW SUTHERLAND · MIT` at x 150, y 760 (3 words)
     e.zero(tl, t)                  hard cut on "approximately zero": the column is gone, `≈ 0` (KaTeX, 360 px, INK: a probability, not a zero of
                                    zeta) stands centred; the slip stays; returns the end time
   Deterministic, seek-safe, CSS-variable colours. */
window.EP = window.EP || {};
(function (EP) {
  EP.err = function (parent, o) {
    o = o || {};
    var hd = K.obj(parent, "n-err", { x: 0, y: 0, show: true });
    var wrap = K.obj(hd, "n-err-col", { x: 0, y: 0, show: true });
    gsap.set(wrap.el, { transformOrigin: "0px 0px", scale: 0.72, x: 805, y: 30, opacity: 0 });
    var kinds = (EP.sieve && EP.sieve.MESHES) || ["round"], n = o.cols || 18, i, ss = [];
    if (!EP.sieve) { console.warn("[ep] N-ERR needs EP.sieve (n_sieve.js)"); }
    else for (i = 0; i < n; i++) {
      var s = EP.sieve(wrap, { cy: 60 + 110 * i, mesh: i === 0 ? "round" : kinds[i % kinds.length], label: false });
      s.show(null, 0); ss.push(s);
    }
    var sl = K.slip(hd, { text: "ANDREW SUTHERLAND · MIT", size: 56, x: 20, y: 770 });
    var zero = K.formula(hd, { x: 960, y: 470, html: "≈ 0", size: 360, align: "center", valign: "middle" });
    hd.column = function (tl, t, q) {
      var d = (q && q.dur) || 0.5, j;
      K.ft(tl, wrap.el, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t);
      for (j = 0; j < ss.length; j++) ss[j].tick(tl, t + 0.05 + j * 0.02, { size: 40, dur: 0.3 });
      return t + d;
    };
    hd.rain = function (tl, t, q) {           /* the rain of lines falls through the whole small column (ticks already there) */
      q = q || {}; if (!ss.length) return t;
      return ss[0].rain(tl, t, { phases: [{ gap: q.gap || 0.09, to: q.to }], cys: [60], end: 1500, y0: -60 });
    };
    hd.slip = function (tl, t) { return sl["in"](tl, t, { dur: 0.4 }); };
    hd.zero = function (tl, t) {
      K.ft(tl, wrap.el, { opacity: 1 }, { opacity: 0, duration: 0.001 }, t);
      zero["in"](tl, t, { dur: 0.001 });
      return t;
    };
    return hd;
  };
})(window.EP);
