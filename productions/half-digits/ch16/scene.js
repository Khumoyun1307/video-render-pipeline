/* ch16: "Why it held". Scene script (kit v3). Cues from cues.js; sub-beats are a cue plus a fixed offset read off timing/ch16_words.txt.
   Red = the line at one half (the fold) only. Grey = the schematic pair and the generic series. Ends on the act-turn dip to J0 (last 0.8 s). */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0 });
  function pulseS(t, el, k) { ft(tl, el, { scale: 1 }, { scale: k, duration: 0.25, ease: "power2.out" }, t); ft(tl, el, { scale: k }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, t + 0.25); }

  var tHard = at("hard", 2.05), tUse = at("useprimes", 3.79), tMir = at("mirror", 8.77), tNo = at("noproduct", 10.39), tOff = at("offline", 12.61), tEnough = at("enough", 14.95);
  var tFermat = at("fermat", 22.79), tSar = at("sarnak", 26.45), tAti = at("atiyah", 34.08), tAcc = at("accept", 42.05), tSays = at("says", 44.34);

  /* ================= 16A. symmetry is not enough (Plate) ================= */
  var sA = K.scene("symmetry");
  K.show(tl, 0, sA, { dur: 0.001 });
  /* beat 1: the Euler equation (s = 2), typeset, written on left to right */
  var E = K.tex.euler();
  var eq = K.formula(sA, { x: 960, y: 260, html: E.html, size: 88, align: "center", valign: "middle" });
  ft(tl, eq.el, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" }, tHard);
  var eqL = eq.el.querySelector(".k-tex-l"), eqR = eq.el.querySelector(".k-tex-r"), eqE = eq.el.querySelector(".k-tex-eq");
  /* beat 2: the product side darkens, the sum side dims */
  ft(tl, eqL, { opacity: 1 }, { opacity: 0.3, duration: 0.4, ease: "power1.inOut" }, tUse);
  pulseS(tUse + 0.5, eqR, 1.04); pulseS(tUse + 2.4, eqR, 1.04); pulseS(tUse + 4.0, eqR, 1.04);
  /* beat 3: the equation lifts and shrinks; below it the red line at one half as a fold, a grey hollow dot right of it mirrors to the left */
  ft(tl, eq.el, { y: 0, scale: 1 }, { y: -100, scale: 0.8, duration: 1.0, ease: "power2.inOut" }, tMir + 0.1);
  var FX = 960, FY0 = 360, FY1 = 820, PY = 590, PD = 84;
  var fold = K.region(sA, { x: FX, y: FY0, w: 150, h: FY1 - FY0, kind: "hatch", angle: 45, gap: 11, width: 1.1, color: "fg3" });
  var rline = K.line(sA, { x1: FX, y1: FY1, x2: FX, y2: FY0, color: "red", width: 3 });
  rline["in"](tl, tMir + 0.5, { dur: 0.9, ease: "power1.inOut" });
  fold["in"](tl, tMir + 1.0, { from: "left", dur: 0.8 });
  var dR = K.dot(sA, { x: FX + PD, y: PY, r: 8, color: "fg2", hollow: true, width: 2.5 });
  var dL = K.dot(sA, { x: FX - PD, y: PY, r: 8, color: "fg2", hollow: true, width: 2.5 });
  dR["in"](tl, tMir + 1.4, { dur: 0.4 });
  ft(tl, dL.el, { x: 2 * PD, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: "power2.inOut" }, tMir + 1.9);   /* the mirror image appears from across the line */
  var guide = K.line(sA, { x1: FX - PD + 14, y1: PY, x2: FX + PD - 14, y2: PY, color: "fg2", width: 2, dash: "7 6" });
  guide["in"](tl, tMir + 2.6, { dur: 0.4 });
  var sch = K.label(sA, { x: FX + 190, y: PY, text: "schematic", size: 40, italic: true, color: "fg2", align: "left", valign: "middle" });
  sch["in"](tl, tMir + 2.2, { dur: 0.5 });
  /* beat 4: the product side fades out entirely, the sum side is replaced in place by a generic series in grey; the fold stays */
  var v = K.tex.v, sub = K.tex.sub, sup = K.tex.sup, fr = K.tex.frac;
  var gen = K.formula(sA, { x: 960, y: 175, size: 88, align: "center", valign: "middle", color: "fg2",
    html: sub(v("a"), "1") + " + " + fr(sub(v("a"), "2"), sup("2", v("s"))) + " + " + fr(sub(v("a"), "3"), sup("3", v("s"))) + " + <span>…</span>" });
  ft(tl, eq.el, { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "power2.inOut" }, tNo + 0.6);
  K.fadeIn(tl, tNo + 0.6, gen.el, { dur: 0.8 });
  /* beat 5: the grey pair stays off the line beside the series; nothing moves it (a single swell only) */
  pulseS(tOff + 0.8, dR.el, 1.5);
  /* beat 6: the fold, the pair and its label dim to 30 % */
  [fold.el, rline.path, dR.el, dL.el, guide.path, sch.el].forEach(function (e) { ft(tl, e, { opacity: 1 }, { opacity: 0.3, duration: 0.6, ease: "power1.inOut" }, tEnough); });

  K.cam.to(tl, tEnough + 0.8, { zoom: 1.016 }, { dur: tFermat - tEnough - 1.0, ease: "none" });   /* a slow breath while the dimmed pair waits */
  K.cam.set(tl, tFermat - 0.015, { zoom: 1 });

  /* ================= 16B. no larger theory (Counter, then Record) ================= */
  /* beat 7: hard cut to the Fermat equation; after 2 s it clears to bare paper */
  K.hide(tl, tFermat - 0.02, sA, { dur: 0.02 });
  K.register(tl, tFermat - 0.01, "counter", { dur: 0.01 });
  var sB = K.scene("fermat");
  K.show(tl, tFermat - 0.01, sB, { dur: 0.01 });
  var fer = K.formula(sB, { x: 960, y: 540, size: 120, align: "center", valign: "middle",
    html: sup(v("x"), v("n")) + " + " + sup(v("y"), v("n")) + " = " + sup(v("z"), v("n")) });
  fer["in"](tl, tFermat, { dur: 0.01 });
  K.exit(tl, tFermat + 2.0, fer, { dur: 0.3 });
  /* beat 8: SARNAK slip, centred; beat 9: cross-fade to ATIYAH; 10-11: holds */
  K.register(tl, tSar - 0.4, "record", { dur: 0.3 });
  var sS = K.scene("slips");
  K.show(tl, tSar - 0.4, sS, { dur: 0.01 });
  /* the lone slips at the left, 56 px; at the right the ribbon as a still picture at 50 %: solid red low, grey dashed above, no numerals */
  var rl = K.line(sS, { x1: 1300, y1: 820, x2: 1300, y2: 540, color: "red", width: 4 }), rg = K.line(sS, { x1: 1300, y1: 540, x2: 1300, y2: 140, color: "fg2", width: 4, dash: "14 12" });
  rl["in"](tl, tSar - 0.3, { dur: 0.6 }); rg["in"](tl, tSar + 0.2, { dur: 0.8 });
  ft(tl, rl.path, { opacity: 0.5 }, { opacity: 0.5, duration: 0.01 }, tSar - 0.3); ft(tl, rg.path, { opacity: 0.5 }, { opacity: 0.5, duration: 0.01 }, tSar + 0.2);
  var slS = K.slip(sS, { text: "PETER SARNAK · 2004", x: 150, y: 540, valign: "middle" });
  slS["in"](tl, tSar + 0.1, { dur: 0.4 });
  slS.out(tl, tAti, { dur: 0.5 });
  var slA = K.slip(sS, { text: "MICHAEL ATIYAH · HEIDELBERG · 2018", x: 150, y: 540, valign: "middle" });
  [slS, slA].forEach(function (sl) { var tx = sl.el.querySelector(".k-slip-text"); tx.style.fontSize = "56px"; tx.style.whiteSpace = "normal"; sl.el.style.width = "800px"; });
  slA["in"](tl, tAti, { dur: 0.5 });
  /* the slips are alone on bare paper: a barely perceptible drift keeps them alive; the final hold is deliberate */
  K.cam.to(tl, tSar + 0.1, { zoom: 1.012 }, { dur: tAti - tSar - 0.1, ease: "none" });
  K.cam.to(tl, tAti, { zoom: 1.024 }, { dur: tAcc - tAti, ease: "none" });
  slA.el.setAttribute("data-hold", "");
  /* beat 11: the act-turn dip to J0 in the last 0.8 s */
  K.joinOut(tl, { dur: 0.8 });
  K.end();
})();
