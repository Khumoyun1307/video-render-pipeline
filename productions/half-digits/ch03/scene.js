/* ch03 "From far away" (B1). Version B of the archive beats only (typeset stand-ins, no scan). One paused timeline.
   Text on screen: slip GAUSS · 1791 (2 words), slip GAUSS · ENCKE · 1849-12-24 (3 words); everything else is numerals. */
(function () {
  var VERSION = { book: "A", encke: "A" };   /* A = the real scans (ARCHIVE_PLACEMENT.md); B = the typeset stand-ins, kept behind the switch */
  var at = K.at;
  var tl = K.begin({ register: "record", drift: 0 });
  /* ink-only filter for the Werke page: white (after the CSS grayscale/brightness/contrast) becomes transparent, ink keeps the ink colour */
  (function () {
    if (document.getElementById("hfInkDefs")) return;
    var ns = "http://www.w3.org/2000/svg", sv = document.createElementNS(ns, "svg"); sv.setAttribute("id", "hfInkDefs");
    sv.setAttribute("width", "0"); sv.setAttribute("height", "0"); sv.setAttribute("style", "position:absolute;left:0;top:0");
    sv.setAttribute("data-layout-ignore", "");
    sv.innerHTML = '<filter id="hfInk" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.125  0 0 0 0 0.18  -0.36 -0.708 -0.132 0 1.12"/></filter>';
    document.body.appendChild(sv);
  })();
  var P = K.data("d_primes"), DG = K.data("d_digits"), ST = K.data("d_staircase");

  /* ================= 3A: 1791, the logarithm table (beat 1-2) ================= */
  var sA = K.scene("table");
  K.show(tl, 0, sA, { dur: 0.001 });
  var tBook = at("book", 0.66), tTen = at("tenk", 8.99), tAcc = at("account", 11.1), tDec = at("decades", 17.9), tStep = at("step", 26.14);
  K.slip(sA, { text: "GAUSS · 1791" })["in"](tl, tBook, { dur: 0.4 });

  var pr = P.primes_to_10009, ln = P.ln_primes_to_10009;
  if (VERSION.book === "A") {
    /* version A: Schulze 1778, printed p. 259 (the edition Gauss used), full height on the right, slow push toward the 10009 row */
    var fb = K.archive(sA, { id: "ch03-schulze", x: 700, y: 40, w: 1000, h: 1000, src: "assets/img/schulze_1778_v1_scan284.jpg", alt: "Schulze 1778, p. 259" });
    fb["in"](tl, tBook - 0.15, { dur: 0.9 });
    fb.el.style.transformOrigin = "12% 40%";
    fb.push(tl, tBook + 0.9, { to: 1.06, dur: tAcc - 0.8 - tBook - 0.9 });
    K.src(sA, { x: 150, y: 712, text: "Schulze, 1778 · SUB Göttingen" })["in"](tl, tBook + 0.3, { dur: 0.4 });
  } else {
    var win = K.obj(sA, "k-win", { x: 130, y: 130, w: 1660, h: 580, show: true });
    win.el.style.overflow = "hidden";
    win.el.style.webkitMaskImage = "linear-gradient(to bottom, transparent 0, #000 40px, #000 540px, transparent 580px)";
    win.el.style.maskImage = win.el.style.webkitMaskImage;
    win.el.setAttribute("data-layout-ignore", "");
    var strip = K.mk("div", "k-num k-lining", win.el);
    strip.style.cssText += ";position:absolute;left:0;top:0;width:1660px;font-size:36px;line-height:52px;color:var(--fg)";
    var rows = Math.ceil(pr.length / 4), html = "";
    for (var r = 0; r < rows; r++) {
      html += '<div style="display:grid;grid-template-columns:repeat(4,415px);height:52px">';
      for (var c = 0; c < 4; c++) {
        var i = r * 4 + c;
        html += i < pr.length ? '<div style="white-space:nowrap"><span style="display:inline-block;width:100px;text-align:right">' + pr[i] +
          '</span><span style="display:inline-block;margin-left:20px">' + ln[i] + "</span></div>" : "<div></div>";
      }
      html += "</div>";
    }
    strip.innerHTML = html;
    var yEnd = -(rows - 1) * 52 + 430;
    K.ft(tl, win.el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, tBook);
    K.ft(tl, strip, { y: 0 }, { y: -200, duration: 3.3, ease: "power1.in" }, tBook);                      /* the first rows are readable */
    K.ft(tl, strip, { y: -200 }, { y: yEnd, duration: tTen + 1.35 - (tBook + 3.3), ease: "power2.inOut" }, tBook + 3.3);   /* then the column runs, easing to a stop on 10009 */

  }

  /* ================= 3A2: the column becomes ticks on a number line; blocks of a thousand (beats 3, 4) ================= */
  var NX0 = 160, PXN = 0.16, BY = 600, TH = 120;
  var base = pr.filter(function (p) { return p < 1000; });
  function primesIn(a, b) {                       /* a < n <= b, by trial against the primes below 1000 (a local check of the block counts) */
    var out = [];
    for (var n = Math.max(2, a + 1); n <= b; n++) { var ok = true; for (var j = 0; j < base.length && base[j] * base[j] <= n; j++) if (n % base[j] === 0) { ok = false; break; } if (ok) out.push(n); }
    return out;
  }
  function tickRow(parent, lo, plist, by) {
    by = by == null ? BY : by;
    var hd = K.obj(parent, "k-tickrow", { x: 0, y: 0, w: 1920, h: 1080, show: true });      /* a full-frame box, so a clip-path wipe has something to reveal */
    var s = K.svgIn(hd.el, 1920, 1080), d = "";
    plist.forEach(function (p) { var x = NX0 + (p - lo) * PXN; d += "M" + x.toFixed(1) + " " + (by - TH) + "V" + by; });
    K.sv("path", { d: d, fill: "none", "stroke-width": 1.8, style: "stroke:var(--fg)" }, s);
    return hd;
  }
  var sB = K.scene("blocks");
  K.hide(tl, tAcc - 0.75, sA, { dur: 0.5 });          /* the page is gone before the plate border comes in */
  K.show(tl, tAcc, sB, { dur: 0.4 });
  K.register(tl, tAcc, "plate", { dur: 0.6 });
  var BY1 = 420, BY2 = 680;     /* the 0..10,000 row is the upper row; the rows near a million sit below it */
  var base1 = K.line(sB, { x1: NX0, y1: BY1, x2: NX0 + 1600, y2: BY1, width: 2.2, color: "fg" });
  base1["in"](tl, tAcc + 0.2, { dur: 0.7 });
  var row1 = tickRow(sB, 0, pr.filter(function (p) { return p <= 10000; }), BY1);
  K.wipeIn(tl, tAcc + 0.65, row1.el, { dur: 1.3, from: "left", ease: "power1.inOut" });
  function brIn(b, t) { K.draw(tl, t, b.path, { dur: 0.25 }); K.enter(tl, t + 0.1, b.lab, { from: "up", dist: 14, dur: 0.25 }); }
  function brOut(b, t) { K.fadeOut(tl, t, [b.el, b.lab.el], { dur: 0.15 }); }
  var brs = [];
  var tStart = at("blocks1", 13.6), stepT = 0.4;
  for (var k = 0; k < 10; k++) {
    var b = K.bracket(sB, { x1: NX0 + k * 160 + 5, x2: NX0 + k * 160 + 155, y: BY1 - TH - 46, h: 24, width: 3, label: String(P.blocks[k]), size: 56 });
    b.lab.el.classList.add("k-lining");
    var t = tStart + k * stepT;
    brIn(b, t);
    if (k < 9) brOut(b, t + stepT - 0.02);
    brs.push(b);
  }
  /* beat 4: two quick jumps up the number line; the bracket sits on the last block of the row each time */
  var cnt = P.blocks_to_1e6;
  var jumps = [{ lo: 490000, hi: 500000, k: 499, t: tDec }, { lo: 990000, hi: 1000000, k: 999, t: at("idle", 21.8) - 0.2 }];
  var prevRow = null, prevB = brs[9], base2 = null;
  jumps.forEach(function (J, ji) {
    var all = primesIn(J.lo, J.hi);
    var inLast = all.filter(function (p) { return p > J.hi - 1000; }).length;
    if (inLast !== cnt[J.k]) K.fail("[ch03] block count mismatch: " + inLast + " vs " + cnt[J.k]);
    var row = tickRow(sB, J.lo, all, BY2);
    row.el.style.opacity = "0";
    brOut(prevB, J.t);
    var tRowIn = ji === 0 ? tStart - 0.14 : J.t + 0.2;       /* the lower row comes in early, so the upper row never stands alone for long */
    if (prevRow) { K.fadeOut(tl, J.t, prevRow.el, { dur: 0.3 }); K.ft(tl, prevRow.el, { x: 0 }, { x: -60, duration: 0.35, ease: "power2.in" }, J.t); }
    else { base2 = K.line(sB, { x1: NX0, y1: BY2, x2: NX0 + 1600, y2: BY2, width: 2.2, color: "fg" }); base2["in"](tl, tRowIn, { dur: 0.35 }); }
    K.ft(tl, row.el, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, tRowIn);
    var bb = K.bracket(sB, { x1: NX0 + 1600 - 160 + 5, x2: NX0 + 1600 - 5, y: BY2 - TH - 46, h: 24, width: 3, label: String(cnt[J.k]), size: 56 });
    bb.lab.el.classList.add("k-lining");
    brIn(bb, J.t + 0.65);
    prevRow = row; prevB = bb;
  });

  K.cam.to(tl, 22.8, { x: 960, y: 560, zoom: 1.05 }, { dur: tStep - 22.8 - 0.3, ease: "sine.inOut" });   /* a slow push while the last block count stands */

  /* ================= 3B: the pull-back (beats 5-9) ================= */
  var sC = K.scene("pull");
  K.cam.set(tl, tStep - 0.01, { x: 960, y: 540, zoom: 1 });
  K.hide(tl, tStep - 0.01, sB, { dur: 0.01 });
  K.show(tl, tStep, sC, { dur: 0.4 });
  var z = K.stairZoom(sC, { x: 160, y: 700, w: 1600, h: 480, data: ST, key: "pi", li: true });
  z["in"](tl, tStep + 0.1, { dur: 0.7 });
  var frm = K.axes(sC, { x: 160, y: 220, w: 1600, h: 480, x0: 0, x1: 1, y0: 0, y1: 1, frame: "L" });       /* the plot's two axis lines, no ticks, no numerals */
  frm.draw(tl, tStep + 0.1, { dur: 0.7 });
  var tFour = at("fourteen", 31.49), tTwo = at("twothirty", 37.18), tAdd = at("addup", 50.53), tOpen = at("opening", 60.23), tNever = at("never", 63.53);
  z.zoom(tl, tStep + 0.9, 1e6, { dur: tFour - tStep - 1.1, ease: "power1.inOut" });
  K.cam.to(tl, tFour + 0.8, { x: 960, y: 520, zoom: 1.04 }, { dur: tTwo - 0.3 - tFour - 0.8, ease: "sine.inOut" });   /* a slow push on 1/14 while it stands */
  var tW14 = (K.words("w14") || [0, 32.707])[1], tW230 = at("w230", 38.092);
  var f14 = K.formula(sC, { x: 1560, y: 450, html: K.tex.frac("1", "14"), size: 88, align: "center", valign: "middle" });
  f14["in"](tl, tW14, { dur: 0.4 });
  f14.out(tl, tTwo - 0.05, { dur: 0.05 });
  /* beat 7: cut - the plot becomes a small inset at lower left; set apart at top right: 1/230 with 10^100 */
  tl.set([z.el, frm.el], { transformOrigin: "0px 480px", scale: 0.5, y: -40 }, tTwo);
  tl.set(z.el.querySelector("path"), { attr: { "stroke-width": 6 } }, tTwo);                       /* the inset keeps a 3 px line */
  tl.set(frm.el.querySelectorAll("path,line"), { attr: { "stroke-width": 4 } }, tTwo);
  tl.set(z.el.querySelector("path"), { attr: { "stroke-width": 3 } }, tAdd - 0.3);
  tl.set(frm.el.querySelectorAll("path,line"), { attr: { "stroke-width": 2.2 } }, tAdd - 0.3);
  var f230 = K.formula(sC, { x: 1290, y: 540, html: K.tex.frac("1", "230"), size: 220, align: "center", valign: "middle" });
  var p100 = K.num(sC, { x: 1290, y: 270, text: K.fmt.pow10(100), html: true, size: 96, align: "center", valign: "middle" });
  p100.el.classList.add("k-lining");
  f230["in"](tl, tW230, { dur: 0.3 }); p100["in"](tl, tTwo + 0.55, { dur: 0.4, from: "up" });
  K.cam.to(tl, tTwo + 0.8, { x: 960, y: 500, zoom: 1.05 }, { dur: 10.5, ease: "sine.inOut" });          /* a slow approach on 1/230 */
  K.cam.to(tl, tAdd - 0.5, { x: 960, y: 540, zoom: 1 }, { dur: 0.7, ease: "power2.inOut" });
  K.cam.to(tl, tAdd + 2.0, { x: 960, y: 520, zoom: 1.06 }, { dur: tOpen - tAdd - 2.2, ease: "sine.inOut" });   /* the plot stands while the narration works through the counts */
  /* beat 8: the plot comes back to full size and the grey li curve is laid along the staircase in one stroke */
  f230.out(tl, tAdd - 0.5, { dur: 0.4 }); p100.out(tl, tAdd - 0.5, { dur: 0.4 });
  K.ft(tl, [z.el, frm.el], { scale: 0.5, y: -40 }, { scale: 1, y: 0, duration: 0.8, ease: "power2.inOut" }, tAdd - 0.3);
  z.liIn(tl, tAdd + 0.6, { dur: 1.2 });
  /* beat 9: the guess row of ch01 slides across the bottom and out */
  var gclip = K.obj(sC, "k-win", { x: 0, y: 0, w: 1920, h: 1080, show: true });      /* the row slides inside the plate interior only (camera 1.06 at x 960) */
  gclip.el.style.clipPath = "inset(78px 82px 78px 162px)"; gclip.el.setAttribute("data-layout-ignore", "");
  var guess = K.digits(gclip, { x: 960, baseline: 760, text: DG.pair.guess, size: 64, cellPx: 40, groups: 16, bold: true, align: "center", state: "grey" });
  guess.el.style.opacity = "1"; tl.set(guess.el, { x: 1500 }, 0);
  K.ft(tl, guess.el, { x: 1500 }, { x: -1500, duration: 2.0, ease: "none" }, tOpen);

  /* ================= 3C: the letter (beats 10-11) ================= */
  var sD = K.scene("letter");
  K.hide(tl, tNever, sC, { dur: 0.5 });
  K.register(tl, tNever, "record", { dur: 0.5 });
  K.cam.set(tl, tNever, { x: 960, y: 540, zoom: 1 });
  var tEnc = at("encke", 67.85);
  K.show(tl, VERSION.encke === "A" ? tNever + 0.2 : tEnc - 0.01, sD, { dur: VERSION.encke === "A" ? 0.4 : 0.01 });
  var isA = VERSION.encke === "A";
  var tEncW = at("wencke", 69.327);            /* the slip lands on the word Encke */
  var sl = K.slip(sD, isA ? { text: "GAUSS · ENCKE · 1849-12-24", x: 150, y: 760, copy: true } : { text: "GAUSS · ENCKE · 1849-12-24", x: 960, y: 540, align: "center", valign: "middle" });
  sl["in"](tl, isA ? tEncW : tEnc, { dur: 0.6 });
  if (isA) {
    /* version A: the letter as printed in Gauss's Werke II (a later printing: `later copy`). The leaf is kept small (about 0.35 of its source),
       so the table figures are far too small to read; no mask patch. Box inside x 120..1800, never larger than the source. */
    var fe = K.archive(sD, { id: "ch03-werke", x: 760, y: 180, w: 1000, h: 421, rot: 0, pos: "50% 0%", blend: "multiply", flat: true, src: "assets/img/gauss_werke2_leaf_n454.jpg", srcW: 1588, srcH: 2400, alt: "Gauss, Werke II, p. 445" });
    fe["in"](tl, tNever + 0.4, { dur: 0.9 });        /* the leaf is laid in as soon as the plot is gone */
    fe.el.style.transformOrigin = "50% 100%";        /* the foot stays put: the crop above the table never moves down */
    fe.push(tl, tNever + 1.4, { to: 1.03, dur: K.dur - tNever - 2.8 });
  } else {
    K.cam.to(tl, tEnc, { x: 960, y: 540, zoom: 1.06 }, { dur: 5.2, ease: "sine.out" });
  }

  K.joinOut(tl);
  K.end();
})();
