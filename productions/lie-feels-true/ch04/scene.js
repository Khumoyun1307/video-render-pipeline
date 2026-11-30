/* ch04 - "Why it feels like evidence" (P09 to P11).  Storyboard v3, ch04 beats 1 to 22 (4A cafe, 4B smoothness, 4C street).
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the storyboard estimates.
   Drift is off for the whole chapter: the hero card and the evidence column are on screen in 4B and must not change size or move on their own.
   Built locally (not in ep.js): the cafe counter, the "one explanation" chip, the slow fill of row 5, the friend inset, paper patches behind labels. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });

  var T = {
    menu: at("menu", 2.3), recognize: at("recognize", 4.9), eyes: at("eyes", 7.0), paragraph: at("paragraph", 8.7),
    make_sense: at("make_sense", 12.6), immediately: at("immediately", 14.3), ease_real: at("ease_real", 15.2), encountered_name: at("encountered_name", 17.3),
    similar: at("similar", 21.3), fluency: at("fluency", 27.3), one_expl: at("one_expl", 28.6), smoothly: at("smoothly", 33.3),
    sounds_right: at("sounds_right", 36.3), weight: at("weight", 40.2),
    useful_clue: at("useful_clue", 44.7), street: at("street", 48.1), visited: at("visited", 51.5), direct_evidence: at("direct_evidence", 54.9),
    invitations: at("invitations", 60.1), copied: at("copied", 61.8), three_enc: at("three_enc", 63.9), mistake: at("mistake", 66.8), same_mistake: at("same_mistake", 68.2)
  };
  var CHALK = "#e9e4d8";

  var sCafe = K.scene("cafe");
  var sMain = K.scene("main");
  var sMap = K.scene("map", { ink: true });
  K.show(tl, 0, sCafe, { dur: 0.01 });
  K.show(tl, 0, sMain, { dur: 0.01 });

  /* =========================== Scene 4A: The menu =========================== */
  /* counter line (drawn in cream on the warm ground): no words anywhere */
  var cLines = [
    K.ink(sCafe, "M130 742 L1790 742", { stroke: 6 }),
    K.ink(sCafe, "M130 762 L1790 762", { stroke: 3 })
  ];
  for (var cx = 230; cx < 1790; cx += 230) if (Math.abs(cx - 420) > 110) cLines.push(K.ink(sCafe, "M" + cx + " 762 L" + cx + " 850", { stroke: 3 }));
  cLines.forEach(function (l, i) { l.draw(tl, 0.1 + i * 0.03, { dur: 0.5 }); });

  var mb = EP.menuBoard(sCafe, { x: 760, y: 140, w: 740, h: 560, rows: 6 });
  var you = EP.person(sCafe, { x: 420, y: 848, scale: 0.62, look: 1, pose: "stand", face: "neutral", id: "you" });
  K.enter(tl, 0.15, you, { from: "fade", dur: 0.4 });
  you.adjust(tl, 0.4, { tilt: -8, down: -4 });
  you.glance(tl, 0.4, "upRight");

  /* beat 1: the board swings in on "a coffee-shop menu" */
  mb.swingIn(tl, T.menu);

  /* row 5's description bars start dim; a local copy of them fills slowly in beat 6 (the library's fillRow would start from empty and pop) */
  var r5 = mb.rows[4], fills = [];
  r5.desc.forEach(function (dr) {
    var c = dr.cloneNode(false);
    c.setAttribute("width", "0"); c.setAttribute("opacity", "0.55");
    dr.parentNode.appendChild(c); fills.push(c);
    dr.setAttribute("opacity", "0.22");
  });

  /* beat 2: one familiar item */
  mb.cup(tl, T.recognize, 2);
  mb.circle(tl, T.recognize + 0.15, 2);
  you.face(tl, T.recognize + 0.2, "smile");

  /* beats 3, 4: the eyes read row 1, then jump over row 3's explanation */
  var hc = you.point("headCentre");
  var readDur = Math.max(0.6, T.paragraph - T.eyes - 0.2);
  var eye = mb.eyePath(tl, T.eyes, [hc.x + 30, hc.y - 18], 0, 2, { readDur: readDur, gap: 0.2 });
  /* the library's jump arc runs on past the board; local version: one arc from the end of row 1 straight to row 3's name (over its explanation) */
  (function () {
    var a = mb.rows[0], b = mb.rows[2], xr = 60 + (740 - 160) * 0.9;
    eye.p2.setAttribute("d", "M" + xr + " " + (a.y + 30) + " Q" + (xr + 90) + " " + ((a.y + b.y) / 2 + 30) + " " + (60 + b.nameW + 30) + " " + (b.y + 9));
  })();
  K.fadeOut(tl, T.ease_real, [eye.p1, eye.p2], { dur: 0.5, from: 0.85 });
  mb.dimDesc(tl, T.paragraph + 0.1, 2);

  /* beat 5: row 3 lifts, "you" points at it */
  mb.lift(tl, T.make_sense, 2);
  you.pose(tl, T.make_sense, "pointUp", { dur: 0.45 });

  /* beat 6: row 3 snaps to full brightness, row 5 fills slowly as a dotted path reaches it */
  mb.snap(tl, T.immediately, 2);
  var svgS = r5.g.parentNode;
  var dotted = K.sv("path", { d: "M60 " + (r5.y + 34) + " L" + (60 + 560) + " " + (r5.y + 34), fill: "none", stroke: CHALK, "stroke-width": 4, "stroke-dasharray": "2 10", "stroke-linecap": "round", opacity: 0.85 }, svgS);
  dotted.style.clipPath = "inset(-20% 100% -20% -20%)";
  K.ft(tl, dotted, { clipPath: "inset(-20% 100% -20% -20%)" }, { clipPath: "inset(-20% -20% -20% -20%)", duration: 1.2, ease: "none" }, T.immediately);
  K.fadeOut(tl, T.ease_real, dotted, { dur: 0.5, from: 0.85 });
  fills.forEach(function (c, j) {
    var w = parseFloat(c.dataset.w);
    K.ft(tl, c, { attr: { width: 0 } }, { attr: { width: w }, duration: 1.2 / fills.length, ease: "none" }, T.immediately + j * 1.2 / fills.length);
  });

  /* beat 7: the ease is real */
  mb.underline(tl, T.ease_real, 2);
  you.pose(tl, T.ease_real, "relaxed", { dur: 0.5 });
  you.face(tl, T.ease_real + 0.1, "relieved");

  /* beat 8: six encounters beside row 3, a faint glow wraps the row */
  mb.pips(tl, T.encountered_name, 2, 6);

  /* =========================== Scene 4B: Smoothness =========================== */
  /* the cafe leaves; warm ground stays; the hero card returns exactly as ch01 left it (answered, 3 pips, glow 3) with the empty evidence column */
  var tSw = T.similar - 0.5;
  K.hide(tl, tSw, sCafe, { dur: 0.4 });
  var card = EP.sentenceCard(sMain, { x: 360, y: 130, answered: true, pips: 3, glow: 3 });
  card["in"](tl, tSw + 0.15, { dur: 0.6 });
  var col = EP.evidenceColumn(sMain, {});
  col["in"](tl, tSw + 0.15);

  card.pulsePips(tl, T.similar + 2.4);                 /* "a familiar statement": the three pips pulse (no new encounter) */
  card.pulsePips(tl, T.similar + 4.7);

  /* beat 10: reading trace, jagged; the label below the strip */
  card.trace(tl, T.fluency, 0.9);
  card.parts.card.querySelector(".ep-sc-trace").style.top = "334px";      /* clear of the check mark */
  var lbFlu = K.write(tl, T.fluency + 0.1, sMain, "processing fluency", { x: 360, y: 740, size: 48, color: "cream", dur: 1.2 });
  /* beat 11: the tag clips to the label's right end */
  var tag = K.obj(sMain, "ch4-tag", { x: 736, y: 748 });
  tag.el.textContent = "one explanation";
  K.fadeIn(tl, T.one_expl, tag.el, { dur: 0.35, y: 0 });
  K.ft(tl, tag.el, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, T.one_expl);

  /* beat 12: pip 4 and a smoother trace; pip 5 a second later and an almost straight trace; glow step 4; the column does not change */
  card.pip(tl, T.smoothly);
  card.trace(tl, T.smoothly + 0.1, 0.45, { dur: 0.9 });
  card.pip(tl, T.smoothly + 1.0, { glow: false });
  card.trace(tl, T.smoothly + 1.1, 0.08, { dur: 0.9 });

  /* beat 13: card and strip glide left without changing size; label and tag glide to the balance and stay */
  var tGl = T.sounds_right;
  K.move(tl, tGl, card, { dx: -200, dur: 1.0, ease: "power2.inOut" });
  K.move(tl, tGl, lbFlu, { dx: 1000 - 360, dy: 190 - 740, dur: 1.0, ease: "power2.inOut" });
  K.move(tl, tGl, tag, { dx: 1000 - 736, dy: 266 - 748, dur: 1.0, ease: "power2.inOut" });
  var bal = EP.balance(sMain, { x: 1230, y: 480, w: 320 });
  bal.draw(tl, tGl + 0.7);

  /* beat 14: the glow condenses into an accent disc that drops on the left pan; right pan holds an empty square; the beam tips left */
  card.glowTo(tl, T.weight, 1, { dur: 0.6 });
  bal.emptySquare(tl, T.weight + 0.1, "right");
  bal.weight(tl, T.weight + 0.2, "left");
  bal.tip(tl, T.weight + 0.75, 16, { dur: 0.8 });
  K.write(tl, T.weight + 0.9, sMain, "smoothness", { x: 975, y: 712, size: 48, color: "cream", dur: 0.8 });

  /* =========================== Scene 4C: The street =========================== */
  var tWipe = T.useful_clue - 0.35;
  K.tx.wipe(tl, tWipe, sMain, sMap, { ground: "paper", dur: 1.0 });
  var tMapIn = tWipe + 0.55;

  var grp = K.obj(sMap, "ch4-grp", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  var m = EP.streetMap(grp, { x: 120, y: 150 });
  m.draw(tl, tMapIn);                                              /* beat 15 */
  var st = m.start;                                                /* map px */
  var P0 = m.pt(st[0], st[1]);
  var walker = K.overhead(grp, { x: P0[0], y: P0[1], look: 1, scale: 0.7, rot: 90, mode: "walk", onPaper: true });
  K.fadeIn(tl, Math.max(tMapIn + 0.9, T.useful_clue + 0.6), walker.el, { dur: 0.4, y: 0 });

  /* beat 16: the friend's street: house, darkened street, the friend waving at its door in a small round inset (eye level) */
  m.house(tl, T.street);
  m.street(tl, T.street + 0.2);
  var inset = K.obj(grp, "ch4-inset", { x: 1440, y: 478, w: 230, h: 230 });
  var door = K.doorway(inset, { x: 112, y: 206, w: 92, h: 158, show: true });
  var friend = EP.person(inset, { x: 150, y: 210, scale: 0.3, look: 4, pose: "wave", face: "smile", onPaper: true, show: true, flip: true });
  K.fadeIn(tl, T.street + 0.3, inset.el, { dur: 0.5, y: 0 });
  friend.wave(tl, T.street + 0.9, { times: 3 });
  var dp = m.pt(m.door[0], m.door[1]);
  var thIn = EP.thread(grp, { from: [dp[0] + 14, dp[1] + 8], to: [1448, 600], bend: -22, stroke: 3, ink: true });
  thIn.draw(tl, T.street + 0.3, { dur: 0.5 });

  /* beat 17: "you" walks to the house three times; each arrival stamps an ink square */
  var DX = (m.door[0] - 10 - st[0]), DY = m.door[1] + 4 - st[1];
  for (var v = 0; v < 3; v++) {
    var t0 = T.visited + v * 1.05;
    m.route(tl, t0, v, { dur: 0.55 });
    if (v) K.fadeIn(tl, t0 - 0.05, walker.el, { dur: 0.1, y: 0 });
    walker.step(tl, t0, { steps: 2, stepDur: 0.22 });
    K.move(tl, t0, walker, { dx: DX + (v - 1) * 9, dy: (v - 1) * 9, dur: 0.55, ease: "power1.inOut" });
    K.move(tl, t0 + 0.55, walker, { dy: (v - 1) * 9 + DY, rot: 0, dur: 0.16, ease: "power1.out" });
    m.stamp(tl, t0 + 0.72, v);
    K.fadeOut(tl, t0 + 0.8, walker.el, { dur: 0.15 });
    if (v < 2) K.move(tl, t0 + 0.97, walker, { dx: 0, dy: 0, rot: 90, dur: 0.01, ease: "none" });
  }
  /* beat 18: label beside the three squares */
  K.write(tl, T.direct_evidence, grp, "direct evidence", { x: 1428, y: 322, size: 48, dur: 1.0 });

  /* beat 19: the map dims and slides up; three people with invitations; "you" at far left */
  var tIv = T.invitations;
  K.ft(tl, grp.el, { opacity: 1, y: 0 }, { opacity: 0.4, y: -60, duration: 0.7, ease: "power2.inOut" }, tIv);
  var FEET = 906;
  var you3 = EP.person(sMap, { x: 200, y: FEET, scale: 0.62, look: 1, pose: "stand", face: "neutral", onPaper: true });
  K.enter(tl, tIv + 0.1, you3, { from: "fade", dur: 0.5 });
  var specs = [{ x: 540, look: 3, seed: 83 }, { x: 980, look: 5, seed: 85 }, { x: 1420, look: 7, seed: 87 }];
  var ppl = [], held = [];
  specs.forEach(function (sp, i) {
    var p = EP.person(sMap, { x: sp.x, y: FEET, scale: 0.62, look: sp.look, pose: "stand", face: "neutral", flip: true, onPaper: true, seed: 300 + i });
    p.pose(tl, tIv - 0.2, "envelope", { dur: 0.2, prop: null });
    ppl.push(p);
    K.enter(tl, tIv + 0.2 + i * 0.25, p, { from: "bottom", dist: 60, dur: 0.6 });
    var inv = EP.invitation(sMap, { x: sp.x - 105, y: FEET - 196, w: 190, seed: sp.seed, rot: i === 1 ? 2 : -3, pip: true });
    inv["in"](tl, tIv + 0.45 + i * 0.25);
    held.push(inv);
  });

  /* beat 20: one original, dashed ring; threads from each copy up to it */
  var orig = EP.invitation(sMap, { x: 825, y: 190, w: 310, seed: 89, rot: 2 });
  orig["in"](tl, T.copied);
  orig.ring(tl, T.copied + 0.5);
  var ths = [];
  [[-60], [0], [60]].forEach(function (d, i) {
    var a = held[i].anchor("top"), b = orig.anchor("bottom");
    var th = EP.thread(sMap, { from: [a[0] + (i === 2 ? -70 : 70), a[1] - 2], to: [b[0] + d[0], b[1] + 6], bend: (i - 1) * -26, stroke: 3, ink: true });
    th.draw(tl, T.copied + 0.7 + i * 0.2, { dur: 0.6 });
    ths.push(th);
  });

  /* beat 21: each says it (scribble only), one after another; the three pips pulse; label */
  ppl.forEach(function (p, i) { p.say(tl, T.three_enc + i * 0.55, "", { scribble: true, hold: 0.8, seed: 61 + i }); });
  held.forEach(function (inv) { inv.pulsePip(tl, T.three_enc + 1.6); });
  var lbThree = K.write(tl, T.three_enc + 0.4, sMap, "three encounters", { x: 130, y: 400, size: 48, color: "accent", ink: true, dur: 1.1 });
  lbThree.el.classList.add("ch4-patch");

  /* beat 22: the same mistake; the threads brighten together; "you" shrugs.
     2026-11-30 (QA S1): label and threads keyed on "All three trace back" so the payoff reads about 1.6 s before the out-fade;
     the shrug stays on "the same mistake" (cue same_mistake). */
  var lbSame = K.write(tl, T.mistake, sMap, "the same mistake", { x: 900, y: 440, size: 48, dur: 0.5 });
  lbSame.el.classList.add("ch4-patch");
  ths.forEach(function (th) { th.pulse(tl, T.mistake + 0.15); });
  you3.pose(tl, T.same_mistake + 0.1, "shrug", { dur: 0.4 });

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
