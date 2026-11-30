/* ch08 - P19 to P21 "Before the first person speaks". Storyboard v2, Part 2, ch08 beats 1 to 17.
   8A desk, the meeting again (4B look); 8B four-panel split; 8C warm ground, the task card again (1A look), reveal, stillness.
   Every narration-dependent time from K.at(cue, fallback); fallbacks are the real times (timing/ch08_words.txt).
   Drift is off: the line card is on screen at scale 1 in 8C and the end is a frozen hold. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  function ft(a, b, c, d, e) { return K.ft(a, b, c, d, e); }

  var sA = K.scene("meet"), sB = K.scene("quad"), sC = K.scene("card");

  /* ---------------- 8A  back to the meeting ---------------- */
  /* in-transition: desk ground and the meeting (already set) fade in before the first word */
  K.ground(tl, 0.0, "desk", { dur: 0.55 });
  K.show(tl, 0.05, sA, { dur: 0.45 });
  var m = EP.meeting(sA);
  m.show();

  /* four "Friday works" bubbles, clockwise Amir, Bea, Cole, Dana, 0.5 s apart; the two top ones sit to the side of the head so they stay below y 120 */
  var SAY = [
    { n: "amir", x: 650, y: 232, side: "left" },
    { n: "bea", x: 1272, y: 232, side: "right" },
    { n: "cole", x: 1500, y: 392, side: "right" },
    { n: "dana", x: 420, y: 392, side: "left" }
  ];
  var tEv = at("everybody", 2.89), sayB = [];
  SAY.forEach(function (s, i) {
    var b = EP.bubble(sA, { kind: "speech", x: s.x, y: s.y, text: "Friday works", side: s.side, accent: true, size: 36 });
    b.el.style.zIndex = 6;
    b["in"](tl, tEv + i * 0.5);
    m.p[s.n].face(tl, tEv + i * 0.5, "speaking");
    m.p[s.n].face(tl, tEv + i * 0.5 + 0.35, "neutral");
    sayB.push(b);
  });

  /* "Before you count": a small stroke drops from each bubble into the tally beside You, then the stroke stands in the tally */
  var tFv = at("four_voices", 5.64), TX = 1250, TY = 760;
  var drops = [];
  SAY.forEach(function (s, i) {
    var d = K.obj(sA, "c8-drop", { x: s.x - 3, y: s.y + 6, w: 6, h: 34, z: 7 });
    var dx = TX + i * 22 + 2 - (s.x - 3), dy = TY - 34 - (s.y + 6);
    ft(tl, d.el, { opacity: 0, x: 0, y: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, tFv + i * 0.18);
    ft(tl, d.el, { x: 0, y: 0 }, { x: dx, y: dy, duration: 0.55, ease: "power2.in" }, tFv + i * 0.18);
    ft(tl, d.el, { opacity: 1 }, { opacity: 0, duration: 0.08, ease: "none" }, tFv + i * 0.18 + 0.55);
    drops.push(d);
  });
  var tally = m.tally(tl, tFv + 0.55, { x: TX, y: TY });

  /* "separate reasons": the four strokes pulse once; You looks from bubble to bubble */
  var tRe = at("reasons", 8.03), you = m.p.you;
  tally.forEach(function (l, i) {
    ft(tl, l.el, { scaleY: 1, transformOrigin: "0px " + TY + "px" }, { scaleY: 1.3, duration: 0.2, ease: "power2.out", transformOrigin: "0px " + TY + "px" }, tRe);
    ft(tl, l.el, { scaleY: 1.3, transformOrigin: "0px " + TY + "px" }, { scaleY: 1, duration: 0.3, ease: "power2.inOut", transformOrigin: "0px " + TY + "px" }, tRe + 0.2);
  });
  ft(tl, you.el, { rotation: 0 }, { rotation: -24, duration: 0.3, ease: "power2.inOut" }, tRe + 0.1);
  ft(tl, you.el, { rotation: -24 }, { rotation: 24, duration: 0.9, ease: "power2.inOut" }, tRe + 0.6);
  ft(tl, you.el, { rotation: 24 }, { rotation: 0, duration: 0.3, ease: "power2.inOut" }, tRe + 1.6);

  /* "independently": four separate lines, one from each colleague to the calendar leaf */
  var tInd = at("independently", 10.59);
  var lines = m.lines(tl, tInd + 0.3);

  /* "did the second person hear the first": the lines fade, arrows chain round the table, the tally bundles */
  var tHear = at("hear_first", 12.81);
  K.fadeOut(tl, tHear - 0.1, lines, { dur: 0.3 });
  var chain = m.chain(tl, tHear + 0.2);
  /* the library's m.bundle collapses the four strokes onto one another; here they pack side by side (9 px pitch) and a short band ties them */
  tally.forEach(function (l, i) {
    var dx = (TX + 33 + (i - 1.5) * 9) - (TX + i * 22);
    ft(tl, l.el, { x: 0 }, { x: dx, duration: 0.6, ease: "power2.inOut" }, tHear + 0.3);
  });
  var tie = K.ink(sA, "M" + (TX + 14) + " " + (TY - 24) + " L" + (TX + 54) + " " + (TY - 28), { color: "#f1e9d6", stroke: 4 });
  tie.el.style.zIndex = 6;
  tie.draw(tl, tHear + 0.9, { dur: 0.25 });

  /* the speech marks leave before the split */
  var tSplit = at("running", 15.32) - 0.45;
  K.fadeOut(tl, tSplit - 0.5, sayB.map(function (b) { return b.el; }).concat(tally.map(function (l) { return l.el; }), chain, [tie.el]), { dur: 0.4 });
  K.hide(tl, tSplit, sA, { dur: 0.4 });

  /* the notes that will lie on the table in 8B (marked, face down, hidden until the panels gather) */
  var CELLS = [4, 4, 2, 3], NAMES = ["amir", "bea", "cole", "dana"], NW = 180, NH = 120, tbNotes = [];
  NAMES.forEach(function (n, i) {
    var sd = EP.MEET.seats[n], p = { x: sd[0] + (EP.MEET.cx - sd[0]) * 0.46, y: sd[1] + (EP.MEET.cy - sd[1]) * 0.46 };
    var nc = EP.noteCard(sA, { x: p.x - NW / 2, y: p.y - NH / 2, w: NW, h: NH, rot: [-4, 4, -3, 3][i], seed: 21 + i, z: 5 });
    nc.mark(tl, 0.1, CELLS[i]);
    nc.faceDown(tl, 1.4);
    tbNotes.push(nc);
  });

  /* ---------------- 8B  write first, then compare ---------------- */
  K.show(tl, tSplit, sB, { dur: 0.01 });
  var q = EP.quad(sB, {});
  q["in"](tl, tSplit + 0.05);

  /* "giving everyone ten seconds": each colleague looks down at their own note (a quiet beat between the split and the writing) */
  var tTen = at("running", 15.32) + 2.1;
  q.people.forEach(function (p) { p.glance(tl, tTen, { x: 1, y: 0.5 }, { dur: 0.3, hold: 1.2 }); });

  var tWr = at("write", 19.41);
  q.write(tl, tWr, CELLS);                                   /* all four mark a cell at the same moment */
  var tAny = at("anybody", 20.49);
  q.faceDown(tl, tAny + 0.45);                               /* all four notes turn face down together; no speech anywhere */

  var tCmp = at("compare", 22.05);
  q.out(tl, tCmp, { dur: 0.6 });
  K.hide(tl, tCmp + 0.4, sB, { dur: 0.2 });
  K.show(tl, tCmp, sA, { dur: 0.6 });
  K.fadeIn(tl, tCmp + 0.3, tbNotes.map(function (n) { return n.el; }), { dur: 0.4, y: 0 });
  tbNotes.forEach(function (n) { n.faceUp(tl, tCmp + 0.9); });   /* flip face up at the same moment */

  var tKn = at("knowledge", 23.88);
  /* the lift comes from the library; the glyph is placed here, above the note's outer corner, clear of the colleague's hand */
  function liftWith(nc, t, kind, gx, col) {
    nc.lift(tl, t, null);
    var g = EP.glyph(sA, kind, { x: gx, y: nc.y - 62, w: 64, h: 64, color: col, z: 6 });
    g["in"](tl, t + 0.15);
  }
  liftWith(tbNotes[2], tKn, "page", tbNotes[2].x + NW - 60, "#1c2540");
  var tCo = at("concern", 26.81);
  liftWith(tbNotes[3], tCo, "flag", tbNotes[3].x - 4, "#f1e9d6");

  /* ---------------- 8C  what you saw ---------------- */
  var tBr = at("before_room", 30.17);
  K.ground(tl, tBr - 0.9, "warm", { dur: 0.7 });
  K.hide(tl, tBr - 0.9, sA, { dur: 0.4 });
  K.show(tl, tBr - 0.5, sC, { dur: 0.4 });
  var card = EP.lineCard(sC, { place: "home", show: false });
  card.show(tl, tBr - 0.4, { dur: 0.4 });
  card.labelAt(tl, tBr + 0.1);

  var youS = EP.person(sC, { x: 1700, y: 830, scale: 0.36, look: EP.CAST.you, pose: "shush", face: "neutral" });
  K.enter(tl, tBr - 0.3, youS, { from: "fade", dur: 0.4 });
  var hS = youS.point("headTop");
  var thS = EP.bubble(sC, { kind: "thought", x: hS.x + 6, y: hS.y + 4, text: "", side: "center", w: 140, h: 96 });
  thS["in"](tl, tBr + 0.3);

  card.deepen(tl, at("saw", 33.45));

  var tAdd = at("added", 35.43), cb = [];
  [232, 344, 456].forEach(function (y, i) {
    var b = EP.bubble(sC, { kind: "speech", x: 1668, y: y, text: "C", side: "center", accent: true, w: 84, h: 66 });
    b["in"](tl, tAdd + i * 0.22);
    cb.push(b.el);
  });
  youS.glance(tl, tAdd + 0.3, { x: -1, y: -0.8 }, { dur: 0.25, hold: 1.0 });

  var tCh = at("changed", 37.89);
  ft(tl, cb, { opacity: 1 }, { opacity: 0.25, duration: 0.4, ease: "power1.inOut" }, tCh);
  ft(tl, thS.el, { scale: 1 }, { scale: 1.14, duration: 0.22, ease: "power2.out" }, tCh + 0.3);
  ft(tl, thS.el, { scale: 1.14 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tCh + 0.52);

  var tB = at("show_b", 39.06);
  card.guides(tl, tB, { dur: 0.5 });
  card.ghostOnto(tl, tB + 0.5, "B", { dur: 0.7 });
  /* then complete stillness until K.j0Out */

  K.j0Out(tl);
  K.end();
})();
