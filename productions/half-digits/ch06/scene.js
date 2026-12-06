/* ch06 "The leftover": J2 in (the sheared band), PL -> WK (the scan) -> PL (taking waves away), J0 out.
   Every number is setting A (d_leftoverA, d_scanA, d_subA). No red. Text: numerals only. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", drift: 0 });
  var L = K.data("d_leftoverA"), SC = K.data("d_scanA"), SB = K.data("d_subA"), ST = K.data("d_staircase");
  var P = L.path, N = 960;

  /* ---------- helpers ---------- */
  function lerp(a, b, f) { return a + (b - a) * f; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function size(hd, w, h) { hd.el.style.width = w + "px"; hd.el.style.height = h + "px"; }
  function ovl(parent, x, y, w, h) { var hd = K.obj(parent, "k-ovl", { x: x, y: y, w: w, h: h, show: true }); hd.svg = K.svgIn(hd.el, w, h); return hd; }
  function lining(hd) { hd.el.classList.add("k-lining"); hd.el.style.opacity = "0"; return hd; }
  function mix(a, b, f) { var r = new Array(a.length); for (var i = 0; i < a.length; i++) r[i] = a[i] + (b[i] - a[i]) * f; return r; }

  /* ---------- J2 geometry (identical to ch05's last frame) ---------- */
  var AXX = 240, AXY = 130, AXW = 1520, AXH = 660, X0 = L.x0, X1 = L.x1, LN = Math.log(X1 / X0);
  function pxLin(v) { return AXW * (v - X0) / (X1 - X0); }
  function pxLog(v) { return AXW * Math.log(v / X0) / LN; }
  function pxW(v, w) { return (1 - w) * pxLin(v) + w * pxLog(v); }

  var s1 = K.scene("a");
  tl.set(s1.el, { autoAlpha: 1 }, 0);                 // J2: the very first frame already shows the band
  var ax = K.axes(s1, { x: AXX, y: AXY, w: AXW, h: AXH, x0: X0, x1: X1, y0: -1600, y1: 1600, frame: "y", zero: true,
    yticks: L.a0_range.ticks, ylabels: ["−1500", "0", "1500"], size: 36 });
  tl.set(ax.lines, { strokeDashoffset: 0 }, 0);
  ax.labels.forEach(function (e) { e.classList.add("k-lining"); });
  tl.set(ax.labels, { opacity: 1 }, 0);

  var b = K.band(ax, { min: P[0].min, max: P[0].max });
  size(b, AXW, AXH); b.el.style.opacity = "1";
  var b2 = K.band(ax, { min: P[0].min, max: P[0].max });                  // the copy that redraws left to right (beat 1)
  size(b2, AXW, AXH);

  /* x axis: baseline, linear ticks, octave ticks, decade ticks (one overlay svg) */
  var xo = ovl(s1, AXX, AXY, AXW, AXH + 40);
  var xline = K.drawable(K.sv("path", { d: "M0 " + AXH + " H" + AXW, fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, xo.svg));
  function tickPath(x) { return K.drawable(K.sv("path", { d: "M" + x.toFixed(1) + " " + AXH + " v12", fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg)" }, xo.svg)); }
  function tickLab(x, text, align) { var l = lining(K.num(s1, { x: AXX + x, y: AXY + AXH + 22, text: text, size: 36, align: align || "center" })); return l; }
  var linV = [2000000, 4000000, 6000000, 8000000, 10000000], linT = [], linL = [];
  linV.forEach(function (v, i) {
    linT.push(tickPath(pxLin(v)));
    var last = i === linV.length - 1;
    linL.push(tickLab(last ? AXW + 40 : pxLin(v), String(v), last ? "right" : "center"));
  });
  var octT = [], octL = [];
  L.octave_ticks.forEach(function (v, i) { octT.push(tickPath(pxLog(v))); if (i < 6) octL.push(tickLab(pxLog(v), String(v))); });
  var decT = [], decL = [];
  L.decade_ticks.forEach(function (v, i) { decT.push(tickPath(pxLog(v))); var last = i === L.decade_ticks.length - 1; decL.push(tickLab(last ? AXW + 40 : pxLog(v), String(v), last ? "right" : "center")); });

  /* the grey guide, drawn on the plain leftover only, 20 .. 10^7, bare symbol beside it (storyboard 6a) */
  var gc = L.guide.c_all, go = ovl(s1, AXX, AXY, AXW, AXH);
  var gcl = K.sv("clipPath", { id: "gclip" }, go.svg); K.sv("rect", { x: 0, y: 0, width: AXW, height: AXH }, gcl);
  var gg = K.sv("g", { "clip-path": "url(#gclip)" }, go.svg), gu = "", gl = "";
  for (var gi = 0; gi <= 400; gi++) {
    var gx = X0 + (X1 - X0) * Math.pow(gi / 400, 2), gv = gc * Math.sqrt(gx), X = pxLin(gx), Yu = AXH * (1 - (gv + 1600) / 3200), Yl = AXH * (1 - (-gv + 1600) / 3200);
    gu += (gi ? " L" : "M") + X.toFixed(1) + " " + Yu.toFixed(1); gl += (gi ? " L" : "M") + X.toFixed(1) + " " + Yl.toFixed(1);
  }
  var gup = K.drawable(K.sv("path", { d: gu, fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg2)" }, gg));
  var glp = K.drawable(K.sv("path", { d: gl, fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg2)" }, gg));
  var gsym = K.formula(s1, { x: AXX + pxLin(1000000), y: AXY + AXH * (1 - (gc * Math.sqrt(1000000) + 1600) / 3200) - 34, html: K.tex.sqrt(K.tex.v("x")), size: 44, color: "fg2", align: "left", valign: "bottom" });
  gsym.el.style.opacity = "0";

  /* ---------- beat 1 noise: the band redraws left to right; the x axis comes in ---------- */
  var tNoise = at("noise", 0.64);
  ft(tl, b.path, { opacity: 1 }, { opacity: 0.12, duration: 0.3, ease: "power1.out" }, tNoise);
  K.wipeIn(tl, tNoise + 0.25, b2.el, { dur: 2.0, ease: "power1.inOut" });
  tl.set(b2.el, { opacity: 0 }, tNoise + 2.3); tl.set(b.path, { opacity: 1 }, tNoise + 2.3);
  K.draw(tl, tNoise + 0.2, xline, { dur: 1.0 });
  K.draw(tl, tNoise + 0.9, linT, { dur: 0.6, stagger: 0.08 });
  K.fadeIn(tl, tNoise + 1.0, linL.map(function (l) { return l.el; }), { dur: 0.5, stagger: 0.08 });
  /* ---------- beat 2 rate: the grey guide widens with the band ---------- */
  var tRate = at("rate", 4.7);
  K.draw(tl, tRate + 1.5, [gup, glp], { dur: 2.2, ease: "power1.inOut" });
  K.fadeIn(tl, tRate + 3.4, gsym.el, { dur: 0.6 });
  K.fadeOut(tl, 12.4, [gup, glp, gsym.el], { dur: 0.6 });

  /* ---------- beats 3-4: ONE move through the 21 frames (a: 0 -> 1/2, then the axis warps to ln x); vertical scale follows the frame ---------- */
  var Rk = P.map(function (f, k) {
    if (k === 0) return 1600;
    if (k >= 10) return 0.85;
    var m = 0; f.min.forEach(function (v) { m = Math.max(m, Math.abs(v)); }); f.max.forEach(function (v) { m = Math.max(m, Math.abs(v)); });
    return m * 1.06;
  });
  var KS = { k: 0 }, KMAX = 16;
  function renderK(kfIn) {
    var kf = clamp(kfIn, 0, KMAX), i = Math.min(KMAX - 1, Math.floor(kf)), f = kf - i, j = i + 1;
    var R = lerp(Rk[i], Rk[j], f), w = lerp(P[i].w, P[j].w, f);
    b.path.setAttribute("d", b.d(mix(P[i].min, P[j].min, f), mix(P[i].max, P[j].max, f), function (v) { return AXH * (1 - (v + R) / (2 * R)); }));
    for (var q = 0; q < linV.length; q++) {
      var x = pxW(linV[q], w);
      linT[q].setAttribute("d", "M" + x.toFixed(1) + " " + AXH + " v12");
      if (q < linV.length - 1) linL[q].el.style.left = (AXX + x) + "px";
    }
  }
  var tShrink = at("shrink", 15.2), tStretch = at("stretch", 20.6);
  var tM0 = tShrink + 0.1, tM1 = tShrink + 4.4, tM2 = tStretch + 1.3;   // k 0..10 with the shrink, 10..16 with the stretch
  /* the move is a pure function of the timeline time (one whole-chapter proxy tween, below), so a seek never depends on history */
  var fa = (tM1 - tM0) / (tM2 - tM0);
  function io(p) { return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function kAt(t) { if (t <= tM0) return 0; if (t >= tM2) return 16; var p = (t - tM0) / (tM2 - tM0); return p < fa ? 10 * io(p / fa) : 10 + 6 * io((p - fa) / (1 - fa)); }
  /* the vertical ticks fade as the shrink begins; the zero line stays */
  K.fadeOut(tl, tShrink, [ax.lines[0], ax.lines[2], ax.lines[3], ax.lines[4]].concat(ax.labels), { dur: 0.6 });
  K.fadeOut(tl, tShrink + 2.3, linL.map(function (l) { return l.el; }), { dur: 0.5 });     // the linear numerals leave before the warp packs them together
  K.fadeOut(tl, tStretch - 0.9, linT, { dur: 0.6 });

  /* ---------- beat 5: octave ticks at equal spacing, then decades ---------- */
  var tEq = at("equal", 23.0), tOct = at("octave", 27.45);
  K.draw(tl, tEq, octT, { dur: 0.5, stagger: 0.11 });
  K.fadeIn(tl, tEq + 0.2, octL.map(function (l) { return l.el; }), { dur: 0.5, stagger: 0.3 });
  ft(tl, octT, { strokeWidth: 1.6 }, { strokeWidth: 3.4, duration: 0.3, ease: "power2.out", stagger: 0.015 }, tOct);
  ft(tl, octT, { strokeWidth: 3.4 }, { strokeWidth: 1.6, duration: 0.4, ease: "power2.inOut", stagger: 0.015 }, tOct + 0.7);
  K.fadeOut(tl, tOct + 1.6, octT.concat(octL.map(function (l) { return l.el; })), { dur: 0.5 });
  K.draw(tl, tOct + 2.0, decT, { dur: 0.5, stagger: 0.07 });
  K.fadeIn(tl, tOct + 2.1, decL.map(function (l) { return l.el; }), { dur: 0.5, stagger: 0.07 });
  /* beats 6-7: hold (p6a, still): nothing moves */

  /* ---------- 6B the scan (Working) ---------- */
  var tTest = at("test", 34.95), tLay = at("lay", 42.2), tSlow = at("slow", 46.66), tS6a = at("s6a", 49.87);
  var s2 = K.scene("scan");
  K.show(tl, tTest - 0.05, s2, { dur: 0.05 });
  var sc = K.scan(s2, { x: 160, y: 0, w: 1600, data: SC, band: L.rescaled, layout: "storyboard", amax: 0.16, bandMax: 0.85 });
  sc.el.style.opacity = "1";
  K.tx.ink(tl, tTest, { dur: 0.8 });
  K.fadeOut(tl, tTest, [ax.lines[1], xo.el].concat(decL.map(function (l) { return l.el; })), { dur: 0.5 });
  /* the band drops into its lane: same envelope, scaled to the lane (y 600..760, x 160..1760) */
  var tDrop = tLay - 0.8, dropEnd = tLay;                     // the band keeps its plate size through the flip and drops into its lane just before the probe
  ft(tl, b.el, { x: 0, y: 0, scaleX: 1, scaleY: 1 }, { x: 160 - AXX, y: 680 - (AXY + AXH / 2), scaleX: 1600 / AXW, scaleY: 80 / (AXH / 2), transformOrigin: "0px " + (AXH / 2) + "px", duration: 0.8, ease: "power2.inOut" }, tDrop);
  tl.set(sc.lanes.band, { opacity: 1 }, dropEnd); K.hide(tl, dropEnd, s1, { dur: 0.001 });

  /* beat 9: the probe lane draws, pitch reading 5 */
  var pclip = sc.svg.querySelector("clipPath rect"), pW = parseFloat(pclip.getAttribute("width"));
  pclip.setAttribute("width", "0");
  tl.set(sc.lanes.probe, { opacity: 1 }, tLay);
  ft(tl, pclip, { attr: { width: 0 } }, { attr: { width: pW }, duration: 1.0, ease: "power1.inOut" }, tLay);
  sc.readout.inner.textContent = "5";
  sc.readout["in"](tl, tLay + 0.6, { dur: 0.4 });
  /* beat 10: meter axis and the cursor at 5 */
  K.fadeIn(tl, tSlow, sc.lanes.meter, { dur: 0.4 });
  K.fadeIn(tl, tSlow + 0.1, sc.labels, { dur: 0.5, stagger: 0.04 });
  /* beat 11-13: 5 -> 13.8 (the silence), then 14.12 */
  var SW = [];
  sweep(tS6a, 5, 13.8, 4.0);
  function sweep(t, ga, gb, d) { SW.push([t, ga, gb, d]); return sc.sweep(tl, t, ga, gb, d); }
  function gOf(t) { var g = 5, i; for (i = 0; i < SW.length; i++) { if (t >= SW[i][0]) g = SW[i][1] + (SW[i][2] - SW[i][1]) * clamp((t - SW[i][0]) / SW[i][3], 0, 1); } return g; }
  var tRings = at("rings", 53.87);
  sweep(tRings, 13.8, 14.12, 1.2);
  sc.hump(tl, tRings + 1.5, 0, { dur: 0.5 });
  /* beat 14: brackets, one cycle of the 14.12 probe after another (labels staggered in two rows) */
  var tCyc = at("cycle", 59.64), tKeep = at("keep", 68.23), rr = Math.exp(2 * Math.PI / 14.12), BY = 768;
  function lanePx(v) { return 160 + 1600 * Math.log(v / X0) / LN; }
  var brs = [], bx = [];
  for (var bk = 0; bk < 10; bk++) {
    var xa = 1000 * Math.pow(rr, bk), xb = 1000 * Math.pow(rr, bk + 1);
    bx.push([lanePx(xa), lanePx(xb)]);
    var br = K.bracket(s2, { x1: lanePx(xa), x2: lanePx(xb), y: BY, h: 10, above: false, width: 2.5 });
    br["in"](tl, tCyc + 0.9 + 0.3 * bk, { dur: 0.3 }); brs.push(br);
  }
  var cyZ = 3, cyCx = (bx[0][0] + bx[9][1]) / 2, cyCy = BY - 20;
  K.cam.to(tl, tCyc - 0.1, { x: cyCx, y: cyCy, zoom: cyZ }, { dur: 1.2, ease: "power2.inOut" });
  var cyLab = [["1000", 0], ["1560", 1], ["2435", 2]];
  var cyEls = brs.map(function (q) { return q.el; });
  cyLab.forEach(function (c, i) {
    var cx = (bx[c[1]][0] + bx[c[1]][1]) / 2, l = lining(K.num(s2, { x: cx, y: BY + 26, text: c[0], size: 36 / cyZ, align: "center", valign: "middle" }));
    l["in"](tl, tCyc + 1.1 + 0.3 * i, { dur: 0.3 }); cyEls.push(l.el);
  });
  K.cam.to(tl, tKeep - 0.7, { x: 960, y: 540, zoom: 1 }, { dur: 1.0, ease: "power2.inOut" });
  K.fadeOut(tl, tKeep - 0.7, cyEls, { dur: 0.6 });
  /* everything is clipped to the plate interior in screen space (static clip on the drift layer; the camera does not move it) */
  K.driftEl.style.clipPath = "inset(68px)";
  /* beats 15-18: the cursor runs on; humps label themselves as the cursor reaches them */
  var tT25 = at("t25", 71.75), tT30 = at("t30", 73.65), tT32 = at("t32", 75.54), tS6b = at("s6b", 79.82), tTw = at("tw1", 70.34);
  sweep(tKeep, 14.12, 21.01, tTw + 0.6 - tKeep);   sc.hump(tl, tTw + 0.65, 1, { dur: 0.4 });
  sweep(tTw + 0.6, 21.01, 25.02, tT25 + 0.65 - (tTw + 0.6));  sc.hump(tl, tT25 + 0.7, 2, { dur: 0.4 });
  sweep(tT25 + 0.65, 25.02, 30.43, tT30 + 1.3 - (tT25 + 0.65)); sc.hump(tl, tT30 + 1.35, 3, { dur: 0.4 });
  sweep(tT30 + 1.3, 30.43, 32.91, tT32 + 1.5 - (tT30 + 1.3)); sc.hump(tl, tT32 + 1.55, 4, { dur: 0.4 });
  [[4, 0, -40], [6, -100, -50]].forEach(function (m) { var e = sc.humps[m[0]].el; e.style.marginLeft = m[1] + "px"; e.style.marginTop = m[2] + "px"; });
  /* beat 18 (the silence): 33 -> 45, three humps, probe fades, print flip in the last 0.8 s */
  var tEnd18 = tS6b + 4.0;
  sweep(tS6b, 32.91, 45, 3.1);
  [[5, 37.61], [6, 40.88], [7, 43.35]].forEach(function (h) { sc.hump(tl, tS6b + (h[1] - 32.91) / (45 - 32.91) * 3.1 + 0.1, h[0], { dur: 0.4 }); });
  K.fadeOut(tl, tEnd18 - 1.3, [sc.lanes.probe, sc.readout.el], { dur: 0.5 });
  K.fadeOut(tl, tEnd18 - 0.9, [sc.cursor, sc.lanes.band], { dur: 0.6 });
  K.tx.print(tl, tEnd18 - 0.8, { dur: 0.8 });

  /* whole-chapter driver: the leftover's move is a function of the time alone (K.drive: seek-safe) */
  var DRs = { p: 0 }, lastK = -1;
  K.drive(tl, 0, DRs, { p: 0 }, { p: 1 }, K.dur, "none", function () {
    var tt = DRs.p * K.dur, kf = kAt(tt);
    if (kf !== lastK) { lastK = kf; renderK(kf); }
    /* the cursor line stops 10 px below a hump label while it passes under it */
    var gcur = gOf(tt), cxp = sc.X(gcur), top = sc.Ym(0.16) - 30, hi;
    for (hi = 0; hi < sc.humps.length; hi++) {
      var hp = SC.humps[hi], mlf = parseFloat(sc.humps[hi].el.style.marginLeft) || 0, mt = parseFloat(sc.humps[hi].el.style.marginTop) || 0, lx = sc.X(hp.g) + 12 + mlf;
      if (cxp >= lx - 6 && cxp <= lx + 106) top = Math.max(top, sc.Ym(hp.a) + mt);
    }
    sc.cursor.setAttribute("d", "M0 " + top.toFixed(1) + " V" + sc.Ym(0).toFixed(1));
  });

  /* ---------- 6C taking waves away (Plate) ---------- */
  var tEvery = at("every", 83.82), tAway = at("away1", 90.39), tSixth = at("sixth", 94.15), tEight = at("eight", 96.97), tRest = at("rest", 100.96);
  var s3 = K.scene("take");
  K.show(tl, tEnd18, s3, { dur: 0.05 });
  /* beat 19: four small images joined by ink rules along the foot (prime column, staircase, band, scan) */
  var TW = 320, TH = 137, TY = 680, TX = [200, 600, 1000, 1400], thumbs = [], TF = TW / 280;
  function thumb(i) {
    var t = ovl(s3, TX[i], TY, TW, TH);
    t.g = K.sv("g", { transform: "scale(" + TF + ")" }, t.svg);
    K.sv("rect", { x: 1, y: 1, width: 278, height: 118, style: "fill:var(--bg);stroke:var(--fg);stroke-width:2" }, t.g);
    t.el.style.opacity = "0"; thumbs.push(t); return t;
  }
  var t0 = thumb(0);
  [["2", 0], ["3", 1], ["5", 2]].forEach(function (p) { var n = K.num(t0, { x: TW / 2, y: 8 + p[1] * 42, text: p[0], size: 36, align: "center" }); n.el.classList.add("k-lining"); n.el.style.opacity = "1"; });
  var t1 = thumb(1), pr = ST.steps_to_100, sd = "M8 112";
  pr.forEach(function (p, ci) { var x = 8 + p / 100 * 264, ya = 112 - (ci + 1) / pr.length * 100; sd += " H" + x.toFixed(1) + " V" + ya.toFixed(1); });
  sd += " H272";
  K.sv("path", { d: sd, fill: "none", "stroke-width": 3, "stroke-linejoin": "miter", style: "stroke:var(--fg)" }, t1.g);
  var t2 = thumb(2), RB = L.rescaled, tp = [], bt = [];
  for (var ti = 0; ti < N; ti++) { var tx = 8 + 264 * (ti + 0.5) / N; tp.push(tx.toFixed(1) + " " + (60 - RB.max[ti] / 0.85 * 50).toFixed(1)); bt.push(tx.toFixed(1) + " " + Math.max(60 - RB.min[ti] / 0.85 * 50, 60 - RB.max[ti] / 0.85 * 50 + 1).toFixed(1)); }
  K.sv("path", { d: "M" + tp.join(" L") + " L" + bt.reverse().join(" L") + " Z", style: "fill:var(--fg)" }, t2.g);
  var t3 = thumb(3), sp = [];
  for (var si = 0; si < SC.amp.length; si += 10) sp.push((si ? "L" : "M") + (8 + 264 * si / (SC.amp.length - 1)).toFixed(1) + " " + (112 - Math.min(SC.amp[si], 0.16) / 0.16 * 100).toFixed(1));
  K.sv("path", { d: sp.join(" "), fill: "none", "stroke-width": 2.6, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, t3.g);
  var rules = [];
  for (var ri = 0; ri < 3; ri++) rules.push(K.line(s3, { x1: TX[ri] + TW, y1: TY + TH / 2, x2: TX[ri + 1], y2: TY + TH / 2, width: 3 }));
  thumbs.forEach(function (t, i) {
    K.enter(tl, tEvery + 0.1 + i * 0.25, t, { from: "left", dist: 70, dur: 0.7 });
    if (i < 3) rules[i]["in"](tl, tEvery + 0.55 + i * 0.25, { dur: 0.4 });
  });
  var chain = thumbs.map(function (t) { return t.el; }).concat(rules.map(function (r) { return r.el; }));
  K.fadeOut(tl, tAway - 0.7, chain, { dur: 0.6 });

  /* beat 20: the plate settles to the top; wave lane over the band lane; the square at right */
  var LX = 160, LW = 1600, LW2 = 1600;
  var plate = K.scanPlate(s3, { data: SC, x: LX, y: 160, w: LW, h: 130, amax: 0.16 });
  plate["in"](tl, tAway + 0.1, { dur: 0.7 }); tl.set(plate.svg, { clipPath: "none" }, tAway + 0.85); plate.labelsIn(tl, tAway + 0.5);
  K.hide(tl, tAway, s2, { dur: 0.5 });
  var ax3 = K.axes(s3, { x: LX, y: 450, w: LW2, h: 190, x0: 0, x1: 1, y0: -0.85, y1: 0.85, frame: "none" });
  var mid3 = K.line(s3, { x1: LX, y1: 545, x2: LX + LW2, y2: 555, width: 1.2, color: "fg3" });
  var ba = K.band(ax3, { min: SB.bands[0].min, max: SB.bands[0].max }); size(ba, LW2, 190);
  var ax2 = K.axes(s3, { x: LX, y: 350, w: LW2, h: 80, x0: 0, x1: 1, y0: -0.4, y1: 0.4, frame: "none" });
  var xs = []; for (var xi = 0; xi < N; xi++) xs.push((xi + 0.5) / N);
  var um = SC.u_min, uM = SC.u_max;
  function waveY(j) { var w = SB.waves[j]; return xs.map(function (_, i) { var u = um + (i + 0.5) / N * (uM - um); return -w.amp * Math.cos(w.g * u - w.phase); }); }
  var wcs = []; for (var wj = 0; wj < 8; wj++) wcs.push(K.curve(ax2, { xs: xs, ys: wj === 0 ? SB.wave1 : waveY(wj), width: 2.6 }));
  /* the share square: own drawing (ink square shrinks in place, the removed strip fades where it was; no tilt) */
  var SQX = 1610, SQY = 700, SQS = 150, sqo = ovl(s3, SQX, SQY, SQS, SQS), sqCur = 0;
  K.sv("rect", { x: 0, y: 0, width: SQS, height: SQS, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 6", style: "stroke:var(--fg2)" }, sqo.svg);
  var sqKept = K.sv("rect", { x: 0, y: 0, width: SQS, height: SQS, style: "fill:var(--fg)" }, sqo.svg);
  sqo.el.style.opacity = "0";
  function sqRemove(t, share, dur) {
    var a = Math.sqrt(1 - sqCur) * SQS, b2 = Math.sqrt(1 - share) * SQS;
    var strip = K.sv("path", { d: "M" + b2.toFixed(1) + " 0 H" + a.toFixed(1) + " V" + a.toFixed(1) + " H0 V" + b2.toFixed(1) + " H" + b2.toFixed(1) + " Z", style: "fill:var(--fg2)", opacity: 0 }, sqo.svg);
    ft(tl, sqKept, { attr: { width: a, height: a } }, { attr: { width: b2, height: b2 }, duration: 0.5, ease: "power2.inOut" }, t);
    ft(tl, strip, { opacity: 0.55 }, { opacity: 0, duration: dur, ease: "power1.in" }, t);
    sqCur = share;
  }
  var p17 = K.num(s3, { x: SQX - 40, y: SQY + SQS / 2, text: "17%", size: 72, align: "right", valign: "middle" }); p17.el.classList.add("k-lining");
  var p46 = K.num(s3, { x: SQX - 40, y: SQY + SQS / 2, text: "46%", size: 72, align: "right", valign: "middle" }); p46.el.classList.add("k-lining");
  mid3["in"](tl, tAway + 0.2, { dur: 0.8 }); K.fadeIn(tl, tAway + 0.2, ba.el, { dur: 0.6 });
  K.fadeIn(tl, tAway + 0.5, sqo.el, { dur: 0.6 });
  /* the first wave: drawn in its own lane, slides down, is subtracted (the band calms only a little) */
  var tWave = tAway + 0.95, tSlide = tAway + 1.9;
  wcs[0].draw(tl, tWave, { dur: 0.9 });
  K.move(tl, tSlide, wcs[0], { dy: 155, dur: 1.2, ease: "power2.inOut" });
  K.fadeOut(tl, tSlide + 0.8, wcs[0].el, { dur: 0.4 });
  ba.morph(tl, tSlide + 0.7, SB.bands[1].min, SB.bands[1].max, { dur: 0.7, ease: "power1.inOut" });
  /* beat 21: a sixth of the variation falls away */
  sqRemove(tSixth, SB.share_exact[0], 0.9);
  p17["in"](tl, tSixth + 0.5, { dur: 0.4 });
  /* beat 22: waves 2 to 8 in quick succession; the square to 46 % */
  var wt = tEight - 0.15, stp = 0.26;
  for (var wk = 1; wk < 8; wk++) {
    var t = wt + (wk - 1) * stp;
    tl.set(wcs[wk].path, { strokeDashoffset: 0 }, t);
    K.fadeIn(tl, t, wcs[wk].el, { dur: 0.1 }); wcs[wk].el.style.opacity = "0";
    K.move(tl, t + 0.04, wcs[wk], { dy: 155, dur: 0.22, ease: "power1.in" });
    K.fadeOut(tl, t + 0.14, wcs[wk].el, { dur: 0.12 });
    ba.morph(tl, t + 0.14, SB.bands[wk + 1].min, SB.bands[wk + 1].max, { dur: stp - 0.02, ease: "none" });
  }
  var tSq = tEight + 2.02;
  sqRemove(tSq, SB.share_exact[7], 1.0);
  K.fadeOut(tl, tSq + 0.3, p17.el, { dur: 0.3 }); p46["in"](tl, tSq + 0.6, { dur: 0.4 });
  /* beat 23: the pitch axis runs on past 45 as a faint dotted line, no data */
  plate.extend(tl, tRest, { dur: 1.0 });
  /* beat 24: before and after, stacked */
  var tStack = tRest + 2.6;
  var ax4 = K.axes(s3, { x: LX, y: 340, w: LW2, h: 190, x0: 0, x1: 1, y0: -0.85, y1: 0.85, frame: "none" });
  var bb = K.band(ax4, { min: SB.bands[0].min, max: SB.bands[0].max }); size(bb, LW2, 190);
  var mid4 = K.line(s3, { x1: LX, y1: 435, x2: LX + LW2, y2: 445, width: 1.2, color: "fg3" });
  /* the 46 % square and its label stay on screen through the s6c hold */
  K.move(tl, tStack, ax3, { dy: 90, dur: 1.0 });
  K.move(tl, tStack, mid3, { dy: 90, dur: 1.0 });
  K.fadeIn(tl, tStack + 0.5, bb.el, { dur: 0.7 }); mid4["in"](tl, tStack + 0.5, { dur: 0.7 });

  K.joinOut(tl, { to: "counter" });   /* J0: scenes, border and any ink ground leave together, last frame is bare paper */
  K.end();
})();
