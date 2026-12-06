/* ch10: "Very probable". Record register (the 1859 print, one sentence in a paper mask), a cut to the digit pair, 1866. Version A (archive scans) behind VERSION; B kept. */
(function () {
  var at = K.at, ft = K.ft;
  var VERSION = { paper: "A", portrait: "A" };
  var tl = K.begin({ register: "record", red: true, drift: 0 });
  /* ink-only printing: the scan's white becomes transparent (alpha = darkness), so a printed page leaves no box on the ground */
  if (!document.getElementById("hfInkDefs")) {
    var NS = "http://www.w3.org/2000/svg", sv0 = document.createElementNS(NS, "svg");
    sv0.setAttribute("id", "hfInkDefs"); sv0.setAttribute("width", "0"); sv0.setAttribute("height", "0"); sv0.style.cssText = "position:absolute;width:0;height:0";
    sv0.innerHTML = '<filter id="hfInk" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.125  0 0 0 0 0.18  -0.36 -0.708 -0.132 0 1.12"/></filter>';
    document.body.appendChild(sv0);
  }
  function inkPage(f) { f.el.classList.add("inkpage"); return f; }
  /* a full-strength copy of the page seen only through soft-edged windows; the page itself is dimmed by opacity, so no veil colour is ever laid on the ground */
  function ghost(f, rects, w, h, src, pos) {
    var wrap = document.createElement("div"), im = document.createElement("img");
    var g = rects.map(function (r) { return '<rect x="' + (r.x - 5) + '" y="' + (r.y - 4) + '" width="' + (r.w + 10) + '" height="' + (r.h + 8) + '"/>'; }).join("");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><g filter="url(#b)" fill="#fff">' + g + '</g></svg>';
    var m = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
    wrap.className = "inkghost"; wrap.style.cssText = "position:absolute;left:0;top:0;width:" + w + "px;height:" + h + "px;pointer-events:none;-webkit-mask-image:" + m + ";mask-image:" + m + ";-webkit-mask-size:" + w + "px " + h + "px;mask-size:" + w + "px " + h + "px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat";
    im.src = src; im.alt = ""; im.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;object-position:" + pos;
    wrap.appendChild(im); f.el.appendChild(wrap); return wrap;
  }
  var DG = K.data("d_digits").pair;
  var tSaw = at("saw", 0.2), tOnly = at("only", 8.58), tPass = at("passing", 12.9), tNot = at("notation", 17.89), tAside = at("aside", 21.68), tNeed = at("needone", 25.65);
  var tNear = at("nearend", 27.89), tHigh = at("high", 33.22), tIll = at("ill", 35.5);
  var IMG = "assets/img/";

  /* ============ 10A: the paper ============ */
  var s1 = K.scene("paper");
  K.show(tl, 0, s1, { dur: 0.001 });
  var slBerlin = K.slip(s1, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760 });
  slBerlin["in"](tl, tSaw, { dur: 0.4 });
  var red = K.line(s1, { x1: 1640, y1: 590, x2: 1640, y2: 850, width: 3, color: "red" });   /* beside the sentence */
  var tDraft = 2.3;                                   /* the draft leaf is whole for about 2 s */
  if (VERSION.paper === "A") {
    /* beat 2: p. 671 laid flat from 0.6 s after the slip; one slow push 1.00 to 1.05 */
    var f671 = K.archive(s1, { x: 680, y: 40, w: 1120, h: 1000, rot: 0, src: IMG + "riemann_1859_p671.jpg", alt: "Monatsberichte 1859, p. 671", pos: "50% 14.1%", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 }); inkPage(f671); f671.el.style.clipPath = "inset(0px 0px 0px 72px)";   /* the specks left of the text are cropped; top and foot crops both fall in gaps between lines (blank above the heading; between two text lines at the foot) */
    f671["in"](tl, tSaw + 0.6, { dur: 0.9 });
    f671.push(tl, tSaw + 1.5, { to: 1.05, dur: tPass - tSaw - 1.5 });
    /* the top scan rule is cropped (pos 7%); the page runs on past the foot of the frame, so no page edge cuts a text line (10-1) */
    f671.out(tl, tPass, { dur: 0.4 });
    /* beat 3: Riemann's draft leaf (fol. 19r) whole for about 2 s, no line singled out, then the print with its mask */
    var f19 = K.archive(s1, { x: 668, y: 40, w: 638, h: 1000, src: IMG + "riemann_ms3_f19r.jpg", alt: "Riemann, draft, fol. 19r", srcW: 1531, srcH: 2400 });
    f19.el.style.overflow = "hidden"; f19.img.style.transform = "scale(1.05)";      /* crop to the leaf edge, no scanner border (10-2) */
    var slDraft = K.slip(s1, { text: "RIEMANN · DRAFT · 1859", x: 150, y: 760 });
    slBerlin.out(tl, tPass, { dur: 0.3 });
    slDraft["in"](tl, tPass + 0.2, { dur: 0.4 });
    f19["in"](tl, tPass + 0.2, { dur: 0.7 });
    f19.out(tl, tPass + tDraft, { dur: 0.4 });
    slDraft.out(tl, tPass + tDraft, { dur: 0.3 });
    var tPrint = tPass + tDraft + 0.2;
    var slBerlin2 = K.slip(s1, { text: "RIEMANN · BERLIN · 1859", x: 150, y: 760 });
    slBerlin2["in"](tl, tPrint, { dur: 0.4 });
    /* p. 674: box 960 wide at x 600, full height; the top crop falls between two text lines and the page runs to the foot (the sentence cannot sit higher without enlarging the 1280 px scan) */
    var P = { x: 672, y: 40, w: 960, h: 920, src: IMG + "riemann_1859_p674.jpg", alt: "Monatsberichte 1859, p. 674", pos: "50% -480px", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 };
    var f674 = inkPage(K.archive(s1, P));
    f674.el.style.clipPath = "inset(0px 34px 0px 0px)";                           /* a few px off the right edge remove the scan rule (10-4) */
    s1.el.appendChild(slBerlin2.el);                                              /* the slip lies over the page margin, never under the page */
    f674["in"](tl, tPrint, { dur: 0.7 });
    var winA = [{ x: 680, y: 672, w: 255, h: 36 }, { x: 205, y: 708, w: 450, h: 36 }];    /* the sentence over two lines */
    var winB = [{ x: 395, y: 766, w: 540, h: 34 }];                                          /* the phrase in the same paragraph */
    var gA = ghost(f674, winA, P.w, P.h, P.src, P.pos), gB = ghost(f674, winB, P.w, P.h, P.src, P.pos);
    tl.set(gB, { opacity: 0 }, 0);
    ft(tl, f674.img, { opacity: 1 }, { opacity: 0.3, duration: 0.8, ease: "power1.inOut" }, tPrint + 0.05);   /* the rest of the page steps back; the windows stay at full strength */
    ft(tl, gA, { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, tAside);
    ft(tl, gB, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, tAside);
    ft(tl, gB, { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, tNeed);   /* the windows close; the whole page rests at the dim */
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
    var f679 = K.archive(sC, { x: 645, y: 40, w: 1120, h: 1000, src: IMG + "riemann_1859_p679.jpg", alt: "Monatsberichte 1859, p. 679", pos: "50% 100%", blend: "multiply", flat: true, srcW: 1280, srcH: 1904 }); inkPage(f679);
    f679.el.style.clipPath = "inset(0px 22px 40px 40px)";                           /* the scan rule at the right edge and the footer marks are cropped */
    f679["in"](tl, tNear, { dur: 0.001 });                                          /* in place on the cut, no bare frame (10-5) */
    f679.push(tl, tNear + 0.5, { to: 1.04, dur: tCut - tNear - 0.5 });
    sl59["in"](tl, tNear, { dur: 0.3 });
    f679.out(tl, tCut, { dur: 0.001 }); sl59.out(tl, tCut, { dur: 0.001 });
  }
  K.cam.set(tl, tCut - 0.002, { x: 960, y: 480, zoom: 1.08 });
  var tPair = VERSION.paper === "A" ? tCut : tNear;
  var pr = K.digitPair(sC, { count: DG.count, guess: DG.guess, shared: DG.shared });
  pr["in"](tl, tPair, { dur: 0.001 });                                             /* hard cut (10-7) */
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
    var fp = K.archive(sE, { x: 722, y: 150, w: 476, h: 520, rot: 0, src: IMG + "riemann_portrait_1863.jpg", alt: "Bernhard Riemann, 1863", flat: true, srcW: 903, srcH: 986 }); inkPage(fp);
    fp["in"](tl, tIll, { dur: 0.8 });
    var sl66 = K.slip(sE, { text: "RIEMANN · 1866", x: 960, y: 780, size: 48 });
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
