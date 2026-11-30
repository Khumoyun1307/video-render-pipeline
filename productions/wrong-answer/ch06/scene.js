/* ch06 - P15 to P16 "One person breaks the pattern". Storyboard v2, Part 2, ch06 beats 1 to 15.
   Every narration-dependent time comes from K.at(cue, fallback). Drift off: the line card is on screen throughout. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var CR = "#9a8760";                          /* connector tone: visible on the dark wall and on the cream card */

  /* ================= 6A  the opening again (warm ground, the room of ch01 1B) ================= */
  var s1 = K.scene("one");
  K.show(tl, 0, s1);
  var card = EP.lineCard(s1, { place: "home" });
  card.show(tl, 0.05, { dur: 0.4 });                 /* fades in at Home, done by the first word */

  var tAgain = at("again", 0.49);
  card.to(tl, tAgain, { place: "room" }, { dur: 1.0 });
  var room = EP.room(s1, {});
  room["in"](tl, tAgain + 0.1, { dur: 0.8 });
  var row = EP.seatRow(s1, {});
  [0, 1, 2, 3].forEach(function (i) { row.glance(tl, 0.01, i, "up", { dur: 0.01 }); });
  row.rise(tl, tAgain + 0.25, { stagger: 0.1 });
  var th4 = row.think(tl, tAgain + 1.0, 3, "", { dx: 70, dy: 40 });
  card.labelAt(tl, tAgain + 1.0);

  var tFirstWords = at("the_first", 3.63);
  row.order(tl, tFirstWords, { hold: 0.4 });

  /* the three answers, in seat order, on the narrator's words */
  var tc = [at("first_c", 5.35), at("second_a", 7.17), at("third_c", 9.75)], letters = ["C", "A", "C"], bub = [];
  tc.forEach(function (t, i) {
    bub.push(row.say(tl, t - 0.04, i, letters[i]));
    if (i === 1) {
      row.glance(tl, t, 3, { x: -1, y: -0.1 }, { dur: 0.22, hold: 1.1 });
      row.face(tl, t + 0.05, 3, "surprised");
      row.face(tl, t + 0.95, 3, "neutral");
    } else row.glance(tl, t, 3, { x: -1, y: -0.2 * (2 - i) }, { dur: 0.22 });
  });
  row.glance(tl, tc[2] + 0.8, 3, "up", { dur: 0.3 });

  /* connectors: each bubble to the right end of its bar (C, A, C); none to B. Drawn in front of the card, thin. */
  var tNobody = at("nobody", 10.71), ends = [card.endXY("C"), card.endXY("A"), card.endXY("C")], cons = [];
  ends.forEach(function (e, i) {
    var a = row.bubbleAt(i), x0 = a.x + 10, y0 = a.y - 112;
    var d = "M" + x0 + " " + y0 + " Q" + ((x0 + e.x) / 2 + 60) + " " + (Math.min(y0, e.y) - 6) + " " + e.x + " " + e.y;
    var ln = K.ink(s1, d, { color: CR, stroke: 3 });
    ln.el.style.zIndex = 5;
    ln.draw(tl, tNobody + i * 0.15, { dur: 0.6 });
    cons.push(ln.el);
  });
  row.poseAt(tl, tNobody + 0.5, 3, "hesitate", { dur: 0.4 });

  /* "feel the same to say": your turn; the empty speech bubble, endpoint guides at 40 %, You sits a little straighter */
  var tSay = at("say_b", 13.73);
  K.fadeOut(tl, tSay - 0.3, cons, { dur: 0.4 });
  var emp = row.empty(tl, tSay + 0.05, 3);
  card.guides(tl, tSay + 0.1, { opacity: 0.4, dur: 0.6 });
  row.poseAt(tl, tSay, 3, "sitFront", { dur: 0.35 });
  row.glance(tl, tSay + 0.1, 3, "up", { dur: 0.25 });

  /* ================= 6B  one break in the agreement (cream paper, ink) ================= */
  var s2 = K.scene("two");
  var tAsch = at("asch_found", 16.39);
  K.tx.wipe(tl, tAsch - 0.95, s1, s2, { ground: "paper" });

  var lab = EP.label(s2, { x: 150, y: 130, text: "Illustration", paper: true });
  lab["in"](tl, tAsch + 0.1);
  var tag = K.tag(s2, { x: 150, y: 800, text: "Asch, 1955", ink: true });
  K.fadeIn(tl, tAsch + 0.2, tag.el, { dur: 0.5, y: 0 });

  var mini = EP.lineCard(s2, { place: "mini", x: 1139, y: 400, ink: true, show: true });
  var r1 = EP.chainRow(s2, { xs: [300, 480, 660], y: 330, letters: ["C", "C", "C"], partX: 900, tilt: 16 });
  r1.draw(tl, tAsch);

  var tBroke = at("broke", 18.73);
  var r2 = EP.chainRow(s2, { xs: [300, 480, 660], y: 560, letters: ["C", "A", "C"], partX: 900, tilt: 16 });
  var d2 = r2.draw(tl, tBroke - 0.7);
  /* the bar snaps on both sides of A: the segment under A drops 8 px, breaking both joints */
  K.ft(tl, r2.segs[1].el, { y: 0, opacity: 1 }, { y: 8, opacity: 0.6, duration: 0.4, ease: "power2.out" }, tBroke + 0.7);

  var tLess = at("less_often", 21.35);
  r2.loosen(tl, tLess, { tiltTo: 8 });

  var tLbl = at("less_lbl", 23.49);
  var less = K.obj(s2, "c6-less", { x: 852, y: 625, w: 260, show: false });
  less.el.textContent = "less often";
  K.fadeIn(tl, tLbl, less.el, { dur: 0.5, y: 0 });

  var tDis = at("dissenter", 25.43);
  r2.ring(tl, tDis, 1);

  /* producer review round 2: no connector. The ringed A bubble is answered on the card by a ring round the letter A and one pulse of bar A,
     while the faint guides show A falling short of the reference. */
  var tWrong = at("different_wrong", 26.78), eA = mini.endXY("A"), eR = mini.endXY("R"), eRL = mini.endXY("R", { side: "left" });
  var eB = mini.endXY("B"), eC = mini.endXY("C");
  mini.ring(tl, tWrong, "A", { dur: 0.6 });
  mini.pulsePair(tl, tWrong + 0.5, ["A"]);

  /* faint guides from the reference: first to A's row, then on to B */
  var gsv = K.obj(s2, "c6-guides", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  gsv.el.setAttribute("data-layout-ignore", ""); gsv.el.style.zIndex = 5; gsv.el.style.pointerEvents = "none";
  var gSvg = K.sv("svg", { width: 1920, height: 1080, viewBox: "0 0 1920 1080" }, gsv.el);
  var yTop = eR.y - 22, yA = eA.y + 20, yB = eB.y + 22, guides = [];
  [eRL.x, eR.x].forEach(function (x) {
    var ln = K.sv("line", { x1: x, x2: x, y1: yTop, y2: yTop, stroke: "#1c2540", "stroke-width": 3, "stroke-dasharray": "12 8", opacity: 0.4 }, gSvg);
    guides.push(ln);
    K.ft(tl, ln, { attr: { y2: yTop }, opacity: 0 }, { attr: { y2: yA }, opacity: 0.4, duration: 0.7, ease: "power2.inOut" }, tWrong + 0.2);
  });
  var tRight = at("right_answer", 29.43);
  guides.forEach(function (ln) { K.ft(tl, ln, { attr: { y2: yA } }, { attr: { y2: yB }, duration: 0.7, ease: "power2.inOut" }, tRight); });

  mini.pulsePair(tl, tRight + 0.75, ["R", "B"]);
  var tDrift = at("disagreement", 32.09);
  r2.spread(tl, tDrift, 70);

  var tMore = at("more_than_one", 35.95);
  r2.admit(tl, tMore, 605);
  K.ft(tl, less.el, { x: 0 }, { x: -270, duration: 0.9, ease: "power2.inOut" }, tMore);
  K.ft(tl, r2.part.el, { filter: "brightness(1)" }, { filter: "brightness(1.18)", duration: 0.6, ease: "power1.inOut" }, tMore + 0.3);

  K.j0Out(tl);
  K.end();
})();
