/* ch17: "The walls move". Walls plate reopened (setState), 2026 dates on ink, the ribbon rising along the grey dashed line, four marks. VOLATILE (true on 2026-12-06): beats 2, 3, 12-16. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0 });
  /* J0: frame 0 is bare paper; the plate border draws in with the first content */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  K.ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.inOut" }, 0.1);
  var SH = K.data("d_shares"), SL = K.data("d_sliver"), RB = K.data("d_ribbon"), TOP = RB.checked_top;
  var tMoved = at("moved", 0.64), tAug = at("august", 3.87), tOct = at("october", 13.79), tNei = at("neither", 19.44), tTw = at("twentieth", 21.04), tAlp = at("alpoge", 22.82);
  var tWhole = at("whole", 27.62), tNext = at("nextday", 48.45), tStat = at("statement", 55.93), tDec = at("december", 59.21), tJ = at("journal", 61.85);
  var tAcc = at("accounts", 64.34), tRef = at("refereed", 68.6), tClay = at("clay", 70.37), tStory = at("story", 73.84);
  function border(t, name, dur) {                      /* ground swap with the double border on the plate only */
    var on = name === "plate";
    K.register(tl, t, name, { dur: 0.001 });
    ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: dur || 0.001, ease: "none" }, t);
  }
  function cut(from, to, t) { K.hide(tl, t, from, { dur: 0.001 }); K.show(tl, t, to, { dur: 0.001 }); }

  /* ============ 17A: the walls plate, as it stood at ch13 beat 14, without names ============ */
  var sA = K.scene("walls");
  K.show(tl, 0, sA, { dur: 0.6 });
  var w = K.walls(sA, { shares: SH, sliver: SL });
  /* the 0.999 label sits just inside the strip top, left of its dashed line, so its top is below y 124 at identity framing */
  w.n999.el.style.top = (parseFloat(w.n999.el.style.top) + 22) + "px"; w.n999.el.style.left = (parseFloat(w.n999.el.style.left) - 10) + "px";
  w.setState(tl, 0,{ strip: true, edge: true, sliver: true, line999: true, shares: true, rows: [0, 1, 2, 3, 4], names: false });
  /* beat 2: row 6, the 2026-08 bar to two thirds, the tag under the share half */
  var r6 = w.rows[5];

  var tag1 = K.tag(sA, { x: 1440, y: 800, text: "Lean-checked; independent human proof posted", align: "center" });
  tl.set(r6.bar.el, { opacity: 1 }, tAug);
  w.row(tl, tAug, 5, { dur: 0.8 });
  gsap.set(r6.bar.el, { opacity: 0 });
  tag1["in"](tl, tAug, { dur: 0.4 });
  /* beat 3: the dashed line and `not to scale` fade; the 7/8 wall slides in over the sliver */
  var tag2 = K.tag(sA, { x: 520, y: 790, text: "2026-10 · Lean-checked; experts reviewing", align: "center" });
  w.line999Out(tl, tOct);
  w.wall78(tl, tOct + 0.3, { dur: 1.2 });
  gsap.set(w.wall.el, { opacity: 0 }); tl.set(w.wall.el, { opacity: 1 }, tOct + 0.3);
  tag2["in"](tl, tOct + 1.0, { dur: 0.4 });
  /* beat 4: the red line pulses; the two gaps are bracketed */
  w.gaps(tl, tNei);

  /* ============ 17B: 20 November ============ */
  var sS1 = K.scene("stamp1");
  var st1 = K.num(sS1, { x: 960, y: 480, text: "2026-11-20", size: 160, align: "center", valign: "middle" });
  var slA = K.slip(sS1, { text: "LEVENT ALPÖGE", x: 150, y: 760 });
  cut(sA, sS1, tTw); border(tTw, "counterInk");
  st1["in"](tl, tTw, { dur: 0.001 });
  slA["in"](tl, tAlp, { dur: 0.4 });

  /* beats 7-9: the ribbon exactly as ch12 left it, in its plane, rising slowly along the grey dashed line */
  var sR = K.scene("ribbon");
  var pl = K.plane(sR, { x0: 720, y: 1020, re0: -5.5, re1: 9.5, top: 60 });
  var rb = K.ribbon(sR, { x: 780, yBottom: 820, yTop: 140, lo: 0, hi: 3.6e12, clip: [60, 1020], tickSize: 48, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 0, to: TOP, kind: "red" }, { from: TOP, to: Infinity, kind: "grey" }] });
  cut(sS1, sR, tWhole); border(tWhole, "plate");
  pl.hatchIn(tl, tWhole, { dur: 0.05 }); pl.stippleIn(tl, tWhole, { dur: 0.05 }); pl.edgeIn(tl, tWhole, { dur: 0.05 });
  rb.frame(tl, tWhole, { dur: 0.05 });
  var m3 = rb.mark(TOP, "3 × 10<sup>12</sup>", { size: 48, dx: 96 });
  m3["in"](tl, tWhole + 0.3, { dur: 0.4 });
  rb.view(tl, tWhole + 1.0, { lo: 2.6e12, hi: 6.2e12 }, { dur: tNext - tWhole - 1.6, ease: "power1.inOut" });

  /* beat 10: the two dates on ink */
  var sS2 = K.scene("stamps");
  var a1 = K.num(sS2, { x: 960, y: 300, text: "2026-11-20", size: 64, align: "center", valign: "middle" });
  var a2 = K.num(sS2, { x: 960, y: 560, text: "2026-11-21", size: 160, align: "center", valign: "middle" });
  cut(sR, sS2, tNext); border(tNext, "counterInk");
  a1["in"](tl, tNext, { dur: 0.001 });
  a2["in"](tl, tNext + 0.4, { dur: 0.4 });

  /* ============ 17C: where it stands (paper) ============ */
  var sM = K.scene("marks");
  var d12 = K.num(sM, { x: 960, y: 260, text: "2026-12", size: 96, align: "center", valign: "middle" });
  cut(sS2, sM, tDec); border(tDec, "counter");
  d12["in"](tl, tDec, { dur: 0.001 });
  [["journal", 360, tJ, false], ["written accounts", 760, tAcc, true], ["refereed", 1160, tRef, false], ["Clay", 1560, tClay, false]].forEach(function (m) {
    var c = K.dot(sM, { x: m[1], y: 480, r: 48, color: "fg", hollow: !m[3], width: 3 });
    var l = K.label(sM, { x: m[1], y: 568, text: m[0], align: "center", valign: "top", size: 44 });
    c["in"](tl, m[2], { dur: 0.4 }); l["in"](tl, m[2] + 0.05, { dur: 0.4 });
  });
  /* beat 17: the next date alone, on ink */
  var sS3 = K.scene("stamp3");
  var a3 = K.num(sS3, { x: 960, y: 540, text: "2026-11-21", size: 160, align: "center", valign: "middle" });
  cut(sM, sS3, tStory); border(tStory, "counterInk");
  a3["in"](tl, tStory, { dur: 0.001 });

  K.joinOut(tl, { to: "counter" });
  /* the last stamp is gone before the final frames: bare paper on the last three frames */
  K.fadeOut(tl, K.dur - 0.45 - 1 / K.FPS - 0.40, a3.el, { dur: 0.40 });   /* the stamp is at 0 when the ink to paper flip begins */
  K.end();
})();
