/* ch02 (B1): P05-P09 = S02P1 to S02P5 of the LOCKED script; storyboard beats 2.01 to 2.19.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half.
 * Shared components loaded in index.html: N-EQ (EP.need("name") until the owner has built them).
 * Archive files placed in assets/img/: schulze_1778_v1_scan284.jpg (only these; never copy anything else in).
 * Cues (cues.json, one per beat; times in cues.js, words in timing/ch02_words.txt):
 * b2_01 2.01
 *           ADAPT N-EQ  | words: none · 0
 * b2_02 2.02
 *           REUSE ch02: K.scene("line") (dots, numerals, camera open at 3.0 then pull back)  | words: none · 0
 * b2_03 2.03
 *           ADAPT ch02 "line": new dim of dots for composites  | words: none · 0
 * b2_04 2.04
 *           REUSE ch02 "line" beat 3 (d60, factor numerals)  | words: none · 0
 * b2_05 2.05
 *           REUSE ch02 "line" beat 4 (nels ripple)  | words: none · 0
 * b2_06 2.06
 *           REUSE ch02: K.scene("twins") (tw1, tw2)  | words: none · 0
 * b2_07 2.07
 *           REUSE ch02: K.scene("run") (left, rdots, right)  | words: none · 0
 * b2_08 2.08
 *           ADAPT ch03: K.scene("table"), VERSION.book = "A" (fb, id ch03-schulze, K.src); slip text changed to GAUSS · 1790s  | words: GAUSS · 1790s, Schulze, 1778 · SUB Göttingen · 6
 * b2_09 2.09
 *           REUSE ch03: K.scene("blocks") (tickRow(), brs)  | words: none · 0
 * b2_10 2.10
 *           REUSE ch02: K.scene("bars") (bars.grow, lvl)  | words: none · 0
 * b2_11 2.11
 *           REUSE ch03: K.scene("pull"), z = K.stairZoom, z.zoom (shortened to 3.5 s), frm  | words: none · 0
 * b2_12 2.12
 *           ADAPT ch03 "pull": z.liIn, guess in gclip, + a fade of the staircase on "without counting"  | words: none · 0
 * b2_13 2.13
 *           REUSE ch09: K.scene("lengths"), row(DG.x, ...) (r1)  | words: none · 0
 * b2_14 2.14
 *           ADAPT ch01: K.scene("one") pair.count; b23 drawn here  | words: none · 0
 * b2_15 2.15
 *           REUSE ch01: pair.guess.in, pair.light, b12  | words: none · 0
 * b2_16 2.16
 *           REUSE ch01 (beat-5 hold)  | words: none · 0
 * b2_17 2.17
 *           REUSE ch19: K.scene("digits"), b12, b11  | words: none · 0
 * b2_18 2.18
 *           ADAPT ch01 scenes p9, p12, p18 + ch04 K.scene("table") (strip, ticks)  | words: none · 0
 *   b2_19   2.19  "Why half"
 *           REUSE ch01 beat 10 (K.cam.to to bx)  | words: none · 0
 */
(function () {
  var at = K.at, ft = K.ft, W = function (k) { return K.words(k) || []; };
  var tl = K.begin({ register: "record", red: false, drift: 0 });   // frame 0 = J0 (bare paper)
  var t0 = EP.joinIn(tl, "record"), tc = t0 - 0.01;                   // the first picture is a hard cut on frame 1
  EP.hfInk();
  var P = K.data("d_primes"), DG = K.data("d_digits"), D = DG.pair, ST = K.data("d_staircase");
  function scn(name, a, b) { var s = K.scene(name); K.show(tl, a, s, { dur: 0.001 }); if (b != null) K.hide(tl, b, s, { dur: 0.001 }); return s; }
  function lin(el) { el.el.classList.add("k-lining"); return el; }
  var T = { b01: at("b2_01"), b02: at("b2_02"), b03: at("b2_03"), b04: at("b2_04"), b05: at("b2_05"), b06: at("b2_06"), b07: at("b2_07"), b08: at("b2_08"), b09: at("b2_09"),
    b10: at("b2_10"), b11: at("b2_11"), b12: at("b2_12"), b13: at("b2_13"), b14: at("b2_14"), b15: at("b2_15"), b16: at("b2_16"), b17: at("b2_17"), b18: at("b2_18"), b19: at("b2_19") };

  /* ===== 2.01 zeta(s) = 0 alone, a fast push into the zeta ===== */
  var sEq = scn("eq", tc, T.b02 - 0.01);
  var eq = EP.need("eq")(sEq, { x: 960, y: 500, size: 200 });
  eq["in"](tl, tc, { dur: 0.001 });
  eq.push(tl, T.b01, { zoom: 1.6, dur: 1.15 });

  /* ===== 2.02 to 2.05 the line of 100 dots ===== */
  var CY = 540, sA = scn("line", T.b02 - 0.01, T.b06 - 0.01);
  var xOf = function (n) { return 160 + (n - 1) * 1600 / 99; };
  var dots = [];
  for (var n = 1; n <= 100; n++) dots.push(K.dot(sA, { x: xOf(n), y: CY, r: 8, color: "fg" }));
  K.cam.set(tl, T.b02 - 0.012, { x: 300, y: 520, zoom: 2.6 });
  ft(tl, dots.map(function (d) { return d.el; }), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.25, stagger: 1.0 / 99, ease: "back.out(2)" }, T.b02 + 0.05);
  K.cam.to(tl, T.b02 + 0.4, { x: 300, y: 520, zoom: 3.0 }, { dur: 2.4, ease: "sine.inOut" });
  var primes = P.primes_to_100, numerals = {}, WP = W("c2_primes");
  var tPr = [WP[0], WP[1], WP[2], WP[3], WP[4]];
  var tRest = WP[4] + 0.2;
  K.cam.to(tl, WP[4] + 0.1, { x: 960, y: 490, zoom: 1.0 }, { dur: 1.1, ease: "power2.inOut" });
  primes.forEach(function (p, i) {
    var h = i % 2 === 0 ? 84 : 160;
    var nm = lin(K.num(sA, { x: xOf(p), y: CY - h, text: String(p), size: 60, align: "center", valign: "middle" }));
    numerals[p] = nm;
    var t = i < 5 ? tPr[i] : tRest + (i - 5) * 0.022;
    ft(tl, dots[p - 1].el, { scale: 1 }, { scale: 1.9, duration: 0.3, ease: "back.out(2)" }, t);
    nm["in"](tl, t + 0.05, { from: "up", dur: 0.35 });
  });
  /* 2.03: every number that is not prime dims to 30 % */
  var comp = dots.filter(function (d, i) { return primes.indexOf(i + 1) < 0; }).map(function (d) { return d.el; });
  ft(tl, comp, { opacity: 1 }, { opacity: 0.3, duration: 0.45, ease: "power1.inOut" }, T.b03);
  /* 2.04: the dot for 60 drops and splits into 2 2 3 5 */
  var x60 = xOf(60), d60 = dots[59];
  K.cam.to(tl, T.b04 - 0.3, { x: x60, y: 615, zoom: 1.4 }, { dur: 1.2, ease: "power2.inOut" });
  ft(tl, d60.el, { y: 0, opacity: 0.3, scale: 1 }, { y: 120, opacity: 1, scale: 1.6, duration: 0.6, ease: "power3.inOut" }, T.b04 + 0.5);
  var WB = W("c2_built");
  [2, 2, 3, 5].forEach(function (f, i) {
    var xi = x60 + (i - 1.5) * 110, ti = WB[0] + 0.05 + i * 0.2;
    K.line(sA, { x1: x60, y1: CY + 120, x2: xi, y2: CY + 172, width: 3, color: "fg" })["in"](tl, ti, { dur: 0.35 });
    lin(K.num(sA, { x: xi, y: CY + 212, text: String(f), size: 56, align: "center", valign: "middle" }))["in"](tl, ti + 0.15, { from: "up", dur: 0.35 });
  });
  /* 2.05: no rule: the primes ripple, the camera eases out over the uneven spacing */
  K.cam.to(tl, T.b05, { x: 960, y: 490, zoom: 1.0 }, { dur: 1.6, ease: "power2.inOut" });
  var nels = primes.map(function (p) { return numerals[p].el; });
  ft(tl, nels, { y: 0 }, { y: -12, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: 0.075 }, T.b05 + 0.3);

  /* ===== 2.06 twin primes past a billion ===== */
  var sB = scn("twins", T.b06 - 0.01, T.b07 - 0.01);
  var TW = P.twins, opt = { size: 140, cellPx: 90, groups: 16, align: "right", x: 960 + 474 };
  var tw1 = K.digits(sB, Object.assign({ text: String(TW[0]), baseline: 500 }, opt));
  var tw2 = K.digits(sB, Object.assign({ text: String(TW[1]), baseline: 690 }, opt));
  K.cam.set(tl, T.b06 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  K.enter(tl, T.b06, tw1, { from: "left", dist: 240, dur: 0.7, ease: "power3.out" });
  K.enter(tl, T.b06 + 0.1, tw2, { from: "right", dist: 240, dur: 0.7, ease: "power3.out" });
  var WS = W("c2_side");
  tw1.set(tl, WS[0] - 0.05, 9, "lit", { dur: 0.25 });
  tw2.set(tl, WS[1], 9, "lit", { dur: 0.25 });
  K.cam.to(tl, T.b06 + 0.8, { x: 960, y: 540, zoom: 1.1 }, { dur: T.b07 - T.b06 - 0.9, ease: "sine.inOut" });

  /* ===== 2.07 a run of 219 composites, the camera pans with it ===== */
  var sC = scn("run", T.b07 - 0.01, T.b08 - 0.01), G = P.gap;
  K.cam.set(tl, T.b07 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var DX = 20, X0 = 1230, nGap = G.composites_between;
  var left = K.digits(sC, { x: 90, baseline: 640, text: String(G.prime), size: 210, cellPx: 125, groups: 16, align: "left" });
  left["in"](tl, T.b07, { dur: 0.3 });
  var rdots = [];
  for (var k = 0; k < nGap; k++) rdots.push(K.dot(sC, { x: X0 + k * DX, y: 540, r: 11, color: "fg" }));
  var WN = W("c2_none"), tRun0 = T.b07 + 0.55, tRunDur = WN[1] - tRun0 - 0.1;
  ft(tl, rdots.map(function (d) { return d.el; }), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.14, stagger: tRunDur / (nGap - 1), ease: "power1.out" }, tRun0);
  K.cam.to(tl, tRun0 + 0.2, { x: X0 + nGap * DX + 330, y: 540, zoom: 1.0 }, { dur: tRunDur, ease: "power1.inOut" });
  var right = K.digits(sC, { x: X0 + nGap * DX + 30, baseline: 640, text: String(G.next), size: 210, cellPx: 125, groups: 16, align: "left" });
  K.enter(tl, tRun0 + tRunDur, right, { from: "right", dist: 50, dur: 0.45, ease: "power3.out" });

  /* ===== 2.08 Gauss, Schulze 1778 p. 259 ===== */
  var sD = scn("table", T.b08 - 0.01, T.b09 - 0.01);
  K.cam.set(tl, T.b08 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var fb = K.archive(sD, { id: "ch02-schulze", x: 760, y: 40, w: 1000, h: 1000, src: "assets/img/schulze_1778_v1_scan284.jpg", alt: "Schulze 1778, p. 259", flat: true, srcW: 1088, srcH: 1784 });
  fb.el.classList.add("inkpage"); fb.img.style.objectPosition = "50% 0%";
  fb["in"](tl, T.b08 + 0.3, { dur: 0.7 });                 // lands on "1790s"
  fb.el.style.transformOrigin = "12% 40%";
  fb.push(tl, T.b08 + 1.0, { to: 1.06, dur: T.b09 - T.b08 - 1.1 });
  var srcH = K.src(sD, { x: 110, y: 640, text: "Schulze, 1778 · SUB Göttingen" }); gsap.set(srcH.el, { xPercent: -50 }); srcH["in"](tl, T.b08 + 1.5, { dur: 0.4 });
  var slG = K.slip(sD, { text: "GAUSS · 1790s", x: 480, y: 540, size: 64 }); gsap.set(slG.el, { xPercent: -50, yPercent: -50 });
  slG["in"](tl, W("c2_gauss")[0], { dur: 0.4 });

  /* ===== 2.09 blocks of a thousand (plate) ===== */
  K.register(tl, T.b09 - 0.011, "plate", { dur: 0.001 });
  var sE = scn("blocks", T.b09 - 0.01, T.b10 - 0.01);
  K.cam.set(tl, T.b09 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var NX0 = 160, PXN = 0.16, BY = 700, TH = 400, pr = P.primes_to_10009;
  var base1 = K.line(sE, { x1: NX0, y1: BY, x2: NX0 + 1600, y2: BY, width: 4, color: "fg" });
  base1["in"](tl, T.b09, { dur: 0.35 });
  var rowT = K.obj(sE, "k-tickrow", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  var rs = K.svgIn(rowT.el, 1920, 1080), dd = "";
  pr.filter(function (p) { return p <= 10000; }).forEach(function (p) { var x = NX0 + p * PXN; dd += "M" + x.toFixed(1) + " " + (BY - TH) + "V" + BY; });
  K.sv("path", { d: dd, fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, rs);
  K.wipeIn(tl, T.b09 + 0.05, rowT.el, { dur: 0.6, from: "left", ease: "power1.inOut" });
  var stepT = 0.42, tS = T.b09 + 0.1;
  for (var kb = 0; kb < 6; kb++) {
    var b = K.bracket(sE, { x1: NX0 + kb * 160 + 5, x2: NX0 + kb * 160 + 155, y: BY - TH - 46, h: 24, width: 4, label: String(P.blocks[kb]), size: 64 });
    lin(b.lab); b.lab.el.style.color = "var(--fg)";
    var tb = tS + kb * stepT;
    K.draw(tl, tb, b.path, { dur: 0.18 }); K.enter(tl, tb + 0.05, b.lab, { from: "up", dist: 14, dur: 0.2 });
    if (kb < 5) K.fadeOut(tl, tb + stepT - 0.02, [b.el, b.lab.el], { dur: 0.1 });
  }

  /* ===== 2.10 ten bars, the seventh beats the sixth ===== */
  var sF = scn("bars", T.b10 - 0.01, T.b11 - 0.01);
  K.cam.set(tl, T.b10 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var ax = K.axes(sF, { x: 260, y: 240, w: 1400, h: 560, x0: 0, x1: 10, y0: 0, y1: 168, frame: "x" });
  ax.draw(tl, T.b10, { dur: 0.3 });
  var B = P.blocks;
  var bars = K.bars(ax, { xs: B.map(function (v, i) { return i + 0.5; }), values: B, width: 84, color: "fg", size: 44 });
  bars.nums.forEach(function (nm) { nm.el.classList.add("k-lining"); });
  [[7, 20], [8, 11], [9, 3]].forEach(function (u) { var el = bars.nums[u[0]].el; el.style.top = (parseFloat(el.style.top) - u[1]) + "px"; });
  for (var kk = 0; kk < 10; kk++) bars.grow(tl, T.b10 + 0.25 + kk * 0.1, kk, { dur: 0.45 });
  var tUp = W("b2_10")[3] != null ? W("b2_10")[3] : T.b10 + 1.4;
  var Y6 = ax.Y(B[5]), xr = ax.X(5.5) + 42;
  var lvl = K.line(ax, { x1: xr, y1: Y6, x2: 1400, y2: Y6, width: 2, color: "fg" });
  lvl.path.style.opacity = "0.6";
  lvl["in"](tl, tUp, { dur: 0.5, ease: "power2.inOut" });
  var tCh = W("c2_chaos")[0];
  ft(tl, bars.bars[6], { scaleY: 1 }, { scaleY: 1.035, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, tCh - 0.5);
  ft(tl, bars.nums[6].el, { y: 0 }, { y: -6, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, tCh - 0.5);

  /* ===== 2.11 and 2.12 the staircase pulls back; Gauss's smooth guess ===== */
  var sG = scn("pull", T.b11 - 0.01, at("c2_take") - 0.01);
  K.cam.set(tl, T.b11 - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var z = K.stairZoom(sG, { x: 160, y: 800, w: 1600, h: 620, data: ST, key: "pi", li: true });
  var frm = K.axes(sG, { x: 160, y: 180, w: 1600, h: 620, x0: 0, x1: 1, y0: 0, y1: 1, frame: "L" });
  z["in"](tl, T.b11 + 0.02, { dur: 0.4 }); frm.draw(tl, T.b11 + 0.02, { dur: 0.4 });
  z.zoom(tl, T.b11 + 0.3, 1e6, { dur: T.b12 - T.b11 - 0.4, ease: "power1.inOut" });
  var WC = W("c2_curve");
  z.liIn(tl, WC[0] - 0.1, { dur: 1.3 });
  var gclip = K.obj(sG, "k-win", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  gclip.el.style.clipPath = "inset(78px 82px 78px 162px)"; gclip.el.setAttribute("data-layout-ignore", "");
  var guess = K.digits(gclip, { x: 960, baseline: 845, text: D.guess, size: 84, cellPx: 52, groups: 16, bold: true, align: "center", state: "grey" });
  guess.el.style.opacity = "1"; tl.set(guess.el, { x: 2200 }, 0);
  ft(tl, guess.el, { x: 2200 }, { x: -1500, duration: 2.9, ease: "none" }, W("c2_tells")[0]);
  var stairPath = z.el.querySelectorAll("path")[0], liPath = z.el.querySelectorAll("path")[1];
  stairPath.setAttribute("stroke-width", 6); liPath.setAttribute("stroke-width", 7);
  ft(tl, stairPath, { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, W("c2_without")[0]);
  /* 2.13 the grey curve pulses */
  ft(tl, liPath, { attr: { "stroke-width": 7 } }, { attr: { "stroke-width": 12 }, duration: 0.4, ease: "power2.out" }, T.b13 + 0.05);
  ft(tl, liPath, { attr: { "stroke-width": 12 } }, { attr: { "stroke-width": 7 }, duration: 0.5, ease: "power2.inOut" }, T.b13 + 0.45);

  /* ===== 2.13 a trillion trillion ===== */
  var tTake = W("c2_take")[0];
  K.register(tl, tTake - 0.011, "counter", { dur: 0.001 });
  var sH = scn("lengths", tTake - 0.01, T.b14 - 0.01);
  K.cam.set(tl, tTake - 0.012, { x: 960, y: 540, zoom: 1.0 });
  var r1 = K.digits(sH, { x: 960, baseline: 560, text: DG.lengths.x, size: 126, cellPx: 71, groups: 16, bold: true, align: "center", state: "ink" });
  r1["in"](tl, tTake, { dur: 0.001 });
  K.cam.to(tl, tTake + 0.1, { x: 960, y: 540, zoom: 1.0 }, { dur: T.b14 - tTake - 0.2, ease: "none" });

  /* ===== 2.14 to 2.17 the pair ===== */
  var s1 = scn("one", T.b14 - 0.01, T.b18 - 0.01);
  var pair = K.digitPair(s1, { count: D.count, guess: D.guess, shared: D.shared });
  pair.count.el.style.opacity = "1"; pair.guess.el.style.opacity = "0";
  K.cam.set(tl, T.b14 - 0.012, K.cam.PAIR);
  K.cam.to(tl, T.b15, { x: 960, y: 480, zoom: 1.43 }, { dur: T.b17 + 0.3 - T.b15, ease: "none" });
  var b23 = pair.bracket({ from: 0, to: 23, label: "23", level: 1 }), b12 = pair.bracket({ from: 0, to: D.shared, label: "12" }), b11 = pair.bracket({ from: D.shared, to: 23, label: "11" });
  [b23, b12, b11].forEach(function (b) { b.lab.el.classList.add("k-lining"); });
  b23["in"](tl, W("c2_digits")[0], { dur: 0.4 });
  pair.guess["in"](tl, T.b15 + 0.05, { from: "up", dur: 0.7 });
  var WT = W("c2_twelve");
  pair.light(tl, T.b15 + 1.0, { stagger: (WT[2] - 0.15 - T.b15 - 1.0) / (D.shared - 1), dur: 0.22 });
  b12["in"](tl, WT[2], { dur: 0.4 });
  b11["in"](tl, at("c2_half"), { dur: 0.4 });

  /* ===== 2.18 three hard cuts, then the 29 rows ===== */
  var WG = [at("b2_18"), W("c2_guess")[0], W("c2_first")[1]], tTab = W("c2_right")[0];
  var rowsN = [9, 12, 18], ends = [WG[1], WG[2], tTab];
  rowsN.forEach(function (nn, i) {
    var R = DG.rows[nn - 1], sc = scn("p" + nn, WG[i] - 0.01, ends[i] - 0.01);
    var p = K.digitPair(sc, { count: R.count, guess: R.guess, shared: R.shared, yCount: 500, yGuess: 590 });
    p.count.el.style.opacity = "1"; p.guess.el.style.opacity = "1";
    p.guess.set(tl, 0, [0, R.shared], "ink", { dur: 0.001 });
    var lab = lin(K.num(sc, { x: p.count.left(0) - 56, y: 500 - 26, text: K.fmt.pow10(nn), html: true, size: 56, align: "right", valign: "middle" }));
    lab.el.style.opacity = "1";
    K.cam.set(tl, WG[i] - 0.012, K.cam.PAIR);
    K.cam.to(tl, WG[i] + 0.05, { x: 900, y: 480, zoom: [2.3, 1.9, 1.5][i] }, { dur: ends[i] - WG[i] - 0.1, ease: "sine.inOut" });
  });
  var sT = scn("rows", tTab - 0.01, T.b19 - 0.01);
  K.cam.set(tl, tTab - 0.012, { x: 960, y: 485, zoom: 1.6 });
  var win = K.obj(sT, "k-win", { x: 0, y: 120, w: 1920, h: 730, show: true });
  win.el.style.overflow = "hidden";
  win.el.style.webkitMaskImage = "linear-gradient(to bottom, transparent 0, #000 60px, #000 640px, transparent 730px)"; win.el.style.maskImage = win.el.style.webkitMaskImage;
  win.el.setAttribute("data-layout-ignore", "");
  var strip = K.obj(win, "k-strip", { x: 0, y: 0, w: 1920, h: 3200, show: true });
  var trows = [], SPL = 960, PITCH = 100, SZ = 46, CELL = 34;
  DG.rows.forEach(function (d, i) {
    var Lc = 90 + i * PITCH, RX = SPL - d.shared * CELL + d.count.length * CELL;
    var c = K.digits(strip, { x: RX, align: "right", baseline: Lc, text: d.count, size: SZ, cellPx: CELL, bold: true, state: "ink" });
    var g = K.digits(strip, { x: RX, align: "right", baseline: Lc + 50, text: d.guess, size: SZ, cellPx: CELL, bold: true, state: "grey" });
    if (d.shared > 0) g.set(tl, 0, [0, d.shared], "ink", { dur: 0.001 });
    c.el.style.opacity = "1"; g.el.style.opacity = "1";
    trows.push({ d: d, Lc: Lc, RX: RX, len: d.count.length });
  });
  var tk = trows.map(function (r) {
    var x = r.RX - r.len * CELL + Math.ceil(r.len / 2) * CELL;
    return K.line(strip, { x1: x, y1: r.Lc - SZ * 0.8 - 3, x2: x, y2: r.Lc + 50 + 8, width: 2.5, color: "fg2" });
  });
  var tTabEnd = T.b19;
  K.draw(tl, tTab + 0.05, tk.map(function (t) { return t.path; }), { dur: 0.3, stagger: (tTabEnd - tTab - 0.5) / 28, ease: "power1.inOut" });
  ft(tl, strip.el, { y: 40 }, { y: -(28 * PITCH - 330), duration: tTabEnd - tTab - 0.05, ease: "power1.inOut" }, tTab);

  /* ===== 2.19 Why half? the push to the boundary between the 12th and 13th digits ===== */
  K.show(tl, T.b19, s1, { dur: 0.001 });
  K.cam.set(tl, T.b19 - 0.012, K.cam.PAIR);
  b23.out(tl, T.b19 - 0.5, { dur: 0.01 }); b12.out(tl, T.b19 - 0.5, { dur: 0.01 }); b11.out(tl, T.b19 - 0.5, { dur: 0.01 });
  var bx = pair.count.right(D.shared - 1), by = 495;
  K.cam.to(tl, T.b19 + 0.15, { x: bx, y: by, zoom: 2.1 }, { dur: K.dur - T.b19 - 0.6, ease: "power2.inOut" });

  EP.joinOut(tl);                                      // last frame = J0
  K.end();
})();
