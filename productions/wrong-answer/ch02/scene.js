/* ch02 - P06 to P07 "A room full of wrong answers". Storyboard v2, Part 2, ch02 beats 1 to 15 (2A the room drawn in ink, 2B backstage on felt).
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the real times (timing/ch02_words.txt).
   Drift is off for the whole chapter: the line card is on screen from the cards cue to the middle of the chapter. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var INK = "#1c2540", INK2 = "#3f4558", CREAM2 = "#cdbfa3", CR = "#e9dfc6";
  function ft(a, b, c, d, e) { return K.ft(a, b, c, d, e); }

  var sB = K.scene("backstage");      /* below: revealed when the paper leaves */
  var sA = K.scene("room");           /* the drawn room, on its own full-bleed paper sheet */
  var sL = K.scene("label");          /* frame-level: Illustration for the whole chapter */
  gsap.set(sL.el, { autoAlpha: 1 });

  /* ---------- in: paper-edge wipe from J0, done by the first word ---------- */
  K.tx.wipe(tl, 0.02, null, sA, { ground: "paper", dur: 0.58, dir: "right-to-left" });

  var sheet = K.obj(sA, "ch2-paper", { x: -60, y: -60, w: 2040, h: 1200, show: true, z: -6 });
  sheet.el.setAttribute("data-layout-ignore", "");

  /* ---------- helpers (built here: not in the library) ---------- */
  function reveal(tl, t, hd, o) {
    o = o || {};
    ft(tl, hd.el, { opacity: 0, clipPath: o.from || "inset(0% 0% 100% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: o.dur || 0.8, ease: "power1.inOut" }, t);
    return t + (o.dur || 0.8);
  }
  var maskN = 0;
  /* dashed line that draws on: a dashed path seen through a mask whose thick stroke is drawn */
  function dashedDraw(parent, d, o) {
    var id = "ch2m" + (++maskN), s = K.svgIn(parent, 10, 10);
    var m = K.sv("mask", { id: id, maskUnits: "userSpaceOnUse", x: -200, y: -200, width: 2400, height: 1500 }, s);
    var mp = K.drawable(K.sv("path", { d: d, fill: "none", stroke: "#fff", "stroke-width": (o.sw || 4) + 12, "stroke-linecap": "round" }, m));
    var g = K.sv("g", { mask: "url(#" + id + ")" }, s);
    var p = K.sv("path", { d: d, fill: "none", stroke: o.color, "stroke-width": o.sw || 4, "stroke-linecap": "round", "stroke-dasharray": o.dash || "14 10" }, g);
    if (o.z != null) s.style.zIndex = o.z;
    s.style.opacity = "0";
    return { el: s, path: p, draw: function (tl, t, k) { tl.set(s, { opacity: 1 }, t); return K.draw(tl, t, mp, k); } };
  }
  /* short bright segment that travels along a path */
  function pulsePath(parent, d, o) {
    var s = K.svgIn(parent, 10, 10);
    var p = K.sv("path", { d: d, pathLength: 1000, fill: "none", stroke: o.color, "stroke-width": o.sw || 9, "stroke-linecap": "round", "stroke-dasharray": "70 2000", "stroke-dashoffset": 70, opacity: 0 }, s);
    if (o.z != null) s.style.zIndex = o.z;
    return { el: s, run: function (tl, t, dur) {
      ft(tl, p, { opacity: 0 }, { opacity: 1, duration: 0.05, ease: "none" }, t);
      ft(tl, p, { strokeDashoffset: 70 }, { strokeDashoffset: -(o.stop || 1000), duration: dur, ease: "power1.inOut", autoRound: false }, t);
      ft(tl, p, { opacity: 1 }, { opacity: 0, duration: 0.08, ease: "none" }, t + dur - 0.06);
    } };
  }
  function quad(a, b, sag) {
    var cx = (a.x + b.x) / 2, cy = Math.max(a.y, b.y) + sag;
    return "M" + a.x + " " + a.y + " Q" + cx + " " + cy + " " + b.x + " " + b.y;
  }
  function at2(a, b, c) { return "M" + a.x + " " + a.y + " Q" + b.x + " " + b.y + " " + c.x + " " + c.y; }

  /* =====================================================================  2A  the room, drawn
     ===================================================================== */
  var room = EP.room(sA, { paper: true });
  gsap.set(room.els, { opacity: 1 });

  /* beat 1: doorway, You walks in, label */
  var tDoor = at("door", 0.64);
  var lab = EP.label(sL, { x: 150, y: 130, text: "Illustration", paper: true });
  lab["in"](tl, tDoor, { opacity: 1 });
  var door = K.doorway(sA, { x: 240, y: 800, w: 180, h: 500, onPaper: true, line: 6 });
  reveal(tl, tDoor - 0.1, door, { dur: 0.7, from: "inset(100% 0% 0% 0%)" });
  var youW = EP.person(sA, { x: 244, y: 836, scale: 0.62, look: EP.CAST.you, pose: "side", face: "neutral", onPaper: true });
  K.enter(tl, tDoor + 0.4, youW, { from: "fade", dur: 0.35 });
  var tW1 = youW.walk(tl, tDoor + 0.55, 210, { steps: 2, stepDur: 0.42, end: "side" });

  /* beat 2: the setting label writes on, the easel draws */
  var tStudy = at("study", 3.13);
  var l1 = K.hand(sA, "A study of", { x: 1400, y: 138, size: 52 });
  var l2 = K.hand(sA, "visual judgment", { x: 1400, y: 200, size: 52 });
  K.write(tl, tStudy, l1, { dur: 0.7 });
  K.write(tl, tStudy + 0.75, l2, { dur: 1.0 });
  var easel = K.easel(sA, { x: 960, y: 550, cardW: 700, cardH: 360, h: 470, onPaper: true, line: 5, z: -2 });
  reveal(tl, tStudy - 0.1, easel, { dur: 1.1 });

  /* beat 3: the seats; You sits in S4 */
  var tSit = at("sit", 5.26);
  var row = EP.seatRow(sA, { ink: true });
  row.rise(tl, tSit - 0.1, { only: [0, 1, 2], stagger: 0.4, dur: 0.7 });
  var tW2 = youW.walk(tl, tSit - 0.1, 1316 - 454, { steps: 5, stepDur: 0.34, end: "side" });
  K.fadeOut(tl, tW2 - 0.15, youW.el, { dur: 0.3 });
  K.enter(tl, tW2 - 0.2, row.p[3], { from: "fade", dur: 0.45 });
  gsap.set(sA.el, { x: 0, y: 0 });

  /* beat 4: the cards: two blank ones behind, the line card on the easel at the Room placement */
  var tCards = at("cards", 7.45);
  var CRD = { x: 624, y: 125, w: 672.8, h: 336 };
  var bl2 = K.obj(sA, "ch2-blank", { x: CRD.x + 22, y: CRD.y - 18, w: CRD.w, h: CRD.h, z: 1 });
  var bl1 = K.obj(sA, "ch2-blank", { x: CRD.x + 11, y: CRD.y - 9, w: CRD.w, h: CRD.h, z: 2 });
  K.fadeIn(tl, tCards - 0.15, [bl2.el], { dur: 0.3, y: 0 });
  K.fadeIn(tl, tCards - 0.05, [bl1.el], { dur: 0.3, y: 0 });
  var card = EP.lineCard(sA, { place: "room", ink: true });
  ft(tl, card.el, { opacity: 0, y: -38 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, tCards);
  var back = K.obj(sA, "ch2-back", { x: CRD.x, y: CRD.y, w: CRD.w, h: CRD.h, z: 4 });
  gsap.set(back.el, { scaleX: 0, transformOrigin: "50% 50%" });

  /* beat 5: all four look up at the card */
  var tUsed = at("used", 8.49);
  [0, 1, 2, 3].forEach(function (i) { row.glance(tl, tUsed + 0.04 * i, i, "up", { dur: 0.25 }); });

  /* beat 6: round 1, the easel shows a plain back; the round strip draws, tile 1 fills, A x4 */
  var tAloud = at("aloud", 10.12);
  ft(tl, back.el, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: "power2.inOut" }, tAloud - 0.4);
  tl.set(card.el, { opacity: 0 }, tAloud + 0.06);          /* the card is hidden behind its plain back for rounds 1 and 2 */
  var strip = EP.roundStrip(sA, { x: 483, y: 812, n: 18, size: 36, pitch: 54, ink: true });
  strip.draw(tl, tAloud, { stagger: 0.03 });
  strip.fill(tl, tAloud + 0.45, 0);
  var bubs = [];
  function sayAll(t0, text) {
    var out = [];
    [0, 1, 2, 3].forEach(function (i) { out.push(row.say(tl, t0 + i * 0.5, i, text)); });
    return out;
  }
  var bA = sayAll(tAloud + 0.5, "A");

  /* beat 7: round 2, B x4 */
  var tTwo = at("first_two", 13.04), tThird = at("third", 15.11);
  bA.forEach(function (b) { b.out(tl, tTwo - 0.12, { dur: 0.2 }); });
  strip.fill(tl, tTwo, 1);
  var bB = sayAll(tTwo + 0.05, "B");

  /* beat 8: round 3: the card turns back, tile 3 ringed, C C C, then the participant */
  bB.forEach(function (b) { b.out(tl, tThird - 0.1, { dur: 0.2 }); });
  tl.set(card.el, { opacity: 1 }, tThird);
  ft(tl, back.el, { opacity: 1, scaleX: 1 }, { opacity: 1, scaleX: 0, duration: 0.45, ease: "power2.inOut" }, tThird);
  tl.set(back.el, { opacity: 0 }, tThird + 0.46);
  strip.fill(tl, tThird + 0.4, 2);
  var ring3 = strip.ring(tl, tThird + 0.5, 2);
  var bC = [];
  [0, 1, 2].forEach(function (i) { bC.push(row.say(tl, tThird + 0.75 + i * 0.5, i, "C")); });
  var tHi = tThird + 2.0;
  var pool = K.obj(sA, "ch2-pool", { x: row.x(3) - 200, y: 560 - 90, w: 400, h: 400, z: -1 });
  pool.el.setAttribute("data-layout-ignore", "");
  ft(tl, pool.el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, tHi);
  var cx3 = row.x(3), cy3 = 655, rgx = 124, rgy = 176;
  var rg = K.ink(sA, "M" + (cx3 - rgx) + " " + cy3 + " A" + rgx + " " + rgy + " 0 1 1 " + (cx3 + rgx) + " " + cy3 + " A" + rgx + " " + rgy + " 0 1 1 " + (cx3 - rgx) + " " + cy3, { color: INK, stroke: 3 });
  rg.el.style.zIndex = 8;
  rg.draw(tl, tHi + 0.1, { dur: 0.7 });
  row.glance(tl, tHi + 0.35, 3, "left", { dur: 0.25, hold: 0.5 });
  row.glance(tl, tHi + 1.15, 3, "up", { dur: 0.3 });

  /* beat 9: heard and seen diverge */
  var tStop = at("stop_matching", 17.61);
  var cEnd = card.endXY("C"), bEnd = card.endXY("B"), cons = [];
  [0, 1, 2].forEach(function (i) {
    var a = row.bubbleAt(i), x0 = a.x, y0 = a.y - 112;
    var d = "M" + x0 + " " + y0 + " Q" + ((x0 + cEnd.x) / 2) + " " + (Math.min(y0, cEnd.y) - 6) + " " + (cEnd.x + 6) + " " + (cEnd.y + 2);
    var ln = K.ink(sA, d, { color: INK2, stroke: 3 }); ln.el.style.zIndex = 8;
    ln.draw(tl, tStop + i * 0.12, { dur: 0.55 });
    cons.push(ln.el);
  });
  var eyes = row.p[3].point("headCentre");
  var dl = dashedDraw(sA, "M" + eyes.x + " " + (eyes.y - 14) + " L" + (bEnd.x + 4) + " " + (bEnd.y + 6), { color: INK, sw: 3.5, dash: "12 9", z: 8 });
  dl.draw(tl, tStop + 0.45, { dur: 0.8 });

  /* ---------- 2B  backstage (felt) ---------- */
  var tDK = at("didnt_know", 20.58), tSlide = tDK - 0.65;
  /* 2A leaves: the paper slides up and away; felt is under it from the start of the slide */
  ft(tl, sA.el, { y: 0 }, { y: -1260, duration: 0.7, ease: "power2.in" }, tSlide);
  tl.set(sB.el, { autoAlpha: 1 }, tSlide - 0.02);
  tl.set(sA.el, { autoAlpha: 0 }, tSlide + 0.72);
  K._hudCol = CREAM2;                                   /* the wordmark keeps its ink until the paper has left it */
  K.ground(tl, tSlide - 0.01, "felt", { dur: 0.04 });
  ft(tl, K.hudEl, { color: INK2 }, { color: CREAM2, duration: 0.25, ease: "power1.inOut" }, tSlide + 0.1);
  ft(tl, lab.el, { color: INK2 }, { color: CREAM2, duration: 0.3, ease: "power1.inOut" }, tSlide + 0.5);

  var rowB = EP.seatRow(sB, { floor: 712, scale: 0.6, dashed: [false, false, false, true] });
  rowB.p.slice(0, 3).forEach(function (p, i) { K.enter(tl, tSlide + 0.55 + i * 0.12, p, { from: "bottom", dist: 60, rot: 0, dur: 0.6 }); });
  K.enter(tl, tSlide + 0.55 + 0.36, rowB.p[3], { from: "bottom", dist: 60, rot: 0, dur: 0.6, opacity: 0.5 });

  /* beat 11: the plan sheet drops in, three dashed threads to Amir, Bea, Cole */
  var tIns = at("instructed", 23.66);
  var plan = K.obj(sB, "ch2-plan", { x: 877, y: 120, w: 166, h: 176, rot: -3, z: 3 });
  var scr = K.scribble(plan, { x: 18, y: 36, w: 130, lines: 4, pitch: 34, xh: 8, seed: 5, color: "ink" });
  scr.lines.forEach(function (L) { gsap.set(L.el, { clipPath: "inset(-60% 101% -60% -3%)" }); });
  K.enter(tl, tIns - 0.25, plan, { from: "drop", dur: 0.55 });
  scr.draw(tl, tIns + 0.3, { dur: 0.35, stagger: 0.22 });
  var P0 = { x: 960, y: 292 };
  var threads = [], pulses = [];
  [0, 1, 2].forEach(function (i) {
    var a = rowB.bubbleAt(i), end = { x: a.x, y: a.y - 112 + 4 }, d = quad({ x: P0.x + (i - 1) * 16, y: P0.y }, end, 34);
    var th = dashedDraw(sB, d, { color: CR, sw: 4, dash: "14 10", z: 1 });
    th.draw(tl, tIns + 0.35 + i * 0.2, { dur: 0.9 });
    threads.push(th);
    pulses.push(pulsePath(sB, d, { color: "#fff6dc", sw: 9, z: 2, stop: 1000 }));
  });

  /* beat 12: the 18 tiles sort: 12 to the right block, 6 to the far left */
  var tTwelve = at("twelve", 25.77), tSort = at("sort", 27.39);
  var stripB = EP.roundStrip(sB, { x: 483, y: 760, n: 18, size: 36, pitch: 54, ink: false });
  [0, 1, 2].forEach(function (i) { gsap.set(stripB.tiles[i].fillEl, { opacity: 1 }); });
  stripB.draw(tl, tTwelve, { stagger: 0.03 });
  var L6 = [0, 1, 5, 8, 12, 16], R12 = [];
  for (var q = 0; q < 18; q++) if (L6.indexOf(q) < 0) R12.push(q);
  stripB.sort(tl, tSort - 0.1, { right: R12, rightAt: { x: 1500, y: 760, cols: 6, pitch: 46 }, left: L6, leftAt: { x: 150, y: 760, cols: 3, pitch: 46 }, dur: 1.2 });
  var cnt = K.obj(sB, "ch2-count", { x: 1478, y: 706, w: 320, h: 46 });
  cnt.el.textContent = "12 of 18 rounds";
  K.fadeIn(tl, tSort + 1.1, cnt.el, { dur: 0.5, y: 0 });
  var tb = dashedDraw(sB, at2({ x: 1044, y: 214 }, { x: 1640, y: 214 }, { x: 1640, y: 702 }), { color: CR, sw: 4, dash: "14 10", z: 1 });
  tb.draw(tl, tSort + 1.2, { dur: 1.0 });

  /* beat 13: C bubbles reappear, each hanging from its thread */
  var tSame = at("same_wrong", 28.94), bC2 = [];
  [0, 1, 2].forEach(function (i) { bC2.push(rowB.say(tl, tSame + i * 0.15, i, "C")); });

  /* beat 14: how it sounded: threads to 10 %, bubbles tilt differently */
  var tInd = at("independent", 32.06), tilts = [4, -4, 2.5];
  threads.forEach(function (th) { ft(tl, th.el, { opacity: 1 }, { opacity: 0.1, duration: 0.5, ease: "power1.inOut" }, tInd); });
  bC2.forEach(function (b, i) { ft(tl, b.el, { rotation: 0 }, { rotation: tilts[i], duration: 0.6, ease: "power2.inOut", transformOrigin: "50% 0%" }, tInd + 0.05 * i); });

  /* beat 15: one source, three voices: threads snap back, a pulse runs down each */
  var tPlan = at("same_plan", 35.37);
  threads.forEach(function (th) { ft(tl, th.el, { opacity: 0.1 }, { opacity: 1, duration: 0.18, ease: "power3.out" }, tPlan); });
  bC2.forEach(function (b, i) { ft(tl, b.el, { rotation: tilts[i] }, { rotation: 0, duration: 0.3, ease: "back.out(2)", transformOrigin: "50% 0%" }, tPlan); });
  pulses.forEach(function (p, i) { p.run(tl, tPlan + 0.08 + i * 0.1, 0.55); });

  K.j0Out(tl);
  K.end();
})();
