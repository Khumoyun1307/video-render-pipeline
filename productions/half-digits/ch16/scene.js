/* ch16: "Why it held". Scene script (kit v3). Cues from cues.js; sub-beats are a cue plus a fixed offset read off timing/ch16_words.txt.
   Red = the line at one half (the fold, the ribbon) only. Grey = the schematic pair, the generic series, the dashed continuation.
   Ends on the act-turn dip to J0 (last 0.8 s). Review R3 pass: lone formula on the centre line, build finished within the move,
   old formula gone before the series, bigger fold, ribbon as its 120 px strip in its plane, one-line Atiyah slip, dip reaches bare paper. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "plate", red: true, drift: 0 });
  function pulseS(t, el, k) { ft(tl, el, { scale: 1 }, { scale: k, duration: 0.25, ease: "power2.out" }, t); ft(tl, el, { scale: k }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, t + 0.25); }
  /* camera pose that keeps the screen point (px, py) fixed at zoom z */
  function fixAt(px, py, z) { return { x: px - (px - 960) / z, y: py - (py - 540) / z, zoom: z }; }

  var tHard = at("hard", 2.05), tUse = at("useprimes", 3.79), tMir = at("mirror", 8.77), tNo = at("noproduct", 10.39), tOff = at("offline", 12.61), tEnough = at("enough", 14.95);
  var tFermat = at("fermat", 22.79), tSar = at("sarnak", 26.45), tAti = at("atiyah", 34.08), tAcc = at("accept", 42.05), tSays = at("says", 44.34);

  /* the plate border arrives with the equation: absent on J0 */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, tHard);

  /* ================= 16A. symmetry is not enough (Plate) ================= */
  var sA = K.scene("symmetry");
  K.show(tl, 0, sA, { dur: 0.001 });
  /* beat 1: the Euler equation (s = 2), typeset at 88 px on the plate's centre line, written on left to right */
  var E = K.tex.euler();
  var eq = K.formula(sA, { x: 960, y: 480, html: E.html, size: 88, align: "center", valign: "middle" });
  ft(tl, eq.el, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" }, tHard);
  var eqL = eq.el.querySelector(".k-tex-l"), eqR = eq.el.querySelector(".k-tex-r");
  /* beat 2: the product side darkens, the sum side dims */
  ft(tl, eqL, { opacity: 1 }, { opacity: 0.3, duration: 0.4, ease: "power1.inOut" }, tUse);
  pulseS(tUse + 0.5, eqR, 1.04); pulseS(tUse + 2.4, eqR, 1.04); pulseS(tUse + 4.0, eqR, 1.04);
  /* beat 3: the equation lifts (centre y 480 to 200) and shrinks; below it the red line at one half as a fold, a grey hollow dot right of it
     mirrors to the left at the same height; the whole build is done inside the one-second move */
  ft(tl, eq.el, { y: 0, scale: 1 }, { y: -280, scale: 0.8, duration: 0.9, ease: "power2.inOut" }, tMir);
  var FX = 960, FY0 = 340, FY1 = 830, PY = 585, PD = 280;
  var rline = K.line(sA, { x1: FX, y1: FY1, x2: FX, y2: FY0, color: "red", width: 5 });
  rline["in"](tl, tMir + 0.05, { dur: 0.55, ease: "power1.inOut" });
  var dR = K.dot(sA, { x: FX + PD, y: PY, r: 11, color: "fg2", hollow: true, width: 3.5 });
  var dL = K.dot(sA, { x: FX - PD, y: PY, r: 11, color: "fg2", hollow: true, width: 3.5 });
  dR["in"](tl, tMir + 0.3, { dur: 0.3 });
  ft(tl, dL.el, { x: 2 * PD, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: "power2.inOut" }, tMir + 0.4);   /* the mirror image appears from across the line */
  var guide = K.line(sA, { x1: FX - PD + 16, y1: PY, x2: FX + PD - 16, y2: PY, color: "fg2", width: 2, dash: "7 6" });
  guide["in"](tl, tMir + 0.7, { dur: 0.3 });
  var sch = K.label(sA, { x: FX + PD / 2, y: PY - 50, text: "schematic", size: 48, italic: true, color: "fg2", align: "center", valign: "middle" });
  sch["in"](tl, tMir + 0.5, { dur: 0.4 });
  /* beat 4: the old formula is fully gone, then the generic series arrives in its place in grey; the fold stays */
  var v = K.tex.v, sub = K.tex.sub, sup = K.tex.sup, fr = K.tex.frac;
  var gen = K.formula(sA, { x: 960, y: 200, size: 88, align: "center", valign: "middle", color: "fg2",
    html: sub(v("a"), "1") + " + " + fr(sub(v("a"), "2"), sup("2", v("s"))) + " + " + fr(sub(v("a"), "3"), sup("3", v("s"))) + " + <span>…</span>" });
  ft(tl, eq.el, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power1.inOut" }, tNo);
  K.fadeIn(tl, tNo + 0.3, gen.el, { dur: 0.5 });
  /* beat 5: the grey pair stays off the line beside the series; nothing moves it (a single swell only) */
  pulseS(tOff + 0.8, dR.el, 1.5);
  /* beat 6: the fold, the pair and its label dim to 30 % */
  [[rline.path, 0.75], [dR.el, 0.6], [dL.el, 0.6], [guide.path, 0.6], [sch.el, 0.6]].forEach(function (e) { ft(tl, e[0], { opacity: 1 }, { opacity: e[1], duration: 0.6, ease: "power1.inOut" }, tEnough); });   /* dimmed but readable: the red line stays above 0.7 */

  /* a slow push on the dimmed fold while it waits */
  K.cam.to(tl, tEnough + 0.25, fixAt(FX, 585, 1.06), { dur: 22.7 - (tEnough + 0.25), ease: "none" });
  K.cam.set(tl, tFermat - 0.015, { x: 960, y: 540, zoom: 1 });

  /* ================= 16B. no larger theory (Counter, then Record) ================= */
  /* beat 7: hard cut to the Fermat equation; it holds, then clears to bare paper just before the next name */
  K.hide(tl, tFermat - 0.02, sA, { dur: 0.02 });
  K.register(tl, tFermat - 0.01, "counter", { dur: 0.01 });
  var sB = K.scene("fermat");
  K.show(tl, tFermat - 0.01, sB, { dur: 0.01 });
  var fer = K.formula(sB, { x: 960, y: 540, size: 120, align: "center", valign: "middle",
    html: sup(v("x"), v("n")) + " + " + sup(v("y"), v("n")) + " = " + sup(v("z"), v("n")) });
  fer["in"](tl, tFermat, { dur: 0.01 });
  K.exit(tl, 25.6, fer, { dur: 0.25 });
  /* beat 8: SARNAK slip; beat 9: cross-fade to ATIYAH; 10-11: holds. At the right the ribbon as a still picture: its 120 px strip in the plane at 25 %. */
  K.register(tl, tSar - 0.4, "record", { dur: 0.3 });
  var sS = K.scene("slips");
  K.show(tl, tSar - 0.4, sS, { dur: 0.01 });
  var RX = 1300, RYB = 820, RYT = 180, RHI = (RYB - RYT) / 120;
  var pl = K.plane(sS, { x0: RX - 60, re0: (-120 - (RX - 60)) / 120, re1: (2040 - (RX - 60)) / 120, top: -120, y: 1200 });   /* texture bleeds 120 px past every frame edge so no rectangle edge shows under the push */
  pl.dim(tl, 0, { to: 0.25, dur: 0.001 });
  pl.hatchIn(tl, tSar - 0.3, { dur: 0.8 }); pl.stippleIn(tl, tSar - 0.3, { dur: 0.8 });
  var rbS = K.ribbon(sS, { x: RX, yBottom: RYB, yTop: RYT, lo: 0, hi: RHI, clip: [140, 850], ticks: [],
    pieces: [{ from: 0, to: 2.3, kind: "red", shown: false }, { from: 2.3, to: RHI, kind: "grey", shown: false }] });
  rbS.frame(tl, tSar - 0.3);
  rbS.rise(tl, tSar - 0.2, 0, { dur: 0.6 });
  rbS.rise(tl, tSar + 0.3, 1, { dur: 0.8 });
  var slS = K.slip(sS, { text: "PETER SARNAK · 2004", x: 150, y: 540, valign: "middle", size: 44 });
  slS["in"](tl, tSar + 0.1, { dur: 0.4 });
  slS.out(tl, tAti, { dur: 0.5 });
  var slA = K.slip(sS, { text: "MICHAEL ATIYAH · HEIDELBERG · 2018", x: 150, y: 540, valign: "middle", size: 44 });
  var tx = slA.el.querySelector(".k-slip-text"); tx.style.whiteSpace = "nowrap";           /* one line, no dangling dot */
  slA["in"](tl, tAti, { dur: 0.5 });
  /* the lone slips with the ribbon: a slow push (zoom about the left of the frame so the slip stays in) from the Atiyah cue to the dip */
  K.cam.to(tl, tAti + 1.0, fixAt(600, 540, 1.06), { dur: (tSays + 2.04) - (tAti + 1.0), ease: "none" });
  slA.el.setAttribute("data-hold", ""); slS.el.setAttribute("data-layout-allow-overlap", ""); slA.el.setAttribute("data-layout-allow-overlap", "");   /* the two slips cross-fade in place */
  /* beat 11: the act-turn dip to bare paper over the last 0.8 s (done by 0.3 s before the end), (the plate border is already off in 16B) */
  var tDip = K.dur - 0.8;
  K._scenes.forEach(function (sc) { tl.to(sc.el, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, tDip); });
  K.end();
})();
