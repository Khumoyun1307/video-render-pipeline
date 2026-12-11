/* N-SIEVE (storyboard section 3, N-SIEVE): EP.sieve.  OWNER: B4, and only B4 edits this file.
   Used by: ch01, ch08, ch09 (they load assets/ep/comp/n_sieve.js and call EP.sieve; they never edit it). STATUS: BUILT (B4, 2026-12-07).

   var s = EP.sieve(parent, { cy: 358, mesh: "round", label: "LEAN" | false, labelSize: 40, seed: 5 })   parent = a K.scene / part
     The sieve: two ink rails 56 px apart (centre line y = cy), x 410..1510, a mesh pattern between them. Round holes (r 9, pitch 26)
     for the Lean sieve; other meshes: "slots" "square" "diag" "hex" "dash" "tri" (EP.sieve.MESHES). Label right-aligned at x 380.
   Everything is invisible until you call a method. All methods are (tl, t, opts) and return their end time.
     s.in(tl, t, {dur:0.5})              frame + mesh + label fade in (a)
     s.show(tl, t)                       all of it at once (static)
     s.slideIn(tl, t, {dur:0.9})         the frame slides in from the left (other checkers)
     s.drop(tl, t, i, {cys:[...], end:"pile"|"fade"|y, k:slot})   ONE grey bar (length from K.rng(5) by index i) falls, turns ink as it crosses
                                         the mesh (cys = sieve centres it crosses; default [cy]) and lands on the pile slot k (6 px pitch,
                                         from y 820 upward, x 760..1160) or fades at y = end
     s.rain(tl, t, {phases:[{gap:0.5, to:T1}, {gap:0.25, to:T2}, {gap:0.05, to:T3}], cys, end, y0})   drops in a rate ramp (one every 0.5 s, then
                                         0.25 s, then a rain of 20 a second); returns the end time; s.n = bars dropped so far
     s.pileSet(tl, t, n, {dur})          n ink bars already lying on the pile (the stack beneath, 5.08)
     s.pileOut(tl, t, {dur})             the pile fades
     s.reject(tl, t)                     (5.03) a bar with a 10 px break falls, stops on the mesh, an ink strike draws through it, it slides
                                         right off the end into the tray; returns the end time
     s.tick(tl, t, {size:40})            an ink tick (two strokes) at the right end of the sieve, 0.4 s draw
     s.out(tl, t, {dur})                 everything fades
   Geometry on s: s.cy, s.x0, s.x1, s.pile = {x0:760, x1:1160, base:820, pitch:6, cap:60}. Deterministic (K.rng), seek-safe (tweens only). */
window.EP = window.EP || {};
(function (EP) {
  var UID = 0, X0 = 410, X1 = 1510, BAND = 56;
  var PILE0 = { x0: 760, x1: 1160, base: 820, pitch: 6, cap: 60 };
  var MESHES = ["round", "slots", "square", "diag", "hex", "dash", "tri"];
  var INK = "stroke:var(--fg)", FG = "var(--fg)", G2 = "var(--fg2)";
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }

  function meshPattern(defs, kind, id, cy, BAND, big) {
    var y0 = cy - BAND / 2, p, st = INK + ";fill:none;stroke-width:" + (big ? 4 : 2);
    function mk(w, h, tf) { var a = { id: id, patternUnits: "userSpaceOnUse", x: X0, y: y0, width: w, height: h }; if (tf) a.patternTransform = tf; return K.sv("pattern", a, defs); }
    if (kind === "round" && big) { p = mk(52, 55); K.sv("circle", { cx: 26, cy: 27.5, r: 18, style: st }, p); }
    else if (kind === "round") { p = mk(26, 28); K.sv("circle", { cx: 13, cy: 14, r: 9, style: st }, p); }
    else if (kind === "slots") { p = mk(20, 56); K.sv("rect", { x: 6, y: 8, width: 8, height: 40, rx: 4, style: st }, p); }
    else if (kind === "square") { p = mk(28, 28); K.sv("rect", { x: 4, y: 4, width: 20, height: 20, style: st }, p); }
    else if (kind === "diag") { p = mk(16, 56, "rotate(35)"); K.sv("path", { d: "M8 0 V56", style: st + ";stroke-width:2.6" }, p); }
    else if (kind === "hex") { p = mk(32, 28); K.sv("path", { d: "M16 3 L25 8.5 V19.5 L16 25 L7 19.5 V8.5 Z", style: st }, p); }
    else if (kind === "dash") { p = mk(36, 14); K.sv("path", { d: "M5 7 H31", style: st + ";stroke-width:3" }, p); }
    else { p = mk(30, 28); K.sv("path", { d: "M15 4 L26 24 H4 Z", style: st }, p); }       /* tri */
    return p;
  }
  function wob(x0, x1, y, r) {                          /* a hand-ruled rail: tiny wander, deterministic */
    var d = "M" + f1(x0) + " " + f1(y + (r() - 0.5) * 1.6), n = 7, i;
    for (i = 1; i <= n; i++) d += " L" + f1(x0 + (x1 - x0) * i / n) + " " + f1(y + (r() - 0.5) * 1.6);
    return d;
  }

  EP.sieve = function (parent, o) {
    o = o || {};
    var cy = o.cy == null ? 358 : o.cy, kind = o.mesh || "round", uid = ++UID, rr = K.rng((o.seed || 5) + uid * 0);
    var big = !!o.big, BAND = big ? 110 : 56, PILE = big ? { x0: 510, x1: 1410, base: 820, pitch: 10, cap: 30 } : PILE0, TH = big ? 6 : 4;
    var hd = K.obj(parent, "n-sieve", { x: 0, y: 0, show: true });
    var svg = K.svgIn(hd.el, 1920, 1080), defs = K.sv("defs", {}, svg), pid = "nsv-" + uid;
    var rl = K.rng(900 + Math.round(cy));                                   /* rail wander: from the sieve's own place, so two sieves differ */
    var gF = K.sv("g", { opacity: 0 }, svg);                                /* frame: rails, mesh, posts */
    meshPattern(defs, kind, pid, cy, BAND, big);
    K.sv("rect", { x: X0, y: cy - BAND / 2, width: X1 - X0, height: BAND, style: "fill:var(--bg)" }, gF);
    K.sv("rect", { x: X0, y: cy - BAND / 2, width: X1 - X0, height: BAND, style: "fill:url(#" + pid + ")" }, gF);
    K.sv("path", { d: wob(X0, X1, cy - BAND / 2, rl), fill: "none", "stroke-width": big ? 6 : 4, "stroke-linecap": "round", style: INK }, gF);
    K.sv("path", { d: wob(X0, X1, cy + BAND / 2, rl), fill: "none", "stroke-width": big ? 6 : 4, "stroke-linecap": "round", style: INK }, gF);
    K.sv("path", { d: "M" + X0 + " " + (cy - BAND / 2 - 8) + " V" + (cy + BAND / 2 + 8) + " M" + X1 + " " + (cy - BAND / 2 - 8) + " V" + (cy + BAND / 2 + 8), fill: "none", "stroke-width": 4, "stroke-linecap": "round", style: INK }, gF);
    var gB = K.sv("g", {}, svg);                                            /* bars (own groups) */
    var gT = K.sv("g", {}, svg);                                            /* ticks, tray */
    var lab = null;
    if (o.label) lab = big ? K.label(hd, { x: X0, y: cy - BAND / 2 - 46, text: o.label, size: o.labelSize || 52, align: "left", valign: "middle" }) : K.label(hd, { x: 380, y: cy, text: o.label, size: o.labelSize || 40, align: "right", valign: "middle" });

    /* bar geometry by index, the same in every sieve (K.rng(5)) */
    var rg = K.rng(o.seed || 5), LEN = [], PX = [], i;
    for (i = 0; i < 700; i++) { LEN.push(big ? Math.round(300 + rg() * 400) : Math.round(40 + rg() * 80)); PX.push(rg()); }
    hd.cy = cy; hd.x0 = X0; hd.x1 = X1; hd.pile = PILE; hd.n = 0; hd.el.style.zIndex = hd.el.style.zIndex || "";
    function bx(i2) { return 960 - LEN[i2 % 700] / 2 + (PX[i2 % 700] - 0.5) * (big ? 300 : 24); }      /* a neat stack: centred, +-12 px */
    function slotY(k) { return PILE.base - PILE.pitch * Math.min(k, PILE.cap - 1) - 1.5; }
    function barG(i2, color) {                                              /* a bar at its own origin; returns the <g> */
      var len = LEN[i2 % 700], g = K.sv("g", {}, gB);
      K.sv("rect", { x: 0, y: -TH / 2, width: len, height: TH, rx: 1.5, style: "fill:" + color }, g);
      return g;
    }

    hd["in"] = function (tl, t, q) { q = q || {}; var d = q.dur == null ? 0.5 : q.dur; K.ft(tl, gF, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t); if (lab) lab["in"](tl, t + 0.1, { dur: d }); return t + d; };
    hd.show = function (tl, t) { gsap.set(gF, { opacity: 1 }); if (lab) gsap.set(lab.el, { opacity: 1 }); return t; };
    hd.slideIn = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.9 : q.dur;
      K.ft(tl, gF, { x: -1500, opacity: 0 }, { x: 0, opacity: 1, duration: d, ease: "power3.out" }, t);
      if (lab) K.ft(tl, lab.el, { x: -1500, opacity: 0 }, { x: 0, opacity: 1, duration: d, ease: "power3.out" }, t);
      return t + d;
    };
    hd.out = function (tl, t, q) { q = q || {}; var d = q.dur == null ? 0.4 : q.dur; K.ft(tl, [gF, gB, gT], { opacity: 1 }, { opacity: 0, duration: d, ease: "power2.in" }, t); if (lab) K.exit(tl, t, lab, { dur: d }); return t + d; };

    hd.drop = function (tl, t, i2, q) {
      q = q || {};
      var cys = q.cys || [cy], len = LEN[i2 % 700], k = q.k == null ? i2 : q.k, x = q.x == null ? bx(i2) : q.x, y0 = q.y0 == null ? 100 : q.y0;
      var yc = cys[0], toPile = q.end == null || q.end === "pile", yL = toPile ? slotY(k) : (typeof q.end === "number" ? q.end : 1500);
      var g = barG(i2, G2), ink = K.sv("rect", { x: 0, y: -TH / 2, width: len, height: TH, rx: 1.5, style: "fill:" + FG, opacity: 0 }, g);
      var d1 = q.d1 || 0.4, v = 2 * (yc - y0) / d1, d2 = Math.max(0.05, (yL - yc) / v);
      gsap.set(g, { x: x, y: y0, opacity: 0 });
      tl.set(g, { opacity: 1 }, t);
      tl.fromTo(g, { y: y0 }, { y: yc, duration: d1, ease: "power1.in", immediateRender: false }, t);
      tl.fromTo(ink, { opacity: 0 }, { opacity: 1, duration: 0.08, immediateRender: false }, t + d1 - 0.04);
      tl.fromTo(g, { y: yc }, { y: yL, duration: d2, ease: "none", immediateRender: false }, t + d1);
      if (!toPile || k >= PILE.cap) tl.fromTo(g, { opacity: 1 }, { opacity: 0, duration: 0.12, immediateRender: false }, t + d1 + d2 - (toPile ? 0 : 0.04));
      return t + d1 + d2;
    };
    hd.rain = function (tl, t, q) {
      q = q || {}; var ph = q.phases || [{ gap: 0.5, to: t + 3 }], cur = t, end = t, p, n0 = hd.n;
      for (p = 0; p < ph.length; p++) {
        var to = ph[p].to, gap = ph[p].gap;
        while (cur < to - 1e-6) { end = Math.max(end, hd.drop(tl, cur, hd.n, { cys: q.cys, end: q.end, y0: q.y0 })); hd.n++; cur += gap; }
        cur = Math.max(cur, to);
      }
      return end;
    };
    hd.pileSet = function (tl, t, n, q) {
      q = q || {}; var s = hd.n, j, gs = [];
      for (j = s; j < s + n; j++) { var g = barG(j, FG); gsap.set(g, { x: bx(j), y: slotY(j), opacity: 0 }); gs.push(g); }
      hd.n = s + n; hd.pileEls = (hd.pileEls || []).concat(gs);
      K.ft(tl, gs, { opacity: 0 }, { opacity: 1, duration: q.dur == null ? 0.5 : q.dur, ease: "power2.out", stagger: q.stagger || 0 }, t);
      return t + (q.dur == null ? 0.5 : q.dur);
    };
    hd.pileOut = function (tl, t, q) { var d = (q && q.dur) || 0.4; if (hd.pileEls) K.ft(tl, hd.pileEls, { opacity: 1 }, { opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };

    hd.reject = function (tl, t, q) {
      q = q || {};
      var len = big ? 520 : 96, yR = cy - BAND / 2 - (big ? 5 : 4), x = big ? 700 : 900, g = K.sv("g", {}, gB), tray = K.sv("g", {}, gT);
      if (big) { K.sv("rect", { x: 0, y: -3, width: 240, height: 6, rx: 1.5, style: "fill:" + G2 }, g); K.sv("rect", { x: 290, y: -3, width: 230, height: 6, rx: 1.5, style: "fill:" + G2 }, g); }
      else { K.sv("rect", { x: 0, y: -2, width: 40, height: 4, rx: 1.5, style: "fill:" + G2 }, g); K.sv("rect", { x: 50, y: -2, width: 46, height: 4, rx: 1.5, style: "fill:" + G2 }, g); }
      var strike = K.drawable(K.sv("path", { d: big ? "M170 -44 L360 44 M360 -44 L170 44" : "M-6 -14 L30 10 M44 -14 L100 12", fill: "none", "stroke-width": big ? 9 : 3, "stroke-linecap": "round", style: big ? "stroke:" + K.col("red") : INK }, g));
      var trayP = K.drawable(K.sv("path", { d: big ? "M1560 " + (cy - 60) + " V" + (cy + 70) + " H1780 V" + (cy - 60) : "M1560 " + (cy - 28) + " V" + (cy + 32) + " H1680 V" + (cy - 28), fill: "none", "stroke-width": big ? 6 : 4, "stroke-linejoin": "round", style: INK }, tray));
      gsap.set(g, { x: x, y: 100, opacity: 0 });
      tl.set(g, { opacity: 1 }, t);
      tl.fromTo(g, { y: 100 }, { y: yR, duration: 0.42, ease: "power1.in", immediateRender: false }, t);
      K.draw(tl, t + 0.1, trayP, { dur: 0.5 });
      var ts = t + 0.7;
      K.draw(tl, ts, strike, { dur: 0.3, ease: "none" });
      tl.fromTo(g, { x: x }, { x: big ? 1580 : 1590, duration: 0.9, ease: "power2.in", immediateRender: false }, ts + 0.5);
      tl.fromTo(g, { y: yR }, { y: cy + (big ? 40 : 18), duration: 0.9, ease: "power3.in", immediateRender: false }, ts + 0.5);
      return ts + 1.4;
    };
    hd.tick = function (tl, t, q) {
      q = q || {}; var s = (q.size || 40) / 40, ox = q.x == null ? X1 + 90 : q.x, oy = q.y == null ? cy : q.y;
      var p = K.drawable(K.sv("path", { d: "M" + f1(ox - 20 * s) + " " + f1(oy + 2 * s) + " L" + f1(ox - 6 * s) + " " + f1(oy + 20 * s) + " L" + f1(ox + 22 * s) + " " + f1(oy - 22 * s), fill: "none", "stroke-width": 5 * Math.max(0.8, s), "stroke-linecap": "round", "stroke-linejoin": "round", style: INK }, gT));
      return K.draw(tl, t, p, { dur: q.dur || 0.4 });
    };
    return hd;
  };
  EP.sieve.MESHES = MESHES;
})(window.EP);
