/* =====================================================================
   Jizzakhiy Academy - SHORTS SCENE KIT v2-S (behaviour), stage 1080x1920
   Single source of truth: shorts/visuals_base/kit/kit.js   (needs gsap.min.js first)
   Each Short project loads a synced read-only copy from assets/kit/kit.js.
   Adapted from shared/visuals_base/kit/kit.js (kit v2, 1920x1080): vertical stage, Shorts safe areas, floors 54/40 px,
   three flat grounds (test, poster, doodle), burned-in captions, hard cuts; chapter joins, end card and chapter label dropped.
   Never edit the copies; edit here and run: node tools/sync-kit.mjs

   Contract (seek-safe, deterministic):
   - ONE paused GSAP timeline per chapter: var tl = K.begin({...}); ... K.end();
   - every animation helper takes (tl, absoluteSeconds, ...) and only adds
     fromTo() tweens with immediateRender:false; elements are created in their
     hidden rest state, so any frame can be rendered from its time alone.
   - no Math.random, no Date, no timers; random-looking things use K.rng(seed).
   v2: open fonts only; the accent colour is set on purpose by the episode
   (K.begin({accent, accentInk, accentOn}) or --accent in ep/ep.css) and every part
   is neutral cream/ink until a component is asked for it ({accent:true} / color:'accent');
   text floor 40 px (small labels) / 54 px (essential text); safe area: nothing essential in the top 220 px, the bottom 420 px, the right-hand 150 px.
   ===================================================================== */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var K = (window.K = {});
  K.W = 1080; K.H = 1920; K.FPS = 30;
  /* Shorts interface zones (the platform draws its title, buttons and caption over them). cx, cy = centre of the safe area; maxW = widest centred content that stays right of the 150 px strip */
  K.SAFE = { top: 220, bottom: 1500, left: 0, right: 930, cx: 540, cy: 860, maxW: 780 };
  K.C = { ground: "#1a1715", glow: "#2b2521", paper: "#efe6d2", paper2: "#e8dec6", ink: "#1c2540", ink2: "#3f4558",
          cream: "#f1e9d6", cream2: "#cdbfa3", cool: "#7a95a3", cool2: "#a9c3cf",
          accent: "#f1e9d6", accentInk: "#1c2540", accentOn: "#241a0c" };      /* accent* are neutral until the episode sets them (K.begin) */
  K.MIN_LABEL = 40; K.MIN_TEXT = 54; K.SAFE_Y = 1500;                           /* px: smallest label, smallest essential text, lowest y of text */
  K._accentSet = false; K._accentUsed = false;
  /* a build-time rule break. The label makes `hyperframes check` count it as a runtime ERROR (a plain console.error is not counted). */
  K.fail = function (msg) { console.error("[HyperFrames] composition script error: " + msg); };
  K.pen = "power1.inOut";
  K.CH = window.CH || null;
  K._fallbacks = [];
  K._missing = [];
  var REG = new WeakMap();
  var UID = 0;

  /* ---------- small helpers ---------- */
  K.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  K.range = function (a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function col(c) { return K.C[c] || c; }
  /* colour roles. NEUTRAL is the default of every part; the accent is opt-in ({accent:true} on a component, color:'accent' on a mark). */
  function accent(o) { K._accentUsed = true; return o && o.ink ? K.C.accentInk : K.C.accent; }
  function neutral(o) { return o && o.ink ? K.C.ink : K.C.cream; }
  function tone(o, c) { if (c == null && o) c = o.color; if (!c || c === "neutral") return neutral(o); if (c === "accent") return accent(o); return col(c); }
  function dom(x) { return x && (x.body || x.el) ? (x.body || x.el) : x; }
  function elOf(x) { return x && x.el ? x.el : x; }
  function els(x) { return (Array.isArray(x) ? x : [x]).map(elOf); }
  function mk(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) dom(parent).appendChild(e);
    return e;
  }
  function sv(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgIn(parent, w, h, cls) {
    return sv("svg", { "class": "k-svg" + (cls ? " " + cls : ""), width: w, height: h, viewBox: "0 0 " + w + " " + h }, dom(parent));
  }
  function px(e, o) { for (var k in o) e.style[k] = typeof o[k] === "number" ? o[k] + "px" : o[k]; return e; }
  /* a stroke that can be drawn on: starts fully hidden, K.draw() reveals it.
     The path is normalised to 1000 units, NOT 1: GSAP rounds px-valued CSS properties to whole numbers (autoRound),
     so a 0..1 dash offset would jump from hidden to fully drawn half-way instead of drawing. */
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
  /* every kit object: absolutely placed, hidden (opacity 0) until entered, rest rotation set through GSAP */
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
    if (o.ink) el.classList.add("k-ink");
    if (o.accent) { el.classList.add("k-acc"); K._accentUsed = true; }
    if (o.onPaper && cls.indexOf("k-paper") === 0 && !el.classList.contains("k-onpaper")) el.classList.add("k-onpaper");   /* softer shadow for paper lying on the cream page */
    if (o.z != null) el.style.zIndex = o.z;
    REG.set(el, hd);
    return hd;
  }
  K.obj = obj; K.mk = mk; K.sv = sv; K.svgIn = svgIn; K.drawable = drawable; K.handle = H;
  function ft(tl, target, from, to, t) { to.immediateRender = false; return tl.fromTo(target, from, to, t); }
  K.ft = ft;

  /* rectangle of a handle in WORLD coordinates (rotations ignored) */
  K.worldRect = function (hd) {
    hd = H(hd);
    var x = hd.x, y = hd.y, p = hd.parent;
    while (p) { x += p.x; y += p.y; p = p.parent; }
    return { x: x, y: y, w: hd.w, h: hd.h };
  };

  /* ---------- cues ---------- */
  /* K.at('key', fallbackSeconds): seconds from the chapter start. Reads window.CUES (cues.js, written by tools/align.mjs). */
  K.at = function (key, fallback) {
    var c = window.CUES || {};
    if (typeof c[key] === "number") return c[key];
    if (typeof fallback === "number") { K._fallbacks.push(key); return fallback; }
    K._missing.push(key);
    K.fail('[kit] cue "' + key + '" is not in cues.js and no fallback was given');
    return 0;
  };

  /* K.words('key'): start times of the cue phrase's own words (+ "extend" following words), or null. For kinetic text. */
  K.words = function (key) { var w = window.CUE_WORDS || {}; return Array.isArray(w[key]) ? w[key] : null; };

  /* =====================================================================
     1. STAGE + CAMERA
     ===================================================================== */
  /* the three grounds of the Shorts batch (flat colour, no gradients, no glow). Their colours are CSS variables (kit.css :root: --test-*, --poster-*, --doodle-*):
     an episode-style library (ep.css or K.begin({vars:{...}})) restyles a look by changing those variables, not this file.
       test    near-black navy, one big centred word or object (K.stimulus)
       poster  one saturated flat colour, huge numerals (K.numeral), thick black lines (K.line)
       doodle  marker doodle on off-white paper (doodle.js: K.doodle); the paper grain lives inside this ground, fixed to the frame */
  var GROUNDS = ["test", "poster", "doodle"];
  var HUDCOL = { test: "#cfd2e6", poster: "#101010", doodle: "#161514" };

  /* K.begin({ground:'test'|'poster'|'doodle', accent, accentInk, accentOn, vars:{'--poster-bg':'#2a5bd7'}, cam:{x,y,zoom}, drift, loop, wordmark})  -> timeline
     Stage 1080x1920. drift = the slow push-in of the camera (default 0.03; 0 switches it off; loop:true switches it off, see below).
     loop:true = this Short ends on its first frame: no drift, so build the last scene to equal the first (same ground, same objects at rest).
     A Short is ONE project and starts on its first frame with content: K.scene(name,{shown:true}) is visible from frame 0 (no fade from black, no empty frame; K.end checks).
     wordmark:'text' shows a small text mark at the top-left (off by default: the bottom 420 px are the Shorts interface).
     accent = the Short's one accent colour on the dark test ground, accentInk = its darker form for ink on the paper grounds, accentOn = the text colour on an accent fill. */
  K.begin = function (o) {
    o = o || {};
    var root = (K.root = document.getElementById("root"));
    ["accent", "accentInk", "accentOn"].forEach(function (k) {
      var v = o[k];
      if (v) { root.style.setProperty(k === "accent" ? "--accent" : k === "accentInk" ? "--accent-ink" : "--accent-on", v); K._accentSet = true; }
    });
    if (o.vars) for (var vk in o.vars) root.style.setProperty(vk, o.vars[vk]);
    var g0 = (K._ground = o.ground || o.look || "test");
    if (GROUNDS.indexOf(g0) < 0) throw new Error("[kit] unknown ground " + g0 + " (test, poster, doodle)");
    (function () {
      var cs = getComputedStyle(root), g = function (n, d) { var v = (cs.getPropertyValue(n) || "").trim(); return v || d; };
      var a = g("--accent", K.C.accent);
      if (a.toLowerCase() !== "#f1e9d6") K._accentSet = true;
      K.C.accent = a; K.C.accentInk = g("--accent-ink", K.C.accentInk); K.C.accentOn = g("--accent-on", K.C.accentOn);
      K.C.ink = g("--ink", K.C.ink); K.C.ink2 = g("--ink2", K.C.ink2); K.C.paper = g("--paper", K.C.paper); K.C.cream = g("--cream", K.C.cream);
    })();
    K.dur = (K.CH && K.CH.dur) || parseFloat(root.getAttribute("data-duration")) || 10;
    K.loop = !!o.loop;
    var tl = (K.tl = gsap.timeline({ paused: true }));
    var world = (K.world = { w: (o.world && o.world.w) || K.W, h: (o.world && o.world.h) || K.H });
    var CX = K.W / 2, CY = K.H / 2;

    var gl = mk("div", "k-fill", root); gl.id = "k-grounds";
    K._g = {}; K._gz = 1;
    GROUNDS.forEach(function (n) { var g = mk("div", "k-ground k-g-" + n, gl); g.id = "k-g-" + n; g.setAttribute("data-layout-ignore", ""); K._g[n] = g; });
    if (K.doodle && K.doodle.paper) K.doodle.paper(K._g.doodle);          /* paper grain inside the doodle ground (doodle.js) */

    var drift = (K.driftEl = mk("div", "k-layer", root)); drift.id = "k-drift";
    var cam = (K.camEl = mk("div", "k-layer", drift)); cam.id = "k-cam";
    var w = (K.worldEl = mk("div", "", cam)); w.id = "k-world";
    px(w, { width: world.w, height: world.h });

    var fixed = (K.fixedEl = mk("div", "k-layer", root)); fixed.id = "k-fixed";      /* frame-fixed things, no drift */
    K._scenes = [];
    var hud = (K.hudEl = mk("div", "k-layer", root)); hud.id = "k-hud";
    K._mark = mk("div", "k-mark", hud, o.wordmark || ""); K._mark.id = "k-mark";
    if (!o.wordmark) K._mark.style.display = "none";
    K._fade = mk("div", "", root); K._fade.id = "k-fade"; K._fade.setAttribute("data-layout-ignore", "");

    K._g[g0].style.opacity = "1";
    hud.style.color = HUDCOL[g0];
    K._hudCol = HUDCOL[g0];

    var c = o.cam || {};
    K.cam.pose = { x: c.x == null ? CX : c.x, y: c.y == null ? CY : c.y, zoom: c.zoom || 1, rot: c.rot || 0 };
    gsap.set(cam, { transformOrigin: CX + "px " + CY + "px", scale: K.cam.pose.zoom, rotation: K.cam.pose.rot });
    gsap.set(w, { x: CX - K.cam.pose.x, y: CY - K.cam.pose.y });
    gsap.set(drift, { transformOrigin: CX + "px " + CY + "px" });
    var d = o.drift === undefined ? (K.loop ? 0 : 0.03) : o.drift;
    if (d) ft(tl, drift, { scale: 1 }, { scale: 1 + d, duration: K.dur, ease: "none" }, 0);
    return tl;
  };

  /* K.end(): registers the timeline. Call it last, after every tween has been added. */
  K.end = function () {
    var tl = K.tl, id = K.root.getAttribute("data-composition-id") || "main";
    if (tl.duration() > K.dur + 0.02) console.warn("[kit] timeline runs to " + tl.duration().toFixed(2) + " s but the Short is " + K.dur.toFixed(2) + " s: the tail will be cut");
    if (K._fallbacks.length) console.info("[kit] cues on fallback times (not yet in cues.js): " + K._fallbacks.join(", "));
    if (K._accentUsed && !K._accentSet) console.warn("[kit] something uses the accent but the Short has not set one: pass accent/accentInk to K.begin or set --accent in ep/ep.css (it is neutral cream/ink until then)");
    if (!window.__KIT_NOSCAN) { K.firstFrame(tl); K.scanText(tl); }
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    return tl;
  };

  /* every visible, painted thing inside the scenes at the current time: text, svg shapes, images. Used by the first-frame rule. */
  function paintedNow(root) {
    var n = 0, SH = { path: 1, rect: 1, circle: 1, ellipse: 1, line: 1, polyline: 1, polygon: 1, image: 1 };
    Array.prototype.forEach.call(root.querySelectorAll(".k-scene *"), function (el) {
      if (el.closest("[data-layout-ignore]")) return;
      var text = false;
      if (el.namespaceURI !== NS) for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) text = true;
      if (!text && !(el.namespaceURI === NS && SH[el.localName]) && el.localName !== "img") return;
      var op = 1, node = el;
      while (node && node !== root.parentNode && node.nodeType === 1) { var cs = getComputedStyle(node); if (cs.visibility === "hidden" || cs.display === "none") return; op *= parseFloat(cs.opacity); node = node.parentNode; }
      if (op < 0.5) return;
      var r = el.getBoundingClientRect();
      if (r.width >= 8 && r.height >= 8 && r.right > 0 && r.left < K.W && r.bottom > 0 && r.top < K.H) n++;
    });
    return n;
  }
  /* first-frame rule: frame 0 must show content (not only the ground). A Short has no fade from black and no empty first frame. */
  K.firstFrame = function (tl) {
    var t0 = tl.time(), pv = K.root.style.getPropertyValue("visibility"), pi = K.root.style.getPropertyPriority("visibility");
    K.root.style.setProperty("visibility", "visible", "important");
    tl.time(0, true);
    var n = paintedNow(K.root);
    tl.time(t0, true);
    if (pv) K.root.style.setProperty("visibility", pv, pi); else K.root.style.removeProperty("visibility");
    K.firstFrameItems = n;
    if (!n) K.fail("[kit] the first frame (t = 0) shows nothing but the ground. A Short starts on content: make the first scene K.scene(name,{shown:true}) and give its main object a visible start state (K.enter at t 0 starts it hidden).");
  };

  /* K.scanText(tl): build-time layout rules, called by K.end. Seeks the paused timeline at 0.5 s steps and measures every visible text
     (font size x the scale of its ancestors, place on the 1080x1920 frame) and every essential object.
       console.error  text under K.MIN_LABEL (40 px) for at least two samples;
                      text or an essential object inside the Shorts interface zones: the top 220 px, the bottom 420 px (below y 1500), the right-hand 150 px (right of x 930);
                      text that leaves the frame.
       console.warn   essential text (statements, kinetic text, handwriting, numbers, the stimulus, captions) under K.MIN_TEXT (54 px).
     Essential objects: [data-essential], speech bubbles, persons (K.essential(handle) tags anything else).
     Exempt: anything inside [data-layout-ignore], the wordmark, and elements with data-kit-ok (use sparingly and say why). Result in K.textIssues. */
  K.scanText = function (tl) {
    var root = K.root, dur = K.dur, n = Math.min(240, Math.max(2, Math.ceil(dur / 0.5))), seen = new Map(), i, S = K.SAFE;
    var ESS = ".k-big,.k-kin,.k-qtext,.k-hand,.k-name-name,.k-num,.k-sub,.k-a,.k-sticky,.k-stim,.k-numeral,.k-cap-pill";
    var EXEMPT = "[data-layout-ignore],[data-kit-ok],#k-mark";
    var all = Array.prototype.slice.call(root.querySelectorAll("*")).filter(function (el) {
      if (el.closest(EXEMPT)) return false;
      if (el.namespaceURI === NS) return false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) return true;
      return false;
    });
    var objs = Array.prototype.slice.call(root.querySelectorAll("[data-essential],.k-bubble,.k-person")).filter(function (el) { return !el.closest(EXEMPT); });
    var t0 = tl.time(), pv = root.style.getPropertyValue("visibility"), pi = root.style.getPropertyPriority("visibility");
    root.style.setProperty("visibility", "visible", "important");      /* the HyperFrames runtime keeps #root hidden until it takes over; measure as if shown */
    function shown(el) {
      var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") return null;
      var op = 1, sc = 1, node = el;
      while (node && node !== root.parentNode && node.nodeType === 1) {
        var c2 = getComputedStyle(node);
        op *= parseFloat(c2.opacity);
        if (c2.transform && c2.transform !== "none") { var m = new DOMMatrix(c2.transform); sc *= Math.hypot(m.a, m.b); }
        node = node.parentNode;
      }
      return op < 0.85 ? null : { cs: cs, sc: sc };
    }
    function zones(rec, r) {
      if (r.bottom > S.bottom + 2) { rec.low++; rec.maxBottom = Math.max(rec.maxBottom, r.bottom); }
      if (r.top < S.top - 2) { rec.high++; rec.minTop = Math.min(rec.minTop, r.top); }
      if (r.right > S.right + 2) { rec.right++; rec.maxRight = Math.max(rec.maxRight, r.right); }
    }
    for (i = 0; i <= n; i++) {
      tl.time(Math.min(dur - 1 / K.FPS, 0.1 + i * (dur - 0.1) / n), true);
      var at = i * dur / n;
      all.forEach(function (el) {
        var sh = shown(el);
        if (!sh) return;
        var r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.right < 0 || r.left > K.W || r.top > K.H || r.bottom < 0) return;
        var px = parseFloat(sh.cs.fontSize) * sh.sc, rec = seen.get(el);
        if (!rec) { rec = { kind: "text", text: el.textContent.trim().slice(0, 40), small: 0, mid: 0, minPx: 1e9, low: 0, high: 0, right: 0, out: 0, maxBottom: 0, minTop: 1e9, maxRight: 0, at: at, ess: el.matches(ESS) || !!el.closest(ESS) }; seen.set(el, rec); }
        if (px < K.MIN_LABEL - 0.4) { rec.small++; rec.minPx = Math.min(rec.minPx, px); }
        else if (rec.ess && px < K.MIN_TEXT - 0.4) { rec.mid++; rec.minPx = Math.min(rec.minPx, px); }
        zones(rec, r);
        if (r.left < -2 || r.right > K.W + 2) rec.out++;
      });
      objs.forEach(function (el) {
        var sh = shown(el);
        if (!sh) return;
        var r;
        if (el.classList.contains("k-person")) {      /* the drawn figure, not its generous box */
          r = null;
          Array.prototype.forEach.call(el.querySelectorAll("path.kp-shape,path.kp-tube-fill"), function (p) {
            var q = getComputedStyle(p);
            if (q.display === "none" || q.visibility === "hidden" || parseFloat(q.opacity) < 0.5) return;
            var b = p.getBoundingClientRect();
            if (b.width < 1 && b.height < 1) return;
            r = r ? { left: Math.min(r.left, b.left), top: Math.min(r.top, b.top), right: Math.max(r.right, b.right), bottom: Math.max(r.bottom, b.bottom) } : { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
          });
          if (!r) return;
        } else r = el.getBoundingClientRect();
        if (r.right - r.left < 2 || r.bottom - r.top < 2 || r.right < 0 || r.left > K.W || r.top > K.H || r.bottom < 0) return;
        var rec = seen.get(el);
        if (!rec) { rec = { kind: "object", text: el.id || el.className.toString().split(" ")[0], small: 0, mid: 0, minPx: 1e9, low: 0, high: 0, right: 0, out: 0, maxBottom: 0, minTop: 1e9, maxRight: 0, at: at, ess: false }; seen.set(el, rec); }
        zones(rec, r);
      });
    }
    tl.time(t0, true);
    if (pv) root.style.setProperty("visibility", pv, pi); else root.style.removeProperty("visibility");
    K.textIssues = [];
    seen.forEach(function (r) {
      var what = r.kind === "text" ? "text" : "essential object", nm = ' "' + r.text + '"', from = " (from about " + r.at.toFixed(1) + " s)";
      if (r.small >= 2) K.textIssues.push("[kit] text under " + K.MIN_LABEL + " px:" + nm + " shows at " + r.minPx.toFixed(1) + " px" + from + ". Raise the size or the zoom (essential text " + K.MIN_TEXT + " px, small labels " + K.MIN_LABEL + " px).");
      else if (r.mid >= 2) console.warn("[kit] essential text under " + K.MIN_TEXT + " px:" + nm + " at " + r.minPx.toFixed(1) + " px" + from);
      if (r.low >= 2) K.textIssues.push("[kit] " + what + " in the bottom " + (K.H - S.bottom) + " px (Shorts interface, below y " + S.bottom + "):" + nm + " reaches y " + Math.round(r.maxBottom) + from + ". Keep essential content above y " + S.bottom + "; mark an unavoidable exception with data-kit-ok.");
      if (r.high >= 2) K.textIssues.push("[kit] " + what + " in the top " + S.top + " px (Shorts interface, above y " + S.top + "):" + nm + " starts at y " + Math.round(r.minTop) + from + ".");
      if (r.right >= 2) K.textIssues.push("[kit] " + what + " in the right-hand " + (K.W - S.right) + " px strip (Shorts buttons, right of x " + S.right + "):" + nm + " reaches x " + Math.round(r.maxRight) + from + ".");
      if (r.out >= 2) K.textIssues.push("[kit] text leaves the frame:" + nm + from + ".");
    });
    K.textIssues.forEach(K.fail);
  };

  /* K.essential(handle): tags an object so the safe-area scan checks it (text and persons are checked without it) */
  K.essential = function (hd) { elOf(hd).setAttribute("data-essential", ""); return hd; };

  /* K.ground(tl, t, 'poster', {dur}) : change the ground. dur 0 (or K.tx.cut) is a hard cut; call in chronological order */
  K.ground = function (tl, t, name, o) {
    o = o || {};
    var dur = o.dur == null ? 0.5 : o.dur, old = K._ground;
    if (name === old) return t;
    if (!K._g[name]) throw new Error("[kit] unknown ground " + name + " (test, poster, doodle)");
    var z = ++K._gz, d1 = Math.max(0.001, dur);
    tl.set(K._g[name], { zIndex: z }, t);
    ft(tl, K._g[name], { opacity: 0 }, { opacity: 1, duration: d1, ease: "power1.inOut" }, t);
    ft(tl, K._g[old], { opacity: 1 }, { opacity: 0, duration: 0.02, ease: "none" }, t + d1);
    if (HUDCOL[name] !== K._hudCol) { ft(tl, K.hudEl, { color: K._hudCol }, { color: HUDCOL[name], duration: d1, ease: "power1.inOut" }, t); K._hudCol = HUDCOL[name]; }
    K._ground = name;
    return t + d1;
  };

  /* HUD: K.hud(tl,t,false) hides the wordmark (when one was asked for), K.hud(tl,t,true) shows it */
  K.hud = function (tl, t, on, o) {
    o = o || {};
    ft(tl, K.hudEl, { autoAlpha: on ? 0 : 1 }, { autoAlpha: on ? 1 : 0, duration: o.dur || 0.4, ease: "power1.inOut" }, t);
  };

  /* scenes: a 1080x1920 "place" in the world. K.scene('a',{x:0,y:0,shown:true,ink:true}) ; K.show / K.hide / K.tx.cut
     shown:true = visible from frame 0 (the first scene of a Short). ink:true = ink on paper colours (poster and doodle grounds). */
  K.scene = function (name, o) {
    o = o || {};
    var el = mk("div", "k-scene", K.worldEl);
    el.id = "sc-" + name;
    var hd = { el: el, name: name, x: o.x || 0, y: o.y || 0, w: o.w || K.W, h: o.h || K.H, rot: 0, parent: null, pose: { x: 0, y: 0, scale: 1, rot: 0 }, shown: !!o.shown };
    px(el, { left: hd.x, top: hd.y, width: hd.w, height: hd.h });
    if (o.ink) el.classList.add("k-ink");
    if (o.shown) { el.style.opacity = "1"; el.style.visibility = "visible"; }
    REG.set(el, hd);
    K._scenes.push(hd);
    return hd;
  };
  K.show = function (tl, t, sc, o) {
    o = o || {};
    var hd = H(sc), dur = o.dur == null ? 0.4 : o.dur;
    if (hd.shown && t <= 0) return t;                      /* a scene made with {shown:true} is already there at frame 0 */
    if (dur <= 0) { tl.set(elOf(sc), { autoAlpha: 1, x: 0, y: 0 }, t); return t; }
    ft(tl, elOf(sc), { autoAlpha: 0, x: 0, y: 0 }, { autoAlpha: 1, x: 0, y: 0, duration: dur, ease: "power2.out" }, t);
    return t + dur;
  };
  K.hide = function (tl, t, sc, o) {
    o = o || {};
    var to = { autoAlpha: 0, duration: o.dur == null ? 0.5 : o.dur, ease: "power2.in" };
    if (o.to === "up") to.y = -50; if (o.to === "down") to.y = 50; if (o.to === "left") to.x = -80; if (o.to === "right") to.x = 80;
    ft(tl, elOf(sc), { autoAlpha: 1, x: 0, y: 0 }, to, t);
    return t + to.duration;
  };

  /* camera: the frame centre looks at world point (x,y) with a zoom. Poses are tracked at build time,
     so call camera moves in chronological order. */
  K.cam = {
    pose: { x: 540, y: 960, zoom: 1, rot: 0 },
    to: function (tl, t, p, o) {
      o = o || {};
      var a = K.cam.pose, b = { x: p.x == null ? a.x : p.x, y: p.y == null ? a.y : p.y, zoom: p.zoom == null ? a.zoom : p.zoom, rot: p.rot == null ? a.rot : p.rot };
      var dur = o.dur == null ? 1.4 : o.dur, ease = o.ease || "power2.inOut", CX = K.W / 2, CY = K.H / 2;
      ft(tl, K.worldEl, { x: CX - a.x, y: CY - a.y }, { x: CX - b.x, y: CY - b.y, duration: dur, ease: ease }, t);
      ft(tl, K.camEl, { scale: a.zoom, rotation: a.rot }, { scale: b.zoom, rotation: b.rot, duration: dur, ease: ease }, t);
      K.cam.pose = b;
      return t + dur;
    },
    set: function (tl, t, p) { return K.cam.to(tl, t, p, { dur: 0.001, ease: "none" }); },
    /* frame a handle (or {x,y,w,h} in world px) with padding */
    focus: function (tl, t, target, o) {
      o = o || {};
      var r = target.el || target.nodeType ? K.worldRect(target) : target, pad = o.pad == null ? 100 : o.pad;
      var z = Math.min((K.W - 2 * pad) / Math.max(1, r.w), (K.H - 2 * pad) / Math.max(1, r.h), o.maxZoom || 2.4);
      return K.cam.to(tl, t, { x: r.x + r.w / 2 + (o.dx || 0), y: r.y + r.h / 2 + (o.dy || 0), zoom: o.zoom || z, rot: o.rot }, o);
    },
    /* look at a whole scene at zoom 1 */
    scene: function (tl, t, sc, o) { sc = H(sc); return K.cam.to(tl, t, { x: sc.x + sc.w / 2, y: sc.y + sc.h / 2, zoom: (o && o.zoom) || 1, rot: 0 }, o); }
  };

  /* ---------- generic motion ---------- */
  /* K.enter(tl,t,handle,{from:'left|right|top|bottom|fade|pop|drop', dur, dist, rot, ease}) */
  K.enter = function (tl, t, hd, o) {
    o = o || {};
    hd = H(hd);
    var p = hd.pose, from = o.from || "bottom", dur = o.dur == null ? 0.9 : o.dur, ease = o.ease || "power3.out";
    var f = { x: p.x, y: p.y, rotation: p.rot, scale: p.scale }, tw = o.rot == null ? 5.5 : o.rot;
    if (from === "left") { f.x -= o.dist || 380; f.rotation -= tw; }
    else if (from === "right") { f.x += o.dist || 380; f.rotation += tw; }
    else if (from === "top") { f.y -= o.dist || 90; f.rotation += tw * 0.45; }
    else if (from === "bottom") { f.y += o.dist || 90; f.rotation -= tw * 0.45; }
    else if (from === "pop") { f.scale = p.scale * 0.3; ease = o.ease || "back.out(2)"; if (o.dur == null) dur = 0.5; }
    else if (from === "drop") { f.scale = p.scale * 1.22; f.y -= 34; f.rotation += tw * 0.5; ease = o.ease || "power3.out"; if (o.dur == null) dur = 0.55; }
    if (from !== "fade") ft(tl, hd.el, f, { x: p.x, y: p.y, rotation: p.rot, scale: p.scale, duration: dur, ease: ease }, t);
    ft(tl, hd.el, { opacity: 0 }, { opacity: o.opacity == null ? 1 : o.opacity, duration: Math.min(0.45, dur), ease: "power2.out" }, t);
    return t + dur;
  };
  /* K.exit(tl,t,handle,{to:'top|bottom|left|right|fade', dur}) */
  K.exit = function (tl, t, hd, o) {
    o = o || {};
    hd = H(hd);
    var p = hd.pose, to = o.to || "top", dur = o.dur == null ? 0.6 : o.dur;
    var e = { x: p.x, y: p.y, rotation: p.rot, duration: dur, ease: o.ease || "power2.in" };
    if (to === "top") e.y -= o.dist || 70; else if (to === "bottom") e.y += o.dist || 70;
    else if (to === "left") { e.x -= o.dist || 420; e.rotation -= 6; } else if (to === "right") { e.x += o.dist || 420; e.rotation += 6; }
    if (to !== "fade") ft(tl, hd.el, { x: p.x, y: p.y, rotation: p.rot }, e, t);
    ft(tl, hd.el, { opacity: 1 }, { opacity: 0, duration: dur, ease: "power2.in" }, t);
    return t + dur;
  };
  /* K.move(tl,t,handle,{dx,dy,scale,rot,dur,ease}) : move relative to the rest place (pose is tracked) */
  K.move = function (tl, t, hd, o) {
    hd = H(hd);
    var a = hd.pose, b = { x: o.dx == null ? a.x : o.dx, y: o.dy == null ? a.y : o.dy, scale: o.scale == null ? a.scale : o.scale, rot: o.rot == null ? a.rot : o.rot };
    var dur = o.dur == null ? 0.9 : o.dur;
    ft(tl, hd.el, { x: a.x, y: a.y, scale: a.scale, rotation: a.rot }, { x: b.x, y: b.y, scale: b.scale, rotation: b.rot, duration: dur, ease: o.ease || "power3.inOut" }, t);
    hd.pose = b;
    return t + dur;
  };
  /* fades for plain children: K.fadeIn(tl,t,target(s),{dur,y,stagger}) / K.fadeOut */
  K.fadeIn = function (tl, t, target, o) {
    o = o || {};
    var from = { opacity: 0 }, to = { opacity: o.opacity == null ? 1 : o.opacity, duration: o.dur == null ? 0.6 : o.dur, ease: o.ease || "power2.out" };
    if (o.y !== 0) { from.y = o.y == null ? 22 : o.y; to.y = 0; }
    if (o.stagger) to.stagger = o.stagger;
    ft(tl, els(target), from, to, t);
    return t + to.duration;
  };
  K.fadeOut = function (tl, t, target, o) {
    o = o || {};
    var to = { opacity: 0, duration: o.dur == null ? 0.5 : o.dur, ease: "power2.in" };
    if (o.stagger) to.stagger = o.stagger;
    ft(tl, els(target), { opacity: o.from == null ? 1 : o.from }, to, t);
    return t + to.duration;
  };
  /* draw a stroke made with K.drawable(): K.draw(tl,t,pathOrPaths,{dur,ease,stagger}) ; K.undraw */
  K.draw = function (tl, t, p, o) {
    o = o || {};
    var to = { strokeDashoffset: 0, duration: o.dur == null ? 0.8 : o.dur, ease: o.ease || K.pen, autoRound: false };
    if (o.stagger) to.stagger = o.stagger;
    ft(tl, els(p), { strokeDashoffset: DHIDE }, to, t);
    return t + to.duration;
  };
  K.undraw = function (tl, t, p, o) {
    o = o || {};
    ft(tl, els(p), { strokeDashoffset: 0 }, { strokeDashoffset: DHIDE, duration: o.dur == null ? 0.5 : o.dur, ease: o.ease || K.pen, autoRound: false }, t);
  };

  /* ---------- transitions ---------- */
  K.tx = {
    /* HARD CUT (the Shorts default): a goes, b is there on the same frame. K.tx.cut(tl,t,a,b,{ground:'poster',cam:{...}}) ; a or b may be null.
       b's own objects still make their entrances (they start hidden); a ground change is a cut too. */
    cut: function (tl, t, a, b, o) {
      o = o || {};
      if (a) tl.set(elOf(a), { autoAlpha: 0 }, t);
      if (b) tl.set(elOf(b), { autoAlpha: 1, x: 0, y: 0 }, t);
      if (o.ground) K.ground(tl, t, o.ground, { dur: 0.001 });
      if (o.cam) K.cam.set(tl, t, o.cam);
      return t;
    },
    /* the outgoing scene slides up and fades, the next one fades in (its objects make their own entrances) */
    slideOff: function (tl, t, a, b, o) {
      o = o || {};
      K.hide(tl, t, a, { to: o.to || "up", dur: o.dur || 0.6 });
      if (b) K.show(tl, t + (o.gap == null ? 0.4 : o.gap), b, { dur: 0.4 });
      return t + (o.gap == null ? 0.4 : o.gap) + 0.4;
    },
    /* both scenes travel together: a leaves to one side while b arrives from the other */
    push: function (tl, t, a, b, o) {
      o = o || {};
      var dir = o.dir || "left", dur = o.dur || 0.6, ease = o.ease || "power3.inOut";
      var dx = dir === "left" ? -K.W : dir === "right" ? K.W : 0, dy = dir === "up" ? -K.H : dir === "down" ? K.H : 0;
      ft(tl, elOf(a), { x: 0, y: 0, autoAlpha: 1 }, { x: dx, y: dy, autoAlpha: 1, duration: dur, ease: ease }, t);
      tl.set(elOf(a), { autoAlpha: 0 }, t + dur);
      ft(tl, elOf(b), { x: -dx, y: -dy, autoAlpha: 1 }, { x: 0, y: 0, autoAlpha: 1, duration: dur, ease: ease }, t);
      return t + dur;
    },
    /* cross-fade through a flat colour (default: the colour of the ground you are leaving) */
    through: function (tl, t, a, b, o) {
      o = o || {};
      var dur = o.dur || 0.5, half = dur / 2, c = o.color || getComputedStyle(K._g[K._ground]).backgroundColor;
      tl.set(K._fade, { backgroundColor: c }, t);
      ft(tl, K._fade, { opacity: 0 }, { opacity: 1, duration: half, ease: "power1.in" }, t);
      if (a) tl.set(elOf(a), { autoAlpha: 0 }, t + half);
      if (b) tl.set(elOf(b), { autoAlpha: 1, x: 0, y: 0 }, t + half);
      if (o.ground) K.ground(tl, t + half - 0.02, o.ground, { dur: 0.04 });
      if (o.cam) K.cam.set(tl, t + half, o.cam);
      ft(tl, K._fade, { opacity: 1 }, { opacity: 0, duration: half, ease: "power1.out" }, t + half + 0.02);
      return t + dur;
    },
    /* match-cut helper: move an object so it takes the place/size of a target handle or {x,y,w,h,rot}
       given in the SAME parent coordinates (or in world coordinates with {world:true}) */
    match: function (tl, t, hd, target, o) {
      o = o || {};
      hd = H(hd);
      var r = target.el ? { x: target.x, y: target.y, w: target.w, h: target.h, rot: target.rot } : target, me = hd;
      if (o.world || (target.el && target.parent !== hd.parent)) { var wr = K.worldRect(hd); me = { x: wr.x, y: wr.y, w: hd.w, h: hd.h }; if (target.el) { var tr = K.worldRect(target); r = { x: tr.x, y: tr.y, w: tr.w, h: tr.h, rot: target.rot }; } }
      var sc = r.w && me.w ? r.w / me.w : 1;
      return K.move(tl, t, hd, { dx: r.x + (r.w || me.w * sc) / 2 - (me.x + me.w / 2), dy: r.y + (r.h || me.h * sc) / 2 - (me.y + me.h / 2), scale: sc, rot: r.rot == null ? hd.pose.rot : r.rot, dur: o.dur || 1.0, ease: o.ease || "power3.inOut" });
    }
  };

  /* =====================================================================
     3. PAPER OBJECTS
     ===================================================================== */
  /* ruled sheet: K.sheet(parent,{x,y,w,h,rot,pitch,off,margin,rules,onPaper}) ; sheet.ruleY(n) = y of rule n */
  K.sheet = function (parent, o) {
    var hd = obj(parent, "k-paper" + (o.onPaper ? " k-onpaper" : ""), o);
    hd.pitch = o.pitch || 90;
    hd.off = o.off == null ? Math.round(hd.pitch * 0.74) : o.off;
    var clip = mk("div", "k-clip", hd.el);
    if (o.rules !== false) { var r = mk("div", "k-rules", clip); r.style.setProperty("--pitch", hd.pitch + "px"); r.style.setProperty("--off", hd.off + "px"); }
    if (o.margin !== false) { var m = mk("div", "k-margin", clip); m.style.left = (o.margin == null ? Math.round(hd.w * 0.078) : o.margin) + "px"; hd.marginX = parseFloat(m.style.left); }
    hd.ruleY = function (n) { return hd.off + n * hd.pitch - 1; };
    return hd;
  };

  /* index card: K.card(parent,{x,y,w,h,rot,pitch}) (rounded, red top line, blue rules below) */
  K.card = function (parent, o) {
    var pitch = o.pitch || 64, top = o.top || Math.round(pitch * 1.25);
    var hd = obj(parent, "k-paper k-card", o);
    hd.pitch = pitch; hd.off = top + pitch;
    var clip = mk("div", "k-clip", hd.el); clip.style.borderRadius = "10px";
    var r = mk("div", "k-rules", clip); r.style.setProperty("--pitch", pitch + "px"); r.style.setProperty("--off", (top + pitch) + "px"); r.style.top = top + "px";
    var tp = mk("div", "k-cardtop", clip); tp.style.top = top + "px";
    hd.ruleY = function (n) { return top + (n + 1) * pitch - 1; };
    hd.titleY = top;
    return hd;
  };

  /* torn note: K.note(parent,{x,y,w,h,rot,seed,edge:'bottom'|'top'|'both'}) */
  K.note = function (parent, o) {
    var hd = obj(parent, "k-note", o), r = K.rng(o.seed || 5), edge = o.edge || "bottom", pts = [], n = Math.max(8, Math.round(hd.w / 26)), i, d = Math.min(16, hd.h * 0.06);
    if (edge === "top" || edge === "both") { for (i = 0; i <= n; i++) pts.push(f1(i / n * 100) + "% " + f1(r() * d) + "px"); } else pts.push("0% 0%", "100% 0%");
    if (edge === "bottom" || edge === "both") { for (i = n; i >= 0; i--) pts.push(f1(i / n * 100) + "% calc(100% - " + f1(r() * d) + "px)"); } else pts.push("100% 100%", "0% 100%");
    var inner = mk("div", "k-fill", hd.el);
    inner.style.background = "linear-gradient(180deg,#f3ecd9 0%,#e9dfc8 100%)";
    inner.style.clipPath = "polygon(" + pts.join(",") + ")";
    hd.el.style.background = "none";
    return hd;
  };

  /* sticky label (short handwritten label only): K.sticky(parent,{x,y,w,h,rot,text,size}) */
  K.sticky = function (parent, o) {
    var hd = obj(parent, "k-sticky", { x: o.x, y: o.y, w: o.w || 260, h: o.h || 220, rot: o.rot == null ? -4 : o.rot, show: o.show, id: o.id });
    hd.el.textContent = o.text || "";
    hd.el.style.fontSize = (o.size || 54) + "px";
    hd.el.style.webkitTextStroke = f1((o.size || 54) * 0.016) + "px currentColor";
    return hd;
  };

  /* tape / pin: children of a paper object. K.tape(sheet,{at:'tl|tr|bl|br|top',rot}) ; K.pin(sheet,{x,y}) */
  K.tape = function (hd, o) {
    o = o || {};
    hd = H(hd);
    var e = mk("div", "k-tape", hd.el), at = o.at || "tl", w = o.w || 150;
    e.style.width = w + "px";
    var pos = { tl: [-44, 20, -38], tr: [hd.w - w + 44, 20, 38], bl: [-44, hd.h - 66, 38], br: [hd.w - w + 44, hd.h - 66, -38], top: [hd.w / 2 - w / 2, -24, -3] }[at];
    px(e, { left: o.x == null ? pos[0] : o.x, top: o.y == null ? pos[1] : o.y });
    gsap.set(e, { rotation: o.rot == null ? pos[2] : o.rot });
    var th = { el: e, x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: w, h: 46, rot: o.rot == null ? pos[2] : o.rot, parent: hd };
    th.pose = { x: 0, y: 0, scale: 1, rot: th.rot };
    if (o.hidden) e.style.opacity = "0";
    REG.set(e, th);
    return th;
  };
  K.pin = function (hd, o) {
    o = o || {};
    hd = H(hd);
    var e = mk("div", "k-pin", hd.el);
    px(e, { left: o.x == null ? hd.w / 2 - 19 : o.x, top: o.y == null ? 14 : o.y });
    var ph = { el: e, x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: 38, h: 38, rot: 0, parent: hd, pose: { x: 0, y: 0, scale: 1, rot: 0 } };
    if (o.hidden) e.style.opacity = "0";
    REG.set(e, ph);
    return ph;
  };

  /* archive print (white border photo). A credit is mandatory when a picture is shown.
     K.print(parent,{x,y,w,h,rot,src,alt,credit,border,captionH}) ; print.captionXY = where a handwritten caption goes */
  K.print = function (parent, o) {
    var hd = obj(parent, "k-print", o), b = o.border || 40, ch = o.captionH == null ? 162 : o.captionH;
    var ph = mk("div", "k-photo", hd.el);
    ph.setAttribute("data-layout-allow-overflow", "");
    px(ph, { left: b, top: b, width: hd.w - 2 * b, height: hd.h - b - ch });
    if (o.src) {
      if (!o.credit) throw new Error("[kit] K.print: a credit line is required for every picture (e.g. credit:'Photo: <owner>')");
      var im = mk("img", "", ph); im.src = o.src; im.alt = o.alt || ""; hd.img = im;
    }
    if (o.credit) { var c = mk("div", "k-credit", hd.el, o.credit); px(c, { right: b, bottom: 16 }); }
    hd.photo = ph;
    hd.captionXY = { x: b + 6, y: hd.h - ch + 30 };
    /* slow push-in on the picture: print.kenBurns(tl,t,dur,{to:1.07}) */
    hd.kenBurns = function (tl, t, dur, k) { if (hd.img) ft(tl, hd.img, { scale: 1 }, { scale: (k && k.to) || 1.07, duration: dur, ease: "none", transformOrigin: (k && k.origin) || "50% 40%" }, t); };
    return hd;
  };

  /* calendar page with tear-off leaves. K.calendar(parent,{x,y,w,rot,dates:[{month,day,year},...]})
     cal.flipIn(tl,t) ; cal.next(tl,t) tears the top leaf off and shows the next date */
  K.calendar = function (parent, o) {
    var w = o.w || 300, hh = Math.round(w * 1.12), dates = o.dates || [{ month: o.month, day: o.day, year: o.year }];
    var hd = obj(parent, "k-cal", { x: o.x, y: o.y, w: w, h: hh, rot: o.rot, show: o.show, id: o.id });
    var band = Math.round(hh * 0.24), ms = Math.max(40, Math.round(w * 0.105)), ys = Math.max(40, Math.round(w * 0.1));
    hd.leaves = [];
    for (var i = dates.length - 1; i >= 0; i--) {
      var d = dates[i], leaf = mk("div", "k-fill", hd.el);
      leaf.style.borderRadius = "14px"; leaf.style.background = "linear-gradient(180deg,#f3ecd9 0%,#e8dec6 100%)";
      if (i < dates.length - 1) leaf.style.boxShadow = "0 6px 10px rgba(0,0,0,.18)";
      var m = mk("div", "k-cal-month", leaf, d.month || ""); px(m, { height: band, fontSize: ms });
      var dy = mk("div", "k-cal-day", leaf, d.day == null ? "" : String(d.day)); px(dy, { top: band + Math.round(hh * 0.07), fontSize: Math.round(w * 0.44) });
      var yr = mk("div", "k-cal-year", leaf, d.year == null ? "" : String(d.year)); px(yr, { bottom: Math.round(hh * 0.075), fontSize: ys });
      if (i > 0) leaf.style.visibility = "hidden";      /* leaves underneath stay hidden until the one above is torn off */
      hd.leaves[i] = leaf;
    }
    /* binder rings end above the month text so they never cover it */
    [0.26, 0.74].forEach(function (fx) { var r = mk("div", "k-cal-ring", hd.el); px(r, { left: Math.round(w * fx - 8), top: -14, height: 14 + Math.round(band * 0.17) }); });
    hd._leaf = 0;
    hd.flipIn = function (tl, t, k) {
      k = k || {};
      ft(tl, hd.el, { rotationX: -88, transformPerspective: 900, transformOrigin: "50% 0%" }, { rotationX: 0, transformPerspective: 900, transformOrigin: "50% 0%", duration: k.dur || 0.8, ease: "back.out(1.5)" }, t);
      ft(tl, hd.el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, t);
      return t + (k.dur || 0.8);
    };
    hd.next = function (tl, t, k) {
      k = k || {};
      var leaf = hd.leaves[hd._leaf++];
      if (!hd.leaves[hd._leaf]) throw new Error("[kit] calendar: no further date to show");
      tl.set(hd.leaves[hd._leaf], { visibility: "visible" }, t);
      ft(tl, leaf, { rotationX: 0, y: 0, opacity: 1, transformPerspective: 900, transformOrigin: "50% 0%" }, { rotationX: 78, y: -10, opacity: 1, transformPerspective: 900, transformOrigin: "50% 0%", duration: k.dur || 0.5, ease: "power2.in" }, t);
      ft(tl, leaf, { opacity: 1 }, { opacity: 0, duration: 0.14, ease: "none" }, t + (k.dur || 0.5) - 0.14);
      return t + (k.dur || 0.5);
    };
    return hd;
  };

  /* manila folder with a labelled tab: K.folder(parent,{x,y,w,h,rot,label,tabW,tabX}) ; folder.body takes children */
  K.folder = function (parent, o) {
    var hd = obj(parent, "k-folder", o), th = 56, tw = o.tabW || Math.max(240, (o.label || "").length * 24 + 70);
    var tab = mk("div", "k-folder-tab", hd.el, o.label || ""); px(tab, { left: o.tabX == null ? 40 : o.tabX, width: tw, height: th + 6, fontSize: 40 });
    var body = mk("div", "k-folder-body", hd.el); body.style.top = th + "px";
    hd.body = body; hd.tab = tab;
    return hd;
  };

  /* =====================================================================
     4. HANDWRITING
     ===================================================================== */
  var HAND_BASE = 0.7;      /* baseline of Kalam Light as a fraction of the font size below the top of a line-height:1 box (the v1 handwriting face: 0.883) */
  var HAND_SHOWN = "inset(-30% -3% -30% -3%)", HAND_HIDDEN = "inset(-30% 101% -30% -3%)";
  /* K.hand(parent,text,{x,y,size,color:'ink|soft|accent|cream',rot,line}) creates an unwritten line.
     On a K.sheet, {line:n} puts the text on rule n (x defaults to just right of the margin). */
  K.hand = function (parent, text, o) {
    o = o || {};
    var size = o.size || 86, p = parentHandle(parent), y = o.y || 0, x = o.x;
    if (o.line != null && p && p.ruleY) y = Math.round(p.ruleY(o.line) - size * HAND_BASE);
    if (x == null) x = p && p.marginX ? p.marginX + Math.round(size * 0.45) : 0;
    var hd = obj(parent, "k-hand" + (o.color === "soft" ? " k-soft" : o.color === "accent" ? " k-accent" : o.color === "cream" ? " k-cream" : ""), { x: x, y: y, rot: o.rot, show: true, id: o.id });
    if (o.color === "accent") { K._accentUsed = true; if (o.ink || (p && p.el && /k-paper|k-ink/.test(p.el.className))) hd.el.style.color = K.C.accentInk; }
    hd.el.textContent = text;
    hd.el.style.fontSize = size + "px";
    hd.el.style.webkitTextStroke = f1(Math.max(1.1, size * 0.017)) + "px currentColor";
    hd.size = size; hd.text = text;
    return hd;
  };
  /* K.write(tl,t,parent,text,opts) creates the line and writes it on; K.write(tl,t,handHandle,{dur}) writes an existing one.
     Returns the handle; handle.end is when the pen stops. */
  K.write = function (tl, t, parent, text, o) {
    var hd;
    if (typeof text === "string") hd = K.hand(parent, text, o); else { hd = H(parent); o = text; }
    o = o || {};
    var dur = o.dur || Math.max(0.5, (hd.text || "").length * 0.075);
    ft(tl, hd.el, { clipPath: HAND_HIDDEN }, { clipPath: HAND_SHOWN, duration: dur, ease: o.ease || K.pen }, t);
    hd.end = t + dur;
    return hd;
  };
  /* several lines, one after another: K.writeLines(tl,t,sheet,['a','b'],{line:1,size,gap,x}) -> [handles], last.end */
  K.writeLines = function (tl, t, parent, lines, o) {
    o = o || {};
    var out = [], at = t;
    lines.forEach(function (s, i) {
      var k = {}; for (var a in o) k[a] = o[a];
      if (o.line != null) k.line = o.line + i * (o.step || 1); else k.y = (o.y || 0) + i * (o.pitch || (o.size || 86) * 1.5);
      delete k.dur;
      var times = o.at;
      var hd = K.write(tl, times ? times[i] : at, parent, s, k);
      at = hd.end + (o.gap == null ? 0.3 : o.gap);
      out.push(hd);
    });
    return out;
  };

  /* unreadable, seeded scribble that draws on like handwriting.
     K.scribble(parent,{x,y,w,lines,pitch,seed,xh,stroke,color,last}) : y = baseline of the first line
     s.draw(tl,t,{dur,stagger,from,to}) ; s.mark(tl,t,{line,from,to,kind:'highlight|underline|circle|strike',color:'ink2|accent|<css>',dur}) */
  function scribblePath(r, w, base, xh) {
    var d = "", x = 0, i;
    while (x < w - xh * 1.6) {
      var letters = 2 + Math.floor(r() * 6), pts = [[x, base - xh * 0.25 * r()]];
      for (i = 0; i < letters && x < w - xh * 0.6; i++) {
        var adv = xh * (0.62 + r() * 0.5), k = r();
        var top = k > 0.8 ? base - xh * (1.75 + r() * 0.45) : base - xh * (0.75 + r() * 0.45);
        pts.push([x + adv * 0.45 + (r() - 0.3) * xh * 0.25, top]);
        pts.push([x + adv, k < 0.12 ? base + xh * (0.75 + r() * 0.4) : base + (r() - 0.5) * xh * 0.22]);
        x += adv;
      }
      d += "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
      for (i = 1; i < pts.length - 1; i++) d += " Q" + f1(pts[i][0]) + " " + f1(pts[i][1]) + " " + f1((pts[i][0] + pts[i + 1][0]) / 2) + " " + f1((pts[i][1] + pts[i + 1][1]) / 2);
      d += " L" + f1(pts[pts.length - 1][0]) + " " + f1(pts[pts.length - 1][1]);
      x += xh * (0.9 + r() * 0.7);
    }
    return d;
  }
  function wobble(r, x0, x1, y, amp) {
    var n = Math.max(2, Math.round((x1 - x0) / 60)), d = "M" + f1(x0) + " " + f1(y + (r() - 0.5) * amp), i;
    for (i = 1; i <= n; i++) d += " L" + f1(x0 + (x1 - x0) * i / n) + " " + f1(y + (r() - 0.5) * amp);
    return d;
  }
  K.scribble = function (parent, o) {
    o = o || {};
    var n = o.lines || 5, pitch = o.pitch || 62, xh = o.xh || pitch * 0.25, w = o.w || 300, r = K.rng(o.seed || 1);
    var stroke = o.stroke || K.clamp(xh * 0.2, 2.2, 6), color = col(o.color === "soft" ? "ink2" : o.color || "ink");
    var hd = obj(parent, "k-scribble", { x: o.x || 0, y: o.y || 0, w: w, h: (n - 1) * pitch, show: true, id: o.id });
    hd.el.setAttribute("data-layout-ignore", "");
    var under = svgIn(hd.el, w, Math.max(1, (n - 1) * pitch));
    hd.lines = []; hd.xh = xh; hd.pitch = pitch; hd.seed = o.seed || 1;
    for (var i = 0; i < n; i++) {
      var lw = i === n - 1 ? w * (o.last == null ? 0.62 : o.last) : w * (0.9 + r() * 0.1), hgt = xh * 5;
      var s = sv("svg", { "class": "k-scrline", width: w, height: hgt, viewBox: "0 0 " + w + " " + f1(hgt) }, hd.el);
      px(s, { left: 0, top: i * pitch - xh * 3 });
      var p = sv("path", { d: scribblePath(r, lw, xh * 3, xh), fill: "none", stroke: color, "stroke-width": f1(stroke), "stroke-linecap": "round", "stroke-linejoin": "round", transform: "skewX(-9) translate(" + f1(xh * 0.5) + " 0)" }, s);
      hd.lines.push({ el: s, path: p, y: i * pitch, w: lw });
    }
    var over = svgIn(hd.el, w, Math.max(1, (n - 1) * pitch));
    hd.draw = function (tl, t, k) {
      k = k || {};
      var a = k.from || 0, b = k.to == null ? n : k.to, dur = k.dur || 0.45, st = k.stagger == null ? 0.3 : k.stagger;
      for (var j = a; j < b; j++) ft(tl, hd.lines[j].el, { clipPath: "inset(-60% 101% -60% -3%)" }, { clipPath: "inset(-60% -3% -60% -3%)", duration: dur, ease: "none" }, t + (j - a) * st);
      return t + (b - a - 1) * st + dur;
    };
    /* geometry of a span of a line, in the scribble's own coordinates */
    hd.span = function (line, from, to) { var L = hd.lines[line]; return { x: L.w * (from || 0), w: L.w * ((to == null ? 1 : to) - (from || 0)), y: L.y - xh * 1.5, h: xh * 2.3, base: L.y }; };
    hd.mark = function (tl, t, k) {
      k = k || {};
      var sp = hd.span(k.line || 0, k.from, k.to), kind = k.kind || "highlight", c = k.color === "accent" ? (K._accentUsed = true, K.C.accentInk) : col(k.color || "ink2"), mr = K.rng((o.seed || 1) * 97 + (k.line || 0) * 13 + Math.round((k.from || 0) * 100)), p;
      var x0 = sp.x - xh * 0.3, x1 = sp.x + sp.w + xh * 0.3;
      if (kind === "highlight") p = sv("path", { d: wobble(mr, x0, x1, sp.base - xh * 0.45, xh * 0.25), fill: "none", stroke: c, "stroke-opacity": k.opacity || (k.color === "accent" ? 0.5 : 0.2), "stroke-width": f1(xh * 2.5), "stroke-linecap": "butt" }, under);
      else if (kind === "underline") p = sv("path", { d: wobble(mr, x0, x1, sp.base + xh * 0.75, xh * 0.3), fill: "none", stroke: c, "stroke-width": f1(Math.max(3, stroke * 1.25)), "stroke-linecap": "round" }, over);
      else if (kind === "strike") p = sv("path", { d: wobble(mr, x0, x1, sp.base - xh * 0.45, xh * 0.35), fill: "none", stroke: c, "stroke-width": f1(Math.max(3, stroke * 1.25)), "stroke-linecap": "round" }, over);
      else {
        var cx = (x0 + x1) / 2, cy = sp.base - xh * 0.4, rx = (x1 - x0) / 2 + xh * 0.5, ry = xh * 1.9, d = "", steps = 26;
        for (var j = 0; j <= steps + 2; j++) { var a = -2.6 + j / steps * Math.PI * 2, g = 1 + (mr() - 0.5) * 0.07 + j * 0.003; d += (j ? " L" : "M") + f1(cx + Math.cos(a) * rx * g) + " " + f1(cy + Math.sin(a) * ry * g); }
        p = sv("path", { d: d, fill: "none", stroke: c, "stroke-width": f1(Math.max(3, stroke * 1.25)), "stroke-linecap": "round", "stroke-linejoin": "round" }, over);
      }
      drawable(p);
      K.draw(tl, t, p, { dur: k.dur || (kind === "circle" ? 0.7 : 0.5) });
      p.rect = sp;
      return p;
    };
    return hd;
  };

  /* =====================================================================
     5. TYPESET
     ===================================================================== */
  /* statement card: K.statement(parent,{x,y,w,label,big,sub,bigSize,ink,accent}) ; s.in(tl,t) */
  K.statement = function (parent, o) {
    var hd = obj(parent, "k-statement", o);
    mk("div", "k-bar", hd.el);
    if (o.label) hd.lab = mk("div", "k-lab", hd.el, o.label);
    if (o.big) { hd.big = mk("div", "k-big", hd.el, o.big); if (o.bigSize) hd.big.style.fontSize = o.bigSize + "px"; if (!o.label) hd.big.style.marginTop = "0"; }
    if (o.sub) { hd.sub = mk("div", "k-sub", hd.el, o.sub); if (o.subSize) hd.sub.style.fontSize = o.subSize + "px"; }
    hd["in"] = function (tl, t, k) { k = k || {}; ft(tl, hd.el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: k.dur || 0.7, ease: "power2.out" }, t); return t + (k.dur || 0.7); };
    hd.out = function (tl, t, k) { return K.fadeOut(tl, t, hd.el, k); };
    return hd;
  };

  /* quote card with drawn quotation marks: K.quote(parent,{x,y,w,text,by,note,size,ink}) ; q.in(tl,t,{dur})
     Use only for words that are verified quotations; "note" is the place for "paraphrased from the published account". */
  K.quote = function (parent, o) {
    var size = o.size || 62, hd = obj(parent, "k-quote", { x: o.x, y: o.y, w: o.w || 780, rot: o.rot, show: true, ink: o.ink, accent: o.accent, id: o.id });
    /* the opening mark is the typeface's own glyph, revealed like a pen stroke (an outlined mark reads as "66") */
    var qm = mk("div", "k-qmark", hd.el, "“");
    px(qm, { fontSize: Math.round(size * 2.7), left: -Math.round(size * 0.12), top: -Math.round(size * 1.5) });
    hd.marks = [qm];
    var tx = mk("div", "k-qtext", hd.el); tx.style.fontSize = size + "px";
    hd.words = (o.text || "").split(/\s+/).map(function (wd, i, all) { var s = mk("span", "", tx, wd); s.style.display = "inline-block"; s.style.opacity = "0"; if (i < all.length - 1) tx.appendChild(document.createTextNode(" ")); return s; });
    if (o.by) hd.by = mk("div", "k-qby", hd.el, o.by);
    if (o.note) hd.note = mk("div", "k-qnote", hd.el, o.note);
    hd["in"] = function (tl, t, k) {
      k = k || {};
      ft(tl, qm, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: K.pen }, t);
      var dur = k.dur || Math.min(2.4, hd.words.length * 0.12), st = dur / Math.max(1, hd.words.length);
      ft(tl, hd.words, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: st }, t + 0.35);
      var e = t + 0.35 + dur + 0.3;
      if (hd.by) { K.fadeIn(tl, k.byAt || e, hd.by, { dur: 0.5, y: 10 }); e += 0.3; }
      if (hd.note) K.fadeIn(tl, k.noteAt || e, hd.note, { dur: 0.5, y: 10 });
      return e + 0.5;
    };
    return hd;
  };

  /* researcher name card (typographic, no photo): K.nameCard(parent,{x,y,w,name,role,meta,ink,accent}) ; n.in(tl,t) */
  K.nameCard = function (parent, o) {
    var hd = obj(parent, "k-name", o);
    hd.rule = mk("div", "k-name-rule", hd.el);
    mk("div", "k-name-name", hd.el, o.name || "");
    if (o.role) mk("div", "k-name-role", hd.el, o.role);
    if (o.meta) mk("div", "k-name-meta", hd.el, o.meta);
    hd["in"] = function (tl, t, k) {
      k = k || {};
      ft(tl, hd.el, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: k.dur || 0.7, ease: "power2.out" }, t);
      ft(tl, hd.rule, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, transformOrigin: "0% 50%", duration: 0.6, ease: "power3.out" }, t + 0.1);
      return t + (k.dur || 0.7);
    };
    return hd;
  };

  /* caption (italic) e.g. "paraphrased from the published account": K.caption(parent,{x,y,w,text,align,size,ink}) */
  K.caption = function (parent, o) {
    var hd = obj(parent, "k-caption", o);
    hd.el.textContent = o.text || "";
    if (o.align) hd.el.style.textAlign = o.align;
    if (o.size) hd.el.style.fontSize = o.size + "px";
    if (o.color) hd.el.style.color = col(o.color);
    return hd;
  };
  /* small source / credit tag or the mandatory chart label: K.tag(parent,{x,y,text,boxed,ink,right}) */
  K.tag = function (parent, o) {
    var hd = obj(parent, "k-tag" + (o.boxed ? " k-boxed" : ""), o);
    hd.el.textContent = o.text || "";
    if (o.right != null) { hd.el.style.left = "auto"; hd.el.style.right = o.right + "px"; }
    return hd;
  };
  /* lower-third fact chip, fixed to the frame (not moved by the camera): K.chip({label,text,x,y,accent}); default y 1130 keeps it above the captions ; c.in(tl,t) ; c.out(tl,t) */
  K.chip = function (o) {
    var hd = obj(o.parent || K.hudEl, "k-chip", { x: o.x == null ? 60 : o.x, y: o.y == null ? 1130 : o.y, accent: o.accent, id: o.id });
    if (o.label) mk("div", "k-chip-lab", hd.el, o.label);
    mk("div", "k-chip-text", hd.el, o.text || "");
    hd["in"] = function (tl, t) { ft(tl, hd.el, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, t); return t + 0.6; };
    hd.out = function (tl, t) { ft(tl, hd.el, { x: 0, opacity: 1 }, { x: -30, opacity: 0, duration: 0.4, ease: "power2.in" }, t); return t + 0.4; };
    return hd;
  };
  /* big-number counter: K.counter(parent,{x,y,w,to,decimals,prefix,suffix,commas,unit,source,size,align,ink,accent,count,from}) ; c.run(tl,t,{dur})
     DEFAULT: the final figure is shown whole from the first frame it appears (it fades in), because a count-up passes through values
     that are not data. count:true opts in to counting from "from" through intermediate values (only for a figure that is not a datum, or a
     schematic one); the kit then logs a warning when "source" is also given. "source" is the small source label under the number. */
  K.counter = function (parent, o) {
    var hd = obj(parent, "k-counter", o), size = o.size || 200, dec = o.decimals || 0, from = o.from || 0;
    if (o.align) hd.el.style.textAlign = o.align;
    function fmt(v) { var s = v.toFixed(dec); if (o.commas) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); return (o.prefix || "") + s + (o.suffix || ""); }
    var row = mk("div", "", hd.el); row.style.whiteSpace = "nowrap";
    var num = mk("span", "k-num", row, fmt(o.count ? from : o.to)); num.style.fontSize = size + "px";
    if (o.unit) { var u = mk("span", "k-unit", row, " " + o.unit); u.style.fontSize = Math.max(40, Math.round(size * 0.3)) + "px"; }
    if (o.source) mk("div", "k-src", hd.el, o.source);
    if (o.count && o.source) console.warn("[kit] K.counter counts through intermediate values although it has a source label: exact figures are shown whole");
    hd.num = num;
    hd.run = function (tl, t, k) {
      k = k || {};
      var st = { v: from }, dur = k.dur || 1.6;
      if (k.show !== false) ft(tl, hd.el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, t);
      if (!o.count) return t + 0.5;
      ft(tl, st, { v: from }, { v: o.to, duration: dur, ease: k.ease || "power2.out", onUpdate: function () { num.textContent = fmt(st.v); } }, t + 0.1);
      return t + 0.1 + dur;
    };
    return hd;
  };

  /* kinetic text. Markup inside the string:  *word* = emphasis in the accent colour ;  ~old~{new} = strike "old" and replace with "new".
     K.kinetic(parent,{x,y,w,text,size,weight:'bold|italic|regular',align,replace:'above|after',ink})
     k.rise(tl,t,{stagger,dur}) or k.rise(tl,[t0,t1,...]) (one time per word) ; k.strike(tl,t,i?) ; k.words = spans */
  K.kinetic = function (parent, o) {
    var size = o.size || 84, hd = obj(parent, "k-kin", { x: o.x, y: o.y, w: o.w || 780, rot: o.rot, show: true, ink: o.ink, accent: o.accent, id: o.id });
    px(hd.el, { fontSize: size });
    hd.el.style.fontWeight = o.weight === "italic" || o.weight === "regular" ? "400" : "700";
    if (o.weight === "italic") hd.el.style.fontStyle = "italic";
    if (o.align) hd.el.style.textAlign = o.align;
    if (o.lineHeight) hd.el.style.lineHeight = o.lineHeight;
    hd.words = []; hd.strikes = [];
    var re = /~([^~]+)~\{([^}]*)\}(\S*)|\*([^*]+)\*(\S*)|(\S+)/g, m, first = true;
    while ((m = re.exec(o.text || ""))) {
      if (!first) hd.el.appendChild(document.createTextNode(" "));
      first = false;
      var w = mk("span", "k-w", hd.el), core = mk("span", "k-core" + (m[4] ? " k-em" : ""), w, m[1] || m[4] || m[6]);
      if (m[3] || m[5]) w.appendChild(document.createTextNode(m[3] || m[5]));      /* punctuation stays attached: *word*, */
      hd.words.push(w);
      if (m[1]) {
        var line = mk("span", "k-strike", core), rep;
        if (o.replace === "after") { hd.el.appendChild(document.createTextNode(" ")); rep = mk("span", "k-rep k-rep-after", hd.el, m[2]); }
        else { rep = mk("span", "k-rep", core, m[2]); rep.style.fontSize = "0.8em"; }
        hd.strikes.push({ word: core, line: line, rep: rep });
      }
    }
    hd.strikes.forEach(function (s) { gsap.set(s.line, { scaleX: 0, transformOrigin: "0% 50%" }); if (o.replace !== "after") gsap.set(s.rep, { xPercent: -50 }); });
    hd.rise = function (tl, t, k) {
      k = k || {};
      if (Array.isArray(t)) { hd.words.forEach(function (w, i) { ft(tl, w, { opacity: 0, y: size * 0.4 }, { opacity: 1, y: 0, duration: k.dur || 0.5, ease: "power3.out" }, t[Math.min(i, t.length - 1)]); }); return t[t.length - 1] + 0.5; }
      ft(tl, hd.words, { opacity: 0, y: size * 0.4 }, { opacity: 1, y: 0, duration: k.dur || 0.55, ease: "power3.out", stagger: k.stagger == null ? 0.16 : k.stagger }, t);
      return t + (hd.words.length - 1) * (k.stagger == null ? 0.16 : k.stagger) + 0.55;
    };
    hd.strike = function (tl, t, i) {
      var s = hd.strikes[i || 0];
      ft(tl, s.line, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power2.inOut" }, t);
      ft(tl, s.word, { color: o.ink ? K.C.ink : K.C.cream }, { color: o.ink ? "#7d8190" : "#8f8676", duration: 0.35, ease: "none" }, t);
      ft(tl, s.rep, { opacity: 0, y: size * 0.25 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, t + 0.35);
      return t + 0.85;
    };
    hd.out = function (tl, t, k) { return K.fadeOut(tl, t, hd.el, k); };
    return hd;
  };

  /* =====================================================================
     6. DIAGRAMS  (all text is HTML, so sizes stay in real px)
     ===================================================================== */
  function line1(o) { return o && o.ink ? K.C.ink : K.C.cream2; }

  /* drawn marks -------------------------------------------------------- */
  /* any stroke you can describe as an SVG path, drawn on: K.ink(parent,d,{x,y,color,ink,stroke,dash}) ; color 'neutral' (default: cream, or ink with ink:true) | 'accent' | css ; K.draw(tl,t,k.path) */
  K.ink = function (parent, d, o) {
    o = o || {};
    var s = svgIn(parent, 10, 10); px(s, { left: o.x || 0, top: o.y || 0 });
    var p = sv("path", { d: d, fill: "none", stroke: tone(o), "stroke-width": o.stroke || 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
    if (o.dash) { p.setAttribute("stroke-dasharray", o.dash); p.setAttribute("opacity", "0"); } else drawable(p);
    return { el: s, path: p, draw: function (tl, t, k) { return o.dash ? K.fadeIn(tl, t, p, { dur: (k && k.dur) || 0.4, y: 0 }) : K.draw(tl, t, p, k); } };
  };
  /* hand-drawn arrow: K.arrow(parent,{from:[x,y],to:[x,y],bend,color,stroke,head}) ; a.draw(tl,t,{dur}) */
  K.arrow = function (parent, o) {
    var a = o.from, b = o.to, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, bend = o.bend == null ? len * 0.14 : o.bend;
    var cx = (a[0] + b[0]) / 2 - dy / len * bend, cy = (a[1] + b[1]) / 2 + dx / len * bend, ang = Math.atan2(b[1] - cy, b[0] - cx), hl = o.head || 26;
    var s = svgIn(parent, 10, 10), c = tone(o), sw = o.stroke || 5;
    var p = drawable(sv("path", { d: "M" + f1(a[0]) + " " + f1(a[1]) + " Q" + f1(cx) + " " + f1(cy) + " " + f1(b[0]) + " " + f1(b[1]), fill: "none", stroke: c, "stroke-width": sw, "stroke-linecap": "round" }, s));
    var hdp = sv("path", { d: "M" + f1(b[0] + Math.cos(ang + 2.6) * hl) + " " + f1(b[1] + Math.sin(ang + 2.6) * hl) + " L" + f1(b[0]) + " " + f1(b[1]) + " L" + f1(b[0] + Math.cos(ang - 2.6) * hl) + " " + f1(b[1] + Math.sin(ang - 2.6) * hl), fill: "none", stroke: c, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }, s);
    return { el: s, line: p, head: hdp, draw: function (tl, t, k) { var dur = (k && k.dur) || 0.7; K.draw(tl, t, p, { dur: dur }); ft(tl, hdp, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, t + dur - 0.1); return t + dur + 0.05; } };
  };
  /* drawn ring around a rectangle (e.g. circle one word): K.circle(parent,{x,y,w,h,color,stroke,seed}) ; c.draw(tl,t) */
  K.circle = function (parent, o) {
    var r = K.rng(o.seed || 9), cx = o.x + o.w / 2, cy = o.y + o.h / 2, rx = o.w / 2 + 18, ry = o.h / 2 + 14, d = "", steps = 30;
    for (var j = 0; j <= steps + 2; j++) { var a = -2.5 + j / steps * Math.PI * 2, g = 1 + (r() - 0.5) * 0.05 + j * 0.0025; d += (j ? " L" : "M") + f1(cx + Math.cos(a) * rx * g) + " " + f1(cy + Math.sin(a) * ry * g); }
    var k = K.ink(parent, d, { color: o.color, ink: o.ink, stroke: o.stroke || 6 });
    return k;
  };

  /* timeline ------------------------------------------------------------ */
  /* K.timeline(parent,{x,y,w,nodes:[{at:0..1,label,sub,side:'below|above'}],labelW,ink})   (x,y = left end of the axis)
     T.draw(tl,t) ; T.node(tl,t,i) ; T.stem(tl,t,i,{len}) ; T.marker(tl,t,{at}) ; T.moveMarker(tl,t,{to,dur}) ;
     T.bracket(tl,t,i,j,{label,rise,color}) ; colours are neutral; {color:'accent'} (on the timeline, a node or the marker) opts in ; T.px(at) = x in parent coordinates */
  K.timeline = function (parent, o) {
    var w = o.w || 1240, hd = obj(parent, "k-tl", { x: o.x, y: o.y, w: w, h: 1, show: true, ink: o.ink, id: o.id });
    var s = svgIn(hd.el, w, 10), c = line1(o), am = tone(o), lw = o.labelW || 520;
    hd.el.setAttribute("data-layout-allow-overflow", "");      /* labels sit above and below a 1 px high axis box on purpose */
    hd.axis = drawable(sv("path", { d: "M0 0 L" + w + " 0", fill: "none", stroke: c, "stroke-width": 5, "stroke-linecap": "round" }, s));
    hd.svg = s; hd.nodes = [];
    (o.nodes || []).forEach(function (n, i) {
      var x = n.at * w, dot = sv("circle", { cx: f1(x), cy: 0, r: n.r || 17, fill: n.color ? tone(o, n.color) : am, opacity: 0 }, s);
      var stem = sv("path", { d: "M" + f1(x) + " -17 V" + (-(n.stem || 86)), stroke: c, "stroke-width": 3, "stroke-dasharray": "6 8", opacity: 0 }, s);
      var lab = mk("div", "k-dlabel", hd.el);
      if (n.label) mk("div", "k-a", lab, n.label);
      if (n.sub) mk("div", "k-b", lab, n.sub);
      px(lab, { left: x - lw / 2, width: lw });
      if (n.side === "above") lab.style.bottom = "44px"; else lab.style.top = "40px";
      hd.nodes.push({ x: x, dot: dot, stem: stem, label: lab });
    });
    hd.px = function (at) { return hd.x + at * w; };
    hd.draw = function (tl, t, k) { return K.draw(tl, t, hd.axis, { dur: (k && k.dur) || 1.2 }); };
    hd.node = function (tl, t, i, k) {
      var n = hd.nodes[i];
      ft(tl, n.dot, { opacity: 0, scale: 0.2, svgOrigin: f1(n.x) + " 0" }, { opacity: 1, scale: 1, svgOrigin: f1(n.x) + " 0", duration: 0.4, ease: "back.out(2)" }, t);
      if (!k || k.label !== false) ft(tl, n.label, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, t + ((k && k.labelDelay) || 0.25));
      return t + 0.75;
    };
    hd.stem = function (tl, t, i) { ft(tl, hd.nodes[i].stem, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, t); return t + 0.3; };
    hd.marker = function (tl, t, k) {
      k = k || {};
      var g = sv("g", { opacity: 0 }, s);
      var mc = k.color ? tone(o, k.color) : am;
      sv("circle", { cx: 0, cy: 0, r: 30, fill: "none", stroke: mc, "stroke-width": 5 }, g);
      sv("path", { d: "M0 -40 V-76 M-12 -58 L0 -40 L12 -58", fill: "none", stroke: mc, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      hd._m = g; hd._mx = (k.at || 0) * w;
      gsap.set(g, { x: hd._mx });
      ft(tl, g, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, t);
      return g;
    };
    hd.moveMarker = function (tl, t, k) {
      var x1 = k.to * w, dur = k.dur || 1.4;
      ft(tl, hd._m, { x: hd._mx }, { x: x1, duration: dur, ease: k.ease || "power2.inOut" }, t);
      hd._mx = x1;
      return t + dur;
    };
    hd.bracket = function (tl, t, i, j, k) {
      k = k || {};
      var xa = hd.nodes[i].x, xb = hd.nodes[j].x, y0 = -(k.rise || 110), hh = 26;
      var p = drawable(sv("path", { d: "M" + f1(xa) + " " + (y0 + hh) + " V" + y0 + " H" + f1(xb) + " V" + (y0 + hh), fill: "none", stroke: k.color ? tone(o, k.color) : am, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, s));
      K.draw(tl, t, p, { dur: k.dur || 0.8 });
      if (k.label) {
        var lab = mk("div", "k-small", hd.el, k.label);
        lab.style.color = k.color ? tone(o, k.color) : am; lab.style.textAlign = "center";
        px(lab, { left: (xa + xb) / 2 - 300, width: 600, bottom: -y0 + 14 });
        K.fadeIn(tl, t + 0.5, lab, { dur: 0.5, y: 10 });
        p.label = lab;
      }
      return p;
    };
    return hd;
  };
  /* dial / gauge --------------------------------------------------------- */
  /* K.dial(parent,{x,y,w,min,max,title,scale5,ink}) ; d.in(tl,t) ; d.to(tl,t,value,{dur,ease})   value 0..1, or 1..5 with scale5 */
  K.dial = function (parent, o) {
    var w = o.w || 640, k = w / 640, hd = obj(parent, "k-dial", { x: o.x, y: o.y, w: w, h: Math.round(400 * k), ink: o.ink, id: o.id });
    var s = sv("svg", { "class": "k-svg", width: w, height: Math.round(400 * k), viewBox: "0 0 640 400" }, hd.el), c = line1(o), am = tone(o), n = o.scale5 ? 4 : 10, i;
    hd.el.setAttribute("data-layout-allow-overflow", "");
    for (i = 0; i <= n; i++) {
      var a = Math.PI * (1 - i / n);
      sv("line", { x1: f1(320 + Math.cos(a) * 292), y1: f1(320 - Math.sin(a) * 292), x2: f1(320 + Math.cos(a) * 316), y2: f1(320 - Math.sin(a) * 316), stroke: c, "stroke-opacity": 0.55, "stroke-width": o.scale5 || i % 5 === 0 ? 5 : 3 }, s);
      if (o.scale5) { var nl = mk("div", "k-smallcaps", hd.el, String(i + 1)); nl.style.opacity = "1"; nl.style.textAlign = "center"; px(nl, { left: (320 + Math.cos(a) * 352) * k - 30, top: (320 - Math.sin(a) * 352) * k - 17, width: 60 }); }
    }
    sv("path", { d: "M60 320 A260 260 0 0 1 580 320", fill: "none", stroke: c, "stroke-opacity": 0.28, "stroke-width": 22, "stroke-linecap": "round" }, s);
    hd.fillPath = drawable(sv("path", { d: "M60 320 A260 260 0 0 1 580 320", fill: "none", stroke: am, "stroke-width": 22, "stroke-linecap": "round" }, s));
    hd.needle = sv("g", {}, s);
    sv("line", { x1: 320, y1: 320, x2: 130, y2: 320, stroke: o.ink ? K.C.ink : K.C.cream, "stroke-width": 9, "stroke-linecap": "round" }, hd.needle);
    sv("circle", { cx: 320, cy: 320, r: 22, fill: o.ink ? K.C.ink : K.C.cream }, s);
    gsap.set(hd.needle, { rotation: 0, svgOrigin: "320 320" });
    var ly = Math.round(350 * k) + (o.scale5 ? 26 : 0);
    if (o.min) { var a1 = mk("div", "k-small", hd.el, o.min); a1.style.opacity = "1"; a1.style.textAlign = "center"; px(a1, { left: 60 * k - 150, width: 300, top: ly }); }
    if (o.max) { var a2 = mk("div", "k-small", hd.el, o.max); a2.style.opacity = "1"; a2.style.textAlign = "center"; px(a2, { left: 580 * k - 150, width: 300, top: ly }); }
    if (o.title) { var tt = mk("div", "k-caption", hd.el, o.title); tt.style.opacity = "1"; tt.style.textAlign = "center"; tt.style.color = o.ink ? K.C.ink : K.C.cream; px(tt, { left: -80, width: w + 160, bottom: Math.round(400 * k) + (o.scale5 ? 40 : 12), fontSize: o.titleSize || 54 }); }
    hd.v = 0;
    function frac(v) { return K.clamp(o.scale5 ? (v - 1) / 4 : v, 0, 1); }
    hd["in"] = function (tl, t, q) { ft(tl, hd.el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: (q && q.dur) || 0.6, ease: "power2.out" }, t); return t + 0.6; };
    hd.to = function (tl, t, v, q) {
      q = q || {};
      var a = hd.v, b = frac(v), dur = q.dur || 1.5;
      ft(tl, hd.needle, { rotation: a * 180, svgOrigin: "320 320" }, { rotation: b * 180, svgOrigin: "320 320", duration: dur, ease: q.ease || "back.out(1.5)" }, t);
      ft(tl, hd.fillPath, { strokeDashoffset: a <= 0 ? DHIDE : (1 - a) * DL }, { strokeDashoffset: b <= 0 ? DHIDE : (1 - b) * DL, duration: dur, ease: "power3.out", autoRound: false }, t);
      hd.v = b;
      return t + dur;
    };
    return hd;
  };

  /* horizontal meter / bar ------------------------------------------------ */
  /* K.meter(parent,{x,y,w,h,label,left,right,ticks,ink,accent}) ; m.in(tl,t) ; m.fill(tl,t,frac,{dur}) */
  K.meter = function (parent, o) {
    var w = o.w || 700, hh = o.h || 34, hd = obj(parent, "k-meter", { x: o.x, y: o.y, w: w, h: hh, ink: o.ink, accent: o.accent, id: o.id });
    var track = mk("div", "k-meter-track", hd.el); px(track, { width: w, height: hh, borderRadius: hh / 2 });
    hd.bar = mk("div", "k-meter-fill", track); hd.bar.style.borderRadius = hh / 2 + "px";
    gsap.set(hd.bar, { scaleX: 0, transformOrigin: "0% 50%" });
    for (var i = 1; i < (o.ticks || 0); i++) { var tk = mk("div", "k-meter-tick", track); tk.style.left = (i / o.ticks * 100) + "%"; }
    if (o.label) { var l = mk("div", "k-caption", hd.el, o.label); l.style.opacity = "1"; l.style.whiteSpace = "nowrap"; px(l, { left: 0, bottom: hh + 14, fontSize: o.labelSize || 40 }); if (!o.ink) l.style.color = K.C.cream; }
    if (o.left) { var a = mk("div", "k-small", hd.el, o.left); a.style.opacity = "1"; px(a, { left: 0, top: hh + 12 }); }
    if (o.right) { var b = mk("div", "k-small", hd.el, o.right); b.style.opacity = "1"; b.style.left = "auto"; px(b, { right: 0, top: hh + 12 }); }
    hd.v = 0;
    hd["in"] = function (tl, t, q) { ft(tl, hd.el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: (q && q.dur) || 0.6, ease: "power2.out" }, t); return t + 0.6; };
    hd.fill = function (tl, t, v, q) {
      q = q || {};
      ft(tl, hd.bar, { scaleX: hd.v }, { scaleX: K.clamp(v, 0, 1), duration: q.dur || 1.2, ease: q.ease || "power3.out" }, t);
      hd.v = K.clamp(v, 0, 1);
      return t + (q.dur || 1.2);
    };
    return hd;
  };

  /* "direction only" line chart -------------------------------------------- */
  /* K.chart(parent,{x,y,w,h,series:[{name,pts:[[0..1,0..1],...],color:'accent|cream|cream2|cool2',dash,labelDy}],xLabel,yLabel,note,source,ink})
     A chart MUST carry either note (e.g. 'direction only, not plotted data') or source (sourced values).
     c.axes(tl,t) ; c.line(tl,t,i,{dur}) ; c.draw(tl,t,{stagger}) draws everything */
  K.chart = function (parent, o) {
    if (!o.note && !o.source) throw new Error("[kit] K.chart needs note:'direction only, not plotted data' (or source:'...' when the values are sourced)");
    var w = o.w || 900, hh = o.h || 480, hd = obj(parent, "k-chart", { x: o.x, y: o.y, w: w, h: hh, show: true, ink: o.ink, id: o.id });
    var s = svgIn(hd.el, w, hh), c = line1(o);
    hd.axis = drawable(sv("path", { d: "M0 0 V" + hh + " H" + w, fill: "none", stroke: c, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, s));
    hd.series = (o.series || []).map(function (se, i) {
      var P = se.pts.map(function (p) { return [p[0] * w, hh - p[1] * hh]; }), d = "M" + f1(P[0][0]) + " " + f1(P[0][1]), j;
      for (j = 0; j < P.length - 1; j++) {
        var p0 = P[Math.max(0, j - 1)], p1 = P[j], p2 = P[j + 1], p3 = P[Math.min(P.length - 1, j + 2)];
        d += " C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
      }
      var sc = se.color ? tone(o, se.color) : (i === 0 ? neutral(o) : i === 1 ? (o.ink ? "#5d7c8c" : K.C.cool2) : (o.ink ? K.C.ink2 : K.C.cream2));
      var path = drawable(sv("path", { d: d, fill: "none", stroke: sc, "stroke-width": se.stroke || 7, "stroke-linecap": "round", "stroke-linejoin": "round" }, s));
      var end = P[P.length - 1], dot = sv("circle", { cx: f1(end[0]), cy: f1(end[1]), r: 11, fill: sc, opacity: 0 }, s), lab = null;
      if (se.name) { lab = mk("div", "k-small", hd.el, se.name); lab.style.color = sc; lab.style.fontSize = "34px"; px(lab, { left: end[0] + 26, top: end[1] - 21 + (se.labelDy || 0) }); }
      return { path: path, dot: dot, label: lab, dash: se.dash };
    });
    if (o.yLabel) { hd.yLab = mk("div", "k-small", hd.el, o.yLabel); px(hd.yLab, { left: -10, bottom: hh + 16 }); }
    if (o.xLabel) { hd.xLab = mk("div", "k-small", hd.el, o.xLabel); hd.xLab.style.textAlign = "center"; px(hd.xLab, { left: 0, width: w, top: hh + 16 }); }
    hd.note = K.tag(hd, { x: 0, y: hh + (o.xLabel ? 74 : 26), text: o.note || o.source, boxed: !!o.note, ink: o.ink });
    hd.axes = function (tl, t) {
      K.draw(tl, t, hd.axis, { dur: 0.9 });
      K.fadeIn(tl, t + 0.5, [hd.yLab, hd.xLab].filter(Boolean), { dur: 0.5, y: 0 });
      K.fadeIn(tl, t + 0.6, hd.note, { dur: 0.5, y: 0 });
      return t + 1.0;
    };
    hd.line = function (tl, t, i, q) {
      var se = hd.series[i], dur = (q && q.dur) || 1.6;
      K.draw(tl, t, se.path, { dur: dur, ease: "power1.inOut" });
      ft(tl, se.dot, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t + dur - 0.15);
      if (se.label) K.fadeIn(tl, t + dur - 0.1, se.label, { dur: 0.4, y: 0 });
      return t + dur;
    };
    hd.draw = function (tl, t, q) { var e = hd.axes(tl, t); hd.series.forEach(function (se, i) { e = Math.max(e, hd.line(tl, t + 0.8 + i * ((q && q.stagger) || 0.9), i, q)); }); return e; };
    return hd;
  };

  /* icon array of faceless people ---------------------------------------------- */
  /* K.people(parent,{x,y,n,cols,size,gapX,gapY,ink}) ; p.in(tl,t,{stagger}) ; p.color(tl,t,[idx],{color:'accent' (default)|css,stagger}) ; p.dim(tl,t,[idx]) ;
     p.label(text,{x,y,align}) -> element to fade in ; p.w / p.h = block size */
  K.people = function (parent, o) {
    var n = o.n || 44, cols = o.cols || 11, sz = o.size || 70, gx = o.gapX == null ? sz * 0.42 : o.gapX, gy = o.gapY == null ? sz * 0.36 : o.gapY;
    var fw = sz * 0.68, rows = Math.ceil(n / cols), W = cols * fw + (cols - 1) * gx, Hh = rows * sz + (rows - 1) * gy;
    var hd = obj(parent, "k-people", { x: o.x, y: o.y, w: W, h: Hh, show: true, ink: o.ink, id: o.id }), s = svgIn(hd.el, W, Hh), base = o.ink ? K.C.ink2 : K.C.cream2;
    hd.figs = [];
    for (var i = 0; i < n; i++) {
      var cx = (i % cols) * (fw + gx) + fw / 2, top = Math.floor(i / cols) * (sz + gy), g = sv("g", { fill: base, opacity: 0, transform: "translate(" + f1(cx) + " " + f1(top) + ")" }, s);
      var inner = sv("g", {}, g);
      sv("circle", { cx: 0, cy: f1(sz * 0.2), r: f1(sz * 0.2) }, inner);
      sv("path", { d: "M" + f1(-fw / 2) + " " + sz + " V" + f1(sz * 0.72) + " Q" + f1(-fw / 2) + " " + f1(sz * 0.46) + " 0 " + f1(sz * 0.46) + " Q" + f1(fw / 2) + " " + f1(sz * 0.46) + " " + f1(fw / 2) + " " + f1(sz * 0.72) + " V" + sz + " Z" }, inner);
      hd.figs.push(g);
    }
    function pick(idx) { return (idx || K.range(0, n)).map(function (i) { return hd.figs[i]; }); }
    hd["in"] = function (tl, t, q) { q = q || {}; ft(tl, pick(q.idx), { opacity: 0 }, { opacity: q.opacity || 0.8, duration: 0.35, ease: "power2.out", stagger: q.stagger == null ? 0.02 : q.stagger }, t); return t + n * (q.stagger == null ? 0.02 : q.stagger) + 0.35; };
    hd.color = function (tl, t, idx, q) { q = q || {}; ft(tl, pick(idx), { fill: base, opacity: 0.8 }, { fill: q.color ? tone(o, q.color) : accent(o), opacity: 1, duration: q.dur || 0.4, ease: "power1.inOut", stagger: q.stagger == null ? 0.03 : q.stagger }, t); return t + (idx || []).length * (q.stagger == null ? 0.03 : q.stagger) + 0.4; };
    hd.dim = function (tl, t, idx, q) { q = q || {}; ft(tl, pick(idx), { opacity: 0.8 }, { opacity: q.opacity || 0.22, duration: q.dur || 0.5, ease: "power1.inOut", stagger: q.stagger || 0 }, t); return t + 0.5; };
    hd.label = function (text, q) { q = q || {}; var l = mk("div", "k-caption", hd.el, text); l.style.whiteSpace = "nowrap"; if (!o.ink) l.style.color = K.C.cream; px(l, { left: q.x == null ? 0 : q.x, top: q.y == null ? Hh + 30 : q.y, fontSize: q.size || 40 }); return l; };
    return hd;
  };

  /* =====================================================================
     9. UTILITY, CAPTIONS
     ===================================================================== */
  /* quiet pause timer, a thin ring that empties: K.pauseRing({x,y,r,parent}) ; p.run(tl,t,dur)   (x,y = centre, frame coordinates; default: top of the safe area, centred) */
  K.pauseRing = function (o) {
    o = o || {};
    var r = o.r || 40, sw = o.stroke || 6, d = (r + sw) * 2, parent = o.parent || K.hudEl;
    var s = sv("svg", { "class": "k-svg", width: d, height: d, viewBox: "0 0 " + d + " " + d, opacity: 0 }, dom(parent));
    px(s, { left: (o.x == null ? K.SAFE.cx : o.x) - d / 2, top: (o.y == null ? K.SAFE.top + 70 : o.y) - d / 2 });
    sv("circle", { cx: d / 2, cy: d / 2, r: r, fill: "none", stroke: "currentColor", "stroke-opacity": 0.3, "stroke-width": sw }, s);
    /* drawn counter-clockwise from 12 o'clock, so hiding it from its end empties the ring clockwise */
    var arc = sv("path", { d: "M" + d / 2 + " " + (d / 2 - r) + " A" + r + " " + r + " 0 1 0 " + (d / 2 + 0.01) + " " + (d / 2 - r), fill: "none", stroke: o.color ? tone(o) : "currentColor", "stroke-width": sw, "stroke-linecap": "butt", pathLength: DL, "stroke-dasharray": DL + " " + (DL * 1.2), "stroke-dashoffset": 0 }, s);
    return { el: s, run: function (tl, t, dur) {
      dur = dur || 3;
      ft(tl, s, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, t);
      ft(tl, arc, { strokeDashoffset: 0 }, { strokeDashoffset: DL, duration: dur, ease: "none", autoRound: false }, t);
      ft(tl, s, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "none" }, t + dur);
      return t + dur + 0.25;
    } };
  };

  /* ---------- burned-in captions ----------
     K.captions({ words, size, maxChars, maxWords, x, y, w, lead })  ->  { el, lines, on(tl,t), off(tl,t0,t1), hide(tl,t0,t1) }
     Driven by the aligned script words (window.WORDS in cues.js: [[text,start,end], ...], written by tools/align.mjs): one short line at a time,
     the spoken word highlighted. Defaults: 64 px, lines of at most 22 characters and 4 words, box x 40 to 930, bottom edge at y 1480
     (inside the safe area, above the bottom 420 px). Colours are CSS variables --cap-bg, --cap-ink, --cap-hi (kit.css), restyled per look.
     A line breaks after . ! ? and after , ; : once it is half full. The caption is frame-fixed (no camera drift).
     cap.off(tl, t0, t1) switches the whole caption off from t0 (and on again at t1 when given): use it for a held test frame.
     The words are the SCRIPT's words in script spelling; the lines are hard cuts (set), never fades. */
  K.captions = function (o) {
    o = o || {};
    var raw = o.words || window.WORDS || [];
    var words = raw.map(function (w) { return { text: w[0], t: w[1], e: w[2] }; });
    if (!words.length) { K.fail("[kit] K.captions: no words (window.WORDS is empty: run node tools/align.mjs)"); return null; }
    var size = o.size || 64, maxChars = o.maxChars || 22, maxWords = o.maxWords || 4, lead = o.lead == null ? 0.06 : o.lead;
    var top = o.y == null ? 1330 : o.y, hgt = 150, ccs = getComputedStyle(K.root);
    var HI = (ccs.getPropertyValue("--cap-hi") || "").trim() || "#ffd23f", CINK = (ccs.getPropertyValue("--cap-ink") || "").trim() || "#fff8e8";
    var box = mk("div", "k-caps", K.hudEl); box.id = "k-caps";
    px(box, { left: o.x == null ? 40 : o.x, top: top, width: o.w || 890, height: hgt });
    var lines = [], cur = [];
    var len = function (a) { return a.map(function (w) { return w.text; }).join(" ").length; };
    words.forEach(function (w) {
      var nx = cur.concat([w]);
      if (cur.length && (len(nx) > maxChars || cur.length >= maxWords)) { lines.push(cur); cur = [w]; } else cur = nx;
      if (/[.!?]["')”’]*$/.test(w.text) || (/[,;:]["')”’]*$/.test(w.text) && len(cur) >= maxChars * 0.5)) { lines.push(cur); cur = []; }
    });
    if (cur.length) lines.push(cur);
    var built = [];
    lines.forEach(function (ws, li) {
      var line = mk("div", "k-cap-line", box), pill = mk("div", "k-cap-pill", line);
      pill.style.fontSize = size + "px";
      var spans = ws.map(function (w, wi) { var s = mk("span", "k-cap-w", pill, w.text); if (wi < ws.length - 1) pill.appendChild(document.createTextNode(" ")); return s; });
      var t0 = ws[0].t - lead, nextT = li + 1 < lines.length ? lines[li + 1][0].t - lead : null, lastE = ws[ws.length - 1].e;
      var t1 = nextT != null && nextT - lastE < 0.6 ? nextT : lastE + 0.3;
      if (li > 0) t0 = Math.max(t0, built[li - 1].t1);
      tl_set(line, t0, t1, spans, ws, t1);
      built.push({ el: line, t0: t0, t1: t1, words: ws });
    });
    function tl_set(line, t0, t1, spans, ws, tend) {
      var tl = K.tl;
      tl.set(line, { autoAlpha: 1 }, Math.max(0, t0));
      tl.set(line, { autoAlpha: 0 }, tend);
      spans.forEach(function (s, i) {
        tl.set(s, { color: HI }, ws[i].t);
        tl.set(s, { color: CINK }, i + 1 < ws.length ? ws[i + 1].t : tend);
      });
    }
    var cap = { el: box, lines: built, top: top, bottom: top + hgt };
    cap.off = function (tl, t0, t1) { tl.set(box, { autoAlpha: 0 }, t0); if (t1 != null) tl.set(box, { autoAlpha: 1 }, t1); return cap; };
    cap.on = function (tl, t) { tl.set(box, { autoAlpha: 1 }, t); return cap; };
    cap.hide = cap.off;
    K.caps = cap;
    return cap;
  };
})();
