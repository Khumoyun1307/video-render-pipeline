/* ch19 "What stays open" (B1). Counter, paper. No words on screen at all: numerals, brackets 12 / 11, the pair curve, one red tick.
   Red only for the approved tick at beat 13 (pair.redTick). Ends with a 0.5 s fade to black. */
(function () {
  var at = K.at;
  var tl = K.begin({ register: "counter", red: true, drift: 0 });
  var P = K.data("d_primes"), DG = K.data("d_digits").pair, PR = K.data("d_pair");
  var tEnc = at("encryption", 3.84), tFac = at("factor", 7.95), tTwin = at("twin", 12.92), tGold = at("goldbach", 15.54), tSp = at("spaced", 20.59),
      tS19a = at("s19a", 26.2), tBack = at("back", 29.2), tTw = at("twelve", 31.47), tLoud = at("loudest", 45.29), tZer = at("zeros", 48.58);
  var tEig = (K.words("eigen") || [22.14, 22.35, 22.5, 23.43])[3];

  /* ---- 2: the product, then (3) its two factors in grey beneath ---- */
  var sP = K.scene("product");
  K.show(tl, tEnc, sP, { dur: 0.001 });
  var big = { size: 120, cellPx: 75, groups: 16, align: "center" };
  var prod = K.digits(sP, Object.assign({ x: 960, baseline: 520, text: P.product }, big));
  K.enter(tl, tEnc, prod, { from: "up", dist: 24, dur: 0.35, ease: "power3.out" });
  var fac = K.num(sP, { x: 960, y: 700, text: P.twins[0] + " × " + P.twins[1], size: 88, align: "center", valign: "middle", color: "fg2" });
  fac.el.classList.add("k-lining");
  fac["in"](tl, tFac, { from: "up", dur: 0.6 });
  K.hide(tl, tTwin, sP, { dur: 0.001 });

  /* ---- 4: the twin pair of ch02 ---- */
  var sT = K.scene("twins");
  K.show(tl, tTwin, sT, { dur: 0.001 });
  var opt = { size: 140, cellPx: 90, groups: 16, align: "right", x: 960 + 474 };       /* stacked, as ch02 beat 5 */
  var tw1 = K.digits(sT, Object.assign({ text: String(P.twins[0]), baseline: 500 }, opt));
  var tw2 = K.digits(sT, Object.assign({ text: String(P.twins[1]), baseline: 690 }, opt));
  K.enter(tl, tTwin, tw1, { from: "left", dist: 200, dur: 0.7, ease: "power3.out" });
  K.enter(tl, tTwin, tw2, { from: "right", dist: 200, dur: 0.7, ease: "power3.out" });
  K.hide(tl, tGold, sT, { dur: 0.001 });

  /* ---- 5: Goldbach, the whole sum in one hard cut ---- */
  var sG = K.scene("goldbach");
  K.show(tl, tGold, sG, { dur: 0.001 });
  var gold = K.num(sG, { x: 960, y: 540, text: "100 = 3 + 97", size: 160, align: "center", valign: "middle" });
  gold.el.classList.add("k-lining");
  gold["in"](tl, tGold, { dur: 0.001 });
  K.hide(tl, tSp, sG, { dur: 0.001 });

  /* ---- 6: the pair curve, with its twin laid on it ---- */
  var sC = K.scene("pair");
  K.show(tl, tSp, sC, { dur: 0.001 });
  var ax = K.axes(sC, { x: 200, y: 160, w: 1520, h: 600, x0: 0, x1: 3, y0: 0, y1: 1.12, frame: "L" });
  ax.draw(tl, tSp, { dur: 0.001 });
  var us = K.linspace(PR.u0, PR.u1, PR.y.length);
  var one = K.line(ax, { x1: 0, y1: ax.Y(1), x2: 1520, y2: ax.Y(1), color: "fg2", width: 2, dash: "12 8" });
  one["in"](tl, tSp, { dur: 0.001 });
  var c1 = K.curve(ax, { xs: us, ys: PR.y, color: "fg", width: 7 });
  c1.draw(tl, tSp, { dur: 0.001, ease: "none" });                                    /* the cut lands on the finished curve */
  var c2 = K.curve(ax, { xs: us, ys: PR.y, color: "fg2", width: 2.5 });
  c2.draw(tl, tEig - 1.2, { dur: 1.5, ease: "power1.inOut" });

  /* ---- 7-14: back to the count row, exactly as ch01's first frame ---- */
  var sD = K.scene("digits");
  K.hide(tl, tS19a, sC, { dur: 0.001 });
  K.show(tl, tS19a, sD, { dur: 0.001 });
  K.cam.set(tl, tS19a, { x: 960, y: 480, zoom: 1.35 });                              /* the pair under ch01's framing (density notes rule 3) */
  var pair = K.digitPair(sD, { count: DG.count, guess: DG.guess, shared: DG.shared });
  pair.count.el.style.opacity = "1";
  pair.guess.el.style.opacity = "0";
  pair.guess.set(tl, 0, [0, DG.shared], "ink", { dur: 0.001 });                      /* the 12 shared digits are already ink, the 11 grey */
  pair.guess["in"](tl, tBack, { from: "up", dur: 0.8 });
  var b12 = pair.bracket({ from: 0, to: DG.shared, label: "12" }), b11 = pair.bracket({ from: DG.shared, to: 23, label: "11" });
  b12.lab.el.classList.add("k-lining"); b11.lab.el.classList.add("k-lining");
  b12["in"](tl, tTw, { dur: 0.4 });
  var tEl = at("eleven", 32.95);
  b11["in"](tl, tEl, { dur: 0.4 });
  /* beat 11: the 11 bracket pulses on the cue for the count of eleven */
  var tPul = (K.words("eleven11") || [40.42, 40.59, 40.74, 41.07])[2], cx = (b11.lab.el.offsetLeft || 0);
  var x1 = pair.count.left(DG.shared), x2 = pair.count.right(22), by = pair.count.top - 10 - 24 + 12;
  tl.set(b11.el, { transformOrigin: ((x1 + x2) / 2) + "px " + by + "px" }, 0);
  K.ft(tl, b11.el, { scale: 1 }, { scale: 1.12, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, tPul);
  K.ft(tl, b11.lab.el, { scale: 1 }, { scale: 1.25, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, tPul);
  /* beat 12: both brackets fade */
  b12.out(tl, tLoud); b11.out(tl, tLoud);
  /* beat 13: the one red tick (approved exception): half-way through the 23 digits, middle of the 12th */
  /* the tick stays 3 x 40 px on screen under the 1.35 framing: 22 px above the digit tops, centred on the 12th digit */
  var kz = K.cam.PAIR.zoom, tkTop = pair.count.top - 22 / kz;
  K.line(sD, { x1: pair.count.cx(11), y1: tkTop - 40 / kz, x2: pair.count.cx(11), y2: tkTop, width: 3 / kz, color: "red" })["in"](tl, tZer, { dur: 0.4 });

  /* ---- 14: hold 5 s, then 0.5 s to black ---- */
  var tBlack = K.dur - 0.12;                                                       /* true black from here to the last frame */
  tl.set(K._cover, { backgroundColor: "#000000" }, tBlack - 0.51);
  K.ft(tl, K._cover, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.in" }, tBlack - 0.5);
  K.end();
})();
