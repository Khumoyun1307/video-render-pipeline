/* ch01 - "The sentence that gets easier" (P01 to P04): the opening sample.  Storyboard v3, ch01 beats 0 to 22.
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the storyboard estimates.
   Hero objects come from the episode library (assets/ep/ep.js): EP.sentenceCard, EP.planets, EP.evidenceColumn, EP.thread, EP.person.
   Drift is off for the whole chapter (the card and the evidence column must not change size or move on their own);
   scene 1B gets its own slow camera push instead. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });

  /* ---- cue times ---- */
  var T = {
    q_on: at("q_on", 0.6), mercury_link: at("mercury_link", 1.9), solar_system: at("solar_system", 4.9),
    take_second: at("take_second", 6.3), how_sure: at("how_sure", 7.6), reveal: at("reveal", 11.8),
    orbit: at("orbit", 13.6), closer: at("closer", 14.4), atmosphere: at("atmosphere", 17.8), traps_heat: at("traps_heat", 19.1),
    imagine: at("imagine", 20.0), tomorrow: at("tomorrow", 23.0), few_days: at("few_days", 24.3), somewhere_else: at("somewhere_else", 27.3),
    measurement: at("measurement", 28.1), came_from: at("came_from", 30.7), but_sentence: at("but_sentence", 33.7),
    already_knew: at("already_knew", 35.0), nod: at("nod", 36.7), question: at("question", 39.0),
    credibility: at("credibility", 40.7), another: at("another", 44.6)
  };

  var sPl = K.scene("planets");      /* 1A labels and the 1B orbit sketch */
  var sMain = K.scene("main");       /* the card, the column, the people (1A, 1C, 1D) */
  K.show(tl, 0, sPl, { dur: 0.01 });
  K.show(tl, 0, sMain, { dur: 0.01 });

  /* =========================== Scene 1A: Quiz =========================== */
  var CARD_A = { x: 300, y: 230 };                           /* centre (700, 470) */
  var card = EP.sentenceCard(sMain, { x: CARD_A.x, y: CARD_A.y, header: "later" });   /* "encounters" arrives with the pips in 1C */
  card.show(tl, 0);
  var P = EP.planets(sPl, { mode: "labels" });
  P["in"](tl, 0);
  K.fromBlack(tl, 0, { dur: 0.3 });

  card.ruleDraw(tl, T.q_on);                                    /* beat 1 */
  card.invite(tl, T.q_on + 0.1);
  card.underlineMercury(tl, T.mercury_link);                    /* beat 2: the word and its planet */
  var link = EP.thread(sPl, { from: [1114, 452], to: [1356, 394], bend: -18, stroke: 3 });
  link.draw(tl, T.mercury_link + 0.3, { dur: 0.6 });
  P.faintOrbits(tl, T.solar_system);                            /* beat 3 */
  card.invite(tl, T.take_second, { thick: true });              /* beat 4 */
  card.settle(tl, T.how_sure, 4);                               /* beat 5, then H1: nothing moves until the reveal */

  /* =========================== Scene 1B: Why Venus =========================== */
  card.answer(tl, T.reveal);                                    /* beat 6: check, True dims, strike, "Venus" (ends reveal + 1.22 s) */
  P.ringVenus(tl, T.reveal + 0.25);
  link.out(tl, T.reveal);
  card.unUnderline(tl, T.reveal);

  var tOrb = T.orbit;                                           /* beat 7 */
  K.move(tl, tOrb, card, { dx: -1100, dy: 620, rot: -8, dur: 0.6, ease: "power2.in" });
  K.ft(tl, card.el, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "none" }, tOrb + 0.45);      /* off-canvas while away */
  K.ground(tl, tOrb, "diagram", { dur: 0.6 });
  var tArrive = P.toOrbit(tl, tOrb + 0.1, { dur: 1.1 }) - 0.95;
  K.cam.to(tl, tOrb + 0.2, { zoom: 1.025 }, { dur: Math.max(2, T.imagine - tOrb - 0.2), ease: "none" });
  var nts = EP.note(sPl, { x: 160, y: 780, text: "not to scale" });
  nts["in"](tl, tArrive);

  var tCloser = Math.max(T.closer, tArrive);                    /* beat 8 */
  var arr = K.arrow(sPl, { from: [474, 462], to: [150, 462], bend: 10, stroke: 4, head: 20 });
  arr.draw(tl, tCloser, { dur: 0.6 });
  K.write(tl, tCloser + 0.2, sPl, "closer to the Sun", { x: 176, y: 372, size: 44, color: "cream" });

  P.unringVenus(tl, T.atmosphere);
  P.atmosphere(tl, T.atmosphere);                               /* beat 9 */
  K.write(tl, T.atmosphere + 0.2, sPl, "thick atmosphere", { x: 1262, y: 380, size: 44, color: "cream" });
  P.heat(tl, Math.min(T.atmosphere + 0.5, T.traps_heat - 0.2));  /* beat 10: arrows arrive while "...that traps heat" is said */
  K.write(tl, T.traps_heat, sPl, "traps heat", { x: 1262, y: 626, size: 44, color: "cream" });

  /* =========================== Scene 1C: Again and again =========================== */
  var HERO = { x: 360, y: 130 };                                 /* centre (760, 370) */
  var tIn = T.imagine + 0.25;
  K.tx.through(tl, tIn, sPl, null, { ground: "warm", dur: 0.6 });
  K.cam.set(tl, tIn + 0.3, { zoom: 1 });
  /* the same card returns to the hero place (beat 11) */
  K.move(tl, tIn + 0.3, card, { dx: HERO.x - CARD_A.x - 700, dy: HERO.y - CARD_A.y + 500, rot: -6, dur: 0.01, ease: "none" });
  K.move(tl, tIn + 0.35, card, { dx: HERO.x - CARD_A.x, dy: HERO.y - CARD_A.y, rot: 0, dur: 0.8, ease: "power3.out" });
  K.ft(tl, card.el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, tIn + 0.35);
  card.showHeader(tl, tIn + 0.9);
  card.pip(tl, tIn + 1.0, { glow: false });                     /* pip 1 = the quiz itself */
  var col = EP.evidenceColumn(sMain, {});
  col["in"](tl, tIn + 0.65);
  var you = EP.person(sMain, { x: 1330, y: 838, scale: 0.62, look: 1, pose: "stand", face: "neutral", flip: true, id: "you" });
  K.enter(tl, tIn + 0.8, you, { from: "fade", dur: 0.5 });
  if (you.glance) you.glance(tl, tIn + 1.0, "upLeft");

  /* beat 12: a person says it again tomorrow */
  var friend = EP.person(sMain, { x: -260, y: 838, scale: 0.58, look: 4, pose: "side", face: "neutral", id: "friend" });
  K.enter(tl, T.tomorrow - 1.25, friend, { from: "fade", dur: 0.2 });
  friend.walk(tl, T.tomorrow - 1.25, 490, { steps: 2, stepDur: 0.4, end: "stand" });
  var b1 = friend.say(tl, T.tomorrow, "", { scribble: true, keep: true, seed: 43 });
  var cardLeft = function () { return [HERO.x + 14, HERO.y + 330]; };
  var th1 = EP.thread(sMain, { from: [b1.x + b1.w + 4, b1.y + b1.h * 0.45], to: cardLeft(), bend: -30, stroke: 3 });
  th1.draw(tl, T.tomorrow + 0.2, { dur: 0.45 });
  card.pip(tl, T.tomorrow + 0.5);                                /* pip 2, glow step 1 */
  var DAY = { x: HERO.x + 24 + 232 + 3 * 70 + 24, y: HERO.y + 504 };                                   /* day labels sit to the right of the pips: the time of the newest encounter */
  var lbTom = K.write(tl, T.tomorrow, sMain, "tomorrow", { x: DAY.x, y: DAY.y, size: 44, color: "cream" });

  /* beat 13: time passes */
  b1.out(tl, T.few_days);
  th1.out(tl, T.few_days);
  friend.pose(tl, T.few_days, "front", { dur: 0.3 });
  K.move(tl, T.few_days + 0.2, friend, { dx: -260, dur: 0.7, ease: "power2.in" });
  K.fadeOut(tl, T.few_days + 0.3, friend.el, { dur: 0.6 });
  K.fadeOut(tl, T.few_days, lbTom.el, { dur: 0.3 });
  var lbFew = K.write(tl, T.few_days + 0.3, sMain, "a few days later", { x: DAY.x, y: DAY.y, size: 44, color: "cream" });

  /* beat 14: somewhere else, on a screen */
  you.pose(tl, T.somewhere_else - 0.3, "phoneUp", { dur: 0.45 });
  var hand = you.point ? you.point("hand") : { x: 990, y: 700 };
  var th2 = EP.thread(sMain, { from: [hand.x - 14, hand.y - 20], to: [HERO.x + 800, HERO.y + 400], bend: 20, stroke: 3 });
  th2.draw(tl, T.somewhere_else + 0.15, { dur: 0.45 });
  card.pip(tl, T.somewhere_else + 0.45);                         /* pip 3, glow step 2 */

  /* beats 15, 16: nothing arrives in the evidence column */
  col.ghost(tl, T.measurement, 0, "ruler");
  th2.out(tl, T.measurement + 0.2);
  you.pose(tl, T.measurement + 0.2, "stand", { dur: 0.5 });
  col.ghost(tl, T.came_from, 1, "document");

  /* beats 17 to 19: the feeling grows */
  if (you.glance) you.glance(tl, T.but_sentence, "upLeft");
  card.glowTo(tl, T.already_knew, 3);
  card.pulsePips(tl, T.already_knew + 0.3);
  you.nod(tl, T.nod, { times: 1 });
  you.face(tl, T.nod, "smile");

  /* =========================== Scene 1D: The question =========================== */
  K.fadeOut(tl, T.question, lbFew.el, { dur: 0.4 });
  you.face(tl, T.question, "puzzled");                           /* beat 20 */
  if (you.glance) you.glance(tl, T.question, "center");
  K.write(tl, T.credibility, sMain, "credibility?", { x: 1180, y: 250, size: 48, color: "cream" });   /* beat 21 */
  var up = K.arrow(sMain, { from: [1330, 420], to: [1330, 330], bend: 0, stroke: 4, head: 18 });
  up.draw(tl, T.credibility + 0.5, { dur: 0.45 });
  var gp = card.ghostPip(tl, T.another);                         /* beat 22 */
  K.write(tl, T.another + 0.05, sMain, "another encounter", { x: HERO.x + 24 + gp.x + 86, y: HERO.y + 504, size: 44, color: "accent", dur: 0.5 });   /* tableau complete by about +0.55 s: then H2, nothing moves */

  K.j0Out(tl, { hold: 2 / 30 });                                 /* last two frames are clean J0 */
  K.end();
})();
