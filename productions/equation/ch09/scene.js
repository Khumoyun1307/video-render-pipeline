/* ch09 (B4): P32-P34 = S05P3 to S05P5 of the LOCKED script; storyboard beats 5.04 to 5.15.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; every time from K.at("bP_NN", fallback); no Math.random / Date / timers;
 * on-screen text only the exact strings below; red only for the zeros and the line at one half (none in this chapter).
 * Shared components: N-SIEVE, N-CARD, N-COPIES, N-HOURS, N-ERR (mine, ep/comp). N-LINES is B2's: until it is built the first-line slot and the
 * field page are the chapter's own mini field (miniField below: 40 ragged bars from K.rng(17), the first line an empty dashed slot).
 *   b5_04 5.04 field top, empty first slot      b5_05 5.05 card slides in      b5_06 5.06 stamp 2024-05, filed in a drawer
 *   b5_07 5.07 card rises, joins the slot       b5_08 5.08 Lean sieve + stack  b5_09 5.09 other sieves, pull-back
 *   b5_10 5.10 a tick on each sieve             b5_11 5.11 copies, identical   b5_12 5.12 15:00-08:00 and 122 h
 *   b5_13 5.13 2026-11-20 / 2026-11-21 (ink)    b5_14 5.14 card + field, two ticks     b5_15 5.15 Sutherland, approximately zero
 */
(function () {
  var at = K.at, ft = K.ft, FR = 1 / 30;
  var tl = K.begin({ register: "record", red: false, drift: 0 });   // frame 0 = J0 (bare paper)
  var t0 = EP.joinIn(tl, "record");
  function cut(from, to, t) { if (from) K.hide(tl, t, from, { dur: 0.001 }); K.show(tl, t, to, { dur: 0.001 }); }

  var T = {
    b04: at("b5_04", 0.455), easier: at("b5_04_easier", 2.075), riem: at("b5_04_riemann", 3.225), b05: at("b5_05", 4.33),
    b06: at("b5_06", 6.785), lib: at("b5_06_library", 8.345), may: at("b5_06_may", 9.405), nopr: at("b5_06_noproof", 11.565), b07: at("b5_07", 13.405),
    b08: at("b5_08", 16.415), b09: at("b5_09", 18.43), b10: at("b5_10", 21.51), b11: at("b5_11", 23.325), ppl: at("b5_11_people", 23.91), ident: at("b5_11_ident", 26.18),
    b12: at("b5_12", 27.065), hund: at("b5_12_hundred", 28.585), passed: at("b5_12_passed", 30.185),
    b13: at("b5_13", 31.345), after: at("b5_13_after", 32.025), cert: at("b5_13_cert", 34.505),
    b14: at("b5_14", 35.875), stm: at("b5_14_statement", 36.585), prf: at("b5_14_proof", 37.36), b15: at("b5_15", 40.425), zero: at("b5_15_zero", 45.03) - 0.1
  };

  /* ---- the chapter's own mini field: a page of 40 ragged bars, first line an empty dashed slot (state d) or filled (state e) ---- */
  function miniField(parent, x, y, filled) {
    var hd = K.obj(parent, "ch09-field", { x: x, y: y, show: true });
    var sv = K.svgIn(hd.el, 800, 700), r = K.rng(17), d = "", W = 740, nxt = 6 + Math.floor(r() * 6), i;
    for (i = 1; i < 40; i++) {
      var off = 0;
      if (i >= nxt) { off = 36; nxt = i + 6 + Math.floor(r() * 6); }
      var len = Math.min(W - off, W * (0.35 + 0.65 * r()));
      d += "M" + off + " " + (i * 12 + 5) + " h" + Math.round(len);
    }
    K.sv("path", { d: d, fill: "none", "stroke-width": 3.6, style: "stroke:var(--fg)" }, sv);
    hd.slot = K.sv("rect", { x: 0, y: -7, width: 560, height: 14, rx: 2, fill: "none", "stroke-width": 2.6, "stroke-dasharray": "10 7", style: "stroke:var(--fg)" }, sv);
    hd.box = K.sv("rect", { x: -44, y: -12, width: 24, height: 24, fill: "none", "stroke-width": 2.6, style: "stroke:var(--fg)" }, sv);
    hd.fill = K.sv("path", { d: "M0 0 h560", fill: "none", "stroke-width": 5, style: "stroke:var(--fg)", opacity: filled ? 1 : 0 }, sv);
    if (filled) hd.slot.setAttribute("opacity", "0");
    hd.fillIn = function (tl2, t) { ft(tl2, hd.fill, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" }, t); ft(tl2, hd.slot, { opacity: 1 }, { opacity: 0, duration: 0.3 }, t); return t + 0.3; };
    hd.pulse = function (tl2, t) { ft(tl2, hd.slot, { strokeWidth: 2.6 }, { strokeWidth: 6, duration: 0.18, ease: "power2.out" }, t); ft(tl2, hd.slot, { strokeWidth: 6 }, { strokeWidth: 2.6, duration: 0.3, ease: "power2.in" }, t + 0.18); return t + 0.5; };
    return hd;
  }

  /* ============ 5.04 to 5.07: the exam (field, card, drawer) ============ */
  var sE = K.scene("exam");
  cut(null, sE, t0);
  var mf = miniField(sE, 1040, 300, false);
  gsap.set(mf.el, { x: -450 });                                    // the page is centred until the card comes
  var card = EP.card(sE, { x: 140, y: 200 });
  // 5.04: push on the empty slot, two pulses
  K.cam.to(tl, t0, { x: 900, y: 360, zoom: 1.3 }, { dur: T.riem - t0 - 0.2, ease: "power1.inOut" });
  mf.pulse(tl, T.easier);
  mf.pulse(tl, T.riem);
  K.cam.to(tl, T.riem + 0.1, { x: 960, y: 540, zoom: 1 }, { dur: 1.0, ease: "power2.inOut" });
  // 5.05: the page moves right, the card slides in from the left
  ft(tl, mf.el, { x: -450 }, { x: 0, duration: 0.8, ease: "power3.inOut" }, T.b05);
  card.slideIn(tl, T.b05, { dur: 0.7, from: -1100 });
  card.go(tl, 5.9, { scale: 1.04 }, { dur: 0.25, ease: "power2.out" });
  card.go(tl, 6.15, { scale: 1 }, { dur: 0.3, ease: "power2.in" });
  // 5.06: the page leaves, the drawer draws, the date stamps, the card is filed, the blank cards ripple
  ft(tl, mf.el, { x: 0 }, { x: 1000, duration: 0.6, ease: "power2.in" }, T.b06 + 0.1);
  var tDr = card.drawer(tl, T.lib - 0.3, { x: 310, y: 400, w: 1300, h: 300 });
  card.stamp(tl, T.may, { text: "2024-05" });
  card.file(tl, T.may + 0.55, { dur: 1.0 });
  ft(tl, card.stampEl.el, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power2.in" }, T.may + 1.5);
  card.riffle(tl, T.nopr, { dur: 1.5 });
  K.cam.to(tl, T.lib, { x: 960, y: 540, zoom: 1.05 }, { dur: T.b07 - T.lib - 0.1, ease: "none" });
  // 5.07: the card rises out, goes home; the page returns; the rule joins; the slot fills
  K.cam.to(tl, T.b07, { x: 960, y: 540, zoom: 1 }, { dur: 0.8, ease: "power2.inOut" });
  var tR = card.rise(tl, T.b07, { dur: 0.9 });
  card.go(tl, tR, { x: 0, y: 0, scale: 1 }, { dur: 0.8, ease: "power3.inOut" });
  ft(tl, card.stampEl.el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" }, tR + 0.6);
  ft(tl, card.drawerEl.el, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power2.in" }, tR + 0.1);
  ft(tl, mf.el, { x: 1000 }, { x: 0, duration: 0.8, ease: "power3.out" }, tR + 0.3);
  var rule1 = K.line(sE, { x1: 900, y1: 300, x2: 996, y2: 300, color: "fg", width: 3 });
  rule1["in"](tl, 14.95, { dur: 0.4 });
  mf.fillIn(tl, 15.35);

  /* ============ 5.08 to 5.10: the Lean sieve, the other checkers ============ */
  var sS = K.scene("sieve");
  cut(sE, sS, T.b08);
  K.cam.set(tl, T.b08, { x: 960, y: 540, zoom: 1 });
  var kinds = EP.sieve.MESHES, lean = EP.sieve(sS, { cy: 358, mesh: "round", label: "LEAN", labelSize: 52 });
  lean["in"](tl, T.b08, { dur: 0.001 });
  lean.pileSet(tl, T.b08, 46, { dur: 0.001 });
  lean.rain(tl, T.b08 + 0.2, { phases: [{ gap: 0.3, to: 17.6 }, { gap: 0.15, to: T.b09 }] });
  // 5.09: other checkers slide in beneath, the stack goes, the camera pulls back, the rain passes through all of them
  var all = [lean], cys = [358], j;
  for (j = 1; j <= 12; j++) {
    var sj = EP.sieve(sS, { cy: 358 + 110 * j, mesh: kinds[j % kinds.length], label: false });
    sj.slideIn(tl, T.b09 + (j - 1) * 0.15, { dur: 0.7 });
    all.push(sj); cys.push(358 + 110 * j);
  }
  lean.pileOut(tl, T.b09, { dur: 0.4 });
  K.cam.to(tl, T.b09 + 0.1, { x: 960, y: 800, zoom: 0.7 }, { dur: 2.4, ease: "power2.inOut" });
  lean.rain(tl, T.b09 + 0.5, { phases: [{ gap: 0.09, to: T.b11 - 0.2 }], cys: cys, end: 1700 });
  // 5.10: a tick at the end of each visible sieve, top to bottom
  for (j = 0; j <= 10; j++) all[j].tick(tl, T.b10 + 0.04 + j * 0.15, { size: 52 });

  /* ============ 5.11: dozens of identical copies ============ */
  var sC = K.scene("copies");
  cut(sS, sC, T.b11);
  K.cam.set(tl, T.b11, { x: 960, y: 540, zoom: 1 });
  var cp = EP.copies(sC, { cx: 960, cy: 470 });
  cp.pile(tl, T.b11, { dur: 0.001 });
  cp.press(tl, T.b11 + 0.1, { dur: 0.8 });
  cp.arrive(tl, T.ppl + 0.25, { dur: 0.6, stagger: 0.03 });
  cp.merge(tl, T.ident, { dur: 0.8 });

  /* ============ 5.12: the slowest check ============ */
  var sH = K.scene("hours");
  cut(sC, sH, T.b12);
  var hr = EP.hours(sH, { yTop: 440, yLow: 640 });
  hr.night(tl, T.b12, { dur: 0.5 });
  hr.long(tl, T.b12 + 0.15, { dur: 0.6 });
  hr.fill(tl, T.b12 + 0.25, { dur: 3.0 });
  hr.passed(tl, T.passed, { dur: 0.4 });
  K.cam.to(tl, T.b12, { x: 960, y: 540, zoom: 1.05 }, { dur: T.b13 - T.b12 - 0.1, ease: "none" });

  /* ============ 5.13: the day after (ink) ============ */
  var sD = K.scene("stamps");
  cut(sH, sD, T.b13);
  K.register(tl, T.b13, "counterInk", { dur: 0.001 });
  K.cam.set(tl, T.b13, { x: 960, y: 540, zoom: 1 });
  var a1 = K.num(sD, { x: 960, y: 230, text: "2026-11-20", size: 90, align: "center", valign: "middle" });
  var a2 = K.num(sD, { x: 960, y: 520, text: "2026-11-21", size: 260, align: "center", valign: "middle" });
  a1["in"](tl, T.b13, { dur: 0.001 });
  a2["in"](tl, T.after, { dur: 0.4, from: "up" });
  var ul = K.line(sD, { x1: 440, y1: 720, x2: 1480, y2: 720, color: "fg", width: 5 });
  ul["in"](tl, T.cert, { dur: 0.6 });
  K.cam.to(tl, T.b13 + 0.3, { x: 960, y: 520, zoom: 1.02 }, { dur: T.b14 - T.b13 - 0.4, ease: "none" });

  /* ============ 5.14: statement and proof, a tick on each ============ */
  var sB = K.scene("both");
  cut(sD, sB, T.b14);
  K.register(tl, T.b14, "record", { dur: 0.001 });
  K.cam.set(tl, T.b14, { x: 960, y: 540, zoom: 1 });
  var card2 = EP.card(sB, { x: 140, y: 200 });
  card2.appear(tl, T.b14);
  var mf2 = miniField(sB, 1040, 300, true);
  card2.tickAt(tl, T.stm, { x: 790, y: 560, size: 100 });
  card2.tickAt(tl, T.prf, { x: 1500, y: 600, size: 100 });
  var rule2 = K.line(sB, { x1: 900, y1: 300, x2: 996, y2: 300, color: "fg", width: 3 });
  rule2["in"](tl, 38.0, { dur: 0.4 });
  K.cam.to(tl, T.b14 + 0.2, { x: 960, y: 520, zoom: 1.05 }, { dur: T.b15 - T.b14 - 0.3, ease: "none" });

  /* ============ 5.15: Sutherland, approximately zero ============ */
  var sX = K.scene("err");
  cut(sB, sX, T.b15);
  K.cam.set(tl, T.b15, { x: 960, y: 540, zoom: 1 });
  var er = EP.err(sX, {});
  er.column(tl, T.b15, { dur: 0.4 });
  er.rain(tl, T.b15 + 0.3, { to: T.zero - 0.05, gap: 0.09 });
  er.slip(tl, T.b15 + 0.1);
  er.zero(tl, T.zero);

  EP.joinOut(tl);                                      // last frame = J0
  K.end();
})();
