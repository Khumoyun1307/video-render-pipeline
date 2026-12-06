/* ch11: "The drawer and the night run". Record (slips on bare paper) to Plate (the ribbon), version B only (no scan, no portrait, no machine).
   Cues from cues.js; finer cues are my own (cues.json: firstfew, four, three, eight). Red only for the line at one half and its zeros. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "record", red: true, drift: 0 });
  /* plate <-> record: the two grounds are the same paper, so the ground swaps instantly and only the border draws or lifts
     (K.register would cross-fade two half-transparent grounds, which dips to the dark stage behind them mid-way) */
  function border(t, name, dur) {
    K.register(tl, t, name, { dur: 0.001 });
    var on = name === "plate";
    ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: dur, ease: "power1.inOut" }, t);
  }
  var Z = K.data("d_zeros20"), Z1 = K.data("d_zeros1104"), ZB = K.data("d_zerosband"), RB = K.data("d_ribbon");
  var BAND = { from: RB.band.from, to: RB.band.to };

  /* ============ 11A. beats 1-3: slips on bare paper (Record) ============ */
  var tDrawer = at("drawer", 0.65), tRed = at("rediscovered", 8.1), tSieg = at("siegel", 14.6), tBy = at("byhand", 22.34);
  var sA = K.scene("notes");
  K.show(tl, 0, sA, { dur: 0.001 });
  var VERSION = { drawer: "A" };                       /* A: Riemann's working notes (fol. 3r) carry the frame, slips at their usual place; B: slips alone, centred */
  var isA = VERSION.drawer === "A";
  var SZ = 52;
  var sOpt = isA ? {} : { size: SZ };
  var slipR = K.slip(sA, Object.assign({ text: "RIEMANN · GÖTTINGEN", x: isA ? 150 : 960, y: isA ? 760 : 610 }, sOpt));
  var slipH = K.slip(sA, Object.assign({ text: "HARDY · LITTLEWOOD · 1920", x: isA ? 150 : 960, y: isA ? 690 : 470 }, sOpt));
  var slipS = K.slip(sA, Object.assign({ text: "CARL LUDWIG SIEGEL · 1932", x: isA ? 150 : 960, y: isA ? 760 : 540 }, sOpt));
  if (!isA) [slipR, slipH, slipS].forEach(function (sp) { gsap.set(sp.el, { xPercent: -50, yPercent: -50 }); });   /* centred with GSAP's own percent offsets */
  if (isA) {
    /* fol. 3r laid in whole (1514 x 2400 px, shown 404 x 640), one slow push 1.00 -> 1.04 through beats 1-3; the slips never cover it */
    /* density rule: fol. 3r and 3v as a spread, each leaf full height (630 x 1000), push 1.00 -> 1.08, dim to 70% under the Hardy-Littlewood slip,
       full again and the push on to 1.60 on 3r under Siegel's slip so the handwriting fills the frame (no line singled out) */
    var page = K.archive(sA, { x: 740, y: 90, w: 568, h: 900, src: "assets/img/riemann_ms3_f03r.jpg", alt: "Riemann, working notes, fol. 3r", srcW: 1514, srcH: 2400 });
    var pageV = K.archive(sA, { x: 1328, y: 90, w: 568, h: 900, src: "assets/img/riemann_ms3_f03v.jpg", alt: "Riemann, working notes, fol. 3v", srcW: 1514, srcH: 2400 });
    [page, pageV].forEach(function (pg) { pg.el.style.overflow = "hidden"; pg.img.style.transform = "scale(1.07)"; });
    page["in"](tl, tDrawer - 0.3); pageV["in"](tl, tDrawer - 0.2);
    page.push(tl, tDrawer + 0.7, { to: 1.08, dur: tSieg - tDrawer - 0.7 });
    pageV.push(tl, tDrawer + 0.7, { to: 1.08, dur: tSieg - tDrawer - 0.7 });
    ft(tl, [page.el, pageV.el], { opacity: 1 }, { opacity: 0.7, duration: 0.6, ease: "power1.inOut" }, tRed);
    ft(tl, [page.el, pageV.el], { opacity: 0.7 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tSieg);
    ft(tl, page.el, { scale: 1.08, x: 0 }, { scale: 2.2, x: 250, duration: tBy - tSieg - 0.1, ease: "none" }, tSieg);
    K.fadeOut(tl, tSieg + 0.4, pageV.el, { dur: 1.0 });
    K.enter(tl, tDrawer + 0.5, slipR, { from: "up", dist: 20, dur: 0.5, ease: "power3.out" });
    K.enter(tl, tRed, slipH, { from: "up", dist: 20, dur: 0.5, ease: "power3.out" });
    K.exit(tl, tSieg, slipR, { dur: 0.5 });
    K.exit(tl, tSieg, slipH, { dur: 0.5 });
    K.enter(tl, tSieg + 0.1, slipS, { from: "up", dist: 20, dur: 0.5, ease: "power3.out" });
  } else {
    K.enter(tl, tDrawer, slipR, { from: "up", dist: 26, dur: 0.6, ease: "power3.out" });
    K.enter(tl, tRed, slipH, { from: "up", dist: 26, dur: 0.5, ease: "power3.out" });
    ft(tl, slipR.el, { scale: 1.0 }, { scale: 1.05, duration: tSieg - tDrawer, ease: "none" }, tDrawer);
    ft(tl, slipH.el, { scale: 1.0 }, { scale: 1.04, duration: tSieg - tRed, ease: "none" }, tRed);
    K.exit(tl, tSieg, slipR, { dur: 0.5 });
    K.exit(tl, tSieg, slipH, { dur: 0.5 });
    K.enter(tl, tSieg + 0.1, slipS, { from: "up", dist: 20, dur: 0.5, ease: "power3.out" });
    ft(tl, slipS.el, { scale: 1.0 }, { scale: 1.05, duration: tBy - tSieg, ease: "none" }, tSieg + 0.1);
  }
  [slipR, slipH, slipS].forEach(function (sp) { sp.el.style.zIndex = "5"; });      /* slips lie over the leaves */
  K.hide(tl, tBy, sA, { dur: 0.001 });

  /* ============ the ribbon scene (Plate), one ribbon through beats 4 to 14 ============ */
  var tFirst = at("firstfew", 22.98), tArith = at("arithmetic", 30.58), tTur = at("turing", 33.08), tWar = at("war", 41.79), tJune = at("june", 44.25);
  var tTh = at("thousand", 53.9), tFour = at("four", 55.39), tNight = at("night", 57.09), tThree = at("three", 60.79), tEight = at("eight", 62.03);
  var tHi = at("higher", 64.35), tHoped = at("hoped", 66.7), tEvery = at("everyone", 70.68);

  K.register(tl, tBy, "plate", { dur: 0.001 });                                     /* beat 4: plain cut, the plate border comes with the ribbon */
  var sB = K.scene("ribbon");
  K.show(tl, tBy, sB, { dur: 0.001 });
  var XC = 780;
  var sPl = K.scene("plane");
  var pl = K.plane(sPl, { x0: 720, y: 1020, re0: -5.5, re1: 9.5, top: 60 });
  K.show(tl, tBy, sPl, { dur: 0.001 });
  pl.hatchIn(tl, tBy, { dur: 0.05 }); pl.stippleIn(tl, tBy, { dur: 0.05 }); pl.edgeIn(tl, tBy, { dur: 0.05 });
  ft(tl, sPl, { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, tTur);      /* Turing's frame is bare paper */
  ft(tl, sPl, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tJune);
  ft(tl, [pl.hatch.el, pl.stipple.el], { opacity: 1 }, { opacity: 0.25, duration: 0.8, ease: "power1.inOut" }, tTh - 0.9);   /* companions beside the ribbon: the plane drops to 25% */
  var rb = K.ribbon(sB, { x: XC, yBottom: 820, yTop: 140, lo: 0, hi: 30, clip: [60, 1020], ticks: [500, 1000, 1500], rules: { x0: 60, x1: 1860, opacity: 0.14 },
    zeros: Z.heights.slice(0, 3),
    pieces: [{ from: 0, to: 30, kind: "red", shown: false }, { from: 0, to: 1540, kind: "red", shown: false }, { from: BAND.from, to: BAND.to, kind: "red", shown: false }],
    arrivals: [{ heights: Z1.heights }, { heights: ZB.heights }],
    breaks: [1570], bands: [{ from: BAND.from, to: BAND.to, labels: RB.band.labels }], lits: [{ from: BAND.from, to: BAND.to, opacity: 0.1 }] });
  rb.frame(tl, tBy, { dur: 0.25 });
  rb.rise(tl, tBy + 0.05, 0, { dur: 0.5 });
  rb.dotsIn(tl, tFirst - 0.05, { from: 0, to: 3, stagger: 0.28 });                   /* heights 0 to 30: the three dots, unlabelled */

  /* the slips that stay with the ribbon (a scene of their own, so the ribbon can slide without them) */
  var sS = K.scene("slips");
  K.show(tl, tBy, sS, { dur: 0.001 });
  var slipS2 = K.slip(sS, { text: "CARL LUDWIG SIEGEL · 1932", x: 150, y: 760 });
  slipS2["in"](tl, tBy, { dur: 0.05 });
  slipS2.out(tl, tBy + 1.5, { dur: 0.5 });
  var slipT = K.slip(sS, { text: "ALAN TURING · 1939", x: 150, y: 760 });
  var slipM = K.slip(sS, { text: "MANCHESTER · 1950", x: 150, y: 760 });

  /* beat 6: the ribbon slides to the right third, the border lifts away (bare paper), Turing's slip */
  ft(tl, sB.el, { x: 0 }, { x: 620, duration: 0.8, ease: "power2.inOut" }, tTur);
  border(tTur, "record", 0.8);
  slipT["in"](tl, tTur + 0.5, { dur: 0.4 });
  /* beat 8: the ribbon returns to the centre, the border draws, Manchester replaces Turing */
  ft(tl, sB.el, { x: 620 }, { x: 0, duration: 0.9, ease: "power2.inOut" }, tJune);
  border(tJune, "plate", 0.6);
  slipT.out(tl, tJune, { dur: 0.4 });
  slipM["in"](tl, tJune + 0.4, { dur: 0.4 });
  ft(tl, slipT.el, { scale: 1.0 }, { scale: 1.06, duration: tJune - tTur - 0.4, ease: "none", transformOrigin: "0% 50%" }, tTur + 0.5);   /* slow push through the hold */
  ft(tl, slipM.el, { scale: 1.0 }, { scale: 1.06, duration: tTh - tJune - 1.0, ease: "none", transformOrigin: "0% 50%" }, tJune + 0.4);

  /* beat 9: the pull-back; the first 1,104 zeros land as ticks from the bottom up (slowly, then too fast to count), the line stops at 1540 */
  var tPull = tTh - 0.9;
  K.fadeOut(tl, tPull, rb.dots, { dur: 0.6 });
  rb.view(tl, tPull, { lo: 0, hi: 1600 }, { dur: 2.4, ease: "power2.inOut" });
  rb.arrive(tl, tPull + 0.2, 0, { dur: 3.4, accel: 2 });
  rb.rise(tl, tPull + 3.5, 1, { dur: 0.5, ease: "power1.inOut" });
  /* companion: the count of the same zeros. k (0..1104) across, height of zero k up, the ribbon's vertical scale (0..1600 over 680 px) */
  var sK = K.scene("count");
  K.show(tl, 0, sK, { dur: 0.001 });
  var cax = K.axes(sK, { x: 900, y: 140, w: 800, h: 680, x0: 0, x1: 1104, y0: 0, y1: 1600, frame: "L", xticks: [], yticks: [] });
  var cc = K.curve(cax, { xs: Z1.heights.map(function (h, i) { return i + 1; }), ys: Z1.heights, color: "fg", width: 3 });
  cax.draw(tl, tPull + 0.1, { dur: 0.5 });
  cc.draw(tl, tPull + 0.2, { dur: 3.4, ease: "power1.in" });
  var m1104 = K.num(sK, { x: 1690, y: 270, text: "1104", size: 64, align: "right", valign: "middle" });
  m1104.el.classList.add("k-lining");
  m1104["in"](tl, Math.max(tFour + 0.4, tPull + 3.5), { dur: 0.4 });
  K.fadeOut(tl, tNight + 0.1, [cax.el, cc.el], { dur: 0.8 });

  /* beat 10: the break above 1540, the rise past bare paper to the night's band, its two heights; the clock rule */
  var tRise = tNight + 0.45;
  rb.breakIn(tl, tNight + 0.05, 0);
  m1104.out(tl, tNight, { dur: 0.3 });
  rb.view(tl, tRise, { lo: BAND.from - 40, hi: BAND.to + 40 }, { dur: 2.4, ease: "power2.inOut" });
  rb.bandIn(tl, tRise + 2.4, 0, { dur: 0.6 });

  var sC = K.scene("clock");
  K.show(tl, 0, sC, { dur: 0.001 });
  var CX = 1590, CY0 = 820, CY1 = 140, HR = (CY0 - CY1) / 17;
  var ck = K.obj(sC, "k-clock", { x: 0, y: 0, show: true });
  var cs = K.svgIn(ck.el, 1920, 1080);
  var rule = K.drawable(K.sv("path", { d: "M" + CX + " " + CY0 + " V" + CY1, fill: "none", "stroke-width": 1.6, style: "stroke:var(--fg2)" }, cs));
  var hours = K.sv("g", { opacity: 0 }, cs), hd = "";
  for (var h = 0; h <= 17; h++) hd += "M" + (CX - 11) + " " + (CY0 - h * HR).toFixed(1) + " h22";
  K.sv("path", { d: hd, fill: "none", "stroke-width": 1.4, style: "stroke:var(--fg2)" }, hours);
  var fillEl = K.obj(sC, "k-clockfill", { x: CX - 3, y: CY1, w: 6, h: CY0 - CY1, show: true });
  fillEl.el.style.background = "var(--fg)"; fillEl.el.style.opacity = "0"; gsap.set(fillEl.el, { scaleY: 0, transformOrigin: "50% 100%" });
  var l15 = K.num(sC, { x: CX + 34, y: CY0, text: "15:00", size: 40, align: "left", valign: "middle" }); l15.el.classList.add("k-lining");
  var l08 = K.num(sC, { x: CX + 34, y: CY1, text: "08:00", size: 40, align: "left", valign: "middle" }); l08.el.classList.add("k-lining");
  K.draw(tl, tThree - 0.4, rule, { dur: 0.7, ease: "power1.inOut" });
  K.fadeIn(tl, tThree - 0.2, hours, { dur: 0.6 });
  l15["in"](tl, tThree, { dur: 0.4 });
  l08["in"](tl, tEight + 0.1, { dur: 0.4 });

  /* beat 11: the band's zeros land on the line as ticks, bottom to top, at the rate the clock fills (no count on screen) */
  var DUR = 2.6;
  rb.arrive(tl, tHi, 1, { dur: DUR, accel: 1 });
  rb.rise(tl, tHi, 2, { dur: DUR, ease: "none" });
  rb.litIn(tl, tHi + 0.8, 0, { dur: 1.6 });
  fillEl.el.style.opacity = "1";
  ft(tl, fillEl.el, { scaleY: 0 }, { scaleY: 1, duration: DUR, ease: "none" }, tHi);

  /* beats 12-13: the grey hypothetical dot, 40 px right of the line inside the band, then gone */
  /* companion: a magnified slice of the same band, heights 25000 to 25030 (20 px per unit), x 900..1300, y 180..780 */
  var sSl = K.scene("slice");
  K.show(tl, 0, sSl, { dur: 0.001 });
  var SLx = 900, SLw = 400, SLy1 = 730, SLy0 = 250, RLx = SLx + SLw / 2;
  var yS = function (h) { return SLy1 - (h - 25000) * 16; };
  var sl = K.obj(sSl, "k-slice", { x: 0, y: 0, show: true }), ss = K.svgIn(sl.el, 1920, 1080);
  var slg = K.sv("g", { opacity: 0 }, ss);
  K.sv("rect", { x: SLx, y: SLy0, width: SLw, height: SLy1 - SLy0, style: "fill:var(--fg3);opacity:.35" }, slg);
  K.sv("path", { d: "M" + SLx + " " + SLy0 + " V" + SLy1 + " M" + (SLx + SLw) + " " + SLy0 + " V" + SLy1, fill: "none", "stroke-width": 1.4, style: "stroke:var(--fg2)" }, slg);
  var sy25 = rb.yOf(25030), sy00 = rb.yOf(25000), rx = XC + 60;
  K.sv("path", { d: "M" + rx + " " + sy25.toFixed(1) + " L" + SLx + " " + SLy0 + " M" + rx + " " + sy00.toFixed(1) + " L" + SLx + " " + SLy1, fill: "none", "stroke-width": 1.4, style: "stroke:var(--fg)" }, slg);
  var sliceLine = K.drawable(K.sv("path", { d: "M" + RLx + " " + SLy1 + " V" + SLy0, fill: "none", "stroke-width": 3, style: "stroke:var(--redc)" }, ss));
  var zin = ZB.heights.map(function (h, i) { return { h: h, i: i }; }).filter(function (z) { return z.h >= 25000 && z.h <= 25030; });
  var sliceTicks = zin.map(function (z, j) {
    var tk = K.sv("path", { d: "M" + (RLx - 24) + " " + yS(z.h).toFixed(1) + " h48", fill: "none", "stroke-width": 3, style: "stroke:var(--redc)", opacity: 0 }, ss);
    return { el: tk, t: tHi + DUR * (zin.length > 1 ? j / (zin.length - 1) : 0) };
  });
  K.fadeIn(tl, tHi - 0.3, slg, { dur: 0.6 });
  K.draw(tl, tHi, sliceLine, { dur: DUR, ease: "none" });
  sliceTicks.forEach(function (tk) { ft(tl, tk.el, { opacity: 0 }, { opacity: 1, duration: 0.12 }, tk.t); });
  var hy = K.dot(sSl, { x: RLx + 40, y: yS(25015), r: 8, color: "fg2", hollow: true, width: 2.5 });
  K.fadeIn(tl, tHoped + 0.1, hy.el, { dur: 0.4 });
  K.fadeOut(tl, tEvery, hy.el, { dur: 0.6 });
  /* beat 14: hold (2 s), nothing moves */

  K.joinOut(tl);
  K.end();
})();
