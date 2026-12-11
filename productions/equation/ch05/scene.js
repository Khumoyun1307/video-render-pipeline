/* ch05 (B3): P18-P19 = S03P6 to S03P7 of the LOCKED script; storyboard beats 3.17 to 3.27.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; times from K.at("bP_NN", fallback) plus fine times read off timing/ch05_words.txt.
 * Plate register throughout; red only for the line at one half and the 20 zeros.
 */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "record", red: true, drift: 0 });   // frame 0 = J0 (bare paper)
  var FR = EP.joinIn(tl, "plate");
  var SH = K.data("d_shares"), SL = K.data("d_sliver"), ZD = K.data("d_zeros20"), Z = ZD.heights, PO = K.data("d_poisson20"), PR = K.data("d_pair");
  var T = { proof: at("b3_17", 0.25), nineteen: at("b3_18", 4.055), wall: at("b3_19", 10.745), other: at("b3_20", 18.015), tea: at("b3_21", 25.86),
    y72: at("b3_22", 28.565), formula: at("b3_23", 35.15), dyson: at("b3_24", 38.8), prime: at("b3_25", 47.14), mont: at("b3_26", 51.25), nobody: at("b3_27", 55.945) };
  /* fine times, read off timing/ch05_words.txt */
  var tYear = 4.40, tEdge = 8.0, tStrip = 8.96, tCentury = 13.77, t999 = 16.41, tPeople = 18.88, tPin = 20.8, tConrey = 22.16, tOver = 23.7,
      tPrince = 29.92, tHugh = 31.59, tFreeman = 34.02, tMention = 35.44, tSpaced = 36.9, tEnergy = 44.31, tNever = 54.63;
  var DUR = 58.433;
  tl.set(K.borderEl, { opacity: 0 }, 0);
  tl.set(K.borderEl, { opacity: 1 }, FR);
  function pulseW(t, path, w0, w1) { ft(tl, path, { attr: { "stroke-width": w0 } }, { attr: { "stroke-width": w1 }, duration: 0.3, ease: "power2.out" }, t); ft(tl, path, { attr: { "stroke-width": w1 } }, { attr: { "stroke-width": w0 }, duration: 0.5, ease: "power2.inOut" }, t + 0.3); }
  function fixAt(px, py, z) { return { x: px - (px - 960) / z, y: py - (py - 540) / z, zoom: z }; }
  function vbr(parent, x, ya, yb, side) { return K.vbracket(parent, { x: x, y1: Math.min(ya, yb) - 8, y2: Math.max(ya, yb) + 8, arm: 18, side: side }); }

  /* ============ 3.17-3.20: the walls plate (strip, hatching, sliver, share rows) ============ */
  var sW = K.scene("walls");
  K.show(tl, 0, sW, { dur: 0.001 });
  var w = K.walls(sW, { shares: SH, sliver: SL });
  w.n999.el.style.top = (parseFloat(w.n999.el.style.top) + 22) + "px"; w.n999.el.style.left = (parseFloat(w.n999.el.style.left) - 10) + "px";
  K.cam.set(tl, 0, { x: 730, y: 540, zoom: 1 });
  w.setState(tl, FR, { strip: true });
  tl.set(w.sliver.el, { opacity: 0 }, 0);
  var tickEls = w.ticks.map(function (n) { return n.el; });
  /* 3.17: hatching right of the edge (Re > 1) wipes in */
  var hatch = K.region(sW, { x: 840, y: 140, w: 420, h: 540, kind: "hatch", gap: 9, width: 1.2, color: "fg2" });
  hatch["in"](tl, T.proof + 0.9, { from: "left", dur: 1.6 });
  K.fadeOut(tl, T.other + 0.1, hatch.el, { dur: 0.4 });
  /* 3.18: the two slips of 1896; the edge rules solid; tick 1 darkens */
  var sH = K.slip(sW, { text: "HADAMARD · 1896", x: 20, y: 756, size: 44 });
  var sP = K.slip(sW, { text: "DE LA VALLÉE POUSSIN · 1896", x: 1420, y: 756, size: 44, align: "right" });
  sH["in"](tl, tYear, { dur: 0.4 });
  sP["in"](tl, tYear + 0.9, { dur: 0.4 });
  sH.out(tl, T.wall - 0.4, { dur: 0.3 }); sP.out(tl, T.wall - 0.4, { dur: 0.3 });
  w.edgeSolid(tl, tEdge, { dur: 1.0 });
  w.tick1Dark(tl, tStrip);
  K.cam.to(tl, 4.45, { x: 730, y: 540, zoom: 1.03 }, { dur: T.wall - 0.4 - 4.45, ease: "none" });
  /* 3.19: the sliver, break marks, the camera pushes in; the dashed 0.999 line */
  K.cam.to(tl, T.wall + 0.05, { x: 700, y: 430, zoom: 1.22 }, { dur: 1.2, ease: "power2.inOut" });
  tl.set(tickEls, { opacity: 0 }, T.wall + 0.04);
  var sv0 = 680 / 1080, sv1 = 491 / 1080, sv2 = 125 / 1080;
  function clip(f) { return "inset(" + (f * 100).toFixed(2) + "% 0% 0% 0%)"; }
  w.sliver.el.style.clipPath = clip(sv0);
  tl.set(w.sliver.el, { opacity: 1 }, T.wall + 0.04);
  w.notToScale["in"](tl, T.wall + 0.3); w.breaksIn(tl, T.wall + 0.3);
  ft(tl, w.sliver.el, { clipPath: clip(sv0) }, { clipPath: clip(sv1), duration: 1.2, ease: "power1.inOut" }, T.wall + 0.4);
  ft(tl, w.sliver.el, { clipPath: clip(sv1) }, { clipPath: clip(sv2), duration: 2.0, ease: "power1.inOut" }, tCentury);
  w.line999In(tl, t999);
  /* 3.20: the share half; the camera comes back to the whole plate */
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, T.other);
  tl.set(K.driftEl, { clipPath: "inset(0px)" }, T.tea - 0.02);
  K.cam.to(tl, T.other, { x: 1230, y: 540, zoom: 1.4 }, { dur: 0.9, ease: "power2.inOut" });
    w.line999Out(tl, T.other);
  w.rule100["in"](tl, T.other + 0.4, { dur: 0.6 }); w.start["in"](tl, T.other + 0.4, { dur: 0.6 });
  [[tPeople, 0, 0.5], [tPeople + 0.9, 1, 0.4], [tPin + 0.2, 2, 0.4]].forEach(function (a) {
    tl.set(w.rows[a[1]].bar.el, { opacity: 1 }, a[0]);
    w.row(tl, a[0], a[1], { dur: a[2], label: false });
  });
  w.rows[3].label["in"](tl, tConrey, { dur: 0.4 });
  tl.set(w.rows[3].bar.el, { opacity: 1 }, tOver);
  w.row(tl, tOver, 3, { dur: 0.8, label: false });
  w.rows.forEach(function (r) { gsap.set(r.bar.el, { opacity: 0 }); });

  /* ============ 3.21-3.23: the two columns (the zeros; the random points) ============ */
  var XL = 560, XR = 1360, YB = 720, YT = 170, LO = 10, HI = LO + 690 / 9.6, UPU = (YB - YT) / (HI - LO);
  function yOf(h) { return YB - (h - LO) * UPU; }
  K.cam.set(tl, T.tea - 0.015, { x: XL, y: 485, zoom: 1.4 });
  var sA = K.scene("columns");
  K.hide(tl, T.tea - 0.01, sW, { dur: 0.001 });
  K.show(tl, T.tea - 0.01, sA, { dur: 0.001 });
  var rbL = K.ribbon(sA, { dotR: 8, x: XL, yBottom: YB, yTop: YT, lo: LO, hi: HI, clip: [YT, YB], ticks: [], zeros: Z, pieces: [{ from: LO, to: HI, kind: "red", shown: false }] });
  rbL.frame(tl, T.tea + 0.05);
  rbL.rise(tl, T.tea + 0.3, 0, { dur: 0.8, ease: "power1.inOut" });
  rbL.dotsIn(tl, T.tea + 0.8, { stagger: 0.045 });
  K.cam.to(tl, T.tea + 1.6, { x: 960, y: 470, zoom: 1.25 }, { dur: T.y72 - 0.1 - (T.tea + 1.6), ease: "power2.inOut" });
  /* 3.22: the right column, grey, random points */
  var rbR = K.ribbon(sA, { x: XR, yBottom: YB, yTop: YT, lo: LO, hi: HI, clip: [YT, YB], ticks: [], zeros: [], pieces: [] });
  rbR.frame(tl, T.y72 + 0.05);
  var gl = K.line(sA, { x1: XR, y1: YB, x2: XR, y2: YT, color: "fg2", width: 3 });
  gl["in"](tl, T.y72 + 0.3, { dur: 0.8, ease: "power1.inOut" });
  var rdots = PO.points.map(function (h) { return K.dot(sA, { x: XR, y: yOf(h), r: 8, color: "fg2", hollow: true }); });
  rdots.forEach(function (d, i) { d["in"](tl, T.y72 + 0.8 + i * 0.045, { dur: 0.3 }); });
  var rp = K.label(sA, { x: XR, y: 131, text: "random points", size: 36, italic: true, color: "fg2", align: "center", valign: "top" });
  rp["in"](tl, T.y72 + 0.6, { dur: 0.6 });
  var sB = K.scene("slips");
  document.getElementById("root").appendChild(sB.el);         /* the slips sit outside the camera: screen coordinates */
  K.show(tl, T.tea - 0.01, sB, { dur: 0.001 });
  var slP = K.slip(sB, { text: "PRINCETON", x: 960, y: 380, align: "center", valign: "middle" });
  var slM = K.slip(sB, { text: "HUGH MONTGOMERY · 1972", x: 960, y: 480, align: "center", valign: "middle" });
  var slD = K.slip(sB, { text: "FREEMAN DYSON", x: 960, y: 480, align: "center", valign: "middle" });
  slP["in"](tl, tPrince, { dur: 0.4 });
  slM["in"](tl, tHugh, { dur: 0.4 });
  slM.out(tl, tFreeman - 0.05, { dur: 0.2 });
  slD["in"](tl, tFreeman, { dur: 0.4 });
  /* 3.23: a bracket round the closest pair in each column, then every gap as a bar */
  var cI = PO.closest.between, hA = PO.points[cI[0] - 1], hB = PO.points[cI[1] - 1];
  var bL = vbr(sA, XL + 19, yOf(Z[18]), yOf(Z[19]), "left"), bR = vbr(sA, XR - 19, yOf(hA), yOf(hB), "right");
  bL["in"](tl, tMention, { dur: 0.5 });
  bR["in"](tl, tMention + 0.5, { dur: 0.5 });
  for (var gi = 0; gi < 19; gi++) {
    var gz = K.line(sA, { x1: XL - 14, y1: (yOf(Z[gi]) + yOf(Z[gi + 1])) / 2, x2: XL - 14 - ZD.gaps[gi] * 38, y2: (yOf(Z[gi]) + yOf(Z[gi + 1])) / 2, width: 6 });
    var pa = PO.points[gi], pb = PO.points[gi + 1], gr = K.line(sA, { x1: XR + 14, y1: (yOf(pa) + yOf(pb)) / 2, x2: XR + 14 + PO.gaps[gi] * 38, y2: (yOf(pa) + yOf(pb)) / 2, color: "fg2", width: 6 });
    gz["in"](tl, tSpaced + gi * 0.03, { dur: 0.3 }); gr["in"](tl, tSpaced + 0.3 + gi * 0.03, { dur: 0.3 });
  }
  [tSpaced + 1.6].forEach(function (tp) {
    ft(tl, rdots[cI[0] - 1].el, { scale: 1 }, { scale: 1.9, duration: 0.25, ease: "power2.out" }, tp); ft(tl, rdots[cI[0] - 1].el, { scale: 1.9 }, { scale: 1, duration: 0.4 }, tp + 0.25);
    ft(tl, rdots[cI[1] - 1].el, { scale: 1 }, { scale: 1.9, duration: 0.25, ease: "power2.out" }, tp); ft(tl, rdots[cI[1] - 1].el, { scale: 1.9 }, { scale: 1, duration: 0.4 }, tp + 0.25);
  });

  /* ============ 3.24-3.27: the pair curve, the identical curve, the two names ============ */
  K.cam.set(tl, T.dyson - 0.015, { x: 960, y: 540, zoom: 1 });
  var sC = K.scene("pair");
  K.hide(tl, T.dyson - 0.01, sA, { dur: 0.001 }); K.hide(tl, T.dyson - 0.01, sB, { dur: 0.001 });
  K.show(tl, T.dyson - 0.01, sC, { dur: 0.001 });
  var AX = 300, AY = 160, AW = 1320, AH = 540;
  var ax = K.axes(sC, { x: AX, y: AY, w: AW, h: AH, x0: 0, x1: 3, y0: 0, y1: 1.2, yticks: [1], xticks: [] });
  var g = K.sv("g", { style: "opacity:0" }, ax.svg);
  [0.25, 0.5, 0.75].forEach(function (v) { K.sv("line", { x1: 0, x2: AW, y1: ax.Y(v * 1.2), y2: ax.Y(v * 1.2), "stroke-width": 1, style: "stroke:var(--fg)" }, g); });
  [1, 2].forEach(function (u) { K.sv("line", { x1: ax.X(u), x2: ax.X(u), y1: 0, y2: AH, "stroke-width": 1, style: "stroke:var(--fg)" }, g); });
  ft(tl, g, { opacity: 0 }, { opacity: 0.14, duration: 0.6 }, T.dyson + 0.3);
  var us = K.linspace(PR.u0, PR.u1, PR.y.length);
  ax.draw(tl, T.dyson, { dur: 0.3 });
  var lvl = K.line(ax, { x1: 0, y1: ax.Y(1), x2: AW, y2: ax.Y(1), color: "fg2", width: 2, dash: "9 8" });
  var c1 = K.curve(ax, { xs: us, ys: PR.y, color: "fg", width: 5 });
  c1.draw(tl, T.dyson + 0.14, { dur: 1.0, ease: "power1.inOut" });
  lvl["in"](tl, T.dyson + 1.2, { dur: 0.5 });
  var c2 = K.curve(ax, { xs: us, ys: PR.y, color: "fg", width: 5 });
  var clipW = document.createElement("div");
  clipW.style.cssText = "position:absolute;left:0;top:0;width:" + AW + "px;height:" + AH + "px;clip-path:inset(-20px 0px -20px -20px)";
  c2.el.parentNode.insertBefore(clipW, c2.el); clipW.appendChild(c2.el);
  c2.draw(tl, tEnergy + 0.02, { dur: 0.03 });
  ft(tl, c2.el, { x: 900, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, ease: "power2.inOut" }, tEnergy + 0.02);
  pulseW(tEnergy + 1.4, c2.path, 5, 8); pulseW(tEnergy + 2.4, c1.path, 5, 8);
  pulseW(T.prime + 0.4, c1.path, 5, 8); pulseW(T.prime + 0.4, c2.path, 5, 8);
  pulseW(T.prime + 2.9, c1.path, 5, 8); pulseW(T.prime + 2.9, c2.path, 5, 8);
  pulseW(T.nobody + 1.3, c1.path, 5, 8); pulseW(T.nobody + 1.3, c2.path, 5, 8);
  c1.el.setAttribute("data-hold", ""); c2.el.setAttribute("data-hold", "");
  K.cam.to(tl, T.dyson + 1.3, fixAt(960, 700, 1.3), { dur: DUR - 0.2 - (T.dyson + 1.3), ease: "none" });
  /* 3.26: the two names side by side, then drifting apart out of opposite edges on "never spoke again" */
  var sN = K.scene("names");
  K.show(tl, T.mont - 0.01, sN, { dur: 0.001 });
  var nM = K.slip(sN, { text: "HUGH MONTGOMERY", x: 640, y: 725, align: "center" });
  var nD = K.slip(sN, { text: "FREEMAN DYSON", x: 1290, y: 725, align: "center" });
  nM["in"](tl, T.mont, { dur: 0.4 }); nD["in"](tl, T.mont + 0.45, { dur: 0.4 });
  [nM.el, nD.el].forEach(function (e) { e.setAttribute("data-hold", ""); e.setAttribute("data-layout-allow-overlap", ""); e.setAttribute("data-layout-allow-overflow", ""); });
  ft(tl, nM.el, { x: 0 }, { x: -1300, duration: 1.7, ease: "power2.in" }, tNever);
  ft(tl, nD.el, { x: 0 }, { x: 1300, duration: 1.7, ease: "power2.in" }, tNever);
  K.hide(tl, tNever + 1.8, sN, { dur: 0.001 });

  EP.joinOut(tl);
  K.end();
})();
