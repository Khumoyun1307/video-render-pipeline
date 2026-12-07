/* ch01 (B1): P01-P04 = S01P1 to S01P4 of the LOCKED script; storyboard beats 1.01 to 1.14.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half.
 * Shared components loaded in index.html: N-EQ, N-TAG, N-TALLY, N-WEEKS, N-LINES, N-BOARD, N-PENS, N-SIEVE (EP.need("name") until the owner has built them).
 * Cues (cues.json, one per beat; times in cues.js, words in timing/ch01_words.txt):
 * b1_01 1.01
 *           NEW: N-EQ, N-TAG, N-TALLY  | words: $1 000 000, 1859, 2026 · 3
 *   b1_02   1.02  "The Riemann hypothesis"
 *           NEW: N-EQ (state b)  | words: RIEMANN HYPOTHESIS, $1 000 000 · 3
 * b1_03 1.03
 *           ADAPT ch12: K.scene("ribbon") end state (rb with pieces red to TOP, grey P4, rules.numerals:false); drop m3, m12 and the slips  | words: none · 0
 * b1_04 1.04
 *           NEW: N-TAG (close-up)  | words: $1 000 000 · 1
 * b1_05 1.05
 *           ADAPT ch04: K.scene("promise"), st = K.date(... "2026-11"); + NEW: N-TALLY (struck)  | words: 2026-11, 1859, 2026 · 3
 * b1_06 1.06
 *           NEW: N-WEEKS (opening state)  | words: MATHEMATICIAN, AI, 6 WEEKS · 3
 * b1_07 1.07
 *           NEW: N-LINES (pull-back)  | words: > 17 000 000 · 0
 * b1_08 1.08
 *           NEW: N-LINES (check)  | words: > 17 000 000 · 0
 * b1_09 1.09
 *           NEW: N-TAG (flip)  | words: none · 0
 * b1_10 1.10
 *           NEW: N-BOARD (state a)  | words: none · 0
 * b1_11 1.11
 *           REUSE ch01: K.scene("one"), pair = K.digitPair(...) lit, camera K.cam.PAIR  | words: none · 0
 * b1_12 1.12
 *           ADAPT ch11/ch12/ch16 slips (K.slip), new texts and stacking  | words: RIEMANN · 1859, ALAN TURING · 1950, LITTLEWOOD · 1914, MICHAEL ATIYAH · 2018 · 10
 * b1_13 1.13
 *           ADAPT ch17: K.scene("walls"), w.setState(...) with row 5 grown and w.wall78; + N-PENS line  | words: 7/8 · 0
 * b1_14 1.14
 *           NEW: N-SIEVE (preview)  | words: LEAN · 1
 */
(function () {
  var at = K.at, ft = K.ft, W = function (k) { return K.words(k) || []; };
  var tl = K.begin({ register: "counter", red: true, drift: 0 });   // 1.01: frame 0 is the complete first picture (no J0 in)
  EP.hfInk();
  var DG = K.data("d_digits"), D = DG.pair, RBD = K.data("d_ribbon"), TOP = RBD.checked_top, SH = K.data("d_shares"), SL = K.data("d_sliver");
  var T = { b01: at("b1_01"), b02: at("b1_02"), b03: at("b1_03"), b04: at("b1_04"), b05: at("b1_05"), b06: at("b1_06"), b07: at("b1_07"), b08: at("b1_08"),
    b09: at("b1_09"), b10: at("b1_10"), b11: at("b1_11"), b12: at("b1_12"), b13: at("b1_13"), b14: at("b1_14") };
  function lin(el) { el.el.classList.add("k-lining"); return el; }
  function hold(name) { return K.scene(name); }
  function showAt(s, a, b) { K.show(tl, a, s, { dur: 0.001 }); if (b != null) K.hide(tl, b, s, { dur: 0.001 }); }
  function reg(t, name, clip) { K.register(tl, t - 0.001, name, { dur: 0.001 }); tl.set(K.driftEl, { clipPath: clip ? "inset(69px 69px 69px 69px)" : "none" }, t - 0.001); }
  var CAM0 = { x: 960, y: 540, zoom: 1 };

  /* ===== 1.01 and 1.02: equation, tag and tally in the first frame (counter, paper) ===== */
  var sO = hold("open");
  showAt(sO, 0, T.b03 - 0.01);
  var eq = EP.need("eq")(sO, { x: 830, y: 190, size: 270 });
  eq["in"](tl, 0, { dur: 0.001 });
  var tag = EP.need("tag")(sO, { x: 1290, y: 270, rot: 7 });
  var TCX = 1290 + 280, TCY = 270 + 175;
  tag["in"](tl, 0, { dur: 0.001 });
  tag.swing(tl, 0, { dur: 4.4 });
  var ta = EP.need("tally")(sO, { pre: 56 });
  gsap.set(ta.el, { scaleX: 1.18, scaleY: 1.6, x: 20, transformOrigin: "960px 848px" });
  ta["in"](tl, 0, { dur: 0.001 });
  ta.draw(tl, 0, { dur: 3.0 });
  eq.swell(tl, W("c1_this")[1], { dur: 0.5 });
  ta.slide(tl, T.b02, { from: 0, to: 520, dur: 0.4, ease: "power2.in" });
  eq.slip(tl, W("b1_02")[1] - 0.05, { size: 68, dy: 205 });

  /* ===== 1.03 the ribbon pulled far back: the film's first red (plate) ===== */
  reg(T.b03, "plate", true);
  var sPl = hold("plane"), sK = hold("ribbon");
  showAt(sPl, T.b03 - 0.01, T.b04 - 0.01); showAt(sK, T.b03 - 0.01, T.b04 - 0.01);
  var pl = K.plane(sPl, { x0: 720, re0: -5.5, re1: 9.5, top: 60, y: 1020 });
  pl.hatchIn(tl, T.b03, { dur: 0.05 }); pl.stippleIn(tl, T.b03, { dur: 0.05 }); pl.edgeIn(tl, T.b03, { dur: 0.05 });
  pl.dim(tl, T.b03, { to: 0.6, dur: 0.001 });
  var rb = K.ribbon(sK, { x: 780, yBottom: 820, yTop: 140, lo: 0, hi: 3.6e12, clip: [60, 1020], lineW: 7, tickSize: 44, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 0, to: TOP, kind: "red" }, { from: TOP, to: Infinity, kind: "grey" }] });
  rb.frame(tl, T.b03, { dur: 0.05 });
  K.cam.set(tl, T.b03 - 0.012, { x: 860, y: 600, zoom: 1.5 });
  K.cam.to(tl, T.b03, { x: 860, y: 470, zoom: 1.75 }, { dur: T.b04 - T.b03 - 0.1, ease: "power1.inOut" });

  /* ===== 1.04 the million: the camera pushes onto the tag, which turns face-on ===== */
  tl.set(eq.slipHd.el, { autoAlpha: 0 }, T.b03 - 0.02);
  showAt(sO, T.b04 - 0.01, T.b05 - 0.01);
  reg(T.b04, "counter", false);
  K.cam.set(tl, T.b04 - 0.012, CAM0);
  tag.snap(tl, T.b04 - 0.012, 6);
  tag.swing(tl, T.b04, { amps: [-3, 3], dur: 0.75 });
  var WD = W("b1_04");
  K.cam.to(tl, T.b04 + 0.02, { x: TCX, y: TCY, zoom: 2.5 }, { dur: 0.9, ease: "power2.inOut" });
  eq.out(tl, T.b04 + 0.2, { dur: 0.4 });
  tag.faceOn(tl, WD[3], { dur: 0.5 });
  tag.small(tl, W("c1_cracked")[0], { amp: 3, dur: 0.9 });

  /* ===== 1.05 November 2026: the date on ink, the tally struck ===== */
  reg(T.b05, "counterInk", false);
  K.cam.set(tl, T.b05 - 0.012, CAM0);
  var sP = hold("promise");
  showAt(sP, T.b05 - 0.01, T.b06 - 0.01);
  var st = K.date(sP, { x: 960, y: 270, text: "2026-11", align: "center", valign: "middle", size: 320 });
  st["in"](tl, T.b05, { dur: 0.001 });
  var ta2 = EP.need("tally")(sP, { y: 0, shown: true });
  gsap.set(ta2.el, { scaleX: 1.18, scaleY: 1.5, x: 20, transformOrigin: "960px 848px" });
  var WP = W("b1_05");
  gsap.set(ta2.el, { y: 620 });
  ta2["in"](tl, T.b05, { dur: 0.05 });
  ta2.slide(tl, T.b05 + 0.05, { from: 620, to: 0, dur: 0.45 });
  ta2.strike(tl, WP[5], { dur: 0.35 });

  /* ===== 1.06 one mathematician, one AI, six weeks (paper) ===== */
  reg(T.b06, "counter", false);
  var sW = hold("weeks");
  showAt(sW, T.b06 - 0.01, T.b07 - 0.01);
  var wk = EP.need("weeks")(sW, { x: 660, y: 330, cw: 100, ch: 64 });
  wk.rules.forEach(function (p) { p.setAttribute("stroke-width", 3.4); }); wk.strikes.forEach(function (p) { p.setAttribute("stroke-width", 5); });
  gsap.set(sW.el, { scale: 1.2, y: 10, transformOrigin: "960px 560px" });
  var pens = EP.need("pens")(sW, { human: "MATHEMATICIAN", ai: "AI" });
  gsap.set(wk.el, { y: 52, scaleY: 0.8, transformOrigin: "960px 330px" });
  wk["in"](tl, T.b06, { dur: 0.4 });
  var tRun = T.b06 + 0.2;
  pens.runStraight(tl, tRun, { x1: 480, x2: 1300, y: 554, dur: 2.4, trail: 420 });
  wk.strikeRun(tl, tRun, { dur: 2.4, x0: 480, x1: 1300 });
  wk.bracket(tl, W("c1_six")[0], { dy: 70 });
  if (wk.bracketHd().lab) { wk.bracketHd().lab.el.style.color = "var(--fg)"; wk.bracketHd().path.style.stroke = "var(--fg)"; }

  /* ===== 1.07 and 1.08 seventeen million lines, all checked (paper) ===== */
  var sL = hold("lines");
  showAt(sL, T.b07 - 0.01, T.b09 - 0.01);
  var L = EP.need("lines")(sL, {});
  L.one(tl, T.b07 - 0.01, { dur: 0.001 });
  var tPull = T.b07 + 0.4;
  var tEnd = L.view(tl, tPull, { s: EP.lines.FIELD.s * 1.263, px: 0, py: 250 }, { dur: 2.4, ease: "power2.inOut" });
  L.numeral(tl, tEnd - 0.1, { x: 1860, y: 135, size: 170, align: "right", valign: "middle" });
  var tChk = W("b1_08")[3];
  L.check(tl, tChk, { dur: 1.3 });
  var tkSvg = K.svgIn(sL, 1920, 1080);
  var tkHalo = K.drawable(K.sv("path", { d: "M1430 690 L1530 800 L1800 470", fill: "none", "stroke-width": 34, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--bg)" }, tkSvg));
  var tkInk = K.drawable(K.sv("path", { d: "M1430 690 L1530 800 L1800 470", fill: "none", "stroke-width": 18, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--fg)" }, tkSvg));
  K.draw(tl, tChk + 1.3, tkHalo, { dur: 0.35, ease: "power2.out" }); K.draw(tl, tChk + 1.3, tkInk, { dur: 0.35, ease: "power2.out" });

  /* ===== 1.09 not paid: the tag flips ===== */
  K.cam.set(tl, T.b09 - 0.012, { x: TCX, y: TCY, zoom: 2.5 });
  showAt(sO, T.b09 - 0.01, T.b10 - 0.01);
  tag.snap(tl, T.b09 - 0.012, 0);
  tag.flip(tl, W("b1_09")[4], { dur: 0.5 });

  /* ===== 1.10 nobody can explain: the checked field small, the empty board (ink, working) ===== */
  reg(T.b10, "counterInk", false);
  K.cam.set(tl, T.b10 - 0.012, CAM0);
  var sB = hold("board");
  showAt(sB, T.b10 - 0.01, T.b11 - 0.01);
  var L2 = EP.need("lines")(sB, {});
  L2.setView(tl, 0, EP.lines.FIELD);
  L2.inkNow(tl, 0.01);
  L2.tick(tl, 0.02, { dur: 0.001 });
  L2.place(tl, T.b10 - 0.011, { x: -160, y: 115, scale: 0.6, origin: "200px 270px", dur: 0.001 });
  var B = EP.need("board")(sB, { x: 1000, y: 170, w: 880, h: 640 });
  B["in"](tl, T.b10 + 0.5, { dur: 0.7 });

  /* ===== 1.11 the pair under the camera (paper) ===== */
  reg(T.b11, "counter", false);
  var sD = hold("one");
  showAt(sD, T.b11 - 0.01, T.b12 - 0.01);
  var pair = K.digitPair(sD, { count: D.count, guess: D.guess, shared: D.shared });
  pair.count.el.style.opacity = "1"; pair.guess.el.style.opacity = "1";
  pair.guess.set(tl, T.b11 - 0.02, [0, D.shared], "ink", { dur: 0.001, stagger: 0 });
  K.cam.set(tl, T.b11 - 0.012, K.cam.PAIR);
  K.cam.to(tl, T.b11 + 0.1, { x: 960, y: 480, zoom: 1.45 }, { dur: T.b12 - T.b11 - 0.2, ease: "none" });

  /* ===== 1.12 four dated slips dealt like cards (paper) ===== */
  K.cam.set(tl, T.b12 - 0.012, CAM0);
  var sS = hold("slips");
  showAt(sS, T.b12 - 0.01, T.b13 - 0.01);
  var txts = ["RIEMANN · 1859", "ALAN TURING · 1950", "LITTLEWOOD · 1914", "MICHAEL ATIYAH · 2018"], rots = [-1.5, 1.2, -0.8, 1.5];
  var tS = [T.b12, W("c1_best")[0], W("c1_century")[0], W("c1_half")[0]];
  txts.forEach(function (tx, i) {
    var sl = K.slip(sS, { text: tx, x: 960, y: 230 + i * 160, size: 96 });
    gsap.set(sl.el, { xPercent: -50, yPercent: -50, rotation: rots[i] * 2, x: [-40, 50, -30, 40][i] });
    K.enter(tl, tS[i], sl, { from: "up", dist: 130, dur: 0.35, ease: "power3.out" });
  });

  /* ===== 1.13 the walls plate in its 2026 state; the proof line shoots across the strip (plate) ===== */
  reg(T.b13, "plate", true);
  var sWl = hold("walls");
  showAt(sWl, T.b13 - 0.01, T.b14 - 0.01);
  var w = K.walls(sWl, { shares: SH, sliver: SL });
  w.n999.el.style.top = (parseFloat(w.n999.el.style.top) + 22) + "px"; w.n999.el.style.left = (parseFloat(w.n999.el.style.left) - 10) + "px";
  w.setState(tl, 0, { strip: true, edge: true, sliver: true, line999: true, shares: true, rows: [0, 1, 2, 3, 4], names: false });
  var r6 = w.rows[5];
  tl.set(r6.bar.el, { opacity: 1 }, T.b13 - 0.011);
  w.row(tl, T.b13 - 0.01, 5, { dur: 0.001 });
  w.line999Out(tl, T.b13 - 0.009);
  w.wall78(tl, T.b13 - 0.008, { dur: 0.001 });
  var pens2 = EP.need("pens")(sWl, { human: "MATHEMATICIAN", ai: "AI" });
  pens2.lineShot(tl, W("b1_13")[2], { x1: 90, y1: 410, x2: 520, y2: 410, dur: 0.6 });

  /* ===== 1.14 the Lean sieve; one tick on "real" (paper) ===== */
  reg(T.b14, "counter", false);
  var sSv = hold("sieve");
  showAt(sSv, T.b14 - 0.01, null);
  var sv = EP.need("sieve")(sSv, { cy: 358, mesh: "round", label: "LEAN", labelSize: 40, seed: 5 });
  sv["in"](tl, T.b14, { dur: 0.25 });
  sv.rain(tl, T.b14 + 0.2, { phases: [{ gap: 0.25, to: T.b14 + 0.45 }, { gap: 0.1, to: T.b14 + 0.7 }] });
  sv.tick(tl, W("b1_14")[4], { size: 40 });

  EP.joinOut(tl);                                      // last frame = J0
  K.end();
})();
