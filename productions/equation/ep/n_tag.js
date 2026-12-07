/* N-TAG (storyboard section 3, N-TAG): EP.tag.  OWNER: B1, and only B1 edits this file.
   Used by: ch01, ch06, ch10, ch11 (they load assets/ep/comp/n_tag.js and call EP.tag; they never edit it).
   STATUS: BUILT (B1, 2026-12-07).

   var tag = EP.tag(scene, { x: 1150, y: 360, rot: 7 });   // x, y = where the string is tied (the anchor); rot = the angle on frame 0
     The tag is one paper luggage tag (380 x 210, cut top corners, double rule, reinforced hole) on a string from the anchor.
     At rot 0 the body spans x anchor+90 .. anchor+470, y anchor+70 .. anchor+280. Everything turns about the anchor.
     tag.el                               the whole object (anchor at its left/top)
     tag.cx, tag.cy                       world position of the body's centre at rot 0 (the camera target for a close-up)
     tag.in(tl, t, {dur})                 appears (t = 0, dur < 1 frame: already there on frame 0, at rot `rot`)
     tag.out(tl, t, {dur})
     tag.snap(tl, t, rot)                 snaps to an angle at t (a hard cut back to the tag)
     tag.swing(tl, t, {amps: [-6, 4.5, -3, 2, 0], dur: 4})  damped pendulum from the current angle, sine.inOut; returns end time
     tag.small(tl, t, {amp: 3, dur: 0.9})  one small swing (+-amp) and still
     tag.faceOn(tl, t, {dur: 0.5})        turns to rot 0
     tag.flip(tl, t, {dur: 0.5})          scaleX 1 -> 0, swaps to the blank back (one 2 px payee rule), 0 -> 1   (back stays)
     tag.flipBack(tl, t, {dur})           flips to the front again
     tag.tieOn(tl, t, {dur: 0.6, drop: 120})  the string draws from the anchor, the tag drops 120 px onto it and takes one swing (3.28)
     tag.numeralOut(tl, t, {dur}) / tag.numeralIn   fade the front numeral (5.19)
   Front text `$1 000 000` (1 word). Colours only through CSS variables. */
window.EP = window.EP || {};
(function (EP) {
  var NS = "http://www.w3.org/2000/svg";
  EP.tag = function (parent, o) {
    o = o || {};
    var ax = o.x == null ? 1150 : o.x, ay = o.y == null ? 360 : o.y, BX = 90, BY = 70, BW = 380, BH = 210;
    var hd = K.obj(parent, "n-tag", { x: ax, y: ay, w: 0, h: 0, id: o.id });
    hd.cx = ax + BX + BW / 2; hd.cy = ay + BY + BH / 2;
    var rot0 = o.rot == null ? 7 : o.rot;
    gsap.set(hd.el, { transformOrigin: "0px 0px", rotation: rot0 });
    hd.rotNow = rot0;
    hd.el.style.zIndex = "4";

    /* string: a slack 2 px quadratic from the anchor to the hole at the top of the body */
    var hx = BX + BW / 2, hy = BY + 34;
    var ss = K.svgIn(hd.el, 10, 10);
    hd.string = K.drawable(K.sv("path", { d: "M0 0 Q" + (hx * 0.46) + " " + (hy + 34) + " " + hx + " " + hy, fill: "none", "stroke-width": 2.4, "stroke-linecap": "round", style: "stroke:var(--fg)" }, ss));
    hd.string.setAttribute("stroke-dashoffset", "0");   /* drawn unless tieOn() is used */
    hd.knot = K.sv("circle", { cx: 0, cy: 0, r: 4.5, style: "fill:var(--fg)" }, ss);

    /* body: its own box so it can turn about its centre (the flip) */
    hd.card = K.obj(hd, "n-tag-body", { x: BX, y: BY, w: BW, h: BH, show: true });
    gsap.set(hd.card.el, { transformOrigin: "50% 50%" });
    var bs = K.svgIn(hd.card.el, BW, BH);
    K.sv("path", { d: "M40 1.5 H340 L378.5 40 V208.5 H1.5 V40 Z", "stroke-linejoin": "miter", style: "fill:var(--bg);stroke:var(--fg);stroke-width:3" }, bs);
    K.sv("path", { d: "M47 12 H333 L368 47 V198 H12 V47 Z", style: "fill:none;stroke:var(--fg);stroke-width:3" }, bs);
    K.sv("circle", { cx: BW / 2, cy: 34, r: 12.5, style: "fill:var(--bg);stroke:var(--fg);stroke-width:7" }, bs);
    /* the front: the prize */
    hd.front = K.num(hd.card, { x: BW / 2, y: 120, text: "$1 000 000", size: 66, align: "center", valign: "middle", bold: true });
    hd.front.el.classList.add("k-lining");
    hd.front.el.style.opacity = "1";
    hd.front.el.setAttribute("data-words", "1");
    /* the back: blank, one ruled payee line */
    hd.back = K.sv("path", { d: "M80 126 H300", fill: "none", "stroke-width": 2, "stroke-linecap": "round", style: "stroke:var(--fg)" }, bs);
    hd.back.style.opacity = "0";
    hd.flipped = false;

    hd["in"] = function (tl, t, q) {
      q = q || {}; var d = q.dur == null ? 0.5 : q.dur;
      if (t <= 0.5 / K.FPS && d < 1 / K.FPS) { gsap.set(hd.el, { opacity: 1 }); return t + d; }
      return K.fadeIn(tl, t, hd.el, { dur: d });
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    hd.snap = function (tl, t, rot) { tl.set(hd.el, { rotation: rot }, t); hd.rotNow = rot; return t; };
    function rotTo(tl, t, from, to, d, ease) { K.ft(tl, hd.el, { rotation: from }, { rotation: to, duration: d, ease: ease || "sine.inOut" }, t); hd.rotNow = to; return t + d; }
    hd.swing = function (tl, t, q) {
      q = q || {}; var amps = q.amps || [-6, 4.5, -3, 2, 0], total = q.dur || 4, cur = hd.rotNow;
      var weights = amps.map(function (a, i) { return 0.7 + 0.12 * i; }), sum = weights.reduce(function (a, b) { return a + b; }, 0), tt = t;
      amps.forEach(function (a, i) { var d = total * weights[i] / sum; tt = rotTo(tl, tt, cur, a, d, "sine.inOut"); cur = a; });
      return tt;
    };
    hd.small = function (tl, t, q) {
      q = q || {}; var a = q.amp || 3, d = q.dur || 0.9, cur = hd.rotNow;
      var tt = rotTo(tl, t, cur, cur + a, d * 0.3, "sine.out");
      tt = rotTo(tl, tt, cur + a, cur - a * 0.6, d * 0.4, "sine.inOut");
      return rotTo(tl, tt, cur - a * 0.6, cur, d * 0.3, "sine.in");
    };
    hd.faceOn = function (tl, t, q) { q = q || {}; return rotTo(tl, t, hd.rotNow, 0, q.dur || 0.5, "power2.out"); };
    function flipTo(tl, t, q, toBack) {
      q = q || {}; var d = q.dur || 0.5, h = d / 2;
      K.ft(tl, hd.card.el, { scaleX: 1 }, { scaleX: 0, duration: h, ease: "power2.in" }, t);
      tl.set(hd.front.el, { opacity: toBack ? 0 : 1 }, t + h);
      tl.set(hd.back, { opacity: toBack ? 1 : 0 }, t + h);
      K.ft(tl, hd.card.el, { scaleX: 0 }, { scaleX: 1, duration: h, ease: "power2.out" }, t + h);
      hd.flipped = toBack;
      return t + d;
    }
    hd.flip = function (tl, t, q) { return flipTo(tl, t, q, true); };
    hd.flipBack = function (tl, t, q) { return flipTo(tl, t, q, false); };
    hd.numeralOut = function (tl, t, q) { q = q || {}; K.ft(tl, hd.front.el, { opacity: 1 }, { opacity: 0, duration: q.dur || 0.4, ease: "power2.in" }, t); return t + (q.dur || 0.4); };
    hd.numeralIn = function (tl, t, q) { q = q || {}; K.ft(tl, hd.front.el, { opacity: 0 }, { opacity: 1, duration: q.dur || 0.4, ease: "power2.out" }, t); return t + (q.dur || 0.4); };
    /* tying on: the string draws from the anchor (the knot first), then the tag drops onto it and takes one swing */
    hd.tieOn = function (tl, t, q) {
      q = q || {}; var d = q.dur || 0.6, drop = q.drop == null ? 120 : q.drop;
      hd.string.setAttribute("stroke-dashoffset", "1100"); hd.card.el.style.opacity = "0";
      hd.knot.style.opacity = "0";
      tl.set(hd.el, { opacity: 1, rotation: 0 }, t);
      hd.rotNow = 0;
      tl.set(hd.knot, { opacity: 1 }, t);
      K.ft(tl, hd.string, { strokeDashoffset: 1100 }, { strokeDashoffset: 0, duration: d, ease: "power1.inOut", autoRound: false }, t);
      K.ft(tl, hd.card.el, { y: -drop, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.in" }, t + d - 0.1);
      var te = t + d + 0.35;
      return hd.small(tl, te, { amp: 4, dur: 1.0 });
    };
    return hd;
  };
})(window.EP);
