/* ch08: "The function that knows the primes". Scene script (kit v3). Cues from cues.js; sub-beats are cue + a fixed offset in seconds
   read off timing/ch08_words.txt. Red only from beat 11 (the line at one half) on. */
(function () {
  var at = K.at, ft = K.ft, f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };
  var tl = K.begin({ register: "record", red: true, drift: 0 });
  var VERSION = { euler: "A", zeta: "A" };   /* archive beats: "A" = real scan laid in (placed by the producer), "B" = dated slip and typeset stand-in */
  var Z = K.data("d_zeros20"), SV = K.data("d_sieve"), SC = K.data("d_scanA"), RB = K.data("d_rebuild20");
  function pulse(tl2, t, el, a, b, dur) { ft(tl2, el, { opacity: a }, { opacity: b, duration: dur / 2, ease: "power1.out" }, t); ft(tl2, el, { opacity: b }, { opacity: a, duration: dur / 2, ease: "power1.in" }, t + dur / 2); }

  /* ================= 8A. beat 1 : EULER · 1737 (Record, bare paper, version B) ================= */
  var sE = K.scene("euler");
  K.show(tl, 0, sE, { dur: 0.001 });
  var tEuler = at("euler", 0.64);
  if (VERSION.euler === "A") {
    var slipE = K.slip(sE, { text: "EULER · 1737", x: 150, y: 760 });
    var fE = K.archive(sE, { id: "fE", x: 700, y: 40, w: 1000, h: 1000, src: "assets/img/euler_e72_leaf_n207.jpg", alt: "Euler, E72, p. 160" });   /* 1669 x 2400, cropped by the box (heading + opening paragraph), shown at 1000 px wide */
    fE["in"](tl, 0.0, { dur: 0.7 });
    fE.push(tl, 0.7, { to: 1.05, dur: 3.5 });
    K.enter(tl, tEuler - 0.2, slipE, { from: "up", dist: 20, dur: 0.5, ease: "power3.out" });
    fE.out(tl, 4.0, { dur: 0.4 }); K.exit(tl, 4.0, slipE, { dur: 0.4 });
  } else {
    var slipE = K.slip(sE, { text: "EULER · 1737", x: 960, y: 540, align: "center", valign: "middle" });
    K.enter(tl, tEuler - 0.5, slipE, { from: "up", dist: 26, dur: 0.5, ease: "power3.out" });
    ft(tl, slipE.el, { scale: 1.0 }, { scale: 1.06, duration: 3.6, ease: "none" }, tEuler);
    K.exit(tl, 4.0, slipE, { dur: 0.4 });
  }

  /* ================= beats 2-4 : the sixty bars and the sieve (Working) ================= */
  K.tx.ink(tl, 4.5, { to: "working", dur: 0.8 });
  var sB = K.scene("bars");
  K.show(tl, 5.3, sB, { dur: 0.001 });
  var NB = 60, BH = 380, BASE = 745, ax = K.axes(sB, { x: 160, y: BASE - BH, w: 1320, h: BH, x0: 0.5, x1: 60.5, y0: 0, y1: 1, frame: "x" });
  var vals = SV.heights, xs = K.range(1, NB + 1);
  var bars = K.bars(ax, { xs: xs, values: vals, width: 14, nums: false });
  bars.bars.forEach(function (b, i) {                  /* a 2.5 px foot so the tiny bars still mark their place; heights above that are exact */
    var h = ax.Y(0) - ax.Y(vals[i]);
    if (h < 2.5) { b.style.top = (ax.Y(0) - 2.5) + "px"; b.style.height = "2.5px"; }
  });
  var tSum = at("sum", 5.7);
  ax.lines.forEach(function (p) { K.draw(tl, 5.35, p, { dur: 0.5 }); });
  var stg = (1.2 - 0.5) / (NB - 1);
  xs.forEach(function (n, i) { bars.grow(tl, tSum + i * stg, i, { dur: 0.5 }); });
  var nums = [];
  for (var n = 1; n <= 10; n++) {
    var nm = K.num(ax, { x: ax.X(n), y: ax.Y(0) + 14 + (n % 2 === 0 ? 46 : 0), text: String(n), size: 36, align: "center", valign: "top" });
    nm.el.classList.add("k-lining"); nm["in"](tl, tSum + (n - 1) * stg + 0.3, { dur: 0.3 }); nums.push(nm);
  }
  /* the sum the bars make: the standing bars stacked in a paper column on the same baseline (same scale; no numerals) */
  var stackSvg = K.svgIn(sB, 1920, 1080), SA = [], segs = [];
  for (var si = 0; si < NB; si++) { SA.push(0); segs.push(K.sv("rect", { x: 1600, width: 80, height: 0, y: BASE, style: "fill:var(--fg);stroke:var(--bg);stroke-width:0.6" }, stackSvg)); }
  var SS = { a: SA.slice() };
  function stackRender() {
    var y = BASE;
    for (var i = 0; i < NB; i++) { var h = vals[i] * BH * SS.a[i]; y -= h; segs[i].setAttribute("y", y.toFixed(2)); segs[i].setAttribute("height", Math.max(0, h).toFixed(2)); }
  }
  stackRender();
  /* a_i tweened through a per-bar proxy so each bar leaves or joins the column at its own moment */
  var SP = SA.map(function (_, i) { return { v: 0, i: i }; });
  function stackBar(t, i, a0, a1, dur, ease) { K.drive(tl, t, SP[i], { v: a0 }, { v: a1 }, dur, ease || "power2.inOut", function () { SS.a[i] = SP[i].v; stackRender(); }); }
  xs.forEach(function (n, i) { stackBar(tSum + i * stg, i, 0, 1, 0.5, "power2.out"); });
  /* (spoken line): the bars light as they are spoken */
  [[0, 7.9], [1, 8.88], [2, 9.76]].forEach(function (it) {
    ft(tl, bars.bars[it[0]], { y: 0 }, { y: -18, duration: 0.2, ease: "power2.out" }, it[1]);
    ft(tl, bars.bars[it[0]], { y: -18 }, { y: 0, duration: 0.45, ease: "power2.inOut" }, it[1] + 0.2);
  });
  for (var rr = 3; rr < 12; rr++) {
    ft(tl, bars.bars[rr], { y: 0 }, { y: -14, duration: 0.18, ease: "power2.out" }, 10.2 + (rr - 3) * 0.12);
    ft(tl, bars.bars[rr], { y: -14 }, { y: 0, duration: 0.4, ease: "power2.inOut" }, 10.38 + (rr - 3) * 0.12);
  }
  /* beat 3: the factor for each prime lifts its multiples and drops them (each bar falls exactly once) */
  var tProd = at("product", 11.58) + 0.1;
  function sieveStep(t, step, lead) {
    step.drop.forEach(function (m, j) {
      var b = bars.bars[m - 1], t0 = t + j * 0.012;
      ft(tl, b, { y: 0, opacity: 1 }, { y: -16, duration: lead, ease: "power2.out" }, t0);
      ft(tl, b, { y: -16, opacity: 1 }, { y: 70, opacity: 0, duration: 0.5, ease: "power2.in" }, t0 + lead);
      stackBar(t0 + lead, m - 1, 1, 0, 0.5, "power2.in");
    });
  }
  var st0 = tProd;
  for (var k = 0; k < 4; k++) sieveStep(st0 + k * 0.8, SV.steps[k], 0.22);
  var rest = SV.steps.length - 4, tRest = st0 + 3.2;
  for (var k2 = 4; k2 < SV.steps.length; k2++) sieveStep(tRest + (k2 - 4) * (1.1 / (rest - 1)), SV.steps[k2], 0.14);
  /* beat 4: bar 1 stands alone, then all sixty return; then the prime-numbered bars pulse on "primes" */
  var tWorks = at("works", 16.89), tRet = tWorks + 0.85;
  bars.bars.forEach(function (b, i) { if (i === 0) return; ft(tl, b, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, tRet + i * (0.8 / 59)); stackBar(tRet + i * (0.8 / 59), i, 0, 1, 0.55, "power2.out"); });
  var primes = []; SV.steps.forEach(function (s) { primes.push(s.p); });
  var tPr = tWorks + 2.78;
  primes.forEach(function (p, j) {
    var b = bars.bars[p - 1];
    ft(tl, b, { y: 0 }, { y: -14, duration: 0.2, ease: "power2.out" }, tPr + j * 0.02);
    ft(tl, b, { y: -14 }, { y: 0, duration: 0.4, ease: "power2.inOut" }, tPr + 0.2 + j * 0.02);
  });

  /* ================= beats 5-7 : the equation (Working -> print flip) ================= */
  var tLeft = at("leftside", 22.43), tRight = at("rightside", 25.19), tDis = at("disguise", 30.71);
  ft(tl, sB.el, { opacity: 1 }, { opacity: 0.2, duration: 0.5, ease: "power1.inOut" }, tLeft - 0.3);     /* the sixty bars stay, faint, beneath the equation */
  ft(tl, stackSvg, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, tLeft - 0.3);
  ft(tl, nums.map(function (m) { return m.el; }), { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, tLeft - 0.3);
  ft(tl, sB.el, { opacity: 0.2 }, { opacity: 0, duration: 0.8, ease: "power1.in" }, tDis);                                                                /* they leave on the print flip */
  var sQ = K.scene("eq");
  K.show(tl, tLeft - 0.1, sQ, { dur: 0.001 });
  var eq = K.tex.euler();
  var fq = K.formula(sQ, { x: 960, y: 270, html: eq.html, size: 88, align: "center", valign: "middle" });
  var L = fq.el.querySelector(".k-tex-l"), R = fq.el.querySelector(".k-tex-r");
  K.fadeIn(tl, tLeft, fq.el, { dur: 0.01 });
  ft(tl, fq.inner, { clipPath: "inset(-12% 100% -12% 0%)" }, { clipPath: "inset(-12% 0% -12% 0%)", duration: 1.0, ease: "power1.inOut" }, tLeft);
  ft(tl, R, { opacity: 0.32 }, { opacity: 0.32, duration: 0.01 }, tLeft);          /* the right side waits, dim */
  ft(tl, R, { opacity: 0.32 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, tRight);
  ft(tl, L, { opacity: 1 }, { opacity: 0.32, duration: 0.4, ease: "power2.out" }, tRight);
  ft(tl, L, { opacity: 0.32 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tRight + 2.9);   /* (spoken line): both sides, equal */
  K.tx.print(tl, tDis, { dur: 0.8 });

  /* ================= 8B. beat 8 : RIEMANN · 1859 and zeta (Record) ================= */
  var tZeta = at("zeta", 33.89), tCatch0 = at("catch", 45.03);
  K.hide(tl, tDis + 2.2, sQ, { dur: 0.4 });
  K.register(tl, tDis + 2.3, "record", { dur: 0.5 });
  var sR = K.scene("riemann");
  K.show(tl, tZeta - 0.05, sR, { dur: 0.001 });
  var zetaX = VERSION.zeta === "A" ? 380 : 960, zetaY = VERSION.zeta === "A" ? 380 : 450;
  var slipR = K.slip(sR, VERSION.zeta === "A" ? { text: "RIEMANN · 1859", x: 150, y: 760 } : { text: "RIEMANN · 1859", x: 960, y: 700, align: "center", valign: "middle" });
  K.enter(tl, tZeta, slipR, { from: "up", dist: 22, dur: 0.5, ease: "power3.out" });
  var zeta = K.formula(sR, { x: zetaX, y: zetaY, html: K.tex.v("ζ") + "(" + K.tex.v("s") + ")", size: 160, align: "center", valign: "middle" });
  var tZ = tZeta + 4.5;                                                              /* "the Greek letter zeta" */
  K.enter(tl, tZ, zeta, { from: "up", dist: 30, dur: 0.7, ease: "power3.out" });
  ft(tl, zeta.el, { scale: 1.0 }, { scale: 1.1, duration: 7.5, ease: "power1.inOut" }, tZ + 0.7);
  if (VERSION.zeta === "A") {
    var fP1 = K.archive(sR, { id: "fP1", x: 640, y: 30, w: 1100, h: 420, rot: 0, src: "assets/img/riemann_1859_p671.jpg", alt: "Riemann 1859, p. 671" });
    var fP2 = K.archive(sR, { id: "fP2", x: 640, y: 450, w: 1100, h: 600, rot: 0, src: "assets/img/riemann_1859_p672.jpg", alt: "Riemann 1859, p. 672" });
    fP1["in"](tl, tZeta + 0.2, { dur: 0.6 }); fP2["in"](tl, tZeta + 0.3, { dur: 0.6 });
    ft(tl, sR.el, { y: 0 }, { y: -60, duration: 10, ease: "none" }, tZeta + 0.8);
    fP2.windows(tl, tZ, [{ x: 215, y: 198, w: 855, h: 108 }]);   /* the first full sentence of p. 672: "... bezeichne ich durch zeta(s)" */
    fP1.out(tl, tCatch0 - 0.5, { dur: 0.4 }); fP2.out(tl, tCatch0 - 0.5, { dur: 0.4 });
  } else {
    ft(tl, slipR.el, { scale: 1.0 }, { scale: 1.04, duration: 10, ease: "none" }, tZeta + 0.5);
  }

  /* ================= beats 9-10 : the plane (Plate) ================= */
  var tCatch = at("catch", 45.03), tExt = at("extended", 50.71), tWalk = at("walk", 60.7);
  K.hide(tl, tCatch - 0.6, sR, { dur: 0.5 });
  K.register(tl, tCatch - 0.6, "plate", { dur: 0.5 });
  var sP = K.scene("plane");
  K.show(tl, tCatch - 0.1, sP, { dur: 0.3 });
  var pl = K.plane(sP, { x0: 720, y: 1020, re0: -5.5, re1: 9.5, top: 60 });   /* texture plane out to the plate border; its own axis (y 1010) is never drawn */
  var axB = K.axes(sP, { x: 60, y: 750, w: 1800, h: 10, x0: -5.5, x1: 9.5, y0: 0, y1: 1, frame: "x", xticks: [0, 0.5, 1, 2], xlabels: ["0", '<span class="k-math">½</span>', "1", "2"], size: 40 });
  axB.draw(tl, tCatch + 0.1, { dur: 1.2 });
  pl.hatchIn(tl, tCatch + 0.3, { dur: 2.6 });
  pl.edgeIn(tl, tCatch + 4.9, { dur: 0.7 });
  pl.stippleIn(tl, tExt + 0.4, { dur: 1.3 });
  pulse(tl, tExt + 8.2, pl.hatch.el, 1, 0.45, 0.8);                                  /* "where the sum works" */
  K.cam.to(tl, tExt + 0.8, { zoom: 1.05 }, { dur: 9, ease: "power1.inOut" });

  /* ================= beat 11 : walk up the line (the first red), the ribbon ================= */
  K.cam.to(tl, tWalk - 0.2, { zoom: 1 }, { dur: 1.0, ease: "power2.inOut" });
  var sK = K.scene("ribbon");
  K.show(tl, tWalk - 0.2, sK, { dur: 0.001 });
  var XC = pl.X(0.5);                                                                /* 780 */
  ft(tl, axB.el, { opacity: 1 }, { opacity: 0, duration: 0.5 }, tWalk - 0.2);
  var rb = K.ribbon(sK, { x: XC, yBottom: 760, yTop: 140, lo: 0, clip: [120, 850], ticks: [0, 10, 20, 30], zeros: Z.heights.slice(0, 3),
    pieces: [{ from: 0, to: 5.5, kind: "red", shown: false }, { from: 5.5, to: Infinity, kind: "red", shown: false }],
    arrivals: [{ heights: [Z.heights[0]], w: 30 }, { heights: [Z.heights[1]], w: 30 }, { heights: [Z.heights[2]], w: 30 }] });
  rb.rise(tl, tWalk, 0, { dur: 1.0, ease: "power1.inOut" });
  rb.rise(tl, tWalk + 1.0, 1, { dur: 0.01 });
  /* the pan: the ribbon's view and the plane slide together, so the plane gives way to the ribbon as the camera climbs */
  var tPan = tWalk + 1.5, tPlain = at("plain", 69.01), tZ1 = at("z1", 77.83), tZ2 = at("z2", 81.74), tZ3 = at("z3", 83.89), tS8 = at("s8", 85.69);
  rb.frame(tl, tPan + 1.0);
  rb.view(tl, tPan, { lo: 11.5 }, { dur: tZ1 - 0.8 - tPan, ease: "power2.inOut" });
  /* faint ruled lines at heights 0, 10, 20, 30, 40 that follow the ribbon's view (the plane stays behind, only its axis goes) */
  var VP = { lo: 0, unit: 120 }, ruleSvg = K.svgIn(sK, 1920, 1080), rules = [0, 10, 20, 30, 40].map(function (h) {
    return { h: h, el: K.sv("line", { x1: 60, x2: 1860, y1: 0, y2: 0, "stroke-width": 1, style: "stroke:var(--fg);opacity:0.14" }, ruleSvg) };
  });
  function rulesRender() { rules.forEach(function (r) { var y = 760 - (r.h - VP.lo) * VP.unit; r.el.setAttribute("y1", y); r.el.setAttribute("y2", y); r.el.style.display = (y < 120 || y > 850) ? "none" : ""; }); }
  rulesRender();
  var VPc = { lo: 0, unit: 120 };
  function vp(t, to, dur, ease) { var b = { lo: to.lo, unit: to.unit != null ? to.unit : VPc.unit }; K.drive(tl, t, VP, { lo: VPc.lo, unit: VPc.unit }, b, dur, ease, rulesRender); VPc = b; }
  vp(tPan, { lo: 11.5 }, tZ1 - 0.8 - tPan, "power2.inOut");
  /* beats 14-16 : the first three zeros (each label is shown only while its zero is inside the window) */
  var m1 = rb.mark(Z.heights[0], "14.13", { size: 48 }), m2 = rb.mark(Z.heights[1], "21.02", { size: 48 }), m3 = rb.mark(Z.heights[2], "25.01", { size: 48 });
  rb.arrive(tl, tZ1 + 0.8, 0, { dur: 0.35, accel: 1 }); rb.dotsIn(tl, tZ1 + 1.0, { from: 0, to: 1 }); m1["in"](tl, tZ1 + 2.2, { from: "left", dist: 24, dur: 0.5 });
  m1.out(tl, tZ1 + 3.15, { dur: 0.3 });
  rb.view(tl, tZ1 + 3.1, { lo: 18.3 }, { dur: 1.6, ease: "power2.inOut" }); vp(tZ1 + 3.1, { lo: 18.3 }, 1.6, "power2.inOut");
  rb.arrive(tl, tZ2 + 0.35, 1, { dur: 0.35, accel: 1 }); rb.dotsIn(tl, tZ2 + 0.55, { from: 1, to: 2 }); m2["in"](tl, tZ2 + 1.3, { from: "left", dist: 24, dur: 0.5 });
  rb.view(tl, tZ2 + 1.5, { lo: 20.5 }, { dur: 0.9, ease: "power2.inOut" }); vp(tZ2 + 1.5, { lo: 20.5 }, 0.9, "power2.inOut");
  rb.arrive(tl, tZ3 + 0.25, 2, { dur: 0.35, accel: 1 }); rb.dotsIn(tl, tZ3 + 0.45, { from: 2, to: 3 }); m3["in"](tl, tZ3 + 1.3, { from: "left", dist: 24, dur: 0.5 });
  /* beat 16 ease-out to 40 px per unit, finished before the silence */
  rb.view(tl, tS8 - 0.85, { lo: 12, hi: 27.5 }, { dur: 0.8, ease: "power2.inOut" }); vp(tS8 - 0.85, { lo: 12, unit: 40 }, 0.8, "power2.inOut");

  /* ================= beat 17 : the turning axis (hold 5 s: slide and turn in the first 2 s) ================= */
  [m2, m3].forEach(function (m) { m.out(tl, tS8 - 0.1, { dur: 0.35 }); });
  var plate = K.scanPlate(sK, { data: SC, x: 160, y: 140, w: 1600, h: 360, amax: 0.16 });
  K.fadeIn(tl, tS8 - 0.15, plate.el, { dur: 0.3 });
  ft(tl, plate.el, { x: -1900 }, { x: 0, duration: 0.75, ease: "power3.out" }, tS8 - 0.15);
  plate.labelsIn(tl, tS8 + 0.4, { dur: 0.3, stagger: 0.05 });
  rb.ticksOut(tl, tS8 + 0.1);
  plate.turnOnto(tl, tS8 + 0.55, rb, { dur: 1.45 });
  ft(tl, pl.hatch.el, { opacity: 1 }, { opacity: 0.25, duration: 1.0, ease: "power1.inOut" }, tS8 + 0.55);
  var pairs = [];
  [0, 1, 2].forEach(function (i) {
    var p = K.num(sK, { x: XC - 130, y: rb.yOf(Z.heights[i]), text: SC.humps[i].g.toFixed(2) + "  " + Z.label4[i], size: 48, align: "right", valign: "middle" });
    p.el.classList.add("k-lining");
    K.enter(tl, tS8 + 2.0 + i * 0.12, p, { from: "right", dist: 30, dur: 0.5, opacity: 0.6 });
    pairs.push(p);
  });

  /* beat 18-19 */
  var tMarks = at("marks", 90.69), tTiny = at("tiny", 101.65), tMang = at("mangoldt", 110.62), tMinus = at("minus", 117.57);
  K.cam.to(tl, tMarks, { x: 780, y: 500, zoom: 1.3 }, { dur: 6, ease: "power1.inOut" });   /* the push after the hold, on the marks */
  rb.dotsGrow(tl, tMarks, 18, { dur: 0.4 });
  pulse(tl, tMarks + 6.2, plate.el, 1, 0.55, 0.8);                                   /* (spoken line) */
  rb.dotsGrow(tl, tMarks + 9.2, 23, { dur: 0.2 });                                   /* "the heights of these zeros" */
  rb.dotsGrow(tl, tMarks + 9.45, 18, { dur: 0.3 });
  [92.5, 94.45].forEach(function (tp) { rb.dotsGrow(tl, tp, 23, { dur: 0.2 }); rb.dotsGrow(tl, tp + 0.25, 18, { dur: 0.3 }); });
  [106.7, 108.6].forEach(function (tp) { rb.dotsGrow(tl, tp, 23, { dur: 0.2 }); rb.dotsGrow(tl, tp + 0.25, 18, { dur: 0.3 }); });   /* (spoken line) */
  pulse(tl, 104.35, plate.el, 1, 0.55, 0.8);                                         /* "stopping at ten million" */
  pairs.forEach(function (p, i) { ft(tl, p.el, { opacity: 0.6 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tTiny + i * 0.3); });

  /* ================= beats 20-21 : von Mangoldt, the staircase rebuilt (Plate) ================= */
  K.hide(tl, tMang - 0.2, sK, { dur: 0.2 });
  K.hide(tl, tMang - 0.2, sP, { dur: 0.2 });
  K.cam.set(tl, tMang - 0.3, { x: 960, y: 540, zoom: 1 });
  var sM = K.scene("psi");
  K.show(tl, tMang, sM, { dur: 0.15 });
  var slipM = K.slip(sM, { text: "VON MANGOLDT · 1895", x: 150, y: 760 });
  slipM["in"](tl, tMang + 0.1, { dur: 0.4 });
  var ax2 = K.axes(sM, { x: 200, y: 140, w: 1520, h: 580, x0: 2, x1: 50, y0: 0, y1: 52, frame: "L" });
  ax2.draw(tl, tMang - 0.05, { dur: 0.1 });
  var n4 = RB.x0 != null ? Math.round((RB.x1 - RB.x0) / RB.dx) + 1 : RB.psi.length, X4 = [];
  for (var q = 0; q < n4; q++) X4.push(RB.x0 + q * RB.dx);
  var stairs = K.stairs(ax2, { xs: X4, ys: RB.psi, width: 3 });
  stairs.el.style.opacity = "0.3";
  stairs.draw(tl, tMang - 0.05, { dur: 0.1 });
  function dpath(ys) { var d = ""; for (var i = 0; i < X4.length; i++) d += (i ? " L" : "M") + f1(ax2.X(X4[i])) + " " + f1(ax2.Y(ys[i])); return d; }
  var svgC = K.svgIn(ax2, 10, 10);
  var cur = K.sv("path", { d: dpath(X4), fill: "none", "stroke-width": 3, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, svgC);
  K.drawable(cur);
  pulse(tl, tMang + 1.2, stairs.el, 0.3, 0.5, 1.6); pulse(tl, tMang + 3.6, stairs.el, 0.3, 0.5, 1.6);
  var tDiag = tMinus - 1.3;                                                          /* "the straight diagonal" */
  K.draw(tl, tDiag, cur, { dur: 1.0, ease: "power1.inOut" });
  var labs = [1, 5, 20].map(function (N) {
    var l = K.num(sM, { x: 300, y: 170, text: K.tex.v("N") + " = " + N, html: true, size: 56, align: "left", valign: "top" }); l.el.classList.add("k-lining"); return l;
  });
  var seq = [[1, 0.0, 0.45], [5, 0.5, 0.45], [20, 1.0, 0.7]], prev = X4, tm;
  seq.forEach(function (it, i) {
    tm = tMinus + it[1];
    ft(tl, cur, { attr: { d: dpath(prev) } }, { attr: { d: dpath(RB.N[String(it[0])]) }, duration: it[2], ease: "power2.inOut" }, tm);
    prev = RB.N[String(it[0])];
    labs[i]["in"](tl, tm, { dur: 0.3 });
    if (i < 2) labs[i].out(tl, tm + it[2] + 0.1, { dur: 0.25 });
  });

  K.joinOut(tl);
  K.end();
})();
