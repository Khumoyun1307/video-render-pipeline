/* ch04 "How close" (B1). The 29-row table scrolls inside a fixed window (y 120..850) so nothing ever crosses the caption band.
   Text on screen: the date stamp 2026-11 (1 word) only; everything else is digits. */
(function () {
  var at = K.at;
  var tl = K.begin({ register: "plate", drift: 0 });
  var DG = K.data("d_digits"), R = DG.rows;
  var GREY = "#4A5563", INK = "#17202E";

  var sT = K.scene("table");
  K.show(tl, 0, sT, { dur: 0.001 });
  var win = K.obj(sT, "k-win", { x: 0, y: 130, w: 1920, h: 750, show: true });
  win.el.style.overflow = "hidden";
  win.el.style.webkitMaskImage = "linear-gradient(to bottom, transparent 0, #000 64px, #000 686px, transparent 750px)";
  win.el.style.maskImage = win.el.style.webkitMaskImage;
  win.el.setAttribute("data-layout-ignore", "");
  var strip = K.obj(win, "k-strip", { x: 0, y: 0, w: 1920, h: 3700, show: true });
  gsap.set(strip.el, { y: -357 });

  var SPL = 960, rows = [], N = R.length;
  function pw(n) { return "10<sup>" + n + "</sup>"; }
  R.forEach(function (d, i) {
    var n = d.n, small = !!d.set_apart, sz = 50, cell = 32;
    var Lc = small ? 70 + (n - 1) * 120 : 720 + (n - 6) * 120, gOff = 54;
    var RX = SPL - d.shared * cell + d.count.length * cell, MX = RX + 40;     /* every row is parted at x 960: the agreeing digits stand left of the line, the rest right of it */
    var count = K.digits(strip, { x: RX, align: "right", baseline: Lc, text: d.count, size: sz, cellPx: cell, bold: true, state: "ink" });
    var guess = K.digits(strip, { x: RX, align: "right", baseline: Lc + gOff, text: d.guess, size: sz, cellPx: cell, bold: true, state: "grey" });
    if (d.shared > 0) guess.set(tl, 0, [0, d.shared], "ink", { dur: 0.001 });
    var midY = Lc + gOff / 2 - 0.3 * sz;
    var ex = K.num(strip, { x: RX - d.count.length * cell - 42, y: midY, text: pw(n), html: true, size: sz, align: "right", valign: "middle" }); ex.el.classList.add("k-lining");
    var msz = 40;
    var plus = K.num(strip, { x: MX, y: midY, text: "+", size: msz, align: "left", valign: "middle", color: GREY }); plus.el.classList.add("k-lining");
    var miss = K.num(strip, { x: MX + 32, y: midY, text: d.miss, size: msz, align: "left", valign: "middle" }); miss.el.classList.add("k-lining");
    rows.push({ n: n, d: d, small: small, sz: sz, cell: cell, Lc: Lc, gOff: gOff, count: count, guess: guess, ex: ex, plus: plus, miss: miss, midY: midY, len: d.count.length,
                left: SPL - d.shared * cell, RX: RX, MX: MX });
  });
  function enterRow(r, t, dur) { [r.count, r.guess, r.ex].forEach(function (h) { K.enter(tl, t, h, { from: "up", dist: 18, dur: dur || 0.6, ease: "power3.out" }); }); }
  function enterMiss(r, t) { K.enter(tl, t, r.plus, { dur: 0.3 }); K.enter(tl, t, r.miss, { dur: 0.3 }); }

  /* beats 1-3: row 10^6 alone at the centre, then 10^24 */
  var tHow = at("how", 0.67), tM = at("miss130", 8.7), tTT = at("tt", 11.15), tRows = at("rows", 20.77), tHalf = at("halfrows", 26.64),
      tToo = at("toobig", 32.9), tP4 = at("p4", 37.17), tTwo = at("twothings", 39.35), tWh = at("whether", 42.43), tNov = at("nov", 44.66);
  var r6 = rows[5], r24 = rows[23];
  /* the camera opens close on the 10^6 row and its miss, eases out to take in 10^24, then pulls back as the rows fill (density notes, ch04) */
  K.cam.set(tl, 0, { x: 975, y: 520, zoom: 3.0 });
  K.cam.to(tl, tTT - 0.25, { x: 1037, y: 520, zoom: 1.3 }, { dur: 0.95, ease: "power2.inOut" });
  K.cam.to(tl, tRows - 0.1, { x: 960, y: 540, zoom: 1.0 }, { dur: 1.2, ease: "power2.inOut" });
  enterRow(r6, tHow, 0.6);
  enterMiss(r6, tM);
  K.ft(tl, strip.el, { y: -357 }, { y: -2517, duration: 0.95, ease: "power2.inOut" }, tTT - 0.25);        /* the table runs down to 10^24 */
  enterRow(r24, tTT + 0.45, 0.6);
  enterMiss(r24, at("tt", 11.15) + 2.0);

  /* beat 4: all 29 rows fall into place, top to bottom; the low rows sit above a double rule */
  K.ft(tl, strip.el, { y: -2517 }, { y: 0, duration: 0.95, ease: "power2.inOut" }, tRows - 0.1);
  rows.forEach(function (r, i) {
    var t = tRows + 0.3 + i * (1.5 / 28);
    if (r !== r6 && r !== r24) { enterRow(r, t, 0.5); enterMiss(r, t + 0.1); }
  });
  [626, 634].forEach(function (y, k) { K.line(strip, { x1: 140, y1: y, x2: 1780, y2: y, width: 2, color: "fg" })["in"](tl, tRows + 0.5 + k * 0.1, { dur: 0.7 }); });
  /* the camera of the table: a steady pan down the rows through the narration (22.6 to 36.9), still for the 2 s hold */
  K.ft(tl, strip.el, { y: 0 }, { y: -2850, duration: 36.9 - 22.6, ease: "power1.inOut" }, 22.6);

  /* beat 5: a 2 px grey tick at the half-way digit of every row, drawn down the column */
  var ticks = rows.map(function (r) {
    var x = r.RX - r.len * r.cell / 2;
    return K.line(strip, { x1: x, y1: r.Lc - r.sz * 0.8 - 3, x2: x, y2: r.Lc + r.gOff + 8, width: 2, color: "fg2" });
  });
  K.draw(tl, tHalf, ticks.map(function (t) { return t.path; }), { dur: 0.4, stagger: 0.8 / 28, ease: "power1.inOut" });

  /* beat 6: the + signs darken from grey to ink in one sweep down the column */
  K.ft(tl, rows.map(function (r) { return r.plus.el; }), { color: GREY }, { color: INK, duration: 0.3, stagger: 0.7 / 28, ease: "power1.inOut" }, tToo);
  /* beat 7: hold 2 s: nothing moves */

  /* beat 8: one thin ink rule traces the parting points, a second the column of plus signs */
  function trace(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }
  var partPts = rows.map(function (r) { return [r.left + r.d.shared * r.cell, r.midY]; }).reverse();       /* bottom row first: the rule climbs with the camera */
  var plusPts = rows.map(function (r) { return [r.MX - 12, r.midY]; });
  var rl = K.obj(strip, "k-rules", { x: 0, y: 0, show: true }), rs = K.svgIn(rl.el, 10, 10);
  var pDiag = K.drawable(K.sv("path", { d: trace(partPts), fill: "none", "stroke-width": 2.4, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, rs));
  var pPlus = K.drawable(K.sv("path", { d: trace([plusPts[0], plusPts[N - 1]]), fill: "none", "stroke-width": 2.4, style: "stroke:var(--fg)" }, rs));
  K.ft(tl, strip.el, { y: -2850 }, { y: -120, duration: 2.5, ease: "power2.inOut" }, tTwo);
  K.draw(tl, tTwo + 0.1, pDiag, { dur: 0.8, ease: "power1.inOut" });
  K.ft(tl, strip.el, { y: -120 }, { y: -1080, duration: 1.5, ease: "sine.inOut" }, tWh);
  K.draw(tl, tWh, pPlus, { dur: 0.8, ease: "power1.inOut" });

  /* ================= 4B: the promise (ink counter) ================= */
  var sN = K.scene("promise");
  K.hide(tl, tNov, sT, { dur: 0.001 });
  K.register(tl, tNov, "counterInk", { dur: 0.01 });
  K.show(tl, tNov, sN, { dur: 0.001 });
  var st = K.date(sN, { x: 960, y: 540, text: "2026-11", align: "center", valign: "middle", size: 160 });
  st["in"](tl, tNov, { dur: 0.15 });
  K.cam.to(tl, tNov + 0.2, { x: 960, y: 540, zoom: 1.06 }, { dur: 9.4, ease: "sine.inOut" });

  K.joinOut(tl);
  K.end();
})();
