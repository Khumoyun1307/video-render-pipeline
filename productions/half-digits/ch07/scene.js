/* ch07 "Two numbers": the scan plate (PL), two unscaled windows then rescaled (WK), print flip, one complex number (PL),
   Riemann's request (RC, version A p. 680 / B plate with ticks), 14.1 at full bleed (CT). Data: d_scanA, d_windowsA.
   Text: numerals, `grows`, `turns`, the slip. No red. */
(function () {
  var at = K.at, ft = K.ft;
  var VERSION = { suggested: "A" };                 // beat 11: "A" = p. 680 (K.archive), "B" = the small plate with ticks (kept behind the switch)
  var tl = K.begin({ register: "plate", drift: 0 });
  /* ink-only filter for the p. 680 page: white (after the CSS grayscale/brightness/contrast) becomes transparent, type keeps the ink colour */
  (function () {
    if (document.getElementById("hfInkDefs")) return;
    var ns = "http://www.w3.org/2000/svg", sv = document.createElementNS(ns, "svg"); sv.setAttribute("id", "hfInkDefs");
    sv.setAttribute("width", "0"); sv.setAttribute("height", "0"); sv.setAttribute("style", "position:absolute;left:0;top:0");
    sv.setAttribute("data-layout-ignore", "");
    sv.innerHTML = '<filter id="hfInk" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.125  0 0 0 0 0.18  -0.36 -0.708 -0.132 0 1.12"/></filter>';
    document.body.appendChild(sv);
  })();
  /* J0: frame 0 is bare paper; the plate border draws in with the first content */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  K.ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.inOut" }, 0.2);
  var SC = K.data("d_scanA"), WN = K.data("d_windowsA");

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function io2(p) { p = clamp01(p); return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function ovl(parent, x, y, w, h) { var hd = K.obj(parent, "k-ovl", { x: x, y: y, w: w, h: h, show: true }); hd.svg = K.svgIn(hd.el, w, h); return hd; }

  /* cue times */
  var tCar = at("carries", 0.2), tPitch = at("pitch", 3.4), tFour = at("fourteen", 6.7) + 0.35, t21 = at("twentyone", 10.13), t25 = at("twentyfive", 11.41);
  var tGrows = at("grows", 14.26), tSteady = at("steady", 18.37), tHalf = at("xhalf", 26.52), tHold = at("hold", 28.43);
  var tBundle = at("bundle", 30.57), tFirst = at("firstpart", 34.9), tTurn = at("turning", 36.44), tSlow = at("slowest", 38.5);
  var tSug = at("suggested", 43.32), tInf = at("influence", 48.47), tStrange = at("strange", 54.4), tWhere = at("where", 57.96);

  /* ================= 7A, plate: beats 1-2 ================= */
  var sA = K.scene("plate");
  K.show(tl, 0, sA, { dur: 0.001 });
  /* K1 faint rules at the pitch ticks (1 px, behind the plate, no labels) */
  var ro = ovl(sA, 0, 0, 1920, 1080), rl = [];
  [5, 10, 15, 20, 25, 30, 35, 40, 45].forEach(function (g) {
    var X = 160 + (g - SC.g0) / (SC.g1 - SC.g0) * 1600;
    rl.push(K.sv("path", { d: "M" + X.toFixed(1) + " 300 V660", fill: "none", "stroke-width": 1, style: "stroke:var(--fg);opacity:0" }, ro.svg));
  });
  ft(tl, rl, { opacity: 0 }, { opacity: 0.14, duration: 0.9, ease: "power1.out" }, tCar);
  var pl = K.scanPlate(sA, { data: SC, x: 160, y: 300, w: 1600, h: 360, amax: 0.16 });
  pl["in"](tl, tCar, { dur: 0.9 });
  /* hump labels: built here (the kit's own plate labels stay invisible in this build) */
  var STAG = [0, 0, 0, 36, 0, 0, 36, 0];
  var HL = SC.humps.map(function (h, hi) {
    var l = K.num(sA, { x: 160 + pl.X(h.g), y: 300 + pl.Ya(h.a) - 14 - STAG[hi], text: h.g.toFixed(2), size: 36, align: "center", valign: "bottom" });
    l.el.style.opacity = "0"; l.el.style.webkitTextStroke = "9px var(--paper)"; l.el.style.paintOrder = "stroke fill";   /* paper halo: the faint rules never cut a numeral */
    return l;
  });
  K.fadeIn(tl, tCar + 1.2, HL.map(function (l) { return l.el; }), { dur: 0.4, stagger: 0.12 });
  function lift(t, i, dy, size) { ft(tl, HL[i].el, { y: 0, scale: 1 }, { y: -dy, scale: size / 36, transformOrigin: "50% 100%", duration: 0.6, ease: "power2.out" }, t); }
  lift(tFour, 0, 40, 64); lift(t21, 1, 24, 52); lift(t25, 2, 24, 52);

  /* ================= 7A, working: beats 3-5, two windows ================= */
  var tFlip = tGrows;                                      // the flip to ink starts on the cue and runs 0.8 s; the windows move follows it
  K.tx.ink(tl, tFlip, { dur: 0.8 });
  K.hide(tl, tFlip + 0.4, sA, { dur: 0.05 });
  var sB = K.scene("windows");
  K.show(tl, tFlip + 0.4, sB, { dur: 0.05 });
  var WG = [9, 19], WW = 760, WX = [120, 1040], BY = 780, KP = 40 / WN.plain[0].hump, KR = 450 / WN.rescaled[0].hump;
  var wo = ovl(sB, 0, 0, 1920, 1080), Wg = K.sv("g", {}, wo.svg);
  var winLines = [], winBases = [];
  var wins = [0, 2].map(function (idx, k) {
    var fill = K.sv("path", { d: "M0 0", style: "fill:var(--fg);opacity:.14" }, Wg);
    var line = K.sv("path", { d: "M0 0", fill: "none", "stroke-width": 3, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke", style: "stroke:var(--fg)" }, Wg);
    winLines.push(line);
    winBases.push(K.sv("path", { d: "M" + WX[k] + " " + BY + " H" + (WX[k] + WW), fill: "none", "stroke-width": 2.2, "vector-effect": "non-scaling-stroke", style: "stroke:var(--fg)" }, Wg));
    [10, 15].forEach(function (g) { var X = WX[k] + (g - WG[0]) / (WG[1] - WG[0]) * WW; K.sv("path", { d: "M" + X + " " + BY + " v12", fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg)" }, Wg); });
    return { idx: idx, k: k, fill: fill, line: line };
  });
  var i0 = Math.round((WG[0] - WN.g0) / WN.dg), i1 = Math.round((WG[1] - WN.g0) / WN.dg);
  function winPath(w, e) {
    var P = WN.plain[w.idx].amp, R = WN.rescaled[w.idx].amp, d = "", i;
    for (i = i0; i <= i1; i++) {
      var X = WX[w.k] + (i - i0) / (i1 - i0) * WW, Y = BY - ((1 - e) * P[i] * KP + e * R[i] * KR);
      d += (i > i0 ? " L" : "M") + X.toFixed(1) + " " + Y.toFixed(1);
    }
    return { line: d, fill: d + " L" + (WX[w.k] + WW) + " " + BY + " L" + WX[w.k] + " " + BY + " Z" };
  }
  var camTop = BY - (WN.plain[2].hump * KP) + 250;                       // world y of the camera centre when the tall hump's top is in frame
  var tUp = tFlip + 1.8;
  K.cam.to(tl, tUp, { x: 960, y: camTop, zoom: 1 }, { dur: tSteady - tUp - 0.05, ease: "power2.inOut" });                  // up the tall hump once the flip has finished
  K.cam.to(tl, tSteady, { x: 960, y: 540, zoom: 1 }, { dur: 1.3, ease: "power1.inOut" });                 // beat 4: back as the right hump falls
  /* the windows are clipped to the plate interior in screen space (static clip on the drift layer; the camera does not move it) */
  K.driftEl.style.clipPath = "inset(68px)";
  /* a soft 40 px fade at the clip edge, so a hump running up to the plate border fades out instead of ending as a flat slab */
  K.driftEl.style.webkitMaskImage = "linear-gradient(to bottom, transparent 68px, #000 108px)"; K.driftEl.style.maskImage = K.driftEl.style.webkitMaskImage;

  /* ½ between the equal humps, then the print flip */
  var half = K.formula(sB, { x: 960, y: 600, html: K.tex.half, size: 140, align: "center", valign: "middle" });
  half.el.style.opacity = "0";
  K.fadeIn(tl, tHalf, [half.el], { dur: 0.4 });
  K.tx.print(tl, tHold, { dur: 0.8 });

  /* ================= 7B, plate: one complex number ================= */
  var XL = 570, FY = 420;
  var rest = K.formula(sB, { x: XL + 130, y: FY, html: "+ 14.1… " + K.tex.v("i"), size: 140, align: "left", valign: "middle" });
  rest.el.style.opacity = "0";
  var hx = XL + 54;
  ft(tl, half.el, { x: 0, y: 0 }, { x: hx - 960, y: FY - 600, duration: 0.9, ease: "power2.inOut" }, tBundle);
  var tType = at("bundle", 30.57) + 2.7;
  tl.set(rest.el, { opacity: 1 }, tType - 0.01);
  K.wipeIn(tl, tType, rest.el, { dur: 0.9, ease: "none" });
  /* the equal-humps picture shrinks to a copy at lower left */
  ft(tl, Wg, { x: 0, y: 0, scale: 1 }, { x: 80, y: 560, scale: 1 / 3, duration: 1.3, ease: "power2.inOut", svgOrigin: "0 0" }, tBundle + 0.2);
  ft(tl, winLines, { strokeWidth: 3 }, { strokeWidth: 2, duration: 1.3, ease: "power2.inOut" }, tBundle + 0.2);
  ft(tl, winBases, { strokeWidth: 2.2 }, { strokeWidth: 2, duration: 1.3, ease: "power2.inOut" }, tBundle + 0.2);

  function label(x, y, text, t) {
    var l = K.num(sB, { x: x, y: y, text: text, size: 40, align: "center", valign: "middle" });
    l.el.style.fontStyle = "italic"; l.el.style.opacity = "0"; K.fadeIn(tl, t, [l.el], { dur: 0.5 }); return l;
  }
  function rule(x1, y1, x2, y2, t) {
    var r = K.sv("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg2)" }, wo.svg);
    K.drawable(r); K.draw(tl, t, [r], { dur: 0.6 });
  }
  label(hx, 560, "grows", tFirst);
  rule(hx, 588, 556, 664, tFirst + 0.1);
  var turnX = XL + 130 + 272;
  label(turnX, 560, "turns", tTurn);
  /* small copy of the 14.12 hump at lower right */
  var cp = ovl(sB, 1240, 620, 560, 220), CX0 = 9, CX1 = 19, ck = 150 / SC.humps[0].a, cd = "";
  var gi0 = Math.round((CX0 - SC.g0) / SC.dg), gi1 = Math.round((CX1 - SC.g0) / SC.dg);
  for (var gi = gi0; gi <= gi1; gi++) cd += (gi > gi0 ? " L" : "M") + ((gi - gi0) / (gi1 - gi0) * 560).toFixed(1) + " " + (200 - SC.amp[gi] * ck).toFixed(1);
  K.sv("path", { d: cd + " L560 200 L0 200 Z", style: "fill:var(--fg);opacity:.14" }, cp.svg);
  K.sv("path", { d: cd, fill: "none", "stroke-width": 2, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, cp.svg);
  K.sv("path", { d: "M0 200 H560", fill: "none", "stroke-width": 2, style: "stroke:var(--fg)" }, cp.svg);
  cp.el.style.opacity = "0"; K.fadeIn(tl, tTurn + 0.1, [cp.el], { dur: 0.6 });
  rule(turnX, 588, 1527, 664, tTurn + 0.1);

  /* ================= 7C, record: Riemann's request ================= */
  var tRec = tSug - 0.9;
  K.register(tl, tRec, "record", { dur: 0.6 });
  K.fadeOut(tl, tRec, [sB.el], { dur: 0.5 });
  var sC = K.scene("record");
  K.show(tl, tRec + 0.3, sC, { dur: 0.3 });
  var slip = K.slip(sC, { text: "RIEMANN · 1859" });
  slip["in"](tl, tSug + 0.2);
  if (VERSION.suggested === "A") {
    var f = K.archive(sC, { id: "f680", x: 560, y: 150, w: 1200, h: 742, src: "assets/img/riemann_1859_p680.jpg", alt: "Riemann, 1859, p. 680", blend: "multiply", flat: true, srcW: 1280, srcH: 791 });
    f["in"](tl, tSug - 0.1);
    f.push(tl, tSug - 0.1, { to: 1.04, dur: tStrange - tSug + 0.1 });
    f.windows(tl, tInf - 0.2, [{ x: 811, y: 394, w: 316, h: 40 }, { x: 305, y: 471, w: 290, h: 40 }], { dur: 0.8, opacity: 0.7 });
  } else {
    var pb = K.scanPlate(sC, { data: SC, x: 560, y: 380, w: 800, h: 240, amax: 0.16 });
    pb["in"](tl, tSug, { dur: 1.0 });
    SC.humps.forEach(function (h, i) {
      var X = 560 + pb.X(h.g), Y = 380 + pb.Ya(h.a) - 60;
      var tk = K.sv("path", { d: "M" + X.toFixed(1) + " " + Y.toFixed(1) + " v28", fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, ovl(sC, 0, 0, 1920, 1080).svg);
      K.drawable(tk); K.draw(tl, tSug + 1.2 + i * 0.4, [tk], { dur: 0.35 });
    });
  }

  /* ================= 7D, counter: 14.1 at full bleed ================= */
  K.register(tl, tStrange, "counter", { dur: 0.01 });
  K.hide(tl, tStrange, sC, { dur: 0.01 });
  var sD = K.scene("big");
  K.show(tl, tStrange, sD, { dur: 0.01 });
  var big = K.num(sD, { x: 960, y: 540, text: "14.1", size: 400, align: "center", valign: "middle" });
  big.el.style.opacity = "1";

  /* every moving shape that depends on history is a function of the time alone */
  var DRs = { p: 0 };
  K.drive(tl, 0, DRs, { p: 0 }, { p: 1 }, K.dur, "none", function () {
    var t = DRs.p * K.dur, e = io2((t - tSteady) / 1.3);
    wins.forEach(function (w) { var p = winPath(w, e); w.line.setAttribute("d", p.line); w.fill.setAttribute("d", p.fill); });
  });

  K.joinOut(tl);
  K.end();
})();
