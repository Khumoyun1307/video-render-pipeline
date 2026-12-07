/* N-CATALOGUE (storyboard section 3, N-CATALOGUE): EP.catalogue.  OWNER: B4, and only B4 edits this file.
   Used by: ch11 (they load assets/ep/comp/n_catalogue.js and call EP.catalogue; they never edit it). STATUS: BUILT (B4, 2026-12-07).

   var c = EP.catalogue(parent, { eqX: 960, eqY: 540, eqSize: 200 })     RC paper, no text but the equation's own symbols
   Methods (tl, t, opts) -> end time:
     c.a(tl, t, {dur:1.3})    7.06: the equation zeta(s) = 0 (drawn here, ink, centred at eqX, eqY, size eqSize: hide the N-EQ copy on this very frame)
                              gets a card outline drawn round it (760 x 440), and the whole card shrinks to scale 0.18 into the open drawer
                              of a cabinet that fades in around it. Returns the end time (the card then stands in the drawer).
     c.b(tl, t, {dur:3.8})    7.07: pull-back (K.drive, log scale 4.95 -> 1): the drawer is one of 48 drawer fronts (8 x 6) in a cabinet, the
                              cabinet one of four side by side; 9 drawers chosen by K.rng(7) slide open 8 px, staggered. Not all of them.
     c.out(tl, t, {dur})
   All lines are non-scaling-stroke, so the drawers stay drawn with the same pen at every scale. Deterministic, seek-safe, CSS-variable colours. */
window.EP = window.EP || {};
(function (EP) {
  var DW = 46, DH = 30, PX = 50, PY = 38, CW = 410, CH = 238, GAP = 24, LEFT = 104, TOP = 421, NCOL = 8, NROW = 6, NCAB = 4;
  var S0 = 4.95, SE = 2.2, OPEN = 14;
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  EP.catalogue = function (parent, o) {
    o = o || {};
    var eqX = o.eqX == null ? 960 : o.eqX, eqY = o.eqY == null ? 540 : o.eqY, eqSize = o.eqSize || 200;
    var hd = K.obj(parent, "n-catalogue", { x: 0, y: 0, show: true });
    var svg = K.svgIn(hd.el, 1920, 1080), defs = K.sv("defs", {}, svg), id = "ncat" + Math.round(eqX + eqY);
    var NS = { "vector-effect": "non-scaling-stroke" };
    function A(a) { return Object.assign({}, NS, a); }
    var INK = "stroke:var(--fg);fill:none", PAPER = "stroke:var(--fg);fill:var(--bg)";
    /* a closed drawer front, once: panel, handle, blank label frame */
    var sym = K.sv("g", { id: id + "-d" }, defs);
    K.sv("rect", A({ x: 0, y: 0, width: DW, height: DH, rx: 1.5, "stroke-width": 2.4, style: PAPER }), sym);
    K.sv("rect", A({ x: 15, y: 18, width: 16, height: 5, rx: 2.5, "stroke-width": 2, style: INK }), sym);
    K.sv("rect", A({ x: 13, y: 5, width: 20, height: 8, "stroke-width": 1.6, style: INK }), sym);

    var gW = K.sv("g", { opacity: 0 }, svg);
    var tgt = { c: 1, col: 4, row: 3 };
    function dxy(c, col, row) { return { x: LEFT + c * (CW + GAP) + 5 + col * PX, y: TOP + 5 + row * PY }; }
    var tp = dxy(tgt.c, tgt.col, tgt.row), P = { x: tp.x + DW / 2, y: tp.y + DH / 2 - 8 };      /* pivot: the middle of the card */
    var c, col, row, i = 0, opens = [], r = K.rng(7), pick = {}, n = 0;
    while (n < 9) { var k = Math.floor(r() * NCAB * NCOL * NROW); if (!pick[k] && k !== (tgt.c * NCOL * NROW + tgt.row * NCOL + tgt.col)) { pick[k] = 1; n++; } }
    for (c = 0; c < NCAB; c++) {
      K.sv("rect", A({ x: LEFT + c * (CW + GAP), y: TOP, width: CW, height: CH, rx: 3, "stroke-width": 4, style: PAPER }), gW);
      for (row = 0; row < NROW; row++) for (col = 0; col < NCOL; col++) {
        var q = dxy(c, col, row), idx = c * NCOL * NROW + row * NCOL + col, isT = (c === tgt.c && col === tgt.col && row === tgt.row);
        var g = K.sv("g", {}, gW);
        gsap.set(g, { x: q.x, y: q.y });
        var wedge = null;
        if (isT || pick[idx]) {
          wedge = K.sv("rect", A({ x: 0, y: 0, width: DW, height: OPEN, "stroke-width": 1.5, style: "stroke:var(--fg);fill:var(--fg)", opacity: isT ? 1 : 0 }), g);
        }
        if (isT) {
          /* the card in the open drawer (local units: 27.7 x 16, = N-CARD at scale 0.18 when the world is at S0) */
          var cw = 27.7, ch = 16, cx0 = (DW - cw) / 2;
          K.sv("rect", A({ x: cx0, y: -8, width: cw, height: ch, "stroke-width": 2.5, style: PAPER }), g);
          K.sv("path", A({ d: "M" + f1(cx0) + " " + f1(-8 + 2.6) + " h" + cw, "stroke-width": 1.8, style: INK }), g);
          var lg = "";
          for (var li = 0; li < 5; li++) lg += "M" + f1(cx0 + 1.4) + " " + f1(-8 + 5.6 + li * 1.7) + " h" + f1(cw - 2.8);
          K.sv("path", A({ d: lg, "stroke-width": 1, style: "stroke:var(--fg3);fill:none" }), g);
          var tx = K.sv("text", { x: DW / 2, y: -1.4, "text-anchor": "middle", "font-size": 7.3, style: "font-family:PMath,Plate,serif;fill:var(--fg)" }, g);
          tx.innerHTML = '<tspan style="font-family:PMathI,PMath,serif;font-style:italic">ζ</tspan>(<tspan style="font-family:PMathI,PMath,serif;font-style:italic">s</tspan>) = 0';
          hd.cardText = tx;
        }
        var panel = K.sv("use", { href: "#" + id + "-d" }, g);
        gsap.set(panel, { y: (isT ? OPEN : 0) });
        if (pick[idx]) opens.push({ idx: idx, panel: panel, wedge: wedge });
      }
    }
    var cardLocalCenter = { x: tp.x + DW / 2, y: tp.y + 0 };       /* card centre in world: drawer top + 0 */
    var st = { s: S0, cx: P.x, cy: P.y };
    function render() {
      gW.setAttribute("transform", "translate(960 540) scale(" + (Math.round(st.s * 1000) / 1000) + ") translate(" + f1(-st.cx) + " " + f1(-st.cy) + ")");
      if (hd.cardText) hd.cardText.style.opacity = String(Math.max(0, Math.min(1, (st.s - 2.2) / 1.5)));
    }
    render();

    /* the equation, its card outline and the shrink: an overlay in screen px */
    var ov = K.obj(hd, "n-cat-ov", { x: eqX - 380, y: eqY - 220, w: 760, h: 440 });
    gsap.set(ov.el, { transformOrigin: "380px 220px" });
    var osv = K.svgIn(ov.el, 760, 440);
    var frame = K.drawable(K.sv("path", { d: "M1.25 1.25 H758.75 V438.75 H1.25 Z", fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, osv));
    var eq = K.formula(ov, { x: 380, y: 220, html: K.tex.v("ζ") + "(" + K.tex.v("s") + ") = 0", size: eqSize, align: "center", valign: "middle" });
    var rule = K.drawable(K.sv("path", { d: "M1.25 68 H758.75", fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, osv));
    /* where the card ends up on screen at S0: world (cardLocalCenter) -> screen */
    var endX = 960 + (cardLocalCenter.x - P.x) * S0, endY = 540 + (cardLocalCenter.y - P.y) * S0;

    hd.a = function (tl, t, q) {
      var d = (q && q.dur) || 1.3, tw = 0.5;
      K.ft(tl, ov.el, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t);
      K.ft(tl, eq.el, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t);
      K.draw(tl, t, frame, { dur: tw, ease: "power2.out" });
      K.draw(tl, t + tw * 0.6, rule, { dur: 0.25 });
      var ts = t + tw + 0.05, ds = d - tw - 0.05;
      K.ft(tl, ov.el, { x: 0, y: 0, scale: 1 }, { x: endX - eqX, y: endY - eqY, scale: 0.18, duration: ds, ease: "power3.inOut" }, ts);
      K.ft(tl, gW, { opacity: 0 }, { opacity: 1, duration: ds * 0.6, ease: "power2.out" }, ts + ds * 0.2);
      K.ft(tl, ov.el, { opacity: 1 }, { opacity: 0, duration: 0.001 }, t + d);
      return t + d;
    };
    /* the pull-back proper: u runs 0 -> 1, s = S0^(1-u), the pivot slides to the frame centre */
    var U = { u: 0 };
    function renderU() { st.s = Math.exp(Math.log(S0) * (1 - U.u) + Math.log(SE) * U.u); st.cx = P.x + (960 - P.x) * U.u; st.cy = P.y + (TOP + CH / 2 - P.y) * U.u; render(); }
    hd.b = function (tl, t, q) {
      var d = (q && q.dur) || 3.8, j;
      K.drive(tl, t, U, { u: 0 }, { u: 1 }, d, "power2.inOut", renderU);
      var t0 = t + d * 0.25, gapT = (d * 0.6) / opens.length;
      for (j = 0; j < opens.length; j++) {
        var op = opens[j], ts = t0 + j * gapT;
        K.ft(tl, op.panel, { y: 0 }, { y: OPEN, duration: 0.35, ease: "power2.out" }, ts);
        K.ft(tl, op.wedge, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, ts);
      }
      return t + d;
    };
    hd.out = function (tl, t, q) { var d = (q && q.dur) || 0.4; K.ft(tl, svg, { opacity: 1 }, { opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };
    return hd;
  };
})(window.EP);
