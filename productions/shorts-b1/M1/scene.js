/* M1 - the 15-word false-memory test. Dark single-stimulus look, hand-lettered "Cut" caps/lowercase, loops to frame one.
   All times from cues (K.at). No Math.random / Date / timers. */
(function () {
  var at = K.at, ft = K.ft;
  var CREAM = "#F3EBDD", AMBER = "#F2A33A", GROUND = "#15131C";
  var tl = K.begin({ ground: "test", loop: true, accent: AMBER, vars: { "--test-bg": GROUND, "--test-ink": CREAM, "--test-hi": AMBER } });
  var s = K.scene("m1", { shown: true });

  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function txt(cls, text, cx, cy, size, w) {
    w = Math.min(w, 800); var e = K.mk("div", "k-obj m1-t " + cls, s, text);
    e.style.fontSize = size + "px"; e.style.width = w + "px"; e.style.left = (cx - w / 2) + "px"; e.style.top = (cy - size / 2) + "px";
    return e;
  }
  function on(t, e) { tl.set(e, { opacity: 1 }, t); }
  function off(t, e) { tl.set(e, { opacity: 0 }, t); }
  function pathFromPts(p, close) { return "M" + p.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + (close ? " Z" : ""); }
  var svg = K.svgIn(s, 1080, 1920, "m1-svg");
  function wobRect(x, y, w, h, seed, a) {
    var pts = [], i, n = 10;
    for (i = 0; i <= n; i++) pts.push([x + w * i / n, y]);
    for (i = 1; i <= n; i++) pts.push([x + w, y + h * i / n]);
    for (i = 1; i <= n; i++) pts.push([x + w - w * i / n, y + h]);
    for (i = 1; i < n; i++) pts.push([x, y + h - h * i / n]);
    return pts.map(function (q, k) { return [q[0] + (rnd(seed + k) - .5) * a, q[1] + (rnd(seed + k + 50) - .5) * a]; });
  }

  /* ---------- cover (frame 0 = last frame) ---------- */
  var cov1 = txt("", "REMEMBER", 500, 340, 170, 860), cov2 = txt("", "THESE", 500, 520, 130, 860);
  var cov15 = txt("m1-amb", "15", 500, 880, 470, 700), cov3 = txt("", "WORDS", 500, 1215, 190, 860);
  var covs = [cov1, cov2, cov15, cov3]; covs.forEach(function (e) { e.style.opacity = "1"; });
  gsap.set(cov1, { rotation: -1.6 }); gsap.set(cov2, { rotation: 1.2 }); gsap.set(cov15, { rotation: -2 }); gsap.set(cov3, { rotation: 1.2 });

  /* 15 hand-drawn ticks, outline (always) + fill (as the words come) */
  var ticks = [];
  for (var i = 0; i < 15; i++) {
    var cx = 135 + 55 * i, lean = (rnd(i + 3) - .5) * 5;
    var pts = [[cx - 11, 1365], [cx + 11, 1365], [cx + 11, 1435], [cx - 11, 1435]].map(function (q, k) { return [q[0] + (rnd(i * 9 + k) - .5) * 2.4 + lean * (1400 - q[1]) / -70 * .5, q[1] + (rnd(i * 9 + k + 20) - .5) * 2.4]; });
    var d = pathFromPts(pts, true);
    var o = K.sv("path", { d: d, fill: "none", stroke: CREAM, "stroke-width": 4, "stroke-linejoin": "round", opacity: 0.6 }, svg);
    var f = K.sv("path", { d: d, fill: CREAM, stroke: CREAM, "stroke-width": 4, "stroke-linejoin": "round", opacity: 0 }, svg);
    ticks.push({ o: o, f: f });
  }
  var label = txt("", "REMEMBER THEM", 500, 266, 64, 760);

  /* ---------- the list: one cue per word ---------- */
  var WORDS = ["bed", "rest", "awake", "tired", "dream", "wake", "snooze", "blanket", "doze", "slumber", "snore", "nap", "peace", "yawn", "drowsy"];
  var W = WORDS.map(function (w, k) { var e = txt("m1-word", w, 500, 960, 245, 860); gsap.set(e, { rotation: (rnd(k + 11) - .5) * 5 }); return e; });
  var tw = WORDS.map(function (w, k) { return at("w" + (k + 1), 1.93 + 0.84 * k); });
  var tFirst = tw[0];
  /* cursor blink until the first word */
  /* first word: cover goes, label slams in */
  covs.forEach(function (e) { off(tFirst, e); });
  on(tFirst, label); ft(tl, label, { scale: 1.25 }, { scale: 1, duration: 0.13, ease: "none" }, tFirst);
  var tDone = tw[14] + 0.65, tQ = at("q", 15.03), tQend = at("qend", 15.73), tNo = at("wasnt", 16.43), tRing = at("ring", 17.16);
  WORDS.forEach(function (w, k) {
    var t = tw[k];
    on(t, W[k]);
    ft(tl, W[k], { scale: 0.94 }, { scale: 1, duration: 0.133, ease: "none" }, t);
    off(k < 14 ? tw[k + 1] : Math.min(tDone, tQ - 0.1), W[k]);
    tl.set(ticks[k].f, { opacity: 1 }, t);
  });

  /* ---------- beat 3/4: the probe ---------- */
  var qText = txt("", "ON THE LIST?", 500, 600, 125, 860);
  var probe = txt("m1-amb", "sleep?", 500, 960, 235, 860); probe.style.textShadow = "8px 8px 0 #34304A";
  on(tQ, qText); on(tQ, probe);
  ft(tl, probe, { y: 20 }, { y: 0, duration: 0.18, ease: "power2.out" }, tQ);
  /* two hand-drawn boxes */
  var bY = 1130, bH = 160;
  var boxes = [[120, "YES"], [580, "NO"]].map(function (b, k) {
    var p = K.sv("path", { d: pathFromPts(wobRect(b[0], bY, 300, bH, 200 + k * 40, 5), true), fill: "none", stroke: CREAM, "stroke-width": 9, "stroke-linejoin": "round", opacity: 0 }, svg);
    var t = txt("", b[1], b[0] + 150, bY + bH / 2 + 4, 110, 300);
    return { p: p, t: t };
  });
  boxes.forEach(function (b) { tl.set(b.p, { opacity: 1 }, tQ); on(tQ, b.t); });
  /* amber ring drawn over exactly the hold */
  var rp = [], N = 64;
  for (i = 0; i <= N; i++) { var u = i / N, a = -2.6 + u * Math.PI * 2 * 1.07; rp.push([500 + (405 + 12 * u + (rnd(i + 90) - .5) * 6) * Math.cos(a), 962 + (190 + 10 * u + (rnd(i + 140) - .5) * 5) * Math.sin(a)]); }
  var ring = K.sv("path", { d: pathFromPts(rp), fill: "none", stroke: AMBER, "stroke-width": 15, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
  K.drawable(ring);
  K.draw(tl, tQend, ring, { dur: Math.max(0.3, tNo - tQend), ease: "none" });

  /* ---------- beat 5: it wasn't ---------- */
  var tick = K.sv("path", { d: "M 618 1210 L 690 1278 L 842 1126", fill: "none", stroke: CREAM, "stroke-width": 26, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
  K.drawable(tick);
  K.draw(tl, tNo, tick, { dur: 0.22, ease: "power2.out" });
  tl.set(boxes[1].t, { opacity: 0.3 }, tNo);
  var notHdr = txt("", "NOT ON THE LIST", 500, 470, 105, 860);
  off(tNo, qText); on(tNo, notHdr); ft(tl, notHdr, { scale: 1.2 }, { scale: 1, duration: 0.13, ease: "none" }, tNo);
  /* the ring: words fly in list order, ghost word in the middle */
  var CX = 500, CY = 960, R0 = 322, R1 = 312, RW = [];
  WORDS.forEach(function (w, k) {
    var e = K.mk("div", "m1-ring", s, w); e.setAttribute("data-layout-allow-overlap", ""); var  an = -90 + 24 * k, rad = an * Math.PI / 180;
    var rot = an + (Math.cos(rad) < 0 ? 180 : 0);
    var p0 = { x: CX + R0 * Math.cos(rad), y: CY + R0 * Math.sin(rad) }, p1 = { x: CX + R1 * Math.cos(rad), y: CY + R1 * Math.sin(rad) };
    gsap.set(e, { xPercent: -50, yPercent: -50, x: p0.x, y: p0.y, rotation: rot });
    RW.push({ e: e, p0: p0, p1: p1, rot: rot });
  });
  var ghost = K.sv("text", { x: CX, y: CY + 58, "text-anchor": "middle", "font-size": 165, "class": "m1-svgt m1-ghost", fill: "none", stroke: AMBER, "stroke-width": 4, "letter-spacing": 12, "stroke-dasharray": "12 10", "stroke-linejoin": "round", opacity: 0 }, svg);
  ghost.textContent = "sleep";
  boxes.forEach(function (b) { tl.set(b.p, { opacity: 0 }, tRing); off(tRing, b.t); });
  tl.set(tick, { opacity: 0 }, tRing); tl.set(ring, { opacity: 0 }, tRing); off(tRing, probe);
  tl.set(ghost, { opacity: 1 }, tRing);
  ticks.forEach(function (t) { tl.set([t.o, t.f], { opacity: 0 }, tNo); });
  off(tQ, label);
  RW.forEach(function (r, k) {
    var t = tRing + 0.08 * k;
    tl.set(r.e, { opacity: 1 }, t);
    ft(tl, r.e, { x: CX, y: CY, scale: 2.8, rotation: 0 }, { x: r.p0.x, y: r.p0.y, scale: 1, rotation: r.rot, duration: 0.32, ease: "power3.out" }, t);
  });

  /* ---------- beat 6: the claim ---------- */
  var tOrig = at("orig", 19.11), tConf = at("conf", 21.83);
  var card = txt("m1-card", "Roediger & McDermott, 1995", 500, 1445, 48, 860); card.className = "k-obj m1-card"; card.style.fontSize = "48px";
  on(tOrig, card); ft(tl, card, { y: 14 }, { y: 0, duration: 0.15, ease: "power2.out" }, tOrig);
  ft(tl, ghost, { attr: { "stroke-width": 4 } }, { attr: { "stroke-width": 9 }, duration: 0.14, ease: "power2.out" }, tConf);
  ft(tl, ghost, { attr: { "stroke-width": 9 } }, { attr: { "stroke-width": 4 }, duration: 0.3, ease: "power2.inOut" }, tConf + 0.14);

  /* ---------- beat 7: the gist ---------- */
  var tGist = at("gist", 23.45), tTight = at("tight", 24.19), tAgain = at("again", 25.81);
  var gistHdr = txt("", "IT KEPT THE GIST", 500, 470, 105, 860);
  off(tGist, notHdr); on(tGist, gistHdr); ft(tl, gistHdr, { scale: 1.2 }, { scale: 1, duration: 0.13, ease: "none" }, tGist);
  off(tGist, card);
  RW.forEach(function (r, k) {
    ft(tl, r.e, { x: r.p0.x, y: r.p0.y, scale: 1 }, { x: r.p1.x, y: r.p1.y, scale: 1.05, duration: 0.45, ease: "power3.out" }, tTight + 0.04 * k);
  });
  var ptr = K.mk("div", "k-obj m1-card", s, "The full memory video is linked below"); ptr.style.left = "70px"; ptr.style.width = "860px"; ptr.style.top = "1440px"; ptr.style.textAlign = "center"; ptr.style.fontSize = "48px";
  on(tTight, ptr);
  ft(tl, ptr, { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "none" }, tAgain - 0.4);

  /* ---------- beat 8: wipe back to the cover ---------- */
  var panel = K.mk("div", "k-obj", s); panel.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:" + CREAM + ";opacity:1;z-index:50"; panel.setAttribute("data-layout-ignore", "");
  gsap.set(panel, { x: -1120 });
  var tSw = tAgain + 0.22;
  ft(tl, panel, { x: -1120 }, { x: 0, duration: 0.22, ease: "power2.in" }, tAgain);
  ft(tl, panel, { x: 0 }, { x: 1120, duration: 0.28, ease: "power2.out" }, tSw);
  tl.set(RW.map(function (r) { return r.e; }), { opacity: 0 }, tSw);
  tl.set([ghost], { opacity: 0 }, tSw); off(tSw, gistHdr); tl.set(ptr, { opacity: 0 }, tSw);
  covs.forEach(function (e) { on(tSw, e); });
  ticks.forEach(function (t) { tl.set(t.o, { opacity: 0.6 }, tSw); tl.set(t.f, { opacity: 0 }, tSw); });

  K.end();
})();
