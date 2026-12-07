/* N-LINES (storyboard section 3, N-LINES): EP.lines.  OWNER: B2, and only B2 edits this file.
   Used by: ch01, ch07, ch08, ch09, ch10, ch11 (they load assets/ep/comp/n_lines.js and call EP.lines; they never edit it).
   STATUS: BUILT (B2, 2026-12-07).

   THE FIELD. 425,100 pages of 40 lines = 17,004,000 lines, laid in 1300 columns x 327 rows (a page cell is 30 x 40 u, gaps 4 u across,
   6 u down; u = one line pitch). The page grid is wide (44,200 x 15,042 u) so the whole field fits the frame as a band 1520 x 517 px.
   Lines are bars 0.14 u tall, ragged (0.35 to 1.0 of the page width, K.rng(17)), every 6th to 11th line indented 2 u; never text.
   Multi-resolution by the view scale s (px per u), crossfaded: explicit bars (s > 1.8, a 16 x 8 window of pages), a tiled super-page of
   bars (s from 0.18 up), page rectangles at ink density (0.04 to 0.5), a screen-space texture (below 0.09: the field as a fine grey
   texture). The first line carries a small hollow tick box (24 px) while it is big.

   var L = EP.lines(parent, opts)       parent = a K.scene; the part is full-frame (0,0, 1920 x 1080), so positions are frame px.
     opts: {color:'fg2' (grey, until checked), hidden:false (start invisible; L.in fades it), clip:{x,y,w,h} (frame px, show the
            field only inside this box), skipFirst:false (first line absent: state d, its slot is outlined dashed), id}
     L.one(tl,t,{dur:0.001})            state a: ONE grey line about 1300 px long at reading size (s = 47), tick box at its left.
     L.pull(tl,t,{dur:2.8})             pull-back from one line to the whole field: one exponential move (log scale, power2.inOut);
                                        returns end time. The field ends at x 200..1720, y 270..787 (view EP.lines.FIELD).
     L.view(tl,t,{s,px,py},{dur,ease})  any move: s px per u, (px,py) = frame position of the field's top-left corner. Chronological.
                                        L.cur = the current end view; L.at(wx,wy) = frame px of a world point (u) in the end view.
     L.setView(tl,t,{s,px,py})          instant.
     L.in(tl,t,{dur}) / L.out(tl,t)     fade the part.
     L.check(tl,t,{dur:2.4})            state b: an INK copy of the field is revealed top to bottom (call at the field view).
     L.tick(tl,t,{dur:0.4})             the hand-drawn ink tick (two strokes, 160 px) at the field's lower right; L.tickAt(x,y) to move it.
     L.inkNow(tl,t)                     the field is ink already (no wipe).  L.greyNow(tl,t) back to grey.
     L.place(tl,t,{x,y,scale,dur,ease,origin}) move / scale the whole part with a GSAP transform (state c: small, at left, on ink, etc.);
                                        offsets are relative to its layout position; scale about `origin` (default "960px 540px").
     L.numeral(tl,t,{x,y,size,align,valign}) creates (at build time) and brings in `> 17 000 000` (ink, 96 px, lining, counts 0 words).
     L.slot(tl,t)                       fades in the dashed outline of the (skipped) first line, for skipFirst:true (state d).
     L.toFirst(tl,t,{s,dur})            view with the first line centred at mid-frame at scale s (state d: s 1.2 shows the top page).
     L.screenFirst()                    {x,y,w,h} of the first line in the end view (for a rule from the N-CARD).
   Colours only through CSS variables: grey = var(--fg2), ink = var(--fg); on an ink ground the same part is paper-coloured. */
window.EP = window.EP || {};
(function (EP) {
  var NS = "http://www.w3.org/2000/svg";
  var PW = 30, PH = 40, GX = 4, GY = 6, CX = PW + GX, CY = PH + GY, COLS = 1300, ROWS = 327;
  var WW = COLS * CX, WH = ROWS * CY, TW = 6, TH = 4, S0 = 47, S1 = 1520 / WW;
  var FIELD = { s: S1, px: 200, py: 270 };
  var ONE = { s: S0, px: 300, py: 540 - 0.5 * S0 };
  var PG = null, PGS = null;
  function f(n) { return (Math.round(n * 1000) / 1000).toString(); }
  function ramp(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function pages() {
    if (PG) return PG;
    var r = K.rng(17); PG = [];
    for (var p = 0; p < TW * TH; p++) {
      var ls = [], nx = 6 + Math.floor(r() * 6), tot = 0;
      for (var k = 0; k < PH; k++) {
        var len = (0.35 + 0.65 * r()) * PW, ind = 0;
        if (k === nx) { ind = 2; len = Math.min(len, PW - 2); nx += 6 + Math.floor(r() * 6); }
        if (p === 0 && k === 0) { len = 0.92 * PW; ind = 0; }
        ls.push([ind, k + 0.43, len]); tot += len;
      }
      PG.push({ ls: ls, d: tot / (PH * PW) });
    }
    return PG;
  }
  function pagePath(pg, ox, oy, skip) {
    var d = "";
    pg.ls.forEach(function (l, k) { if (skip && k === 0) return; d += "M" + f(ox + l[0]) + " " + f(oy + l[1]) + "h" + f(l[2]) + "v0.14h" + f(-l[2]) + "z"; });
    return d;
  }
  /* screen-space far view: schematic rows of writing. Row pitch 8 px, stroke 3 px, each row a few dashes of different lengths,
     ragged right edge, occasional indents, a gap between blocks of 30 rows. Flat fill, no noise. */
  function texTile(defs, id, fillVar) {
    var PWd = 124, GAP = 26, NP = 4, NB = 2, NR = 30, PT = 8, BH = NR * PT + 16, r = K.rng(1717), d = "";
    var p = el("pattern", { id: id, patternUnits: "userSpaceOnUse", width: NP * (PWd + GAP), height: NB * BH }, defs);
    for (var b = 0; b < NB; b++) for (var q = 0; q < NP; q++) {
      var nxt = 3 + Math.floor(r() * 5), ox = q * (PWd + GAP), oy = b * BH;
      for (var row = 0; row < NR; row++) {
        var ind = 0; if (row === nxt) { ind = 12; nxt += 5 + Math.floor(r() * 5); }
        var end = PWd * (0.4 + 0.6 * r()), x = ind, y = oy + row * PT + 2.5;
        while (x < end - 6) {
          var w = Math.min(end - x, 12 + r() * 38);
          if (w >= 8) d += "M" + f(ox + x) + " " + f(y) + "h" + f(w) + "v3h" + f(-w) + "z";
          x += w + 6 + r() * 4;
        }
      }
    }
    el("path", { d: d, style: "fill:" + fillVar }, p);
  }
  var UID = 0;

  EP.lines = function (parent, o) {
    o = o || {}; var uid = "nl" + (++UID), PGs = pages(), skip = !!o.skipFirst;
    var hd = K.obj(parent, "n-lines", { show: true, id: o.id });
    if (o.hidden) hd.el.style.opacity = "0";
    hd.el.setAttribute("data-words", "0");
    var s = K.svgIn(hd.el, 1920, 1080), colv = K.col(o.color || "fg2");
    s.style.setProperty("--lc", colv);
    var defs = el("defs", {}, s), root = el("g", {}, s);
    if (o.clip) { var cp = el("clipPath", { id: uid + "c" }, defs); el("rect", { x: o.clip.x, y: o.clip.y, width: o.clip.w, height: o.clip.h }, cp); root.setAttribute("clip-path", "url(#" + uid + "c)"); }
    /* patterns */
    var pb = el("pattern", { id: uid + "b", patternUnits: "userSpaceOnUse", width: TW * CX, height: TH * CY }, defs);
    var pp = el("pattern", { id: uid + "p", patternUnits: "userSpaceOnUse", width: TW * CX, height: TH * CY }, defs);
    var avg = 0; PGs.forEach(function (g) { avg += g.d; }); avg /= PGs.length;
    PGs.forEach(function (g, i) {
      var ox = (i % TW) * CX, oy = Math.floor(i / TW) * CY;
      el("path", { d: pagePath(g, ox, oy, skip), style: "fill:var(--lc)" }, pb);
      el("rect", { x: ox, y: oy, width: PW, height: PH, style: "fill:var(--lc);fill-opacity:" + f(0.26 * g.d / avg) }, pp);
    });
    texTile(defs, uid + "t", "var(--lc)");
    texTile(defs, uid + "ti", "var(--fg)");
    var tpA = defs.querySelector("#" + uid + "t"), tpB = defs.querySelector("#" + uid + "ti");
    /* the world group (scaled by s) */
    var gW = el("g", {}, root);
    var rBars = el("rect", { x: 0, y: 0, width: WW, height: WH, fill: "url(#" + uid + "b)" }, gW);
    var rPag = el("rect", { x: 0, y: 0, width: WW, height: WH, fill: "url(#" + uid + "p)" }, gW);
    var gExp = el("g", {}, gW);
    for (var r = 0; r < 8; r++) for (var c = 0; c < 16; c++) {
      var pg = PGs[(r % TH) * TW + (c % TW)];
      el("path", { d: pagePath(pg, c * CX, r * CY, skip), style: "fill:var(--lc)" }, gExp);
    }
    var slotR = el("rect", { x: -0.5, y: 0.05, width: 0.92 * PW + 1, height: 0.9, fill: "none", "stroke-width": 2.5, "stroke-dasharray": "9 7", "vector-effect": "non-scaling-stroke", style: "stroke:var(--fg2)", opacity: 0 }, gW);
    /* screen-space texture and its ink copy */
    var rD = el("rect", { x: 0, y: 0, width: 10, height: 10, fill: "url(#" + uid + "t)" }, root);
    var rI = el("rect", { x: 0, y: 0, width: 10, height: 0, fill: "url(#" + uid + "ti)" }, root);
    var box = el("rect", { width: 24, height: 24, fill: "none", "stroke-width": 2.5, style: "stroke:var(--lc)" }, root);
    /* the tick: a paper halo under two ink strokes */
    var tickG = el("g", {}, s);
    var tk = "M0 96 L46 150 L160 0";
    var halo = K.drawable(el("path", { d: tk, fill: "none", "stroke-width": 16, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--bg)" }, tickG));
    var tkp = K.drawable(el("path", { d: tk, fill: "none", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--fg)" }, tickG));
    var tx = 1556, ty = 640; tickG.setAttribute("transform", "translate(" + tx + " " + ty + ")");
    var S = { ls: Math.log(S0), px: ONE.px, py: ONE.py, ck: 0 };
    hd.cur = { s: S0, px: ONE.px, py: ONE.py };
    hd.state = S;
    function render() {
      var sc = Math.exp(S.ls), px = S.px, py = S.py;
      var gs = window.gsap && window.gsap.getProperty ? Number(window.gsap.getProperty(hd.el, "scale")) : 1; if (!(gs > 0)) gs = 1;
      var e = sc * Math.min(gs, 1);  /* effective on-screen scale: a part shrunk with place() reads the far view sooner */
      gW.setAttribute("transform", "translate(" + f(px) + " " + f(py) + ") scale(" + sc + ")");
      var eo = ramp(e, 1.8, 3.0), bo = 1 - ramp(e, 3.0, 3.6), po = ramp(e, 0.04, 0.09) * (1 - ramp(e, 0.18, 0.5)), do_ = 1 - ramp(e, 0.04, 0.09);
      var barsMid = ramp(e, 0.18, 0.5) * bo;
      gExp.setAttribute("display", sc >= 1.7 ? "inline" : "none"); gExp.setAttribute("opacity", eo);
      rBars.setAttribute("display", sc <= 3.7 ? "inline" : "none"); rBars.setAttribute("opacity", barsMid.toFixed(3));
      rPag.setAttribute("display", po > 0.002 ? "inline" : "none"); rPag.setAttribute("opacity", po.toFixed(3));
      slotR.setAttribute("opacity", S.slot == null ? 0 : S.slot);
      var pk = 1; if (gs < 1) pk = Math.min(3.5, 1 / gs);
      var ptr = "scale(" + f(pk) + ")"; tpA.setAttribute("patternTransform", ptr); tpB.setAttribute("patternTransform", ptr);
      var dw = WW * sc, dh = WH * sc;
      rD.setAttribute("x", f(px)); rD.setAttribute("y", f(py)); rD.setAttribute("width", f(dw)); rD.setAttribute("height", f(dh));
      rD.setAttribute("opacity", do_.toFixed(3)); rD.setAttribute("display", do_ > 0.002 ? "inline" : "none");
      rI.setAttribute("x", f(px)); rI.setAttribute("y", f(py)); rI.setAttribute("width", f(dw)); rI.setAttribute("height", f(dh * S.ck));
      rI.setAttribute("opacity", S.ck > 0 ? do_.toFixed(3) : 0);
      var bx = ramp(sc, 6, 15) * (skip ? 0 : 1);
      box.setAttribute("x", f(px - 40)); box.setAttribute("y", f(py + 0.5 * sc - 12)); box.setAttribute("opacity", bx.toFixed(3));
    }
    hd.render = render; render();
    hd.at = function (wx, wy) { var c = hd.cur; return { x: c.px + wx * c.s, y: c.py + wy * c.s }; };
    hd.screenFirst = function () { var a = hd.at(0, 0.43), c = hd.cur; return { x: a.x, y: a.y, w: 0.92 * PW * c.s, h: 0.14 * c.s }; };
    hd.view = function (tl, t, v, q) {
      q = q || {}; var a = hd.cur, b = { s: v.s == null ? a.s : v.s, px: v.px == null ? a.px : v.px, py: v.py == null ? a.py : v.py }, dur = q.dur == null ? 1.6 : q.dur;
      K.drive(tl, t, S, { ls: Math.log(a.s), px: a.px, py: a.py }, { ls: Math.log(b.s), px: b.px, py: b.py }, dur, q.ease || "power2.inOut", render);
      hd.cur = b; return t + dur;
    };
    hd.setView = function (tl, t, v) { return hd.view(tl, t, v, { dur: 0.001, ease: "none" }); };
    hd.one = function (tl, t, q) { hd.setView(tl, 0, ONE); return K.fadeIn(tl, t, hd.el, { dur: (q && q.dur) || 0.001 }); };
    hd.pull = function (tl, t, q) { q = q || {}; return hd.view(tl, t, FIELD, { dur: q.dur || 2.8, ease: q.ease || "power2.inOut" }); };
    hd.toFirst = function (tl, t, q) { q = q || {}; var sc = q.s || 1.2; return hd.view(tl, t, { s: sc, px: 960 - 0.46 * PW * sc, py: 540 - 0.5 * sc }, { dur: q.dur == null ? 1.2 : q.dur, ease: q.ease }); };
    hd["in"] = function (tl, t, q) { return K.fadeIn(tl, t, hd.el, q); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    hd.check = function (tl, t, q) { q = q || {}; return K.drive(tl, t, S, { ck: 0 }, { ck: 1 }, q.dur || 2.4, "none", render); };
    hd.inkNow = function (tl, t) { return K.drive(tl, t, S, { ck: 0 }, { ck: 1 }, 0.001, "none", render); };
    hd.greyNow = function (tl, t) { return K.drive(tl, t, S, { ck: 1 }, { ck: 0 }, 0.001, "none", render); };
    hd.slot = function (tl, t, q) { return K.drive(tl, t, S, { slot: 0 }, { slot: 1 }, (q && q.dur) || 0.5, "power1.out", render); };
    hd.tickAt = function (x, y) { tickG.setAttribute("transform", "translate(" + f(x) + " " + f(y) + ")"); };
    hd.tick = function (tl, t, q) { q = q || {}; var d = q.dur || 0.4; K.draw(tl, t, halo, { dur: d, ease: "power2.out" }); return K.draw(tl, t, tkp, { dur: d, ease: "power2.out" }); };
    hd.tickOut = function (tl, t) { return K.fadeOut(tl, t, tickG, { dur: 0.3 }); };
    hd.place = function (tl, t, q) {
      q = q || {}; var dur = q.dur == null ? 0.9 : q.dur;
      K.ft(tl, hd.el, { x: hd._px || 0, y: hd._py || 0, scale: hd._ps || 1, transformOrigin: q.origin || "960px 540px" },
        { x: q.x == null ? (hd._px || 0) : q.x, y: q.y == null ? (hd._py || 0) : q.y, scale: q.scale == null ? (hd._ps || 1) : q.scale, transformOrigin: q.origin || "960px 540px", duration: Math.max(dur, 0.001), ease: q.ease || "power3.inOut" }, t);
      K.drive(tl, t, S, { pz: 0 }, { pz: 1 }, Math.max(dur, 0.001), "none", render);
      hd._px = q.x == null ? (hd._px || 0) : q.x; hd._py = q.y == null ? (hd._py || 0) : q.y; hd._ps = q.scale == null ? (hd._ps || 1) : q.scale;
      return t + dur;
    };
    hd.numeral = function (tl, t, q) {
      q = q || {};
      var n = K.num(parent, { x: q.x == null ? 1720 : q.x, y: q.y == null ? 250 : q.y, text: "> 17 000 000", size: q.size || 96, align: q.align || "right", valign: q.valign || "bottom" });
      n.el.classList.add("k-lining"); n["in"](tl, t, { dur: q.dur == null ? 0.4 : q.dur });
      hd.num = n; return n;
    };
    return hd;
  };
  EP.lines.FIELD = FIELD; EP.lines.ONE = ONE; EP.lines.WORLD = { w: WW, h: WH, cols: COLS, rows: ROWS, lines: COLS * ROWS * PH };
  /* EP.lines.texture(parent,{x,y,w,h,color:'fg2',ink:false,opacity}) : a flat rectangle of the far-away texture (the field seen from
     a distance), used by N-ORDER and N-SHRINK. Returns a K.obj whose .el can be moved or scaled; texture.in / .out fade it. */
  EP.lines.texture = function (parent, o) {
    var uid = "nlt" + (++UID), hd = K.obj(parent, "n-lines-tex", { x: o.x, y: o.y, w: o.w, h: o.h });
    hd.el.setAttribute("data-words", "0");
    var s = K.svgIn(hd.el, o.w, o.h), defs = el("defs", {}, s);
    texTile(defs, uid, K.col(o.color || (o.ink ? "fg" : "fg2")));
    el("rect", { x: 0, y: 0, width: o.w, height: o.h, fill: "url(#" + uid + ")", opacity: o.opacity == null ? 1 : o.opacity }, s);
    el("rect", { x: 1, y: 1, width: o.w - 2, height: o.h - 2, fill: "none", "stroke-width": 3, style: "stroke:" + K.col(o.color || (o.ink ? "fg" : "fg2")) }, s);
    hd["in"] = function (tl, t, q) { return K.fadeIn(tl, t, hd.el, q); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
})(window.EP);
