/* ch08 - "What to do with the feeling" (P15, P16).  Storyboard v3, ch08 beats 1 to 21 (8A follow one back, 8B ask early).
   Every narration-dependent time comes from K.at(cue, fallback). Default camera drift is fine here (no hero card, no evidence column).
   Local builds (not in ep.js): travelling pulse dot, local familiarity glow, tick mark, paper clip, name chips. */
(function () {
  var at = K.at, mk = K.mk, sv = K.sv, ft = K.ft;
  var tl = K.begin({ ground: "warm" });
  var INK = "#1c2540";

  var T = {
    three_posts: at("three_posts", 0.6), three_reasons: at("three_reasons", 5.7), ask_where: at("ask_where", 7.9), follow: at("follow", 10.9),
    same_place: at("same_place", 13.9), one_source: at("one_source", 16.9), independent: at("independent", 20.3), weigh: at("weigh", 24.2),
    early: at("early", 28.6), brashier: at("brashier", 31.6), accurate_tag: at("accurate_tag", 35.9), first_enc: at("first_enc", 37.2),
    later: at("later", 38.9), no_effect: at("no_effect", 40.6), had_knowledge: at("had_knowledge", 43.2), lacked: at("lacked", 46.6),
    remained: at("remained", 48.3), question: at("question", 49.6), bring_up: at("bring_up", 51.8), dont_know: at("dont_know", 53.9),
    check: at("check", 57.3)
  };

  var sA = K.scene("follow"), sB = K.scene("early");

  /* ---- helpers ---- */
  function px(e, o) { for (var k in o) e.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return e; }
  function chip(parent, cls, text, x, y, rot, w, h) {
    var hd = K.obj(parent, "ep-paper " + cls, { x: x, y: y, w: w, h: h, rot: rot || 0 });
    hd.el.textContent = text;
    return hd;
  }
  function lerp(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
  /* the same quadratic curve EP.thread draws (bend as passed to it) */
  function bez(a, b, bend, u) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    var cx = (a[0] + b[0]) / 2 - dy / L * bend, cy = (a[1] + b[1]) / 2 + dx / L * bend, v = 1 - u;
    return [v * v * a[0] + 2 * v * u * cx + u * u * b[0], v * v * a[1] + 2 * v * u * cy + u * u * b[1]];
  }
  /* a small plain ink dot runs down a thread (8 straight segments of the curve) */
  function travel(tl, t, a, b, bend, dur) {
    var d = mk("div", "c8-run", sA.el); d.setAttribute("data-layout-ignore", "");
    var n = 8, i;
    for (i = 0; i < n; i++) {
      var p0 = bez(a, b, bend, i / n), p1 = bez(a, b, bend, (i + 1) / n);
      ft(tl, d, { x: p0[0] - 9, y: p0[1] - 9 }, { x: p1[0] - 9, y: p1[1] - 9, duration: dur / n, ease: "none" }, t + i * dur / n);
    }
    ft(tl, d, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: "none" }, t);
    ft(tl, d, { opacity: 1 }, { opacity: 0, duration: 0.18, ease: "none" }, t + dur);
    return t + dur;
  }
  function scaleHd(hd, s) { hd.pose.scale = s; gsap.set(hd.el, { scale: s }); return hd; }
  /* handwritten label, optionally two lines ("a|b"), written on by a clip reveal */
  function label(tl, t, parent, text, o) {
    var hd = K.hand(parent, text.replace("|", " "), o);
    if (text.indexOf("|") >= 0) { hd.el.innerHTML = text.replace("|", "<br>"); hd.el.style.lineHeight = "1.12"; hd.el.style.whiteSpace = "nowrap"; }
    return K.write(tl, t, hd, { dur: o.dur });
  }

  /* =========================== Scene 8A: Follow one back (paper) =========================== */
  K.tx.wipe(tl, 0, null, sA, { ground: "paper", dur: 0.55 });

  var PS = 1.0, PCX = [560, 1040, 1520], PY = 120, PW = 360 * PS, PH = 240 * PS;
  var posts = PCX.map(function (cx) { return EP.post(sA, { x: cx - PW / 2, y: PY, scale: PS, seed: 41 }); });
  var you = EP.person(sA, { x: 205, y: 835, scale: 0.7, look: 1, pose: "phoneUp", face: "neutral", onPaper: true, id: "you8a" });
  K.enter(tl, 0.35, you, { from: "fade", dur: 0.4 });
  you.glance(tl, 0.8, { x: 0.8, y: -0.35 });

  /* beat 1: three identical posts drop in, each with one pip */
  posts.forEach(function (p, i) {
    p["in"](tl, T.three_posts + i * 0.16, { from: "drop" });
    p.pip(tl, T.three_posts + 0.55 + i * 0.16);
  });

  /* beat 2: the pips slide down onto their posts' lower edge and line up, counted 1 2 3; "you" nods along */
  var pdx = PW / 2 - 16 - (PW - 46 * PS), pdy = PH - 16 - (-14 * PS);
  posts.forEach(function (p, i) {
    ft(tl, p.pipEl, { x: 0, y: 0 }, { x: pdx, y: pdy, duration: 0.7, ease: "power2.inOut" }, T.three_reasons + i * 0.12);
    ft(tl, p.pipEl, { scale: 1 }, { scale: 1.5, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, T.three_reasons + 1.0 + i * 0.28);
  });
  you.face(tl, T.three_reasons + 0.9, "smile");
  you.nod(tl, T.three_reasons + 1.0, { times: 2 });

  /* beat 3: "you" pauses, finger up; a short dashed lead starts under each post */
  you.pose(tl, T.ask_where - 0.1, "fingerUp", { dur: 0.45 });
  you.face(tl, T.ask_where, "thinking");
  you.glance(tl, T.ask_where, { x: 0.6, y: -0.6 });
  var A = PCX.map(function (cx) { return [cx, PY + PH + 26]; });
  var DOCC = [1040, 640], B = [[1025, 506], [1040, 502], [1055, 506]], BEND = [-24, 0, 24];
  var leads = A.map(function (a, i) { return EP.thread(sA, { from: a, to: lerp(a, B[i], 0.22), dashed: true, ink: true, stroke: 4, bend: 0 }); });
  leads.forEach(function (l, i) { l.draw(tl, T.ask_where + 0.45 + i * 0.12, { dur: 0.6 }); });

  /* beat 4: "you" points; the left lead becomes a solid ink thread down to the source document */
  var doc = scaleHd(EP.sourceDoc(sA, { x: DOCC[0] - 105, y: DOCC[1] - 130, kind: "source" }), 1.25);
  doc["in"](tl, T.follow - 0.15, { from: "drop" });
  you.pose(tl, T.follow - 0.1, "pointUp", { dur: 0.4 });
  you.face(tl, T.follow, "confident");
  you.glance(tl, T.follow, { x: 0.9, y: -0.2 });
  var th = A.map(function (a, i) { return EP.thread(sA, { from: a, to: B[i], ink: true, stroke: 4, bend: BEND[i] }); });
  th[0].draw(tl, T.follow + 0.25, { dur: 1.0 });
  ft(tl, leads[0].path, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, T.follow + 0.45);

  /* beat 5: the other two threads draw to the same document */
  th[1].draw(tl, T.same_place + 0.1, { dur: 0.8 });
  th[2].draw(tl, T.same_place + 0.25, { dur: 0.9 });
  ft(tl, leads[1].path, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, T.same_place + 0.3);
  ft(tl, leads[2].path, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, T.same_place + 0.45);
  you.pose(tl, T.same_place + 1.4, "stand", { dur: 0.5 });
  you.face(tl, T.same_place + 1.4, "neutral");

  /* beat 6: pips stay; a pulse runs down each thread; one plain ink dot lands on the document; label */
  th.forEach(function (t0, i) {
    t0.pulse(tl, T.one_source + 0.1 + i * 0.14);
    travel(tl, T.one_source + 0.1 + i * 0.14, A[i], B[i], BEND[i], 0.8);
  });
  var dot = K.obj(sA, "c8-dot", { x: 1040 - 18, y: 504 - 18, w: 36, h: 36 });
  ft(tl, dot.el, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)" }, T.one_source + 1.0);
  label(tl, T.one_source + 1.1, sA, "one source|being repeated", { x: 470, y: 590, size: 52, color: "ink", dur: 1.6 });

  /* beat 7: a different object, a notebook, far right; its own thread to a ruler chit; label beside it */
  var NBC = [1640, 545];
  var nb = scaleHd(EP.sourceDoc(sA, { x: NBC[0] - 100, y: NBC[1] - 125, kind: "notebook" }), 1.25);
  nb["in"](tl, T.independent + 0.1, { from: "drop" });
  var nth = EP.thread(sA, { from: [NBC[0], 703], to: [NBC[0], 728], ink: true, stroke: 4, bend: 6 });
  nth.draw(tl, T.independent + 0.8, { dur: 0.5 });
  var chit = EP.evidenceChit(sA, { x: NBC[0] - 60, y: 730, glyph: "ruler" });
  chit["in"](tl, T.independent + 1.3, { from: "drop" });
  label(tl, T.independent + 1.35, sA, "independently", { x: 1195, y: 535, size: 52, color: "ink", dur: 1.0 });

  /* beat 8: the chit glows cream; the document's dot stays single; label left of the chit */
  var halo = mk("div", "c8-halo", sA.el); halo.setAttribute("data-layout-ignore", ""); px(halo, { left: NBC[0] - 190, top: 790 - 190 });
  sA.el.insertBefore(halo, sA.el.firstChild);                    /* cream bloom behind the chit: cream on cream paper needs a little help to read */
  ft(tl, halo, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, T.weigh + 0.15);
  chit.glowCream(tl, T.weigh + 0.15);
  label(tl, T.weigh + 0.1, sA, "something else|to weigh", { x: 1235, y: 730, size: 52, color: "ink", dur: 1.1 });

  /* =========================== Scene 8B: Ask early (diagram) =========================== */
  var tX = T.weigh + 1.5;                                        /* 8A holds for the glow, then fades through to the diagram ground */
  K.tx.through(tl, tX, sA, sB, { ground: "diagram", dur: 0.9 });

  var CW = 338, CH = 189, CARD0 = { x: 165, y: 405 }, N0 = [CARD0.x + CW + 30, CARD0.y + CH / 2];
  var LX = 960, UY = 262, LY = 520;                               /* later cards: left edge, upper top, lower top */
  /* 2026-11-30 (QA S7): the opening group (first card, its node, glow and "Accurate?" tag) sits in a wrapper that shows it 1.3x,
     card centred at (620, 520), until `later`; the wrapper then eases to identity so the card arrives at CARD0 and the lanes grow
     from its node without a jump. "you" stands larger (scale 1.0, feet x 1150) at the group's right and fades at `later` as before.
     Opening group now spans about x 348 to 1240 (centre about 794), clear of the name tags (y 110 to 262). */
  var OPEN = { s: 1.3, x: 186, y: -129 };
  var grp = K.obj(sB, "c8-open", { x: 0, y: 0, w: 1920, h: 1080, show: true });
  grp.el.setAttribute("data-layout-allow-overflow", "");
  gsap.set(grp.el, { transformOrigin: "0px 0px", x: OPEN.x, y: OPEN.y, scale: OPEN.s });
  function glowAt(cx, cy, par) { var g = mk("div", "c8-glow", (par || sB).el); g.setAttribute("data-layout-ignore", ""); px(g, { left: cx - 340, top: cy - 230 }); return g; }
  function node(x, y, par) { var n = K.obj(par || sB, "c8-node", { x: x - 12, y: y - 12, w: 24, h: 24 }); return n; }

  var gl0 = glowAt(CARD0.x + CW / 2, CARD0.y + CH / 2, grp);
  var glU = glowAt(LX + CW / 2, UY + CH / 2), glL = glowAt(LX + CW / 2, LY + CH / 2);
  var card0 = EP.studyCard(grp, { x: CARD0.x, y: CARD0.y, w: CW, h: CH, outline: "solid", seed: 13, pips: 0 });
  var n0 = node(N0[0], N0[1], grp);
  card0["in"](tl, tX + 1.1, { from: "drop" });
  K.fadeIn(tl, tX + 1.3, n0.el, { dur: 0.4, y: 0 });

  /* beat 9: "you" beside the card, a bubble holding only "?" */
  var you2 = EP.person(sB, { x: 1150, y: 845, scale: 1.0, look: 1, pose: "stand", face: "curious", flip: true, id: "you8b" });
  K.enter(tl, T.early - 0.4, you2, { from: "fade", dur: 0.4 });
  you2.glance(tl, T.early - 0.2, "left");
  var qb = you2.say(tl, T.early + 0.1, "?", { keep: true, size: 72 });

  /* beat 10: name tag, and a small tag beneath it */
  var tagName = chip(sB, "c8-name", "Brashier, Eliseev & Marsh, 2020", 150, 125, -1);
  var tagSub = chip(sB, "c8-sub", "four experiments", 158, 205, 1);
  K.enter(tl, T.brashier + 0.1, tagName, { from: "drop" });
  K.enter(tl, T.brashier + 0.55, tagSub, { from: "drop" });

  /* beat 11: the bubble is replaced by a question tag clipped to the card */
  qb.out(tl, T.accurate_tag);
  var TQ = { x: CARD0.x - 40, y: CARD0.y - 40 };
  var tagQ = chip(grp, "c8-q", "Accurate?", TQ.x, TQ.y, -3, 260, 68);
  tagQ.el.appendChild((function () {
    var s = sv("svg", { "class": "c8-clip", width: 24, height: 50, viewBox: "0 0 24 50" });
    sv("path", { d: "M5 38 V10 a7 7 0 0 1 14 0 V40 a10 10 0 0 1 -20 0 V12", fill: "none", stroke: INK, "stroke-width": 3.5, "stroke-linecap": "round", transform: "translate(2 0)" }, s);
    return s;
  })());
  K.enter(tl, T.accurate_tag + 0.2, tagQ, { from: "drop" });

  /* beat 12: pip 1 */
  card0.pip(tl, T.first_enc);
  ft(tl, gl0, { opacity: 0 }, { opacity: EP.GLOW[1], duration: 0.8, ease: "power1.inOut" }, T.first_enc + 0.05);

  /* beat 13: two lanes to the right; two different solid cards; pip 2 and the same glow on both; rails level */
  K.fadeOut(tl, T.later, you2.el, { dur: 0.4 });
  ft(tl, grp.el, { x: OPEN.x, y: OPEN.y, scale: OPEN.s }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: "power2.inOut" }, T.later);   /* S7: into the lane layout */
  var UC = UY + CH / 2, LC = LY + CH / 2;
  function lane(yc) { return "M" + N0[0] + " " + N0[1] + " C" + (N0[0] + 150) + " " + N0[1] + " " + (LX - 170) + " " + yc + " " + (LX - 24) + " " + yc; }
  var laneU = K.ink(sB, lane(UC), { stroke: 5 });
  var laneL = K.ink(sB, lane(LC), { stroke: 5 });
  laneU.draw(tl, T.later + 0.65, { dur: 0.75 });                  /* S7: lanes start once the first card has settled at CARD0 */
  laneL.draw(tl, T.later + 0.65, { dur: 0.75 });
  var nU = node(LX - 24, UC), nL = node(LX - 24, LC);
  K.fadeIn(tl, T.later + 1.0, [nU.el, nL.el], { dur: 0.3, y: 0 });
  var cardU = EP.studyCard(sB, { x: LX, y: UY, w: CW, h: CH, outline: "solid", seed: 23, pips: 1 });
  var cardL = EP.studyCard(sB, { x: LX, y: LY, w: CW, h: CH, outline: "solid", seed: 31, pips: 1 });
  var tickS = sv("svg", { "class": "c8-tick", width: 46, height: 38, viewBox: "0 0 34 28" }, cardU.el);
  sv("path", { d: "M3 15 L12 24 L31 3", fill: "none", stroke: INK, "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, tickS);
  px(tickS, { left: CW - 68, top: CH - 58 });
  cardU["in"](tl, T.later + 0.9, { from: "drop" });
  cardL["in"](tl, T.later + 1.05, { from: "drop" });
  ft(tl, [glU, glL], { opacity: 0 }, { opacity: EP.GLOW[1], duration: 0.6, ease: "power1.inOut" }, T.later + 1.0);
  var rU = EP.rail(sB, { x: LX, y: UY + CH + 28, w: CW, mode: "study", note: "schematic, not study data", at: 0.5 });
  var rL = EP.rail(sB, { x: LX, y: LY + CH + 28, w: CW, mode: "study", note: "schematic, not study data", at: 0.5 });
  [rU, rL].forEach(function (r) { r.el.setAttribute("data-layout-allow-overflow", ""); r.el.classList.add("c8-rail"); });
  rU.draw(tl, T.later + 1.5, { dur: 0.5, noNote: true });         /* one note is enough: it sits under the lower rail */
  rL.draw(tl, T.later + 1.5, { dur: 0.5 });
  var tPip2 = Math.max(T.later + 1.9, T.no_effect - 0.5);
  cardU.pip(tl, tPip2); cardL.pip(tl, tPip2);
  ft(tl, [glU, glL], { opacity: EP.GLOW[1] }, { opacity: EP.GLOW[2], duration: 0.8, ease: "power1.inOut" }, tPip2 + 0.05);

  /* beat 14: upper marker stays; label */
  var lbNo = K.obj(sB, "c8-lab", { x: LX + CW + 34, y: UC - 27, show: false });
  lbNo.el.textContent = "no repetition effect";
  K.fadeIn(tl, T.no_effect + 0.1, lbNo.el, { dur: 0.5 });
  /* beat 15 and 16: lane labels written at the lanes' starts */
  var lbHad = label(tl, T.had_knowledge + 0.05, sB, "already had the|knowledge to evaluate", { x: 545, y: 205, size: 44, color: "cream", dur: 2.4 });
  var lbLack = label(tl, T.lacked + 0.05, sB, "lacked the relevant|knowledge", { x: 545, y: 680, size: 44, color: "cream", dur: 1.9 });
  /* beat 17: the lower marker takes one small step right; label */
  rL.to(tl, T.remained + 0.35, 0.62, { dur: 0.5 });
  var lbRem = K.obj(sB, "c8-lab", { x: LX + CW + 34, y: LC - 27, show: false });
  lbRem.el.textContent = "the effect remained";
  K.fadeIn(tl, T.remained + 0.4, lbRem.el, { dur: 0.5 });

  /* beat 18: name tags, lanes and rails fade; the "Accurate?" tag grows to a question card at centre; "you" returns with the book */
  var gone = [tagName.el, tagSub.el, card0.el, n0.el, gl0, laneU.el, laneL.el, nU.el, nL.el, cardU.el, cardL.el, glU, glL, rU.el, rL.el, lbNo.el, lbRem.el, lbHad.el, lbLack.el];
  /* 2026-11-30 (QA S3): the fade starts 0.6 s before "A question can help" and is complete 0.1 s before it (name tags leave before advice) */
  K.fadeOut(tl, T.question - 0.6, gone, { dur: 0.5 });
  var QC = [960, 300];
  K.move(tl, T.question + 0.15, tagQ, { dx: QC[0] - (TQ.x + 130), dy: QC[1] - (TQ.y + 34), scale: 2.9, rot: 0, dur: 0.9, ease: "power3.inOut" });
  var you3 = EP.person(sB, { x: 600, y: 845, scale: 0.85, look: 1, pose: "stand", face: "neutral", id: "you8b2" });
  K.enter(tl, T.question + 0.7, you3, { from: "fade", dur: 0.5 });
  you3.pose(tl, T.question + 0.75, "stand/bookClosed", { dur: 0.5 });

  /* beat 19: the book opens; a thin line links it to the question card */
  you3.pose(tl, T.bring_up - 0.1, "book", { dur: 0.45 });
  you3.face(tl, T.bring_up, "neutral");
  you3.glance(tl, T.bring_up, "upRight");
  var hand = you3.point("hand");
  var link = EP.thread(sB, { from: [hand.x + 10, hand.y - 36], to: [740, 400], bend: 24, stroke: 4 });
  link.draw(tl, T.bring_up + 0.45, { dur: 0.6 });

  /* beat 20: the book closes; "you" shrugs */
  link.out(tl, T.dont_know - 0.1);
  you3.pose(tl, T.dont_know, "stand/bookClosed", { dur: 0.35 });
  you3.pose(tl, T.dont_know + 0.7, "shrug", { dur: 0.45 });
  you3.face(tl, T.dont_know + 0.7, "uneasy");
  you3.glance(tl, T.dont_know + 0.7, "center");

  /* beat 21: a checklist slides out from under the question card; label under it */
  var CLC = [1260, 600];
  var cl = scaleHd(EP.checklist(sB, { x: CLC[0] - 120, y: CLC[1] - 100 }), 1.8);
  ft(tl, cl.el, { opacity: 0, y: -170 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, T.check + 0.05);
  you3.pose(tl, T.check - 0.05, "point", { dur: 0.45 });
  you3.face(tl, T.check, "confident");
  you3.glance(tl, T.check, "right");
  K.write(tl, T.check + 0.05, sB, "what you’d need to check", { x: 1000, y: 792, size: 48, color: "cream", dur: 0.6 });

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
