/* N-CARD (storyboard section 3, N-CARD): EP.card.  OWNER: B4, and only B4 edits this file.
   Used by: ch09, ch11 (they load assets/ep/comp/n_card.js and call EP.card; they never edit it). STATUS: BUILT (B4, 2026-12-07).

   var c = EP.card(parent, { x: 600, y: 120, formula: "full" | "zeta" | false, size: 40 })
     A 760 x 440 index card with its top-left at (x, y): paper, 2.5 px ink outline, a 3 px top rule at 70 px, eight faint ruled lines,
     a catalogue-rod hole at the bottom centre. formula "full" = the typeset line  ζ(s) = 0,  0 < Re(s) < 1  ⟹  Re(s) = ½  (our own notation,
     symbols only, 0 words); "zeta" = ζ(s) = 0 large (for N-CATALOGUE); false = blank. Invisible until a method shows it.
   Methods, all (tl, t, opts) -> end time:
     c.appear(tl, t)                   opacity 1 at once (the card where it is)
     c.slideIn(tl, t, {dur:0.6, from:1100})     5.05: slides in from the right, power3.out
     c.stamp(tl, t, {text:"2024-05"})  5.06: the date stamps at the top right (a scene-level part: it stays where it is when the card is filed) (rotation -3 deg, scale 1.12 -> 1.0 in 0.12 s)
     c.drawer(tl, t, {x:510, y:560, w:900, h:260})   the drawer seen from above: ink outline, handle, ~60 blank card edges; returns the end time
     c.file(tl, t, {dur:1.0})          5.06: the card shrinks to the drawer's height, turns edge-on and becomes one more card edge in the slot
     c.riffle(tl, t, {dur:1.4})        the blank cards ripple left to right, as a thumb runs along them
     c.rise(tl, t, {dur:0.9})          5.07: the edge turns back into the card and lifts out of the drawer (at the drawer's slot, scale .55)
     c.go(tl, t, {x, y, scale, scaleX, rot}, {dur, ease})    move the card (x, y are offsets from its home), keeps the pose
     c.tickAt(tl, t, {x, y, size})     an ink tick at an absolute point of the parent (5.14)
     c.out(tl, t, {dur})
   Geometry: c.x, c.y (home), c.w = 760, c.h = 440, c.slot = {x, y1, y2} (where the filed edge stands, in parent coordinates, after drawer()).
   Deterministic (K.rng(2024)), colours through CSS variables, seek-safe. */
window.EP = window.EP || {};
(function (EP) {
  var W = 760, H = 440;
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function arrow() {
    return '<svg width="62" height="26" viewBox="0 0 62 26" style="vertical-align:middle;margin:0 .3em;overflow:visible"><path d="M2 8 H50 M2 18 H50 M42 2 L59 13 L42 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  EP.card = function (parent, o) {
    o = o || {};
    var X = o.x == null ? 600 : o.x, Y = o.y == null ? 120 : o.y, v = K.tex.v;
    var hd = K.obj(parent, "n-card", { x: X, y: Y, w: W, h: H });
    var el = hd.el;
    el.style.background = "var(--bg)"; el.style.border = "2.5px solid var(--fg)"; el.style.boxSizing = "border-box";
    function bar(top, h, op, left, right) {
      var d = K.mk("div", "", el); d.style.cssText = "position:absolute;left:" + (left || 0) + "px;right:" + (right || 0) + "px;top:" + top + "px;height:" + h + "px;background:var(--fg);opacity:" + op; return d;
    }
    bar(68, 3, 1, 0, 0);                                           /* the 3 px top rule at 70 px */
    var i;
    for (i = 0; i < 8; i++) bar(128 + i * 34, 1.5, 0.14, 24, 24);   /* eight faint ruled lines */
    var hole = K.mk("div", "", el); hole.style.cssText = "position:absolute;left:" + (W / 2 - 15) + "px;top:" + (H - 52) + "px;width:30px;height:30px;border-radius:50%;border:3px solid var(--fg);box-sizing:border-box";
    var fm = null, size = o.size || 40;
    if (o.formula === "zeta") {
      fm = K.formula(hd, { x: W / 2, y: 232, html: v("ζ") + "(" + v("s") + ") = 0", size: 120, align: "center", valign: "middle" });
    } else if (o.formula !== false) {
      fm = K.formula(hd, { x: W / 2, y: 100, html: v("ζ") + "(" + v("s") + ") = 0,&nbsp; 0 &lt; Re(" + v("s") + ") &lt; 1" + arrow() + "Re(" + v("s") + ") = ½", size: size, align: "center", valign: "middle" });
    }
    if (fm) fm.el.style.opacity = "1";
    hd.w = W; hd.h = H; hd.formulaEl = fm;
    var P = { x: 0, y: 0, sx: 1, sy: 1, r: 0 };
    gsap.set(el, { transformOrigin: (W / 2) + "px " + (H / 2) + "px" });
    function pose(p) { return { x: p.x, y: p.y, scaleX: p.sx, scaleY: p.sy, rotation: p.r }; }
    hd.appear = function (tl, t) { K.ft(tl, el, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t); return t; };
    hd.go = function (tl, t, to, q) {
      q = q || {}; var d = q.dur == null ? 0.8 : q.dur, a = Object.assign({}, P), b = Object.assign({}, P);
      if (to.x != null) b.x = to.x; if (to.y != null) b.y = to.y; if (to.rot != null) b.r = to.rot;
      if (to.scale != null) { b.sx = to.scale; b.sy = to.scale; }
      if (to.scaleX != null) b.sx = to.scaleX; if (to.scaleY != null) b.sy = to.scaleY;
      var tw = pose(b); tw.duration = d; tw.ease = q.ease || "power3.inOut"; K.ft(tl, el, pose(a), tw, t);
      P = b; return t + d;
    };
    hd.slideIn = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.6 : q.dur, fx = q.from == null ? 1100 : q.from;
      K.ft(tl, el, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t);
      K.ft(tl, el, { x: fx, rotation: 3 }, { x: 0, rotation: 0, duration: d, ease: "power3.out" }, t);
      return t + d;
    };
    hd.stamp = function (tl, t, q) {
      q = q || {};
      var st = K.date(parent, { x: X + W - 36, y: Y + 10, text: q.text || "2024-05", size: 48, align: "right", rot: -3 });
      K.ft(tl, st.el, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.12, ease: "power2.out" }, t);
      hd.stampEl = st; return t + 0.12;
    };
    hd.drawer = function (tl, t, q) {
      q = q || {};
      var dx = q.x == null ? 510 : q.x, dy = q.y == null ? 560 : q.y, dw = q.w || 900, dh = q.h || 260, r = K.rng(2024), n = 60, slot = 38;
      var d = K.obj(parent, "n-card-drawer", { x: 0, y: 0, show: true }), s = K.svgIn(d.el, 1920, 1080), g = K.sv("g", { opacity: 0 }, s);
      var box = K.drawable(K.sv("path", { d: "M" + dx + " " + dy + " H" + (dx + dw) + " V" + (dy + dh) + " H" + dx + " Z", fill: "none", "stroke-width": 4, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, s));
      var hx = dx + dw / 2 - 70, handle = K.drawable(K.sv("path", { d: "M" + hx + " " + (dy + dh) + " V" + (dy + dh + 20) + " Q" + hx + " " + (dy + dh + 28) + " " + (hx + 8) + " " + (dy + dh + 28) + " H" + (hx + 132) + " Q" + (hx + 140) + " " + (dy + dh + 28) + " " + (hx + 140) + " " + (dy + dh + 20) + " V" + (dy + dh), fill: "none", "stroke-width": 3.5, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s));
      var edges = [];
      for (var k = 0; k < n; k++) {
        if (k === slot) continue;
        var xx = dx + 34 + k * ((dw - 68) / (n - 1)), top = dy + 24 + (r() - 0.5) * 8;
        edges.push(K.sv("path", { d: "M" + f1(xx) + " " + f1(top) + " V" + f1(dy + dh - 14 + (r() - 0.5) * 6), fill: "none", "stroke-width": 1.6, "stroke-linecap": "round", style: "stroke:var(--fg)" }, g));
      }
      hd.edges = edges;
      var sx = dx + 34 + slot * ((dw - 68) / (n - 1)), slotLine = K.sv("path", { d: "M" + f1(sx) + " " + (dy + 22) + " V" + (dy + dh - 12), fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)", opacity: 0 }, s);
      hd.slot = { x: sx, y1: dy + 22, y2: dy + dh - 12 }; hd.slotEl = slotLine; hd.drawerEl = d;
      hd.drawerBox = { x: dx, y: dy, w: dw, h: dh };
      K.draw(tl, t, box, { dur: 0.5 }); K.draw(tl, t + 0.3, handle, { dur: 0.4 });
      K.ft(tl, g, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, t + 0.3);
      return t + 0.8;
    };
    /* the card in the drawer: card centre goes to (slot.x, mid-height), scale so that its height fits the drawer */
    function slotPose() {
      var k = (hd.slot.y2 - hd.slot.y1 + 8) / H, mid = (hd.slot.y1 + hd.slot.y2) / 2;
      return { x: hd.slot.x - (X + W / 2), y: mid - (Y + H / 2), k: k };
    }
    hd.file = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 1.0 : q.dur, sp = slotPose();
      var t1 = t + d * 0.55;
      hd.go(tl, t, { x: sp.x, y: sp.y, scale: sp.k, rot: 0 }, { dur: d * 0.55, ease: "power2.inOut" });
      hd.go(tl, t1, { scaleX: 0.01 }, { dur: d * 0.35, ease: "power2.in" });
      if (fm) K.ft(tl, fm.el, { opacity: 1 }, { opacity: 0, duration: d * 0.25, ease: "power1.in" }, t + d * 0.3);
      K.ft(tl, el, { opacity: 1 }, { opacity: 0, duration: 0.001 }, t + d * 0.9);
      K.ft(tl, hd.slotEl, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t + d * 0.9);
      return t + d;
    };
    hd.rise = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.9 : q.dur;
      K.ft(tl, hd.slotEl, { opacity: 1 }, { opacity: 0, duration: 0.001 }, t);
      K.ft(tl, el, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t);
      if (fm) K.ft(tl, fm.el, { opacity: 0 }, { opacity: 1, duration: d * 0.4, ease: "power1.out" }, t + d * 0.4);
      hd.go(tl, t, { scaleX: slotPose().k }, { dur: d * 0.4, ease: "power2.out" });
      return t + d * 0.4;
    };
    hd.tickAt = function (tl, t, q) {
      var s = (q.size || 56) / 40, ox = q.x, oy = q.y, tk = K.obj(parent, "n-card-tick", { x: 0, y: 0, show: true }), sv2 = K.svgIn(tk.el, 1920, 1080);
      var d = "M" + f1(ox - 20 * s) + " " + f1(oy + 2 * s) + " L" + f1(ox - 6 * s) + " " + f1(oy + 20 * s) + " L" + f1(ox + 22 * s) + " " + f1(oy - 22 * s);
      var halo = K.drawable(K.sv("path", { d: d, fill: "none", "stroke-width": 6 * s + 14, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--bg)" }, sv2));
      var p = K.drawable(K.sv("path", { d: d, fill: "none", "stroke-width": 6 * Math.max(1, s * 0.8), "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--fg)" }, sv2));
      K.draw(tl, t, halo, { dur: q.dur || 0.4 });
      return K.draw(tl, t, p, { dur: q.dur || 0.4 });
    };
    /* the blank cards ripple, as a thumb runs along them: each edge lifts and settles, left to right */
    hd.riffle = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 1.4 : q.dur, e = hd.edges, st = (d - 0.35) / e.length, j;
      for (j = 0; j < e.length; j++) {
        K.ft(tl, e[j], { y: 0 }, { y: -(q.lift || 16), duration: 0.17, ease: "power2.out" }, t + j * st);
        K.ft(tl, e[j], { y: -(q.lift || 16) }, { y: 0, duration: 0.18, ease: "power2.in" }, t + j * st + 0.17);
      }
      return t + d;
    };
    hd.out = function (tl, t, q) { var d = (q && q.dur) || 0.4; K.ft(tl, el, { opacity: 1 }, { opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };
    return hd;
  };
})(window.EP);
