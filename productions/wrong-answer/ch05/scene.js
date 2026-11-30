/* ch05 - P13 to P14 "Two kinds of influence; a separate study". Storyboard v2, Part 2, ch05 beats 1 to 17.
   5A warm ground flow diagram, 5B desk ground study sheet with two panes, 5C the silent tableau (the final 4A picture, frozen).
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the provisional times (timing/ch05_words.txt).
   Drift is off for the whole chapter: the 4A tableau holds the line card as a ghost at scale 0.8 and is frozen. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var CREAM = "#f1e9d6";

  var s1 = K.scene("a"), s2 = K.scene("b"), s3 = K.scene("c");
  K.show(tl, 0, s1, { dur: 0.1 });

  function ft(a, b, c, d, e) { return K.ft(a, b, c, d, e); }
  function ctrl(a, b, bend) { var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1; return [(a[0] + b[0]) / 2 - dy / len * bend, (a[1] + b[1]) / 2 + dx / len * bend]; }
  function quad(p0, c, p1, u) { var a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]; }
  function f1(n) { return Math.round(n * 10) / 10; }
  /* the path strings of K.arrow (line and head) for given ends, so the arrow can be shortened by an attr tween with the same structure */
  function arrowD(a, b, bend) {
    var c = ctrl(a, b, bend), ang = Math.atan2(b[1] - c[1], b[0] - c[0]), hl = 26;
    return { line: "M" + f1(a[0]) + " " + f1(a[1]) + " Q" + f1(c[0]) + " " + f1(c[1]) + " " + f1(b[0]) + " " + f1(b[1]),
      head: "M" + f1(b[0] + Math.cos(ang + 2.6) * hl) + " " + f1(b[1] + Math.sin(ang + 2.6) * hl) + " L" + f1(b[0]) + " " + f1(b[1]) + " L" + f1(b[0] + Math.cos(ang - 2.6) * hl) + " " + f1(b[1] + Math.sin(ang - 2.6) * hl) };
  }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  /* a centred hand-written line: the element is a fixed-width box, text centred in it */
  function cLabel(parent, text, cx, y, size, color, w) {
    w = w || 900;
    var h = K.hand(parent, text, { x: cx - w / 2, y: y, size: size, color: color });
    h.el.style.width = w + "px"; h.el.style.textAlign = "center";
    return h;
  }
  /* move an element (transform x,y = its centre minus half its box) through waypoints, ease none, time proportional to length */
  function travel(el, pts, t0, dur, half, from0) {
    var len = 0, i; for (i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
    var t = t0;
    for (i = 1; i < pts.length; i++) {
      var d = dur * dist(pts[i - 1], pts[i]) / len;
      ft(tl, el, { x: pts[i - 1][0] - half[0], y: pts[i - 1][1] - half[1] }, { x: pts[i][0] - half[0], y: pts[i][1] - half[1], duration: d, ease: "none" }, t);
      t += d;
    }
    return t;
  }

  /* =================================================================
     5A  Two routes (warm ground)
     ================================================================= */
  var nc = K.nameCard(s1, { x: 150, y: 124, w: 1000, name: "Morton Deutsch & Harold Gerard", role: "1955", id: "nc5" });
  var tNames = at("names", 1.52);
  nc["in"](tl, tNames - 0.15);

  var FLOOR = 790, SC = 0.58;
  var grp = [{ who: "amir", x: 200 }, { who: "bea", x: 385 }, { who: "cole", x: 570 }].map(function (g) {
    var p = EP.person(s1, { x: g.x, y: FLOOR, scale: SC, look: EP.CAST[g.who], pose: "sit", face: "neutral" });
    p.gx = g.x; return p;
  });
  var YX = 1560;
  var you = EP.person(s1, { x: YX, y: FLOOR, scale: SC, look: EP.CAST.you, pose: "sit", flip: true, face: "neutral" });

  var tKinds = at("two_kinds", 4.36);
  grp.forEach(function (p, i) { K.enter(tl, tKinds + i * 0.12, p, { from: "left", dist: 260, rot: 0, dur: 0.9 }); });
  K.enter(tl, tKinds, you, { from: "right", dist: 260, rot: 0, dur: 0.9 });

  var gBub = grp.map(function (p, i) {
    var h = p.point("headTop");
    var b = EP.bubble(s1, { kind: "speech", x: h.x, y: h.y - 2, text: "C", side: "center", accent: true });
    b["in"](tl, tKinds + 1.0 + i * 0.15);
    b.cx = h.x; b.cy = h.y - 2 - 34 - 38;       /* centre of the bubble box */
    return b;
  });
  var hY = you.point("headTop");
  var thY = EP.bubble(s1, { kind: "thought", x: hY.x + 4, y: hY.y - 2, text: "", side: "right", w: 250, h: 160 });
  thY["in"](tl, tKinds + 1.15);
  var emp = EP.bubble(s1, { kind: "speech", x: 1500, y: 640, text: "", side: "left", accent: true, empty: true, w: 130, h: 104 });
  emp["in"](tl, tKinds + 1.45);

  /* upper route: from the C bubbles to the thought bubble */
  var A0 = [672, 462], A1 = [hY.x - 62, 424], Ac = ctrl(A0, A1, -70);
  var up = K.arrow(s1, { from: A0, to: A1, bend: -70, stroke: 5 });
  var tInf = at("informational", 6.35);
  up.draw(tl, tInf - 0.35, { dur: 1.0 });
  var labInf = cLabel(s1, "Informational influence", 960, 262, 56, "cream");
  K.write(tl, tInf, labInf, { dur: 1.7 });

  /* beat 4: small copies of the C letters travel along the upper arrow and hover at the edge of the thought bubble */
  var tEv = at("evidence", 10.21);
  var letters = gBub.map(function (b, i) {
    var l = K.obj(s1, "c5-letter", { x: 0, y: 0, w: 44, h: 50 });
    l.el.textContent = "C";
    var uEnd = [0.70, 0.83, 0.96][i], off = -46, pts = [[b.cx, b.cy]], u;
    for (u = 0.04; u <= uEnd + 1e-6; u += (uEnd - 0.04) / 6) { var q = quad(A0, Ac, A1, u); pts.push([q[0], q[1] + off]); }
    ft(tl, l.el, { x: b.cx - 22, y: b.cy - 25, opacity: 0 }, { x: b.cx - 22, y: b.cy - 25, opacity: 1, duration: 0.2, ease: "none" }, tEv - 0.3 + i * 0.3);
    l.end = travel(l.el, pts, tEv - 0.1 + i * 0.3, 1.5, [22, 25]);
    l.rest = pts[pts.length - 1];
    return l;
  });

  /* lower route: to the empty speech bubble */
  var B0 = [676, 650], B1 = [1356, 598], Bc = ctrl(B0, B1, 38);
  var lo = K.arrow(s1, { from: B0, to: B1, bend: 38, stroke: 5 });
  var tNorm = at("normative", 12.98);
  lo.draw(tl, tNorm - 0.35, { dur: 1.0 });
  var labNorm = cLabel(s1, "Normative influence", 960, 668, 56, "cream");
  K.write(tl, tNorm, labNorm, { dur: 1.5 });

  /* emphasis pulses on the words they name (no new content): "expectations" pulses your empty speech bubble once */
  var tExp = at("expect", 15.81);
  ft(tl, emp.el, { scale: 1 }, { scale: 1.12, duration: 0.25, ease: "power2.out" }, tExp);
  ft(tl, emp.el, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "power2.inOut" }, tExp + 0.25);

  /* beat 6: the empty speech bubble shrinks a little and edges towards the group; You glances at them */
  var tComf = at("comfortable", 17.87);
  ft(tl, emp.el, { scale: 1, x: 0 }, { scale: 0.9, x: -30, duration: 0.7, ease: "power2.inOut" }, tComf);
  you.glance(tl, tComf + 0.2, "left", { dur: 0.25, hold: 1.0 });

  /* beat 7: both arrows pulse together */
  var tTog = at("together", 20.12);
  [up, lo].forEach(function (a) {
    [a.line, a.head].forEach(function (p) {
      ft(tl, p, { attr: { "stroke-width": 5 } }, { attr: { "stroke-width": 10 }, duration: 0.3, ease: "power2.out" }, tTog);
      ft(tl, p, { attr: { "stroke-width": 10 } }, { attr: { "stroke-width": 5 }, duration: 0.45, ease: "power2.inOut" }, tTog + 0.3);
    });
  });

  /* "doubt yourself": the empty thought bubble pulses once */
  var tDoubt = at("doubt", 22.63);
  ft(tl, thY.el, { scale: 1 }, { scale: 1.07, duration: 0.25, ease: "power2.out" }, tDoubt);
  ft(tl, thY.el, { scale: 1.07 }, { scale: 1, duration: 0.35, ease: "power2.inOut" }, tDoubt + 0.25);

  /* beat 8: You slides 120 px towards the group (person, both bubbles and the hovering letters go together) */
  var tBlend = at("blend_in", 24.17), SLIDE = 120;
  K.move(tl, tBlend - 0.2, you, { dx: -SLIDE, dur: 1.0 });
  ft(tl, thY.el, { x: 0 }, { x: -SLIDE, duration: 1.0, ease: "power3.inOut" }, tBlend - 0.2);
  ft(tl, emp.el, { x: -30 }, { x: -30 - SLIDE, duration: 1.0, ease: "power3.inOut" }, tBlend - 0.2);
  [[up, A0, A1, -70], [lo, B0, B1, 38]].forEach(function (r) {            /* the arrows shorten with it, so no head ends up inside a bubble */
    var d0 = arrowD(r[1], r[2], r[3]), d1 = arrowD(r[1], [r[2][0] - SLIDE, r[2][1]], r[3]);
    ft(tl, r[0].line, { attr: { d: d0.line } }, { attr: { d: d1.line }, duration: 1.0, ease: "power3.inOut" }, tBlend - 0.2);
    ft(tl, r[0].head, { attr: { d: d0.head } }, { attr: { d: d1.head }, duration: 1.0, ease: "power3.inOut" }, tBlend - 0.2);
  });
  letters.forEach(function (l) {
    ft(tl, l.el, { x: l.rest[0] - 22 }, { x: l.rest[0] - 22 - SLIDE, duration: 1.0, ease: "power3.inOut" }, tBlend - 0.2);
  });

  /* =================================================================
     5B  A separate set of experiments (desk ground, study sheet)
     ================================================================= */
  var tSep = at("separate", 26.32);
  var tOut = tSep - 0.85;
  K.tx.slideOff(tl, tOut, s1, s2, { dur: 0.6, gap: 0.35 });
  K.ground(tl, tOut + 0.2, "desk", { dur: 0.7 });

  /* producer review: the sheet fills the safe area (x 120 to 1800, y 120 to 850), unrotated (the Token card is its child). */
  var sheet = K.sheet(s2, { x: 120, y: 120, w: 1680, h: 730, rot: 0, rules: false, margin: false, onPaper: true, id: "st5" });
  K.enter(tl, tSep - 0.55, sheet, { from: "bottom", dist: 220, rot: 0, dur: 0.95 });
  var head = K.write(tl, tSep, sheet, "A separate set of experiments", { x: 50, y: 22, size: 68, dur: 1.6 });
  var tag = K.tag(sheet, { right: 50, y: 42, text: "Deutsch & Gerard, 1955", ink: true });
  K.fadeIn(tl, tSep + 1.7, tag.el, { dur: 0.5, y: 0 });
  var ill = EP.label(sheet, { x: 50, y: 688, text: "Illustration", paper: true });
  ill["in"](tl, tSep + 2.2);

  var PY = 112, PW = 780, PH = 470, PXL = 50, PXR = 870;
  function frameRect(x, y, w, h) { return "M" + x + " " + y + " H" + (x + w) + " V" + (y + h) + " H" + x + " Z"; }
  var fR = K.ink(sheet, frameRect(PXR, PY, PW, PH), { ink: true, stroke: 4 });
  var fL = K.ink(sheet, frameRect(PXL, PY, PW, PH), { ink: true, stroke: 4 });
  var INKC = "#1c2540", YS = 0.62, GS = 0.46;
  /* the panes are built here (EP.booth fixes its figures at 0.4 and 0.3, too small for a phone; its letters, sight lines and brighten are also broken) */
  function youIn(X) { return EP.person(sheet, { x: X + PW * 0.2, y: PY + PH * 0.95, scale: YS, look: EP.CAST.you, pose: "sit", onPaper: true, face: "neutral" }); }

  /* beat 10: the right pane: group beyond a partition wall, You on the near side */
  var tFound = at("found", 29.33);
  var R = { you: youIn(PXR), group: [] };
  var wallX = PXR + PW * 0.54, wallY = PY + PH * 0.2;
  R.wall = K.obj(sheet, "ep-wall-part", { x: wallX, y: wallY, w: 28, h: PH * 0.68, z: 2 });
  ["amir", "bea", "cole"].forEach(function (n, i) {
    R.group.push(EP.person(sheet, { x: PXR + PW * (0.68 + i * 0.12), y: PY + PH * (0.92 - i * 0.03), scale: GS, look: EP.CAST[n], pose: "sit", flip: true, onPaper: true, face: "neutral" }));
  });
  var bx = PXR + PW * 0.36, by = PY + PH * 0.6;
  R.box = K.obj(sheet, "ep-abox", { x: bx, y: by, w: 60, h: 60, z: 3 });
  R.boxTick = EP.glyph(sheet, "tick", { x: bx - 8, y: by - 8, w: 76, h: 76, color: INKC, z: 4, stroke: 6 });
  fR.draw(tl, tFound - 0.3, { dur: 0.9 });
  K.enter(tl, tFound + 0.2, R.you, { from: "fade", dur: 0.5 });
  ft(tl, R.wall.el, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.5, ease: "power2.out", transformOrigin: "50% 100%" }, tFound + 0.4);
  R.group.forEach(function (p, i) { K.enter(tl, tFound + 0.6 + i * 0.12, p, { from: "fade", dur: 0.4 }); });
  K.fadeIn(tl, tFound + 0.8, R.box.el, { dur: 0.3, y: 0 });

  /* beat 11: the answer box gets an ink mark; label writes */
  var tAnon = at("anonymously", 31.9);
  R.boxTick["in"](tl, tAnon + 0.1);
  var labAnon = K.hand(sheet, "Anonymous", { x: PXR, y: 596, size: 54 });
  K.write(tl, tAnon, labAnon, { dur: 1.0 });

  /* beat 12: three plain ink letters rise from the group and cross the top of the wall towards You */
  var tStill = at("still_influenced", 34.92);
  var pls = R.group.map(function (p, i) {
    var hp = p.point("headTop");
    var l = K.obj(sheet, "c5-pl", { x: 0, y: 0, w: 56, h: 72 });
    l.el.textContent = "C";
    var yTop = PY + 42, rest = [PXR + 382, PY + 125 + i * 78], t0 = tStill - 0.25 + i * 0.6;
    ft(tl, l.el, { x: hp.x - 28, y: hp.y - 100 - 36, opacity: 0 }, { x: hp.x - 28, y: hp.y - 100 - 36, opacity: 1, duration: 0.2, ease: "none" }, t0);
    ft(tl, l.el, { x: hp.x - 28, y: hp.y - 136 }, { x: hp.x - 28, y: yTop - 36, duration: 0.55, ease: "power2.out" }, t0 + 0.1);
    ft(tl, l.el, { x: hp.x - 28, y: yTop - 36 }, { x: rest[0] - 28, y: yTop - 36, duration: 1.0, ease: "power2.inOut" }, t0 + 0.65);
    ft(tl, l.el, { x: rest[0] - 28, y: yTop - 36 }, { x: rest[0] - 28, y: rest[1] - 36, duration: 0.5, ease: "power2.inOut" }, t0 + 1.65);
    ft(tl, l.el, { opacity: 1 }, { opacity: 0.7, duration: 0.4, ease: "none" }, t0 + 2.15);
    l.rest = rest;
    return l;
  });
  var labStill = K.hand(sheet, "still influenced", { x: PXR, y: 650, size: 54 });
  K.write(tl, tStill + 0.3, labStill, { dur: 1.3 });

  /* beat 13: the left pane: You alone, the line card as a Token (no letters) */
  var tAlone = at("alone", 36.98);
  var Lyou = youIn(PXL);
  var Lcard = EP.lineCard(sheet, { place: { x: PXL + PW * 0.36, y: PY + PH * 0.2, scale: 0.4 }, ink: true });
  fL.draw(tl, tAlone - 0.2, { dur: 0.9 });
  K.enter(tl, tAlone + 0.3, Lyou, { from: "fade", dur: 0.5 });
  Lcard.show(tl, tAlone + 0.6);
  var labAlone = K.hand(sheet, "Alone", { x: PXL, y: 596, size: 54 });
  K.write(tl, tAlone + 0.1, labAlone, { dur: 0.7 });

  /* beat 14: dashed sight lines from the group's eyes stop at the wall */
  var tAud = at("audience", 39.74);
  R.group.forEach(function (p, i) {
    var e = p.point("headCentre"), rise = [10, -80, -140][i];
    var k = K.ink(sheet, "M" + (e.x - 40) + " " + (e.y - 4) + " L" + (wallX + 34) + " " + (e.y - 4 + rise), { ink: true, stroke: 4, dash: "12 9" });
    k.draw(tl, tAud + i * 0.2, { dur: 0.5 });
  });

  /* "your answer": the answer box and its mark pulse once */
  var tAns = at("answer", 42.06);
  [R.box.el, R.boxTick.el].forEach(function (e) {
    ft(tl, e, { scale: 1 }, { scale: 1.18, duration: 0.25, ease: "power2.out", transformOrigin: "50% 50%" }, tAns);
    ft(tl, e, { scale: 1.18 }, { scale: 1, duration: 0.35, ease: "power2.inOut", transformOrigin: "50% 50%" }, tAns + 0.25);
  });

  /* beat 15: the three plain C letters brighten once */
  var tHear = at("hear", 44.57);
  pls.forEach(function (l) { ft(tl, l.el, { opacity: 0.7 }, { opacity: 1, duration: 0.35, ease: "power1.inOut" }, tHear); });

  /* beat 16: an empty dashed thought bubble over You; the letters drift to its edge and hover */
  var tEv2 = at("evidence2", 47.58);
  var hpY = R.you.point("headTop");
  var thR = EP.bubble(sheet, { kind: "thought", x: hpY.x, y: hpY.y - 2, text: "", side: "center", ink: true, w: 170, h: 100 });
  thR["in"](tl, tEv2);
  pls.forEach(function (l, i) {
    var to = [hpY.x + 85 + 48, PY + 50 + i * 72];
    ft(tl, l.el, { x: l.rest[0] - 28, y: l.rest[1] - 36 }, { x: to[0] - 28, y: to[1] - 36, duration: 0.9, ease: "power2.inOut" }, tEv2 + 0.25 + i * 0.12);
  });

  /* =================================================================
     5C  The silent tableau: the final 4A picture, exactly (cream ground, frozen)
     ================================================================= */
  var tRep = at("reprise", 49.68);
  K.tx.through(tl, tRep - 0.6, s2, s3, { dur: 0.6, ground: "paper", color: "#e8dec6" });

  var fold = K.obj(s3, "c5-fold", { x: 959, y: 220, w: 3, h: 600, show: true });
  var ghost = EP.lineCard(s3, { place: "ghost", show: true, opacity: 0.15, z: 1 });
  var hS = cLabel(s3, "What I say", 520, 170, 60, "ink", 560);
  var hT = cLabel(s3, "What I think", 1400, 170, 60, "ink", 640);
  var hO = cLabel(s3, "or", 1400, 372, 60, "ink", 120);
  [hS, hT, hO].forEach(function (h) { h.el.style.clipPath = "inset(-30% -3% -30% -3%)"; h.el.style.opacity = "1"; });

  var dana = EP.person(s3, { x: 960, y: 1046, scale: 1, look: EP.CAST.dana, pose: "front", face: "neutral", bust: 0.62, onPaper: true, show: true, z: 2 });

  var say = EP.bubble(s3, { kind: "speech", x: 558, y: 603, text: "C", side: "left", accent: true, ink: true, w: 112, h: 98, size: 64, show: true });
  function thought(cx, text) {
    var b = EP.bubble(s3, { kind: "thought", x: cx - 150 + 0.5 * 300, y: 570, text: text, side: "center", ink: true, w: 300, h: 200, show: true });
    b.circles.forEach(function (c) { c.parentNode.removeChild(c); });     /* the connector replaces the trailing circles: both bubbles identical */
    return b;
  }
  var tC = thought(1180, "C"), tB = thought(1620, "B");
  function dashLine(d) {
    var k = K.ink(s3, d, { ink: true, stroke: 3, dash: "10 8" });
    k.path.setAttribute("opacity", "1");
    return k;
  }
  dashLine("M1180 508 L1400 560");
  dashLine("M1620 508 L1400 560");
  dashLine("M1400 560 L580 522");
  K.obj(s3, "c5-dot", { x: 1392, y: 552, w: 16, h: 16, show: true });

  K.j0Out(tl);
  K.end();
})();
