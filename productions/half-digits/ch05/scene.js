/* ch05 "A tidier count": the weighted staircase (Plate), pull-back to 10^7, the diagonal, the shear to J2 (the sheared leftover band, held for ch06).
   Data: d_psi (steps, scales), d_leftoverA (path[0] = a 0 band, a0_range). No red. Text: numerals only (step heights, ticks). */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", drift: 0 });
  var PS = K.data("d_psi"), L = K.data("d_leftoverA"), P0 = L.path[0];

  function ovl(parent, x, y, w, h) { var hd = K.obj(parent, "k-ovl", { x: x, y: y, w: w, h: h, show: true }); hd.svg = K.svgIn(hd.el, w, h); return hd; }
  function lining(hd) { hd.el.classList.add("k-lining"); hd.el.style.opacity = "0"; return hd; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function io2(p) { p = clamp01(p); return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function sm(p) { p = clamp01(p); return p * p * (3 - 2 * p); }
  function out2(p) { p = clamp01(p); return 1 - (1 - p) * (1 - p); }

  /* ---------- geometry: the J2 axes (identical to ch06's first frame) ---------- */
  var AXX = 240, AXY = 130, AXW = 1520, AXH = 660, XV0 = 21, XEND = L.x1;
  var s1 = K.scene("one");
  K.show(tl, 0, s1, { dur: 0.45 });
  var ax = K.axes(s1, { x: AXX, y: AXY, w: AXW, h: AXH, x0: L.x0, x1: L.x1, y0: -1600, y1: 1600, frame: "y", zero: true,
    yticks: L.a0_range.ticks, ylabels: ["−1500", "0", "1500"], size: 36 });
  ax.labels.forEach(function (e) { e.classList.add("k-lining"); });

  var b = K.band(ax, { min: P0.min, max: P0.max });
  b.el.style.width = AXW + "px"; b.el.style.height = AXH + "px";

  /* the staircase overlay (local coordinates 0..1520 x 0..660) and the x axis */
  var so = ovl(s1, AXX, AXY, AXW, AXH + 40);
  var G = K.sv("g", {}, so.svg);
  var halo = K.sv("path", { d: "M0 " + AXH + " L" + AXW + " " + AXH, fill: "none", "stroke-width": 8, "stroke-linecap": "butt", style: "stroke:var(--fg2);opacity:0.55" }, G);
  var clipP = K.sv("clipPath", { id: "rv5" }, so.svg), clipR = K.sv("rect", { x: 0, y: -20, width: 0, height: AXH + 40 }, clipP);
  var stair = K.sv("path", { d: "M0 " + AXH, fill: "none", "stroke-width": 3, "stroke-linejoin": "miter", "clip-path": "url(#rv5)", style: "stroke:var(--fg)" }, G);
  var xline = K.drawable(K.sv("path", { d: "M0 " + AXH + " H" + AXW, fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, so.svg));
  var xt = [], xl = [], i;
  for (i = 1; i <= 20; i++) {
    var xx = i / XV0 * AXW;
    xt.push(K.drawable(K.sv("path", { d: "M" + xx.toFixed(1) + " " + AXH + " v12", fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg)" }, so.svg)));
    xl.push(lining(K.num(s1, { x: AXX + xx, y: AXY + AXH + 22, text: String(i), size: 36, align: "center" })));
  }
  var endLab = lining(K.num(s1, { x: AXX + AXW + 40, y: AXY + AXH + 22, text: "10000000", size: 36, align: "right" }));

  /* ---------- the weighted staircase to 20: events (prime steps and prime-power steps) ---------- */
  var PR = [2, 3, 5, 7, 11, 13, 17, 19], PW = [4, 8, 9, 16], PWh = [Math.LN2, Math.LN2, Math.log(3), Math.LN2];
  var EV = [];
  PR.forEach(function (p, k) { EV.push({ x: p, kind: 0, k: k }); });
  PW.forEach(function (p, k) { EV.push({ x: p, kind: 1, k: k }); });
  EV.sort(function (a, c) { return a.x - c.x; });
  var tM0 = at("log", 7.4) + 1.1, tM1 = tM0 + 1.2;
  var tPw = [at("four", 15.91), at("eight", 16.78), at("nine", 17.26), at("sixteen", 18.18)];
  var tDraw0 = at("differently", 3.02), tDraw1 = tDraw0 + 1.0;
  var tWatch = at("watch", 21.7), tPB0 = tWatch + 0.2, tPB1 = at("diagonal", 31.2) - 0.5;
  var tDiag = at("diagonal", 31.2), tS5 = at("s5", 37.09), tSame = at("same", 40.09), tAway = at("away", 46.59);
  var tSh0 = tAway + 0.1, tSh1 = tSh0 + 1.6, tSt0 = tSh1 + 0.1, tSt1 = tSt0 + 1.2;

  function pathA(t) {
    var e = io2((t - tM0) / (tM1 - tM0)), cum = [], tot = 0, hs = [];
    EV.forEach(function (ev) {
      var h = ev.kind === 0 ? lerp(1, Math.log(PR[ev.k]), e) : PWh[ev.k] * out2((t - tPw[ev.k]) / 0.3);
      tot += h; cum.push(tot);
    });
    var top = 1.08 * tot, ky = AXH / top, kx = AXW / XV0, d = "M0 " + AXH, last = 0;
    EV.forEach(function (ev, j) { d += " H" + (ev.x * kx).toFixed(1) + " V" + (AXH - cum[j] * ky).toFixed(1); });
    d += " H" + AXW;
    return d;
  }
  /* the pull-back: finest precomputed zoom that covers Xv (as K.stairZoom does), exactly */
  var SCS = PS.scales;
  function pathB(Xv) {
    var scl = SCS[SCS.length - 1], q, j;
    for (j = 0; j < SCS.length; j++) if (SCS[j].X >= Xv * 0.999) { scl = SCS[j]; break; }
    var arr = scl.psi, n = Math.min(arr.length - 1, Math.ceil(Xv / scl.X * scl.cols));
    var top = arr[Math.min(arr.length - 1, Math.floor(Xv / scl.X * scl.cols))] * 1.08 || 1, kx = AXW / Xv, ky = AXH / top;
    var d = "M0 " + (AXH - arr[0] * ky).toFixed(1), lastv = arr[0];
    for (j = 1; j <= n; j++) {
      var xi = Math.min(AXW, j * scl.X / scl.cols * kx);
      if (arr[j] !== lastv || j === n) { d += " H" + xi.toFixed(1); if (arr[j] !== lastv) { d += " V" + (AXH - arr[j] * ky).toFixed(1); lastv = arr[j]; } }
    }
    return { d: d, ky: ky, top: top };
  }
  var FIN = pathB(XEND), kyF = FIN.ky, topF = FIN.top;                 // the final view: x to 10^7, top = 1.08 psi(10^7)
  var dEnd = 660 - XEND * kyF;                                         // local y of the diagonal at 10^7
  var diagLen = Math.sqrt(AXW * AXW + (AXH - dEnd) * (AXH - dEnd));
  halo.setAttribute("d", "M0 " + AXH + " L" + AXW + " " + dEnd.toFixed(1));
  halo.setAttribute("stroke-dasharray", diagLen.toFixed(1));
  var mShear = XEND / AXW * kyF;                                       // px of lift per px of x that flattens the diagonal

  /* ---------- the scene ---------- */
  var tAx = 0.1;                      /* the plate stands by the first word; the staircase still starts on its cue (tDraw0) */
  /* the chapter opens on bare paper; the plate border comes in together with the axes */
  K.borderEl.style.opacity = "0";
  tl.set(K.borderEl, { opacity: 0 }, 0);
  ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.inOut" }, tAx);
  K.draw(tl, tAx, ax.lines[0], { dur: 0.6 });
  K.draw(tl, tAx, xline, { dur: 0.6 });
  K.draw(tl, tAx + 0.1, xt, { dur: 0.4, stagger: 0.02 });
  K.fadeIn(tl, tAx + 0.2, xl.map(function (l) { return l.el; }), { dur: 0.4, stagger: 0.02 });

  /* step heights (beat 2): numerals above the first three risers, each on a thin leader */
  var top1 = 1.08 * PR.reduce(function (a, p) { return a + Math.log(p); }, 0), ky1 = AXH / top1;
  var HL = [{ x: 2, c: Math.log(2), t: "0.69", row: 150 }, { x: 3, c: Math.log(6), t: "1.10", row: 60 }, { x: 5, c: Math.log(30), t: "1.61", row: 150 }];
  var lo = ovl(s1, AXX, AXY, AXW, AXH), hl = [];
  HL.forEach(function (h) {
    var xp = h.x / XV0 * AXW, yt = AXH - h.c * ky1, yc = yt - 40 - h.row;
    var ld = K.drawable(K.sv("path", { d: "M" + xp.toFixed(1) + " " + (yc + 24).toFixed(1) + " V" + (yt - 5).toFixed(1), fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg2)" }, lo.svg));
    var nm = lining(K.num(s1, { x: AXX + xp, y: AXY + yc, text: h.t, size: 36, align: "center", valign: "middle" }));
    hl.push({ ld: ld, nm: nm });
  });
  hl.forEach(function (h, k) {
    K.fadeIn(tl, tM1 + 0.1 + k * 0.4, [h.nm.el], { dur: 0.4 });
    K.draw(tl, tM1 + 0.15 + k * 0.4, [h.ld], { dur: 0.35 });
    K.fadeOut(tl, at("powers", 13.09) - 0.2, [h.nm.el, h.ld], { dur: 0.4 });
  });

  /* beat 5: the ticks leave as the view pulls back; the far end is named once */
  K.fadeOut(tl, tPB0, xt.concat(xl.map(function (l) { return l.el; })), { dur: 0.5 });
  K.fadeIn(tl, tPB1 - 1.2, [endLab.el], { dur: 0.6 });
  K.fadeOut(tl, tS5 - 0.6, [endLab.el], { dur: 0.4 });

  /* beat 7: the camera travels along the diagonal, in the silence; settles on the first words of beat 8 */
  K.cam.to(tl, tS5, { x: 1300, y: 380, zoom: 1.25 }, { dur: 3.0, ease: "sine.inOut" });
  K.cam.to(tl, tSame + 0.1, { x: 960, y: 540, zoom: 1 }, { dur: 1.2, ease: "power2.inOut" });
  /* the baseline would sit below the safe area during the travel: it leaves for the travel and returns with the camera */
  K.fadeOut(tl, tS5, [xline], { dur: 0.6 });
  K.fadeIn(tl, tSame + 1.3, [xline], { dur: 0.8 });          /* only after the camera has settled (it would sit below y 850 earlier) */
  /* the plot is clipped to the plate interior in screen space: static clip on the drift layer, which the camera does not move */
  K.driftEl.style.clipPath = "inset(68px)";

  /* beat 9: shear (diagonal -> horizontal axis), then the vertical stretch growing the band, ticks -1500 0 1500 */
  K.fadeOut(tl, tSh0, [xline], { dur: 0.5 });
  K.draw(tl, tSt0 - 0.2, ax.lines.slice(1), { dur: 0.7 });
  K.fadeIn(tl, tSt0, ax.labels, { dur: 0.6, stagger: 0.08 });
  tl.set(b.el, { opacity: 1 }, tSh1);
  tl.set(G, { opacity: 0 }, tSh1 + 0.05);

  /* the whole-chapter driver: every moving shape is a function of the time alone */
  var DRs = { p: 0 };
  K.drive(tl, 0, DRs, { p: 0 }, { p: 1 }, K.dur, "none", function () {
    var t = DRs.p * K.dur, d, pr;
    clipR.setAttribute("width", (sm((t - tDraw0) / 1.0) * AXW).toFixed(1));
    if (t < tPB0) { d = pathA(t); } else {
      var lx = lerp(Math.log(XV0), Math.log(XEND), sm((t - tPB0) / (tPB1 - tPB0)));
      pr = pathB(Math.exp(lx)); d = pr.d;
    }
    stair.setAttribute("d", d);
    halo.setAttribute("stroke-dashoffset", (diagLen * (1 - sm((t - tDiag) / 1.0))).toFixed(1));
    var p = io2((t - tSh0) / (tSh1 - tSh0));
    G.setAttribute("transform", "matrix(1 " + (p * mShear).toFixed(5) + " 0 1 0 " + (-p * 330).toFixed(2) + ")");
    var q = io2((t - tSt0) / (tSt1 - tSt0));
    if (t >= tSh1) {
      var sp = Math.exp(Math.log(topF) + (Math.log(3200) - Math.log(topF)) * q), lo2 = -sp / 2;
      b.path.setAttribute("d", b.d(P0.min, P0.max, function (v) { return AXH - (v - lo2) / sp * AXH; }));
    }
  });

  K.end();                                       // ends on J2: no joinOut (ch06 starts on this frame)
})();
