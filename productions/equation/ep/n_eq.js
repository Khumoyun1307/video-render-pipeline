/* N-EQ (storyboard section 3, N-EQ): EP.eq.  OWNER: B1, and only B1 edits this file.
   Used by: ch01, ch02, ch06, ch10, ch11 (they load assets/ep/comp/n_eq.js and call EP.eq; they never edit it).
   STATUS: BUILT (B1, 2026-12-07).

   var eq = EP.eq(scene, { x: 820, y: 300, size: 200 });     // state a: zeta(s) = 0 in ink; x, y = centre of the formula
     eq.el, eq.f                          the formula part (K.formula handle)
     eq.in(tl, t, {dur})                  appears; t = 0 with dur < 1 frame = already there on frame 0
     eq.out(tl, t, {dur})
     eq.swell(tl, t, {dur: 0.5, to: 1.04})  the strokes swell once (scale 1 -> to -> 1)              (1.01 on "this")
     eq.slip(tl, t, {text, size: 48, dy: 170}) the slip RIEMANN HYPOTHESIS lands under the formula   (state b, 1.02)
     eq.zeta()                            {x, y} of the zeta glyph's centre in the parent's coordinates (camera target)
     eq.push(tl, t, {zoom: 1.6, dur: 1.2, ease}) camera push onto the zeta glyph                      (state c, 2.01)
     eq.shrink(tl, t, {x, y, scale: 0.18, dur: 1.2}) the formula shrinks to scale about its centre and moves to (x, y)  (state f, 7.06)
     eq.moveTo(tl, t, {x, y, dur})        slides the whole formula (e.g. up to make room for the tag, 3.28)
   Colours only through CSS variables (ink on paper, paper on ink). No text but the formula and the one storyboard slip. */
window.EP = window.EP || {};
(function (EP) {
  EP.eq = function (parent, o) {
    o = o || {};
    var x = o.x == null ? 820 : o.x, y = o.y == null ? 300 : o.y, size = o.size || 200;
    var hd = { x: x, y: y, size: size };
    var html = K.tex.v("ζ") + "(" + K.tex.v("s") + ") = 0";
    hd.f = K.formula(parent, { x: x, y: y, html: html, size: size, align: "center", valign: "middle", id: o.id });
    hd.el = hd.f.el;
    hd.f.el.style.letterSpacing = ".01em";
    hd.f.el.style.zIndex = "3";
    var shown = false;
    hd["in"] = function (tl, t, q) { q = q || {}; shown = true; return hd.f["in"](tl, t, { dur: q.dur == null ? 0.5 : q.dur }); };
    hd.out = function (tl, t, q) { return hd.f.out(tl, t, q); };
    hd.swell = function (tl, t, q) {
      q = q || {}; var d = q.dur || 0.5, to = q.to || 1.04;
      K.ft(tl, hd.el, { scale: 1 }, { scale: to, duration: d / 2, ease: "sine.out" }, t);
      K.ft(tl, hd.el, { scale: to }, { scale: 1, duration: d / 2, ease: "sine.in" }, t + d / 2);
      return t + d;
    };
    hd.slipHd = null;
    hd.slip = function (tl, t, q) {
      q = q || {};
      if (!hd.slipHd) hd.slipHd = K.slip(parent, { text: q.text || "RIEMANN HYPOTHESIS", x: x, y: y + (q.dy == null ? 170 : q.dy), size: q.size || 48, align: "center", valign: "middle", rot: q.rot || 0 });
      /* lands: drops in from 36 px above with a small turn */
      var s = hd.slipHd, d = q.dur || 0.35;
      K.ft(tl, s.el, { opacity: 0, y: -36, rotation: -2.5 }, { opacity: 1, y: 0, rotation: q.rot || 0, duration: d, ease: "power3.out" }, t);
      return t + d;
    };
    /* the zeta glyph: Computer-Modern shapes, the glyph's centre sits about 0.27 em right of the formula's left edge
       (the formula is about 3.45 em wide at the sizes used) */
    hd.width = function () { return size * 3.45; };
    hd.zeta = function () { return { x: x - hd.width() / 2 + size * 0.27, y: y }; };
    hd.push = function (tl, t, q) {
      q = q || {}; var z = hd.zeta();
      return K.cam.to(tl, t, { x: z.x, y: z.y, zoom: q.zoom || 1.6 }, { dur: q.dur || 1.2, ease: q.ease || "power2.inOut" });
    };
    hd.shrink = function (tl, t, q) {
      q = q || {}; var d = q.dur || 1.2;
      K.ft(tl, hd.el, { scale: 1, x: 0, y: 0 }, { scale: q.scale || 0.18, x: (q.x == null ? x : q.x) - x, y: (q.y == null ? y : q.y) - y, duration: d, ease: q.ease || "power3.inOut" }, t);
      return t + d;
    };
    hd.moveTo = function (tl, t, q) {
      q = q || {}; var d = q.dur || 0.8;
      K.ft(tl, hd.el, { x: 0, y: 0 }, { x: (q.x == null ? x : q.x) - x, y: (q.y == null ? y : q.y) - y, duration: d, ease: q.ease || "power3.inOut" }, t);
      return t + d;
    };
    return hd;
  };
})(window.EP);
