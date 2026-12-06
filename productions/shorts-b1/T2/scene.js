/* T2 - the headline seen once. Cut paper on cobalt. */
(function () {
  var at = K.at, C = window.Cut;
  var COB = "#2747A8", CREAM = "#F4EBD3", CREAM2 = "#EBDDB8", INK = "#17181C", GREY = "#8F9391", MAR = "#F2B134", RED = "#D8352A", TEAL = "#2FA39A", NAVY = "#0B1B55";
  var tl = K.begin({ ground: "doodle", drift: 0, vars: { "--doodle-bg": COB } });
  var S = K.scene("main", { shown: true });

  /* paper grain over everything (static, seeded filter from the kit) */
  var gsv = K.sv("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920" }, K.fixedEl);
  gsv.style.position = "absolute"; gsv.style.left = "0"; gsv.style.top = "0"; gsv.setAttribute("data-layout-ignore", "");
  K.sv("rect", { x: 0, y: 0, width: 1080, height: 1920, filter: "url(#k-grain)", opacity: 0.2, style: "mix-blend-mode:multiply" }, gsv);

  /* ---------- helpers ---------- */
  function lite(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function m(c) { return Math.round(c + (255 - c) * 0.4); } return "rgb(" + m(r) + "," + m(g) + "," + m(b) + ")"; }
  function R(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function svgOf(hd, w, h) { return K.sv("svg", { width: w, height: h, viewBox: "0 0 " + w + " " + h, "class": "t2-svg" }, hd.el || hd); }
  /* a cut-paper piece: scissor-wander edge, 2 px lighter rim, flat 6 px offset shadow, no blur */
  function piece(parent, d, fill, o) {
    o = o || {}; var sh = o.sh == null ? 6 : o.sh, g = K.sv("g", {}, parent);
    if (sh) K.sv("path", { d: d, fill: NAVY, "fill-opacity": 0.55, transform: "translate(" + sh + " " + sh + ")" }, g);
    K.sv("path", { d: d, fill: fill, stroke: lite(fill), "stroke-width": 2, "stroke-linejoin": "miter" }, g);
    return g;
  }
  function poly(pts, seed, j) { return C.cutPoly(pts, { seed: seed, j: j || 2.6, seg: 70, wander: 3 }); }
  function printed(parent, d, fill) { K.sv("path", { d: d, fill: fill }, parent); }
  function el(x) { return x.el || x; }
  function show(t, hd) { tl.set(el(hd), { opacity: 1 }, t); }
  function hide(t, hd) { tl.set(el(hd), { opacity: 0 }, t); }
  function pop(t, hd, dur) { K.ft(tl, el(hd), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: dur || 0.32, ease: "back.out(2.4)" }, t); }
  /* cut-paper label slip: cream paper, black Cut lettering */
  function slip(parent, text, x, y, w, h, size, seed, rot) {
    var hd = K.obj(parent, "t2-slip", { x: x, y: y, w: w, h: h, rot: rot || 0 });
    piece(svgOf(hd, w, h), poly(R(0, 0, w, h), seed, 2), CREAM);
    var t = K.mk("div", "t2-slipt", hd.el, text); t.style.width = w + "px"; t.style.height = h + "px"; t.style.fontSize = size + "px";
    return hd;
  }

  /* big cut letters: cream on cobalt, flat hard shadow, each word slightly turned, each letter slightly off the line */
  function bigText(text, o) {
    var hd = K.obj(S, "t2-text", { x: 60, y: o.y, w: 870 }), e = hd.el, r = K.rng(o.seed || 3), words = [];
    e.style.fontSize = o.size + "px"; e.style.pointerEvents = "none";
    text.split("\n").forEach(function (line) {
      var row = K.mk("div", "t2-row", e);
      line.split(" ").forEach(function (w) {
        var wd = K.mk("div", "t2-word", row);
        [].forEach.call(w, function (ch) { var s = K.mk("span", "t2-ch", wd, ch); s.style.transform = "translateY(" + ((r() - 0.5) * 8).toFixed(1) + "px) rotate(" + ((r() - 0.5) * 5).toFixed(1) + "deg)"; });
        gsap.set(wd, { rotation: (r() - 0.5) * 5 });
        if (o.hidden) gsap.set(wd, { opacity: 0 });
        words.push(wd);
      });
    });
    hd.words = words;
    return hd;
  }
  function showWords(t, hd, stagger) {
    tl.set(hd.el, { opacity: 1 }, t);
    K.ft(tl, hd.words, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)", stagger: stagger == null ? 0.09 : stagger }, t);
  }

  function dot(parent, x, y, d, n, seed) {
    var hd = K.obj(parent, "t2-dot", { x: x - d / 2, y: y - d / 2, w: d, h: d }), sv = svgOf(hd, d, d);
    piece(sv, C.cutEllipse(d / 2, d / 2, d / 2 - 6, d / 2 - 6, { seed: seed, k: 0.06 }), TEAL);
    if (n) { var t = K.mk("div", "t2-dn", hd.el, n); t.style.fontSize = (d > 90 ? 54 : d > 70 ? 46 : 40) + "px"; }
    return hd;
  }

  /* generic headline card: grey block + three black strips; the red FALSE tag is part of the card, same cut tag and same corner on every card */
  function makeCard(x, y, w, h, o) {
    var hd = K.obj(S, "t2-card", { x: x, y: y, w: w, h: h, rot: o.rot || 0 }), sv = svgOf(hd, w, h), sd = o.seed || 1;
    piece(sv, poly(R(0, 0, w, h), sd), CREAM);
    var pad = w * 0.045, bh = h * 0.44, sh = h * 0.085, gap = h * 0.04;
    piece(sv, poly(R(pad, pad, w - 2 * pad, bh), sd + 1), GREY, { sh: 4 });
    var y0 = pad + bh + gap * 1.3, fr = [0.88, 0.74, 0.5];
    for (var i = 0; i < 3; i++) piece(sv, poly(R(pad, y0 + i * (sh + gap), (w - 2 * pad) * fr[i], sh), sd + 2 + i, 1.6), INK, { sh: 4 });
    var tw = o.tagW, th = o.tagH, tg = K.mk("div", "t2-tag", hd.el);
    tg.style.left = (w - tw - 4) + "px"; tg.style.top = (-th * 0.42) + "px"; tg.style.width = tw + "px"; tg.style.height = th + "px";
    var tsv = svgOf(tg, tw, th); piece(tsv, poly(R(0, 0, tw, th), 40, 1.8), RED);
    piece(tsv, C.cutEllipse(th * 0.3, th / 2, th * 0.11, th * 0.11, { seed: 5 }), "#3A3A42", { sh: 2 });
    var tt = K.mk("div", "t2-tagt", tg, "FALSE"); tt.style.width = tw + "px"; tt.style.height = th + "px"; tt.style.left = "0"; tt.style.top = "0"; tt.style.fontSize = o.tagFont + "px";
    gsap.set(tg, { rotation: 6 });
    return hd;
  }

  function arrow(parent, tipX, seed) {
    var hd = K.obj(parent, "t2-arrow", { x: tipX - 35, y: 1050, w: 70, h: 200 }), sv = svgOf(hd, 70, 200);
    piece(sv, poly([[20, 0], [50, 0], [50, 112], [68, 112], [35, 196], [2, 112], [20, 112]], seed, 1.4), MAR, { sh: 5 });
    return hd;
  }

  /* ===== cues ===== */
  var tB2 = at("b2", 2.2), tB2b = at("b2b", 3.18), tB3 = at("b3", 4.03), tB3e = at("b3e", 5.63) + 0.34, tB5 = at("b5", 6.92), tB6h = at("b6h", 12.2), tB6s = at("b6s", 12.9),
      tB5y = at("b5y", 8.1), tB5l = at("b5l", 8.75), tB6 = at("b6", 9.6), tB6w = at("b6w", 13.58),
      tB7 = at("b7", 15.23), tB8 = at("b8", 17.68), tB9 = at("b9", 19.57), tB9a = at("b9a", 20.77), tB9b = at("b9b", 21.77), tB9c = at("b9c", 21.97), tB10 = at("b10", 22.82);
  at("b1", 0.35);

  /* ===== beat 1: the cover (everything in place on frame 0) ===== */
  var h1 = bigText("SEEN IT\nONCE.", { y: 250, size: 190, seed: 11 }); h1.el.style.opacity = "1";
  var cardA = makeCard(150, 740, 760, 540, { seed: 21, rot: -1.2, tagW: 250, tagH: 96, tagFont: 62 });
  cardA.el.style.opacity = "1";
  var d1 = dot(cardA, 14, 12, 100, "1", 3); d1.el.style.opacity = "1";
  var d2 = dot(cardA, 14, 12, 100, "2", 4); gsap.set(d2.el, { x: 110 });
  K.ft(tl, cardA.el, { scale: 1.05, y: -10 }, { scale: 1, y: 0, duration: 0.1, ease: "power2.in" }, 0);

  /* calendar, big: sheets 0 (top) to 7 (the base that stays); seven are torn */
  var CW = 520, CH = 570;
  var cal = K.obj(S, "t2-cal", { x: 280, y: 640, w: CW, h: CH });
  piece(svgOf(cal, CW, CH), poly(R(-14, -26, CW + 28, CH + 40), 70, 2), "#2B2D3A");
  var sheets = [];
  for (var i = 7; i >= 0; i--) {
    var sh = K.obj(cal, "t2-sheet", { x: 0, y: 0, w: CW, h: CH, show: true }), ssv = svgOf(sh, CW, CH), rr = K.rng(100 + i);
    piece(ssv, poly(R(0, 0, CW, CH), 80 + i, 2.4), CREAM, { sh: i === 7 ? 6 : 0 });
    piece(ssv, poly(R(0, 0, CW, 120), 90 + i, 2), MAR, { sh: 0 });
    piece(ssv, C.cutEllipse(140, 20, 18, 18, { seed: 3 + i }), "#2B2D3A", { sh: 0 });
    piece(ssv, C.cutEllipse(380, 20, 18, 18, { seed: 9 + i }), "#2B2D3A", { sh: 0 });
    for (var cI = 0; cI < 4; cI++) for (var rI = 0; rI < 3; rI++) if (rr() > 0.18) printed(ssv, "M" + (46 + cI * 112) + "," + (170 + rI * 114) + "h72v72h-72z", INK);
    sheets[i] = sh;
  }
  var TORN = 7;

  /* ===== beat 2: a week later (headline y 270-410; calendar and flying sheets stay below y 600) ===== */
  hide(tB2, h1);
  var h2 = bigText("1 WEEK LATER", { y: 270, size: 130, seed: 12, hidden: true }); showWords(tB2, h2, 0.1);
  K.ft(tl, cardA.el, { x: 0, rotation: -1.2 }, { x: -1000, rotation: -10, duration: 0.3, ease: "power2.in" }, tB2);
  K.ft(tl, cal.el, { opacity: 0, scale: 0.4, rotation: 6 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.28, ease: "back.out(1.6)" }, tB2);
  var tearStart = tB2 + 0.3, step = Math.min(0.08, Math.max(0.04, (tB2b - tearStart - 0.4) / 7));
  for (var k = 0; k < TORN; k++) {
    var dir = k % 2 ? -1 : 1, t0 = tearStart + k * step;
    K.ft(tl, sheets[k].el, { x: 0, y: 0, rotation: 0 }, { x: dir * (720 + (k % 3) * 80), y: (k % 3 - 1) * 80, rotation: dir * (22 + k * 6), duration: 0.34, ease: "power2.in" }, t0);
    tl.set(sheets[k].el, { opacity: 0 }, t0 + 0.34);
  }
  K.ft(tl, cal.el, { y: 0 }, { y: 900, duration: 0.25, ease: "power2.in" }, tB2b - 0.1);
  tl.set(cal.el, { opacity: 0 }, tB2b + 0.15);
  K.ft(tl, cardA.el, { x: -1000, y: -250, rotation: -10 }, { x: 0, y: -250, rotation: -1.2, duration: 0.32, ease: "power3.out" }, tB2b);
  pop(tB2b + 0.28, d2);

  /* ===== beat 3: the scale (headline 260-380, card y 490-1010, strip y 1250-1380) ===== */
  hide(tB3, h2);
  var h3 = bigText("MORE ACCURATE?", { y: 262, size: 112, seed: 13, hidden: true }); showWords(tB3, h3, 0.1);
  var sg = K.obj(S, "t2-sg", { x: 0, y: 0, w: 1080, h: 1920 }); sg.el.style.pointerEvents = "none";
  piece(svgOf(sg, 1080, 1920), poly(R(120, 1250, 780, 150), 31, 2.8), CREAM2);
  var tks = svgOf(sg, 1080, 1920);
  for (var tI = 5; tI <= 8; tI++) printed(tks, "M" + (120 + tI * 65 - 5) + ",1285h10v80h-10z", INK);
  var labL = slip(sg, "not accurate", 140, 1292, 270, 66, 50, 71, -1.5); labL.el.style.opacity = "1";
  var labR = slip(sg, "accurate", 660, 1292, 230, 66, 50, 72, 1.5); labR.el.style.opacity = "1";
  var arrA = arrow(sg, 170, 41); arrA.el.style.opacity = "1";
  var arrB = arrow(sg, 170, 42);
  var dotA = dot(arrA, 35, 40, 46, null, 8);
  K.ft(tl, sg.el, { y: 330, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, tB3);
  var schem = slip(S, "schematic, not study data", 430, 1130, 470, 64, 42, 73, 1);

  /* beat 4: HOLD, the arrow trembles (2 px), nothing else moves */
  var hold = Math.max(0.2, tB5 - tB3e), n = Math.max(2, Math.round(hold / 0.06 / 2) * 2);
  K.ft(tl, arrA.el, { x: -2 }, { x: 2, duration: hold / n, repeat: n - 1, yoyo: true, ease: "none" }, tB3e);
  tl.set(arrA.el, { x: 0 }, tB3e + hold);

  /* ===== beat 5: yes, a little ===== */
  hide(tB5y, h3);
  var h5 = bigText("YES. A LITTLE.", { y: 262, size: 128, seed: 14, hidden: true });
  tl.set(h5.el, { opacity: 1 }, tB5y);
  K.ft(tl, h5.words[0], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, tB5y);
  K.ft(tl, [h5.words[1], h5.words[2]], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)", stagger: 0.08 }, tB5l);
  K.ft(tl, arrA.el, { x: 0 }, { x: 55, duration: 0.3, ease: "power2.out" }, tB5y + 0.01);
  gsap.set(dotA.el, { opacity: 0 });
  pop(tB5y + 0.25, dotA);
  show(tB5y, schem); schem.el.style.zIndex = 5;

  /* ===== beat 6: two cards, identical FALSE tag, only the dot differs ===== */
  hide(tB6, h5); hide(tB6, cardA);
  var nameCard = slip(S, "Pennycook, Cannon & Rand, 2018", 160, 380, 640, 76, 46, 51, -0.8);
  var TG = { tagW: 180, tagH: 78, tagFont: 52 };
  var cS = makeCard(70, 500, 400, 400, { seed: 25, rot: -2, tagW: TG.tagW, tagH: TG.tagH, tagFont: TG.tagFont });
  var cN = makeCard(515, 500, 400, 400, { seed: 25, rot: 1.5, tagW: TG.tagW, tagH: TG.tagH, tagFont: TG.tagFont });
  var dS = dot(cS, 14, 12, 84, "1", 6);
  var labS = slip(S, "seen once", 120, 935, 240, 68, 50, 74, -2), labN = slip(S, "new", 650, 935, 150, 68, 50, 75, 1.5);
  var wk = K.obj(S, "t2-wk", { x: 390, y: 640, w: 220, h: 190, rot: -4 });
  var wsv = svgOf(wk, 220, 190);
  piece(wsv, poly(R(0, 0, 220, 190), 52, 2.2), CREAM); piece(wsv, poly(R(0, 0, 220, 64), 53, 1.8), MAR, { sh: 0 });
  var wt = K.mk("div", "t2-slipt", wk.el, "1 week"); wt.style.left = "0"; wt.style.top = "72px"; wt.style.width = "220px"; wt.style.height = "100px"; wt.style.fontSize = "56px";
  K.ft(tl, nameCard.el, { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" }, tB6);
  K.ft(tl, cS.el, { opacity: 0, scale: 1.18, rotation: -8 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.2, ease: "power2.in" }, tB6 + 0.15);
  K.ft(tl, cN.el, { opacity: 0, scale: 1.18, rotation: 8 }, { opacity: 1, scale: 1, rotation: 1.5, duration: 0.2, ease: "power2.in" }, tB6h);
  show(tB6 + 0.15, dS); show(tB6 + 0.15, labS); show(tB6h, labN);
  K.ft(tl, arrB.el, { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" }, tB6h + 0.3);
  K.ft(tl, [arrA.el], { scale: 1 }, { scale: 1.12, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, tB6s);
  K.ft(tl, wk.el, { opacity: 0, scale: 1.4, rotation: -14 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.25, ease: "power2.in" }, tB6w);

  /* ===== beat 7: still rated low (thick bracket under the left third) ===== */
  hide(tB7, wk);
  var h7 = bigText("STILL RATED LOW", { y: 240, size: 108, seed: 15, hidden: true }); showWords(tB7, h7, 0.1);
  var br = K.obj(sg, "t2-br", { x: 0, y: 0, w: 1080, h: 1920 }), brs = svgOf(br, 1080, 1920);
  piece(brs, poly(R(120, 1450, 260, 34), 55, 1.6), MAR, { sh: 6 });
  piece(brs, poly(R(120, 1412, 36, 72), 56, 1.4), MAR, { sh: 6 });
  piece(brs, poly(R(344, 1412, 36, 72), 57, 1.4), MAR, { sh: 6 });
  K.ft(tl, br.el, { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.28, ease: "bounce.out" }, tB7 + 0.35);

  /* ===== beat 8: close-up built at size (same positions: new tip 6.4% and seen-once tip 13.5% of the scale from its left end) ===== */
  hide(tB8, h7);
  var h8 = bigText("SMALL MOVE", { y: 250, size: 140, seed: 16, hidden: true }); showWords(tB8, h8, 0.12);
  [cS, cN, nameCard, labS, labN, sg].forEach(function (o) { hide(tB8, o); });
  var cg = K.obj(S, "t2-cg", { x: 0, y: 0, w: 1080, h: 1920 }); cg.el.style.pointerEvents = "none";
  var cgs = svgOf(cg, 1080, 1920);
  piece(cgs, poly(R(114, 1020, 1100, 715), 81, 3), CREAM2);
  [293, 651, 1009].forEach(function (x) { printed(cgs, "M" + (x - 28) + ",1300h56v320h-56z", INK); });
  piece(cgs, poly(R(389, 1075, 302, 150), 82, 2), MAR, { sh: 6 });
  for (var rk = 0; rk <= 8; rk++) printed(cgs, "M" + (400 + rk * 33.5) + ",1075h12v" + (rk % 2 ? 60 : 95) + "h-12z", INK);
  function bigArrow(tip, seed, dotted) {
    var a = K.obj(cg, "t2-arrowc", { x: tip - 140, y: 540, w: 280, h: 480 }), sv = svgOf(a, 280, 480);
    piece(sv, poly([[80, 0], [200, 0], [200, 150], [277, 150], [140, 480], [3, 150], [80, 150]], seed, 3), MAR, { sh: 8 });
    if (dotted) { var dd = K.obj(a, "t2-dotc", { x: 140 - 65, y: 40, w: 130, h: 130 }); piece(svgOf(dd, 130, 130), C.cutEllipse(65, 65, 59, 59, { seed: 6, k: 0.06 }), TEAL, { sh: 8 }); dd.el.style.opacity = "1"; }
    a.el.style.opacity = "1"; return a;
  }
  bigArrow(389, 83, false); bigArrow(691, 84, true);
  gsap.set(cg.el, { transformOrigin: "540px 1100px" });
  K.ft(tl, cg.el, { opacity: 0 }, { opacity: 1, duration: 0.01 }, tB8);
  K.ft(tl, cg.el, { scale: 1 }, { scale: 1.14, duration: Math.max(1, tB9 - tB8 - 0.2), ease: "power1.inOut" }, tB8 + 0.01);
  tl.set(schem.el, { x: -130, y: 290 }, tB8);

  /* ===== beat 9: the term, large card below ===== */
  hide(tB9, h8); hide(tB9, cg); hide(tB9, schem);
  var h9 = bigText("THE ILLUSORY\nTRUTH\nEFFECT", { y: 240, size: 150, seed: 17, hidden: true });
  tl.set(h9.el, { opacity: 1 }, tB9a);
  K.ft(tl, [h9.words[0], h9.words[1]], { opacity: 0, scale: 0.4, y: -90 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(2.2)", stagger: 0.12 }, tB9a);
  K.ft(tl, h9.words[2], { opacity: 0, scale: 0.4, y: -90 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(2.2)" }, tB9b);
  K.ft(tl, h9.words[3], { opacity: 0, scale: 0.4, y: -90 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(2.2)" }, tB9c);
  var cC = makeCard(170, 800, 720, 500, { seed: 27, rot: 1, tagW: 240, tagH: 92, tagFont: 60 });
  var e1 = dot(cC, 14, 12, 96, "1", 7), e2 = dot(cC, 14, 12, 96, "2", 8);
  e1.el.style.opacity = "1"; e2.el.style.opacity = "1"; gsap.set(e2.el, { x: 106 });
  K.ft(tl, cC.el, { opacity: 0, scale: 0.4, y: 120 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.8)" }, tB9 + 0.9);

  /* ===== beat 10: pointer slip ===== */
  var ptr = slip(S, "Full story: one tap below", 110, 1395, 820, 92, 60, 59, 0);
  K.ft(tl, ptr.el, { opacity: 0, y: 130 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, tB10);

  K.end();
})();
