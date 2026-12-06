/* M2 - big news against an ordinary moment. Split poster: red paper above, cream paper below, a hand-torn seam between (drawn paths with fibres, no filter).
   Timing: every beat from cues.json via K.at. No Math.random, no Date, no timers. */
(function () {
  var at = K.at, ft = K.ft, mk = K.mk, sv = K.sv;
  var RED = "#D9442B", CREAM = "#F2EADB", INK = "#161514", CORE = "#F7E6D8";
  var tl = K.begin({ ground: "poster", vars: { "--poster-bg": INK } });   /* the black ground shows only inside the rift */
  var sc = K.scene("m2", { shown: true });

  /* ---------- cues ---------- */
  var tHuge = at("huge", 1.17), tOrd = at("ord", 2.76), tWhich = at("which", 4.18), tFend = at("fend", 5.82), tDay = at("day", 6.52);
  var tStud = at("students", 8.34), tAgain = at("again", 10.37), tDrift = at("drift", 12.92), tSame = at("same", 15.39), tOnly = at("only", 16.45);
  var tAcc = at("acc", 19.33), tClear = at("clear", 21.26), tQ1 = at("q1", 22.67), tQ2 = at("q2", 24.09), tPtr = at("ptr", 25.52);

  /* ---------- the torn seam: seeded irregular edge, two interlocking sheets ---------- */
  var nA = Rough.noise(Rough.rng(5), 4), nB = Rough.noise(Rough.rng(6), 13), nW = Rough.noise(Rough.rng(8), 9);
  function base(x) { var t = (x + 40) / 1160; return 900 + 30 * nA(t) + 10 * nB(t); }
  function edge(seed, off) {
    var r = Rough.rng(seed), pts = [], x = -40;
    while (x <= 1120) {
      var j = (r() - 0.5) * 9;
      if (r() < 0.13) j += (r() < 0.5 ? -1 : 1) * (10 + r() * 13);
      pts.push([x, base(x) + off + j]);
      x += 5 + r() * 9;
    }
    return pts;
  }
  function d(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }
  function rimPts(pts, dir, seed) {
    var r = Rough.rng(seed);
    return pts.map(function (p) { var t = (p[0] + 40) / 1160; return [p[0] + (r() - 0.5) * 3, p[1] + dir * (9 + 9 * (nW(t) + 1) / 2 + r() * 6)]; });
  }
  function fibres(pts, dir, color, n, seed, parent, op) {
    var r = Rough.rng(seed), i;
    for (i = 0; i < n; i++) {
      var p = pts[Math.floor(r() * pts.length)], a = (r() - 0.5) * 1.8, len = 7 + r() * 20;
      var ex = p[0] + len * Math.sin(a), ey = p[1] + dir * len * Math.cos(a);
      var cx = (p[0] + ex) / 2 + (r() - 0.5) * 7, cy = (p[1] + ey) / 2 + (r() - 0.5) * 5;
      sv("path", { d: "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1), fill: "none", stroke: color, "stroke-width": (1.1 + r() * 1.9).toFixed(1), "stroke-linecap": "round", opacity: ((op || 0.9) * (0.55 + r() * 0.45)).toFixed(2) }, parent);
    }
  }
  var GAP = 56, SLIDE = 25;                                   /* the rift is 56 px; the halves each slide 25 px to leave a 6 px seam */
  var rP = edge(41, -GAP / 2), qP = edge(77, GAP / 2);
  var rRim = rimPts(rP, 1, 3), qRim = rimPts(qP, -1, 4);

  function overlay(svg, clipId, x, y, w, h) {
    var g = sv("g", { "clip-path": "url(#" + clipId + ")" }, svg);
    sv("rect", { x: x, y: y, width: w, height: h, filter: "url(#k-grain)", opacity: 0.17, style: "mix-blend-mode:multiply" }, g);
    sv("rect", { x: x, y: y, width: w, height: h, filter: "url(#k-fibre)", opacity: 0.1, style: "mix-blend-mode:multiply" }, g);
  }

  /* cream half (behind) */
  var cream = K.obj(sc, "m2-half", { x: 0, y: 0, w: 1080, h: 1920, show: true });
  var cs = sv("svg", { width: 1080, height: 1500, viewBox: "0 700 1080 1500" }, cream.el);
  cs.style.cssText = "position:absolute;left:0;top:700px;overflow:visible"; cs.setAttribute("data-layout-ignore", "");
  var cdef = sv("defs", {}, cs), cclip = sv("clipPath", { id: "m2-cclip" }, cdef);
  var cd = d(qP) + " L1120 2100 L-40 2100 Z";
  sv("path", { d: cd }, cclip);
  sv("path", { d: cd, fill: CREAM }, cs);
  sv("path", { d: d(qP) + " L" + qRim.slice().reverse().map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z", fill: "#FFFBF1" }, cs);
  overlay(cs, "m2-cclip", -40, 700, 1160, 1500);
  fibres(qP, -1, "#FFFBF1", 150, 21, cs, 0.95);
  fibres(qP, -1, "#CDBE9F", 70, 22, cs, 0.5);
  sv("path", { d: d(qP), fill: "none", stroke: "#BDAE90", "stroke-width": 2, opacity: 0.55, "stroke-linejoin": "round" }, cs);

  /* red half (in front) */
  var red = K.obj(sc, "m2-half", { x: 0, y: 0, w: 1080, h: 1100, show: true });
  var rs = sv("svg", { width: 1080, height: 1300, viewBox: "0 -200 1080 1300" }, red.el);
  rs.style.cssText = "position:absolute;left:0;top:-200px;overflow:visible"; rs.setAttribute("data-layout-ignore", "");
  var rdef = sv("defs", {}, rs), rclip = sv("clipPath", { id: "m2-rclip" }, rdef);
  var rd = "M-40 -200 L1120 -200 L" + rP.slice().reverse().map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z";
  sv("path", { d: rd }, rclip);
  sv("path", { d: rd, fill: RED }, rs);
  overlay(rs, "m2-rclip", -40, -200, 1160, 1300);
  fibres(rP, -1, "#EE8A74", 90, 31, rs, 0.55);                 /* lighter red fibres lying on the sheet beside the edge */
  sv("path", { d: d(rP) + " L" + rRim.slice().reverse().map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z", fill: CORE }, rs);
  fibres(rRim, 1, CORE, 190, 32, rs, 0.95);
  fibres(rP, 1, "#F4C9BC", 60, 33, rs, 0.8);
  fibres(rRim, 1, "#E5CDB8", 50, 34, rs, 0.6);

  /* ---------- helpers ---------- */
  function txt(parent, text, o) {
    var hd = K.obj(parent, "m2-txt " + (o.cls || ""), { x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot, show: o.show });
    hd.el.textContent = text;
    hd.el.style.fontSize = o.size + "px";
    if (o.color) hd.el.style.color = o.color;
    if (o.align) hd.el.style.textAlign = o.align;
    return hd;
  }
  function wiggle(t, hd, baseRot) {
    var e = hd.el;
    ft(tl, e, { scale: 0.86, rotation: baseRot - 8 }, { scale: 1.07, rotation: baseRot + 5, duration: 0.16, ease: "power2.out" }, t);
    tl.to(e, { scale: 0.97, rotation: baseRot - 3, duration: 0.12, ease: "power1.inOut" }, t + 0.16);
    tl.to(e, { scale: 1, rotation: baseRot, duration: 0.14, ease: "power1.out" }, t + 0.28);
  }
  function zig(d0, x0, x1, y, seed, amp) {
    var r = Rough.rng(seed), pts = [], x = x0, k = 0;
    while (x <= x1) { pts.push([x, y + (k % 2 ? 1 : -1) * (amp * 0.4 + r() * amp)]); x += 15 + r() * 8; k++; }
    return pts;
  }
  /* an index card: 700 x 196 canvas, a cut-paper card with a hard flat shadow, faint rules, unreadable scribble lines, and a picture on the left */
  function card(parent, x, y, rot, seed, kind, fill) {
    var hd = K.doodle.canvas(parent, { x: x, y: y, w: 720, h: 206, rot: rot, show: false });
    var c = hd;
    c.cut([[8, 8], [696, 4], [700, 188], [6, 192]], fill, { seed: seed, edge: INK, edgeW: 4, sx: 8, sy: 10, shadowOp: 0.42, seg: 120, wander: 3, parent: c.fills });
    c.stroke([[30, 52], [676, 48]], { w: 5, color: "#E9A796", smooth: false, seed: seed + 1, wob: 1.2 });
    c.stroke([[30, 98], [676, 94]], { w: 5, color: "#E9A796", smooth: false, seed: seed + 2, wob: 1.2 });
    c.stroke([[30, 144], [676, 140]], { w: 5, color: "#E9A796", smooth: false, seed: seed + 3, wob: 1.2 });
    var i;
    for (i = 0; i < 3; i++) c.stroke(zig(0, 248, i === 2 ? 470 : 650, 52 + i * 46, seed * 3 + i, 8), { w: 7, color: "ink", seed: seed + 10 + i, wob: 0.8, press: 0.1 });
    if (kind === "news") {
      c.stroke([[44, 44], [170, 38], [190, 62], [188, 128], [168, 150], [120, 154], [92, 178], [90, 154], [58, 150], [38, 128], [38, 64]], { w: 9, closed: true, color: "ink", seed: seed + 20 });
      c.letters("!", { x: 112, y: 138, cap: 86, w: 18, seed: seed + 5, color: "ink", jitter: 2 });
    } else {
      c.stroke([[44, 70], [186, 70], [176, 160], [152, 172], [78, 172], [54, 160]], { w: 9, closed: true, color: "ink", seed: seed + 21 });
      c.stroke([[186, 86], [220, 86], [226, 126], [172, 138]], { w: 9, color: "ink", seed: seed + 22 });
      c.stroke([[84, 54], [74, 40], [92, 28], [82, 12]], { w: 7, color: "ink", seed: seed + 23 });
      c.stroke([[130, 54], [120, 40], [138, 28], [128, 12]], { w: 7, color: "ink", seed: seed + 24 });
    }
    return hd;
  }

  /* ================= BEAT 1 and 2: the cover and the hold ================= */
  var redTitle = txt(red, "HOW YOU HEARD\nBIG NEWS", { x: 80, y: 246, w: 800, size: 100, color: CREAM, show: true });
  var redCard2 = card(red, 214, 458, 3.5, 61, "news", "#F4DFC9");
  var redCard = card(red, 96, 462, -2.5, 23, "news", "#FBF4E4");
  var creamTitle = txt(cream, "AN ORDINARY\nMOMENT", { x: 80, y: 1112, w: 800, size: 100, color: INK, show: true });
  var creamCard2 = card(cream, 214, 1306, -3, 67, "cup", "#FFFFFF");
  var creamCard = card(cream, 96, 1310, 2, 29, "cup", "#FFFEF8");
  redCard.el.style.opacity = "1"; creamCard.el.style.opacity = "1";     /* the cover already shows both cards; they wiggle on the words */
  wiggle(tHuge, redCard, -2.5);
  wiggle(tOrd, creamCard, 2);

  /* the badge on the tear (round, black, cut paper) */
  var badge = K.obj(sc, "m2-grp", { x: 350, y: 710, w: 380, h: 380, rot: -4, show: true });
  var bArt = K.doodle.canvas(badge, { x: 0, y: 0, w: 380, h: 380, show: true });
  bArt.cutEllipse(190, 190, 182, 174, INK, { seed: 4, sx: 8, sy: 10, shadowOp: 0.35 });
  var bTxt = K.obj(badge, "m2-txt m2-centre", { x: 0, y: 0, w: 380, h: 380, show: true });
  bTxt.el.textContent = "WHICH\nCHANGES\nFASTER?";
  bTxt.el.style.fontSize = "74px"; bTxt.el.style.color = CREAM; bTxt.el.style.lineHeight = "0.96";
  ft(tl, badge.el, { scale: 1, rotation: -4 }, { scale: 1.1, rotation: -7, duration: 0.14, ease: "power2.out" }, tWhich);
  tl.to(badge.el, { scale: 1, rotation: -4, duration: 0.2, ease: "back.out(2.5)" }, tWhich + 0.14);

  /* the hold: a thick marker ring draws around the badge from the end of "faster" to the start of the next sentence */
  var ring = K.obj(sc, "m2-grp", { x: 0, y: 0, w: 1080, h: 1920, show: true });
  ring.el.style.pointerEvents = "none"; ring.el.setAttribute("data-layout-ignore", "");
  var rsv = K.svgIn(ring.el, 1080, 1920);
  var rp = Rough.wobble(Rough.ellipsePts(540, 900, 224, 214, -Math.PI * 0.64, Math.PI * 2 * 1.045, 6), { seed: 12, wob: 6, fast: 0.5, waves: 4 });
  var ringPath = sv("path", { d: d(rp), fill: "none", stroke: INK, "stroke-width": 22, "stroke-linecap": "round", "stroke-linejoin": "round" }, rsv);
  K.drawable(ringPath);
  K.draw(tl, tFend, ringPath, { dur: Math.max(0.3, tDay - tFend), ease: "none" });

  /* ================= BEAT 3: the slip, the study, the second cards ================= */
  var pop = function (t, hd) { ft(tl, hd.el, { scale: 1 }, { scale: 0, duration: 0.16, ease: "power2.in" }, t); tl.set(hd.el, { opacity: 0 }, t + 0.17); };
  pop(tDay, badge); pop(tDay, ring);
  K.exit(tl, tDay, redTitle, { to: "left", dist: 420, dur: 0.3 });
  K.exit(tl, tDay, creamTitle, { to: "left", dist: 420, dur: 0.3 });
  K.move(tl, tDay + 0.15, redCard, { dy: -130, dur: 0.45 }); K.move(tl, tDay + 0.15, redCard2, { dy: -130, dur: 0.01 });
  K.move(tl, tDay + 0.15, creamCard, { dy: -170, dur: 0.45 }); K.move(tl, tDay + 0.15, creamCard2, { dy: -170, dur: 0.01 });

  var slip = K.obj(sc, "m2-grp", { x: 220, y: 778, w: 640, h: 250, rot: -3 });
  var sArt = K.doodle.canvas(slip, { x: 0, y: 0, w: 640, h: 250, show: true });
  sArt.cut([[10, 10], [620, 6], [624, 226], [8, 232]], "#FFFCF2", { seed: 9, edge: INK, edgeW: 4, sx: 8, sy: 10, shadowOp: 0.45, seg: 130 });
  sArt.cut([[10, 10], [620, 6], [622, 70], [9, 74]], RED, { seed: 10, edge: INK, edgeW: 4, shadowOp: 0, sx: 0, sy: 0, seg: 130 });
  sArt.cutEllipse(316, 40, 15, 15, INK, { seed: 6, shadowOp: 0.5, sx: 4, sy: 5 });
  var sTxt = K.obj(slip, "m2-txt m2-centre", { x: 0, y: 82, w: 630, h: 140, show: true });
  sTxt.el.textContent = "12 September 2001"; sTxt.el.style.fontSize = "72px"; sTxt.el.style.color = INK;
  K.enter(tl, tDay + 0.1, slip, { from: "drop", dur: 0.5 });

  var label = txt(cream, "Duke University, 54 students", { x: 70, y: 1352, w: 820, size: 46, cls: "m2-mk", color: INK });
  label.el.className = "k-obj m2-mk"; label.el.style.textAlign = "center";
  K.enter(tl, tStud, label, { from: "pop", dur: 0.4 });
  var nameCard = K.obj(cream, "m2-grp", { x: 190, y: 1416, w: 700, h: 70, rot: 1.5 });
  var nArt = K.doodle.canvas(nameCard, { x: 0, y: 0, w: 700, h: 70, show: true });
  nArt.cut([[6, 6], [690, 4], [692, 62], [4, 64]], "#FFFEF8", { seed: 13, edge: INK, edgeW: 3, sx: 5, sy: 6, shadowOp: 0.4 });
  var nTxt = K.obj(nameCard, "m2-mk m2-centre", { x: 0, y: 6, w: 700, h: 56, show: true });
  nTxt.el.textContent = "Talarico & Rubin, 2003"; nTxt.el.style.fontSize = "46px"; nTxt.el.style.color = INK; nTxt.el.style.lineHeight = "56px";
  K.enter(tl, tStud + 0.55, nameCard, { from: "drop", dur: 0.4 });

  /* "asked again": a second card slides out from behind each card, scribbled with a different hand */
  [redCard2, creamCard2].forEach(function (c2, i) {
    tl.set(c2.el, { opacity: 1 }, tAgain + i * 0.12);
    K.move(tl, tAgain + i * 0.12, c2, { dx: 120, dur: 0.45, ease: "back.out(1.6)" });
  });

  /* ================= BEAT 4: consistency ================= */
  function shrinkOff(t, hd) {
    var p = hd.pose;
    ft(tl, hd.el, { x: p.x, y: p.y, scale: 1, rotation: p.rot }, { x: p.x - 620, scale: 0.3, duration: 0.5, ease: "power3.in" }, t);
    tl.set(hd.el, { opacity: 0 }, t + 0.5);
  }
  [redCard, redCard2, creamCard, creamCard2].forEach(function (c, i) { shrinkOff(tDrift + i * 0.05, c); });
  K.exit(tl, tDrift, slip, { to: "left", dist: 560, dur: 0.4 });
  K.exit(tl, tDrift, label, { to: "left", dist: 560, dur: 0.4 });
  K.exit(tl, tDrift, nameCard, { to: "left", dist: 560, dur: 0.4 });

  function slabOf(text) {
    var g = K.obj(sc, "m2-grp", { x: 250, y: 838, w: 580, h: 124, rot: -1.5 });
    var a = K.doodle.canvas(g, { x: 0, y: 0, w: 580, h: 124, show: true });
    a.cut([[6, 8], [572, 4], [574, 108], [4, 112]], INK, { seed: 15, edge: INK, edgeW: 2, sx: 7, sy: 9, shadowOp: 0.38, seg: 100 });
    var t = K.obj(g, "m2-txt m2-centre", { x: 0, y: 0, w: 580, h: 116, show: true });
    t.el.textContent = text; t.el.style.fontSize = "76px"; t.el.style.color = CREAM;
    return g;
  }
  var slab1 = slabOf("Consistency"), slab2 = slabOf("Feels accurate");
  K.enter(tl, tDrift + 0.1, slab1, { from: "pop", dur: 0.35 });

  var rc = K.doodle.canvas(red, { x: 0, y: 200, w: 1080, h: 700, show: true });
  var cc = K.doodle.canvas(cream, { x: 0, y: 960, w: 1080, h: 560, show: true });
  var L1r = rc.stroke([[120, 180], [900, 520]], { w: 18, smooth: false, seed: 3, wob: 2.5, color: INK });
  var L1c = cc.stroke([[120, 170], [900, 510]], { w: 18, smooth: false, seed: 4, wob: 2.5, color: INK });
  /* second, thicker lines (they carry no values, no ticks, no time scale) */
  var L2r = rc.stroke([[120, 180], [900, 180]], { w: 26, smooth: false, seed: 5, wob: 2, color: INK });
  var L2c = cc.stroke([[120, 170], [900, 510]], { w: 26, smooth: false, seed: 6, wob: 2, color: INK });
  function ghost(canvas, a, b) { var g = sv("path", { d: "M" + a[0] + " " + a[1] + " L" + b[0] + " " + b[1], fill: "none", stroke: INK, "stroke-width": 6, "stroke-dasharray": "18 14", "stroke-linecap": "round", opacity: 0 }, canvas.svg); return g; }
  var gR = ghost(rc, [120, 180], [900, 520]), gC = ghost(cc, [120, 170], [900, 510]);
  tl.set([L1r, L1c], { opacity: 0 }, tOnly); tl.set([gR, gC], { opacity: 1 }, tOnly);
  var ul = rc.stroke([[560, 236], [885, 230]], { w: 13, smooth: false, seed: 7, wob: 1.5, color: CREAM });
  /* each stroke is wiped on separately through its own clipPath (pen direction, left to right) */
  function wipe(canvas, path, id, x, y, w, h, t, dur) {
    var cp = sv("clipPath", { id: id }, canvas.defs), r = sv("rect", { x: x, y: y, width: 0, height: h }, cp);
    path.setAttribute("clip-path", "url(#" + id + ")");
    ft(tl, r, { attr: { width: 0 } }, { attr: { width: w }, duration: dur, ease: "none" }, t);
  }
  rc.el.style.opacity = "0"; cc.el.style.opacity = "0";
  tl.set(rc.el, { opacity: 1 }, tDrift + 0.12); tl.set(cc.el, { opacity: 1 }, tDrift + 0.12);
  wipe(rc, L1r, "m2-w1", 100, 100, 820, 520, tDrift + 0.12, 1.2);
  wipe(cc, L1c, "m2-w2", 100, 100, 820, 520, tDrift + 0.12, 1.2);
  wipe(rc, L2r, "m2-w3", 100, 100, 820, 520, tOnly + 0.15, 1.0);
  wipe(cc, L2c, "m2-w4", 100, 100, 820, 520, tOnly + 0.15, 1.0);
  wipe(rc, ul, "m2-w5", 500, 150, 420, 160, tAcc, 0.35);

  var redLab = K.obj(red, "m2-mk", { x: 112, y: 284, w: 760 }); redLab.el.textContent = "September 11 memory"; redLab.el.style.fontSize = "48px"; redLab.el.style.color = CREAM;
  var creamLab = K.obj(cream, "m2-mk", { x: 112, y: 1016, w: 760 }); creamLab.el.textContent = "ordinary memory"; creamLab.el.style.fontSize = "48px"; creamLab.el.style.color = INK;
  var tag = K.obj(cream, "m2-mk", { x: 112, y: 1426, w: 520 }); tag.el.textContent = "Direction only"; tag.el.style.fontSize = "42px"; tag.el.style.color = INK;
  var tTagBox = [redLab, creamLab, tag];
  tTagBox.forEach(function (h, i) { ft(tl, h.el, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, tDrift + 0.12 + i * 0.05); h.el.style.transformOrigin = "0% 50%"; });
  /* on "the same rate" both labels pulse together */
  [redLab, creamLab].forEach(function (h) {
    ft(tl, h.el, { scale: 1 }, { scale: 1.14, duration: 0.14, ease: "power2.out" }, tSame);
    tl.to(h.el, { scale: 1, duration: 0.22, ease: "back.out(2)" }, tSame + 0.14);
  });

  /* ================= BEAT 5: feels accurate ================= */
  tl.set(slab1.el, { opacity: 0 }, tOnly);
  K.enter(tl, tOnly, slab2, { from: "pop", dur: 0.35 });

  /* ================= BEAT 6: the question ================= */
  var fadeSet = [rc.el, cc.el, redLab.el, creamLab.el, tag.el, slab2.el];
  fadeSet.forEach(function (e) { ft(tl, e, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power1.in" }, tClear); });
  K.move(tl, tClear + 0.1, red, { dy: SLIDE, dur: 0.6, ease: "power3.inOut" });
  K.move(tl, tClear + 0.1, cream, { dy: -SLIDE, dur: 0.6, ease: "power3.inOut" });
  var q1 = txt(red, "MORE\nACCURATE?", { x: 80, y: 488, w: 800, size: 168, color: CREAM });
  var endCard = card(red, 96, 252, -3, 83, "news", "#FBF4E4");
  K.enter(tl, tClear + 0.55, endCard, { from: "pop", dur: 0.4 });
  var q2 = txt(cream, "OR JUST FEELS\nTHAT WAY?", { x: 80, y: 1004, w: 800, size: 128, color: INK });
  var ptr = K.obj(cream, "m2-mk", { x: 70, y: 1335, w: 820 }); ptr.el.style.textAlign = "center"; ptr.el.textContent = "Full memory video:\nlinked below"; ptr.el.style.fontSize = "54px"; ptr.el.style.color = INK;
  K.enter(tl, tClear + 0.65, q1, { from: "pop", dur: 0.4 });
  K.enter(tl, Math.max(tQ2, tClear + 0.8), q2, { from: "pop", dur: 0.4 });
  K.enter(tl, tPtr, ptr, { from: "pop", dur: 0.3 });

  K.end();
})();
