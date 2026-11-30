/* ch07 - P17 to P18 "Beyond one experiment". Storyboard v2, Part 2, ch07 beats 1 to 26.
   Every narration-dependent time comes from K.at(cue, fallback); fallbacks are the provisional times.
   Drift is off for the whole chapter: the line card is on screen at Mini scale in 7A. */
(function () {
  var at = K.at, ft = K.ft, mk = K.mk, sv = K.sv;
  var tl = K.begin({ ground: "warm", drift: 0, world: { w: 4200, h: 1080 } });
  var GROUNDC = "#1a1715";
  var A = K.scene("a"), B = K.scene("b"), C = K.scene("c", { w: 4200 });
  var HID = "inset(-10% 101% -10% -2%)", SHOW = "inset(-10% -2% -10% -2%)";

  /* ================= 7A  again in 2023 (desk) ================= */
  K.ground(tl, 0, "desk", { dur: 0.45 });
  K.show(tl, 0, A, { dur: 0.4 });

  /* beat 1: the line card slides on at Mini, label arrives */
  var tF = at("fifties", 0.75);
  var card = EP.lineCard(A, { x: -720, y: 420, scale: 0.57, show: true });
  card.to(tl, tF - 0.1, { x: 600, y: 420 }, { dur: 1.0 });
  var lab1 = card.labelAt(tl, tF + 0.95);

  /* beat 2: the handwritten tag */
  var tTag = at("fifties_tag", 4.8);
  var tag = K.hand(A, "1950s", { x: 1310, y: 540, size: 40, color: "cream", rot: -4 });
  K.write(tl, tTag, tag, { dur: 0.6 });
  ft(tl, tag.el, { y: -16 }, { y: 0, duration: 0.5, ease: "power2.out" }, tTag);

  /* beat 3: card, label and tag shift left; the strip slides in with tape */
  var tS = at("study_2023", 5.57);
  card.to(tl, tS - 0.1, { x: 400, y: 420 }, { dur: 0.9 });
  K.move(tl, tS - 0.1, lab1, { dx: -200, dur: 0.9 });
  K.move(tl, tS - 0.1, tag, { dx: -200, dur: 0.9 });
  var strip = K.note(A, { x: 490, y: 116, w: 980, h: 88, rot: -0.8, seed: 11, edge: "both" });
  K.tape(strip, { at: "top", w: 130, y: -36 });
  K.enter(tl, tS + 0.2, strip, { from: "right", dist: 900, dur: 0.9 });
  var stripTxt = mk("div", "ch7-strip-text", strip.el, "Axel Franzen & Sebastian Mader, 2023");

  /* beat 4: the names type on as they are spoken */
  var tPub = at("published", 9.36), tTask = at("task", 11.93);
  ft(tl, stripTxt, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% -2% -10% 0)", duration: Math.max(1.2, tTask - tPub - 0.1), ease: "steps(36)" }, tPub);

  /* beat 5: the card slides beneath the strip; the tag stays behind and fades */
  card.labelOut(tl, tTask - 0.05);
  K.fadeOut(tl, tTask, tag.el, { dur: 0.5 });
  card.to(tl, tTask, { x: 630, y: 250 }, { dur: 1.0 });
  card.labelAt(tl, tTask + 1.0);

  /* beat 6: the card shrinks to a Token top-left; index card 1 slides in */
  var tSt = at("standard", 13.67);
  card.labelOut(tl, tSt - 0.1);
  card.to(tl, tSt, { place: "token", x: 120, y: 126 }, { dur: 1.0 });
  function indexCard(o) { return K.card(A, { x: o.x, y: 330, w: 680, h: 480, rot: o.rot, pitch: 100, top: 100 }); }
  var c1 = indexCard({ x: 220, rot: -1.2 });
  K.enter(tl, tSt + 0.25, c1, { from: "left", dist: 600, dur: 0.9 });
  var h1 = K.hand(c1, "Standard group condition", { x: 40, y: 26, size: 50 });
  K.write(tl, tSt + 1.0, h1, { dur: 1.9 });

  /* beat 7: the shared measure line */
  var tOne = at("one_in_three", 19.25);
  var meas = mk("div", "ch7-measure", A.el, "Error rate on critical comparisons");
  ft(tl, meas, { clipPath: HID }, { clipPath: SHOW, duration: 2.2, ease: "none" }, tOne - 2.3);

  /* tiles and values */
  function tiles(c, n, y) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var t = mk("div", "ch7-tile", c.el); t.style.left = (40 + i * 88) + "px"; t.style.top = y + "px";
      var f = mk("i", "", t); out.push({ el: t, fill: f });
    }
    return out;
  }
  function popTiles(t0, ts) { ts.forEach(function (t, i) { ft(tl, t.el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, t0 + i * 0.15); }); }
  function val(c, text, y) { var v = mk("div", "ch7-val", c.el, text); v.style.top = y + "px"; return v; }
  function showVal(t, v) { ft(tl, v, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, t); }
  var t1 = tiles(c1, 3, 128), v1a = val(c1, "about 1 in 3", 236), v1b = val(c1, "33%", 336);

  /* beat 8: one of three tiles fills; value and percentage appear whole */
  var tV3 = at("value_3", 20.93);
  popTiles(tOne + 0.1, t1);
  ft(tl, t1[0].fill, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.inOut" }, tV3 - 0.3);
  showVal(tV3, v1a); showVal(tV3 + 0.25, v1b);

  /* beat 9: card 2 with the coin glyph; heading writes */
  var tMon = at("money", 22.54);
  var c2 = indexCard({ x: 1020, rot: 0.9 });
  K.enter(tl, tMon - 0.3, c2, { from: "right", dist: 600, dur: 0.9 });
  var coin = EP.glyph(c2, "coin", { x: 570, y: -42, w: 90, h: 90, show: true, stroke: 4 });
  coin["in"](tl, tMon + 0.6);
  var h2 = K.hand(c2, "Money for correct answers", { x: 40, y: 26, size: 50 });
  K.write(tl, tMon + 0.6, h2, { dur: 2.0 });

  /* beat 10, 11: four tiles draw; one fills; value and percentage whole */
  var t2 = tiles(c2, 4, 128), v2a = val(c2, "about 1 in 4", 236), v2b = val(c2, "25%", 336);
  var tOf = at("one_in_four", 25.03), tV4 = at("value_4", 27.22);
  popTiles(tOf, t2);
  ft(tl, t2[0].fill, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.inOut" }, tV4 - 0.3);
  showVal(tV4, v2a); showVal(tV4 + 0.25, v2b);

  /* beat 12: card 2 nudges up, the coin glints */
  var tMat = at("mattered", 27.54);
  K.move(tl, tMat, c2, { dy: -8, dur: 0.4, ease: "power2.out" });
  var gl = K.svgIn(coin.el, 90, 90); gl.setAttribute("class", "k-svg ch7-glint");
  sv("path", { d: "M45 6 L50 40 L84 45 L50 50 L45 84 L40 50 L6 45 L40 40 Z", fill: "#fff6dc", stroke: "none" }, gl);
  gl.style.transformOrigin = "45px 45px";
  ft(tl, gl, { opacity: 0, scale: 0.2, rotation: -20 }, { opacity: 1, scale: 1.25, rotation: 20, duration: 0.3, ease: "power2.out" }, tMat + 0.9);
  ft(tl, gl, { opacity: 1, scale: 1.25, rotation: 20 }, { opacity: 0, scale: 0.3, rotation: 50, duration: 0.35, ease: "power2.in" }, tMat + 1.2);

  /* beat 13: the filled tile pulses twice */
  var tSt2 = at("still_there", 31.84);
  [0, 0.6].forEach(function (d) {
    ft(tl, t2[0].el, { scale: 1 }, { scale: 1.3, duration: 0.22, ease: "power2.out" }, tSt2 + d);
    ft(tl, t2[0].el, { scale: 1.3 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, tSt2 + d + 0.22);
  });

  /* ================= 7B  whose results (dark diagram) ================= */
  /* beat 14: a cream frame draws round the group; the group slides off left as the ground changes */
  var tBel = at("belong", 33.73);
  var frame = K.ink(A, "M104 104 H1766 V846 H104 Z", { stroke: 5 });
  frame.draw(tl, tBel, { dur: 1.1 });
  var tOff = tBel + 1.45;
  K.move(tl, tOff, A, { dx: -1980, dur: 1.1, ease: "power3.in" });
  K.ground(tl, tOff, "diagram", { dur: 1.1 });
  K.show(tl, tOff + 0.5, B, { dur: 0.3 });

  /* beat 15: the cluster of faceless silhouettes; label writes on with the words */
  var tSm = at("sample", 37.01);
  var crowd = K.obj(B, "ch7-crowd", { x: 140, y: 200, w: 720, h: 360 });
  crowd.el.setAttribute("data-layout-allow-overflow", "");   /* the cluster is cropped on purpose (uncountable, vignetted) */
  K.enter(tl, tOff + 1.0, crowd, { from: "fade", dur: 0.9 });
  var rg = K.rng(23);
  [{ y: 235, s: 250, f: "#cdbfa3", n: 13, st: 58 }, { y: 310, s: 285, f: "#f1e9d6", n: 12, st: 64 }, { y: 385, s: 320, f: "#cdbfa3", n: 11, st: 70 }].forEach(function (row, ri) {
    for (var i = 0; i < row.n; i++) {
      K.token(crowd, { x: -10 + i * row.st + (rg() - 0.5) * 30 + ri * 22, y: row.y + (rg() - 0.5) * 16, size: row.s * (0.94 + rg() * 0.12), kind: "silhouette", fill: row.f, stroke: GROUNDC, show: true });
    }
  });
  var smp = mk("div", "ch7-sample", B.el); smp.style.left = "140px"; smp.style.top = "590px";
  var s1 = mk("span", "", smp, "Asch's main sample: "), s2 = mk("span", "", smp, "white male college students");
  ft(tl, s1, { clipPath: HID }, { clipPath: SHOW, duration: 0.95, ease: "none" }, tSm);
  ft(tl, s2, { clipPath: HID }, { clipPath: SHOW, duration: 1.45, ease: "none" }, tSm + 1.05);

  /* beat 16, 17: the review line slides in; names type on */
  var tRev = at("review", 40.03), tNm = at("names_bs", 41.84), tStu = at("studies", 43.42);
  var rule = K.obj(B, "", { x: 962, y: 236, w: 820, h: 3 });
  rule.el.style.background = "rgba(241,233,214,.7)";
  K.enter(tl, tRev, rule, { from: "right", dist: 700, dur: 0.9, rot: 0 });
  var rtxt = mk("div", "ch7-rev-text", B.el, "Rod Bond & Peter Smith, 1996"); rtxt.style.left = "962px"; rtxt.style.top = "160px";
  ft(tl, rtxt, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% -2% -10% 0)", duration: Math.max(1.2, tStu - tNm - 0.15), ease: "steps(28)" }, tNm - 0.25);

  /* beat 18: 133 small paper cards drop into a 19 x 7 grid */
  var cards = [], r2 = K.rng(41), order = [], i;
  for (i = 0; i < 133; i++) order.push(i);
  for (i = order.length - 1; i > 0; i--) { var j = Math.floor(r2() * (i + 1)), q = order[i]; order[i] = order[j]; order[j] = q; }
  for (i = 0; i < 133; i++) {
    var col = i % 19, row = Math.floor(i / 19), el = mk("div", "ch7-sc", B.el);
    el.style.left = (990 + col * 42) + "px"; el.style.top = (262 + row * 58) + "px";
    gsap.set(el, { rotation: (r2() - 0.5) * 4 });
    cards.push(el);
  }
  order.forEach(function (idx, k) {
    ft(tl, cards[idx], { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, tStu + k * (1.1 / 132));
  });

  /* beat 19: the count, written whole */
  var tCt = at("countries", 47.24);
  var cnt = mk("div", "ch7-count", B.el, "133 studies · 17 countries"); cnt.style.left = "962px"; cnt.style.top = "684px";
  ft(tl, cnt, { clipPath: HID }, { clipPath: SHOW, duration: 1.3, ease: "none" }, tCt - 0.7);

  /* beat 20: one gentle wave across the grid; the last label writes on with the words */
  var tVar = at("varied", 48.78);
  cards.forEach(function (el, k) {
    var c = k % 19, d = tVar + 0.3 + c * 0.05;
    ft(tl, el, { y: 0 }, { y: -6, duration: 0.3, ease: "sine.out" }, d);
    ft(tl, el, { y: -6 }, { y: 0, duration: 0.35, ease: "sine.inOut" }, d + 0.3);
  });
  var vary = mk("div", "ch7-vary", B.el, "Strength of conformity varied across contexts"); vary.style.left = "950px"; vary.style.top = "752px";
  ft(tl, vary, { clipPath: HID }, { clipPath: SHOW, duration: 2.9, ease: "none" }, tVar);

  /* ================= 7C  other rooms (warm): one frame at a time, large, camera pans between them; the last move pulls back to all four ================= */
  var tStr = at("strangers", 45.7);
  var FX = 635, FW = 650, FG = 30, FZ = 1.3, CY = 545;
  function fcx(j) { return FX + j * (FW + FG) + FW / 2; }
  K.tx.through(tl, tStr - 0.45, B, C, { ground: "warm", dur: 0.9, cam: { x: fcx(0), y: CY, zoom: FZ } });
  var F = EP.frames(C, { x0: FX, y: 320, w: FW, h: 450, gap: FG });
  F.card.to(tl, 0, { y: 12 }, { dur: 0.01 });
  F.row.forEach(function (p) { gsap.set(p.el, { x: -25 }); });
  var ill = EP.label(K.fixedEl, { x: 150, y: 130, text: "Illustration" });
  F.show(tl, tStr + 0.1, 0);
  ill["in"](tl, tStr + 0.1);

  F.bubbles(tl, at("tells_us", 47.88));

  var tDiff = at("different_room", 51.37), tRel = at("relationship", 52.33), tHard = at("harder", 55.23), tChg = at("change", 56.74);
  K.cam.to(tl, tDiff - 0.3, { x: fcx(1), zoom: FZ }, { dur: 0.9 });
  F.show(tl, tDiff + 0.1, 1);
  K.cam.to(tl, tRel - 0.1, { x: fcx(2), zoom: FZ }, { dur: 0.9 });
  F.show(tl, tRel + 0.2, 2);
  K.cam.to(tl, tHard - 0.3, { x: fcx(3), zoom: FZ }, { dur: 0.9 });
  F.show(tl, tHard + 0.1, 3);
  K.cam.to(tl, tChg - 0.2, { x: 1980, zoom: 0.62 }, { dur: 1.0 });
  F.dash(tl, tChg + 0.3, [1, 2, 3]);
  ill.out(tl, K.dur - 0.5);

  K.j0Out(tl);
  K.end();
})();
