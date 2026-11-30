/* ch06 - "Headlines" (P13).  Storyboard v3, ch06 beats 1 to 11 (6A rated later, 6B a small move).
   Every narration-dependent time comes from K.at(cue, fallback). Posts are fictional (EP.post: grey disc, grey bars). */
(function () {
  var at = K.at, mk = K.mk, sv = K.sv, ft = K.ft;
  var tl = K.begin({ ground: "warm" });
  var CREAM = "#f1e9d6";

  var T = {
    headlines: at("headlines", 2.3), pennycook: at("pennycook", 4.5), false_headlines: at("false_headlines", 5.9), prior: at("prior", 8.3), more: at("more_accurate", 12.6),
    week: at("week", 18.2), low: at("low", 21.2), small_move: at("small_move", 24.2), dont_need: at("dont_need", 26.7),
    obviously: at("obviously", 29.7), definitely: at("definitely", 31.0), second: at("second", 32.3)
  };

  var sA = K.scene("rated"), sB = K.scene("scale");
  K.show(tl, 0, sA, { dur: 0.01 });

  /* ---- local helpers ---- */
  function box(el, o) { for (var k in o) el.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return el; }
  /* a second pip beside a post's own pip (EP.post carries one) */
  function pip2Of(post, s) {
    var w = 360 * s, p = mk("div", "ep-pip", post.el), r = mk("div", "ep-pip-ring", post.el);
    [p, r].forEach(function (e) { box(e, { left: w - 46 * s - 42 * s, top: -14 * s, width: 32 * s, height: 32 * s }); });
    return { el: p, ring: r };
  }
  function ringOf(post, s) {
    var w = 360 * s, r = mk("div", "ep-pip-ring", post.el);
    box(r, { left: w - 46 * s, top: -14 * s, width: 32 * s, height: 32 * s });
    return r;
  }
  function stamp(tl, t, pipEl, ring) {
    ft(tl, pipEl, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t);
    ft(tl, ring, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.4, duration: 0.5, ease: "power1.out" }, t + 0.05);
    return t + 0.5;
  }
  function pulse(tl, t, pipEl, ring) {
    ft(tl, pipEl, { scale: 1 }, { scale: 1.35, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, t);
    ft(tl, ring, { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 2.2, duration: 0.55, ease: "power1.out" }, t);
    return t + 0.55;
  }
  function chip(parent, cls, text, x, y, rot) {
    var h = K.obj(parent, "ep-paper " + cls, { x: x, y: y, rot: rot || 0 });
    h.el.textContent = text;
    return h;
  }

  /* =========================== Scene 6A: Rated later =========================== */
  K.ground(tl, 0.05, "diagram", { dur: 0.6 });
  var G = K.obj(sA, "c6-group", { x: 0, y: 0, w: 1920, h: 1080, show: true });      /* everything inside the frame travels with it */
  var FR = { x: 620, y: 170, w: 1140, h: 590, r: 30 };
  var frameD = "M" + (FR.x + FR.r) + " " + FR.y + " H" + (FR.x + FR.w - FR.r) + " Q" + (FR.x + FR.w) + " " + FR.y + " " + (FR.x + FR.w) + " " + (FR.y + FR.r) +
    " V" + (FR.y + FR.h - FR.r) + " Q" + (FR.x + FR.w) + " " + (FR.y + FR.h) + " " + (FR.x + FR.w - FR.r) + " " + (FR.y + FR.h) +
    " H" + (FR.x + FR.r) + " Q" + FR.x + " " + (FR.y + FR.h) + " " + FR.x + " " + (FR.y + FR.h - FR.r) +
    " V" + (FR.y + FR.r) + " Q" + FR.x + " " + FR.y + " " + (FR.x + FR.r) + " " + FR.y + " Z";
  var frame = K.ink(G, frameD, { stroke: 5 });
  frame.draw(tl, 0.2, { dur: 1.1 });

  var pp = EP.person(sA, { x: 380, y: 700, scale: 1.0, look: 2, pose: "sit", face: "neutral" });
  K.enter(tl, 0.45, pp, { from: "fade", dur: 0.5 });

  /* beat 1: three posts deal into the frame and fan; the participant leans in */
  var S = 1.2, PW = 360 * S;
  var A = EP.post(G, { x: 670, y: 270, scale: S, seed: 41, rot: -6 });
  var X = EP.post(G, { x: 900, y: 250, scale: S, seed: 43, rot: 0 });
  var Y = EP.post(G, { x: 1150, y: 270, scale: S, seed: 45, rot: 6 });
  K.enter(tl, T.headlines, A, { from: "top", dist: 280, dur: 0.6 });
  K.enter(tl, T.headlines + 0.25, X, { from: "top", dist: 280, dur: 0.6 });
  K.enter(tl, T.headlines + 0.5, Y, { from: "top", dist: 280, dur: 0.6 });
  pp.pose(tl, T.headlines, "sitWrite", { dur: 0.7, lean: 14 });
  pp.face(tl, T.headlines + 0.4, "curious");

  /* beat 2: name tag top-left, small tag clipped to the frame's top edge */
  var nameTag = chip(sA, "c6-name", "Pennycook, Cannon & Rand, 2018", 150, 108, -1);
  K.enter(tl, T.pennycook, nameTag, { from: "drop" });
  var tab = chip(G, "c6-tab", "false headlines", 1300, FR.y - 30, 1);
  K.enter(tl, T.false_headlines, tab, { from: "drop" });   /* 2026-11-30 (QA S4): own cue on "false headlines", no longer before the word */

  /* beat 3: two cards slide out; A stays, takes one pip, slides out left; the frame is empty; A returns with pip 2 beside a new post B */
  var ringA1 = ringOf(A, S), pipA2 = pip2Of(A, S);
  K.exit(tl, T.prior, X, { to: "right", dist: 360, dur: 0.6 });
  K.exit(tl, T.prior + 0.12, Y, { to: "right", dist: 520, dur: 0.6 });
  K.move(tl, T.prior + 0.45, A, { dx: -10, dy: -40, rot: 0, dur: 0.5, ease: "power2.inOut" });
  A.pip(tl, T.prior + 0.8);
  ft(tl, ringA1, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.4, duration: 0.5, ease: "power1.out" }, T.prior + 0.85);
  K.exit(tl, T.prior + 1.4, A, { to: "left", dist: 250, dur: 0.55 });
  var tBack = T.prior + 2.45;                                       /* empty frame from prior+1.95 to prior+2.45 */
  K.enter(tl, tBack, A, { from: "left", dist: 300, dur: 0.7 });
  stamp(tl, tBack + 0.55, pipA2.el, pipA2.ring);
  var B = EP.post(G, { x: 1230, y: 230, scale: S, seed: 47 });
  K.enter(tl, tBack + 0.25, B, { from: "drop" });
  pp.face(tl, tBack, "neutral");

  /* beat 4: short rails under A and B; A's marker one small step right of B's */
  var NOTE = "schematic, not study data";
  var railA = EP.rail(G, { x: 660, y: 540, w: Math.round(PW), mode: "study", note: NOTE, noteX: 236, noteY: 60, at: 0.28 });
  var railB = EP.rail(G, { x: 1230, y: 540, w: Math.round(PW), mode: "study", note: NOTE, at: 0.28 });
  railA.el.setAttribute("data-layout-allow-overflow", "");       /* the shared note sits under both rails */
  railA.draw(tl, T.more, { dur: 0.6 });
  railB.draw(tl, T.more + 0.15, { dur: 0.6, noNote: true });
  railA.to(tl, T.more + 1.0, 0.42, { dur: 0.5 });
  pp.face(tl, T.more, "smile");

  /* beat 5: the frame slides right; a calendar strip between a small earlier copy of A and the frame; A's marker keeps its step */
  K.move(tl, T.week, G, { dx: 110, scale: 0.9, dur: 0.8, ease: "power2.inOut" });
  K.move(tl, T.week, pp, { dx: -150, dur: 0.8, ease: "power2.inOut" });
  var copy = EP.post(sA, { x: 420, y: 360, scale: 0.45, seed: 41, pip: true });
  K.enter(tl, T.week + 0.2, copy, { from: "fade", dur: 0.5 });
  var CW = 150, cellD = "M0 0 H" + CW + " V46 H0 Z", ci;
  for (ci = 1; ci < 7; ci++) cellD += " M" + (CW / 7 * ci).toFixed(1) + " 0 V46";
  var strip = K.ink(sA, cellD, { x: 598, y: 390, stroke: 4 });
  strip.draw(tl, T.week + 0.45, { dur: 0.8 });
  K.write(tl, T.week + 1.0, sA, "a week", { x: 600, y: 330, size: 44, color: "cream" });

  /* =========================== Scene 6B: A small move =========================== */
  K.tx.through(tl, T.low - 0.55, sA, sB, { ground: "warm", dur: 0.9 });
  var A2 = EP.post(sB, { x: 260, y: 230, scale: 1.3, seed: 41, pip: true });
  var pipA2b = pip2Of(A2, 1.3);
  pipA2b.el.style.opacity = "1";
  K.enter(tl, T.low + 0.25, A2, { from: "drop" });
  var rail = EP.rail(sB, { x: 200, y: 640, w: 1520, mode: "study", note: NOTE, noteX: 0, noteY: 150, left: "obviously false", right: "definitely true", at: 0.06 });
  rail.el.setAttribute("data-layout-allow-overflow", "");        /* end labels and the note sit outside the 40 px rail box on purpose */
  rail.note.style.fontSize = "36px";
  rail.draw(tl, T.low + 0.1, { dur: 0.8 });

  /* beat 7: push in, one small step right (still inside the left third), tiny bracket */
  K.cam.to(tl, T.small_move, { x: 520, y: 600, zoom: 1.25 }, { dur: 1.0 });
  rail.to(tl, T.small_move + 0.5, 0.15, { dur: 0.6 });
  var brk = K.ink(rail, "M91 -26 V-38 H228 V-26", { x: 0, y: 0, stroke: 3 });
  brk.path.setAttribute("stroke-opacity", "0.6");
  brk.draw(tl, T.small_move + 1.15, { dur: 0.4 });
  /* beat 8: back to 1.0 */
  K.cam.to(tl, T.dont_need, { x: 960, y: 540, zoom: 1 }, { dur: 1.3 });
  /* beat 9: left label writes; dashed ghost marker at the left end */
  rail.ends(tl, T.obviously, "left");
  var gh = sv("svg", { width: 28, height: 24, viewBox: "0 0 28 24" }, rail.el);
  box(gh, { position: "absolute", left: -14, top: -10, overflow: "visible" }); gh.style.opacity = "0";
  sv("path", { d: "M2 2 H26 L14 22 Z", fill: "none", stroke: CREAM, "stroke-width": 3, "stroke-dasharray": "5 4", "stroke-linejoin": "round" }, gh);
  ft(tl, gh, { opacity: 0, x: 0 }, { opacity: 0.85, x: 0, duration: 0.35, ease: "none" }, T.obviously + 0.1);
  /* beat 10: right label writes; the ghost zips to the right end and fades */
  rail.ends(tl, T.definitely, "right");
  ft(tl, gh, { x: 0 }, { x: 1520, duration: 0.6, ease: "power2.inOut" }, T.definitely + 0.15);
  ft(tl, gh, { opacity: 0.85 }, { opacity: 0, duration: 0.4, ease: "none" }, T.definitely + 0.7);
  /* beat 11: the second pip pulses; the bracket brightens */
  pulse(tl, T.second, pipA2b.el, pipA2b.ring);
  ft(tl, brk.path, { attr: { "stroke-opacity": 0.6, "stroke-width": 3 } }, { attr: { "stroke-opacity": 1, "stroke-width": 6 }, duration: 0.4, ease: "power2.out" }, T.second + 0.1);

  K.j0Out(tl, { hold: 2 / 30 });
  K.end();
})();
