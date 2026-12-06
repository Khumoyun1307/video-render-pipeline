/* ch13: "Walls". The walls plate (K.walls), the ratio plate, the digit pair, then the share bars. Red only for the line at one half. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0 });
  var SH = K.data("d_shares"), SL = K.data("d_sliver"), RT = K.data("d_ratio"), DG = K.data("d_digits").pair;
  var tSlow = at("slowly", 0.64), tThin = at("thinning", 4.8), tEdge = at("edge", 13.68), tFirst = at("firstpart", 17.38), tRough = at("rough", 25.64), tProp = at("proportion", 28.57);
  var tReach = at("reach", 31.14), tWall = at("wall", 33.92), tCent = at("century", 36.55), t999 = at("999", 40.3), tCount = at("counted", 45.36), tHardy = at("hardy", 49.22);
  var tConrey = at("conrey", 54.57), tFifths = at("fifths", 57.01), tHund = at("hundred", 59.65), tExc = at("exceptions", 63.5);

  /* ============ 13A: the edge (the strip half of the walls plate) ============ */
  var sW = K.scene("walls");
  K.show(tl, 0, sW, { dur: 0.001 });
  var w = K.walls(sW, { shares: SH, sliver: SL });
  K.cam.set(tl, 0, { x: 730, y: 540, zoom: 1 });
  w.stripIn(tl, tSlow, { dur: 1.0 });
  /* density: the hatching right of the edge (Re > 1), drawn with the strip, fading as the share bars arrive */
  var hatch = K.region(sW, { x: 840, y: 140, w: 420, h: 540, kind: "hatch", gap: 9, width: 1.2, color: "fg2" });
  hatch["in"](tl, tSlow + 0.1, { from: "left", dur: 1.2 });
  K.fadeOut(tl, tCount, hatch.el, { dur: 0.8 });
  /* beat 2: the two slips of 1896 (the walls plate's slip places, x 200, y 740 and below) */
  var sH = K.slip(sW, { text: "HADAMARD · 1896", x: 200, y: 740 });
  var sP = K.slip(sW, { text: "DE LA VALLÉE POUSSIN · 1896", x: 200, y: 798 });
  sH["in"](tl, tThin + 3.6, { dur: 0.4 });                 /* on "Hadamard" */
  sP["in"](tl, tThin + 5.7, { dur: 0.4 });                 /* on "de la Vallée Poussin" */
  sH.out(tl, tRough - 0.4, { dur: 0.3 }); sP.out(tl, tRough - 0.4, { dur: 0.3 });
  w.edgeSolid(tl, tEdge, { dur: 1.0 });                    /* beat 3: the right edge rules solid, bottom to top */
  w.tick1Dark(tl, tFirst + 0.2);                           /* beat 4 */

  /* ============ beats 5-6: the ratio plate (count / guess), a cut ============ */
  K.hide(tl, tRough, sW, { dur: 0.001 });
  K.cam.set(tl, tRough, { x: 960, y: 540, zoom: 1 });
  var sR = K.scene("ratio");
  K.show(tl, tRough, sR, { dur: 0.001 });
  var ax = K.axes(sR, { x: 200, y: 160, w: 1520, h: 600, grid: { opacity: 0.14 }, x0: 10, x1: 1e24, xlog: true, y0: 0.6, y1: 1.05, frame: "L",
    xticks: [1e1, 1e6, 1e12, 1e18, 1e24], xlabels: ["10", K.fmt.pow10(6), K.fmt.pow10(12), K.fmt.pow10(18), K.fmt.pow10(24)], size: 44 });
  var rcur = K.band(ax, { min: RT.band.min, max: RT.band.max, x0: 10, x1: 1e7 });
  var lvl = K.line(ax, { x1: 0, y1: ax.Y(1), x2: 1520, y2: ax.Y(1), color: "fg2", width: 2, dash: "8 7" });
  var rdots = RT.powers.filter(function (p) { return p.n >= 8; }).map(function (p) { return K.dot(ax, { x: ax.X(Math.pow(10, p.n)), y: ax.Y(p.v), r: 7 }); });
  ax.draw(tl, tRough, { dur: 0.5 });
  lvl["in"](tl, tRough + 0.4, { dur: 0.6 });
  rcur.sweep(tl, tRough + 0.3, { dur: 1.2 });
  rdots.forEach(function (d, i) { d["in"](tl, tProp + i * 0.08); });

  /* ============ beat 7: the digit pair, bracket in grey (CT, no border) ============ */
  K.hide(tl, tReach, sR, { dur: 0.001 });
  K.register(tl, tReach, "counter", { dur: 0.001 });
  var sD = K.scene("pair");
  K.show(tl, tReach, sD, { dur: 0.001 });
  var pr = K.digitPair(sD, { count: DG.count, guess: DG.guess, shared: DG.shared, size: 51, cell: 32, gap: 13 });
  pr["in"](tl, tReach, { dur: 0.3 });
  pr.light(tl, tReach + 0.1, { stagger: 0.015, dur: 0.2 });
  pr.bracket({ from: 0, to: 12, label: "12", color: "fg2" })["in"](tl, tReach + 0.4, { dur: 0.4 });

  /* ============ beats 8-10: the sliver, back on the strip ============ */
  K.hide(tl, tWall - 0.001, sD, { dur: 0.001 });
  K.register(tl, tWall - 0.001, "plate", { dur: 0.001 });
  K.show(tl, tWall - 0.001, sW, { dur: 0.001 });
  K.cam.set(tl, tWall - 0.002, { x: 730, y: 540, zoom: 1 });
  K.cam.to(tl, tWall, { x: 700, y: 440, zoom: 1.25 }, { dur: 1.2 });
  /* the push would carry the 0 / 1/2 / 1 numerals below y 850: they step aside while the sliver is large and return with the pull-back */
  var tickEls = w.ticks.map(function (n) { return n.el; });
  tl.set(tickEls, { opacity: 0 }, tWall - 0.003);
  K.fadeIn(tl, tCount + 1.0, tickEls, { dur: 0.5 });
  var sv0 = 680 / 1080, sv1 = 491 / 1080, sv2 = 125 / 1080;
  function clip(f) { return "inset(" + (f * 100).toFixed(2) + "% 0% 0% 0%)"; }
  w.sliver.el.style.opacity = "1"; w.sliver.el.style.clipPath = clip(sv0);
  w.notToScale["in"](tl, tWall + 0.2); w.breaksIn(tl, tWall + 0.2);
  ft(tl, w.sliver.el, { clipPath: clip(sv0) }, { clipPath: clip(sv1), duration: 1.2, ease: "power1.inOut" }, tWall + 0.3);
  ft(tl, w.sliver.el, { clipPath: clip(sv1) }, { clipPath: clip(sv2), duration: 2.0, ease: "power1.inOut" }, tCent);
  w.line999In(tl, t999);

  /* ============ 13B: counting from the other side ============ */
  K.cam.to(tl, tCount, { x: 960, y: 540, zoom: 1 }, { dur: 1.2 });
  w.line999Out(tl, tCount);
  w.sharesIn(tl, tCount + 0.1);
  [[tHardy,0],[tConrey+0.05,1],[tConrey+0.9,2],[tFifths+0.45,3],[tFifths+1.4,4]].forEach(function (a) { tl.set(w.rows[a[1]].bar.el, { opacity: 1 }, a[0]); });
  w.row(tl, tHardy, 0, { dur: 0.5 });
  w.row(tl, tConrey + 0.05, 1, { dur: 0.4 });
  w.row(tl, tConrey + 0.9, 2, { dur: 0.4 });
  w.row(tl, tFifths + 0.45, 3, { dur: 0.4 });              /* CONREY lands on "two fifths" */
  w.row(tl, tFifths + 1.4, 4, { dur: 0.5 });
  K.fadeOut(tl, tHund, w.rows.slice(0, 5).map(function (r) { return r.label.el; }), { dur: 0.5 });
  w.fullOutline(tl, tHund + 0.3, { dur: 1.0 });
  /* beat 16: three PAIRS of grey hollow dots, mirror twins about the red line, all above the break marks and left of the sliver */
  var X = function (re) { return 200 + re * 640; };
  [[0.72, 235], [0.60, 315], [0.86, 395]].forEach(function (p, i) {
    var r = K.dot(sW, { x: X(p[0]), y: p[1], r: 9, color: "fg2", hollow: true, width: 2.5 });
    var l = K.dot(sW, { x: X(1 - p[0]), y: p[1], r: 9, color: "fg2", hollow: true, width: 2.5 });
    K.fadeIn(tl, tExc + i * 0.4, [r.el, l.el], { dur: 0.4 });
  });
  var hyp = K.label(sW, { x: X(0.51), y: 200, text: "HYPOTHETICAL", align: "left", valign: "bottom", size: 32, color: "fg2" });
  hyp["in"](tl, tExc, { dur: 0.4 });

  w.rows.forEach(function (r) { gsap.set(r.bar.el, { opacity: 0 }); });
  K.joinOut(tl);
  K.end();
})();
