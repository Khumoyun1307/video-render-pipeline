/* ch02 - "The experiment" (P05 to P06).  Storyboard v3, ch02 beats 1 to 22.
   Scene 2A (desk ground): the door (the hero card turns to 1977 and shrinks into the name tag's place), the list of sixty statements,
   one lifted card with a rail, three topic tabs, a participant who has to judge.  Scene 2B (paper ground, camera 1.5x on lane 1): three sessions.
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the storyboard estimates.
   Drift is off (the hero card is on screen at the door); 2A gets its own slow camera push instead. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ ground: "warm", drift: 0 });

  /* ---- cue times ---- */
  var T = {
    door: at("door", 0.6), name: at("name", 1.5), list: at("list", 3.2), rated: at("rated", 5.3), each_one: at("each_one", 8.3),
    true_false_ends: at("true_false_ends", 9.6), picked: at("picked", 11.3), categories: at("categories", 14.3),
    politics: at("politics", 14.7), arts: at("arts", 15.7), plausible: at("plausible", 17.3), obscure_enough: at("obscure_enough", 19.5),
    judgment: at("judgment", 22.9), obscure: at("obscure", 24.2), sessions: at("sessions", 26.5), two_weeks: at("two_weeks", 28.2),
    again: at("again", 30.8), kept: at("kept", 32.5), others: at("others", 35.1), went_on: at("went_on", 36.8),
    repeated_label: at("repeated_label", 39.8), higher: at("higher", 41.1), true_false: at("true_false", 43.2), no_change: at("no_change", 48.3)
  };
  var W = function (k, i, fb) { var w = K.words(k); return w && w[i] != null ? w[i] : fb; };

  var s1 = K.scene("a");                 /* 2A */
  var s2 = K.scene("b", { ink: true });  /* 2B (paper) */
  K.show(tl, 0, s1, { dur: 0.01 });

  /* =========================== Scene 2A: through the door, the list =========================== */
  /* ---- beat 1: the door.  The hero card (answered, three pips, glow 3) slides in, turns over to its back "1977" ---- */
  var HERO = { x: 560, y: 240 };                                          /* centre (960, 480) */
  var card = EP.sentenceCard(s1, { x: HERO.x, y: HERO.y, answered: true, pips: 3, glow: 3 });
  K.enter(tl, 0, card, { from: "right", dist: 260, dur: 0.2, ease: "power2.out" });
  var tD = Math.max(T.door, 0.3);                                          /* the card is in place before it turns (the real "In" is at 0.17 s) */
  card.flip(tl, tD, "1977");
  K.ground(tl, tD, "desk", { dur: 0.9 });

  /* ---- beat 2: the card (back up) shrinks into the name tag's place; the typeset tag lands with tape ---- */
  var TAG = { x: 150, y: 140, w: 700, h: 72 };
  var nameTag = K.obj(s1, "ep-paper c2-tag", { x: TAG.x, y: TAG.y, w: TAG.w, h: TAG.h, rot: -1 });
  nameTag.el.textContent = "Hasher, Goldstein & Toppino, 1977";
  K.tape(nameTag, { at: "tl", w: 110, x: -34, y: -18, rot: -28 });
  var tMove = T.name;
  K.move(tl, tMove, card, { dx: TAG.x + TAG.w / 2 - 960, dy: TAG.y + TAG.h / 2 - 480, scale: 0.27, rot: -1, dur: 1.0, ease: "power3.inOut" });
  K.enter(tl, tMove + 0.8, nameTag, { from: "drop", dur: 0.45 });
  K.fadeOut(tl, tMove + 0.85, card.el, { dur: 0.3 });

  /* ---- beat 3: a ruled sheet becomes sixty small dashed cards in a 10 x 6 grid ---- */
  var GX0 = 380, GY0 = 268, PX = 116, PY = 73, CW = 104, CH = 62, LIFT = 17;
  var sheet = K.sheet(s1, { x: GX0 - 20, y: GY0 - 24, w: 1200, h: 500, pitch: 70, rot: -1 });
  K.enter(tl, T.list, sheet, { from: "bottom", dur: 0.6 });
  var grp = K.obj(s1, "c2-grp", { x: 0, y: 0, w: 1920, h: 1080 }); grp.el.style.opacity = "1";
  function mini(parent, x, y, seed) {
    var hd = K.obj(parent, "ep-paper ep-dashed c2-mini", { x: x, y: y, w: CW, h: CH });
    EP.bars(hd.el, { x: 12, y: 15, w: 80, lines: 3, seed: seed, pitch: 12, bar: 6 });
    return hd;
  }
  var cards = [], cx = [], cy = [], i, r, c;
  var tFan = T.list + 0.85;
  for (i = 0; i < 60; i++) {
    r = Math.floor(i / 10); c = i % 10;
    var px0 = GX0 + c * PX, py0 = GY0 + r * PY;
    var m = mini(i === LIFT ? s1 : grp, px0, py0, 21 + (i % 19));
    cards.push(m); cx.push(px0 + CW / 2); cy.push(py0 + CH / 2);
    var rr = K.rng(100 + i);
    ft(tl, m.el, { x: 960 - cx[i], y: 480 - cy[i], scale: 0.5, rotation: (rr() - 0.5) * 24, opacity: 0 },
      { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, tFan + i * 0.0065);
  }
  K.fadeOut(tl, tFan + 0.2, sheet.el, { dur: 0.7 });
  var lbl60 = K.write(tl, T.list + 1.4, s1, "60 statements", { x: 826, y: 732, size: 48, color: "cream" });

  /* gentle camera push through 2A (the hero card has left the frame) */
  K.cam.to(tl, tFan + 1.5, { zoom: 1.03 }, { dur: Math.max(2, T.sessions - 0.6 - (tFan + 1.5)), ease: "none" });

  /* ---- beat 4: one card lifts out of the grid to centre-right, the grid dims ---- */
  var lifted = cards[LIFT];
  var LC = { x: 1545, y: 380 };
  K.move(tl, T.rated, lifted, { dx: LC.x - cx[LIFT], dy: LC.y - cy[LIFT], scale: 2.8, rot: 0, dur: 0.9, ease: "power3.inOut" });
  ft(tl, grp.el, { opacity: 1 }, { opacity: 0.35, duration: 0.7, ease: "power1.inOut" }, T.rated);
  ft(tl, grp.el, { x: 0 }, { x: -260, duration: 0.9, ease: "power3.inOut" }, T.rated);       /* the dimmed grid makes room for the rail */
  K.fadeOut(tl, T.rated + 0.1, lbl60.el, { dur: 0.5 });

  /* ---- beats 5, 6: the rating rail; end labels as spoken; the marker swings towards each end and back ---- */
  var rail = EP.rail(s1, { x: LC.x - 220, y: 560, w: 440, mode: "study", note: "schematic, not study data", left: "false", right: "true" });
  rail.draw(tl, T.each_one);
  rail.ends(tl, W("true_false_ends", 1, T.true_false_ends + 0.25), "right");
  rail.ends(tl, W("true_false_ends", 3, T.true_false_ends + 0.75), "left");
  rail.wobble(tl, W("true_false_ends", 3, T.true_false_ends + 0.75) + 0.3);

  /* ---- beat 7: the grid regroups into three loose clusters ---- */
  var CX0 = [560, 810, 1060], CY0 = 346, CP = 74, RP = 50, SC = 0.64;
  var order = []; for (i = 0; i < 60; i++) if (i !== LIFT) order.push(i);
  var rs = K.rng(7);
  for (i = order.length - 1; i > 0; i--) { var j = Math.floor(rs() * (i + 1)), tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
  var sizes = [20, 20, 19], at0 = 0;
  sizes.forEach(function (n, g) {
    var slots = []; for (var q = 0; q < 21; q++) slots.push(q);
    for (var a = slots.length - 1; a > 0; a--) { var b = Math.floor(rs() * (a + 1)), t2 = slots[a]; slots[a] = slots[b]; slots[b] = t2; }
    slots = slots.slice(0, n).sort(function (u, v) { return u - v; });
    for (var k = 0; k < n; k++) {
      var idx = order[at0 + k], sl = slots[k], col = sl % 3, row = Math.floor(sl / 3);
      var tx = CX0[g] + col * CP + CP / 2 + (rs() - 0.5) * 6, ty = CY0 + row * RP + RP / 2 + (rs() - 0.5) * 6;
      K.move(tl, T.picked + (at0 + k) * 0.012, cards[idx], { dx: tx - cx[idx], dy: ty - cy[idx], scale: SC, rot: (rs() - 0.5) * 8, dur: 1.2, ease: "power3.inOut" });
    }
    at0 += n;
  });
  ft(tl, grp.el, { opacity: 0.35 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, T.picked);
  ft(tl, grp.el, { x: -260 }, { x: 0, duration: 1.4, ease: "power2.inOut" }, T.picked);

  /* ---- beat 8: three ink tabs, one per word; the name tag fades ---- */
  var tabs = [["sports", W("categories", 0, T.categories)], ["politics", W("politics", 0, T.politics)], ["the arts", W("arts", 0, T.arts)]];
  var tabEls = tabs.map(function (tb, g) {
    var h = K.obj(s1, "c2-tab", { x: CX0[g] + 111, y: 276 });
    h.el.textContent = tb[0]; gsap.set(h.el, { xPercent: -50 });
    ft(tl, h.el, { opacity: 0, y: -40, xPercent: -50 }, { opacity: 1, y: 0, xPercent: -50, duration: 0.35, ease: "power3.out" }, tb[1]);
    return h;
  });
  K.fadeOut(tl, T.categories, nameTag.el, { dur: 0.5 });

  /* ---- beats 9 to 11: a participant at a small desk weighs a claim ---- */
  var part = EP.person(s1, { x: 270, y: 720, scale: 0.75, look: 2, pose: "sitWrite", face: "neutral", id: "participant" });
  var tb = part.point("table");
  var desk = K.table(s1, { x: tb.x - 10, y: tb.y, w: 300, depth: 40, h: 720 - tb.y, view: "side" });
  K.enter(tl, T.plausible, part, { from: "fade", dur: 0.5 });
  K.enter(tl, T.plausible, desk, { from: "fade", dur: 0.5 });
  K.move(tl, T.plausible, lifted, { rot: -6, dur: 0.8, ease: "power2.inOut" });         /* the lifted card tilts towards them */
  part.face(tl, T.obscure_enough, "uneasy");
  var bw = { w: 150, h: 104, seed: 5, keep: true };
  var bq0 = part.think(tl, T.obscure_enough + 0.3, "", bw);                               /* empty thought bubble rises */
  var bq1 = part.think(tl, T.judgment, "?", { w: 150, h: 104, seed: 5, size: 72, keep: true });   /* the "?" draws in */
  rail.wobble(tl, T.judgment + 0.3);                                                      /* wobbles, stops at the middle */

  /* ---- beat 12: participant, bubble, tabs and clusters fade; the lifted card stays and shrinks to 1.0 ---- */
  var tOb = T.obscure;
  K.fadeOut(tl, tOb, part.el, { dur: 0.6 }); K.fadeOut(tl, tOb, desk.el, { dur: 0.6 });
  bq0.out(tl, tOb, { dur: 0.5 }); bq1.out(tl, tOb, { dur: 0.5 });
  K.fadeOut(tl, tOb, tabEls, { dur: 0.6 });
  ft(tl, grp.el, { opacity: 1 }, { opacity: 0, duration: 0.7, ease: "power1.in" }, tOb);
  K.move(tl, tOb + 0.2, lifted, { scale: 1.0, rot: 0, dur: 0.9, ease: "power2.inOut" });

  /* =========================== Scene 2B: three sessions (paper) =========================== */
  var tw = T.sessions - 0.5, wd = 1.1;
  K.tx.wipe(tl, tw, s1, s2, { dur: wd, dir: "right-to-left", ground: "paper", cam: { x: 420, y: 590, zoom: 1.3 } });
  var tIn = tw + wd / 2 + 0.05;                                            /* the sheet has covered the frame; 2B is on */
  /* rail in 2A leaves with the scene */
  var LX = [200, 740, 1280], CWID = 200, CHGT = 110;
  var cardX = function (l) { return LX[l] + 120; };
  var ROW = { rec: 262, recRail: 394, a: 458, aRail: 590, b: 634 };

  /* lanes ruled in ink (no headers) */
  [0, 1, 2].forEach(function (l) {
    var x0 = LX[l], d = "M" + (x0 + 16) + " 200 H" + (x0 + 424) + " Q" + (x0 + 440) + " 200 " + (x0 + 440) + " 216 V744 Q" + (x0 + 440) + " 760 " + (x0 + 424) + " 760 H" + (x0 + 16) + " Q" + x0 + " 760 " + x0 + " 744 V216 Q" + x0 + " 200 " + (x0 + 16) + " 200 Z";
    var lane = K.ink(s2, d, { ink: true, stroke: 3 }); lane.path.setAttribute("stroke-opacity", "0.5");
    lane.draw(tl, tIn + 0.05 + l * 0.15, { dur: 0.8 });
  });

  /* recurring cards (solid, seed 11) one per lane; pips 1, 2, 3 */
  var rec = [
    EP.studyCard(s2, { x: cardX(0), y: ROW.rec, w: CWID, h: CHGT, outline: "solid", seed: 11, pips: 1 }),
    EP.studyCard(s2, { x: cardX(1), y: ROW.rec, w: CWID, h: CHGT, outline: "solid", seed: 11, pips: 1 }),
    EP.studyCard(s2, { x: cardX(2), y: ROW.rec, w: CWID, h: CHGT, outline: "solid", seed: 11, pips: 2 })
  ];
  /* two dashed new cards per lane (seeds 21 to 39, never pips) */
  var dash = [[21, 22], [23, 24], [25, 26]].map(function (sd, l) {
    return [EP.studyCard(s2, { x: cardX(l), y: ROW.a, w: CWID, h: CHGT, outline: "dashed", seed: sd[0] }),
            EP.studyCard(s2, { x: cardX(l), y: ROW.b, w: CWID, h: CHGT, outline: "dashed", seed: sd[1] })];
  });

  /* beat 13: session one */
  K.enter(tl, tIn + 0.1, rec[0], { from: "right", dist: 620, dur: 0.9 });
  K.enter(tl, tIn + 0.65, dash[0][0], { from: "drop" });
  K.enter(tl, tIn + 0.85, dash[0][1], { from: "drop" });
  var note = EP.note(s2, { x: 200, y: 786, text: "schematic, not study data", ink: true });
  note["in"](tl, tIn + 1.0);

  /* beat 14: two weeks later */
  K.cam.to(tl, T.two_weeks, { x: 960, y: 540, zoom: 1 }, { dur: 1.2, ease: "power2.inOut" });
  var TOPY = 190;
  function bracket(l0, l1, t) {
    var xa = cardX(l0) + CWID / 2, xb = cardX(l1) + CWID / 2;
    var br = K.ink(s2, "M" + xa + " " + (TOPY + 14) + " V" + TOPY + " H" + xb + " V" + (TOPY + 14), { ink: true, stroke: 3 });
    br.draw(tl, t, { dur: 0.6 });
    K.write(tl, t + 0.3, s2, "two weeks", { x: (xa + xb) / 2 - 82, y: TOPY - 62, size: 44 });
  }
  bracket(0, 1, T.two_weeks + 0.2);
  var trail1 = K.ink(s2, "M" + (cardX(0) + CWID + 4) + " " + (ROW.rec + 55) + " C" + (cardX(0) + 300) + " " + (ROW.rec + 10) + " " + (cardX(1) - 100) + " " + (ROW.rec + 10) + " " + (cardX(1) - 4) + " " + (ROW.rec + 55), { ink: true, color: "accent", stroke: 4 });
  trail1.path.setAttribute("stroke-opacity", "0.4");
  K.enter(tl, T.two_weeks + 0.3, rec[1], { from: "left", dist: 540, dur: 0.9 });
  trail1.draw(tl, T.two_weeks + 0.4, { dur: 0.8 });
  rec[1].pip(tl, T.two_weeks + 1.3);
  K.enter(tl, T.two_weeks + 0.9, dash[1][0], { from: "drop" });
  K.enter(tl, T.two_weeks + 1.1, dash[1][1], { from: "drop" });

  /* beat 15: two weeks after that */
  bracket(1, 2, T.again + 0.1);
  var trail2 = K.ink(s2, "M" + (cardX(1) + CWID + 4) + " " + (ROW.rec + 55) + " C" + (cardX(1) + 300) + " " + (ROW.rec + 10) + " " + (cardX(2) - 100) + " " + (ROW.rec + 10) + " " + (cardX(2) - 4) + " " + (ROW.rec + 55), { ink: true, color: "accent", stroke: 4 });
  trail2.path.setAttribute("stroke-opacity", "0.4");
  K.enter(tl, T.again + 0.2, rec[2], { from: "left", dist: 540, dur: 0.9 });
  trail2.draw(tl, T.again + 0.3, { dur: 0.8 });
  rec[2].pip(tl, T.again + 1.2);
  K.enter(tl, T.again + 0.8, dash[2][0], { from: "drop" });
  K.enter(tl, T.again + 1.0, dash[2][1], { from: "drop" });

  /* beat 16: the trail brightens; the recurring card pulses once in each lane in turn */
  ft(tl, [trail1.path, trail2.path], { attr: { "stroke-opacity": 0.4 } }, { attr: { "stroke-opacity": 0.95 }, duration: 0.5, ease: "power2.out" }, T.kept);
  rec.forEach(function (rc, l) { ft(tl, rc.el, { scale: 1 }, { scale: 1.09, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, T.kept + 0.2 + l * 0.2); });

  /* beat 17: the dashed outlines flash once; legend item 1 */
  dash.forEach(function (pair) { pair.forEach(function (dc) {
    ft(tl, dc.el.querySelector("rect"), { attr: { "stroke-width": 2.5 } }, { attr: { "stroke-width": 6 }, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, T.others);
  }); });
  var LEGY = 782;
  var lg1 = EP.studyCard(s2, { x: 960, y: LEGY, w: 84, h: 56, outline: "dashed", seed: 24 });
  var lt1 = K.mk("div", "c2-legtxt", s2.el, "didn’t repeat"); lt1.style.left = "1060px"; lt1.style.top = (LEGY + 4) + "px";
  lg1["in"](tl, T.others + 0.25, { from: "fade", dur: 0.4 }); K.fadeIn(tl, T.others + 0.3, lt1, { dur: 0.5, y: 0 });

  /* beat 18: short rails under the recurring card and one dashed card in every lane, markers at the middle */
  var railsRec = [], railsDash = [], NOTE = "schematic, not study data";
  [0, 1, 2].forEach(function (l) {
    railsRec.push(EP.rail(s2, { x: cardX(l) - 20, y: ROW.recRail, w: 240, mode: "study", note: NOTE, ink: true }));
    railsDash.push(EP.rail(s2, { x: cardX(l) - 20, y: ROW.aRail, w: 240, mode: "study", note: NOTE, ink: true }));
  });
  var tR = T.went_on + 0.1;
  [0, 1, 2].forEach(function (l) { railsRec[l].draw(tl, tR + l * 0.2, { noNote: true }); railsDash[l].draw(tl, tR + 0.1 + l * 0.2, { noNote: true }); });

  /* beat 19: legend item 2 */
  var lg2 = EP.studyCard(s2, { x: 1380, y: LEGY, w: 84, h: 56, outline: "solid", seed: 11, pips: 1 });
  var lt2 = K.mk("div", "c2-legtxt", s2.el, "repeated"); lt2.style.left = "1480px"; lt2.style.top = (LEGY + 4) + "px";
  lg2["in"](tl, T.repeated_label + 0.15, { from: "fade", dur: 0.4 }); K.fadeIn(tl, T.repeated_label + 0.2, lt2, { dur: 0.5, y: 0 });

  /* beat 20: the recurring card's marker steps a little right in lane 2, a little more in lane 3 (single steps) */
  railsRec[1].to(tl, T.higher + 0.1, 0.58);
  railsRec[2].to(tl, T.higher + 0.7, 0.68);

  /* beat 21: the lane-3 recurring card fans into a true card and a false card, each with its own short rail */
  var tTF = T.true_false;
  var fanT = EP.studyCard(s2, { x: 1292, y: ROW.rec, w: CWID, h: CHGT, outline: "solid", seed: 11, pips: 3 });
  var fanF = EP.studyCard(s2, { x: 1508, y: ROW.rec, w: CWID, h: CHGT, outline: "solid", seed: 11, pips: 3 });
  K.fadeOut(tl, tTF, rec[2].el, { dur: 0.35 });
  K.fadeOut(tl, tTF, railsRec[2].el, { dur: 0.35 });
  ft(tl, fanT.el, { x: 108, rotation: 2, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, tTF + 0.1);
  ft(tl, fanF.el, { x: -108, rotation: -2, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, tTF + 0.1);
  fanT.tag(tl, W("true_false", 1, tTF + 0.25), "true", { x: 6, y: -46 });
  fanF.tag(tl, W("true_false", 3, tTF + 1.0), "false", { x: 6, y: -46 });
  var railT = EP.rail(s2, { x: 1292, y: ROW.recRail, w: 200, mode: "study", note: NOTE, ink: true, at: 0.55 });
  var railF = EP.rail(s2, { x: 1508, y: ROW.recRail, w: 200, mode: "study", note: NOTE, ink: true, at: 0.28 });
  railT.draw(tl, tTF + 0.8, { noNote: true }); railF.draw(tl, tTF + 1.0, { noNote: true });
  railT.to(tl, tTF + 1.9, 0.63);
  railF.to(tl, tTF + 2.1, 0.36);

  /* beat 22: a flat ink level line joins the three dashed cards' markers */
  var lvl = K.ink(s2, "M" + (cardX(0) + 100) + " " + (ROW.aRail + 1) + " H" + (cardX(2) + 100), { ink: true, stroke: 3 });
  lvl.draw(tl, T.no_change + 0.1, { dur: 1.1 });

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
