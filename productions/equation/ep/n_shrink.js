/* N-SHRINK (storyboard section 3, N-SHRINK): EP.shrink.  OWNER: B2, and only B2 edits this file.
   Used by: ch11 (it loads assets/ep/comp/n_shrink.js and calls EP.shrink; it never edits it).  STATUS: BUILT (B2, 2026-12-07).
   Needs (load before it): n_lines.js (EP.lines.texture).  Register: PL plate.

   var Sh = EP.shrink(parent, opts)   parent = a K.scene; opts: {id}
     The field at 900 x 560 px at left (x 120..1020 is too wide for the pair, so it sits x 160..1060, y 200..760) and the same pattern at
     84 x 52 px (0.87 % of the area) at x 1380, y 460; `< 1%` (64 px, counts 0 words) under the small block.
     Sh.in(tl,t)               the large field fades in (0.5 s); returns end.
     Sh.shrink(tl,t,{dur})     a copy of the field scales down along an arc into the small block's place (1.1 s); the small block
                               stays; then `< 1%` lands under it. Returns end.
     Sh.field, Sh.small, Sh.num = the parts. */
window.EP = window.EP || {};
(function (EP) {
  EP.shrink = function (parent, o) {
    o = o || {};
    var hd = { el: null };
    var X0 = 160, Y0 = 200, W0 = 900, H0 = 560, XS = 1380, YS = 460, WS = 84, HS = 52;
    hd.field = EP.lines.texture(parent, { x: X0, y: Y0, w: W0, h: H0, color: "fg2" });
    hd.ghost = EP.lines.texture(parent, { x: X0, y: Y0, w: W0, h: H0, color: "fg2" });      /* the copy that shrinks */
    hd.small = EP.lines.texture(parent, { x: XS, y: YS, w: WS, h: HS, color: "fg" });
    hd.num = K.num(parent, { x: XS + WS / 2, y: YS + HS + 26, text: "< 1%", size: 64, align: "center", valign: "top" });
    hd.num.el.classList.add("k-lining");
    hd.el = hd.field.el;
    var sx = WS / W0, sy = HS / H0;
    hd.in = function (tl, t, q) { return K.fadeIn(tl, t, hd.field.el, { dur: (q && q.dur) || 0.5 }); };
    hd.shrink = function (tl, t, q) {
      var d = (q && q.dur) || 1.1, dx = XS - X0, dy = YS - Y0;
      /* the ghost leaves from the field's own place and lands on the small block; scale about its top-left corner */
      tl.set(hd.ghost.el, { opacity: 1, transformOrigin: "0px 0px" }, t);
      K.ft(tl, hd.ghost.el, { x: 0, scaleX: 1, scaleY: 1 }, { x: dx, scaleX: sx, scaleY: sy, duration: d, ease: "power3.inOut" }, t);
      K.ft(tl, hd.ghost.el, { y: 0 }, { y: dy - 140, duration: d * 0.5, ease: "sine.out" }, t);
      K.ft(tl, hd.ghost.el, { y: dy - 140 }, { y: dy, duration: d * 0.5, ease: "sine.in" }, t + d * 0.5);
      tl.set(hd.ghost.el, { opacity: 0 }, t + d);
      K.fadeIn(tl, t + d - 0.2, hd.small.el, { dur: 0.25 });
      hd.num["in"](tl, t + d, { dur: 0.35 });
      return t + d + 0.35;
    };
    return hd;
  };
})(window.EP);
