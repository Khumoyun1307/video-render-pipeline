/* =====================================================================
   Jizzakhiy Academy - SHARED CHARACTERS (people.js)  v1, 2026-11-29
   Ink-line "paper people" for the kit. Load AFTER kit.js (and gsap):
     <link rel="stylesheet" href="assets/people/people.css">
     <script src="assets/people/people.js"></script>
   Manual: shared/characters/README.md

   Contract (same as the kit): everything is built in its rest state and
   animated only by fromTo() tweens (immediateRender:false) on the one
   paused timeline. No Math.random, Date, timers, rAF, CSS animation or SMIL.
   Variation is seeded (K.rng). Pose changes are sampled at build time
   (forward kinematics every 1/15 s, then attribute tweens between samples),
   so every frame depends on its time only. Call each person's timeline
   methods in chronological order (state is tracked while the script runs).
   ===================================================================== */
(function () {
  "use strict";
  var K = window.K;
  if (!K || !K.obj || !K.ft || !K.rng) { (K.fail || console.error)("[people] load kit.js before people.js"); return; }
  var NS = "http://www.w3.org/2000/svg";
  var INK = (K.C && K.C.ink) || "#1c2540";
  var TONE = { cream: "#efe7d3", sand: "#d6c6a3", stone: "#b8ab90", slate: "#59637c", ink: INK, grey: "#a39a8b",
               ash: "#d9cfba", paper: "#f3ecda", dark: "#2b3147", glow: "#fbf5e4" };
  var PUID = 0;
  var ft = K.ft;

  /* ---------- small helpers ---------- */
  function f1(n) { var v = Math.round(n * 10) / 10; return String(v === 0 ? 0 : v); }
  function f2(n) { var v = Math.round(n * 1000) / 1000; return String(v === 0 ? 0 : v); }
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function dirv(a) { return [Math.sin(rad(a)), Math.cos(rad(a))]; }          /* angle from straight down, + swings toward +x */
  function rotv(p, a) { var c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k]; }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function vlen(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  function angOf(v) { return deg(Math.atan2(v[0], v[1])); }
  function n180(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function P(p) { return f1(p[0]) + " " + f1(p[1]); }
  function smoothstep(a, b, x) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function dom(x) { return x && (x.body || x.el) ? (x.body || x.el) : x; }

  /* closed or open smooth path through points (Catmull-Rom -> cubic). A point [x,y,'s'] is a sharp corner. */
  function smooth(pts, closed, k) {
    k = k == null ? 1 : k;
    var n = pts.length, d = "M" + P(pts[0]), segs = closed ? n : n - 1;
    for (var i = 0; i < segs; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      var c1 = p1[2] === "s" ? p1 : [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k];
      var c2 = p2[2] === "s" ? p2 : [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
      d += " C" + P(c1) + " " + P(c2) + " " + P(p2);
    }
    return d + (closed ? " Z" : "");
  }
  function jit(pts, r, a) { return pts.map(function (p) { var q = [p[0] + (r() - 0.5) * 2 * a, p[1] + (r() - 0.5) * 2 * a]; if (p[2]) q.push(p[2]); return q; }); }
  function ovalPts(cx, cy, rx, ry, n, r, a, ph) { var o = []; for (var i = 0; i < n; i++) { var t = (ph || 0) + i / n * Math.PI * 2; o.push([cx + Math.cos(t) * rx + (r ? (r() - 0.5) * 2 * a : 0), cy + Math.sin(t) * ry + (r ? (r() - 0.5) * 2 * a : 0)]); } return o; }
  function ell(cx, cy, rx, ry) {
    var k = 0.5523, x0 = cx - rx, x1 = cx + rx, y0 = cy - ry, y1 = cy + ry;
    return "M" + P([x0, cy]) + " C" + P([x0, cy - ry * k]) + " " + P([cx - rx * k, y0]) + " " + P([cx, y0]) +
      " C" + P([cx + rx * k, y0]) + " " + P([x1, cy - ry * k]) + " " + P([x1, cy]) +
      " C" + P([x1, cy + ry * k]) + " " + P([cx + rx * k, y1]) + " " + P([cx, y1]) +
      " C" + P([cx - rx * k, y1]) + " " + P([x0, cy + ry * k]) + " " + P([x0, cy]) + " Z";
  }
  /* colour argument: 'accent' | 'accentInk' | 'accentOn' | 'ink' | 'cream' | 'none' | any CSS colour. Uses CSS vars so the episode decides. */
  function paint(c, fallback) {
    if (c == null || c === false) c = fallback;
    if (c === true || c === "accent") { K._accentUsed = true; return "var(--accent, #f1e9d6)"; }
    if (c === "accentInk") { K._accentUsed = true; return "var(--accent-ink, #1c2540)"; }
    if (c === "accentOn") return "var(--accent-on, #1c2540)";
    if (c === "ink") return INK;
    if (c === "cream") return "#f1e9d6";
    if (c === "paper") return TONE.paper;
    return c;
  }
  function easeFn(e) { return typeof e === "function" ? e : gsap.parseEase(e || "power2.inOut"); }

  /* =====================================================================
     LOOKS: eight individuals, told apart in greyscale by height, build, hair
     shape, glasses and the top's shape or pattern.
     ===================================================================== */
  var LOOKS = {
    1: { name: "you",  h: 1.00, w: 1.00, hair: "tuft",   top: "cream", pattern: "crew",     legs: "slate" },
    2: { name: "tall, round glasses, side part, collar", h: 1.09, w: 0.86, hair: "part", glasses: "round", top: "cream", pattern: "collar", legs: "sand" },
    3: { name: "short, round, bun, stripes", h: 0.89, w: 1.22, hair: "bun",  top: "cream", pattern: "stripes", legs: "slate" },
    4: { name: "curly hair, dotted top", h: 0.98, w: 1.00, hair: "curly",  top: "sand",  pattern: "dots",     legs: "ink" },
    5: { name: "shaved head, beard, square glasses, dark V-neck", h: 1.04, w: 1.12, hair: "shaved", beard: true, glasses: "square", top: "slate", pattern: "vneck", legs: "sand" },
    6: { name: "long hair, dress", h: 1.04, w: 0.92, hair: "long", top: "sand", pattern: "dress", legs: "slate" },
    7: { name: "small, ponytail, hoodie", h: 0.92, w: 0.95, hair: "pony", top: "stone", pattern: "hood", legs: "slate" },
    8: { name: "broad, grey quiff, cardigan", h: 1.00, w: 1.26, hair: "quiff", top: "cream", pattern: "cardigan", legs: "ink" }
  };

  function dims(L) {
    var lf = Math.pow(L.h, 1.6), tf = Math.pow(L.h, 0.5), w = L.w;
    return { thigh: 112 * lf, shin: 106 * lf, TH: 148 * tf, tw: 52 * w, bw: 47 * w, bulge: Math.max(0, w - 1.05) * 40,
             HR: 59, HRX: 54, UA: 84 * tf, FA: 78 * tf, AT: 21 * Math.sqrt(w), LT: 26 * Math.sqrt(w), shX: 52 * w - 15, hipJX: 47 * w * 0.4 };
  }

  /* hair: arrays of shapes in head coordinates (head ellipse rx 54, ry 59, centre 0 0, face toward +x) */
  function curlyPts() {
    var o = [], n = 15, a0 = rad(162), a1 = rad(345);
    for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n, f = i % 2 ? 1.13 : 1.0; o.push([Math.cos(t) * 64 * f, -8 + Math.sin(t) * 63 * f]); }
    return o.concat([[46, -30], [22, -38], [-4, -37], [-28, -31], [-46, -14]]);
  }
  var HAIR = {
    tuft: { front: [{ pts: [[-56, 6], [-60, -24], [-48, -51], [-22, -67], [10, -68], [38, -57], [55, -35], [58, -8], [50, -20, "s"], [36, -33], [14, -37], [-6, -34], [-26, -28], [-44, -15], [-50, 2, "s"]] }],
            strokes: ["M-4 -64 C-10 -88 12 -100 20 -86"] },
    part: { front: [{ pts: [[-57, 6], [-61, -26], [-49, -55], [-18, -70], [20, -69], [48, -55], [59, -28], [58, 2], [52, -14, "s"], [44, -35], [24, -45], [4, -43, "s"], [-18, -37], [-38, -29], [-50, -13], [-52, 4, "s"]] }] },
    bun:  { back: [{ oval: [-6, -76, 21, 20] }],
            front: [{ pts: [[-55, 2], [-58, -30], [-42, -57], [-10, -68], [24, -65], [48, -49], [57, -22], [56, -4], [46, -22, "s"], [26, -34], [2, -38], [-22, -34], [-42, -22], [-50, -6, "s"]] }] },
    curly: { front: [{ pts: curlyPts(), k: 1 }] },
    shaved: { front: [{ pts: [[-55, -6], [-57, -28], [-44, -52], [-16, -63], [16, -63], [42, -53], [55, -31], [54, -14], [40, -28], [14, -38], [-14, -38], [-38, -28]], fill: TONE.ash, nostroke: true }] },
    long: { back: [{ pts: [[-64, -20], [-57, -58], [-24, -77], [16, -77], [50, -61], [64, -26], [67, 20], [63, 74], [40, 84], [26, 70], [0, 64], [-26, 70], [-44, 84], [-66, 74], [-69, 24]] }],
            front: [{ pts: [[-55, -6], [-55, -44], [-30, -65], [4, -69], [34, -63], [54, -41], [57, -6], [46, -25, "s"], [30, -35], [12, -37], [2, -30, "s"], [-14, -37], [-34, -33], [-48, -21]] }] },
    pony: { back: [{ pts: [[-46, -44], [-76, -40], [-95, -12], [-94, 26], [-80, 56], [-76, 28], [-71, 2], [-56, -18]] }],
            front: [{ pts: [[-56, 0], [-58, -30], [-42, -58], [-8, -70], [28, -66], [52, -46], [57, -14], [46, -28, "s"], [26, -38], [0, -40], [-24, -34], [-44, -20]] }],
            dots: [[-58, -38, 7, TONE.slate]] },
    quiff: { front: [{ pts: [[-56, 10], [-60, -22], [-50, -52], [-22, -71], [14, -82], [46, -82], [64, -66], [64, -44], [53, -35, "s"], [40, -44], [22, -46], [4, -41], [-16, -37], [-36, -28], [-47, -12], [-49, 8, "s"]], fill: TONE.grey }],
            strokes2: ["M-30 -58 Q0 -72 40 -70", "M-40 -42 Q-10 -56 26 -58"] }
  };

  /* =====================================================================
     POSES = body + arms (+ head/torso extras). Angles: degrees from straight
     down, positive swings toward the way the figure faces (+x before flip).
     Arm defs: {a1, b} forward kinematics | {to:[ref,dx,dy], elbow} two-bone IK |
     {e:[ref,dx,dy], w:[ref,dx,dy]} explicit elbow and wrist (limbs may foreshorten).
     h = hand angle relative to the forearm; sh = hand shape.
     ===================================================================== */
  var BODY = {
    stand:    { sit: 0, turn: 0.2 },
    front:    { sit: 0, turn: 0 },
    side:     { sit: 0, turn: 0.82 },
    sit:      { sit: 1, turn: 0.62 },
    sitFront: { sit: 2, turn: 0 },
    walkA:    { sit: 3, turn: 0.82 },
    walkB:    { sit: 4, turn: 0.82 }
  };
  var REST = { f: { a1: 9, b: 7, h: 0, sh: "mitten" }, b: { a1: -9, b: -5, h: 0, sh: "mitten" } };
  var ARMS = {
    rest:    REST,
    relaxed: { f: { a1: 6, b: 4, h: 0, sh: "mitten" }, b: { a1: -6, b: -3, h: 0, sh: "mitten" }, shrug: -5 },
    lap:     { f: { to: ["lap", 18, -2], h: -40, sh: "mitten" }, b: { to: ["lap", -6, 0], h: -40, sh: "mitten" } },
    knees:   { f: { e: ["S", 10, 72], w: ["kneeF", 0, -8], h: 0, sh: "mitten" }, b: { e: ["S", -10, 72], w: ["kneeB", 0, -8], h: 0, sh: "mitten" } },
    kneesClose: { f: { e: ["S", 2, 72], w: ["kneeF", -12, -4], h: 10, sh: "mitten" }, b: { e: ["S", -2, 72], w: ["kneeB", 12, -4], h: -10, sh: "mitten" }, shrug: 3, sy: 0.97 },
    card:    { f: { to: ["chest", 92, 4], h: 0, sh: "grip" }, b: { to: ["chest", -4, 6], h: 0, sh: "grip" }, bf: 1, prop: "card", propRot: -4, tilt: 8, down: 5 },
    envelope:{ f: { to: ["chest", 92, 6], h: 0, sh: "grip" }, b: { to: ["chest", -4, 8], h: 0, sh: "grip" }, bf: 1, prop: "envelope", propRot: 3 },
    checklist:{ f: { to: ["chest", 40, 14], h: 10, sh: "grip" }, b: REST.b, prop: "checklist1", propRot: -6, pAbs: -6, tilt: 7, down: 5 },
    menu:    { f: { to: ["chest", 84, -4], h: 0, sh: "grip" }, b: { to: ["chest", 0, -2], h: 0, sh: "grip" }, bf: 1, prop: "menu", propRot: -3, tilt: 8, down: 5 },
    book:    { f: { to: ["chest", 104, 16], h: 0, sh: "grip" }, b: { to: ["chest", -10, 18], h: 0, sh: "grip" }, bf: 1, prop: "book", propRot: 0, tilt: 10, down: 6 },
    bookClosed: { f: { to: ["chest", 70, 18], h: 0, sh: "grip" }, b: { to: ["chest", 12, 20], h: 0, sh: "grip" }, bf: 1, prop: "bookClosed", propRot: 0 },
    phone:   { f: { to: ["chest", 52, -8], h: 20, sh: "grip" }, b: REST.b, prop: "phone", pAbs: -12, tilt: 12, down: 6 },
    phoneUp: { f: { to: ["chin", 122, -22], h: 0, sh: "grip" }, b: REST.b, prop: "phone", pAbs: -4, tilt: 0, down: 0 },
    point:   { f: { a1: 96, b: -3, h: 0, sh: "point" }, b: REST.b, turnAdd: 0.15 },
    pointUp: { f: { a1: 142, b: 0, h: 0, sh: "point" }, b: REST.b, tilt: -6, down: -3 },
    fingerUp:{ f: { e: ["S", 30, 58], w: ["S", 46, -22], h: 0, sh: "point" }, b: REST.b, tilt: -3 },
    shush:   { f: { e: ["S", 30, 70], w: ["mouth", -2, 46], h: 0, sh: "point" }, b: REST.b, tilt: 4, down: 2 },
    shrug:   { f: { a1: 24, b: 66, h: 28, sh: "open" }, b: { a1: -24, b: -66, h: -28, sh: "open" }, shrug: 10, tilt: -7, turnSet: 0.08 },
    chin:    { f: { e: ["S", 30, 66], w: ["bE", -8, 18], h: 0, sh: "mitten" }, b: { e: ["S", 46, 72], w: ["chin", 0, 12], h: 0, sh: "grip" }, bf: 1, tilt: 5, turnAdd: 0.1 },
    fold:    { f: { e: ["S", 14, 70], w: ["chest", -36, 22], h: 0, sh: "mitten" }, b: { e: ["S", 2, 70], w: ["chest", 34, 18], h: 0, sh: "mitten" }, bf: 1, tilt: -4 },
    holdUp:  { f: { to: ["headTop", 72, 34], h: 0, sh: "grip" }, b: REST.b, prop: "note", pAbs: 0, tilt: -3 },
    wave:    { f: { e: ["S", 46, -6], w: ["S", 62, -76], h: 0, sh: "open" }, b: REST.b, tilt: -3 },
    write:   { f: { to: ["table", 0, 0], h: -10, sh: "grip" }, b: { to: ["table", -46, 4], h: -30, sh: "mitten" }, prop: "pen", pAbs: -35, lean: 12, tilt: 14, down: 7 },
    walk:    { f: { a1: -16, b: -6, h: 0, sh: "mitten" }, b: { a1: 18, b: 10, h: 0, sh: "mitten" } }
  };
  var POSES = {
    stand: ["stand", "rest"], front: ["front", "rest"], side: ["side", "rest"], relaxed: ["stand", "relaxed"],
    card: ["stand", "card"], standCard: ["stand", "card"], read: ["stand", "card"], envelope: ["stand", "envelope"], checklist: ["stand", "checklist"],
    menu: ["stand", "menu"], book: ["stand", "book"], phone: ["stand", "phone"], phoneUp: ["stand", "phoneUp"],
    point: ["stand", "point"], pointUp: ["stand", "pointUp"], fingerUp: ["stand", "fingerUp"], shush: ["stand", "shush"],
    shrug: ["stand", "shrug"], chin: ["stand", "chin"], think: ["stand", "chin"], fold: ["stand", "fold"], holdUp: ["stand", "holdUp"], wave: ["stand", "wave"],
    sit: ["sit", "lap"], sitCard: ["sit", "card"], sitMenu: ["sit", "menu"], sitBook: ["sit", "book"], sitBookClosed: ["sit", "bookClosed"],
    sitPhone: ["sit", "phone"], sitPhoneUp: ["sit", "phoneUp"], sitPoint: ["sit", "point"], sitShrug: ["sit", "shrug"], sitChin: ["sit", "chin"],
    sitFold: ["sit", "fold"], sitHoldUp: ["sit", "holdUp"], sitWrite: ["sit", "write"], write: ["sit", "write"], sitFingerUp: ["sit", "fingerUp"],
    sitFront: ["sitFront", "knees"], sitFrontClose: ["sitFront", "kneesClose"], hesitate: ["sitFront", "kneesClose"], sitFrontShush: ["sitFront", "shush"],
    sitFrontHoldUp: ["sitFront", "holdUp"], sitFrontCard: ["sitFront", "card"], sitFrontFold: ["sitFront", "fold"], sitFrontChin: ["sitFront", "chin"],
    walkA: ["walkA", "walk"], walkB: ["walkB", "walk"]
  };
  function parsePose(name) {
    if (POSES[name]) return { body: POSES[name][0], arms: POSES[name][1] };
    var m = /^([a-zA-Z]+)[\/.:]([a-zA-Z]+)$/.exec(name || "");
    if (m && BODY[m[1]] && ARMS[m[2]]) return { body: m[1], arms: m[2] };
    (K.fail || console.error)("[people] unknown pose '" + name + "'. Known: " + Object.keys(POSES).join(", ") + " (or body/arms, e.g. 'sitFront/shrug')");
    return { body: "stand", arms: "rest" };
  }

  /* =====================================================================
     FACES (expression channel). Eye direction is the glance channel.
     open: eye height factor; b?y/b?r: brow raise (- up) and rotation; mouth: w, up, lo (curve of upper/lower lip,
     + = down), tilt (left end lower), wave (S-curve), mx/my offset.
     ===================================================================== */
  var F0 = { open: 1, ex: 0, ey: 0, bLy: 0, bLr: 0, bRy: 0, bRr: 0, w: 15, up: 2, lo: 2.4, tilt: 0, wave: 0, mx: 0, my: 0, o: 0 };
  var FACES = {
    neutral:   {},
    listening: { open: 1.05, bLy: -2, bRy: -2, w: 11, up: 1.2, lo: 2.6 },
    uneasy:    { open: 0.92, bLy: -2, bLr: -15, bRy: -2, bRr: 15, w: 17, up: 0.4, lo: 0.9, tilt: 1.5, wave: 1 },
    flat:      { open: 0.95, bLy: 0, bLr: -5, bRy: 0, bRr: 5, w: 11, up: 0, lo: 0.4 },
    surprised: { open: 1.32, bLy: -8, bRy: -8, w: 10, up: -6, lo: 8, o: 1 },
    relieved:  { open: 0.72, bLy: -1, bLr: 5, bRy: -1, bRr: -5, w: 19, up: 5, lo: 7.5 },
    smile:     { open: 0.86, w: 18, up: 5, lo: 5.6 },
    confident: { open: 0.82, bLy: 1, bLr: 6, bRy: 1, bRr: -6, w: 17, up: 3.4, lo: 3.8, tilt: -1.6 },
    puzzled:   { open: 1.02, bLy: 1, bLr: 8, bRy: -6, bRr: -6, w: 12, up: 0.6, lo: 1.4, tilt: -2.4, mx: 2 },
    curious:   { open: 1.12, bLy: -5, bRy: -5, w: 9, up: -2.4, lo: 4.4, o: 0.7 },
    speaking:  { open: 1, bLy: -2, bRy: -2, w: 14, up: 0, lo: 9.5 },
    thinking:  { open: 0.95, ex: 4, ey: -6, bRy: -5, bRr: -4, w: 9, up: 0, lo: 0.8, tilt: -1.5, mx: 4 }
  };
  FACES.unsure = FACES.uneasy; FACES.worried = FACES.uneasy; FACES.happy = FACES.smile; FACES.asking = FACES.curious; FACES.unease = FACES.flat;
  function faceState(name, o) {
    var f = {}, src = typeof name === "object" ? name : FACES[name];
    if (!src) { (K.fail || console.error)("[people] unknown face '" + name + "'. Known: " + Object.keys(FACES).join(", ")); src = {}; }
    for (var k in F0) f[k] = src[k] != null ? src[k] : F0[k];
    if (o) for (k in o) if (F0[k] != null && typeof o[k] === "number") f[k] = o[k];
    return f;
  }

  /* hand shapes: wrist at 0 0, pointing +y, thumb on +x */
  var HANDS = {
    mitten: [[-11, -3], [-13, 12], [-10, 27], [-1, 35], [9, 31], [12, 20], [12, 12], [18, 6], [17, 0], [10, -3]],
    point:  [[-10, -3], [-12, 12], [-8, 22], [-5, 26], [-4, 44], [2, 47], [5, 28], [10, 22], [13, 14], [17, 7], [16, 0], [9, -3]],
    grip:   [[-11, -3], [-13, 10], [-8, 21], [4, 23], [12, 16], [13, 5], [9, -3]],
    open:   [[-12, -3], [-15, 10], [-12, 24], [-2, 31], [8, 29], [13, 20], [19, 12], [20, 4], [14, -3]]
  };
  var SHAPES = ["mitten", "point", "grip", "open"];
  var PROPS1 = ["phone", "note", "pen", "checklist1"];          /* held in the front hand */
  var PROPS2 = ["card", "menu", "envelope", "book", "bookClosed"]; /* held between both hands */

  /* =====================================================================
     K.person(parent, {x, y, scale, look, pose, poseOpts, face, flip, seed, show, onPaper, chair, shadow, line, dashed, bust, id, z})
     x, y = the point between the feet on the floor (parent px). scale 1 = about 490 px tall standing (look 1).
     ===================================================================== */
  K.person = function (parent, o) {
    o = o || {};
    var lookN = o.look || 1, L = typeof lookN === "object" ? lookN : LOOKS[lookN];
    if (!L) { (K.fail || console.error)("[people] unknown look " + lookN); L = LOOKS[1]; }
    var s = o.scale || 1, flip = !!o.flip, fs = flip ? -1 : 1;
    var seed = o.seed == null ? (typeof lookN === "number" ? lookN : 1) * 131 + 17 : o.seed;
    var rng = K.rng(seed), D = dims(L);
    var linePx = o.line || (2.3 + 3.5 * Math.pow(s, 0.6)), lw = linePx / s;
    var fe = clamp(Math.pow(1 / s, 0.33), 0.9, 1.45);              /* face features grow a little at small sizes */
    var BX = 340, BT = 660, BB = 40;
    var X = o.x || 0, Y = o.y || 0;
    var hd = K.obj(parent, "k-person", { x: X - BX * s, y: Y - BT * s, w: 2 * BX * s, h: (BT + BB) * s, show: o.show, id: o.id, z: o.z });
    var el = hd.el, pid = "kp" + (++PUID);
    el.setAttribute("data-layout-allow-overflow", "");                /* the figure box is generous and walk-ins start off frame */
    if (o.onPaper) el.classList.add("k-onpaper");
    if (o.shadow === false) el.classList.add("k-noshadow");
    el.style.transformOrigin = (BX * s) + "px " + (BT * s) + "px";
    var svg = sv("svg", { "class": "k-person-svg", width: f1(2 * BX * s), height: f1((BT + BB) * s), viewBox: (-BX) + " " + (-BT) + " " + (2 * BX) + " " + (BT + BB) }, el);
    svg.style.setProperty("--kp-lw", f2(lw));
    if (o.dashed) { svg.classList.add("kp-dashed"); svg.style.setProperty("--kp-da", f1(lw * 3.2) + " " + f1(lw * 2.2)); }
    if (o.bust) { var bb = typeof o.bust === "number" ? o.bust : 0.5; svg.style.clipPath = "inset(0 0 " + f1((1 - bb) * 100) + "% 0)"; }
    var root = sv("g", { transform: flip ? "scale(-1 1)" : null }, svg);
    var defs = sv("defs", {}, svg);
    var top = TONE[L.top] || L.top, legs = TONE[L.legs] || L.legs;
    var E = {};
    function inkAttrs(extra) { var a = { fill: "none", stroke: INK, "stroke-width": f2(lw), "stroke-linecap": "round", "stroke-linejoin": "round", "class": "kp-ink" }; for (var k in extra) a[k] = extra[k]; return a; }
    function shape(d, fill, parentG, extra) { var a = inkAttrs(extra); a.d = d; a.fill = fill; a["class"] = "kp-shape"; return sv("path", a, parentG); }
    function tubePair(g, w, fill) {
      return [sv("path", { d: "M0 0", fill: "none", stroke: INK, "stroke-width": f2(w + 2 * lw), "stroke-linecap": "round", "stroke-linejoin": "round", "class": "kp-tube-ink" }, g),
              sv("path", { d: "M0 0", fill: "none", stroke: fill, "stroke-width": f2(w), "stroke-linecap": "round", "stroke-linejoin": "round", "class": "kp-tube-fill" }, g)];
    }

    /* ---- chair (side or front), floor shadow ---- */
    E.shadow = sv("ellipse", { cx: 0, cy: 6, rx: 92, ry: 11, fill: "rgba(0,0,0,.16)", "class": "kp-floor" }, root);
    var sitHipY = -10 - D.shin - 2, sitHipX = -30, seatY = sitHipY + D.LT * 0.5 + 3;
    var fsHipY = -10 - D.shin - D.thigh * 0.34 * Math.cos(rad(42)) - 2;                        /* front-view seat */
    E.chairSide = sv("g", { "class": "kp-chair" }, root);
    (function () {
      var bx = sitHipX - 52, fx = sitHipX + 60, g = E.chairSide, r = K.rng(seed + 3);
      sv("path", inkAttrs({ d: "M" + P([bx + 2, seatY - 150]) + " L" + P([bx, 0]), "stroke-width": f2(lw * 2.4) }), g);
      sv("path", inkAttrs({ d: "M" + P([fx, seatY + 6]) + " L" + P([fx + 3, 0]), "stroke-width": f2(lw * 2.4) }), g);
      shape(smooth(jit([[bx - 8, seatY - 156], [bx + 9, seatY - 156], [bx + 10, seatY - 84], [bx - 7, seatY - 84]], r, 1.2), true, 0.4), TONE.stone, g);
      shape(smooth(jit([[bx - 10, seatY - 2], [fx + 12, seatY - 2], [fx + 12, seatY + 11], [bx - 10, seatY + 11]], r, 1.2), true, 0.3), TONE.stone, g);
    })();
    E.chairFront = sv("g", { "class": "kp-chair" }, root);
    (function () {
      var g = E.chairFront, r = K.rng(seed + 4), hw = D.bw + 34, sy = fsHipY + 8, backTop = fsHipY - D.TH * 0.92;
      sv("path", inkAttrs({ d: "M" + P([-hw + 6, sy]) + " L" + P([-hw + 4, 0]) + " M" + P([hw - 6, sy]) + " L" + P([hw - 4, 0]), "stroke-width": f2(lw * 2.4) }), g);
      shape(smooth(jit([[-hw + 4, backTop], [hw - 4, backTop], [hw - 2, sy - 4], [-hw + 2, sy - 4]], r, 1.5), true, 0.25), TONE.stone, g);
      shape(smooth(jit([[-hw - 4, sy - 6], [hw + 4, sy - 6], [hw + 6, sy + 12], [-hw - 6, sy + 12]], r, 1.2), true, 0.3), TONE.stone, g);
    })();

    /* ---- legs (behind the upper body) ---- */
    var legsG = sv("g", {}, root);
    E.bLeg = tubePair(legsG, D.LT, legs);
    E.bShoe = sv("g", {}, legsG);
    shape(smooth(jit([[-12, -7], [-13, 5], [-6, 10], [22, 10], [33, 6], [30, -3], [14, -8]], rng, 1), true), INK, E.bShoe);
    E.fLeg = tubePair(legsG, D.LT, legs);
    E.fShoe = sv("g", {}, legsG);
    shape(smooth(jit([[-12, -7], [-13, 5], [-6, 10], [22, 10], [33, 6], [30, -3], [14, -8]], rng, 1), true), INK, E.fShoe);

    /* ---- upper body: breathe group ---- */
    E.upper = sv("g", { transform: "translate(0 0)" }, root);
    function handGroup(parentG, withProps) {
      var g = sv("g", {}, parentG), hs = {}, pg = null, props = {};
      if (withProps) {
        pg = sv("g", { transform: "translate(1 18) rotate(0)" }, g);
        /* phone: blank glowing screen */
        props.phone = sv("g", { "class": "kp-prop" }, pg);
        props.glow = sv("circle", { cx: 0, cy: 0, r: 48, fill: "url(#" + pid + "-glow)" }, props.phone);
        shape(smooth([[-18, -31], [18, -31], [18, 31], [-18, 31]], true, 0.15), INK, props.phone, { "stroke-width": f2(lw * 0.8) });
        props.screen = sv("path", { d: smooth([[-13, -25], [13, -25], [13, 24], [-13, 24]], true, 0.12), fill: TONE.glow }, props.phone);
        /* note held up (absolute up = -y) */
        props.note = sv("g", { "class": "kp-prop" }, pg);
        shape(smooth(jit([[-40, -102], [40, -100], [41, -24], [-38, -26]], rng, 1.5), true, 0.15), TONE.paper, props.note);
        props.noteBody = sv("g", {}, props.note);
        /* pen */
        props.pen = sv("g", { "class": "kp-prop" }, pg);
        sv("path", inkAttrs({ d: "M0 -26 L0 22", "stroke-width": f2(Math.max(lw * 1.1, 6)) }), props.pen);
        sv("path", { d: "M-3 22 L0 31 L3 22 Z", fill: INK }, props.pen);
        /* small checklist card held in one hand */
        props.checklist1 = sv("g", { "class": "kp-prop" }, pg);
        shape(smooth(jit([[-30, -76], [32, -74], [32, -6], [-30, -8]], rng, 1.2), true, 0.15), TONE.paper, props.checklist1);
        for (var i = 0; i < 3; i++) {
          sv("rect", { x: -22, y: -66 + i * 20, width: 11, height: 11, fill: "none", stroke: INK, "stroke-width": f2(lw * 0.55) }, props.checklist1);
          sv("path", { d: "M-5 " + f1(-60 + i * 20) + " L24 " + f1(-60 + i * 20), stroke: INK, "stroke-opacity": 0.35, "stroke-width": f2(lw * 0.8), "stroke-linecap": "round" }, props.checklist1);
        }
        PROPS1.forEach(function (k) { props[k].style.opacity = "0"; });
      }
      SHAPES.forEach(function (k) { hs[k] = shape(smooth(jit(HANDS[k], rng, 0.6), true), TONE.cream, g); hs[k].style.opacity = "0"; });
      return { g: g, shapes: hs, pg: pg, props: props };
    }
    var grad = sv("radialGradient", { id: pid + "-glow" }, defs);
    sv("stop", { offset: "0", "stop-color": TONE.glow, "stop-opacity": "0.85" }, grad);
    sv("stop", { offset: "1", "stop-color": TONE.glow, "stop-opacity": "0" }, grad);

    /* back arm, behind the torso */
    E.bArmB = sv("g", {}, E.upper);
    E.bArmBp = tubePair(E.bArmB, D.AT, top);
    E.bHandB = handGroup(E.bArmB, false);

    /* torso (rigid group) */
    E.torso = sv("g", {}, E.upper);
    (function () {
      var TH = D.TH, tw = D.tw, bw = D.bw, bu = D.bulge, r = K.rng(seed + 9), pts;
      if (L.pattern === "dress") pts = [[-tw + 16, -TH], [tw - 16, -TH], [tw + 1, -TH + 18], [tw + bu, -TH * 0.55], [bw, -28], [bw * 1.34, 40], [bw * 1.2, 52, "s"], [-bw * 1.2, 52, "s"], [-bw * 1.34, 40], [-bw, -28], [-tw - bu, -TH * 0.55], [-tw - 1, -TH + 18]];
      else pts = [[-tw + 22, -TH], [tw - 22, -TH], [tw - 1, -TH + 24], [tw + bu, -TH * 0.5], [bw + bu * 0.6, -12], [bw - 6, 8], [-bw + 6, 8], [-bw - bu * 0.6, -12], [-tw - bu, -TH * 0.5], [-tw + 1, -TH + 24]];
      var d = smooth(jit(pts, r, 1.4), true);
      if (L.pattern === "hood") shape(smooth(jit([[-38, -TH + 6], [-34, -TH - 22], [0, -TH - 32], [34, -TH - 22], [38, -TH + 6]], r, 1), true), top, E.torso);
      sv("path", { d: d, fill: top, "class": "kp-fill" }, E.torso);
      var cp = sv("clipPath", { id: pid + "-clip" }, defs);
      sv("path", { d: d }, cp);
      var pat = sv("g", { "clip-path": "url(#" + pid + "-clip)" }, E.torso), i, j;
      if (L.pattern === "stripes") for (i = 0; -TH + 30 + i * 27 < 10; i++) sv("rect", { x: -tw - 30, y: f1(-TH + 30 + i * 27), width: f1(2 * tw + 60), height: 12, fill: TONE.slate }, pat);
      if (L.pattern === "dots") for (i = 0; i < 8; i++) for (j = -4; j <= 4; j++) sv("circle", { cx: f1(j * 24 + (i % 2) * 12), cy: f1(-TH + 26 + i * 23), r: 4.6, fill: INK }, pat);
      var det = sv("g", {}, E.torso);
      if (L.pattern === "crew" || L.pattern === "dress") sv("path", inkAttrs({ d: "M-24 " + f1(-TH + 3) + " Q0 " + f1(-TH + 19) + " 24 " + f1(-TH + 3), "stroke-width": f2(lw * 0.8) }), det);
      if (L.pattern === "dress") sv("path", inkAttrs({ d: "M" + f1(-bw - 2) + " -30 Q0 -22 " + f1(bw + 2) + " -30", "stroke-width": f2(lw * 0.7) }), det);
      if (L.pattern === "collar") {
        shape("M-3 " + f1(-TH + 6) + " L-28 " + f1(-TH - 2) + " L-17 " + f1(-TH + 24) + " Z", TONE.paper, det, { "stroke-width": f2(lw * 0.8) });
        shape("M3 " + f1(-TH + 6) + " L28 " + f1(-TH - 2) + " L17 " + f1(-TH + 24) + " Z", TONE.paper, det, { "stroke-width": f2(lw * 0.8) });
        sv("path", inkAttrs({ d: "M0 " + f1(-TH + 14) + " L0 4", "stroke-width": f2(lw * 0.6) }), det);
      }
      if (L.pattern === "vneck") shape("M-24 " + f1(-TH + 1) + " L0 " + f1(-TH + 36) + " L24 " + f1(-TH + 1) + " Z", TONE.paper, det, { "stroke-width": f2(lw * 0.8) });
      if (L.pattern === "cardigan") {
        shape("M-20 " + f1(-TH + 1) + " L0 " + f1(-TH + 34) + " L20 " + f1(-TH + 1) + " Z", TONE.sand, det, { "stroke-width": f2(lw * 0.7) });
        sv("path", inkAttrs({ d: "M0 " + f1(-TH + 34) + " L0 6", "stroke-width": f2(lw * 0.8) }), det);
        for (i = 0; i < 3; i++) sv("circle", { cx: 9, cy: f1(-TH + 56 + i * 30), r: f1(Math.max(4, lw * 0.6)), fill: INK }, det);
      }
      if (L.pattern === "hood") {
        sv("path", inkAttrs({ d: "M" + f1(-bw * 0.62) + " -44 Q0 -34 " + f1(bw * 0.62) + " -44", "stroke-width": f2(lw * 0.75) }), det);
        sv("path", inkAttrs({ d: "M-10 " + f1(-TH + 10) + " L-12 " + f1(-TH + 44) + " M10 " + f1(-TH + 10) + " L12 " + f1(-TH + 44), "stroke-width": f2(lw * 0.6) }), det);
      }
      sv("path", inkAttrs({ d: d, "class": "kp-ink kp-outline" }), E.torso);
    })();

    /* head: headG (pose) > nod > idle > turn(glance) > shapes, faceBase (pose) > faceNod > glanceFace > features */
    E.head = sv("g", {}, E.upper);
    E.nod = sv("g", { transform: "translate(0 0) rotate(0 0 45)" }, E.head);
    E.idle = sv("g", { transform: "rotate(0 0 45)" }, E.nod);
    E.turn = sv("g", { transform: "rotate(0 0 45)" }, E.idle);
    var HS = HAIR[L.hair] || {}, hairFill = INK;
    function hairShape(hs, g) {
      var d = hs.oval ? smooth(ovalPts(hs.oval[0], hs.oval[1], hs.oval[2], hs.oval[3], 8, rng, 1), true) : smooth(jit(hs.pts, rng, 1.1), true, hs.k);
      return hs.nostroke ? sv("path", { d: d, fill: hs.fill }, g) : shape(d, hs.fill || hairFill, g);
    }
    (HS.back || []).forEach(function (h) { hairShape(h, E.turn); });
    E.headShape = shape(smooth(ovalPts(0, 0, D.HRX, D.HR, 9, rng, 1.6, 0.3), true), TONE.cream, E.turn);
    E.faceBase = sv("g", { transform: "translate(0 0)" }, E.turn);
    E.faceNod = sv("g", { transform: "translate(0 0)" }, E.faceBase);
    E.glanceFace = sv("g", { transform: "translate(0 0)" }, E.faceNod);
    if (L.beard) shape(smooth(jit([[-36, 16], [-30, 38], [-12, 52], [8, 54], [28, 44], [40, 20], [30, 30, "s"], [14, 36], [2, 38], [-12, 36], [-26, 28, "s"]], rng, 0.8), true), INK, E.glanceFace);
    E.eyes = sv("g", { transform: "translate(0 0)" }, E.glanceFace);
    E.eyesGlance = sv("g", { transform: "translate(0 0)" }, E.eyes);
    E.blink = sv("g", { transform: "translate(0 -4) scale(1 1) translate(0 4)" }, E.eyesGlance);
    E.eyeL = sv("path", { d: "M0 0", fill: INK, stroke: INK, "stroke-width": f2(lw * 0.35), "class": "kp-eye" }, E.blink);
    E.eyeR = sv("path", { d: "M0 0", fill: INK, stroke: INK, "stroke-width": f2(lw * 0.35), "class": "kp-eye" }, E.blink);
    E.browL = sv("path", inkAttrs({ d: "M0 0", "stroke-width": f2(lw * 0.72) }), E.glanceFace);
    E.browR = sv("path", inkAttrs({ d: "M0 0", "stroke-width": f2(lw * 0.72) }), E.glanceFace);
    E.mouth = sv("path", { d: "M0 0", fill: INK, stroke: INK, "stroke-width": f2(lw * 0.72), "stroke-linejoin": "round", "stroke-linecap": "round", "class": "kp-mouth" }, E.glanceFace);
    if (L.glasses === "round") {
      shape(smooth(ovalPts(-16, -4, 13, 12, 8), true), "rgba(255,255,255,0.12)", E.glanceFace, { "stroke-width": f2(lw * 0.6) });
      shape(smooth(ovalPts(16, -4, 13, 12, 8), true), "rgba(255,255,255,0.12)", E.glanceFace, { "stroke-width": f2(lw * 0.6) });
      sv("path", inkAttrs({ d: "M-3 -6 Q0 -9 3 -6", "stroke-width": f2(lw * 0.6) }), E.glanceFace);
    }
    if (L.glasses === "square") {
      shape(smooth([[-29, -15], [-4, -15], [-5, 7], [-28, 7]], true, 0.3), "rgba(255,255,255,0.12)", E.glanceFace, { "stroke-width": f2(lw * 0.6) });
      shape(smooth([[4, -15], [29, -15], [28, 7], [5, 7]], true, 0.3), "rgba(255,255,255,0.12)", E.glanceFace, { "stroke-width": f2(lw * 0.6) });
      sv("path", inkAttrs({ d: "M-4 -8 L4 -8", "stroke-width": f2(lw * 0.6) }), E.glanceFace);
    }
    (HS.front || []).forEach(function (h) { hairShape(h, E.turn); });
    (HS.strokes || []).forEach(function (d) { sv("path", inkAttrs({ d: d, "stroke-width": f2(lw * 1.9) }), E.turn); });
    (HS.strokes2 || []).forEach(function (d) { sv("path", inkAttrs({ d: d, "stroke-width": f2(lw * 0.55), "stroke-opacity": 0.55 }), E.turn); });
    (HS.dots || []).forEach(function (c) { shape(ell(c[0], c[1], c[2], c[2]), c[3], E.turn, { "stroke-width": f2(lw * 0.6) }); });

    /* two-hand prop layer (card, menu, envelope, book) */
    E.two = sv("g", { transform: "translate(0 0) rotate(0)" }, E.upper);
    var props = {};
    (function () {
      var r = K.rng(seed + 21), g;
      g = props.card = sv("g", { "class": "kp-prop" }, E.two);
      shape(smooth(jit([[-64, -42], [64, -44], [65, 40], [-63, 42]], r, 1.4), true, 0.12), TONE.paper, g);
      props.cardBody = sv("g", {}, g);
      sv("path", { d: "M-42 -10 L38 -11 M-42 12 L18 11", stroke: INK, "stroke-opacity": 0.3, "stroke-width": f2(lw * 0.8), "stroke-linecap": "round" }, props.cardBody);
      g = props.menu = sv("g", { "class": "kp-prop" }, E.two);
      shape(smooth(jit([[-44, -62], [44, -63], [45, 56], [-43, 57]], r, 1.4), true, 0.12), TONE.paper, g);
      sv("path", { d: "M-30 -42 L30 -42", stroke: INK, "stroke-width": f2(lw * 1.2), "stroke-linecap": "round" }, g);
      sv("path", { d: "M-30 -18 L22 -18 M-30 2 L28 2 M-30 22 L18 22 M-30 42 L24 42", stroke: INK, "stroke-opacity": 0.3, "stroke-width": f2(lw * 0.8), "stroke-linecap": "round" }, g);
      g = props.envelope = sv("g", { "class": "kp-prop" }, E.two);
      shape(smooth(jit([[-64, -40], [64, -41], [65, 40], [-63, 41]], r, 1.3), true, 0.12), TONE.paper, g);
      sv("path", inkAttrs({ d: "M-62 -38 L0 8 L63 -39", "stroke-width": f2(lw * 0.75) }), g);
      g = props.book = sv("g", { "class": "kp-prop" }, E.two);
      shape("M-74 -40 Q-38 -52 0 -40 L0 38 Q-38 26 -74 38 Z", TONE.paper, g);
      shape("M74 -40 Q38 -52 0 -40 L0 38 Q38 26 74 38 Z", TONE.paper, g);
      sv("path", { d: "M-54 -20 L-12 -22 M-54 -4 L-12 -6 M-54 12 L-20 10 M12 -22 L54 -20 M12 -6 L54 -4 M12 10 L40 12", stroke: INK, "stroke-opacity": 0.3, "stroke-width": f2(lw * 0.7), "stroke-linecap": "round" }, g);
      g = props.bookClosed = sv("g", { "class": "kp-prop" }, E.two);
      shape(smooth(jit([[-36, -44], [36, -45], [37, 40], [-35, 41]], r, 1), true, 0.12), TONE.slate, g);
      sv("path", inkAttrs({ d: "M-26 -44 L-26 41", "stroke-width": f2(lw * 0.7) }), g);
      PROPS2.forEach(function (k) { props[k].style.opacity = "0"; });
    })();

    /* back arm in front of the torso (crossed or reaching poses), front arm; the two-hand prop sits over the forearms
       and under both hands, so the hands grip its edges */
    E.bArmF = sv("g", {}, E.upper);
    E.bArmFp = tubePair(E.bArmF, D.AT, top);
    E.fArm = sv("g", {}, E.upper);
    E.fArmP = tubePair(E.fArm, D.AT, top);
    E.upper.appendChild(E.two);
    E.bHandFG = sv("g", {}, E.upper);
    E.bHandF = handGroup(E.bHandFG, false);
    E.fHand = handGroup(E.upper, true);
    PROPS1.forEach(function (k) { props[k] = E.fHand.props[k]; });
    props.noteBody = E.fHand.props.noteBody; props.screen = E.fHand.props.screen;

    /* ---------- kinematics ---------- */
    var bows = []; for (var bi = 0; bi < 8; bi++) bows.push((rng() - 0.5) * 5);
    function bodyGeo(st) {
      var hip = [st.hipX, st.hipY];
      function R(lx, ly) { var q = rotv([lx * st.sx, ly * st.sy], st.lean); return add(hip, q); }
      var g = { hip: hip, R: R };
      g.head = R(0, -D.TH - D.HR + 14 + st.shrug * 0.45 / st.sy);
      g.fS = R(D.shX, -D.TH + 22 - st.shrug / st.sy); g.bS = R(-D.shX, -D.TH + 22 - st.shrug / st.sy);
      g.fH = R(D.hipJX, -8); g.bH = R(-D.hipJX, -8);
      g.fK = add(g.fH, mul(dirv(st.fl1), D.thigh * st.ftl)); g.fA = add(g.fK, mul(dirv(st.fl2), D.shin));
      g.bK = add(g.bH, mul(dirv(st.bl1), D.thigh * st.btl)); g.bA = add(g.bK, mul(dirv(st.bl2), D.shin));
      g.faceC = add(g.head, rotv([st.turn * 26, st.down], st.lean + st.tilt));
      return g;
    }
    function refPt(ref, g, st, side) {
      var nm = ref[0], b;
      if (nm === "S") b = side === "f" ? g.fS : g.bS;
      else if (nm === "fE") b = g.fE;
      else if (nm === "bE") b = g.bE;
      else if (nm === "chest") b = g.R(D.tw * 0.5, -D.TH * 0.6);
      else if (nm === "belly") b = g.R(D.tw * 0.5, -D.TH * 0.28);
      else if (nm === "chin") b = add(g.faceC, [4, 50]);
      else if (nm === "mouth") b = add(g.faceC, [3, 22]);
      else if (nm === "headTop") b = add(g.head, [0, -D.HR]);
      else if (nm === "kneeF") b = g.fK;
      else if (nm === "kneeB") b = g.bK;
      else if (nm === "lap") b = st.sit === 1 ? [st.hipX + D.thigh * 0.55, st.hipY - D.LT * 0.5 - 4] : g.R(D.tw * 0.6, -4);
      else if (nm === "table") b = [st.hipX + D.thigh + 44, st.hipY - 60];
      else b = g.hip;
      return [b[0] + (ref[1] || 0), b[1] + (ref[2] || 0)];
    }
    function solveArm(def, side, g, st) {
      var S = side === "f" ? g.fS : g.bS, a1, a2, ua = 1, fa = 1;
      if (def.a1 != null) { a1 = def.a1; a2 = def.a1 + (def.b || 0); }
      else if (def.e) {
        var Ee = refPt(def.e, g, st, side), W = refPt(def.w, g, st, side);
        a1 = angOf(sub(Ee, S)); ua = clamp(vlen(sub(Ee, S)) / D.UA, 0.45, 1.3);
        a2 = a1 + n180(angOf(sub(W, Ee)) - a1); fa = clamp(vlen(sub(W, Ee)) / D.FA, 0.45, 1.35);
      } else {
        var T = refPt(def.to, g, st, side), v = sub(T, S), d = clamp(vlen(v), Math.abs(D.UA - D.FA) + 2, D.UA + D.FA - 1);
        var base = angOf(v), al = deg(Math.acos(clamp((D.UA * D.UA + d * d - D.FA * D.FA) / (2 * D.UA * d), -1, 1)));
        var sgn = def.elbow === "up" ? (base > 0 ? 1 : -1) : (base > 0 ? -1 : 1);
        a1 = base + sgn * al;
        var Ep = add(S, mul(dirv(a1), D.UA));
        a2 = a1 + n180(angOf(sub(T, Ep)) - a1);
      }
      return { a1: a1, a2: a2, ua: ua, fa: fa, h: def.h || 0 };
    }
    function computePose(name, po) {
      po = po || {};
      var pp = parsePose(name), B = BODY[pp.body], A = ARMS[po.arms || pp.arms] || ARMS.rest;
      var st = { name: name, sit: B.sit };
      var turn = A.turnSet != null && B.sit !== 1 && B.turn < 0.5 ? A.turnSet : B.turn + (B.turn < 0.5 ? (A.turnAdd || 0) : 0);
      st.turn = po.turn != null ? po.turn : (o.turn != null && B.turn < 0.5 ? o.turn : turn);
      st.lean = po.lean != null ? po.lean : (A.lean || 0) * (B.sit === 2 ? 0 : 1);
      st.shrug = po.shrug != null ? po.shrug : (A.shrug || 0);
      st.tilt = po.tilt != null ? po.tilt : (A.tilt || 0) * (B.sit === 2 || B.turn === 0 ? 0.4 : 1);
      st.down = po.down != null ? po.down : (A.down || 0);
      st.sy = po.sy != null ? po.sy : (A.sy || 1);
      st.sx = 1 - 0.32 * st.turn;
      st.ftl = 1; st.btl = 1;
      if (B.sit === 1) { st.hipX = sitHipX; st.hipY = sitHipY; st.fl1 = 87; st.fl2 = 3; st.bl1 = 93; st.bl2 = -3; }
      else if (B.sit === 2) { st.hipX = 0; st.hipY = fsHipY; st.fl1 = 42; st.fl2 = 2; st.bl1 = -42; st.bl2 = -2; st.ftl = 0.34; st.btl = 0.34; }
      else if (B.sit === 3 || B.sit === 4) {
        var k = B.sit === 3 ? 1 : -1;
        st.fl1 = 20 * k; st.fl2 = 20 * k - (k < 0 ? 28 : 4); st.bl1 = -20 * k; st.bl2 = -20 * k - (k > 0 ? 28 : 4);
        st.hipX = 0; st.hipY = -(D.thigh + D.shin) * Math.cos(rad(20)) - 10 + 4;
      } else { st.hipX = 0; st.hipY = -(D.thigh + D.shin) * Math.cos(rad(4)) - 10; st.fl1 = 4; st.fl2 = 4; st.bl1 = -4; st.bl2 = -4; }
      if (po.hipX != null) st.hipX += po.hipX;
      if (po.hipY != null) st.hipY += po.hipY;
      if (B.sit === 2) st.hipY += (1 - st.sy) * 0;
      var g = bodyGeo(st);
      var fd = A.f, bd = A.b;
      if ((B.sit === 3 || B.sit === 4) && pp.arms === "walk") { var kk = B.sit === 3 ? 1 : -1; fd = { a1: -16 * kk, b: 6 - 10 * kk, sh: "mitten" }; bd = { a1: 16 * kk, b: 6 + 10 * kk, sh: "mitten" }; }
      var fa, ba, backFirst = JSON.stringify(fd).indexOf("\"bE\"") >= 0;
      if (backFirst) { ba = solveArm(bd, "b", g, st); g.bE = add(g.bS, mul(dirv(ba.a1), D.UA * ba.ua)); fa = solveArm(fd, "f", g, st); }
      else { fa = solveArm(fd, "f", g, st); g.fE = add(g.fS, mul(dirv(fa.a1), D.UA * fa.ua)); ba = solveArm(bd, "b", g, st); }
      st.fa1 = fa.a1; st.fa2 = fa.a2; st.fua = fa.ua; st.ffa = fa.fa; st.fh = (po.fh != null ? po.fh : fa.h);
      st.ba1 = ba.a1; st.ba2 = ba.a2; st.bua = ba.ua; st.bfa = ba.fa; st.bh = (po.bh != null ? po.bh : ba.h);
      st.fShape = po.shape || fd.sh || "mitten"; st.bShape = po.bShape || bd.sh || "mitten";
      st.bf = po.backFront != null ? po.backFront : (A.bf || 0);
      st.prop = po.prop !== undefined ? po.prop : (A.prop || null);
      st.propRot = po.propRot != null ? po.propRot : (A.propRot || 0);
      st.pAbs = po.pAbs != null ? po.pAbs : (A.pAbs || 0);
      st.chairS = o.chair === false ? 0 : (o.chair === true || o.chair === "side") ? 1 : (B.sit === 1 ? 1 : 0);
      st.chairF = o.chair === false ? 0 : o.chair === "front" ? 1 : (B.sit === 2 ? 1 : 0);
      if (o.chair === true && B.sit === 2) { st.chairS = 0; st.chairF = 1; }
      return st;
    }
    var NUMK = ["hipX", "hipY", "lean", "shrug", "tilt", "turn", "down", "sx", "sy", "fl1", "fl2", "bl1", "bl2", "ftl", "btl"];
    var ARMK = ["fa1", "fa2", "fua", "ffa", "fh", "ba1", "ba2", "bua", "bfa", "bh", "propRot", "pAbs"];
    function mix(A, B, ub, ua) {
      var st = {}, k, i;
      for (i = 0; i < NUMK.length; i++) { k = NUMK[i]; st[k] = lerp(A[k], B[k], ub); }
      for (i = 0; i < ARMK.length; i++) { k = ARMK[i]; st[k] = lerp(A[k], B[k], ua); }
      return st;
    }
    function tube(a, b, c, k1, k2) {
      function ctrl(p, q, k) { var m = mid(p, q), v = sub(q, p), n = vlen(v) || 1; return add(m, [-v[1] / n * k, v[0] / n * k]); }
      return "M" + P(a) + " Q" + P(ctrl(a, b, k1)) + " " + P(b) + " Q" + P(ctrl(b, c, k2)) + " " + P(c);
    }
    function strs(st) {
      var g = bodyGeo(st);
      var fE = add(g.fS, mul(dirv(st.fa1), D.UA * st.fua)), fW = add(fE, mul(dirv(st.fa2), D.FA * st.ffa));
      var bE = add(g.bS, mul(dirv(st.ba1), D.UA * st.bua)), bW = add(bE, mul(dirv(st.ba2), D.FA * st.bfa));
      var two = add(mid(fW, bW), [0, -14]);
      g.fW = fW; g.bW = bW;
      return {
        fArm: tube(g.fS, fE, fW, bows[0], bows[1]), bArm: tube(g.bS, bE, bW, bows[2], bows[3]),
        fLeg: tube(g.fH, g.fK, g.fA, bows[4], bows[5]), bLeg: tube(g.bH, g.bK, g.bA, bows[6], bows[7]),
        torso: "translate(" + P(g.hip) + ") rotate(" + f1(st.lean) + ") scale(" + f2(st.sx) + " " + f2(st.sy) + ")",
        head: "translate(" + P(g.head) + ") rotate(" + f1(st.lean + st.tilt) + ")",
        face: "translate(" + f1(st.turn * 26) + " " + f1(st.down) + ")",
        fHand: "translate(" + P(fW) + ") rotate(" + f1(-(st.fa2 + st.fh)) + ")",
        bHand: "translate(" + P(bW) + ") rotate(" + f1(-(st.ba2 + st.bh)) + ")",
        fProp: "translate(1 18) rotate(" + f1(st.pAbs + st.fa2 + st.fh) + ")",
        two: "translate(" + P(two) + ") rotate(" + f1(st.propRot) + ")",
        fShoe: "translate(" + P(g.fA) + ")", bShoe: "translate(" + P(g.bA) + ")",
        _g: g
      };
    }
    var TARGETS = {
      fArm: { els: E.fArmP, a: "d" }, bArm: { els: E.bArmBp.concat(E.bArmFp), a: "d" },
      fLeg: { els: E.fLeg, a: "d" }, bLeg: { els: E.bLeg, a: "d" },
      torso: { els: [E.torso], a: "transform" }, head: { els: [E.head], a: "transform" }, face: { els: [E.faceBase], a: "transform" },
      fHand: { els: [E.fHand.g], a: "transform" }, bHand: { els: [E.bHandB.g, E.bHandF.g], a: "transform" },
      fProp: { els: [E.fHand.pg], a: "transform" }, two: { els: [E.two], a: "transform" },
      fShoe: { els: [E.fShoe], a: "transform" }, bShoe: { els: [E.bShoe], a: "transform" }
    };
    function applyStrs(ss) { for (var k in TARGETS) TARGETS[k].els.forEach(function (e) { e.setAttribute(TARGETS[k].a, ss[k]); }); }
    function discreteEls(st) {
      var m = [];
      m.push([E.bArmB, 1 - st.bf], [E.bArmF, st.bf], [E.bHandFG, st.bf], [E.chairSide, st.chairS], [E.chairFront, st.chairF]);
      SHAPES.forEach(function (k) { m.push([E.fHand.shapes[k], st.fShape === k ? 1 : 0]); m.push([E.bHandB.shapes[k], st.bShape === k ? 1 : 0]); m.push([E.bHandF.shapes[k], st.bShape === k ? 1 : 0]); });
      PROPS1.concat(PROPS2).forEach(function (k) { m.push([props[k], st.prop === k ? 1 : 0]); });
      return m;
    }

    /* ---------- face strings ---------- */
    function brow(cx, cy, r) {
      var a = rotv([-8.5 * fe, 0], r), b = rotv([8.5 * fe, 0], r), c = rotv([0, -3.6], r);
      return "M" + P(add([cx, cy], a)) + " Q" + P(add([cx, cy], c)) + " " + P(add([cx, cy], b));
    }
    function mouthD(f) {
      var cx = 3 + f.mx, cy = 22 + f.my, w = f.w * (0.85 + 0.15 * fe), Lp = [cx - w / 2, cy + f.tilt], Rp = [cx + w / 2, cy - f.tilt];
      var hx = lerp(w / 6, w * 0.62, f.o);     /* o: 0 = lips, 1 = a round "O" */
      var c1 = [cx - hx, cy + f.up * 1.33 - f.wave * 5], c2 = [cx + hx, cy + f.up * 1.33 + f.wave * 5];
      var c3 = [cx + hx, cy + f.lo * 1.33 + f.wave * 5], c4 = [cx - hx, cy + f.lo * 1.33 - f.wave * 5];
      return "M" + P(Lp) + " C" + P(c1) + " " + P(c2) + " " + P(Rp) + " C" + P(c3) + " " + P(c4) + " " + P(Lp) + " Z";
    }
    function faceStrs(f) {
      var rx = 5.6 * fe, ry = 7.6 * fe * f.open, sep = 16 + (fe - 1) * 3;
      return { eyeL: ell(-sep, -4, rx, ry), eyeR: ell(sep, -4, rx, ry), browL: brow(-sep - 1, -21 - (fe - 1) * 4 + f.bLy, f.bLr), browR: brow(sep + 1, -21 - (fe - 1) * 4 + f.bRy, f.bRr),
               mouth: mouthD(f), eyes: "translate(" + f1(f.ex) + " " + f1(f.ey) + ")" };
    }
    var FT = { eyeL: E.eyeL, eyeR: E.eyeR, browL: E.browL, browR: E.browR, mouth: E.mouth };

    /* ---------- initial state ---------- */
    var cur = computePose(o.pose || "stand", o.poseOpts);
    var curS = strs(cur);
    applyStrs(curS);
    discreteEls(cur).forEach(function (m) { m[0].style.opacity = String(m[1]); });
    var fcur = faceState(o.face || "neutral");
    var fsI = faceStrs(fcur);
    for (var fk in FT) FT[fk].setAttribute("d", fsI[fk]);
    E.eyes.setAttribute("transform", fsI.eyes);
    var gcur = { x: 0, y: 0, r: 0 };

    /* ---------- handle ---------- */
    var p = hd;
    p.look = lookN; p.scale = s; p.flip = flip; p.props = props; p.parts = E; p.dims = D; p.lineWidth = linePx;
    p.foot = { x: X, y: Y };
    /* tighter box for K.cam.focus / K.worldRect */
    p.x = X - 130 * s; p.y = Y - 520 * s * L.h; p.w = 260 * s; p.h = 520 * s * L.h;
    p.poseName = function () { return cur.name; };

    /* parent coordinates of a rig point (build-time, current pose; includes K.move offsets, not rotation/scale) */
    function toParent(u) { return { x: X + fs * u[0] * s + (hd.pose ? hd.pose.x : 0), y: Y + u[1] * s + (hd.pose ? hd.pose.y : 0) }; }
    p.point = function (name) {
      var g = curS._g;
      if (name === "head" || name === "headTop") return toParent(add(g.head, [0, -D.HR - 12]));
      if (name === "headCentre" || name === "headCenter") return toParent(g.head);
      if (name === "mouth") return toParent(add(g.faceC, [3, 22]));
      if (name === "hand") return toParent(g.fW);
      if (name === "backHand") return toParent(g.bW);
      if (name === "table") { var st = computePose("sitWrite"); return toParent([st.hipX + D.thigh + 44, st.hipY - 60 + 26]); }
      if (name === "seat") return toParent([cur.sit === 2 ? 0 : sitHipX, cur.sit === 2 ? fsHipY + 8 : seatY]);
      return toParent([0, 0]);
    };

    /* p.pose(tl, t, name, {dur, ease, arms, lean, tilt, down, shrug, turn, sy, prop, propRot, pAbs, shape, fh, bh, backFront, hipX, hipY})
       The kit keeps an object's place in hd.pose {x,y,scale,rot} (K.enter, K.move). Here hd.pose is this method, and the
       method carries those four numbers as properties; K.move's assignment is caught by a setter, so both uses work. */
    var poseFn = function (tl, t, name, po) {
      po = po || {};
      var nx = computePose(name, po), dur = po.dur == null ? 0.6 : po.dur, ease = easeFn(po.ease);
      if (dur < 0.034) dur = 0.034;
      var n = Math.max(2, Math.round(dur * 15)), samples = [], times = [];
      for (var i = 0; i <= n; i++) {
        var u = i / n, ub = ease(clamp(u / 0.86, 0, 1)), ua = ease(clamp((u - 0.12) / 0.88, 0, 1));
        samples.push(i === 0 ? curS : i === n ? strs(nx) : strs(mix(cur, nx, ub, ua)));
        times.push(t + dur * u);
      }
      for (var k in TARGETS) {
        var same = true;
        for (i = 1; i <= n; i++) if (samples[i][k] !== samples[0][k]) { same = false; break; }
        if (same) continue;
        for (i = 0; i < n; i++) {
          if (samples[i][k] === samples[i + 1][k]) continue;
          var a = {}, b = {}; a[TARGETS[k].a] = samples[i][k]; b[TARGETS[k].a] = samples[i + 1][k];
          ft(tl, TARGETS[k].els, { attr: a }, { attr: b, duration: times[i + 1] - times[i], ease: "none" }, times[i]);
        }
      }
      var A0 = discreteEls(cur), A1 = discreteEls(nx);
      for (i = 0; i < A0.length; i++) if (A0[i][1] !== A1[i][1])
        ft(tl, A0[i][0], { opacity: A0[i][1] }, { opacity: A1[i][1], duration: Math.max(0.05, dur * 0.22), ease: "none" }, t + dur * 0.4);
      cur = nx; curS = samples[n];
      return t + dur;
    };
    var place = hd.pose || { x: 0, y: 0, scale: 1, rot: hd.rot || 0 };
    poseFn.x = place.x; poseFn.y = place.y; poseFn.scale = place.scale; poseFn.rot = place.rot;
    Object.defineProperty(p, "pose", { configurable: true, enumerable: true,
      get: function () { return poseFn; },
      set: function (v) { if (v && typeof v === "object") { poseFn.x = v.x; poseFn.y = v.y; poseFn.scale = v.scale; poseFn.rot = v.rot; } } });
    /* re-pose with changes, keeping the current pose name: p.adjust(tl,t,{tilt:8, down:4}) */
    p.adjust = function (tl, t, po) { return p.pose(tl, t, cur.name, po); };

    /* expressions */
    function faceTo(tl, t, nf, dur, ease) {
      var a = faceStrs(fcur), b = faceStrs(nf);
      for (var k in FT) if (a[k] !== b[k]) ft(tl, FT[k], { attr: { d: a[k] } }, { attr: { d: b[k] }, duration: dur, ease: ease || "power2.inOut" }, t);
      if (a.eyes !== b.eyes) ft(tl, E.eyes, { attr: { transform: a.eyes } }, { attr: { transform: b.eyes }, duration: dur, ease: ease || "power2.inOut" }, t);
      fcur = nf;
      return t + dur;
    }
    p.face = function (tl, t, name, fo) { fo = fo || {}; return faceTo(tl, t, faceState(name, fo), fo.dur == null ? 0.22 : fo.dur, fo.ease); };
    p.faceName = function () { return fcur; };

    /* eyes and head toward a screen direction: 'left' 'right' 'up' 'down' 'upLeft' 'upRight' 'downLeft' 'downRight' 'center' or {x,y} (-1..1) */
    var GD = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], upLeft: [-1, -1], upRight: [1, -1], downLeft: [-1, 1], downRight: [1, 1], center: [0, 0], front: [0, 0] };
    function glanceStrs(g) {
      return { eyes: "translate(" + f1(g.x * 6.5) + " " + f1(g.y * 6) + ")", face: "translate(" + f1(g.x * 7) + " " + f1(g.y * 4) + ")", turn: "rotate(" + f1(g.r) + " 0 45)" };
    }
    function glanceTo(tl, t, ng, dur) {
      var a = glanceStrs(gcur), b = glanceStrs(ng);
      if (a.eyes !== b.eyes) ft(tl, E.eyesGlance, { attr: { transform: a.eyes } }, { attr: { transform: b.eyes }, duration: dur, ease: "power2.inOut" }, t);
      if (a.face !== b.face) ft(tl, E.glanceFace, { attr: { transform: a.face } }, { attr: { transform: b.face }, duration: dur * 1.15, ease: "power2.inOut" }, t);
      if (a.turn !== b.turn) ft(tl, E.turn, { attr: { transform: a.turn } }, { attr: { transform: b.turn }, duration: dur * 1.3, ease: "power2.inOut" }, t);
      gcur = ng;
    }
    p.glance = function (tl, t, dir, go) {
      go = go || {};
      var v = typeof dir === "object" ? [dir.x || 0, dir.y || 0] : (GD[dir] || [0, 0]);
      var head = go.head == null ? 7 : go.head;
      var ng = { x: v[0] * fs, y: v[1], r: v[0] * fs * head };
      if (go.eyesOnly) ng.r = 0;
      var dur = go.dur == null ? 0.22 : go.dur;
      glanceTo(tl, t, ng, dur);
      if (go.hold != null) { glanceTo(tl, t + dur + go.hold, { x: 0, y: 0, r: 0 }, dur); return t + 2 * dur + go.hold; }
      return t + dur;
    };
    p.blink = function (tl, t) {
      var o1 = "translate(0 -4) scale(1 1) translate(0 4)", c1 = "translate(0 -4) scale(1 0.1) translate(0 4)";
      ft(tl, E.blink, { attr: { transform: o1 } }, { attr: { transform: c1 }, duration: 0.06, ease: "power1.in" }, t);
      ft(tl, E.blink, { attr: { transform: c1 } }, { attr: { transform: o1 }, duration: 0.1, ease: "power1.out" }, t + 0.1);
      return t + 0.2;
    };
    p.blinks = function (tl, t0, t1, bo) {
      bo = bo || {}; var r = K.rng(seed + 77 + Math.round(t0 * 10)), t = t0 + 0.6 + r() * 1.6;
      while (t < t1 - 0.3) { p.blink(tl, t); t += (bo.min || 2.4) + r() * ((bo.max || 5) - (bo.min || 2.4)); }
      return t1;
    };
    p.nod = function (tl, t, no) {
      no = no || {}; var a = (no.amp == null ? 1 : no.amp), rr = 8 * a * Math.min(1, cur.turn * 1.6 + 0.2), dy = 5 * a, n = no.times || 2, d = no.dur || 0.34;
      var z = "translate(0 0) rotate(0 0 45)", z2 = "translate(0 0)";
      for (var i = 0; i < n; i++) {
        var k = i === 0 ? 1 : 0.6, dn = "translate(0 " + f1(dy * k * 0.4) + ") rotate(" + f1(rr * k) + " 0 45)", fd = "translate(0 " + f1(dy * k) + ")";
        ft(tl, E.nod, { attr: { transform: z } }, { attr: { transform: dn }, duration: d * 0.45, ease: "power2.out" }, t + i * d);
        ft(tl, E.nod, { attr: { transform: dn } }, { attr: { transform: z }, duration: d * 0.55, ease: "power2.inOut" }, t + i * d + d * 0.45);
        ft(tl, E.faceNod, { attr: { transform: z2 } }, { attr: { transform: fd }, duration: d * 0.45, ease: "power2.out" }, t + i * d);
        ft(tl, E.faceNod, { attr: { transform: fd } }, { attr: { transform: z2 }, duration: d * 0.55, ease: "power2.inOut" }, t + i * d + d * 0.45);
      }
      return t + n * d;
    };
    /* a very slow idle: breathing lift of the upper body and a faint head sway. Deterministic, seeded phase. */
    p.breathe = function (tl, t0, t1, bo) {
      bo = bo || {}; var amp = bo.amp == null ? 2.2 : bo.amp, r = K.rng(seed + 5), half = (bo.period || 3.6) * (0.9 + r() * 0.2) / 2;
      var t = t0 + r() * 0.6, up = false, ups = "translate(0 " + f1(-amp) + ")", dn = "translate(0 0)";
      while (t + half * 2 <= t1) {
        ft(tl, E.upper, { attr: { transform: dn } }, { attr: { transform: ups }, duration: half, ease: "sine.inOut" }, t);
        ft(tl, E.upper, { attr: { transform: ups } }, { attr: { transform: dn }, duration: half, ease: "sine.inOut" }, t + half);
        t += half * 2;
      }
      var sw = (bo.sway == null ? 1.2 : bo.sway), hs = half * 2.6, tt = t0 + r() * 0.8, sgn = r() < 0.5 ? 1 : -1, prev = "rotate(0 0 45)";
      while (tt + hs <= t1) {
        var nx = "rotate(" + f1(sgn * sw) + " 0 45)";
        if (tt + hs * 2 > t1) nx = "rotate(0 0 45)";
        ft(tl, E.idle, { attr: { transform: prev } }, { attr: { transform: nx }, duration: hs, ease: "sine.inOut" }, tt);
        prev = nx; sgn = -sgn; tt += hs;
      }
      return t1;
    };
    p.idle = function (tl, t0, t1, io) { p.breathe(tl, t0, t1, io); p.blinks(tl, t0, t1, io); return t1; };
    /* small seat shift (meeting): hip slides and back */
    p.shift = function (tl, t, so) {
      so = so || {}; var dx = so.dx == null ? 6 : so.dx, nm = cur.name;
      p.pose(tl, t, nm, { hipX: dx, lean: (cur.sit === 2 ? 0 : 3), dur: 0.35 });
      return p.pose(tl, t + 0.45, nm, { dur: 0.4 });
    };
    /* waving: p.pose(...,'wave') first, then p.wave(tl, t, {times}) */
    p.wave = function (tl, t, wo) {
      wo = wo || {}; var n = wo.times || 2, d = wo.dur || 0.32, nm = cur.name, tt = t;
      for (var i = 0; i < n; i++) { tt = p.pose(tl, tt, nm, { fh: -22, dur: d / 2, ease: "sine.inOut" }); tt = p.pose(tl, tt, nm, { fh: 18, dur: d / 2, ease: "sine.inOut" }); }
      return p.pose(tl, tt, nm, { dur: d / 2 });
    };
    /* small repeated hand motion (scrolling a phone, tapping a pen) */
    p.fidget = function (tl, t0, t1, fo) {
      fo = fo || {}; var nm = cur.name, d = fo.period || 0.7, amp = fo.amp || 6, base = cur.fh, t = t0, k = 1;
      while (t + d <= t1) { p.pose(tl, t, nm, { fh: base + amp * k, dur: d * 0.5, ease: "sine.inOut" }); k = -k; t += d * 0.5; }
      p.pose(tl, t, nm, { fh: base, dur: 0.2 });
      return t1;
    };
    /* walking (side view): p.walk(tl, t, dx, {steps, stepDur, end}) moves the figure by dx px (parent px) with a 2-pose step cycle */
    p.walk = function (tl, t, dx, wo) {
      wo = wo || {}; var n = wo.steps || 2, sd = wo.stepDur || 0.42, tt = t;
      var opt = { dur: sd * 0.5, ease: "sine.inOut", turn: wo.turn };
      tt = p.pose(tl, tt, "walkA", { dur: 0.2, turn: wo.turn });
      for (var i = 0; i < n; i++) {
        p.pose(tl, tt, "side", opt); tt += sd * 0.5;
        tt = p.pose(tl, tt, i % 2 ? "walkA" : "walkB", opt);
      }
      var tEnd = p.pose(tl, tt, wo.end || "side", { dur: 0.25, turn: wo.endTurn != null ? wo.endTurn : wo.turn });
      K.move(tl, t, p, { dx: (hd.pose.x || 0) + dx, dur: tt - t + 0.12, ease: wo.ease || "power1.inOut" });
      return tEnd;
    };

    /* bubbles. say: speech bubble (rounded rectangle, sharp tail); think: dashed cloud with three circles.
       Bubble options: {hold, size, w, h, side, accent, fill, stroke, color, empty, scribble, font, dur, keep, mouth, inside} */
    function bubbleAt(kind, text, bo) {
      bo = bo || {};
      var g = curS._g, facingRight = !flip;
      var side = bo.side || (facingRight ? "right" : "left");
      var tipU = add(g.head, [((side === "right") === facingRight ? 1 : -1) * 22 + (bo.dx || 0), -D.HR - 30 + (bo.dy || 0)]);
      if (cur.turn < 0.1 && bo.side == null && kind === "speech") { tipU = add(g.head, [0, -D.HR - 28 + (bo.dy || 0)]); side = bo.center === false ? side : "center"; }
      var tip = toParent(tipU);
      var cfg = {}; for (var k in bo) cfg[k] = bo[k];
      cfg.kind = kind; cfg.text = text; cfg.x = tip.x; cfg.y = tip.y; cfg.side = side; cfg.ink = bo.ink != null ? bo.ink : !!o.onPaper;
      return K.bubble(bo.inside ? hd : parent, cfg);
    }
    p.say = function (tl, t, text, bo) {
      bo = bo || {};
      var b = bubbleAt("speech", text, bo);
      b.in(tl, t);
      if (bo.mouth !== false) {
        var keep = fcur, sp = faceState("speaking"), half = faceState(keep, { lo: 3.5, up: 0.5 }), tt = t;
        var flaps = bo.flaps == null ? 2 : bo.flaps;
        for (var i = 0; i < flaps; i++) { tt = faceTo(tl, tt, sp, 0.09, "power1.out"); tt = faceTo(tl, tt + 0.06, half, 0.09); }
        faceTo(tl, tt, keep, 0.12);
      }
      b.end = t + 0.25;
      if (!bo.keep && bo.hold !== Infinity) b.end = b.out(tl, t + (bo.hold == null ? 1.6 : bo.hold));
      return b;
    };
    p.think = function (tl, t, text, bo) {
      bo = bo || {};
      var b = bubbleAt("thought", text, bo);
      b.in(tl, t);
      if (bo.face) p.face(tl, t, bo.face);
      b.end = t + 0.5;
      if (!bo.keep && bo.hold !== Infinity) b.end = b.out(tl, t + (bo.hold == null ? 2 : bo.hold));
      return b;
    };
    return p;
  };
  K.person.looks = LOOKS;
  K.person.poses = POSES;
  K.person.bodies = BODY;
  K.person.arms = ARMS;
  K.person.faces = FACES;

  /* =====================================================================
     K.bubble(parent, {kind:'speech'|'thought', x, y (tail tip, parent px), text, side:'right'|'left'|'center',
       size, w, h, accent, fill, stroke, color, empty, scribble, dashed, font, ink, seed})
     Speech: rounded rectangle, sharp tail, filled (accent:true -> var(--accent), text var(--accent-on);
       on paper (ink:true) -> var(--accent-ink), cream text). empty:true -> outline only (4 px, accent if accent:true).
     Thought: dashed cloud (3 px, dash 10/8) with three trailing circles; never filled with the accent unless asked.
     Text: one or two characters -> "Geo" bold (thought: italic), else "Hand". scribble:true draws a tangled line instead of text.
     Returns {el, x, y, w, h, in(tl,t), out(tl,t), text}
     ===================================================================== */
  K.bubble = function (parent, o) {
    o = o || {};
    var kind = o.kind || "speech", text = o.text == null ? "" : String(o.text), r = K.rng(o.seed || (text.length * 31 + 7));
    var letter = text.length > 0 && text.length <= 2 && !o.scribble;
    var size = o.size || (letter ? 56 : 40);
    if (size < 36 && text) console.warn("[people] bubble text " + size + " px is under 36 px");
    var ink = !!o.ink, w, h;
    if (kind === "speech") {
      w = o.w || (o.scribble ? 150 : letter ? Math.round(size * 1.55) : Math.round(text.length * size * 0.5 + size * 1.3));
      h = o.h || (o.scribble ? 86 : letter ? Math.round(size * 1.38) : Math.round(size * 1.75));
      if (!text && !o.scribble && !o.w) { w = 96; h = 78; }
    } else {
      w = o.w || (letter ? Math.round(size * 2.3) : text ? Math.round(text.length * size * 0.5 + size * 2.0) : 150);
      h = o.h || (letter ? Math.round(size * 1.75) : text ? Math.round(size * 2.1) : 104);
    }
    var side = o.side || "right", tail = kind === "speech" ? 34 : 70;
    var tipX = side === "right" ? w * 0.16 : side === "left" ? w * 0.84 : w * 0.5, tipY = h + tail;
    var hd = K.obj(parent, "k-bubble", { x: o.x - tipX, y: o.y - tipY, w: w, h: h, show: o.show, id: o.id, z: o.z == null ? 5 : o.z });
    var el = hd.el;
    el.style.transformOrigin = f1(tipX) + "px " + f1(tipY) + "px";
    var svg = sv("svg", { "class": "k-bubble-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, el);
    var fill, stroke, txt, sw = o.lineW || 4;
    if (kind === "speech") {
      if (o.empty) { fill = "none"; stroke = paint(o.stroke, o.accent ? (ink ? "accentInk" : "accent") : (ink ? "ink" : "cream")); }
      else {
        fill = paint(o.fill, o.accent ? (ink ? "accentInk" : "accent") : (ink ? "paper" : "cream"));
        stroke = paint(o.stroke, ink ? "ink" : (o.accent ? "none" : "ink"));
        if (stroke === "none") stroke = fill;
      }
      txt = paint(o.color, o.accent && !o.empty ? (ink ? "#f6efe0" : "accentOn") : (o.empty ? (ink ? "ink" : "cream") : "ink"));
      var rr = Math.min(o.radius || 30, h / 2 - 2), tb = side === "right" ? w * 0.3 : side === "left" ? w * 0.7 : w * 0.5, tw = Math.min(30, w * 0.22);
      var j = function () { return (r() - 0.5) * 2.4; };
      var d = "M" + P([rr, j()]) + " L" + P([w - rr, j()]) + " Q" + P([w, 0]) + " " + P([w + j(), rr]) + " L" + P([w + j(), h - rr]) + " Q" + P([w, h]) + " " + P([w - rr, h + j()]) +
        " L" + P([tb + tw / 2, h]) + " Q" + P([tb + tw * 0.1 + (tipX - tb) * 0.3, h + tail * 0.4]) + " " + P([tipX, tipY]) +
        " Q" + P([tb - tw * 0.25 + (tipX - tb) * 0.2, h + tail * 0.35]) + " " + P([tb - tw / 2, h]) +
        " L" + P([rr, h + j()]) + " Q" + P([0, h]) + " " + P([j(), h - rr]) + " L" + P([j(), rr]) + " Q" + P([0, 0]) + " " + P([rr, 0]) + " Z";
      var bp = sv("path", { d: d, "stroke-width": sw, "stroke-linejoin": "round" }, svg);
      bp.style.fill = fill; bp.style.stroke = stroke;
    } else {
      fill = paint(o.fill, o.accent ? (ink ? "accentInk" : "accent") : "none");
      stroke = paint(o.stroke, o.outline != null ? o.outline : (ink ? "ink" : "cream"));
      txt = paint(o.color, o.fill || o.accent ? (ink ? "#f6efe0" : "accentOn") : (ink ? "ink" : "cream"));
      var cx = w / 2, cy = h / 2, rx = w / 2 - 9, ry = h / 2 - 9, n = Math.max(7, Math.round((rx + ry) * Math.PI / 52)), dd = "", i;
      var pts = []; for (i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * Math.PI * 2 + (r() - 0.5) * 0.08; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]); }
      for (i = 0; i < n; i++) {
        var p0 = pts[i], p1 = pts[(i + 1) % n], am = (p0[2] + (i === n - 1 ? p1[2] + Math.PI * 2 : p1[2])) / 2, bulge = 1.0 + 30 / Math.max(rx, ry);
        var c = [cx + Math.cos(am) * rx * bulge, cy + Math.sin(am) * ry * bulge];
        dd += (i === 0 ? "M" + P(p0) : "") + " Q" + P(c) + " " + P(p1);
      }
      var cp = sv("path", { d: dd + " Z", "stroke-width": o.lineW || 3, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
      cp.style.fill = fill; cp.style.stroke = stroke;
      if (o.dashed !== false) cp.setAttribute("stroke-dasharray", "10 8");
      var from = [side === "right" ? w * 0.3 : side === "left" ? w * 0.7 : w * 0.5, h + 2], circles = [];
      [[0.28, 10], [0.62, 7], [0.92, 4.5]].forEach(function (q) {
        var c2 = sv("circle", { cx: f1(lerp(from[0], tipX, q[0])), cy: f1(lerp(from[1], tipY, q[0])), r: q[1], "stroke-width": 3 }, svg);
        c2.style.fill = fill === "none" ? "none" : fill; c2.style.stroke = stroke;
        if (o.dashed !== false && q[1] > 8) c2.setAttribute("stroke-dasharray", "6 5");
        circles.push(c2);
      });
      hd.circles = circles; hd.cloud = cp;
    }
    var tx = K.mk("div", "k-bubble-text " + (letter ? (kind === "thought" ? "k-bt-letter k-bt-italic" : "k-bt-letter") : "k-bt-hand"), el);
    tx.style.width = w + "px"; tx.style.height = h + "px"; tx.style.fontSize = size + "px"; tx.style.color = txt;
    if (o.font) tx.style.fontFamily = o.font;
    if (o.scribble) {
      var ss = sv("svg", { "class": "k-bubble-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, el), spts = [], rs = K.rng(o.seed || 41), sx0 = w * 0.2, sx1 = w * 0.8;
      for (var q = 0; q <= 16; q++) spts.push([lerp(sx0, sx1, q / 16) + (rs() - 0.5) * 30, h / 2 + (q % 2 ? -1 : 1) * h * (0.08 + rs() * 0.16)]);
      var sp = sv("path", { d: smooth(spts, false, 1.2), fill: "none", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }, ss);
      sp.style.stroke = txt;
      hd.scribble = sp;
    } else tx.textContent = text;
    hd.text = tx; hd.kind = kind; hd.tip = { x: o.x, y: o.y };
    var inDur = kind === "speech" ? 0.25 : 0.4;
    hd.in = function (tl, t) {
      if (kind === "speech") {
        ft(tl, el, { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: inDur, ease: "back.out(2.2)" }, t);
      } else {
        ft(tl, el, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, t);
        ft(tl, hd.circles.slice().reverse(), { opacity: 0 }, { opacity: 1, duration: 0.14, ease: "power1.out", stagger: 0.08 }, t);
        ft(tl, [hd.cloud, tx], { opacity: 0, scale: 0.85, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, t + 0.16);
        if (hd.scribble) ft(tl, hd.scribble, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t + 0.16);
      }
      return t + inDur;
    };
    hd.out = function (tl, t, oo) { var d = (oo && oo.dur) || 0.25; ft(tl, el, { opacity: 1 }, { opacity: 0, duration: d, ease: "power1.in" }, t); return t + d; };
    if (kind === "thought" && !o.show) { hd.circles.concat([hd.cloud, tx]).forEach(function (e) { e.style.opacity = "0"; }); }
    if (o.show) el.style.opacity = "1";
    return hd;
  };

  /* =====================================================================
     PROPS AND SETS (ink line, cream paper). All return kit-style handles, hidden until shown/entered
     unless {show:true}.
     ===================================================================== */
  function inkSvg(parent, cls, o, w, h, ox, oy) {
    var hd = K.obj(parent, cls, { x: o.x - ox * (o.scale || 1), y: o.y - oy * (o.scale || 1), w: w * (o.scale || 1), h: h * (o.scale || 1), show: o.show, id: o.id, z: o.z, rot: o.rot });
    var s = o.scale || 1;
    var svg = sv("svg", { "class": "k-prop-svg", width: f1(w * s), height: f1(h * s), viewBox: (-ox) + " " + (-oy) + " " + w + " " + h }, hd.el);
    if (o.onPaper) hd.el.classList.add("k-onpaper");
    var g = sv("g", { transform: o.flip ? "scale(-1 1)" : null }, svg);
    hd.svg = svg; hd.g = g; hd.lw = (o.line || 5) / s;
    return hd;
  }
  function pth(g, d, fill, lw, extra) { var a = { d: d, fill: fill || "none", stroke: INK, "stroke-width": f2(lw), "stroke-linecap": "round", "stroke-linejoin": "round" }; for (var k in extra) a[k] = extra[k]; return sv("path", a, g); }

  /* table: front view (x,y = centre of the front edge of the top, w wide, depth of the top in view, h = top to floor) or side view (view:'side') */
  K.table = function (parent, o) {
    o = o || {};
    var w = o.w || 600, dep = o.depth == null ? 60 : o.depth, h = o.h || 200, r = K.rng(o.seed || 12), J = function (p) { return jit(p, r, 1.4); };
    var hd = inkSvg(parent, "k-table", o, w + 80, h + dep + 40, w / 2 + 40, dep + 20), g = hd.g, lw = hd.lw;
    if (o.view === "side") {
      pth(g, smooth(J([[-w / 2, -6], [w / 2, -6], [w / 2, 12], [-w / 2, 12]]), true, 0.2), TONE.sand, lw);
      pth(g, "M" + f1(-w / 2 + 30) + " 12 L" + f1(-w / 2 + 34) + " " + f1(h) + " M" + f1(w / 2 - 30) + " 12 L" + f1(w / 2 - 34) + " " + f1(h), null, lw * 2.4);
    } else {
      var ins = dep * 0.5;
      pth(g, smooth(J([[-w / 2 + ins, -dep, "s"], [w / 2 - ins, -dep, "s"], [w / 2, 0, "s"], [-w / 2, 0, "s"]]), true), TONE.sand, lw);
      pth(g, smooth(J([[-w / 2, 0, "s"], [w / 2, 0, "s"], [w / 2, 24, "s"], [-w / 2, 24, "s"]]), true), TONE.stone, lw);
      pth(g, "M" + f1(-w / 2 + 26) + " 24 L" + f1(-w / 2 + 28) + " " + f1(h) + " M" + f1(w / 2 - 26) + " 24 L" + f1(w / 2 - 28) + " " + f1(h), null, lw * 2.4);
    }
    return hd;
  };
  /* chair alone: K.chair(parent,{x,y (floor under the seat centre), scale, view:'side'|'front', flip}) */
  K.chair = function (parent, o) {
    o = o || {};
    var hd = inkSvg(parent, "k-chairprop", o, 220, 300, 110, 290), g = hd.g, lw = hd.lw, r = K.rng(o.seed || 5), J = function (p) { return jit(p, r, 1.2); };
    if (o.view === "front") {
      pth(g, "M-66 -104 L-68 0 M66 -104 L68 0", null, lw * 2.4);
      pth(g, smooth(J([[-64, -250], [64, -250], [66, -114], [-66, -114]]), true, 0.25), TONE.stone, lw);
      pth(g, smooth(J([[-74, -116], [74, -116], [76, -98], [-76, -98]]), true, 0.3), TONE.stone, lw);
    } else {
      pth(g, "M-52 -262 L-54 0 M58 -104 L61 0", null, lw * 2.4);
      pth(g, smooth(J([[-60, -268], [-43, -268], [-42, -196], [-59, -196]]), true, 0.4), TONE.stone, lw);
      pth(g, smooth(J([[-62, -116], [70, -116], [70, -103], [-62, -103]]), true, 0.3), TONE.stone, lw);
    }
    return hd;
  };
  /* easel with a card: K.easel(parent,{x,y (floor centre), scale, cardW, cardH}); hd.card = {x,y,w,h} in parent px; hd.cardEl = HTML div over the card for content */
  K.easel = function (parent, o) {
    o = o || {};
    var cw = o.cardW || 300, ch = o.cardH || 200, H = o.h || 520, s = o.scale || 1;
    var hd = inkSvg(parent, "k-easel", o, cw + 120, H + 40, cw / 2 + 60, H + 10), g = hd.g, lw = hd.lw, r = K.rng(o.seed || 8);
    pth(g, "M" + f1(-cw * 0.28) + " 0 L-6 " + f1(-H) + " M" + f1(cw * 0.28) + " 0 L6 " + f1(-H) + " M0 " + f1(-H + 20) + " L4 -40", null, lw * 2.2);
    var top = -H + 40;
    pth(g, smooth(jit([[-cw / 2 - 10, top + ch + 4], [cw / 2 + 10, top + ch + 4], [cw / 2 + 10, top + ch + 18], [-cw / 2 - 10, top + ch + 18]], r, 1), true, 0.3), TONE.stone, lw);
    pth(g, smooth(jit([[-cw / 2, top, "s"], [cw / 2, top, "s"], [cw / 2, top + ch, "s"], [-cw / 2, top + ch, "s"]], r, 1.4), true), TONE.paper, lw);
    hd.card = { x: o.x - cw / 2 * s, y: o.y + top * s, w: cw * s, h: ch * s };
    var c = K.mk("div", "k-easel-card", hd.el);
    c.style.left = ((o.x - cw / 2 * s) - (o.x - (cw / 2 + 60) * s)) + "px"; c.style.top = ((H + 10 + top) * s) + "px";
    c.style.width = (cw * s) + "px"; c.style.height = (ch * s) + "px";
    hd.cardEl = c;
    return hd;
  };
  /* coffee-shop menu board (wall board, no words): K.menuBoard(parent,{x,y (top-left), w, h, rows, seed}) */
  K.menuBoard = function (parent, o) {
    o = o || {};
    var w = o.w || 420, h = o.h || 300, rows = o.rows || 5, r = K.rng(o.seed || 19);
    var hd = inkSvg(parent, "k-menuboard", o, w + 40, h + 90, 20, 70), g = hd.g, lw = hd.lw;
    pth(g, "M" + f1(w * 0.2) + " 0 L" + f1(w * 0.5) + " -56 L" + f1(w * 0.8) + " 0", null, lw * 0.8);
    pth(g, smooth(jit([[0, 0, "s"], [w, 0, "s"], [w, h, "s"], [0, h, "s"]], r, 1.5), true), TONE.dark, lw * 1.4);
    pth(g, smooth(jit([[14, 14, "s"], [w - 14, 14, "s"], [w - 14, h - 14, "s"], [14, h - 14, "s"]], r, 1.2), true), "none", lw * 0.5, { stroke: "#efe7d3", "stroke-opacity": 0.5 });
    /* cup glyph */
    pth(g, "M" + f1(w / 2 - 18) + " 34 L" + f1(w / 2 - 14) + " 62 L" + f1(w / 2 + 14) + " 62 L" + f1(w / 2 + 18) + " 34 Z M" + f1(w / 2 + 18) + " 40 Q" + f1(w / 2 + 30) + " 44 " + f1(w / 2 + 16) + " 54", "none", lw * 0.7, { stroke: "#efe7d3" });
    for (var i = 0; i < rows; i++) {
      var yy = 92 + i * (h - 120) / Math.max(1, rows - 1) * 0.92, len = w * (0.45 + r() * 0.2);
      sv("path", { d: "M40 " + f1(yy) + " L" + f1(40 + len) + " " + f1(yy + (r() - 0.5) * 3) + " M" + f1(w - 90) + " " + f1(yy) + " L" + f1(w - 44) + " " + f1(yy), stroke: "#efe7d3", "stroke-opacity": 0.55, "stroke-width": f2(lw * 1.4), "stroke-linecap": "round" }, g);
    }
    return hd;
  };
  /* sticky note / note card in ink style: K.stickyNote(parent,{x,y,w,h,rot,text,size,cells}); .flip(tl,t) turns it face down */
  K.stickyNote = function (parent, o) {
    o = o || {};
    var w = o.w || 160, h = o.h || 150, r = K.rng(o.seed || 23);
    var hd = K.obj(parent, "k-stickynote", { x: o.x, y: o.y, w: w, h: h, rot: o.rot == null ? -3 : o.rot, show: o.show, id: o.id, z: o.z });
    var svg = sv("svg", { "class": "k-prop-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, hd.el), lw = o.line || 4;
    var face = sv("g", {}, svg);
    pth(face, smooth(jit([[2, 2, "s"], [w - 2, 2, "s"], [w - 2, h - 24, "s"], [w - 24, h - 2, "s"], [2, h - 2, "s"]], r, 1), true), TONE.paper, lw);
    pth(face, "M" + f1(w - 24) + " " + f1(h - 2) + " L" + f1(w - 22) + " " + f1(h - 22) + " L" + f1(w - 2) + " " + f1(h - 24), TONE.ash, lw * 0.8);
    if (o.cells) for (var i = 0; i < o.cells; i++) sv("rect", { x: f1(14 + i * (w - 28) / o.cells + 3), y: f1(h * 0.55), width: f1((w - 28) / o.cells - 6), height: f1(h * 0.25), fill: "none", stroke: INK, "stroke-width": 2.5 }, face);
    var back = sv("g", {}, svg); back.style.opacity = "0";
    pth(back, smooth(jit([[2, 2, "s"], [w - 2, 2, "s"], [w - 2, h - 2, "s"], [2, h - 2, "s"]], r, 1), true), TONE.ash, lw);
    if (o.text) { var t = K.mk("div", "k-sticky-text", hd.el, o.text); t.style.fontSize = (o.size || 44) + "px"; t.style.width = w + "px"; t.style.height = (h - 10) + "px"; hd.textEl = t; }
    hd.face = face; hd.back = back; hd.svg = svg;
    hd.flip = function (tl, t, fo) {
      var d = (fo && fo.dur) || 0.5;
      ft(tl, svg, { scaleY: 1 }, { scaleY: 0.04, duration: d / 2, ease: "power2.in", transformOrigin: "50% 50%" }, t);
      ft(tl, face, { opacity: 1 }, { opacity: 0, duration: 0.01, ease: "none" }, t + d / 2);
      ft(tl, back, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, t + d / 2);
      if (hd.textEl) ft(tl, hd.textEl, { opacity: 1 }, { opacity: 0, duration: 0.01, ease: "none" }, t + d / 2);
      ft(tl, svg, { scaleY: 0.04 }, { scaleY: 1, duration: d / 2, ease: "power2.out", transformOrigin: "50% 50%" }, t + d / 2);
      return t + d;
    };
    return hd;
  };
  /* doorway: K.doorway(parent,{x,y (floor centre), w, h, open}) */
  K.doorway = function (parent, o) {
    o = o || {};
    var w = o.w || 220, h = o.h || 460, r = K.rng(o.seed || 31);
    var hd = inkSvg(parent, "k-doorway", o, w + 60, h + 30, w / 2 + 30, h + 10), g = hd.g, lw = hd.lw;
    pth(g, smooth(jit([[-w / 2, 0, "s"], [-w / 2, -h, "s"], [w / 2, -h, "s"], [w / 2, 0, "s"]], r, 1.5), false), "none", lw * 1.6);
    if (o.open !== true) {
      pth(g, smooth(jit([[-w / 2 + 10, -4, "s"], [-w / 2 + 10, -h + 10, "s"], [w / 2 - 10, -h + 10, "s"], [w / 2 - 10, -4, "s"]], r, 1.2), true), TONE.stone, lw);
      sv("circle", { cx: f1(w / 2 - 32), cy: f1(-h * 0.48), r: 7, fill: INK }, g);
    } else pth(g, "M" + f1(-w / 2) + " 0 L" + f1(-w / 2 - 50) + " 30 L" + f1(-w / 2 - 50) + " " + f1(-h + 26) + " L" + f1(-w / 2) + " " + f1(-h), TONE.stone, lw);
    return hd;
  };

  /* faceless token figures: K.token(parent,{x,y (feet centre), size (total height px), kind:'icon'|'silhouette', fill, stroke}) */
  K.token = function (parent, o) {
    o = o || {};
    var sz = o.size || 34, kind = o.kind || "icon", s = sz / 100;
    var hd = K.obj(parent, "k-token", { x: o.x - 40 * s, y: o.y - 100 * s, w: 80 * s, h: 100 * s, show: o.show, id: o.id, z: o.z });
    var svg = sv("svg", { "class": "k-prop-svg", width: f1(80 * s), height: f1(100 * s), viewBox: "-40 -100 80 100" }, hd.el);
    var fill = paint(o.fill, "cream"), stroke = o.stroke ? paint(o.stroke) : "none";
    var d = kind === "silhouette" ?
      ell(0, -80, 13, 14) + " M-22 -60 Q0 -66 22 -60 Q28 -40 24 -34 L16 -34 L14 0 L3 0 L1 -28 L-1 -28 L-3 0 L-14 0 L-16 -34 L-24 -34 Q-28 -40 -22 -60 Z" :
      ell(0, -76, 17, 18) + " M-30 0 L-30 -24 Q-30 -52 0 -52 Q30 -52 30 -24 L30 0 Z";
    var pt = sv("path", { d: d, "stroke-width": 3, "stroke-linejoin": "round" }, svg);
    pt.style.fill = fill; pt.style.stroke = stroke;
    hd.path = pt;
    return hd;
  };

  /* top-down figure (head and shoulders seen from above, face toward the table centre):
     K.overhead(parent,{x,y,look,scale,rot (deg, 0 = facing up the screen),face,mode:'table'|'walk', show}).
     .step(tl,t,{steps,stepDur}) alternates feet and arm swing (mode 'walk'); .face(tl,t,name) neutral|speaking|flat|smile */
  K.overhead = function (parent, o) {
    o = o || {};
    var L = LOOKS[o.look || 1] || LOOKS[1], s = o.scale || 1, r = K.rng(o.seed || (o.look || 1) * 17 + 3), lw = (o.line || 4.5) / s;
    var hd = K.obj(parent, "k-overhead", { x: o.x - 100 * s, y: o.y - 100 * s, w: 200 * s, h: 200 * s, show: o.show, id: o.id, z: o.z, rot: o.rot || 0 });
    hd.el.style.transformOrigin = "50% 50%";
    var svg = sv("svg", { "class": "k-person-svg", width: f1(200 * s), height: f1(200 * s), viewBox: "-100 -100 200 200" }, hd.el);
    if (o.onPaper) hd.el.classList.add("k-onpaper");
    var top = TONE[L.top] || L.top, w = L.w;
    function shp(d, fill, g, ex) { return pth(g, d, fill, lw, ex); }
    var feet = [], arms = [];
    var walk = o.mode === "walk";
    if (walk) {
      [-1, 1].forEach(function (k) { var f = sv("g", { transform: "translate(0 0)" }, svg); shp(ell(k * 15, -8, 9, 15), INK, f); feet.push(f); });
    }
    /* arms */
    [-1, 1].forEach(function (k) {
      var g = sv("g", { transform: "rotate(0 " + f1(k * 48 * w) + " 12)" }, svg), a0 = [k * 48 * w, 12], a1 = walk ? [k * 56 * w, 40] : [k * 33 * w, -38], hp = walk ? [k * 57 * w, 46] : [k * 31 * w, -46];
      shp("M" + P(a0) + " L" + P(a1), "none", g, { "stroke-width": f2(lw * 4.8) });
      shp("M" + P(a0) + " L" + P(a1), "none", g, { "stroke-width": f2(lw * 2.8), stroke: top });
      shp(ell(hp[0], hp[1], 9.5, 10.5), TONE.cream, g);
      arms.push(g);
    });
    shp(smooth(jit(ovalPts(0, 16, 60 * w, 25, 10), r, 1.2), true), top, svg);
    shp(smooth(jit(ovalPts(0, -6, 30, 30, 9), r, 0.8), true), TONE.cream, svg);
    var faceG = sv("g", {}, svg);
    var eyes = walk ? [] : [shp(ell(-9, -19, 3.6, 4.4), INK, faceG, { "stroke-width": f2(lw * 0.3) }), shp(ell(9, -19, 3.6, 4.4), INK, faceG, { "stroke-width": f2(lw * 0.3) })];
    var mouth = sv("path", { d: "M-5 -9 Q0 -6 5 -9", fill: "none", stroke: INK, "stroke-width": f2(lw * 0.8), "stroke-linecap": "round" }, faceG);
    if (walk) mouth.style.opacity = "0";
    /* hair: the back of the head (table) or nearly all of it (walking, seen from straight above) */
    var hf = L.hair === "quiff" ? TONE.grey : L.hair === "shaved" ? TONE.ash : INK;
    var hp = walk ? [[-31, -10], [-30, 10], [-16, 23], [16, 23], [30, 10], [31, -10], [20, -26], [0, -31], [-20, -26]] :
             L.hair === "curly" ? [[-36, -10], [-34, 14], [-16, 28], [16, 28], [34, 14], [36, -10], [22, -2], [0, 0], [-22, -2]] :
             L.hair === "long" ? [[-34, -10], [-38, 22], [-20, 40], [20, 40], [38, 22], [34, -10], [20, -2], [0, 0], [-20, -2]] :
             [[-32, -6], [-29, 12], [-14, 23], [14, 23], [29, 12], [32, -6], [18, 0], [0, 2], [-18, 0]];
    if (L.hair !== "shaved") shp(smooth(jit(hp, r, 0.8), true), hf, svg); else sv("path", { d: smooth(hp, true), fill: hf }, svg);
    if (L.hair === "bun") shp(ell(0, 22, 11, 10), INK, svg);
    if (L.hair === "pony") shp(smooth([[-5, 22], [5, 22], [7, 44], [0, 52], [-7, 44]], true), INK, svg);
    hd.feet = feet; hd.arms = arms; hd.mouth = mouth; hd.eyes = eyes;
    var fcur = "M-5 -9 Q0 -6 5 -9";
    var MO = { neutral: "M-5 -9 Q0 -6 5 -9", smile: "M-7 -10 Q0 -3 7 -10", flat: "M-4 -8 Q0 -8 4 -8", speaking: "M-5 -9 Q0 1 5 -9" };
    hd.face = function (tl, t, name) { var d = MO[name] || MO.neutral; ft(tl, mouth, { attr: { d: fcur } }, { attr: { d: d }, duration: 0.2, ease: "power2.inOut" }, t); fcur = d; return t + 0.2; };
    hd.step = function (tl, t, so) {
      so = so || {}; var n = so.steps || 2, d = so.stepDur || 0.4, i, prev = 0;
      function go(tt, from, to, dur) {
        feet.forEach(function (f, j) { var sg = j ? 1 : -1; ft(tl, f, { attr: { transform: "translate(0 " + f1(from * 12 * sg) + ")" } }, { attr: { transform: "translate(0 " + f1(to * 12 * sg) + ")" }, duration: dur, ease: "sine.inOut" }, tt); });
        arms.forEach(function (a, j) { var sg = j ? 1 : -1, cx = f1(sg * 48 * w); ft(tl, a, { attr: { transform: "rotate(" + f1(-from * 14 * sg) + " " + cx + " 12)" } }, { attr: { transform: "rotate(" + f1(-to * 14 * sg) + " " + cx + " 12)" }, duration: dur, ease: "sine.inOut" }, tt); });
      }
      for (i = 0; i < n; i++) { var k = i % 2 ? -1 : 1; go(t + i * d, prev, k, d); prev = k; }
      go(t + n * d, prev, 0, 0.2);
      return t + n * d + 0.2;
    };
    return hd;
  };
})();
