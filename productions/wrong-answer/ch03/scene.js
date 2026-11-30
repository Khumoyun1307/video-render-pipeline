/* ch03 - P08 to P10: Asch's numbers, then one person. Storyboard v2 Part 2 ch03 beats 1 to 19.
   Every narration-dependent time from K.at(cue, fallback); fallbacks are the provisional times (timing/ch03_words.txt). */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ ground: "warm", drift: 0 });        /* producer review: drift off so the scaled left panel never runs off the frame edge */
  var CREAM = K.C.cream;

  /* ================= 3A  Judgments (dark diagram ground) ================= */
  var sA = K.scene("a");
  K.show(tl, 0, sA, { dur: 0.4 });
  K.ground(tl, 0, "diagram", { dur: 0.45 });                    /* J0 -> diagram, done before the first word (0.5 s) */

  var tHdr = at("header", 0.5);
  var src = K.obj(sA, "c3-src", { x: 150, y: 800 });
  src.el.textContent = "Asch, 1956";
  K.fadeIn(tl, tHdr, src.el, { dur: 0.5, y: 0 });

  var X0 = 552, TY = 362, TH = 480, TW = 130, GAP = 385;   /* round 3: two-line labels need 40 px more headroom; bottom stays at y 842 */           /* producer review: chart about twice the size, centred in the safe area */
  var tr = EP.tracks(sA, { x: X0, y: TY, h: TH, w: TW, gap: GAP, labelSize: 56, wordSize: 56,
    cols: [{ label: "Control group", value: 0.7, text: "0.7%", word: "errors" },
           { label: "Group pressure", value: 36.8, text: "36.8%", word: "wrong answer" }] });
  tr.cols.forEach(function (c) {                                 /* tighter label boxes; values at 100 px */
    c.lab.style.width = "440px"; c.lab.style.left = (c.x + TW / 2 - 220) + "px"; c.lab.style.top = "-128px"; c.lab.style.lineHeight = "1.0";
    c.lab.innerHTML = c.lab.textContent.replace(" ", "<br>");     /* round 3: each label on two lines, centred over its own track */
    c.val.firstChild.style.fontSize = "88px";
  });
  /* control value: lifted so value and word stay above the caption band; short leader from the sliver */
  tr.cols[0].val.style.top = "290px";
  var lead = K.ink(tr.g, "M" + (TW + 4) + " 475 L" + (TW + 22) + " 380", { stroke: 2, color: CREAM });
  gsap.set(tr.cols[0].fill, { opacity: 0.88 }); gsap.set(tr.cols[1].fill, { opacity: 0.88 });

  /* header: arrives with "judgments" (cue judgments_hl), first word highlighted */
  var hdr = K.obj(sA, "c3-hdr", { x: 0, y: 120, w: 1920 });
  hdr.el.innerHTML = '<span class="w"><i class="sw"></i><b>Judgments</b></span> on the <span class="w"><b>12 test rounds</b><i class="ul"></i></span>';
  var sw = hdr.el.querySelector(".sw"), ul = hdr.el.querySelector(".ul");

  var tCtl = at("control", 4.48);
  tr.draw(tl, tCtl, 0);
  var tCv = at("control_val", 7.31);
  ft(tl, tr.cols[0].fill, { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, tCv - 0.3);

  var tJ = at("judgments_hl", 8.08);
  ft(tl, hdr.el, { opacity: 0, clipPath: "inset(-20px 100% -20px -20px)" }, { opacity: 1, clipPath: "inset(-20px -20px -20px -20px)", duration: 0.7, ease: "power2.inOut" }, tJ);
  ft(tl, sw, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, tJ + 0.15);
  ft(tl, tr.cols[0].val, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, tJ + 0.3);
  lead.draw(tl, tJ + 0.3, { dur: 0.3 });

  var tP = at("pressure", 11.04);
  tr.draw(tl, tP, 1);
  var tPv = at("pressure_val", 14.12);
  tr.fill(tl, tPv + 0.5, 1, { dur: 0.8 });

  var tTw = at("twelve_rounds", 16.95);
  ft(tl, ul, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, tTw + 0.85);

  var tPc = at("percentage", 19.09);
  ft(tl, sw, { scaleY: 1 }, { scaleY: 1.25, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, tPc);
  tr.cols.forEach(function (c) {
    ft(tl, c.fill, { opacity: 0.88 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, tPc);
    ft(tl, c.fill, { opacity: 1 }, { opacity: 0.88, duration: 0.5, ease: "power1.inOut" }, tPc + 0.9);
  });

  /* ================= 3B  People (split frame) ================= */
  var tQ = at("different_q", 22.89);
  var TS = 0.65, DX = 465 - (X0 + GAP / 2 + TW / 2) - 150 * TS;               /* tracks: uniform scale, content centre -> x 470 */
  ft(tl, tr.el, { x: 0, y: 0, scale: 1 }, { x: DX, y: 0, scale: TS, duration: 0.9, ease: "power2.inOut" }, tQ);
  ft(tl, hdr.el, { x: 0, scale: 1 }, { x: -495, scale: 0.5, duration: 0.9, ease: "power2.inOut" }, tQ);
  var split = EP.splitFrame(sA, { x: 820 });
  split.open(tl, tQ, { dur: 0.9 });

  var tH = at("how_many", 25.66);
  var dark = [hdr.el, tr.el, src.el];
  ft(tl, dark, { opacity: 1 }, { opacity: 0.55, duration: 0.5, ease: "power1.inOut" }, tH);
  var tk = EP.tokens(split.panel, { x: 130, y: 320, n: 123, cols: 20, size: 34, pitch: 42, ink: true });
  tk.pop(tl, tH, { stagger: 0.022 });

  var tN = at("twenty_nine", 29.3);
  var idx = []; for (var i = 0; i < 29; i++) idx.push(i);
  tk.solid(tl, tN, idx);
  var l29 = K.obj(split.panel, "c3-lbl ink", { x: 130, y: 680 });
  l29.el.textContent = "29 of 123: every test round right";
  K.fadeIn(tl, tN + 0.4, l29.el, { dur: 0.5, y: 0 });

  var tSc = at("still_correct", 34.97);
  split.dim(tl, tSc, true);
  ft(tl, dark, { opacity: 0.55 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, tSc);
  tr.remainder(tl, tSc, 1);
  var tCl = at("correct_lbl", 37.09);
  var lc = K.obj(sA, "c3-lbl cream", { x: 580, y: 470 });          /* outside the scaled group, 40 px right of the outline */
  lc.el.textContent = "still correct";
  K.fadeIn(tl, tCl, lc.el, { dur: 0.5, y: 0 });

  /* ================= 3C  One person (warm ground) ================= */
  var tR = at("result", 38.41);
  K.ground(tl, tR, "warm", { dur: 0.8 });
  ft(tl, sA.el, { x: 0 }, { x: -2100, duration: 0.8, ease: "power3.inOut" }, tR);
  tl.set(sA.el, { autoAlpha: 0 }, tR + 0.85);

  var sC = K.scene("c");
  K.show(tl, tR + 0.7, sC, { dur: 0.5 });
  /* QA S4 (2026-11-30): You about 1.4x (scale 0.78 -> 1.08) and the 12 answers as two rows of six large speech bubbles (176 x 140 px,
     pitch 196 x 250, x 610 to 1766 (bubble 6 at 1.25x on "change" reaches about x 1788), y 250 to 674 with tails), so the scene fills the safe area and a tick and a crowd mark read apart on a phone */
  var you = EP.person(sC, { x: 390, y: 810, scale: 1.08, look: EP.CAST.you, pose: "sit", face: "neutral" });
  K.enter(tl, tR + 0.8, you, { from: "fade", dur: 0.6 });
  var sch = EP.label(sC, { x: 150, y: 130, text: "Schematic" });
  sch["in"](tl, tR + 1.1);

  /* local two-row version of EP.slots (same calls: b, fills, draw, fill, focus); ep\ is left untouched because other chapters load it.
     Tick = one heavy ink stroke; crowd mark = three small ink figures (head and shoulders, the middle one in front), per the storyboard's
     "three small head dots", so it no longer reads as an ellipsis (QA note N4, drawn here because S4 redraws the marks anyway) */
  function slots2(parent, o) {
    var w = o.w, h = o.h, sl = { b: [], fills: [] }, INKC = "#1d1a22";
    for (var i = 0; i < 12; i++) {
      var cx = o.x + (i % 6) * o.px + w / 2, tip = o.y + Math.floor(i / 6) * o.py + h + 34;
      sl.b.push(EP.bubble(parent, { kind: "speech", x: cx, y: tip, text: "", side: "center", accent: true, empty: true, w: w, h: h, lineW: 5 }));
      sl.fills.push(EP.bubble(parent, { kind: "speech", x: cx, y: tip, text: "", side: "center", accent: true, w: w, h: h }));
    }
    function person(s, x, y, r, front) {
      var sh = "M" + (x - r * 2.1) + " " + (y + r * 3.3) + " Q" + (x - r * 2.0) + " " + (y + r * 1.25) + " " + x + " " + (y + r * 1.25) +
               " Q" + (x + r * 2.0) + " " + (y + r * 1.25) + " " + (x + r * 2.1) + " " + (y + r * 3.3) + " Z";
      /* the front figure gets an edge in the bubble's own fill colour (read from ep.css) so the three figures separate */
      [K.sv("path", { d: sh, fill: INKC }, s), K.sv("circle", { cx: x, cy: y, r: r, fill: INKC }, s)].forEach(function (e) {
        if (front) { e.style.stroke = "var(--accent)"; e.style.strokeWidth = "5px"; }
      });
    }
    sl.draw = function (tl, t) { sl.b.forEach(function (b, i) { b["in"](tl, t + i * 0.05); }); return t + 12 * 0.05 + 0.25; };
    sl.fill = function (tl, t, i, kind) {
      var f = sl.fills[i], s = K.svgIn(f.el, w, h);
      if (kind === "crowd") {
        person(s, w * 0.30, h * 0.30, h * 0.105, false);
        person(s, w * 0.70, h * 0.30, h * 0.105, false);
        person(s, w * 0.50, h * 0.36, h * 0.125, true);
      } else K.sv("path", { d: "M" + w * 0.3 + " " + h * 0.52 + " L" + w * 0.45 + " " + h * 0.72 + " L" + w * 0.72 + " " + h * 0.28, fill: "none", stroke: INKC, "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
      return f["in"](tl, t);
    };
    sl.focus = function (tl, t, i) {
      sl.fills.forEach(function (f, j) { if (j !== i) ft(tl, f.el, { opacity: 1 }, { opacity: 0.5, duration: 0.4, ease: "power1.inOut" }, t); });
      ft(tl, sl.fills[i].el, { scale: 1, y: 0 }, { scale: 1.25, y: -10, duration: 0.4, ease: "power2.out" }, t);
      return t + 0.4;
    };
    return sl;
  }
  var sl = slots2(sC, { x: 610, y: 250, w: 176, h: 140, px: 196, py: 250 });
  var tSp = at("same_person", 41.49);
  sl.draw(tl, tSp);

  var tCo = at("correctly", 43.30);
  for (var a = 0; a < 5; a++) sl.fill(tl, tCo + a * 0.25, a, "tick");
  you.glance(tl, tCo, "right", { dur: 0.25 });

  var tG = at("give_in", 45.36);
  sl.fill(tl, tG, 5, "crowd");
  you.face(tl, tG, "uneasy");
  you.glance(tl, tG + 0.05, { x: 0.2, y: 0.7 }, { dur: 0.3 });
  sl.fill(tl, tG + 0.5, 6, "tick");
  sl.fill(tl, tG + 0.75, 7, "tick");
  sl.fill(tl, tG + 1.25, 8, "crowd");
  sl.fill(tl, tG + 1.6, 9, "tick");
  sl.fill(tl, tG + 1.8, 10, "tick");
  sl.fill(tl, tG + 2.0, 11, "tick");

  var tAf = at("always_followed", 49.41);
  var ticks = [0, 1, 2, 3, 4, 6, 7, 9, 10, 11].map(function (j) { return sl.fills[j].el; });
  ft(tl, ticks, { filter: "brightness(1)" }, { filter: "brightness(1.22)", duration: 0.5, ease: "power1.inOut" }, tAf);

  var tSo = at("said_once", 52.24);
  sl.focus(tl, tSo, 5);
  ft(tl, sl.b[5].el, { scale: 1, y: 0 }, { scale: 1.25, y: -10, duration: 0.4, ease: "power2.out" }, tSo);
  sl.b.forEach(function (b, j) { if (j !== 5) ft(tl, b.el, { opacity: 1 }, { opacity: 0.5, duration: 0.4, ease: "power1.inOut" }, tSo); });

  K.j0Out(tl);
  K.end();
})();
