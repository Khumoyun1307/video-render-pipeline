/* ch01 "Twelve of twenty-three": scene script (B1). One paused timeline; every narration time from K.at(cue, fallback).
   No text on screen at all: the two 23-digit rows, brackets 12 and 23, three small pairs with 10^9, 10^12, 10^18. */
(function () {
  var at = K.at;
  var tl = K.begin({ register: "counter", drift: 0 });
  var DG = K.data("d_digits"), D = DG.pair, ST = K.data("d_staircase");

  /* ---- behind everything: the li curve (beat 3), its own scene so it sits under the digit rows ---- */
  var sc0 = K.scene("curve");
  sc0.el.style.opacity = "1"; sc0.el.style.visibility = "visible";
  var scl = ST.scales[2];                                  /* X = 1000: li(x) from 2 to 1000, shape only */
  var xs = K.linspace(0, scl.X, scl.li.length);
  var ax = K.axes(sc0, { x: 412, y: 230, w: 1096, h: 530, x0: 0, x1: scl.X, y0: 0, y1: 185, frame: "none" });
  var li = K.curve(ax, { xs: xs, ys: scl.li, color: "fg2", width: 4 });

  /* ---- scene one: the 10^24 pair ---- */
  var s1 = K.scene("one");
  s1.el.style.opacity = "1"; s1.el.style.visibility = "visible";           /* the first frame is already the count, complete */
  var pair = K.digitPair(s1, { count: D.count, guess: D.guess, shared: D.shared });
  pair.guess.el.style.opacity = "0";
  pair.count.el.style.opacity = "1";                       /* beat 0: the first frame is the count, complete (no fade) */

  /* beat 1: slow push 1.00 -> 1.04 once the voice is under way (nothing moves for the first second) */
  var tCount = at("count", 0.4);
  /* frame 0 already carries the final framing: set the camera directly, not by a tween that starts after it */
  gsap.set(K.worldEl, { x: 0, y: 60 }); gsap.set(K.camEl, { scale: 1.35, rotation: 0 });
  K.cam.pose = { x: 960, y: 480, zoom: 1.35, rot: 0 };
  K.cam.set(tl, 0, { x: 960, y: 480, zoom: 1.35 });                       /* density notes rule 3: the pair is always under this framing */
  K.cam.to(tl, tCount + 0.6, { x: 960, y: 480, zoom: 1.40 }, { dur: 5.0, ease: "sine.inOut" });

  /* beat 2: the guess slides up into place beneath, grey */
  var tGuess = at("guess", 6.445);
  pair.guess["in"](tl, tGuess, { from: "up", dur: 0.8 });
  /* producer-approved exception: one slow linear push over the long hold, centred on the pair, ending before the next move */
  K.cam.to(tl, 7.3, { x: 960, y: 480, zoom: 1.46 }, { dur: 9.1, ease: "none" });
  /* beat 3: one grey li curve crosses behind both rows, then fades */
  var tCurve = at("curve", 16.48);
  /* the plot is laid out so that, under the camera at this moment, its span is screen x 160..1760 (nothing off-frame) */
  li.draw(tl, tCurve, { dur: 1.5, ease: "power1.inOut" });
  li.out(tl, tCurve + 1.6, { dur: 1.2 });

  /* beat 4: the 12 true matches turn ink, left to right, finishing just before the pause */
  var tRead = at("read", 18.945), tP1 = at("p1", 20.535);
  var tLight = tRead - 0.1;   /* the first ink change must read on the cue word */
  var span = Math.max(1.2, tP1 - 0.04 - tLight - 0.25);
  pair.light(tl, tLight, { stagger: span / (D.shared - 1), dur: 0.25 });
  /* beat 5: hold 2 s: nothing moves */

  /* beats 6, 7: brackets */
  var b12 = pair.bracket({ from: 0, to: 12, label: "12" }), b23 = pair.bracket({ from: 0, to: 23, label: "23", level: 1 });
  b12.lab.el.classList.add("k-lining"); b23.lab.el.classList.add("k-lining");
  b12["in"](tl, at("twelve", 22.535), { dur: 0.4 });
  b23["in"](tl, at("part", 24.95), { dur: 0.4 });

  /* beat 8: three hard cuts, ~1.7 s each: 10^9, 10^12, 10^18 (4 of 8, 6 of 11, 8 of 17) */
  var tLarge = at("large", 30.975), tWhy = at("why", 35.96);
  var cut = (tWhy - tLarge) / 3;
  b12.out(tl, tLarge - 0.45); b23.out(tl, tLarge - 0.45);
  K.cam.to(tl, 26.2, { x: 960, y: 480, zoom: 1.46 }, { dur: 4.2, ease: "sine.inOut" });
  K.hide(tl, tLarge, s1, { dur: 0.001 });
  var rows = [9, 12, 18], scenes = [];
  rows.forEach(function (n, i) {
    var R = DG.rows[n - 1], sc = K.scene("p" + n);
    var p = K.digitPair(sc, { count: R.count, guess: R.guess, shared: R.shared, yCount: 500, yGuess: 590 });
    p.count.el.style.opacity = "1"; p.guess.el.style.opacity = "1";
    var left = p.count.left(0);
    var lab = K.num(sc, { x: left - 56, y: 500 - 26, text: K.fmt.pow10(n), html: true, size: 56, align: "right", valign: "middle" });
    lab.el.classList.add("k-lining"); lab.el.style.opacity = "1";
    p.guess.set(tl, tLarge + i * cut + 0.05, [0, R.shared], "ink", { dur: 0.3, stagger: 0.07 });   /* shared digits light on arrival */
    scenes.push(sc);
    var t0 = tLarge + i * cut, t1 = t0 + cut;
    K.show(tl, t0, sc, { dur: 0.001 });
    K.hide(tl, t1, sc, { dur: 0.001 });
  });
  /* camera: each cut starts from 1.00 and eases in a few percent */
  var cc = [tLarge, tLarge + cut, tLarge + 2 * cut];
  K.cam.set(tl, cc[0], { x: 960, y: 480, zoom: 1.35 });
  K.cam.to(tl, cc[0] + 0.05, { zoom: 1.40 }, { dur: cut - 0.1, ease: "sine.inOut" });
  K.cam.set(tl, cc[1], { x: 960, y: 480, zoom: 1.35 });
  K.cam.to(tl, cc[1] + 0.05, { zoom: 1.40 }, { dur: cut - 0.1, ease: "sine.inOut" });
  K.cam.set(tl, cc[2], { x: 960, y: 480, zoom: 1.35 });
  K.cam.to(tl, cc[2] + 0.05, { zoom: 1.40 }, { dur: cut - 0.1, ease: "sine.inOut" });

  /* beat 9: back to the 10^24 pair, brackets gone */
  K.cam.set(tl, tWhy, { x: 960, y: 480, zoom: 1.35 });
  K.show(tl, tWhy, s1, { dur: 0.001 });
  /* beat 10: the push toward the boundary between the 12th and 13th digits (a slow approach first, then the push) */
  var tFollow = at("follow", 43.395), bx = pair.count.right(D.shared - 1), by = 495;
  K.cam.to(tl, tWhy + 0.4, { x: 960, y: by, zoom: 1.45 }, { dur: tFollow - tWhy - 0.4, ease: "none" });
  K.cam.to(tl, tFollow, { x: bx, y: by, zoom: 2.16 }, { dur: 3.0, ease: "power2.inOut" });

  K.joinOut(tl);
  K.end();
})();
