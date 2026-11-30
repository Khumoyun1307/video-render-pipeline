/* ch09 - "Back to the planet, and the question" (P17 to P18).  Storyboard v3, ch09 beats 1 to 9 + H4.
   9A (warm): the corrected hero card (answered:true) beside Venus; two more pips, Venus untouched; the card dips out and springs back.
   9B (paper): "you" thinking, the thought, an ink trail to a fictional post and a source, two questions, then H4 (4.0 s of stillness).
   Every narration-dependent time comes from K.at(cue, fallback).  Drift is off for the whole chapter (the card is on screen in 9A). */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });

  var T = {
    planet_q: at("planet_q", 1.2), atmosphere: at("atmosphere", 6.1), atmo_word: at("atmo_word", 7.2),
    twice: at("twice", 8.3), quickly: at("quickly", 13.3), to_mind: at("to_mind", 15.2),
    thinking: at("thinking", 17.7), heard: at("heard", 19.3), finish: at("finish", 20.6), where: at("where", 22.1), what_knew: at("what_knew", 24.0)
  };

  /* =========================== 9A: the return =========================== */
  var sA = K.scene("return");
  K.show(tl, 0, sA, { dur: 0.01 });
  var P = EP.planets(sA, { mode: "venus", vx: 1340, vy: 460 });
  gsap.set(P.root.el, { scale: 1.5, transformOrigin: "1340px 460px" });   /* the whole Venus sketch 1.5x about Venus */          /* under the card (created first) */
  var card = EP.sentenceCard(sA, { x: 160, y: 200, answered: true, pips: 3, glow: 3 });

  /* beat 1: the card slides in from J0 (done by the first word at 0.51 s); Venus and its trapped heat draw in at planet_q */
  K.enter(tl, 0, card, { from: "left", dist: 420, dur: 0.5 });
  K.ft(tl, P.venus.el, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out" }, T.planet_q);
  P.heat(tl, T.planet_q + 1.0);
  var heatSvg = P.root.el.lastChild; heatSvg.style.clipPath = "inset(0 0 0 1113px)";   /* heat arrows start clear of the card (screen x 1000) */

  /* beat 2: the ring brightens, an evidence chit pins beside Venus, its label is written when "atmosphere" is spoken */
  P.ringVenus(tl, T.atmosphere);
  var chit = EP.evidenceChit(sA, { x: 1640, y: 460, glyph: "venus", rot: 2 });
  chit.pose.scale = 1.3;
  chit["in"](tl, T.atmosphere + 0.5, { from: "drop" });
  K.write(tl, T.atmo_word, sA, "thick atmosphere", { x: 1452, y: 630, size: 48, color: "cream", dur: 1.0 });

  /* beat 3: two pips, one after the other, glow step 4; nothing of Venus, its ring or its chit moves */
  card.pip(tl, T.twice + 0.1);
  card.pip(tl, T.twice + 0.75, { glow: false });

  /* beat 4: the card dips out of frame and springs back (0.25 s out, 0.25 s in, same size), with a short motion trail */
  var tq = T.quickly + 0.35, DIP = 1000;
  K.move(tl, tq, card, { dy: DIP, dur: 0.25, ease: "power2.in" });
  K.move(tl, tq + 0.25, card, { dy: -8, dur: 0.25, ease: "power2.out" });
  var tlines = [];                                                       /* short streaks close to the card: above it as it drops, below it as it springs back */
  [70, 190, 320, 450, 580, 700].forEach(function (x, i) {
    var up = K.mk("div", "c9-streak", card.el); up.style.left = x + "px"; up.style.top = (-62 - (i % 2) * 14) + "px"; up.style.height = (46 + (i % 2) * 14) + "px";
    var dn = K.mk("div", "c9-streak", card.el); dn.style.left = (x + 40) + "px"; dn.style.top = (578 + (i % 2) * 8) + "px"; dn.style.height = (46 + (i % 3) * 10) + "px";
    up.setAttribute("data-layout-ignore", ""); dn.setAttribute("data-layout-ignore", "");
    tlines.push([up, dn]);
  });
  tlines.forEach(function (q) {
    K.ft(tl, q[0], { opacity: 0 }, { opacity: 0.6, duration: 0.08, ease: "none" }, tq + 0.02);
    K.ft(tl, q[0], { opacity: 0.6 }, { opacity: 0, duration: 0.12, ease: "none" }, tq + 0.2);
    K.ft(tl, q[1], { opacity: 0 }, { opacity: 0.6, duration: 0.08, ease: "none" }, tq + 0.27);
    K.ft(tl, q[1], { opacity: 0.6 }, { opacity: 0, duration: 0.2, ease: "none" }, tq + 0.42);
  });

  /* beat 5: the card settles, its glow pulses once. That is all that changes. */
  card.settle(tl, T.to_mind, 8);
  K.ft(tl, card.parts.glow, { scale: 1 }, { scale: 1.1, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, T.to_mind + 0.05);
  card.pulsePips(tl, T.to_mind + 0.1);

  /* =========================== 9B: the trail (paper) =========================== */
  var sB = K.scene("trail");
  var tw = T.to_mind + 0.8;                                              /* the wipe covers the pause between P17 and P18 */
  K.tx.wipe(tl, tw, sA, sB, { ground: "paper", dur: 1.0 });
  K.hide(tl, tw + 0.55, sA, { dur: 0.01 });

  var you = EP.person(sB, { x: 290, y: 830, scale: 0.8, look: 1, pose: "chin", face: "thinking", onPaper: true, id: "you" });
  K.enter(tl, tw + 0.35, you, { from: "fade", dur: 0.5 });

  /* beat 6: the thought bubble, accent outline, rises as "catch yourself thinking" is said */
  var th = you.think(tl, T.thinking + 0.1, "I’ve heard that before", { outline: "accent", keep: true, size: 52, ink: true, w: 630, h: 112 });
  /* 2026-11-30 (QA S6): the bubble rises on "thinking" (empty), its words write on with the spoken quote: start 0.2 s before "heard"
     (after "I’ve" has begun), 0.9 s left-to-right reveal, complete before "before" ends. Done long before H4, which stays a still hold. */
  gsap.set(th.text, { clipPath: "inset(-30% 101% -30% -3%)" });
  K.write(tl, T.heard - 0.2, th.text, { dur: 0.9 });
  var bx = th.x + th.w, by = th.y + th.h * 0.5;

  /* beat 7: "you" points right, an ink trail starts from the bubble and draws to the right */
  you.pose(tl, T.finish, "point", { dur: 0.35 });
  you.face(tl, T.finish, "confident");
  var POST = { x: 930, y: 170 }, DOC = { x: 1541, y: 290 }, SQ = { x: 1566, y: 690, s: 160 };
  var t1 = EP.thread(sB, { from: [bx + 6, by], to: [POST.x - 6, POST.y + 156], bend: 60, ink: true, stroke: 5 });
  t1.draw(tl, T.finish + 0.3, { dur: Math.max(0.9, T.where - T.finish - 0.5) });

  /* beat 8: the trail reaches a fictional post (one pip); the first question writes beneath */
  var post = EP.post(sB, { x: POST.x, y: POST.y, scale: 1.3, seed: 43, rot: -1.5 });
  post["in"](tl, T.where - 0.45);
  post.pip(tl, T.where + 0.15);
  var q1 = textLine(sB, "Where did I hear it?", 930, 520, 640);
  reveal(tl, q1, T.where, 1.2);

  /* beat 9: the trail goes down-right to a source document, then a dashed lead to an empty evidence square; the second question writes */
  var t2 = EP.thread(sB, { from: [POST.x + 474, POST.y + 170], to: [1504, 420], bend: -30, ink: true, stroke: 5 });
  t2.draw(tl, T.what_knew, { dur: 0.7 });
  var doc = EP.sourceDoc(sB, { x: DOC.x, y: DOC.y, kind: "source" });
  doc.pose.scale = 1.3;
  doc["in"](tl, T.what_knew + 0.55);
  var lead = EP.thread(sB, { from: [1646, 594], to: [1646, SQ.y - 6], bend: 0, dashed: true, ink: true, stroke: 4 });
  lead.draw(tl, T.what_knew + 1.1, { dur: 0.6 });
  var sq = K.mk("div", "c9-square", sB); sq.style.left = SQ.x + "px"; sq.style.top = SQ.y + "px";
  K.ft(tl, sq, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }, T.what_knew + 1.45);
  var q2 = textLine(sB, "And what did that source actually know?", 930, 605, 580);
  q2.classList.add("c9-q2");
  reveal(tl, q2, T.what_knew + 0.2, 1.5);

  /* H4: complete stillness after the last word (nothing below moves, drift is off), then J0 */
  K.j0Out(tl, { hold: 2 / 30 });
  K.end();

  /* ---- local helpers ---- */
  function textLine(parent, text, x, y, w) {
    var e = K.mk("div", "c9-q", parent, text);
    e.style.left = x + "px"; e.style.top = y + "px"; e.style.width = w + "px";
    e.style.clipPath = "inset(-30% 101% -30% -3%)";
    return e;
  }
  function reveal(tl, e, t, dur) {
    K.ft(tl, e, { clipPath: "inset(-30% 101% -30% -3%)" }, { clipPath: "inset(-30% -3% -30% -3%)", duration: dur, ease: K.pen }, t);
  }
})();
