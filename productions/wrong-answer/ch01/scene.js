/* ch01 - P01 to P05 "Your turn" (the opening sample). Storyboard v2, Part 2, ch01 beats 0 to 26.
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the provisional times (timing/ch01_words.txt).
   Drift is off for the whole chapter: the line card is on screen throughout, and both pauses are frozen frames. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var s = K.scene("one");
  gsap.set(s.el, { autoAlpha: 1 });                 /* visible on frame 0: the task is complete from the first frame */
  var CR = "#b9a988";

  /* ---------- 1A  the task: complete on frame 0 ---------- */
  var card = EP.lineCard(s, { place: "home", show: true });
  var q = K.obj(s, "q-text", { x: 260, y: 138, w: 1400, show: true });
  q.el.textContent = "Which line matches the one at the top?";

  var tQ = at("q_line", 0.5);
  card.pulseRef(tl, tQ, { dur: 0.6 });
  var tA = at("abc_a", 3.27), tB = at("abc_b", 3.7), tC = at("abc_c", 4.14);
  var u1 = card.underline(tl, tA, "A"), u2 = card.underline(tl, tB, "B"), u3 = card.underline(tl, tC, "C");
  /* QA S3 (2026-11-30): C's underline finishes (0.25 s, done by about 5.93 s) and all three underlines hold unchanged through the
     frozen pause (a static frame is still frozen); they fade together on "Keep", as You enters */
  var tP = at("private", 4.81);
  /* beat 5: frozen frame from the end of C's underline (tC + 0.25) to keep: nothing is scheduled in that span */

  var tKeep = at("keep", 6.66);
  K.fadeOut(tl, tKeep, [u1, u2, u3], { dur: 0.3 });
  var youS = EP.person(s, { x: 1700, y: 830, scale: 0.36, look: EP.CAST.you, pose: "shush", face: "neutral" });
  K.enter(tl, tKeep, youS, { from: "fade", dur: 0.4 });
  var hS = youS.point("headTop");
  var thS = EP.bubble(s, { kind: "thought", x: hS.x + 6, y: hS.y + 4, text: "", side: "center", w: 140, h: 96 });
  thS["in"](tl, tKeep + 0.35);

  /* ---------- 1B  the room ---------- */
  var tRoom = at("room", 9.94);
  K.fadeOut(tl, tRoom, q.el, { dur: 0.4 });
  card.to(tl, tRoom, { place: "room" }, { dur: 1.0 });
  K.fadeOut(tl, tRoom + 0.1, [youS.el, thS.el], { dur: 0.35 });
  var room = EP.room(s, {});
  room["in"](tl, tRoom + 0.1, { dur: 0.8 });          /* the place changes: from bare ground (the task) to the room */
  var row = EP.seatRow(s, {});
  [0, 1, 2, 3].forEach(function (i) { row.glance(tl, 0.01, i, "up", { dur: 0.01 }); });
  row.rise(tl, tRoom + 0.25, { stagger: 0.1 });
  var th4 = row.think(tl, tRoom + 1.0, 3, "", { dx: 70, dy: 40 });
  card.labelAt(tl, tRoom + 1.0);

  var tOrd = at("others_first", 12.25);
  row.order(tl, tOrd, { hold: 1.2 });
  [0, 1, 2].forEach(function (i) { row.poseAt(tl, tOrd + 0.1 + i * 0.1, i, "sitFront", { dur: 0.3 }); });

  /* the group's answers, in seat order, in the silent slot (voiced clips or captions only: the picture is the same) */
  var cs = [at("c1", 15.89), at("c2", 16.99), at("c3", 18.09)], bub = [];
  cs.forEach(function (t, i) {
    bub.push(row.say(tl, t, i, "C"));                 /* pops on the voice onset, never before */
    row.glance(tl, t, 3, { x: -1, y: -0.2 * (2 - i) }, { dur: 0.22 });
  });
  row.glance(tl, cs[2] + 0.7, 3, "up", { dur: 0.3 });

  var tLook = at("look_b", 19.29);
  var ringB = card.ring(tl, tLook, "B", { dur: 0.6 });
  var tPick = at("picked", 21.02);
  ft(tl, th4.el, { scale: 1 }, { scale: 1.12, duration: 0.22, ease: "power2.out" }, tPick);
  ft(tl, th4.el, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tPick + 0.22);

  /* QA S2 (2026-11-30): the connectors are drawn ABOVE the card (z 4: card 3, bubbles 5) in solid navy ink with a cream edge (so the
     short stretch between a bubble and the card's lower edge reads on the dark wall too). Each rises from its bubble onto the card,
     runs along the empty paper strip under bar C (about y 440) and turns up into the right end of bar C from below, so all three
     visibly arrive at C's end without running along a bar or crossing a letter (before, they ran under the card and only stubs showed) */
  var tThree = at("three_say", 23.26), cEnd = card.endXY("C"), cons = [];
  [{ color: "#f1e9d6", stroke: 8 }, { color: "#1c2540", stroke: 4 }].forEach(function (st) {     /* all cream edges first, then all cores */
    [0, 1, 2].forEach(function (i) {
      var a = row.bubbleAt(i), x0 = a.x, y0 = a.y - 108;
      var ex = cEnd.x + 3, ey = cEnd.y + 11;
      var d = "M" + x0 + " " + y0 + " C" + x0 + " " + (y0 - 42) + " " + (ex + 12) + " 456 " + ex + " " + ey;
      var ln = K.ink(s, d, st);
      ln.el.style.zIndex = 4;
      ln.draw(tl, tThree + i * 0.12, { dur: 0.55 });
      cons.push(ln.el);
    });
  });

  var tCheck = at("check", 24.29);
  row.poseAt(tl, tCheck, 3, "hesitate", { dur: 0.35 });
  row.face(tl, tCheck, 3, "flat");
  row.glance(tl, tCheck + 0.1, 3, "left", { dur: 0.25, hold: 0.45 });
  K.fadeOut(tl, tCheck + 0.6, cons, { dur: 0.4 });

  var tTurn = at("your_turn", 26.06);
  var pool = row.pool(tl, tTurn, 3);
  var emp = row.empty(tl, tTurn + 0.05, 3);
  row.poseAt(tl, tTurn, 3, "sitFront", { dur: 0.3 });
  row.glance(tl, tTurn + 0.1, 3, "up", { dur: 0.25 });

  var tLoud = at("out_loud", 27.54);
  ft(tl, emp.el, { scale: 1 }, { scale: 1.14, duration: 0.2, ease: "power2.out" }, tLoud + 0.5);
  ft(tl, emp.el, { scale: 1.14 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tLoud + 0.7);
  row.poseAt(tl, tLoud + 0.2, 3, "hesitate", { dur: 0.4 });
  row.face(tl, tLoud + 0.2, 3, "uneasy");
  /* beat 18: frozen frame from "loud" end to the guides (1.0 s): nothing is scheduled in that span */
  var tHold = at("hold", 29.09), tG = at("guides", tHold + 1.0);
  card.guides(tl, tG, { dur: 0.55 });
  card.ghostOnto(tl, tG + 0.55, "B", { dur: 0.7 });

  /* ---------- 1C  alone, then in front of everyone ---------- */
  var tSame = at("same_length", 31.59);
  card.ghostFlash(tl, tSame + 0.5);
  card.clearMarks(tl, tSame + 1.5, { dur: 0.4 });
  K.fadeOut(tl, tSame + 1.5, ringB, { dur: 0.4 });

  var tAlone = at("alone", 34.87);
  row.sink(tl, tAlone, { dur: 0.8 });
  room.out(tl, tAlone + 0.2, { dur: 0.8 });
  K.fadeOut(tl, tAlone, bub.map(function (b) { return b.el; }).concat([emp.el, th4.el, pool.el]), { dur: 0.4 });
  card.labelOut(tl, tAlone);
  card.to(tl, tAlone + 0.2, { place: "home" }, { dur: 1.0 });
  ft(tl, [youS.el, thS.el], { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, tAlone + 0.9);

  var tHard = at("hard_part", 37.89);
  card.to(tl, tHard, { x: 140, y: 180, scale: 0.57 }, { dur: 1.0 });
  card.labelAt(tl, tHard + 1.0);
  K.fadeOut(tl, tHard, [youS.el, thS.el], { dur: 0.35 });
  var youM = EP.person(s, { x: 1300, y: 830, scale: 0.6, look: EP.CAST.you, pose: "front", face: "neutral" });
  K.enter(tl, tHard + 0.3, youM, { from: "fade", dur: 0.5 });
  var hM = youM.point("headTop");
  var empM = EP.bubble(s, { kind: "speech", x: hM.x, y: hM.y - 4, text: "", side: "center", accent: true, empty: true });
  empM["in"](tl, tHard + 0.7);

  var tFront = at("front_of", 40.73), grp = [], gb = [];
  [{ who: "amir", x: 960, sc: 0.55, flip: false }, { who: "bea", x: 1100, sc: 0.48, flip: false, y: 770 }, { who: "cole", x: 1590, sc: 0.55, flip: true }].forEach(function (g, i) {
    var p = EP.person(s, { x: g.x, y: g.y || 830, scale: g.sc, look: EP.CAST[g.who], pose: "stand", flip: g.flip, face: "neutral" });
    K.enter(tl, tFront + i * 0.15, p, { from: g.flip ? "right" : "left", dist: 120, rot: 0, dur: 0.6 });
    var h = p.point("headTop"), b = EP.bubble(s, { kind: "speech", x: h.x, y: h.y - 4, text: "C", side: "center", accent: true });
    b["in"](tl, tFront + 0.5 + i * 0.15);
    grp.push(p); gb.push(b);
  });
  youM.glance(tl, tFront + 0.7, "left", { dur: 0.22, hold: 0.5 });
  youM.glance(tl, tFront + 1.7, "right", { dur: 0.22, hold: 0.4 });

  /* beat 24: the door (1.8 s): the year card turns, the card passes across it */
  var tDoor = at("door", 42.83);
  K.fadeOut(tl, tDoor, grp.map(function (p) { return p.el; }).concat(gb.map(function (b) { return b.el; }), [youM.el, empM.el]), { dur: 0.45 });
  card.labelOut(tl, tDoor);
  var door = EP.yearDoor(s, { x: 680, y: 300, w: 560, h: 330, text: "1950s", size: 120 });
  door["in"](tl, tDoor + 0.1);
  door.turn(tl, tDoor + 0.3, { dur: 0.6 });
  card.to(tl, tDoor + 0.6, { x: 1139, y: 420, scale: 0.57 }, { dur: 1.2, ease: "power2.inOut" });

  /* beat 25: the year card goes up into the name card; the card stays */
  var tAsch = at("asch", 45.22);
  K.move(tl, tAsch - 0.3, door, { dx: -330, dy: -120, scale: 0.45, dur: 0.6 });
  K.fadeOut(tl, tAsch, door.el, { dur: 0.3 });
  var nc = K.nameCard(s, { x: 150, y: 210, w: 820, name: "Solomon Asch", role: "psychologist · 1950s" });
  nc["in"](tl, tAsch + 0.1);
  card.labelAt(tl, tAsch + 0.3);

  /* beat 26: your empty bubble returns beside the card and pulses once */
  var tMom = at("moment", 48.82);
  var empE = EP.bubble(s, { kind: "speech", x: 1020, y: 700, text: "", side: "center", accent: true, empty: true });
  empE["in"](tl, tMom);
  ft(tl, empE.el, { scale: 1 }, { scale: 1.15, duration: 0.25, ease: "power2.out" }, tMom + 0.5);
  ft(tl, empE.el, { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "power2.inOut" }, tMom + 0.75);

  K.j0Out(tl);
  K.end();
  function ft(a, b, c, d, e) { return K.ft(a, b, c, d, e); }
})();
