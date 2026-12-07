/* N-TALLY (storyboard section 3, N-TALLY): EP.tally.  OWNER: B1, and only B1 edits this file.
   Used by: ch01, ch04, ch11 (they load assets/ep/comp/n_tally.js and call EP.tally; they never edit it).
   STATUS: BUILT (B1, 2026-12-07).

   var ta = EP.tally(scene, { y: 0, shown: false, pre: 6, labels: true });
     167 strokes (2026 - 1859) in bundles of five (four uprights and a diagonal), two rows: 17 bundles (85 strokes) and 16 bundles + 2
     strokes (82). Rows at y 668..748 and 768..848 (plus opts.y), x 240..1600. Hand jitter from K.rng(1859).
     Labels: `1859` grey at the left of row 1, `2026` ink at the end of row 2, both 40 px.
     opts.shown: true = everything already drawn (the held state, 3.01 / 7.01), no draw needed.
     opts.pre: strokes already drawn on frame 0 when the tally is drawn on (default 6 = the first bundle and one).
   ta.el                                 the whole object (move it with ta.slide / K.ft on ta.el)
   ta.draw(tl, t, {dur: 4.2})            strokes land one by one; stroke i at t + dur*(i/166)^0.7 (accelerating), 0.06 s each; `2026` lands with
                                         the last stroke; `1859` is there from the start. Returns the end time.
   ta.labelsIn(tl, t)                    fade both labels in (held state)
   ta.strike(tl, t, {dur: 0.35, width: 6, color}) one long stroke from row 1's top left to row 2's bottom right (state b)
   ta.slide(tl, t, {from: 520, to: 0, dur: 0.5, ease})   slides the whole tally vertically (dy in px, relative to its rest place)
   ta.out(tl, t, {dur}), ta.in(tl, t, {dur})
   ta.geom                               {x0: 240, pitch: 80, rows: [{y, n}], endX: x of the end of row 2, endY: its mid-height}
   Strokes are ink (var(--fg)), so the tally is paper on an ink ground by itself. No text but the two dates. */
window.EP = window.EP || {};
(function (EP) {
  EP.tally = function (parent, o) {
    o = o || {};
    var X0 = 240, PITCH = 80, H = 80, ROWY = [668, 768], BUNDLES = [17, 16], N = 167, oy = o.y || 0;
    var hd = K.obj(parent, "n-tally", { x: 0, y: oy, w: 0, h: 0, id: o.id });
    hd.el.style.zIndex = "2";
    var s = K.svgIn(hd.el, 10, 10), rng = K.rng(1859), strokes = [], i, r, b, k;
    function jit(a) { return (rng() * 2 - 1) * a; }
    function mkStroke(x1, y1, x2, y2) {
      var p = K.sv("path", { d: "M" + x1.toFixed(1) + " " + y1.toFixed(1) + " L" + x2.toFixed(1) + " " + y2.toFixed(1), fill: "none", "stroke-width": 4, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s);
      K.drawable(p); strokes.push(p); return p;
    }
    var endX = 0;
    for (r = 0; r < 2; r++) {
      var n = r === 0 ? 85 : 82, placed = 0;
      for (b = 0; placed < n; b++) {
        var base = X0 + b * PITCH, top = ROWY[r], bot = top + H;
        var per = Math.min(5, n - placed);
        for (k = 0; k < per; k++) {
          var ang = jit(1.5) * Math.PI / 180, len = H + jit(4);
          if (k < 4) {
            var x = base + 10 + k * 16;
            mkStroke(x + jit(3), bot + jit(2), x + jit(3) + Math.sin(ang) * len, bot - len + jit(2));
          } else {
            mkStroke(base + 4 + jit(3), bot + jit(2), base + 64 + jit(3), top + jit(3));
          }
          placed++;
        }
        if (r === 1 && placed === n) endX = base + 10 + (per - 1) * 16 + 12;
      }
    }
    hd.strokes = strokes;
    hd.geom = { x0: X0, pitch: PITCH, rows: [{ y: ROWY[0], n: 85 }, { y: ROWY[1], n: 82 }], endX: endX, endY: ROWY[1] + H / 2, h: H };
    if (strokes.length !== N) K.fail("[ep] N-TALLY has " + strokes.length + " strokes, expected " + N);
    /* labels */
    hd.l1859 = K.num(hd, { x: X0 - 18, y: ROWY[0] + H / 2, text: "1859", size: 40, align: "right", valign: "middle", color: "fg2" });
    hd.l2026 = K.num(hd, { x: 1600 + 22, y: ROWY[1] + H / 2, text: "2026", size: 40, align: "left", valign: "middle" });
    hd.l1859.el.classList.add("k-lining"); hd.l2026.el.classList.add("k-lining");
    var stroke6 = K.drawable(K.sv("path", { d: "M" + (X0 - 8) + " " + (ROWY[0] - 4) + " L" + (endX + 6) + " " + (ROWY[1] + H + 6), fill: "none", "stroke-width": 6, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s));
    hd.strikePath = stroke6;
    if (o.shown) {
      strokes.forEach(function (p) { p.setAttribute("stroke-dashoffset", "0"); });
      hd.l1859.el.style.opacity = "1"; hd.l2026.el.style.opacity = "1";
    }
    hd["in"] = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.5 : q.dur;
      if (t <= 0.5 / K.FPS && d < 1 / K.FPS) { gsap.set(hd.el, { opacity: 1 }); return t + d; }
      return K.fadeIn(tl, t, hd.el, { dur: d });
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    hd.labelsIn = function (tl, t, q) { return K.fadeIn(tl, t, [hd.l1859.el, hd.l2026.el], { dur: (q && q.dur) || 0.4 }); };
    hd.draw = function (tl, t, q) {
      q = q || {}; var dur = q.dur || 4.2, pre = q.pre == null ? (o.pre == null ? 6 : o.pre) : q.pre, last = t;
      gsap.set(hd.el, { opacity: 1 });
      hd.l1859.el.style.opacity = "1";
      strokes.forEach(function (p, idx) {
        if (idx < pre) { p.setAttribute("stroke-dashoffset", "0"); return; }
        var ti = t + dur * Math.pow(idx / (N - 1), 0.7);
        K.draw(tl, ti, p, { dur: 0.06, ease: "none" }); last = ti + 0.06;
      });
      /* 2026 lands with the last stroke */
      K.ft(tl, hd.l2026.el, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "power2.out" }, t + dur - 0.02);
      return last;
    };
    hd.strike = function (tl, t, q) {
      q = q || {}; var d = q.dur || 0.35;
      if (q.width) hd.strikePath.setAttribute("stroke-width", q.width);
      if (q.color) hd.strikePath.style.stroke = K.col(q.color);
      return K.draw(tl, t, hd.strikePath, { dur: d, ease: "power2.inOut" });
    };
    hd.slide = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.5 : q.dur;
      K.ft(tl, hd.el, { y: q.from == null ? 520 : q.from }, { y: q.to == null ? 0 : q.to, duration: d, ease: q.ease || "power3.out" }, t);
      return t + d;
    };
    return hd;
  };
})(window.EP);
