/* =====================================================================
   Jizzakhiy Academy - SCENE KIT v3 "Plate" (behaviour), for Video 2 "Half the Digits"
   Single source of truth: 04_visuals/kit/kit.js (needs gsap.min.js first). Chapters load a synced read-only copy.
   Machinery from kit v2 (Psychology_Pair): one paused timeline, cues, camera, the build-time text rules.
   Look replaced: four registers (Plate, Working, Record, Counter), picture components, no caption/heading/footer parts.

   Contract (seek-safe, deterministic):
   - ONE paused GSAP timeline per chapter: var tl = K.begin({...}); ... K.end();
   - helpers take (tl, absoluteSeconds, ...) and add fromTo() tweens with immediateRender:false; parts are created
     in their hidden rest state, so any frame renders from its time alone. No Math.random, Date, timers.
   - text rules, enforced by K.end (errors through `hyperframes check`): labels >= 32 px; no text below y 850;
     at most K.WORDS (12) words on screen at once (numbers that are the picture count 0, a date counts 1);
     red only in chapters that declare K.begin({ red: true }) (red = the zeros of zeta and the line at one half).
   ===================================================================== */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var K = (window.K = {});
  K.VERSION = "3.0 plate";
  K.W = 1920; K.H = 1080; K.FPS = 30;
  K.C = { paper: "#E3E8DF", ink: "#17202E", pencil: "#4A5563", pencilOnInk: "#93A0B0", red: "#BF2F1E", redOnInk: "#E0533F" };
  K.MIN_LABEL = 32; K.MIN_TEXT = 36; K.SAFE_Y = 850; K.WORDS = 12;
  K.fail = function (msg) { console.error("[HyperFrames] composition script error: " + msg); };
  K.pen = "power1.inOut";
  K.CH = window.CH || null;
  K._fallbacks = []; K._missing = []; K._red = false;
  var REG = new WeakMap(), UID = 0;

  /* register table: ground, plate border on or off, and the colours every part draws with */
  var ONPAPER = { fg: "#17202E", fg2: "#4A5563", fg3: "rgba(23,32,46,.16)", bg: "#E3E8DF", redc: "#BF2F1E" };
  var ONINK = { fg: "#E3E8DF", fg2: "#93A0B0", fg3: "rgba(227,232,223,.17)", bg: "#17202E", redc: "#E0533F" };
  var REGS = {
    plate: { ground: "plate", border: 1, c: ONPAPER },
    record: { ground: "record", border: 0, c: ONPAPER },
    counter: { ground: "counter", border: 0, c: ONPAPER },
    working: { ground: "working", border: 1, c: ONINK },
    counterInk: { ground: "counterInk", border: 0, c: ONINK }
  };
  K.REGISTERS = Object.keys(REGS);

  /* ---------- small helpers ---------- */
  K.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  K.range = function (a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; };
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function dom(x) { return x && x.el ? (x.body || x.el) : x; }
  function elOf(x) { return x && x.el ? x.el : x; }
  function els(x) { return (Array.isArray(x) ? x : [x]).map(elOf); }
  function mk(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) dom(parent).appendChild(e); return e; }
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function svgIn(parent, w, h) { return sv("svg", { "class": "k-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, dom(parent)); }
  function px(e, o) { for (var k in o) e.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return e; }
  var DL = 1000, DHIDE = 1100;
  function drawable(p) { p.setAttribute("pathLength", DL); p.setAttribute("stroke-dasharray", DL + " " + (DL * 1.2)); p.setAttribute("stroke-dashoffset", DHIDE); return p; }
  function H(x) {
    if (!x) throw new Error("[kit] missing element/handle");
    if (x.el) return x;
    var hd = REG.get(x);
    if (!hd) { hd = { el: x, x: 0, y: 0, w: 0, h: 0, rot: 0, pose: { x: 0, y: 0, scale: 1, rot: 0 } }; REG.set(x, hd); }
    return hd;
  }
  function parentHandle(parent) { if (!parent) return null; if (parent.el) return parent; return REG.get(parent) || null; }
  function obj(parent, cls, o, tag) {
    o = o || {};
    var el = mk(tag || "div", "k-obj " + cls, parent);
    var hd = { el: el, x: o.x || 0, y: o.y || 0, w: o.w || 0, h: o.h || 0, rot: o.rot || 0, parent: parentHandle(parent) };
    el.id = o.id || ("k" + (++UID) + "-" + cls.split(" ")[0].replace("k-", ""));
    el.style.left = hd.x + "px"; el.style.top = hd.y + "px";
    if (o.w) el.style.width = o.w + "px";
    if (o.h) el.style.height = o.h + "px";
    hd.pose = { x: 0, y: 0, scale: 1, rot: hd.rot };
    if (hd.rot) gsap.set(el, { rotation: hd.rot });
    if (o.show) el.style.opacity = "1";
    if (o.z != null) el.style.zIndex = o.z;
    REG.set(el, hd);
    return hd;
  }
  function ft(tl, target, from, to, t) { to.immediateRender = false; return tl.fromTo(target, from, to, t); }
  /* drive(tl,t,S,from,to,dur,ease,render) : SEEK-SAFE STATE TWEEN. Tweens a private proxy 0 -> 1; a GSAP modifier (applied on every render,
     including seeks with events suppressed, which skip onUpdate) writes S[k] = from[k] + (to[k] - from[k]) * v and calls render().
     Every kit part that redraws from a state object (ribbon, band.rescale, scan readout, stairZoom, shear) uses it. Scenes may too:
     K.drive(tl, t, S, {p:0}, {p:1}, 2, 'power1.inOut', render) in place of an onUpdate tween. */
  function drive(tl, t, S, from, to, dur, ease, render) {
    var P = { p: 0 }, ks = Object.keys(to);
    ft(tl, P, { p: 0 }, { p: 1, duration: Math.max(dur, 0.001), ease: ease || "none", lazy: false,
      modifiers: { p: function (v) { v = +v; for (var i = 0; i < ks.length; i++) S[ks[i]] = from[ks[i]] + (to[ks[i]] - from[ks[i]]) * v; render(); return v; } } }, t);
    return t + dur;
  }
  K.drive = drive;
  K.obj = obj; K.mk = mk; K.sv = sv; K.svgIn = svgIn; K.drawable = drawable; K.handle = H; K.ft = ft;

  /* colour names every part accepts: 'fg' (ink on paper, paper on ink), 'fg2' (pencil: estimates, guesses, hypotheticals),
     'fg3' (faint), 'red' (only with K.begin({red:true})), or any CSS colour */
  function useRed(what) { if (!K._red) K.fail("[kit] red used by " + (what || "a part") + " in a chapter that has not declared K.begin({ red: true }). Red is reserved for the zeros of zeta and the line at one half, from the storyboard's first red cue on."); }
  function col(c, what) {
    if (!c || c === "fg") return "var(--fg)";
    if (c === "fg2" || c === "grey" || c === "pencil") return "var(--fg2)";
    if (c === "fg3") return "var(--fg3)";
    if (c === "red") { useRed(what); return "var(--redc)"; }
    return c;
  }
  K.col = col;
  K.worldRect = function (hd) { hd = H(hd); var x = hd.x, y = hd.y, p = hd.parent; while (p) { x += p.x; y += p.y; p = p.parent; } return { x: x, y: y, w: hd.w, h: hd.h }; };

  /* data from the data layer, by the storyboard's file name (Part 5.3): K.data('d_scanA') -> window.HD.d_scanA
     (index.html must load assets/ep/d_scanA.js, written by 04_visuals/data/compute_v2_data.py next to data/d_scanA.json) */
  K.data = function (name) {
    name = String(name).replace(/\.json$/, "");
    var d = window.HD && window.HD[name];
    if (!d) { var why = '[kit] data "' + name + '" is not loaded: add <script src="assets/ep/' + name + '.js"></script> to index.html (after ep.js)'; console.warn(why); K.fail(why); return null; }
    return d;
  };
  /* number formats: K.fmt.commas(1234567) -> "1,234,567"; K.fmt.pow10(24) -> "10<sup>24</sup>" (html) */
  K.fmt = {
    commas: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); },
    pow10: function (e) { return "10<sup>" + e + "</sup>"; },
    minus: function (s) { return String(s).replace(/-/g, "−"); }
  };

  /* ---------- cues ---------- */
  K.at = function (key, fallback) {
    var c = window.CUES || {};
    if (typeof c[key] === "number") return c[key];
    if (typeof fallback === "number") { K._fallbacks.push(key); return fallback; }
    K._missing.push(key); K.fail('[kit] cue "' + key + '" is not in cues.js and no fallback was given'); return 0;
  };
  K.words = function (key) { var w = window.CUE_WORDS || {}; return Array.isArray(w[key]) ? w[key] : null; };

  /* =====================================================================
     1. STAGE, REGISTERS, CAMERA
     ===================================================================== */
  /* K.begin({register:'plate|working|record|counter|counterInk', red:false, drift:0.02, cam:{x,y,zoom}, world:{w,h}}) -> timeline */
  K.begin = function (o) {
    o = o || {};
    var root = (K.root = document.getElementById("root"));
    K._red = !!o.red;
    K.dur = (K.CH && K.CH.dur) || parseFloat(root.getAttribute("data-duration")) || 10;
    var tl = (K.tl = gsap.timeline({ paused: true }));
    var world = (K.world = { w: (o.world && o.world.w) || 1920, h: (o.world && o.world.h) || 1080 });
    var flip = (K.flipEl = mk("div", "k-layer", root)); flip.id = "k-flip";
    var gl = mk("div", "k-fill", flip); gl.id = "k-grounds";
    K._g = {};
    GROUND_ORDER.forEach(function (n) {
      var g = mk("div", "k-ground k-g-" + n, gl); g.id = "k-g-" + n; g.setAttribute("data-layout-ignore", "");
      mk("div", "k-fibre", g); mk("div", "k-grain", g);
      K._g[n] = g;
    });
    var drift = (K.driftEl = mk("div", "k-layer", flip)); drift.id = "k-drift";
    var cam = (K.camEl = mk("div", "k-layer", drift)); cam.id = "k-cam";
    var w = (K.worldEl = mk("div", "", cam)); w.id = "k-world";
    px(w, { width: world.w, height: world.h });
    var fixed = (K.fixedEl = mk("div", "k-layer", flip)); fixed.id = "k-fixed";
    var border = (K.borderEl = mk("div", "", fixed)); border.id = "k-border"; border.setAttribute("data-layout-ignore", "");
    mk("div", "k-b1", border); mk("div", "k-b2", border);
    K._pull = mk("div", "", root); K._pull.id = "k-pull"; K._pull.setAttribute("data-layout-ignore", ""); mk("div", "k-fibre", K._pull); mk("div", "k-grain", K._pull);
    K._cover = mk("div", "", root); K._cover.id = "k-cover"; K._cover.setAttribute("data-layout-ignore", "");
    K._scenes = [];
    var r = (K._reg = o.register || "plate");
    if (!REGS[r]) throw new Error("[kit] unknown register " + r + " (use " + K.REGISTERS.join(", ") + ")");
    K._g[REGS[r].ground].style.opacity = "1";
    border.style.opacity = String(REGS[r].border);
    setVars(root, REGS[r].c);
    var c = o.cam || {};
    K.cam.pose = { x: c.x == null ? 960 : c.x, y: c.y == null ? 540 : c.y, zoom: c.zoom || 1, rot: c.rot || 0 };
    gsap.set(flip, { transformOrigin: "960px 540px" });
    gsap.set(cam, { transformOrigin: "960px 540px", scale: K.cam.pose.zoom, rotation: K.cam.pose.rot });
    gsap.set(w, { x: 960 - K.cam.pose.x, y: 540 - K.cam.pose.y });
    gsap.set(drift, { transformOrigin: "960px 540px" });
    var d = o.drift === undefined ? 0.02 : o.drift;
    if (d) ft(tl, drift, { scale: 1 }, { scale: 1 + d, duration: K.dur, ease: "none" }, 0);
    return tl;
  };
  var GROUND_ORDER = ["plate", "record", "counter", "working", "counterInk"];   /* DOM order of the grounds: later = on top */
  function setVars(el, c) { el.style.setProperty("--fg", c.fg); el.style.setProperty("--fg2", c.fg2); el.style.setProperty("--fg3", c.fg3); el.style.setProperty("--bg", c.bg); el.style.setProperty("--redc", c.redc); }
  function varsOf(c) { return { "--fg": c.fg, "--fg2": c.fg2, "--fg3": c.fg3, "--bg": c.bg, "--redc": c.redc }; }

  /* switch register instantly at t (ground, border, colours). Used by the transitions; call in chronological order. */
  function regSwitch(tl, t, name) {
    var a = REGS[K._reg], b = REGS[name];
    if (!b) throw new Error("[kit] unknown register " + name);
    if (name === K._reg) return;
    if (a.ground !== b.ground) { tl.set(K._g[a.ground], { opacity: 0 }, t); tl.set(K._g[b.ground], { opacity: 1 }, t); }
    if (a.border !== b.border) tl.set(K.borderEl, { opacity: b.border }, t);
    if (a.c !== b.c) tl.set(K.root, varsOf(b.c), t);
    K._reg = name;
  }
  /* K.register(tl, t, 'counter', {dur:0.6}): cross-fade the ground; colours change at the middle. Prefer K.tx.* between Working and Plate. */
  K.register = function (tl, t, name, o) {
    o = o || {};
    var dur = o.dur == null ? 0.6 : o.dur, a = REGS[K._reg], b = REGS[name];
    if (!b) throw new Error("[kit] unknown register " + name);
    if (name === K._reg) return t;
    if (dur <= 0.02) { regSwitch(tl, t, name); return t; }
    if (a.ground !== b.ground) {
      /* 2026-12-06 fix: fading both grounds at once (b 0->1, a 1->0) left both half-transparent mid-way, so the dark stage showed
         through (a grey dip). Now only the UPPER of the two grounds fades; the lower one stays opaque. Same start and end states. */
      var ga = K._g[a.ground], gb = K._g[b.ground];
      if (GROUND_ORDER.indexOf(b.ground) > GROUND_ORDER.indexOf(a.ground)) {
        ft(tl, gb, { opacity: 0 }, { opacity: 1, duration: dur, ease: "power1.inOut" }, t);
        tl.set(ga, { opacity: 0 }, t + dur);
      } else {
        tl.set(gb, { opacity: 1 }, t);
        ft(tl, ga, { opacity: 1 }, { opacity: 0, duration: dur, ease: "power1.inOut" }, t);
      }
    }
    if (a.border !== b.border) ft(tl, K.borderEl, { opacity: a.border }, { opacity: b.border, duration: dur, ease: "power1.inOut" }, t);
    if (a.c !== b.c) ft(tl, K.root, varsOf(a.c), Object.assign(varsOf(b.c), { duration: dur, ease: "power1.inOut" }), t);
    K._reg = name;
    return t + dur;
  };

  /* scenes: K.scene('a', {x, y}) ; K.show(tl,t,sc,{dur}) ; K.hide */
  K.scene = function (name, o) {
    o = o || {};
    var el = mk("div", "k-scene", K.worldEl); el.id = "sc-" + name;
    var hd = { el: el, name: name, x: o.x || 0, y: o.y || 0, w: o.w || 1920, h: o.h || 1080, rot: 0, parent: null, pose: { x: 0, y: 0, scale: 1, rot: 0 } };
    px(el, { left: hd.x, top: hd.y, width: hd.w, height: hd.h });
    REG.set(el, hd); K._scenes.push(hd);
    return hd;
  };
  /* 2026-12-06 fix: an entrance at t = 0 shorter than one frame (K.show(tl,0,sc,{dur:0.001}), x.in(tl,0,{dur:0.001})) rendered frame 0
     empty, because a fromTo at 0 is still at its start on frame 0. Such an entrance is now applied as the element's starting state
     (no tween); any later tween on the element works as before. Entrances at t > 0 or longer than a frame are unchanged. */
  function atStart(t, d) { return t <= 0.5 / K.FPS && d < 1 / K.FPS; }
  K.show = function (tl, t, sc, o) { o = o || {}; var d = o.dur == null ? 0.4 : o.dur; if (atStart(t, d)) { gsap.set(elOf(sc), { autoAlpha: 1 }); return t + d; } ft(tl, elOf(sc), { autoAlpha: 0 }, { autoAlpha: 1, duration: Math.max(d, 0.001), ease: "power2.out" }, t); return t + d; };
  K.hide = function (tl, t, sc, o) { o = o || {}; var d = o.dur == null ? 0.4 : o.dur; ft(tl, elOf(sc), { autoAlpha: 1 }, { autoAlpha: 0, duration: Math.max(d, 0.001), ease: "power2.in" }, t); return t + d; };

  /* camera: the frame centre looks at world point (x,y) with a zoom. Call camera moves in chronological order. */
  K.cam = {
    pose: { x: 960, y: 540, zoom: 1, rot: 0 },
    to: function (tl, t, p, o) {
      o = o || {};
      var a = K.cam.pose, b = { x: p.x == null ? a.x : p.x, y: p.y == null ? a.y : p.y, zoom: p.zoom == null ? a.zoom : p.zoom, rot: p.rot == null ? a.rot : p.rot };
      var dur = o.dur == null ? 1.6 : o.dur, ease = o.ease || "power2.inOut";
      ft(tl, K.worldEl, { x: 960 - a.x, y: 540 - a.y }, { x: 960 - b.x, y: 540 - b.y, duration: dur, ease: ease }, t);
      ft(tl, K.camEl, { scale: a.zoom, rotation: a.rot }, { scale: b.zoom, rotation: b.rot, duration: dur, ease: ease }, t);
      K.cam.pose = b;
      return t + dur;
    },
    set: function (tl, t, p) { return K.cam.to(tl, t, p, { dur: 0.001, ease: "none" }); },
    focus: function (tl, t, target, o) {
      o = o || {};
      var r = target.el || target.nodeType ? K.worldRect(target) : target, pad = o.pad == null ? 140 : o.pad;
      var z = Math.min((1920 - 2 * pad) / Math.max(1, r.w), (1080 - 2 * pad) / Math.max(1, r.h), o.maxZoom || 3);
      return K.cam.to(tl, t, { x: r.x + r.w / 2 + (o.dx || 0), y: r.y + r.h / 2 + (o.dy || 0), zoom: o.zoom || z, rot: o.rot }, o);
    }
  };
  /* the shared digit-pair framing (density notes rule 3): K.cam.set(tl, t, K.cam.PAIR) */
  K.cam.PAIR = Object.freeze({ x: 960, y: 480, zoom: 1.35 });

  /* ---------- generic motion ---------- */
  K.enter = function (tl, t, hd, o) {
    o = o || {}; hd = H(hd);
    var p = hd.pose, from = o.from || "fade", dur = o.dur == null ? 0.7 : o.dur, f = { x: p.x, y: p.y, rotation: p.rot, scale: p.scale };
    if (atStart(t, dur)) {
      var end = { opacity: o.opacity == null ? 1 : o.opacity };
      if (from !== "fade") { end.x = p.x; end.y = p.y; end.rotation = p.rot; end.scale = p.scale; }
      gsap.set(hd.el, end); return t + dur;
    }
    if (from === "up") f.y += o.dist || 40; else if (from === "down") f.y -= o.dist || 40;
    else if (from === "left") f.x -= o.dist || 60; else if (from === "right") f.x += o.dist || 60;
    else if (from === "drop") { f.scale = p.scale * 1.05; f.y -= 18; f.rotation += 1.5; }
    if (from !== "fade") ft(tl, hd.el, f, { x: p.x, y: p.y, rotation: p.rot, scale: p.scale, duration: dur, ease: o.ease || "power3.out" }, t);
    ft(tl, hd.el, { opacity: 0 }, { opacity: o.opacity == null ? 1 : o.opacity, duration: Math.min(0.5, dur), ease: "power2.out" }, t);
    return t + dur;
  };
  K.exit = function (tl, t, hd, o) { o = o || {}; hd = H(hd); var d = o.dur == null ? 0.5 : o.dur; ft(tl, hd.el, { opacity: o.from == null ? 1 : o.from }, { opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };
  K.move = function (tl, t, hd, o) {
    hd = H(hd);
    var a = hd.pose, b = { x: o.dx == null ? a.x : o.dx, y: o.dy == null ? a.y : o.dy, scale: o.scale == null ? a.scale : o.scale, rot: o.rot == null ? a.rot : o.rot };
    var dur = o.dur == null ? 0.9 : o.dur;
    ft(tl, hd.el, { x: a.x, y: a.y, scale: a.scale, rotation: a.rot }, { x: b.x, y: b.y, scale: b.scale, rotation: b.rot, duration: dur, ease: o.ease || "power3.inOut" }, t);
    hd.pose = b;
    return t + dur;
  };
  K.fadeIn = function (tl, t, target, o) { o = o || {}; var to = { opacity: o.opacity == null ? 1 : o.opacity, duration: o.dur == null ? 0.6 : o.dur, ease: o.ease || "power2.out" }; if (o.stagger) to.stagger = o.stagger; ft(tl, els(target), { opacity: 0 }, to, t); return t + to.duration; };
  K.fadeOut = function (tl, t, target, o) { o = o || {}; var to = { opacity: 0, duration: o.dur == null ? 0.5 : o.dur, ease: "power2.in" }; if (o.stagger) to.stagger = o.stagger; ft(tl, els(target), { opacity: o.from == null ? 1 : o.from }, to, t); return t + to.duration; };
  K.draw = function (tl, t, p, o) { o = o || {}; var to = { strokeDashoffset: 0, duration: o.dur == null ? 0.8 : o.dur, ease: o.ease || K.pen, autoRound: false }; if (o.stagger) to.stagger = o.stagger; ft(tl, els(p), { strokeDashoffset: DHIDE }, to, t); return t + to.duration; };
  K.undraw = function (tl, t, p, o) { o = o || {}; ft(tl, els(p), { strokeDashoffset: 0 }, { strokeDashoffset: DHIDE, duration: o.dur == null ? 0.5 : o.dur, ease: o.ease || K.pen, autoRound: false }, t); };
  /* reveal anything left to right (or 'up', 'down', 'right') with a clip: K.wipeIn(tl,t,el,{dur,from:'left',ease,pad:24,bounds})
     The clip follows what the part actually draws (2026-12-06):
       - content inside the element's own box (a K.region, K.stairZoom, any sized box): the same percent clip as always;
       - content spilling out of its box (most kit parts are 0 x 0 boxes holding an overflowing svg or text: K.formula, K.line,
         K.curve with a dash, K.band, a 10 x 10 svg row): the wipe runs across the measured content plus `pad` px and the clip is
         removed when the wipe ends (it used to clip against the 0 x 0 box, so the part never showed);
       - nothing measurable in a 0 x 0 box: a fade of the same length.
     bounds:'box' forces the old percent-of-box clip. SVG children (a <g>) keep the old clip (their box is their own fill box).
     Measured at build time and again once the fonts have loaded. */
  var WIPES = [], wipeHook = false;
  function wipeHidden(from) { return from === "left" ? "inset(0% 100% 0% 0%)" : from === "right" ? "inset(0% 0% 0% 100%)" : from === "up" ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)"; }
  var WIPE_SKIP = /^(defs|clippath|mask|pattern|lineargradient|radialgradient|filter|symbol|marker|style|script|title|desc|metadata)$/i;
  function paints(n) {
    if (/^(img|canvas|video)$/i.test(n.localName)) return true;
    var c = getComputedStyle(n);
    return (c.backgroundColor && c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent") || (c.backgroundImage && c.backgroundImage !== "none") ||
      parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderBottomWidth) > 0 || parseFloat(c.borderLeftWidth) > 0 || parseFloat(c.borderRightWidth) > 0;
  }
  /* the element's box and its drawn content in the element's own px (null = use the old percent clip) */
  function wipeGeom(e, pad) {
    if (!e || !e.getBoundingClientRect || !e.isConnected) return null;
    var svgRoot = typeof SVGSVGElement !== "undefined" && e instanceof SVGSVGElement, W, Hh, ox, oy, sc;
    if (!svgRoot && e.namespaceURI === NS) return null;
    if (svgRoot) {
      W = e.width.baseVal.value; Hh = e.height.baseVal.value; var er = e.getBoundingClientRect();
      if (!(W > 0) || !(er.width > 0)) return null; sc = er.width / W; ox = er.left; oy = er.top;
    } else {
      if (getComputedStyle(e).position === "static") return null;
      var pr = document.createElement("div"); pr.style.cssText = "position:absolute;left:0;top:0;width:100px;height:100px;visibility:hidden;pointer-events:none";
      e.appendChild(pr); var rr = pr.getBoundingClientRect(); e.removeChild(pr);
      if (!(rr.width > 0)) return null; sc = rr.width / 100; ox = rr.left; oy = rr.top; W = e.offsetWidth; Hh = e.offsetHeight;
    }
    var L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
    function add(r) { if (!r || !(r.width > 0 || r.height > 0)) return; L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); }
    var wk = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      if (n.nodeType === 3) return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      if (WIPE_SKIP.test(n.localName) || getComputedStyle(n).display === "none") return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    } }), rg = document.createRange();
    for (var n = wk.nextNode(); n; n = wk.nextNode()) {
      if (n.nodeType === 3) { rg.selectNodeContents(n); add(rg.getBoundingClientRect()); }
      else if (/^(svg|g|a|switch)$/i.test(n.localName)) continue;
      else if (n.namespaceURI === NS) add(n.getBoundingClientRect());
      else if (paints(n)) add(n.getBoundingClientRect());
    }
    var g = { W: W, Hh: Hh };
    if (L === Infinity) { if (W > 0 && Hh > 0) return null; g.empty = true; return g; }
    var l = (L - ox) / sc, t = (T - oy) / sc, r = (R - ox) / sc, b = (B - oy) / sc;
    if (W > 0 && Hh > 0 && l >= -2 && t >= -2 && r <= W + 2 && b <= Hh + 2) return null;      /* inside its box: the old clip */
    if (W > 0 && Hh > 0) { l = Math.min(l, 0); t = Math.min(t, 0); r = Math.max(r, W); b = Math.max(b, Hh); }
    g.l = l; g.t = t; g.r = r; g.b = b; g.pad = pad;
    return g;
  }
  function insPx(a, b, c, d) { return "inset(" + f1(a) + "px " + f1(b) + "px " + f1(c) + "px " + f1(d) + "px)"; }
  function wipeStates(g, from) {
    var p = g.pad, q = p + 60, horiz = from === "left" || from === "right";
    var l = g.l - (horiz ? p : q), r = g.r + (horiz ? p : q), t = g.t - (horiz ? q : p), b = g.b + (horiz ? q : p), W = g.W, Hh = g.Hh;
    var shown = insPx(t, W - r, Hh - b, l);
    var hidden = from === "left" ? insPx(t, W - l, Hh - b, l) : from === "right" ? insPx(t, W - r, Hh - b, r) : from === "up" ? insPx(b, W - r, Hh - b, l) : insPx(t, W - r, Hh - t, l);
    return [hidden, shown];
  }
  function wipeRefresh() {
    WIPES.forEach(function (w) {
      try {
        var g = wipeGeom(w.e, w.pad); if (!g || g.empty) return;
        var st = wipeStates(g, w.from); if (st[0] === w.st[0] && st[1] === w.st[1]) return;
        var before = !w.tw.parent || w.tw.parent.time() < w.tw.startTime();
        w.st = st; w.tw.vars.startAt = Object.assign({}, w.tw.vars.startAt || {}, { clipPath: st[0] }); w.tw.vars.clipPath = st[1]; w.tw.invalidate();
        if (before) w.e.style.clipPath = st[0];
      } catch (err) { console.warn("[kit] wipe remeasure skipped: " + err.message); }
    });
  }
  K._wipeRefresh = wipeRefresh;
  K.wipeIn = function (tl, t, target, o) {
    o = o || {};
    var from = o.from || "left", dur = o.dur == null ? 1.2 : o.dur, ease = o.ease || "none", hidden = wipeHidden(from), pad = o.pad == null ? 24 : o.pad;
    els(target).forEach(function (e) {
      var g = o.bounds === "box" ? null : wipeGeom(e, pad);
      if (!g) {
        e.style.clipPath = hidden; if (e.style.opacity === "" || e.style.opacity === "0") e.style.opacity = "1";
        ft(tl, e, { clipPath: hidden }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur, ease: ease }, t);
        return;
      }
      if (g.empty) {
        var op = e.style.opacity === "" || e.style.opacity === "0" ? 1 : parseFloat(e.style.opacity);
        e.style.opacity = "0"; ft(tl, e, { opacity: 0 }, { opacity: op, duration: Math.max(dur, 0.001), ease: "power1.inOut" }, t);
        return;
      }
      var st = wipeStates(g, from);
      e.style.clipPath = st[0]; if (e.style.opacity === "" || e.style.opacity === "0") e.style.opacity = "1";
      var tw = gsap.fromTo(e, { clipPath: st[0] }, { clipPath: st[1], duration: Math.max(dur, 0.001), ease: ease, immediateRender: false });
      tl.add(tw, t);
      tl.set(e, { clipPath: "none" }, t + Math.max(dur, 0.001));
      WIPES.push({ e: e, tw: tw, st: st, from: from, pad: pad });
      if (!wipeHook && document.fonts && document.fonts.ready) { wipeHook = true; document.fonts.ready.then(wipeRefresh); }
    });
    return t + dur;
  };

  /* ---------- transitions between registers ---------- */
  K.tx = {
    /* the ground flips like a plate turned over: the frame closes to a line and opens in the new register (Working <-> Plate) */
    flip: function (tl, t, o) {
      o = o || {};
      var dur = o.dur || 0.8, half = dur / 2;
      ft(tl, K.flipEl, { scaleX: 1 }, { scaleX: 0.002, duration: half, ease: "power2.in" }, t);
      regSwitch(tl, t + half, o.to || "plate");
      if (o.a) tl.set(elOf(o.a), { autoAlpha: 0 }, t + half);
      if (o.b) tl.set(elOf(o.b), { autoAlpha: 1 }, t + half);
      ft(tl, K.flipEl, { scaleX: 0.002 }, { scaleX: 1, duration: half, ease: "power2.out" }, t + half);
      return t + dur;
    },
    /* the result is pulled onto paper: a sheet rises from the bottom edge, the register changes under it, the sheet dissolves
       into the identical paper ground and the same figure is now printed in ink (Working -> Plate) */
    pull: function (tl, t, o) {
      o = o || {};
      var dur = o.dur || 1.1;
      ft(tl, K._pull, { y: 1100, opacity: 1 }, { y: 0, opacity: 1, duration: dur * 0.6, ease: "power2.inOut" }, t);
      regSwitch(tl, t + dur * 0.6, o.to || "plate");
      if (o.a) tl.set(elOf(o.a), { autoAlpha: 0 }, t + dur * 0.6);
      if (o.b) tl.set(elOf(o.b), { autoAlpha: 1 }, t + dur * 0.6);
      ft(tl, K._pull, { opacity: 1 }, { opacity: 0, duration: dur * 0.4, ease: "power1.out" }, t + dur * 0.6 + 0.02);
      tl.set(K._pull, { y: 1100 }, t + dur + 0.03);
      return t + dur;
    },
    /* hard cut, for the Counter (fast cuts every 1.5 to 3 s) */
    cut: function (tl, t, o) {
      o = o || {};
      if (o.to) regSwitch(tl, t, o.to);
      if (o.a) tl.set(elOf(o.a), { autoAlpha: 0 }, t);
      if (o.b) tl.set(elOf(o.b), { autoAlpha: 1 }, t);
      return t;
    },
    /* dip to the ground colour and hold (act turns, with silence): K.tx.dip(tl,t,{to,a,b,hold:0.8}) */
    dip: function (tl, t, o) {
      o = o || {};
      var dur = o.dur || 0.5, hold = o.hold == null ? 0.6 : o.hold, to = o.to || K._reg, c = REGS[to].c.bg;
      tl.set(K._cover, { backgroundColor: c }, t);
      ft(tl, K._cover, { opacity: 0 }, { opacity: 1, duration: dur, ease: "power1.in" }, t);
      regSwitch(tl, t + dur, to);
      if (o.a) tl.set(elOf(o.a), { autoAlpha: 0 }, t + dur);
      if (o.b) tl.set(elOf(o.b), { autoAlpha: 1 }, t + dur);
      ft(tl, K._cover, { opacity: 1 }, { opacity: 0, duration: dur, ease: "power1.out" }, t + dur + hold);
      return t + 2 * dur + hold;
    }
  };
  /* K.joinOut(tl,{dur:0.45, to}) : the chapter's last frames. Every scene fades and the bare ground of the register stays
     (or of `to`), so chapters join on a bare ground. Timed from the END of the file, never from a word. */
  K.joinOut = function (tl, o) {
    o = o || {};
    var dur = o.dur == null ? 0.45 : o.dur, t = K.dur - dur - 1 / K.FPS;
    K._scenes.forEach(function (sc) { tl.to(sc.el, { autoAlpha: 0, duration: dur, ease: "power1.in" }, t); });
    if (o.to && o.to !== K._reg) K.register(tl, t, o.to, { dur: dur });
    return t;
  };
  K.fromBlack = function (tl, t, o) { tl.set(K._cover, { backgroundColor: "#0c1017" }, 0); K._cover.style.backgroundColor = "#0c1017"; K._cover.style.opacity = "1"; ft(tl, K._cover, { opacity: 1 }, { opacity: 0, duration: (o && o.dur) || 0.6, ease: "power1.out" }, t || 0); };

  /* =====================================================================
     2. TEXT PARTS. There are no caption, heading, title or footer parts, on purpose (Owner, 2026-12-06: "too text heavy").
        Words on screen: K.label (<= 3 words), K.slip (name <= 4 words + a date), K.src (<= 5 words), K.date (1 word).
        Numbers that are the picture (K.num, K.digits, tick labels) count 0.
     ===================================================================== */
  function countWords(s) { return String(s).replace(/<[^>]*>/g, " ").replace(/[×÷]/g, " ").split(/\s+/).filter(function (w) { return /[A-Za-zÀ-ɏ]/.test(w); }).length; }
  function textPart(parent, cls, o, html, words) {
    var hd = obj(parent, cls, { x: o.x, y: o.y, id: o.id, rot: o.rot });
    var inner = mk("span", "k-t", hd.el);
    inner.style.position = "absolute"; inner.style.left = "0"; inner.style.top = "0"; inner.style.whiteSpace = "nowrap";
    if (html) inner.innerHTML = o.text; else inner.textContent = o.text;
    var ax = o.align === "center" ? "-50%" : o.align === "right" ? "-100%" : "0", ay = o.valign === "middle" ? "-50%" : o.valign === "bottom" ? "-100%" : "0";
    inner.style.transform = "translate(" + ax + "," + ay + ")";
    if (o.size) hd.el.style.fontSize = o.size + "px";
    if (o.color) hd.el.style.color = col(o.color, cls);
    if (o.italic) hd.el.style.fontStyle = "italic";
    if (o.bold) hd.el.style.fontWeight = "700";
    hd.el.setAttribute("data-words", String(words));
    hd.inner = inner;
    hd["in"] = function (tl, t, q) { q = q || {}; return K.enter(tl, t, hd, { from: q.from || "fade", dur: q.dur == null ? 0.5 : q.dur }); };
    hd.out = function (tl, t, q) { return K.exit(tl, t, hd, q); };
    return hd;
  }
  /* K.num(parent,{x,y,text,size,color,align:'left|center|right',valign,html}) : a numeral that is the picture (14.12, +130, 1 : 14) */
  K.num = function (parent, o) {
    var hd = textPart(parent, "k-num", o, !!o.html, countWords(o.text));
    hd.el.style.fontSize = (o.size || 46) + "px";
    if (o.math) hd.el.classList.add("k-math");
    return hd;
  };
  /* K.label(parent,{x,y,text,size:34,italic,align,color}) : a short label, at most 3 words (HYPOTHETICAL, later copy, somewhere here) */
  K.label = function (parent, o) {
    var n = countWords(o.text);
    if (n > 3) K.fail('[kit] K.label "' + o.text + '" has ' + n + " words (at most 3). The picture carries the idea; the narration carries the words.");
    var hd = textPart(parent, "k-label" + (o.italic ? " k-italic" : ""), o, false, n);
    /* text is set exactly as the storyboard gives it (HYPOTHETICAL, somewhere here): no synthesised small capitals, which would shrink it under 32 px */
    hd.el.style.fontSize = (o.size || 46) + "px";
    if (o.spacing != null) hd.el.style.letterSpacing = o.spacing;
    return hd;
  };
  /* K.src(parent,{x,y,text,align}) : the short source tag in the margin of an archive item, at most 5 words */
  K.src = function (parent, o) {
    var n = countWords(o.text);
    if (n > 5) K.fail('[kit] K.src "' + o.text + '" has ' + n + " words (at most 5; full credits go in the description)");
    return textPart(parent, "k-src", o, false, n);
  };
  /* K.date(parent,{x,y,text:'2026-11-20',size}) : a date (counts as one word) */
  K.date = function (parent, o) { var hd = textPart(parent, "k-num k-date k-lining", o, false, 1); hd.el.style.fontSize = (o.size || 160) + "px"; return hd; };
  /* K.tag(parent,{x,y,text,align}) : a grey italic tag of at most 5 words (not to scale, checked in Lean, Lean-checked; ...). Same rules as K.src. */
  K.tag = function (parent, o) { var hd = K.src(parent, o); hd.el.style.fontSize = (o.size || 46) + "px"; return hd; };
  /* K.formula(parent,{x,y,html,size}) : typeset mathematics (KaTeX faces). Counts 0 words unless {words:n}. */
  K.formula = function (parent, o) { var hd = textPart(parent, "k-num k-math", { x: o.x, y: o.y, text: o.html, align: o.align, valign: o.valign, size: o.size || 96, color: o.color, id: o.id }, true, o.words || 0); return hd; };

  /* K.slip(parent,{text:'GAUSS · ENCKE · 1849-12-24', x:150, y:760, ink:false, copy:false, align:'left|center', valign:'top|middle'})
     storyboard 1.3: a narrow paper strip with a 2 px ink rule above and below, NAME · year in capitals, 32 px, at x 150, y 760 unless the
     storyboard says otherwise; fades in 0.4 s. ink:true = paper on ink (Working / Counter ink). copy:true adds the copy label `later copy`
     (version-A scans of later printings) directly right of it. Words: every name word and every date count 1, the middle dot 0 (at most 6).
     The old form {name:'RIEMANN', year:1859} still works. */
  function slipWords(s) { return String(s).split(/\s+/).filter(function (w) { return w && w !== "·" && /[A-Za-zÀ-ɏ0-9]/.test(w); }).length; }
  K.slip = function (parent, o) {
    var text = o.text != null ? String(o.text) : (o.name + (o.year != null ? " · " + o.year : ""));
    var n = slipWords(text);
    if (n > 6) K.fail('[kit] K.slip "' + text + '" counts ' + n + " words (at most 6; the storyboard gives each slip's exact text)");
    var hd = obj(parent, "k-slip" + (o.ink ? " k-slip-ink" : ""), { x: o.x == null ? 150 : o.x, y: o.y == null ? 760 : o.y, rot: o.rot || 0, id: o.id });
    var t = mk("span", "k-slip-text", hd.el, text);
    if (o.copy) { mk("span", "k-slip-copy", hd.el, "later copy"); n += 2; }
    var ax = o.align === "center" ? "-50%" : o.align === "right" ? "-100%" : "0", ay = o.valign === "middle" ? "-50%" : o.valign === "bottom" ? "-100%" : "0";
    /* 2026-12-06 fix: centring used the CSS 'translate' property, which GSAP drops once it writes a transform (a later scale made the
       slip jump right by half its width). Now GSAP's own xPercent/yPercent, which survive scale, x and y tweens. Setting them again in a
       scene (the workaround) is harmless: the same values. */
    if (ax !== "0" || ay !== "0") gsap.set(hd.el, { xPercent: parseFloat(ax), yPercent: parseFloat(ay) });
    hd.el.setAttribute("data-words", String(n));
    if (o.size) hd.el.style.fontSize = o.size + "px";
    hd.text = t;
    hd["in"] = function (tl, t2, q) { return K.enter(tl, t2, hd, { from: "fade", dur: (q && q.dur) || 0.4 }); };
    hd.out = function (tl, t2, q) { return K.exit(tl, t2, hd, Object.assign({ dur: 0.4 }, q || {})); };
    return hd;
  };

  /* =====================================================================
     3. DIGIT ROWS. Each digit sits in a fixed cell with four stacked glyphs (grey, ink, lit = ink bold, red), so a
        state change never moves a digit. States: 'ink' (counted), 'grey' (the guess), 'lit' (a shared digit),
        'ghost' (barely there), 'hidden', 'red' (red chapters only: the half-way mark of the ending).
        Light ONLY the true shared digits from HD.digits (carry rows included; AUD 6).
     ===================================================================== */
  var STATE = { grey: [1, 0, 0, 0], ink: [0, 1, 0, 0], lit: [0, 0, 1, 0], red: [0, 0, 0, 1], ghost: [0.2, 0, 0, 0], hidden: [0, 0, 0, 0] };
  /* K.digits(parent,{x, y (top) or baseline, text, size:96, align:'left|center|right', state:'ink',
                      cellPx (cell width in px) or cell (fraction of size, 0.62), groups (px gap between groups of three, from the right; no commas),
                      commas:false (the storyboard sets numbers without commas: 1000000007, groups or thin spaces only), bold:false, sep:0.3})
     Lining, tabular figures (tables). The digit pair: K.digitPair. */
  K.BASE = 0.8;   /* baseline below the top of a digit row, as a fraction of the size (Gelasio, line-height 1) */
  K.digits = function (parent, o) {
    var size = o.size || 96, s = String(o.text).replace(/[^0-9]/g, ""), cw = o.cellPx || size * (o.cell || 0.62), sw = size * (o.sep || 0.3);
    var gp = o.groups || 0, y = o.baseline != null ? o.baseline - size * K.BASE : o.y;
    var hd = obj(parent, "k-digits" + (o.bold ? " k-bold" : ""), { x: o.x, y: y, id: o.id });
    hd.el.style.fontSize = size + "px"; hd.el.style.height = size + "px"; hd.el.setAttribute("data-words", "0");
    var st0 = o.state || "ink"; if (!STATE[st0]) throw new Error("[kit] unknown digit state " + st0);
    if (st0 === "red") useRed("K.digits");
    hd.cells = []; hd.layers = []; hd.st = []; hd.seps = []; hd.xs = [];
    var cur = 0, n = s.length;
    for (var i = 0; i < n; i++) {
      if (gp && i > 0 && (n - i) % 3 === 0) { var g = mk("span", "k-dsep", hd.el, ""); g.style.width = gp + "px"; cur += gp; }
      else if (o.commas === true && i > 0 && (n - i) % 3 === 0) {
        var sp = mk("span", "k-dsep", hd.el, ","); sp.style.width = sw + "px"; if (st0 === "grey") sp.style.color = "var(--fg2)"; else sp.style.color = "var(--fg)";
        hd.seps.push(sp); cur += sw;
      }
      var c = mk("span", "k-dc", hd.el); c.style.width = cw + "px";
      var L = ["grey", "ink", "lit", "red"].map(function (k) { var e = mk("span", "k-l-" + k, c, s[i]); return e; });
      STATE[st0].forEach(function (v, j) { L[j].style.opacity = String(v); });
      hd.cells.push(c); hd.layers.push(L); hd.st.push(st0); hd.xs.push(cur + cw / 2); cur += cw;
    }
    hd.w = cur; hd.h = size; hd.text = s;
    if (o.align === "right") { hd.x = o.x - cur; hd.el.style.left = hd.x + "px"; }
    else if (o.align === "center") { hd.x = o.x - cur / 2; hd.el.style.left = hd.x + "px"; }
    hd.top = y; hd.baseline = y + size * K.BASE; hd.size = size;
    /* which: 'all' | index | [from, to) | {list:[i, j, ...]} */
    function pick(which) {
      if (which === "all" || which == null) return K.range(0, n);
      if (typeof which === "number") return [which];
      if (which.list) return which.list;
      if (Array.isArray(which) && which.length === 2) return K.range(which[0], Math.min(n, which[1]));
      throw new Error("[kit] digits: which must be 'all', an index, [from, to) or {list:[...]}");
    }
    /* row.set(tl,t,which,state,{dur:0.35,stagger:0}) : states grey | ink | lit | red | ghost | hidden */
    hd.set = function (tl, t, which, state, q) {
      q = q || {};
      if (!STATE[state]) throw new Error("[kit] unknown digit state " + state);
      if (state === "red") useRed("K.digits.set");
      var idx = pick(which), dur = q.dur == null ? 0.35 : q.dur, stg = q.stagger || 0;
      idx.forEach(function (i, k) {
        var from = STATE[hd.st[i]], to = STATE[state];
        hd.layers[i].forEach(function (e, j) { if (from[j] !== to[j]) ft(tl, e, { opacity: from[j] }, { opacity: to[j], duration: dur, ease: "power1.inOut" }, t + k * stg); });
        hd.st[i] = state;
      });
      return t + (idx.length - 1) * stg + dur;
    };
    hd["in"] = function (tl, t, q) { q = q || {}; return K.enter(tl, t, hd, { from: q.from || "fade", dur: q.dur == null ? 0.8 : q.dur }); };
    hd.out = function (tl, t, q) { return K.exit(tl, t, hd, q); };
    /* centre of digit i, in the parent's coordinates */
    hd.cx = function (i) { return hd.x + hd.xs[i]; };
    hd.left = function (i) { return hd.x + hd.xs[i] - cw / 2; };
    hd.right = function (i) { return hd.x + hd.xs[i] + cw / 2; };
    hd.cellW = cw;
    return hd;
  };
  /* K.sharedDigits('18435...', '18435...') -> how many leading digits agree (same length only) */
  K.sharedDigits = function (a, b) { a = String(a); b = String(b); if (a.length !== b.length) return 0; var k = 0; while (k < a.length && a[k] === b[k]) k++; return k; };

  /* K.digitPair(parent,{count, guess, shared, x:960, yCount:470, yGuess:560, size:64, cell:40, gap:16, guessState:'grey'})
     storyboard 1.3 "Digit pair": two rows of a 23-digit number, bold 64 px, 40 px cells, 16 px between groups of three, no commas;
     count row ink centred on x 960, baseline y 470; guess row grey, baseline y 560. Shared digits are ink in BOTH rows; from the parting on
     the guess stays grey. Data: K.data('d_digits').pair (or any row of .rows). Hooks:
       p.light(tl,t,{stagger:0.25}) shared digits of the guess turn ink, left to right (ch01 beat 4)
       p.bracket({from:0,to:12,label:'12',level:0,color}) -> a K.bracket over count digits [from,to) (3 px, 24 px tall, numeral 48 px);
                level 1 sits higher (ch01 beat 7). Call .in(tl,t) on it.
       p.brace({from,to,color:'fg2'}) -> a brace under count digits [from,to) (ch18 beat 2, the ceiling)
       p.underline({from,to,label:'10'}) -> an ink rule under count digits [from,to), numeral at its left (ch18 beat 3)
       p.redTick({index:11}) -> the red tick, 3 x 40 px, above the middle of count digit `index` (ch19 beat 13; red chapters only)
       p.count, p.guess are K.digits rows (set states, cx(i), left(i), right(i)) */
  K.digitPair = function (parent, o) {
    var size = o.size || 64, cell = o.cell || 40, gap = o.gap == null ? 16 : o.gap, x = o.x == null ? 960 : o.x;
    var common = { size: size, cellPx: cell, groups: gap, bold: o.bold !== false, align: "center", x: x };
    var hd = { shared: o.shared == null ? K.sharedDigits(o.count, o.guess) : o.shared };
    hd.count = K.digits(parent, Object.assign({}, common, { text: o.count, baseline: o.yCount == null ? 470 : o.yCount, state: o.countState || "ink" }));
    hd.guess = K.digits(parent, Object.assign({}, common, { text: o.guess, baseline: o.yGuess == null ? 560 : o.yGuess, state: o.guessState || "grey" }));
    hd.el = hd.count.el;
    hd["in"] = function (tl, t, q) { hd.count["in"](tl, t, q); return hd.guess["in"](tl, t, q); };
    hd.out = function (tl, t, q) { hd.count.out(tl, t, q); return hd.guess.out(tl, t, q); };
    hd.light = function (tl, t, q) { q = q || {}; return hd.guess.set(tl, t, [0, hd.shared], "ink", { dur: q.dur || 0.3, stagger: q.stagger == null ? 0.25 : q.stagger }); };
    hd.bracket = function (q) {
      var lv = q.level || 0, y = hd.count.top - 10 - 24 - lv * 76;      /* the ticks end 10 px above the digits */
      return K.bracket(parent, { x1: hd.count.left(q.from || 0), x2: hd.count.right(q.to - 1), y: y, h: 24, width: 4, label: q.label, size: q.size || 48, color: q.color });
    };
    hd.brace = function (q) {
      var x1 = hd.count.left(q.from), x2 = hd.count.right(q.to - 1), y = hd.count.baseline + 12, m = (x1 + x2) / 2, h = 14;
      var b = obj(parent, "k-brace", { show: true, id: q.id }), s = svgIn(b.el, 10, 10);
      var d = "M" + f1(x1) + " " + y + " q0 " + h / 2 + " " + h / 2 + " " + h / 2 + " H" + f1(m - h / 2) + " q" + h / 2 + " 0 " + h / 2 + " " + h / 2 +
        " q0 " + (-h / 2) + " " + h / 2 + " " + (-h / 2) + " H" + f1(x2 - h / 2) + " q" + h / 2 + " 0 " + h / 2 + " " + (-h / 2);
      b.path = drawable(sv("path", { d: d, fill: "none", "stroke-width": 4, style: "stroke:" + col(q.color || "fg2", "brace") }, s));
      b["in"] = function (tl, t, qq) { return K.draw(tl, t, b.path, { dur: (qq && qq.dur) || 0.6 }); };
      b.out = function (tl, t, qq) { return K.fadeOut(tl, t, b.el, qq); };
      return b;
    };
    hd.underline = function (q) {
      var x1 = hd.count.left(q.from || 0), x2 = hd.count.right(q.to - 1), y = hd.count.baseline + (q.dy || 14);
      var u = K.line(parent, { x1: x1, y1: y, x2: x2, y2: y, width: 3, color: q.color });
      if (q.label != null) u.lab = K.num(parent, { x: x1 - 18, y: y, text: String(q.label), size: q.size || 40, align: "right", valign: "middle", color: q.color });
      var inner = u["in"];
      u["in"] = function (tl, t, qq) { var e = inner(tl, t, { dur: (qq && qq.dur) || 0.6 }); if (u.lab) u.lab["in"](tl, t + 0.3, { dur: 0.3 }); return e; };
      return u;
    };
    hd.redTick = function (q) {
      q = q || {}; var c = q.color || "red"; if (c === "red") useRed("digitPair.redTick");   /* {color:'fg'} if the EP declines the exception */
      var cx = hd.count.cx(q.index == null ? 11 : q.index), y2 = hd.count.top - 10;
      return K.line(parent, { x1: cx, y1: y2 - 40, x2: cx, y2: y2, width: 6, color: c });
    };
    return hd;
  };

  /* K.bracket(parent,{x1,x2,y,h:16,above:true,label:'12',size:44,color}) : a thin bracket over a span, numeral beside it */
  K.bracket = function (parent, o) {
    var h = o.h || 16, x1 = o.x1, x2 = o.x2, y = o.y, up = o.above !== false;
    var hd = obj(parent, "k-bracket", { x: 0, y: 0, show: true, id: o.id });
    var s = svgIn(hd.el, 10, 10);
    var d = up ? "M" + f1(x1) + " " + f1(y + h) + " V" + f1(y) + " H" + f1(x2) + " V" + f1(y + h) : "M" + f1(x1) + " " + f1(y - h) + " V" + f1(y) + " H" + f1(x2) + " V" + f1(y - h);
    hd.path = drawable(sv("path", { d: d, fill: "none", "stroke-width": o.width || 4, "stroke-linejoin": "miter", style: "stroke:" + col(o.color, "K.bracket") }, s));
    if (o.label != null) hd.lab = K.num(parent, { x: (x1 + x2) / 2, y: up ? y - 12 : y + 12, text: String(o.label), size: o.size || 46, align: "center", valign: up ? "bottom" : "top", color: o.color });
    hd["in"] = function (tl, t, q) { var e = K.draw(tl, t, hd.path, { dur: (q && q.dur) || 0.6 }); if (hd.lab) hd.lab["in"](tl, t + 0.3); return e; };
    hd.out = function (tl, t) { K.fadeOut(tl, t, [hd.el].concat(hd.lab ? [hd.lab.el] : [])); };
    return hd;
  };
  /* K.vbracket(parent,{x,y1,y2,arm:20,side:'left',width:3,color}) : a vertical bracket over a span of heights (the ribbon): a spine at x
     from y1 to y2 with arms of `arm` px; side:'left' (default) points the arms left of the spine, side:'right' right. A span under 5 px
     opens to 5 px. One path: b.in(tl,t,{dur:0.6}) draws it from the upper arm ; b.out(tl,t) ; b.path. Screen px (use r.yOf(h) on a ribbon). */
  K.vbracket = function (parent, o) {
    var y1 = Math.min(o.y1, o.y2), y2 = Math.max(o.y1, o.y2), m = (y1 + y2) / 2, x = o.x, a = (o.arm == null ? 20 : o.arm) * (o.side === "right" ? 1 : -1);
    if (y2 - y1 < 5) { y1 = m - 2.5; y2 = m + 2.5; }
    var hd = obj(parent, "k-bracket k-vbracket", { show: true, id: o.id }), s = svgIn(hd.el, 10, 10);
    hd.path = drawable(sv("path", { d: "M" + f1(x + a) + " " + f1(y1) + " H" + f1(x) + " V" + f1(y2) + " H" + f1(x + a), fill: "none", "stroke-width": o.width || 4, "stroke-linejoin": "miter", style: "stroke:" + col(o.color, "K.vbracket") }, s));
    hd.paths = [hd.path];
    hd["in"] = function (tl, t, q) { return K.draw(tl, t, hd.path, { dur: (q && q.dur) || 0.6 }); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
  /* K.line(parent,{x1,y1,x2,y2,color,width,dash}) : a drawn rule ; K.dot(parent,{x,y,r,color,hollow}) */
  K.line = function (parent, o) {
    var hd = obj(parent, "k-line", { show: true, id: o.id }), s = svgIn(hd.el, 10, 10);
    hd.path = sv("path", { d: "M" + f1(o.x1) + " " + f1(o.y1) + " L" + f1(o.x2) + " " + f1(o.y2), fill: "none", "stroke-width": o.width || 3, "stroke-linecap": o.cap || "butt", style: "stroke:" + col(o.color, "K.line") }, s);
    if (o.dash) { hd.path.setAttribute("stroke-dasharray", o.dash); hd.path.style.opacity = "0"; hd["in"] = function (tl, t, q) { return K.fadeIn(tl, t, hd.path, q); }; }
    else { drawable(hd.path); hd["in"] = function (tl, t, q) { return K.draw(tl, t, hd.path, q); }; }
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.path, q); };
    return hd;
  };
  K.dot = function (parent, o) {
    var r = o.r || 12, hd = obj(parent, "k-dot", { x: o.x - r, y: o.y - r, w: 2 * r, h: 2 * r, id: o.id }), c = col(o.color, "K.dot");
    if (o.hollow) { hd.el.style.border = (o.width || 3) + "px solid " + c; } else hd.el.style.background = c;
    hd["in"] = function (tl, t, q) { q = q || {}; ft(tl, hd.el, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: q.dur || 0.35, ease: "back.out(2)" }, t); return t + (q.dur || 0.35); };
    hd.out = function (tl, t, q) { return K.exit(tl, t, hd, q); };
    return hd;
  };

  /* =====================================================================
     4. PLOTS. Axes have ticks but no titles (axis names are replaced by motion). Every curve is computed, never drawn by eye.
     ===================================================================== */
  function scaleFn(lo, hi, len, log, flip) {
    if (log) { var a = Math.log(lo), b = Math.log(hi); return function (v) { var f = (Math.log(v) - a) / (b - a); return flip ? len - f * len : f * len; }; }
    return function (v) { var f = (v - lo) / (hi - lo); return flip ? len - f * len : f * len; };
  }
  /* K.axes(parent,{x,y,w,h, x0,x1,y0,y1, xlog,ylog, xticks:[..], yticks:[..], xlabels:[..html], ylabels:[..html], size:32,
                    frame:'L'|'x'|'y'|'none', zero:false, ticklen:12, color, grid:{opacity:0.14, width:1}})
     -> ax.X(v), ax.Y(v) in the axes' own px; ax.draw(tl,t,{dur}); parts drawn into ax (pass ax as the parent of curves)
     grid (density K1, default off): a 1 px hairline across the plot at every x and y tick, in the axes' colour (--fg: paper-coloured
     on ink) at that opacity, behind everything; it fades in with ax.draw. ax.gridIn(tl,t) / ax.gridOut(tl,t) for a grid on its own. */
  K.axes = function (parent, o) {
    var w = o.w || 1400, h = o.h || 600, hd = obj(parent, "k-axes", { x: o.x, y: o.y, w: w, h: h, show: true, id: o.id });
    hd.X = scaleFn(o.x0, o.x1, w, o.xlog, false); hd.Y = scaleFn(o.y0, o.y1, h, o.ylog, true);
    var s = (hd.svg = svgIn(hd.el, w, h)), c = col(o.color, "K.axes"), tl0 = o.ticklen || 12, frame = o.frame || "L", sz = o.size || 40;
    hd.lines = []; hd.labels = []; hd.grid = [];
    var G = o.grid ? Object.assign({ opacity: 0.14, width: 1 }, o.grid === true ? {} : o.grid) : null;
    hd.gridG = G ? sv("g", {}, s) : null; if (G) hd.gridG.style.opacity = "0";
    function gl(d) { hd.grid.push(sv("path", { d: d, fill: "none", "stroke-width": G.width, "shape-rendering": "crispEdges", style: "stroke:" + c + ";stroke-opacity:" + G.opacity }, hd.gridG)); }
    function ln(d, wd, dash) { var p = sv("path", { d: d, fill: "none", "stroke-width": wd, style: "stroke:" + c }, s); if (dash) p.setAttribute("stroke-dasharray", dash); drawable(p); hd.lines.push(p); return p; }
    if (frame === "L" || frame === "x" || frame === "box") ln("M0 " + h + " H" + w, 3);
    if (frame === "L" || frame === "y" || frame === "box") ln("M0 " + h + " V0", 3);
    if (frame === "box") { ln("M0 0 H" + w, 3); ln("M" + w + " 0 V" + h, 3); }
    if (o.zero) ln("M0 " + f1(hd.Y(0)) + " H" + w, 3);
    (o.xticks || []).forEach(function (v, i) {
      var X = hd.X(v); ln("M" + f1(X) + " " + h + " v" + tl0, 3); if (G) gl("M" + f1(X) + " 0 V" + h);
      var lab = o.xlabels ? o.xlabels[i] : String(v);
      if (lab !== "" && lab != null) { var e = mk("div", "k-tick-l", hd.el); e.innerHTML = lab; e.style.fontSize = sz + "px"; px(e, { left: X, top: h + tl0 + 8 }); e.style.transform = "translateX(-50%)"; e.style.opacity = "0"; e.setAttribute("data-words", "0"); hd.labels.push(e); }
    });
    (o.yticks || []).forEach(function (v, i) {
      var Y = hd.Y(v); ln("M0 " + f1(Y) + " h" + (-tl0), 3); if (G) gl("M0 " + f1(Y) + " H" + w);
      var lab = o.ylabels ? o.ylabels[i] : String(v);
      if (lab !== "" && lab != null) { var e = mk("div", "k-tick-l", hd.el); e.innerHTML = lab; e.style.fontSize = sz + "px"; px(e, { left: -tl0 - 12, top: Y }); e.style.transform = "translate(-100%,-50%)"; e.style.opacity = "0"; e.setAttribute("data-words", "0"); hd.labels.push(e); }
    });
    hd.draw = function (tl, t, q) { q = q || {}; var d = q.dur || 0.9; K.draw(tl, t, hd.lines, { dur: d }); if (hd.gridG) K.fadeIn(tl, t + d * 0.3, hd.gridG, { dur: 0.6 }); if (hd.labels.length) K.fadeIn(tl, t + d * 0.6, hd.labels, { dur: 0.5, stagger: q.stagger || 0.03 }); return t + d + 0.5; };
    hd.gridIn = function (tl, t, q) { return hd.gridG ? K.fadeIn(tl, t, hd.gridG, Object.assign({ dur: 0.6 }, q || {})) : t; };
    hd.gridOut = function (tl, t, q) { return hd.gridG ? K.fadeOut(tl, t, hd.gridG, q) : t; };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
  /* path helpers on an axes */
  function linePath(ax, xs, ys) {
    var d = "", pen = false;
    for (var i = 0; i < xs.length; i++) {
      if (ys[i] == null || !isFinite(ys[i])) { pen = false; continue; }
      d += (pen ? " L" : " M") + f1(ax.X(xs[i])) + " " + f1(ax.Y(ys[i])); pen = true;
    }
    return d.trim();
  }
  function stepPath(ax, xs, ys) {
    var d = "M" + f1(ax.X(xs[0])) + " " + f1(ax.Y(ys[0])), last = ys[0];
    for (var i = 1; i < xs.length; i++) { if (ys[i] !== last || i === xs.length - 1) { d += " H" + f1(ax.X(xs[i])); if (ys[i] !== last) d += " V" + f1(ax.Y(ys[i])); last = ys[i]; } }
    return d;
  }
  K.linspace = function (a, b, n) { var r = []; for (var i = 0; i < n; i++) r.push(a + (b - a) * i / (n - 1)); return r; };
  /* K.stairs(ax,{xs,ys,color,width}) : true steps (horizontal then vertical) from sampled values, e.g. HD.staircase.scales[k].pi
     with xs = K.linspace(0, X, 1601). s.draw(tl,t,{dur}) */
  K.stairs = function (ax, o) {
    var hd = obj(ax, "k-stairs", { show: true, id: o.id }), s = svgIn(hd.el, 10, 10);
    hd.path = drawable(sv("path", { d: stepPath(ax, o.xs, o.ys), fill: "none", "stroke-width": o.width || 5, "stroke-linejoin": "miter", style: "stroke:" + col(o.color, "K.stairs") }, s));
    hd.draw = function (tl, t, q) { return K.draw(tl, t, hd.path, Object.assign({ dur: 2, ease: "none" }, q || {})); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
  /* K.curve(ax,{xs,ys,color:'fg2' for estimates,width,dash}) : a computed curve, drawn on. Nulls break the line. */
  K.curve = function (ax, o) {
    var hd = obj(ax, "k-curve", { show: true, id: o.id }), s = svgIn(hd.el, 10, 10);
    hd.path = sv("path", { d: linePath(ax, o.xs, o.ys), fill: "none", "stroke-width": o.width || 5, "stroke-linejoin": "round", "stroke-linecap": "round", style: "stroke:" + col(o.color, "K.curve") }, s);
    if (o.dash) { hd.path.setAttribute("stroke-dasharray", o.dash); hd.path.style.opacity = "0"; hd.draw = function (tl, t, q) { return K.wipeIn(tl, t, hd.el, Object.assign({ dur: 1.6 }, q || {})); }; }
    else { drawable(hd.path); hd.draw = function (tl, t, q) { return K.draw(tl, t, hd.path, Object.assign({ dur: 1.6, ease: "none" }, q || {})); }; }
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
  /* K.band(ax,{min,max, x0,x1 (data range the columns cover; default the axis range), color, ink:true})
     a filled band from per-column min/max (the leftover). b.sweep(tl,t,{dur}) left to right; b.morph(tl,t,min2,max2,{dur})
     moves to another computed frame with the same number of columns (step through real frames, e.g. HD.leftover.linear[k]). */
  K.band = function (ax, o) {
    var hd = obj(ax, "k-band", { show: true, id: o.id }), s = svgIn(hd.el, 10, 10), n = o.max.length;
    var xa = o.x0 == null ? 0 : ax.X(o.x0), xb = o.x1 == null ? parseFloat(ax.el.style.width) : ax.X(o.x1);
    function d(mn, mx, Yf) {
      var top = [], bot = [], Yv = Yf || ax.Y;
      for (var i = 0; i < n; i++) {
        var X = xa + (xb - xa) * (i + 0.5) / n, y1 = Yv(mx[i]), y2 = Yv(mn[i]);
        if (y2 - y1 < 1.2) { var m = (y1 + y2) / 2; y1 = m - 0.6; y2 = m + 0.6; }
        top.push(f1(X) + " " + f1(y1)); bot.push(f1(X) + " " + f1(y2));
      }
      return "M" + top.join(" L") + " L" + bot.reverse().join(" L") + " Z";
    }
    hd.d = d;
    hd.path = sv("path", { d: d(o.min, o.max), style: "fill:" + col(o.color, "K.band") + ";stroke:none" }, s);
    hd.el.style.opacity = "0";
    hd.sweep = function (tl, t, q) { hd.el.style.opacity = "1"; return K.wipeIn(tl, t, hd.el, Object.assign({ dur: 1.8 }, q || {})); };
    hd["in"] = function (tl, t, q) { return K.fadeIn(tl, t, hd.el, q); };
    hd.cur = [o.min, o.max];
    hd.morph = function (tl, t, mn, mx, q) {
      q = q || {};
      if (mn.length !== n) throw new Error("[kit] K.band.morph needs the same number of columns");
      ft(tl, hd.path, { attr: { d: d(hd.cur[0], hd.cur[1]) } }, { attr: { d: d(mn, mx) }, duration: q.dur || 0.25, ease: q.ease || "none" }, t);
      hd.cur = [mn, mx];
      return t + (q.dur || 0.25);
    };
    /* b.morphSteps(tl,t,frames,{dur:2}) steps through precomputed frames ([{min,max}, ...], e.g. d_leftoverA.linear) evenly (ch06 beats 3-4) */
    hd.morphSteps = function (tl, t, frames, q) {
      q = q || {}; var step = (q.dur || 2) / frames.length;
      frames.forEach(function (fr, i) { hd.morph(tl, t + i * step, fr.min, fr.max, { dur: step }); });
      return t + (q.dur || 2);
    };
    /* b.rescale(tl,t,[lo0,hi0],[lo1,hi1],{dur:1.2}) the vertical scale changes from data range [lo0,hi0] to [lo1,hi1] over the axes' height
       (exponentially in the span): the same exact envelope, taller or flatter. Used after K.shear to reach the J2 band (ch05 beat 9). */
    hd.rescale = function (tl, t, r0, r1, q) {
      q = q || {}; var S = { p: 0 }, Hh = parseFloat(ax.el.style.height), mn = hd.cur[0], mx = hd.cur[1];
      var c0 = (r0[0] + r0[1]) / 2, c1 = (r1[0] + r1[1]) / 2, l0 = Math.log(r0[1] - r0[0]), l1 = Math.log(r1[1] - r1[0]);
      function render() {
        var c = c0 + (c1 - c0) * S.p, sp = Math.exp(l0 + (l1 - l0) * S.p), lo = c - sp / 2;
        hd.path.setAttribute("d", d(mn, mx, function (v) { return Hh - (v - lo) / sp * Hh; }));
      }
      drive(tl, t, S, { p: 0 }, { p: 1 }, q.dur || 1.2, q.ease || "power2.inOut", render);
      return t + (q.dur || 1.2);
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };
  /* K.bars(ax,{xs,values,width:60,color,nums:true,size:40}) : bars that rise, each numeral whole above it.
     b.grow(tl,t,i,{dur}) ; b.growAll(tl,t,{stagger}) ; b.level(tl,t,i,{x2}) faint level line from the top of bar i */
  K.bars = function (ax, o) {
    var hd = obj(ax, "k-bars", { show: true, id: o.id }), wd = o.width || 60, Y0 = ax.Y(o.base == null ? 0 : o.base);
    hd.bars = []; hd.nums = []; hd.levels = [];
    o.values.forEach(function (v, i) {
      var X = ax.X(o.xs[i]), Y = ax.Y(v), b = mk("div", "k-bar", hd.el);
      px(b, { left: X - wd / 2, top: Y, width: wd, height: Y0 - Y }); b.style.background = col(o.color, "K.bars"); gsap.set(b, { scaleY: 0 });
      hd.bars.push(b);
      if (o.nums !== false) hd.nums.push(K.num(hd, { x: X, y: Y - 14, text: o.labels ? o.labels[i] : String(v), size: o.size || 40, align: "center", valign: "bottom", color: o.color }));
    });
    hd.grow = function (tl, t, i, q) { q = q || {}; var d = q.dur || 0.6; ft(tl, hd.bars[i], { scaleY: 0 }, { scaleY: 1, duration: d, ease: "power2.out" }, t); if (hd.nums[i]) hd.nums[i]["in"](tl, t + d * 0.6, { dur: 0.3 }); return t + d; };
    hd.growAll = function (tl, t, q) { q = q || {}; var e = t; hd.bars.forEach(function (_, i) { e = hd.grow(tl, t + i * (q.stagger || 0.5), i, q); }); return e; };
    hd.level = function (tl, t, i, q) {
      q = q || {};
      var X = ax.X(o.xs[i]) + wd / 2, Y = ax.Y(o.values[i]), x2 = q.x2 == null ? parseFloat(ax.el.style.width) : q.x2;
      var l = K.line(hd, { x1: X, y1: Y, x2: x2, y2: Y, color: q.color || "fg2", width: q.width || 3, dash: q.dash || "6 7" });
      hd.levels.push(l); return l["in"](tl, t, { dur: 0.6 });
    };
    return hd;
  };

  /* =====================================================================
     5. THE PITCH SCAN (Working register; treatment 6d to 6i). Lanes from the top: the probe wave, the band (the leftover),
        the meter (loudness at each pitch 5..45). One control drives everything: the pitch.
     K.scan(parent,{x,y,w:1560, data:K.data('scan'), band:K.data('leftover').rescaled, probeH:110, bandH:190, meterH:300, gap:34,
                    amax:0.15, bandMax:0.85, g0:5, readout:true, ticks:[5,10,...,45]})
       s.in(tl,t)                    lanes, axis and the probe at pitch 5 appear
       s.sweep(tl,t,g1,g2,dur)       the cursor moves from pitch g1 to g2 at an even speed: the probe tightens and the meter is
                                     traced up to the cursor (never ahead of it). Chain sweeps in time order.
       s.hump(tl,t,i,{text})         numeral above hump i (0..7) at its measured pitch: 14.12, 21.01 ...
       s.X(g), s.Ym(a)               px of a pitch and of a loudness inside the meter lane (for overlays)
       s.lanes.probe / .band / .meter  the lane groups (fade or move them)
     ===================================================================== */
  K.scan = function (parent, o) {
    /* the band lane is drawn from the EXACT envelope d_leftoverA.rescaled (auditor's correction 1: 'samples' notches at x 42-43);
       passing the whole d_leftoverA object picks .rescaled */
    if (o.band && o.band.rescaled) o.band = o.band.rescaled;
    var D = o.data, w = o.w || 1560, gap = o.gap == null ? 34 : o.gap;
    var pH = o.probe === false ? 0 : (o.probeH || 110), bH = o.band ? (o.bandH || 190) : 0, mH = o.meterH || 300;
    var yP = 0, yB = pH ? pH + gap : 0, yM = yB + (bH ? bH + gap : 0), total = yM + mH + 64;
    /* layout:'storyboard' = ch06 scene 6B with the part at x 160, y 0: meter y 140-420, probe y 470-540, band y 600-760 (frame px),
       pitch reading 48 px right-aligned at x 1800, y 505; the probe lane stops 140 px short of the meter's end to leave the reading room */
    var L = o.layout === "storyboard" ? { meter: [140, 420], probe: [470, 540], band: [600, 760], readout: [1640, 505], probeW: w - 140 } : o.layout;
    if (L) {
      yM = L.meter[0]; mH = L.meter[1] - L.meter[0];
      if (pH) { yP = L.probe[0]; pH = L.probe[1] - L.probe[0]; }
      if (bH) { yB = L.band[0]; bH = L.band[1] - L.band[0]; }
      total = Math.max(yM + mH + 64, yB + bH, yP + pH);
    }
    var pW = (L && L.probeW) || o.probeW || w;
    var hd = obj(parent, "k-scan", { x: o.x, y: o.y, w: w, h: total, id: o.id }), s = (hd.svg = svgIn(hd.el, w, total));
    var g0 = D.g0, g1 = D.g1, amax = o.amax || 0.15, G0 = o.gStart || 5;
    hd.X = function (g) { return (g - g0) / (g1 - g0) * w; };
    hd.Ym = function (a) { return yM + mH - a / amax * mH; };
    var uid = "ks" + (++UID);
    hd.lanes = {};
    /* --- probe lane: cos(g (u - u_min)) drawn at pitch G0 across 9 widths, shown through a clip and squeezed by scaleX = G0/g --- */
    if (pH) {
      var gp = sv("g", {}, s); hd.lanes.probe = gp;
      var cp = sv("clipPath", { id: uid + "p" }, s); sv("rect", { x: 0, y: yP - 4, width: pW, height: pH + 8 }, cp);
      var inner = sv("g", { "clip-path": "url(#" + uid + "p)" }, gp);
      var U = D.u_max - D.u_min, span = w * (g1 / G0), cyc = G0 * U * (span / w) / (2 * Math.PI), npts = Math.ceil(cyc * 28), mid = yP + pH / 2, A = pH * 0.38, pd = [];
      for (var i = 0; i <= npts; i++) { var xx = span * i / npts; pd.push((i ? "L" : "M") + f1(xx) + " " + f1(mid - A * Math.cos(G0 * U * xx / w))); }
      hd.probe = sv("path", { d: pd.join(" "), fill: "none", "stroke-width": 2.2, "vector-effect": "non-scaling-stroke", style: "stroke:var(--fg)" }, inner);
      gsap.set(hd.probe, { scaleX: 1, svgOrigin: "0 " + mid });
      gp.style.opacity = "0";
    }
    /* --- band lane (the leftover, setting A) --- */
    if (bH) {
      var gb = sv("g", {}, s); hd.lanes.band = gb; gb.style.opacity = "0";
      var bm = o.bandMax || 0.85, n = o.band.max.length, top = [], bot = [];
      for (var j = 0; j < n; j++) {
        var X = w * (j + 0.5) / n, y1 = yB + bH / 2 - o.band.max[j] / bm * bH / 2, y2 = yB + bH / 2 - o.band.min[j] / bm * bH / 2;
        top.push(f1(X) + " " + f1(y1)); bot.push(f1(X) + " " + f1(Math.max(y2, y1 + 1)));
      }
      sv("path", { d: "M0 " + f1(yB + bH / 2) + " H" + w, "stroke-width": 1, style: "stroke:var(--fg3)" }, gb);
      sv("path", { d: "M" + top.join(" L") + " L" + bot.reverse().join(" L") + " Z", style: "fill:var(--fg)" }, gb);
    }
    /* --- meter lane: axis, ticks, the spectrum traced behind a clip that follows the cursor --- */
    var gm = sv("g", {}, s); hd.lanes.meter = gm; gm.style.opacity = "0";
    sv("path", { d: "M0 " + (yM + mH) + " H" + w, "stroke-width": 2.2, style: "stroke:var(--fg)" }, gm);
    hd.labels = [];
    (o.ticks || [5, 10, 15, 20, 25, 30, 35, 40, 45]).forEach(function (g) {
      var X = hd.X(g); sv("path", { d: "M" + f1(X) + " " + (yM + mH) + " v12", "stroke-width": 1.6, style: "stroke:var(--fg)" }, gm);
      var e = mk("div", "k-tick-l", hd.el, String(g)); e.style.fontSize = "32px"; px(e, { left: X, top: yM + mH + 18 }); e.style.transform = "translateX(-50%)"; e.style.opacity = "0"; e.setAttribute("data-words", "0"); hd.labels.push(e);
    });
    var cm = sv("clipPath", { id: uid + "m" }, s);
    hd.clip = sv("rect", { x: -2, y: yM - 40, width: 0, height: mH + 44 }, cm);
    var sp = [], area = [];
    for (var k = 0; k < D.amp.length; k++) { var gx = hd.X(g0 + k * D.dg), ay = hd.Ym(Math.min(D.amp[k], amax * 1.02)); sp.push((k ? "L" : "M") + f1(gx) + " " + f1(ay)); }
    var gt = sv("g", { "clip-path": "url(#" + uid + "m)" }, gm);
    sv("path", { d: sp.join(" ") + " L" + f1(w) + " " + (yM + mH) + " L0 " + (yM + mH) + " Z", style: "fill:var(--fg3);stroke:none" }, gt);
    hd.trace = sv("path", { d: sp.join(" "), fill: "none", "stroke-width": 2.6, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, gt);
    /* cursor: paper colour on ink, ink on paper; never red */
    hd.cursor = sv("path", { d: "M0 " + (yM - 30) + " V" + (yM + mH), "stroke-width": 2, style: "stroke:var(--fg)" }, gm);
    gsap.set(hd.cursor, { x: hd.X(G0) });
    if (o.readout !== false) {
      var ra = (L && L.readout) || o.readoutAt;
      hd.readout = ra ? K.num(hd, { x: ra[0], y: ra[1], text: G0.toFixed(1), size: 48, align: "right", valign: "middle" })
                      : K.num(hd, { x: w, y: yM - 56, text: G0.toFixed(1), size: 48, align: "right", valign: "bottom" });
      hd.readout.el.classList.add("k-lining");
      hd.readout.el.style.opacity = "0";
    }
    hd.g = G0;
    hd["in"] = function (tl, t, q) {
      q = q || {};
      var ls = [hd.lanes.probe, hd.lanes.band, gm].filter(Boolean);
      hd.el.style.opacity = "1";
      K.fadeIn(tl, t, ls, { dur: 0.6, stagger: q.stagger == null ? 0.25 : q.stagger });
      K.fadeIn(tl, t + 0.4, hd.labels, { dur: 0.5 });
      if (hd.readout) hd.readout["in"](tl, t + 0.6);
      return t + 1.0;
    };
    var fmt = function (g) { return g.toFixed(1); };
    hd.sweep = function (tl, t, ga, gb2, dur, q) {
      q = q || {};
      if (Math.abs(ga - hd.g) > 1e-6) K.fail("[kit] scan.sweep starts at " + ga + " but the cursor is at " + hd.g + " (chain sweeps in time order)");
      ft(tl, hd.cursor, { x: hd.X(ga) }, { x: hd.X(gb2), duration: dur, ease: "none" }, t);
      ft(tl, hd.clip, { attr: { width: hd.X(ga) + 2 } }, { attr: { width: hd.X(gb2) + 2 }, duration: dur, ease: "none" }, t);
      if (hd.probe) {
        var steps = Math.max(1, Math.ceil(Math.abs(gb2 - ga) / 0.25));
        for (var i = 0; i < steps; i++) {
          var a = ga + (gb2 - ga) * i / steps, b = ga + (gb2 - ga) * (i + 1) / steps;
          ft(tl, hd.probe, { scaleX: G0 / a }, { scaleX: G0 / b, duration: dur / steps, ease: "none" }, t + dur * i / steps);
        }
      }
      if (hd.readout) {
        var st = { g: ga }, node = hd.readout.inner;
        drive(tl, t, st, { g: ga }, { g: gb2 }, dur, "none", function () { node.textContent = fmt(st.g); });
      }
      hd.g = gb2;
      return t + dur;
    };
    hd.humps = [];
    (D.humps || []).forEach(function (hp) {
      /* hump labels sit up and to the right of the peak, so the cursor parked on the peak never crosses them */
      var lab = K.num(hd, { x: hd.X(hp.g) + 12, y: hd.Ym(hp.a) - 10, text: hp.g.toFixed(2), size: o.humpSize || 36, align: "left", valign: "bottom" });
      lab.el.style.opacity = "0"; hd.humps.push(lab);
    });
    hd.hump = function (tl, t, i, q) { return hd.humps[i]["in"](tl, t, q); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    hd.h = total;
    return hd;
  };

  /* =====================================================================
     6. THE LINE AT ONE HALF, the slope chart, the broken axis, the share square, regions and hatching
     ===================================================================== */
  /* K.ribbon(parent, {...}) : THE RIBBON, the line at one half (storyboard 1.3; ch08, ch09, ch11, ch12, ch13, ch15, ch17). Red chapters only.
       x: 480            px of the red line (Re = 1/2); the strip 0 <= Re <= 1 is `unit` px wide around it (true scale: 120)
       yBottom: 820, yTop: 140   the screen band the view maps heights into
       lo: 0, hi         heights at yBottom / yTop. Default hi = lo + (yBottom - yTop) / unit: TRUE SCALE (1 unit = 120 px up and across)
       unit: 120, strip: true (pale strip with grey edges at 0 and 1), lineW: 3, dotR: 7 (14 px dots), fillW: 12
       zeros: [...]      heights of red dots (d_zeros20.heights)
       pieces: [{from:0, to:Infinity, kind:'red'|'grey', shown:true}]   the line itself, in pieces. 'grey' = dashed 12/8 beyond the checked
                         region. shown:false pieces draw on with r.rise(tl,t,i)
       fills: [{from, to, log:false}]   solid red bars (hidden until r.fill(tl,t,i)); log:true grows in log height (use with r.view zooms)
       breaks: [h, ...]  break marks (two short diagonal strokes) on the line at these heights (shown with r.breakIn)
       bands: [{from, to, labels:['24938','25736']}]  a stretch with thin ink edges and its two heights in ink (r.bandIn)
       ticks: 'auto' | [..]  height ticks at the left, 32 px: 'auto' = every 10 at true scale, then 50, 100, 500 ... as the view widens;
                         from a height of 10^4 the ticks are powers of ten, relabelled as the view zooms (10³, 10⁶, 10⁹ ...)
       clip: [top, bottom]  screen rows the line is drawn in (default 0..1080: runs off the frame edge)
       rules: {x0:60, x1:1860, opacity:0.14, width:1, numerals:true}   (density K1, default off) every height tick also draws a 1 px
                         hairline from x0 to x1 in --fg at that opacity (paper-coloured on ink), behind the line; it follows r.view,
                         relabels with the ticks and fades with its tick (r.frame / r.ticksOut). numerals:false keeps the rules and
                         tick marks but shows no tick numerals (ch12 b4-b5 "rules without numerals"). rules:true = these defaults.
     Every position follows the VIEW, which only changes through r.view(): pans and the exponential pull-back are one move
     (the span changes exponentially, the bottom linearly), so lines keep their width (6 px default) and labels their size (40 px ticks) at every zoom.
       r.view(tl,t,{lo,hi},{dur:3,ease})   pan / zoom (chronological, like the camera). ch11: {lo:0,hi:1700}; ch12: {lo:0,hi:3.3e12}
       r.frame(tl,t)            strip, edges and ticks appear ;  r.rise(tl,t,i,{dur})  piece i draws upward
       r.fill(tl,t,i,{dur})     fill i grows upward (solid red) ; r.dotsIn(tl,t,{from,to,stagger}) ; r.dotsGrow(tl,t,18)
       r.bandIn(tl,t,i) ; r.breakIn(tl,t,i) ; r.breakOut(tl,t,i) the break closes ; r.edge(tl,t) rules Re = 1 in ink, 4 px
       lits: [{from, to, opacity:.12, pad:0}]  THE LIT BAND: a pale ink wash across the strip (r.litIn(tl,t,i) / r.litOut)
       arrivals: [{heights:[...], w:26, width:2.2, drop:36, tau:10}]  TICK ARRIVALS: zeros landing on the line one by one as short red ticks,
                         bottom to top, accelerating: r.arrive(tl,t,i,{dur:4, accel:2}) ; r.arriveSet(tl,t,i) all landed at once.
                         ch11 beat 9: d_zeros1104.heights under the view {lo:0,hi:1540}; ch11 beat 11: d_zerosband.heights under
                         {lo:24930,hi:25745}, no count on screen. A landed tick keeps its length while it has room and settles into the line
                         where zeros crowd, so a dense stretch reads as the red line itself; the newest ~tau ticks form a head that settles at the end.
       40 px per unit (storyboard "ribbon at 40 px/unit"): hi = lo + (yBottom - yTop) / 40 with unit:40 for the strip width
       r.mark(h, html, {dx:40, size:48, color, align:'left'}) -> a K.num that rides with height h (call at build time; then .in / .out)
       r.yOf(h)                 screen y of h in the CURRENT view (the last r.view target, chronologically) ; r.X(re) px of real part re */
  K.ribbon = function (parent, o) {
    useRed("K.ribbon");
    var u = o.unit || 120, xc = o.x == null ? 480 : o.x, yB = o.yBottom == null ? 820 : o.yBottom, yT = o.yTop == null ? 140 : o.yTop;
    var lo0 = o.lo || 0, hi0 = o.hi == null ? lo0 + (yB - yT) / u : o.hi;
    var clip = o.clip || [0, 1080], lw = o.lineW || 6, dr = o.dotR || 12, fw = o.fillW || 14;
    var hd = obj(parent, "k-ribbon", { x: 0, y: 0, show: true, id: o.id });
    var s = svgIn(hd.el, 1920, 1080), uid = "kr" + (++UID);
    var cp = sv("clipPath", { id: uid }, s); sv("rect", { x: xc - u - 400, y: clip[0], width: 2 * u + 800, height: clip[1] - clip[0] }, cp);
    var g = sv("g", { "clip-path": "url(#" + uid + ")" }, s);
    var S = { lo: lo0, ls: Math.log(hi0 - lo0) };
    hd.state = S; hd.cur = { lo: lo0, hi: hi0 };
    function Y(h) { return yB - (h - S.lo) / Math.exp(S.ls) * (yB - yT); }
    hd.X = function (re) { return xc + (re - 0.5) * u; };
    hd.yOf = function (h) { return yB - (h - hd.cur.lo) / (hd.cur.hi - hd.cur.lo) * (yB - yT); };
    /* parts */
    var strip = o.strip !== false;
    var gs = sv("g", { opacity: strip ? 0 : 0 }, g);
    sv("rect", { x: xc - u / 2, y: clip[0], width: u, height: clip[1] - clip[0], style: "fill:var(--fg3);opacity:.4" }, gs);
    hd.e0 = sv("path", { d: "M" + f1(xc - u / 2) + " " + clip[1] + " V" + clip[0], "stroke-width": 3, style: "stroke:var(--fg2)" }, gs);
    hd.e1 = sv("path", { d: "M" + f1(xc + u / 2) + " " + clip[1] + " V" + clip[0], "stroke-width": 3, style: "stroke:var(--fg2)" }, gs);
    hd.stripG = gs;
    /* lit bands: a pale ink wash across the strip between two heights (follows the view) */
    var lits = (o.lits || []).map(function (b, i) { S["l" + i] = 0; return { el: sv("rect", { x: xc - u / 2 - (b.pad || 0), width: u + 2 * (b.pad || 0), height: 0, style: "fill:var(--fg)", opacity: 0 }, g), from: b.from, to: b.to, op: b.opacity || 0.12 }; });
    var pieces =(o.pieces || [{ from: 0, to: Infinity, kind: "red" }]).map(function (p, i) {
      var el = sv("line", { x1: xc, x2: xc, "stroke-width": p.kind === "grey" ? 4 : lw, style: "stroke:" + (p.kind === "grey" ? "var(--fg2)" : "var(--redc)") }, g);
      if (p.kind === "grey") el.setAttribute("stroke-dasharray", "12 8");
      S["p" + i] = p.shown === false ? 0 : 1;
      return { el: el, from: p.from, to: p.to };
    });
    var fills = (o.fills || []).map(function (f, i) { S["f" + i] = 0; return { el: sv("rect", { x: xc - fw / 2, width: fw, height: 0, style: "fill:var(--redc)" }, g), from: f.from, to: f.to, log: !!f.log }; });
    var bands = (o.bands || []).map(function (b, i) {
      S["b" + i] = 0;
      var e1 = sv("line", { x1: xc - u / 2 - 26, x2: xc + u / 2 + 26, "stroke-width": 3, style: "stroke:var(--fg)" }, g);
      var e2 = sv("line", { x1: xc - u / 2 - 26, x2: xc + u / 2 + 26, "stroke-width": 3, style: "stroke:var(--fg)" }, g);
      var labs = (b.labels || []).map(function (t) { var e = mk("div", "k-tick-l k-lining", hd.el, t); e.style.fontSize = "40px"; e.style.transform = "translate(0,-50%)"; e.setAttribute("data-words", "0"); return e; });
      return { e1: e1, e2: e2, labs: labs, from: b.from, to: b.to };
    });
    var breaks = (o.breaks || []).map(function (h, i) {
      S["k" + i] = 0;
      return { el: sv("path", { fill: "none", "stroke-width": 3.5, style: "stroke:var(--fg)" }, g), mask: sv("rect", { x: xc - 10, width: 20, height: 26, style: "fill:var(--bg)" }, g), h: h };
    });
    /* tick arrivals: each zero lands on the line as a short red tick, one by one from the bottom up (r.arrive) */
    var arrivals = (o.arrivals || []).map(function (a, i) {
      S["a" + i] = 0;
      var hs = (a.heights || a).slice().sort(function (p, q) { return p - q; }), tw2 = a.w || 26;
      return { full: sv("path", { fill: "none", "stroke-width": a.width || 4, style: "stroke:var(--redc)" }, g),
               last: sv("line", { x1: xc - tw2 / 2, x2: xc + tw2 / 2, "stroke-width": a.width || 4, style: "stroke:var(--redc)", opacity: 0 }, g),
               hs: hs, w: tw2, drop: a.drop == null ? 36 : a.drop, tau: a.tau || 10 };
    });
    var dots = (o.zeros || []).map(function (z) { return { el: sv("circle", { cx: xc, r: dr, style: "fill:var(--redc)", opacity: 0 }, g), h: z }; });
    hd.dots = dots.map(function (d) { return d.el; });
    /* ticks: a pool of reusable labels, filled from the view each frame */
    var pool = [], NP = 16, tickMode = o.ticks || "auto";
    var RU = o.rules ? Object.assign({ x0: 60, x1: 1860, opacity: 0.14, width: 1, numerals: true }, o.rules === true ? {} : o.rules) : null;
    var rg = RU ? sv("g", {}) : null; if (rg) s.insertBefore(rg, g);
    hd.rulesG = rg;
    S.tk = 0;
    for (var q = 0; q < NP; q++) {
      var te = mk("div", "k-tick-l k-lining", hd.el, ""); te.style.fontSize = (o.tickSize || 40) + "px"; te.style.transform = "translate(-100%,-50%)"; te.style.opacity = "0"; te.setAttribute("data-words", "0");
      var tm = sv("line", { x1: xc - u / 2 - 12, x2: xc - u / 2, "stroke-width": 3, style: "stroke:var(--fg2)", opacity: 0 }, g);
      pool.push({ e: te, m: tm, r: RU ? sv("line", { x1: RU.x0, x2: RU.x1, "stroke-width": RU.width, "shape-rendering": "crispEdges", style: "stroke:var(--fg)", opacity: 0 }, rg) : null });
    }
    var marks = [];
    function sup(k) { return "10<sup>" + k + "</sup>"; }
    function tickList() {
      var lo = S.lo, span = Math.exp(S.ls), hi = lo + span, out = [];
      if (Array.isArray(tickMode)) { tickMode.forEach(function (v) { out.push({ v: v, t: String(v) }); }); return out; }
      if (tickMode === "none") return out;
      if (hi < 1e4) {
        var steps = [10, 50, 100, 250, 500, 1000, 2000], st = steps[steps.length - 1];
        for (var i = 0; i < steps.length; i++) if (span / steps[i] <= 7) { st = steps[i]; break; }
        for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9 && out.length < NP; v += st) out.push({ v: v, t: String(v) });
      } else {
        for (var k = 3; k <= 13; k++) out.push({ v: Math.pow(10, k), t: sup(k), pow: true });
      }
      return out;
    }
    function render() {
      var span = Math.exp(S.ls), yTopClip = clip[0], yBotClip = clip[1];
      function cy(h) { return yB - (h - S.lo) / span * (yB - yT); }
      function cl(y) { return Math.max(yTopClip - 50, Math.min(yBotClip + 50, y)); }
      lits.forEach(function (b, i) {
        var y1 = cl(cy(b.to)), y2 = cl(cy(b.from));
        b.el.setAttribute("y", f1(y1)); b.el.setAttribute("height", f1(Math.max(0, y2 - y1))); b.el.setAttribute("opacity", b.op * S["l" + i]);
      });
      arrivals.forEach(function (a, i) {
        /* a landed tick keeps its full length while it has room (gap to its neighbours >= half its length) and settles into the 3 px
           line where the zeros crowd; the newest arrivals (about a.tau of them) stay long, a bright head climbing the line */
        var c = S["a" + i] * a.hs.length, nf = Math.min(Math.floor(c + 1e-9), a.hs.length), d = "", lastY = -1e9, hs = a.hs, tau = a.tau, hf = 1 - Math.pow(S["a" + i], 12);   /* the head settles as the last ticks land */
        for (var j = 0; j < nf; j++) {
          var y = cy(hs[j]); if (y < yTopClip - 4 || y > yBotClip + 4) continue;
          var gp = Math.min(j > 0 ? Math.abs(cy(hs[j - 1]) - y) : 1e9, j + 1 < hs.length ? Math.abs(y - cy(hs[j + 1])) : 1e9);
          var len = Math.max(lw, Math.min(a.w, gp * 2), lw + (a.w - lw) * Math.exp(-(c - 1 - j) / tau) * hf);
          var yy = f1(y); if (yy === lastY && len <= lw + 0.5) continue; lastY = yy;   /* crowded settled ticks share a row */
          d += "M" + f1(xc - len / 2) + " " + yy + "H" + f1(xc + len / 2);
        }
        a.full.setAttribute("d", d || "M0 0");
        a.full.setAttribute("opacity", nf > 0 ? 1 : 0);
        if (nf < a.hs.length && c - nf > 1e-6) {
          var fr = c - nf, yl = cy(a.hs[nf]) - (1 - fr) * a.drop;
          a.last.setAttribute("y1", f1(yl)); a.last.setAttribute("y2", f1(yl)); a.last.setAttribute("opacity", fr.toFixed(3));
        } else a.last.setAttribute("opacity", 0);
      });
      pieces.forEach(function (p, i) {
        var a = cy(p.from), top = p.to === Infinity ? -1e9 : cy(p.to), pr = S["p" + i];
        var b = a + (top - a) * pr;
        p.el.setAttribute("y1", f1(cl(a))); p.el.setAttribute("y2", f1(cl(b)));
        p.el.setAttribute("opacity", pr > 0.001 ? 1 : 0);
      });
      fills.forEach(function (f, i) {
        var pr = S["f" + i], topH = f.log ? f.from * Math.pow(f.to / f.from, pr) : f.from + (f.to - f.from) * pr;
        var y1 = cl(cy(topH)), y2 = cl(cy(f.from));
        f.el.setAttribute("y", f1(y1)); f.el.setAttribute("height", f1(Math.max(0, y2 - y1)));
        f.el.setAttribute("opacity", pr > 0.001 ? 1 : 0);
      });
      bands.forEach(function (b, i) {
        var y1 = cy(b.to), y2 = cy(b.from), op = S["b" + i];
        [b.e1, b.e2].forEach(function (e, j) { var yy = j ? y2 : y1; e.setAttribute("y1", f1(yy)); e.setAttribute("y2", f1(yy)); e.setAttribute("opacity", op); });
        b.labs.forEach(function (e, j) { e.style.left = f1(xc + u / 2 + 40) + "px"; e.style.top = f1(j ? y1 : y2) + "px"; e.style.opacity = String(op * (Math.abs(y2 - y1) > 30 ? 1 : 0)); });
      });
      breaks.forEach(function (k, i) {
        var y = cy(k.h), op = S["k" + i];
        k.el.setAttribute("d", "M" + (xc - 16) + " " + f1(y + 4) + " L" + (xc + 16) + " " + f1(y - 6) + " M" + (xc - 16) + " " + f1(y + 14) + " L" + (xc + 16) + " " + f1(y + 4));
        k.el.setAttribute("opacity", op); k.mask.setAttribute("y", f1(y - 4)); k.mask.setAttribute("opacity", op);
      });
      dots.forEach(function (d) { d.el.setAttribute("cy", f1(cy(d.h))); });
      var tk = tickList();
      pool.forEach(function (p, i) {
        var it = tk[i];
        if (!it) { p.e.style.opacity = "0"; p.m.setAttribute("opacity", 0); if (p.r) p.r.setAttribute("opacity", 0); return; }
        var y = cy(it.v), f = (it.v - S.lo) / span, op = S.tk;
        if (y < yT - 30 || y > yB + 30) op = 0;
        if (it.pow && f < 0.12) op *= Math.max(0, (f - 0.04) / 0.08);      /* powers crowding the foot fade out as the view widens */
        if (p.e.innerHTML !== it.t) p.e.innerHTML = it.t;
        p.e.style.left = f1(xc - u / 2 - 22) + "px"; p.e.style.top = f1(y) + "px"; p.e.style.opacity = String(RU && RU.numerals === false ? 0 : op);
        p.m.setAttribute("y1", f1(y)); p.m.setAttribute("y2", f1(y)); p.m.setAttribute("opacity", op);
        if (p.r) { p.r.setAttribute("y1", f1(y)); p.r.setAttribute("y2", f1(y)); p.r.setAttribute("opacity", (op * RU.opacity).toFixed(4)); }
      });
      marks.forEach(function (m) { m.hd.el.style.top = f1(cy(m.h)) + "px"; });
    }
    hd.render = render;
    function tw(tl, t, key, a, b, dur, ease) { var from = {}, to = {}; from[key] = a; to[key] = b; drive(tl, t, S, from, to, dur, ease || "power1.inOut", render); return t + dur; }
    hd.view = function (tl, t, v, q) {
      q = q || {};
      var a = hd.cur, b = { lo: v.lo == null ? a.lo : v.lo, hi: v.hi == null ? (v.lo == null ? a.hi : v.lo + (a.hi - a.lo)) : v.hi };
      var dur = q.dur == null ? 3 : q.dur;
      drive(tl, t, S, { lo: a.lo, ls: Math.log(a.hi - a.lo) }, { lo: b.lo, ls: Math.log(b.hi - b.lo) }, dur, q.ease || "power2.inOut", render);
      hd.cur = b; return t + dur;
    };
    hd.frame = function (tl, t, q) {
      q = q || {};
      if (strip) ft(tl, gs, { opacity: 0 }, { opacity: 1, duration: q.dur || 0.8, ease: "power1.out" }, t);
      return tw(tl, t + 0.2, "tk", 0, 1, 0.6, "power1.out");
    };
    hd.ticksOut = function (tl, t) { return tw(tl, t, "tk", 1, 0, 0.5); };
    hd.rise = function (tl, t, i, q) { q = q || {}; return tw(tl, t, "p" + (i || 0), 0, 1, q.dur || 1.0, q.ease); };
    hd.fill = function (tl, t, i, q) { q = q || {}; return tw(tl, t, "f" + (i || 0), 0, 1, q.dur || 3, q.ease || "none"); };
    hd.bandIn = function (tl, t, i, q) { return tw(tl, t, "b" + (i || 0), 0, 1, (q && q.dur) || 0.6, "power1.out"); };
    hd.breakIn = function (tl, t, i, q) { return tw(tl, t, "k" + (i || 0), 0, 1, (q && q.dur) || 0.4, "power1.out"); };
    hd.breakOut = function (tl, t, i, q) { return tw(tl, t, "k" + (i || 0), 1, 0, (q && q.dur) || 0.4, "power1.in"); };   /* the break closes */
    hd.litIn = function (tl, t, i, q) { return tw(tl, t, "l" + (i || 0), 0, 1, (q && q.dur) || 0.8, "power1.out"); };
    hd.litOut = function (tl, t, i, q) { return tw(tl, t, "l" + (i || 0), 1, 0, (q && q.dur) || 0.6, "power1.in"); };
    /* r.arrive(tl,t,i,{dur:4, accel:2}) arrival set i lands tick by tick from the bottom up, faster and faster (accel = the power of the
       ease: 1 steady, 2 accelerating, 3 sharper). Whole ticks only once landed; the landing tick drops `drop` px and fades in. Never a count. */
    hd.arrive = function (tl, t, i, q) {
      q = q || {}; var ac = q.accel == null ? 2 : q.accel, dur = q.dur || 4;
      return tw(tl, t, "a" + (i || 0), 0, 1, dur, ac === 1 ? "none" : "power" + (ac - 1) + ".in");
    };
    hd.arriveSet = function (tl, t, i) { return tw(tl, t, "a" + (i || 0), 0, 1, 0.001, "none"); };   /* all landed, instantly (a reopened plate) */
    hd.dotsIn = function (tl, t, q) {
      q = q || {}; var list = hd.dots.slice(q.from || 0, q.to == null ? hd.dots.length : q.to), stg = q.stagger == null ? 0.12 : q.stagger;
      list.forEach(function (c, i) { ft(tl, c, { opacity: 0, attr: { r: 0 } }, { opacity: 1, attr: { r: dr }, duration: 0.3, ease: "back.out(2)" }, t + i * stg); });
      return t + Math.max(0, list.length - 1) * stg + 0.3;
    };
    hd.dotsGrow = function (tl, t, px2, q) { ft(tl, hd.dots, { attr: { r: dr } }, { attr: { r: px2 / 2 }, duration: (q && q.dur) || 0.4, ease: "power2.out" }, t); dr = px2 / 2; return t + ((q && q.dur) || 0.4); };
    hd.edge = function (tl, t) { ft(tl, hd.e1, { attr: { "stroke-width": 3 } }, { attr: { "stroke-width": 5 }, duration: 0.6, ease: "power2.out" }, t); hd.e1.style.stroke = "var(--fg)"; return t + 0.6; };
    hd.mark = function (h, html, q) {
      q = q || {};
      var m = K.num(hd, { x: xc + (q.dx == null ? u / 2 + 30 : q.dx), y: 0, text: html, html: true, size: q.size || 48, align: q.align || "left", valign: "middle", color: q.color });
      m.el.classList.add("k-lining");
      marks.push({ hd: m, h: h }); render(); return m;
    };
    render();
    return hd;
  };

  /* K.plane(parent,{x0 (px of real part 0), y (px of the real axis, 760), unit:120, re0:-1.5, re1:3.5, top:140})
     the plane of inputs at true scale (ch08 beats 9-11): ticks 0, ½, 1, 2 (no words); engraved hatching right of real part 1
     ("the sum works"), a ruled ink edge at 1, a light stipple left of 1 ("extended"). No strip, no trivial zeros.
       p.axisIn(tl,t) ; p.hatchIn(tl,t,{dur:1}) ; p.edgeIn(tl,t) ; p.stippleIn(tl,t,{dur:1}) ; p.X(re)
     Density rule 2 (the plane continues around every solo ribbon beat): K.plane(s,{x0:720, re0:-5.5, re1:9.5, top:60, y:1020}) puts
     hatch and stipple from x 60 to x 1860, y 60 to 1020; skip p.axisIn after ch08 beat 10. The texture is a fixed engraving, so it
     fills the plate at every ribbon height and zoom.
       p.dim(tl,t,{to:0.25, dur:0.6})  hatch and stipple together to 25 % (under a companion) ; p.undim(tl,t,{dur}) back to full ;
       p.dim(tl,t,{to:0}) the texture fades out (ch12 b14). The ink edge and the axis are not dimmed (p.edgeL / p.axis: fade them yourself). */
  K.plane = function (parent, o) {
    var u = o.unit || 120, x0 = o.x0, y = o.y == null ? 760 : o.y, re0 = o.re0 == null ? -1.5 : o.re0, re1 = o.re1 == null ? 3.5 : o.re1, top = o.top == null ? 140 : o.top;
    var X = function (re) { return x0 + re * u; };
    var hd = obj(parent, "k-plane", { show: true, id: o.id }); hd.X = X;
    hd.tex = obj(hd, "k-plane-tex", { show: true });
    hd.hatch = K.region(hd.tex, { x: X(1), y: top, w: X(re1) - X(1), h: y - top, kind: "hatch", gap: 9, width: 1.2, color: "fg" });
    hd.stipple = K.region(hd.tex, { x: X(re0), y: top, w: X(1) - X(re0), h: y - top, kind: "stipple", gap: 12, width: 1.1, color: "fg3" });
    var texOp = 1;
    hd.dim = function (tl, t, q) { q = q || {}; var to = q.to == null ? 0.25 : q.to, d = q.dur == null ? 0.6 : q.dur; ft(tl, hd.tex.el, { opacity: texOp }, { opacity: to, duration: Math.max(d, 0.001), ease: q.ease || "power1.inOut" }, t); texOp = to; return t + d; };
    hd.undim = function (tl, t, q) { return hd.dim(tl, t, Object.assign({}, q || {}, { to: 1 })); };
    hd.edgeL = K.line(hd, { x1: X(1), y1: y, x2: X(1), y2: top, width: 4 });
    hd.axis = K.axes(hd, { x: X(re0), y: y - 10, w: X(re1) - X(re0), h: 10, x0: re0, x1: re1, y0: 0, y1: 1, frame: "x", xticks: [0, 0.5, 1, 2],
      xlabels: ["0", '<span class="k-math">½</span>', "1", "2"] });
    hd.axisIn = function (tl, t) { return hd.axis.draw(tl, t); };
    hd.hatchIn = function (tl, t, q) { return hd.hatch["in"](tl, t, Object.assign({ from: "left", dur: 1.0 }, q || {})); };
    hd.stippleIn = function (tl, t, q) { hd.stipple.el.style.opacity = "0"; ft(tl, hd.stipple.el, { opacity: 0 }, { opacity: 1, duration: (q && q.dur) || 1.0, ease: "power1.inOut" }, t); return t + ((q && q.dur) || 1.0); };
    hd.edgeIn = function (tl, t, q) { return hd.edgeL["in"](tl, t, q); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* K.slope(parent,{x,y (origin, lower left),w:800,h:600, lines:[{beta:0.5,color:'fg'},{beta:0.8,color:'fg2'}]})  slope-½ in INK (Revision 2: no slope is red)
     log-log chart with equal scales and no words (ch09): a wave of size x^beta is a straight line of slope beta.
     s.axesIn(tl,t) ; s.draw(tl,t,i,{dur:1}) draws line i from the origin ; s.to(tl,t,i,beta,{dur}) turns it to a new slope ;
     s.out(tl,t,i) ; lines leave through the top of the chart (clipped). Data: d_slopes. */
  /* grid (density K1, default off): grid:true = hairlines at every decade on both axes (equal scales, `decade` px per factor of ten,
     default 200: 4 decades across an 800 px chart, 3 up a 600 px one) at 0.14 and at 2..9 within each decade at 0.06, in --fg, behind the
     lines; it fades in with s.axesIn. grid:{decade:200, opacity:0.14, minor:0.06, width:1}; minor:0 for decades only. No labels. */
  K.slope = function (parent, o) {
    var w = o.w || 800, h = o.h || 600, hd = obj(parent, "k-slope", { x: o.x, y: o.y - h, w: w, h: h, show: true, id: o.id }), s = svgIn(hd.el, w, h);
    var SG = o.grid ? Object.assign({ decade: 200, opacity: 0.14, minor: 0.06, width: 1 }, o.grid === true ? {} : o.grid) : null;
    if (SG) {
      hd.gridG = sv("g", {}, s); hd.gridG.style.opacity = "0";
      var gdl = function (d, op) { sv("path", { d: d, fill: "none", "stroke-width": SG.width, "shape-rendering": "crispEdges", style: "stroke:var(--fg);stroke-opacity:" + op }, hd.gridG); };
      for (var gm = 0; gm * SG.decade <= Math.max(w, h) + 0.5; gm++) for (var gk = 1; gk <= 9; gk++) {
        if (gk > 1 && !(SG.minor > 0)) continue;
        var gp = (gm + Math.log10(gk)) * SG.decade, gop = gk === 1 ? SG.opacity : SG.minor;
        if (gp < 0.5) continue;                                     /* the axes themselves */
        if (gp <= w + 0.5) gdl("M" + f1(gp) + " 0 V" + h, gop);
        if (gp <= h + 0.5) gdl("M0 " + f1(h - gp) + " H" + w, gop);
      }
    }
    hd.axes = [drawable(sv("path", { d: "M0 0 V" + h + " H" + w, fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, s))];
    var cl = sv("clipPath", { id: "kc" + (++UID) }, s); sv("rect", { x: -4, y: 0, width: w + 4, height: h + 4 }, cl);
    var Lmax = Math.hypot(w, h) * 1.05;
    hd.lines = (o.lines || []).map(function (ln) {
      if (ln.color === "red") useRed("K.slope");
      var outer = sv("g", { "clip-path": "url(#" + cl.id + ")" }, s), g = sv("g", {}, outer);
      var p = drawable(sv("path", { d: "M0 " + h + " H" + f1(Lmax), fill: "none", "stroke-width": ln.width || 4, "stroke-linecap": "round", style: "stroke:" + col(ln.color, "K.slope") }, g));
      gsap.set(g, { rotation: -Math.atan(ln.beta) * 180 / Math.PI, svgOrigin: "0 " + h });
      return { g: g, p: p, beta: ln.beta };
    });
    hd.axesIn = function (tl, t) { if (hd.gridG) K.fadeIn(tl, t + 0.3, hd.gridG, { dur: 0.6 }); return K.draw(tl, t, hd.axes, { dur: 0.8 }); };
    hd.draw = function (tl, t, i, q) { return K.draw(tl, t, hd.lines[i].p, Object.assign({ dur: 1.0, ease: "power1.inOut" }, q || {})); };
    hd.to = function (tl, t, i, beta, q) {
      q = q || {}; var L = hd.lines[i], a = -Math.atan(L.beta) * 180 / Math.PI, b = -Math.atan(beta) * 180 / Math.PI;
      ft(tl, L.g, { rotation: a, svgOrigin: "0 " + h }, { rotation: b, svgOrigin: "0 " + h, duration: q.dur || 1.2, ease: q.ease || "power2.inOut" }, t);
      L.beta = beta; return t + (q.dur || 1.2);
    };
    hd.lineOut = function (tl, t, i, q) { return K.fadeOut(tl, t, hd.lines[i].p, q); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* K.brokenAxis(parent,{x,y,segs:[{lo:1,hi:19,w:1100},{lo:315.5,hi:316.6,w:300}],gap:120,ticks:[[0,1],[0,7],[0,13],[0,19],[1,316]],size:32})
     a log10 axis in pieces with a break mark between them. a.X(seg,e) px of 10^e ; a.draw(tl,t) ;
     a.region(seg,e1,e2,{label:'somewhere here',kind:'hatch'}) -> a hatched bracket for a range that is never a point (AUD 7) */
  K.brokenAxis = function (parent, o) {
    var segs = o.segs, gap = o.gap || 120, x = 0, starts = [];
    segs.forEach(function (sg, i) { starts.push(x); x += sg.w + (i < segs.length - 1 ? gap : 0); });
    var W = x, hd = obj(parent, "k-baxis", { x: o.x, y: o.y, w: W, h: 2, show: true, id: o.id }), s = svgIn(hd.el, W, 2);
    hd.X = function (k, e) { var sg = segs[k]; return starts[k] + (e - sg.lo) / (sg.hi - sg.lo) * sg.w; };
    hd.parts = [];
    segs.forEach(function (sg, i) {
      hd.parts.push(drawable(sv("path", { d: "M" + starts[i] + " 0 H" + (starts[i] + sg.w), "stroke-width": 2.2, style: "stroke:var(--fg)" }, s)));
      if (i < segs.length - 1) { var bx = starts[i] + sg.w + gap / 2; hd.parts.push(drawable(sv("path", { d: "M" + (bx - 22) + " 14 L" + (bx - 8) + " -14 M" + (bx + 8) + " 14 L" + (bx + 22) + " -14", fill: "none", "stroke-width": 2.2, style: "stroke:var(--fg)" }, s))); }
    });
    hd.labels = [];
    (o.ticks || []).forEach(function (tk) {
      var X = hd.X(tk[0], tk[1]); hd.parts.push(drawable(sv("path", { d: "M" + f1(X) + " 0 v12", "stroke-width": 1.6, style: "stroke:var(--fg)" }, s)));
      var e = mk("div", "k-tick-l", hd.el); e.innerHTML = tk[2] || K.fmt.pow10(tk[1]); e.style.fontSize = (o.size || 32) + "px"; px(e, { left: X, top: 22 }); e.style.transform = "translateX(-50%)"; e.style.opacity = "0"; e.setAttribute("data-words", "0"); hd.labels.push(e);
    });
    hd.draw = function (tl, t, q) { K.draw(tl, t, hd.parts, { dur: (q && q.dur) || 1.0 }); K.fadeIn(tl, t + 0.6, hd.labels, { dur: 0.5, stagger: 0.05 }); return t + 1.1; };
    hd.region = function (k, e1, e2, q) {
      q = q || {}; var x1 = hd.X(k, e1), x2 = hd.X(k, e2), hh = q.h || 70;
      var r = K.region(hd, { x: x1, y: -hh - 6, w: x2 - x1, h: hh, kind: q.kind || "hatch", color: q.color || "fg2" });
      if (q.label) r.lab = K.label(hd, { x: (x1 + x2) / 2, y: -hh - 22, text: q.label, align: "center", valign: "bottom", italic: true, size: 36, color: q.color || "fg2" });
      var inner = r["in"];
      r["in"] = function (tl, t, qq) { var e = inner(tl, t, qq); if (r.lab) r.lab["in"](tl, t + 0.4); return e; };
      return r;
    };
    return hd;
  };

  /* K.share(parent,{x,y,size:300}) : a square whose AREA is the leftover's variation (a share of variation, not of size).
     sq.remove(tl,t,share,{dur}) : an L-shaped strip of that much area falls away from the right and bottom edges.
     Call with the running total (0.171, then 0.457) in time order. */
  K.share = function (parent, o) {
    var S = o.size || 300, hd = obj(parent, "k-share", { x: o.x, y: o.y, w: S, h: S, id: o.id }), s = svgIn(hd.el, S, S + 260);
    hd.kept = sv("rect", { x: 0, y: 0, width: S, height: S, style: "fill:var(--fg)" }, s);
    sv("rect", { x: 0, y: 0, width: S, height: S, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 6", style: "stroke:var(--fg2)" }, s);
    hd.cur = 0;
    hd.remove = function (tl, t, share, q) {
      q = q || {};
      var a = Math.sqrt(1 - hd.cur) * S, b = Math.sqrt(1 - share) * S, dur = q.dur || 1.1;
      var strip = sv("path", { d: "M" + f1(b) + " 0 H" + f1(a) + " V" + f1(a) + " H0 V" + f1(b) + " H" + f1(b) + " Z", style: "fill:var(--fg)", opacity: 0 }, s);
      tl.set(strip, { opacity: 1 }, t);
      ft(tl, hd.kept, { attr: { width: a, height: a } }, { attr: { width: b, height: b }, duration: 0.01, ease: "none" }, t);
      ft(tl, strip, { y: 0, rotation: 0, opacity: 1 }, { y: 180, rotation: 4, opacity: 0, duration: dur, ease: "power2.in", svgOrigin: f1(S / 2) + " " + f1(S / 2) }, t + 0.05);
      hd.cur = share;
      return t + dur;
    };
    hd["in"] = function (tl, t, q) { return K.fadeIn(tl, t, hd.el, q); };
    return hd;
  };

  /* hatching, engraved style. K.region(parent,{x,y,w,h,kind:'hatch'|'cross'|'stipple',angle:45,gap:7,width:1.2,color})
     r.in(tl,t,{from:'left',dur}) sweeps the region in. Hatching means 'where the sum works'; stipple 'the function, extended' (8d). */
  K.pattern = function (svg, o) {
    o = o || {};
    var id = "kp" + (++UID), kind = o.kind || "hatch", g = o.gap || 7, defs = sv("defs", {}, svg), c = col(o.color, "K.pattern");
    var p = sv("pattern", { id: id, patternUnits: "userSpaceOnUse", width: g, height: g, patternTransform: "rotate(" + (o.angle == null ? 45 : o.angle) + ")" }, defs);
    if (kind === "stipple") { p.setAttribute("patternTransform", ""); sv("circle", { cx: g / 4, cy: g / 4, r: o.width || 1.15, style: "fill:" + c }, p); sv("circle", { cx: g * 3 / 4, cy: g * 3 / 4, r: o.width || 1.15, style: "fill:" + c }, p); }
    else { sv("line", { x1: 0, y1: 0, x2: 0, y2: g, "stroke-width": o.width || 1.2, style: "stroke:" + c }, p); if (kind === "cross") sv("line", { x1: 0, y1: 0, x2: g, y2: 0, "stroke-width": o.width || 1.2, style: "stroke:" + c }, p); }
    return "url(#" + id + ")";
  };
  K.region = function (parent, o) {
    var hd = obj(parent, "k-region", { x: o.x, y: o.y, w: o.w, h: o.h, id: o.id }), s = svgIn(hd.el, o.w, o.h);
    var fill = K.pattern(s, o);
    if (o.d) sv("path", { d: o.d, fill: fill }, s); else sv("rect", { x: 0, y: 0, width: o.w, height: o.h, fill: fill }, s);
    hd["in"] = function (tl, t, q) { q = q || {}; hd.el.style.opacity = "1"; return K.wipeIn(tl, t, hd.el, { from: q.from || "left", dur: q.dur || 1.2, ease: q.ease || "power1.inOut" }); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* =====================================================================
     6b. STORYBOARD PARTS: the scan plate and the turning axis, the staircase pull-back, the exact shear, the walls plate,
         typeset mathematics. Names follow the storyboard (02_storyboard/V2_storyboard.md, Part 5.2).
     ===================================================================== */

  /* K.scanPlate(parent,{data:K.data('d_scanA'), x:160, y:140 (top of the amplitude area), w:1600, h:360, amax:0.16, hang:false,
                         labels:true, ticks:[5,10,...,45], tickLabels:true})
     storyboard 1.3 "Scan plate": pitch 5 to 45 across x 160 to 1760; amplitude up to 0.16 over 360 px; filled 14 % ink under a 3 px ink line;
     hump labels in ink 36 px above each peak (the measured 14.12 ... 43.35); the 13.43 side lobe unlabelled. Static (the print).
     hang:true draws it hanging down from a top baseline (only for turnOnto with side 'left').
       p.in(tl,t,{dur:1.2}) wipes in left to right ; p.labelsIn(tl,t) ; p.X(g) ; p.Ya(a)
       p.lift(tl,t,i,{dy:40,size:64}) the hump i label lifts and enlarges (ch07 beat 2: whole hump group lifts 40 px)
       p.extend(tl,t,{to:1900}) the pitch axis runs on past 45 as a faint dotted line, no data (ch06 beat 23)
       p.turnOnto(tl,t,ribbon,{dur:2, gap:24}) THE TURNING AXIS (ch08 beat 17): a quarter turn so the pitch axis lies along the ribbon's height
                axis, pitch g at the ribbon's height g (to the pixel, in the ribbon's current view), humps pointing at the red line.
                The plate must sit to the RIGHT of the ribbon (side 'right', default) or be built with hang:true for side 'left'.
                Its own numerals fade first: the storyboard puts '14.12  14.1347' beside each red dot (build those with K.num). */
  K.scanPlate = function (parent, o) {
    var D = o.data, w = o.w || 1600, h = o.h || 360, amax = o.amax || 0.16, hang = !!o.hang, g0 = D.g0, g1 = D.g1;
    var hd = obj(parent, "k-scanplate", { x: o.x == null ? 160 : o.x, y: o.y == null ? 140 : o.y, w: w, h: h, id: o.id });
    var s = (hd.svg = svgIn(hd.el, w, h));
    hd.X = function (g) { return (g - g0) / (g1 - g0) * w; };
    hd.Ya = function (a) { return hang ? a / amax * h : h - a / amax * h; };
    var base = hang ? 0 : h, pts = [];
    for (var k = 0; k < D.amp.length; k++) pts.push((k ? "L" : "M") + f1(hd.X(g0 + k * D.dg)) + " " + f1(hd.Ya(Math.min(D.amp[k], amax))));
    hd.body = sv("g", {}, s);
    sv("path", { d: pts.join(" ") + " L" + w + " " + base + " L0 " + base + " Z", style: "fill:var(--fg);opacity:.14" }, hd.body);
    sv("path", { d: pts.join(" "), fill: "none", "stroke-width": 3, "stroke-linejoin": "round", style: "stroke:var(--fg)" }, hd.body);
    sv("path", { d: "M0 " + base + " H" + w, "stroke-width": 2.2, style: "stroke:var(--fg)" }, hd.body);
    hd.ticks = sv("g", {}, s); hd.tickLabels = [];
    (o.ticks || [5, 10, 15, 20, 25, 30, 35, 40, 45]).forEach(function (g) {
      var X = hd.X(g); sv("path", { d: "M" + f1(X) + " " + base + " v" + (hang ? -12 : 12), "stroke-width": 1.6, style: "stroke:var(--fg)" }, hd.ticks);
      if (o.tickLabels !== false) { var e = mk("div", "k-tick-l", hd.el, String(g)); e.style.fontSize = "32px"; px(e, { left: X, top: hang ? -52 : h + 18 }); e.style.transform = "translateX(-50%)"; e.style.opacity = "0"; e.setAttribute("data-words", "0"); hd.tickLabels.push(e); }
    });
    hd.humps = (D.humps || []).map(function (hp) {
      var lab = K.num(hd, { x: hd.X(hp.g), y: hang ? hd.Ya(hp.a) + 14 : hd.Ya(hp.a) - 14, text: hp.g.toFixed(2), size: o.humpSize || 36, align: "center", valign: hang ? "top" : "bottom" });
      lab.el.style.opacity = "0"; return lab;
    });
    hd.dots = sv("path", { d: "M" + w + " " + base + " H" + (w + 400), "stroke-width": 2.2, "stroke-dasharray": "2 9", "stroke-linecap": "round", style: "stroke:var(--fg2)", opacity: 0 }, s);
    /* the plate wipes in (its svg only, so tick labels below the baseline are not clipped); the labels fade */
    hd["in"] = function (tl, t, q) { q = q || {}; hd.el.style.opacity = "1"; K.wipeIn(tl, t, hd.svg, { dur: q.dur || 1.2, ease: "power1.inOut", bounds: "box" }); tl.set(hd.svg, { clipPath: "none" }, t + (q.dur || 1.2)); K.fadeIn(tl, t + 0.3, hd.tickLabels, { dur: 0.5 }); return t + (q.dur || 1.2); };
    hd.labelsIn = function (tl, t, q) { return K.fadeIn(tl, t, hd.humps.map(function (x) { return x.el; }), Object.assign({ dur: 0.4, stagger: 0.12 }, q || {})); };
    hd.lift = function (tl, t, i, q) {
      q = q || {}; var lab = hd.humps[i], dy = q.dy == null ? 40 : q.dy, sc = (q.size || 64) / (o.humpSize || 36);
      ft(tl, lab.el, { y: 0, scale: 1 }, { y: -dy, scale: sc, transformOrigin: "50% 100%", duration: q.dur || 0.6, ease: "power2.out" }, t);
      return t + (q.dur || 0.6);
    };
    hd.extend = function (tl, t, q) { ft(tl, hd.dots, { opacity: 0 }, { opacity: 1, duration: (q && q.dur) || 1.0, ease: "power1.out" }, t); return t + ((q && q.dur) || 1.0); };
    hd.turnOnto = function (tl, t, rb, q) {
      q = q || {};
      var dur = q.dur || 2, gapPx = q.gap == null ? 24 : q.gap, side = hang ? "left" : (q.side || "right");
      var pxUnit = Math.abs(rb.yOf(g0 + 1) - rb.yOf(g0)), sc = pxUnit * (g1 - g0) / w;   /* plate px per pitch -> ribbon px per unit */
      var peak = 0; (D.humps || []).forEach(function (hp) { peak = Math.max(peak, hp.a); });
      var reach = peak / amax * h * sc;                                                    /* tallest hump, after scaling */
      var line = rb.X(0.5), Ox = side === "right" ? line + gapPx + reach : line - gapPx - reach, Oy = rb.yOf(g0);
      var ox = 0, oy = base;                                                               /* the pivot: pitch g0 on the baseline */
      K.fadeOut(tl, t, hd.humps.map(function (x) { return x.el; }).concat(hd.tickLabels), { dur: 0.3 });
      /* keep the turned plate inside the ribbon's rows (q.clip, default 120..850): clip the pitch range in the plate's own frame */
      var rows = q.clip || [120, 850], gHi = g0 + (Oy - rows[0]) / pxUnit, gLo = g0 + (Oy - rows[1]) / pxUnit;
      var cL = Math.max(0, hd.X(Math.max(g0, gLo))), cR = Math.max(0, w - hd.X(Math.min(g1, gHi)));
      tl.set(hd.el, { clipPath: "inset(-80px 0px -80px 0px)" }, t);
      ft(tl, hd.el, { clipPath: "inset(-80px 0px -80px 0px)" }, { clipPath: "inset(-80px " + f1(cR) + "px -80px " + f1(cL) + "px)", duration: dur, ease: q.ease || "power2.inOut" }, t);
      ft(tl, hd.el, { x: 0, y: 0, rotation: 0, scale: 1 }, { x: Ox - (hd.x + ox), y: Oy - (hd.y + oy), rotation: -90, scale: sc,
        transformOrigin: ox + "px " + oy + "px", duration: dur, ease: q.ease || "power2.inOut" }, t);
      return t + dur;
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* K.stairZoom(parent,{x,y (lower left),w:1600,h:600, data:K.data('d_staircase'), key:'pi'|'psi', li:false, X0:100, color, width:3, yHead:1.08})
     the staircase pull-back (ch03 beat 5, ch05 beat 5): true steps at every zoom. The view shows x from 0 to Xv; each frame draws the finest
     precomputed zoom that covers Xv (per-column values at 1,600 edges) so steps blur into a curve only when they are finer than a pixel.
     The height scale follows the staircase (top = value at Xv x yHead).
       z.in(tl,t,{dur}) ; z.zoom(tl,t,X1,{dur:8, ease:'power1.inOut'}) exponential in Xv ; z.liIn(tl,t,{dur:1.2}) the grey li curve in one stroke
       z.X(x), z.Y(v) in the current view (for overlays placed after the zoom) */
  K.stairZoom = function (parent, o) {
    var D = o.data, key = o.key || "pi", w = o.w || 1600, h = o.h || 600, sc = D.scales;
    var hd = obj(parent, "k-stairzoom", { x: o.x, y: o.y - h, w: w, h: h, show: true, id: o.id }), s = svgIn(hd.el, w, h);
    var S = { lx: Math.log(o.X0 || sc[0].X), li: 0 }, yHead = o.yHead || 1.08;
    var path = sv("path", { fill: "none", "stroke-width": o.width || 5, "stroke-linejoin": "miter", style: "stroke:" + col(o.color, "K.stairZoom") }, s);
    var lip = o.li ? sv("path", { fill: "none", "stroke-width": 5, "stroke-linecap": "round", style: "stroke:var(--fg2)" }, s) : null;
    if (lip) drawable(lip);
    function pickScale(Xv) { for (var i = 0; i < sc.length; i++) if (sc[i].X >= Xv * 0.999) return sc[i]; return sc[sc.length - 1]; }
    function valAt(scl, x) { var arr = scl[key], i = Math.min(arr.length - 1, Math.max(0, Math.floor(x / scl.X * scl.cols))); return arr[i]; }
    function render() {
      var Xv = Math.exp(S.lx), scl = pickScale(Xv), arr = scl[key], n = Math.min(arr.length - 1, Math.ceil(Xv / scl.X * scl.cols));
      var top = valAt(scl, Xv) * yHead || 1, kx = w / Xv, ky = h / top, d = "M0 " + f1(h - arr[0] * ky), last = arr[0];
      for (var i = 1; i <= n; i++) {
        var xi = Math.min(w, i * scl.X / scl.cols * kx);
        if (arr[i] !== last || i === n) { d += " H" + f1(xi); if (arr[i] !== last) { d += " V" + f1(h - arr[i] * ky); last = arr[i]; } }
      }
      path.setAttribute("d", d);
      if (lip) {
        var la = scl.li, e = "", pen = false;
        for (var j = 0; j <= n; j += Math.max(1, Math.floor(n / 400))) { if (la[j] == null) continue; e += (pen ? " L" : "M") + f1(Math.min(w, j * scl.X / scl.cols * kx)) + " " + f1(h - la[j] * ky); pen = true; }
        lip.setAttribute("d", e);
      }
      hd.X = function (x) { return x * kx; }; hd.Y = function (v) { return h - v * ky; };
    }
    render();
    hd.render = render;
    hd["in"] = function (tl, t, q) { return K.wipeIn(tl, t, hd.el, Object.assign({ dur: 1.0 }, q || {})); };
    hd.zoom = function (tl, t, X1, q) {
      q = q || {}; var a = S.lx;
      drive(tl, t, S, { lx: a }, { lx: Math.log(X1) }, q.dur || 8, q.ease || "power1.inOut", render);
      S.lx = Math.log(X1); render(); S.lx = a; render();
      return t + (q.dur || 8);
    };
    hd.liIn = function (tl, t, q) { return lip ? K.draw(tl, t, lip, Object.assign({ dur: 1.2, ease: "power1.inOut" }, q || {})) : t; };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* K.shear(tl,t,target,ax,{dur:1.6, slope}) : the exact shear of ch05 beat 9. Applies y -> y - x (in data units of `ax`, a K.axes) to an
     SVG group or a part drawn in ax, so the diagonal y = x becomes the horizontal axis. Shear, not a fade. Returns the end time.
     After it, the band of d_leftoverA (a = 0) is the same picture at a taller vertical scale: K.band(...).rescale() takes it to J2. */
  K.shear = function (tl, t, target, ax, q) {
    q = q || {};
    var X0 = ax.X(0), k = (ax.Y(1) - ax.Y(0)) / (ax.X(1) - ax.X(0)) * (q.slope == null ? 1 : q.slope), S = { p: 0 };
    var el = elOf(target), svg = el.tagName && el.tagName.toLowerCase() === "g" ? el : el.querySelector("svg > g") || el.querySelector("svg");
    function render() { var m = -k * S.p; svg.setAttribute("transform", "matrix(1 " + m + " 0 1 0 " + f1(-m * X0) + ")"); }
    drive(tl, t, S, { p: 0 }, { p: 1 }, q.dur || 1.6, q.ease || "power2.inOut", render);
    return t + (q.dur || 1.6);
  };

  /* K.gapPlate(parent,{data:K.data('d_gap'), labels:[1,7,19], bracketW:1300}) : THE ONE-SIDED GAP PLATE (ch12 scene 12A, Revision 2).
     Fixed layout from d_gap.display: ink zero line at y 620; log x axis 10 .. 10^19 across x 220 .. 1100 (a tick at every power, labels at
     the powers in `labels`: 10, 10⁷, 10¹⁹; 10⁸ would touch 10⁷ at 32 px); vertical axis x 200, unticked, `× ln x / √x` grey 32 px at its top; 175 px per unit (2.742 at y 140).
     Built in the chapter's WORLD (the plate runs off to the right: the camera tracks along the bracket).
       g.axesIn(tl,t) ; g.curveIn(tl,t,{dur:1.4}) the continuous band 10..10^7 (exact column envelopes) ; g.dotsIn(tl,t) 10^8 .. 10^19, 0.1 s apart
       g.hatchIn(tl,t) light hatching over the region to 10^19 ; g.noteIn(tl,t) the axis note ; g.breakIn(tl,t) two strokes at x 1120
       g.bracketDraw(tl,t,{dur:3}) the grey bracket starts AT the break and draws right (track the camera with it), `somewhere here` under
       its middle ; g.bracketClose(tl,t) its right end ; g.dashOn(tl,t) the zero line runs on grey dashed to the plate's right end
       g.bigIn(tl,t) `1.4 × 10³¹⁶` under the bracket's right end ; g.X(x), g.Y(v), g.xEnd (px of the bracket's right end) */
  K.gapPlate = function (parent, o) {
    var D = o.data, P = D.display || {}, y0 = P.zero_y || 620, k = P.px_per_unit || 175, xa = 220, xb = 1100, xBr = P.break_x || 1120, bw = o.bracketW || 1300;
    var hd = obj(parent, "k-gapplate", { x: 0, y: 0, show: true, id: o.id }), W = xBr + bw + 400, s = svgIn(hd.el, W, 1080);
    hd.X = function (x) { return xa + (Math.log10(x) - 1) / 18 * (xb - xa); };
    hd.Y = function (v) { return y0 - k * v; };
    hd.xEnd = xBr + bw;
    hd.axis = [drawable(sv("path", { d: "M200 " + y0 + " H" + xb, fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, s)),
               drawable(sv("path", { d: "M200 " + (y0 + 20) + " V120", fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, s))];
    hd.tickLabs = [];
    for (var e = 1; e <= 19; e++) {
      var X = hd.X(Math.pow(10, e)); hd.axis.push(drawable(sv("path", { d: "M" + f1(X) + " " + y0 + " v14", "stroke-width": 3, style: "stroke:var(--fg)" }, s)));
      if ((o.labels || [1, 7, 19]).indexOf(e) >= 0) { var lb = mk("div", "k-tick-l k-lining", hd.el); lb.innerHTML = e === 1 ? "10" : K.fmt.pow10(e); lb.style.fontSize = "40px"; px(lb, { left: X, top: y0 + 24 }); lb.style.transform = "translateX(-50%)"; lb.style.opacity = "0"; lb.setAttribute("data-words", "0"); hd.tickLabs.push(lb); }
    }
    hd.hatch = K.region(hd, { x: xa, y: 140, w: xb - xa, h: y0 - 140, kind: "hatch", gap: 16, width: 1, color: "fg2" });
    hd.hatch.el.querySelector("svg").style.opacity = "0.4";                      /* lightly hatched */
    /* the continuous part: per-column min/max, 1,600 columns evenly in ln x from 10 to 10^7 */
    var mn = D.band.min, mx = D.band.max, n = mx.length, x10 = hd.X(10), x7 = hd.X(1e7), top = [], bot = [];
    for (var i = 0; i < n; i++) { var Xc = x10 + (x7 - x10) * (i + 0.5) / n, y1 = hd.Y(mx[i]), y2 = Math.max(hd.Y(mn[i]), y1 + 1.6); top.push(f1(Xc) + " " + f1(y1)); bot.push(f1(Xc) + " " + f1(y2)); }
    var cg = sv("g", {}, s); hd.curve = cg; cg.style.opacity = "0";
    sv("path", { d: "M" + top.join(" L") + " L" + bot.reverse().join(" L") + " Z", style: "fill:var(--fg);stroke:var(--fg);stroke-width:2.5;stroke-linejoin:round" }, cg);
    hd.dots = (D.powers || []).filter(function (p) { return p.n >= 8 && p.n <= 19; }).map(function (p) { return K.dot(hd, { x: hd.X(Math.pow(10, p.n)), y: hd.Y(p.v), r: 10 }); });
    hd.note = K.formula(hd, { x: 214, y: 120, html: "× ln " + K.tex.v("x") + " / √" + K.tex.v("x"), size: 40, color: "fg2", align: "left", valign: "bottom" });
    hd.brk = sv("g", { opacity: 0 }, s);
    sv("rect", { x: xBr - 22, y: y0 - 3, width: 44, height: 6, style: "fill:var(--bg)" }, hd.brk);
    sv("path", { d: "M" + (xBr - 20) + " " + (y0 + 14) + " L" + (xBr - 6) + " " + (y0 - 14) + " M" + (xBr + 6) + " " + (y0 + 14) + " L" + (xBr + 20) + " " + (y0 - 14), fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, hd.brk);
    var bY = y0 + 84;                                                            /* clear of the 10¹⁹ label */
    hd.bracket = drawable(sv("path", { d: "M" + xBr + " " + (bY - 16) + " V" + bY + " H" + hd.xEnd, fill: "none", "stroke-width": 4, style: "stroke:var(--fg2)" }, s));
    hd.bracketEnd = drawable(sv("path", { d: "M" + hd.xEnd + " " + bY + " V" + (bY - 16), fill: "none", "stroke-width": 4, style: "stroke:var(--fg2)" }, s));
    hd.here = K.label(hd, { x: (xBr + hd.xEnd) / 2, y: bY + 16, text: "somewhere here", italic: true, size: 46, align: "center", valign: "top", color: "fg2" });
    hd.dash = sv("path", { d: "M" + (xBr + 24) + " " + y0 + " H" + W, fill: "none", "stroke-width": 3, "stroke-dasharray": "12 8", style: "stroke:var(--fg2)", opacity: 0 }, s);
    hd.big = K.num(hd, { x: hd.xEnd, y: bY + 70, text: "1.4 × " + K.fmt.pow10(316), html: true, size: 40, align: "center", valign: "top", color: "fg2" });
    hd.big.el.classList.add("k-lining");
    hd.axesIn = function (tl, t) { K.draw(tl, t, hd.axis, { dur: 1.0 }); K.fadeIn(tl, t + 0.6, hd.tickLabs, { dur: 0.5, stagger: 0.05 }); return t + 1.1; };
    hd.curveIn = function (tl, t, q) { cg.style.opacity = "1"; return K.wipeIn(tl, t, cg, { dur: (q && q.dur) || 1.4, ease: "power1.inOut" }); };
    hd.dotsIn = function (tl, t) { hd.dots.forEach(function (d, j) { d["in"](tl, t + j * 0.1); }); return t + hd.dots.length * 0.1 + 0.3; };
    hd.hatchIn = function (tl, t) { return hd.hatch["in"](tl, t, { from: "left", dur: 1.0 }); };
    hd.noteIn = function (tl, t) { return hd.note["in"](tl, t); };
    hd.breakIn = function (tl, t) { ft(tl, hd.brk, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, t); return t + 0.3; };
    hd.bracketDraw = function (tl, t, q) { var d = (q && q.dur) || 3; K.draw(tl, t, hd.bracket, { dur: d, ease: "none" }); hd.here["in"](tl, t + d * 0.5); return t + d; };
    hd.bracketClose = function (tl, t) { return K.draw(tl, t, hd.bracketEnd, { dur: 0.3 }); };
    hd.dashOn = function (tl, t, q) { ft(tl, hd.dash, { opacity: 0 }, { opacity: 1, duration: (q && q.dur) || 1.0, ease: "power1.out" }, t); return t + ((q && q.dur) || 1.0); };
    hd.bigIn = function (tl, t) { return hd.big["in"](tl, t, { dur: 0.4 }); };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* K.walls(parent,{shares:K.data('d_shares'), sliver:K.data('d_sliver')}) : THE WALLS PLATE (ch13, reopened unchanged in ch17).
     Fixed layout from the storyboard: strip real part 0..1 across x 200..840, y 140..680; grey edges; the red line at ½ (x 520); ticks
     0, ½, 1 at y 700 (46 px; {tickSize}). Weight defaults (2026-12-07): red line 6 px {redW}, edges 3, labels and numerals 46 {labelSize, numSize}. Share bars lying horizontal: rows centred y 230 .. 730, 40 px tall, from x 1310 (0) to x 1740 (100 %), a grey dashed
     rule at x 1740 with `100%` above; labels 32 px right-aligned at x 1290; numerals 36 px right of each bar's end.
       w.stripIn(tl,t) ; w.edgeSolid(tl,t) right edge rules solid ink 4 px bottom to top ; w.tick1Dark(tl,t)
       w.sliverIn(tl,t) grey-hatched sliver hugging the edge, 64 px at the foot narrowing upward (Revision 2 shape from d_sliver), with
         `not to scale` and the break marks on both strip edges at y 491 (w.breaksIn alone if wanted). No hypothetical dot inside it.
       w.line999In(tl,t) grey dashed vertical at x 816, full height, `0.999` above; the sliver crosses it at y 480 ; w.line999Out(tl,t)
         (also fades `not to scale`)
       w.sharesIn(tl,t) the dashed 100 % rule and the start line ; w.row(tl,t,i,{dur}) row i (0..5) from d_shares: bar / ∞ / sliver,
       label, numeral ; w.namesOut(tl,t) labels fade, numerals stay ; w.fullOutline(tl,t) row 6 as a grey dashed outline to 100 % (ch13 beat 15)
       w.hypo(tl,t) three grey hollow dots right of the red line high up, `HYPOTHETICAL` above (ch13 beat 16)
       w.wall78(tl,t) a grey hatched wall slides left from the edge to 7/8 (x 760), tick `7/8`; its hatching covers the sliver (ch17 beat 3)
       w.gaps(tl,t) thin ink brackets: wall to the red line, end of row 6 to the 100 % rule (ch17 beat 4)
       w.setState(tl,t,{strip,edge,sliver,line999,shares,rows:[0..4],names:false}) everything as it stood, instantly (ch17 beat 1)
     Rows 1-5 are the published bounds; row 6 (2026-08) is volatile. Text counts are the storyboard's (ch13 beat 14: 12). */
  K.walls = function (parent, o) {
    useRed("K.walls");
    var D = o.shares, SL = o.sliver, hd = obj(parent, "k-walls", { show: true, id: o.id });
    var s = svgIn(hd.el, 1920, 1080), X = function (re) { return 200 + re * 640; }, yT = 140, yB = 680, all = [];
    hd.strip = sv("g", { opacity: 0 }, s);
    sv("rect", { x: X(0), y: yT, width: 640, height: yB - yT, style: "fill:var(--fg3);opacity:.35" }, hd.strip);
    sv("line", { x1: X(0), y1: yB, x2: X(0), y2: yT, "stroke-width": 3, style: "stroke:var(--fg2)" }, hd.strip);
    hd.e1 = sv("line", { x1: X(1), y1: yB, x2: X(1), y2: yT, "stroke-width": 3, style: "stroke:var(--fg2)" }, hd.strip);
    var RW = o.redW || 6;
    hd.red = sv("line", { x1: X(0.5), y1: yB, x2: X(0.5), y2: yT, "stroke-width": RW, style: "stroke:var(--redc)" }, hd.strip);
    hd.ticks = [["0", 0], ['<span class="k-math">½</span>', 0.5], ["1", 1]].map(function (tk) { var n = K.num(hd, { x: X(tk[1]), y: 700, text: tk[0], html: true, size: o.tickSize || 46, align: "center", valign: "top", color: tk[1] === 1 ? "fg2" : "fg" }); return n; });
    hd.edge = drawable(sv("line", { x1: X(1), y1: yB, x2: X(1), y2: yT, "stroke-width": 5, style: "stroke:var(--fg)" }, s));
    /* the sliver (Revision 2, schematic): width_px = 64 / (1 + 4.5 s) measured left from the edge (x 840), s = (680 - y)/540, from
       d_sliver; it crosses the dashed 0.999 line (x 816) part-way up (s 0.370, y 480). Break marks on both strip edges at y 491. */
    var ex = SL.edge_x || X(1), top = [];
    SL.y.forEach(function (y, i) { top.push(f1(ex - SL.width_px[i]) + " " + f1(y)); });
    var sd = "M" + ex + " " + yB + " L" + top.join(" L") + " L" + ex + " " + yT + " Z";
    hd.sliver = K.region(hd, { x: 0, y: 0, w: 1920, h: 1080, d: sd, kind: "hatch", gap: 5, width: 1.1, color: "fg2" });
    sv("path", { d: "M" + top.join(" L"), fill: "none", "stroke-width": 3, style: "stroke:var(--fg2)" }, hd.sliver.el.querySelector("svg"));
    hd.notToScale = K.tag(hd, { x: X(0) + 16, y: yT + 14, text: "not to scale" });
    var by = SL.break_y || 491;
    hd.breaks = sv("g", { opacity: 0 }, s);
    [X(0), ex].forEach(function (x) {
      sv("rect", { x: x - 14, y: by - 7, width: 28, height: 14, style: "fill:var(--bg)" }, hd.breaks);
      sv("path", { d: "M" + (x - 14) + " " + (by - 2) + " L" + (x + 14) + " " + (by - 12) + " M" + (x - 14) + " " + (by + 12) + " L" + (x + 14) + " " + (by + 2), fill: "none", "stroke-width": 3, style: "stroke:var(--fg)" }, hd.breaks);
    });
    var lx = SL.line999_x || X(1) - 24;
    hd.l999 = K.line(hd, { x1: lx, y1: yB, x2: lx, y2: yT, width: 3, color: "fg2", dash: "8 7" });
    hd.n999 = K.num(hd, { x: lx, y: yT - 8, text: "0.999", size: 40, align: "right", valign: "bottom", color: "fg2" });
    /* share half */
    hd.rule100 = K.line(hd, { x1: 1740, y1: 190, x2: 1740, y2: 770, width: 3, color: "fg2", dash: "8 7" });
    hd.n100 = K.num(hd, { x: 1740, y: 180, text: "100%", size: 40, align: "center", valign: "bottom", color: "fg2" });
    hd.start = K.line(hd, { x1: 1310, y1: 190, x2: 1310, y2: 770, width: 3 });
    var rowsY = [230, 330, 430, 530, 630, 730];
    hd.rows = D.rows.map(function (r, i) {
      var y = rowsY[i], share = r.share ? r.share[0] / r.share[1] : (r.mark === "sliver" ? (r.draw || 0.02) : 0), x2 = 1310 + share * 430;
      var row = {};
      if (r.mark === "inf") row.bar = K.num(hd, { x: 1326, y: y, text: "∞", size: 48, align: "left", valign: "middle", math: true });
      else { row.bar = obj(hd, "k-bar k-wallbar", { x: 1310, y: y - 20, w: Math.max(4, x2 - 1310), h: 40, id: null }); row.bar.el.style.background = "var(--fg)"; row.bar.el.style.transformOrigin = "0 50%"; }
      row.label = K.label(hd, { x: 1290, y: y, text: r.label, align: "right", valign: "middle", size: o.labelSize || 46 });
      row.label.el.setAttribute("data-words", String(slipWords(r.label)));
      if (r.numeral && r.mark !== "inf") row.num = K.num(hd, { x: x2 + 14, y: y, text: r.numeral, size: o.numSize || 46, align: "left", valign: "middle" });
      row.x2 = x2; row.y = y;
      return row;
    });
    hd.outline = K.region(hd, { x: 1310, y: 730 - 20, w: 430, h: 40, kind: "hatch", gap: 1000, color: "fg2" });
    sv("rect", { x: 1, y: 1, width: 428, height: 38, fill: "none", "stroke-width": 3, "stroke-dasharray": "8 6", style: "stroke:var(--fg2)" }, hd.outline.el.querySelector("svg"));
    hd.hypoDots = [0.72, 0.6, 0.86].map(function (re, i) { return K.dot(hd, { x: X(re), y: 220 + i * 70, r: 12, color: "fg2", hollow: true, width: 3 }); });
    hd.hypoLab = K.label(hd, { x: X(0.72), y: 180, text: "HYPOTHETICAL", align: "center", valign: "bottom", size: 46, color: "fg2" });
    hd.wall = K.region(hd, { x: X(7 / 8), y: yT, w: X(1) - X(7 / 8), h: yB - yT, kind: "hatch", gap: 8, width: 1.4, color: "fg2" });
    hd.n78 = K.num(hd, { x: X(7 / 8), y: 700, text: "7/8", size: 46, align: "center", valign: "top", color: "fg2" });
    hd.br1 = K.bracket(hd, { x1: X(0.5), x2: X(7 / 8), y: yT - 6, h: 14, width: 4 });
    hd.br2 = K.bracket(hd, { x1: 1310 + 430 * 2 / 3, x2: 1740, y: 730 + 30, h: 12, width: 4, above: false });
    /* methods */
    hd.stripIn = function (tl, t, q) { ft(tl, hd.strip, { opacity: 0 }, { opacity: 1, duration: (q && q.dur) || 1.0, ease: "power1.inOut" }, t); K.fadeIn(tl, t + 0.4, hd.ticks.map(function (n) { return n.el; }), { dur: 0.5 }); return t + 1.0; };
    hd.edgeSolid = function (tl, t, q) { return K.draw(tl, t, hd.edge, { dur: (q && q.dur) || 1.0 }); };
    hd.tick1Dark = function (tl, t) { ft(tl, hd.ticks[2].el, { color: "var(--fg2)" }, { color: "var(--fg)", duration: 0.4 }, t); return t + 0.4; };
    hd.sliverIn = function (tl, t, q) { hd.notToScale["in"](tl, t); hd.breaksIn(tl, t); return hd.sliver["in"](tl, t, { from: "up", dur: (q && q.dur) || 1.2 }); };
    hd.breaksIn = function (tl, t) { ft(tl, hd.breaks, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, t); return t + 0.4; };
    hd.line999In = function (tl, t) { hd.l999["in"](tl, t, { dur: 0.6 }); return hd.n999["in"](tl, t + 0.2); };
    hd.line999Out = function (tl, t) { K.fadeOut(tl, t, [hd.l999.path, hd.n999.el, hd.notToScale.el], { dur: 0.5 }); return t + 0.5; };
    hd.notToScaleOut = function (tl, t) { return K.fadeOut(tl, t, hd.notToScale.el, { dur: 0.4 }); };
    hd.sharesIn = function (tl, t) { hd.rule100["in"](tl, t, { dur: 0.6 }); hd.n100["in"](tl, t + 0.2); return hd.start["in"](tl, t, { dur: 0.6 }); };
    hd.row = function (tl, t, i, q) {
      q = q || {}; var r = hd.rows[i], d = q.dur || 0.4;
      if (r.bar.inner) r.bar["in"](tl, t); else { r.bar.el.style.opacity = "1"; ft(tl, r.bar.el, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "power2.out" }, t); }
      if (q.label !== false) r.label["in"](tl, t, { dur: 0.4 });
      if (r.num) r.num["in"](tl, t + d * 0.7, { dur: 0.3 });
      return t + d;
    };
    hd.namesOut = function (tl, t, q) { return K.fadeOut(tl, t, hd.rows.map(function (r) { return r.label.el; }), Object.assign({ dur: 0.5 }, q || {})); };
    hd.fullOutline = function (tl, t, q) { return hd.outline["in"](tl, t, { from: "left", dur: (q && q.dur) || 1.0 }); };
    hd.hypo = function (tl, t) { hd.hypoDots.forEach(function (d, i) { d["in"](tl, t + i * 0.4); }); return hd.hypoLab["in"](tl, t); };
    hd.wall78 = function (tl, t, q) {
      var dur = (q && q.dur) || 1.2; hd.wall.el.style.opacity = "1";
      ft(tl, hd.wall.el, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur, ease: "power2.inOut" }, t);
      /* the wall's hatching covers the sliver (Revision 2): the sliver goes under it as the wall passes (all of it lies right of x 776) */
      K.fadeOut(tl, t + dur * 0.3, hd.sliver.el, { dur: dur * 0.6 });
      hd.n78["in"](tl, t + dur - 0.2); return t + dur;
    };
    hd.gaps = function (tl, t) { ft(tl, hd.red, { attr: { "stroke-width": RW } }, { attr: { "stroke-width": RW * 1.5 }, duration: 0.3, yoyo: true, repeat: 1, ease: "power1.inOut" }, t); hd.br1["in"](tl, t, { dur: 0.6 }); return hd.br2["in"](tl, t, { dur: 0.6 }); };
    hd.setState = function (tl, t, st) {
      function on(e) { tl.set(e, { opacity: 1 }, t); }
      if (st.strip) { on(hd.strip); hd.ticks.forEach(function (n) { on(n.el); }); }
      if (st.edge) { tl.set(hd.edge, { strokeDashoffset: 0 }, t); tl.set(hd.ticks[2].el, { color: "var(--fg)" }, t); }
      if (st.sliver) { on(hd.sliver.el); on(hd.breaks); tl.set(hd.sliver.el, { clipPath: "inset(0% 0% 0% 0%)" }, t); if (st.notToScale !== false) on(hd.notToScale.el); }
      if (st.line999) { on(hd.l999.path); tl.set(hd.l999.path, { strokeDashoffset: 0 }, t); on(hd.n999.el); }
      if (st.shares) { on(hd.rule100.path); tl.set(hd.rule100.path, { strokeDashoffset: 0 }, t); on(hd.n100.el); on(hd.start.path); tl.set(hd.start.path, { strokeDashoffset: 0 }, t); }
      (st.rows || []).forEach(function (i) { var r = hd.rows[i]; on(r.bar.el); if (!r.bar.inner) tl.set(r.bar.el, { scaleX: 1 }, t); if (r.num) on(r.num.el); if (st.names) on(r.label.el); });
      return t;
    };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* TYPESET MATHEMATICS (storyboard 5.2 item 8). Formulas are HTML in the KaTeX faces (PMath upright signs and digits, PMathI italic
     variables), with stacked fractions and superscripts. Build the html with K.tex.*, place it with K.formula (counts 0 words).
       K.tex.frac('1','4') stacked fraction ; K.tex.sup('x','n') ; K.tex.sub('x','0') ; K.tex.v('s') italic variable ; K.tex.half = '½'
       K.tex.psi (italic ψ) ; K.tex.abs(html) |…| ; K.tex.sqrt(html) √ with a rule over the radicand ; K.tex.schoenfeld() the ch18 bound
       K.tex.euler() the ch08 / ch16 equation at s = 2:  1 + 1/4 + 1/9 + … = 1/(1 − 1/4) · 1/(1 − 1/9) · 1/(1 − 1/25) · …
         returns {html, left, right} so the two sides can brighten and dim separately (spans .k-tex-l / .k-tex-r)
       K.quote(parent,{x,y,text,size:44,align}) a German quotation in the text face, „…“ (ch10), counted words
     Glyphs used here (½ ζ ∞ ≈ × … − · ⁿ ß ö é „ “) are in Gelasio or KaTeX_Main; check each new glyph in a still. */
  K.tex = {
    half: "½",
    v: function (s) { return '<span class="k-mathi">' + s + "</span>"; },
    sup: function (b, e) { return b + '<sup style="font-size:.6em;vertical-align:.75em;line-height:0">' + e + "</sup>"; },
    sub: function (b, e) { return b + '<sub style="font-size:.6em;vertical-align:-.3em;line-height:0">' + e + "</sub>"; },
    psi: '<span class="k-mathi">ψ</span>',
    abs: function (x) { return '<span style="margin-right:.08em">|</span>' + x + '<span style="margin-left:.08em">|</span>'; },
    /* square root: the radical sign with a vinculum over the radicand (border-top), no font glyph stretching */
    sqrt: function (x) { return '<span style="white-space:nowrap">√<span style="border-top:.06em solid currentColor;padding:.04em .06em 0;margin-left:-.02em">' + x + "</span></span>"; },
    /* the weighted bound of ch18 beat 14, |ψ(x) − x| < √x (ln x)² over 8π, with 8π as the denominator of a built-up fraction (auditor:
       never a run-on '/ 8π', which reads as ÷ 8 × π). The only form to use; never print d_ceiling.weighted_bound.text. */
    schoenfeld: function () {
      var v = K.tex.v, x = v("x");
      return K.tex.abs(K.tex.psi + "(" + x + ") − " + x) + " &lt; " + K.tex.frac(K.tex.sqrt(x) + " (ln " + x + ")" + '<sup style="font-size:.6em;vertical-align:.75em;line-height:0">2</sup>', "8" + v("π"));
    },
    frac: function (a, b) {
      return '<span style="display:inline-flex;flex-direction:column;align-items:stretch;text-align:center;vertical-align:middle;line-height:1;margin:0 .08em;font-size:.72em;white-space:nowrap">' +
        '<span style="padding:0 .12em .06em">' + a + '</span><span style="border-top:.06em solid currentColor;padding:.06em .12em 0">' + b + "</span></span>";
    },
    euler: function () {
      var f = K.tex.frac, dots = "<span>…</span>";
      var left = "1 + " + f("1", "4") + " + " + f("1", "9") + " + " + dots;
      var right = f("1", "1 − " + f("1", "4")) + " · " + f("1", "1 − " + f("1", "9")) + " · " + f("1", "1 − " + f("1", "25")) + " · " + dots;
      return { html: '<span class="k-tex-l">' + left + '</span> <span class="k-tex-eq">=</span> <span class="k-tex-r">' + right + "</span>", left: left, right: right };
    }
  };
  K.quote = function (parent, o) {
    var n = countWords(o.text);
    var hd = textPart(parent, "k-label k-italic k-quote", o, false, n);
    hd.el.style.fontSize = (o.size || 44) + "px"; hd.el.style.letterSpacing = "0";
    return hd;
  };

  /* register changes named as in the storyboard (1.1, 1.5):
       K.tx.print(tl,t,{dur:0.8})  THE PRINT FLIP: the ground turns from ink to paper over 0.8 s and the result stays as a plate (WK -> PL)
       K.tx.ink(tl,t,{dur:0.8})    "ground flips to ink" (PL / CT -> WK)
     Both recolour every part in place (parts draw with --fg / --fg2 / --redc). K.tx.flip (a turned plate) and K.tx.pull remain available. */
  K.tx.print = function (tl, t, o) { return K.register(tl, t, (o && o.to) || "plate", { dur: (o && o.dur) || 0.8 }); };
  K.tx.ink = function (tl, t, o) { return K.register(tl, t, (o && o.to) || "working", { dur: (o && o.dur) || 0.8 }); };

  /* =====================================================================
     7. RECORD: a real document or portrait laid into the page. No generated images of people, places, documents or handwriting.
     K.fac(parent,{x,y,w,h,src:'assets/img/....jpg',rot:-0.6}) ; f.in(tl,t) ; f.mask(tl,t,{x,y,w,h},{dur}) softens everything but one
     line (a paper mask) ; f.unmask(tl,t). Without src it is an empty mount (look tests only; never in the film).
     Full-height pages (density rule 6, K2; all default off):
       pos:'50% 0%'      the image's object-position: crop with the box, top or centre as the beat needs (never by enlarging)
       blend:'multiply'  mix-blend-mode multiply, no sepia, on the plate's paper: for the white A01 renders, so the page sits in the paper
       flat:true         no drop shadow and no edge line (with blend, the page has no pasted-rectangle outline)
       srcW:1280 (srcH)  the source's pixel size: a warning in `check` when box width x the push scale (cover fit: the larger of
                         w/srcW and h/srcH, times the push) would show the page larger than its source
     ===================================================================== */
  K.fac = function (parent, o) {
    var hd = obj(parent, "k-fac", { x: o.x, y: o.y, w: o.w, h: o.h, rot: o.rot == null ? -0.5 : o.rot, id: o.id });
    if (o.src) {
      var im = mk("img", "", hd.el); im.src = o.src; im.alt = o.alt || ""; hd.img = im;
      if (o.pos) im.style.objectPosition = o.pos;
      if (o.blend) { im.style.mixBlendMode = o.blend; im.style.filter = "none"; hd.el.style.background = "var(--paper)"; }
    }
    else mk("div", "k-fac-empty", hd.el);
    if (o.flat) hd.el.style.boxShadow = "none"; else mk("div", "k-fac-edge", hd.el);
    function fit(scale, when) {
      if (!o.srcW && !o.srcH) return;
      var k = Math.max(o.srcW ? o.w / o.srcW : 0, o.srcH ? o.h / o.srcH : 0) * scale;
      if (k > 1.0005) console.warn("[kit] K.fac " + (o.src || "") + ": " + when + " the page shows at " + k.toFixed(3) + " x its source (box " + o.w + " x " + o.h + " px" + (scale !== 1 ? ", push " + scale : "") + "; source " + (o.srcW || "?") + " x " + (o.srcH || "?") + "). Narrow the box or lower the push (density rule 6).");
    }
    fit(1, "at rest");
    hd.masks = [0, 1, 2, 3].map(function () { return mk("div", "k-fac-mask", hd.el); });
    hd["in"] = function (tl, t, q) { return K.enter(tl, t, hd, { from: "drop", dur: (q && q.dur) || 0.9 }); };
    hd.mask = function (tl, t, r, q) {
      q = q || {}; var W = o.w, Hh = o.h, op = q.opacity || 0.72;
      px(hd.masks[0], { left: 0, top: 0, width: W, height: r.y }); px(hd.masks[1], { left: 0, top: r.y + r.h, width: W, height: Hh - r.y - r.h });
      px(hd.masks[2], { left: 0, top: r.y, width: r.x, height: r.h }); px(hd.masks[3], { left: r.x + r.w, top: r.y, width: W - r.x - r.w, height: r.h });
      ft(tl, hd.masks, { opacity: 0 }, { opacity: op, duration: q.dur || 0.8, ease: "power1.inOut" }, t);
      return t + (q.dur || 0.8);
    };
    hd.unmask = function (tl, t, q) { return K.fadeOut(tl, t, hd.masks, { from: (q && q.opacity) || 0.72, dur: (q && q.dur) || 0.6 }); };
    /* f.windows(tl,t,[{x,y,w,h},{x,y,w,h}],{dur:0.8, opacity:0.72}) THE PAPER MASK WITH ONE OR TWO WINDOWS (storyboard 5.2 item 9; ch07
       beat 11 version A, p. 680): the page softens under paper everywhere except the windows (rects in the facsimile's own px).
       f.unwindows(tl,t) lifts it. One even-odd SVG path, so two windows never double the mask where they are close. */
    hd.windows = function (tl, t, rs, q) {
      q = q || {}; var W = o.w, Hh = o.h, d = "M0 0H" + W + "V" + Hh + "H0Z";
      rs.forEach(function (r) { d += " M" + r.x + " " + r.y + "h" + r.w + "v" + r.h + "h" + (-r.w) + "Z"; });
      if (!hd.winSvg) { hd.winSvg = svgIn(hd.el, W, Hh); hd.winSvg.style.position = "absolute"; hd.winSvg.style.left = "0"; hd.winSvg.style.top = "0"; hd.winPath = sv("path", { "fill-rule": "evenodd", style: "fill:var(--paper)" }, hd.winSvg); hd.winSvg.style.opacity = "0"; }
      hd.winPath.setAttribute("d", d);
      ft(tl, hd.winSvg, { opacity: 0 }, { opacity: q.opacity || 0.72, duration: q.dur || 0.8, ease: "power1.inOut" }, t);
      return t + (q.dur || 0.8);
    };
    hd.unwindows = function (tl, t, q) { return K.fadeOut(tl, t, hd.winSvg, { from: (q && q.opacity) || 0.72, dur: (q && q.dur) || 0.6 }); };
    /* f.push(tl,t,{to:1.04,dur}) the slow push of version A (1.00 -> 1.04) */
    hd.push = function (tl, t, q) { q = q || {}; fit(q.to || 1.04, "after the push"); ft(tl, hd.el, { scale: 1 }, { scale: q.to || 1.04, duration: q.dur || 4, ease: "none" }, t); return t + (q.dur || 4); };
    hd.out = function (tl, t, q) { return K.exit(tl, t, hd, q); };
    return hd;
  };
  /* the storyboard's "archive slot" (5.2 item 9): version A only, empty until the Owner approves the download list */
  K.archive = K.fac;
  /* K.archiveStack(parent,{x,y,w,h, srcs:[back, front], offset:[56,40], rot:[1.2,-0.6]}) THE STACKED TWO-PAGE VIEW (5.2 item 9; ch07
     beat 11 A, pp. 679-680; ch08 beat 8, pp. 671-672): two facsimiles, the back page offset up-left and turned slightly.
       st.back, st.front (each a K.fac, with .windows/.mask) ; st.in(tl,t) back then front ; st.swap(tl,t,{dur:0.9}) the front slides off
       to the right and fades, leaving the back page ; st.out(tl,t) */
  K.archiveStack = function (parent, o) {
    var off = o.offset || [56, 40], rot = o.rot || [1.2, -0.6], srcs = o.srcs || [null, null];
    var hd = obj(parent, "k-facstack", { x: 0, y: 0, show: true, id: o.id });
    hd.back = K.fac(hd, { x: o.x - off[0], y: o.y - off[1], w: o.w, h: o.h, rot: rot[0], src: srcs[0], alt: (o.alts || [])[0] });
    hd.front = K.fac(hd, { x: o.x, y: o.y, w: o.w, h: o.h, rot: rot[1], src: srcs[1], alt: (o.alts || [])[1] });
    hd["in"] = function (tl, t) { hd.back["in"](tl, t); return hd.front["in"](tl, t + 0.35); };
    hd.swap = function (tl, t, q) { var d = (q && q.dur) || 0.9; ft(tl, hd.front.el, { x: 0, opacity: 1 }, { x: 260, opacity: 0, duration: d, ease: "power2.in" }, t); return t + d; };
    hd.out = function (tl, t, q) { return K.fadeOut(tl, t, hd.el, q); };
    return hd;
  };

  /* =====================================================================
     8. K.end: registers the timeline and enforces the text rules
     ===================================================================== */
  K.end = function () {
    var tl = K.tl, id = K.root.getAttribute("data-composition-id") || "main";
    if (tl.duration() > K.dur + 0.02) console.warn("[kit] timeline runs to " + tl.duration().toFixed(2) + " s but the chapter is " + K.dur.toFixed(2) + " s: the tail will be cut");
    if (K._fallbacks.length) console.info("[kit] cues on fallback times (not yet in cues.js): " + K._fallbacks.join(", "));
    if (!window.__KIT_NOSCAN) K.scanText(tl);
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    return tl;
  };
  /* seeks the paused timeline at 0.5 s steps and measures every visible text: size (font size x scale of its ancestors),
     place on the frame, and the number of words on screen at that moment. Errors reach `hyperframes check`. */
  K.scanText = function (tl) {
    var root = K.root, dur = K.dur, n = Math.min(400, Math.max(2, Math.ceil(dur / 0.5))), seen = new Map(), i, overs = [];
    var ESS = ".k-num,.k-digits,.k-slip,.k-label";
    var all = Array.prototype.slice.call(root.querySelectorAll("*")).filter(function (el) {
      if (el.closest("[data-layout-ignore],[data-kit-ok]")) return false;
      if (el.namespaceURI === NS) return false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) return true;
      return false;
    });
    var wordEls = Array.prototype.slice.call(root.querySelectorAll("[data-words]")).filter(function (el) { return +el.getAttribute("data-words") > 0; });
    function visible(el) {
      var op = 1, sc = 1, node = el;
      while (node && node !== root.parentNode && node.nodeType === 1) {
        var c2 = getComputedStyle(node);
        if (c2.visibility === "hidden" || c2.display === "none") return null;
        op *= parseFloat(c2.opacity);
        if (c2.transform && c2.transform !== "none") { var m = new DOMMatrix(c2.transform); sc *= Math.hypot(m.a, m.b); }
        node = node.parentNode;
      }
      return { op: op, sc: sc };
    }
    var t0 = tl.time(), pv = root.style.getPropertyValue("visibility"), pi = root.style.getPropertyPriority("visibility");
    root.style.setProperty("visibility", "visible", "important");
    for (i = 0; i <= n; i++) {
      var at = Math.min(dur - 1 / K.FPS, 0.1 + i * (dur - 0.1) / n);
      tl.time(at, true);
      all.forEach(function (el) {
        var v = visible(el); if (!v || v.op < 0.85) return;
        var r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.right < 0 || r.left > K.W || r.top > K.H || r.bottom < 0) return;
        var cs = getComputedStyle(el), pxs = parseFloat(cs.fontSize) * v.sc, rec = seen.get(el);
        if (!rec) { rec = { text: el.textContent.trim().slice(0, 40), small: 0, mid: 0, minPx: 1e9, low: 0, maxBottom: 0, at: at, ess: !!el.closest(ESS) }; seen.set(el, rec); }
        if (pxs < K.MIN_LABEL - 0.4) { rec.small++; rec.minPx = Math.min(rec.minPx, pxs); }
        else if (rec.ess && pxs < K.MIN_TEXT - 0.4) { rec.mid++; rec.minPx = Math.min(rec.minPx, pxs); }
        if (r.bottom > K.SAFE_Y + 2) { rec.low++; rec.maxBottom = Math.max(rec.maxBottom, r.bottom); }
      });
      var words = 0, who = [];
      wordEls.forEach(function (el) {
        var v = visible(el); if (!v || v.op < 0.5) return;
        var r = el.getBoundingClientRect(); if (r.right < 0 || r.left > K.W || r.top > K.H || r.bottom < 0) return;
        var k = +el.getAttribute("data-words"); words += k; who.push(el.textContent.trim().slice(0, 24) + " (" + k + ")");
      });
      if (words > K.WORDS) overs.push({ at: at, words: words, who: who });
    }
    tl.time(t0, true);
    if (pv) root.style.setProperty("visibility", pv, pi); else root.style.removeProperty("visibility");
    K.textIssues = [];
    seen.forEach(function (r) {
      if (r.small >= 2) K.textIssues.push('[kit] text under ' + K.MIN_LABEL + ' px: "' + r.text + '" shows at ' + r.minPx.toFixed(1) + ' px (from about ' + r.at.toFixed(1) + ' s). Raise the size or the zoom.');
      else if (r.mid >= 2) console.warn('[kit] essential text under ' + K.MIN_TEXT + ' px: "' + r.text + '" at ' + r.minPx.toFixed(1) + ' px (from about ' + r.at.toFixed(1) + ' s)');
      if (r.low >= 2) K.textIssues.push('[kit] text in the caption band (below y ' + K.SAFE_Y + '): "' + r.text + '" reaches y ' + Math.round(r.maxBottom) + ' (from about ' + r.at.toFixed(1) + ' s). Keep labels above y ' + K.SAFE_Y + '.');
    });
    if (overs.length >= 2) K.textIssues.push("[kit] more than " + K.WORDS + " words on screen: " + overs[0].words + " at " + overs[0].at.toFixed(1) + " s (" + overs[0].who.join(", ") + "). The picture carries the idea; cut words.");
    K.wordPeak = overs.length ? Math.max.apply(null, overs.map(function (x) { return x.words; })) : null;
    K.textIssues.forEach(K.fail);
  };
})();
