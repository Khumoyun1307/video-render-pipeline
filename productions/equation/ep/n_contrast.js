/* N-CONTRAST (storyboard section 3, N-CONTRAST): EP.contrast.  OWNER: B1, and only B1 edits this file.
   Used by: ch11 (they load assets/ep/comp/n_contrast.js and call EP.contrast; they need n_tally.js and n_weeks.js loaded before it).
   STATUS: BUILT (B1, 2026-12-07).

   var c = EP.contrast(scene, { y: -250 });     // opts.y: vertical offset of the tally (default -250: rows at y 418..498 and 518..598)
     c.tally    the struck tally (EP.tally, shown, labels up, strike already drawn)       c.weeks   the six-week grid (EP.weeks), scaled 0.5 at
     the middle of the lower half (300 x 224 px) until c.shrink().
   c.in(tl, t, {dur})                 tally appears already struck (paper); the grid fades in at the centre below it
   c.shrink(tl, t, {dur: 1.0, ease})  the grid shrinks to true scale (6 weeks = 6/52.18 of a year, the tally runs 16 px a year: 1.84 px) and
                                      travels to just after `2026`, where it ends as a 2 px ink sliver of the tally's height; returns end time
   c.bracket(tl, t, {dur})            a thin bracket above the sliver pointing at it
   c.sliverX, c.sliverY               where the sliver stands
   Colours only through CSS variables. Words: the two dates only. */
window.EP = window.EP || {};
(function (EP) {
  EP.contrast = function (parent, o) {
    o = o || {};
    var oy = o.y == null ? -250 : o.y;
    var hd = { };
    hd.tally = EP.tally(parent, { y: oy, shown: true });
    hd.tally.strikePath.setAttribute("stroke-dashoffset", "0");
    var g = hd.tally.geom;
    hd.sliverX = 1745;                              /* just after the label 2026 (it ends about x 1717) */
    hd.sliverY = g.rows[1].y + oy;
    /* the grid at half size, centred in the lower half */
    hd.weeks = EP.weeks(parent, { x: 810, y: 620, cw: 100, ch: 64 });
    hd.weeks.rules.forEach(function (p) { p.setAttribute("stroke-dashoffset", "0"); });
    gsap.set(hd.weeks.el, { scale: 0.5, opacity: 0 });
    hd.sliver = K.obj(parent, "n-contrast-sliver", { x: hd.sliverX - 1, y: hd.sliverY, w: 2, h: g.h });
    hd.sliver.el.style.background = "var(--fg)";
    hd["in"] = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.5 : q.dur;
      hd.tally["in"](tl, t, { dur: d });
      K.ft(tl, hd.weeks.el, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t + 0.2);
      return t + d + 0.2;
    };
    hd.shrink = function (tl, t, q) {
      q = q || {}; var d = q.dur || 1.0, W = hd.weeks;
      var sx = 1.84 / 600, sy = g.h / 448;
      K.ft(tl, W.el, { x: 0, y: 0, scaleX: 0.5, scaleY: 0.5 }, { x: hd.sliverX - W.gx - 0.9, y: hd.sliverY - W.gy, scaleX: sx, scaleY: sy, duration: d, ease: q.ease || "power2.inOut" }, t);
      K.ft(tl, W.el, { opacity: 1 }, { opacity: 0, duration: 0.12, ease: "none" }, t + d - 0.1);
      K.ft(tl, hd.sliver.el, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, t + d - 0.1);
      return t + d;
    };
    hd.bracket = function (tl, t, q) {
      q = q || {};
      var b = K.bracket(parent, { x1: hd.sliverX - 22, x2: hd.sliverX + 22, y: hd.sliverY - 40, h: 18, width: 4 });
      return b["in"](tl, t, { dur: q.dur || 0.4 });
    };
    hd.out = function (tl, t, q) { hd.tally.out(tl, t, q); return K.fadeOut(tl, t, [hd.sliver.el, hd.weeks.el], q); };
    return hd;
  };
})(window.EP);
