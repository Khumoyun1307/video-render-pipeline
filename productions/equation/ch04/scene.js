/* ch04 (B2): storyboard beats 3.01 to 3.16 (rules: 04_visuals/BUILDER_BRIEF.md). One paused timeline; every time from K.at(cue, fallback).
 * On-screen text only the storyboard strings: 1859, 2026 (tally) | RIEMANN · GÖTTINGEN | ALAN TURING · 1950 | 1104 | 15:00, 08:00 | 2020 |
 * 3 × 10¹², > 12 × 10¹² | miss column | LITTLEWOOD · 1914 | LITTLEWOOD · 1962. Red only for the zeros. */
(function () {
  var at = K.at, ft = K.ft, FR = 1 / 30;
  var tl = K.begin({ register: "record", red: true, drift: 0, world: { w: 3400, h: 1080 }, cam: { x: 560, y: 530, zoom: 1.3 } });
  EP.joinIn(tl, "record");
  EP.hfInk();
  var Z1 = K.data("d_zeros1104"), ZB = K.data("d_zerosband"), Z = K.data("d_zeros20"), RB = K.data("d_ribbon"), GAP = K.data("d_gap"), DG = K.data("d_digits");
  var BAND = { from: RB.band.from, to: RB.band.to }, TOP = RB.checked_top;
  function border(t, name, dur) {
    K.register(tl, t, name, { dur: 0.001 });
    var on = name === "plate";
    ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: dur, ease: "power1.inOut" }, t);
  }
  var t302 = at("b3_02"), t303 = at("b3_03"), t304 = at("b3_04"), t305 = at("b3_05"), t306 = at("b3_06"), t310 = at("b3_10"), t311 = at("b3_11"),
      t312 = at("b3_12"), t313 = at("b3_13"), t315 = at("b3_15"), t316 = at("b3_16");

  /* ===== 3.01 the tally of years, camera pans along it ===== */
  var sT = K.scene("tally");
  K.show(tl, FR, sT, { dur: 0.001 });
  var ta = EP.tally(sT, { y: -230, shown: true });
  ta["in"](tl, 0, { dur: 0.001 });
  K.cam.to(tl, FR, { x: 1290, y: 530, zoom: 1.3 }, { dur: t302 - FR - 0.1, ease: "power1.inOut" });
  K.hide(tl, t302, sT, { dur: 0.001 });

  /* ===== 3.02-3.03 Riemann's notes ===== */
  var tRiem = at("c_riemann");
  K.cam.set(tl, t302, { x: 960, y: 540, zoom: 1 });
  var sN = K.scene("notes");
  K.show(tl, t302, sN, { dur: 0.001 });
  var page = K.archive(sN, { x: 340, y: 90, w: 560, h: 888, src: "assets/img/riemann_ms3_f03r.jpg", alt: "Riemann, working notes, fol. 3r", srcW: 1514, srcH: 2400 });
  var pageV = K.archive(sN, { x: 916, y: 90, w: 560, h: 888, src: "assets/img/riemann_ms3_f03v.jpg", alt: "Riemann, working notes, fol. 3v", srcW: 1514, srcH: 2400 });
  gsap.set(page.el, { transformOrigin: "568px 444px" });
  gsap.set(pageV.el, { transformOrigin: "-8px 444px" });
  page["in"](tl, t302, { dur: 0.3 }); pageV["in"](tl, t302 + 0.1, { dur: 0.3 });
  page.push(tl, t302 + 0.5, { to: 1.04, dur: t303 - t302 - 0.5 });
  pageV.push(tl, t302 + 0.5, { to: 1.04, dur: t303 - t302 - 0.5 });
  var slipR = K.slip(sN, { text: "RIEMANN · GÖTTINGEN", x: 150, y: 760 });
  slipR.el.style.zIndex = "5";
  K.enter(tl, tRiem, slipR, { from: "up", dist: 20, dur: 0.4, ease: "power3.out" });
  ft(tl, page.el, { scale: 1.04, x: 0 }, { scale: 2.0, x: 700, duration: t304 - t303 - 0.1, ease: "none" }, t303);
  ft(tl, pageV.el, { x: 0 }, { x: 1100, duration: 0.9, ease: "power2.in" }, t303 + 0.1);
  K.hide(tl, t304, sN, { dur: 0.001 });

  /* ===== 3.04-3.09 the ribbon ===== */
  var tFirst = t304 + 0.85, tAlan = at("c_alan"), tNight = at("c_night"), tThree = at("c_three"), tEight = at("c_eight"), tHi = at("c_higher"), tHoped = at("c_hoped"), tEvery = at("c_every");
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, t304);
  var U = 300, XC = 960;
  var sPl = K.scene("plane");
  var pl = K.plane(sPl, { x0: XC - U / 2, y: 1020, unit: U, re0: -(XC - U / 2 - 60) / U, re1: (1860 - XC + U / 2) / U, top: 60 });
  var sB = K.scene("ribbon");
  K.show(tl, t304, sPl, { dur: 0.001 }); K.show(tl, t304, sB, { dur: 0.001 });
  pl.hatchIn(tl, t304, { dur: 0.05 }); pl.stippleIn(tl, t304, { dur: 0.05 }); pl.edgeIn(tl, t304, { dur: 0.05 });
  pl.dim(tl, t304, { to: 0.6, dur: 0.001 });
  var rl = K.obj(sPl, "k-rules11", { x: 0, y: 0, show: true }), rls = K.svgIn(rl.el, 1920, 1080);
  [0, 10, 20, 30].forEach(function (h) {
    var yy = 820 - h / 30 * 680;
    K.sv("line", { x1: 60, x2: 1860, y1: yy.toFixed(1), y2: yy.toFixed(1), "stroke-width": 1, "shape-rendering": "crispEdges", style: "stroke:var(--fg)", opacity: 0.14 }, rls);
  });
  var PUSH = 1.08;
  gsap.set([sB.el, sPl.el], { transformOrigin: XC + "px 380px" });
  var rb = K.ribbon(sB, { x: XC, unit: U, yBottom: 820, yTop: 140, lo: 0, hi: 30, clip: [60, 1020], ticks: [500, 1000, 1500], rules: { x0: 60, x1: 1860, opacity: 0.14 },
    zeros: Z.heights.slice(0, 3),
    pieces: [{ from: 0, to: 30, kind: "red", shown: false }, { from: 0, to: 1540, kind: "red", shown: false }, { from: BAND.from, to: BAND.to, kind: "red", shown: false }],
    arrivals: [{ heights: Z1.heights, w: 150 }, { heights: ZB.heights, w: 150 }],
    breaks: [1570], bands: [{ from: BAND.from, to: BAND.to, labels: RB.band.labels }], lits: [{ from: BAND.from, to: BAND.to, opacity: 0.1 }] });
  rb.frame(tl, t304 - 0.3, { dur: 0.1 });
  rb.rise(tl, t304 - 0.3, 0, { dur: 0.1 });
  rb.dotsIn(tl, tFirst, { from: 0, to: 3, stagger: 0.3 });
  border(t305, "plate", 0.6);
  var sS = K.scene("slips");
  K.show(tl, t304, sS, { dur: 0.001 });
  var slipT = K.slip(sS, { text: "ALAN TURING · 1950", x: 150, y: 760 });
  slipT["in"](tl, tAlan, { dur: 0.4 });
  slipT.out(tl, t306 + 0.05, { dur: 0.3 });
  ft(tl, [sB.el, sPl.el], { scale: 1 }, { scale: PUSH, duration: t306 - t305, ease: "none" }, t305);
  /* 3.06 pull-back: 1,104 red ticks, the count curve, 1104 */
  var sK = K.scene("count");
  K.show(tl, t304, sK, { dur: 0.001 });
  gsap.set(sK.el, { transformOrigin: XC + "px 380px" });
  var tCount = t306 + 0.1;
  ft(tl, [sB.el, sPl.el, sK.el], { scale: PUSH }, { scale: 1, duration: 0.9, ease: "power2.inOut" }, tCount);
  var PD = tNight - 0.2 - tCount, hs = Z1.heights.slice().sort(function (p, q) { return p - q; }), NZ = hs.length;
  var eIn = gsap.parseEase("power1.in"), lnA = Math.log(30), lnB = Math.log(1600);
  function hiAt(u) { return Math.exp(lnA + (lnB - lnA) * eIn(u)); }
  function cnt(F) {
    if (F <= 0) return 0;
    var lo = 0, hi = NZ;
    while (lo < hi) { var m = (lo + hi) >> 1; if (hs[m] <= F) lo = m + 1; else hi = m; }
    if (lo >= NZ) return NZ;
    var a0 = lo > 0 ? hs[lo - 1] : 0;
    return lo + (F - a0) / (hs[lo] - a0 || 1);
  }
  function arrP(u) { return u >= 1 ? 1 : Math.min(1, cnt(hiAt(u) * 1540 / 1600 * Math.min(1, u / 0.12)) / NZ); }
  var CPX = [], CPY = [], CL = [0];
  for (var ci = 0; ci < NZ; ci++) {
    CPX.push(1200 + (ci + 1) / NZ * 580); CPY.push(820 - hs[ci] / 1600 * 680);
    if (ci > 0) CL.push(CL[ci - 1] + Math.hypot(CPX[ci] - CPX[ci - 1], CPY[ci] - CPY[ci - 1]));
  }
  function curveL(u) {
    var c = Math.min(NZ, arrP(u) * NZ);
    if (c < 1) return 0;
    var i = Math.max(0, Math.min(NZ - 2, Math.floor(c) - 1)), f = Math.max(0, Math.min(1, c - 1 - i));
    return (CL[i] + (CL[i + 1] - CL[i]) * f) / CL[NZ - 1];
  }
  K.fadeOut(tl, tCount, rb.dots, { dur: 0.6 });
  pl.dim(tl, tCount, { to: 0.25, dur: 0.8 });
  ft(tl, rl.el, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, tCount);
  rb.view(tl, tCount, { lo: 0, hi: 1600 }, { dur: PD, ease: "power1.in" });
  K.drive(tl, tCount, rb.state, { a0: 0 }, { a0: 1 }, PD, arrP, rb.render);
  K.drive(tl, tCount, rb.state, { p1: 0 }, { p1: 1 }, PD, function (u) { return hiAt(u) / 1600; }, rb.render);
  var cax = K.axes(sK, { x: 1200, y: 140, w: 580, h: 680, x0: 0, x1: 1104, y0: 0, y1: 1600, frame: "L", xticks: [], yticks: [] });
  var cc = K.curve(cax, { xs: Z1.heights.map(function (h, i) { return i + 1; }), ys: Z1.heights, color: "fg", width: 5 });
  cax.draw(tl, tCount, { dur: 0.3 });
  cc.draw(tl, tCount, { dur: PD, ease: function (u) { return Math.min(1, (1000 * curveL(u) + 100) / 1100); } });
  var m1104 = K.num(sK, { x: 1250, y: 210, text: "1104", size: 96, align: "left", valign: "middle" });
  m1104.el.classList.add("k-lining");
  m1104["in"](tl, tCount + PD - 0.2, { dur: 0.3 });
  K.fadeOut(tl, tNight + 0.1, [cax.el, cc.el], { dur: 0.6 });
  /* 3.07 break, the 2 s rise to the night's band, the clock rule */
  rb.breakIn(tl, tNight - 0.05, 0);
  m1104.out(tl, tNight, { dur: 0.3 });
  var LO1 = BAND.from - 40, HI1 = BAND.to + 40, QR = { e: 0 }, lnH0 = Math.log(1600), lnH1 = Math.log(HI1), KR = 19;
  function riseRender() {
    var e = QR.e, lo = LO1 * Math.pow(e, KR), hi = Math.exp(lnH0 + (lnH1 - lnH0) * Math.pow(Math.min(1, e / 0.9), 1.8));
    rb.state.lo = lo; rb.state.ls = Math.log(Math.max(1, hi - lo)); rb.render();
  }
  K.drive(tl, tNight, QR, { e: 0 }, { e: 1 }, 2.0, "power2.inOut", riseRender);
  rb.cur = { lo: LO1, hi: HI1 };
  rb.ticksOut(tl, tNight);
  rb.bandIn(tl, tNight + 2.0, 0, { dur: 0.6 });
  var sC = K.scene("clock");
  K.show(tl, t304, sC, { dur: 0.001 });
  var CX = 420, CY0 = 820, CY1 = 140, HR = (CY0 - CY1) / 17;
  var ck = K.obj(sC, "k-clock", { x: 0, y: 0, show: true });
  var cs = K.svgIn(ck.el, 1920, 1080);
  var rule = K.drawable(K.sv("path", { d: "M" + CX + " " + CY0 + " V" + CY1, fill: "none", "stroke-width": 3, style: "stroke:var(--fg2)" }, cs));
  var hours = K.sv("g", { opacity: 0 }, cs), hd = "";
  for (var h = 0; h <= 17; h++) hd += "M" + (CX - 11) + " " + (CY0 - h * HR).toFixed(1) + " h22";
  K.sv("path", { d: hd, fill: "none", "stroke-width": 3, style: "stroke:var(--fg2)" }, hours);
  var fillEl = K.obj(sC, "k-clockfill", { x: CX - 3, y: CY1, w: 6, h: CY0 - CY1, show: true });
  fillEl.el.style.background = "var(--fg)"; fillEl.el.style.opacity = "0"; gsap.set(fillEl.el, { scaleY: 0, transformOrigin: "50% 100%" });
  var l15 = K.num(sC, { x: CX + 34, y: CY0, text: "15:00", size: 40, align: "left", valign: "middle" }); l15.el.classList.add("k-lining");
  var l08 = K.num(sC, { x: CX + 34, y: CY1, text: "08:00", size: 40, align: "left", valign: "middle" }); l08.el.classList.add("k-lining");
  K.draw(tl, tThree, rule, { dur: tEight + 0.25 - tThree, ease: "none" });
  K.fadeIn(tl, tThree, hours, { dur: tEight + 0.25 - tThree, ease: "none" });
  l15["in"](tl, tThree, { dur: 0.4 });
  l08["in"](tl, tEight, { dur: 0.4 });
  var DUR = 2.6;
  rb.arrive(tl, tHi, 1, { dur: DUR, accel: 1 });
  rb.rise(tl, tHi, 2, { dur: DUR, ease: "none" });
  rb.litIn(tl, tHi + 0.8, 0, { dur: 1.6 });
  ft(tl, fillEl.el, { opacity: 1 }, { opacity: 1, duration: 0.001 }, tHi - 0.001);
  ft(tl, fillEl.el, { scaleY: 0 }, { scaleY: 1, duration: DUR, ease: "none" }, tHi);
  /* 3.08-3.09 the magnified slice, the grey hollow dot, then gone */
  var sSl = K.scene("slice");
  K.show(tl, t304, sSl, { dur: 0.001 });
  var SLx = 1330, SLw = 440, SLy1 = 730, SLy0 = 250, RLx = SLx + SLw / 2;
  var yS = function (hh) { return SLy1 - (hh - 25000) * 16; };
  var sl = K.obj(sSl, "k-slice", { x: 0, y: 0, show: true }), ss = K.svgIn(sl.el, 1920, 1080);
  var slg = K.sv("g", { opacity: 0 }, ss);
  K.sv("rect", { x: SLx, y: SLy0, width: SLw, height: SLy1 - SLy0, style: "fill:var(--fg3);opacity:.35" }, slg);
  K.sv("path", { d: "M" + SLx + " " + SLy0 + " V" + SLy1 + " M" + (SLx + SLw) + " " + SLy0 + " V" + SLy1, fill: "none", "stroke-width": 3, style: "stroke:var(--fg2)" }, slg);
  var sy25 = rb.yOf(25030), sy00 = rb.yOf(25000), rx = XC + U / 2 + 10;
  K.sv("path", { d: "M" + rx + " " + sy25.toFixed(1) + " L" + SLx + " " + SLy0 + " M" + rx + " " + sy00.toFixed(1) + " L" + SLx + " " + SLy1, fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, slg);
  var sliceLine = K.drawable(K.sv("path", { d: "M" + RLx + " " + SLy1 + " V" + SLy0, fill: "none", "stroke-width": 6, style: "stroke:var(--redc)" }, ss));
  var zin = ZB.heights.filter(function (v) { return v >= 25000 && v <= 25030; });
  var sliceTicks = zin.map(function (v, j) {
    var tk = K.sv("path", { d: "M" + (RLx - 40) + " " + yS(v).toFixed(1) + " h80", fill: "none", "stroke-width": 6, style: "stroke:var(--redc)", opacity: 0 }, ss);
    return { el: tk, t: tHi + DUR * (zin.length > 1 ? j / (zin.length - 1) : 0) };
  });
  K.fadeIn(tl, tHi, slg, { dur: 0.5 });
  K.draw(tl, tHi, sliceLine, { dur: DUR, ease: "none" });
  sliceTicks.forEach(function (tk) { ft(tl, tk.el, { opacity: 0 }, { opacity: 1, duration: 0.12 }, tk.t); });
  var hy = K.dot(sSl, { x: RLx + 80, y: yS(25015), r: 16, color: "fg2", hollow: true, width: 3 });
  K.fadeIn(tl, tHoped + 0.1, hy.el, { dur: 0.4 });
  K.fadeOut(tl, tEvery + 0.1, hy.el, { dur: 0.6 });

  /* ===== 3.10-3.12 pulled back to 3 x 10^12, then the dashed line ===== */
  var tTwelve = at("c_twelve");
  [sB, sPl, sK, sC, sSl, sS].forEach(function (sc) { K.hide(tl, t310, sc, { dur: 0.001 }); });
  var YB = 820;
  var sPl2 = K.scene("plane2");
  var pl2 = K.plane(sPl2, { x0: XC - U / 2, y: 1020, unit: U, re0: -(XC - U / 2 - 60) / U, re1: (1860 - XC + U / 2) / U, top: 60 });
  K.show(tl, t310, sPl2, { dur: 0.001 });
  pl2.hatchIn(tl, t310, { dur: 0.05 }); pl2.stippleIn(tl, t310, { dur: 0.05 }); pl2.edgeIn(tl, t310, { dur: 0.05 });
  pl2.dim(tl, t310, { to: 0.6, dur: 0.001 });
  var sR2 = K.scene("ribbon2");
  K.show(tl, t310, sR2, { dur: 0.001 });
  var DEC = [BAND.to, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, TOP];
  var P4 = { from: TOP, to: Infinity, kind: "grey", shown: false };
  var rb2 = K.ribbon(sR2, { x: XC, unit: U, yBottom: YB, yTop: 140, lo: 0, hi: 26500, clip: [60, 1020], tickSize: 52, rules: { x0: 60, x1: 1860, opacity: 0.14 },
    pieces: [{ from: 0, to: 1540, kind: "red" }, { from: 1540, to: BAND.from, kind: "red", shown: false }, { from: BAND.from, to: BAND.to, kind: "red" }
      ].concat(DEC.slice(0, -1).map(function (b, k) { return { from: b, to: DEC[k + 1], kind: "red", shown: false }; })).concat([P4]),
    arrivals: [{ heights: Z1.heights, w: 150 }, { heights: ZB.heights, w: 150 }], breaks: [1570], lits: [{ from: BAND.from, to: BAND.to, opacity: 0.1 }] });
  rb2.arriveSet(tl, 0.01, 0); rb2.arriveSet(tl, 0.01, 1);
  rb2.frame(tl, t310 - 0.35, { dur: 0.05 });
  rb2.breakIn(tl, t310 - 0.3, 0, { dur: 0.05 });
  rb2.litIn(tl, t310 - 0.3, 0, { dur: 0.05 });
  var dt = K.date(sR2, { x: 1420, y: 660, text: "2020", size: 150, align: "center", valign: "middle" });
  dt["in"](tl, t310 + 0.36, { dur: 0.3 });
  var D10 = 2.0, e2 = gsap.parseEase("power2.inOut");
  var tPull = t310 + 0.3, tView = tPull + 0.3;
  rb2.breakOut(tl, tPull, 0, { dur: 0.4 });
  rb2.rise(tl, tPull, 1, { dur: 0.6, ease: "power1.inOut" });
  rb2.view(tl, tView, { lo: 0, hi: 3.3e12 }, { dur: D10, ease: "power2.inOut" });
  DEC.slice(0, -1).forEach(function (b, k) {
    rb2.rise(tl, tView, 3 + k, { dur: D10, ease: function (u) {
      var top = BAND.to * Math.pow(TOP / BAND.to, e2(u));
      return Math.max(0, Math.min(1, (top - b) / (DEC[k + 1] - b)));
    } });
  });
  rb2.litOut(tl, tPull + 0.6, 0, { dur: 0.8 });
  var m3 = rb2.mark(TOP, "3 × 10<sup>12</sup>", { size: 56, dx: 190 });
  m3["in"](tl, tView + D10 - 0.5, { dur: 0.3 });
  var yTop = rb2.yOf(TOP);
  var m12 = K.num(sR2, { x: XC + 190, y: yTop + 100, text: "&gt; 12 × 10<sup>12</sup>", html: true, size: 64, align: "left", valign: "middle" });
  m12.el.classList.add("k-lining");
  m12["in"](tl, tTwelve, { dur: 0.35 });
  gsap.set([sR2.el, sPl2.el], { transformOrigin: XC + "px 300px" });
  ft(tl, [sR2.el, sPl2.el], { scale: 1 }, { scale: 1.05, duration: t311 - tView - D10, ease: "none" }, tView + D10);
  ft(tl, [sR2.el, sPl2.el], { scale: 1.05 }, { scale: 1, duration: 0.5, ease: "power2.inOut" }, t311 + 0.05);
  K.fadeOut(tl, t311, [m3.el, m12.el], { dur: 0.3 });
  var dl = K.obj(sR2, "k-dash", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  var ds = K.svgIn(dl.el, 1920, 1080);
  K.sv("path", { d: "M" + XC + " " + yTop.toFixed(1) + " V-50", fill: "none", "stroke-width": 4, "stroke-dasharray": "14 9", style: "stroke:var(--fg2)" }, ds);
  gsap.set(dl.el, { clipPath: "inset(" + (yTop + 4).toFixed(1) + "px 0px 0px 0px)" });
  ft(tl, dl.el, { clipPath: "inset(" + (yTop + 4).toFixed(1) + "px 0px 0px 0px)" }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.0, ease: "power1.inOut" }, t311 + 0.6);
  tl.set(dl.el, { opacity: 0 }, t312 - 0.02);
  rb2.rise(tl, t312 - 0.02, 3 + DEC.length - 1, { dur: 0.001, ease: "none" });
  var RISE = t313 - t312 - 0.05;
  rb2.view(tl, t312, { lo: 5e12, hi: 8.3e12 }, { dur: RISE, ease: "power1.out" });
  ft(tl, dt.el, { opacity: 1 }, { opacity: 0, duration: 0.4 }, t312);

  /* ===== 3.13-3.15 the gap that keeps one side ===== */
  var tToo = at("c_toohigh"), tPast = at("c_past"), tJohn = at("c_john"), tSome = at("c_some"), tFail = at("c_fail");
  [sR2, sPl2].forEach(function (sc) { K.hide(tl, t313, sc, { dur: 0.001 }); });
  var sA = K.scene("gap", { w: 3400 });
  K.show(tl, t313, sA, { dur: 0.001 });
  var col = K.obj(sA, "k-misscol", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  for (var n = 6; n <= 24; n += 2) {
    var nm = K.num(col, { x: 1160, y: 170 + (n - 6) / 2 * 70, text: "+" + DG.rows[n - 1].miss, size: 52, align: "right", valign: "middle" });
    nm.el.classList.add("k-lining"); nm.el.style.opacity = "1";
  }
  var tFold = tToo - 0.3, tFoldEnd = tToo + 0.7;
  gsap.set(col.el, { transformOrigin: "0px 620px" });
  ft(tl, col.el, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }, t313);
  ft(tl, col.el, { scaleY: 1 }, { scaleY: 0.012, duration: tFoldEnd - tFold, ease: "power2.inOut" }, tFold);
  ft(tl, col.el, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, tFoldEnd - 0.4);
  var g = K.gapPlate(sA, { data: GAP, bracketW: 700 });
  g.tickLabs.forEach(function (lb) { lb.style.fontSize = "60px"; });
  g.here.el.style.fontSize = "52px";
  g.note.el.style.fontSize = "48px";      /* exponents stay at 32 px or more */
  g.axesIn(tl, tFoldEnd - 1.0);
  g.noteIn(tl, tFoldEnd - 0.2);
  g.curveIn(tl, tFoldEnd, { dur: 1.4 });
  g.dotsIn(tl, tPast);
  g.hatchIn(tl, tPast + 1.2);
  K.cam.to(tl, tFoldEnd, { x: 680, y: 472, zoom: 1.25 }, { dur: 1.2, ease: "power2.inOut" });
  var sl14 = K.slip(sA, { text: "LITTLEWOOD · 1914", x: 0, y: 0, align: "right", valign: "top" });
  gsap.set(sl14.el, { x: 680 + (1800 - 960) / 1.25, y: 472 + (150 - 540) / 1.25, scale: 1 / 1.25, transformOrigin: "100% 0%" });
  sl14["in"](tl, tJohn, { dur: 0.4 });
  sl14.out(tl, tSome - 0.3, { dur: 0.3 });
  g.breakIn(tl, tSome);
  g.bracketDraw(tl, tSome + 0.1, { dur: 3 });
  K.cam.to(tl, tSome + 0.1, { x: 1010, y: 520, zoom: 1.0 }, { dur: 2.6, ease: "power2.inOut" });
  g.bracketClose(tl, t315 + 0.05);
  var dsh = K.obj(sA, "k-gapdash", { x: 0, y: 0, w: 3400, h: 1080, show: true });
  var dss = K.svgIn(dsh.el, 3400, 1080);
  K.sv("path", { d: "M" + g.xEnd + " 620 H3400", fill: "none", "stroke-width": 4, "stroke-dasharray": "14 9", style: "stroke:var(--fg2)" }, dss);
  gsap.set(dsh.el, { opacity: 0 });
  K.fadeIn(tl, tFail - 1.0, dsh.el, { dur: 1.0, ease: "power1.out" });
  K.cam.to(tl, t315 + 0.3, { x: 1010, y: 520, zoom: 1.02 }, { dur: t316 - t315 - 0.4, ease: "power1.inOut" });

  /* ===== 3.16 1962, a slip alone ===== */
  K.hide(tl, t316, sA, { dur: 0.5 });
  border(t316, "record", 0.5);
  K.cam.set(tl, t316 + 0.5, { x: 960, y: 540, zoom: 1 });
  var sB2 = K.scene("slip62");
  K.show(tl, t316 + 0.5, sB2, { dur: 0.001 });
  var sl62 = K.slip(sB2, { text: "LITTLEWOOD · 1962", x: 960, y: 540, size: 64, align: "center", valign: "middle" });
  sl62["in"](tl, t316 + 0.5, { dur: 0.4 });
  ft(tl, sl62.el, { scale: 1.5 }, { scale: 1.75, duration: 3.5, ease: "none" }, t316 + 0.9);

  EP.joinOut(tl);
  K.end();
})();
