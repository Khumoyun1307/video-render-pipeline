/* ch10: "Very probable". Record register (the 1859 print, one sentence in a paper mask), a cut to the digit pair, 1866. Version A (archive scans) behind VERSION; B kept. */
(function () {
  var at = K.at, ft = K.ft;
  var VERSION = { paper: "A", portrait: "A" };
  var tl = K.begin({ register: "record", red: true, drift: 0 });
  var DG = K.data("d_digits").pair;
  var tSaw = at("saw", 0.2), tOnly = at("only", 8.58), tPass = at("passing", 12.9), tNot = at("notation", 17.89), tAside = at("aside", 21.68), tNeed = at("needone", 25.65);
  var tNear = at("nearend", 27.89), tHigh = at("high", 33.22), tIll = at("ill", 35.5);
  var IMG = "assets/img/";

  /* ============ 10A: the paper ============ */
  var s1 = K.scene("paper");
  K.show(tl, 0, s1, { dur: 0.001 });
  var slBerlin = K.slip(s1, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760 });
  slBerlin["in"](tl, tSaw, { dur: 0.4 });
  var red = K.line(s1, { x1: 1640, y1: 390, x2: 1640, y2: 650, width: 3, color: "red" });
  var tDraft = 2.3;                                   /* the draft leaf is whole for about 2 s */
  if (VERSION.paper === "A") {
    /* beat 2: p. 671 laid flat from 0.6 s after the slip; one slow push 1.00 to 1.05 */
    var f671 = K.archive(s1, { x: 650, y: 40, w: 1120, h: 1000, src: IMG + "riemann_1859_p671.jpg", alt: "Monatsberichte 1859, p. 671", pos: "50% 0%", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 });
    f671["in"](tl, tSaw + 0.6, { dur: 0.9 });
    f671.push(tl, tSaw + 1.5, { to: 1.05, dur: tPass - tSaw - 1.5 });
    f671.out(tl, tPass, { dur: 0.4 });
    /* beat 3: Riemann's draft leaf (fol. 19r) whole for about 2 s, no line singled out, then the print with its mask */
    var f19 = K.archive(s1, { x: 641, y: 40, w: 638, h: 1000, src: IMG + "riemann_ms3_f19r.jpg", alt: "Riemann, draft, fol. 19r", srcW: 1531, srcH: 2400 });
    var slDraft = K.slip(s1, { text: "RIEMANN · DRAFT · 1859", x: 150, y: 760 });
    slBerlin.out(tl, tPass, { dur: 0.3 });
    slDraft["in"](tl, tPass + 0.2, { dur: 0.4 });
    f19["in"](tl, tPass + 0.2, { dur: 0.7 });
    f19.out(tl, tPass + tDraft, { dur: 0.4 });
    slDraft.out(tl, tPass + tDraft, { dur: 0.3 });
    var tPrint = tPass + tDraft + 0.2;
    var slBerlin2 = K.slip(s1, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760 });
    slBerlin2["in"](tl, tPrint, { dur: 0.4 });
    /* p. 674: the sentence line at about y 520 (page top cropped); box 960 wide at x 600 */
    var P = { x: 640, y: 40, w: 960, h: 1000, src: IMG + "riemann_1859_p674.jpg", alt: "Monatsberichte 1859, p. 674", pos: "50% -700px", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 };
    var f674 = K.archive(s1, P), f674b = K.archive(s1, P);
    [f674, f674b].forEach(function (f) { f.el.style.clipPath = "inset(0px 22px 0px 190px)"; });      /* crop the box to the text block */
    f674["in"](tl, tPrint, { dur: 0.7 });
    var winA = [{ x: 680, y: 452, w: 255, h: 36 }, { x: 205, y: 488, w: 450, h: 36 }];    /* "es ist sehr wahrscheinlich, dass alle Wurzeln reell sind." over two lines */
    var winB = [{ x: 395, y: 546, w: 540, h: 34 }];                                          /* "nach einigen fluechtigen vergeblichen Versuchen" */
    f674.windows(tl, tPrint + 0.9, winA, { dur: 0.8, opacity: 0.7 });
    f674b.windows(tl, 0.002, winB, { dur: 0.001, opacity: 0.7 });
    tl.set(f674b.el, { opacity: 0 }, 0.003);
    ft(tl, f674b.el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tAside);
    /* beat 6: the page gives way; the red line stays */
    K.fadeOut(tl, tNeed, [f674.el, f674b.el], { dur: 0.6 });
    slBerlin2.out(tl, tNeed, { dur: 0.4 });
  } else {
    var q1 = K.quote(s1, { x: 960, y: 350, text: "„über die Anzahl der Primzahlen", size: 48, align: "center" });
    var q1b = K.quote(s1, { x: 960, y: 420, text: "unter einer gegebenen Größe“", size: 48, align: "center" });
    var q2 = K.quote(s1, { x: 960, y: 380, text: "„es ist sehr wahrscheinlich, daß alle Wurzeln reell sind“", size: 48, align: "center" });
    var q3 = K.quote(s1, { x: 960, y: 520, text: "„nach einigen flüchtigen vergeblichen Versuchen“", size: 48, align: "center" });
    q1["in"](tl, tOnly, { dur: 0.6 }); q1b["in"](tl, tOnly, { dur: 0.6 });
    q1.out(tl, tPass, { dur: 0.6 }); q1b.out(tl, tPass, { dur: 0.6 });
    q2["in"](tl, tPass + 0.2, { dur: 0.6 });
    ft(tl, q2.el, { opacity: 1 }, { opacity: 0.4, duration: 0.6 }, tAside);
    q3["in"](tl, tAside, { dur: 0.6 });
    K.fadeOut(tl, tNeed, [q2.el, q3.el], { dur: 0.6 });
  }
  red["in"](tl, tNot, { dur: 0.8 });

  /* ============ 10B: runs a little high (Counter) ============ */
  var sC = K.scene("counter");
  K.hide(tl, tNear - 0.001, s1, { dur: 0.001 });
  K.register(tl, tNear - 0.001, "counter", { dur: 0.001 });
  K.show(tl, tNear - 0.001, sC, { dur: 0.001 });
  var tCut = tNear + 3.0;
  var sl59 = K.slip(sC, { text: "RIEMANN · 1859", x: 150, y: 760 });
  if (VERSION.paper === "A") {
    var f679 = K.archive(sC, { x: 650, y: 40, w: 1120, h: 1000, src: IMG + "riemann_1859_p679.jpg", alt: "Monatsberichte 1859, p. 679", pos: "50% 0%", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 });
    f679["in"](tl, tNear, { dur: 0.5 });
    f679.push(tl, tNear + 0.5, { to: 1.04, dur: tCut - tNear - 0.5 });
    sl59["in"](tl, tNear + 0.2, { dur: 0.4 });
    f679.out(tl, tCut, { dur: 0.001 }); sl59.out(tl, tCut, { dur: 0.001 });
  }
  K.cam.set(tl, tCut - 0.002, { x: 960, y: 480, zoom: 1.08 });
  var tPair = VERSION.paper === "A" ? tCut : tNear;
  var pr = K.digitPair(sC, { count: DG.count, guess: DG.guess, shared: DG.shared });
  pr["in"](tl, tPair, { dur: 0.3 });
  pr.light(tl, tPair + 0.1, { stagger: 0.02, dur: 0.2 });
  var miss = K.num(sC, { x: pr.count.right(DG.count.length - 1), y: 680, text: "+" + DG.miss, size: 72, align: "right", valign: "middle" });
  miss["in"](tl, tHigh, { dur: 0.4 });

  /* ============ 10C: 1866 ============ */
  var sE = K.scene("end");
  K.hide(tl, tIll - 0.001, sC, { dur: 0.001 });
  K.cam.set(tl, tIll - 0.002, { x: 960, y: 540, zoom: 1 });
  K.register(tl, tIll - 0.001, "record", { dur: 0.001 });
  K.show(tl, tIll - 0.001, sE, { dur: 0.001 });
  if (VERSION.portrait === "A") {
    var fp = K.archive(sE, { x: 795, y: 200, w: 330, h: 360, src: IMG + "riemann_portrait_1863.jpg", alt: "Bernhard Riemann, 1863", srcW: 903, srcH: 986 });
    fp["in"](tl, tIll, { dur: 0.8 });
    var sl66 = K.slip(sE, { text: "RIEMANN · 1866", x: 960, y: 640, size: 48 });
    gsap.set(sl66.el, { xPercent: -50, yPercent: -50 });
    sl66["in"](tl, tIll + 0.3, { dur: 0.6 });
  } else {
    var sl66b = K.slip(sE, { text: "RIEMANN · 1866", x: 960, y: 540, size: 56 });
    gsap.set(sl66b.el, { xPercent: -50, yPercent: -50 });
    sl66b["in"](tl, tIll, { dur: 0.6 });
  }
  K.joinOut(tl);
  K.end();
})();
