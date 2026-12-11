/* ch08 (B2): storyboard beats 4.23 to 5.03 (rules: 04_visuals/BUILDER_BRIEF.md). One paused timeline; every time from K.at(cue, fallback).
 * On-screen text only: the two digit rows | LEVENT ALPÖGE | ALPÖGE, CLAUDE (N-PENS slips) | > 17 000 000 (N-LINES) | LEAN (N-SIEVE). Red only for the one tick of 4.24. */
(function () {
  var at = K.at, ft = K.ft, FR = 1 / 30;
  var tl = K.begin({ register: "counter", red: true, drift: 0 });
  EP.joinIn(tl, "counter");
  var DG = K.data("d_digits"), LEN = DG.lengths, PR = DG.pair;
  function border(t, name, dur) {
    K.register(tl, t, name, { dur: 0.001 });
    var on = name === "plate";
    ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: dur, ease: "power1.inOut" }, t);
  }
  var t424 = at("b4_24"), t425 = at("b4_25"), t426 = at("b4_26"), t427 = at("b4_27"), t428 = at("b4_28"), t429 = at("b4_29"), t430 = at("b4_30"),
      t501 = at("b5_01"), t502 = at("b5_02"), t503 = at("b5_03");
  var tHalfD = at("c_halfdig"), tSq = at("c_sqroot"), tItsHalf = at("c_itshalf"), tBefore = at("c_before"), tPass = at("c_passing"), tAcc = at("c_manacc");

  /* ===== 4.23 the two lengths, cut; the bracket over the 13-digit row ===== */
  var sD = K.scene("lengths");
  K.show(tl, FR, sD, { dur: 0.001 });
  function row(txt, base) { return K.digits(sD, { x: 1790, baseline: base, text: txt, size: 112, align: "right", cellPx: 63, bold: true, state: "ink" }); }
  var r1 = row(LEN.x, 440), r2 = row(LEN.root, 625);
  r1["in"](tl, FR, { dur: 0.001 });
  K.enter(tl, at("b4_23") + 1.45, r2, { from: "up", dist: 22, dur: 0.5 });
  var br = K.bracket(sD, { x1: 1790 - r2.w, x2: 1790, y: 492, h: 16, width: 4, color: "fg" });
  br["in"](tl, tHalfD, { dur: 0.6 });
  K.hide(tl, t424, sD, { dur: 0.001 });

  /* ===== 4.24-4.25 the digit pair, the 13-digit row slides above its first 13, the red tick; then it greys ===== */
  var sP = K.scene("digits");
  K.show(tl, t424, sP, { dur: 0.001 });
  K.cam.set(tl, t424, K.cam.PAIR);
  var pair = K.digitPair(sP, { count: PR.count, guess: PR.guess, shared: PR.shared });
  pair.count["in"](tl, t424, { dur: 0.001 }); pair.guess["in"](tl, t424, { dur: 0.001 });
  pair.guess.set(tl, 0, [0, PR.shared], "ink", { dur: 0.001 });
  var ruleY = pair.count.top - 56, xL = pair.count.left(0), xR = pair.count.right(12);
  var r13 = K.digits(sP, { x: xL, baseline: ruleY - 14, text: LEN.root, size: 64, cellPx: (xR - xL) / 13, bold: true, state: "ink", align: "left" });
  K.enter(tl, tSq, r13, { from: "up", dist: 70, dur: 0.6 });
  var rl = K.line(sP, { x1: xL, y1: ruleY, x2: xR, y2: ruleY, width: 3, color: "fg" });
  rl["in"](tl, tSq + 0.5, { dur: 0.5 });
  var tk = pair.redTick({ index: 11 });
  tk["in"](tl, tItsHalf + 0.3, { dur: 0.4 });
  var rg = K.line(sP, { x1: xL, y1: ruleY, x2: xR, y2: ruleY, width: 3, color: "fg2", dash: "12 8" });
  K.fadeOut(tl, t425, rl.el, { dur: 0.5 });
  rg["in"](tl, t425, { dur: 0.5 });
  r13.set(tl, t425, "all", "grey", { dur: 0.6 });
  K.hide(tl, t426, sP, { dur: 0.001 });

  /* ===== 4.26 the admission: a slip alone, on paper ===== */
  K.cam.set(tl, t426, { x: 960, y: 540, zoom: 1 });
  K.register(tl, t426, "record", { dur: 0.001 });
  var sSl = K.scene("slip");
  K.show(tl, t426, sSl, { dur: 0.001 });
  var slA = K.slip(sSl, { text: "LEVENT ALPÖGE", x: 960, y: 540, size: 52, align: "center", valign: "middle" });
  slA["in"](tl, t426, { dur: 0.4 });
  ft(tl, slA.el, { scale: 1 }, { scale: 1.12, duration: t427 - t426 - 0.3, ease: "none" }, t426 + 0.4);
  K.hide(tl, t427 + 0.1, sSl, { dur: 0.001 });

  /* ===== 4.27-4.29 the drawing, pulled back whole; the bracket; the slip travels back; it all turns to an account ===== */
  border(t427, "plate", 0.5);
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, t427);
  var sPn = K.scene("pens");
  K.show(tl, t427, sPn, { dur: 0.001 });
  var P = EP.pens(sPn, { human: "ALPÖGE", ai: "CLAUDE" });
  P.full(tl, t427);
  K.cam.set(tl, t427, { x: 985, y: 535, zoom: 1.02 });
  K.cam.to(tl, t427 + 0.1, { x: 995, y: 525, zoom: 1.06 }, { dur: tPass - t427 - 0.5, ease: "power1.inOut" });
  P.bracketHuman(tl, tBefore);
  P.slipBack(tl, tPass, { dur: 1.7 });
  K.cam.to(tl, tAcc - 0.2, { x: 985, y: 535, zoom: 1.02 }, { dur: 2.6, ease: "power2.inOut" });
  P.grey(tl, tAcc + 0.25, { dur: 1.0 });

  /* ===== 4.30 the ink field of lines slides in over the grey drawing, with its numeral ===== */
  var sL = K.scene("lines");
  K.show(tl, t430, sL, { dur: 0.001 });
  var sheet = K.obj(sL, "ch08-sheet", { x: 213, y: 254, w: 1494, h: 551, show: true });
  sheet.el.style.background = "var(--bg)"; sheet.el.style.border = "4px solid var(--fg)"; sheet.el.style.boxSizing = "border-box";
  var L = EP.lines(sL, { hidden: false });
  L.setView(tl, 0.01, EP.lines.FIELD);
  L.inkNow(tl, 0.02);
  L.place(tl, 0.03, { scale: 0.93, dur: 0.001 });
  ft(tl, sPn.el, { opacity: 1 }, { opacity: 0.25, duration: 0.5, ease: "power1.inOut" }, t430);
  L.numeral(tl, t430 + 0.7, { x: 960, y: 168, size: 96, align: "center", valign: "middle" });
  ft(tl, sL.el, { x: 1150 }, { x: 0, duration: 0.9, ease: "power3.out" }, t430);
  K.hide(tl, t501, sL, { dur: 0.001 }); K.hide(tl, t501, sPn, { dur: 0.001 });

  /* ===== 5.01-5.03 the Lean sieve: empty; lines fall through and stack; one broken line is caught, struck, rejected ===== */
  var sS = K.scene("sieve");
  K.show(tl, t501, sS, { dur: 0.001 });
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, t501);
  var S = EP.sieve(sS, { cy: 358, mesh: "round", label: "LEAN", big: true });
  S["in"](tl, t501, { dur: 0.5 });
  K.cam.set(tl, t501, { x: 960, y: 400, zoom: 1.5 });
  K.cam.to(tl, t501 + 0.5, { x: 960, y: 390, zoom: 1.58 }, { dur: t502 - t501 - 0.6, ease: "power1.inOut" });
  K.cam.to(tl, t502, { x: 960, y: 540, zoom: 1.0 }, { dur: 1.3, ease: "power2.inOut" });
  S.rain(tl, t502, { phases: [{ gap: 0.55, to: t502 + 1.8 }, { gap: 0.25, to: t502 + 3.8 }, { gap: 0.06, to: t503 - 0.2 }] });
  K.cam.to(tl, t503, { x: 990, y: 520, zoom: 1.12 }, { dur: 5.0, ease: "power1.inOut" });
  S.reject(tl, t503 + 1.7);

  EP.joinOut(tl);
  K.end();
})();
