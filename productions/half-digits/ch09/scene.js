/* ch09: "Why half". Scene script (kit v3). Cues from cues.js; sub-beats are a cue plus a fixed offset read off timing/ch09_words.txt.
   The slope-1/2 line is ink; red is only the ribbon's line and its zeros. Grey = hypothetical. */
(function () {
  var at = K.at, ft = K.ft;
  /* opens pushed in on the ribbon strip and its zero; the camera pulls back as the slope chart is drawn (09-2) */
  var tl = K.begin({ register: "plate", red: true, drift: 0, cam: { x: 420, y: 570, zoom: 1.2 } });
  /* J0: frame 0 is bare paper; the plate border draws in with the first content */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  K.ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.inOut" }, 0.1);
  K.driftEl.style.clipPath = "inset(68px)";                /* the world never runs past the plate border (inner rectangle x 68..1852, y 68..1012) */
  var Z = K.data("d_zeros20"), SL = K.data("d_slopes"), DG = K.data("d_digits").lengths;
  var H0 = Z.heights[0], U = 120;
  /* a ruled-line follower for a ribbon view hop: yOf of a ribbon is its END state, so replay the hop with the same ease */
  function follow(r, a, b, t, dur, ease, render) {
    var P = { p: 0 };
    function upd() { var p = P.p; r.lo = a.lo + (b.lo - a.lo) * p; r.span = Math.exp(Math.log(a.hi - a.lo) + (Math.log(b.hi - b.lo) - Math.log(a.hi - a.lo)) * p); render(); }
    K.drive(tl, t, P, { p: 0 }, { p: 1 }, dur, ease, upd);
  }
  function pulseW(t, path, w0, w1) { ft(tl, path, { attr: { "stroke-width": w0 } }, { attr: { "stroke-width": w1 }, duration: 0.3, ease: "power2.out" }, t); ft(tl, path, { attr: { "stroke-width": w1 } }, { attr: { "stroke-width": w0 }, duration: 0.5, ease: "power2.inOut" }, t + 0.3); }
  function pulseS(t, el, k) { ft(tl, el, { scale: 1 }, { scale: k, duration: 0.25, ease: "power2.out" }, t); ft(tl, el, { scale: k }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, t + 0.25); }

  /* ================= 9A. growth as slope (Plate) ================= */
  var sA = K.scene("grow");
  K.show(tl, 0, sA, { dur: 0.001 });
  var tHome = at("home", 1.82), tHeight = at("height", 3.89), tAcross = at("across", 9.1), tFurther = at("further", 16.92);
  var rb = K.ribbon(sA, { x: 420, yBottom: 820, yTop: 140, lo: 9.5, clip: [120, 850], ticks: [10], zeros: [H0],
    pieces: [{ from: 9, to: 20, kind: "red", shown: false }, { from: 0, to: 9, kind: "red", shown: false }, { from: 0, to: -20, kind: "red", shown: false }] });
  var XC = 420, y0 = rb.yOf(H0);
  rb.frame(tl, 0, { dur: 0.3 });                                                       /* strip drawn with the in-transition (09-1) */
  rb.rise(tl, tHome, 0, { dur: 1.2, ease: "power1.inOut" });
  rb.dotsIn(tl, tHome + 0.9);
  var mk = rb.mark(H0, "14.13", { dx: -82, align: "right", size: 48 });
  var tick = K.line(sA, { x1: XC - 76, y1: y0, x2: XC - 60, y2: y0, color: "fg2", width: 1.6 });
  mk["in"](tl, tHome + 1.0, { from: "right", dist: 24, dur: 0.5 }); tick["in"](tl, tHome + 1.0, { dur: 0.4 });
  /* beat 2: the height tick pulses */
  var tPulse = tHeight + 1.3;
  ft(tl, mk.el, { scale: 1 }, { scale: 1.3, duration: 0.2, ease: "power2.out" }, tPulse);
  ft(tl, mk.el, { scale: 1.3 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tPulse + 0.2);
  ft(tl, tick.path, { attr: { "stroke-width": 1.6 } }, { attr: { "stroke-width": 5 }, duration: 0.2, ease: "power2.out" }, tPulse);
  ft(tl, tick.path, { attr: { "stroke-width": 5 } }, { attr: { "stroke-width": 1.6 }, duration: 0.3, ease: "power2.inOut" }, tPulse + 0.2);

  var sl = K.slope(sA, { x: 680, y: 800, w: 1080, h: 660, lines: [{ beta: 0.5, color: "fg", width: 3 }, { beta: SL.pair[0][0], color: "fg2", width: 3 }, { beta: SL.pair[0][1], color: "fg2", width: 3 }] });
  var tPull = tAcross - 1.75;                                                         /* "Its growth" */
  K.cam.to(tl, tPull, { x: 960, y: 540, zoom: 1 }, { dur: 1.2, ease: "power2.inOut" });
  sl.axesIn(tl, tAcross - 1.1);                                                       /* axes drawn during the pull-back; the first line lands on the cue (09-2) */
  sl.lines[0].g.parentNode.parentNode.appendChild(sl.lines[0].g.parentNode);          /* the slope-1/2 line is the top layer (09-7) */
  sl.draw(tl, tAcross, 0, { dur: 1.0 });                                             /* beat 3 */
  var across = K.bracket(sA, { x1: XC - 60, x2: XC, y: y0 + 34, h: 10, above: false, width: 2.5 });   /* (spoken line): half a unit from the left edge */
  across["in"](tl, tAcross - 0.9, { dur: 0.6 });
  pulseW(tAcross + 6.2, sl.lines[0].p, 3, 7);                                        /* "the square root of x" */
  pulseW(tAcross + 3.7, across.path, 2.5, 6);
  across.out(tl, tFurther - 0.5);

  /* faint ruled lines: ribbon rules (x 60..640) at heights 0, +-10 that follow the ribbon view; decade rules across the slope chart */
  var ruleSvg = K.svgIn(sA, 1920, 1080), rr = [-10, 0, 10].map(function (h) {
    return { h: h, el: K.sv("line", { x1: 60, x2: 640, y1: 0, y2: 0, "stroke-width": 1, style: "stroke:var(--fg);opacity:0.14" }, ruleSvg) };
  });
  var VA = { lo: 9.5, span: rb.cur.hi - rb.cur.lo };
  function rrRender() { rr.forEach(function (r) { var y = 820 - (r.h - VA.lo) / VA.span * 680; r.el.setAttribute("y1", y); r.el.setAttribute("y2", y); r.el.style.display = (y < 120 || y > 850) ? "none" : ""; }); }
  rrRender();
  var gridSvg = K.svgIn(sA, 1920, 1080); gridSvg.style.opacity = "0";
  /* the grid is knocked out (a mask, no visible box) inside the HYPOTHETICAL label's box and the Bombieri slip's box, each plus 8 px */
  var gMask = K.sv("mask", { id: "gridKnock", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 1920, height: 1080 }, gridSvg);
  K.sv("rect", { x: 0, y: 0, width: 1920, height: 1080, fill: "#fff" }, gMask);
  var kHyp = K.sv("rect", { x: 700, y: 200, width: 280, height: 52, fill: "#000", opacity: 0 }, gMask);
  var kBom = K.sv("rect", { x: 1290, y: 696, width: 460, height: 108, fill: "#000", opacity: 0 }, gMask);
  var gridG = K.sv("g", { style: "opacity:0.12", mask: "url(#gridKnock)" }, gridSvg);
  for (var gi = 1; gi <= 9; gi++) K.sv("line", { x1: 680 + gi * 108, x2: 680 + gi * 108, y1: 140, y2: 800, "stroke-width": 1, style: "stroke:var(--fg)" }, gridG);
  for (var gj = 1; gj <= 5; gj++) K.sv("line", { x1: 680, x2: 1760, y1: 800 - gj * 108, y2: 800 - gj * 108, "stroke-width": 1, style: "stroke:var(--fg)" }, gridG);
  ft(tl, ruleSvg, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
  ft(tl, gridSvg, { opacity: 0 }, { opacity: 1, duration: 0.8 }, tAcross - 1.1 + 0.3);

  /* beat 4: a zero further right (hypothetical, grey) */
  function hdot(re, h) { return K.dot(sA, { x: rb.X(re), y: rb.yOf(h), r: 7, color: "fg2", hollow: true, width: 2.5 }); }
  var dR1 = hdot(0.8, H0), dL1 = hdot(0.2, H0), dR2, dL2;
  var tFd = tFurther;                                                                 /* dot and label start on the cue (09-3) */
  ft(tl, dR1.el, { x: -36 }, { x: 0, duration: 1.1, ease: "power2.inOut" }, tFd);
  ft(tl, dR1.el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, tFd);       /* visible with the word, like HYPOTHETICAL (09-3) */
  var hyp = K.label(sA, { x: 840, y: 244, text: "HYPOTHETICAL", size: 32, spacing: "0.03em", color: "fg2", align: "center", valign: "bottom" });   /* upper-left interior of the slope chart, clear of the red line, the strip, every slope line and the ribbon ticks */
  hyp["in"](tl, tFd, { dur: 0.5 });
  ft(tl, kHyp, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, tFd);
  sl.draw(tl, tFurther + 1.1, 1, { dur: 1.0 });

  /* ================= 9B. one zero off the line (Working) ================= */
  var tMirror = at("mirror", 23.6), tPicture = at("picture", 34.3), tQuiet = at("quiet", 39.49), tDrowns = at("drowns", 48.92);
  K.tx.ink(tl, tMirror, { to: "working", dur: 0.8 });                                 /* flip on the cue (09-5) */
  K.cam.set(tl, tMirror, { x: 600, y: 535, zoom: 1.25 });                              /* 9B: a cut in to the moving pair (09-12) */
  /* the fold: a thin paper-colour rule at the strip centre and the mirrored half at 50% wash, no hatching (09-8) */
  var foldSvg = K.svgIn(sA, 1920, 1080);
  K.sv("rect", { x: XC - 60, y: 120, width: 60, height: 730, style: "fill:var(--fg3);opacity:0.8" }, foldSvg);
  foldSvg.style.opacity = "0";
  ft(tl, foldSvg, { opacity: 0 }, { opacity: 1, duration: 1.0, ease: "power1.inOut" }, tMirror + 0.3);
  var fold = K.line(sA, { x1: XC, y1: 120, x2: XC, y2: 850, color: "fg", width: 1.5 });
  rb.el.parentNode.insertBefore(fold.el, rb.el);                                       /* under the red line, which stays red; the crease ends where the strip ends */
  fold["in"](tl, tMirror + 0.3, { dur: 1.0 });
  var tTw = tMirror + 3.8;                                                           /* (spoken line) */
  ft(tl, dL1.el, { x: 72, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, ease: "power2.inOut" }, tTw);
  ft(tl, dL1.el, { scale: 1 }, { scale: 1.5, duration: 0.2, ease: "power2.out" }, tTw + 2.5);
  ft(tl, dL1.el, { scale: 1.5 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tTw + 2.7);
  var guide = K.line(sA, { x1: rb.X(0.2) + 8, y1: rb.yOf(H0), x2: rb.X(0.8) - 8, y2: rb.yOf(H0), color: "fg2", width: 2, dash: "7 6" });
  guide["in"](tl, tTw + 3.4, { dur: 0.5 });                                          /* "at the same height" */
  guide.out(tl, tPicture - 0.9, { dur: 0.4 });
  fold.out(tl, tPicture, { dur: 0.3 });                                              /* the crease has done its work: it would show white below the red line as that line is drawn downward */
  /* beat 6: the view tilts to show below the real axis; four hypothetical zeros */
  var yUp0 = rb.yOf(H0);
  var cA = { lo: rb.cur.lo, hi: rb.cur.hi };
  K.cam.set(tl, tPicture, { x: 600, y: 470, zoom: 1.25 });                              /* re-framed on the beat boundary for the four-dot set */
  /* ONE move for the ribbon view, the zero with its label, the twin dots and the tick: the zero's height on screen runs straight from its old
     place to its new one (so it never leaves the clip), the view's span eases in log space, and the view's low end follows from the two */
  var Q = { p: 0 }, a0span = cA.hi - cA.lo, spanB = 35, yUpEnd = 820 - (H0 + 17.5) / spanB * 680, twinEls = [dR1.el, dL1.el, tick.el];
  function tiltRender() {
    var p = Q.p, span = Math.exp(Math.log(a0span) + (Math.log(spanB) - Math.log(a0span)) * p), y = yUp0 + (yUpEnd - yUp0) * p, lo = H0 - span * (820 - y) / 680;
    rb.state.lo = lo; rb.state.ls = Math.log(span); rb.render();
    VA.lo = lo; VA.span = span; rrRender();
    gsap.set(twinEls, { y: y - yUp0 });
  }
  K.drive(tl, tPicture, Q, { p: 0 }, { p: 1 }, 1.2, "power2.inOut", tiltRender);
  rb.cur = { lo: -17.5, hi: 17.5 };
  var yUp = rb.yOf(H0), yLow = rb.yOf(-H0);
  rb.rise(tl, tPicture + 0.1, 1, { dur: 0.6 });
  rb.rise(tl, tPicture + 0.5, 2, { dur: 0.8 });
  var ax0 = K.line(sA, { x1: XC - 110, y1: rb.yOf(0), x2: XC + 110, y2: rb.yOf(0), color: "fg", width: 1.8 });
  ax0["in"](tl, tPicture + 0.6, { dur: 0.7 });
  dR2 = K.dot(sA, { x: rb.X(0.8), y: yLow, r: 7, color: "fg2", hollow: true, width: 2.5 });
  dL2 = K.dot(sA, { x: rb.X(0.2), y: yLow, r: 7, color: "fg2", hollow: true, width: 2.5 });
  ft(tl, dR2.el, { y: yUp - yLow, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power2.inOut" }, tPicture + 1.0);
  ft(tl, dL2.el, { y: yUp - yLow, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power2.inOut" }, tPicture + 1.15);
  /* beat 7 to 8: one 0.4 s pulse of the red zero on "zero itself" (09-11) */
  var tZ = tQuiet + 2.78;
  ft(tl, rb.dots[0], { attr: { r: 7 } }, { attr: { r: 8.75 }, duration: 0.2, ease: "power2.out" }, tZ);
  ft(tl, rb.dots[0], { attr: { r: 8.75 } }, { attr: { r: 7 }, duration: 0.2, ease: "power2.inOut" }, tZ + 0.2);
  /* beat 8: the left twin dims */
  [dL1, dL2].forEach(function (d) { ft(tl, d.el, { opacity: 1 }, { opacity: 0.3, duration: 0.4, ease: "power1.inOut" }, tQuiet); });
  [dR1, dR2].forEach(function (d) { pulseS(tQuiet + 3.3, d.el, 1.6); });             /* (spoken line) */
  pulseW(tQuiet + 6.4, sl.lines[1].p, 3, 7);                                        /* "its wave grows faster" */
  pulseW(tQuiet + 8.1, sl.lines[0].p, 3, 7);                                        /* (spoken line) */
  /* beat 9: the steep grey line climbs away out of the top of the chart */
  K.cam.set(tl, tDrowns - 0.001, { x: 960, y: 540, zoom: 1 });                        /* cut back out as the chart takes over */
  sl.to(tl, tDrowns, 1, 1.3, { dur: 1.5, ease: "power1.in" });
  /* beat 10: Bombieri */
  var tBomb = at("bombieri", 51.9);
  var slipB = K.slip(sA, { text: "ENRICO BOMBIERI", x: 1740, y: 704, align: "right", ink: true });   /* lower right of the chart, clear of the x axis by 30 px, the grid knocked out behind it */
  slipB.el.querySelector(".k-slip-text").style.fontSize = "40px";
  slipB["in"](tl, tBomb, { dur: 0.4 });
  slipB.out(tl, tBomb + 5.9, { dur: 0.4 });
  ft(tl, kBom, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, tBomb);
  ft(tl, kBom, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "none" }, tBomb + 5.9);
  pulseW(tBomb + 5.0, sl.lines[1].p, 3, 7);                                          /* "havoc for the primes" */
  /* beat 11: the pair of dots moves apart; one slope flattens, the other steepens */
  var tMove = at("move", 58.88), tAtleast = at("atleast", 64.09), tS9a = at("s9a", 73.16);
  var kk = 7, b1 = SL.pair[kk][0], b2 = SL.pair[kk][1], dx1 = (0.3 - (b1 - 0.5)) * U;
  sl.to(tl, tMove + 0.02, 1, SL.pair[0][0], { dur: 0.5, ease: "power2.inOut" });
  sl.draw(tl, tMove + 0.5, 2, { dur: 0.7 });
  [dL1, dL2].forEach(function (d) { ft(tl, d.el, { opacity: 0.3 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, tMove + 0.02); });
  [dR1, dR2].forEach(function (d) { ft(tl, d.el, { x: 0 }, { x: -dx1, duration: 1.7, ease: "power2.inOut" }, tMove + 0.6); });
  [dL1, dL2].forEach(function (d) { ft(tl, d.el, { x: 0 }, { x: dx1, duration: 1.5, ease: "power2.inOut" }, tMove + 1.9); });
  sl.to(tl, tMove + 0.6, 1, b1, { dur: 1.7, ease: "power2.inOut" });
  sl.to(tl, tMove + 1.9, 2, b2, { dur: 1.5, ease: "power2.inOut" });
  /* beats 11-12: the pair keeps creeping inward; the steeper line comes close to the slope-1/2 line and never goes below it */
  var kc = 9, c1 = SL.pair[kc][0], c2 = SL.pair[kc][1], dx2 = (0.3 - (c1 - 0.5)) * U, tCr = tMove + 3.6, dCr = tS9a - 0.5 - tCr;
  sl.to(tl, tCr, 1, c1, { dur: dCr, ease: "none" });
  sl.to(tl, tCr, 2, c2, { dur: dCr, ease: "none" });
  [dR1, dR2].forEach(function (d) { ft(tl, d.el, { x: -dx1 }, { x: -dx2, duration: dCr, ease: "none" }, tCr); });
  [dL1, dL2].forEach(function (d) { ft(tl, d.el, { x: dx1 }, { x: dx2, duration: dCr, ease: "none" }, tCr); });
  pulseW(tAtleast + 0.4, sl.lines[0].p, 3, 8);                                       /* beat 12: the slope-1/2 line pulses once (paper colour on ink) */
  pulseW(tAtleast + 2.6, sl.lines[0].p, 3, 6);                                       /* (spoken line) */
  pulseW(tAtleast + 5.9, sl.lines[0].p, 3, 6);                                       /* (spoken line) */
  /* beat 13: the pair slides together onto the red line, the slopes merge, HYPOTHETICAL fades */
  var dxAll = 0.3 * U;
  [dR1, dR2].forEach(function (d) { ft(tl, d.el, { x: -dx2 }, { x: -dxAll, duration: 1.6, ease: "power2.inOut" }, tS9a); });
  [dL1, dL2].forEach(function (d) { ft(tl, d.el, { x: dx2 }, { x: dxAll, duration: 1.6, ease: "power2.inOut" }, tS9a); });
  sl.to(tl, tS9a, 1, 0.5, { dur: 1.6, ease: "power2.inOut" });
  sl.to(tl, tS9a, 2, 0.5, { dur: 1.6, ease: "power2.inOut" });
  hyp.out(tl, tS9a + 0.3, { dur: 1.0 });                                             /* HYPOTHETICAL, the grey lines and the hollow dots are gone by 75.5 (09-7) */
  sl.lineOut(tl, tS9a + 1.5, 1, { dur: 0.8 }); sl.lineOut(tl, tS9a + 1.5, 2, { dur: 0.8 });
  [dR1, dR2, dL1, dL2].forEach(function (d) { ft(tl, d.el, { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "none" }, tS9a + 0.1); });   /* gone well before they reach the zero (09-7) */
  ft(tl, kHyp, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, tS9a + 1.4);              /* the grid returns behind the label only after it is gone */
  /* the red zero is drawn once more on the top layer, so no hollow dot can tint it (09-7) */
  var topSvg = K.svgIn(sA, 1920, 1080), zTop = K.sv("circle", { cx: XC, cy: yUp, r: 7, style: "fill:var(--redc)", opacity: 0 }, topSvg);
  ft(tl, zTop, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, tMove);

  /* ================= 9C. the hypothesis and the half ================= */
  var tRh = at("rh", 76.18), tOut = at("outgrows", 88.17), tHalf = at("halfdigits", 94.91);
  K.tx.print(tl, tRh, { to: "plate", dur: 0.8 });
  K.hide(tl, tRh, sA, { dur: 0.45 });
  var sC = K.scene("zeros");
  K.show(tl, tRh + 0.45, sC, { dur: 0.35 });
  var pl2 = K.plane(sC, { x0: 720, y: 1020, re0: -5.5, re1: 9.5, top: 60 });   /* the plane as texture behind the ribbon (its own axis is never drawn) */
  pl2.hatchIn(tl, tRh + 0.5, { dur: 0.9 }); pl2.edgeIn(tl, tRh + 0.7, { dur: 0.5 }); pl2.stippleIn(tl, tRh + 0.6, { dur: 0.8 });
  ft(tl, pl2.hatch.el, { opacity: 1 }, { opacity: 0.25, duration: 0.9 }, tRh + 1.5);
  var rb2 = K.ribbon(sC, { x: 780, yBottom: 820, yTop: 140, lo: 0, clip: [120, 850], zeros: Z.heights });
  rb2.frame(tl, tRh + 0.5);
  rb2.dotsIn(tl, tRh + 1.0, { stagger: 0.02 });
  var svg2 = K.svgIn(sC, 1920, 1080), r2l = [];
  for (var hh = 0; hh <= 80; hh += 2) r2l.push({ h: hh, el: K.sv("line", { x1: 60, x2: 1860, y1: 0, y2: 0, "stroke-width": 1, style: "stroke:var(--fg);opacity:0.14" }, svg2) });
  var V2 = { lo: 0, span: rb2.cur.hi - rb2.cur.lo };
  function r2Render() { r2l.forEach(function (r) { var y = 820 - (r.h - V2.lo) / V2.span * 680; r.el.setAttribute("y1", y); r.el.setAttribute("y2", y); r.el.style.display = (y < 120 || y > 850) ? "none" : ""; }); }
  r2Render();
  var c2 = { lo: rb2.cur.lo, hi: rb2.cur.hi };
  rb2.view(tl, tRh + 0.9, { lo: 72.3 }, { dur: 8.8, ease: "power1.inOut" });
  follow(V2, c2, { lo: 72.3, hi: 72.3 + (c2.hi - c2.lo) }, tRh + 0.9, 8.8, "power1.inOut", r2Render);         /* pans up from 0 to about 78 (the 20th zero is 77.14) */
  /* CT: the three lengths, cut */
  K.hide(tl, tOut - 0.02, sC, { dur: 0.02 });
  K.register(tl, tOut, "counter", { dur: 0.01 });
  var sD = K.scene("lengths");
  K.show(tl, tOut - 0.01, sD, { dur: 0.01 });
  function row(txt, base) { return K.digits(sD, { x: 1740, baseline: base, text: txt, size: 96, align: "right", cellPx: 54, bold: true, state: "ink" }); }
  var r1 = row(DG.x, 330), r2 = row(DG.root, 480), r3 = row(DG.miss, 630);
  r1["in"](tl, tOut, { dur: 0.05 });
  K.enter(tl, tHalf, r2, { from: "up", dist: 22, dur: 0.5 });
  K.enter(tl, tHalf + 1.1, r3, { from: "up", dist: 22, dur: 0.5 });
  K.cam.to(tl, tOut + 0.1, { zoom: 1.04 }, { dur: 9.6, ease: "none" });
  K.joinOut(tl, { dur: K.dur - 1 / K.FPS - 99.86 });   /* the out-move starts on its cue (99.86), the last frame is bare paper */
  K.end();
})();
