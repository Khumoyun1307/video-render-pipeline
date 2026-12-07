/* N-NOTE (storyboard section 3, N-NOTE): EP.note.  OWNER: B3, and only B3 edits this file.
   Used by: ch07 (they load assets/ep/comp/n_note.js and call EP.note; they never edit it).
   A small paper leaf folded in four (two crease lines, alternate panels washed), a pin at the top. No text.

   var n = EP.note(parent, { x: 960, y: 680, w: 220, ground: "ink" | "paper" });
       x, y = centre of the leaf (world px), w = leaf width (height = w * 300 / 220; 220 x 300 by default; the small form is w 60 -> 60 x 82).
       ground "ink" (default): a paper leaf on the ink ground; "paper": a leaf with an ink outline on paper.
   n.land(tl, t, {dur: 0.3})            (a) 4.08: lands with a settle (y -20 -> 0, rotation 2 -> -1 degrees); returns t + dur
   n.show(tl, t)                        the leaf stands, settled (rotation -1), from t on
   n["in"](tl, t, {dur: 0.3}) / n.out(tl, t, {dur})   plain fade (the small form on paper)
   n.pullBack(tl, t, {dur: 2.4, fade: [handles or elements that leave in the first 0.3 s]})
                                        (b) 4.09: the world scales 1.0 -> 0.08 about the note (the camera, power2.inOut) leaving an 18 px note
                                        alone in a thin frame of empty ink; returns t + dur. The caller puts the camera back (K.cam.set) at its next cut.
   n.thread(tl, t, {x, y, dur: 0.8, cx, cy})    4.11: a 2 px thread draws from the leaf's right edge to (x, y), e.g. the field's first line (optional control point cx, cy); returns its path handle
   Colours only through CSS variables. Deterministic (K.rng(4) hand jitter). The camera is the only thing moved by pullBack. */
window.EP = window.EP || {};
(function (EP) {
  var ft = K.ft;
  EP.note = function (parent, o) {
    o = o || {};
    var W = o.w || 220, Hh = W * 300 / 220, cx = o.x == null ? 960 : o.x, cy = o.y == null ? 680 : o.y, ink = o.ground !== "paper";
    var line = ink ? "var(--bg)" : "var(--fg)", fill = ink ? "var(--fg)" : "var(--bg)";
    var k = 220 / W;                                  /* viewBox units per screen px */
    var hd = K.obj(parent, "ep-note", { x: cx - W / 2, y: cy - Hh / 2, w: W, h: Hh });
    var s = K.svgIn(hd.el, W, Hh);
    s.setAttribute("width", W); s.setAttribute("height", Hh); s.setAttribute("viewBox", "0 0 220 300");
    var r = K.rng(4), j = function () { return (r() - 0.5) * 3; };
    var P = [[0 + j(), 0 + j()], [220 + j(), 0 + j()], [220 + j(), 300 + j()], [0 + j(), 300 + j()]];
    var pts = P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); });
    var wash = ink ? "var(--bg)" : "var(--fg)", wo = ink ? 0.08 : 0.07;
    K.sv("path", { d: "M" + pts.join(" L") + " Z", style: "fill:" + fill + ";stroke:" + line, "stroke-width": 2.5 * k, "stroke-linejoin": "miter" }, s);
    /* alternate panels: top-right and bottom-left are washed */
    K.sv("rect", { x: 110, y: 0, width: 110, height: 150, style: "fill:" + wash, "fill-opacity": wo }, s);
    K.sv("rect", { x: 0, y: 150, width: 110, height: 150, style: "fill:" + wash, "fill-opacity": wo }, s);
    var cw = Math.max(1.2, 1.4 * k);
    K.sv("path", { d: "M110 0 V300 M0 150 H220", fill: "none", "stroke-width": cw, style: "stroke:" + line }, s);
    /* pin: an outline circle with a shaft, top centre */
    K.sv("path", { d: "M110 26 V50", fill: "none", "stroke-width": Math.max(2, 2 * k), style: "stroke:" + line }, s);
    K.sv("circle", { cx: 110, cy: 18, r: 9 * Math.max(1, k * 0.6), style: "fill:" + fill + ";stroke:" + line, "stroke-width": Math.max(2, 2.5 * k) }, s);
    gsap.set(hd.el, { rotation: -1 });
    hd.land = function (tl, t, q) {
      var d = (q && q.dur) || 0.3;
      ft(tl, hd.el, { y: -20, rotation: 2, opacity: 0 }, { y: 0, rotation: -1, opacity: 1, duration: d, ease: "power2.out" }, t);
      return t + d;
    };
    hd.show = function (tl, t) { tl.set(hd.el, { opacity: 1, y: 0, rotation: -1 }, t); return t; };
    hd["in"] = function (tl, t, q) { var d = (q && q.dur) || 0.3; ft(tl, hd.el, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t); return t + d; };
    hd.out = function (tl, t, q) { return K.exit(tl, t, hd, q); };
    hd.cx = cx; hd.cy = cy;
    hd.pullBack = function (tl, t, q) {
      q = q || {}; var d = q.dur || 2.4;
      (q.fade || []).forEach(function (e) { K.fadeOut(tl, t, e.el || e, { dur: 0.3 }); });
      /* a thin frame round the whole world, drawn on the ink: it shows only as the world shrinks to it */
      var fr = K.obj(parent, "ep-note-frame", { x: 0, y: 0, w: 1920, h: 1080 });
      var fs = K.svgIn(fr.el, 1920, 1080);
      K.sv("rect", { x: 0, y: 0, width: 1920, height: 1080, fill: "none", "stroke-width": 12, style: "stroke:var(--fg)" }, fs);
      fr.el.style.display = "none";
      K.cam.to(tl, t, { x: cx, y: cy, zoom: 0.08 }, { dur: d, ease: "power2.inOut" });
      return t + d;
    };
    hd.thread = function (tl, t, q) {
      var x1 = cx + W / 2 - 2, y1 = cy, x2 = q.x, y2 = q.y;
      var th = K.obj(parent, "ep-note-thread", { x: 0, y: 0, show: true });
      var ts = K.svgIn(th.el, 10, 10);
      var path = K.drawable(K.sv("path", { d: "M" + x1 + " " + y1 + " Q" + (q.cx != null ? q.cx : (x1 + x2) / 2) + " " + (q.cy != null ? q.cy : Math.min(y1, y2) - 70) + " " + x2 + " " + y2, fill: "none", "stroke-width": 3, "stroke-linecap": "round", style: "stroke:var(--fg)" }, ts));
      K.draw(tl, t, path, { dur: q.dur || 0.8 });
      return { el: th.el, path: path };
    };
    return hd;
  };
})(window.EP);
