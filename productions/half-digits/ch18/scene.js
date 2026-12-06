/* ch18 "What follows": 18A the digit pair, brace and underline (CT paper); 18B ceiling and miss to scale (PL); 18C twelve and twenty-eight,
   the divisor plot, print flip to the weighted ceiling (WK -> PL). Data: d_digits, d_ceiling, d_divisor. No red.
   VOLATILE (re-check on render day): the tag `checked in Lean` (beat 14), what was checked in Lean. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "counter", drift: 0 });
  K.driftEl.style.clipPath = "inset(68px)";                          /* static clip of the camera layer to the plate interior: the zoomed axis never runs through the double border */
  var DG = K.data("d_digits"), D = DG.pair, CE = K.data("d_ceiling"), DV = K.data("d_divisor");

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function sm(p) { p = clamp01(p); return p * p * (3 - 2 * p); }
  function ovl(parent, x, y, w, h) { var hd = K.obj(parent, "k-ovl", { x: x, y: y, w: w, h: h, show: true }); hd.svg = K.svgIn(hd.el, w, h); return hd; }
  function lining(hd) { hd.el.classList.add("k-lining"); return hd; }

  var tStands = at("stands", 0.64), tGuar = at("guarantee", 4.79), tLog = at("logcost", 16.32), tProm = at("promised", 24.44), tSwing = at("swings", 26.86);
  var tSch = at("schoenfeld", 34.51), tAllow = at("allows", 40.97), tFar = at("farbelow", 44.27);
  var tDiv = at("divisors", 46.79), tFrac = at("fractions", 51.11), tP32 = at("point32", 55.99), tEq = at("equivalent", 58.6), tAny = at("anynumber", 63.65), tChk = at("checked", 69.0);

  /* ================= 18A: the digit pair (CT) ================= */
  var s1 = K.scene("pair");
  K.show(tl, 0, s1, { dur: 0.001 });
  var pair = K.digitPair(s1, { count: D.count, guess: D.guess, shared: D.shared });
  pair.count.el.style.opacity = "0"; pair.guess.el.style.opacity = "0";
  K.cam.set(tl, 0, { x: 960, y: 480, zoom: 1.35 });
  pair.count["in"](tl, tStands, { dur: 0.6 }); pair.guess["in"](tl, tStands, { dur: 0.6 });
  pair.light(tl, tStands + 0.7, { stagger: 0.03, dur: 0.2 });
  var brace = pair.brace({ from: D.count.length - CE.brace_digits, to: D.count.length });
  brace["in"](tl, tGuar, { dur: 0.6 });
  var ul = pair.underline({ from: 0, to: CE.certain, label: "10", size: 44 });
  lining(ul.lab);
  K.draw(tl, tLog, ul.path, { dur: 0.6, ease: "power1.out" }); K.fadeIn(tl, tLog, [ul.lab.el], { dur: 0.3 });
  var b12 = pair.bracket({ from: 0, to: 12, label: "12" });
  lining(b12.lab);
  K.draw(tl, tLog, b12.path, { dur: 0.4, ease: "power1.out" }); b12.lab["in"](tl, tLog + 0.1);
  ft(tl, b12.lab.el, { scale: 1 }, { scale: 1.3, transformOrigin: "50% 100%", duration: 0.2, ease: "power2.out" }, tProm);
  ft(tl, b12.lab.el, { scale: 1.3 }, { scale: 1, transformOrigin: "50% 100%", duration: 0.2, ease: "power2.in" }, tProm + 0.2);
  var sl1 = K.slip(s1, { text: "LITTLEWOOD", x: 360, y: 630 });
  sl1["in"](tl, tSwing, { dur: 0.4 });

  /* ================= 18B: ceiling and miss to scale (PL) ================= */
  var tToB = tSch - 0.7;
  K.register(tl, tToB, "plate", { dur: 0.5 });                      /* the border settles under the pair; the cut lands on the word */
  tl.set(s1.el, { autoAlpha: 0 }, tSch);
  K.cam.set(tl, tSch, { x: 960, y: 540, zoom: 1 });
  var s2 = K.scene("cols");
  K.show(tl, tSch, s2, { dur: 0.001 });
  var BASE = 780, CW = 240, GX = 640, IX = 1040, GH = 580, IH = CE.ink_px_for_600 * GH / 600;
  var col = ovl(s2, 0, 0, 1920, 1080);
  var gcol = K.sv("rect", { x: GX, y: BASE, width: CW, height: 0, style: "fill:var(--fg2)" }, col.svg);
  var icol = K.sv("rect", { x: IX, y: BASE, width: CW, height: 0, style: "fill:var(--fg)" }, col.svg);
  K.sv("path", { d: "M600 " + BASE + " H1400", fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, col.svg);
  ft(tl, gcol, { attr: { y: BASE, height: 0 } }, { attr: { y: BASE - GH, height: GH }, duration: 1.0, ease: "power2.out" }, tSch);
  ft(tl, icol, { attr: { height: 0, y: BASE } }, { attr: { height: IH, y: BASE - IH }, duration: 0.3, ease: "power1.out" }, tSch + 1.0);
  var sl2 = K.slip(s2, { text: "SCHOENFELD · 1976" });
  sl2["in"](tl, tSch, { dur: 0.4 });
  var gnum = K.num(s2, { x: GX + CW / 2, y: BASE - GH - 12, text: CE.ceiling, size: 56, color: "fg2", align: "center", valign: "bottom" });
  lining(gnum); gnum["in"](tl, tAllow, { dur: 0.4 });
  var inum = K.num(s2, { x: IX + CW + 30, y: BASE - 52, text: CE.miss, size: 56, align: "left", valign: "middle" });
  lining(inum); inum["in"](tl, tFar, { dur: 0.3, ease: "power2.out" });
  K.cam.to(tl, tFar, { x: 1370, y: 740, zoom: 1.8 }, { dur: tDiv - tFar, ease: "power2.inOut" });   /* the push runs on to the flip */

  /* ================= 18C: twelve and twenty-eight (WK) ================= */
  /* the ground flips to ink from the pushed framing; the 18B plate fades under the flip and the camera resets only once it is gone */
  K.tx.ink(tl, tDiv, { dur: 0.3 });
  K.hide(tl, tDiv, s2, { dur: 0.3 });
  K.cam.set(tl, tDiv + 0.3, { x: 960, y: 515, zoom: 0.92 });         /* the stack stands on screen y 830, 28 stays inside the safe area */
  var s3 = K.scene("divisors");
  K.show(tl, tDiv + 0.3, s3, { dur: 0.05 });
  var U = 24, BY = 830, SX = 1000, SW = 220, stackG = K.obj(s3, "k-ovl", { x: 0, y: 0, show: true });
  var cum = 0, blocks = [], numerals = [];
  DV.divisors12.forEach(function (d, i) {
    var h = U * d, y = BY - cum - h; cum += h;
    var b = K.obj(stackG, "k-block", { x: SX, y: y + 1.5, w: SW, h: h - 3, show: true });
    b.el.style.background = "var(--fg)";
    gsap.set(b.el, { scaleY: 0, transformOrigin: "50% 100%" });          /* a block does not exist before its own start */
    var nm = K.num(stackG, { x: SX + SW + 28 + (i === 0 ? 36 : 0), y: y + h / 2, text: String(d), size: 44, align: "left", valign: "middle" });
    lining(nm); nm.el.style.opacity = "0";
    var t0 = tDiv + 0.3 + i * 0.3;
    ft(tl, b.el, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, transformOrigin: "50% 100%", duration: 0.3, ease: "power2.out" }, t0);
    K.fadeIn(tl, t0 + 0.15, [nm.el], { dur: 0.25 });
    blocks.push(b); numerals.push(nm.el);
  });
  var topY = BY - cum;
  var n28 = K.num(stackG, { x: SX + SW / 2, y: topY - 34, text: "28", size: 56, align: "center", valign: "middle" });
  lining(n28); n28["in"](tl, tDiv + 2.55, { dur: 0.4 });
  numerals.push(n28.el);
  /* beat 10: the harmonic sum, grey on ink, at left */
  var fr = K.formula(s3, { x: 135, y: 500, html: "1 + " + K.tex.frac("1", "2") + " + " + K.tex.frac("1", "3") + " + … + " + K.tex.frac("1", "12"), size: 90, color: "fg2", align: "left", valign: "middle" });
  fr["in"](tl, tFrac, { dur: 0.6 });
  /* beat 11: the grey line just above the stack, 28.32 beside it */
  var yB = BY - DV.bound12 * U;
  var bl = K.line(s3, { x1: SX - 40, y1: yB, x2: SX + SW + 40, y2: yB, width: 3, color: "fg2" });
  bl["in"](tl, tP32, { dur: 0.6 });
  var bn = K.num(s3, { x: SX + SW + 70, y: yB - 4, text: "28.32", size: 48, color: "fg2", align: "left", valign: "middle" });
  lining(bn); bn["in"](tl, tP32 + 0.4, { dur: 0.4 });
  K.fadeOut(tl, tEq - 0.1, [fr.el], { dur: 0.4 });

  /* beat 12: the stack shrinks into one dot at n = 12 on a new plot */
  var plotG = K.obj(s3, "k-ovl", { x: 0, y: 0, show: true });
  var ax = K.axes(plotG, { x: 200, y: 200, w: 1520, h: 600, x0: 2, x1: 100000, xlog: true, y0: 0, y1: 1.05, frame: "L" });
  var lvl = K.line(plotG, { x1: 200, y1: 200 + ax.Y(1), x2: 1720, y2: 200 + ax.Y(1), width: 2.5, color: "fg2", dash: "10 9" });
  var dotX = 200 + ax.X(12), dotY = 200 + ax.Y(DV.ratio_permille[11] / 1000);
  var dot = K.dot(plotG, { x: dotX, y: dotY, r: 9 });
  K.fadeOut(tl, tEq, numerals, { dur: 0.25 });                        /* the numerals leave before the blocks shrink into the dot */
  ax.draw(tl, tEq, { dur: 0.8 });
  K.cam.to(tl, tEq + 0.2, { x: dotX, y: dotY, zoom: 2.0 }, { dur: 1.2, ease: "power2.inOut" });   /* the lone dot is framed close, the plot opens as the dots arrive */
  K.cam.to(tl, tAny, { x: 960, y: 540, zoom: 1 }, { dur: 0.8, ease: "power2.inOut" });
  lvl["in"](tl, tEq + 0.5, { dur: 0.5 });
  var org = (SX + SW / 2) + "px " + BY + "px";
  ft(tl, stackG.el, { x: 0, y: 0, scale: 1, transformOrigin: org },
    { x: dotX - (SX + SW / 2), y: dotY - BY, scale: 0.03, duration: 1.2, ease: "power2.inOut", transformOrigin: org }, tEq + 0.2);
  tl.set(stackG.el, { opacity: 0 }, tEq + 1.45);
  K.fadeOut(tl, tEq + 0.1, [bl.el, bn.el], { dur: 0.3 });
  dot["in"](tl, tEq + 1.2, { dur: 0.3 });
  /* beat 13: every other dot appears, left to right (n = 2, 4, 6 ... 100000) */
  var co = ovl(plotG, 200, 200, 1520, 600), cd = "", n;
  for (n = 2; n <= DV.ratio_permille.length; n += 2) cd += "M" + ax.X(n).toFixed(1) + " " + ax.Y(DV.ratio_permille[n - 1] / 1000).toFixed(1) + "h0";
  var cclip = K.sv("clipPath", { id: "cl18" }, co.svg), crect = K.sv("rect", { x: 0, y: -10, width: 0, height: 620 }, cclip);
  K.sv("path", { d: cd, fill: "none", "stroke-width": 4, "stroke-linecap": "round", "clip-path": "url(#cl18)", style: "stroke:var(--fg)" }, co.svg);

  /* beat 14: print flip; the cloud shrinks to the right half; the weighted ceiling at left; the tag under both */
  var tFlip = tChk - 0.3;
  K.tx.print(tl, tFlip, { dur: 0.8 });
  ft(tl, plotG.el, { x: 0, y: 0, scale: 1, transformOrigin: "0px 0px" }, { x: 940, y: 230, scale: 0.5, transformOrigin: "0px 0px", duration: 1.0, ease: "power2.inOut" }, tChk + 0.9);
  var wf = K.formula(s3, { x: 120, y: 500, html: K.tex.schoenfeld(), size: 80, align: "left", valign: "middle" });
  wf["in"](tl, tChk + 1.7, { dur: 0.6 });
  var tag = K.tag(s3, { x: 960, y: 760, text: "checked in Lean", align: "center" });
  tag["in"](tl, tChk + 2.2, { dur: 0.5 });

  var DRs = { p: 0 };
  K.drive(tl, 0, DRs, { p: 0 }, { p: 1 }, K.dur, "none", function () {
    var t = DRs.p * K.dur;
    var u = clamp01((t - tAny) / 2.0);
    crect.setAttribute("width", ((1 - (1 - u) * (1 - u)) * 1520).toFixed(1));
  });

  K.joinOut(tl);
  ft(tl, K.borderEl, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, K.dur - 0.45 - 1 / K.FPS);   /* the plate border leaves with the scenes */
  K.end();
})();
