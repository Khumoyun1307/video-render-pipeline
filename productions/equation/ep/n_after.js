/* N-AFTER (storyboard section 3, N-AFTER): EP.after.  OWNER: B2, and only B2 edits this file.
   Used by: ch11 (it loads assets/ep/comp/n_after.js and calls EP.after; it never edits it).  STATUS: BUILT (B2, 2026-12-07).
   Needs (load before it): n_board.js and n_lines.js. Register: PL plate. No words.

   var A = EP.after(parent, opts)    parent = a K.scene; opts: {id}
     A.a(tl,t)        6.13: the board (ink slate on paper, x 560..1360, y 150..600) at centre; 12 blank paper slips slide in from the edges
                      (0.12 s apart) and settle in an arc below it; three chalk strokes draw at its top left. Returns end.
     A.b(tl,t,{dur:4}) 6.14: the board and slips leave; the field large (x 200..1720); a paper bookmark (ink-outlined tab 40 x 80) starts at
                      the last line (bottom right) and climbs up the right edge in `dur` s; each line row it passes gets a small ink
                      margin mark. Returns end.
     A.board, A.field, A.slips, A.mark = the parts. */
window.EP = window.EP || {};
(function (EP) {
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  EP.after = function (parent, o) {
    o = o || {};
    var hd = { };
    hd.board = EP.board(parent, { x: 560, y: 150, w: 800, h: 450, slate: true, seed: 1913 });
    hd.slips = [];
    var N = 12, cx = 960, cy = 590, rx = 590, ry = 215, rng = K.rng(612);
    for (var i = 0; i < N; i++) {
      var a = (15 + (150 * i) / (N - 1)) * Math.PI / 180, x = cx - rx * Math.cos(a), y = cy + ry * Math.sin(a);
      var sl = K.obj(parent, "n-after-slip", { x: x - 70, y: y - 26, w: 140, h: 52, rot: (rng() - 0.5) * 8 });
      sl.el.style.background = "#EAEEE6"; sl.el.style.borderTop = "2px solid #17202E"; sl.el.style.borderBottom = "2px solid #17202E";
      sl.fx = (x < 960 ? -1 : 1) * (x < 960 ? x + 200 : 1920 - x + 200); sl.fy = 0;
      hd.slips.push(sl);
    }
    var fld = EP.lines(parent, { hidden: true });
    hd.field = fld;
    hd.bookmark = K.obj(parent, "n-after-bm", { x: 1700, y: 700, w: 40, h: 80 });
    var bsv = K.svgIn(hd.bookmark.el, 40, 80);
    el("path", { d: "M2 2 H38 V78 L20 62 L2 78 Z", style: "fill:#EAEEE6;stroke:var(--fg)", "stroke-width": 3, "stroke-linejoin": "round" }, bsv);
    hd.marks = [];
    var NM = 22, FY0 = 270, FY1 = 787;
    for (var m = 0; m < NM; m++) {
      var yy = FY1 - 6 - m * (FY1 - FY0 - 12) / (NM - 1);
      var mk = K.obj(parent, "n-after-mark", { x: 1736, y: yy - 2, w: 20, h: 4 }); mk.el.style.background = "var(--fg)"; hd.marks.push({ el: mk, y: yy });
    }
    hd.a = function (tl, t) {
      var e = hd.board["in"](tl, t, { dur: 0.7 });
      hd.slips.forEach(function (sl, i) {
        var dir = sl.fx; K.ft(tl, sl.el, { opacity: 0, x: dir, y: 120 }, { opacity: 1, x: 0, y: 0, duration: 0.55, ease: "power3.out" }, t + 0.5 + i * 0.12);
      });
      var end = hd.board.strokes(tl, t + 1.0, { n: 3, each: 0.2, gap: 0.08, area: { x: 600, y: 196, w: 360, h: 120 } });
      return Math.max(end, t + 0.5 + (N - 1) * 0.12 + 0.55);
    };
    hd.b = function (tl, t, q) {
      var d = (q && q.dur) || 4, nm = hd.marks.length;
      hd.board.out(tl, t, { dur: 0.3 }); hd.slips.forEach(function (sl) { K.fadeOut(tl, t, sl.el, { dur: 0.3 }); });
      hd.field.setView(tl, t - 0.01, EP.lines.FIELD); hd.field["in"](tl, t + 0.1, { dur: 0.4 });
      var y0 = 787 - 80, y1 = 270;
      K.ft(tl, hd.bookmark.el, { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, t + 0.2);
      K.ft(tl, hd.bookmark.el, { y: 0 }, { y: (y1 - 20) - 700, duration: d, ease: "none" }, t + 0.5);
      hd.marks.forEach(function (m, i) { K.ft(tl, m.el.el, { opacity: 0 }, { opacity: 1, duration: 0.12 }, t + 0.5 + d * (i / (nm - 1)) * 0.96); });
      return t + 0.5 + d;
    };
    return hd;
  };
})(window.EP);
