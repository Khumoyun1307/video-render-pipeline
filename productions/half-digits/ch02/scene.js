/* ch02 "Up close" (B1). One paused timeline, every narration time from K.at / K.words. No words on screen: only primes, 2 2 3 5,
   1000000007 / 1000000009, 47326693 / 47326913, and the bar counts. */
(function () {
  var at = K.at;
  var tl = K.begin({ register: "counter", drift: 0 });
  var P = K.data("d_primes");
  var CY = 540;                                             /* the line of numbers */

  /* ============ 2A scene 1: the line of 100 dots, the primes rise, 60 splits ============ */
  var sA = K.scene("line");
  K.show(tl, 0, sA, { dur: 0.001 });
  var xOf = function (n) { return 160 + (n - 1) * 1600 / 99; };
  var hair = K.line(sA, { x1: 160, y1: CY, x2: 1760, y2: CY, width: 1.5, color: "fg" });   /* the paper line the join arrives on */
  hair.path.style.opacity = "0.35";
  hair["in"](tl, 0.05, { dur: 0.55, ease: "power2.inOut" });

  var dots = [];
  for (var n = 1; n <= 100; n++) dots.push(K.dot(sA, { x: xOf(n), y: CY, r: 6, color: "fg" }));
  var tStart = at("start", 0.66);
  K.ft(tl, dots.map(function (d) { return d.el; }), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.25, stagger: 1.2 / 99, ease: "back.out(2)" }, tStart);

  gsap.set(K.worldEl, { x: 660, y: 20 }); gsap.set(K.camEl, { scale: 2.6, rotation: 0 }); K.cam.pose = { x: 300, y: 520, zoom: 2.6, rot: 0 };   /* frame 0 already framed */
  K.cam.set(tl, 0, { x: 300, y: 520, zoom: 2.6 });          /* dots only, so a slow ease is allowed */
  K.cam.to(tl, tStart, { x: 300, y: 520, zoom: 3.0 }, { dur: 3.0, ease: "sine.inOut" });          /* density notes: open close on the first primes (about 120 px), pull back on "teens" */
  var primes = P.primes_to_100, numerals = {};
  var W1 = K.words("primes") || [3.65, 4.27, 5.02, 5.72], W2 = K.words("teens") || [6.53, 7.42, 8.34, 8.53];
  var tPrime = [W1[0], W1[1], W1[2], W1[3], W2[0], W2[1]];
  K.cam.to(tl, W2[1] + 0.3, { x: 960, y: 540, zoom: 1.0 }, { dur: 1.2, ease: "power2.inOut" });
  var tRest = W2[2];
  primes.forEach(function (p, i) {
    var h = i % 2 === 0 ? 84 : 160;                         /* alternate heights keep neighbouring numerals (2 steps apart) from touching */
    var nm = K.num(sA, { x: xOf(p), y: CY - h, text: String(p), size: 52, align: "center", valign: "middle" });
    nm.el.classList.add("k-lining");
    numerals[p] = nm;
    var t = i < 6 ? tPrime[i] : tRest + 0.1 + (i - 6) * 0.045;
    var dot = dots[p - 1];
    K.ft(tl, dot.el, { y: 0, opacity: 1 }, { y: -h * 0.8, opacity: 0, duration: 0.34, ease: "power2.out" }, t);
    nm["in"](tl, t + 0.14, { from: "up", dur: 0.4 });
  });

  /* beat 3: 60 drops out of the line and splits into 2 2 3 5, joined by thin rules (factors, not a sum) */
  var tBuilt = at("built", 12.34), x60 = xOf(60), d60 = dots[59];
  K.ft(tl, d60.el, { y: 0 }, { y: 120, duration: 0.55, ease: "power3.inOut" }, tBuilt);
  [2, 2, 3, 5].forEach(function (f, i) {
    var xi = x60 + (i - 1.5) * 110, ti = tBuilt + 1.33 + i * 0.28;
    K.line(sA, { x1: x60, y1: CY + 120, x2: xi, y2: CY + 215, width: 3, color: "fg" })["in"](tl, ti, { dur: 0.4 });
    var nm = K.num(sA, { x: xi, y: CY + 255, text: String(f), size: 56, align: "center", valign: "middle" });
    nm.el.classList.add("k-lining");
    nm["in"](tl, ti + 0.2, { from: "up", dur: 0.4 });
  });

  /* beat 4: no rule - the risen primes ripple once, left to right, showing the uneven spacing */
  var tNo = at("norule", 16.75), nels = primes.map(function (p) { return numerals[p].el; });
  K.ft(tl, nels, { y: 0 }, { y: -9, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: 0.06 }, tNo + 0.3);

  /* ============ beat 5: the twin primes past a billion ============ */
  var tBil = at("billion", 20.48), tSev = (K.words("seven") || [24.17, 24.32, 24.72, 24.96])[3], tNin = (K.words("nine") || [25.52, 25.68, 26.08, 26.24])[3];
  K.hide(tl, tBil, sA, { dur: 0.001 });
  var sB = K.scene("twins");
  K.show(tl, tBil, sB, { dur: 0.001 });
  var T = P.twins, opt = { size: 140, cellPx: 90, groups: 16, align: "right", x: 960 + 474 };
  var tw1 = K.digits(sB, Object.assign({ text: String(T[0]), baseline: 500 }, opt));
  var tw2 = K.digits(sB, Object.assign({ text: String(T[1]), baseline: 690 }, opt));
  K.enter(tl, tBil, tw1, { from: "left", dist: 240, dur: 0.9, ease: "power3.out" });
  K.enter(tl, tBil, tw2, { from: "right", dist: 240, dur: 0.9, ease: "power3.out" });
  K.cam.to(tl, tBil + 1.0, { x: 960, y: 540, zoom: 1.1 }, { dur: tNin - tBil - 0.3, ease: "sine.inOut" });
  tw1.set(tl, tSev - 0.05, [9, 10], "lit", { dur: 0.3 });
  tw2.set(tl, tNin - 0.05, [9, 10], "lit", { dur: 0.3 });

  /* ============ beat 6: a run of 219 composites, the camera pans with it ============ */
  var tRuns = at("runs", 27.28), G = P.gap;
  K.cam.set(tl, tRuns - 0.01, { x: 960, y: 540, zoom: 1.0 });
  K.hide(tl, tRuns, sB, { dur: 0.001 });
  var sC = K.scene("run");
  K.show(tl, tRuns, sC, { dur: 0.001 });
  var DX = 14, X0 = 700, nGap = G.composites_between;     /* 219 */
  var left = K.digits(sC, { x: 160, baseline: 574, text: String(G.prime), size: 96, cellPx: 60, groups: 16, align: "left" });
  left["in"](tl, tRuns, { dur: 0.35 });
  var rdots = [];
  for (var k = 0; k < nGap; k++) rdots.push(K.dot(sC, { x: X0 + k * DX, y: 540, r: 5, color: "fg2" }));
  var tRun0 = tRuns + 0.3, tRunDur = 2.1;
  K.ft(tl, rdots.map(function (d) { return d.el; }), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.14, stagger: tRunDur / (nGap - 1), ease: "power1.out" }, tRun0);
  K.cam.to(tl, tRun0 + 0.4, { x: X0 + nGap * DX }, { dur: 2.0, ease: "power1.inOut" });
  var right = K.digits(sC, { x: X0 + nGap * DX + 30, baseline: 574, text: String(G.next), size: 96, cellPx: 60, groups: 16, align: "left" });
  K.enter(tl, tRun0 + tRunDur, right, { from: "right", dist: 50, dur: 0.5, ease: "power3.out" });

  /* ============ 2B: blocks of a thousand (plate) ============ */
  /* the run of composites stays on screen through the sentence that introduces the block counts (a slow push on it), and the plate
     cuts in 0.9 s before the first count, so its border never waits alone: the first bar rises within 0.6 s of the axes (density rule 5) */
  var tBl = at("b1", 34.37) - 0.4;
  K.cam.to(tl, tRun0 + tRunDur + 0.6, { x: X0 + nGap * DX + 150, zoom: 1.12 }, { dur: tBl - (tRun0 + tRunDur + 0.6) - 0.1, ease: "sine.inOut" });
  K.cam.set(tl, tBl, { x: 960, y: 540, zoom: 1 });
  K.hide(tl, tBl, sC, { dur: 0.001 });
  K.register(tl, tBl, "plate", { dur: 0.4 });
  var sD = K.scene("bars");
  K.show(tl, tBl, sD, { dur: 0.001 });
  var ax = K.axes(sD, { x: 260, y: 240, w: 1400, h: 560, x0: 0, x1: 10, y0: 0, y1: 168, frame: "x" });
  ax.draw(tl, tBl, { dur: 0.4 });
  var B = P.blocks;
  var bars = K.bars(ax, { xs: B.map(function (v, i) { return i + 0.5; }), values: B, width: 84, color: "fg", size: 44 });
  bars.nums.forEach(function (nm) { nm.el.classList.add("k-lining"); });
  /* the bars below the level line (107, 110, 112): their numerals stand clear above the line (glyph bottoms at least 8 px over it) */
  [[7, 20], [8, 11], [9, 3]].forEach(function (u) { var el = bars.nums[u[0]].el; el.style.top = (parseFloat(el.style.top) - u[1]) + "px"; });
  var keys = ["b1", "b2", "b3", "b4", "b5", "b6"], fb = [34.37, 36.45, 38.74, 40.64, 41.84, 43.25];
  /* bars 1 to 6: bar 1 rises on its cue; for 3 and 6 the numeral (60 % into the rise) lands on the spoken number */
  var numAt = { 2: K.words("b3") ? K.words("b3")[4] : 39.846, 5: K.words("b6") ? K.words("b6")[2] : 44.293 };
  keys.forEach(function (key, i) {
    if (numAt[i] != null) bars.grow(tl, numAt[i] - 0.5, i, { dur: 0.8333 });
    else bars.grow(tl, at(key, fb[i]) + (i === 0 ? 0 : 0.35), i, { dur: 0.5 });
  });
  var tB7 = at("b7", 44.97), tP2 = at("p2", 46.4);
  bars.grow(tl, tB7 + 0.55, 6, { dur: 0.5 });
  [7, 8, 9].forEach(function (i, j) { bars.grow(tl, tP2 - 0.6 + j * 0.06, i, { dur: 0.4 }); });
  /* beat 15: hold 2 s - nothing moves */

  /* beat 16: a faint level line from the top of bar 6; bar 7 pokes above it */
  var tThin = at("thin", 48.4), Y6 = ax.Y(B[5]), xr = ax.X(5.5) + 42;
  var lvl = K.line(ax, { x1: xr, y1: Y6, x2: 1400, y2: Y6, width: 2, color: "fg" });
  lvl.path.style.opacity = "0.6";
  lvl["in"](tl, tThin + 0.1, { dur: 0.6, ease: "power2.inOut" });
  var tSv = at("seventh", 50.76);
  K.ft(tl, bars.bars[6], { scaleY: 1 }, { scaleY: 1.035, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, tSv + 0.4);
  K.ft(tl, bars.nums[6].el, { y: 0 }, { y: -6, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, tSv + 0.4);
  /* beat 17: hold to out */

  K.joinOut(tl, { to: "counter" });   /* J0: scenes, border and any ink ground leave together, last frame is bare paper */
  K.end();
})();
