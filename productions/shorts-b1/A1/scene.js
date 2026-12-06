/* A1 - the dissenter. Marker doodle on off-white paper. Room one C C C, room two C A C, one line card (exact bars).
   Timing: every beat from cues.json (K.at). Deterministic: no Math.random, Date or timers.
   Light build: flat blob fills, no ink-edge filter, few canvases. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "doodle", loop: true });          // loop:true = no camera drift, so the card bars measure exactly

  var INK = "#161514", ROSE = "#E8607A", PAPER = "#FFFDF6", GREY = "#b9b5ae", GREY2 = "#161514", ORANGE = "#ee5f12", BLUE = "#8cc7e8";
  var DY = 150;                                                 // everything under the title sits 150 px lower than the script's coordinates (titles take two lines)
  var R = window.Rough, D2R = Math.PI / 180;

  /* ---------- helpers ---------- */
  function mc(parent, bx, by, bw, bh, show) {                   // doodle canvas with local coordinates, ink-edge filter removed (lighter render)
    var c = K.doodle.canvas(parent, { x: bx, y: by, w: bw, h: bh, show: !!show });
    var g = c.svg.querySelector("g[filter]"); if (g) g.removeAttribute("filter");
    c.X = function (x, y) { return [x - bx, y - by]; };
    c.P = function (a) { return a.map(function (p) { return [p[0] - bx, p[1] - by]; }); };
    return c;
  }
  function circ(cx, cy, r, n) { return R.ellipsePts(cx, cy, r, r, 0, Math.PI * 2, n || 6).slice(0, -1); }
  function rectPts(x0, y0, x1, y1, step) {
    var o = [], i, s = step || 40;
    for (i = x0; i < x1; i += s) o.push([i, y0]);
    for (i = y0; i < y1; i += s) o.push([x1, i]);
    for (i = x1; i > x0; i -= s) o.push([i, y1]);
    for (i = y1; i > y0; i -= s) o.push([x0, i]);
    return o;
  }
  function show(t, hd) { tl.set(hd.el || hd, { opacity: 1 }, t); }
  function hide(t, hd) { tl.set(hd.el || hd, { opacity: 0 }, t); }
  function pop(t, hd, from) {                                    // scale 0.6 -> 1.0 in 4 frames, on the spoken word
    show(t, hd);
    K.ft(tl, hd.el, { scale: from || 0.6 }, { scale: 1, duration: 4 / 30, ease: "back.out(2.2)" }, t);
  }
  function slam(t, hd) {                                         // title: hard swap with a short slam
    show(t, hd);
    K.ft(tl, hd.el, { scale: 1.14 }, { scale: 1, duration: 0.14, ease: "power3.out" }, t);
  }
  function dot(c, x, y, r, col) { c.blob(circ(x, y, r, 4), col || INK, { seed: 2, dx: 0, dy: 0, wob: 0.4 }); }
  function ring(c, x, y, r, w, seed, fill) { if (fill) c.blob(circ(x, y, r, 5), fill, { seed: 4, dx: 0, dy: 0, wob: 0.8 }); c.loop(x, y, r, r, { w: w, seed: seed, over: 1.04, drift: 0.02 }); }

  /* ---------- hand-lettered title (left aligned, one or two lines) ---------- */
  function title(scene, lines, o) {
    o = o || {};
    var cap = o.cap || 100, w = o.w || 20, gap = o.gap == null ? 10 : o.gap, lh = o.lh || 130, base = o.base || 350, maxW = o.maxW || 830, x0 = o.x || 80;
    var top = base - cap - 40, h = (lines.length - 1) * lh + cap + 90;
    var c = mc(scene, 0, top, 1080, h, false);
    lines.forEach(function (ln, i) {
      var cond = 1, m;
      for (; cond > 0.5; cond -= 0.02) { m = c.measure(ln, { cap: cap, w: w, gap: gap, cond: cond }); if (m <= maxW) break; }
      c.letters(ln, { x: x0, y: base + i * lh - top, cap: cap, w: w, gap: gap, cond: cond, seed: (o.seed || 31) + i * 5, jitter: 2.2 });
    });
    return c;
  }

  /* ---------- the line card (hero object). Bars are plain paths: ends exact, only the long edges carry marker texture ---------- */
  var U = 3.2, BX = 190;
  var BARS = { ref: [180, 470], A: [128, 610], B: [180, 700], C: [221, 790] };
  function card(scene, seed) {
    var c = mc(scene, 60, 380 + DY, 900, 560, true);
    var fr = rectPts(100, 420 + DY, 915, 865 + DY, 40);
    c.blob(c.P(fr), INK, { seed: 3, dx: 11, dy: 11, wob: 1 });
    c.blob(c.P(fr), PAPER, { seed: 4, dx: 0, dy: 0, wob: 1 });
    c.stroke(c.P(fr.concat([fr[0], fr[1]])), { w: 13, smooth: true, seed: seed || 5 });
    c.stroke(c.P([[132, 530 + DY], [500, 534 + DY], [885, 529 + DY]]), { w: 8, smooth: false, seed: 6 });
    ["A", "B", "C"].forEach(function (L, i) {
      var y = BARS[L][1] + DY;
      var lp = c.X(128, y + 32);                                  // page -> canvas coordinates (the letters were drawn outside the canvas before)
      c.letters(L, { x: lp[0], y: lp[1], cap: 64, w: 11, cond: 0.82, seed: 40 + i, jitter: 1.5 });
    });
    var bars = K.obj(scene, "a1-bars", { x: 0, y: 0, w: 1080, h: 1920, show: true });
    var svg = K.svgIn(bars, 1080, 1920);
    var rr = K.rng(77 + (seed || 0));
    Object.keys(BARS).forEach(function (k) {
      var len = BARS[k][0] * U, y = BARS[k][1] + DY, x0 = BX, x1 = BX + len, top = [], bot = [], px;
      for (px = x0; px <= x1 + 0.01; px += 22) {
        var xx = Math.min(px, x1), edge = (xx === x0 || xx === x1) ? 0 : 1;
        top.push([xx, y - 10 + (rr() - 0.5) * 2.4 * edge]);
        bot.push([xx, y + 10 + (rr() - 0.5) * 2.4 * edge]);
      }
      if (top[top.length - 1][0] !== x1) { top.push([x1, y - 10]); bot.push([x1, y + 10]); }
      var d = "M" + top.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join("L") + "L" + bot.reverse().map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join("L") + "Z";
      K.sv("path", { d: d, fill: INK, "data-bar": k }, svg);
    });
    var lab = K.obj(scene, "a1-label", { x: 625, y: 958, w: 275, h: 48, show: true });
    lab.el.textContent = "Illustration";
    return { canvas: c, bars: bars, label: lab };
  }

  /* ---------- speech bubble: rose = said aloud; empty = three dots; white = "you", not yet said ---------- */
  function bubble(scene, cx, cy, tipX, tipY, kind, text, o) {
    o = o || {};
    var rx = o.rx || 92, ry = o.ry || 62, bx = cx - 125, by = cy - 105;
    var c = mc(scene, bx, by, 250, 260, false);
    var pts = R.ellipsePts(125, 105, rx, ry, 99 * D2R, 342 * D2R, 3);
    pts.push([tipX - bx, tipY - by]);
    var fill = kind === "said" ? ROSE : PAPER;
    c.blob(pts, fill, { seed: 7 + Math.floor(cx) % 9, dx: 3, dy: 3, wob: 1.2 });
    c.stroke(pts.concat([pts[0], pts[1]]), { w: o.w || 12, smooth: false, seed: 11 + Math.floor(cx) % 13 });
    if (kind === "dots") {
      [-38, 0, 38].forEach(function (dx) { dot(c, 125 + dx, 105, 10); });
    } else if (text) {
      var cap = o.cap || 76, ww = o.lw || 15, cond = o.cond || 0.9;
      var m = c.measure(text, { cap: cap, w: ww, cond: cond });
      c.letters(text, { x: 125 - m / 2 - ww / 2, y: 105 + cap / 2 - 2, cap: cap, w: ww, cond: cond, seed: 51, jitter: 1.5 });
    }
    c.el.style.transformOrigin = (tipX - bx) + "px " + (tipY - by) + "px";
    return c;
  }

  /* ---------- the three grey students ---------- */
  var SX = [400, 600, 800], HY = 1290, HR = 82;
  function student(scene, i, arms) {
    var cx = SX[i], s = {};
    var top = HY - 130;
    var b = mc(scene, cx - 160, top, 320, 1920 - top, true);    // body + arms + head in one canvas
    var HW = 95, torso = [[cx - 50, HY + 76], [cx - 84, HY + 90], [cx - HW, HY + 130], [cx - HW - 2, HY + 240], [cx - HW, HY + 440], [cx - HW, HY + 640], [cx - HW, HY + 800], [cx + HW, HY + 800], [cx + HW, HY + 640], [cx + HW, HY + 440], [cx + HW + 2, HY + 240], [cx + HW, HY + 130], [cx + 84, HY + 90], [cx + 50, HY + 76]];
    b.blob(b.P(torso), GREY, { seed: 20 + i, dx: 4, dy: 3, wob: 1.2 });
    b.stroke(b.P(torso.slice(0, 7)), { w: 13, smooth: true, seed: 60 + i });
    b.stroke(b.P(torso.slice(7)), { w: 13, smooth: true, seed: 66 + i });
    if (arms === "upR") {                                       // raised hand on the outer side
      b.stroke(b.P([[cx + 92, HY + 150], [cx + 122, HY + 90], [cx + 128, HY + 20]]), { w: 16, smooth: true, seed: 73 + i });
      ring(b, b.X(cx + 128, HY - 6)[0], b.X(cx + 128, HY - 6)[1], 26, 11, 74 + i, PAPER);
    } else if (arms === "chin") {                               // hand to chin
      b.stroke(b.P([[cx + 94, HY + 300], [cx + 98, HY + 190], [cx + 50, HY + 120], [cx + 22, HY + 92]]), { w: 16, smooth: true, seed: 75 + i });
      ring(b, b.X(cx + 20, HY + 84)[0], b.X(cx + 20, HY + 84)[1], 22, 11, 76 + i, PAPER);
    }
    var hc = b.X(cx, HY);
    b.blob(circ(hc[0], hc[1], HR, 6), PAPER, { seed: 30 + i, dx: 0, dy: 0, wob: 1 });
    if (i === 1) {                                              // bun
      b.blob(circ(hc[0] + 46, hc[1] - 86, 30, 5), GREY2, { seed: 5, dx: 0, dy: 0, wob: 1 });
      b.loop(hc[0] + 46, hc[1] - 86, 30, 30, { w: 11, seed: 33 });
    }
    if (i === 2) {                                              // curly cap: scalloped dark hair
      var hp = [], a;
      for (a = 186; a <= 354; a += 12) { var rr = HR + 4 + (((a - 186) / 12) % 2 ? 14 : 2); hp.push([hc[0] + Math.cos(a * D2R) * rr, hc[1] + Math.sin(a * D2R) * rr]); }
      for (a = 340; a >= 200; a -= 20) hp.push([hc[0] + Math.cos(a * D2R) * (HR - 16), hc[1] + Math.sin(a * D2R) * (HR - 14)]);
      b.blob(hp, GREY2, { seed: 8, dx: 0, dy: 0, wob: 1 });
    }
    ring(b, hc[0], hc[1], HR, 14, 90 + i, null);
    s.body = b;
    // faces: A looks out at us, B looks up at the card (the 2-frame head turn)
    function face(look) {
      var f = mc(scene, cx - 75, HY - 48, 150, 110, false), dx = look ? 17 : 0, dy = look ? -22 : 0, o = f.X(cx, HY);
      [-27, 27].forEach(function (ex) { dot(f, o[0] + ex + dx, o[1] + dy - 2, 9); });
      if (i === 0) {                                            // round glasses
        [-27, 27].forEach(function (ex) { f.loop(o[0] + ex + dx, o[1] + dy - 2, 22, 22, { w: 7, seed: 17 + ex }); });
        f.stroke([[o[0] - 5 + dx, o[1] + dy - 4], [o[0] + 5 + dx, o[1] + dy - 4]], { w: 6, smooth: false, seed: 3 });
      }
      var m = f.X(cx + (look ? 11 : 0), HY + (look ? 34 : 42));
      f.stroke([[m[0] - 14, m[1]], [m[0], m[1] + 5], [m[0] + 14, m[1] - 1]], { w: 8, smooth: true, seed: 5 + i });
      return f;
    }
    s.fA = face(false); s.fB = face(true);
    s.cx = cx;
    return s;
  }

  /* ---------- "you": orange shirt, spiky dark hair with one curl, big eyes, worried mouth ---------- */
  var YX = 200, YY = 1350, YR = 128, YK = YR / 112;
  function you(scene) {
    var y = {};
    var top = YY - 200;
    var b = mc(scene, -80, top, 600, 1920 - top, true);
    var H = function (dx, dy) { return b.X(YX + dx * YK, YY + dy * YK); };
    var sh = [[YX - 100, YY + YR + 4], [YX - 182, YY + YR + 44], [YX - 232, YY + YR + 130], [YX - 250, YY + YR + 720], [YX + 262, YY + YR + 720], [YX + 246, YY + YR + 130], [YX + 188, YY + YR + 44], [YX + 100, YY + YR + 4]];
    b.blob(b.P(sh), ORANGE, { seed: 12, dx: 4, dy: 3, wob: 1.2 });
    b.stroke(b.P(sh), { w: 15, smooth: true, seed: 13 });
    b.stroke([H(-58, 118), H(0, 156), H(58, 118)], { w: 12, smooth: true, seed: 14 });
    var hc = b.X(YX, YY);
    b.blob(circ(hc[0], hc[1], YR, 6), PAPER, { seed: 21, dx: 0, dy: 0, wob: 1 });
    [-1, 1].forEach(function (sd) { ring(b, hc[0] + sd * (YR + 2), hc[1] + 16, 23, 11, 22 + sd, PAPER); });
    var hp = [], a;
    for (a = 196; a <= 344; a += 12) { var rr = ((a / 12) | 0) % 2 ? YR + 30 : YR + 6; hp.push([hc[0] + Math.cos(a * D2R) * rr, hc[1] + Math.sin(a * D2R) * rr]); }
    for (a = 340; a >= 200; a -= 20) hp.push([hc[0] + Math.cos(a * D2R) * (YR - 44 + (a % 40 ? 10 : 0)), hc[1] + Math.sin(a * D2R) * (YR - 38)]);
    b.blob(hp, INK, { seed: 23, dx: 0, dy: 0, wob: 1 });
    b.stroke([[hc[0] - 6, hc[1] - YR - 10], [hc[0] - 4, hc[1] - YR - 46], [hc[0] + 16, hc[1] - YR - 58], [hc[0] + 26, hc[1] - YR - 40]], { w: 9, smooth: true, seed: 24 });
    b.loop(hc[0], hc[1], YR, YR, { w: 15, seed: 25, over: 1.04, drift: 0.02 });
    b.stroke([H(-84, -62), H(-50, -74), H(-22, -64)], { w: 10, smooth: true, seed: 26 });
    b.stroke([H(22, -64), H(50, -74), H(84, -60)], { w: 10, smooth: true, seed: 27 });
    b.stroke([H(-38, 70), H(-22, 60), H(-7, 72), H(9, 60), H(25, 72), H(38, 62)], { w: 10, smooth: true, seed: 28 });
    var ew = mc(scene, YX - 120, YY - 90, 240, 110, true);
    var pu = mc(scene, YX - 120, YY - 90, 240, 110, true);
    var cl = mc(scene, YX - 120, YY - 90, 240, 110, false);
    [-52, 52].forEach(function (ex) {
      var p = ew.X(YX + ex, YY - 26);
      ew.blob(circ(p[0], p[1], 42, 5), "#ffffff", { seed: 2, dx: 0, dy: 0, wob: 0.8 });
      ew.loop(p[0], p[1], 42, 44, { w: 10, seed: 31 + ex });
      pu.blob(circ(p[0] - 4, p[1] + 2, 16, 4), INK, { seed: 2, dx: 0, dy: 0, wob: 0.6 });
      cl.stroke([[p[0] - 36, p[1] + 4], [p[0], p[1] + 16], [p[0] + 36, p[1] + 4]], { w: 10, smooth: true, seed: 35 + ex });
    });
    y.body = b; y.ew = ew; y.pu = pu; y.cl = cl;
    return y;
  }
  function drop(scene, x, y) {
    var d = mc(scene, x - 40, y - 60, 80, 110, false);
    var pts = [[40, 4], [58, 40], [60, 62], [48, 80], [32, 80], [20, 62], [22, 40]];
    d.blob(pts, BLUE, { seed: 6, dx: 0, dy: 0, wob: 0.8 });
    d.stroke(pts.concat([pts[0], pts[1]]), { w: 7, smooth: true, seed: 8 });
    return d;
  }

  /* ---------- a whole room ---------- */
  function room(scene, v) {
    var r = {};
    r.card = card(scene, v);
    r.s = [student(scene, 0, v === 1 ? "none" : "chin"), student(scene, 1, "none"), student(scene, 2, v === 1 ? "upR" : "none")];
    r.y = you(scene);
    return r;
  }
  var BY = 1106, TIPY = HY - HR - 4;

  /* =========================================================
     SCENE 1  room one
     ========================================================= */
  var s1 = K.scene("room1", { shown: true });
  var R1 = room(s1, 1);
  var T1 = {
    which: title(s1, ["WHICH ONE", "MATCHES?"], { seed: 31 }),
    room1: title(s1, ["ROOM 1"], { cap: 150, w: 30, base: 420, seed: 33 }),
    your: title(s1, ["YOUR TURN"], { cap: 124, w: 26, base: 410, seed: 35 })
  };
  show(0, T1.which);
  var LETTER1 = ["C.", "C.", "C."], tcue1 = [at("r1c1", 5.47), at("r1c2", 6.12), at("r1c3", 6.79)];
  var emp1 = [], sa1 = [], i;
  for (i = 0; i < 3; i++) {
    emp1.push(bubble(s1, SX[i], BY, SX[i] + 6, TIPY, "dots"));
    sa1.push(bubble(s1, SX[i], BY, SX[i] + 6, TIPY, "said", LETTER1[i]));
    show(0, emp1[i]);
  }
  var tTurn = at("turn", 3.29);
  R1.s.forEach(function (s, k) { show(0, s.fA); hide(tTurn + k * 0.05, s.fA); show(tTurn + k * 0.05 + 0.001, s.fB); });
  K.ft(tl, R1.y.pu.el, { x: 0, y: 0 }, { x: 0, y: 0, duration: 0.01 }, 0);
  slam(tcue1[0], T1.room1); hide(tcue1[0], T1.which);
  for (i = 0; i < 3; i++) { hide(tcue1[i], emp1[i]); pop(tcue1[i], sa1[i]); }
  K.ft(tl, R1.y.pu.el, { x: 0, y: 0 }, { x: 18, y: -7, duration: 0.3, ease: "power2.out" }, tcue1[0] + 0.1);
  hide(1.5, R1.y.ew); hide(1.5, R1.y.pu); show(1.5, R1.y.cl); show(1.64, R1.y.ew); show(1.64, R1.y.pu); hide(1.64, R1.y.cl);   // one blink in the opening seconds
  var tYour = at("your", 8.11), tRoom2 = at("room2", 9.94);
  hide(tYour, T1.room1); slam(tYour, T1.your);
  var qb = bubble(s1, 212, 1112, 220, 1194, "you", "?", { cap: 84, lw: 16, cond: 0.9, rx: 86, ry: 62 });
  pop(tYour, qb);
  var dr0 = drop(s1, 56, YY - 70);
  show(0, dr0);
  K.ft(tl, dr0.el, { x: 0, y: 0 }, { x: -30, y: 120, duration: Math.max(0.3, tRoom2 - tYour), ease: "none" }, tYour);   // the only motion in HOLD 1

  /* =========================================================
     SCENE 2  room two (page turn)
     ========================================================= */
  var s2 = K.scene("room2", {});
  var R2 = room(s2, 2);
  var T2 = {
    room2: title(s2, ["ROOM 2"], { cap: 150, w: 30, base: 420, seed: 37 }),
    nobody: title(s2, ["NOBODY", "SAID B"], { seed: 39 }),
    easier: title(s2, ["EASIER", "NOW?"], { seed: 41 }),
    less: title(s2, ["WENT ALONG", "LESS OFTEN"], { seed: 43 }),
    wrong: title(s2, ["EVEN A", "WRONG ANSWER"], { seed: 45 })
  };
  var LETTER2 = ["C.", "A.", "C."], tcue2 = [at("r2c1", 12.04), at("r2c2", 12.75), at("r2c3", 13.47)];
  var emp2 = [], sa2 = [];
  for (i = 0; i < 3; i++) {
    emp2.push(bubble(s2, SX[i], BY, SX[i] + 6, TIPY, "dots"));
    sa2.push(bubble(s2, SX[i], BY, SX[i] + 6, TIPY, "said", LETTER2[i]));
    show(0, emp2[i]);
  }
  R2.s.forEach(function (s) { show(0, s.fB); });
  show(0, R2.y.ew); show(0, R2.y.pu);
  K.ft(tl, R2.y.pu.el, { x: 0, y: 0 }, { x: 0, y: 0, duration: 0.01 }, 0);

  var curl = K.mk("div", "a1-curl", K.worldEl);
  curl.style.left = "0px"; curl.style.top = "0px";
  tl.set(s2.el, { autoAlpha: 1 }, tRoom2);
  K.ft(tl, s1.el, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 100% 0% 0%)", duration: 0.4, ease: "power2.inOut" }, tRoom2);
  K.ft(tl, s2.el, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "power2.inOut" }, tRoom2);
  tl.set(curl, { opacity: 1 }, tRoom2);
  K.ft(tl, curl, { x: 1080 }, { x: -60, duration: 0.4, ease: "power2.inOut" }, tRoom2);
  tl.set(curl, { opacity: 0 }, tRoom2 + 0.41);
  tl.set(s1.el, { autoAlpha: 0 }, tRoom2 + 0.41);
  tl.set(s2.el, { clipPath: "none" }, tRoom2 + 0.41);
  show(tRoom2, T2.room2);
  K.ft(tl, T2.room2.el, { scale: 1.14 }, { scale: 1, duration: 0.14, ease: "power3.out" }, tRoom2 + 0.4);

  for (i = 0; i < 3; i++) { hide(tcue2[i], emp2[i]); pop(tcue2[i], sa2[i]); }
  K.ft(tl, R2.y.pu.el, { x: 0, y: 0 }, { x: 18, y: -7, duration: 0.3, ease: "power2.out" }, tcue2[0] + 0.1);

  var tNob = at("nobody", 15.41), tEas = at("easier", 17.25), tNobEnd = at("nobodyEnd", 18.3), tAsch = at("asch", 19.8);
  hide(tNob, T2.room2); slam(tNob, T2.nobody);
  var gsv = K.obj(s2, "a1-guides", { x: 0, y: 0, w: 1080, h: 1920, show: true });
  var gs = K.svgIn(gsv, 1080, 1920);
  var yTop = BARS.ref[1] + DY + 14, yBot = BARS.B[1] + DY - 12;
  [BX, BX + 180 * U].forEach(function (gx, k) {
    var ln = K.sv("line", { x1: gx, y1: yTop, x2: gx, y2: yTop, stroke: INK, "stroke-width": 8, "stroke-dasharray": "16 11", "stroke-linecap": "butt" }, gs);
    K.ft(tl, ln, { attr: { y2: yTop } }, { attr: { y2: yBot }, duration: 0.5, ease: "power1.inOut" }, tNob + 0.1 + k * 0.05);
  });
  gsv.el.style.opacity = "0";
  show(tNob + 0.1, gsv);
  var bq = bubble(s2, 212, 1112, 220, 1194, "you", "B?", { cap: 80, lw: 15, cond: 0.85, rx: 86, ry: 62 });
  hide(tEas, T2.nobody); slam(tEas, T2.easier);
  pop(tEas, bq);
  var tBlink = (tNobEnd + tAsch) / 2;                           // HOLD 2: only "you" blinks, in the middle of the silence
  hide(tBlink, R2.y.ew); hide(tBlink, R2.y.pu); show(tBlink, R2.y.cl);
  show(tBlink + 0.14, R2.y.ew); show(tBlink + 0.14, R2.y.pu); hide(tBlink + 0.14, R2.y.cl);

  var tCrack = at("crack", 21.43), tLess = at("less", 22.45), tEven = at("even", 24.57), tWrong = at("wrongToo", 25.43);
  var crack = mc(s2, 462, 1034, 150, 240, false);
  crack.stroke([[66, 0], [30, 40], [70, 80], [28, 122], [72, 164], [34, 206], [60, 238]], { w: 18, smooth: false, seed: 14, press: 0.1 });
  K.doodle.reveal(tl, tCrack, crack, { dir: "down", dur: 0.6 });
  K.ft(tl, [sa2[0].el], { x: 0 }, { x: -16, duration: 0.5, ease: "power2.out" }, tCrack + 0.3);
  K.ft(tl, [sa2[2].el], { x: 0 }, { x: 16, duration: 0.5, ease: "power2.out" }, tCrack + 0.3);
  hide(tLess, T2.easier); slam(tLess, T2.less);
  var tag = K.obj(s2, "a1-tag", { x: 66, y: 505, w: 340, h: 66, rot: -3 });
  var tc = K.doodle.canvas(tag, { x: 0, y: 0, w: 340, h: 66, show: true });
  var tg = tc.svg.querySelector("g[filter]"); if (tg) tg.removeAttribute("filter");
  tc.cut([[4, 4], [336, 1], [338, 62], [2, 65]], "#f4d97a", { seed: 9, sx: 6, sy: 6, shadowOp: 0.9, edge: INK, edgeW: 3 });
  K.mk("div", "a1-tagtxt", tag, "Asch, 1955");
  pop(tAsch + 0.2, tag, 0.7);

  hide(tEven, T2.less); slam(tEven, T2.wrong);
  var ay0 = BY - 66, ay1 = BARS.A[1] + DY + 22;
  var ah = K.arrow(s2, { from: [606, ay0], to: [616, ay1], bend: -34, color: PAPER, stroke: 26, head: 50 });
  var ao = K.arrow(s2, { from: [606, ay0], to: [616, ay1], bend: -34, color: ORANGE, stroke: 13, head: 40 });
  ah.draw(tl, tWrong, { dur: 0.5 }); ao.draw(tl, tWrong, { dur: 0.5 });
  var note = K.obj(s2, "a1-note", { x: 660, y: BARS.A[1] + DY - 62, w: 260, h: 70, rot: -4 });
  note.el.textContent = "wrong too";
  K.ft(tl, note.el, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, tWrong + 0.25);

  /* =========================================================
     SCENE 3  room one or room two?
     ========================================================= */
  var s3 = K.scene("end", {});
  var tP12 = at("p12", 26.3), tTell = at("tell", 27.89);
  K.tx.cut(tl, tP12, s2, s3);
  function mini(cx, v, label) {
    var m = {}, x0 = cx - 195, x1 = cx + 195;
    var c = mc(s3, x0 - 20, 380, 430, 780, true);
    var fr = rectPts(x0, 440, x1, 1130, 40);
    c.blob(c.P(fr), INK, { seed: 3, dx: 10, dy: 10, wob: 1 });
    c.blob(c.P(fr), PAPER, { seed: 4, dx: 0, dy: 0, wob: 1 });
    c.stroke(c.P(fr.concat([fr[0], fr[1]])), { w: 12, smooth: true, seed: 5 + v });
    var L = v === 1 ? ["C.", "C.", "C."] : ["C.", "A.", "C."];
    var items = [];
    for (var k = 0; k < 3; k++) {
      var bx = cx - 124 + k * 124;
      var bb = bubble(s3, bx, 640, bx + 4, 770, "said", L[k], { rx: 57, ry: 49, cap: 56, lw: 11, cond: 0.85, w: 10 });
      show(0, bb);
      var hh = mc(s3, bx - 66, 760, 132, 400, true);
      var q = hh.X(bx, 830);
      var body = [[bx - 52, 890], [bx - 62, 950], [bx - 64, 1130], [bx + 64, 1130], [bx + 62, 950], [bx + 52, 890]];
      hh.blob(hh.P(body), GREY, { seed: 20 + k, dx: 2, dy: 2, wob: 1 });
      hh.stroke(hh.P(body.slice(0, 3)), { w: 10, smooth: true, seed: 60 + k });
      hh.stroke(hh.P(body.slice(3)), { w: 10, smooth: true, seed: 66 + k });
      ring(hh, q[0], q[1], 52, 11, 90 + k, PAPER);
      [-18, 18].forEach(function (ex) { dot(hh, q[0] + ex + 6, q[1] - 10, 6); });
      hh.stroke([[q[0] - 10, q[1] + 22], [q[0] + 2, q[1] + 26], [q[0] + 12, q[1] + 21]], { w: 7, smooth: true, seed: 5 });
      items.push(bb, hh);
    }
    var lb = title(s3, [label], { cap: 70, w: 15, gap: 7, base: 395, x: cx - 140, maxW: 290, seed: 61 + v });
    show(0, lb);
    m.c = c; m.items = items; m.lb = lb;
    return m;
  }
  var m1 = mini(270, 1, "ROOM 1"), m2 = mini(720, 2, "ROOM 2");
  var grp1 = [m1.c, m1.lb].concat(m1.items), grp2 = [m2.c, m2.lb].concat(m2.items);
  K.ft(tl, grp1.map(function (g) { return g.el; }), { x: -600 }, { x: 0, duration: 0.4, ease: "power3.out" }, tP12);
  K.ft(tl, grp2.map(function (g) { return g.el; }), { x: 600 }, { x: 0, duration: 0.4, ease: "power3.out" }, tP12);
  var big = title(s3, ["1 OR 2?"], { cap: 180, w: 36, gap: 16, base: 1395, x: 80, maxW: 840, seed: 71 });
  slam(tP12 + 0.1, big);
  var ul = mc(s3, 70, 1398, 860, 60, false);
  ul.stroke([[20, 30], [300, 22], [560, 32], [840, 24]], { w: 16, smooth: true, seed: 81, color: "orange" });
  K.doodle.reveal(tl, tTell, ul, { dir: "left", dur: 0.45 });
  var ptr = K.obj(s3, "a1-ptr", { x: 70, y: 1434, w: 840, h: 60, show: true });
  ptr.el.textContent = "The whole experiment: video below";
  var il = K.obj(s3, "a1-label", { x: 625, y: 1140, w: 275, h: 48, show: true });
  il.el.textContent = "Illustration";

  K.end();
})();
