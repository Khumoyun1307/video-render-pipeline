/* N-COPIES (storyboard section 3, N-COPIES): EP.copies.  OWNER: B4, and only B4 edits this file.
   Used by: ch09 (they load assets/ep/comp/n_copies.js and call EP.copies; they never edit it). STATUS: BUILT (B4, 2026-12-07).

   var c = EP.copies(parent, { cx: 960, cy: 470 })       no text, no count on screen (40 stands for "dozens", schematic by ruling 5)
   Methods (tl, t, opts) -> end time:
     c.pile(tl, t, {dur:0.01})         the ink stack lies where the sieve's pile lay (60 bars, x 760..1160, y 460..820; 6 px pitch)
     c.press(tl, t, {dur:0.9})         the stack presses into ONE block 160 x 220 with a hairline pattern (70 rules, widths from K.rng(1122))
     c.arrive(tl, t, {dur:0.6, stagger:0.04})   the block shrinks into the grid and 40 copies of exactly the same block (scale 0.5, each with a
                                       tiny blank slip) fly in from all four edges to a loose 8 x 5 grid over x 200..1720, y 180..760
     c.merge(tl, t, {dur:0.8})         on "identical": all 40 slide to the centre and stack with zero offset (one crisp block, scale 1.5)
     c.out(tl, t, {dur})
   One <symbol> carries the block, so every copy is drawn by the very same shapes. Deterministic, seek-safe, CSS-variable colours. */
window.EP = window.EP || {};
(function (EP) {
  var UID = 0, BW = 160, BH = 220, SC = 0.62, NC = 40;
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  EP.copies = function (parent, o) {
    o = o || {};
    var cx = o.cx == null ? 960 : o.cx, cy = o.cy == null ? 470 : o.cy, uid = ++UID, sid = "ncp-" + uid;
    var hd = K.obj(parent, "n-copies", { x: 0, y: 0, show: true });
    var svg = K.svgIn(hd.el, 1920, 1080), defs = K.sv("defs", {}, svg);
    /* the block, once */
    var sym = K.sv("g", { id: sid }, defs), r = K.rng(1122), i, d = "";
    K.sv("rect", { x: -BW / 2, y: -BH / 2, width: BW, height: BH, style: "fill:var(--bg);stroke:var(--fg);stroke-width:3" }, sym);
    for (i = 0; i < 70; i++) {
      var y = -BH / 2 + 8 + i * ((BH - 16) / 69), w = (BW - 24) * (0.3 + 0.7 * r());
      d += "M" + f1(-BW / 2 + 12) + " " + f1(y) + " h" + f1(w);
    }
    K.sv("path", { d: d, fill: "none", style: "stroke:var(--fg)", "stroke-width": 1.5 }, sym);
    K.sv("rect", { x: -26, y: BH / 2 - 26, width: 52, height: 16, style: "fill:var(--bg);stroke:var(--fg);stroke-width:2" }, sym);   /* the tiny blank slip */

    /* the pile: 60 ink bars (the sieve's stack) */
    var gP = K.sv("g", { opacity: 0 }, svg), rp = K.rng(5), pd = "";
    for (i = 0; i < 60; i++) {
      var len = Math.round(40 + rp() * 80), px = 960 - len / 2 + (rp() - 0.5) * 24, py = 820 - 6 * i - 1.5;
      pd += "M" + f1(px) + " " + f1(py) + " h" + len;
    }
    K.sv("path", { d: pd, fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)" }, gP);
    var pcx = 960, pcy = (820 + 460) / 2;

    /* the single block, and the 40 copies */
    var one = K.sv("use", { href: "#" + sid, opacity: 0 }, svg);
    gsap.set(one, { x: cx, y: cy, scale: 1.6 });
    var cps = [], gx = 8, gy = 5, ed = [];
    for (i = 0; i < NC; i++) {
      var col = i % gx, row = Math.floor(i / gx), tx = 960 + (col - 3.5) * 205, ty = 205 + row * 150;
      var dx = tx - 960, dy = ty - 540, ex, ey, kx = dx === 0 ? 1e9 : (960 + 200) / Math.abs(dx), ky = dy === 0 ? 1e9 : (540 + 200) / Math.abs(dy), k = Math.min(kx, ky);
      ex = 960 + dx * k; ey = 540 + dy * k;                  /* straight out along the line from the centre, past the frame edge */
      var u = K.sv("use", { href: "#" + sid, opacity: 0 }, svg);
      gsap.set(u, { x: ex, y: ey, scale: SC });
      cps.push({ el: u, tx: tx, ty: ty, ex: ex, ey: ey });
    }

    hd.pile = function (tl, t, q) { var dd = (q && q.dur) || 0.01; K.ft(tl, gP, { opacity: 0 }, { opacity: 1, duration: Math.max(dd, 0.001) }, t); return t + dd; };
    hd.press = function (tl, t, q) {
      q = q || {}; var dd = q.dur == null ? 0.9 : q.dur, kx = BW * 1.6 / 400, ky = BH * 1.6 / 360;
      K.ft(tl, gP, { scaleX: 1, scaleY: 1, y: 0 }, { scaleX: kx, scaleY: ky, y: cy - pcy, duration: dd * 0.8, ease: "power3.in" }, t);
      K.ft(tl, gP, { opacity: 1 }, { opacity: 0, duration: dd * 0.3, ease: "none" }, t + dd * 0.7);
      K.ft(tl, one, { opacity: 0 }, { opacity: 1, duration: dd * 0.3, ease: "none" }, t + dd * 0.7);
      return t + dd;
    };
    hd.arrive = function (tl, t, q) {
      q = q || {}; var dd = q.dur == null ? 0.6 : q.dur, st = q.stagger == null ? 0.04 : q.stagger, end = t, j;
      K.ft(tl, one, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "none" }, t);
      for (j = 0; j < cps.length; j++) {
        var c = cps[j], t0 = t + j * st;
        tl.set(c.el, { opacity: 1 }, t0);
        K.ft(tl, c.el, { x: c.ex, y: c.ey }, { x: c.tx, y: c.ty, duration: dd, ease: "power3.out" }, t0);
        end = Math.max(end, t0 + dd);
      }
      return end;
    };
    hd.merge = function (tl, t, q) {
      q = q || {}; var dd = q.dur == null ? 0.8 : q.dur, j;
      for (j = 0; j < cps.length; j++) {
        var c = cps[j];
        K.ft(tl, c.el, { x: c.tx, y: c.ty, scale: SC }, { x: cx, y: cy, scale: 2.5, duration: dd, ease: "power3.inOut" }, t);
      }
      return t + dd;
    };
    hd.out = function (tl, t, q) { var dd = (q && q.dur) || 0.4; K.ft(tl, svg, { opacity: 1 }, { opacity: 0, duration: dd, ease: "power2.in" }, t); return t + dd; };
    return hd;
  };
})(window.EP);
