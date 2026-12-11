/* ch07 (B3): P24-P26 = S04P3 to S04P5 of the LOCKED script; storyboard beats 4.07 to 4.22.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half.
 * Shared components loaded in index.html: N-WEEKS, N-LINES, N-NOTE, N-PENS, N-CHAIN (EP.need("name") until the owner has built them).
 * Cues (cues.json, one per beat; times in cues.js, words in timing/ch07_words.txt):
 * b4_07 4.07
 *           REUSE ch17: K.scene("stamp1") (st1, slA)  | words: 2026-11-20, LEVENT ALPÖGE · 3
 * b4_08 4.08
 *           NEW: N-NOTE (a)  | words: same · 3
 * b4_09 4.09
 *           NEW: N-NOTE (b)  | words: none · 0
 * b4_10 4.10
 *           NEW: N-PENS (a)  | words: ALPÖGE, CLAUDE · 2
 * b4_11 4.11
 *           NEW: N-LINES (state c) + N-NOTE  | words: > 17 000 000 · 0
 * b4_12 4.12
 *           NEW: N-PENS (b)  | words: ALPÖGE, CLAUDE · 2
 * b4_13 4.13
 *           NEW: N-PENS (c)  | words: same · 2
 * b4_14 4.14
 *           NEW: N-PENS (d)  | words: same · 2
 * b4_15 4.15
 *           NEW: N-PENS (e)  | words: same · 2
 * b4_16 4.16
 *           NEW: N-PENS (f)  | words: same · 2
 * b4_17 4.17
 *           NEW: N-PENS (g)  | words: same · 2
 * b4_18 4.18
 *           NEW: N-PENS → N-CHAIN  | words: none · 0
 * b4_19 4.19
 *           NEW: N-CHAIN (a)  | words: none · 0
 * b4_20 4.20
 *           NEW: N-CHAIN (b)  | words: none · 0
 * b4_21 4.21
 *           NEW: N-CHAIN (c)  | words: CLAUDE · 1
 * b4_22 4.22
 *           NEW: N-CHAIN (d), data d_digits.lengths  | words: not to scale · 3
 */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "record", red: true, drift: 0 });   // frame 0 = J0 (bare paper)
  var t0 = EP.joinIn(tl, "counterInk");                // 4.07 to 4.09 stand on the ink ground
  var NOTE = EP.need("note"), PENS = EP.need("pens"), CHAIN = EP.need("chain"), LINES = EP.need("lines");
  var cut = function (t, from, to) { if (from) K.hide(tl, t, from, { dur: 0.001 }); if (to) K.show(tl, t, to, { dur: 0.001 }); };
  var tName = at("b4_07_name", 2.42), tFour = at("b4_08_four", 5.98), t409 = at("b4_09", 7.70), t410 = at("b4_10", 10.21), tHyp = at("b4_10_hyp", 12.7), tWith = at("b4_10_claude", 14.25);
  var t411 = at("b4_11", 15.44), t412 = at("b4_12", 19.53), t413 = at("b4_13", 21.74), t414 = at("b4_14", 24.68), tTwo = at("b4_14_two", 25.95), tComb = at("b4_14_comb", 28.93);
  var t415 = at("b4_15", 31.42), t416 = at("b4_16", 33.18), t417 = at("b4_17", 36.28), t418 = at("b4_18", 40.35), t419 = at("b4_19", 42.84), tLen = at("b4_19_len", 45.85);
  var t420 = at("b4_20", 47.06), t421 = at("b4_21", 50.91), tClaude = at("b4_21_claude", 52.2) + 0.12, t422 = at("b4_22", 55.19), tRoot = at("b4_22_root", 55.75), tFar = at("b4_22_far", 56.57);

  /* PLACEHOLDER for N-LINES state c (B2's component is not built when this was written): a grey hatched field with its first line */
  function fieldPH(parent, b) {
    var r = K.region(parent, { x: b.x, y: b.y, w: b.w, h: b.h, kind: "hatch", gap: 7, width: 1.1, color: "fg2" });
    var fl = K.line(parent, { x1: b.x, y1: b.y, x2: b.x + b.w, y2: b.y, color: "fg", width: 3 });
    return { "in": function (tl, t, q) { r["in"](tl, t, { from: "left", dur: (q && q.dur) || 0.8 }); fl["in"](tl, t, q); } };
  }

  /* ============ 4.07 - 4.09: the date, the note, the pull-back (ink) ============ */
  var sA = K.scene("stamp");
  K.show(tl, 0, sA, { dur: 0.001 });
  var st = K.date(sA, { x: 960, y: 480, text: "2026-11-20", size: 160, align: "center", valign: "middle" });
  st["in"](tl, t0, { dur: 0.001 });
  var slA = K.slip(sA, { text: "LEVENT ALPÖGE", x: 150, y: 730, ink: true, size: 56 });
  slA["in"](tl, tName, { dur: 0.4 });
  /* 4.08: the stamp lifts, the folded note is pinned beneath it */
  K.move(tl, tFour - 0.5, st, { dy: -215, scale: 0.72, dur: 0.6, ease: "power2.inOut" });
  var note = NOTE(sA, { x: 960, y: 690, w: 220, ground: "ink" });
  note.land(tl, tFour, { dur: 0.32 });
  /* 4.09: stamp and slip leave, the world falls away from the note */
  note.pullBack(tl, t409, { dur: 2.4, fade: [st, slA] });

  /* ============ 4.10 - 4.13, 4.14 - 4.17: the two pens (paper) ============ */
  var sB = K.scene("pens");
  cut(t410, sA, sB);
  K.cam.set(tl, t410, { x: 960, y: 540, zoom: 1 });
  K.register(tl, t410, "plate", { dur: 0.001 });
  var P = PENS(sB, { human: "ALPÖGE", ai: "CLAUDE" });
  P.nibsIn(tl, t410 + 0.05, { dur: 0.5, bobFor: tWith - t410 + 0.4 });
  K.cam.to(tl, t410 + 0.1, { x: 415, y: 430, zoom: 1.35 }, { dur: 0.6, ease: "power2.out" });
  K.cam.to(tl, tHyp - 0.2, { x: 990, y: 480, zoom: 1.08 }, { dur: 1.0, ease: "power2.inOut" });
  P.redIn(tl, tHyp, { dur: 0.8 });
  P.slipRule(tl, tWith + 0.2, { dur: 0.5 });
  /* 4.11: the note links to the field of lines (own picture, the pens wait) */
  var sC = K.scene("link");
  cut(t411, sB, sC);
  K.cam.set(tl, t411, { x: 960, y: 540, zoom: 1 });
  var nS = NOTE(sC, { x: 200, y: 140, w: 60, ground: "paper" });
  nS["in"](tl, t411, { dur: 0.35 });
  var FLD = { x: 200, y: 270, w: 1520, h: 517 };
  var field, big;
  if (LINES) {
    var FL = LINES(sC, { color: "fg", hidden: true });
    FL.setView(tl, t411, EP.lines.FIELD); FL.inkNow(tl, t411);
    field = { "in": function (tl2, t, q) { FL["in"](tl2, t, q); } };
    FL.numeral(tl, at("b4_11", 15.44) + 2.55, { x: FLD.x + FLD.w, y: FLD.y - 24, size: 96, align: "right", valign: "bottom" });
  } else {
    field = fieldPH(sC, FLD);
    big = K.num(sC, { x: FLD.x + FLD.w, y: FLD.y - 24, text: "&gt; 17 000 000", html: true, size: 96, align: "right", valign: "bottom" });
    big.el.classList.add("k-lining"); big["in"](tl, at("b4_11", 15.44) + 2.55, { dur: 0.5 });
  }
  field["in"](tl, t411 + 0.5, { dur: 0.6 });
  nS.thread(tl, t411 + 1.0, { x: FLD.x + 40, y: FLD.y + 4, dur: 0.9, cx: 330, cy: 215 });
  /* 4.12: back to the pens, the full layout */
  cut(t412, sC, sB);
  K.cam.set(tl, t412, { x: 990, y: 490, zoom: 1.08 });
  P.layoutIn(tl, t412 + 0.1, { dur: 2.0, red: false });
  /* 4.13: a long undated rule behind the human nib, the camera pans out and back */
  P.panBack(tl, t413, { out: 1.2, back: 1.2, hold: 0.2, dist: 700 });
  /* 4.14: two strands from the toy meet; one ink line steers on */
  P.strands(tl, t414 + 0.15, { dur: 3.3 });
  P.merge(tl, tComb + 0.05, { dur: t415 - tComb - 0.05 });
  /* 4.15 - 4.17 */
  P.weeks(tl, t415, { dur: t416 - t415 - 0.05 });
  P.jogs(tl, t416, { back: 0.32, dur: t417 - t416 - 0.32 - 0.05 });
  P.finish(tl, t417 + 0.1, { dur: 0.8 });
  K.cam.to(tl, t417 + 0.2, { x: 1100, y: 470, zoom: 1.05 }, { dur: t418 - t417 - 0.2, ease: "none" });

  /* ============ 4.18: one ring becomes the first link ============ */
  var sD = K.scene("chain");
  K.show(tl, t418 - 0.01, sD, { dur: 0.001 });
  var ringK = 12;
  var R = P.ring(ringK);
  K.cam.to(tl, t418, { x: R.x, y: R.y, zoom: 2.0 }, { dur: 0.9, ease: "power2.inOut" });
  var ro = P.ringOnly(tl, t418 + 1.0, ringK, { dur: 0.3 });
  var C = CHAIN(sD, {});
  var tLink = t418 + 1.45;
  C.linkFromRing(tl, tLink, { ring: R, dur: 1.15 });
  ft(tl, ro.el, { opacity: 1 }, { opacity: 0, duration: 0.15 }, tLink + 0.02);
  K.cam.to(tl, tLink, { x: 520, y: 660, zoom: 2.4 }, { dur: 1.0, ease: "power2.inOut" });
  K.cam.to(tl, t419 + 0.3, { x: 1100, y: 660, zoom: 2.4 }, { dur: 2.3, ease: "none" });
  K.cam.to(tl, t419 + 2.8, { x: 900, y: 450, zoom: 1.25 }, { dur: 1.3, ease: "power2.inOut" });
  K.hide(tl, t419 - 0.1, sB, { dur: 0.001 });

  /* ============ 4.19 - 4.22: the chain and its balance ============ */
  C.links(tl, t419 + 0.12, { gap: 0.13 });
  C.bracketIn(tl, tLen, { dur: 0.6 });
  C.balanceIn(tl, t420, { dur: 0.4 });
  C.replay(tl, t420 + 0.4, { dur: t421 - t420 - 0.55 });
  C.release(tl, t421 + 0.55, { dur: 1.25 });
  C.slipOn(tl, tClaude, { dur: 0.4 });
  C.balanceOut(tl, t422, { dur: 0.6 });
  C.rootIn(tl, tRoot);
  C.countIn(tl, tFar - 0.1);
  K.cam.to(tl, tRoot - 0.35, { x: 960, y: 540, zoom: 1 }, { dur: 0.35, ease: "power2.inOut" });

  EP.joinOut(tl);                                      // last frame = J0
  K.end();
})();
