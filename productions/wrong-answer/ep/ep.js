/* =====================================================================
   EPISODE LIBRARY - EP2 "Would You Say the Wrong Answer If Everyone Else Did?"
   Owner: Conformity Episode Producer. Loaded after kit.js (and people.js when integrated), before scene.js.
   Synced into every chapter as assets/ep/ (never edit the copies). Deterministic: no Math.random, Date or timers.

   What lives here (storyboard Part 1 and Part 5):
     EP.lineCard   the hero card, exact unit geometry (1 U = 4 px at scale 1), placements, guides, ghost reference
     EP.label      small framing labels (Illustration / Schematic), 32 px, never scaled
     EP.person     a character: K.person from the shared set when present, otherwise the stand-in (STANDIN, one place)
     EP.bubble     a speech or thought bubble: K.bubble when present, otherwise the stand-in
     EP.seatRow    the row of four fixed seats (Amir, Bea, Cole, You) with answers in seat order
     EP.yearDoor   the card that turns over to show a year
     EP.roundStrip, EP.tracks, EP.tokens, EP.slots   recurring diagram objects of later chapters
   Accent: set ONLY in ep.css (rose = said aloud). Only speech bubbles use it.
   ===================================================================== */
(function () {
  "use strict";
  var EP = (window.EP = {});
  var ft = K.ft, mk = K.mk, sv = K.sv;
  var INK = "#1c2540", INK2 = "#3f4558", CREAM = "#f1e9d6", CREAM2 = "#cdbfa3", GHOST = "#6fa9c2";
  function f2(n) { return String(Math.round(n * 1000) / 1000); }
  function dom(x) { return x && (x.body || x.el) ? (x.body || x.el) : x; }

  /* ---------------------------------------------------------------
     1. THE LINE CARD
     Card 290 x 145 U; every bar starts at x 50 U, is 6 U thick, flat ends.
     Reference 180 U (y 25), A 128 U (y 62.5), B 180 U (y 90), C 221 U (y 117.5). Letters Gelasio Bold 16 U, right edge x 37.5 U.
     The card is placed and sized ONLY by translate + uniform scale of its outer element (transform-origin 0 0).
     --------------------------------------------------------------- */
  var U = 4, CW = 290, CH = 145, LEFT = 50, TH = 6;
  var BARS = { R: { y: 25, len: 180 }, A: { y: 62.5, len: 128 }, B: { y: 90, len: 180 }, C: { y: 117.5, len: 221 } };
  var LETTER_MIN = 0.57;           /* below this scale the letters would fall under 36 px: they are hidden (Token) */
  EP.U = U; EP.BARS = BARS; EP.LETTER_MIN = LETTER_MIN;
  EP.PLACE = {
    home:  { x: 380, y: 250, scale: 1 },          /* bars 720 / 512 / 720 / 884 px, letters 64 px */
    room:  { x: 624, y: 125, scale: 0.58 },       /* card above the seat row; bottom at y 461.4; letters 37.1 px */
    mini:  { scale: 0.57 },                       /* x, y per scene; letters 36.5 px */
    ghost: { x: 496, y: 266, scale: 0.8 },        /* 15 % opacity texture behind the two columns */
    token: { scale: 0.3 }                         /* no letters, no label */
  };
  function place(p, o) {
    var b = typeof p === "string" ? EP.PLACE[p] : p || EP.PLACE.home, r = { x: b.x, y: b.y, scale: b.scale };
    if (o) { if (o.x != null) r.x = o.x; if (o.y != null) r.y = o.y; if (o.scale != null) r.scale = o.scale; }
    if (r.x == null || r.y == null || r.scale == null) throw new Error("[ep] lineCard placement needs x, y and scale");
    return r;
  }

  /* EP.lineCard(parent, {place:'home'|'room'|'mini'|'ghost'|'token'|{x,y,scale}, x, y, scale, ink, show, opacity, id})
     card.to(tl,t,{place|x,y,scale},{dur,ease})   uniform move/scale (letters fade out below 0.57 and back in above it)
     card.show(tl,t,{dur}) / card.hide(tl,t,{dur})
     card.labelAt(tl,t,{text,paper}) / card.labelOut(tl,t)   the 32 px framing label beside the card (never scaled)
     card.underline(tl,t,'A') -> path   card.ring(tl,t,'B') -> path   card.pulseRef(tl,t)   card.deepen(tl,t)
     card.guides(tl,t,{opacity,dur}) -> group   card.ghostOnto(tl,t,'B',{dur}) -> end time   card.ghostFlash(tl,t)   card.clearMarks(tl,t)
     card.endXY('C',{side:'left'|'right'}) -> {x,y} in parent px (current tracked placement)   card.rect() -> {x,y,w,h} */
  EP.lineCard = function (parent, o) {
    o = o || {};
    var p0 = place(o.place, o);
    var cls = "ep-card" + (o.ink ? " ep-card-ink" : "") + (o.place === "ghost" ? " ep-card-ghost" : "");
    var hd = K.obj(parent, cls, { x: p0.x, y: p0.y, w: CW * U, h: CH * U, show: o.show, id: o.id, z: o.z == null ? 3 : o.z });
    var el = hd.el, X0 = p0.x, Y0 = p0.y;
    gsap.set(el, { transformOrigin: "0px 0px", scale: p0.scale, x: 0, y: 0 });
    if (o.show && o.opacity != null) el.style.opacity = String(o.opacity);
    hd.st = { x: p0.x, y: p0.y, scale: p0.scale };
    hd.parentEl = dom(parent);

    var svg = sv("svg", { "class": "ep-bars", width: CW * U, height: CH * U, viewBox: "0 0 " + CW + " " + CH, "shape-rendering": "geometricPrecision" }, el);
    var gHalo = sv("g", {}, svg), gBars = sv("g", {}, svg), gMarks = sv("g", {}, svg);
    sv("line", { x1: 30, x2: 260, y1: 42.5, y2: 42.5, stroke: INK, "stroke-opacity": 0.25, "stroke-width": 0.5 }, gBars);
    hd.bars = {}; hd._fill = INK;
    Object.keys(BARS).forEach(function (k) {
      var b = BARS[k];
      hd.bars[k] = sv("rect", { x: LEFT, y: b.y - TH / 2, width: b.len, height: TH, fill: INK }, gBars);
    });
    /* letters: HTML so the text rules can measure them */
    var lw = mk("div", "", el); lw.style.position = "absolute"; lw.style.left = "0"; lw.style.top = "0";
    hd.lettersEl = lw; hd.letters = {};
    ["A", "B", "C"].forEach(function (k) {
      var d = mk("div", "ep-letter", lw, k);
      d.style.left = (37.5 * U - 120) + "px"; d.style.top = (BARS[k].y * U - 33) + "px";
      hd.letters[k] = d;
    });
    if (p0.scale < LETTER_MIN - 1e-6) lw.style.opacity = "0";
    hd.lettersOn = p0.scale >= LETTER_MIN - 1e-6;

    hd.to = function (tl, t, p, k) {
      k = k || {};
      var a = hd.st, b = place(p.place || { x: a.x, y: a.y, scale: a.scale }, p), dur = k.dur == null ? 1.0 : k.dur;
      ft(tl, el, { x: a.x - X0, y: a.y - Y0, scale: a.scale }, { x: b.x - X0, y: b.y - Y0, scale: b.scale, duration: dur, ease: k.ease || "power2.inOut", autoRound: false }, t);
      var on = b.scale >= LETTER_MIN - 1e-6;
      if (on !== hd.lettersOn) {
        if (on) ft(tl, lw, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t + dur - 0.25);
        else ft(tl, lw, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: "none" }, t);
        hd.lettersOn = on;
      }
      hd.st = b;
      return t + dur;
    };
    hd.show = function (tl, t, k) { k = k || {}; ft(tl, el, { opacity: 0 }, { opacity: k.opacity == null ? 1 : k.opacity, duration: k.dur == null ? 0.4 : k.dur, ease: "power1.out" }, t); return t + (k.dur == null ? 0.4 : k.dur); };
    hd.hide = function (tl, t, k) { k = k || {}; ft(tl, el, { opacity: k.from == null ? 1 : k.from }, { opacity: 0, duration: k.dur == null ? 0.4 : k.dur, ease: "power1.in" }, t); return t + (k.dur == null ? 0.4 : k.dur); };
    hd.rect = function () { var s = hd.st; return { x: s.x, y: s.y, w: CW * U * s.scale, h: CH * U * s.scale }; };
    hd.endXY = function (letter, q) {
      var b = BARS[letter], s = hd.st, side = q && q.side === "left" ? 0 : b.len;
      return { x: s.x + s.scale * U * (LEFT + side), y: s.y + s.scale * U * b.y };
    };
    hd.letterXY = function (letter) { var s = hd.st; return { x: s.x + s.scale * U * 32, y: s.y + s.scale * U * BARS[letter].y }; };

    /* framing label beside the card: home -> inside the card's top-left corner; otherwise left of the top-left corner,
       right-aligned 20 px from the card; if there is no room on the left (x < 300), right of the top-right corner. Never above y 120. */
    hd.label = null;
    hd.labelAt = function (tl, t, k) {
      k = k || {};
      var s = hd.st, txt = k.text || "Illustration", lab, top = Math.max(120, s.y + (s.scale >= 0.99 ? 20 : 0));
      if (s.scale >= 0.99) lab = EP.label(parent, { x: s.x + 24, y: top, text: txt, onCard: true });
      else if (s.x - 20 >= 300) lab = EP.label(parent, { right: s.x - 20, y: top, text: txt, paper: k.paper });
      else lab = EP.label(parent, { x: s.x + CW * U * s.scale + 20, y: top, text: txt, paper: k.paper });
      lab["in"](tl, t, k);
      hd.label = lab;
      return lab;
    };
    hd.labelOut = function (tl, t, k) { if (hd.label) hd.label.out(tl, t, k); hd.label = null; return t; };

    /* marks drawn on the card (unit coordinates) */
    hd.underline = function (tl, t, letter, k) {
      var y = BARS[letter].y + 9.5, d = "M25.5 " + f2(y) + " Q31.5 " + f2(y + 0.7) + " 38 " + f2(y - 0.2);
      var pth = K.drawable(sv("path", { d: d, fill: "none", stroke: INK2, "stroke-width": 0.9, "stroke-linecap": "round" }, gMarks));
      K.draw(tl, t, pth, { dur: (k && k.dur) || 0.25 });
      return pth;
    };
    hd.ring = function (tl, t, letter, k) {
      var cx = 32.3, cy = BARS[letter].y + 0.3, rx = 9.6, ry = 10.4, d = "", n = 30, r = K.rng(7 + letter.charCodeAt(0));
      for (var i = 0; i <= n + 2; i++) { var a = -2.4 + i / n * Math.PI * 2, g = 1 + (r() - 0.5) * 0.06 + i * 0.002; d += (i ? " L" : "M") + f2(cx + Math.cos(a) * rx * g) + " " + f2(cy + Math.sin(a) * ry * g); }
      var pth = K.drawable(sv("path", { d: d, fill: "none", stroke: INK2, "stroke-width": 0.8, "stroke-linecap": "round", "stroke-linejoin": "round" }, gMarks));
      K.draw(tl, t, pth, { dur: (k && k.dur) || 0.6 });
      return pth;
    };
    hd.pulseRef = function (tl, t, k) {
      var h = sv("rect", { x: LEFT - 3, y: BARS.R.y - TH / 2 - 3, width: BARS.R.len + 6, height: TH + 6, rx: 2.5, fill: "#b89a5e", opacity: 0 }, gHalo);
      var d = (k && k.dur) || 0.5;
      ft(tl, h, { opacity: 0 }, { opacity: 0.55, duration: d * 0.4, ease: "power1.out" }, t);
      ft(tl, h, { opacity: 0.55 }, { opacity: 0, duration: d * 0.6, ease: "power1.in" }, t + d * 0.4);
      return t + d;
    };
    hd.deepen = function (tl, t) {
      var rs = Object.keys(hd.bars).map(function (k) { return hd.bars[k]; });
      ft(tl, rs, { attr: { fill: hd._fill } }, { attr: { fill: "#0b1022" }, duration: 0.5, ease: "power1.inOut" }, t);
      hd._fill = "#0b1022";
      return t + 0.5;
    };
    /* endpoint guides at the reference's two ends, from 10 px above the reference to 10 px below bar C.
       Strokes are 4 px on screen at the card's current scale. Where the right guide crosses bar C it is drawn in paper colour,
       so it stays visible on the ink bar (nothing is erased: the bar's own ends are untouched). */
    function px4(n) { return (n || 4) / (U * hd.st.scale); }
    hd.guides = function (tl, t, k) {
      k = k || {};
      var g = sv("g", { opacity: 0 }, gMarks), y1 = BARS.R.y - TH / 2 - 2.5, y2 = BARS.C.y + TH / 2 + 2.5, dur = k.dur == null ? 0.6 : k.dur, sw = px4(4);
      [LEFT, LEFT + BARS.R.len].forEach(function (x) {
        var ln = sv("line", { x1: x, x2: x, y1: y1, y2: y1, stroke: INK2, "stroke-width": sw, "stroke-dasharray": (12 / (U * hd.st.scale)) + " " + (8 / (U * hd.st.scale)) }, g);
        ft(tl, ln, { attr: { y2: y1 } }, { attr: { y2: y2 }, duration: dur, ease: "power2.inOut" }, t);
      });
      var xr = LEFT + BARS.R.len, cy0 = BARS.C.y - TH / 2, cy1 = BARS.C.y + TH / 2;
      var cut = sv("line", { x1: xr, x2: xr, y1: cy0, y2: cy1, stroke: "#f4ecd9", "stroke-width": sw, opacity: 0 }, g);
      ft(tl, cut, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, t + dur * 0.92);
      g.setAttribute("data-op", k.opacity == null ? 1 : k.opacity);
      ft(tl, g, { opacity: 0 }, { opacity: k.opacity == null ? 1 : k.opacity, duration: 0.15, ease: "none" }, t);
      hd._marks = (hd._marks || []).concat([g]);
      return g;
    };
    /* the reveal: a translucent copy of the reference bar slides straight down and lands exactly on the target bar;
       4 px end ticks appear at the target's two ends; then the reference and the target pulse together once (brightness only). */
    hd.ghostOnto = function (tl, t, letter, k) {
      k = k || {};
      var dur = k.dur == null ? 0.7 : k.dur, ty = BARS[letter].y - TH / 2, y0 = BARS.R.y - TH / 2, sw = px4(4);
      var g = sv("g", { opacity: 0 }, gMarks);
      var r = sv("rect", { x: LEFT, y: y0, width: BARS.R.len, height: TH, fill: INK, "fill-opacity": 0.42 }, g);
      ft(tl, g, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, t);
      ft(tl, r, { attr: { y: y0 } }, { attr: { y: ty }, duration: dur, ease: "power2.inOut" }, t);
      ft(tl, r, { attr: { "fill-opacity": 0.42 } }, { attr: { "fill-opacity": 0 }, duration: 0.25, ease: "none" }, t + dur + 0.05);
      var ticks = sv("g", { opacity: 0 }, g);
      [LEFT, LEFT + BARS[letter].len].forEach(function (x) {
        sv("line", { x1: x, x2: x, y1: ty - 4.2, y2: ty - 0.9, stroke: INK2, "stroke-width": sw, "stroke-linecap": "butt" }, ticks);
        sv("line", { x1: x, x2: x, y1: ty + TH + 0.9, y2: ty + TH + 4.2, stroke: INK2, "stroke-width": sw, "stroke-linecap": "butt" }, ticks);
      });
      ft(tl, ticks, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, t + dur);
      hd._ghost = r;
      hd._marks = (hd._marks || []).concat([g]);
      if (k.pulse !== false) hd.pulsePair(tl, t + dur + 0.05, ["R", letter]);
      return t + dur + 0.6;
    };
    /* one short simultaneous pulse of brightness on two bars (halo behind + lighter ink), no colour meaning */
    hd.pulsePair = function (tl, t, keys, k) {
      var d = (k && k.dur) || 0.55;
      keys.forEach(function (key) {
        var b = BARS[key], h = sv("rect", { x: LEFT - 2.5, y: b.y - TH / 2 - 2.5, width: b.len + 5, height: TH + 5, rx: 2, fill: "#d9b56a", opacity: 0 }, gHalo);
        ft(tl, h, { opacity: 0 }, { opacity: 0.75, duration: d * 0.35, ease: "power1.out" }, t);
        ft(tl, h, { opacity: 0.75 }, { opacity: 0, duration: d * 0.65, ease: "power1.in" }, t + d * 0.35);
        ft(tl, hd.bars[key], { attr: { fill: hd._fill } }, { attr: { fill: "#46598f" }, duration: d * 0.35, ease: "power1.out" }, t);
        ft(tl, hd.bars[key], { attr: { fill: "#46598f" } }, { attr: { fill: hd._fill }, duration: d * 0.65, ease: "power1.in" }, t + d * 0.35);
      });
      return t + d;
    };
    hd.ghostFlash = function (tl, t) { return hd.pulsePair(tl, t, ["R", "B"]); };
    hd.clearMarks = function (tl, t, k) {
      var ms = hd._marks || [];
      if (ms.length) ft(tl, ms, { opacity: function (i, e) { return parseFloat(e.getAttribute("data-op") || 1); } }, { opacity: 0, duration: (k && k.dur) || 0.4, ease: "power1.in" }, t);
      hd._marks = []; hd._ghost = null;
      return t + ((k && k.dur) || 0.4);
    };
    return hd;
  };

  /* ---------------------------------------------------------------
     2. FRAMING LABEL  EP.label(parent,{x | right, y, text, paper, onCard}) ; l.in(tl,t) ; l.out(tl,t)
     Inter SemiBold 32 px, never scaled, never above y 120 (the caller places it).
     --------------------------------------------------------------- */
  EP.label = function (parent, o) {
    var cls = "ep-label" + (o.paper ? " ep-on-paper" : "") + (o.onCard ? " ep-on-card" : "");
    var hd = K.obj(parent, cls, { x: o.x || 0, y: o.y, id: o.id, z: o.z == null ? 6 : o.z });
    hd.el.textContent = o.text || "Illustration";
    if (o.right != null) { hd.el.style.left = "auto"; hd.el.style.right = (1920 - o.right) + "px"; }
    hd["in"] = function (tl, t, k) { ft(tl, hd.el, { opacity: 0 }, { opacity: (k && k.opacity) || 1, duration: 0.5, ease: "power1.out" }, t); return t + 0.5; };
    hd.out = function (tl, t, k) { ft(tl, hd.el, { opacity: 1 }, { opacity: 0, duration: (k && k.dur) || 0.3, ease: "power1.in" }, t); return t + 0.3; };
    return hd;
  };

  /* ---------------------------------------------------------------
     3. CHARACTERS AND BUBBLES
     Casting (storyboard 1.4), looks of the shared set: You 1, Amir 2, Bea 6, Cole 4, Dana 3.
     EP.person / EP.bubble use the shared set (K.person, K.bubble) whenever it is loaded; otherwise the stand-in below.
     --------------------------------------------------------------- */
  EP.CAST = { you: 1, amir: 2, bea: 6, cole: 4, dana: 3 };
  var SI = null;
  EP.usingStandIn = function () { return !(K.person && K.bubble); };
  EP.person = function (parent, o) { if (K.person) return K.person(parent, o); SI = SI || STANDIN(); return SI.person(parent, o); };
  EP.bubble = function (parent, o) { if (K.bubble) return K.bubble(parent, o); SI = SI || STANDIN(); return SI.bubble(parent, o); };

  /* ===== STANDIN: temporary characters and bubbles. Delete this one function when kit/people.js is integrated. =====
     Same call shape as the shared set for what EP2 uses: person {x,y (feet), scale, look, pose, face, flip, show, onPaper, dashed}
     with pose(tl,t,name), face(tl,t,name), glance(tl,t,dir,{hold}), shift, nod, idle, point('headTop'|'mouth'), say/think;
     bubble {kind, x, y (tail tip), text, side, size, accent, empty, ink} with in/out. */
  function STANDIN() {
    var TOPS = { 1: "#efe7d3", 2: "#efe7d3", 3: "#efe7d3", 4: "#d6c6a3", 5: "#59637c", 6: "#d6c6a3", 7: "#b8ab90", 8: "#efe7d3" };
    var HAIR = {
      1: "M-48 -18 Q-52 -62 -6 -66 Q40 -70 50 -26 Q30 -44 8 -46 Q-18 -46 -48 -18 Z",
      2: "M-52 -10 Q-56 -66 0 -64 Q52 -64 52 -14 Q46 -40 -10 -46 Q-36 -40 -52 -10 Z",
      3: "M-50 -16 Q-50 -62 0 -62 Q50 -62 50 -16 Q30 -44 0 -44 Q-30 -44 -50 -16 Z M-20 -78 a20 18 0 1 0 40 0 a20 18 0 1 0 -40 0",
      4: "M-58 -6 Q-70 -40 -44 -62 Q-26 -82 0 -70 Q26 -84 46 -62 Q70 -40 58 -6 Q48 -36 0 -46 Q-48 -36 -58 -6 Z",
      6: "M-54 40 Q-66 -60 0 -64 Q66 -60 54 40 L42 40 Q46 -36 0 -42 Q-46 -36 -42 40 Z"
    };
    var MOUTH = { neutral: "M-11 22 Q0 26 11 22", flat: "M-10 23 L10 23", speaking: "M-9 20 Q0 32 9 20 Q0 24 -9 20 Z", surprised: "M-6 22 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0", uneasy: "M-10 24 Q-4 20 0 24 Q4 28 10 23" };
    MOUTH.unease = MOUTH.flat; MOUTH.smile = "M-12 20 Q0 32 12 20";
    function person(parent, o) {
      o = o || {};
      var s = o.scale || 1, look = o.look || 1, X = o.x || 0, Y = o.y || 0, pose = o.pose || "stand";
      var seated = /sit|hesitate/.test(pose);
      var Hh = seated ? 400 : 520, W = 300;
      var hd = K.obj(parent, "ep-si", { x: X - W / 2 * s, y: Y - Hh * s, w: W * s, h: (Hh + 20) * s, show: o.show, id: o.id, z: o.z });
      var svg = sv("svg", { width: W * s, height: (Hh + 20) * s, viewBox: (-W / 2) + " " + (-Hh) + " " + W + " " + (Hh + 20) }, hd.el);
      var lw = 5 / Math.pow(s, 0.4), top = TOPS[look] || "#efe7d3", stroke = o.dashed ? { "stroke-dasharray": "9 7" } : {};
      function P(d, fill, g) { var a = { d: d, fill: fill || "none", stroke: INK, "stroke-width": lw, "stroke-linecap": "round", "stroke-linejoin": "round" }; for (var k in stroke) a[k] = stroke[k]; return sv("path", a, g || root); }
      var root = sv("g", {}, svg);
      var headY = seated ? -330 : -440;
      if (seated) {
        P("M-74 -300 L-74 -120 M74 -300 L74 -120 M-80 -300 L80 -300", "none");                     /* chair back */
        P("M-86 -132 L86 -132 L80 -112 L-80 -112 Z", "#b8ab90");                                   /* seat */
        P("M-78 -112 L-78 0 M78 -112 L78 0", "none");
      }
      var body = sv("g", {}, root);
      if (seated) {
        P("M-40 -132 L-46 -8 L-12 -8 L-8 -132 Z M40 -132 L46 -8 L12 -8 L8 -132 Z", "#59637c", body);  /* legs */
        P("M-58 -270 Q-62 -200 -54 -130 L54 -130 Q62 -200 58 -270 Q0 -292 -58 -270 Z", top, body);   /* torso */
        P("M-58 -262 Q-76 -200 -40 -150 M58 -262 Q76 -200 40 -150", "none", body);                  /* arms to knees */
      } else {
        P("M-30 -200 L-34 0 M30 -200 L34 0", "none", body);
        P("M-52 -380 Q-58 -290 -48 -200 L48 -200 Q58 -290 52 -380 Q0 -400 -52 -380 Z", top, body);
        P("M-52 -370 Q-70 -300 -60 -230 M52 -370 Q70 -300 60 -230", "none", body);
      }
      var head = sv("g", { transform: "translate(0 " + headY + ")" }, body);
      var turn = sv("g", {}, head);
      P("M-54 0 a54 59 0 1 0 108 0 a54 59 0 1 0 -108 0", "#f3ecda", turn);
      if (HAIR[look]) P(HAIR[look], INK2, turn);
      var face = sv("g", {}, turn);
      var eyes = sv("g", {}, face);
      sv("ellipse", { cx: -16, cy: -4, rx: 5.6, ry: 7.6, fill: INK }, eyes);
      sv("ellipse", { cx: 16, cy: -4, rx: 5.6, ry: 7.6, fill: INK }, eyes);
      var mouth = P(MOUTH[o.face] || MOUTH.neutral, "none", face);
      var mcur = mouth.getAttribute("d"), gcur = "translate(0 0)", tcur = "rotate(0 0 45)", bcur = "translate(0 0)";
      hd.foot = { x: X, y: Y };
      hd.x = X - 130 * s; hd.y = Y - Hh * s; hd.w = 260 * s; hd.h = Hh * s;
      var posef = function (tl, t, name, po) {
        po = po || {};
        var nb = /hesitate|Close/.test(name) ? "translate(0 5) scale(0.97 0.98)" : "translate(0 0)";
        if (nb !== bcur) { ft(tl, body, { attr: { transform: bcur } }, { attr: { transform: nb }, duration: po.dur || 0.4, ease: "power2.inOut" }, t); bcur = nb; }
        return t + (po.dur || 0.4);
      };
      posef.x = 0; posef.y = 0; posef.scale = 1; posef.rot = 0;
      Object.defineProperty(hd, "pose", { configurable: true, get: function () { return posef; },
        set: function (v) { if (v && typeof v === "object") { posef.x = v.x; posef.y = v.y; posef.scale = v.scale; posef.rot = v.rot; } } });
      hd.face = function (tl, t, name) { var d = MOUTH[name] || MOUTH.neutral; if (d !== mcur) ft(tl, mouth, { attr: { d: mcur } }, { attr: { d: d }, duration: 0.2, ease: "power2.inOut" }, t); mcur = d; return t + 0.2; };
      var GD = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], upLeft: [-1, -1], upRight: [1, -1], center: [0, 0], front: [0, 0] };
      function gto(tl, t, v, dur) {
        var g = "translate(" + (v[0] * 6.5) + " " + (v[1] * 5) + ")", r = "rotate(" + (v[0] * 7) + " 0 45)";
        if (g !== gcur) ft(tl, eyes, { attr: { transform: gcur } }, { attr: { transform: g }, duration: dur, ease: "power2.inOut" }, t);
        if (r !== tcur) ft(tl, turn, { attr: { transform: tcur } }, { attr: { transform: r }, duration: dur * 1.3, ease: "power2.inOut" }, t);
        gcur = g; tcur = r;
      }
      hd.glance = function (tl, t, dir, go) {
        go = go || {}; var v = typeof dir === "object" ? [dir.x || 0, dir.y || 0] : (GD[dir] || [0, 0]), dur = go.dur == null ? 0.22 : go.dur;
        gto(tl, t, v, dur);
        if (go.hold != null) { gto(tl, t + dur + go.hold, [0, 0], dur); return t + 2 * dur + go.hold; }
        return t + dur;
      };
      hd.blink = function (tl, t) { return t; };
      hd.blinks = function (tl, t0, t1) { return t1; };
      hd.idle = function (tl, t0, t1) { return t1; };
      hd.nod = function (tl, t) { return t + 0.6; };
      hd.shift = function (tl, t) { posef(tl, t, "hesitate", { dur: 0.3 }); return posef(tl, t + 0.4, "sitFront", { dur: 0.3 }); };
      hd.point = function (name) {
        var px = X + (hd.pose.x || 0), py = Y + (hd.pose.y || 0);
        if (name === "head" || name === "headTop") return { x: px, y: py + (headY - 72) * s };
        if (name === "headCentre" || name === "headCenter") return { x: px, y: py + headY * s };
        if (name === "mouth") return { x: px, y: py + (headY + 22) * s };
        return { x: px, y: py };
      };
      hd.say = function (tl, t, text, bo) {
        bo = bo || {}; var p = hd.point("headTop");
        var b = bubble(parent, { kind: "speech", x: p.x + (bo.dx || 0), y: p.y - 6 + (bo.dy || 0), text: text, side: "center", accent: bo.accent !== false, empty: bo.empty, ink: bo.ink != null ? bo.ink : !!o.onPaper, size: bo.size });
        b["in"](tl, t);
        if (bo.mouth !== false && !bo.empty) { hd.face(tl, t, "speaking"); hd.face(tl, t + 0.35, o.face || "neutral"); }
        b.end = t + 0.25;
        if (!bo.keep && bo.hold !== Infinity) b.end = b.out(tl, t + (bo.hold == null ? 1.6 : bo.hold));
        return b;
      };
      hd.think = function (tl, t, text, bo) {
        bo = bo || {}; var p = hd.point("headTop");
        var b = bubble(parent, { kind: "thought", x: p.x + (bo.dx == null ? 40 : bo.dx), y: p.y + (bo.dy || 0), text: text, side: bo.side || "right", ink: bo.ink != null ? bo.ink : !!o.onPaper, w: bo.w, h: bo.h });
        b["in"](tl, t);
        b.end = t + 0.5;
        if (!bo.keep && bo.hold !== Infinity) b.end = b.out(tl, t + (bo.hold == null ? 2 : bo.hold));
        return b;
      };
      return hd;
    }
    function bubble(parent, o) {
      o = o || {};
      var kind = o.kind || "speech", text = o.text == null ? "" : String(o.text), letter = text.length > 0 && text.length <= 2;
      var size = o.size || (letter ? 56 : 40), ink = !!o.ink, w, h;
      if (kind === "speech") { w = o.w || (letter ? Math.round(size * 1.55) : text ? Math.round(text.length * size * 0.5 + size * 1.3) : 96); h = o.h || (letter ? Math.round(size * 1.38) : text ? Math.round(size * 1.75) : 78); }
      else { w = o.w || (letter ? Math.round(size * 2.3) : 150); h = o.h || (letter ? Math.round(size * 1.75) : 104); }
      var side = o.side || "right", tail = kind === "speech" ? 34 : 70, tipX = side === "right" ? w * 0.16 : side === "left" ? w * 0.84 : w * 0.5, tipY = h + tail;
      var hd = K.obj(parent, "ep-si-bub", { x: o.x - tipX, y: o.y - tipY, w: w, h: h, show: o.show, id: o.id, z: o.z == null ? 5 : o.z });
      hd.el.style.transformOrigin = tipX + "px " + tipY + "px";
      var svg = sv("svg", { width: w, height: h, viewBox: "0 0 " + w + " " + h }, hd.el), col, txtCol, cloud = null, circles = [];
      var acc = ink ? "var(--accent-ink)" : "var(--accent)";
      if (kind === "speech") {
        var rr = Math.min(28, h / 2 - 2), tb = side === "center" ? w / 2 : side === "right" ? w * 0.3 : w * 0.7, tw = Math.min(30, w * 0.22);
        var d = "M" + rr + " 0 L" + (w - rr) + " 0 Q" + w + " 0 " + w + " " + rr + " L" + w + " " + (h - rr) + " Q" + w + " " + h + " " + (w - rr) + " " + h +
          " L" + (tb + tw / 2) + " " + h + " L" + tipX + " " + tipY + " L" + (tb - tw / 2) + " " + h + " L" + rr + " " + h + " Q0 " + h + " 0 " + (h - rr) + " L0 " + rr + " Q0 0 " + rr + " 0 Z";
        var bp = sv("path", { d: d, "stroke-width": 4, "stroke-linejoin": "round" }, svg);
        if (o.empty) { bp.style.fill = "none"; bp.style.stroke = o.accent ? acc : (ink ? INK : CREAM); txtCol = ink ? INK : CREAM; }
        else { bp.style.fill = o.accent ? acc : (ink ? "#f3ecda" : CREAM); bp.style.stroke = o.accent ? acc : INK; txtCol = o.accent ? (ink ? "#f6efe0" : "var(--accent-on)") : INK; }
        if (o.accent) K._accentUsed = true;
      } else {
        col = ink ? INK : CREAM; txtCol = col;
        cloud = sv("ellipse", { cx: w / 2, cy: h / 2, rx: w / 2 - 4, ry: h / 2 - 4, fill: "none", stroke: col, "stroke-width": 3, "stroke-dasharray": "10 8" }, svg);
        var from = [side === "right" ? w * 0.3 : side === "left" ? w * 0.7 : w * 0.5, h + 2];
        [[0.28, 10], [0.62, 7], [0.92, 4.5]].forEach(function (q) {
          circles.push(sv("circle", { cx: from[0] + (tipX - from[0]) * q[0], cy: from[1] + (tipY - from[1]) * q[0], r: q[1], fill: "none", stroke: col, "stroke-width": 3 }, svg));
        });
      }
      var tx = mk("div", "ep-si-txt" + (kind === "thought" && letter ? " ep-si-it" : letter ? "" : " ep-si-hand"), hd.el, text);
      tx.style.width = w + "px"; tx.style.height = h + "px"; tx.style.fontSize = size + "px"; tx.style.color = txtCol;
      hd.text = tx; hd.kind = kind; hd.tip = { x: o.x, y: o.y }; hd.cloud = cloud; hd.circles = circles;
      hd["in"] = function (tl, t) {
        if (kind === "speech") ft(tl, hd.el, { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.2)" }, t);
        else ft(tl, hd.el, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" }, t);
        return t + (kind === "speech" ? 0.25 : 0.4);
      };
      hd.out = function (tl, t, k) { var d = (k && k.dur) || 0.25; ft(tl, hd.el, { opacity: 1 }, { opacity: 0, duration: d, ease: "power1.in" }, t); return t + d; };
      return hd;
    }
    function overhead(parent, o) {
      o = o || {};
      var sc = o.scale || 1, look = o.look || 1;
      var hd = K.obj(parent, "ep-si", { x: o.x - 100 * sc, y: o.y - 100 * sc, w: 200 * sc, h: 200 * sc, show: o.show, id: o.id, z: o.z, rot: o.rot || 0 });
      hd.el.style.transformOrigin = "50% 50%";
      var svg = sv("svg", { width: 200 * sc, height: 200 * sc, viewBox: "-100 -100 200 200" }, hd.el), lw = 4.5 / sc;
      var top = TOPS[look] || "#efe7d3";
      sv("path", { d: "M-70 30 Q-74 -6 -40 -12 L40 -12 Q74 -6 70 30 Q0 52 -70 30 Z", fill: top, stroke: INK, "stroke-width": lw, "stroke-linejoin": "round" }, svg);
      sv("ellipse", { cx: 0, cy: -10, rx: 40, ry: 42, fill: "#f3ecda", stroke: INK, "stroke-width": lw }, svg);
      if (HAIR[look]) sv("path", { d: HAIR[look], fill: INK2, stroke: INK, "stroke-width": lw, transform: "translate(0 -6) scale(0.72)" }, svg);
      sv("ellipse", { cx: -13, cy: -14, rx: 4.5, ry: 6, fill: INK }, svg);
      sv("ellipse", { cx: 13, cy: -14, rx: 4.5, ry: 6, fill: INK }, svg);
      var m = sv("path", { d: "M-9 8 Q0 13 9 8", fill: "none", stroke: INK, "stroke-width": lw * 0.8, "stroke-linecap": "round" }, svg), mcur = "M-9 8 Q0 13 9 8";
      hd.face = function (tl, t, name) { var d = name === "speaking" ? "M-8 6 Q0 18 8 6 Q0 10 -8 6 Z" : name === "flat" ? "M-9 9 L9 9" : "M-9 8 Q0 13 9 8"; if (d !== mcur) ft(tl, m, { attr: { d: mcur } }, { attr: { d: d }, duration: 0.15 }, t); mcur = d; return t + 0.15; };
      return hd;
    }
    function token(parent, o) {
      var sz = o.size || 34, s2 = sz / 100;
      var hd = K.obj(parent, "ep-si", { x: o.x - 40 * s2, y: o.y - 100 * s2, w: 80 * s2, h: 100 * s2, show: o.show, id: o.id, z: o.z });
      var svg = sv("svg", { width: 80 * s2, height: 100 * s2, viewBox: "-40 -100 80 100" }, hd.el);
      var d = o.kind === "silhouette" ? "M-13 -80 a13 14 0 1 0 26 0 a13 14 0 1 0 -26 0 M-22 -60 Q0 -66 22 -60 Q28 -40 24 -34 L16 -34 L14 0 L3 0 L1 -28 L-1 -28 L-3 0 L-14 0 L-16 -34 L-24 -34 Q-28 -40 -22 -60 Z" : "M-17 -76 a17 18 0 1 0 34 0 a17 18 0 1 0 -34 0 M-30 0 L-30 -24 Q-30 -52 0 -52 Q30 -52 30 -24 L30 0 Z";
      sv("path", { d: d, fill: o.fill || CREAM, stroke: o.stroke || "none", "stroke-width": 3 }, svg);
      return hd;
    }
    return { person: person, bubble: bubble, overhead: overhead, token: token };
  }
  /* top-down colleague at a table (shared K.overhead when present) and a faceless token (K.token when present) */
  EP.overhead = function (parent, o) { if (K.overhead) return K.overhead(parent, o); SI = SI || STANDIN(); return SI.overhead(parent, o); };
  EP.token = function (parent, o) { if (K.token) return K.token(parent, o); SI = SI || STANDIN(); return SI.token(parent, o); };

  /* ---------------------------------------------------------------
     4. THE SEAT ROW  EP.seatRow(parent,{x0:600, pitch:240, floor:820, cast:['amir','bea','cole','you'], scale, ink, show})
     row.p[i] persons; row.rise(tl,t) ; row.sink(tl,t) ; row.say(tl,t,i,'C',{hold}) -> bubble ; row.empty(tl,t,i) -> empty bubble ;
     row.think(tl,t,i,'',{}) ; row.glance(tl,t,i,'left'|'right'|'up'|'center',{hold}) ; row.order(tl,t) ; row.pool(tl,t,i) ;
     row.headTop(i) ; row.clear(tl,t,[bubbles])
     Seat order never changes: S1 x0, S2 x0+pitch ... (storyboard 1.3).
     --------------------------------------------------------------- */
  EP.ROW = { x0: 600, pitch: 240, floor: 820, scale: 0.62, bubbleDy: 30 };   /* bubbleDy: tail tip below the head-top point, so bubbles clear the Room card (bottom y 461.4) */
  EP.seatRow = function (parent, o) {
    o = o || {};
    var x0 = o.x0 == null ? EP.ROW.x0 : o.x0, pitch = o.pitch || EP.ROW.pitch, floor = o.floor || EP.ROW.floor, sc = o.scale || EP.ROW.scale;
    var cast = o.cast || ["amir", "bea", "cole", "you"], row = { p: [], b: [], parent: parent, ink: !!o.ink };
    cast.forEach(function (name, i) {
      row.p.push(EP.person(parent, { x: x0 + i * pitch, y: floor, scale: sc, look: EP.CAST[name] || 1, pose: o.pose || "sitFront", face: "neutral",
        show: o.show, onPaper: !!o.ink, seed: 40 + i, id: o.id ? o.id + "-" + name : null, dashed: o.dashed && o.dashed[i] }));
    });
    row.x = function (i) { return x0 + i * pitch; };
    row.headTop = function (i) { var p = row.p[i]; return p.point ? p.point("headTop") : { x: row.x(i), y: floor - 260 }; };
    row.rise = function (tl, t, k) {
      k = k || {};
      row.p.forEach(function (p, i) { if (k.only && k.only.indexOf(i) < 0) return; K.enter(tl, t + i * (k.stagger == null ? 0.08 : k.stagger), p, { from: "bottom", dist: 70, rot: 0, dur: k.dur || 0.7 }); });
      return t + (k.dur || 0.7) + 3 * (k.stagger == null ? 0.08 : k.stagger);
    };
    row.sink = function (tl, t, k) {
      k = k || {};
      row.p.forEach(function (p, i) { if (k.only && k.only.indexOf(i) < 0) return; K.exit(tl, t, p, { to: "bottom", dist: 70, dur: k.dur || 0.7 }); });
      return t + (k.dur || 0.7);
    };
    row.bubbleAt = function (i, k) { var h = row.headTop(i); return { x: h.x + ((k && k.dx) || 0), y: h.y + EP.ROW.bubbleDy + ((k && k.dy) || 0) }; };
    row.say = function (tl, t, i, text, k) {
      k = k || {};
      var at = row.bubbleAt(i, k);
      var b = EP.bubble(parent, { kind: "speech", x: at.x, y: at.y, text: text, side: "center", accent: true, ink: row.ink, size: k.size });
      b["in"](tl, t);
      var p = row.p[i];
      if (p.face && k.mouth !== false) { p.face(tl, t, "speaking", { dur: 0.09 }); p.face(tl, t + 0.3, "neutral", { dur: 0.15 }); }
      if (k.hold != null && k.hold !== Infinity) b.out(tl, t + k.hold);
      row.b[i] = b;
      return b;
    };
    row.empty = function (tl, t, i, k) {
      var at = row.bubbleAt(i, k);
      var b = EP.bubble(parent, { kind: "speech", x: at.x, y: at.y, text: "", side: "center", accent: true, empty: true, ink: row.ink });
      b["in"](tl, t);
      return b;
    };
    row.think = function (tl, t, i, text, k) {
      k = k || {};
      var h = row.headTop(i);
      var b = EP.bubble(parent, { kind: "thought", x: h.x + (k.dx == null ? 46 : k.dx), y: h.y + (k.dy == null ? 10 : k.dy), text: text || "", side: "right", ink: row.ink, w: k.w, h: k.h });
      b["in"](tl, t);
      return b;
    };
    row.glance = function (tl, t, i, dir, k) { var p = row.p[i]; return p.glance ? p.glance(tl, t, dir, k) : t; };
    row.face = function (tl, t, i, name) { var p = row.p[i]; return p.face ? p.face(tl, t, name) : t; };
    row.poseAt = function (tl, t, i, name, k) { var p = row.p[i]; return typeof p.pose === "function" ? p.pose(tl, t, name, k) : t; };
    /* order: ink chevrons sweep along the floor line from S1 to S4, then fade */
    row.order = function (tl, t, k) {
      k = k || {};
      var y = floor + 14, cs = [], col = row.ink ? INK2 : CREAM2;
      for (var i = 0; i < 3; i++) {
        var xa = x0 + i * pitch + 60, xb = x0 + (i + 1) * pitch - 60, d = "M" + xa + " " + y + " L" + xb + " " + y + " M" + (xb - 14) + " " + (y - 10) + " L" + xb + " " + y + " L" + (xb - 14) + " " + (y + 10);
        var a = K.ink(parent, d, { color: col, stroke: 4 });
        a.draw(tl, t + i * 0.22, { dur: 0.3 }); cs.push(a.el);
      }
      K.fadeOut(tl, t + 0.66 + (k.hold || 1.0), cs, { dur: 0.4 });
      return t + 0.66;
    };
    row.pool = function (tl, t, i, k) {
      var e = K.obj(parent, "ep-pool", { x: row.x(i) - 190, y: floor - 330, w: 380, h: 380, z: -1 });
      e.el.setAttribute("data-layout-ignore", "");
      ft(tl, e.el, { opacity: 0 }, { opacity: 1, duration: (k && k.dur) || 0.6, ease: "power1.out" }, t);
      return e;
    };
    return row;
  };

  /* ---------------------------------------------------------------
     5. THE YEAR DOOR  EP.yearDoor(parent,{x,y,w,h,text,size}) ; d.in(tl,t) (shows its back) ; d.turn(tl,t,{dur}) (turns to the text) ; d.out
     --------------------------------------------------------------- */
  EP.yearDoor = function (parent, o) {
    var w = o.w || 560, h = o.h || 330;
    var hd = K.obj(parent, "ep-door", { x: o.x, y: o.y, w: w, h: h, id: o.id, z: o.z == null ? 2 : o.z });
    var back = mk("div", "ep-door-back", hd.el), face = mk("div", "ep-door-face", hd.el, o.text || "");
    face.style.fontSize = (o.size || 120) + "px"; face.style.opacity = "0";
    hd.face = face; hd.back = back;
    hd["in"] = function (tl, t) { return K.enter(tl, t, hd, { from: "fade", dur: 0.25 }); };
    hd.turn = function (tl, t, k) {
      var d = (k && k.dur) || 0.6, half = d / 2;
      ft(tl, hd.el, { scaleX: 1 }, { scaleX: 0.02, duration: half, ease: "power2.in" }, t);
      tl.set(back, { opacity: 0 }, t + half); tl.set(face, { opacity: 1 }, t + half);
      ft(tl, hd.el, { scaleX: 0.02 }, { scaleX: 1, duration: half, ease: "power2.out" }, t + half);
      return t + d;
    };
    hd.out = function (tl, t, k) { return K.fadeOut(tl, t, hd.el, k); };
    return hd;
  };

  /* ---------------------------------------------------------------
     6. RECURRING DIAGRAM OBJECTS (ch02, ch03 and later)
     --------------------------------------------------------------- */
  /* EP.roundStrip(parent,{x,y,n:18,size:36,pitch:54,ink}) ; s.draw(tl,t) ; s.fill(tl,t,i) ; s.ring(tl,t,i) ; s.tiles[i] (handles) ;
     s.sort(tl,t,{right:[idx], rightAt:{x,y,cols}, left:[idx], leftAt:{x,y,cols}, dur}) moves tiles into two blocks */
  EP.roundStrip = function (parent, o) {
    var n = o.n || 18, sz = o.size || 36, pitch = o.pitch || 54, col = o.ink ? INK : CREAM2, s = { tiles: [], n: n };
    for (var i = 0; i < n; i++) {
      var t = K.obj(parent, "", { x: o.x + i * pitch, y: o.y, w: sz, h: sz, z: o.z });
      t.el.style.border = "3px solid " + col; t.el.style.borderRadius = "6px"; t.el.style.boxSizing = "border-box";
      t.fillEl = mk("div", "", t.el); t.fillEl.style.cssText = "position:absolute;left:5px;top:5px;right:5px;bottom:5px;border-radius:3px;opacity:0;background:" + col;
      s.tiles.push(t);
    }
    s.draw = function (tl, t, k) { ft(tl, s.tiles.map(function (x) { return x.el; }), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", stagger: (k && k.stagger) || 0.03 }, t); return t + 0.25 + n * ((k && k.stagger) || 0.03); };
    s.fill = function (tl, t, i) { ft(tl, s.tiles[i].fillEl, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, t); return t + 0.2; };
    s.ring = function (tl, t, i) {
      var r = K.obj(parent, "", { x: o.x + i * pitch - 9, y: o.y - 9, w: sz + 18, h: sz + 18, z: o.z });
      r.el.style.border = "3px solid " + col; r.el.style.borderRadius = "50%"; r.el.style.boxSizing = "border-box";
      ft(tl, r.el, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, t);
      return r;
    };
    s.sort = function (tl, t, k) {
      var dur = k.dur || 1.2;
      function blk(idx, at) { idx.forEach(function (i, j) { var c = at.cols || 6; K.move(tl, t + j * 0.02, s.tiles[i], { dx: at.x + (j % c) * (at.pitch || 46) - (o.x + i * pitch), dy: at.y + Math.floor(j / c) * (at.pitch || 46) - o.y, dur: dur }); }); }
      blk(k.right, k.rightAt); blk(k.left, k.leftAt);
      return t + dur;
    };
    return s;
  };

  /* EP.tracks(parent,{x,y,h:480,w:120,gap:400,ink,cols:[{label,value,text,word}],labelSize:46,wordSize:46})
     vertical 0-100 % tracks; fill heights exact (value/100*h). tr.draw(tl,t,i) ; tr.fill(tl,t,i,{dur}) (value text appears whole at the end) ;
     tr.remainder(tl,t,i) outlines the unfilled part ; tr.el (group to scale) */
  EP.tracks = function (parent, o) {
    var h = o.h || 480, w = o.w || 120, gap = o.gap || 400, col = o.ink ? INK : CREAM, tr = { cols: [] };
    var g = K.obj(parent, "", { x: o.x, y: o.y, w: (o.cols.length - 1) * gap + w, h: h, show: true, z: o.z });
    tr.el = g.el; tr.g = g;
    o.cols.forEach(function (c, i) {
      var x = i * gap, box = mk("div", "", g.el);
      box.style.cssText = "position:absolute;left:" + x + "px;top:0;width:" + w + "px;height:" + h + "px;border:3px solid " + col + ";border-radius:4px;box-sizing:border-box;opacity:0";
      var fill = mk("div", "", g.el), fh = c.value / 100 * h;
      fill.style.cssText = "position:absolute;left:" + x + "px;top:" + (h - fh) + "px;width:" + w + "px;height:" + fh + "px;background:" + col + ";transform-origin:50% 100%;transform:scaleY(0)";
      var lab = mk("div", "", g.el, c.label);
      lab.style.cssText = "position:absolute;left:" + (x + w / 2 - 300) + "px;top:-70px;width:600px;text-align:center;font-family:'Geo',serif;font-size:" + (o.labelSize || 46) + "px;line-height:1;color:" + col + ";opacity:0;white-space:nowrap";
      var val = mk("div", "", g.el);
      val.style.cssText = "position:absolute;left:" + (x + w + 26) + "px;top:" + (h - fh - 40) + "px;color:" + col + ";opacity:0;white-space:nowrap";
      var num = mk("div", "", val, c.text); num.style.cssText = "font-family:'Geo',serif;font-weight:700;font-size:64px;line-height:1";
      var wd = mk("div", "", val, c.word || ""); wd.style.cssText = "font-family:'InterSB',sans-serif;font-weight:600;font-size:" + (o.wordSize || 46) + "px;line-height:1.1;margin-top:6px";
      tr.cols.push({ box: box, fill: fill, lab: lab, val: val, x: x, fh: fh });
    });
    tr.draw = function (tl, t, i) { var c = tr.cols[i]; ft(tl, [c.box, c.lab], { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, t); return t + 0.5; };
    tr.fill = function (tl, t, i, k) {
      var c = tr.cols[i], d = (k && k.dur) || 0.8;
      ft(tl, c.fill, { scaleY: 0 }, { scaleY: 1, duration: d, ease: "power2.inOut" }, t);
      ft(tl, c.val, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t + d);
      return t + d + 0.25;
    };
    tr.remainder = function (tl, t, i) {
      var c = tr.cols[i], r = mk("div", "", g.el);
      r.style.cssText = "position:absolute;left:" + (c.x - 8) + "px;top:-8px;width:" + (w + 16) + "px;height:" + (h - c.fh + 8) + "px;border:2px solid " + col + ";border-radius:6px;box-sizing:border-box;opacity:0";
      ft(tl, r, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, t);
      return r;
    };
    return tr;
  };

  /* EP.tokens(parent,{x,y,n:123,cols:20,size:34,pitch:42,ink}) exactly n person icons ; tk.pop(tl,t) ; tk.solid(tl,t,[idx]) ; tk.dim(tl,t,op) */
  EP.tokens = function (parent, o) {
    var n = o.n || 123, cols = o.cols || 20, sz = o.size || 34, pitch = o.pitch || 42, rows = Math.ceil(n / cols);
    var W = (cols - 1) * pitch + sz, Hh = (rows - 1) * pitch + sz, col = o.ink ? INK : CREAM;
    var hd = K.obj(parent, "", { x: o.x, y: o.y, w: W, h: Hh, show: true, z: o.z }), s = K.svgIn(hd.el, W, Hh);
    hd.el.setAttribute("data-layout-ignore", "");
    hd.figs = [];
    for (var i = 0; i < n; i++) {
      var cx = (i % cols) * pitch + sz / 2, ty = Math.floor(i / cols) * pitch, g = sv("g", { opacity: 0, transform: "translate(" + cx + " " + ty + ")" }, s);
      sv("circle", { cx: 0, cy: sz * 0.22, r: sz * 0.19, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
      sv("path", { d: "M" + (-sz * 0.34) + " " + sz + " V" + (sz * 0.74) + " Q" + (-sz * 0.34) + " " + (sz * 0.48) + " 0 " + (sz * 0.48) + " Q" + (sz * 0.34) + " " + (sz * 0.48) + " " + (sz * 0.34) + " " + (sz * 0.74) + " V" + sz + " Z", fill: "none", stroke: col, "stroke-width": 2.5 }, g);
      hd.figs.push(g);
    }
    hd.pop = function (tl, t, k) { ft(tl, hd.figs, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out", stagger: (k && k.stagger) || 0.008 }, t); return t + 0.2 + n * ((k && k.stagger) || 0.008); };
    hd.solid = function (tl, t, idx) { var es = []; idx.forEach(function (i) { es = es.concat([].slice.call(hd.figs[i].children)); }); ft(tl, es, { fill: "rgba(0,0,0,0)" }, { fill: col, duration: 0.4, ease: "power1.inOut", stagger: 0.01 }, t); return t + 0.7; };
    hd.dim = function (tl, t, op) { ft(tl, hd.el, { opacity: 1 }, { opacity: op == null ? 0.55 : op, duration: 0.5, ease: "power1.inOut" }, t); return t + 0.5; };
    return hd;
  };

  /* EP.slots(parent,{x,y,n:12,pitch:88,w:64,h:52}) one person's answers said aloud: small accent speech bubbles ;
     sl.draw(tl,t) outlines ; sl.fill(tl,t,i,'tick'|'crowd') ; sl.focus(tl,t,i) */
  EP.slots = function (parent, o) {
    var n = o.n || 12, pitch = o.pitch || 88, w = o.w || 64, h = o.h || 52, sl = { b: [], fills: [] };
    for (var i = 0; i < n; i++) {
      var e = EP.bubble(parent, { kind: "speech", x: o.x + i * pitch + w / 2, y: o.y + h + 20, text: "", side: "center", accent: true, empty: true, w: w, h: h });
      var f = EP.bubble(parent, { kind: "speech", x: o.x + i * pitch + w / 2, y: o.y + h + 20, text: "", side: "center", accent: true, w: w, h: h });
      sl.b.push(e); sl.fills.push(f);
    }
    sl.draw = function (tl, t) { sl.b.forEach(function (b, i) { b["in"](tl, t + i * 0.05); }); return t + n * 0.05 + 0.25; };
    sl.fill = function (tl, t, i, kind) {
      var f = sl.fills[i], s = K.svgIn(f.el, w, h);
      if (kind === "crowd") [w * 0.3, w * 0.5, w * 0.7].forEach(function (x) { sv("circle", { cx: x, cy: h * 0.5, r: 6, fill: "#1d1a22" }, s); });
      else sv("path", { d: "M" + w * 0.3 + " " + h * 0.52 + " L" + w * 0.45 + " " + h * 0.7 + " L" + w * 0.72 + " " + h * 0.3, fill: "none", stroke: "#1d1a22", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
      return f["in"](tl, t);
    };
    sl.focus = function (tl, t, i) {
      sl.fills.forEach(function (f, j) { if (j !== i) ft(tl, f.el, { opacity: 1 }, { opacity: 0.5, duration: 0.4, ease: "power1.inOut" }, t); });
      ft(tl, sl.fills[i].el, { scale: 1, y: 0 }, { scale: 1.25, y: -10, duration: 0.4, ease: "power2.out" }, t);
      return t + 0.4;
    };
    return sl;
  };

  /* ---------------------------------------------------------------
     7. THE ROOM (ch01 1B, ch02, ch06): a flat wall band and a floor band, chairs standing on the floor line.
     EP.room(parent,{floorY:770, paper:false, show}) ; r.in(tl,t,{dur}) ; r.out(tl,t,{dur})   (below everything in the scene)
     --------------------------------------------------------------- */
  EP.ROOM = { floorY: 770 };
  EP.room = function (parent, o) {
    o = o || {};
    var fy = o.floorY || EP.ROOM.floorY, pap = o.paper ? " ep-paper" : "";
    var wall = K.obj(parent, "ep-wall" + pap, { x: -60, y: -60, w: 2040, h: fy + 60, z: -3, show: o.show });
    var floor = K.obj(parent, "ep-floor" + pap, { x: -60, y: fy, w: 2040, h: 1140 - fy, z: -3, show: o.show });
    [wall, floor].forEach(function (h) { h.el.setAttribute("data-layout-ignore", ""); });
    var r = { wall: wall, floor: floor, floorY: fy, els: [wall.el, floor.el] };
    r["in"] = function (tl, t, k) { ft(tl, r.els, { opacity: 0 }, { opacity: 1, duration: (k && k.dur) || 0.6, ease: "power1.inOut" }, t); return t + ((k && k.dur) || 0.6); };
    r.out = function (tl, t, k) { ft(tl, r.els, { opacity: 1 }, { opacity: 0, duration: (k && k.dur) || 0.6, ease: "power1.inOut" }, t); return t + ((k && k.dur) || 0.6); };
    return r;
  };

  /* small drawn glyphs (SVG, never text): 'tick' 'pages' 'leafStruck' 'flag' 'page' 'coin'. EP.glyph(parent,kind,{x,y,w,h,color,stroke,show,z}) ; g.in(tl,t) */
  EP.glyph = function (parent, kind, o) {
    o = o || {};
    var w = o.w || 80, h = o.h || 60, c = o.color || INK, sw = o.stroke || 4;
    var hd = K.obj(parent, "", { x: o.x || 0, y: o.y || 0, w: w, h: h, show: o.show, z: o.z });
    var s = K.svgIn(hd.el, w, h), a = { fill: "none", stroke: c, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round" };
    function P(d, extra) { var at = {}, k; for (k in a) at[k] = a[k]; at.d = d; for (k in extra) at[k] = extra[k]; return sv("path", at, s); }
    if (kind === "tick") P("M" + w * 0.25 + " " + h * 0.52 + " L" + w * 0.43 + " " + h * 0.72 + " L" + w * 0.76 + " " + h * 0.28);
    else if (kind === "pages") [0, 1, 2].forEach(function (i) { var x = w * 0.15 + i * w * 0.22, y = h * 0.18 + i * 3; P("M" + x + " " + y + " h" + w * 0.3 + " v" + h * 0.6 + " h-" + w * 0.3 + " Z", { fill: "#f3ecda" }); P("M" + (x + 5) + " " + (y + 12) + " h" + (w * 0.3 - 10) + " M" + (x + 5) + " " + (y + 22) + " h" + (w * 0.3 - 14), { "stroke-width": sw * 0.5 }); });
    else if (kind === "leafStruck") { P("M" + w * 0.3 + " " + h * 0.12 + " h" + w * 0.4 + " v" + h * 0.76 + " h-" + w * 0.4 + " Z", { fill: "#f3ecda" }); P("M" + w * 0.3 + " " + h * 0.3 + " h" + w * 0.4, { "stroke-width": sw * 0.6 }); P("M" + w * 0.18 + " " + h * 0.85 + " L" + w * 0.82 + " " + h * 0.15); }
    else if (kind === "flag") { P("M" + w * 0.3 + " " + h * 0.9 + " V" + h * 0.1); P("M" + w * 0.3 + " " + h * 0.12 + " L" + w * 0.78 + " " + h * 0.28 + " L" + w * 0.3 + " " + h * 0.46 + " Z", { fill: c }); }
    else if (kind === "page") { P("M" + w * 0.28 + " " + h * 0.1 + " h" + w * 0.44 + " v" + h * 0.8 + " h-" + w * 0.44 + " Z", { fill: "#f3ecda" }); [0.3, 0.45, 0.6].forEach(function (f) { P("M" + w * 0.36 + " " + h * f + " h" + w * 0.28, { "stroke-width": sw * 0.5 }); }); }
    else if (kind === "coin") { sv("circle", { cx: w / 2, cy: h / 2, r: Math.min(w, h) * 0.36, fill: "#d8c08a", stroke: c, "stroke-width": sw }, s); sv("circle", { cx: w / 2, cy: h / 2, r: Math.min(w, h) * 0.22, fill: "none", stroke: c, "stroke-width": sw * 0.5 }, s); }
    hd.svg = s;
    hd["in"] = function (tl, t, k) { ft(tl, hd.el, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: (k && k.dur) || 0.3, ease: "back.out(1.8)" }, t); return t + 0.3; };
    return hd;
  };
  /* a bubble holding a drawn glyph instead of a letter (e.g. the meeting's agreement tick). EP.glyphBubble(parent,{x,y,glyph,kind,ink,w,h}) */
  EP.glyphBubble = function (parent, o) {
    var w = o.w || 96, h = o.h || 78, th = o.kind === "thought";
    var b = EP.bubble(parent, { kind: th ? "thought" : "speech", x: o.x, y: o.y, text: "", side: o.side || "center", accent: !th, ink: o.ink, w: w, h: h });
    b.glyph = EP.glyph(b.el, o.glyph, { w: w, h: h, color: th ? (o.ink ? INK : CREAM) : (o.ink ? "#f6efe0" : "#1d1a22"), show: true, stroke: o.stroke || 5 });
    return b;
  };

  /* ---------------------------------------------------------------
     8. THE MEETING (ch04 4B, ch08 8A/8B), overhead, on the desk ground
     EP.meeting(parent) ; m.p.amir ... m.p.you ; m.drop(tl,t) ; m.show() (visible from frame 0) ; m.say(tl,t,name,text,{glyph:'tick',size,dx,dy}) ;
     m.think(tl,t,'left'|'right',glyph) ; m.lines(tl,t) (each colleague to the calendar, separately) ; m.chain(tl,t) (Amir->Bea->Cole->Dana) ;
     m.tally(tl,t,{x,y}) ; m.bundle(tl,t) ; m.noteXY(name) ; m.headXY(name)
     --------------------------------------------------------------- */
  EP.MEET = { cx: 960, cy: 440, rx: 440, ry: 185, seats: { amir: [735, 215], bea: [1185, 215], cole: [1475, 440], dana: [445, 440], you: [960, 690] }, order: ["amir", "bea", "cole", "dana"] };
  EP.meeting = function (parent, o) {
    o = o || {};
    var M = { p: {}, parent: parent }, C = EP.MEET;
    var tb = K.obj(parent, "ep-table", { x: C.cx - C.rx, y: C.cy - C.ry, w: 2 * C.rx, h: 2 * C.ry, z: 1 });
    var leaf = K.obj(parent, "ep-leaf", { x: C.cx - 55, y: C.cy - 66, w: 110, h: 132, z: 2, rot: -4 });
    mk("div", "ep-leaf-band", leaf.el);
    M.table = tb; M.leaf = leaf;
    Object.keys(C.seats).forEach(function (n) {
      var s0 = C.seats[n], rot = Math.atan2(C.cx - s0[0], -(C.cy - s0[1])) * 180 / Math.PI;
      M.p[n] = EP.overhead(parent, { x: s0[0], y: s0[1], look: EP.CAST[n], scale: 0.95, rot: rot, face: "neutral", z: 3 });
    });
    var you = C.seats.you, ring = K.ink(parent, "M" + (you[0] - 95) + " " + you[1] + " a95 95 0 1 0 190 0 a95 95 0 1 0 -190 0", { color: CREAM2, stroke: 3, dash: "10 9" });
    ring.el.style.zIndex = 2; M.ring = ring;
    M.headXY = function (n) { var s0 = C.seats[n]; return { x: s0[0], y: s0[1] }; };
    M.noteXY = function (n) { var s0 = C.seats[n]; return { x: s0[0] + (C.cx - s0[0]) * 0.38, y: s0[1] + (C.cy - s0[1]) * 0.38 }; };
    M.drop = function (tl, t) {
      ft(tl, tb.el, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, t);
      K.enter(tl, t + 0.25, leaf, { from: "drop" });
      Object.keys(M.p).forEach(function (n, i) { K.enter(tl, t + 0.15 + i * 0.08, M.p[n], { from: "pop", dur: 0.4 }); });
      ring.draw(tl, t + 0.6);
      return t + 0.9;
    };
    M.show = function () { [tb.el, leaf.el].concat(Object.keys(M.p).map(function (n) { return M.p[n].el; })).forEach(function (e) { e.style.opacity = "1"; }); ring.path.setAttribute("opacity", "1"); };
    M.say = function (tl, t, n, text, k) {
      k = k || {};
      var h = M.headXY(n), x = h.x + (k.dx || 0), y = h.y - 50 + (k.dy || 0), b;
      if (k.glyph) b = EP.glyphBubble(parent, { x: x, y: y, glyph: k.glyph });
      else b = EP.bubble(parent, { kind: "speech", x: x, y: y, text: text, side: "center", accent: true, size: k.size || 36 });
      b.el.style.zIndex = 6;
      b["in"](tl, t);
      if (M.p[n].face) { M.p[n].face(tl, t, "speaking"); M.p[n].face(tl, t + 0.35, "neutral"); }
      return b;
    };
    M.think = function (tl, t, side, glyph) {
      var w = 220, h = 150, b = EP.bubble(parent, { kind: "thought", x: you[0] + (side === "left" ? -70 : 70), y: you[1] - 20, text: "", side: side === "left" ? "left" : "right", w: w, h: h });
      b.el.style.zIndex = 6;
      if (glyph) EP.glyph(b.el, glyph, { x: w * 0.2, y: h * 0.12, w: w * 0.6, h: h * 0.76, color: INK, show: true });
      b["in"](tl, t);
      return b;
    };
    M.lines = function (tl, t) {
      var out = [];
      C.order.forEach(function (n, i) {
        var a = C.seats[n], d = "M" + a[0] + " " + a[1] + " L" + (C.cx + (a[0] - C.cx) * 0.2) + " " + (C.cy + (a[1] - C.cy) * 0.2);
        var l = K.ink(parent, d, { color: CREAM, stroke: 3 }); l.el.style.zIndex = 4; l.draw(tl, t + i * 0.12, { dur: 0.5 }); out.push(l.el);
      });
      return out;
    };
    M.chain = function (tl, t) {
      var out = [];
      for (var i = 0; i < 3; i++) {
        var a = C.seats[C.order[i]], b = C.seats[C.order[i + 1]];
        var ar = K.arrow(parent, { from: [a[0] + (b[0] - a[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.18], to: [a[0] + (b[0] - a[0]) * 0.82, a[1] + (b[1] - a[1]) * 0.82], bend: i === 2 ? 40 : -40, color: CREAM, stroke: 4 });
        ar.el.style.zIndex = 4; ar.draw(tl, t + i * 0.35, { dur: 0.45 }); out.push(ar.el);
      }
      return out;
    };
    M.tally = function (tl, t, k) {
      var x0 = (k && k.x) || 1150, y0 = (k && k.y) || 790, out = [];
      for (var i = 0; i < 4; i++) { var l = K.ink(parent, "M" + (x0 + i * 22) + " " + y0 + " L" + (x0 + i * 22 + 4) + " " + (y0 - 56), { color: CREAM, stroke: 5 }); l.el.style.zIndex = 5; l.draw(tl, t + i * 0.18, { dur: 0.15 }); out.push(l); }
      M._tally = out;
      return out;
    };
    M.bundle = function (tl, t) {
      (M._tally || []).forEach(function (l, i) { ft(tl, l.el, { x: 0 }, { x: (1.5 - i) * 20, duration: 0.6, ease: "power2.inOut" }, t); });
      return t + 0.6;
    };
    return M;
  };

  /* note card with five empty cells: an estimate marked without words. EP.noteCard(parent,{x,y,w,h,rot,seed,show,z})
     n.mark(tl,t,cell 0-4) (cross in the cell + one scribble line) ; n.faceDown(tl,t) ; n.faceUp(tl,t) ; n.lift(tl,t,glyph,{color}) */
  EP.noteCard = function (parent, o) {
    var w = o.w || 200, h = o.h || 140;
    var hd = K.obj(parent, "ep-note", { x: o.x, y: o.y, w: w, h: h, rot: o.rot || 0, show: o.show, z: o.z == null ? 5 : o.z });
    var face = mk("div", "ep-note-face", hd.el), back = mk("div", "ep-note-back", hd.el);
    back.style.opacity = "0";
    var s = K.svgIn(face, w, h), cw = (w - 40) / 5, cy = h * 0.62;
    for (var i = 0; i < 5; i++) sv("rect", { x: 20 + i * cw, y: cy - cw / 2, width: cw - 4, height: cw - 4, fill: "none", stroke: INK2, "stroke-width": 2.5 }, s);
    var sc = K.scribble(face, { x: 22, y: h * 0.3, w: w * 0.7, lines: 1, pitch: 30, xh: 7, seed: o.seed || 3, color: "ink" });
    sc.lines.forEach(function (L) { L.el.style.clipPath = "inset(-60% 101% -60% -3%)"; });
    hd.mark = function (tl, t, cell) {
      var x = 20 + cell * cw, p = K.drawable(sv("path", { d: "M" + (x + 6) + " " + (cy - cw / 2 + 6) + " L" + (x + cw - 10) + " " + (cy + cw / 2 - 10) + " M" + (x + cw - 10) + " " + (cy - cw / 2 + 6) + " L" + (x + 6) + " " + (cy + cw / 2 - 10), fill: "none", stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }, s));
      K.draw(tl, t, p, { dur: 0.35 });
      sc.draw(tl, t + 0.3, { dur: 0.6 });
      return t + 0.9;
    };
    function flip(tl, t, down) { ft(tl, hd.el, { scaleX: 1 }, { scaleX: 0.02, duration: 0.18, ease: "power2.in" }, t); tl.set(back, { opacity: down ? 1 : 0 }, t + 0.18); tl.set(face, { opacity: down ? 0 : 1 }, t + 0.18); ft(tl, hd.el, { scaleX: 0.02 }, { scaleX: 1, duration: 0.18, ease: "power2.out" }, t + 0.18); return t + 0.36; }
    hd.faceDown = function (tl, t) { return flip(tl, t, true); };
    hd.faceUp = function (tl, t) { return flip(tl, t, false); };
    hd.lift = function (tl, t, glyph, k) {
      ft(tl, hd.el, { y: 0 }, { y: -12, duration: 0.3, ease: "power2.out" }, t);
      ft(tl, hd.el, { boxShadow: "0 0 0 0px rgba(241,233,214,0)" }, { boxShadow: "0 0 0 4px rgba(241,233,214,0.95)", duration: 0.3 }, t);
      if (glyph) { var g = EP.glyph(parent, glyph, { x: o.x + w + 8, y: o.y - 14, w: 64, h: 64, color: (k && k.color) || CREAM, z: 6 }); g["in"](tl, t + 0.15); return g; }
      return null;
    };
    hd.cellW = cw;
    return hd;
  };

  /* four-panel split (ch08 8B): each colleague in a panel with a note. EP.quad(parent,{cast}) ;
     q.in(tl,t) ; q.write(tl,t,cells[]) (all at the same moment) ; q.faceDown(tl,t) ; q.out(tl,t) ; q.panels / q.people / q.notes */
  EP.QUAD = [[120, 120], [970, 120], [120, 490], [970, 490]];
  EP.quad = function (parent, o) {
    o = o || {};
    var cast = o.cast || ["amir", "bea", "cole", "dana"], Q = { panels: [], people: [], notes: [] };
    cast.forEach(function (n, i) {
      var pp = EP.QUAD[i], pn = K.obj(parent, "ep-panel", { x: pp[0], y: pp[1], w: 830, h: 350, z: 2 });
      var person = EP.person(pn, { x: 230, y: 400, scale: 0.62, look: EP.CAST[n], pose: "sitWrite", face: "neutral", show: true });
      var note = EP.noteCard(pn, { x: 470, y: 120, w: 240, h: 160, rot: (i % 2 ? 3 : -3), show: true, seed: 11 + i });
      Q.panels.push(pn); Q.people.push(person); Q.notes.push(note);
    });
    Q["in"] = function (tl, t) { ft(tl, Q.panels.map(function (p) { return p.el; }), { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, t); return t + 0.5; };
    Q.write = function (tl, t, cells) { Q.notes.forEach(function (nt, i) { nt.mark(tl, t, cells[i]); }); return t + 0.9; };
    Q.faceDown = function (tl, t) { Q.notes.forEach(function (nt) { nt.faceDown(tl, t); }); return t + 0.36; };
    Q.out = function (tl, t, k) {
      var d = (k && k.dur) || 0.6;
      Q.panels.forEach(function (p, i) { var c = EP.QUAD[i]; ft(tl, p.el, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: (960 - (c[0] + 415)) * 0.6, y: (480 - (c[1] + 175)) * 0.6, scale: 0.5, opacity: 0, duration: d, ease: "power2.in" }, t); });
      return t + d;
    };
    return Q;
  };

  /* ---------------------------------------------------------------
     9. THE CHAIN ROW (ch06 6B), ink on cream paper
     EP.chainRow(parent,{xs:[300,480,660], y (bubble tail tips), letters:['C','C','C'], partX:900, tilt:16})
     r.draw(tl,t) ; r.snap(tl,t,i) ; r.loosen(tl,t,{tiltTo:8}) (never fully slack) ; r.ring(tl,t,i) ; r.lineTo(tl,t,i,{x,y}) ;
     r.spread(tl,t,dx) ; r.admit(tl,t,x) ; r.part (the participant's empty bubble) ; r.b[i]
     --------------------------------------------------------------- */
  EP.chainRow = function (parent, o) {
    var xs = o.xs || [300, 480, 660], y = o.y, L = o.letters || ["C", "C", "C"], px0 = o.partX || 900, tilt = o.tilt == null ? 16 : o.tilt;
    var R = { b: [], segs: [], parent: parent }, by = y + 22, i;
    xs.forEach(function (x, j) { R.b.push(EP.bubble(parent, { kind: "speech", x: x, y: y, text: L[j], side: "center", accent: true, ink: true })); });
    var pts = [xs[0] - 60];
    for (i = 1; i < xs.length; i++) pts.push((xs[i] + xs[i - 1]) / 2);
    pts.push(xs[xs.length - 1] + 60);
    for (i = 0; i < pts.length - 1; i++) R.segs.push(K.ink(parent, "M" + pts[i] + " " + by + " L" + pts[i + 1] + " " + by, { color: INK, stroke: 6, ink: true }));
    R.part = EP.bubble(parent, { kind: "speech", x: px0, y: y, text: "", side: "center", accent: true, empty: true, ink: true });
    gsap.set(R.part.el, { rotation: -tilt });
    var x1 = pts[pts.length - 1], tx = px0 - 30, ty = y - 6;
    R.dTaut = "M" + x1 + " " + by + " Q" + ((x1 + tx) / 2) + " " + ((by + ty) / 2) + " " + tx + " " + ty;
    R.dLoose = "M" + x1 + " " + by + " Q" + ((x1 + tx) / 2) + " " + (by + 46) + " " + tx + " " + ty;
    R.tether = K.ink(parent, R.dTaut, { color: INK, stroke: 3, ink: true });
    R.draw = function (tl, t) {
      R.b.forEach(function (b, j) { b["in"](tl, t + j * 0.25); });
      R.segs.forEach(function (sg, j) { sg.draw(tl, t + 0.6 + j * 0.1, { dur: 0.3 }); });
      R.part["in"](tl, t + 1.0);
      R.tether.draw(tl, t + 1.1, { dur: 0.35 });
      return t + 1.5;
    };
    R.snap = function (tl, t, j) {
      [j, j + 1].forEach(function (q, k) { ft(tl, R.segs[q].el, { y: 0, rotation: 0, opacity: 1 }, { y: 8, rotation: k ? 5 : -5, opacity: 0.55, duration: 0.4, ease: "power2.out", transformOrigin: k ? "0% 50%" : "100% 50%" }, t); });
      return t + 0.4;
    };
    R.loosen = function (tl, t, k) {
      k = k || {};
      ft(tl, R.tether.path, { attr: { d: R.dTaut } }, { attr: { d: R.dLoose }, duration: 0.7, ease: "power2.inOut" }, t);
      ft(tl, R.part.el, { rotation: -tilt }, { rotation: -(k.tiltTo == null ? tilt / 2 : k.tiltTo), duration: 0.7, ease: "power2.inOut" }, t);
      return t + 0.7;
    };
    R.ring = function (tl, t, j) {
      var x = xs[j], d = "", n = 28;
      for (var q = 0; q <= n + 2; q++) { var a = -2.4 + q / n * Math.PI * 2; d += (q ? " L" : "M") + (x + Math.cos(a) * 62).toFixed(1) + " " + (y - 70 + Math.sin(a) * 58).toFixed(1); }
      var r = K.ink(parent, d, { color: INK, stroke: 3, ink: true }); r.draw(tl, t, { dur: 0.6 });
      ft(tl, R.b[j].el, { y: 0 }, { y: -8, duration: 0.3, ease: "power2.out" }, t);
      return r;
    };
    R.lineTo = function (tl, t, j, p) {
      var l = K.ink(parent, "M" + xs[j] + " " + (by + 8) + " Q" + ((xs[j] + p.x) / 2) + " " + (Math.max(by, p.y) + 40) + " " + p.x + " " + p.y, { color: INK2, stroke: 3, ink: true });
      l.draw(tl, t, { dur: 0.7 });
      return l;
    };
    R.spread = function (tl, t, dx) {
      ft(tl, R.b[0].el, { x: 0 }, { x: -dx, duration: 0.8, ease: "power2.inOut" }, t);
      ft(tl, R.b[2].el, { x: 0 }, { x: dx, duration: 0.8, ease: "power2.inOut" }, t);
      K.fadeOut(tl, t, R.segs.map(function (s2) { return s2.el; }), { dur: 0.6 });
      return t + 0.8;
    };
    R.admit = function (tl, t, x) {
      ft(tl, R.part.el, { x: 0, rotation: -tilt / 2 }, { x: x - px0, rotation: 0, duration: 0.9, ease: "power2.inOut" }, t);
      K.fadeOut(tl, t, R.tether.el, { dur: 0.4 });
      return t + 0.9;
    };
    return R;
  };

  /* ---------------------------------------------------------------
     10. THE BOOTH (ch05 5B): one pane drawn in ink on the study sheet. EP.booth(parent,{x,y,w:600,h:540,alone:false})
     b.draw(tl,t) ; b.mark(tl,t) ; b.letters(tl,t) (plain ink C letters cross the wall: no bubble, no accent, no sound marks) ;
     b.sightlines(tl,t) (stop at the wall) ; b.think(tl,t) ; b.lettersToThought(tl,t) ; b.brighten(tl,t) ; b.you / b.group / b.card
     --------------------------------------------------------------- */
  EP.booth = function (parent, o) {
    var X = o.x, Y = o.y, w = o.w || 600, h = o.h || 540, B = { group: [], lets: [] };
    var wx = X + w * 0.54, wy = Y + h * 0.16, wh = h * 0.72;
    B.you = EP.person(parent, { x: X + w * 0.2, y: Y + h * 0.9, scale: 0.4, look: EP.CAST.you, pose: "sit", onPaper: true, face: "neutral" });
    if (!o.alone) {
      B.wall = K.obj(parent, "ep-wall-part", { x: wx, y: wy, w: 22, h: wh, z: 2 });
      ["amir", "bea", "cole"].forEach(function (n, i) {
        B.group.push(EP.person(parent, { x: X + w * (0.68 + i * 0.12), y: Y + h * (0.86 - i * 0.03), scale: 0.3, look: EP.CAST[n], pose: "sit", flip: true, onPaper: true, face: "neutral" }));
      });
      var bx = X + w * 0.36, byy = Y + h * 0.6;
      B.box = K.obj(parent, "ep-abox", { x: bx, y: byy, w: 44, h: 44, z: 3 });
      B.boxTick = EP.glyph(parent, "tick", { x: bx - 6, y: byy - 6, w: 56, h: 56, color: INK, z: 4, stroke: 5 });
    } else {
      B.card = EP.lineCard(parent, { place: "token", x: X + w * 0.4, y: Y + h * 0.22, ink: true });
    }
    B.draw = function (tl, t) {
      K.enter(tl, t, B.you, { from: "fade", dur: 0.5 });
      if (B.card) B.card.show(tl, t + 0.3);
      if (B.wall) ft(tl, B.wall.el, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.5, ease: "power2.out", transformOrigin: "50% 100%" }, t + 0.2);
      B.group.forEach(function (p, i) { K.enter(tl, t + 0.4 + i * 0.12, p, { from: "fade", dur: 0.4 }); });
      if (B.box) K.fadeIn(tl, t + 0.6, B.box.el, { dur: 0.3, y: 0 });
      return t + 1.0;
    };
    B.mark = function (tl, t) { return B.boxTick["in"](tl, t); };
    B.letters = function (tl, t) {
      B.group.forEach(function (p, i) {
        var hp = p.point("headTop"), l = K.obj(parent, "ep-plain-letter", { x: hp.x - 20, y: hp.y - 70, w: 40, h: 60, z: 6 });
        l.el.textContent = "C";
        var tx = wx - 90 - i * 50, ty = wy - 10 + i * 30;
        ft(tl, l.el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t + i * 0.2);
        ft(tl, l.el, { x: 0, y: 0 }, { x: tx - (hp.x - 20), y: ty - (hp.y - 70), duration: 1.1, ease: "power2.inOut" }, t + 0.3 + i * 0.2);
        B.lets.push(l);
      });
      return t + 1.8;
    };
    B.sightlines = function (tl, t) {
      var out = [];
      B.group.forEach(function (p, i) { var hp = p.point("headCentre"), l = K.ink(parent, "M" + (hp.x - 24) + " " + (hp.y - 30 - i * 26) + " L" + (wx + 26) + " " + (wy + 40 + i * 50), { color: INK2, stroke: 3, ink: true, dash: "9 7" }); l.draw(tl, t + i * 0.15, { dur: 0.5 }); out.push(l); });
      return out;
    };
    B.think = function (tl, t) {
      var hp = B.you.point("headTop");
      B.thought = EP.bubble(parent, { kind: "thought", x: hp.x + 30, y: hp.y, text: "", side: "right", ink: true, w: 150, h: 104 });
      B.thought["in"](tl, t);
      return B.thought;
    };
    B.lettersToThought = function (tl, t) { B.lets.forEach(function (l, i) { ft(tl, l.el, { scale: 1 }, { scale: 0.85, duration: 0.8, ease: "power2.inOut" }, t + i * 0.1); }); return t + 0.8; };
    B.brighten = function (tl, t) { B.lets.forEach(function (l) { ft(tl, l.el, { opacity: 1 }, { opacity: 0.55, duration: 0.2, ease: "power1.inOut" }, t); ft(tl, l.el, { opacity: 0.55 }, { opacity: 1, duration: 0.2, ease: "power1.inOut" }, t + 0.2); }); return t + 0.4; };
    return B;
  };

  /* ---------------------------------------------------------------
     11. FRAMED ROOMS (ch07 7C): four framed drawings in a row. EP.frames(parent,{x0:610,y:220,w:700,h:400,gap:40})
     f.show(tl,t,i) ; f.bubbles(tl,t) (tiny blank speech bubbles in frame 0) ; f.dash(tl,t,[idx]) ; f.rect(i)
     Frame 0 = the opening room in miniature (card Token above Amir, Bea, Cole, You); 1 round table; 2 a relationship; 3 facts harder to check.
     --------------------------------------------------------------- */
  EP.frames = function (parent, o) {
    o = o || {};
    var x0 = o.x0 == null ? 610 : o.x0, y = o.y == null ? 220 : o.y, w = o.w || 700, h = o.h || 400, gap = o.gap || 40, F = { fr: [], inner: [] }, i;
    for (i = 0; i < 4; i++) {
      var fr = K.obj(parent, "ep-frame", { x: x0 + i * (w + gap), y: y, w: w, h: h, z: 2 });
      fr.dashed = mk("div", "ep-frame-dash", fr.el); fr.dashed.style.opacity = "0";
      F.fr.push(fr); F.inner.push(K.obj(fr, "", { x: 0, y: 0, w: w, h: h, show: true }));
    }
    F.rect = function (j) { return { x: x0 + j * (w + gap), y: y, w: w, h: h }; };
    F.card = EP.lineCard(F.inner[0], { place: "token", x: w / 2 - 174, y: 30, show: true });
    F.row = [];
    ["amir", "bea", "cole", "you"].forEach(function (n, j) { F.row.push(EP.person(F.inner[0], { x: 158 + j * 128, y: h - 20, scale: 0.36, look: EP.CAST[n], pose: "sitFront", show: true })); });
    var st = { fill: "none", stroke: CREAM, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" };
    function art(j, fn) { var s = K.svgIn(F.inner[j].el, w, h); s.setAttribute("data-layout-ignore", ""); fn(s); }
    function P(s, d, ex) { var a = {}, k; for (k in st) a[k] = st[k]; a.d = d; for (k in ex) a[k] = ex[k]; return sv("path", a, s); }
    function head(s, x, yy, r) { P(s, "M" + (x - r) + " " + yy + " a" + r + " " + r + " 0 1 0 " + 2 * r + " 0 a" + r + " " + r + " 0 1 0 -" + 2 * r + " 0", { fill: "#3a3029" }); }
    art(1, function (s) { P(s, "M" + (w / 2 - 150) + " " + (h / 2) + " a150 90 0 1 0 300 0 a150 90 0 1 0 -300 0", { fill: "#5a4736" }); [[-210, 0], [210, 0], [-100, -120], [100, -120], [0, 125]].forEach(function (q) { head(s, w / 2 + q[0], h / 2 + q[1], 30); }); });
    art(2, function (s) { var bx = w / 2 - 120; [bx, bx + 130, bx + 330].forEach(function (x) { head(s, x, h * 0.32, 34); P(s, "M" + (x - 40) + " " + (h * 0.88) + " L" + (x - 34) + " " + (h * 0.48) + " Q" + x + " " + (h * 0.42) + " " + (x + 34) + " " + (h * 0.48) + " L" + (x + 40) + " " + (h * 0.88), { fill: "#3a3029" }); }); P(s, "M" + (bx + 10) + " " + (h * 0.16) + " Q" + (bx + 65) + " " + (h * 0.02) + " " + (bx + 120) + " " + (h * 0.16)); });
    art(3, function (s) { P(s, "M" + (w / 2 - 130) + " 50 h260 v" + (h - 100) + " h-260 Z", { fill: "#e9dfc8", stroke: "#e9dfc8" }); });
    F.scr = K.scribble(F.inner[3], { x: w / 2 - 105, y: 110, w: 210, lines: 5, pitch: 42, seed: 77, color: "ink" });
    var smudge = mk("div", "ep-smudge", F.inner[3].el); smudge.style.cssText = "position:absolute;left:" + (w / 2 - 40) + "px;top:70px;width:210px;height:260px";
    F.show = function (tl, t, j) {
      ft(tl, F.fr[j].el, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, t);
      if (j === 3) F.scr.draw(tl, t + 0.2, { dur: 0.3, stagger: 0.08 });
      return t + 0.5;
    };
    F.bubbles = function (tl, t) {
      var out = [];
      for (var j = 0; j < 3; j++) { var hp = F.row[j].point("headTop"), b = EP.bubble(F.inner[0], { kind: "speech", x: hp.x, y: hp.y + 4, text: "", side: "center", accent: true, w: 46, h: 36 }); b["in"](tl, t + j * 0.25); out.push(b); }
      return out;
    };
    F.dash = function (tl, t, idx) { idx.forEach(function (j) { ft(tl, F.fr[j].el, { borderColor: "rgba(241,233,214,1)" }, { borderColor: "rgba(241,233,214,0)", duration: 0.4 }, t); ft(tl, F.fr[j].dashed, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t); }); return t + 0.4; };
    return F;
  };

  /* ---------------------------------------------------------------
     12. SPLIT FRAME (ch03 3B): a cream panel slides in from the right over the right part of the frame.
     EP.splitFrame(parent,{x:820}) ; s.open(tl,t) ; s.dim(tl,t,on) ; s.panel (a handle: put the people panel's content in it, coordinates inside it) ; s.close(tl,t)
     --------------------------------------------------------------- */
  EP.splitFrame = function (parent, o) {
    o = o || {};
    var x = o.x == null ? 820 : o.x, S = { x: x };
    S.panel = K.obj(parent, "ep-split", { x: x, y: -60, w: 1980 - x, h: 1200, z: 4 });
    S.dimEl = mk("div", "ep-split-dim", S.panel.el);
    S.open = function (tl, t, k) { ft(tl, S.panel.el, { x: 1200, opacity: 1 }, { x: 0, opacity: 1, duration: (k && k.dur) || 0.8, ease: "power3.inOut" }, t); return t + ((k && k.dur) || 0.8); };
    S.dim = function (tl, t, on) { ft(tl, S.dimEl, { opacity: on ? 0 : 0.45 }, { opacity: on ? 0.45 : 0, duration: 0.5, ease: "power1.inOut" }, t); return t + 0.5; };
    S.close = function (tl, t, k) { ft(tl, S.panel.el, { x: 0 }, { x: -1980, duration: (k && k.dur) || 0.8, ease: "power3.inOut" }, t); return t + ((k && k.dur) || 0.8); };
    return S;
  };
})();
