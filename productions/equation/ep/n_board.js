/* N-BOARD (storyboard section 3, N-BOARD): EP.board.  OWNER: B2, and only B2 edits this file.
   Used by: ch01, ch10, ch11 (they load assets/ep/comp/n_board.js and call EP.board; they never edit it).  STATUS: BUILT (B2, 2026-12-07).

   THE EMPTY BLACKBOARD. A double-rule frame (outer 6 px, inner 2 px, jittered by K.rng), a ledge and one chalk stick. No words.
   On an ink ground (slate:false, the default) the frame, ledge and chalk are paper-coloured (var(--fg) on ink) and the surface is the
   ground itself. On paper (slate:true) the surface is an ink-filled rectangle with a paper-coloured frame line, ink ledge, paper chalk.
   Colours only through CSS variables; it recolours with the register.

   var B = EP.board(parent, {x:760, y:160, w:1000, h:560, slate:false, seed:1860, id})   parent = a K.scene; part is full-frame (frame px)
     B.in(tl,t,{dur:0.8})          the frame draws (outer then inner), the ledge slides out, the chalk lands. Returns end time.
     B.show(tl,t)                  everything there at once (a hard cut onto it).
     B.out(tl,t,{dur})             fade out.
     B.gapBracket(tl,t,{x1,x2,y,h}) a K.bracket (paper-coloured on ink) across the gap, drawn 0.6 s; returns the bracket handle.
     B.push(tl,t,{to:1.25,dur:4,ease})  camera push on the board's centre (K.cam).
     B.strokes(tl,t,{n:6,each:0.15,gap:0.05,from:'tl',area:{x,y,w,h}}) chalk strokes (3 px, ragged, never letters) drawn one by one;
                                   returns end time; B.marks = the stroke paths.
     B.wipe(tl,t,{dur:0.6})        the strokes fade away from left to right.
     B.center = {x,y}; B.box = {x,y,w,h}; B.el = the part's element (move or scale it with GSAP for N-ORDER / N-AFTER). */
window.EP = window.EP || {};
(function (EP) {
  var NS = "http://www.w3.org/2000/svg";
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  EP.board = function (parent, o) {
    o = o || {};
    var x = o.x == null ? 760 : o.x, y = o.y == null ? 160 : o.y, w = o.w || 1000, h = o.h || 560, slate = !!o.slate;
    var rng = K.rng(o.seed || 1860), j = function (a) { return (rng() - 0.5) * 2 * (a == null ? 1 : a); };
    var hd = K.obj(parent, "n-board", { show: true, id: o.id });
    hd.el.setAttribute("data-words", "0");
    var s = K.svgIn(hd.el, 1920, 1080);
    var fr = slate ? "var(--bg)" : "var(--fg)", chalkC = slate ? "var(--bg)" : "var(--fg)", ledgeC = "var(--fg)";
    var slab = null;
    if (slate) { slab = el("rect", { x: x - 4, y: y - 4, width: w + 8, height: h + 8, rx: 3, style: "fill:var(--fg)", opacity: 0 }, s); }
    function ring(inset, sw, op) {
      var a = x + inset, b = y + inset, c = x + w - inset, d = y + h - inset;
      var p = "M" + f(a + j()) + " " + f(b + j()) + " L" + f(c + j()) + " " + f(b + j()) + " L" + f(c + j()) + " " + f(d + j()) + " L" + f(a + j()) + " " + f(d + j()) + " Z";
      var e = K.drawable(el("path", { d: p, fill: "none", "stroke-width": sw, "stroke-linejoin": "round", style: "stroke:" + fr + ";stroke-opacity:" + op }, s));
      return e;
    }
    var inset0 = slate ? 14 : 3;
    var outer = ring(inset0, 6, 0.7), inner = ring(inset0 + 8, 2, 0.7);
    var ledge = el("rect", { x: x - 20, y: h + y + 14, width: w + 40, height: 14, rx: 2, style: "fill:" + ledgeC, opacity: 0 }, s);
    var chalk = el("rect", { x: x + w * 0.5, y: h + y + 2, width: 60, height: 12, rx: 6, style: "fill:" + chalkC, opacity: 0 }, s);
    if (slate) chalk.style.stroke = "var(--fg)", chalk.setAttribute("stroke-width", 1);
    var mg = el("g", {}, s);
    hd.marks = []; hd.box = { x: x, y: y, w: w, h: h }; hd.center = { x: x + w / 2, y: y + h / 2 };
    function appear(tl, t, d) {
      if (slab) K.ft(tl, slab, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, t);
      K.draw(tl, t, outer, { dur: d, ease: "power1.inOut" }); K.draw(tl, t + d * 0.35, inner, { dur: d * 0.8, ease: "power1.inOut" });
      K.ft(tl, ledge, { opacity: 1, attr: { width: 0 } }, { opacity: 1, attr: { width: w + 40 }, duration: d * 0.6, ease: "power2.out" }, t + d * 0.3);
      K.ft(tl, chalk, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, t + d * 0.9);
      return t + d * 1.1;
    }
    hd["in"] = function (tl, t, q) { return appear(tl, t, (q && q.dur) || 0.8); };
    hd.show = function (tl, t) {
      if (slab) tl.set(slab, { opacity: 1 }, t);
      tl.set([outer, inner], { strokeDashoffset: 0 }, t); tl.set([ledge, chalk], { opacity: 1 }, t); tl.set(ledge, { attr: { width: w + 40 } }, t);
      return t;
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    hd.gapBracket = function (tl, t, q) {
      q = q || {}; var b = K.bracket(parent, { x1: q.x1 == null ? 640 : q.x1, x2: q.x2 == null ? 760 : q.x2, y: q.y == null ? 440 : q.y, h: q.h || 22, width: 4, color: "fg" });
      b["in"](tl, t, { dur: 0.6 }); hd.bracket = b; return b;
    };
    hd.push = function (tl, t, q) { q = q || {}; return K.cam.to(tl, t, { x: hd.center.x, y: hd.center.y, zoom: q.to || 1.25 }, { dur: q.dur || 4, ease: q.ease || "power1.inOut" }); };
    hd.strokes = function (tl, t, q) {
      q = q || {}; var n = q.n || 6, each = q.each || 0.15, gap = q.gap == null ? 0.05 : q.gap, A = q.area || { x: x + 44, y: y + 46, w: w - 88, h: h * 0.5 };
      var r2 = K.rng((q.seed || 7) + hd.marks.length), end = t, pitch = Math.min(40, A.h / Math.max(1, n));
      for (var i = 0; i < n; i++) {
        var len = A.w * (0.3 + 0.55 * r2()), x0 = A.x + (q.from === "tr" ? A.w - len : 0), yy = A.y + i * pitch + j(1.5);
        var p = K.drawable(el("path", { d: "M" + f(x0) + " " + f(yy) + " L" + f(x0 + len * 0.5) + " " + f(yy + j(2)) + " L" + f(x0 + len) + " " + f(yy + j(2)), fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:" + chalkC }, mg));
        hd.marks.push(p); K.draw(tl, t + i * (each + gap), p, { dur: each, ease: "none" }); end = t + i * (each + gap) + each;
      }
      return end;
    };
    hd.wipe = function (tl, t, q) {
      q = q || {}; var d = q.dur || 0.6, n = hd.marks.length;
      hd.marks.forEach(function (p, i) { K.ft(tl, p, { strokeDashoffset: 0 }, { strokeDashoffset: 1100, duration: d * 0.55, ease: "power1.in", autoRound: false }, t + (n > 1 ? i / (n - 1) : 0) * d * 0.45); });
      return t + d;
    };
    return hd;
  };
})(window.EP);
