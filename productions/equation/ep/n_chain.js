/* N-CHAIN (storyboard section 3, N-CHAIN): EP.chain.  OWNER: B3, and only B3 edits this file.
   Used by: ch07 (they load assets/ep/comp/n_chain.js and call EP.chain; they never edit it).
   Register PL (paper). A chain of 20 links on y 670 from x 200 (60 px pitch: flat ovals alternate with edge-on bars), a beam balance above it
   (gain blocks ink on the left pan, cost blocks grey on the right pan, the cost block n is 6 + 2n px tall), and at the end a long ruled
   counting line with the d_digits `lengths.x` under the chain, whose bracket takes `lengths.root`. Needs d_digits (assets/ep/d_digits.js).

   var c = EP.chain(parent, {});
   c.linkFromRing(tl, t, {ring: {x, y, r}, dur: 1.0})   4.18: link 1 starts as the grey ring at (x, y) (world px, radius r) and becomes the first
                                                        oval at its slot (x 200, y 670); the caller fades the ring itself; returns t + dur
   c.links(tl, t, {gap: 0.13})                          (a) links 2..20 draw one by one (0.12 s each); returns the end time
   c.bracketIn(tl, t, {dur: 0.6})                       (a) the ink bracket over the whole chain (it follows the links that remain)
   c.balanceIn(tl, t, {dur: 0.5})                       (b) the balance appears level and empty
   c.replay(tl, t, {dur: 3.0})                          (b) links 1..20 replay, a gain and a cost block land for each; the beam tips by
                                                        theta = clamp(1.8 deg * (n - 12), -12, 12): towards gain, level at 12, hard to cost
   c.release(tl, t, {dur: 1.2})                         (c) links 20..13 fade from the right (0.15 s each), their blocks lift out, the beam levels,
                                                        the bracket shortens with the chain
   c.slipOn(tl, t, {dur: 0.4})                          (c) the CLAUDE slip drops onto link 12 with a small ink clasp mark
   c.balanceOut(tl, t, {dur: 0.6})                      (d) the balance lifts away
   c.rootIn(tl, t)                                      (d) the bracket label `lengths.root` (on "square root")
   //
   Words: CLAUDE (1), not to scale (3). The balance is a picture, never a computation: no numbers on it.
   Colours only through CSS variables; deterministic; every redraw through K.drive. */
window.EP = window.EP || {};
(function (EP) {
  var ft = K.ft, N = 20, X0 = 200, Y = 670, PITCH = 60;
  var BX = 960, BY = 215, HALF = 450, HANG = 150;           /* fulcrum x, beam height, half beam, string length */
  EP.chain = function (parent, o) {
    var S = { k: 0, lk: N };                                  /* k = links counted on the balance; lk = links still on the chain */
    var xs = K.range(0, N).map(function (i) { return X0 + i * PITCH; });
    var hd = {};

    /* ---------- the chain ---------- */
    var cObj = K.obj(parent, "ep-chain", { x: 0, y: 0, show: true }), cs = K.svgIn(cObj.el, 10, 10);
    hd.el = cObj.el;
    var links = xs.map(function (x, i) {
      var g = K.sv("g", {}, cs), oval = i % 2 === 0, path, fillEl = null;
      if (oval) path = K.sv("path", { d: "M" + (x - 42) + " " + Y + " A42 20 0 1 0 " + (x + 42) + " " + Y + " A42 20 0 1 0 " + (x - 42) + " " + Y, fill: "none", "stroke-width": 4, style: "stroke:var(--fg)" }, g);
      else {
        fillEl = K.sv("rect", { x: x - 42, y: Y - 6, width: 84, height: 12, rx: 6, style: "fill:var(--bg)", opacity: 0 }, g);
        path = K.sv("path", { d: "M" + (x - 36) + " " + (Y - 6) + " H" + (x + 36) + " A6 6 0 0 1 " + (x + 36) + " " + (Y + 6) + " H" + (x - 36) + " A6 6 0 0 1 " + (x - 36) + " " + (Y - 6) + " Z", fill: "none", "stroke-width": 4, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, g);
      }
      K.drawable(path);
      return { g: g, path: path, fillEl: fillEl, oval: oval };
    });
    function linkIn(tl, t, i, d) {
      var L = links[i]; d = d || 0.12;
      K.draw(tl, t, L.path, { dur: d, ease: "none" });
      if (L.fillEl) ft(tl, L.fillEl, { opacity: 0 }, { opacity: 1, duration: d, ease: "none" }, t);
    }
    /* link 1 morphs from the ring: it starts as a ring-sized oval at the ring, shows at once, and grows into its slot */
    hd.linkFromRing = function (tl, t, q) {
      var d = q.dur || 1.0, rg = q.ring, L = links[0];
      var sx = (2 * rg.r) / 84, sy = (2 * rg.r) / 40;
      tl.set(L.path, { strokeDashoffset: 0, stroke: "var(--fg2)" }, t);
      tl.set(L.path, { stroke: "var(--fg)" }, t + d * 0.55);
      ft(tl, L.g, { x: rg.x - xs[0], y: rg.y - Y, scaleX: sx, scaleY: sy, svgOrigin: xs[0] + " " + Y },
         { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: d, ease: "power2.inOut" }, t);
      ft(tl, L.path, { attr: { "stroke-width": 3 / Math.min(sx, 1) } }, { attr: { "stroke-width": 4 }, duration: d, ease: "power1.inOut" }, t);
      return t + d;
    };
    hd.links = function (tl, t, q) {
      var gap = (q && q.gap) || 0.13;
      for (var i = 1; i < N; i++) linkIn(tl, t + (i - 1) * gap, i);
      return t + (N - 2) * gap + 0.12;
    };

    /* ---------- the bracket over the chain (follows the links that remain) ---------- */
    var bObj = K.obj(parent, "ep-chain-br", { x: 0, y: 0, show: true }), bs = K.svgIn(bObj.el, 10, 10);
    var BRY = 520, brPath = K.drawable(K.sv("path", { d: "", fill: "none", "stroke-width": 3, "stroke-linejoin": "miter", style: "stroke:var(--fg)" }, bs));
    function brD() { var n = Math.max(1, Math.round(S.lk)); var x2 = xs[n - 1] + 42 + 6; return "M" + (X0 - 48) + " " + (BRY + 18) + " V" + BRY + " H" + x2 + " V" + (BRY + 18); }
    hd.bracketIn = function (tl, t, q) { return K.draw(tl, t, brPath, { dur: (q && q.dur) || 0.6 }); };

    /* ---------- the balance ---------- */
    var bal = K.obj(parent, "ep-balance", { x: 0, y: 0 }), ws = K.svgIn(bal.el, 10, 10);
    hd.balEl = bal.el;
    K.sv("path", { d: "M" + BX + " " + BY + " L" + (BX - 58) + " " + (BY + 178) + " H" + (BX + 58) + " Z", fill: "none", "stroke-width": 4, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, ws);
    var beam = K.sv("line", { "stroke-width": 6, "stroke-linecap": "round", style: "stroke:var(--fg)" }, ws);
    var sides = [0, 1].map(function (side) {
      var st = [0, 1, 2].map(function () { return K.sv("line", { "stroke-width": 3, style: "stroke:var(--fg)" }, ws); });
      var pan = K.sv("path", { fill: "none", "stroke-width": 4, "stroke-linecap": "round", style: "stroke:var(--fg)" }, ws);
      var bl = K.range(0, N).map(function (i) {
        var h = side === 0 ? 20 : 6 + 2 * (i + 1);
        return K.sv("rect", { width: 40, height: h, style: side === 0 ? "fill:var(--fg)" : "fill:var(--fg2)", opacity: 0 }, ws);
      });
      return { st: st, pan: pan, bl: bl };
    });
    /* cumulative base offset of each cost block (rows of 5, row height = its tallest block) */
    var costBase = K.range(0, N).map(function (i) { var r = Math.floor(i / 5), b = 0; for (var q = 0; q < r; q++) b += 6 + 2 * (5 * q + 5); return b; });
    function ease(v) { v = K.clamp(v, 0, 1); return v * v * (3 - 2 * v); }
    function render() {
      var kk = S.k, deg = -K.clamp(1.8 * (kk - 12), -12, 12) * Math.min(1, kk), a = deg * Math.PI / 180;
      var E = [{ x: BX - HALF * Math.cos(a), y: BY + HALF * Math.sin(a) }, { x: BX + HALF * Math.cos(a), y: BY - HALF * Math.sin(a) }];
      beam.setAttribute("x1", E[0].x.toFixed(1)); beam.setAttribute("y1", E[0].y.toFixed(1)); beam.setAttribute("x2", E[1].x.toFixed(1)); beam.setAttribute("y2", E[1].y.toFixed(1));
      sides.forEach(function (sd, side) {
        var e = E[side], fl = e.y + HANG;
        [-100, 0, 100].forEach(function (dx, j) { var l = sd.st[j]; l.setAttribute("x1", e.x.toFixed(1)); l.setAttribute("y1", e.y.toFixed(1)); l.setAttribute("x2", (e.x + dx).toFixed(1)); l.setAttribute("y2", fl.toFixed(1)); });
        sd.pan.setAttribute("d", "M" + (e.x - 100).toFixed(1) + " " + fl.toFixed(1) + " Q" + e.x.toFixed(1) + " " + (fl + 18).toFixed(1) + " " + (e.x + 100).toFixed(1) + " " + fl.toFixed(1));
        sd.bl.forEach(function (r, i) {
          var p = ease(kk - i), h = side === 0 ? 20 : 6 + 2 * (i + 1), row = Math.floor(i / 5), col = i % 5;
          var by = side === 0 ? fl - 20 * (row + 1) : fl - costBase[i] - h;
          r.setAttribute("x", (e.x - 100 + col * 40).toFixed(1)); r.setAttribute("y", (by - 46 * (1 - p)).toFixed(1));
          r.setAttribute("opacity", p.toFixed(2));
        });
      });
      links.forEach(function (L, i) {
        var vis = K.clamp(S.lk - i, 0, 1);
        L.g.style.opacity = vis.toFixed(2);
        var bump = Math.max(0, 1 - Math.abs(S.k - (i + 0.5)) * 1.4);
        L.path.setAttribute("stroke-width", (4 + 2.4 * bump).toFixed(2));
      });
      brPath.setAttribute("d", brD());
    }
    gsap.set(bal.el, { opacity: 0 });
    render();
    hd.balanceIn = function (tl, t, q) { var d = (q && q.dur) || 0.5; ft(tl, bal.el, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: d, ease: "power2.out" }, t); return t + d; };
    hd.replay = function (tl, t, q) { var d = (q && q.dur) || 3.0; return K.drive(tl, t, S, { k: 0 }, { k: N }, d, "none", render); };
    hd.release = function (tl, t, q) {
      var d = (q && q.dur) || 1.2;
      K.drive(tl, t, S, { lk: N }, { lk: 12 }, d, "none", render);
      return K.drive(tl, t, S, { k: N }, { k: 12 }, d, "power1.inOut", render);
    };
    hd.slipOn = function (tl, t, q) {
      var d = (q && q.dur) || 0.4, x = xs[11], sl = K.slip(parent, { text: "CLAUDE", x: x, y: 600, align: "center", valign: "middle" });
      ft(tl, sl.el, { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: d, ease: "power2.in" }, t);
      var co = K.obj(parent, "ep-clasp", { x: 0, y: 0, show: true }), cs2 = K.svgIn(co.el, 10, 10);
      var cl = K.drawable(K.sv("path", { d: "M" + (x - 22) + " 630 V" + (Y - 22) + " M" + (x + 22) + " 630 V" + (Y - 22), fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)" }, cs2));
      K.draw(tl, t + d, cl, { dur: 0.2 });
      hd.slip = sl;
      return t + d + 0.2;
    };
    hd.balanceOut = function (tl, t, q) { var d = (q && q.dur) || 0.6; ft(tl, bal.el, { opacity: 1, y: 0 }, { opacity: 0, y: -150, duration: d, ease: "power2.in" }, t); return t + d; };
    hd.rootIn = function (tl, t) {
      var L = K.data("d_digits").lengths;
      var lab = K.num(parent, { x: (X0 - 48 + xs[11] + 48) / 2, y: BRY - 14, text: L.root, size: 52, align: "center", valign: "bottom" }); lab.el.classList.add("k-lining");
      lab["in"](tl, t, { dur: 0.5 });
      hd.lab = lab; return t + 0.5;
    };
    hd.countIn = function (tl, t, q) {
      var L = K.data("d_digits").lengths, ob = K.obj(parent, "ep-count", { x: 0, y: 0, show: true }), s2 = K.svgIn(ob.el, 10, 10);
      var ln = K.drawable(K.sv("path", { d: "M200 780 H1720", fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, s2));
      var tk = "";
      for (var x = 200; x <= 1720; x += 40) tk += "M" + x + " 780 V" + (x % 200 === 0 ? 764 : 770);
      var tkp = K.sv("path", { d: tk, fill: "none", "stroke-width": 3, style: "stroke:var(--fg)", opacity: 0 }, s2);
      K.draw(tl, t, ln, { dur: 1.0, ease: "power1.inOut" });
      ft(tl, tkp, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t + 0.4);
      var num = K.num(parent, { x: 1720, y: 762, text: L.x, size: 56, align: "right", valign: "bottom" }); num.el.classList.add("k-lining");
      num["in"](tl, t + 0.5, { dur: 0.5 });
      var nts = K.tag(parent, { x: 216, y: 154, text: "not to scale" });
      nts["in"](tl, t + 0.2, { dur: 0.5 });
      hd.num = num;
      return t + 1.0;
    };
    return hd;
  };
})(window.EP);
