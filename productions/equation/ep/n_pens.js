/* N-PENS (storyboard section 3, N-PENS): EP.pens.  OWNER: B3, and only B3 edits this file.
   Used by: ch01 (1.06 nibs over the weeks grid; 1.13 the proof line), ch07 (states a-g), ch08 (states h-j).
   Register PL / paper. Two pens, told apart by drawing, not by colour: the human nib is a solid ink dip-pen nib with a paper slit and breather
   hole, the AI nib a drafting ruling pen (ink outline, paper fill, fine tube tip). Each carries a 32 px slip above it. The proof line is one
   ink polyline that grows behind whichever nib leads. Everything redraws from one state object S through K.drive (seek-safe, no onUpdate).

   var P = EP.pens(parent, {human: "ALPÖGE", ai: "CLAUDE"});          // names default to ALPÖGE / CLAUDE; ch01 1.06 uses "MATHEMATICIAN" / "AI"
   --- the story of 4.10 - 4.17 (ch07); every method (tl, t, opts) returns its end time ---
   P.nibsIn(tl, t, {dur: .5})        (a) the two nibs land side by side at the start (human on the join, AI behind on the lower strand's foot) with their slips; they bob
   P.slipRule(tl, t, {dur: .5})      (a) a thin ink rule joins the two slips ("working with Claude")
   P.redIn(tl, t)                    the red line at one half (x 1700) draws, faint hatching right of it (ch07 brings it in on "Riemann hypothesis")
   P.layoutIn(tl, t, {dur: 2, red: true})   (b) the full layout: red line + hatching (unless red:false), the grey toy strip at left, the 42-day time axis along the foot
   P.panBack(tl, t, {out: 1.2, back: 1.2, hold: 0.2, dist: 700})    (c) a grey undated rule runs off-frame left of the human nib; camera pans left and back (K.cam; the caller
                                     keeps the plate's clip: K.driftEl.style.clipPath = "inset(68px)" is set here at t and cleared by P.release)
   P.strands(tl, t, {dur: 2.6})      (d) two grey strands leave the toy's centre line, curve and meet at the join
   P.merge(tl, t, {dur: 1.9})        (d) the ink line leaves the join with a slow S-bend towards the red line; the human nib leads, the AI nib follows; week ticks darken
   P.weeks(tl, t, {dur: 1.7})        (e) both nibs run to the end of week 5 (x 1350)
   P.jogs(tl, t, {back: .32, dur: 2.7})   (f) the AI nib steps back to the end of week 2 and rides on, 24 sudden jogs, each leaves a 12 px grey ring (never counted)
   P.finish(tl, t, {dur: .8})        (g) the AI nib races to the red line (the red line thickens once); the human nib stays at x 1350
   P.ring(i)                         world position {x, y, r} of ring i (0..23) in the finished drawing, for the match cut to N-CHAIN; P.ringOnly(tl, t, i, {dur})
                                     fades everything except ring i
   P.release(tl, t)                  clears the plate clip
   --- ch08 (4.27 - 4.29) ---
   P.full(tl, t)                     the drawing complete and still (end of state g, every part shown)
   P.bracketHuman(tl, t)             (h) ink bracket over the stretch the human nib led (join to the first ring)
   P.slipBack(tl, t, {dur: 1.6})     (i) a small folded paper slip travels back along the line from the AI nib to the human nib
   P.grey(tl, t, {dur: 1.0})         (j) every ink part tweens to grey (an account); the caller eases the camera
   --- ch01 ---
   P.runStraight(tl, t, {x1, x2, y, dur, trail: 150, ease})   1.06: the nibs enter at x1 on height y and run together to x2, one ink line behind the human nib; leaves it on screen
   P.lineShot(tl, t, {x1, y1, x2, y2, dur: .6})               1.13: the proof line alone shoots from (x1, y1) to (x2, y2) (own path, no nibs)
   P.out(tl, t, {dur})               fade everything this component drew (not the lineShot)
   Words: the two slips (1 each). No axes, no numbers. Colours only through CSS variables; deterministic (K.rng(2026)). */
window.EP = window.EP || {};
(function (EP) {
  var ft = K.ft, clamp = K.clamp;
  var M = { x: 580, y: 450 }, RED = { x: 1700, y1: 160, y2: 760 }, AX0 = 300, DAY = 30, AXY = 820;
  var JK = 24, JX0 = 720, JX1 = 1350, NS = 3.8;     /* nib scale: 70 px nibs drawn at 266 px */
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function bez(p0, p1, p2, p3, t) { var u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }

  EP.pens = function (parent, o) {
    o = o || {};
    var NM = { human: o.human || "ALPÖGE", ai: o.ai || "CLAUDE" };
    var S = { hx: M.x, ax: 280, jr: JX0, pm: 270, bob: 0, ph: 0, dy: 0, mode: 0, yy: M.y, x1: M.x, sp: RED.x };
    var hd = { S: S }, ALL = [];
    function reg(e) { ALL.push(e); return e; }

    /* ----- geometry: strands, base line, the 24 jogs ----- */
    var STR = [[[215, 400], [330, 400], [450, 450], [M.x, M.y]], [[215, 500], [330, 500], [450, 450], [M.x, M.y]]];
    function strandD(b) { return "M" + b[0][0] + " " + b[0][1] + " C" + b[1][0] + " " + b[1][1] + " " + b[2][0] + " " + b[2][1] + " " + b[3][0] + " " + b[3][1]; }
    var lowX = [], lowY = [];
    for (var q = 0; q <= 80; q++) { var tt = q / 80, b = STR[1]; lowX.push(bez(b[0][0], b[1][0], b[2][0], b[3][0], tt)); lowY.push(bez(b[0][1], b[1][1], b[2][1], b[3][1], tt)); }
    function lowerY(x) { x = clamp(x, lowX[0], lowX[80]); var i = 0; while (i < 79 && lowX[i + 1] < x) i++; var f = (x - lowX[i]) / (lowX[i + 1] - lowX[i] || 1); return lowY[i] + (lowY[i + 1] - lowY[i]) * f; }
    function baseY(x) { var u = x - M.x; return M.y + 10 * u / 1120 + 38 * Math.sin(2 * Math.PI * u / 760); }
    var rg = K.rng(2026), jx = [], ja = [], jc = [], cum = 0;
    for (var i = 0; i < JK; i++) {
      jx.push(JX0 + (i + 0.15 + rg() * 0.7) * ((JX1 - JX0) / JK));
      var a = 8 + rg() * 16, sg = rg() < 0.5 ? -1 : 1; if (Math.abs(cum + sg * a) > 55) sg = -sg;
      a *= sg; cum += a; ja.push(a); jc.push(cum);
    }
    function lineY(x, jr) {
      var s = 0;
      for (var k = 0; k < JK; k++) { var w = clamp((jr - jx[k]) / 14, 0, 1); if (w > 0) s += ja[k] * w * smooth((x - jx[k]) / 10); }
      if (x > JX1) s *= 1 - smooth((x - JX1) / 350);
      return baseY(x) + s;
    }
    hd.lineY = lineY;
    function ringPos(k) { return { x: jx[k] }; }
    hd.ring = function (k) { return { x: jx[k], y: lineY(jx[k], JX1), r: 6 }; };

    /* ----- one drawing layer ----- */
    var lay = K.obj(parent, "ep-pens", { x: 0, y: 0, show: true }), ps = K.svgIn(lay.el, 10, 10);
    hd.el = lay.el; hd.svg = ps;
    function g0(attrs) { var g = K.sv("g", attrs || {}, ps); g.style.opacity = "0"; return reg(g); }
    function sline(par, x1, y1, x2, y2, w, c) { return K.sv("line", { x1: x1, y1: y1, x2: x2, y2: y2, "stroke-width": w, "stroke-linecap": "round", style: "stroke:" + c }, par); }

    /* toy strip (grey copy of the walls strip, grey centre line) */
    var toy = g0();
    K.sv("rect", { x: 130, y: 330, width: 170, height: 230, style: "fill:var(--fg3);opacity:.35" }, toy);
    sline(toy, 130, 560, 130, 330, 6, "var(--fg2)"); sline(toy, 300, 560, 300, 330, 6, "var(--fg2)");
    var toyC = sline(toy, 215, 555, 215, 335, 6, "var(--fg2)");
    /* red line at one half + faint hatching right of it */
    var redL = K.drawable(K.sv("path", { d: "M" + RED.x + " " + RED.y2 + " V" + RED.y1, fill: "none", "stroke-width": 6, style: "stroke:var(--redc)" }, ps));
    var hat = K.region(parent, { x: RED.x + 6, y: RED.y1, w: 146, h: RED.y2 - RED.y1, kind: "hatch", gap: 9, width: 1.2, color: "fg" });
    hat.el.style.opacity = "0"; var hatT = Infinity;
    /* time axis: 42 day ticks, week ticks bolder; dark overlay opacity follows S.pm */
    var axG = g0(), ticks = [];
    sline(axG, AX0, AXY, AX0 + 42 * DAY, AXY, 6, "var(--fg2)");
    for (var d = 0; d <= 42; d++) {
      var x = AX0 + d * DAY, wk = d % 7 === 0, top = wk ? AXY - 70 : AXY - 36;
      var base = sline(axG, x, AXY, x, top, wk ? 6 : 5, "var(--fg2)");
      var dark = sline(axG, x, AXY, x, top, wk ? 6 : 5, "var(--fg)"); dark.setAttribute("opacity", 0);
      ticks.push({ x: x, dark: dark });
    }
    /* strands, the proof line, rings, the long undated rule */
    var strG = K.sv("g", {}, ps), strands = STR.map(function (b) { return K.drawable(K.sv("path", { d: strandD(b), fill: "none", "stroke-width": 6, "stroke-linecap": "round", style: "stroke:var(--fg2)" }, strG)); });
    reg(strG); strG.style.opacity = "1";
    var lineP = K.sv("path", { d: "M0 0", fill: "none", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", style: "stroke:var(--fg)", opacity: 0 }, ps);
    var rings = K.range(0, JK).map(function (k) { var c = K.sv("circle", { r: 6, "stroke-width": 2.5, style: "fill:var(--bg);stroke:var(--fg2)", opacity: 0 }, ps); return c; });
    var leftRule = K.drawable(K.sv("path", { d: "M" + (M.x - 12) + " " + M.y + " H-1100", fill: "none", "stroke-width": 6, style: "stroke:var(--fg2)" }, ps));
    var slipTrk = K.sv("rect", { x: -20, y: -12, width: 40, height: 24, rx: 2, "stroke-width": 2, style: "fill:var(--bg);stroke:var(--fg)", opacity: 0 }, ps);
    var slipCr = K.sv("path", { d: "M-20 -12 L0 2 L20 -12", fill: "none", "stroke-width": 1.5, style: "stroke:var(--fg)", opacity: 0 }, ps);

    /* nibs: tip at the origin, body leaning right */
    function nib(kind) {
      var out = K.sv("g", {}, ps), g = K.sv("g", { opacity: 0 }, out), r = K.sv("g", { transform: "rotate(22)" }, g);
      if (kind === "human") {
        K.sv("path", { d: "M0 0 L-13 -30 Q-18 -52 -9 -70 L9 -70 Q18 -52 13 -30 Z", style: "fill:var(--fg);stroke:var(--fg)", "stroke-width": 3, "stroke-linejoin": "round" }, r);
        K.sv("path", { d: "M0 -3 V-34", fill: "none", "stroke-width": 3.2, style: "stroke:var(--bg)" }, r);
        K.sv("circle", { cx: 0, cy: -41, r: 4.5, style: "fill:var(--bg)" }, r);
        K.sv("path", { d: "M-12 -30 Q0 -26 12 -30", fill: "none", "stroke-width": 2.2, style: "stroke:var(--bg)" }, r);
      } else {
        K.sv("path", { d: "M0 0 L-9 -26 L-10 -58 L-15 -70 L15 -70 L10 -58 L9 -26 Z", "stroke-width": 4.5, "stroke-linejoin": "round", style: "fill:var(--bg);stroke:var(--fg)" }, r);
        K.sv("path", { d: "M0 -2 V-38", fill: "none", "stroke-width": 3.2, style: "stroke:var(--fg)" }, r);
        K.sv("circle", { cx: 0, cy: -50, r: 5, "stroke-width": 3.6, style: "fill:var(--bg);stroke:var(--fg)" }, r);
      }
      return { out: out, g: g };
    }
    var nH = nib("human"), nA = nib("ai");
    var slH = K.slip(parent, { text: NM.human, x: 0, y: 0, align: "center", valign: "middle", size: 54 });
    var slA = K.slip(parent, { text: NM.ai, x: 0, y: 0, align: "center", valign: "middle", size: 54 });
    [slH, slA].forEach(function (sl) { var tx = sl.el.querySelector(".k-slip-text"); if (tx) { tx.style.color = "var(--fg)"; tx.style.fontWeight = "600"; tx.style.whiteSpace = "nowrap"; } sl.el.style.opacity = ""; });
    hd.slipH = slH; hd.slipA = slA;
    var ruleObj = K.obj(parent, "ep-pens-rule", { x: 0, y: 0, show: true }), rs = K.svgIn(ruleObj.el, 10, 10);
    var slipRuleP = K.drawable(K.sv("path", { d: "M418 288 H526", fill: "none", "stroke-width": 2, style: "stroke:var(--fg);stroke-opacity:0" }, rs));

    /* ----- the one render ----- */
    function render() {
      var bob = S.bob * Math.sin(S.ph * 4.7);
      var hx = S.hx, ax = S.ax, hy, ay;
      if (S.mode === 1) { hy = S.yy; ay = S.yy; }
      else { hy = lineY(hx, S.jr); ay = ax < M.x ? lowerY(ax) : lineY(ax, S.jr); }
      var hp = hy + S.dy + bob * 4, ap = ay + S.dy - bob * 4;
      nH.out.setAttribute("transform", "translate(" + hx.toFixed(1) + " " + hp.toFixed(1) + ") scale(" + NS + ")");
      nA.out.setAttribute("transform", "translate(" + ax.toFixed(1) + " " + ap.toFixed(1) + ") scale(" + NS + ")");
      var topY = Math.max(hp - S.dy - 65 * NS - 70, 125);
      gsap.set(slH.el, { x: Math.min(hx + 70 * NS * 0.375, 1640), y: topY });
      if (S.mode === 1) gsap.set(slA.el, { x: Math.min(ax + 70 * NS * 0.375, 1640), y: Math.max(ap - S.dy - 65 * NS - 70, 125) });
      else gsap.set(slA.el, { x: Math.min(ax + 80, 1560), y: ap - S.dy + 115 });
      var lx = S.mode === 1 ? hx : Math.max(hx, ax), pts = [];
      if (S.mode === 1) { pts.push("M" + S.x1 + " " + S.yy, "L" + lx.toFixed(1) + " " + S.yy); }
      else if (lx > M.x + 0.5) { for (var x = M.x; x < lx; x += 5) pts.push((x === M.x ? "M" : "L") + x + " " + lineY(x, S.jr).toFixed(1)); pts.push("L" + lx.toFixed(1) + " " + lineY(lx, S.jr).toFixed(1)); }
      if (pts.length) { lineP.setAttribute("d", pts.join(" ")); lineP.setAttribute("opacity", 1); } else lineP.setAttribute("opacity", 0);
      rings.forEach(function (c, k) {
        var p = ringPos(k), w = clamp((S.jr - jx[k]) / 14, 0, 1);
        c.setAttribute("cx", p.x.toFixed(1)); c.setAttribute("cy", (lineY(p.x, S.jr)).toFixed(1)); c.setAttribute("opacity", w.toFixed(2));
      });
      ticks.forEach(function (t) { t.dark.setAttribute("opacity", clamp((S.pm - t.x) / 18, 0, 1).toFixed(2)); });
      /* the carried slip (state i) rides the line from S.sp */
      slipTrk.setAttribute("transform", "translate(" + S.sp.toFixed(1) + " " + (lineY(S.sp, S.jr) - 30).toFixed(1) + ")");
      slipCr.setAttribute("transform", "translate(" + S.sp.toFixed(1) + " " + (lineY(S.sp, S.jr) - 30).toFixed(1) + ")");
    }
    render();
    K.drive(K.tl, 0, S, { mode: 0 }, { mode: 0 }, 0.001, "none", render);            /* a seek back to 0 resets the mode flag */
    function dr(tl, t, from, to, dur, ease) { return K.drive(tl, t, S, from, to, dur, ease || "none", render); }

    /* ----- (a) ----- */
    hd.nibsIn = function (tl, t, q) {
      var d = (q && q.dur) || 0.5;
      ft(tl, [nH.g, nA.g], { opacity: 0 }, { opacity: 1, duration: d * 0.6, ease: "power2.out", stagger: 0.12 }, t);
      slH["in"](tl, t + 0.1, { dur: d }); slA["in"](tl, t + 0.25, { dur: d });
      var bf = (q && q.bobFor) || 5.0;
      dr(tl, t, { dy: 60, bob: 0 }, { dy: 0, bob: 1 }, d, "power2.out");
      dr(tl, t, { ph: 0 }, { ph: bf + 0.4 }, bf + 0.4, "none");
      dr(tl, t + bf, { bob: 1 }, { bob: 0 }, 0.4, "power1.inOut");
      return t + d;
    };
    hd.slipRule = function (tl, t, q) { return K.draw(tl, t, slipRuleP, { dur: (q && q.dur) || 0.5 }); };
    /* ----- (b) ----- */
    hd.redIn = function (tl, t, q) {
      K.draw(tl, t, redL, { dur: (q && q.dur) || 0.7, ease: "power1.inOut" });
      hatT = Math.min(hatT, t + 0.3);
      ft(tl, hat.el, { opacity: 0 }, { opacity: 0.28, duration: 0.8, ease: "power1.inOut" }, t + 0.3);
      return t + 0.8;
    };
    hd.layoutIn = function (tl, t, q) {
      var d = (q && q.dur) || 2.0;
      if (!q || q.red !== false) hd.redIn(tl, t);
      ft(tl, toy, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, t + 0.45);
      ft(tl, axG, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.inOut" }, t + 0.9);
      return t + d;
    };
    /* ----- (c) ----- */
    hd.panBack = function (tl, t, q) {
      q = q || {}; var out = q.out || 1.2, back = q.back || 1.2, dist = q.dist || 700;
      tl.set(K.driftEl, { clipPath: "inset(68px)" }, t);
      K.draw(tl, t, leftRule, { dur: 0.5, ease: "power1.out" });
      ft(tl, toy, { opacity: 1 }, { opacity: 0.25, duration: 0.3 }, t);
      var tm = t + 0.3;
      K.cam.to(tl, tm, { x: 960 - dist, y: 540, zoom: 1 }, { dur: out, ease: "power2.inOut" });
      K.cam.to(tl, tm + out + (q.hold == null ? 0.2 : q.hold), { x: 960, y: 540, zoom: 1 }, { dur: back, ease: "power2.inOut" });
      return tm + out + (q.hold == null ? 0.2 : q.hold) + back;
    };
    /* ----- (d) ----- */
    hd.strands = function (tl, t, q) {
      var d = (q && q.dur) || 2.6;
      ft(tl, toy, { opacity: 0.25 }, { opacity: 1, duration: 0.4 }, t);
      ft(tl, toyC, { attr: { "stroke-width": 6 } }, { attr: { "stroke-width": 10 }, duration: 0.3, yoyo: true, repeat: 1 }, t);
      ft(tl, leftRule, { opacity: 1 }, { opacity: 0, duration: 0.4 }, t);
      K.draw(tl, t + 0.4, strands[0], { dur: d, ease: "power1.inOut" });
      K.draw(tl, t + 0.55, strands[1], { dur: d, ease: "power1.inOut" });
      return t + d + 0.55;
    };
    hd.merge = function (tl, t, q) {
      var d = (q && q.dur) || 1.9;
      K.fadeOut(tl, t, ruleObj.el, { dur: 0.3 });
      dr(tl, t, { hx: M.x, ax: 280, pm: 270 }, { hx: 900, ax: 680, pm: 900 }, d, "power1.inOut");
      return t + d;
    };
    /* ----- (e) ----- */
    hd.weeks = function (tl, t, q) {
      var d = (q && q.dur) || 1.7;
      dr(tl, t, { hx: 900, ax: 680, pm: 900 }, { hx: JX1, ax: 1130, pm: JX1 }, d, "power1.out");
      return t + d;
    };
    /* ----- (f) ----- */
    hd.jogs = function (tl, t, q) {
      var bk = (q && q.back) || 0.32, d = (q && q.dur) || 2.7;
      dr(tl, t, { ax: 1130 }, { ax: JX0 }, bk, "power2.inOut");
      dr(tl, t + bk, { ax: JX0, jr: JX0 }, { ax: JX1, jr: JX1 }, d, "none");
      return t + bk + d;
    };
    /* ----- (g) ----- */
    hd.finish = function (tl, t, q) {
      var d = (q && q.dur) || 0.8;
      dr(tl, t, { ax: JX1, pm: JX1 }, { ax: RED.x, pm: 1700 }, d, "power2.in");
      ft(tl, redL, { attr: { "stroke-width": 3 } }, { attr: { "stroke-width": 7 }, duration: 0.25, yoyo: true, repeat: 1, ease: "power1.inOut" }, t + d - 0.05);
      return t + d;
    };
    hd.ringOnly = function (tl, t, k, q) {
      var d = (q && q.dur) || 0.4, p = hd.ring(k);
      var ob = K.obj(parent, "ep-pens-ring", { x: 0, y: 0 }), sx = K.svgIn(ob.el, 10, 10);
      K.sv("circle", { cx: p.x, cy: p.y, r: 6, "stroke-width": 2.5, style: "fill:var(--bg);stroke:var(--fg2)" }, sx);
      tl.set(ob.el, { opacity: 1 }, t);
      K.fadeOut(tl, t, [hd.el, slH.el, slA.el, ruleObj.el], { dur: d });
      if (hatT <= t) ft(tl, hat.el, { opacity: 0.28 }, { opacity: 0, duration: d, ease: "power1.inOut" }, t);
      return { el: ob.el, x: p.x, y: p.y, r: 6, end: t + d };
    };
    hd.release = function (tl, t) { tl.set(K.driftEl, { clipPath: "none" }, t); return t; };
    /* ----- ch08 states ----- */
    hd.full = function (tl, t) {
      tl.set([toy, axG, strG, redL].concat([nH.g, nA.g, hat.el]), { opacity: 1 }, t); tl.set(hat.el, { opacity: 0.28 }, t); hatT = Math.min(hatT, t);
      tl.set(redL, { strokeDashoffset: 0 }, t); tl.set(strands, { strokeDashoffset: 0 }, t);
      tl.set([slH.el, slA.el], { opacity: 1 }, t);
      dr(tl, t, { hx: JX1, ax: RED.x, jr: JX1, pm: 1700, bob: 0, dy: 0 }, { hx: JX1, ax: RED.x, jr: JX1, pm: 1700, bob: 0, dy: 0 }, 0.001, "none");
      return t;
    };
    hd.bracketHuman = function (tl, t) {
      var br = K.bracket(parent, { x1: M.x, x2: jx[0] - 6, y: M.y - 64, h: 14, width: 4 });
      br["in"](tl, t, { dur: 0.6 }); return br;
    };
    hd.slipBack = function (tl, t, q) {
      var d = (q && q.dur) || 1.6;
      tl.set([slipTrk, slipCr], { opacity: 1 }, t);
      return dr(tl, t, { sp: RED.x - 40 }, { sp: JX1 + 40 }, d, "none");
    };
    hd.grey = function (tl, t, q) {
      var d = (q && q.dur) || 1.0;
      [hd.el, slH.el, slA.el].forEach(function (e) { ft(tl, e, { "--fg": K.C.ink }, { "--fg": K.C.pencil, duration: d, ease: "power1.inOut" }, t); });
      return t + d;
    };
    /* ----- ch01 ----- */
    hd.runStraight = function (tl, t, q) {
      var d = q.dur || 2.4, tr = q.trail == null ? 150 : q.trail;
      dr(tl, t, { mode: 1, yy: q.y, x1: q.x1, hx: q.x1, ax: q.x1 - tr, dy: 0, bob: 0 }, { mode: 1, yy: q.y, x1: q.x1, hx: q.x2, ax: q.x2 - tr, dy: 0, bob: 0 }, d, q.ease || "power1.inOut");
      ft(tl, [nH.g, nA.g], { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1 }, t);
      slH["in"](tl, t + 0.1, { dur: 0.3 }); slA["in"](tl, t + 0.2, { dur: 0.3 });
      return t + d;
    };
    hd.lineShot = function (tl, t, q) {
      var ob = K.obj(parent, "ep-pens-shot", { x: 0, y: 0, show: true }), sx = K.svgIn(ob.el, 10, 10);
      var p = K.drawable(K.sv("path", { d: "M" + q.x1 + " " + q.y1 + " L" + q.x2 + " " + q.y2, fill: "none", "stroke-width": 5, "stroke-linecap": "round", style: "stroke:var(--fg)" }, sx));
      return K.draw(tl, t, p, { dur: q.dur || 0.6, ease: "power2.in" });
    };
    hd.out = function (tl, t, q) {
      var d = (q && q.dur) || 0.4;
      K.fadeOut(tl, t, [hd.el, slH.el, slA.el, ruleObj.el], { dur: d });
      if (hatT <= t) ft(tl, hat.el, { opacity: 0.28 }, { opacity: 0, duration: d, ease: "power1.inOut" }, t);
      return t + d;
    };
    return hd;
  };
})(window.EP);
