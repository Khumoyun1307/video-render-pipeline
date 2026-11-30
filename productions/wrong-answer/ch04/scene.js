/* ch04 - P11 to P12 "Say and think; the meeting". Storyboard v2, Part 2, ch04 beats 1 to 14.
   4A cream paper two-column page (ends on exactly the picture ch05 5C reproduces), 4B desk-ground meeting.
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the real times (timing/ch04_words.txt).
   Drift is off for the whole chapter: the ghost line card is on screen at scale 0.8 and 4A ends frozen. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  function ft(a, b, c, d, e) { return K.ft(a, b, c, d, e); }

  var s1 = K.scene("a"), s2 = K.scene("b");

  /* a centred hand-written line in a fixed-width box (as ch05 5C) */
  function cLabel(parent, text, cx, y, size, w) {
    var h = K.hand(parent, text, { x: cx - w / 2, y: y, size: size, color: "ink" });
    h.el.style.width = w + "px"; h.el.style.textAlign = "center";
    return h;
  }

  /* ---------------- 4A ---------------- */
  var tWipe = 0.0;                                              /* paper-edge wipe from the left, finished before the first word (0.64 s) */
  K.tx.wipe(tl, tWipe, null, s1, { dur: 0.6, ground: "paper" });

  K.obj(s1, "c4-fold", { x: 959, y: 220, w: 3, h: 600, show: true });
  var ghost = EP.lineCard(s1, { place: "ghost", show: true, opacity: 0.15, z: 1 });
  var dana = EP.person(s1, { x: 960, y: 1046, scale: 1, look: EP.CAST.dana, pose: "front", face: "neutral", bust: 0.62, onPaper: true, z: 2 });
  /* Dana never moves, blinks or glances: she only fades in */

  var tCol = at("columns", 0.64);
  var hS = cLabel(s1, "What I say", 520, 170, 60, 560);
  K.write(tl, tCol, hS, { dur: 0.9 });
  K.fadeIn(tl, tCol + 0.1, dana.el, { dur: 0.5, y: 0 });

  var say = EP.bubble(s1, { kind: "speech", x: 558, y: 603, text: "C", side: "left", accent: true, ink: true, w: 112, h: 98, size: 64 });
  say["in"](tl, at("tag_c", 2.87));

  function thought(cx, text) {
    var b = EP.bubble(s1, { kind: "thought", x: cx, y: 570, text: text, side: "center", ink: true, w: 300, h: 200 });
    b.circles.forEach(function (c) { c.style.display = "none"; });   /* connectors replace the trailing circles; both bubbles identical */
    return b;
  }
  var tC = thought(1180, "C"), tB = thought(1620, "B");

  var tBel = at("believe_c", 3.73);
  var hT = cLabel(s1, "What I think", 1400, 170, 60, 640);
  K.write(tl, tBel, hT, { dur: 0.9 });
  tC["in"](tl, tBel + 0.5);

  var tStill = at("still_b", 6.79);
  var hO = cLabel(s1, "or", 1400, 372, 60, 120);
  K.write(tl, tStill, hO, { dur: 0.4 });
  tB["in"](tl, tStill + 0.45);

  /* the two thought bubbles pulse once, together and equally (same scale, same origin) */
  var tAw = at("awkward", 8.36);
  [tC, tB].forEach(function (b) {
    ft(tl, b.el, { scale: 1 }, { scale: 1.07, duration: 0.25, ease: "power2.out", transformOrigin: "50% 50%" }, tAw);
    ft(tl, b.el, { scale: 1.07 }, { scale: 1, duration: 0.35, ease: "power2.inOut", transformOrigin: "50% 50%" }, tAw + 0.25);
  });

  /* equal dashed connectors to the junction, then one line to the C speech bubble, then the C bubble pulses; then still */
  var tId = at("identical", 11.69);
  var k1 = K.ink(s1, "M1180 508 L1400 560", { ink: true, stroke: 3, dash: "10 8" });
  var k2 = K.ink(s1, "M1620 508 L1400 560", { ink: true, stroke: 3, dash: "10 8" });
  var dot = K.obj(s1, "c4-dot", { x: 1392, y: 552, w: 16, h: 16 });
  var k3 = K.ink(s1, "M1400 560 L580 522", { ink: true, stroke: 3, dash: "10 8" });
  k1.draw(tl, tId - 0.1, { dur: 0.5 });
  k2.draw(tl, tId - 0.1, { dur: 0.5 });
  K.fadeIn(tl, tId + 0.35, dot.el, { dur: 0.15, y: 0 });
  k3.draw(tl, tId + 0.4, { dur: 0.6 });
  ft(tl, say.el, { scale: 1 }, { scale: 1.14, duration: 0.2, ease: "power2.out" }, tId + 1.05);
  ft(tl, say.el, { scale: 1.14 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tId + 1.25);
  /* frozen from about tId + 1.45 until the wipe */

  /* ---------------- 4B ---------------- */
  var tFam = at("familiar", 14.39);
  K.tx.wipe(tl, tFam - 0.25, s1, s2, { dur: 1.1, dir: "right-to-left", ground: "desk" });

  var m = EP.meeting(s2);
  var tMeet = at("in_meeting", 17.27);
  m.drop(tl, tMeet - 0.1);

  var tDl = at("deadline", 19.04);
  /* QA S1 (2026-11-30): the tick bubbles sit beside the heads as the "Friday works" bubbles do in ch08 8A (tips Amir 650,250 left;
     Bea 1272,250 right; Cole 1500,392 right), so every bubble top stays at y 120 or lower; m.say would put them straight above the heads (top y 51) */
  var TICK = [{ n: "amir", x: 650, y: 250, side: "left" }, { n: "bea", x: 1272, y: 250, side: "right" }, { n: "cole", x: 1500, y: 392, side: "right" }];
  var tickB = TICK.map(function (s, i) {
    var t = tDl + i * 0.5, b = EP.glyphBubble(s2, { x: s.x, y: s.y, glyph: "tick", side: s.side });
    b.el.style.zIndex = 6;
    b["in"](tl, t);
    m.p[s.n].face(tl, t, "speaking");
    m.p[s.n].face(tl, t + 0.35, "neutral");
    return b;
  });

  var tKn = at("know_something", 22.71);
  /* two identical thought bubbles (220 x 150) either side of You, below the table edge; the library's m.think puts them on the table where
     You's spoken bubble would cover them, so they are built here with the same look (dashed cloud, glyph inside) */
  function meetThought(tipX, side, glyph, t) {
    var w = 220, h = 150, b = EP.bubble(s2, { kind: "thought", x: tipX, y: 790, text: "", side: side, w: w, h: h });
    b.el.style.zIndex = 6;
    b.circles.forEach(function (c) { c.style.display = "none"; });   /* connectors replace the trailing circles, both bubbles alike */
    EP.glyph(b.el, glyph, { x: w * 0.2, y: h * 0.12, w: w * 0.6, h: h * 0.76, color: "#1c2540", show: true });
    b["in"](tl, t);
    return b;
  }
  var thL = meetThought(820, "left", "pages", tKn);
  var tWt = at("wont_work", 25.2);
  var thR = meetThought(1100, "right", "leafStruck", tWt);

  /* the three tick bubbles lean 3 degrees towards You (You stays still) */
  var tUn = at("uncomfortable", 28.82);
  [3, -3, -3].forEach(function (r, i) {
    ft(tl, tickB[i].el, { rotation: 0 }, { rotation: r, duration: 0.6, ease: "power2.inOut" }, tUn);
  });

  /* equal dashed connectors from both thought bubbles meeting above You, then You glances once round the table */
  var tBoth = at("both_versions", 30.47);
  var JX = 960, JY = 618;
  var c1 = K.ink(s2, "M850 668 L" + JX + " " + JY, { color: "#f1e9d6", stroke: 3, dash: "10 8" });
  var c2 = K.ink(s2, "M1070 668 L" + JX + " " + JY, { color: "#f1e9d6", stroke: 3, dash: "10 8" });
  c1.draw(tl, tBoth, { dur: 0.5 }); c2.draw(tl, tBoth, { dur: 0.5 });
  var you = m.p.you;
  ft(tl, you.el, { rotation: 0 }, { rotation: -22, duration: 0.3, ease: "power2.inOut" }, tBoth + 0.4);
  ft(tl, you.el, { rotation: -22 }, { rotation: 22, duration: 0.7, ease: "power2.inOut" }, tBoth + 0.8);
  ft(tl, you.el, { rotation: 22 }, { rotation: 0, duration: 0.3, ease: "power2.inOut" }, tBoth + 1.6);

  var tFr = at("friday", 32.2);
  m.say(tl, tFr - 0.1, "you", "Yeah, Friday works.", { size: 40, dy: -38 });

  K.j0Out(tl);
  K.end();
})();
