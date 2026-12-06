/* ch14 "A cousin world": the line of whole numbers, a ring of seven hours, three slips (CT -> WK). No red.
   Layout follows DENSITY_NOTES (ch14): ring radius 260, numerals 56 px, marker 28 px, `5 + 3 = 1` at 72 px right of the ring,
   dimmed line at y 800, slips at x 150, y 560 and 620, line dots 10 px across the full width.
   Text: 0 to 6, `5 + 3 = 1`, ANDRÉ WEIL · 1940s, PIERRE DELIGNE · 1974, BOMBIERI. */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "counter", drift: 0 });

  function ovl(parent, x, y, w, h) { var hd = K.obj(parent, "k-ovl", { x: x, y: y, w: w, h: h, show: true }); hd.svg = K.svgIn(hd.el, w, h); return hd; }

  var tSet = at("setting", 0.64), tWhole = at("whole", 3.0), tBuilt = at("built", 6.0), tClock = at("clock", 10.0), tOwn = at("own", 14.0);
  var tWeil = at("weil", 17.0), tDel = at("deligne", 20.0), tBom = at("bombieri", 24.0), tGeo = at("geometry", 28.0), tInt = at("integers", 33.0);

  var s1 = K.scene("one");
  K.show(tl, tSet, s1, { dur: 0.001 });   /* bare paper (J0) until the first cue, then a hard cut to the dot line */

  /* ---- beats 1-2: the line of whole-number dots, off both edges, slides to y 800 and dims to 40 % ---- */
  var line = ovl(s1, 0, 520, 1920, 40);
  var ld = "";
  for (var lx = -8; lx <= 1928; lx += 16) ld += "M" + lx + " 20h0";
  K.sv("path", { d: ld, fill: "none", "stroke-width": 10, "stroke-linecap": "round", style: "stroke:var(--fg)" }, line.svg);
  ft(tl, line.el, { y: 0, opacity: 1 }, { y: 260, opacity: 0.4, duration: 0.8, ease: "power2.inOut" }, tWhole);

  /* ---- beat 3: ground flips to ink; seven dots draw round ---- */
  K.tx.ink(tl, tBuilt - 0.3, { dur: 0.8 });
  var CX = 960, CY = 400, RR = 260, NR = 198, N = 7;
  function ang(k) { return (-90 + k * 360 / N) * Math.PI / 180; }
  function px(k, r) { return { x: CX + (r || RR) * Math.cos(ang(k)), y: CY + (r || RR) * Math.sin(ang(k)) }; }

  var R = K.obj(s1, "k-ovl", { x: 0, y: 0, show: true });
  var rsv = ovl(R, 0, 0, 1920, 1080);
  var circ = K.drawable(K.sv("path", { d: "M" + CX + " " + (CY - RR) + " A" + RR + " " + RR + " 0 1 1 " + (CX - 0.01) + " " + (CY - RR) + " Z", fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, rsv.svg));
  var rdots = [], rnums = [], k;
  for (k = 0; k < N; k++) {
    var p = px(k), d = K.dot(R, { x: p.x, y: p.y, r: 11 });
    var q = px(k, NR), nm = K.num(R, { x: q.x, y: q.y, text: String(k), size: 56, align: "center", valign: "middle" });
    nm.el.classList.add("k-lining"); nm.el.style.opacity = "0";
    rdots.push(d); rnums.push(nm);
  }
  R.el.style.opacity = "0.6";
  var tD = tBuilt + 0.4;
  rdots.forEach(function (d, i) { d["in"](tl, tD + i * 0.14, { dur: 0.35 }); });
  K.fadeIn(tl, tD + 0.2, rnums.map(function (n) { return n.el; }), { dur: 0.4, stagger: 0.14 });

  /* ---- beat 4: a marker steps 5 -> 6 -> 0 -> 1; 5 + 3 = 1 beside the ring ---- */
  var M = K.obj(s1, "k-ovl", { x: 0, y: 0, show: true });
  var p5 = px(5), mk = K.dot(M, { x: p5.x, y: p5.y, r: 26, hollow: true, width: 4 });
  var path = [5, 6, 0, 1], t0 = tClock, cum = { x: 0, y: 0 };
  mk.el.style.opacity = "0";
  ft(tl, mk.el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, t0);
  for (var si = 1; si < path.length; si++) {
    var a = px(path[si - 1]), b = px(path[si]), dx = b.x - a.x, dy = b.y - a.y, ts = t0 + 0.5 + (si - 1) * 0.3;
    ft(tl, mk.el, { x: cum.x, y: cum.y }, { x: cum.x + dx, y: cum.y + dy, duration: 0.3, ease: "power1.inOut" }, ts);
    cum = { x: cum.x + dx, y: cum.y + dy };
  }
  /* the marker keeps going round the ring, one hour per step: two more full turns, back on 1 as the ring closes */
  var tRound = 14.5, stepGap = (tGeo - tRound) / 14, hr = 1, kk;
  for (kk = 0; kk < 14; kk++) {
    var nx = (hr + 1) % N, a2 = px(hr), b2 = px(nx), dx2 = b2.x - a2.x, dy2 = b2.y - a2.y;
    ft(tl, mk.el, { x: cum.x, y: cum.y }, { x: cum.x + dx2, y: cum.y + dy2, duration: 0.7, ease: "power1.inOut" }, tRound + kk * stepGap);
    cum = { x: cum.x + dx2, y: cum.y + dy2 }; hr = nx;
  }
  var EQ = K.formula(M, { x: CX + RR + 90, y: CY, html: "5 + 3 = 1", size: 72, align: "left", valign: "middle" });
  EQ["in"](tl, tClock, { dur: 0.4 });

  /* ---- beat 5: the ring brightens once ---- */
  ft(tl, R.el, { opacity: 0.6 }, { opacity: 0.92, duration: 0.4, ease: "power2.out" }, tOwn);

  /* ---- beats 6-8: the slips ---- */
  var sl1 = K.slip(s1, { text: "ANDRÉ WEIL · 1940s", x: 150, y: 560, ink: true });
  var sl2 = K.slip(s1, { text: "PIERRE DELIGNE · 1974", x: 150, y: 620, ink: true });
  var sl3 = K.slip(s1, { text: "BOMBIERI", x: 150, y: 560, ink: true });
  sl1["in"](tl, tWeil, { dur: 0.4 });
  sl2["in"](tl, tDel, { dur: 0.4 });
  sl1.out(tl, tBom, { dur: 0.2 }); sl2.out(tl, tBom, { dur: 0.2 });   /* old slips clear first, then the new one comes in on the same spot */
  sl3["in"](tl, tBom + 0.2, { dur: 0.2 });

  /* ---- beat 9: the ring closes and brightens; the ring (and its clock) drifts left; the dimmed line runs on, unclosed ---- */
  K.draw(tl, tGeo, [circ], { dur: 1.2, ease: "power1.inOut" });
  ft(tl, R.el, { opacity: 0.92 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, tGeo);
  [R.el, M.el].forEach(function (e) { ft(tl, e, { x: 0 }, { x: -230, duration: 2.0, ease: "power2.inOut" }, tGeo); });
  /* beat 10: hold to the out; the ring and its clock ease back toward the frame centre once the drift has ended */
  [R.el, M.el].forEach(function (e) { ft(tl, e, { x: -230 }, { x: -110, duration: 1.5, ease: "power1.inOut" }, tGeo + 2.0); });

  var tj = K.joinOut(tl, { to: "counter" });   /* scenes fade and the ground returns to paper: the last frame is bare paper */
  /* ring, clock, line and slip are gone before the ground passes mid-grey (no dark negative ghost) */
  var tg = tj + 0.19;
  ft(tl, R.el, { opacity: 1 }, { opacity: 0, duration: tg - tj, ease: "none" }, tj);
  ft(tl, M.el, { opacity: 1 }, { opacity: 0, duration: tg - tj, ease: "none" }, tj);
  ft(tl, line.el, { opacity: 0.4 }, { opacity: 0, duration: tg - tj, ease: "none" }, tj);
  ft(tl, sl3.el, { opacity: 1 }, { opacity: 0, duration: tg - tj, ease: "none" }, tj);
  K.end();
})();
