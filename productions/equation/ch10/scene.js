/* ch10 (B2): storyboard beats 5.16 to 6.05 (rules: 04_visuals/BUILDER_BRIEF.md). One paused timeline; every time from K.at(cue, fallback).
 * On-screen text only: $1 000 000 (tag) | refereed journal, 2 years, general acceptance | 2026-12 | CLAY MATHEMATICS INSTITUTE | BEN GREEN · 2026-12-01 | the digits.
 * VOLATILE (true on 2026-12-06, re-check on render day): 5.16 to 5.24 (the prize rules, 2026-12, the Ben Green line) and 6.12/6.13 follow-ups. Red only for zeros and the line at one half. */
(function () {
  var at = K.at, ft = K.ft, FR = 1 / 30;
  var tl = K.begin({ register: "record", red: true, drift: 0 });
  EP.joinIn(tl, "record");
  var DG = K.data("d_digits"), RB = K.data("d_ribbon"), PR = DG.pair, TOP = RB.checked_top;
  var t517 = at("b5_17"), t518 = at("b5_18"), t519 = at("b5_19"), t520 = at("b5_20"), t521 = at("b5_21"), t522 = at("b5_22"), t523 = at("b5_23"), t524 = at("b5_24"),
      t601 = at("b6_01"), t602 = at("b6_02"), t603 = at("b6_03"), t604 = at("b6_04"), t605 = at("b6_05");
  var tRef = at("c_refereed"), tTwo = at("c_twoyears"), tGen = at("c_general"), tClay = at("c_clay"), tNoDec = at("c_nodec"), tGap = at("c_gap"), tBen = at("c_ben"), tTrue = at("c_true"),
      tTw = at("c_twelve6"), t23 = at("c_ofthree"), tHalfC = at("c_halfcent"), tGuar = at("c_guar"), tHalfD = at("c_halfdig");

  /* ===== 5.16-5.19 the equation and the tag; the prize rules as three empty marks; the Clay date ===== */
  var sA = K.scene("tag");
  K.show(tl, FR, sA, { dur: 0.001 });
  var eq = EP.eq(sA, { x: 560, y: 300, size: 270 });
  eq["in"](tl, FR, { dur: 0.001 });
  var tag = EP.tag(sA, { x: 1130, y: 120, rot: 7 });
  gsap.set(tag.el, { scale: 1.5, transformOrigin: "0px 0px" });
  tag["in"](tl, FR, { dur: 0.001 });
  tag.small(tl, 1.3, { amp: 4, dur: 1.1 });
  K.cam.to(tl, FR, { x: 1000, y: 530, zoom: 1.03 }, { dur: t517 - FR + 0.3, ease: "power1.inOut" });
  eq.shrink(tl, t517, { x: 390, y: 190, scale: 0.5, dur: 0.9 });
  K.cam.to(tl, t517 + 0.4, { x: 960, y: 540, zoom: 1 }, { dur: 1.2, ease: "power2.inOut" });
  var MY = 690, MX = [360, 930, 1500], MR = 52;
  var sM = K.scene("marks");
  K.show(tl, t517, sM, { dur: 0.001 });
  var segs = [[MX[0] + MR, MX[1] - MR, tRef + 0.35, tTwo - 0.05], [MX[1] + MR, MX[2] - MR, tTwo + 0.35, tGen - 0.05]];
  var ink = [], grey = [];
  function seg(x1, y1, x2, y2, t0, dur) {
    var a = K.line(sM, { x1: x1, y1: y1, x2: x2, y2: y2, width: 3, color: "fg" });
    var b = K.line(sM, { x1: x1, y1: y1, x2: x2, y2: y2, width: 3, color: "fg2", dash: "12 8" });
    a["in"](tl, t0, { dur: dur }); ink.push(a); grey.push(b);
  }
  seg(segs[0][0], MY, segs[0][1], MY, segs[0][2], segs[0][3] - segs[0][2]);
  seg(segs[1][0], MY, segs[1][1], MY, segs[1][2], segs[1][3] - segs[1][2]);
  seg(MX[2] + MR, MY, 1700, MY, tGen + 0.75, 0.55);
  seg(1700, MY, 1700, 640, tGen + 1.3, 0.2);
  [["refereed journal", MX[0], tRef], ["2 years", MX[1], tTwo], ["general acceptance", MX[2], tGen]].forEach(function (m) {
    var c = K.dot(sM, { x: m[1], y: MY, r: MR, color: "fg", hollow: true, width: 4 });
    var l = K.slip(sM, { x: m[1], y: MY + 76, text: m[0], align: "center", valign: "top" });
    c["in"](tl, m[2], { dur: 0.4 }); l["in"](tl, m[2] + 0.05, { dur: 0.4 });
  });
  /* 5.18: none of it has happened: the marks stay empty, the path turns grey and dashed */
  ink.forEach(function (a) { K.fadeOut(tl, t518 + 0.1, a.el, { dur: 0.5 }); });
  grey.forEach(function (b) { b["in"](tl, t518 + 0.1, { dur: 0.5 }); });
  K.cam.to(tl, t518 + 0.5, { x: 960, y: 540, zoom: 1.04 }, { dur: t519 - t518 - 0.3, ease: "power1.inOut" });
  /* 5.19: the date, the Clay slip, the tag's numeral fades, one swing on "no decision" */
  var d12 = K.num(sM, { x: 560, y: 400, text: "2026-12", size: 150, align: "center", valign: "middle" });
  d12["in"](tl, t519, { dur: 0.3 });
  K.cam.to(tl, t519 + 0.3, { x: 960, y: 540, zoom: 1.0 }, { dur: 1.0, ease: "power2.inOut" });
  var slC = K.slip(sM, { text: "CLAY MATHEMATICS INSTITUTE", x: 560, y: 560, align: "center", valign: "middle" });
  slC["in"](tl, tClay, { dur: 0.4 });
  tag.numeralOut(tl, tNoDec - 0.35, { dur: 0.4 });
  tag.small(tl, tNoDec, { amp: 6, dur: 1.2 });
  K.cam.to(tl, tClay + 1.0, { x: 960, y: 540, zoom: 1.02 }, { dur: t520 - tClay - 1.0, ease: "power1.inOut" });
  K.hide(tl, t520, sA, { dur: 0.001 }); K.hide(tl, t520, sM, { dur: 0.001 });

  /* ===== 5.20-5.22 ink: the checked field, the empty board, the gap; Ben Green's slip; the push onto the board ===== */
  K.cam.set(tl, t520, { x: 960, y: 540, zoom: 1 });
  K.register(tl, t520, "working", { dur: 0.001 });
  var sW = K.scene("work");
  K.show(tl, t520, sW, { dur: 0.001 });
  var L = EP.lines(sW, { hidden: false });
  L.setView(tl, 0.01, EP.lines.FIELD);
  L.inkNow(tl, 0.02);
  L.place(tl, 0.03, { x: -520, y: -95, scale: 0.42, dur: 0.001 });
  var B = EP.board(sW, { x: 880, y: 160, w: 920, h: 560 });
  B.show(tl, t520);
  B.gapBracket(tl, tGap + 0.5, { x1: 770, x2: 876, y: 440 });
  var slG = K.slip(sW, { text: "BEN GREEN · 2026-12-01", x: 100, y: 700 });
  slG["in"](tl, tBen - 0.2, { dur: 0.4 });
  slG.out(tl, t522 + 1.2, { dur: 0.4 });
  K.cam.to(tl, t521, { x: 960, y: 540, zoom: 1.04 }, { dur: t522 - t521 + 0.2, ease: "power1.inOut" });
  K.cam.to(tl, t522 + 0.3, { x: 1020, y: 440, zoom: 1.1 }, { dur: 4, ease: "power1.inOut" });
  K.hide(tl, t523, sW, { dur: 0.001 });

  /* ===== 5.23 paper: the ribbon in its plane; the grey dashed line above the checked top turns solid red and rises to the top edge ===== */
  K.cam.set(tl, t523, { x: 960, y: 540, zoom: 1 });
  K.register(tl, t523, "plate", { dur: 0.001 });
  var sR = K.scene("ribbon");
  var pl = K.plane(sR, { x0: 810, y: 1020, unit: 300, re0: -2.5, re1: 3.5, top: 60 });
  var rb = K.ribbon(sR, { x: 960, unit: 300, yBottom: 820, yTop: 140, lo: 2.6e12, hi: 6.2e12, clip: [60, 1020], tickSize: 52, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 0, to: TOP, kind: "red" }, { from: TOP, to: Infinity, kind: "grey" }, { from: TOP, to: Infinity, kind: "red", shown: false }] });
  K.show(tl, t523, sR, { dur: 0.001 });
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, t523);
  tl.set(K.driftEl, { clipPath: "none" }, t524);
  pl.hatchIn(tl, t523, { dur: 0.05 }); pl.stippleIn(tl, t523, { dur: 0.05 }); pl.edgeIn(tl, t523, { dur: 0.05 });
  rb.frame(tl, t523, { dur: 0.05 });
  gsap.set(sR.el, { transformOrigin: "960px 400px" });
  ft(tl, sR.el, { scale: 1 }, { scale: 1.05, duration: t524 - t523, ease: "none" }, t523);
  rb.rise(tl, tTrue + 0.3, 2, { dur: 1.2, ease: "power1.inOut" });
  K.hide(tl, t524, sR, { dur: 0.001 });

  /* ===== 5.24 ink: the empty board alone; act-turn dip ===== */
  K.register(tl, t524, "working", { dur: 0.001 });
  var sB = K.scene("board");
  K.show(tl, t524, sB, { dur: 0.001 });
  var B2 = EP.board(sB, { x: 460, y: 160, w: 1000, h: 560, seed: 1861 });
  B2.show(tl, t524);
  K.cam.set(tl, t524, { x: 960, y: 440, zoom: 1.0 });
  K.cam.to(tl, t524 + 0.05, { x: 960, y: 440, zoom: 1.1 }, { dur: 1.9, ease: "power1.inOut" });
  var tDip = 31.0;
  K.tx.dip(tl, tDip, { to: "counter", dur: 0.5, hold: 0.55, a: sB });

  /* ===== 6.01-6.04 the count row alone; the guess slides up, 12 lit, brackets 12 and 23; the 12 redrawn grey, then ink and thick ===== */
  var sD = K.scene("pair");
  K.show(tl, tDip + 0.5, sD, { dur: 0.001 });
  K.cam.set(tl, tDip + 0.5, K.cam.PAIR);
  var pair = K.digitPair(sD, { count: PR.count, guess: PR.guess, shared: PR.shared });
  pair.count["in"](tl, tDip + 0.5, { dur: 0.001 });
  pair.guess.el.style.opacity = "0";
  pair.guess["in"](tl, t602, { from: "up", dur: 0.8 });
  pair.light(tl, tTw, { stagger: 0.1 });
  var b12 = pair.bracket({ from: 0, to: PR.shared, label: "12" }), b23 = pair.bracket({ from: 0, to: 23, label: "23", level: 1 });
  b12.lab.el.classList.add("k-lining"); b23.lab.el.classList.add("k-lining");
  b12["in"](tl, tTw + 0.1, { dur: 0.4 });
  b23["in"](tl, t23 + 0.25, { dur: 0.4 });
  /* 6.03: both brackets go; the 12 comes back in grey, only an observation */
  b12.out(tl, t603 - 0.05); b23.out(tl, t603 - 0.05);
  var by = pair.count.top - 10 - 24, bx1 = pair.count.left(0), bx2 = pair.count.right(PR.shared - 1);
  var gB = K.bracket(sD, { x1: bx1, x2: bx2, y: by, h: 24, width: 3, color: "fg2", label: "12", size: 56 });
  gB.lab.el.classList.add("k-lining");
  gB["in"](tl, tHalfC, { dur: 0.5 });
  /* 6.04: "guarantee": the grey bracket turns ink and thickens */
  var iB = K.bracket(sD, { x1: bx1, x2: bx2, y: by, h: 24, width: 6, color: "fg", label: "12", size: 56 });
  iB.lab.el.classList.add("k-lining");
  iB["in"](tl, tGuar + 0.55, { dur: 0.4 });
  K.fadeOut(tl, tGuar + 0.55, [gB.el, gB.lab.el], { dur: 0.4 });
  K.cam.to(tl, t603, { x: 960, y: 480, zoom: 1.42 }, { dur: t605 - t603 - 0.3, ease: "power1.inOut" });

  /* ===== 6.05 hard cuts: 10^9, 10^12, 10^18 pairs, each with an ink bracket over its shared digits; back to 10^24 with the red tick ===== */
  var tEnd = K.dur - FR;
  var tBack = tHalfD - 0.1, slice = (tBack - t605) / 3;
  var tCut0 = t605;
  K.hide(tl, tCut0, sD, { dur: 0.001 });
  var rows = [9, 12, 18], sc5 = [];
  var cuts = [];
  rows.forEach(function (n, i) {
    var R = DG.rows[n - 1], s = K.scene("p" + n);
    var p = K.digitPair(s, { count: R.count, guess: R.guess, shared: R.shared, yCount: 500, yGuess: 590 });
    p.count.el.style.opacity = "1"; p.guess.el.style.opacity = "1";
    p.guess.set(tl, 0, [0, R.shared], "ink", { dur: 0.001 });
    var left = p.count.left(0);
    var lab = K.num(s, { x: left - 56, y: 500 - 26, text: K.fmt.pow10(n), html: true, size: 56, align: "right", valign: "middle" });
    lab.el.classList.add("k-lining"); lab.el.style.opacity = "1";
    var br = K.bracket(s, { x1: left, x2: p.count.right(R.shared - 1), y: p.count.top - 10 - 24, h: 24, width: 5, color: "fg" });
    var t0 = tCut0 + i * slice, t1 = t0 + slice;
    K.show(tl, t0, s, { dur: 0.001 }); K.hide(tl, t1, s, { dur: 0.001 });
    br["in"](tl, t0 + 0.15, { dur: 0.4 });
    cuts.push(t0);
  });
  var CZ = [2.2, 1.9, 1.5], CXX = [882, 890, 863], CYY = [560, 545, 525];
  cuts.forEach(function (c, i) {
    K.cam.set(tl, c, { x: CXX[i], y: CYY[i], zoom: CZ[i] });
    K.cam.to(tl, c + 0.05, { zoom: CZ[i] * 1.04 }, { dur: slice - 0.1, ease: "sine.inOut" });
  });
  /* the 10^24 pair again, the 12 still thick and ink, one thin red tick at the middle (approved exception) */
  K.cam.set(tl, tBack, { x: 960, y: 480, zoom: 1.35 });
  K.show(tl, tBack, sD, { dur: 0.001 });
  var kz = K.cam.PAIR.zoom, tkTop = pair.count.top - 62 / kz;
  K.line(sD, { x1: pair.count.cx(11), y1: tkTop - 70 / kz, x2: pair.count.cx(11), y2: tkTop, width: 6 / kz, color: "red" })["in"](tl, tHalfD, { dur: 0.4 });
  K.cam.to(tl, tBack + 0.05, { x: 960, y: 480, zoom: 1.42 }, { dur: tEnd - tBack - 0.1, ease: "power1.inOut" });

  EP.joinOut(tl);
  K.end();
})();
