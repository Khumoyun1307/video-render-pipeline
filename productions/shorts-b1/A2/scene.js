/* A2 - guess the share. Poster look: signal yellow, ink, rose only for "answers" and the "wrong" part of the bar.
   Everything is timed from cues (K.at). No count-ups. 5% and 75% exist only in scene s1 (beats 1 to 5). */
(function () {
  var at = K.at, ft = K.ft, mk = K.mk, sv = K.sv;
  var INK = "#141414", YEL = "#F7C600", ROSE = "#E23D5B";
  var tl = K.begin({ ground: "poster", drift: 0, vars: { "--poster-bg": YEL, "--poster-ink": INK } });

  /* ---------- helpers (own, seeded) ---------- */
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* wobbly marker polyline through pts (every ~step px a sideways jitter of up to amp px) */
  function wob(pts, seed, amp, step, close) {
    var r = rnd(seed), out = [], n = pts.length, segs = close ? n : n - 1, i, j;
    for (i = 0; i < segs; i++) {
      var a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, k = Math.max(1, Math.round(len / step)), nx = -dy / len, ny = dx / len;
      for (j = 0; j < k; j++) { var u = j / k, off = (r() - 0.5) * 2 * amp; out.push([a[0] + dx * u + nx * off, a[1] + dy * u + ny * off]); }
    }
    if (!close) out.push(pts[n - 1]);
    return "M" + out.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + (close ? " Z" : "");
  }
  function place(el, x, y, w, h) { el.style.left = x + "px"; el.style.top = y + "px"; if (w != null) el.style.width = w + "px"; if (h != null) el.style.height = h + "px"; return el; }
  function layer(parent, x, y, w, h) { var d = place(mk("div", "k-abs", parent), x, y, w, h); d.style.opacity = "1"; var s = K.svgIn(d, w, h); return { div: d, svg: s }; }
  function text(parent, cls, str, x, y, w, size) { var d = place(mk("div", "a2-t " + cls, parent, str), x, y, w); d.style.fontSize = size + "px"; d.style.opacity = "1"; return d; }
  function P(svg, d, a) { a = a || {}; a.d = d; return sv("path", a, svg); }
  function hide(el) { el.style.opacity = "0"; return el; }
  function pop(t, el, s) { ft(tl, el, { scale: 1 }, { scale: s || 1.08, duration: 0.12, ease: "power2.out" }, t); ft(tl, el, { scale: s || 1.08 }, { scale: 1, duration: 0.2, ease: "power2.in" }, t + 0.12); }
  function slam(t, el, o) { o = o || {}; ft(tl, el, { scale: o.s || 1.5, opacity: 0, rotation: o.r || 0 }, { scale: 1, opacity: 1, rotation: o.r2 || 0, duration: o.dur || 0.22, ease: "power3.out" }, t); }

  /* a marker box with a flat 8 px offset shadow; returns the group (x,y,w,h) */
  function box(parent, x, y, w, h, seed, fill) {
    var g = place(mk("div", "k-abs", parent), x, y, w, h); g.style.opacity = "1";
    var s = K.svgIn(g, w, h), r = rnd(seed), c = function (a, b) { return [a + (r() - 0.5) * 6, b + (r() - 0.5) * 6]; };
    var pts = [c(8, 8), c(w - 8, 8), c(w - 8, h - 8), c(8, h - 8)];
    var d = wob(pts, seed + 1, 2.2, 55, true);
    P(s, d, { fill: INK, stroke: INK, "stroke-width": 14, "stroke-linejoin": "round", transform: "translate(8 8)" });
    P(s, d, { fill: fill || YEL, stroke: INK, "stroke-width": 14, "stroke-linejoin": "round" });
    return { el: g, svg: s, w: w, h: h };
  }

  /* ================= scene 1: beats 1 to 5 (cover, question, options, comment, hold, reveal) ================= */
  var s1 = K.scene("ask", { shown: true, ink: true });
  var tTw = at("twelve", 4.6), tAns = at("answers", 6.3), tFive = at("five", 9.0), tThirty = at("thirty", 10.0), tSev = at("seventy", 11.2), tCom = at("comment", 12.3), tHold = at("hold", 13.1), tAbout = at("about", 13.8);

  /* cover text, all there on frame 0 */
  var guess = text(s1, "a2-l", "GUESS.", 70, 246, 860, 190); guess.style.transformOrigin = "0% 60%";
  ft(tl, guess, { scale: 1.06, rotation: -2 }, { scale: 1, rotation: -1.5, duration: 0.25, ease: "power3.out" }, 0);
  var q = place(mk("div", "a2-t a2-l a2-q", s1), 70, 452, 860); q.style.fontSize = "72px"; q.style.lineHeight = "1.15"; q.style.opacity = "1";
  q.innerHTML = 'WRONG <span class="w">ANSWERS</span> ON<br>THE TEST ROUNDS?';
  var uSvg = K.svgIn(q.querySelector("span.w"), 300, 22); uSvg.setAttribute("preserveAspectRatio", "none");
  var uPath = P(uSvg, wob([[2, 11], [150, 8], [298, 12]], 5, 1.8, 40, false), { fill: "none", stroke: ROSE, "stroke-width": 14, "stroke-linecap": "round" });
  K.drawable(uPath);
  K.draw(tl, tAns + 0.05, uPath, { dur: 0.4, ease: "power2.out" });

  /* the 18-square strip, "12 of 18 rounds" */
  var strip = place(mk("div", "k-abs", s1), 0, 0, 1080, 1920); strip.style.pointerEvents = "none"; strip.style.opacity = "1";
  var lab = place(mk("div", "a2-hand", strip, "12 of 18 rounds"), 70, 626); lab.style.opacity = "0";
  var sq = [], i;
  for (i = 0; i < 18; i++) {
    var sx = 72 + i * 47, sg = place(mk("div", "k-abs", strip), sx, 674, 44, 44), ss = K.svgIn(sg, 44, 44);
    P(ss, wob([[4, 4], [40, 4], [40, 40], [4, 40]], 40 + i, 1.2, 40, true), { fill: i < 12 ? INK : "none", stroke: INK, "stroke-width": 6, "stroke-linejoin": "round" });
    sg.style.opacity = "0"; sq.push(sg);
  }
  tl.set(lab, { opacity: 1 }, tTw);
  sq.forEach(function (e, k) { ft(tl, e, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(2)" }, tTw + k * 0.035); });

  /* the option stack (container shifts left on "Comment your guess") */
  var stack = place(mk("div", "k-abs", s1), 0, 0, 1080, 1920); stack.style.opacity = "1"; stack.style.pointerEvents = "none";
  var BH = 210, BW = 560, BX = 260, tops = [752, 986, 1220], labs = ["5%", "37%", "75%"], groups = [];
  labs.forEach(function (L, k) {
    var b = box(stack, BX, tops[k], BW, BH, 100 + k * 17);
    var n = place(mk("div", "a2-num", b.el, L), 0, 0, BW, BH); b.num = n; n.style.fontSize = "185px";
    groups.push(b);
    ft(tl, b.el, { scale: 1.12 }, { scale: 1, duration: 0.25, ease: "power3.out" }, 0.1 + k * 0.1);
  });
  pop(tFive, groups[0].el); pop(tThirty, groups[1].el); pop(tSev, groups[2].el);

  /* bubble (plain drawn speech-bubble outline), appears on "Comment your guess"; stack slides left to make room */
  ft(tl, stack, { x: 0 }, { x: -190, duration: 0.2, ease: "power3.out" }, tCom);
  var bub = place(mk("div", "k-abs", s1), 630, 925, 310, 330); bub.style.opacity = "0";
  var bs = K.svgIn(bub, 340, 330);
  var bd = wob([[50, 8], [270, 8], [284, 22], [284, 296], [270, 310], [50, 310], [38, 296], [38, 215], [-6, 175], [38, 135], [38, 22]], 77, 1.8, 50, true);
  P(bs, bd, { fill: INK, stroke: INK, "stroke-width": 12, "stroke-linejoin": "round", transform: "translate(8 8)" });
  P(bs, bd, { fill: YEL, stroke: INK, "stroke-width": 12, "stroke-linejoin": "round" });
  var bt = place(mk("div", "a2-cut", bub, "COMMENT<br>YOUR<br>GUESS"), 48, 36, 226, 250); bt.style.fontSize = "64px"; bt.style.lineHeight = "1.02"; bt.innerHTML = "COMMENT<br>YOUR<br>GUESS";
  ft(tl, bub, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, tCom);

  /* hold timer bar: from the end of "Comment your guess." to the start of "About thirty-seven percent." */
  var barL = layer(s1, 0, 0, 1080, 1920);
  barL.div.style.pointerEvents = "none";
  var barP = P(barL.svg, wob([[120, 1474], [510, 1470], [900, 1475]], 9, 2.5, 45, false), { fill: "none", stroke: INK, "stroke-width": 24, "stroke-linecap": "round" });
  K.drawable(barP);
  K.draw(tl, tHold, barP, { dur: Math.max(0.2, tAbout - tHold), ease: "none" });

  /* reveal (beat 5): strikes, black fill, exact figure */
  tl.set(bub, { autoAlpha: 0 }, tAbout);
  tl.set(barL.div, { autoAlpha: 0 }, tAbout);
  function strike(g, seed, t) {
    var L = layer(g.el, 0, 0, BW, BH), d = wob([[26, 24], [BW / 2, BH / 2 + 4], [BW - 24, BH - 24]], seed, 3, 50, false);
    var u = P(L.svg, d, { fill: "none", stroke: YEL, "stroke-width": 46, "stroke-linecap": "round" });
    var p = P(L.svg, d, { fill: "none", stroke: INK, "stroke-width": 24, "stroke-linecap": "round" });
    K.drawable(u); K.drawable(p); K.draw(tl, t, [u, p], { dur: 0.1, ease: "power2.out" });
  }
  strike(groups[0], 31, tAbout); strike(groups[2], 32, tAbout + 0.1);
  var wipe = place(mk("div", "k-abs", stack), BX, tops[1] - 8, 860 + 0, BH + 22); wipe.style.opacity = "1"; wipe.style.background = INK; wipe.style.transformOrigin = "0% 50%";
  tl.set(wipe, { scaleX: 0 }, 0);
  ft(tl, wipe, { scaleX: 0 }, { scaleX: 1, duration: 0.1667, ease: "power2.out" }, tAbout + 0.2);
  tl.set(groups[1].num, { opacity: 0 }, tAbout + 0.2);
  var big = place(mk("div", "a2-num", stack, "36.8%"), BX, tops[1] - 8 + 0, 860, BH + 22); big.style.color = YEL; big.style.opacity = "0";
  tl.set(big, { opacity: 1 }, tAbout + 0.2 + 0.1667);
  ft(tl, big, { scale: 1.12 }, { scale: 1, duration: 0.2, ease: "power3.out" }, tAbout + 0.2 + 0.1667);

  /* ================= scene 2: beat 6, "Of answers, not of people." ================= */
  var s2 = K.scene("ofans", { ink: true });
  var tOf = at("ofans", 15.6), tNot = at("notp", 16.4);
  var figSlab = place(mk("div", "k-abs", s2), 70, 330, 860, 310); figSlab.style.background = INK;
  var fig = place(mk("div", "a2-num", figSlab, "36.8%"), 0, 0, 860, 310); fig.style.fontSize = "250px"; fig.style.color = YEL;
  K.tx.cut(tl, tOf, s1, s2);
  ft(tl, figSlab, { y: 520, opacity: 1 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, tOf);
  var oa = place(mk("div", "a2-t", s2), 70, 740, 860); oa.style.fontSize = "116px"; oa.style.opacity = "0";
  oa.innerHTML = 'OF <span class="w" style="position:relative;display:inline-block;color:' + ROSE + '">ANSWERS</span>';
  var ua = layer(oa.querySelector("span.w"), 0, 0, 10, 10); ua.div.style.left = "0"; ua.div.style.top = "92%"; ua.div.style.width = "100%"; ua.div.style.height = "40px"; ua.div.removeChild(ua.svg);
  var uaS = K.svgIn(ua.div, 400, 40); uaS.setAttribute("preserveAspectRatio", "none"); uaS.style.width = "100%"; uaS.style.height = "40px";
  var u1 = P(uaS, wob([[2, 8], [200, 5], [398, 9]], 12, 1.8, 40, false), { fill: "none", stroke: ROSE, "stroke-width": 11, "stroke-linecap": "round" });
  var u2 = P(uaS, wob([[8, 30], [200, 33], [394, 28]], 14, 1.8, 40, false), { fill: "none", stroke: ROSE, "stroke-width": 11, "stroke-linecap": "round" });
  K.drawable(u1); K.drawable(u2);
  slam(tOf + 0.12, oa, { s: 1.4 });
  K.draw(tl, tOf + 0.4, u1, { dur: 0.25, ease: "power2.out" }); K.draw(tl, tOf + 0.6, u2, { dur: 0.25, ease: "power2.out" });
  var np = place(mk("div", "a2-t", s2, "NOT PEOPLE"), 70, 950, 860); np.style.fontSize = "100px"; np.style.opacity = "0";
  slam(tNot, np, { s: 1.4 });
  var den = place(mk("div", "a2-hand", s2, "Judgments on the 12 test rounds"), 70, 1190, 860); den.style.fontSize = "42px"; den.style.textAlign = "center"; den.style.opacity = "0";
  ft(tl, den, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }, tNot + 0.35);

  /* ================= scene 3: beat 7, the people count ================= */
  var s3 = K.scene("people", { ink: true });
  var tN = at("tn", 17.4), tAll = at("allt", 19.9);
  K.tx.cut(tl, tN, s2, s3);
  var cb = box(s3, 70, 290, 840, 800, 200);
  var n29 = place(mk("div", "a2-num", cb.el, "29"), 0, 30, 840, 520); n29.style.fontSize = "520px"; n29.style.letterSpacing = "-0.03em";
  var n123 = place(mk("div", "a2-num", cb.el, "of 123"), 0, 570, 840, 220); n123.style.fontSize = "230px";
  hide(cb.el); tl.set(cb.el, { opacity: 1 }, tN);
  ft(tl, cb.el, { scale: 1.12 }, { scale: 1, duration: 0.25, ease: "power3.out" }, tN);
  var ev = place(mk("div", "k-abs", s3), 70, 1160, 860, 260); ev.style.opacity = "0"; ev.style.background = INK;
  var evt = place(mk("div", "a2-t", ev, "every test<br>round right"), 0, 22, 860); evt.style.fontSize = "104px"; evt.style.lineHeight = "1.05"; evt.style.color = YEL; evt.style.opacity = "1"; evt.innerHTML = "every test<br>round right";
  slam(tAll, ev, { s: 1.3 });

  /* ================= scene 4: beat 8, the bar ================= */
  var s4 = K.scene("bar", { ink: true });
  var tMost = at("most", 20.7), tSt = at("stayed", 21.5);
  K.tx.cut(tl, tMost, s3, s4);
  var f8 = text(s4, "", "36.8%", 70, 470, 860, 230); f8.style.opacity = "0";
  ft(tl, f8, { scale: 1.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power3.out" }, tMost);
  var BX0 = 120, BWd = 780, BY = 780, BHt = 130, splitW = +(BWd * 0.368).toFixed(2);
  var bl = layer(s4, 0, 0, 1080, 1920); bl.div.style.pointerEvents = "none";
  var frame = wob([[BX0 - 8, BY - 8], [BX0 + BWd + 8, BY - 8], [BX0 + BWd + 8, BY + BHt + 8], [BX0 - 8, BY + BHt + 8]], 55, 1.6, 55, true);
  P(bl.svg, frame, { fill: INK, stroke: INK, "stroke-width": 12, "stroke-linejoin": "round", transform: "translate(8 8)" });
  var clip = place(mk("div", "k-abs", s4), BX0, BY, 0, BHt); clip.style.overflow = "hidden"; clip.style.opacity = "1";
  var rosePart = place(mk("div", "k-abs", clip), 0, 0, splitW, BHt); rosePart.style.background = ROSE; rosePart.style.opacity = "1";
  var blackPart = place(mk("div", "k-abs", clip), splitW, 0, BWd - splitW, BHt); blackPart.style.background = INK; blackPart.style.opacity = "1";
  var lw = place(mk("div", "a2-t", clip, "wrong"), 0, 0, splitW); lw.style.fontSize = "56px"; lw.style.height = BHt + "px"; lw.style.lineHeight = BHt + "px"; lw.style.opacity = "1"; lw.style.color = INK;
  var lr = place(mk("div", "a2-t", clip, "right"), splitW, 0, BWd - splitW); lr.style.fontSize = "56px"; lr.style.height = BHt + "px"; lr.style.lineHeight = BHt + "px"; lr.style.opacity = "1"; lr.style.color = YEL;
  var outl = layer(s4, 0, 0, 1080, 1920); outl.div.style.pointerEvents = "none";
  var outP = P(outl.svg, frame, { fill: "none", stroke: INK, "stroke-width": 12, "stroke-linejoin": "round" });
  K.drawable(outP);
  tl.set(bl.div, { opacity: 0 }, 0); tl.set(bl.div, { opacity: 1 }, tMost + 0.12);
  K.draw(tl, tMost + 0.12, outP, { dur: 0.6, ease: "none" });
  ft(tl, clip, { width: 0 }, { width: BWd, duration: 0.6, ease: "power1.inOut" }, tMost + 0.12);
  var mc = text(s4, "", "MOST STAYED<br>CORRECT", 70, 1040, 860, 106); mc.style.lineHeight = "1.08"; mc.innerHTML = "MOST STAYED<br>CORRECT"; mc.style.opacity = "0";
  slam(tSt, mc, { s: 1.35 });

  /* ================= scene 5: beat 9, the habit line ================= */
  var s5 = K.scene("habit", { ink: true });
  var tHear = at("hear", 22.7), tPct = at("pct", 24.4), tOw = at("ofwhat", 24.8);
  K.tx.cut(tl, tHear, s4, s5);
  var pc = text(s5, "a2-l", "%", 70, 230, 860, 620); pc.style.opacity = "0"; pc.style.textAlign = "left";
  slam(tHear, pc, { s: 1.5, r: -4 });
  var wOf = text(s5, "a2-l", "OF", 70, 800, 500, 220); wOf.style.opacity = "0"; wOf.style.textAlign = "left";
  var wWh = text(s5, "a2-l", "WHAT?", 70, 1020, 860, 220); wWh.style.opacity = "0"; wWh.style.textAlign = "left";
  slam(tOw, wOf, { s: 1.5 }); slam(tOw + 0.14, wWh, { s: 1.5 });
  var ul = layer(s5, 0, 0, 1080, 1920); ul.div.style.pointerEvents = "none";
  var ulP = P(ul.svg, wob([[70, 1250], [500, 1246], [905, 1252]], 21, 2, 45, false), { fill: "none", stroke: INK, "stroke-width": 22, "stroke-linecap": "round" });
  K.drawable(ulP);
  K.draw(tl, tOw + 0.45, ulP, { dur: 0.3, ease: "power2.out" });
  var ptr = place(mk("div", "a2-hand", s5, "Whole experiment<br>in the video below"), 70, 1320, 860); ptr.innerHTML = "Whole experiment<br>in the video below"; ptr.style.lineHeight = "1.15"; ptr.style.fontSize = "52px"; ptr.style.textAlign = "left"; ptr.style.opacity = "0";
  ft(tl, ptr, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }, tOw + 0.7);

  K.end();
})();
