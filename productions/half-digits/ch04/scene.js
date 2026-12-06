/* ch04 "How close" (B1). The 29-row table scrolls inside a fixed window (y 120..850) so nothing ever crosses the caption band.
   Text on screen: the date stamp 2026-11 (1 word) only; everything else is digits. */
(function () {
  var at = K.at;
  var tl = K.begin({ register: "plate", drift: 0 });
  /* J0: frame 0 is bare paper; the plate border draws in with the first content */
  tl.set(K.borderEl, { opacity: 0 }, 0);
  K.ft(tl, K.borderEl, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.inOut" }, 0.1);
  var DG = K.data("d_digits"), R = DG.rows;
  var GREY = "#4A5563", INK = "#17202E";

  var sT = K.scene("table");
  K.show(tl, 0, sT, { dur: 0.001 });
  var win = K.obj(sT, "k-win", { x: 0, y: 130, w: 1920, h: 750, show: true });
  win.el.style.overflow = "hidden";
  win.el.style.webkitMaskImage = "linear-gradient(to bottom, transparent 45px, #000 85px, #000 640px, transparent 680px)"   /* on screen at camera 1.15: y 120..850, bottom fade inside 790..850 */;
  win.el.style.maskImage = win.el.style.webkitMaskImage;
  win.el.setAttribute("data-layout-ignore", "");
  var strip = K.obj(win, "k-strip", { x: 0, y: 0, w: 1920, h: 3700, show: true });
  gsap.set(strip.el, { y: -357 });

  var SPL = 960, rows = [], N = R.length;
  function pw(n) { return "10<sup>" + n + "</sup>"; }
  R.forEach(function (d, i) {
    var n = d.n, small = !!d.set_apart, sz = 50, cell = 36;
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
  /* b1: the 10^6 row centred on x 960 of the screen; on the miss the camera pans 0.8 s so row and miss are centred together (no drift) */
  var EXW = 55, MW = 22;
  function span(rw, withMiss) { var l = rw.RX - rw.len * rw.cell - 42 - EXW, rr = withMiss ? rw.MX + 32 + rw.d.miss.length * MW : rw.RX; return [l, rr]; }
  var s6a = span(r6, false), s6b = span(r6, true), s24 = span(r24, true);
  var cx1 = (s6a[0] + s6a[1]) / 2, cx2 = (s6b[0] + s6b[1]) / 2, cx3 = (Math.min(s6b[0], s24[0]) + Math.max(s6b[1], s24[1])) / 2;
  gsap.set(K.worldEl, { x: 960 - cx1, y: 540 - 505 }); gsap.set(K.camEl, { scale: 3.0, rotation: 0 }); K.cam.pose = { x: cx1, y: 505, zoom: 3.0, rot: 0 };   /* frame 0 already framed */
  K.cam.set(tl, 0, { x: cx1, y: 505, zoom: 3.0 });
  K.cam.to(tl, tM, { x: cx2, y: 505, zoom: 3.0 }, { dur: 0.8, ease: "power2.inOut" });
  /* b3: the 10^24 row lands 150 px below the 10^6 row, camera 1.8 framing both; on b4 it glides to its table slot */
  K.cam.to(tl, tTT - 0.9, { x: cx3, y: 580, zoom: 1.15 }, { dur: 0.9, ease: "power2.inOut" });
  var dy24 = (r6.Lc + 150) - r24.Lc;
  [r24.count, r24.guess, r24.ex, r24.plus, r24.miss].forEach(function (h) {
    var top0 = parseFloat(h.el.style.top) || 0;
    tl.set(h.el, { top: top0 + dy24 }, 0);
    K.ft(tl, h.el, { top: top0 + dy24 }, { top: top0, duration: 1.2, ease: "power2.inOut" }, tRows - 0.1);
  });
  /* b4 to b8: one fixed framing (zoom 1.15, centred x 1020: the widest rows stay inside x 120..1800) so the table block fills the frame */
  K.cam.to(tl, tRows - 0.1, { x: 1046, y: 540, zoom: 1.04 }, { dur: 1.2, ease: "power2.inOut" });
  enterRow(r6, tHow, 0.6);
  enterMiss(r6, tM);
  enterRow(r24, tTT, 0.6);
  enterMiss(r24, tTT + 2.0);

  /* beat 4: all 29 rows fall into place, top to bottom; the low rows sit above a double rule */
  K.ft(tl, strip.el, { y: -357 }, { y: 60, duration: 1.2, ease: "power2.inOut" }, tRows - 0.1);
  rows.forEach(function (r, i) {
    var t = tRows + 0.3 + i * (1.5 / 28);
    if (r !== r6 && r !== r24) { enterRow(r, t, 0.5); enterMiss(r, t + 0.1); }
  });
  [626, 634].forEach(function (y, k) { K.line(strip, { x1: 500, y1: y, x2: 1480, y2: y, width: 2, color: "fg" })["in"](tl, tRows + 0.5 + k * 0.1, { dur: 0.7 }); });
  /* the camera of the table: a steady pan down the rows through the narration (22.6 to 36.9), still for the 2 s hold */
  K.ft(tl, strip.el, { y: 60 }, { y: -2850, duration: 36.9 - 22.6, ease: "power1.inOut" }, 22.6);

  /* beat 5: a 2 px grey tick at the half-way digit of every row, drawn down the column */
  var ticks = rows.map(function (r) {
    var x = r.RX - r.len * r.cell + Math.ceil(r.len / 2) * r.cell;      /* the centre of the inter-digit gap nearest the half-way digit (cell 36: about 4 px clear of each glyph) */
    return K.line(strip, { x1: x, y1: r.Lc - r.sz * 0.8 - 3, x2: x, y2: r.Lc + r.gOff + 8, width: 2, color: "fg2" });
  });
  K.draw(tl, tHalf, ticks.map(function (t) { return t.path; }), { dur: 0.4, stagger: 0.8 / 28, ease: "power1.inOut" });

  /* beat 6: the + signs darken from grey to ink in one sweep down the column */
  K.ft(tl, rows.map(function (r) { return r.plus.el; }), { color: GREY }, { color: INK, duration: 0.3, stagger: 0.7 / 28, ease: "power1.inOut" }, tToo);
  /* beat 7: hold 2 s: nothing moves */

  /* beat 8: one thin ink rule traces the parting points, a second the column of plus signs */
  function trace(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"); }
  var partPts = rows.map(function (r) { return [r.left + r.d.shared * r.cell, r.midY]; }).reverse();       /* bottom row first: the rule climbs with the camera */
  var plusPts = rows.map(function (r) { return [r.MX - 14, r.midY]; });        /* 14 px left of every row's plus sign */
  var rl = K.obj(strip, "k-rules", { x: 0, y: 0, show: true }), rs = K.svgIn(rl.el, 10, 10);
  var pDiag = K.drawable(K.sv("path", { d: trace(partPts), fill: "none", "stroke-width": 2.4, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, rs));
  var pPlus = K.drawable(K.sv("path", { d: trace(plusPts), fill: "none", "stroke-width": 2.4, style: "stroke:var(--fg)" }, rs));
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

  K.joinOut(tl, { to: "counter" });   /* J0: scenes, border and any ink ground leave together, last frame is bare paper */
  K.end();
})();
