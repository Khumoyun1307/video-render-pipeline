/* ch03 - "What changed" (P07 to P08).  Storyboard v3, ch03 beats 1 to 10.
   Scene 3A (diagram ground): the recurring card, its three pips, the flip to its back, history versus the world (a dashed line that stops short).
   Scene 3B (warm ground): rail, the name of the effect, the claim struck and replaced, the familiarity glow lifting from the card to "you".
   Every narration-dependent time comes from K.at(cue, fallback). Drift is off for the whole chapter (H3 needs it off in 3B; 3A has its own camera pull-back). */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ ground: "warm", drift: 0, cam: { x: 960, y: 540, zoom: 1.1 } });

  var T = {
    between: at("between", 2.7), appeared: at("appeared", 7.0), history: at("history", 10.0), world_draw: at("world_draw", 11.3),
    world_label: at("world_label", 13.9), name: at("name", 16.8), title: at("title", 19.4), claim_itself: at("claim_itself", 23.7),
    changed: at("changed", 27.1), hearing: at("hearing", 29.3)
  };
  var W = function (k, i, fb) { var w = K.words(k); return w && w[i] != null ? w[i] : fb; };

  var sA = K.scene("a"), sB = K.scene("b");
  K.show(tl, 0, sA, { dur: 0.01 });

  /* =========================== Scene 3A: history, not the world =========================== */
  K.ground(tl, 0, "diagram", { dur: 0.5 });

  /* the recurring card: front (solid outline, seed 11, three pips) and a plain back slip that carries the three pips */
  var CS = 2.7;                                                              /* object scale of the 3A card; the camera adds 1.25 at first (effective 2.25) */
  var CS3B = 2.25;
  var wrap = K.obj(sA, "c3-wrap", { x: 960 - 110, y: 470 - 65, w: 220, h: 130 });
  wrap.pose = { x: 0, y: 0, scale: CS, rot: 0 }; gsap.set(wrap.el, { scale: CS });
  var flip = K.mk("div", "c3-flip", wrap.el);
  var front = EP.studyCard(flip, { x: 0, y: 0, w: 220, h: 130, outline: "solid", seed: 11, pips: 3 });
  front.el.style.opacity = "1";
  var back = K.mk("div", "c3-back", flip), bpips = [];
  [55, 110, 165].forEach(function (cx) { var p = K.mk("div", "ep-pip", back); p.style.left = (cx - 18) + "px"; bpips.push(p); });
  K.enter(tl, 0.2, wrap, { from: "fade", dur: 0.6 });

  /* beat 1: the pips glow one after another (left to right) */
  [2, 1, 0].forEach(function (pi, k) {
    var p = front.pips[pi], t0 = T.between + k * 0.32;
    ft(tl, p, { boxShadow: "0 0 0 0 rgba(95,183,166,0)" }, { boxShadow: "0 0 24px 9px rgba(95,183,166,.8)", duration: 0.3, ease: "power2.out" }, t0);
    ft(tl, p, { boxShadow: "0 0 24px 9px rgba(95,183,166,.8)" }, { boxShadow: "0 0 12px 3px rgba(95,183,166,.45)", duration: 0.5, ease: "power1.inOut" }, t0 + 0.3);
  });

  /* beat 2: the card flips (0.6 s); its back shows the three pips stamped in a row; label under it */
  var tF = T.appeared - 0.35;
  ft(tl, flip, { scaleX: 1 }, { scaleX: 0.02, duration: 0.3, ease: "power2.in" }, tF);
  tl.set(front.el, { opacity: 0 }, tF + 0.3);
  tl.set(back, { opacity: 1 }, tF + 0.3);
  ft(tl, flip, { scaleX: 0.02 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, tF + 0.3);
  bpips.forEach(function (p, k) { ft(tl, p, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, tF + 0.7 + k * 0.18); });
  var lbAp = K.write(tl, T.appeared, sA, "appeared before", { x: 790, y: 720, size: 52, color: "cream" });

  /* beat 3: camera pulls back to 1.0; the card (back up) moves to the left third; its label is replaced */
  K.cam.to(tl, T.history, { zoom: 1 }, { dur: 1.4, ease: "power2.inOut" });
  K.move(tl, T.history, wrap, { dx: 520 - 960, dy: 0, dur: 1.2, ease: "power3.inOut" });
  K.fadeOut(tl, T.history - 0.1, lbAp.el, { dur: 0.4 });
  K.write(tl, T.history + 0.2, sA, "the sentence’s history", { x: 290, y: 700, size: 52, color: "cream" });

  /* beat 4: a cream line-drawn globe at right (centre 1420, 450; 380 px) with a horizon and a small sun; a dashed line leaves the card */
  var GC = { x: 1440, y: 450, r: 260 };
  var globe = K.ink(sA, "M" + (GC.x + GC.r) + " " + GC.y + " A" + GC.r + " " + GC.r + " 0 1 1 " + (GC.x - GC.r) + " " + GC.y + " A" + GC.r + " " + GC.r + " 0 1 1 " + (GC.x + GC.r) + " " + GC.y, { stroke: 5 });
  var horizon = K.ink(sA, "M" + (GC.x - GC.r + 8) + " " + (GC.y + 70) + " Q" + GC.x + " " + (GC.y + 150) + " " + (GC.x + GC.r - 8) + " " + (GC.y + 70), { stroke: 4 });
  var meridian = K.ink(sA, "M" + GC.x + " " + (GC.y - GC.r) + " Q" + (GC.x + 130) + " " + GC.y + " " + GC.x + " " + (GC.y + GC.r), { stroke: 3 });
  var SUN = { x: 1735, y: 215 }, rays = "";
  for (var ri = 0; ri < 8; ri++) { var ra = ri * Math.PI / 4; rays += "M" + (SUN.x + Math.cos(ra) * 36) + " " + (SUN.y + Math.sin(ra) * 36) + " L" + (SUN.x + Math.cos(ra) * 54) + " " + (SUN.y + Math.sin(ra) * 54) + " "; }
  var sunDisc = K.ink(sA, "M" + (SUN.x + 22) + " " + SUN.y + " A22 22 0 1 1 " + (SUN.x - 22) + " " + SUN.y + " A22 22 0 1 1 " + (SUN.x + 22) + " " + SUN.y, { stroke: 4 });
  var sunRays = K.ink(sA, rays, { stroke: 4 });
  globe.draw(tl, T.world_draw, { dur: 1.0 }); meridian.draw(tl, T.world_draw + 0.5, { dur: 0.7 }); horizon.draw(tl, T.world_draw + 0.8, { dur: 0.7 });
  sunDisc.draw(tl, T.world_draw + 1.2, { dur: 0.4 }); sunRays.draw(tl, T.world_draw + 1.5, { dur: 0.4 });
  var dash = EP.thread(sA, { from: [846, 466], to: [GC.x - GC.r - 14, 452], dashed: true, stopShort: 150, bend: -12, stroke: 4 });
  dash.draw(tl, T.world_draw + 0.1, { dur: Math.max(1.4, T.world_label - T.world_draw - 0.1) });

  /* beat 5: the dashed line stops well short; label under the globe */
  K.write(tl, T.world_label, sA, "the world the sentence describes", { x: 1080, y: 740, size: 48, color: "cream", dur: 1.6 });

  /* =========================== Scene 3B: the name =========================== */
  var tx = T.name - 0.55;
  K.tx.through(tl, tx, sA, sB, { ground: "warm", dur: 0.8, cam: { x: 960, y: 540, zoom: 1 } });
  var tS = tx + 0.4;                                                          /* the swap: 3B is on from here */

  var CC = { x: 560, y: 560 };                                               /* card centre */
  var glow = K.obj(sB, "c3-glow", { x: CC.x - 450, y: CC.y - 380, w: 900, h: 760 });
  glow.el.style.opacity = "0.32";
  var card = EP.studyCard(sB, { x: CC.x - 110, y: CC.y - 65, w: 220, h: 130, outline: "solid", seed: 11, pips: 3 });
  card.pose = { x: 0, y: 0, scale: CS3B, rot: 0 }; gsap.set(card.el, { scale: CS3B }); card.el.style.opacity = "1";
  var rail = EP.rail(sB, { x: CC.x - 247, y: 752, w: 495, mode: "study", note: "schematic, not study data" });
  rail.draw(tl, T.name + 0.25);
  rail.to(tl, T.name + 0.9, 0.64);                                            /* beat 6: one small step right */

  var you = EP.person(sB, { x: 1450, y: 845, scale: 0.85, look: 1, pose: "side", face: "neutral", flip: true, id: "you" });
  K.enter(tl, tS, you, { from: "fade", dur: 0.5 });
  var head = you.point("headCentre");
  you.glance(tl, tS + 0.6, "left", { head: 6 });

  /* beat 7: the name of the effect writes on at top centre, word by word as spoken; H3: nothing else moves for 1.0 s after it */
  var title = K.kinetic(sB, { x: 260, y: 168, w: 1400, text: "the illusory truth effect", size: 84, weight: "bold", align: "center" });
  title.rise(tl, [W("title", 0, T.title), W("title", 1, T.title + 0.25), W("title", 2, T.title + 1.25), W("title", 3, T.title + 1.5)], { dur: 0.6 });

  /* beat 8: the glow swells; a kinetic line writes between the card and "you" */
  glow.pose = { x: 0, y: 0, scale: 1, rot: 0 };
  ft(tl, glow.el, { opacity: 0.32 }, { opacity: 0.46, duration: 0.8, ease: "power1.inOut" }, T.claim_itself);
  var kin = K.kinetic(sB, { x: 725, y: 360, w: 700, text: "~the claim itself~{your experience of hearing it}", size: 56, weight: "bold", align: "center", id: "c3kin" });
  kin.rise(tl, T.claim_itself, { dur: 0.6 });

  /* beat 9: the glow lifts off the card (rises 60 px, detaches) and settles as a halo round the head of "you"; "you" tilts the head */
  K.move(tl, T.changed, glow, { dy: -60, dur: 0.5, ease: "power2.out" });
  K.move(tl, T.changed + 0.5, glow, { dx: head.x - CC.x, dy: head.y - CC.y, scale: 0.5, dur: 1.2, ease: "power2.inOut" });
  ft(tl, glow.el, { opacity: 0.46 }, { opacity: 0.6, duration: 1.2, ease: "power1.inOut" }, T.changed + 0.5);
  you.adjust(tl, T.changed + 1.0, { tilt: 8 });
  you.face(tl, T.changed + 1.0, "listening");
  var HR = 86;
  var halo = K.ink(sB, "M" + (head.x + HR) + " " + head.y + " A" + HR + " " + HR + " 0 1 1 " + (head.x - HR) + " " + head.y + " A" + HR + " " + HR + " 0 1 1 " + (head.x + HR) + " " + head.y, { color: "accent", stroke: 5 });
  halo.draw(tl, T.changed + 1.4, { dur: 0.7 });

  /* beat 10: "the claim itself" is struck; "your experience of hearing it" writes above with a thin accent underline */
  kin.strike(tl, T.hearing, 0);
  var ul = K.mk("div", "", sB.el);
  ul.style.cssText = "position:absolute;left:737px;top:348px;width:675px;height:4px;border-radius:2px;background:var(--accent);opacity:0";
  gsap.set(ul, { transformOrigin: "0% 50%" });
  ft(tl, ul, { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: K.pen }, T.hearing + 0.4);

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
