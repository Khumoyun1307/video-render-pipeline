/* =====================================================================
   Jizzakhiy Academy - SHORTS KIT: helpers of the two flat looks (load after kit.js)
   test look   : K.stimulus   one big centred word, the dark test ground
   poster look : K.numeral    huge numerals;  K.line  thick drawn lines;  K.slab  flat colour blocks
   Colours come from CSS variables (kit.css :root: --test-*, --poster-*), so an episode-style library restyles a look in ep.css.
   Everything is deterministic (no Math.random, no Date, no timers). Flat colour only: no glow, glass, blur, gradient or shadow.
   ===================================================================== */
(function () {
  "use strict";
  var K = window.K;
  if (!K || !K.obj || !K.ft) { (window.K && K.fail ? K.fail : console.error)("[looks] load kit.js before looks.js"); return; }
  var mk = K.mk, sv = K.sv, ft = K.ft, obj = K.obj;
  var NS = "http://www.w3.org/2000/svg";

  /* ---- test look: K.stimulus(parent, { text, size, color, x, y, w, h, hi }) ----
     One word, big, centred in the safe area (x centre 540, y centre 860), widest 780 px so it stays left of the 150 px strip.
     size: default 260, reduced (unless size is given AND fit:false) so the word fits the width (a rough width of 0.66 em per capital letter).
     color: 'ink' (default, the test ink), 'hi' (the highlight), or any CSS colour (a Stroop-style word in its own ink).
     s.in(tl,t,{from:'pop'|'fade'|'drop'}), s.swap(tl,t,'NEW') changes the word at t (hard cut), s.recolor(tl,t,color). */
  K.stimulus = function (parent, o) {
    o = o || {};
    var text = o.text == null ? "" : String(o.text), w = o.w || K.SAFE.maxW, h = o.h || 420;
    var size = o.size || 260;
    if (o.fit !== false) size = Math.min(size, Math.floor(w / (Math.max(1, text.length) * 0.66)));
    var hd = obj(parent, "k-stim", { x: K.SAFE.cx - w / 2 + (o.dx || 0), y: (o.y == null ? K.SAFE.cy : o.y) - h / 2, w: w, h: h, show: o.show, id: o.id });
    var t = mk("div", "k-stim-t", hd.el, text);
    t.style.fontSize = size + "px";
    var paint = function (c) { return !c || c === "ink" ? "var(--test-ink)" : c === "hi" ? "var(--test-hi)" : K.C[c] || c; };
    t.style.color = paint(o.color);
    hd.t = t; hd.size = size;
    hd["in"] = function (tl, tt, k) { return K.enter(tl, tt, hd, { from: (k && k.from) || "pop", dur: k && k.dur }); };
    hd.swap = function (tl, tt, newText, c) { tl.set(t, { textContent: newText }, tt); if (c) tl.set(t, { color: paint(c) }, tt); return tt; };
    hd.recolor = function (tl, tt, c) { tl.set(t, { color: paint(c) }, tt); return tt; };
    return hd;
  };

  /* ---- poster look: K.numeral(parent, { text, size, color, x, y, w, align }) ----
     Huge numerals (default 420 px, heavy: Inter SemiBold with a text stroke that thickens it), tight leading. color: 'ink' (poster black, default),
     'paper' (poster-paper), 'hi' (poster-hi) or a CSS colour. Pair a numeral with its denominator in the same card ("37%" with what it is a share of).
     Width of a numeral is about 0.62 em per digit: 780 px holds "37%" at 420. */
  K.numeral = function (parent, o) {
    o = o || {};
    var hd = obj(parent, "k-numeral", { x: o.x == null ? 60 : o.x, y: o.y == null ? 600 : o.y, w: o.w || K.SAFE.maxW, show: o.show, id: o.id });
    var size = o.size || 420;
    hd.el.textContent = o.text == null ? "" : String(o.text);
    hd.el.style.fontSize = size + "px";
    hd.el.style.webkitTextStroke = (size * 0.03).toFixed(1) + "px currentColor";
    hd.el.style.textAlign = o.align || "left";
    hd.el.style.color = !o.color || o.color === "ink" ? "var(--poster-ink)" : o.color === "paper" ? "var(--poster-paper)" : o.color === "hi" ? "var(--poster-hi)" : o.color;
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop", dur: k && k.dur }); };
    return hd;
  };

  /* ---- poster look: K.line(parent, { pts:[[x,y],...], w:14, color, join:'miter'|'round', cap:'butt'|'round', close, id }) ----
     Thick flat line (poster black by default), a polyline in parent px. l.draw(tl,t,{dur}) draws it on; it starts hidden. l.path = the SVG path. */
  K.line = function (parent, o) {
    var pts = o.pts || [[0, 0], [100, 0]];
    var hd = obj(parent, "k-line", { x: 0, y: 0, w: 1, h: 1, show: true, id: o.id });
    hd.el.style.left = "0px"; hd.el.style.top = "0px"; hd.el.style.width = K.W + "px"; hd.el.style.height = K.H + "px"; hd.el.style.pointerEvents = "none";
    hd.el.setAttribute("data-layout-ignore", "");
    var s = K.svgIn(hd.el, K.W, K.H);
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + (o.close ? " Z" : "");
    var p = sv("path", { d: d, fill: o.fill || "none", stroke: o.color ? (o.color === "paper" ? "var(--poster-paper)" : o.color === "hi" ? "var(--poster-hi)" : o.color) : "var(--poster-ink)", "stroke-width": o.w || 14,
      "stroke-linejoin": o.join || "miter", "stroke-linecap": o.cap || "butt" }, s);
    K.drawable(p);
    hd.path = p;
    hd.draw = function (tl, t, k) { return K.draw(tl, t, p, { dur: (k && k.dur) || 0.6 }); };
    hd.undraw = function (tl, t, k) { K.undraw(tl, t, p, k); };
    return hd;
  };

  /* ---- poster look: K.slab(parent, { x, y, w, h, color, text, size, ink }) ----
     A flat block (no shadow, no gradient): a light card ('paper'), a black block ('ink') or any colour; optional centred text. s.in(tl,t) pops it. */
  K.slab = function (parent, o) {
    var hd = obj(parent, "k-slab", { x: o.x, y: o.y, w: o.w || 400, h: o.h || 200, rot: o.rot, show: o.show, id: o.id });
    var c = o.color || "paper";
    hd.el.style.background = c === "paper" ? "var(--poster-paper)" : c === "ink" ? "var(--poster-ink)" : c === "hi" ? "var(--poster-hi)" : c;
    if (o.radius != null) hd.el.style.borderRadius = o.radius + "px";
    if (o.text != null) {
      var t = mk("div", "k-slab-t", hd.el, String(o.text));
      t.style.fontSize = (o.size || 64) + "px";
      t.style.color = o.ink || (c === "ink" ? "var(--poster-paper)" : "var(--poster-ink)");
    }
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "pop", dur: k && k.dur }); };
    return hd;
  };
})();
