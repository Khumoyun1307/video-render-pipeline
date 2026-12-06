/* ch12: "True as far as anyone has looked". Plate (one-sided gap, camera tracks the bracket) -> Record (a slip alone) -> Plate (the ribbon, pulled back to 3 x 10^12).
   No music; no off-line zero drawn anywhere. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0, world: { w: 3400, h: 1080 } });
  var DG = K.data("d_digits"), GAP = K.data("d_gap"), Z1 = K.data("d_zeros1104"), ZB = K.data("d_zerosband"), RB = K.data("d_ribbon");
  var BAND = { from: RB.band.from, to: RB.band.to }, TOP = RB.checked_top;
  function border(t, name, dur) {          /* plate <-> record: same paper, so only the border draws or lifts (see ch11) */
    K.register(tl, t, name, { dur: 0.001 });
    var on = name === "plate";
    ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: dur, ease: "power1.inOut" }, t);
  }
  var tTable = at("table", 2.44), tToo = at("toobig", 4.76), tLit = at("littlewood", 12.1), tOver = at("overtakes", 16.9), tInf = at("infinitely", 19.83), tD317 = at("digits317", 27.55);
  var tFurther = at("further", 30.23), tPlatt = at("platt", 38.63), tHeight = at("height", 44.57), tTwelve = at("twelve", 47.64), tEvid = at("evidence", 49.65);
  var tSarnak = at("sarnak", 52.73), tBeyond = at("beyond", 57.75), tHide = at("hide", 60.59);

  /* ============ 12A: the gap that keeps one side ============ */
  var sA = K.scene("gap", { w: 3400 });
  K.show(tl, 0, sA, { dur: 0.001 });
  /* beat 1: the ch04 table's miss column slides in at right, then folds down onto the plate as the zero line (y 620) */
  var col = K.obj(sA, "k-misscol", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  var rows = [];
  for (var n = 6; n <= 24; n += 2) {
    var nm = K.num(col, { x: 1680, y: 170 + (n - 6) / 2 * 64, text: "+" + DG.rows[n - 1].miss, size: 40, align: "right", valign: "middle" });
    nm.el.classList.add("k-lining"); nm.el.style.opacity = "1"; rows.push(nm);
  }
  gsap.set(col.el, { opacity: 0, transformOrigin: "0px 620px" });
  ft(tl, col.el, { opacity: 0, x: 140 }, { opacity: 1, x: 0, duration: 0.9, ease: "power3.out" }, 0.5);
  ft(tl, col.el, { scaleY: 1 }, { scaleY: 0.012, duration: 1.1, ease: "power2.inOut" }, tTable);
  ft(tl, col.el, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, tTable + 0.8);
  var g = K.gapPlate(sA, { data: GAP, bracketW: 1700 });
  g.axesIn(tl, tTable + 0.6);
  g.noteIn(tl, tToo - 0.2);
  g.curveIn(tl, tToo, { dur: 1.4 });
  g.dotsIn(tl, tToo + 4.5);                                     /* "past ten billion billion" */
  g.hatchIn(tl, tToo + 6.2);
  /* beat 3: Littlewood 1914 */
  var sl14 = K.slip(sA, { text: "LITTLEWOOD · 1914", x: 150, y: 760 });
  sl14["in"](tl, tLit, { dur: 0.4 });
  sl14.out(tl, tOver - 0.35, { dur: 0.3 });
  /* beats 4-6: the break just after 10^19, the bracket draws from the break while the camera tracks right (no bare axis between) */
  g.breakIn(tl, tOver);
  g.bracketDraw(tl, tOver + 0.1, { dur: 3 });
  K.cam.to(tl, tOver + 0.1, { x: 2260 }, { dur: 3, ease: "none" });
  g.bracketClose(tl, tInf + 0.1);
  g.dashOn(tl, tInf + 0.3, { dur: 1.0 });
  K.cam.to(tl, tInf + 1.5, { x: 2330, zoom: 1.04 }, { dur: tD317 - tInf - 1.5, ease: "power1.inOut" });
  g.bigIn(tl, tD317);

  /* ============ 12B: 1962, a slip alone (Record) ============ */
  K.hide(tl, tFurther, sA, { dur: 0.5 });
  border(tFurther, "record", 0.5);
  K.cam.set(tl, tFurther + 0.6, { x: 960, y: 540, zoom: 1 });
  var sB = K.scene("slip62");
  K.show(tl, tFurther + 0.62, sB, { dur: 0.001 });
  var sl62 = K.slip(sB, { text: "LITTLEWOOD · 1962", x: 960, y: 540, size: 52 });
  gsap.set(sl62.el, { xPercent: -50, yPercent: -50 });
  sl62["in"](tl, tFurther + 0.9, { dur: 0.4 });
  ft(tl, sl62.el, { scale: 1.0 }, { scale: 1.05, duration: tPlatt - tFurther - 1.2, ease: "none" }, tFurther + 1.2);
  K.hide(tl, tPlatt - 0.2, sB, { dur: 0.2 });

  /* ============ 12C: three trillion (Plate) ============ */
  border(tPlatt - 0.1, "plate", 0.6);
  var XC = 1250;
  /* density rule 2: the ribbon sits in its plane (Re 1/2 at the ribbon, hatch right of Re 1 and stipple left of it, both to the plate border);
     the ribbon stays at x 1250 (not 780) because the Platt slip is wide, so the plane is re-based on it */
  var sPl = K.scene("plane");
  var pl = K.plane(sPl, { x0: XC - 60, y: 1020, re0: -(XC - 60 - 60) / 120, re1: (1860 - (XC - 60)) / 120, top: 60 });
  K.show(tl, tPlatt, sPl, { dur: 0.001 });
  pl.hatchIn(tl, tPlatt, { dur: 0.05 }); pl.stippleIn(tl, tPlatt, { dur: 0.05 }); pl.edgeIn(tl, tPlatt, { dur: 0.05 });
  var sC = K.scene("ribbon");
  K.show(tl, tPlatt, sC, { dur: 0.001 });
  var DEC = [BAND.to, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, TOP];
  var P4 = { from: TOP, to: Infinity, kind: "grey", shown: false };
  var rb = K.ribbon(sC, { x: XC, yBottom: 820, yTop: 140, lo: 0, hi: 26500, clip: [60, 1020], tickSize: 44, rules: { x0: 60, x1: 1860, opacity: 0.14 },
    pieces: [{ from: 0, to: 1540, kind: "red" }, { from: 1540, to: BAND.from, kind: "red", shown: false }, { from: BAND.from, to: BAND.to, kind: "red" },
             /* the solid line above the band is cut at the decades: the kit hides a piece whose drawn share is under 0.1 %, which an exponential
                pull-back would give a single 25,736-to-3e12 piece for most of its run */
             ].concat(DEC.slice(0, -1).map(function (b, k) { return { from: b, to: DEC[k + 1], kind: "red", shown: false }; })).concat([P4]),
    arrivals: [{ heights: Z1.heights }, { heights: ZB.heights }], breaks: [1570], lits: [{ from: BAND.from, to: BAND.to, opacity: 0.1 }] });
  rb.arriveSet(tl, 0.01, 0); rb.arriveSet(tl, 0.01, 1);
  rb.frame(tl, tPlatt, { dur: 0.6 });
  rb.breakIn(tl, tPlatt + 0.3, 0, { dur: 0.3 });
  rb.litIn(tl, tPlatt + 0.4, 0, { dur: 0.6 });
  var slPT = K.slip(sC, { text: "DAVE PLATT · TIM TRUDGIAN · 2020", x: 150, y: 760 });
  slPT["in"](tl, tPlatt + 0.3, { dur: 0.4 });

  /* beat 10: the break closes; one exponential pull-back, the line extends solid through the band and on to exactly 3 x 10^12 */
  var D10 = 4.6, ls0 = Math.log(26500), ls1 = Math.log(3.3e12), e2 = gsap.parseEase("power2.inOut");
  var tPull = tHeight - 1.0;
  rb.breakOut(tl, tPull, 0, { dur: 0.4 });
  rb.rise(tl, tPull + 0.2, 1, { dur: 0.6, ease: "power1.inOut" });
  rb.view(tl, tPull + 0.8, { lo: 0, hi: 3.3e12 }, { dur: D10, ease: "power2.inOut" });
  DEC.slice(0, -1).forEach(function (b, k) {
    rb.rise(tl, tPull + 0.8, 3 + k, { dur: D10, ease: function (u) {
      var top = BAND.to * Math.pow(TOP / BAND.to, e2(u));             /* the line's top follows the view's exponential */
      return Math.max(0, Math.min(1, (top - b) / (DEC[k + 1] - b)));
    } });
  });
  rb.litOut(tl, tPull + 2.4, 0, { dur: 0.8 });
  var m3 = rb.mark(TOP, "3 × 10<sup>12</sup>", { size: 48, dx: 96 });
  m3["in"](tl, tPull + 0.8 + D10 - 0.9, { dur: 0.4 });
  var yTop = rb.yOf(TOP);
  var m12 = K.num(sC, { x: XC + 96, y: yTop + 88, text: "&gt; 12 × 10<sup>12</sup>", html: true, size: 64, align: "left", valign: "middle" });
  m12.el.classList.add("k-lining");
  m12["in"](tl, tTwelve, { dur: 0.4 });
  /* beat 12: above 3 x 10^12 the line continues as a grey dashed line to the top edge */
  var dl = K.obj(sC, "k-dash", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  var ds = K.svgIn(dl.el, 1920, 1080);
  K.sv("path", { d: "M" + XC + " " + yTop.toFixed(1) + " V-50", fill: "none", "stroke-width": 2.5, "stroke-dasharray": "12 8", style: "stroke:var(--fg2)" }, ds);
  K.wipeIn(tl, tEvid, dl.el, { from: "up", dur: 1.0, ease: "power1.inOut" });
  /* beat 13: Platt and Trudgian's slip gives way to Sarnak's */
  slPT.out(tl, tSarnak, { dur: 0.4 });
  var slSar = K.slip(sC, { text: "PETER SARNAK", x: 150, y: 760 });
  slSar["in"](tl, tSarnak + 0.1, { dur: 0.4 });
  /* beats 14-15: the camera rises along the grey dashed line; the solid red falls out of the bottom; only the dashed line, rising */
  tl.set(dl.el, { opacity: 0 }, tBeyond - 0.02);
  rb.rise(tl, tBeyond - 0.02, 3 + DEC.length - 1, { dur: 0.001, ease: "none" });          /* the same line, now carried by the ribbon so it moves with the view */
  m3.out(tl, tBeyond - 0.1, { dur: 0.3 });
  K.fadeOut(tl, tBeyond - 0.1, m12.el, { dur: 0.3 });
  pl.dim(tl, tBeyond + 0.2, { to: 0, dur: 5 });                                           /* the plane texture fades out as the camera rises past 3 x 10^12 */
  rb.view(tl, tBeyond, { lo: 5e12, hi: 8.3e12 }, { dur: 8.7, ease: "power1.out" });
  K.joinOut(tl);
  K.end();
})();
