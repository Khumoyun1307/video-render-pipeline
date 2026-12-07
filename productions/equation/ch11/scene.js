/* ch11 (B4): P41-P45 = S06P3 to S07P3 of the LOCKED script; storyboard beats 6.06 to 7.08.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half.
 * Shared components loaded in index.html: N-EQ, N-TAG, N-TALLY, N-WEEKS, N-CONTRAST, N-LINES, N-BOARD, N-ORDER, N-SHRINK, N-AFTER, N-CARD, N-CATALOGUE (EP.need("name") until the owner has built them).
 * Archive files placed in assets/img/: riemann_ms3_f03r.jpg (only these; never copy anything else in).
 * Cues (cues.json, one per beat; times in cues.js, words in timing/ch11_words.txt):
 * b6_06 6.06
 *           REUSE ch19: K.scene("product") (prod)  | words: none · 0
 * b6_07 6.07
 *           REUSE ch19: fac  | words: none · 0
 * b6_08 6.08
 *           REUSE ch19: "twins", "goldbach"  | words: none · 0
 * b6_09 6.09
 *           NEW: N-ORDER (a)  | words: none · 0
 * b6_10 6.10
 *           NEW: N-ORDER (b)  | words: none · 0
 * b6_11 6.11
 *           NEW: N-ORDER (c)  | words: none · 0
 * b6_12 6.12
 *           NEW: N-SHRINK  | words: < 1% · 0
 * b6_13 6.13
 *           NEW: N-AFTER (a)  | words: none · 0
 * b6_14 6.14
 *           NEW: N-AFTER (b)  | words: none · 0
 * b7_01 7.01
 *           NEW: N-TALLY (b)  | words: 1859, 2026 · 2
 * b7_02 7.02
 *           ADAPT ch11 page, ch11 "clock", ch12 m12, N-TAG  | words: 15:00, 08:00, > 12 × 10¹², $1 000 000 · 1
 *   b7_03   7.03  "Then six weeks"
 *           NEW: N-CONTRAST  | words: 1859, 2026 · 2
 * b7_04 7.04
 *           NEW: N-EQ  | words: $1 000 000 · 1
 * b7_05 7.05
 *           NEW: N-LINES + N-BOARD  | words: $1 000 000 · 1
 * b7_06 7.06
 *           NEW: N-CATALOGUE (a)  | words: none · 0
 * b7_07 7.07
 *           NEW: N-CATALOGUE (b)  | words: none · 0
 * b7_08 7.08
 *           REUSE ch17: K.scene("stamp3") (a3) + ch19 cover fade (K._cover)  | words: 2026-11-21 · 1
 */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "record", red: true, drift: 0 });   // frame 0 = J0 (bare paper)
  var t0 = EP.joinIn(tl, "record");
  var P = K.data("d_primes"), RB = K.data("d_ribbon"), TOP = RB.checked_top;
  function cut(from, to, t) { if (from) K.hide(tl, t, from, { dur: 0.001 }); K.show(tl, t, to, { dur: 0.001 }); }
  tl.set(K.borderEl, { opacity: 0 }, 0);
  function border(t, name) {                           /* ground swap: the double border on the plate only */
    K.register(tl, t, name, { dur: 0.001 });
    ft(tl, K.borderEl, { opacity: name === "plate" ? 0 : 1 }, { opacity: name === "plate" ? 1 : 0, duration: 0.001, ease: "none" }, t);
  }
  var T = {
    b06: at("b6_06", 0.525), pw: at("b6_06_pw", 2.015) + 0.3, b07: at("b6_07", 3.14), split: at("b6_07_split", 6.335) + 0.17, prim: at("b6_07_primes", 7.555) + 0.37, hyp: at("b6_07_hyp", 8.735), nothing: 10.07,
    b08: at("b6_08", 11.255), twin: at("b6_08_twin", 13.3), gold: at("b6_08_gold", 14.21),
    b09: at("b6_09", 16.315), b10: at("b6_10", 19.18), b11: at("b6_11", 24.065), b12: at("b6_12", 26.53), pct: at("b6_12_pct", 28.275), b13: at("b6_13", 29.955), b14: at("b6_14", 34.985),
    b71: at("b7_01", 39.295), b72: at("b7_02", 41.92), tur: at("b7_02_turing", 42.975), twelve: at("b7_02_twelve", 44.09), dol: at("b7_02_dollars", 45.825),
    b73: at("b7_03", 47.455), six: at("b7_03_six", 48.14), b74: at("b7_04", 50.05), solve: at("b7_04_solve", 51.305) + 0.45, b75: at("b7_05", 53.37), human: at("b7_05_human", 55.285),
    b76: at("b7_06", 58.025), b77: at("b7_07", 60.005), b78: at("b7_08", 63.95), math: at("b7_08_math", 64.735)
  };

  /* ============ 6.06 to 6.07: the product; its two factors in grey beneath, two underlines ============ */
  var sP = K.scene("product");
  cut(null, sP, t0);
  var prod = K.digits(sP, { size: 120, cellPx: 75, groups: 16, align: "center", x: 960, baseline: 520, text: P.product });
  gsap.set(prod.el, { opacity: 1, transformOrigin: "50% 50%" });
  K.cam.to(tl, t0, { x: 960, y: 540, zoom: 1.08 }, { dur: T.b08 - t0, ease: "none" });
  ft(tl, prod.el, { scale: 1 }, { scale: 1.06, duration: 0.25, ease: "power2.out" }, T.pw);
  ft(tl, prod.el, { scale: 1.06 }, { scale: 1, duration: 0.4, ease: "power2.in" }, T.pw + 0.25);
  ft(tl, prod.el, { scale: 1, y: 0 }, { scale: 0.8, y: -110, duration: 0.7, ease: "power2.inOut" }, T.b07);
  var fac = K.num(sP, { x: 960, y: 700, text: P.twins[0] + " × " + P.twins[1], size: 88, align: "center", valign: "middle", color: "fg2" });
  fac.el.classList.add("k-lining");
  fac["in"](tl, T.split, { from: "up", dur: 0.6 });
  var u1 = K.line(sP, { x1: 353, y1: 770, x2: 908, y2: 770, color: "fg", width: 6 });
  var u2 = K.line(sP, { x1: 1015, y1: 770, x2: 1568, y2: 770, color: "fg", width: 6 });
  u1["in"](tl, T.prim, { dur: 0.45 }); u2["in"](tl, T.prim + 0.25, { dur: 0.45 });
  u1.out(tl, T.nothing, { dur: 0.3 }); u2.out(tl, T.nothing, { dur: 0.3 });

  /* ============ 6.08: the twin pair, then 100 = 3 + 97 ============ */
  var sT = K.scene("twins");
  cut(sP, sT, T.b08);
  K.cam.set(tl, T.b08, { x: 960, y: 540, zoom: 1 });
  var opt = { size: 140, cellPx: 90, groups: 16, align: "right", x: 960 + 474 };
  var tw1 = K.digits(sT, Object.assign({ text: String(P.twins[0]), baseline: 500 }, opt));
  var tw2 = K.digits(sT, Object.assign({ text: String(P.twins[1]), baseline: 690 }, opt));
  K.enter(tl, T.b08, tw1, { from: "left", dist: 200, dur: 0.7, ease: "power3.out" });
  K.enter(tl, T.b08, tw2, { from: "right", dist: 200, dur: 0.7, ease: "power3.out" });
  var vb = K.vbracket(sT, { x: 1500, y1: 400, y2: 690, side: "right", arm: 24, width: 5, color: "fg" });
  vb["in"](tl, T.twin, { dur: 0.5 });
  var sG = K.scene("goldbach");
  cut(sT, sG, T.gold);
  var gold = K.num(sG, { x: 960, y: 540, text: "100 = 3 + 97", size: 160, align: "center", valign: "middle" });
  gold.el.classList.add("k-lining");
  gold["in"](tl, T.gold, { dur: 0.001 });
  K.cam.set(tl, T.gold, { x: 960, y: 540, zoom: 1 });
  K.cam.to(tl, T.gold + 0.1, { x: 960, y: 540, zoom: 1.06 }, { dur: T.b09 - T.gold - 0.2, ease: "none" });

  /* ============ 6.09 to 6.11: the order (plate) ============ */
  var sO = K.scene("order");
  cut(sG, sO, T.b09); border(T.b09, "plate");
  K.cam.set(tl, T.b09, { x: 960, y: 540, zoom: 1 });
  var wo = K.obj(sO, "order-wrap", { x: 0, y: 0, show: true });
  gsap.set(wo.el, { transformOrigin: "960px 470px", scale: 1.15, y: 70 });
  var od = EP.order(wo, {});
  od.a(tl, T.b09);
  od.b(tl, T.b10);
  (od.board.marks || []).forEach(function (m) { m.setAttribute("stroke-width", "5"); m.style.opacity = ""; });
  if (od.arrow) od.arrow.setAttribute("stroke-width", "7");
  od.c(tl, T.b11, { dur: 1.0 });

  /* ============ 6.12: under one percent ============ */
  var sS = K.scene("shrink");
  cut(sO, sS, T.b12);
  var sh = EP.shrink(sS, {});
  sh["in"](tl, T.b12 - 0.01);
  sh.shrink(tl, T.pct - 0.9, { dur: 1.1 });

  /* ============ 6.13 to 6.14: the public project ============ */
  var sA = K.scene("after");
  cut(sS, sA, T.b13);
  var af = EP.after(sA, {});
  af.a(tl, T.b13);
  af.slips.forEach(function (sl) { sl.el.style.border = "3px solid #17202E"; sl.el.style.boxShadow = "4px 5px 0 rgba(23,32,46,0.25)"; });
  gsap.set(af.bookmark.el, { transformOrigin: "20px 40px", scale: 2.3 });
  af.b(tl, T.b14, { dur: T.b71 - T.b14 - 0.2 });

  /* ============ 7.01: the tally, struck ============ */
  var sY = K.scene("tally");
  cut(sA, sY, T.b71); border(T.b71, "record");
  var ta = EP.tally(sY, { y: -235, shown: true });
  gsap.set(ta.el, { transformOrigin: "960px 540px", scale: 1.2 });
  ta["in"](tl, T.b71, { dur: 0.4 });
  ta.strike(tl, T.b71 + 0.9, { dur: 0.6 });

  /* ============ 7.02: four hard cuts ============ */
  var sF = K.scene("page");
  cut(sY, sF, T.b72);
  K.cam.set(tl, T.b72, { x: 960, y: 540, zoom: 1 });
  var pg = K.archive(sF, { x: 660, y: 64, w: 600, h: 951, src: "assets/img/riemann_ms3_f03r.jpg", alt: "Riemann, working notes, fol. 3r", srcW: 1514, srcH: 2400 });
  pg["in"](tl, T.b72, { dur: 0.001 });
  K.cam.to(tl, T.b72, { x: 960, y: 540, zoom: 1.04 }, { dur: T.tur - T.b72, ease: "none" });

  var sK = K.scene("clock");
  cut(sF, sK, T.tur);
  K.cam.set(tl, T.tur, { x: 960, y: 540, zoom: 1 });
  var CX = 790, CY0 = 740, CY1 = 140, HR = (CY0 - CY1) / 17;
  var wk = K.obj(sK, "clock-wrap", { x: 0, y: 0, show: true });
  gsap.set(wk.el, { transformOrigin: "960px 440px", scale: 1.2 });
  var ck = K.obj(wk, "k-clock", { x: 0, y: 0, show: true });
  var cs = K.svgIn(ck.el, 1920, 1080);
  K.sv("path", { d: "M" + CX + " " + CY0 + " V" + CY1, fill: "none", "stroke-width": 6, style: "stroke:var(--fg2)" }, cs);
  var hrs = "", h;
  for (h = 0; h <= 17; h++) hrs += "M" + (CX - 20) + " " + (CY0 - h * HR).toFixed(1) + " h40";
  K.sv("path", { d: hrs, fill: "none", "stroke-width": 4, style: "stroke:var(--fg2)" }, cs);
  var fillEl = K.obj(wk, "k-clockfill", { x: CX - 8, y: CY1, w: 16, h: CY0 - CY1, show: true });
  fillEl.el.style.background = "var(--fg)"; fillEl.el.style.opacity = "1"; gsap.set(fillEl.el, { scaleY: 0, transformOrigin: "50% 100%" });
  var l15 = K.num(wk, { x: CX + 56, y: CY0, text: "15:00", size: 72, align: "left", valign: "middle" }); l15.el.classList.add("k-lining");
  var l08 = K.num(wk, { x: CX + 56, y: CY1, text: "08:00", size: 72, align: "left", valign: "middle" }); l08.el.classList.add("k-lining");
  l15["in"](tl, T.tur, { dur: 0.001 }); l08["in"](tl, T.tur, { dur: 0.001 });
  ft(tl, fillEl.el, { scaleY: 0 }, { scaleY: 1, duration: T.twelve - T.tur - 0.2, ease: "none" }, T.tur + 0.05);

  var sR = K.scene("ribbon");
  cut(sK, sR, T.twelve); border(T.twelve, "plate");
  K.cam.set(tl, T.twelve, { x: 960, y: 540, zoom: 1 });
  var pl = K.plane(sR, { x0: 720, y: 1020, re0: -5.5, re1: 9.5, top: 60 });
  var rb = K.ribbon(sR, { x: 780, yBottom: 820, yTop: 140, lo: 0, hi: 3.6e12, clip: [60, 1020], tickSize: 48, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 0, to: TOP, kind: "red" }, { from: TOP, to: Infinity, kind: "grey" }] });
  pl.hatchIn(tl, T.twelve, { dur: 0.05 }); pl.stippleIn(tl, T.twelve, { dur: 0.05 }); pl.edgeIn(tl, T.twelve, { dur: 0.05 });
  rb.frame(tl, T.twelve, { dur: 0.05 });
  var m3 = rb.mark(TOP, "&gt; 12 × 10<sup>12</sup>", { size: 72, dx: 96 });
  m3["in"](tl, T.twelve + 0.15, { dur: 0.4 });

  var sQ = K.scene("tagonly");
  cut(sR, sQ, T.dol); border(T.dol, "record");
  var tg0 = EP.tag(sQ, { x: 512, y: 210, rot: 7 });
  tg0.string.style.opacity = "0"; tg0.knot.style.opacity = "0";
  gsap.set(tg0.el, { scale: 1.6 });
  tg0["in"](tl, T.dol, { dur: 0.001 });
  tg0.swing(tl, T.dol + 0.2, { amps: [-4, 2.5, 0], dur: T.b73 - T.dol - 0.3 });

  /* ============ 7.03: six weeks ============ */
  var sC = K.scene("contrast");
  cut(sQ, sC, T.b73);
  var ct = EP.contrast(sC, { y: -250 });
  ct["in"](tl, T.b73, { dur: 0.4 });
  ct.shrink(tl, T.six, { dur: 1.0 });
  ct.bracket(tl, T.six + 1.3, { dur: 0.4 });

  /* ============ 7.04 to 7.05: the equation and its tag; then the checked field and the empty board ============ */
  var sE = K.scene("eqtag");
  cut(sC, sE, T.b74);
  var wr = K.obj(sE, "eqtag-wrap", { x: 0, y: 0, show: true });
  gsap.set(wr.el, { transformOrigin: "960px 0px" });
  var eq = EP.eq(wr, { x: 820, y: 300, size: 200 });
  var tg = EP.tag(wr, { x: 1150, y: 360, rot: 7 });
  eq["in"](tl, T.b74, { dur: 0.001 });
  tg["in"](tl, T.b74, { dur: 0.001 });
  eq.swell(tl, T.solve, { dur: 0.5 });
  tg.swing(tl, T.solve + 0.2, { amps: [-5, 3, 0], dur: T.b75 - T.solve - 0.4 });
  ft(tl, wr.el, { scale: 1, y: 0 }, { scale: 0.7, y: -40, duration: 0.8, ease: "power2.inOut" }, T.b75);
  var L = EP.lines(sE, { hidden: true });
  L.setView(tl, T.b75 - 0.05, EP.lines.FIELD);
  L.inkNow(tl, T.b75 - 0.05);
  L.place(tl, T.b75 - 0.05, { x: -1300, y: 154, scale: 0.46, dur: 0.001 });
  L["in"](tl, T.b75 - 0.04, { dur: 0.001 });
  L.place(tl, T.b75, { x: -460, y: 154, scale: 0.46, dur: 0.8, ease: "power3.out" });
  var bd = EP.board(sE, { x: 1020, y: 570, w: 760, h: 250, slate: true, seed: 1860 });
  bd["in"](tl, T.human, { dur: 0.8 });

  /* ============ 7.06 to 7.07: one problem among many ============ */
  var sD = K.scene("cat");
  cut(sE, sD, T.b76);
  K.cam.set(tl, T.b76, { x: 960, y: 540, zoom: 1 });
  var ca = EP.catalogue(sD, { eqX: 960, eqY: 540, eqSize: 200 });
  ca.a(tl, T.b76, { dur: 1.3 });
  ca.b(tl, T.b77, { dur: T.b78 - T.b77 - 0.15 });

  /* ============ 7.08: the date alone, on ink; fade to black ============ */
  var sZ = K.scene("stamp3");
  cut(sD, sZ, T.b78); K.register(tl, T.b78, "counterInk", { dur: 0.001 });
  K.cam.set(tl, T.b78, { x: 960, y: 540, zoom: 1 });
  var dt = K.date(sZ, { x: 960, y: 500, text: "2026-11-21", size: 200, align: "center", valign: "middle" });
  dt["in"](tl, T.b78, { dur: 0.001 });
  var ul = K.line(sZ, { x1: 560, y1: 660, x2: 1360, y2: 660, color: "fg", width: 6 });
  ul["in"](tl, T.math, { dur: 0.8 });
  K.cam.to(tl, T.b78 + 0.1, { x: 960, y: 520, zoom: 1.08 }, { dur: K.dur - T.b78 - 0.5, ease: "none" });
  var tBlack = K.dur - 0.12;
  tl.set(K._cover, { backgroundColor: "#000000" }, tBlack - 0.51);
  K.ft(tl, K._cover, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.in" }, tBlack - 0.5);
  K.end();
})();
