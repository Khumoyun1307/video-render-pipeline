/* ch06 (B3): P20-P23 = S03P8 to S04P2 of the LOCKED script; storyboard beats 3.28 to 4.06.
 * Rules: 04_visuals/BUILDER_BRIEF.md. One paused timeline; times from K.at("bP_NN", fallback) plus fine times read off timing/ch06_words.txt.
 * VOLATILE strings (true on 2026-12-06): 4.03 to 4.05 (ANTHROPIC · CLAUDE · 2026-08, ≈ 2/3, OPENAI · 2026-10, 7/8).
 */
(function () {
  var at = K.at, ft = K.ft;
  var tl = K.begin({ register: "record", red: true, drift: 0 });   // frame 0 = J0 (bare paper)
  EP.joinIn(tl, "counter");
  var SH = K.data("d_shares"), SL = K.data("d_sliver"), RB = K.data("d_ribbon"), TOP = RB.checked_top;
  var T = { ati: at("b3_29", 5.207), spec: at("b3_30", 10.947), how: at("b4_01", 21.392),
    first: at("b4_02", 24.012), aug: at("b4_03", 27.327), had: at("b4_04", 33.017), oct: at("b4_05", 37.102), nei: at("b4_06", 43.917) };
  /* fine times, read off timing/ch06_words.txt */
  var tClay = 1.59, tMil = 3.56, tMich = 6.13, tTwelve = 14.78, tTwo = 17.06, tFifths = 17.48, tMillion = 18.62, tDip = 20.45, tTwoLabs = 25.87,
      tAnth = 28.99, tClaude = 32.33, tOpen = 38.13, tMoved = 40.51;
  function border(t, name) { var on = name === "plate"; K.register(tl, t, name, { dur: 0.001 }); ft(tl, K.borderEl, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: 0.001, ease: "none" }, t); }
  function cut(from, to, t) { if (from) K.hide(tl, t - 0.01, from, { dur: 0.001 }); if (to) K.show(tl, t, to, { dur: 0.001 }); }
  function fixAt(px, py, z) { return { x: px - (px - 960) / z, y: py - (py - 540) / z, zoom: z }; }
  function pulseW(t, path, w0, w1) { ft(tl, path, { attr: { "stroke-width": w0 } }, { attr: { "stroke-width": w1 }, duration: 0.3, ease: "power2.out" }, t); ft(tl, path, { attr: { "stroke-width": w1 } }, { attr: { "stroke-width": w0 }, duration: 0.5, ease: "power2.inOut" }, t + 0.3); }
  tl.set(K.borderEl, { opacity: 0 }, 0);

  /* ============ 3.28: the equation, the slip, the tag tied on (paper) ============ */
  var sE = K.scene("eq");
  K.show(tl, 0, sE, { dur: 0.001 });
  var eq = EP.need("eq") ? EP.eq(sE, { x: 700, y: 410, size: 200 }) : null;
  var tg = EP.need("tag") ? EP.tag(sE, { x: 1290, y: 360, rot: 7 }) : null;
  if (eq) { eq["in"](tl, 0, { dur: 0.001 }); eq.slip(tl, tClay, { text: "CLAY MATHEMATICS INSTITUTE · 2000", size: 44, dy: 200 }); }
  if (tg) tg.tieOn(tl, tMil - 0.8, { dur: 0.6, drop: 120 });
  K.cam.to(tl, 0.3, { x: 960, y: 540, zoom: 1.04 }, { dur: T.ati - 0.5, ease: "none" });

  /* ============ 3.29-3.30: Atiyah's slip beside the static ribbon (record) ============ */
  K.cam.set(tl, T.ati - 0.02, { x: 960, y: 540, zoom: 1 });
  var sS = K.scene("slips");
  cut(sE, sS, T.ati - 0.01);
  K.register(tl, T.ati - 0.01, "record", { dur: 0.001 });
  var RX = 1620, RYB = 820, RYT = 180, RHI = (RYB - RYT) / 240;
  var pl = K.plane(sS, { x0: RX - 120, re0: (-120 - (RX - 120)) / 240, re1: (2040 - (RX - 120)) / 240, top: -120, y: 1200 });
  pl.dim(tl, 0, { to: 0.25, dur: 0.001 });
  pl.hatchIn(tl, T.ati, { dur: 0.05 }); pl.stippleIn(tl, T.ati, { dur: 0.05 });
  var rbS = K.ribbon(sS, { unit: 240, x: RX, yBottom: RYB, yTop: RYT, lo: 0, hi: RHI, clip: [140, 850], ticks: [],
    pieces: [{ from: 0, to: 1.15, kind: "red", shown: false }, { from: 1.15, to: RHI, kind: "grey", shown: false }] });
  rbS.frame(tl, T.ati);
  rbS.rise(tl, T.ati + 0.1, 0, { dur: 0.6 });
  rbS.rise(tl, T.ati + 0.7, 1, { dur: 0.8 });
  var slA = K.slip(sS, { text: "MICHAEL ATIYAH · HEIDELBERG · 2018", x: 760, y: 540, align: "center", valign: "middle", size: 54 });
  slA.el.querySelector(".k-slip-text").style.whiteSpace = "nowrap";
  slA["in"](tl, tMich, { dur: 0.4 });
  /* 3.30: the slip turns grey (a grey twin fades in over it) */
  var slG = K.slip(sS, { text: "MICHAEL ATIYAH · HEIDELBERG · 2018", x: 760, y: 540, align: "center", valign: "middle", size: 54 });
  slG.el.querySelector(".k-slip-text").style.whiteSpace = "nowrap";
  slG.el.querySelector(".k-slip-text").style.color = "var(--fg2)";
  [slG.el, slA.el].forEach(function (e) { e.setAttribute("data-layout-allow-overlap", ""); e.setAttribute("data-hold", ""); });
  tl.set(slG.el, { opacity: 0 }, 0);
  ft(tl, slA.el, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.inOut" }, T.spec + 0.5);
  ft(tl, slG.el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, T.spec + 0.5);
  K.cam.to(tl, T.ati + 1.5, fixAt(960, 540, 1.04), { dur: tTwelve - 0.05 - (T.ati + 1.5), ease: "none" });

  /* ============ 3.31: three hard cuts, then the dip ============ */
  K.cam.set(tl, tTwelve - 0.015, { x: 960, y: 540, zoom: 1 });
  var sR = K.scene("ribtop");
  cut(sS, sR, tTwelve - 0.01);
  border(tTwelve - 0.01, "plate");
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, tTwelve - 0.01);
  var pl2 = K.plane(sR, { x0: 660, y: 1020, re0: -2.5, re1: 5, top: 60 });
  var rb = K.ribbon(sR, { unit: 240, x: 780, yBottom: 820, yTop: 140, lo: 0, hi: 3.6e12, clip: [60, 1020], tickSize: 48, rules: { x0: 60, x1: 1860, opacity: 0.14, numerals: false },
    pieces: [{ from: 0, to: TOP, kind: "red" }, { from: TOP, to: Infinity, kind: "grey" }] });
  pl2.hatchIn(tl, tTwelve, { dur: 0.05 }); pl2.stippleIn(tl, tTwelve, { dur: 0.05 }); pl2.edgeIn(tl, tTwelve, { dur: 0.05 });
  rb.frame(tl, tTwelve, { dur: 0.05 });
  var m12 = K.num(sR, { x: 930, y: rb.yOf(TOP) + 88, text: "&gt; 12 × 10<sup>12</sup>", html: true, size: 64, align: "left", valign: "middle" });
  m12.el.classList.add("k-lining");
  m12["in"](tl, tTwelve, { dur: 0.3 });
  K.cam.to(tl, tTwelve + 0.4, fixAt(780, 300, 1.05), { dur: tTwo - 0.05 - tTwelve - 0.4, ease: "none" });

  K.cam.set(tl, tTwo - 0.015, { x: 960, y: 540, zoom: 1 });
  var sB = K.scene("share");
  cut(sR, sB, tTwo - 0.01);
  tl.set(K.driftEl, { clipPath: "inset(0px)" }, tTwo - 0.01);
  var wB = K.walls(sB, { shares: SH, sliver: SL });
  wB.setState(tl, tTwo - 0.01, { shares: true, rows: [] });
  tl.set([wB.rule100.path, wB.n100.el, wB.start.path], { opacity: 0 }, 0);
  tl.set([wB.rule100.path, wB.n100.el, wB.start.path], { opacity: 1 }, tTwo - 0.01);
  tl.set(wB.rows[3].bar.el, { opacity: 1 }, tFifths - 0.1);
  wB.row(tl, tFifths - 0.1, 3, { dur: 0.5, label: false });
  gsap.set(wB.rows[3].bar.el, { opacity: 0 });
  tl.set(wB.n100.el, { opacity: 0 }, tTwo - 0.005);
  K.cam.to(tl, tTwo, { x: 1387, y: 530, zoom: 1.8 }, { dur: tMillion - 0.05 - tTwo, ease: "power1.out" });

  K.cam.set(tl, tMillion - 0.015, { x: 960, y: 540, zoom: 1 });
  var sT = K.scene("tag");
  cut(sB, sT, tMillion - 0.01); border(tMillion - 0.01, "counter");
  var tg2 = EP.need("tag") ? EP.tag(sT, { x: 512, y: 260, rot: 5 }) : null;
  if (tg2) gsap.set(tg2.el, { scale: 1.6 });
  if (tg2) { tg2["in"](tl, tMillion - 0.01, { dur: 0.001 }); tg2.small(tl, tMillion + 0.1, { amp: 3, dur: 0.9 }); }
  K.fadeOut(tl, tDip, sT.el, { dur: 0.3 });             /* the act-turn dip: bare paper before the next act */

  /* ============ 4.01-4.06: the walls plate as part 3 left it (plate) ============ */
  K.cam.set(tl, T.how - 0.02, { x: 960, y: 540, zoom: 1 });
  var sA = K.scene("walls");
  K.hide(tl, T.how - 0.03, sT, { dur: 0.001 });
  K.show(tl, T.how - 0.01, sA, { dur: 0.001 });
  border(T.how - 0.01, "plate");
  tl.set(K.driftEl, { clipPath: "inset(68px)" }, T.how - 0.01);
  var w = K.walls(sA, { shares: SH, sliver: SL });
  w.n999.el.style.top = (parseFloat(w.n999.el.style.top) + 22) + "px"; w.n999.el.style.left = (parseFloat(w.n999.el.style.left) - 10) + "px";
  w.setState(tl, T.how - 0.01, { strip: true, edge: true, sliver: true, line999: true, shares: true, rows: [0, 1, 2, 3], names: false });
  /* 4.02: the camera visits the two fronts; each ticks once */
  var tickEls = w.ticks.map(function (n) { return n.el; });
  K.cam.to(tl, T.first - 0.1, { x: 700, y: 420, zoom: 1.5 }, { dur: 0.9, ease: "power2.inOut" });
  K.fadeOut(tl, T.first - 0.1, tickEls, { dur: 0.3 });
  pulseW(T.first + 1.0, w.edge, 4, 8);
  K.cam.to(tl, tTwoLabs - 0.1, { x: 1152, y: 600, zoom: 1.25 }, { dur: 0.9, ease: "power2.inOut" });
  ft(tl, w.rows[3].num.el, { scale: 1 }, { scale: 1.25, duration: 0.25, ease: "power2.out" }, tTwoLabs + 1.0);
  ft(tl, w.rows[3].num.el, { scale: 1.25 }, { scale: 1, duration: 0.4, ease: "power2.inOut" }, tTwoLabs + 1.25);
  K.fadeOut(tl, tTwoLabs - 0.1, w.n100.el, { dur: 0.2 }); K.fadeIn(tl, T.oct + 0.6, w.n100.el, { dur: 0.4 });
  /* 4.03: ANTHROPIC, then CLAUDE joins the label on the word */
  var labA = K.label(sA, { x: 1740, y: 800, text: "ANTHROPIC · 2026-08", align: "right", valign: "middle", size: 32 });
  var labB = K.label(sA, { x: 1740, y: 800, text: "ANTHROPIC · CLAUDE · 2026-08", align: "right", valign: "middle", size: 32 });
  labA["in"](tl, tAnth, { dur: 0.3 });
  K.fadeOut(tl, tClaude, labA.el, { dur: 0.12 }); labB["in"](tl, tClaude, { dur: 0.2 });
  [labA.el, labB.el].forEach(function (e) { e.setAttribute("data-layout-allow-overlap", ""); });
  K.cam.to(tl, tAnth + 0.4, { x: 1152, y: 610, zoom: 1.3 }, { dur: T.oct - tAnth - 0.5, ease: "none" });
  /* */
  var r6 = w.rows[5];
  tl.set(r6.bar.el, { opacity: 1 }, T.had);
  w.row(tl, T.had + 0.3, 5, { dur: 0.8, label: false });
  gsap.set(r6.bar.el, { opacity: 0 });
  /* 4.05: pull back; the 0.999 line fades; the 7/8 wall slides in over the sliver; OPENAI under the strip */
  K.cam.to(tl, T.oct, { x: 960, y: 540, zoom: 1 }, { dur: 1.0, ease: "power2.inOut" });
  K.fadeIn(tl, T.oct + 0.6, tickEls, { dur: 0.5 });
  w.line999Out(tl, T.oct + 0.2);
  var labO = K.label(sA, { x: 200, y: 800, text: "OPENAI · 2026-10", align: "left", valign: "middle", size: 32 });
  labO["in"](tl, tOpen, { dur: 0.4 });
  gsap.set(w.wall.el, { opacity: 0 });
  w.wall78(tl, tMoved, { dur: 1.2 });
  /* 4.06 */
  w.gaps(tl, T.nei);
  K.cam.to(tl, T.nei + 0.8, { x: 960, y: 540, zoom: 1.03 }, { dur: 44.5 - T.nei - 0.8, ease: "none" });

  tl.set(K.driftEl, { clipPath: "inset(0px)" }, 45.2);
  EP.joinOut(tl);
  K.end();
})();
