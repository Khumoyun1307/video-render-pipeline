/* ch03 (B1): P10-P12 = S02P6 to S02P8 of the LOCKED script; storyboard beats 2.20 to 2.31.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half.
 * Archive files placed in assets/img/: riemann_1859_p671.jpg, riemann_1859_p672.jpg, riemann_1859_p674.jpg, riemann_1859_p680.jpg, riemann_portrait_1863.jpg (only these; never copy anything else in).
 * Cues (cues.json, one per beat; times in cues.js, words in timing/ch03_words.txt):
 * b2_20 2.20
 *           REUSE ch10: K.scene("paper"), f671, slBerlin  | words: RIEMANN · BERLIN · 1859 · 3
 * b2_21 2.21
 *           ADAPT ch10 + ch07 file riemann_1859_p680.jpg via K.archive (no windows)  | words: RIEMANN · BERLIN · 1859 · 3
 * b2_22 2.22
 *           REUSE ch08: K.scene("riemann") (fP1, fP2, ghost(), zeta), slipR  | words: RIEMANN · 1859 · 2
 * b2_23 2.23
 *           ADAPT ch08: K.scene("plane") (pl) + K.scene("ribbon") (rb.arrive, rb.dotsIn, m1 to m3), the line pieces left unshown  | words: none · 0
 * b2_24 2.24
 *           ADAPT ch08: K.scene("psi") (stairs, cur, morph through RB.N["1"], ["5"], ["20"]), no slip, no N = labels; + column as ch15 rbL  | words: none · 0
 * b2_25 2.25
 *           REUSE ch08 beat 11: rb.rise(..., 0) in "ribbon"  | words: none · 0
 * b2_26 2.26
 *           REUSE ch09: K.scene("zeros") (pl2, rb2, rb2.view, r2l rules)  | words: none · 0
 * b2_27 2.27
 *           ADAPT ch01: b12, b23  | words: none · 0
 * b2_28 2.28
 *           ADAPT ch09: K.scene("grow") dR1, hyp; + a new bracket-break move on ch01 b12  | words: HYPOTHETICAL · 1
 * b2_29 2.29
 *           REUSE ch10: f674, gA, red  | words: RIEMANN · BERLIN · 1859 · 3
 * b2_30 2.30
 *           REUSE ch10: gB  | words: RIEMANN · BERLIN · 1859 · 3
 * b2_31 2.31
 *           REUSE ch10: K.scene("end") (fp, sl66)  | words: RIEMANN · 1866 · 2
 */
(function () {
  var at = K.at, ft = K.ft, W = function (k) { return K.words(k) || []; };
  var f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };
  var tl = K.begin({ register: "record", red: true, drift: 0 });   // frame 0 = J0 (bare paper)
  var t0 = EP.joinIn(tl, "record"), tc = t0 - 0.01;
  EP.hfInk();
  var Z = K.data("d_zeros20"), RB = K.data("d_rebuild20"), DG = K.data("d_digits"), D = DG.pair;
  var IMG = "assets/img/";
  var T = { b20: at("b2_20"), b21: at("b2_21"), b22: at("b2_22"), b23: at("b2_23"), b24: at("b2_24"), b25: at("b2_25"), b26: at("b2_26"),
    b27: at("b2_27"), b28: at("b2_28"), b29: at("b2_29"), b30: at("b2_30"), b31: at("b2_31") };
  function scn(name, a, b) { var s = K.scene(name); K.show(tl, a, s, { dur: 0.001 }); if (b != null) K.hide(tl, b, s, { dur: 0.001 }); return s; }
  function lin(el) { el.el.classList.add("k-lining"); return el; }
  function inkPage(f) { f.el.classList.add("inkpage"); return f; }
  function plateOn(t) { K.register(tl, t - 0.001, "plate", { dur: 0.001 }); tl.set(K.driftEl, { clipPath: "inset(69px 69px 69px 69px)" }, t - 0.001); }
  function plateOff(t, reg) { K.register(tl, t - 0.001, reg, { dur: 0.001 }); tl.set(K.driftEl, { clipPath: "none" }, t - 0.001); }
  /* a full-strength copy of the page seen only through soft-edged windows */
  function ghost(f, rects, w, h, src, pos) {
    var wrap = document.createElement("div"), im = document.createElement("img");
    var g = rects.map(function (r) { return '<rect x="' + (r.x - 5) + '" y="' + (r.y - 4) + '" width="' + (r.w + 10) + '" height="' + (r.h + 8) + '"/>'; }).join("");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><g filter="url(#b)" fill="#fff">' + g + '</g></svg>';
    var m = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
    wrap.className = "inkghost"; wrap.style.cssText = "position:absolute;left:0;top:0;width:" + w + "px;height:" + h + "px;pointer-events:none;-webkit-mask-image:" + m + ";mask-image:" + m + ";-webkit-mask-size:" + w + "px " + h + "px;mask-size:" + w + "px " + h + "px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat";
    im.src = src; im.alt = ""; im.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;object-position:" + pos;
    wrap.appendChild(im); f.el.appendChild(wrap); return wrap;
  }
  var PG = { blend: "multiply", flat: true, srcW: 1280, srcH: 1904 };

  /* ===== 2.20 and 2.21: the 1859 paper (record) ===== */
  var sA = scn("paper", tc, T.b22 - 0.01);
  var slB = K.slip(sA, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760, size: 36 });
  slB["in"](tl, tc, { dur: 0.001 });
  var f671 = inkPage(K.archive(sA, Object.assign({ id: "f671", x: 680, y: 40, w: 1120, h: 1000, src: IMG + "riemann_1859_p671.jpg", alt: "Monatsberichte 1859, p. 671", pos: "50% 14.1%" }, PG)));
  f671.el.style.clipPath = "inset(0px 0px 0px 72px)";
  f671["in"](tl, t0 + 0.55, { dur: 0.7 });
  f671.push(tl, t0 + 1.3, { to: 1.05, dur: T.b21 - t0 - 1.3 });
  f671.out(tl, T.b21, { dur: 0.001 });
  var f680 = inkPage(K.archive(sA, Object.assign({ id: "f680", x: 640, y: 120, w: 1100, h: 680, src: IMG + "riemann_1859_p680.jpg", alt: "Monatsberichte 1859, p. 680", pos: "50% 0%", srcW: 1280, srcH: 791 }, { blend: "multiply", flat: true })));
  f680["in"](tl, T.b21, { dur: 0.001 });
  f680.push(tl, T.b21 + 0.2, { to: 1.07, dur: T.b22 - T.b21 - 0.3 });
  var tOnly = W("c3_only")[1];
  ft(tl, slB.el, { scale: 1 }, { scale: 1.12, duration: 0.25, ease: "power2.out" }, tOnly);
  ft(tl, slB.el, { scale: 1.12 }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, tOnly + 0.25);

  /* ===== 2.22 */
  var sB = scn("riemann", T.b22 - 0.01, T.b23 - 0.01);
  var slR = K.slip(sB, { text: "RIEMANN · 1859", x: 150, y: 760, size: 36 });
  slR["in"](tl, T.b22, { dur: 0.4 });
  var fP1 = inkPage(K.archive(sB, Object.assign({ id: "fP1", x: 640, y: 70, w: 1100, h: 454, pos: "50% 100%", src: IMG + "riemann_1859_p671.jpg", alt: "Riemann 1859, p. 671" }, PG)));
  var P2 = { w: 1100, h: 336, pos: "50% 0%" };
  var fP2 = inkPage(K.archive(sB, Object.assign({ id: "fP2", x: 640, y: 470, w: P2.w, h: P2.h, pos: P2.pos, src: IMG + "riemann_1859_p672.jpg", alt: "Riemann 1859, p. 672" }, PG)));
  fP1["in"](tl, T.b22, { dur: 0.3 }); fP2["in"](tl, T.b22 + 0.1, { dur: 0.3 });
  ghost(fP2, [{ x: 215, y: 198, w: 855, h: 108 }], P2.w, P2.h, IMG + "riemann_1859_p672.jpg", P2.pos);
  var tZeta = W("c3_zeta")[1];
  ft(tl, fP2.img, { opacity: 1 }, { opacity: 0.3, duration: 0.6, ease: "power1.inOut" }, tZeta - 0.4);
  ft(tl, fP1.el, { opacity: 1 }, { opacity: 0.45, duration: 0.6, ease: "power1.inOut" }, tZeta - 0.4);
  ft(tl, sB.el, { y: 0 }, { y: -50, duration: T.b23 - T.b22, ease: "none" }, T.b22);
  var zeta = K.formula(sB, { x: 380, y: 380, html: K.tex.v("ζ") + "(" + K.tex.v("s") + ")", size: 160, align: "center", valign: "middle" });
  K.enter(tl, tZeta - 0.1, zeta, { from: "up", dist: 30, dur: 0.55, ease: "power3.out" });

  /* ===== 2.23 */
  plateOn(T.b23 - 0.01);
  K.cam.set(tl, T.b23 - 0.012, { x: 870, y: 515, zoom: 1.5 });
  var sPl = K.scene("plane"), sK = K.scene("ribbon");
  function plateScenes(a, b) { K.show(tl, a, sPl, { dur: 0.001 }); K.show(tl, a, sK, { dur: 0.001 }); K.hide(tl, b, sPl, { dur: 0.001 }); K.hide(tl, b, sK, { dur: 0.001 }); }
  plateScenes(T.b23 - 0.01, T.b24 - 0.01);
  var pl = K.plane(sPl, { x0: 720, re0: -5.5, re1: 9.5, top: 60, y: 1020 });
  pl.hatch.el.querySelector("pattern line").setAttribute("stroke-width", "1.5");
  Array.prototype.forEach.call(pl.stipple.el.querySelectorAll("pattern circle"), function (c) { c.setAttribute("r", "1.7"); });
  pl.edgeIn(tl, T.b23, { dur: 0.35 });
  pl.hatchIn(tl, T.b23 + 0.05, { dur: 0.9 });
  pl.stippleIn(tl, T.b23 + 0.1, { dur: 0.9 });
  var XC = pl.X(0.5);
  var rb = K.ribbon(sK, { x: XC, yBottom: 760, yTop: 140, lo: 12, hi: 27.5, clip: [68, 1012], zeros: Z.heights, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 11, to: 27.5, kind: "red", shown: false }, { from: 27.5, to: Infinity, kind: "red", shown: false }] });
  rb.frame(tl, T.b23, { dur: 0.5 });
  var m1 = rb.mark(Z.heights[0], "14.13", { size: 48 }), m2 = rb.mark(Z.heights[1], "21.02", { size: 48 }), m3 = rb.mark(Z.heights[2], "25.01", { size: 48 });
  var WB = W("b2_23"), tZ = [WB[3], W("c3_places")[1], W("c3_zero")[0]];
  [m1, m2, m3].forEach(function (m, i) {
    rb.dotsIn(tl, tZ[i], { from: i, to: i + 1 });
    m["in"](tl, tZ[i] + 0.15, { from: "left", dist: 24, dur: 0.45 });
  });
  var tZero = W("c3_zero")[1];
  ft(tl, rb.dots.slice(0, 3), { attr: { r: 12 } }, { attr: { r: 17 }, duration: 0.2, ease: "power2.out" }, tZero);
  ft(tl, rb.dots.slice(0, 3), { attr: { r: 17 } }, { attr: { r: 12 }, duration: 0.35, ease: "power2.inOut" }, tZero + 0.2);

  /* ===== 2.24 */
  plateOn(T.b24 - 0.01);
  K.cam.set(tl, T.b24 - 0.012, { x: 1085, y: 450, zoom: 1.3 });
  var sM = scn("psi", T.b24 - 0.01, T.b25 - 0.01);
  var rbL = K.ribbon(sM, { x: 430, yBottom: 760, yTop: 170, lo: 10, hi: 80, ticks: "none", dotR: 8, clip: [100, 820], zeros: Z.heights, pieces: [] });
  rbL.frame(tl, T.b24, { dur: 0.5 });
  rbL.dotsIn(tl, T.b24 + 0.1, { stagger: 0.035 });
  var ax2 = K.axes(sM, { x: 800, y: 140, w: 1000, h: 580, x0: 2, x1: 50, y0: 0, y1: 52, frame: "L" });
  ax2.draw(tl, T.b24, { dur: 0.35 });
  var n4 = Math.round((RB.x1 - RB.x0) / RB.dx) + 1, X4 = [], q;
  for (q = 0; q < n4; q++) X4.push(RB.x0 + q * RB.dx);
  var stairs = K.stairs(ax2, { xs: X4, ys: RB.psi, width: 4 });
  stairs.el.style.opacity = "0.35";
  stairs.draw(tl, T.b24 + 0.2, { dur: 0.5 });
  function dpath(ys) { var d = ""; for (var i = 0; i < X4.length; i++) d += (i ? " L" : "M") + f1(ax2.X(X4[i])) + " " + f1(ax2.Y(ys[i])); return d; }
  var svgC = K.svgIn(ax2, 10, 10);
  var cur = K.sv("path", { d: dpath(X4), fill: "none", "stroke-width": 5, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, svgC);
  K.drawable(cur);
  var WG = W("c3_gauss"), WE = W("c3_each");
  var tErr = W("b2_24")[4] || (T.b24 + 1.8);
  ft(tl, stairs.el, { opacity: 0.35 }, { opacity: 0.9, duration: 0.25, ease: "power2.out" }, tErr);
  ft(tl, stairs.el, { opacity: 0.9 }, { opacity: 0.35, duration: 0.45, ease: "power2.inOut" }, tErr + 0.25);
  K.draw(tl, WG[1], cur, { dur: 0.9, ease: "power1.inOut" });                       // "Gauss's guess": the straight diagonal
  /* the zeros dim, then light with the three rebuilds */
  ft(tl, rbL.dots, { opacity: 1 }, { opacity: 0.25, duration: 0.3, ease: "power1.inOut" }, WG[1] + 0.9);
  var seq = [[1, 0, 0.45, 1], [5, 0.62, 0.45, 5], [20, 1.22, 0.7, 20]], prev = X4, lit = 0;
  seq.forEach(function (it) {
    var tm = WE[0] + it[1];
    ft(tl, cur, { attr: { d: dpath(prev) } }, { attr: { d: dpath(RB.N[String(it[0])]) }, duration: it[2], ease: "power2.inOut" }, tm);
    prev = RB.N[String(it[0])];
    ft(tl, rbL.dots.slice(lit, it[3]), { opacity: 0.25 }, { opacity: 1, duration: 0.25, ease: "power2.out", stagger: 0.03 }, tm);
    lit = it[3];
  });

  /* ===== 2.25 */
  plateOn(T.b25 - 0.01);
  K.cam.set(tl, T.b25 - 0.012, { x: 870, y: 450, zoom: 1.5 });
  plateScenes(T.b25 - 0.01, T.b27 - 0.01);
  [m1, m2, m3].forEach(function (m) { m.out(tl, T.b25 + 0.2, { dur: 0.3 }); });
  var tClaim = W("b2_25")[2];
  rb.rise(tl, tClaim, 0, { dur: 0.8, ease: "power1.inOut" });
  rb.rise(tl, tClaim + 0.8, 1, { dur: 0.001 });

  /* ===== 2.26 */
  var tP0 = T.b26, dP = T.b27 - 0.3 - T.b26, loEnd = 62.5;
  rb.view(tl, tP0, { lo: loEnd }, { dur: dP, ease: "none" });
  for (var k = 3; k < 20; k++) {
    var tk = tP0 + dP * Math.max(0, (Z.heights[k] - 14.5 - 12) / (loEnd - 12));
    rb.dotsIn(tl, Math.min(tk, tP0 + dP - 0.1), { from: k, to: k + 1 });
  }
  var tLine = W("c3_line")[0];
  rb.dotsGrow(tl, tLine, 32, { dur: 0.3 });
  rb.dotsGrow(tl, tLine + 0.5, 24, { dur: 0.4 });

  /* ===== 2.27 */
  plateOff(T.b27 - 0.01, "counter");
  var sPA = scn("pairA", T.b27 - 0.01, T.b28 - 0.01);
  K.cam.set(tl, T.b27 - 0.012, K.cam.PAIR);
  var pairA = K.digitPair(sPA, { count: D.count, guess: D.guess, shared: D.shared });
  pairA.count.el.style.opacity = "1"; pairA.guess.el.style.opacity = "0";
  var bA23 = pairA.bracket({ from: 0, to: 23, label: "23", level: 1 }), bA12 = pairA.bracket({ from: 0, to: D.shared, label: "12" });
  lin(bA23.lab); lin(bA12.lab);
  K.cam.to(tl, T.b27 + 0.2, { x: 960, y: 480, zoom: 1.5 }, { dur: T.b28 - T.b27 - 0.5, ease: "none" });
  bA23["in"](tl, T.b27 + 0.2, { dur: 0.4 });
  [W("b2_27")[4], W("b2_27")[5] + 0.1].forEach(function (tp) {
    ft(tl, bA23.path, { attr: { "stroke-width": 3 } }, { attr: { "stroke-width": 7 }, duration: 0.2, ease: "power2.out" }, tp);
    ft(tl, bA23.path, { attr: { "stroke-width": 7 } }, { attr: { "stroke-width": 3 }, duration: 0.35, ease: "power2.inOut" }, tp + 0.2);
  });
  var WG2 = W("c3_gauss2"), tHalf = W("c3_half")[1];
  pairA.guess["in"](tl, WG2[1], { from: "up", dur: 0.6 });
  pairA.light(tl, WG2[2], { stagger: (tHalf - 0.1 - WG2[2]) / (D.shared - 1), dur: 0.2 });
  bA12["in"](tl, tHalf, { dur: 0.4 });

  /* ===== 2.28 */
  plateOn(T.b28 - 0.01);
  K.cam.set(tl, T.b28 - 0.012, { x: 870, y: 450, zoom: 1.5 });
  plateScenes(T.b28 - 0.01, W("c3_breaks")[0] - 0.01);
  var hh = Z.heights[16], yh = rb.yOf(hh);
  var dH = K.dot(sK, { x: XC, y: yh, r: 20, color: "fg2", hollow: true, width: 4 });
  var tSit = W("b2_28")[3];
  ft(tl, dH.el, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, T.b28 + 0.05);
  ft(tl, dH.el, { x: 0 }, { x: 150, duration: 1.0, ease: "power2.inOut" }, tSit);
  var hyp = K.label(sK, { x: XC + 330, y: yh - 36, text: "HYPOTHETICAL", size: 40, spacing: "0.03em", color: "fg2", align: "center", valign: "bottom" });
  hyp.el.style.background = "var(--bg)"; hyp.el.style.padding = "4px 12px";
  hyp["in"](tl, tSit + 0.1, { dur: 0.4 });
  var WBk = W("c3_breaks");
  plateOff(WBk[0], "counter");
  var sPB = scn("pairB", WBk[0] - 0.01, T.b29 - 0.01);
  K.cam.set(tl, WBk[0] - 0.012, K.cam.PAIR);
  var pairB = K.digitPair(sPB, { count: D.count, guess: D.guess, shared: D.shared });
  pairB.count.el.style.opacity = "1"; pairB.guess.el.style.opacity = "1";
  pairB.guess.set(tl, WBk[0] - 0.02, [0, D.shared], "ink", { dur: 0.001, stagger: 0 });
  var mid = (pairB.count.left(0) + pairB.count.right(D.shared - 1)) / 2, by = pairB.count.top - 10 - 24;
  var bBfull = pairB.bracket({ from: 0, to: D.shared });
  var lab12 = lin(K.num(sPB, { x: mid, y: by - 12, text: "12", size: 48, align: "center", valign: "bottom" }));
  lab12["in"](tl, WBk[0], { dur: 0.001 });
  bBfull["in"](tl, WBk[0], { dur: 0.001 });
  var bL = K.bracket(sPB, { x1: pairB.count.left(0), x2: mid - 2, y: by, h: 24, width: 3 });
  var bR = K.bracket(sPB, { x1: mid + 2, x2: pairB.count.right(D.shared - 1), y: by, h: 24, width: 3 });
  [bL, bR].forEach(function (b) { b.path.setAttribute("stroke-dashoffset", "0"); b.el.style.opacity = "0"; });
  var tBr = WBk[1];
  tl.set(bBfull.el, { opacity: 0 }, tBr); tl.set(bL.el, { opacity: 1 }, tBr); tl.set(bR.el, { opacity: 1 }, tBr);
  gsap.set(bL.el, { transformOrigin: mid + "px " + by + "px" }); gsap.set(bR.el, { transformOrigin: mid + "px " + by + "px" });
  ft(tl, bL.el, { rotation: 0, x: 0, y: 0 }, { rotation: -24, x: -40, y: 120, duration: 0.55, ease: "power2.in" }, tBr + 0.1);
  ft(tl, bR.el, { rotation: 0, x: 0, y: 0 }, { rotation: 24, x: 40, y: 120, duration: 0.55, ease: "power2.in" }, tBr + 0.1);
  ft(tl, [bL.el, bR.el], { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "power1.in" }, tBr + 0.35);
  ft(tl, lab12.el, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "power1.in" }, tBr + 0.15);
  K.cam.to(tl, WBk[0] + 0.1, { x: 960, y: 480, zoom: 1.45 }, { dur: T.b29 - WBk[0] - 0.3, ease: "none" });

  /* ===== 2.29 and 2.30 "very probable", then set aside (record) ===== */
  plateOff(T.b29 - 0.01, "record");
  K.cam.set(tl, T.b29 - 0.012, { x: 960, y: 540, zoom: 1 });
  var sC = scn("paper2", T.b29 - 0.01, T.b31 - 0.01);
  var sl2 = K.slip(sC, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760, size: 36 });
  sl2["in"](tl, T.b29, { dur: 0.4 }); sl2.out(tl, T.b29 + 0.55, { dur: 0.2 });
  var P = { x: 672, y: 40, w: 960, h: 920, src: IMG + "riemann_1859_p674.jpg", alt: "Monatsberichte 1859, p. 674", pos: "50% -480px" };
  var f674 = inkPage(K.archive(sC, Object.assign({ id: "f674" }, P, PG)));
  f674.el.style.clipPath = "inset(0px 34px 0px 0px)";
  sC.el.appendChild(sl2.el);
  f674["in"](tl, T.b29, { dur: 0.6 });
  var winA = [{ x: 680, y: 672, w: 255, h: 36 }, { x: 205, y: 708, w: 450, h: 36 }], winB = [{ x: 395, y: 766, w: 540, h: 34 }];
  var gA = ghost(f674, winA, P.w, P.h, P.src, P.pos), gB = ghost(f674, winB, P.w, P.h, P.src, P.pos);
  tl.set(gB, { opacity: 0 }, 0);
  ft(tl, f674.img, { opacity: 1 }, { opacity: 0.3, duration: 0.6, ease: "power1.inOut" }, T.b29 + 0.15);
  K.cam.to(tl, T.b29 + 0.7, { x: 1115, y: 700, zoom: 1.8 }, { dur: 0.9, ease: "power2.inOut" });
  var red = K.line(sC, { x1: 1640, y1: 590, x2: 1640, y2: 850, width: 3, color: "red" });
  red["in"](tl, W("c3_prob")[0], { dur: 0.7 });
  ft(tl, gA, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, T.b30);
  red.out(tl, T.b30, { dur: 0.4 });
  var tAfter = W("c3_after")[0];
  K.cam.to(tl, tAfter - 0.1, { x: 1337, y: 700, zoom: 1.8 }, { dur: 0.6, ease: "power2.inOut" });
  ft(tl, gB, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, tAfter);
  ft(tl, gB, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, W("c3_moved")[0]);
  K.cam.to(tl, W("c3_moved")[0], { x: 960, y: 540, zoom: 1 }, { dur: 0.9, ease: "power2.inOut" });

  /* ===== 2.31 seven years later (record) ===== */
  var sE = scn("end", T.b31 - 0.01, null);
  var fp = inkPage(K.archive(sE, { id: "fp", x: 650, y: 60, w: 620, h: 677, src: IMG + "riemann_portrait_1863.jpg", alt: "Bernhard Riemann, 1863", flat: true, srcW: 903, srcH: 986 }));
  fp["in"](tl, T.b31, { dur: 0.7 });
  var sl66 = K.slip(sE, { text: "RIEMANN · 1866", x: 960, y: 800, size: 48 });
  gsap.set(sl66.el, { xPercent: -50, yPercent: -50 });
  sl66["in"](tl, W("b2_31")[1], { dur: 0.5 });

  EP.joinOut(tl);                                      // last frame = J0
  K.end();
})();
