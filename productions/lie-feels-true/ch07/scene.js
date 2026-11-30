/* ch07 - "How big, and where" (P14).  Storyboard v3, ch07 beats 1 to 17 (7A the stack, 7B lab and world, 7C today and tomorrow).
   Every narration-dependent time comes from K.at(cue, fallback). Drift is off (the post and the evidence column of 7C must not move on their own). */
(function () {
  var at = K.at, mk = K.mk, sv = K.sv, ft = K.ft;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var INK = "#1c2540";

  var T = {
    review: at("review", 1.5), counts: at("counts", 4.0), small: at("small", 6.2), small_word: at("small_word", 8.0), adjusted: at("adjusted", 9.6),
    varied: at("varied", 12.6), mattered: at("mattered", 14.3), instructions: at("instructions", 16.5), earlier: at("earlier", 20.7),
    controlled: at("controlled", 23.3), real_conv: at("real_conv", 28.9), crowded_feed: at("crowded_feed", 30.6), bigger: at("bigger", 32.3),
    rating_scale: at("rating_scale", 34.9), today: at("today", 39.2), today_label: at("today_label", 40.9), tomorrow: at("tomorrow", 42.2),
    good_evidence: at("good_evidence", 45.2)
  };

  var sA = K.scene("stack"), sB = K.scene("lab"), sC = K.scene("today");
  K.show(tl, 0, sA, { dur: 0.01 });

  function box(el, o) { for (var k in o) el.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return el; }
  function chip(parent, cls, text, x, y, rot) {
    var h = K.obj(parent, "ep-paper " + cls, { x: x, y: y, rot: rot || 0 });
    h.el.textContent = text;
    return h;
  }
  function label(parent, cls, text, x, y) {
    var h = K.obj(parent, cls, { x: x, y: y });
    h.el.textContent = text;
    return h;
  }
  function rrect(x, y, w, h, r) {
    return "M" + (x + r) + " " + y + " H" + (x + w - r) + " Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r) + " V" + (y + h - r) +
      " Q" + (x + w) + " " + (y + h) + " " + (x + w - r) + " " + (y + h) + " H" + (x + r) + " Q" + x + " " + (y + h) + " " + x + " " + (y + h - r) +
      " V" + (y + r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " Z";
  }

  /* =========================== Scene 7A: The stack =========================== */
  K.ground(tl, 0.05, "desk", { dur: 0.6 });
  var stack = EP.stack(sA, { x: 370, y: 330 });
  stack.assemble(tl, T.review, { dur: 1.2 });
  var tagReview = chip(sA, "c7-name", "Systematic review and meta-analysis, 2026", 150, 120, -1);
  K.enter(tl, T.review + 0.2, tagReview, { from: "drop" });

  /* beat 2: the figures appear whole, 0.3 s apart */
  var fig1 = label(sA, "c7-fig", "182 studies", 900, 250);
  var fig2 = label(sA, "c7-fig2", "31,184 participants", 900, 335);
  K.fadeIn(tl, T.counts, fig1.el, { dur: 0.5 });
  K.fadeIn(tl, T.counts + 0.3, fig2.el, { dur: 0.5 });

  /* beat 3: an axis with a baseline tick and a marker a short way right of it */
  var AX = { x: 840, y: 640, w: 900 };
  var band = K.obj(sA, "c7-band", { x: 915, y: 626, w: 785, h: 68 });                 /* behind the axis; left edge stops 75 px short of the baseline tick (x 900) */
  var rail = EP.rail(sA, { x: AX.x, y: AX.y, w: AX.w, mode: "study", note: "schematic, not the review’s data", noteX: 0, noteY: 110, at: 0.18 });
  rail.el.setAttribute("data-layout-allow-overflow", "");
  var tick = K.ink(rail, "M0 -6 V46", { x: 0, y: 0, stroke: 5 });
  K.draw(tl, T.small, rail.line, { dur: 0.7 });
  tick.draw(tl, T.small + 0.1, { dur: 0.35 });
  var lblBase = label(sA, "c7-lab2", "no repetition effect", AX.x, 692);
  K.fadeIn(tl, T.small + 0.55, lblBase.el, { dur: 0.45 });
  ft(tl, rail.marker, { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.6)" }, T.small_word - 0.15);
  var lblSmall = K.write(tl, T.small_word + 0.1, sA, "small", { x: 952, y: 548, size: 48, color: "cream" });

  /* beat 4: the stack's base papers fan out and settle back; no number changes */
  stack.fan(tl, T.adjusted);

  /* beat 5: the wide pale band spreads both ways behind the marker; label over it; schematic note under the axis */
  box(band.el, { transformOrigin: "87px 50%" });
  ft(tl, band.el, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.8, ease: "power2.out" }, T.varied);
  var lblVaried = label(sA, "c7-lab", "varied substantially across studies", 915, 490);
  K.fadeIn(tl, T.varied + 0.3, lblVaried.el, { dur: 0.5 });
  rail.showNote(tl, T.varied + 0.6);

  /* beats 6, 7: two tags on the stack */
  var tagKind = chip(sA, "c7-tag", "kind of claim", 372, 440, -2);
  K.enter(tl, T.mattered, tagKind, { from: "drop" });
  var tagInstr = chip(sA, "c7-tag", "instructions", 372, 535, 1.5);
  K.enter(tl, T.instructions, tagInstr, { from: "drop" });

  /* a very slow push through the long hold of beats 6 to 8 (undone under the wipe) */
  K.cam.to(tl, T.instructions + 0.7, { zoom: 1.03 }, { dur: T.controlled - 0.5 - (T.instructions + 0.7), ease: "none" });
  /* beat 8: everything but the stack fades; the stack slides to centre and one paper lifts; the source tag replaces the review tag */
  K.fadeOut(tl, T.earlier, [fig1.el, fig2.el, band.el, rail.el, lblBase.el, lblSmall.el, lblVaried.el, tagKind.el, tagInstr.el, tagReview.el], { dur: 0.5 });
  stack.slideTo(tl, T.earlier + 0.2, 440, 0, { dur: 0.8 });
  stack.lift(tl, T.earlier + 1.0);
  var tagSrc = chip(sA, "c7-name", "Henderson, Westwood & Simons, 2022", 150, 120, -1);
  K.enter(tl, T.earlier + 0.6, tagSrc, { from: "drop" });

  /* =========================== Scene 7B: Lab and world =========================== */
  K.tx.wipe(tl, T.controlled - 0.5, sA, sB, { ground: "paper", dur: 1.1, cam: { x: 960, y: 540, zoom: 1 } });
  var tB = T.controlled + 0.3;
  var lab = K.ink(sB, rrect(680, 290, 560, 420, 26), { ink: true, stroke: 6 });
  lab.draw(tl, tB, { dur: 0.9 });
  var labCard = EP.studyCard(sB, { x: 810, y: 330, w: 300, h: 177, outline: "dashed", seed: 27 });
  labCard["in"](tl, tB + 0.7, { from: "drop" });
  var labRail = EP.rail(sB, { x: 780, y: 640, w: 360, mode: "icon", ink: true, at: 0.35 });
  labRail.draw(tl, tB + 1.0, { dur: 0.6 });
  K.write(tl, T.controlled + 0.9, sB, "controlled settings", { x: 735, y: 205, size: 58, color: "ink" });

  /* beat 10: pull back; three characters talking with scribble bubbles */
  K.cam.to(tl, T.real_conv, { x: 960, y: 540, zoom: 0.85 }, { dur: 1.6 });
  var p1 = EP.person(sB, { x: 20, y: 790, scale: 0.62, look: 3, pose: "stand", face: "neutral", onPaper: true });
  var p2 = EP.person(sB, { x: 230, y: 805, scale: 0.62, look: 5, pose: "stand", face: "neutral", flip: true, onPaper: true });
  var p3 = EP.person(sB, { x: 440, y: 790, scale: 0.62, look: 7, pose: "stand", face: "neutral", flip: true, onPaper: true });
  [p1, p2, p3].forEach(function (p, i) { K.enter(tl, T.real_conv + 0.3 + i * 0.15, p, { from: "fade", dur: 0.4 }); });
  p1.say(tl, T.real_conv + 0.9, "", { scribble: true, hold: 1.1 });
  p2.say(tl, T.real_conv + 1.9, "", { scribble: true, hold: 1.1 });
  p3.say(tl, T.real_conv + 2.9, "", { scribble: true, hold: 1.1 });

  /* beat 11: a character scrolling a phone beside a column of posts drifting up */
  var ph = EP.person(sB, { x: 1450, y: 790, scale: 0.62, look: 4, pose: "phone", face: "neutral", onPaper: true });
  K.enter(tl, T.crowded_feed, ph, { from: "fade", dur: 0.4 });
  ph.fidget(tl, T.crowded_feed + 0.4, T.bigger + 2.4);
  var win = K.obj(sB, "c7-feedwin", { x: 1590, y: 50, w: 340, h: 850 });
  var feed = K.obj(win, "c7-feed", { x: 0, y: 0, w: 340, h: 1500, show: true });
  var fi;
  for (fi = 0; fi < 6; fi++) EP.post(feed, { x: 17, y: -30 + fi * 240, scale: 0.85, seed: 41 + (fi % 5) * 2 }).el.style.opacity = "1";
  K.fadeIn(tl, T.crowded_feed + 0.2, win.el, { dur: 0.6, y: 0 });
  K.move(tl, T.crowded_feed + 0.2, feed, { dy: -300, dur: T.rating_scale - T.crowded_feed + 3, ease: "none" });

  /* beat 12: dashed leads from the box that stop short; label at the top */
  var leadL = EP.thread(sB, { from: [678, 500], to: [520, 530], bend: -14, dashed: true, stopShort: 40, ink: true, stroke: 4 });
  var leadR = EP.thread(sB, { from: [1242, 500], to: [1390, 520], bend: 14, dashed: true, stopShort: 40, ink: true, stroke: 4 });
  leadL.draw(tl, T.bigger, { dur: 0.7 });
  leadR.draw(tl, T.bigger + 0.1, { dur: 0.7 });
  K.write(tl, T.bigger + 0.3, sB, "a bigger question", { x: 735, y: 70, size: 58, color: "ink" });

  /* beat 13: the small rail inside the box pulses once */
  ft(tl, labRail.marker, { scale: 1 }, { scale: 1.6, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, T.rating_scale);
  ft(tl, labRail.line, { attr: { "stroke-width": 4 } }, { attr: { "stroke-width": 9 }, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, T.rating_scale);

  /* =========================== Scene 7C: Today and tomorrow =========================== */
  K.tx.through(tl, T.today - 1.0, sB, sC, { ground: "warm", dur: 0.9, cam: { x: 960, y: 540, zoom: 1 } });
  var post = EP.post(sC, { x: 400, y: 120, scale: 2.0, seed: 49 });
  K.enter(tl, T.today - 0.05, post, { from: "drop" });
  var col = EP.evidenceColumn(sC, {});
  col["in"](tl, T.today + 0.15);
  /* a small local pip strip under the post: header "encounters" and two pips (accent) */
  var strip = K.obj(sC, "ep-sc-pips", { x: 400, y: 625, w: 800, h: 60, show: true });
  var shead = mk("div", "ep-sc-pipshead", strip.el, "encounters");
  var sp = [], sr = [], si;
  for (si = 0; si < 2; si++) {
    var rg = mk("div", "ep-pip-ring", strip.el), pe = mk("div", "ep-pip", strip.el);
    rg.style.left = pe.style.left = (232 + si * 70) + "px";
    sp.push(pe); sr.push(rg);
  }
  shead.style.opacity = "0";
  ft(tl, shead, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, T.today + 0.3);
  [0, 1].forEach(function (j) {
    ft(tl, sp[j], { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, T.today + 0.6 + j * 0.2);
    ft(tl, sr[j], { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.4, duration: 0.5, ease: "power1.out" }, T.today + 0.65 + j * 0.2);
  });
  var rail7 = EP.rail(sC, { x: 400, y: 715, w: 720, mode: "icon", at: 0.5 });
  rail7.draw(tl, T.today + 0.7, { dur: 0.7 });
  rail7.to(tl, T.today_label - 0.5, 0.62, { dur: 0.5 });                             /* one small step right of the middle */
  var lbToday = K.write(tl, T.today_label, sC, "today", { x: 690, y: 765, size: 44, color: "cream" });
  /* 2026-11-30 (QA S5): cue on "decide tomorrow"; "today" leaves on "decide", "tomorrow" writes on its word (42.79 s) */
  K.fadeOut(tl, T.tomorrow, lbToday.el, { dur: 0.3 });
  K.write(tl, T.tomorrow + 0.25, sC, "tomorrow", { x: 690, y: 765, size: 44, color: "cream" });

  /* beat 17: the first evidence of the video lands */
  var chit = EP.evidenceChit(sC, { x: 1790, y: 230, glyph: "magnifier" });
  var tLand = col.fill(tl, T.good_evidence, 0, chit);
  rail7.to(tl, T.good_evidence + 0.35, 0.04, { dur: 0.5 });
  /* 2026-11-30 (QA S2): order chit, cross, label kept, but faster so the finished frame holds about 0.8 s before the out-fade:
     cross from +0.25 s (two strokes of 0.13 s; same geometry as EP.post.cross, drawn here because that one takes 0.6 s),
     "wrong" from +0.40 s over 0.3 s; everything complete about 0.75 s after the cue. */
  (function () {
    var w = 360 * 2.0, h = 240 * 2.0, f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
    var cs = sv("svg", { "class": "k-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, post.el);
    cs.style.left = "0px"; cs.style.top = "0px";
    var a = K.drawable(sv("path", { d: "M" + f1(w * 0.12) + " " + f1(h * 0.18) + " L" + f1(w * 0.88) + " " + f1(h * 0.86), stroke: INK, "stroke-width": 8, "stroke-linecap": "round" }, cs));
    var b = K.drawable(sv("path", { d: "M" + f1(w * 0.86) + " " + f1(h * 0.16) + " L" + f1(w * 0.14) + " " + f1(h * 0.88), stroke: INK, "stroke-width": 8, "stroke-linecap": "round" }, cs));
    K.draw(tl, T.good_evidence + 0.25, a, { dur: 0.13 });
    K.draw(tl, T.good_evidence + 0.38, b, { dur: 0.13 });
  })();
  K.write(tl, T.good_evidence + 0.40, sC, "wrong", { x: 1160, y: 300, size: 56, color: "cream", dur: 0.3 });

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
