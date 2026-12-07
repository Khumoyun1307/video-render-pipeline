/* N-ORDER (storyboard section 3, N-ORDER): EP.order.  OWNER: B2, and only B2 edits this file.
   Used by: ch11 (it loads assets/ep/comp/n_order.js and calls EP.order; it never edits it).  STATUS: BUILT (B2, 2026-12-07).
   Needs (load before it): n_board.js and n_lines.js.  Register: PL plate.

   var O = EP.order(parent, opts)    parent = a K.scene; the part is full-frame (frame px). opts: {id}
     Layout: two slots x 240..840 and x 1080..1680, y 240..700, numerals `1` and `2` (96 px, ink, count 0 words) above them.
     Slot 1 holds the board on paper (an ink slate with chalk), slot 2 the field of lines (the far texture, grey).
     O.a(tl,t)        state a (6.09): slots, numerals, board and field in place (board frame draws 0.8 s, field fades in). Returns end.
     O.b(tl,t)        state b (6.10): chalk strokes fill the board, then an ink arrow draws from slot 1 to slot 2 (0.6 s). Returns end.
     O.c(tl,t,{dur:1.0}) state c (6.11): the two objects swap places along two arcs; the board's strokes wipe away. Returns end.
     O.board, O.field = the parts (O.board.el, O.field.el); O.arrow = the arrow path. */
window.EP = window.EP || {};
(function (EP) {
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  EP.order = function (parent, o) {
    o = o || {};
    var hd = K.obj(parent, "n-order", { show: true, id: o.id });
    hd.el.setAttribute("data-words", "0");
    var sv = K.svgIn(hd.el, 1920, 1080), SX1 = 240, SX2 = 1080, SY = 240, SW = 600, SH = 460, DX = SX2 - SX1;
    /* slot outlines, drawn */
    var slots = [SX1, SX2].map(function (x) {
      var p = el("path", { d: "M" + x + " " + SY + " h" + SW + " v" + SH + " h" + (-SW) + " z", fill: "none", "stroke-width": 3, "stroke-dasharray": "10 8", style: "stroke:var(--fg2)" }, sv);
      p.style.opacity = "0"; return p;
    });
    var n1 = K.num(parent, { x: SX1 + SW / 2, y: 196, text: "1", size: 96, align: "center", valign: "middle" });
    var n2 = K.num(parent, { x: SX2 + SW / 2, y: 196, text: "2", size: 96, align: "center", valign: "middle" });
    n1.el.classList.add("k-lining"); n2.el.classList.add("k-lining");
    hd.board = EP.board(parent, { x: SX1 + 30, y: SY + 20, w: SW - 60, h: SH - 80, slate: true, seed: 611 });
    hd.field = EP.lines.texture(parent, { x: SX2, y: SY, w: SW, h: SH, color: "fg2" });
    hd.arrow = K.drawable(el("path", { d: "M868 470 C940 436 992 506 1052 470 M1024 446 L1054 470 L1022 494", fill: "none", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--fg)" }, sv));
    hd.a = function (tl, t) {
      slots.forEach(function (p, i) { K.ft(tl, p, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, t + i * 0.1); });
      n1["in"](tl, t, { dur: 0.3 }); n2["in"](tl, t + 0.15, { dur: 0.3 });
      var e = hd.board["in"](tl, t + 0.1, { dur: 0.8 });
      hd.field["in"](tl, t + 0.3, { dur: 0.5 });
      return e;
    };
    hd.b = function (tl, t) {
      var e = hd.board.strokes(tl, t, { n: 7, each: 0.15, gap: 0.04, area: { x: SX1 + 62, y: SY + 56, w: SW - 124, h: SH - 170 } });
      return K.draw(tl, e + 0.1, hd.arrow, { dur: 0.6 });
    };
    hd.c = function (tl, t, q) {
      var d = (q && q.dur) || 1.0, h2 = d / 2;
      K.fadeOut(tl, t, hd.arrow, { dur: 0.25 });
      hd.board.wipe(tl, t, { dur: 0.6 });
      /* board slot 1 -> slot 2 along an upper arc, field slot 2 -> slot 1 along a lower arc */
      K.ft(tl, hd.board.el, { x: 0 }, { x: DX, duration: d, ease: "power2.inOut" }, t);
      K.ft(tl, hd.board.el, { y: 0 }, { y: -130, duration: h2, ease: "sine.out" }, t); K.ft(tl, hd.board.el, { y: -130 }, { y: 0, duration: h2, ease: "sine.in" }, t + h2);
      K.ft(tl, hd.field.el, { x: 0 }, { x: -DX, duration: d, ease: "power2.inOut" }, t);
      K.ft(tl, hd.field.el, { y: 0 }, { y: 130, duration: h2, ease: "sine.out" }, t); K.ft(tl, hd.field.el, { y: 130 }, { y: 0, duration: h2, ease: "sine.in" }, t + h2);
      return t + d;
    };
    return hd;
  };
})(window.EP);
