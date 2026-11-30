/* ch05 - "How far does it go? Knowledge" (P12).  Storyboard v3, ch05 beats 1 to 14 (5A knowing the answer on felt, 5B two trays on paper).
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the storyboard estimates.
   Built locally (not in ep.js): the table and the closed book, the glow halo of the study card, the name chip, the knowledge-test sheet with ticks,
   the vertical truth rail, the two trays with their cards, their false marks and guide line.
   EP rules (producer review): fill the frame; meaning labels 40 px or more (44 here), honesty notes 36 px. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm" });

  var T = {
    knowledge: at("knowledge", 1.5), loses_pull: at("loses_pull", 5.7), already_know: at("already_know", 8.7), fazio: at("fazio", 11.7),
    boosted: at("boosted", 13.9), knowledge_test: at("knowledge_test", 19.5), knew_fact: at("knew_fact", 22.0),
    lower: at("lower", 23.7), truth_label: at("truth_label", 25.0), knew_how: at("knew_how", 28.0), lacked: at("lacked", 31.9),
    known_false: at("known_false", 34.9), repeated_higher: at("repeated_higher", 36.2), new_tag: at("new_tag", 38.7)
  };

  var sFelt = K.scene("felt");
  var sPaper = K.scene("paper", { ink: true });
  K.show(tl, 0, sFelt, { dur: 0.01 });
  K.ground(tl, 0.05, "felt", { dur: 0.5 });                         /* J0 -> felt, done before the first word */

  /* =========================== Scene 5A: Knowing the answer =========================== */
  var FLOOR = 840, TABLE_Y = 780;
  var table = K.table(sFelt, { x: 1140, y: TABLE_Y, w: 1240, depth: 60, h: FLOOR - TABLE_Y, view: "front" });
  K.fadeIn(tl, 0.15, table.el, { dur: 0.5, y: 0 });

  /* the card (1.5x, centre about (900, 360)) and its glow halo: step 2 at the start, gone at "loses its pull", step 2 again at beat 5 */
  var CX = 900, CY = 360, CW = 540, CH = 330;
  var halo = K.obj(sFelt, "ch5-glow", { x: CX - 640, y: CY - 480, w: 1280, h: 960 });
  var card = EP.studyCard(sFelt, { x: CX - CW / 2, y: CY - CH / 2, w: CW, h: CH, outline: "solid", seed: 11, pips: 2, rot: -1.5 });

  var you = EP.person(sFelt, { x: 395, y: FLOOR, scale: 0.78, look: 1, pose: "sitBook", face: "neutral", id: "you" });
  K.enter(tl, 0.3, you, { from: "fade", dur: 0.5 });

  /* beat 1 */
  K.ft(tl, halo.el, { opacity: 0 }, { opacity: EP.GLOW[2], duration: 0.8, ease: "power1.inOut" }, T.knowledge);
  card["in"](tl, T.knowledge, { from: "drop" });
  K.ft(tl, card.el, { y: 0 }, { y: -10, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, T.knowledge + 0.8);   /* a gentle float */

  /* beat 2: "you" looks from the book to the card, confident; the glow dims to nothing */
  you.glance(tl, T.loses_pull - 0.2, "upRight", { hold: 3 });
  you.face(tl, T.loses_pull, "confident");
  K.ft(tl, halo.el, { opacity: EP.GLOW[2] }, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, T.loses_pull);

  /* beat 3: closes the book with a nod; the closed book is set down on the table and stays there (audit) */
  you.pose(tl, T.already_know, "sitBookClosed", { dur: 0.5 });
  you.nod(tl, T.already_know + 0.4, { times: 1 });
  var bk = K.obj(sFelt, "ch5-book", { x: 575, y: TABLE_Y - 62, w: 150, h: 64 });
  var bsv = K.sv("svg", { "class": "k-svg", width: 150, height: 64, viewBox: "0 0 150 64" }, bk.el);
  K.sv("path", { d: "M14 8 L150 8 L136 40 L0 40 Z", fill: "#3a4766", stroke: "#1c2540", "stroke-width": 4, "stroke-linejoin": "round" }, bsv);
  K.sv("path", { d: "M0 40 L136 40 L136 56 L0 56 Z", fill: "#efe7d3", stroke: "#1c2540", "stroke-width": 4, "stroke-linejoin": "round" }, bsv);
  K.sv("path", { d: "M0 48 L136 48", stroke: "#1c2540", "stroke-opacity": 0.35, "stroke-width": 2 }, bsv);
  K.fadeIn(tl, T.already_know + 1.2, bk.el, { dur: 0.3, y: 0 });
  you.pose(tl, T.already_know + 1.2, "sit", { dur: 0.4, prop: null });

  /* beat 4: the name tag lands top-left */
  var tag = K.obj(sFelt, "ch5-name", { x: 150, y: 140 });
  tag.el.textContent = "Fazio et al., 2015";
  K.enter(tl, T.fazio, tag, { from: "top", dist: 60, dur: 0.4 });

  /* beat 5: third pip, glow back; a rail under the card (marker steps a little right) with its note (36 px). "You" does not change. */
  card.pip(tl, T.boosted);
  K.ft(tl, halo.el, { opacity: 0 }, { opacity: EP.GLOW[2], duration: 0.8, ease: "power1.inOut" }, T.boosted + 0.05);
  var rail = EP.rail(sFelt, { x: CX - 270, y: 628, w: 540, mode: "study", note: "schematic, not study data", at: 0.36 });
  rail.note.style.fontSize = "36px";
  rail.draw(tl, T.boosted + 0.3);
  rail.to(tl, T.boosted + 1.4, 0.47);

  /* beat 6: the separate test sheet (1.4x) slides onto the table; three rows ticked in ink; label above */
  var k = 1.4, SW = Math.round(240 * k), SH = Math.round(300 * k), SX = 1430, SY = TABLE_Y - 62 - SH;
  var sheet = K.obj(sFelt, "ep-paper", { x: SX, y: SY, w: SW, h: SH, rot: 1 });
  var ticks = [], r;
  for (r = 0; r < 3; r++) {
    var ry = Math.round((62 + r * 82) * k);
    var bx = K.sv("svg", { "class": "k-svg", width: SW, height: Math.round(60 * k), viewBox: "0 0 " + SW + " " + Math.round(60 * k) }, sheet.el);
    bx.style.left = "0px"; bx.style.top = Math.round(ry - 14 * k) + "px"; bx.setAttribute("data-layout-ignore", "");
    K.sv("rect", { x: 26 * k, y: 8 * k, width: 38 * k, height: 38 * k, rx: 5, fill: "none", stroke: "#1c2540", "stroke-width": 4 }, bx);
    EP.bars(sheet.el, { x: Math.round(84 * k), y: ry, w: Math.round(130 * k), lines: 2, seed: 120 + r, pitch: Math.round(24 * k), bar: 16 });
    ticks.push(K.ink(sheet, "M" + (32 * k) + " " + (ry + 14 * k) + " L" + (42 * k) + " " + (ry + 28 * k) + " L" + (62 * k) + " " + (ry - 2 * k), { ink: true, stroke: 8 }));
  }
  sheet.el.style.zIndex = "1";
  K.enter(tl, T.knowledge_test, sheet, { from: "right", dist: 340, dur: 0.8 });
  you.glance(tl, T.knowledge_test + 0.5, "right", { hold: 3, head: 4 });          /* looks over at the sheet; face stays confident */
  ticks.forEach(function (tk, i) { tk.draw(tl, T.knowledge_test + 0.9 + i * 0.4, { dur: 0.3 }); });
  var lbTest = K.obj(sFelt, "ch5-lab", { x: 1240, y: SY - 62 });
  lbTest.el.textContent = "separate knowledge test";
  lbTest.el.style.fontSize = "44px";
  K.fadeIn(tl, T.knowledge_test + 0.5, lbTest.el, { dur: 0.5, y: 0 });

  /* beat 7: a thin line links one ticked row to the card; label under the line */
  var link = EP.thread(sFelt, { from: [SX + 8, SY + 138], to: [CX + CW / 2 - 10, CY + CH / 2 - 6], bend: -26, stroke: 3 });
  link.draw(tl, T.knew_fact, { dur: 0.6 });
  K.write(tl, T.knew_fact + 0.3, sFelt, "knew the relevant fact", { x: 740, y: 545, size: 44, color: "cream", dur: 0.9 });

  /* =========================== Scene 5B: Two trays =========================== */
  var tWipe = T.lower - 0.45;
  K.tx.wipe(tl, tWipe, sFelt, sPaper, { ground: "paper", dur: 1.0 });
  var tIn = tWipe + 0.55;

  /* vertical truth rail (arrow up, no numerals, no ticks) */
  var rl = K.arrow(sPaper, { from: [250, 740], to: [250, 196], bend: 0, ink: true, stroke: 6, head: 28 });
  rl.draw(tl, tIn, { dur: 0.9 });
  var trayA = K.obj(sPaper, "ch5-tray", { x: 400, y: 200, w: 700, h: 540 });
  var trayB = K.obj(sPaper, "ch5-tray", { x: 1120, y: 200, w: 670, h: 540 });
  K.fadeIn(tl, tIn + 0.3, [trayA.el, trayB.el], { dur: 0.6, y: 0 });
  var note = EP.note(sPaper, { x: 400, y: 758, text: "schematic, not study data", ink: true });
  note.el.style.fontSize = "36px";
  note["in"](tl, tIn + 0.6);
  var lbTruth = K.obj(sPaper, "ch5-lab ch5-on-paper", { x: 120, y: 754 });
  lbTruth.el.textContent = "truth rating";
  lbTruth.el.style.fontSize = "44px";
  K.fadeIn(tl, T.truth_label, lbTruth.el, { dur: 0.5, y: 0 });

  /* beat 10: four false-claim cards drop into tray A and settle low; guide line from the rail marks the level; label inside the tray's top */
  var A0 = 432, AP = 165, AY = 580, B0 = 1160, BP = 150, BY = 290, CWc = 140, CHc = 98;
  var guide = K.obj(sPaper, "ch5-guide", { x: 266, y: AY + 49, w: 820 });
  K.fadeIn(tl, T.knew_how + 0.2, guide.el, { dur: 0.6, y: 0 });
  var cardsA = [], cardsB = [], i;
  function falseCard(x, y, seed, t) {
    var c = EP.studyCard(sPaper, { x: x, y: y, w: CWc, h: CHc, outline: "solid", seed: seed, rot: 0 });
    c["in"](tl, t, { from: "drop" });
    var xm = K.ink(c, "M6 6 L26 26 M26 6 L6 26", { ink: true, stroke: 5 });      /* marked false: a small ink cross at the corner */
    xm.draw(tl, t + 0.45, { dur: 0.3 });
    return c;
  }
  for (i = 0; i < 4; i++) cardsA.push(falseCard(A0 + i * AP, AY, 31 + i * 2, T.knew_how + 0.1 + i * 0.18));
  K.write(tl, T.knew_how + 0.1, sPaper, "knew how to evaluate", { x: 424, y: 214, size: 44, dur: 1.3 });

  /* beat 11: four cards drop into tray B at a clearly higher band; label over tray B */
  for (i = 0; i < 4; i++) cardsB.push(falseCard(B0 + i * BP, BY, 51 + i * 2, T.lacked + 0.1 + i * 0.18));
  var lbB = K.write(tl, T.lacked + 0.1, sPaper, "lacked the knowledge to evaluate", { x: 1140, y: 214, size: 44, dur: 1.6 });

  /* beat 12: the camera pushes 1.25x into tray A; tray B's label fades (so nothing is cut), its cards stay visible at reduced opacity */
  K.cam.to(tl, T.known_false, { x: 740, y: 590, zoom: 1.25 }, { dur: 1.1 });
  K.ft(tl, lbB.el, { opacity: 1 }, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, T.known_false);
  K.ft(tl, [trayB.el].concat(cardsB.map(function (c) { return c.el; })), { opacity: 1 }, { opacity: 0.5, duration: 0.8, ease: "power1.inOut" }, T.known_false);

  /* beat 13: cards 1 and 3 get an accent pip and the tag "repeated" (above the card) and rise ONE small step, still far below tray B's band */
  [0, 2].forEach(function (kk, j) {
    var c = cardsA[kk], t = T.repeated_higher + j * 0.25;
    c.pip(tl, t);
    var tg = c.tag(tl, t + 0.1, "repeated", { x: 2, y: -72 });
    tg.style.opacity = "0"; tg.style.fontSize = "40px";
    K.move(tl, t + 0.5, c, { dy: -55, dur: 0.7, ease: "power2.inOut" });
  });
  /* beat 14: the other two get "new" */
  [1, 3].forEach(function (kk, j) {
    var tg = cardsA[kk].tag(tl, T.new_tag + j * 0.2, "new", { x: 2, y: CHc + 8 });
    tg.style.opacity = "0"; tg.style.fontSize = "40px";
  });

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
