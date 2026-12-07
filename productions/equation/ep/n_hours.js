/* N-HOURS (storyboard section 3, N-HOURS): EP.hours.  OWNER: B4, and only B4 edits this file.
   Used by: ch09 (they load assets/ep/comp/n_hours.js and call EP.hours; they never edit it). STATUS: BUILT (B4, 2026-12-07).

   var h = EP.hours(parent, { x0: 230, yTop: 380, yLow: 580, ppH: 12 })     12 px per hour on both rules
     upper rule: Turing's night, 17 hours (204 px) with `15:00` and `08:00` under its ends and a 6 px ink fill, shown complete
     lower rule: 122 hours (1464 px), a bolder tick every 24 h, `122 h` (64 px) above its end, an ink fill that runs 0 -> 122 h
   Methods (tl, t, opts) -> end time:
     h.night(tl, t, {dur:0.6})     the upper rule draws, its labels and its fill (complete)
     h.long(tl, t, {dur:0.7})      the lower rule and its hour ticks draw, `122 h` lands
     h.fill(tl, t, {dur:3.0})      the lower fill runs 0 -> 122 h, ease none
     h.passed(tl, t, {dur:0.4})    an ink tick (48 px) at the lower rule's end
     h.out(tl, t, {dur})
   Colours: rules and ticks grey (fg2), fills and tick ink (fg). Deterministic, seek-safe. */
window.EP = window.EP || {};
(function (EP) {
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  EP.hours = function (parent, o) {
    o = o || {};
    var X0 = o.x0 == null ? 230 : o.x0, YT = o.yTop == null ? 380 : o.yTop, YL = o.yLow == null ? 580 : o.yLow, PH = o.ppH || 12;
    var hd = K.obj(parent, "n-hours", { x: 0, y: 0, show: true });
    var svg = K.svgIn(hd.el, 1920, 1080), G = "stroke:var(--fg2)", I = "stroke:var(--fg)", h;
    function ticks(y, n, bold) {
      var d = "", b = "";
      for (h = 0; h <= n; h++) { var x = X0 + h * PH; if (bold && h % 24 === 0 && h > 0) b += "M" + f1(x) + " " + (y - 20) + " V" + (y + 20); else d += "M" + f1(x) + " " + (y - 11) + " V" + (y + 11); }
      return { d: d, b: b };
    }
    var tT = ticks(YT, 17, false), tL = ticks(YL, 122, true);
    var ruleT = K.drawable(K.sv("path", { d: "M" + X0 + " " + YT + " H" + (X0 + 17 * PH), fill: "none", "stroke-width": 3, style: G }, svg));
    var tkT = K.sv("path", { d: tT.d, fill: "none", "stroke-width": 2.5, style: G, opacity: 0 }, svg);
    var fillT = K.sv("path", { d: "M" + X0 + " " + YT + " H" + (X0 + 17 * PH), fill: "none", "stroke-width": 6, "stroke-linecap": "butt", style: I, opacity: 0 }, svg);
    var ruleL = K.drawable(K.sv("path", { d: "M" + X0 + " " + YL + " H" + (X0 + 122 * PH), fill: "none", "stroke-width": 3, style: G }, svg));
    var tkL = K.sv("g", { opacity: 0 }, svg);
    K.sv("path", { d: tL.d, fill: "none", "stroke-width": 2.5, style: G }, tkL);
    K.sv("path", { d: tL.b, fill: "none", "stroke-width": 4, style: G }, tkL);
    var fillL = K.sv("path", { d: "M" + X0 + " " + YL + " H" + (X0 + 122 * PH), fill: "none", "stroke-width": 6, "stroke-linecap": "butt", style: I, opacity: 0 }, svg);
    gsap.set(fillL, { svgOrigin: X0 + " " + YL, scaleX: 0 });
    var l15 = K.num(hd, { x: X0, y: YT + 26, text: "15:00", size: 40, align: "center", valign: "top" }), l08 = K.num(hd, { x: X0 + 17 * PH, y: YT + 26, text: "08:00", size: 40, align: "center", valign: "top" });
    l15.el.classList.add("k-lining"); l08.el.classList.add("k-lining");
    var big = K.num(hd, { x: X0 + 122 * PH, y: YL - 34, text: "122 h", size: 64, align: "right", valign: "bottom" }); big.el.classList.add("k-lining");

    hd.night = function (tl, t, q) {
      var d = (q && q.dur) || 0.6;
      K.draw(tl, t, ruleT, { dur: d, ease: "power2.out" });
      K.ft(tl, tkT, { opacity: 0 }, { opacity: 1, duration: d, ease: "none" }, t);
      K.ft(tl, fillT, { opacity: 0 }, { opacity: 1, duration: d, ease: "none" }, t + d * 0.3);
      l15["in"](tl, t + 0.1, { dur: 0.3 }); l08["in"](tl, t + d * 0.6, { dur: 0.3 });
      return t + d;
    };
    hd.long = function (tl, t, q) {
      var d = (q && q.dur) || 0.7;
      K.draw(tl, t, ruleL, { dur: d, ease: "power2.out" });
      K.ft(tl, tkL, { opacity: 0 }, { opacity: 1, duration: d, ease: "none" }, t);
      big["in"](tl, t + d * 0.5, { dur: 0.3 });
      return t + d;
    };
    hd.fill = function (tl, t, q) {
      var d = (q && q.dur) || 3.0;
      K.ft(tl, fillL, { opacity: 0 }, { opacity: 1, duration: 0.001 }, t);
      K.ft(tl, fillL, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "none" }, t);
      return t + d;
    };
    hd.passed = function (tl, t, q) {
      var ox = X0 + 122 * PH + 56, oy = YL, s = 1.2;
      var p = K.drawable(K.sv("path", { d: "M" + f1(ox - 20 * s) + " " + f1(oy + 2 * s) + " L" + f1(ox - 6 * s) + " " + f1(oy + 20 * s) + " L" + f1(ox + 22 * s) + " " + f1(oy - 22 * s), fill: "none", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round", style: I }, svg));
      return K.draw(tl, t, p, { dur: (q && q.dur) || 0.4 });
    };
    hd.out = function (tl, t, q) { var d = (q && q.dur) || 0.4; K.ft(tl, hd.el, { opacity: 1 }, { opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };
    return hd;
  };
})(window.EP);
