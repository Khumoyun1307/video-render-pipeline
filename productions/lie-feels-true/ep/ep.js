/* =====================================================================
   EPISODE LIBRARY (ep.js) - EP1 "Why a Lie Starts to Feel True".  Owner: Truth Episode Producer.
   Loaded after kit.js (and people.js when integrated) and before scene.js. Synced copy in assets/ep/; never edit copies.
   Every recurring object of the storyboard (04_visuals/storyboard/storyboard.md, Part 1 and Part 5) is built here once,
   so every chapter draws it identically. Deterministic: no Math.random, Date, timers; seeds via K.rng.
   Animation methods take (tl, absoluteSeconds, ...) like the kit and return the end time.
   State-tracking methods (pip, glow, move) must be called in chronological order.
   ===================================================================== */
(function () {
  "use strict";
  var EP = (window.EP = {});
  var NS = "http://www.w3.org/2000/svg";
  var ft = K.ft, mk = K.mk, sv = K.sv;
  var INK = "#1c2540", INK2 = "#3f4558", CREAM = "#f1e9d6", CREAM2 = "#cdbfa3";
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function dom(x) { return x && (x.body || x.el) ? (x.body || x.el) : x; }
  function px(e, o) { for (var k in o) e.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return e; }
  function svgAt(parent, x, y, w, h, cls) { var s = sv("svg", { "class": "k-svg" + (cls ? " " + cls : ""), width: w, height: h, viewBox: "0 0 " + w + " " + h }, dom(parent)); px(s, { left: x, top: y }); return s; }
  function accentUsed() { K._accentUsed = true; }
  EP.GLOW = [0, 0.18, 0.32, 0.46, 0.6];          /* familiarity glow steps (storyboard Part 1) */
  EP.CARD = { w: 800, h: 480, rot: -2 };

  /* wavy line (heat, hesitation) from a to b: amplitude amp, wavelength wl */
  EP.wavyPath = function (a, b, amp, wl) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    var n = Math.max(4, Math.round(L / 10)), d = "", i;
    for (i = 0; i <= n; i++) {
      var s = L * i / n, w = Math.sin(s / (wl || 46) * Math.PI * 2) * (amp || 7) * Math.min(1, s / 30, (L - s) / 30 + 0.2);
      d += (i ? " L" : "M") + f1(a[0] + ux * s + nx * w) + " " + f1(a[1] + uy * s + ny * w);
    }
    return d;
  };

  /* =====================================================================
     THE HERO: EP.sentenceCard(parent, {x, y, answered, pips, glow, ruled, ghost})
     x,y = top-left of the 800x480 card in parent px. One size everywhere (never scale it; move it by position only).
     Children: glow (behind), tilted card (-2 deg) with header, body, boxes, correction; pip strip under the card.
       answered:true  builds the corrected state (check, True dimmed, strike, "Venus") already shown.
       pips:n         first n pips already shown (they appear with the card).   glow: 0..4 initial step.   ruled: rule shown.
     Methods: answer, pip, pulsePips, ghostPip, glowTo, invite, ruleDraw, settle, trace, flip (ch02), anchors.
     ===================================================================== */
  EP.sentenceCard = function (parent, o) {
    o = o || {};
    var hd = K.obj(parent, "ep-sc", { x: o.x || 0, y: o.y || 0, w: 800, h: 480, id: o.id });
    var el = hd.el;
    var glow = mk("div", "ep-sc-glow", el);
    glow.setAttribute("data-layout-ignore", "");
    var tilt = mk("div", "ep-sc-tilt", el);
    gsap.set(tilt, { rotation: EP.CARD.rot, transformOrigin: "400px 240px" });
    var card = mk("div", "k-paper ep-sc-card", tilt);
    var head = mk("div", "ep-sc-head", card, "True or false?");
    var rule = mk("div", "ep-sc-rule", card);
    gsap.set(rule, { scaleX: (o.ruled || (o.answered && o.ruled !== false)) ? 1 : 0, transformOrigin: "0% 50%" });
    var body = mk("div", "ep-sc-body", card);
    var merc = mk("span", "ep-sc-merc", body, "Mercury");
    body.appendChild(document.createTextNode(" is the hottest planet"));
    body.appendChild(document.createElement("br"));
    body.appendChild(document.createTextNode("in our solar system."));
    var strike = mk("span", "ep-sc-strike", merc);
    gsap.set(strike, { scaleX: o.answered ? 1 : 0, transformOrigin: "0% 50%" });
    var venus = K.hand(merc, "Venus", { x: 10, y: -66, size: 56 });
    venus.el.classList.add("ep-sc-venus");
    if (o.answered) venus.el.style.clipPath = "inset(-30% -3% -30% -3%)";
    var boxes = mk("div", "ep-sc-boxes", card);
    var iT = mk("div", "ep-sc-item", boxes), bT = mk("div", "ep-sc-box", iT); mk("span", "", iT, "True");
    var iF = mk("div", "ep-sc-item", boxes), bF = mk("div", "ep-sc-box", iF); mk("span", "", iF, "False");
    iT.style.left = "0px"; iF.style.left = "230px";
    if (o.answered) iT.style.opacity = "0.5";
    var cs = sv("svg", { "class": "ep-sc-check", width: 70, height: 70, viewBox: "0 0 70 70" }, bF);
    var check = sv("path", { d: "M8 38 C14 44 18 50 22 58 C30 38 44 18 64 4", fill: "none", stroke: INK, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" }, cs);
    if (!o.answered) K.drawable(check);
    /* pip strip */
    var strip = mk("div", "ep-sc-pips", tilt), pips = [], rings = [], ghosts = [], N = 8, i;
    var PIP0 = o.header === false ? 0 : 232, PITCH = 70;
    var head2 = null;
    if (o.header !== false) { head2 = mk("div", "ep-sc-pipshead", strip, "encounters"); if (o.header === "later") head2.style.opacity = "0"; }     /* EP ruling 2026-11-29: header with the object; "later" = shown by showHeader (ch01) */
    for (i = 0; i < N; i++) {
      var g = mk("div", "ep-pip-ghost", strip); g.style.left = (PIP0 + i * PITCH) + "px"; ghosts.push(g);
      var rg = mk("div", "ep-pip-ring", strip); rg.style.left = (PIP0 + i * PITCH) + "px"; rings.push(rg);
      var p = mk("div", "ep-pip", strip); p.style.left = (PIP0 + i * PITCH) + "px"; pips.push(p);
    }
    accentUsed();
    var n0 = o.pips == null ? 0 : o.pips;
    for (i = 0; i < n0; i++) pips[i].style.opacity = "1";
    var g0 = o.glow || 0;
    glow.style.opacity = String(EP.GLOW[g0]);

    hd.parts = { pipsHead: head2, glow: glow, tilt: tilt, card: card, head: head, rule: rule, body: body, merc: merc, strike: strike, venus: venus, boxTrue: bT, boxFalse: bF, itemTrue: iT, itemFalse: iF, check: check, strip: strip, pips: pips };
    hd.state = { pips: n0, glow: g0, answered: !!o.answered };

    hd["in"] = function (tl, t, k) { k = k || {}; return K.enter(tl, t, hd, { from: k.from || "fade", dur: k.dur, dist: k.dist }); };
    hd.show = function (tl, t, k) { ft(tl, el, { opacity: 0 }, { opacity: 1, duration: (k && k.dur) || 0.01, ease: "none" }, t); return t; };
    /* ink underline under the word "Mercury" (links the claim to its planet label) */
    var ul = null;
    hd.underlineMercury = function (tl, t) {
      var us = sv("svg", { "class": "k-svg", width: 200, height: 20, viewBox: "0 0 200 20" }, merc); px(us, { left: -4, top: 56 });
      ul = K.drawable(sv("path", { d: "M2 8 C60 12 130 4 196 9", fill: "none", stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, us));
      K.draw(tl, t, ul, { dur: 0.45 });
      return t + 0.45;
    };
    hd.unUnderline = function (tl, t) { if (ul) ft(tl, ul, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, t); return t + 0.3; };
    hd.showHeader = function (tl, t) { if (head2) ft(tl, head2, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, t); return t + 0.45; };
    hd.ruleDraw = function (tl, t) { ft(tl, rule, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: K.pen }, t); return t + 0.5; };
    /* the boxes invite an answer: pop, or thicken (k.thick) */
    hd.invite = function (tl, t, k) {
      k = k || {};
      if (k.thick) { ft(tl, [bT, bF], { borderWidth: 2 }, { borderWidth: 4, duration: 0.35, ease: "power2.out" }, t); return t + 0.35; }
      ft(tl, [bT, bF], { scale: 1 }, { scale: 1.12, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, t);
      return t + 0.36;
    };
    /* the correction (storyboard ch01 beat 6): check, True dims, strike through "Mercury", "Venus" written above. Returns end. */
    hd.answer = function (tl, t) {
      K.draw(tl, t, check, { dur: 0.35, ease: "power2.out" });
      ft(tl, iT, { opacity: 1 }, { opacity: 0.5, duration: 0.4, ease: "power1.inOut" }, t + 0.1);
      ft(tl, strike, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.inOut" }, t + 0.35);
      K.write(tl, t + 0.62, venus, { dur: 0.6 });
      hd.state.answered = true;
      return t + 1.22;
    };
    /* one more encounter: next pip stamps and sends one ring. {glow:false} keeps the glow where it is. */
    hd.pip = function (tl, t, k) {
      k = k || {};
      var j = hd.state.pips;
      if (j >= N) { console.warn("[ep] sentenceCard: no more pip slots"); return t; }
      ft(tl, pips[j], { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t);
      ft(tl, rings[j], { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.4, duration: 0.5, ease: "power1.out" }, t + 0.05);
      ft(tl, ghosts[j], { opacity: 1 }, { opacity: 0, duration: 0.15, ease: "none" }, t);
      hd.state.pips = j + 1;
      if (k.glow !== false) hd.glowTo(tl, t + 0.05, Math.min(4, hd.state.glow + 1));
      return t + 0.5;
    };
    hd.pulsePips = function (tl, t) {
      var vis = pips.slice(0, hd.state.pips);
      ft(tl, vis, { scale: 1 }, { scale: 1.28, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, t);
      ft(tl, rings.slice(0, hd.state.pips), { opacity: 0.7, scale: 1 }, { opacity: 0, scale: 2, duration: 0.5, ease: "power1.out" }, t);
      return t + 0.5;
    };
    /* dashed outline of the next pip ("another encounter") */
    hd.ghostPip = function (tl, t) {
      var j = hd.state.pips;
      ft(tl, ghosts[j], { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, t);
      return { t: t + 0.4, el: ghosts[j], x: PIP0 + j * PITCH };
    };
    hd.glowTo = function (tl, t, step, k) {
      var a = EP.GLOW[hd.state.glow], b = EP.GLOW[Math.max(0, Math.min(4, step))];
      ft(tl, glow, { opacity: a }, { opacity: b, duration: (k && k.dur) || 0.8, ease: "power1.inOut" }, t);
      hd.state.glow = Math.max(0, Math.min(4, step));
      return t + ((k && k.dur) || 0.8);
    };
    /* the card settles a few px (pose tracked) */
    hd.settle = function (tl, t, dy) { return K.move(tl, t, hd, { dy: (hd.pose.y || 0) + (dy == null ? 4 : dy), dur: 0.5, ease: "power2.out" }); };
    /* reading trace under the sentence (ch04): roughness 0..1; redraws in place */
    var traceSvg = null, traceP = null;
    hd.trace = function (tl, t, rough, k) {
      if (!traceSvg) traceSvg = sv("svg", { "class": "ep-sc-trace", width: 640, height: 40, viewBox: "0 0 640 40" }, card);
      var r = K.rng(31 + Math.round(rough * 100)), d = "M0 20", x = 0;
      while (x < 620) { x += 14 + r() * 10; d += " L" + f1(x) + " " + f1(20 + (r() - 0.5) * 34 * rough); }
      if (traceP) ft(tl, traceP, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "none" }, t);
      traceP = K.drawable(sv("path", { d: d, fill: "none", stroke: "#7d8190", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, traceSvg));
      K.draw(tl, t + 0.1, traceP, { dur: (k && k.dur) || 1.2, ease: "none" });
      return t + 0.1 + ((k && k.dur) || 1.2);
    };
    /* card turn (ch02 door): the card turns over (squeezes edge-on) and shows its plain back with backText (e.g. "1977").
       Pips, header and glow hide with the front. card.unflip(tl,t) turns it back. */
    var back = null;
    hd.flip = function (tl, t, backText, k) {
      k = k || {};
      if (!back) { back = mk("div", "k-paper ep-sc-card ep-sc-back", tilt); hd.parts.backText = mk("div", "ep-sc-backtext", back, backText || ""); back.style.opacity = "0"; }
      var d = (k.dur || 0.7) / 2;
      ft(tl, tilt, { scaleX: 1 }, { scaleX: 0.02, duration: d, ease: "power2.in" }, t);
      tl.set([card, strip], { opacity: 0 }, t + d);
      tl.set(back, { opacity: 1 }, t + d);
      ft(tl, glow, { opacity: EP.GLOW[hd.state.glow] }, { opacity: 0, duration: d, ease: "none" }, t);
      ft(tl, tilt, { scaleX: 0.02 }, { scaleX: 1, duration: d, ease: "power2.out" }, t + d);
      hd.state.flipped = true;
      return t + 2 * d;
    };
    hd.unflip = function (tl, t, k) {
      var d = ((k && k.dur) || 0.7) / 2;
      ft(tl, tilt, { scaleX: 1 }, { scaleX: 0.02, duration: d, ease: "power2.in" }, t);
      tl.set([card, strip], { opacity: 1 }, t + d);
      tl.set(back, { opacity: 0 }, t + d);
      ft(tl, glow, { opacity: 0 }, { opacity: EP.GLOW[hd.state.glow], duration: d, ease: "none" }, t + d);
      ft(tl, tilt, { scaleX: 0.02 }, { scaleX: 1, duration: d, ease: "power2.out" }, t + d);
      hd.state.flipped = false;
      return t + 2 * d;
    };
    /* anchors in PARENT px (rotation ignored, within a few px): right end of the word "Mercury", centre of the card, pip slot j */
    hd.anchor = function (name, j) {
      var X = hd.x + (hd.pose.x || 0), Y = hd.y + (hd.pose.y || 0);
      if (name === "mercury") return [X + 56 + 196, Y + 196 + 34];
      if (name === "pip") return [X + 24 + PIP0 + (j == null ? hd.state.pips - 1 : j) * PITCH + 26, Y + 500 + 30];
      if (name === "pipsEnd") return [X + 24 + PIP0 + hd.state.pips * PITCH, Y + 500 + 30];
      if (name === "left") return [X, Y + 240];
      if (name === "bottom") return [X + 400, Y + 480];
      return [X + 400, Y + 240];
    };
    return hd;
  };

  /* =====================================================================
     EP.evidenceColumn(parent, {x, y, slots:3, fixed})   x 1500..1740, y 150..690 by default. No header (labels follow speech).
     fixed:true puts it on the kit's frame-fixed layer (no drift, no camera); you then fade it out yourself before j0Out.
     col.in(tl,t) ; col.ghost(tl,t,i,'ruler'|'document'|'magnifier') ; col.fill(tl,t,i,chit) ; col.out(tl,t)
     ===================================================================== */
  function glyph(svg, kind, c) {
    var g = sv("g", { fill: "none", stroke: c, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
    if (kind === "ruler") {
      sv("rect", { x: 12, y: 46, width: 96, height: 30, rx: 3 }, g);
      for (var i = 0; i < 9; i++) sv("path", { d: "M" + (22 + i * 10) + " 46 v" + (i % 2 ? 8 : 14) }, g);
    } else if (kind === "document") {
      sv("path", { d: "M30 14 H74 L92 32 V104 H30 Z M74 14 V32 H92" }, g);
      sv("path", { d: "M42 50 H80 M42 64 H80 M42 78 H66" }, g);
      sv("path", { d: "M104 70 C118 70 118 96 102 100 M102 100 l10 -2 M102 100 l4 -9" }, g);
    } else if (kind === "magnifier") {
      sv("circle", { cx: 50, cy: 50, r: 26 }, g);
      sv("path", { d: "M70 70 L100 100" }, g).setAttribute("stroke-width", 8);
    } else if (kind === "venus") {
      sv("circle", { cx: 60, cy: 60, r: 22 }, g);
      var ring = sv("circle", { cx: 60, cy: 60, r: 36 }, g); ring.setAttribute("stroke-dasharray", "6 6");
    }
    return g;
  }
  EP.glyph = glyph;
  EP.evidenceColumn = function (parent, o) {
    o = o || {};
    var n = o.slots || 3, par = o.fixed ? K.fixedEl : parent;
    var hd = K.obj(par, "k-paper ep-ev", { x: o.x == null ? 1500 : o.x, y: o.y == null ? 120 : o.y, w: 240, h: 580, rot: o.rot == null ? 0.6 : o.rot });
    hd.slots = []; hd.SLOT0 = o.header === false ? 40 : 80;
    if (o.header !== false) hd.head = mk("div", "ep-ev-head", hd.el, "new evidence");      /* EP ruling 2026-11-29; "new evidence" per QA/final_text_audit.md finding 2 */
    for (var i = 0; i < n; i++) {
      var s = mk("div", "ep-ev-slot", hd.el); s.style.top = (hd.SLOT0 + i * 160) + "px";
      hd.slots.push(s);
    }
    hd["in"] = function (tl, t) { return K.enter(tl, t, hd, { from: "right", dist: 160, dur: 0.7 }); };
    hd.out = function (tl, t) { return K.fadeOut(tl, t, hd.el, { dur: 0.4 }); };
    hd.ghost = function (tl, t, i, kind) {
      var s = svgAt(hd.slots[i], 2, 2, 136, 136, "ep-ev-glyph");
      s.setAttribute("viewBox", "0 0 120 120");
      var gg = glyph(s, kind || "ruler", INK2); gg.setAttribute("stroke-width", 5); gg.setAttribute("stroke-dasharray", "7 7");
      /* audit (final text check, 2026-11-29): a ghost must read as "this did not come": dashed and at most 35 % opacity, then it dissolves */
      ft(tl, s, { opacity: 0, scale: 0.85 }, { opacity: 0.35, scale: 1, duration: 0.4, ease: "power2.out" }, t);
      ft(tl, s, { opacity: 0.35 }, { opacity: 0, duration: 0.8, ease: "power1.in" }, t + 1.6);
      return t + 2.4;
    };
    /* a chit (EP.evidenceChit) lands in slot i */
    hd.fill = function (tl, t, i, chit) {
      var wr = K.worldRect(hd), cr = K.worldRect(chit);
      var tx = wr.x + 50 + 10 - cr.x, ty = wr.y + hd.SLOT0 + i * 160 + 10 - cr.y;
      K.move(tl, t, chit, { dx: tx, dy: ty, rot: 0.6, dur: 0.8, ease: "power3.out" });
      ft(tl, chit.el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, t);
      return t + 0.8;
    };
    return hd;
  };
  /* square evidence chit with one ink glyph: EP.evidenceChit(parent,{x,y,glyph,rot}) ; chit.in(tl,t,{from}) */
  EP.evidenceChit = function (parent, o) {
    o = o || {};
    var hd = K.obj(parent, "ep-chit", { x: o.x || 0, y: o.y || 0, w: 120, h: 120, rot: o.rot == null ? -2 : o.rot });
    var s = svgAt(hd.el, 0, 0, 120, 120); glyph(s, o.glyph || "magnifier", INK);
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop" }); };
    hd.glowCream = function (tl, t) { ft(tl, hd.el, { boxShadow: "0 10px 22px rgba(0,0,0,.35), 0 0 0 0 rgba(241,233,214,0)" }, { boxShadow: "0 10px 22px rgba(0,0,0,.35), 0 0 34px 10px rgba(241,233,214,.55)", duration: 0.6, ease: "power2.out" }, t); return t + 0.6; };
    return hd;
  };

  /* =====================================================================
     EP.planets(parent, {mode:'labels'|'orbit'|'venus'})  the fact behind the quiz. Diameters in the true ratio 1 : 2.48
     (Mercury r 36, Venus r 89.3); distances and the Sun are not to scale. Cream line, for dark grounds.
     'labels' : discs at (1400,390) and (1600,610) with their name labels (ch01 1A).  pl.toOrbit(tl,t) glides them to
                (520,520) and (1100,520), the Sun arc rises at the left edge and the orbit arcs draw (ch01 1B).
     'orbit'  : already in orbit places.   'venus' : Venus alone at o.vx,o.vy (ch09A) with atmosphere and trapped heat.
     pl.faintOrbits, pl.toOrbit, pl.ringVenus, pl.atmosphere, pl.heat (returns ends), pl.mercury / pl.venus (handles)
     ===================================================================== */
  EP.planets = function (parent, o) {
    o = o || {};
    var mode = o.mode || "labels", P = {};
    var ORB = { m: [520, 520], v: [1100, 520], sun: [-300, 520], sunR: 420 };
    var START = mode === "labels" ? { m: [1400, 390], v: [1600, 610] } : mode === "venus" ? { m: [-400, -400], v: [o.vx || 1400, o.vy || 440] } : { m: ORB.m, v: ORB.v };
    var RM = 36, RV = 89.3;
    var root = K.obj(parent, "ep-pl", { x: 0, y: 0, w: 1920, h: 1080 });
    root.el.style.opacity = "1";
    var under = svgAt(root.el, 0, 0, 1920, 1080);
    under.setAttribute("data-layout-ignore", "");
    function disc(cx, cy, r, kind, label, labelDy) {
      var h = K.obj(root, "ep-pl", { x: cx - 160, y: cy - 160, w: 320, h: 320 });
      var s = svgAt(h.el, 0, 0, 320, 320);
      var c = 160;
      sv("circle", { cx: c, cy: c, r: r, fill: kind === "v" ? "#57503f" : "#47423a", stroke: CREAM, "stroke-width": 4 }, s);
      if (kind === "m") { [[-12, -10, 6], [10, 8, 4], [-4, 14, 3], [14, -14, 3]].forEach(function (q) { sv("circle", { cx: c + q[0], cy: c + q[1], r: q[2], fill: "none", stroke: CREAM2, "stroke-width": 2 }, s); }); }
      else { [-38, -12, 16, 42].forEach(function (dy, i) { var w = Math.sqrt(Math.max(0, r * r - dy * dy)) * 0.86; sv("path", { d: "M" + f1(c - w) + " " + f1(c + dy) + " Q" + f1(c) + " " + f1(c + dy + (i % 2 ? 8 : -8)) + " " + f1(c + w) + " " + f1(c + dy), fill: "none", stroke: CREAM2, "stroke-width": 2.5, "stroke-linecap": "round" }, s); }); }
      h.svg = s; h.c = c; h.r = r;
      if (label) { var lb = mk("div", "ep-pl-label", h.el, label); px(lb, { left: c, top: c + labelDy }); h.label = lb; }
      return h;
    }
    P.mercury = disc(START.m[0], START.m[1], RM, "m", mode === "venus" ? null : "Mercury", RM + 18);
    P.venus = disc(START.v[0], START.v[1], RV, "v", mode === "venus" || o.noVenusLabel ? null : "Venus", 145);
    if (mode === "venus") P.mercury.el.style.display = "none";
    /* Venus double ring (reveal) */
    var vr = [];
    [RV + 14, RV + 26].forEach(function (rr) { var p = K.drawable(sv("circle", { cx: 160, cy: 160, r: rr, fill: "none", stroke: CREAM, "stroke-width": 3 }, P.venus.svg)); p.setAttribute("transform", "rotate(-90 160 160)"); vr.push(p); });
    /* atmosphere: soft haze annulus + a dashed outer edge (drawn at Venus's current place) */
    var haze = sv("circle", { cx: 160, cy: 160, r: RV + 23, fill: "none", stroke: "rgba(241,233,214,.22)", "stroke-width": 40, opacity: 0 }, P.venus.svg);
    var hazeEdge = sv("circle", { cx: 160, cy: 160, r: RV + 44, fill: "none", stroke: CREAM2, "stroke-width": 2.5, "stroke-dasharray": "8 9", opacity: 0 }, P.venus.svg);
    P.ringVenus = function (tl, t) { K.draw(tl, t, vr, { dur: 0.5, stagger: 0.12 }); return t + 0.62; };
    P.unringVenus = function (tl, t) { ft(tl, vr, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, t); return t + 0.4; };
    P.atmosphere = function (tl, t) {
      ft(tl, haze, { opacity: 0, attr: { r: RV + 4 } }, { opacity: 1, attr: { r: RV + 23 }, duration: 0.8, ease: "power2.out" }, t);
      ft(tl, hazeEdge, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, t + 0.3);
      return t + 0.9;
    };
    if (mode === "venus") { haze.setAttribute("opacity", "1"); hazeEdge.setAttribute("opacity", "1"); }
    /* faint arcs behind the labels-mode discs (context: a solar system), and the real orbits */
    var faint = [];
    if (mode === "labels") {
      [[START.m, 0.3], [START.v, 0.3]].forEach(function (q) {
        var cx = -500, cy = 470, r = Math.hypot(q[0][0] - cx, q[0][1] - cy), a0 = Math.atan2(q[0][1] - cy, q[0][0] - cx);
        var d = "M" + f1(cx + Math.cos(a0 - 0.13) * r) + " " + f1(cy + Math.sin(a0 - 0.13) * r) + " A" + f1(r) + " " + f1(r) + " 0 0 1 " + f1(cx + Math.cos(a0 + 0.035) * r) + " " + f1(cy + Math.sin(a0 + 0.035) * r);
        faint.push(K.drawable(sv("path", { d: d, fill: "none", stroke: CREAM, "stroke-opacity": 0.3, "stroke-width": 3 }, under)));
      });
    }
    P.faintOrbits = function (tl, t) { if (faint.length) K.draw(tl, t, faint, { dur: 0.8, stagger: 0.1 }); return t + 0.9; };
    var sunArc = K.drawable(sv("path", { d: "M" + f1(ORB.sun[0] + Math.cos(-0.95) * ORB.sunR) + " " + f1(ORB.sun[1] + Math.sin(-0.95) * ORB.sunR) + " A" + ORB.sunR + " " + ORB.sunR + " 0 0 1 " + f1(ORB.sun[0] + Math.cos(0.95) * ORB.sunR) + " " + f1(ORB.sun[1] + Math.sin(0.95) * ORB.sunR), fill: "rgba(241,233,214,.10)", "fill-opacity": 0, stroke: CREAM, "stroke-width": 5 }, under));
    var rays = [];
    for (var ri = -3; ri <= 3; ri++) { var a = ri * 0.13, r0 = ORB.sunR + 18, r1 = ORB.sunR + 44; rays.push(K.drawable(sv("path", { d: "M" + f1(ORB.sun[0] + Math.cos(a) * r0) + " " + f1(ORB.sun[1] + Math.sin(a) * r0) + " L" + f1(ORB.sun[0] + Math.cos(a) * r1) + " " + f1(ORB.sun[1] + Math.sin(a) * r1), stroke: CREAM2, "stroke-width": 4, "stroke-linecap": "round" }, under))); }
    function orbitArc(rad, span) { var cx = ORB.sun[0], cy = ORB.sun[1]; return K.drawable(sv("path", { d: "M" + f1(cx + Math.cos(-span) * rad) + " " + f1(cy + Math.sin(-span) * rad) + " A" + rad + " " + rad + " 0 0 1 " + f1(cx + Math.cos(span) * rad) + " " + f1(cy + Math.sin(span) * rad), fill: "none", stroke: CREAM, "stroke-opacity": 0.45, "stroke-width": 3 }, under)); }
    var orbM = orbitArc(ORB.m[0] - ORB.sun[0], 0.5), orbV = orbitArc(ORB.v[0] - ORB.sun[0], 0.34);
    if (mode === "orbit") { [sunArc, orbM, orbV].concat(rays).forEach(function (p) { p.setAttribute("stroke-dashoffset", 0); }); sunArc.setAttribute("fill-opacity", 1); }
    P.toOrbit = function (tl, t, k) {
      var dur = (k && k.dur) || 1.1;
      if (faint.length) ft(tl, faint, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.in" }, t);
      K.move(tl, t, P.mercury, { dx: ORB.m[0] - START.m[0], dy: ORB.m[1] - START.m[1], dur: dur, ease: "power3.inOut" });
      K.move(tl, t, P.venus, { dx: ORB.v[0] - START.v[0], dy: ORB.v[1] - START.v[1], dur: dur, ease: "power3.inOut" });
      K.draw(tl, t + 0.2, sunArc, { dur: 0.9 });
      ft(tl, sunArc, { attr: { "fill-opacity": 0 } }, { attr: { "fill-opacity": 1 }, duration: 0.8, ease: "power1.out" }, t + 0.5);
      K.draw(tl, t + 0.6, rays, { dur: 0.4, stagger: 0.05 });
      K.draw(tl, t + dur - 0.2, [orbM, orbV], { dur: 1.0, stagger: 0.15 });
      return t + dur + 0.95;
    };
    /* heat: wavy arrows from the Sun side. At Mercury they strike the disc and leave outwards (then fade);
       at Venus they enter the haze ring and bounce inside it. Positions are the orbit places (call after toOrbit). */
    P.heat = function (tl, t, k) {
      k = k || {};
      var vx = mode === "venus" ? START.v[0] : ORB.v[0], vy = mode === "venus" ? START.v[1] : ORB.v[1];
      var g = svgAt(root.el, 0, 0, 1920, 1080); g.setAttribute("data-layout-ignore", "");
      var out = [];
      function path(d, extra) { var p = sv("path", { d: d, fill: "none", stroke: CREAM, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, g); for (var q in extra) p.setAttribute(q, extra[q]); return K.drawable(p); }
      var x0 = mode === "venus" ? vx - 520 : 150;
      if (mode !== "venus") {
        /* Mercury: in and straight back out */
        [[500, 506], [544, 530]].forEach(function (q, i) {
          var hit = [ORB.m[0] - RM * 0.96, q[1]];
          var a = path(EP.wavyPath([x0, q[0]], hit, 7, 44));
          var b = path(EP.wavyPath([hit[0] + 6, hit[1] - 6], [hit[0] + 40 + i * 120, hit[1] - 190 - i * 40], 6, 40), { "stroke-opacity": 0.8 });
          K.draw(tl, t + i * 0.15, a, { dur: 0.5, ease: "none" });
          K.draw(tl, t + 0.5 + i * 0.15, b, { dur: 0.4, ease: "none" });
          ft(tl, [a, b], { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.in" }, t + 1.2 + i * 0.15);
          out.push(a, b);
        });
      }
      /* Venus: three arrows into the haze, then a bounce inside the annulus (radii 96..128) */
      [[-0.55, 0], [0.05, 0.25], [0.6, 0.5]].forEach(function (q, i) {
        var ang = Math.PI + q[0], ex = vx + Math.cos(ang) * (RV + 42), ey = vy + Math.sin(ang) * (RV + 42);
        var a = path(EP.wavyPath([x0 + (mode === "venus" ? 0 : 470), ey + (i - 1) * 30], [ex, ey], 7, 44));
        var d = "M" + f1(ex) + " " + f1(ey), steps = 4, pa = [ex, ey];
        for (var s = 1; s <= steps; s++) {
          var aa = ang + s * 0.5 * (i % 2 ? -1 : 1), rr = s % 2 ? RV + 16 : RV + 30, np = [vx + Math.cos(aa) * rr, vy + Math.sin(aa) * rr];
          var am = ang + (s - 0.5) * 0.5 * (i % 2 ? -1 : 1), cr = (s % 2 ? RV + 30 : RV + 16) * 0.99;
          d += " Q" + f1(vx + Math.cos(am) * cr) + " " + f1(vy + Math.sin(am) * cr) + " " + f1(np[0]) + " " + f1(np[1]); pa = np;
        }
        var b = path(d, { "stroke-width": 3, "stroke-opacity": 0.85 });
        K.draw(tl, t + 0.15 + q[1] * 0.6, a, { dur: 0.5, ease: "none" });
        K.draw(tl, t + 0.65 + q[1] * 0.6, b, { dur: 0.7, ease: "none" });
        out.push(a, b);
      });
      return t + 1.65;
    };
    P.root = root;
    P["in"] = function (tl, t, k) { ft(tl, [P.mercury.el, P.venus.el], { opacity: 0 }, { opacity: 1, duration: (k && k.dur) || 0.01, ease: "none" }, t); return t; };
    return P;
  };

  /* =====================================================================
     EP.thread(parent, {from:[x,y], to:[x,y], bend, dashed, stopShort, color:'neutral'|'cream'|'ink'|css, stroke, ink})
     A thin ink thread linking a source to what it touches (copies show their origin). th.draw(tl,t,{dur}) ; th.out(tl,t)
     stopShort (px) leaves a gap before the target: something that cannot be checked or settled from here.
     ===================================================================== */
  EP.thread = function (parent, o) {
    var a = o.from, b = o.to, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    if (o.stopShort) { b = [b[0] - dx / L * o.stopShort, b[1] - dy / L * o.stopShort]; dx = b[0] - a[0]; dy = b[1] - a[1]; L = Math.sqrt(dx * dx + dy * dy) || 1; }
    var bend = o.bend == null ? L * 0.12 : o.bend, cx = (a[0] + b[0]) / 2 - dy / L * bend, cy = (a[1] + b[1]) / 2 + dx / L * bend;
    var c = o.color === "ink" || (o.ink && !o.color) ? INK : o.color === "accent" ? (accentUsed(), "var(--accent)") : o.color && o.color !== "neutral" && o.color !== "cream" ? o.color : CREAM;
    var s = svgAt(parent, 0, 0, 10, 10); s.setAttribute("data-layout-ignore", "");
    var p = sv("path", { d: "M" + f1(a[0]) + " " + f1(a[1]) + " Q" + f1(cx) + " " + f1(cy) + " " + f1(b[0]) + " " + f1(b[1]), fill: "none", stroke: c, "stroke-width": o.stroke || 3, "stroke-linecap": "round" }, s);
    if (o.dashed) { p.setAttribute("stroke-dasharray", "10 9"); p.style.clipPath = "inset(0 100% 0 0)"; }
    else K.drawable(p);
    var hd = { el: s, path: p, from: a, to: b };
    hd.draw = function (tl, t, k) {
      var dur = (k && k.dur) || 0.6;
      if (o.dashed) {          /* reveal a dashed line by a moving clip (direction-agnostic approximation: wipe along x or y) */
        var horiz = Math.abs(dx) >= Math.abs(dy), fwd = horiz ? dx >= 0 : dy >= 0;
        var from = horiz ? (fwd ? "inset(-50% 100% -50% -50%)" : "inset(-50% -50% -50% 100%)") : (fwd ? "inset(-50% -50% 100% -50%)" : "inset(100% -50% -50% -50%)");
        ft(tl, p, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, t);
        ft(tl, p, { clipPath: from }, { clipPath: "inset(-50% -50% -50% -50%)", duration: dur, ease: K.pen }, t);
        return t + dur;
      }
      return K.draw(tl, t, p, { dur: dur });
    };
    hd.out = function (tl, t, k) { return K.fadeOut(tl, t, p, { dur: (k && k.dur) || 0.4 }); };
    hd.pulse = function (tl, t) { ft(tl, p, { attr: { "stroke-width": o.stroke || 3 } }, { attr: { "stroke-width": (o.stroke || 3) * 2.2 }, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, t); return t + 0.5; };
    return hd;
  };

  /* =====================================================================
     PEOPLE. EP.person(parent, {x, y (feet), scale, look, pose, face, flip, onPaper, id})  ->  K.person when the shared
     characters are loaded (assets/people/people.js); otherwise a clearly temporary stand-in with the same method names
     (pose, face, glance, nod, say, walk, idle, point). THE ONLY PLACE THE STAND-IN LIVES: swap by loading people.js.
     EP.bubble(parent, {...}) -> K.bubble with scribble:true (speech that never shows the claim's words), or a stand-in.
     ===================================================================== */
  EP.realPeople = function () { return typeof K.person === "function"; };
  EP.person = function (parent, o) {
    o = o || {};
    if (EP.realPeople()) return K.person(parent, o);
    return standIn(parent, o);
  };
  EP.bubble = function (parent, o) {
    if (typeof K.bubble === "function") return K.bubble(parent, o);
    var w = o.w || 150, h = o.h || 86, hd = K.obj(parent, "ep-standin", { x: o.x - w * 0.16, y: o.y - h - 34, w: w, h: h + 34 });
    var s = svgAt(hd.el, 0, 0, w, h + 34);
    sv("path", { d: "M14 0 H" + (w - 14) + " Q" + w + " 0 " + w + " 14 V" + (h - 14) + " Q" + w + " " + h + " " + (w - 14) + " " + h + " H" + f1(w * 0.36) + " L" + f1(w * 0.16) + " " + (h + 34) + " L" + f1(w * 0.24) + " " + h + " H14 Q0 " + h + " 0 " + (h - 14) + " V14 Q0 0 14 0 Z", fill: "#f1e9d6", stroke: INK, "stroke-width": 4 }, s);
    var r = K.rng(o.seed || 41), d = "M" + f1(w * 0.2) + " " + f1(h / 2);
    for (var q = 1; q <= 16; q++) d += " L" + f1(w * 0.2 + w * 0.6 * q / 16 + (r() - 0.5) * 20) + " " + f1(h / 2 + (q % 2 ? -1 : 1) * h * (0.08 + r() * 0.16));
    sv("path", { d: d, fill: "none", stroke: INK, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
    hd["in"] = function (tl, t) { ft(tl, hd.el, { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.2)" }, t); return t + 0.25; };
    hd.out = function (tl, t) { ft(tl, hd.el, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "power1.in" }, t); return t + 0.25; };
    hd.tip = { x: o.x, y: o.y };
    return hd;
  };
  /* STAND-IN (temporary): an ink-outlined cream figure with dot eyes. Only the methods used by EP1 scenes. */
  function standIn(parent, o) {
    var s = o.scale || 1, H = 490 * s, W = 220 * s, X = o.x || 0, Y = o.y || 0;
    var hd = K.obj(parent, "ep-standin", { x: X - W / 2, y: Y - H, w: W, h: H, show: o.show });
    var svg = svgAt(hd.el, 0, 0, W, H); svg.setAttribute("viewBox", "0 0 220 490");
    sv("path", { d: "M60 470 L70 300 L150 300 L160 470 M70 300 C60 220 70 170 110 165 C150 170 160 220 150 300 Z", fill: "#efe7d3", stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }, svg);
    sv("circle", { cx: 110, cy: 110, r: 56, fill: "#efe7d3", stroke: INK, "stroke-width": 5 }, svg);
    sv("circle", { cx: 92, cy: 108, r: 5, fill: INK }, svg); sv("circle", { cx: 128, cy: 108, r: 5, fill: INK }, svg);
    var mouth = sv("path", { d: "M96 134 Q110 140 124 134", fill: "none", stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, svg);
    var tag = sv("text", { x: 110, y: 250, "text-anchor": "middle", "font-size": 30, fill: INK2 }, svg); tag.textContent = "stand-in"; tag.setAttribute("data-layout-ignore", "");
    hd.foot = { x: X, y: Y }; hd.standIn = true;
    var MOUTH = { neutral: "M96 134 Q110 140 124 134", smile: "M94 130 Q110 148 126 130", confident: "M96 132 Q110 144 124 132", puzzled: "M96 138 Q108 132 124 136", unsure: "M96 138 Q110 132 124 138", thinking: "M100 136 L120 136", curious: "M102 134 Q110 144 118 134", speaking: "M98 132 Q110 150 122 132" };
    var cur = MOUTH[o.face] || MOUTH.neutral; mouth.setAttribute("d", cur);
    hd.face = function (tl, t, name) { var d = MOUTH[name] || MOUTH.neutral; ft(tl, mouth, { attr: { d: cur } }, { attr: { d: d }, duration: 0.2, ease: "power2.inOut" }, t); cur = d; return t + 0.2; };
    var poseFn = function (tl, t, name, po) { return t + ((po && po.dur) || 0.6); };
    var pl = hd.pose; poseFn.x = pl.x; poseFn.y = pl.y; poseFn.scale = pl.scale; poseFn.rot = pl.rot;
    Object.defineProperty(hd, "pose", { configurable: true, enumerable: true, get: function () { return poseFn; },
      set: function (v) { if (v && typeof v === "object") { poseFn.x = v.x; poseFn.y = v.y; poseFn.scale = v.scale; poseFn.rot = v.rot; } } });
    hd.glance = function (tl, t) { return t + 0.22; };
    hd.nod = function (tl, t) { ft(tl, svg, { y: 0 }, { y: 6, duration: 0.15, yoyo: true, repeat: 3, ease: "power1.inOut" }, t); return t + 0.6; };
    hd.idle = function (tl, t0, t1) { return t1; };
    hd.blinks = function (tl, t0, t1) { return t1; };
    hd.walk = function (tl, t, dx, wo) { var steps = (wo && wo.steps) || 2, sd = (wo && wo.stepDur) || 0.42; return K.move(tl, t, hd, { dx: (hd.pose.x || 0) + dx, dur: steps * sd + 0.2, ease: "power1.inOut" }); };
    hd.point = function (name) { return name === "head" || name === "headTop" ? { x: X + (hd.pose.x || 0), y: Y - H + 50 * s } : name === "hand" ? { x: X + 60 * s + (hd.pose.x || 0), y: Y - 260 * s } : { x: X, y: Y }; };
    hd.say = function (tl, t, text, bo) { bo = bo || {}; var p = hd.point("head"); var b = EP.bubble(parent, { x: p.x + (bo.dx || 40), y: p.y + (bo.dy || -20), scribble: true, seed: bo.seed }); b["in"](tl, t); b.end = t + 0.25; if (!bo.keep) b.end = b.out(tl, t + (bo.hold == null ? 1.6 : bo.hold)); return b; };
    hd.think = hd.say;
    return hd;
  }

  /* =====================================================================
     STUDY OBJECTS (ch02, ch03, ch05, ch08): grey-bar cards that are never readable.
     EP.bars(parent,{x,y,w,lines,seed,pitch,color}) ; EP.studyCard(parent,{x,y,w,h,outline:'solid'|'dashed',seed,pips,tag,rot})
     ===================================================================== */
  EP.bars = function (parent, o) {
    var r = K.rng(o.seed || 3), wrap = mk("div", "", dom(parent)); wrap.setAttribute("data-layout-ignore", "");
    px(wrap, { position: "absolute", left: o.x || 0, top: o.y || 0, width: o.w || 200, height: (o.lines || 3) * (o.pitch || 24) });
    for (var i = 0; i < (o.lines || 3); i++) {
      var b = mk("div", "ep-bar", wrap);
      px(b, { left: 0, top: i * (o.pitch || 24), width: Math.round((o.w || 200) * (i === (o.lines || 3) - 1 ? 0.45 + r() * 0.2 : 0.78 + r() * 0.22)), height: o.bar || 12 });
      if (o.color) b.style.background = o.color;
    }
    return wrap;
  };
  EP.studyCard = function (parent, o) {
    o = o || {};
    var w = o.w || 220, h = o.h || 130;
    var hd = K.obj(parent, "ep-paper" + (o.outline === "dashed" ? " ep-dashed" : ""), { x: o.x || 0, y: o.y || 0, w: w, h: h, rot: o.rot == null ? 0 : o.rot });
    var s = svgAt(hd.el, 0, 0, w, h); s.setAttribute("data-layout-ignore", "");
    sv("rect", { x: 2, y: 2, width: w - 4, height: h - 4, rx: 8, fill: "none", stroke: INK, "stroke-width": o.outline === "dashed" ? 2.5 : 3.5, "stroke-dasharray": o.outline === "dashed" ? "10 8" : "none" }, s);
    EP.bars(hd.el, { x: Math.round(w * 0.12), y: Math.round(h * 0.26), w: Math.round(w * 0.76), lines: 3, seed: o.seed || 11, pitch: Math.round(h * 0.2), bar: Math.max(8, Math.round(h * 0.08)) });
    hd.pips = []; hd.nPips = 0;
    for (var i = 0; i < 6; i++) { var p = mk("div", "ep-pip", hd.el); px(p, { left: w - 34 - i * 30, top: -16, width: 26, height: 26 }); hd.pips.push(p); }
    if (o.outline !== "dashed") accentUsed();
    for (i = 0; i < (o.pips || 0); i++) hd.pips[i].style.opacity = "1";
    hd.nPips = o.pips || 0;
    hd.pip = function (tl, t) { var p = hd.pips[hd.nPips++]; ft(tl, p, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t); return t + 0.25; };
    hd.tag = function (tl, t, text, k) { k = k || {}; var tg = mk("div", "ep-tag", hd.el, text); px(tg, { left: k.x == null ? 10 : k.x, top: k.y == null ? h + 8 : k.y }); if (k.color) tg.style.color = k.color; ft(tl, tg, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, t); return tg; };
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop", dur: k && k.dur }); };
    return hd;
  };

  /* =====================================================================
     EP.rail(parent, {x, y, w, mode:'study'|'icon', note, left, right, at, ink, vertical})   a judgment on a scale.
     No numerals, no ticks. study mode REQUIRES note (the schematic label) and throws without it; icon mode takes none.
     r.draw(tl,t) ; r.to(tl,t,frac) one step ; r.ends(tl,t,'left'|'right') ; r.wobble(tl,t) ; r.ghostJump(tl,t)
     ===================================================================== */
  EP.rail = function (parent, o) {
    o = o || {};
    var mode = o.mode || "study";
    if (mode === "study" && !o.note) throw new Error("[ep] EP.rail in study mode needs note:'schematic, not study data' (or use mode:'icon')");
    var w = o.w || 360, c = o.ink ? INK : CREAM, hd = K.obj(parent, "ep-rail", { x: o.x || 0, y: o.y || 0, w: w, h: 40 });
    hd.el.style.opacity = "1";
    var s = svgAt(hd.el, 0, 0, w, 40);
    var line = K.drawable(sv("path", { d: "M0 20 L" + w + " 20", stroke: c, "stroke-width": 4, "stroke-linecap": "round" }, s));
    var mk1 = mk("div", "ep-marker", hd.el); mk1.style.borderTopColor = c; px(mk1, { left: -14, top: -10 }); mk1.style.opacity = "0";
    var cur = o.at == null ? 0.5 : o.at; gsap.set(mk1, { x: cur * w });
    var ends = {};
    ["left", "right"].forEach(function (side) { if (!o[side]) return; var e = mk("div", "ep-railend", hd.el, o[side]); e.style.color = c; px(e, { top: 34 }); if (side === "left") e.style.left = "-10px"; else e.style.right = "-10px"; ends[side] = e; });
    var note = null;
    if (o.note) { note = mk("div", "ep-note" + (o.ink ? " ep-on-paper" : ""), hd.el, o.note); px(note, { left: o.noteX == null ? 0 : o.noteX, top: o.noteY == null ? (o.left || o.right ? 86 : 44) : o.noteY }); }
    hd.line = line; hd.marker = mk1; hd.note = note;
    hd.draw = function (tl, t, k) { K.draw(tl, t, line, { dur: (k && k.dur) || 0.6 }); ft(tl, mk1, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, t + 0.4); if (note && !(k && k.noNote)) ft(tl, note, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, t + 0.5); return t + 0.7; };
    hd.showNote = function (tl, t) { ft(tl, note, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, t); return t + 0.4; };
    hd.ends = function (tl, t, side) { ft(tl, ends[side], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, t); return t + 0.35; };
    hd.to = function (tl, t, f, k) { ft(tl, mk1, { x: cur * w }, { x: f * w, duration: (k && k.dur) || 0.5, ease: "power2.inOut" }, t); cur = f; return t + ((k && k.dur) || 0.5); };
    hd.wobble = function (tl, t) { var a = cur; hd.to(tl, t, Math.min(0.95, a + 0.3), { dur: 0.3 }); hd.to(tl, t + 0.3, Math.max(0.05, a - 0.3), { dur: 0.4 }); return hd.to(tl, t + 0.7, a, { dur: 0.3 }); };
    hd.ghostJump = function (tl, t) { var g = mk("div", "ep-marker", hd.el); g.style.borderTopColor = c; px(g, { left: -14, top: -10 }); g.style.opacity = "0"; g.style.filter = "opacity(.5)"; ft(tl, g, { x: 0, opacity: 0 }, { x: 0, opacity: 0.6, duration: 0.2, ease: "none" }, t); ft(tl, g, { x: 0 }, { x: w, duration: 0.6, ease: "power2.inOut" }, t + 0.2); ft(tl, g, { opacity: 0.6 }, { opacity: 0, duration: 0.3, ease: "none" }, t + 0.85); return t + 1.15; };
    return hd;
  };

  /* =====================================================================
     EP.post(parent,{x,y,scale,seed,pip}) fictional post: grey disc, grey name bar, three grey text bars. No logo, no names.
     EP.sourceDoc(parent,{x,y,kind:'source'|'notebook'})   EP.checklist(parent,{x,y})
     ===================================================================== */
  EP.post = function (parent, o) {
    o = o || {};
    var s = o.scale || 1, w = 360 * s, h = 240 * s, hd = K.obj(parent, "ep-paper", { x: o.x || 0, y: o.y || 0, w: w, h: h, rot: o.rot || 0 });
    hd.el.style.borderRadius = Math.round(18 * s) + "px";
    var av = mk("div", "", hd.el); px(av, { position: "absolute", left: 26 * s, top: 24 * s, width: 56 * s, height: 56 * s, borderRadius: "50%", background: "rgba(28,37,64,.28)" });
    EP.bars(hd.el, { x: 98 * s, y: 36 * s, w: 150 * s, lines: 1, seed: (o.seed || 41) + 1, bar: 14 * s });
    EP.bars(hd.el, { x: 26 * s, y: 104 * s, w: 300 * s, lines: 3, seed: o.seed || 41, pitch: 36 * s, bar: 14 * s });
    var pip = mk("div", "ep-pip", hd.el); px(pip, { left: w - 46 * s, top: -14 * s, width: 32 * s, height: 32 * s }); accentUsed();
    if (o.pip) pip.style.opacity = "1";
    hd.pipEl = pip;
    hd.pip = function (tl, t) { ft(tl, pip, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t); return t + 0.25; };
    hd.cross = function (tl, t) { var cs = svgAt(hd.el, 0, 0, w, h); var a = K.drawable(sv("path", { d: "M" + f1(w * 0.12) + " " + f1(h * 0.18) + " L" + f1(w * 0.88) + " " + f1(h * 0.86), stroke: INK, "stroke-width": 8, "stroke-linecap": "round" }, cs)); var b = K.drawable(sv("path", { d: "M" + f1(w * 0.86) + " " + f1(h * 0.16) + " L" + f1(w * 0.14) + " " + f1(h * 0.88), stroke: INK, "stroke-width": 8, "stroke-linecap": "round" }, cs)); K.draw(tl, t, a, { dur: 0.3 }); K.draw(tl, t + 0.3, b, { dur: 0.3 }); return t + 0.6; };
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop", dur: k && k.dur }); };
    return hd;
  };
  EP.sourceDoc = function (parent, o) {
    o = o || {};
    var nb = o.kind === "notebook", w = nb ? 200 : 210, h = nb ? 250 : 260;
    var hd = K.obj(parent, "ep-paper", { x: o.x || 0, y: o.y || 0, w: w, h: h, rot: o.rot == null ? (nb ? 2 : -2) : o.rot });
    var s = svgAt(hd.el, 0, 0, w, h); s.setAttribute("data-layout-ignore", "");
    if (nb) { for (var i = 0; i < 6; i++) sv("circle", { cx: 16, cy: 30 + i * 38, r: 7, fill: "none", stroke: INK, "stroke-width": 3 }, s); EP.bars(hd.el, { x: 44, y: 44, w: 130, lines: 5, seed: o.seed || 77, pitch: 34 }); }
    else { hd.el.style.clipPath = "polygon(0 0, 78% 0, 100% 16%, 100% 100%, 0 100%)"; sv("path", { d: "M" + f1(w * 0.78) + " 0 V" + f1(h * 0.16) + " H" + w, fill: "rgba(28,37,64,.08)", stroke: INK, "stroke-width": 3 }, s); EP.bars(hd.el, { x: 28, y: 70, w: 150, lines: 4, seed: o.seed || 71, pitch: 34 }); sv("circle", { cx: w - 46, cy: h - 44, r: 22, fill: "none", stroke: INK, "stroke-width": 3 }, s); }
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop" }); };
    return hd;
  };
  EP.checklist = function (parent, o) {
    o = o || {};
    var hd = K.obj(parent, "ep-paper", { x: o.x || 0, y: o.y || 0, w: 240, h: 200, rot: o.rot == null ? -3 : o.rot });
    var s = svgAt(hd.el, 0, 0, 240, 200); s.setAttribute("data-layout-ignore", "");
    for (var i = 0; i < 3; i++) sv("rect", { x: 26, y: 34 + i * 54, width: 32, height: 32, rx: 4, fill: "none", stroke: INK, "stroke-width": 3 }, s);
    for (i = 0; i < 3; i++) EP.bars(hd.el, { x: 74, y: 44 + i * 54, w: 136, lines: 1, seed: 90 + i });
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "bottom" }); };
    return hd;
  };

  /* =====================================================================
     EP.menuBoard(parent,{x,y,w,h,rows,seed})  ch04A: a slate menu board hanging on two strings, chalk only, NO WORDS.
     Each row: a chalk name bar over two or three thinner description bars. mb.row(i) -> {x,y,nameW,nameEnd,descY,descEnd} in PARENT px.
     mb.swingIn(tl,t) ; mb.circle(tl,t,i) ; mb.cup(tl,t,i) ; mb.eyePath(tl,t,fromXY,readRow,skipRow,{readDur,gap}) ; mb.dimDesc(tl,t,i,to) ;
     mb.fillRow(tl,t,i,dur) ; mb.lift(tl,t,i) ; mb.snap(tl,t,i) ; mb.underline(tl,t,i) ; mb.pips(tl,t,i,n)  (accent pips + glow = encounters)
     ===================================================================== */
  var CHALK = "#e9e4d8";
  EP.menuBoard = function (parent, o) {
    o = o || {};
    var X = o.x == null ? 760 : o.x, Y = o.y == null ? 140 : o.y, W = o.w || 740, Hh = o.h || 560, R = o.rows || 6, r = K.rng(o.seed || 61);
    var hd = K.obj(parent, "ep-menu", { x: X, y: Y, w: W, h: Hh });
    var strings = svgAt(hd.el, 0, -Y - 20, W, Y + 20); strings.setAttribute("data-layout-ignore", "");
    sv("path", { d: "M" + f1(W * 0.2) + " 0 L" + f1(W * 0.2) + " " + (Y + 20) + " M" + f1(W * 0.8) + " 0 L" + f1(W * 0.8) + " " + (Y + 20), stroke: "#8a7a62", "stroke-width": 3 }, strings);
    var slate = mk("div", "ep-slate", hd.el);
    var s2 = svgAt(slate, 0, 0, W, Hh); s2.setAttribute("data-layout-ignore", "");
    sv("path", { d: "M" + f1(W / 2 - 26) + " 34 h52 v22 a26 22 0 0 1 -52 0 z M" + f1(W / 2 + 26) + " 42 q16 0 14 12 q-2 10 -14 10", fill: "none", stroke: CHALK, "stroke-width": 3.5, "stroke-linecap": "round" }, s2);
    var rows = [], top = 110, pitch = (Hh - top - 30) / R, i, j;
    for (i = 0; i < R; i++) {
      var y0 = top + i * pitch, nameW = 150 + r() * 130;
      var g = sv("g", {}, s2);
      var nm = sv("rect", { x: 60, y: f1(y0), width: f1(nameW), height: 14, rx: 7, fill: CHALK, opacity: 0.9 }, g);
      var desc = [], nd = 2 + (r() > 0.5 ? 1 : 0);
      for (j = 0; j < nd; j++) { var dw = (W - 160) * (j === nd - 1 ? 0.45 + r() * 0.2 : 0.8 + r() * 0.2); var dr = sv("rect", { x: 60, y: f1(y0 + 26 + j * 16), width: f1(dw), height: 7, rx: 3.5, fill: CHALK, opacity: 0.55 }, g); dr.dataset.w = f1(dw); desc.push(dr); }
      rows.push({ g: g, name: nm, desc: desc, y: y0, nameW: nameW });
    }
    hd.rows = rows;
    hd.row = function (i) { var q = rows[i]; return { x: X + 60, y: Y + q.y, nameW: q.nameW, nameEnd: X + 60 + q.nameW, descY: Y + q.y + 26, descEnd: Y + q.y + 26 + q.desc.length * 16 }; };
    hd.swingIn = function (tl, t) { ft(tl, hd.el, { opacity: 0, y: -380, rotation: 4 }, { opacity: 1, y: 0, rotation: 0, duration: 1.0, ease: "back.out(1.3)" }, t); return t + 1.0; };
    hd.circle = function (tl, t, i) { var q = rows[i]; var c = K.drawable(sv("ellipse", { cx: f1(60 + q.nameW / 2), cy: f1(q.y + 7), rx: f1(q.nameW / 2 + 22), ry: 22, fill: "none", stroke: CHALK, "stroke-width": 3.5 }, s2)); K.draw(tl, t, c, { dur: 0.6 }); return t + 0.6; };
    hd.cup = function (tl, t, i) { var q = rows[i], cx = 60 + q.nameW + 44; var c = K.drawable(sv("path", { d: "M" + f1(cx - 14) + " " + f1(q.y - 6) + " h28 v12 a14 12 0 0 1 -28 0 z", fill: "none", stroke: CHALK, "stroke-width": 3, "stroke-linecap": "round" }, s2)); K.draw(tl, t, c, { dur: 0.4 }); return t + 0.4; };
    /* dotted eye path: reads row readRow slowly, then jumps in one arc over the description of skipRow. Revealed by a clip (a dotted line cannot be drawn on). */
    hd.eyePath = function (tl, t, from, readRow, skipRow, k) {
      k = k || {};
      var a = rows[readRow], b = rows[skipRow], fx = from[0] - X, fy = from[1] - Y, xr = 60 + (W - 160) * 0.9;
      var d1 = "M" + f1(fx) + " " + f1(fy) + " Q" + f1((fx + 60) / 2) + " " + f1(a.y + 30) + " 60 " + f1(a.y + 30) + " L" + f1(xr) + " " + f1(a.y + 30);
      var p1 = sv("path", { d: d1, fill: "none", stroke: CHALK, "stroke-width": 4, "stroke-dasharray": "2 10", "stroke-linecap": "round", opacity: 0.85 }, s2);
      var d2 = "M" + f1(xr) + " " + f1(a.y + 30) + " Q" + f1(W * 0.45) + " " + f1((a.y + b.y) / 2) + " " + f1(60 + b.nameW * 0.6) + " " + f1(b.y + 7) + " Q" + f1(W * 0.55) + " " + f1(b.y - 50) + " " + f1(W - 60) + " " + f1(b.y + 52);
      var p2 = sv("path", { d: d2, fill: "none", stroke: CHALK, "stroke-width": 4, "stroke-dasharray": "2 10", "stroke-linecap": "round", opacity: 0 }, s2);
      p1.style.clipPath = "inset(-20% 100% -20% -20%)";
      ft(tl, p1, { clipPath: "inset(-20% 100% -20% -20%)" }, { clipPath: "inset(-20% -20% -20% -20%)", duration: k.readDur || 1.4, ease: "none" }, t);
      var t2 = t + (k.readDur || 1.4) + (k.gap == null ? 0.3 : k.gap);
      ft(tl, p2, { opacity: 0 }, { opacity: 0.85, duration: 0.5, ease: "power1.out" }, t2);
      return { p1: p1, p2: p2, end: t2 + 0.5 };
    };
    hd.dimDesc = function (tl, t, i, to) { ft(tl, rows[i].desc, { opacity: 0.55 }, { opacity: to == null ? 0.22 : to, duration: 0.4, ease: "none" }, t); return t + 0.4; };
    hd.fillRow = function (tl, t, i, dur) { dur = dur || 1.2; rows[i].desc.forEach(function (dr, j) { ft(tl, dr, { attr: { width: 0 } }, { attr: { width: parseFloat(dr.dataset.w) }, duration: dur / rows[i].desc.length, ease: "none" }, t + j * dur / rows[i].desc.length); }); return t + dur; };
    hd.lift = function (tl, t, i) { ft(tl, rows[i].g, { attr: { transform: "translate(0 0)" } }, { attr: { transform: "translate(0 -8)" }, duration: 0.3, ease: "power2.out" }, t); return t + 0.3; };
    hd.snap = function (tl, t, i) { ft(tl, rows[i].name, { opacity: 0.5 }, { opacity: 1, duration: 0.15, ease: "none" }, t); return t + 0.15; };
    hd.underline = function (tl, t, i) { var q = rows[i]; var u = K.drawable(sv("path", { d: "M56 " + f1(q.y + 22) + " Q" + f1(60 + q.nameW / 2) + " " + f1(q.y + 27) + " " + f1(64 + q.nameW) + " " + f1(q.y + 21), fill: "none", stroke: CHALK, "stroke-width": 3.5, "stroke-linecap": "round" }, s2)); K.draw(tl, t, u, { dur: 0.4 }); return t + 0.4; };
    hd.pips = function (tl, t, i, n) {
      var q = rows[i];
      var gl = mk("div", "ep-menu-glow", slate); px(gl, { left: 20, top: q.y - 34, width: W - 40, height: 90 }); gl.setAttribute("data-layout-ignore", "");
      ft(tl, gl, { opacity: 0 }, { opacity: 0.5, duration: 0.8, ease: "power1.out" }, t);
      for (var j = 0; j < (n || 6); j++) { var p = mk("div", "ep-pip", hd.el); px(p, { left: 60 + q.nameW + 90 + j * 40, top: q.y - 8, width: 30, height: 30 }); ft(tl, p, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t + j * 0.1); }
      accentUsed();
      return t + (n || 6) * 0.1 + 0.25;
    };
    return hd;
  };

  /* =====================================================================
     EP.balance(parent,{x,y,w,ink})  ch04B: beam balance; x,y = pivot (top of the post). Pans hang at the beam ends and stay level.
     b.draw(tl,t) ; b.panXY('left'|'right') parent px of a pan's top centre ; b.weight(tl,t,'left') accent disc drops on a pan ;
     b.emptySquare(tl,t,'right') dashed empty square on a pan ; b.tip(tl,t,deg) positive = LEFT side down ; b.out(tl,t)
     ===================================================================== */
  EP.balance = function (parent, o) {
    o = o || {};
    var X = o.x || 1180, Y = o.y || 480, W = o.w || 440, c = o.ink ? INK : CREAM, hang = 120, half = W / 2;
    var L = X - half - 80, T = Y - 40;
    var hd = K.obj(parent, "ep-bal", { x: L, y: T, w: W + 160, h: 420 });
    var ox = half + 80, oy = 40;
    var s = svgAt(hd.el, 0, 0, W + 160, 420); s.setAttribute("data-layout-ignore", "");
    sv("path", { d: "M" + ox + " " + oy + " L" + ox + " " + (oy + 300) + " M" + (ox - 80) + " " + (oy + 300) + " L" + (ox + 80) + " " + (oy + 300), stroke: c, "stroke-width": 6, "stroke-linecap": "round" }, s);
    var beam = sv("g", {}, s);
    sv("path", { d: "M" + (ox - half) + " " + oy + " L" + (ox + half) + " " + oy, stroke: c, "stroke-width": 6, "stroke-linecap": "round" }, beam);
    sv("circle", { cx: ox, cy: oy, r: 9, fill: c }, s);
    function pan(side) {
      var g = sv("g", {}, s), ex = side === "left" ? ox - half : ox + half;
      sv("path", { d: "M" + ex + " " + oy + " L" + (ex - 60) + " " + (oy + hang) + " M" + ex + " " + oy + " L" + (ex + 60) + " " + (oy + hang), stroke: c, "stroke-width": 2.5 }, g);
      sv("path", { d: "M" + (ex - 80) + " " + (oy + hang) + " Q" + ex + " " + (oy + hang + 40) + " " + (ex + 80) + " " + (oy + hang), fill: "rgba(241,233,214,.12)", stroke: c, "stroke-width": 4 }, g);
      return g;
    }
    var pl = pan("left"), pr = pan("right"), ang = 0, loads = { left: [], right: [] };
    hd.draw = function (tl, t) { ft(tl, hd.el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, t); return t + 0.6; };
    hd.panXY = function (side) { var dy = Math.sin(ang * Math.PI / 180) * half * (side === "left" ? 1 : -1); return { x: X + (side === "left" ? -half : half), y: Y + hang + dy }; };
    hd.weight = function (tl, t, side) {
      var p = hd.panXY(side), d = mk("div", "ep-bal-disc", hd.el); px(d, { left: p.x - L - 34, top: p.y - T - 52 });
      ft(tl, d, { opacity: 0, y: -140 }, { opacity: 1, y: 0, duration: 0.5, ease: "bounce.out" }, t); loads[side].push(d); accentUsed(); return t + 0.5;
    };
    hd.emptySquare = function (tl, t, side) {
      var p = hd.panXY(side), d = mk("div", "ep-bal-sq", hd.el); px(d, { left: p.x - L - 34, top: p.y - T - 66 }); if (o.ink) d.style.borderColor = INK2;
      ft(tl, d, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, t); loads[side].push(d); return t + 0.4;
    };
    hd.tip = function (tl, t, deg, k) {
      var dur = (k && k.dur) || 0.8, a0 = ang, dy0 = Math.sin(a0 * Math.PI / 180) * half, dy1 = Math.sin(deg * Math.PI / 180) * half;
      ft(tl, beam, { attr: { transform: "rotate(" + f1(-a0) + " " + ox + " " + oy + ")" } }, { attr: { transform: "rotate(" + f1(-deg) + " " + ox + " " + oy + ")" }, duration: dur, ease: "power2.inOut" }, t);
      ft(tl, [pl].concat(loads.left), { y: dy0 }, { y: dy1, duration: dur, ease: "power2.inOut" }, t);
      ft(tl, [pr].concat(loads.right), { y: -dy0 }, { y: -dy1, duration: dur, ease: "power2.inOut" }, t);
      ang = deg; return t + dur;
    };
    hd.out = function (tl, t) { return K.fadeOut(tl, t, hd.el, { dur: 0.4 }); };
    return hd;
  };

  /* =====================================================================
     EP.streetMap(parent,{x,y,w,h})  ch04C: top-down ink street map on the paper ground (no names). Map px -> parent px: m.pt(u,v).
     m.draw(tl,t) ; m.house(tl,t) ; m.street(tl,t) the friend's street darkens ; m.route(tl,t,i,{dur}) one walk start -> door (offset per i) ;
     m.stamp(tl,t,i) small ink square beside the house (evidence) ; m.dim(tl,t,to) ; m.start, m.door, m.squaresXY()
     ===================================================================== */
  EP.streetMap = function (parent, o) {
    o = o || {};
    var X = o.x == null ? 210 : o.x, Y = o.y == null ? 150 : o.y, W = o.w || 1500, Hh = o.h || 560;
    var hd = K.obj(parent, "ep-map", { x: X, y: Y, w: W, h: Hh }); hd.el.style.opacity = "1";
    var s = svgAt(hd.el, 0, 0, W, Hh); s.setAttribute("data-layout-ignore", "");
    var HS = [90, 300, 490], VS = [180, 560, 940, 1380], lines = [];
    HS.forEach(function (y) { [0, 34].forEach(function (dd) { lines.push(K.drawable(sv("path", { d: "M0 " + (y + dd) + " L" + W + " " + (y + dd), stroke: INK2, "stroke-width": 3, opacity: 0.8 }, s))); }); });
    VS.forEach(function (x) { [0, 34].forEach(function (dd) { lines.push(K.drawable(sv("path", { d: "M" + (x + dd) + " 0 L" + (x + dd) + " " + Hh, stroke: INK2, "stroke-width": 3, opacity: 0.8 }, s))); }); });
    var streetY = 317, street = sv("path", { d: "M0 " + streetY + " L" + W + " " + streetY, stroke: INK, "stroke-width": 30, opacity: 0 }, s);
    hd.start = [40, streetY]; hd.door = [1180, 270];
    var house = sv("g", { opacity: 0 }, s);
    sv("path", { d: "M1130 272 V200 L1180 158 L1230 200 V272 Z M1168 272 V236 H1192 V272", fill: "#f2ead7", stroke: INK, "stroke-width": 4, "stroke-linejoin": "round" }, house);
    hd.pt = function (u, v) { return [X + u, Y + v]; };
    hd.draw = function (tl, t) { K.draw(tl, t, lines, { dur: 0.6, stagger: 0.05 }); return t + 0.6 + lines.length * 0.05; };
    hd.house = function (tl, t) { ft(tl, house, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, t); return t + 0.4; };
    hd.street = function (tl, t) { ft(tl, street, { opacity: 0 }, { opacity: 0.12, duration: 0.5, ease: "none" }, t); return t + 0.5; };
    hd.route = function (tl, t, i, k) {
      var off = (i - 1) * 9, d = "M" + hd.start[0] + " " + (streetY + off) + " L" + (hd.door[0] - 10 + off) + " " + (streetY + off) + " L" + (hd.door[0] + off) + " " + (hd.door[1] + 4);
      var p = K.drawable(sv("path", { d: d, fill: "none", stroke: INK, "stroke-width": 3, opacity: 0.75, "stroke-linecap": "round", "stroke-linejoin": "round" }, s));
      K.draw(tl, t, p, { dur: (k && k.dur) || 0.6, ease: "power1.inOut" }); return t + ((k && k.dur) || 0.6);
    };
    hd.stamp = function (tl, t, i) {
      var q = sv("rect", { x: 1262, y: 170 + i * 36, width: 26, height: 26, fill: "none", stroke: INK, "stroke-width": 4, opacity: 0 }, s);
      ft(tl, q, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t); return t + 0.25;
    };
    hd.squaresXY = function () { return [X + 1300, Y + 170]; };
    hd.dim = function (tl, t, to) { ft(tl, s, { opacity: 1 }, { opacity: to == null ? 0.4 : to, duration: 0.5, ease: "none" }, t); return t + 0.5; };
    return hd;
  };
  /* EP.invitation(parent,{x,y,w,seed,pip,rot})  envelope front with grey bars (no words; round dashed postmark, never a square).
     inv.in ; inv.pip ; inv.pulsePip ; inv.ring (dashed ink ring: the original) ; inv.anchor('top'|'bottom'|'centre') */
  EP.invitation = function (parent, o) {
    o = o || {};
    var w = o.w || 240, h = Math.round(w * 0.66);
    var hd = K.obj(parent, "ep-paper", { x: o.x || 0, y: o.y || 0, w: w, h: h, rot: o.rot == null ? -3 : o.rot });
    var s = svgAt(hd.el, 0, 0, w, h); s.setAttribute("data-layout-ignore", "");
    sv("path", { d: "M8 8 L" + f1(w / 2) + " " + f1(h * 0.52) + " L" + f1(w - 8) + " 8", fill: "none", stroke: INK2, "stroke-width": 2.5 }, s);
    sv("circle", { cx: f1(w - 34), cy: 30, r: 16, fill: "none", stroke: INK2, "stroke-width": 2.5, "stroke-dasharray": "4 4" }, s);
    EP.bars(hd.el, { x: Math.round(w * 0.22), y: Math.round(h * 0.62), w: Math.round(w * 0.56), lines: 2, seed: o.seed || 81, pitch: 20, bar: 9 });
    var pip = mk("div", "ep-pip", hd.el); px(pip, { left: -12, top: -14, width: 34, height: 34 }); accentUsed();
    if (o.pip) pip.style.opacity = "1";
    hd["in"] = function (tl, t, k) { return K.enter(tl, t, hd, { from: (k && k.from) || "drop" }); };
    hd.pip = function (tl, t) { ft(tl, pip, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, t); return t + 0.25; };
    hd.pulsePip = function (tl, t) { ft(tl, pip, { scale: 1 }, { scale: 1.3, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, t); return t + 0.36; };
    hd.ring = function (tl, t) { var rs = svgAt(hd.el, -20, -20, w + 40, h + 40); var rg = sv("ellipse", { cx: f1(w / 2 + 20), cy: f1(h / 2 + 20), rx: f1(w / 2 + 14), ry: f1(h / 2 + 14), fill: "none", stroke: INK, "stroke-width": 3, "stroke-dasharray": "10 8", opacity: 0 }, rs); ft(tl, rg, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, t); return t + 0.4; };
    hd.anchor = function (where) { var X = hd.x + (hd.pose.x || 0), Y = hd.y + (hd.pose.y || 0); return where === "top" ? [X + w / 2, Y] : where === "bottom" ? [X + w / 2, Y + h] : [X + w / 2, Y + h / 2]; };
    return hd;
  };

  /* =====================================================================
     EP.stack(parent,{x,y,n,w,h,seed})  ch07A: thin study papers fly in from every side and square into one stack (a visual count, NOT 182).
     st.assemble(tl,t,{dur}) ; st.fan(tl,t) (base papers slide out a little and back: the adjustment; no number changes) ;
     st.lift(tl,t) the top paper lifts, returns its handle ; st.slideTo(tl,t,dx,dy) moves the whole stack (pose tracked)
     ===================================================================== */
  EP.stack = function (parent, o) {
    o = o || {};
    var n = o.n || 14, w = o.w || 300, h = o.h || 380, X = o.x == null ? 370 : o.x, Y = o.y == null ? 330 : o.y, r = K.rng(o.seed || 23);
    var hd = K.obj(parent, "ep-stack", { x: X, y: Y, w: w, h: h + n * 4 }); hd.el.style.opacity = "1";
    var sheets = [];
    for (var i = 0; i < n; i++) {
      var sh = K.obj(hd, "ep-paper ep-sheet", { x: 0, y: (n - 1 - i) * 4, w: w, h: h, rot: (r() - 0.5) * 3 });
      sh.el.style.overflow = "hidden"; EP.bars(sh.el, { x: 30, y: 40, w: w - 60, lines: Math.max(2, Math.floor((h - 70) / 40)), seed: 200 + i, pitch: 40, bar: 10 });
      sheets.push(sh);
    }
    hd.sheets = sheets;
    hd.assemble = function (tl, t, k) {
      var dur = (k && k.dur) || 1.2;
      sheets.forEach(function (sh, j) {
        var a = r() * Math.PI * 2;
        ft(tl, sh.el, { opacity: 0, x: Math.cos(a) * 1300, y: Math.sin(a) * 800, rotation: (r() - 0.5) * 60 }, { opacity: 1, x: 0, y: 0, rotation: sh.rot, duration: dur * 0.7, ease: "power3.out" }, t + j * dur * 0.3 / n);
      });
      return t + dur;
    };
    hd.fan = function (tl, t) {
      sheets.slice(0, 4).forEach(function (sh, j) {
        ft(tl, sh.el, { x: 0 }, { x: -60 - j * 14, duration: 0.35, ease: "power2.out" }, t + j * 0.05);
        ft(tl, sh.el, { x: -60 - j * 14 }, { x: 0, duration: 0.4, ease: "power2.inOut" }, t + 0.55 + j * 0.05);
      });
      return t + 1.1;
    };
    hd.lift = function (tl, t) { var top = sheets[n - 1]; ft(tl, top.el, { y: 0 }, { y: -70, duration: 0.5, ease: "power2.out" }, t); return top; };
    hd.slideTo = function (tl, t, dx, dy, k) { return K.move(tl, t, hd, { dx: dx, dy: dy, dur: (k && k.dur) || 0.8 }); };
    return hd;
  };

  /* small honesty note (schematic / not to scale): EP.note(parent,{x,y,text,ink}) ; n.in(tl,t) */
  EP.note = function (parent, o) {
    var e = mk("div", "ep-note" + (o.ink ? " ep-on-paper" : ""), dom(parent), o.text);
    px(e, { left: o.x || 0, top: o.y || 0 });
    return { el: e, "in": function (tl, t) { ft(tl, e, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, t); return t + 0.5; }, out: function (tl, t) { return K.fadeOut(tl, t, e, { dur: 0.4 }); } };
  };
})();
