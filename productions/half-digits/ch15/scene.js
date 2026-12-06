/* ch15: "Five minutes at tea". Scene script (kit v3). Cues from cues.js; sub-beats are a cue plus a fixed offset read off timing/ch15_words.txt.
   Red = the zeros and the line at one half only (columns in 15A and the return in 15C). Grey = random points, the Poisson curve, the ladder.
   The histogram Option (beat 12) is built: ink bars as computed, never smoothed, never red; Odlyzko's slip fades before it appears.
   Review R3 pass: columns compressed to y 170..720, pair plot at y 160..700 (slip band y 730..845 below the data), brackets via K.vbracket,
   border arrives with the first column, finished-picture cuts, slow pushes. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0 });
  var ZD = K.data("d_zeros20"), Z = ZD.heights, PO = K.data("d_poisson20"), PR = K.data("d_pair"), SP = K.data("o_spacing1e11");
  var XL = 640, XR = 1280, YB = 720, YT = 170, LO = 10, HI = LO + 690 / 9.6, UPU = (YB - YT) / (HI - LO);
  function yOf(h) { return YB - (h - LO) * UPU; }
  function pulseS(t, el, k) { ft(tl, el, { scale: 1 }, { scale: k, duration: 0.25, ease: "power2.out" }, t); ft(tl, el, { scale: k }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, t + 0.25); }
  function pulseW(t, path, w0, w1) { ft(tl, path, { attr: { "stroke-width": w0 } }, { attr: { "stroke-width": w1 }, duration: 0.3, ease: "power2.out" }, t); ft(tl, path, { attr: { "stroke-width": w1 } }, { attr: { "stroke-width": w0 }, duration: 0.5, ease: "power2.inOut" }, t + 0.3); }
  /* closest-pair bracket outside its column, padded so that even a tiny gap reads as a bracket */
  function vbr(parent, x, ya, yb, side) {
    return K.vbracket(parent, { x: x, y1: Math.min(ya, yb) - 8, y2: Math.max(ya, yb) + 8, arm: 11, side: side, width: 3 });   /* span = the pair's two dot centres + 8 px each side; arms stop 8 px short of the column line */
  }
  /* camera pose that keeps the screen point (px, py) fixed at zoom z */
  function fixAt(px, py, z) { return { x: px - (px - 960) / z, y: py - (py - 540) / z, zoom: z }; }

  /* the plate border arrives with the first column: absent on J0 */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, at("tea", 2.38));

  /* ================= 15A. keeping their distance (Plate) ================= */
  var sA = K.scene("columns");
  K.show(tl, 0, sA, { dur: 0.001 });
  var tTea = at("tea", 2.38), tMont = at("montgomery", 5.85), tDist = at("distance", 10.9), tClose = at("close", 13.33), tProved = at("proved", 16.32), tPrince = at("princeton", 20.13);
  /* beat 1: the left column draws: red line, then the 20 zeros bottom to top */
  var rbL = K.ribbon(sA, { x: XL, yBottom: YB, yTop: YT, lo: LO, hi: HI, clip: [YT, YB], ticks: [], zeros: Z,
    pieces: [{ from: LO, to: HI, kind: "red", shown: false }] });
  rbL.frame(tl, tTea + 0.05);
  rbL.rise(tl, tTea + 0.3, 0, { dur: 0.8, ease: "power1.inOut" });
  rbL.dotsIn(tl, tTea + 0.8, { stagger: 0.045 });
  /* beat 2: the right column: a grey line and 20 grey hollow dots at the seeded random heights */
  var rbR = K.ribbon(sA, { x: XR, yBottom: YB, yTop: YT, lo: LO, hi: HI, clip: [YT, YB], ticks: [], zeros: [], pieces: [] });
  rbR.frame(tl, tMont + 0.05);
  var gl = K.line(sA, { x1: XR, y1: YB, x2: XR, y2: YT, color: "fg2", width: 3 });
  gl["in"](tl, tMont + 0.3, { dur: 0.8, ease: "power1.inOut" });
  var rdots = PO.points.map(function (h) { return K.dot(sA, { x: XR, y: yOf(h), r: 7, color: "fg2", hollow: true, width: 2.5 }); });
  rdots.forEach(function (d, i) { d["in"](tl, tMont + 0.8 + i * 0.045, { dur: 0.3 }); });
  var rp = K.label(sA, { x: XR, y: 131, text: "random points", size: 36, italic: true, color: "fg2", align: "center", valign: "top" });
  rp["in"](tl, tMont + 0.6, { dur: 0.6 });
  var slM = K.slip(sA, { text: "HUGH MONTGOMERY · 1972", x: 148, y: 732 });
  slM["in"](tl, tMont + 2.7, { dur: 0.4 });                                       /* on the spoken name */
  /* beat 3: a bracket round the closest pair in each column */
  var cI = PO.closest.between, hA = PO.points[cI[0] - 1], hB = PO.points[cI[1] - 1];
  var bL = vbr(sA, XL + 19, yOf(Z[18]), yOf(Z[19]), "left"), bR = vbr(sA, XR - 19, yOf(hA), yOf(hB), "right");   /* right one on the inner side: the gap bars own the outer side */
  bL["in"](tl, tDist, { dur: 0.5 });
  bR["in"](tl, tDist + 0.5, { dur: 0.5 });
  /* companions: every consecutive gap as a horizontal bar at the pair's mid-height, 50 px per unit, outward (zeros ink leftward, random points grey rightward) */
  var gbars = [];
  for (var gi = 0; gi < 19; gi++) {
    var gz = K.line(sA, { x1: XL - 14, y1: (yOf(Z[gi]) + yOf(Z[gi + 1])) / 2, x2: XL - 14 - ZD.gaps[gi] * 50, y2: (yOf(Z[gi]) + yOf(Z[gi + 1])) / 2, width: 6 });
    var pa = PO.points[gi], pb = PO.points[gi + 1], gr = K.line(sA, { x1: XR + 14, y1: (yOf(pa) + yOf(pb)) / 2, x2: XR + 14 + PO.gaps[gi] * 50, y2: (yOf(pa) + yOf(pb)) / 2, color: "fg2", width: 6 });
    gz["in"](tl, tDist + gi * 0.03, { dur: 0.3 }); gr["in"](tl, tDist + 0.3 + gi * 0.03, { dur: 0.3 }); gbars.push(gz, gr);
  }
  /* beat 4: the right pair pulses (the bracket and the two dots) */
  [tClose + 0.9, tClose + 2.3].forEach(function (tp) {
    pulseS(tp, rdots[cI[0] - 1].el, 1.9); pulseS(tp, rdots[cI[1] - 1].el, 1.9);
    bR.paths.forEach(function (p) { pulseW(tp, p, 3, 6); });
  });
  /* beat 5: a hold; only the red line breathes once on "the hypothesis" */
  ft(tl, rbL.dots, { attr: { r: 7 } }, { attr: { r: 10 }, duration: 0.3, ease: "power2.out" }, tProved + 2.15);
  ft(tl, rbL.dots, { attr: { r: 10 } }, { attr: { r: 7 }, duration: 0.5, ease: "power2.inOut" }, tProved + 2.45);
  /* beat 6: columns dim behind the slips (Record register); the Montgomery slip and PRINCETON cross-fade together on the word */
  var wrapA = document.createElement("div");                                         /* one wrapper for the whole of 15A, so it can dim without touching the scene's own show/hide */
  wrapA.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px";
  while (sA.el.firstChild) wrapA.appendChild(sA.el.firstChild);
  sA.el.appendChild(wrapA);
  slM.out(tl, tPrince, { dur: 0.4 });
  ft(tl, wrapA, { opacity: 1 }, { opacity: 0.3, duration: 0.4 }, tPrince);           /* the columns and bars stay, at 30 %, behind the slips */
  K.register(tl, tPrince, "record", { dur: 0.4 });

  /* ================= 15B. the formula (Record, then Plate) ================= */
  var sB = K.scene("slips");
  K.show(tl, 0, sB, { dur: 0.001 });
  var tDyson = at("dyson", 26.16), tForm = at("formula", 28.76), tEig = at("eigen", 33.09), tAtom = at("atomic", 39.97), tFive = at("fiveminute", 44.12);
  var slP = K.slip(sB, { text: "PRINCETON", x: 148, y: 732 });
  slP["in"](tl, tPrince, { dur: 0.4 });
  var slD = K.slip(sB, { text: "FREEMAN DYSON", x: 148, y: 790 });
  slD["in"](tl, tDyson, { dur: 0.4 });                                             /* on the spoken name */
  /* beat 8: the plate border returns; the columns are gone by the word, the axes come in on it and the curve draws straight away */
  var sC = K.scene("pair");
  K.register(tl, tForm - 0.1, "plate", { dur: 0.5 });
  ft(tl, wrapA, { opacity: 0.3 }, { opacity: 0, duration: 0.36, ease: "power1.inOut" }, tForm - 0.36);
  K.show(tl, tForm - 0.02, sC, { dur: 0.1 });
  var AX = 300, AY = 160, AW = 1320, AH = 540;                                      /* plot frame x 300..1620, y 160..700 */
  var ax = K.axes(sC, { x: AX, y: AY, w: AW, h: AH, x0: 0, x1: 3, y0: 0, y1: 1.2, yticks: [1], xticks: [] });
  function rulesOn(axx, t0, H) {
    var g = K.sv("g", { style: "opacity:0" }, axx.svg);
    [0.25, 0.5, 0.75].forEach(function (v) { K.sv("line", { x1: 0, x2: AW, y1: axx.Y(v * 1.2), y2: axx.Y(v * 1.2), "stroke-width": 1, style: "stroke:var(--fg)" }, g); });
    [1, 2].forEach(function (u) { K.sv("line", { x1: axx.X(u), x2: axx.X(u), y1: 0, y2: H, "stroke-width": 1, style: "stroke:var(--fg)" }, g); });
    ft(tl, g, { opacity: 0 }, { opacity: 0.14, duration: 0.6 }, t0);
  }
  rulesOn(ax, tForm + 0.3, AH);
  var us = K.linspace(PR.u0, PR.u1, PR.y.length);
  ax.draw(tl, tForm, { dur: 0.3 });
  var lvl = K.line(ax, { x1: 0, y1: ax.Y(1), x2: AW, y2: ax.Y(1), color: "fg2", width: 2, dash: "9 8" });
  var c1 = K.curve(ax, { xs: us, ys: PR.y, color: "fg", width: 4 });
  c1.draw(tl, tForm + 0.14, { dur: 1.0, ease: "power1.inOut" });
  lvl["in"](tl, tForm + 1.2, { dur: 0.5 });
  /* beat 9: a second, identical curve slides in from the right and lands exactly on the first; clipped to the plot so its tail never passes the plot */
  var c2 = K.curve(ax, { xs: us, ys: PR.y, color: "fg", width: 4 });
  var clipW = document.createElement("div");
  clipW.style.cssText = "position:absolute;left:0;top:0;width:" + AW + "px;height:" + AH + "px;clip-path:inset(-20px 0px -20px -20px)";
  c2.el.parentNode.insertBefore(clipW, c2.el); clipW.appendChild(c2.el);
  c2.draw(tl, tEig + 0.02, { dur: 0.03 });
  ft(tl, c2.el, { x: 900, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, ease: "power2.inOut" }, tEig + 0.02);
  pulseW(tEig + 1.4, c2.path, 4, 7);
  pulseW(tEig + 3.2, c1.path, 4, 7);
  pulseW(tEig + 5.2, c2.path, 4, 7);
  /* beat 10: the plate stays; a slow push toward the dip near zero keeps it alive */
  pulseW(tAtom + 0.4, c1.path, 4, 7);
  c1.el.setAttribute("data-hold", ""); c2.el.setAttribute("data-hold", "");
  /* beat 11: the slips fade */
  slP.out(tl, tFive, { dur: 0.4 }); slD.out(tl, tFive, { dur: 0.4 });

  /* ================= 15C. high up the line (Plate) ================= */
  var tOd = at("odlyzko", 49.41), tStr = at("striking", 55.11), tHil = at("hilbert", 58.53), tHid = at("hidden", 62.29), tNo = at("nobody", 67.15);
  var slO = K.slip(sB, { text: "ANDREW ODLYZKO", x: 148, y: 760 });
  slO["in"](tl, tOd, { dur: 0.4 });
  slO.out(tl, tOd + 1.9, { dur: 0.4 });                                            /* the slip is gone before the histogram appears */
  var tH = tOd + 2.34;                                                             /* bars start at 51.75 */
  K.hide(tl, tH - 0.25, sC, { dur: 0.25 });
  var sD = K.scene("hist");
  K.show(tl, tH - 0.05, sD, { dur: 0.1 });
  var HY = AY + 40, HH = AH - 40;                                                  /* plot top 40 px lower: the label clears the safe line */
  var axH = K.axes(sD, { x: AX, y: HY, w: AW, h: HH, x0: 0, x1: 3, y0: 0, y1: 1.2, yticks: [], xticks: [] });
  axH.draw(tl, tH, { dur: 0.5 });
  rulesOn(axH, tH + 0.3, HH);
  var cx = SP.bins.slice(0, SP.hist.length).map(function (b) { return b + 0.05; });
  var hb = K.bars(axH, { xs: cx, values: SP.hist, width: 40, color: "fg", nums: false });
  hb.bars.forEach(function (b) { b.style.background = "color-mix(in srgb, var(--fg) 14%, transparent)"; b.style.boxShadow = "inset 0 0 0 2.5px var(--fg)"; });
  hb.bars.forEach(function (_, i) { hb.grow(tl, tH + i * 0.04, i, { dur: 0.5 }); });
  var hl = K.tag(sD, { x: 960, y: 164, text: "zeros near height 3 × 10¹⁰", size: 40, align: "center", valign: "middle" });
  hl.el.style.color = "var(--fg)"; hl.el.style.fontStyle = "normal";
  hl.el.querySelector(".k-t").innerHTML = "zeros near height 3 × 10" + '<sup style="font-size:.8em;vertical-align:.5em;line-height:0">10</sup>';
  hl["in"](tl, tH + 0.2, { dur: 0.5 });
  var gue = K.curve(axH, { xs: SP.s, ys: SP.gue, color: "fg", width: 4 });
  gue.draw(tl, tH + 1.3, { dur: 1.3, ease: "power1.inOut" });
  var poi = K.curve(axH, { xs: SP.s, ys: SP.poisson, color: "fg2", width: 3 });
  poi.draw(tl, Math.max(tStr + 0.2, tH + 2.9), { dur: 1.1, ease: "power1.inOut" });
  /* beat 13: hold on the histogram, a single pulse on the computed curve */
  pulseW(tStr + 2.2, gue.path, 4, 7);
  /* beat 14: the histogram clears; slip HILBERT · PÓLYA; the left column returns (red line, 20 red dots) */
  K.hide(tl, tHil - 0.2, sD, { dur: 0.16 });                                         /* histogram fully clear (58.33 to 58.53) before the slip, the zoom and the column start */
  var slH = K.slip(sB, { text: "HILBERT · PÓLYA", x: 148, y: 640 });               /* mid-height: it stays in frame while the camera frames the returned column */
  slH["in"](tl, tHil, { dur: 0.4 });
  var sE = K.scene("return");
  K.show(tl, tHil, sE, { dur: 0.1 });
  /* the ladder is built first so the red dots sit on top of the rungs */
  var LX = 780, LW = 300, ys = Z.map(yOf), yLo = Math.max.apply(null, ys) + 26, yHi = Math.min.apply(null, ys) - 26, SHIFT = 620;
  var lad = [K.line(sE, { x1: LX - LW, y1: yLo, x2: LX - LW, y2: yHi, color: "fg2", width: 3 }), K.line(sE, { x1: LX + LW, y1: yLo, x2: LX + LW, y2: yHi, color: "fg2", width: 3 })];
  ys.forEach(function (y) { lad.push(K.line(sE, { x1: LX - LW, y1: y, x2: LX + LW, y2: y, color: "fg2", width: 2.5 })); });
  lad.forEach(function (l) { l["in"](tl, tHid - 0.01, { dur: 0.01 }); ft(tl, l.el, { x: SHIFT, opacity: 0 }, { x: 0, opacity: 1, duration: 1.6, ease: "power2.inOut" }, tHid); });
  var rb3 = K.ribbon(sE, { x: LX, yBottom: YB, yTop: YT, lo: LO, hi: HI, clip: [YT, YB], ticks: [], zeros: Z,
    pieces: [{ from: LO, to: HI, kind: "red", shown: false }] });
  rb3.frame(tl, tHil);
  rb3.rise(tl, tHil + 0.1, 0, { dur: 0.5, ease: "power1.inOut" });
  rb3.dotsIn(tl, tHil + 0.45, { stagger: 0.02 });
  /* beat 15: the rungs meet the dots (done above); the dots breathe as each rung lands */
  ft(tl, rb3.dots, { attr: { r: 7 } }, { attr: { r: 10 }, duration: 0.3, ease: "power2.out" }, tHid + 1.7);
  ft(tl, rb3.dots, { attr: { r: 10 } }, { attr: { r: 7 }, duration: 0.5, ease: "power2.inOut" }, tHid + 2.0);
  slH.out(tl, tHid + 1.2, { dur: 0.4 });
  /* beat 16: the ladder fades; the red dots stay */
  lad.forEach(function (l) { ft(tl, l.path, { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "power2.in" }, tNo); });
  ft(tl, rb3.dots, { attr: { r: 7 } }, { attr: { r: 10 }, duration: 0.3, ease: "power2.out" }, tNo + 1.2);
  ft(tl, rb3.dots, { attr: { r: 10 } }, { attr: { r: 7 }, duration: 0.5, ease: "power2.inOut" }, tNo + 1.5);

  /* camera, in time order. Opens pushed in on the lone first column and eases back by the second column's cue. */
  K.cam.set(tl, 0, { x: XL, y: 485, zoom: 1.3 });
  K.cam.to(tl, tTea + 1.5, { x: 960, y: 540, zoom: 1.0 }, { dur: tMont - 0.05 - (tTea + 1.5), ease: "power2.inOut" });
  K.cam.to(tl, tDist - 2.0, { zoom: 1.012 }, { dur: tProved - (tDist - 2.0), ease: "none" });
  K.cam.to(tl, tPrince + 0.5, { zoom: 1.0 }, { dur: 5.6, ease: "none" });
  /* the pair plot: slow push toward the dip near zero (zoom about the lower left of the plot, so the slips stay in frame), then back out before Odlyzko */
  var PUSH = fixAt(450, 800, 1.10);
  K.cam.to(tl, tForm + 1.3, PUSH, { dur: 47.4 - (tForm + 1.3), ease: "none" });
  K.cam.to(tl, 47.4, { x: 960, y: 540, zoom: 1.0 }, { dur: tOd - 0.15 - 47.4, ease: "power2.inOut" });
  /* the returned column: framed at 1.25 with the slip, easing back by the ladder's cue */
  K.cam.to(tl, tHil, { x: LX, y: 485, zoom: 1.25 }, { dur: 0.6, ease: "power2.inOut" });
  K.cam.to(tl, tHid - 1.4, { x: 960, y: 540, zoom: 1.0 }, { dur: 1.4, ease: "power2.inOut" });

  K.joinOut(tl);
  ft(tl, K.borderEl, { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.in" }, K.dur - 0.45 - 1 / K.FPS);   /* the border leaves with the content: J0 is bare paper */
  K.end();
})();
