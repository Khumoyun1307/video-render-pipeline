/* N-WEEKS (storyboard section 3, N-WEEKS): EP.weeks.  OWNER: B1, and only B1 edits this file.
   Used by: ch01, ch07, ch11 (they load assets/ep/comp/n_weeks.js and call EP.weeks; they never edit it).
   STATUS: BUILT (B1, 2026-12-07).

   GRID form (default): var wk = EP.weeks(scene, { x: 660, y: 330, cw: 100, ch: 64 });
     6 columns (weeks) x 7 rows (days) of hand-ruled 2 px ink lines (jitter 1.5 px, K.rng(42)); the grid is 6*cw x 7*ch (600 x 448).
     wk.el                                 the whole object, its origin is the grid's top left (scale / move it with K.ft on wk.el)
     wk.w, wk.h, wk.x, wk.y                size and place
     wk.in(tl, t, {dur: 0.8})              the rules draw (staggered)
     wk.colX(i)                            screen x of the centre of week column i (0..5)
     wk.strike(tl, t, i, {dur: 0.2})       the diagonal strike (4 px) through week column i
     wk.strikeRun(tl, t, {from: 0, to: 6, dur: 2.4, x0, x1})   strikes columns from..to-1, each one when a point travelling from x0 to x1 (in
                                           dur, ease none) passes it; returns the end time
     wk.bracket(tl, t, {dy: 70})           the bracket over the whole grid with `6 WEEKS` (48 px); returns end time
   STRIP form: var wk = EP.weeks(scene, { form: "strip", x: 300, y: 790, w: 1260 });
     42 day ticks (43 marks) across x..x+w at y..y+30; the seven week marks (0, 7, ... 42) bolder and taller.
     wk.tickX(i) (i = 0..42), wk.weekX(i) (i = 0..6)
     wk.in(tl, t, {dur})                   the strip draws
     wk.pass(tl, t, i)                     week mark i darkens (pale -> ink) as it is passed
     wk.passAll(tl, t, {from: 1, to: 6, x0, x1, dur})  as above with a travelling point
   Colours only through CSS variables. No text but `6 WEEKS` (the bracket; 1 word). */
window.EP = window.EP || {};
(function (EP) {
  EP.weeks = function (parent, o) {
    o = o || {};
    var strip = o.form === "strip";
    var rng = K.rng(42);
    function jit(a) { return (rng() * 2 - 1) * a; }
    function f(n) { return (Math.round(n * 10) / 10).toString(); }
    var hd, s;
    if (!strip) {
      var cw = o.cw || 100, ch = o.ch || 64, W = cw * 6, Hh = ch * 7, x = o.x == null ? 660 : o.x, y = o.y == null ? 330 : o.y;
      hd = K.obj(parent, "n-weeks", { x: x, y: y, w: 0, h: 0, id: o.id });
      gsap.set(hd.el, { transformOrigin: "0px 0px" });
      hd.el.style.opacity = "1"; hd.el.style.zIndex = "2";
      hd.W = W; hd.Hh = Hh; hd.gx = x; hd.gy = y;
      s = K.svgIn(hd.el, 10, 10);
      hd.rules = [];
      var i;
      for (i = 0; i <= 7; i++) {   /* horizontal rules: 8 (7 rows) */
        var yv = i * ch;
        hd.rules.push(K.drawable(K.sv("path", { d: "M" + f(jit(2)) + " " + f(yv + jit(1.5)) + " Q" + f(W / 2) + " " + f(yv + jit(1.8)) + " " + f(W + jit(2)) + " " + f(yv + jit(1.5)), fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s)));
      }
      for (i = 0; i <= 6; i++) {   /* vertical rules: 7 (6 columns) */
        var xv = i * cw;
        hd.rules.push(K.drawable(K.sv("path", { d: "M" + f(xv + jit(1.5)) + " " + f(jit(2)) + " Q" + f(xv + jit(1.8)) + " " + f(Hh / 2) + " " + f(xv + jit(1.5)) + " " + f(Hh + jit(2)), fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s)));
      }
      hd.strikes = [];
      for (i = 0; i < 6; i++) {
        hd.strikes.push(K.drawable(K.sv("path", { d: "M" + f(i * cw + 8 + jit(3)) + " " + f(8 + jit(3)) + " L" + f((i + 1) * cw - 8 + jit(3)) + " " + f(Hh - 8 + jit(3)), fill: "none", "stroke-width": 4, "stroke-linecap": "round", style: "stroke:var(--fg)" }, s)));
      }
      hd.colX = function (c) { return x + (c + 0.5) * cw; };
      hd.w = W; hd.h = Hh; hd.x = x; hd.y = y;
      /* the rules and strikes hide until drawn */
      hd.el.style.opacity = "1";
      hd["in"] = function (tl, t, q) {
        q = q || {}; var d = q.dur == null ? 0.8 : q.dur;
        if (t <= 0.5 / K.FPS && d < 1 / K.FPS) { hd.rules.forEach(function (p) { p.setAttribute("stroke-dashoffset", "0"); }); return t + d; }
        var n = hd.rules.length, st = Math.max(0, d - 0.35) / n;
        hd.rules.forEach(function (p, k) { K.draw(tl, t + k * st, p, { dur: 0.35, ease: "power1.out" }); });
        return t + d;
      };
      hd.strike = function (tl, t, c, q) { return K.draw(tl, t, hd.strikes[c], { dur: (q && q.dur) || 0.2, ease: "power2.out" }); };
      hd.strikeRun = function (tl, t, q) {
        q = q || {}; var from = q.from || 0, to = q.to == null ? 6 : q.to, dur = q.dur || 2.4;
        var x0 = q.x0 == null ? x : q.x0, x1 = q.x1 == null ? x + W : q.x1, last = t;
        for (var c = from; c < to; c++) {
          var frac = K.clamp((hd.colX(c) - x0) / (x1 - x0), 0, 1), tc = t + dur * frac;
          hd.strike(tl, tc, c, { dur: 0.18 }); last = tc + 0.18;
        }
        return last;
      };
      var br = null;
      hd.bracket = function (tl, t, q) {
        q = q || {};
        if (!br) br = K.bracket(parent, { x1: x, x2: x + W, y: y - (q.dy == null ? 70 : q.dy), h: 24, width: 4, label: "6 WEEKS", size: 48 });
        return br["in"](tl, t, { dur: q.dur || 0.5 });
      };
      hd.bracketHd = function () { return br; };
    } else {
      var sx = o.x == null ? 300 : o.x, sy = o.y == null ? 790 : o.y, sw = o.w || 1260;
      hd = K.obj(parent, "n-weeks n-weeks-strip", { x: sx, y: sy, w: 0, h: 0, id: o.id });
      hd.el.style.opacity = "1";
      s = K.svgIn(hd.el, 10, 10);
      hd.day = []; hd.week = [];
      var step = sw / 42;
      for (var d = 0; d <= 42; d++) {
        var isW = d % 7 === 0, xx = d * step;
        var p = K.drawable(K.sv("path", { d: "M" + f(xx + jit(0.8)) + " " + (isW ? -4 : 8) + " V30", fill: "none", "stroke-width": isW ? 5 : 2, "stroke-linecap": "round", style: "stroke:" + (isW ? "var(--fg2)" : "var(--fg2)") }, s));
        if (isW) {
          hd.week.push(p);
          var dk = K.sv("path", { d: p.getAttribute("d"), fill: "none", "stroke-width": 5, "stroke-linecap": "round", style: "stroke:var(--fg);opacity:0" }, s);
          hd.dark = hd.dark || []; hd.dark.push(dk);
        } else hd.day.push(p);
      }
      hd.tickX = function (d) { return sx + d * step; };
      hd.weekX = function (w) { return sx + w * 7 * step; };
      hd["in"] = function (tl, t, q) {
        q = q || {}; var dd = q.dur == null ? 0.8 : q.dur, all = hd.day.concat(hd.week);
        if (t <= 0.5 / K.FPS && dd < 1 / K.FPS) { all.forEach(function (p) { p.setAttribute("stroke-dashoffset", "0"); }); return t + dd; }
        K.draw(tl, t, hd.day, { dur: 0.3, stagger: (dd - 0.3) / hd.day.length, ease: "power1.out" });
        K.draw(tl, t, hd.week, { dur: 0.3, stagger: (dd - 0.3) / 7, ease: "power1.out" });
        return t + dd;
      };
      hd.pass = function (tl, t, w, q) {
        K.ft(tl, hd.dark[w], { opacity: 0 }, { opacity: 1, duration: (q && q.dur) || 0.2, ease: "none" }, t); return t + 0.2;
      };
      hd.passAll = function (tl, t, q) {
        q = q || {}; var from = q.from == null ? 1 : q.from, to = q.to == null ? 6 : q.to, dur = q.dur || 2, x0 = q.x0 == null ? sx : q.x0, x1 = q.x1 == null ? sx + sw : q.x1, last = t;
        for (var w = from; w <= to; w++) { var tc = t + dur * K.clamp((hd.weekX(w) - x0) / (x1 - x0), 0, 1); hd.pass(tl, tc, w); last = tc + 0.2; }
        return last;
      };
    }
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
})(window.EP);
