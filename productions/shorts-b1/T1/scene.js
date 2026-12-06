/* T1 - the one question to ask the first time you hear a claim. Marker doodle on off-white paper.
   Scenes: A (beats 1-3, the you + megaphone + thought), B (beats 4-6, the study panel), C (beats 7-9). All times from cues (K.at). */
(function () {
  var at = K.at, R = window.Rough;
  var tl = K.begin({ ground: "doodle", drift: 0 });
  var INK = "#161514", RED = "#D8352A", TEAL = "#2FA39A", SKIN = "#F0A57B", ORG = "#EE6A1E", WHITE = "#FFFDF6", GREY = "#8A857C", BLUE = "#4F9BD8";
  var ID = { x: 0, y: 0, pose: { x: 0, y: 0, scale: 1, rot: 0 } };
  function H(el) { return { el: el, x: 0, y: 0, pose: { x: 0, y: 0, scale: 1, rot: 0 } }; }

  /* ---- a doodle canvas that takes WORLD coordinates ---- */
  function cv(parent, x, y, w, h, show) {
    var d = K.doodle.canvas(parent, { x: x, y: y, w: w, h: h, show: !!show });
    d.ink.removeAttribute("filter");
    var m = function (pts) { return pts.map(function (p) { return [p[0] - x, p[1] - y]; }); };
    var o = { hd: d, el: d.el, x: x, y: y };
    o.stroke = function (pts, q) { return d.stroke(m(pts), q || {}); };
    o.loop = function (cx, cy, rx, ry, q) { return d.loop(cx - x, cy - y, rx, ry, q); };
    o.blob = function (pts, c, q) { return d.blob(m(pts), c, q); };
    o.fill = function (pts, c, q) { return o.poly(pts, c, { wob: 2, seed: (q && q.seed) || 4 }); };
    o.cut = function (pts, c, q) { return d.cut(m(pts), c, q); };
    o.letters = function (t, q) { q = Object.assign({}, q); q.x -= x; q.y -= y; return d.letters(t, q); };
    o.poly = function (pts, fill, q) { q = q || {}; return R.el("path", { d: R.polyD(m(pts), { wob: q.wob == null ? 1.6 : q.wob, seed: q.seed || 9, dx: q.dx || 0, dy: q.dy || 0, waves: 7 }), fill: fill }, q.parent || d.fills); };
    o.group = function () { return R.el("g", {}, d.ink); };
    return o;
  }
  function ell(cx, cy, rx, ry, n) { return R.ellipsePts(cx, cy, rx, ry, 0, Math.PI * 2, n || 14).slice(0, -1); }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function closeP(pts) { return pts.concat([pts[0]]); }
  function txt(parent, cls, text, x, y, w, h, size, color) {
    var hd = K.obj(parent, cls, { x: x, y: y, w: w, h: h });
    hd.el.innerHTML = text; hd.el.style.fontSize = size + "px";
    if (color) hd.el.style.color = color;
    return hd;
  }
  function wrap(parent) { return K.obj(parent, "t1-wrap", { x: 0, y: 0, w: 1080, h: 1920, show: true }); }
  function pop(t, hd, dur) { K.enter(tl, t, hd, { from: "pop", dur: dur || 0.34 }); }
  function off(t, hd) { tl.set(hd.el || hd, { opacity: 0 }, t); }
  function on(t, hd) { tl.set(hd.el || hd, { opacity: 1 }, t); }

  /* ---- the recurring "you" (own drawing: heavy marker line, orange shirt, curl), head centre (270,1160) ---- */
  function drawYou(parent) {
    var c = cv(parent, 0, 840, 640, 1080, true), cx = 270, cy = 1160;
    var shirt = [[-60, 1560], [30, 1440], [110, 1385], [205, 1352], [335, 1352], [430, 1385], [510, 1440], [585, 1510], [625, 1640], [640, 1920], [-60, 1920]];
    c.fill(shirt, ORG, { seed: 4, angle: -28, sp: 22 });
    c.blob([[222, 1290], [318, 1290], [322, 1390], [218, 1390]], SKIN, { seed: 3 });
    c.blob(ell(100, 1185, 30, 46, 10), SKIN, { seed: 5 }); c.blob(ell(440, 1185, 30, 46, 10), SKIN, { seed: 6 });
    c.blob(ell(cx, cy, 170, 178, 14), SKIN, { seed: 8 });
    var hair = [[96, 1215], [90, 1140], [108, 1060], [160, 1010], [240, 985], [320, 988], [392, 1015], [436, 1070], [448, 1140], [440, 1220], [418, 1160], [376, 1118], [320, 1100], [262, 1106], [204, 1124], [152, 1160], [120, 1222]];
    c.blob(hair, INK, { seed: 9, wob: 1.5, dx: 0, dy: 0 });
    c.stroke(ell(cx, cy, 170, 178, 12), { w: 17, seed: 31, smooth: true, closed: true });
    c.loop(100, 1185, 30, 46, { w: 12, seed: 12 }); c.loop(440, 1185, 30, 46, { w: 12, seed: 14 });
    c.stroke(hair, { w: 14, seed: 17, closed: true });
    c.stroke([[272, 1012], [262, 968], [284, 930], [322, 918], [354, 940], [344, 972]], { w: 22, seed: 18, taper: [0.9, 0.5] });
    c.stroke([[222, 1318], [220, 1370]], { w: 13, seed: 19 }); c.stroke([[318, 1318], [322, 1370]], { w: 13, seed: 20 });
    c.stroke([[208, 1352], [270, 1400], [334, 1352]], { w: 16, seed: 21 });
    c.stroke([[-50, 1500], [30, 1440], [110, 1388], [205, 1354]], { w: 16, seed: 22 });
    c.stroke([[335, 1354], [430, 1388], [510, 1440], [600, 1520]], { w: 16, seed: 23 });
    var eyeY = 1175;
    [[205, 0], [338, 1]].forEach(function (e) {
      c.blob(ell(e[0], eyeY, 52, 56, 10), WHITE, { seed: 40 + e[1] });
      c.loop(e[0], eyeY, 52, 56, { w: 12, seed: 44 + e[1] });
    });
    [[130, 1240], [345, 1240]].forEach(function (p, i) { for (var k = 0; k < 3; k++) c.stroke([[p[0] + k * 14, p[1] + 10], [p[0] + 12 + k * 14, p[1] - 12]], { w: 7, color: RED, seed: 60 + i * 5 + k }); });
    var F = {};
    F.pupR = c.group(); F.pupU = c.group(); F.pupD = c.group();
    [[205, 0], [338, 1]].forEach(function (e) {
      c.blob(ell(e[0] + 18, eyeY + 2, 25, 27, 8), INK, { seed: 70 + e[1], parent: F.pupR, dx: 0, dy: 0 });
      c.blob(ell(e[0] + 10, eyeY - 26, 25, 27, 8), INK, { seed: 72 + e[1], parent: F.pupU, dx: 0, dy: 0 });
      c.blob(ell(e[0] + 4, eyeY + 14, 25, 27, 8), INK, { seed: 74 + e[1], parent: F.pupD, dx: 0, dy: 0 });
    });
    F.browN = c.group(); F.browU = c.group();
    c.stroke([[150, 1098], [205, 1082], [262, 1098]], { w: 17, seed: 80, parent: F.browN }); c.stroke([[282, 1098], [338, 1078], [398, 1096]], { w: 17, seed: 81, parent: F.browN });
    c.stroke([[150, 1076], [205, 1050], [262, 1070]], { w: 17, seed: 82, parent: F.browU }); c.stroke([[282, 1068], [340, 1044], [398, 1070]], { w: 17, seed: 83, parent: F.browU });
    F.smile = c.group(); F.hm = c.group();
    c.stroke([[200, 1282], [252, 1312], [320, 1286]], { w: 15, seed: 90, parent: F.smile });
    c.stroke([[210, 1296], [250, 1290], [292, 1300], [326, 1288]], { w: 15, seed: 91, parent: F.hm });
    c.stroke([[262, 1215], [252, 1240], [276, 1242]], { w: 9, seed: 92 });
    ["pupU", "pupD", "browU", "hm"].forEach(function (k) { F[k].style.opacity = "0"; });
    F.hd = c; F.el = c.el; gsap.set(c.el, { scale: 1.2, transformOrigin: "270px 320px" });
    F.look = function (t, pup, brow, mouth) {
      ["R", "U", "D"].forEach(function (k) { tl.set(F["pup" + k], { opacity: k === pup ? 1 : 0 }, t); });
      ["N", "U"].forEach(function (k) { tl.set(F["brow" + k], { opacity: k === brow ? 1 : 0 }, t); });
      ["smile", "hm"].forEach(function (k) { tl.set(F[k], { opacity: k === mouth ? 1 : 0 }, t); });
    };
    return F;
  }

  /* ---- megaphone: design origin = left rim top; extents x -75..250, y 0..250 ---- */
  function megaphone(parent, ox, oy, kk) {
    var k = kk || 1.28, c = cv(parent, ox - 160, oy - 60, 560, 440, false), M = function (a) { return a.map(function (p) { return [ox + p[0] * k, oy + p[1] * k]; }); };
    c.fill(M([[20, 0], [178, 68], [178, 132], [20, 200]]), RED, { seed: 3, angle: -20, sp: 20 });
    c.blob(M(ell(24, 100, 24, 102, 10)), "#9E241C", { seed: 4 });
    c.blob(M(rect(176, 76, 78, 48)), WHITE, { seed: 5 });
    c.blob(M([[92, 160], [142, 172], [152, 246], [108, 248]]), INK, { seed: 6 });
    c.stroke(M([[22, -2], [180, 66], [180, 134], [22, 202]]), { w: 17, seed: 7, smooth: false });
    c.loop(ox + 24 * k, oy + 100 * k, 24 * k, 102 * k, { w: 15, seed: 8 });
    c.stroke(M([[178, 76], [254, 78], [254, 124], [178, 124]]), { w: 15, seed: 9, smooth: false });
    c.stroke(M([[92, 160], [142, 172], [152, 246], [108, 248], [92, 160]]), { w: 14, seed: 10, smooth: false });
    c.stroke(M([[-24, 36], [-42, 100], [-24, 164]]), { w: 14, seed: 11 });
    c.stroke(M([[-56, 8], [-84, 100], [-56, 192]]), { w: 14, seed: 12 });
    return c;
  }

  /* ---- scribble speech bubble (no readable claim) ---- */
  function scribLines(c, x, y, w, seed, n) {
    var r = K.rng(seed);
    for (var l = 0; l < n; l++) {
      var len = w * (l === n - 1 ? 0.55 : 0.9 - r() * 0.1), pts = [], k = Math.round(len / 18);
      for (var i = 0; i <= k; i++) pts.push([x + i * (len / k), y + l * 42 + (i % 2 ? -9 : 9) + (r() - 0.5) * 5]);
      c.stroke(pts, { w: 9, color: GREY, seed: seed + l * 3, smooth: true });
    }
  }
  function bubble(parent, bx, by, bw, bh, tip, seed) {
    var c = cv(parent, bx - 140, by - 140, bw + 280, bh + 280, false), cx = bx + bw / 2, cy = by + bh / 2;
    var a = Math.atan2(tip[1] - cy, tip[0] - cx), pts = [], A0 = a + 0.3, N = 40;
    for (var i = 0; i <= N; i++) { var an = A0 + (Math.PI * 2 - 0.6) * i / N; pts.push([cx + bw / 2 * Math.cos(an), cy + bh / 2 * Math.sin(an)]); }
    pts.push(tip);
    c.blob(pts, WHITE, { seed: seed, wob: 1.2 });
    c.stroke(pts.concat([pts[0]]), { w: 13, seed: seed + 1, smooth: false });
    scribLines(c, bx + bw * 0.14, by + bh * 0.36, bw * 0.72, seed + 5, 2);
    return c;
  }
  function dot(parent, x, y, n, r) {
    var hd = K.obj(parent, "t1-wrap", { x: x - r - 10, y: y - r - 10, w: 2 * r + 20, h: 2 * r + 20 });
    var c = cv(hd, x - r - 10, y - r - 10, 2 * r + 20, 2 * r + 20, true);
    c.hd.el.style.left = "0px"; c.hd.el.style.top = "0px";
    c.blob(ell(x, y, r, r, 8), TEAL, { seed: 3 + n, wob: 1, dx: 0, dy: 0 }); c.loop(x, y, r, r, { w: 8, seed: 5 + n });
    var t = K.obj(hd, "t1-dotn", { x: 0, y: r + 10 - 27, w: 2 * r + 20, h: 54 }); t.el.textContent = String(n); t.el.style.fontSize = "50px"; t.el.style.opacity = "1";
    hd.el.style.transformOrigin = "50% 50%";
    return hd;
  }
  function dashedArc(c, p0, p1, p2) {
    var pts = [], N = 60;
    for (var i = 0; i <= N; i++) { var t = i / N, u = 1 - t; pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
    for (var s = 0; s < N - 6; s += 6) c.stroke(pts.slice(s, s + 4), { w: 9, seed: 100 + s, smooth: false, taper: [0.9, 0.9] });
    var e = pts[N];
    c.stroke([[e[0] + 30, e[1] - 26], e, [e[0] + 30, e[1] + 22]], { w: 9, seed: 160, smooth: false });
  }
  function cloud(parent, cx, cy, rx, ry, tipTo, seed) {
    var c = cv(parent, cx - rx - 40, cy - ry - 40, 2 * rx + 80, ry * 2 + 240, false);
    var pts = [], N = 150, nb = 11;
    for (var i = 0; i < N; i++) { var an = -Math.PI / 2 + Math.PI * 2 * i / N, k = 1 + 0.085 * Math.abs(Math.sin(nb * an / 2)); pts.push([cx + rx * k * Math.cos(an), cy + ry * k * Math.sin(an)]); }
    c.blob(pts, WHITE, { seed: seed, wob: 0.6, dx: 0, dy: 0 });
    c.stroke(pts.concat([pts[0]]), { w: 13, seed: seed + 1, smooth: false });
    var from = [cx + (tipTo[0] - cx) * 0.2, cy + ry + 20];
    [[0.2, 32], [0.52, 22], [0.84, 14]].forEach(function (q, i) {
      var px = from[0] + (tipTo[0] - from[0]) * q[0], py = from[1] + (tipTo[1] - from[1]) * q[0];
      c.blob(ell(px, py, q[1], q[1], 8), WHITE, { seed: seed + 3 + i, dx: 0, dy: 0 }); c.loop(px, py, q[1], q[1], { w: 10, seed: seed + 7 + i });
    });
    return c;
  }
  function tickbox(parent, x, y, s) {
    var c = cv(parent, x - 30, y - 30, s + 60, s + 60, false);
    c.stroke(closeP(rect(x, y, s, s)), { w: 14, seed: 17, smooth: false });
    return c;
  }
  function checklist(parent, x, y) {
    var k = 2.5, c = cv(parent, x - 30, y - 30, 120 * k + 70, 144 * k + 70, false), P = [[x, y], [x + 120 * k, y - 4 * k], [x + 124 * k, y + 140 * k], [x - 2 * k, y + 144 * k]];
    c.poly(P, INK, { dx: 14, dy: 16, wob: 1, seed: 3 }); c.poly(P, WHITE, { wob: 1, seed: 4 });
    c.stroke(closeP(P), { w: 14, seed: 13, smooth: false });
    for (var i = 0; i < 3; i++) {
      c.stroke(closeP(rect(x + 16 * k, y + (18 + i * 40) * k, 22 * k, 22 * k)), { w: 10, seed: 20 + i, smooth: false });
      c.stroke([[x + 54 * k, y + (29 + i * 40) * k], [x + (100 - (i === 1 ? 14 : 0)) * k, y + (29 + i * 40) * k]], { w: 24, color: GREY, seed: 30 + i });
    }
    c.stroke([[x + 18 * k, y + 30 * k], [x + 26 * k, y + 40 * k], [x + 44 * k, y + 12 * k]], { w: 15, seed: 40 });
    return c;
  }
  function magnifier(parent, x, y) {
    var c = cv(parent, x - 150, y - 150, 400, 400, false);
    c.blob(ell(x, y, 86, 86, 10), WHITE, { seed: 5, dx: 0, dy: 0 });
    c.loop(x, y, 86, 86, { w: 20, seed: 9 });
    c.stroke([[x + 64, y + 64], [x + 140, y + 140]], { w: 32, seed: 11, taper: [0.9, 0.8] });
    return c;
  }
  function BIG(parent, html, x, y, w, size) { return txt(parent, "t1-big", html, x, y, w, size * 1.12, size); }

  var tFirst = at("firstTime", 0.57), tHear = at("hear", 1.25), tAsk = at("ask", 3.38) + 0.46, tAcc = at("accurate", 4.38);
  var tStudy = at("study", 6.21), tJudged = at("judged", 7.74), tRated = at("rated", 10.66), tNo = at("no", 12.01);
  var tOnly = at("only", 13.81), tWhen = at("when", 16.74), tStill = at("still", 17.59), tEarly = at("early", 20.09), tDont = at("dont", 21.67), tTell = at("tell", 22.75), tFull = at("full", 24.77);

  /* ---------------- scene A ---------------- */
  var A = K.scene("A", { shown: true });
  var youA = drawYou(A);
  var t1a = BIG(A, "FIRST TIME YOU HEAR IT:", 70, 246, 850, 66); t1a.el.style.opacity = "1";
  var t1b = BIG(A, 'ASK <span class="t1-red">WHAT?</span>', 60, 345, 850, 138); t1b.el.style.opacity = "1";
  var megaA = megaphone(A, 570, 620, 1.4); megaA.el.style.opacity = "1";
  var arcA = cv(A, 300, 640, 700, 700, false); dashedArc(arcA, [600, 650], [460, 800], [610, 1080]);
  var gB = wrap(A);
  var bubA = bubble(gB, 540, 1090, 260, 175, [590, 1262], 21);
  var dotA = dot(gB, 795, 1100, 1, 38); dotA.el.style.opacity = "0";
  gsap.set(gB.el, { x: -190, y: -340 });
  pop(tFirst, dotA, 0.3);
  K.ft(tl, gB.el, { x: -190 }, { x: 0, duration: 0.6, ease: "power1.out" }, tHear);
  K.ft(tl, gB.el, { y: -340 }, { y: 0, duration: 0.6, ease: "power2.in" }, tHear);
  K.ft(tl, bubA.el, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, tHear);
  K.doodle.reveal(tl, tHear, arcA.hd, { dir: "right", dur: 0.6 }); off(tHear + 1.0, arcA.hd);
  /* beat 2: thought bubble with a big ?, which redraws once in the hold */
  var thS = cloud(A, 330, 720, 200, 130, [470, 950], 41);
  var qA = cv(A, 150, 560, 400, 330, false); qA.letters("?", { x: 262, y: 840, cap: 240, w: 40, seed: 9, jitter: 2 });
  pop(tAsk, thS.hd, 0.4); K.doodle.reveal(tl, tAsk, qA.hd, { dir: "down", dur: tAcc - tAsk, ease: "none" });
  K.exit(tl, at("ask", 3.38) + 0.05, megaA.hd, { to: "right", dur: 0.3, dist: 200 }); off(at("ask", 3.38) + 0.35, megaA.hd);
  youA.look(tAsk, "U", "U", "hm");
  /* beat 3: "Accurate?" */
  off(tAcc, thS.hd); off(tAcc, qA.hd);
  off(tAcc, arcA.hd);
  var thW = cloud(A, 430, 725, 360, 140, [470, 950], 51);
  pop(tAcc, thW.hd, 0.35);
  var accA = BIG(A, "Accurate?", 236, 676, 560, 108);
  K.ft(tl, accA.el, { opacity: 1, clipPath: "inset(0% 100% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "none" }, tAcc + 0.2);
  tl.set(accA.el, { opacity: 0 }, 0);
  var boxA = tickbox(A, 110, 690, 90);
  on(tAcc + 0.3, boxA.hd); K.doodle.reveal(tl, tAcc + 0.3, boxA.hd, { dir: "left", dur: 0.4 });
  youA.look(tAcc, "R", "N", "smile");

  /* ---------------- scene B: the study panel ---------------- */
  var B = K.scene("B", {});
  var panel = cv(B, 0, 380, 1080, 1100, true);
  var pp = [[76, 436], [910, 428], [916, 1426], [70, 1434]];
  panel.poly(pp, INK, { dx: 18, dy: 20, wob: 2, seed: 3 });
  panel.poly(pp, WHITE, { wob: 2, seed: 5 });
  panel.stroke(closeP(pp), { w: 15, seed: 6, smooth: false });
  var tagB = K.obj(B, "t1-wrap", { x: 0, y: 0, w: 1080, h: 1920 });
  var tagC = cv(tagB, 90, 440, 560, 100, true); tagC.poly(rect(98, 452, 520, 70), INK, { dx: 7, dy: 8, wob: 0.8 }); tagC.poly(rect(98, 452, 520, 70), "#F7D54A", { wob: 0.8, seed: 8 });
  var tagT = txt(tagB, "t1-lab", "four experiments", 98, 462, 520, 52, 50);
  var nameC = cv(tagB, 90, 530, 640, 100, true); nameC.poly(rect(98, 540, 600, 64), INK, { dx: 6, dy: 7, wob: 0.6 }); nameC.poly(rect(98, 540, 600, 64), WHITE, { wob: 0.6, seed: 12 }); nameC.stroke(closeP(rect(98, 540, 600, 64)), { w: 6, seed: 12, smooth: false });
  var nameT = txt(tagB, "t1-lab", "Brashier et al., 2020", 98, 548, 600, 50, 48);
  tagT.el.style.opacity = "1"; nameT.el.style.opacity = "1";

  var RX0 = 105, RX1 = 885, RXN = 495, RXR2 = RXN + Math.round(0.07 * (RX1 - RX0));
  var TINT_O = "#F9CDA6", TINT_B = "#BFDDF3";
  function card(parent, x, y, w, h, seed, o) {
    var g = wrap(parent); g.el.style.opacity = "0";
    var c = cv(g, x - 40, y - 60, w + 80, h + 120, true);
    c.poly(rect(x, y, w, h), INK, { dx: 11, dy: 12, wob: 1, seed: seed });
    c.poly(rect(x, y, w, h), o.tint, { wob: 1.2, seed: seed + 2 });
    c.stroke(closeP(rect(x, y, w, h)), { w: 13, seed: seed + 1, smooth: false });
    var r = K.rng(seed * 7);
    [0, 1, 2].forEach(function (i) { c.stroke([[x + 34, y + 52 + i * 60], [x + 34 + (w - 170) * (i === 2 ? 0.5 : 0.8 + r() * 0.2), y + 52 + i * 60]], { w: 34, color: GREY, seed: seed + 5 + i }); });
    var out = { g: g, dots: [] };
    if (o.tick) { var tc = cv(g, x + w - 130, y + h - 120, 130, 120, true); tc.stroke([[x + w - 100, y + h - 60], [x + w - 72, y + h - 28], [x + w - 24, y + h - 92]], { w: 17, seed: seed + 9, smooth: false }); }
    if (o.dots) o.dots.forEach(function (n, i) { out.dots.push(dot(g, x + 30 + i * 90, y + 2, n, 42)); });
    return out;
  }
  /* a round marker on the rail with a label and a short leader line; above = the label sits over the rail */
  function marker(parent, rx, ry, r, color, above, label) {
    var g = wrap(parent); g.el.style.opacity = "0";
    var c = cv(g, rx - 170, ry - 200, 340, 400, true);
    c.blob(ell(rx, ry, r, r, 10), color, { seed: above ? 3 : 4, dx: 0, dy: 0, wob: 1 });
    c.loop(rx, ry, r, r, { w: above ? 14 : 10, seed: above ? 5 : 6 });
    var sy = above ? ry - r - 76 : ry + 66, SR = rect(rx - 145, sy, 290, 70);
    c.poly(SR, INK, { dx: 7, dy: 8, wob: 0.6, seed: 2 }); c.poly(SR, WHITE, { wob: 0.6, seed: 3 }); c.stroke(closeP(SR), { w: 7, seed: 4, smooth: false });
    var l = txt(g, "t1-lab", label, rx - 170, sy + 6, 340, 56, 56); l.el.style.opacity = "1";
    return g;
  }
  function rail(parent, ry) {
    var c = cv(parent, 70, ry - 60, 880, 120, false);
    c.stroke([[RX0, ry], [RXN - 160, ry + 3], [RX1, ry - 2]], { w: 30, seed: 3, taper: [0.9, 0.9] });
    [0, 1, 2, 3, 4].forEach(function (k, i) { var x = RX0 + k * 195; c.stroke([[x - 2, ry - (i % 4 ? 24 : 40)], [x + 2, ry + (i % 4 ? 24 : 40)]], { w: 14, seed: 7 + i }); });
    return c;
  }
  function rowAt(parent, RY, o) {
    var top = RY - 450, out = {};
    out.cL = card(parent, 98, top, 385, 225, o.sd, { tint: TINT_O, tick: o.tick, dots: o.dotsL });
    out.cR = card(parent, 508, top, 385, 225, o.sd + 6, { tint: TINT_B, tick: o.tick, dots: o.dotsR });
    out.rl = rail(parent, RY);
    out.pr = marker(parent, RXN, RY, 62, ORG, true, "repeated");
    out.pn = marker(parent, RXN, RY, 34, BLUE, false, "new");
    return out;
  }
  var row1 = wrap(B), RY1 = 1090;
  gsap.set(row1.el, { transformOrigin: "0px 0px" });
  var r1 = rowAt(row1, RY1, { sd: 31, tick: true, dotsL: [1, 2] });
  var noEff = txt(B, "t1-lab", "no repetition effect", 100, 1262, 790, 60, 56); 
  var sch1 = txt(B, "t1-lab", "schematic, not study data", 100, 1350, 790, 46, 40); sch1.el.style.color = "#4a463f";
  /* beat 4 */
  K.tx.cut(tl, tStudy, A, B, { ground: "doodle" });
  tl.set(tagB.el, { opacity: 0 }, 0);
  K.enter(tl, tStudy, tagB, { from: "top", dur: 0.35, dist: 60 });
  [[r1.cL, 0.12], [r1.cR, 0.3]].forEach(function (p) { K.enter(tl, tStudy + p[1], H(p[0].g.el), { from: "drop", dur: 0.45 }); });
  r1.cL.dots.forEach(function (d, i) { pop(tStudy + 0.55 + i * 0.25, d, 0.3); });
  K.doodle.reveal(tl, tJudged, r1.rl.hd, { dir: "left", dur: 0.5 });
  K.enter(tl, tJudged + 0.5, H(sch1.el), { from: "fade", dur: 0.3 });
  [[r1.pr, -370], [r1.pn, 370]].forEach(function (p) {
    K.ft(tl, p[0].el, { x: p[1], opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, tRated);
  });
  pop(tNo, noEff, 0.3);
  /* beat 5 */
  var redC = cv(B, 70, 600, 900, 330, false);
  [98, 508].forEach(function (x0, i) { redC.loop(x0 + 385 - 62, 640 + 225 - 60, 64, 58, { w: 11, color: RED, seed: 7 + i, over: 1.08 }); });
  K.doodle.reveal(tl, tOnly, redC.hd, { dir: "left", dur: 0.4 });
  var t5 = BIG(B, 'ONLY CLAIMS<br>THEY COULD <span class="t1-red">JUDGE</span>', 70, 236, 850, 76);
  t5.el.style.lineHeight = "1.05"; t5.el.style.height = "170px";
  pop(tOnly, t5, 0.3);
  var t6 = BIG(B, 'WHEN THEY DIDN&#39;T:<br><span class="t1-red">STILL</span> SEEMED TRUER', 70, 236, 850, 72);
  t6.el.style.lineHeight = "1.05"; t6.el.style.height = "170px";
  pop(tWhen, t6, 0.3);
  /* beat 6: row 1 becomes a miniature at the top, row 2 below at full size */
  tl.set(row1.el, { opacity: 0 }, tWhen);
  [tagB.el, noEff.el, sch1.el, t5.el, redC.hd.el].forEach(function (e) { tl.set(e, { opacity: 0 }, tWhen); });
  r1.cL.dots.forEach(function (d) { tl.set(d.el, { opacity: 0 }, tWhen); });
  var RY2 = 1090, row2 = wrap(B);
  var r2 = rowAt(row2, RY2, { sd: 53, tick: false, dotsL: [1, 2], dotsR: null });
  var sch2 = txt(B, "t1-lab", "schematic, not study data", 100, 1330, 790, 46, 40); sch2.el.style.color = "#4a463f";
  [[r2.cL, 0.15], [r2.cR, 0.3]].forEach(function (p) { K.enter(tl, tWhen + p[1], H(p[0].g.el), { from: "drop", dur: 0.45 }); });
  r2.cL.dots.forEach(function (d, i) { pop(tWhen + 0.6 + i * 0.2, d, 0.3); });
  K.doodle.reveal(tl, tWhen + 0.35, r2.rl.hd, { dir: "left", dur: 0.4 });
  [r2.pr, r2.pn].forEach(function (p, i) { K.enter(tl, tWhen + 0.75 + i * 0.08, H(p.el), { from: "pop", dur: 0.3 }); });
  K.enter(tl, tWhen + 0.9, H(sch2.el), { from: "fade", dur: 0.3 });
  K.ft(tl, r2.pr.el, { x: 0 }, { x: RXR2 - RXN, duration: 0.3, ease: "back.out(2)" }, tStill + 0.45);

  /* ---------------- scene C ---------------- */
  var C = K.scene("C", {});
  var youC = drawYou(C);
  K.tx.cut(tl, tEarly, B, C, { ground: "doodle" });
  var thC = cloud(C, 430, 725, 360, 140, [470, 950], 51); thC.hd.el.style.opacity = "1";
  var accC = BIG(C, "Accurate?", 236, 676, 560, 108); accC.el.style.opacity = "1";
  var boxC = tickbox(C, 110, 690, 90); boxC.hd.el.style.opacity = "1";
  var t7 = BIG(C, "ASK IT EARLY", 70, 246, 850, 120);
  pop(tEarly, t7, 0.3);
  var megaC = megaphone(C, 660, 880, 1.0);
  pop(tEarly + 0.15, megaC.hd, 0.35);
  var arcC = cv(C, 300, 800, 700, 600, false); dashedArc(arcC, [680, 985], [600, 1110], [650, 1210]);
  var gC = wrap(C), bubC = bubble(gC, 540, 1215, 260, 165, [590, 1390], 71), dotC = dot(gC, 795, 1225, 1, 38);
  dotC.el.style.opacity = "0";
  var tFly = tEarly + 0.45;
  gsap.set(gC.el, { x: -111, y: -245 });
  K.ft(tl, gC.el, { x: -111 }, { x: 0, duration: 0.6, ease: "power2.in" }, tFly);
  K.ft(tl, gC.el, { y: -245 }, { y: 0, duration: 0.6, ease: "power1.out" }, tFly);
  K.ft(tl, bubC.el, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, tFly);
  pop(tFly + 0.5, dotC, 0.3);
  K.doodle.reveal(tl, tFly, arcC.hd, { dir: "right", dur: 0.6 }); off(tFly + 1.0, arcC.hd);
  /* beat 8 */
  off(tDont, t7);
  var t8 = BIG(C, "DON'T KNOW?<br>CHECK.", 70, 236, 850, 100); t8.el.style.lineHeight = "1.05"; t8.el.style.height = "220px";
  pop(tDont, t8, 0.3);
  tl.set(boxC.hd.el, { opacity: 0 }, tTell);
  off(tDont, megaC.hd); tl.set(gC.el, { opacity: 0 }, tDont);
  var chk = checklist(C, 560, 930); on(tTell, chk.hd); K.doodle.reveal(tl, tTell, chk.hd, { dir: "down", dur: 0.6 });
  var mag = magnifier(C, 770, 1190); pop(tTell + 0.5, mag.hd, 0.35);
  youC.look(tDont, "D", "N", "smile");
  /* beat 9 */
  var ptr = K.obj(C, "t1-wrap", { x: 350, y: 1400, w: 555, h: 100 });
  var ptrC = cv(ptr, 330, 1390, 600, 120, true); ptrC.poly([[350, 1404], [902, 1398], [906, 1494], [346, 1498]], RED, { dx: 9, dy: 10, wob: 1, seed: 4 }); ptrC.poly([[350, 1404], [902, 1398], [906, 1494], [346, 1498]], INK, { wob: 1, seed: 6 });
  ptrC.hd.el.style.left = "-20px"; ptrC.hd.el.style.top = "-10px";
  var ptrT = txt(ptr, "t1-ptr", "Full video below", 0, 20, 555, 62, 58); ptrT.el.style.opacity = "1";
  K.enter(tl, tFull, ptr, { from: "bottom", dur: 0.35, dist: 120 });

  K.end();
})();
