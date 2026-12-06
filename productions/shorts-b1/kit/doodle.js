/* =====================================================================
   Jizzakhiy Academy - SHORTS KIT: the marker-doodle look (load after kit.js)
   Contains (1) Rough: seeded hand-drawn strokes and single-stroke capitals, (2) Paper: grain filters, (3) Cut: cut-paper pieces,
   (4) K.doodle: the drawing API for scenes.  Code of (1) to (3) is taken from the approved thumbnail builds
   (EP2_Wrong_Answer/06_publish/thumbnail_v2/build/lib/rough.js, paper.js, cut.js), made deterministic for rendering:
   every random-looking value comes from a seeded generator, no Math.random, no Date, no timers.
   ===================================================================== */
// Rough (from the approved EP2 thumbnail build, lib/rough.js): hand-made marks, seeded and deterministic (no Math.random, no Date, no timers).
// Added for the Shorts kit: the capitals F G J K P Q X Z, the digits 0-9 and , : % - + = /, and a second dot per glyph.
// Strokes are built as filled outlines (quads + round joints) with width that varies along the stroke,
// a slow sideways wobble and tapered or blunt ends, so no two lines share one weight.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const f1 = (v) => (Math.round(v * 10) / 10).toString();

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function noise(rand, n) {
    n = n || 6;
    const v = [];
    for (let i = 0; i < n + 2; i++) v.push(rand() * 2 - 1);
    return function (t) {
      const x = Math.max(0, Math.min(0.99999, t)) * n;
      const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
      return v[i] * (1 - s) + v[i + 1] * s;
    };
  }
  // Catmull-Rom through points
  function spline(pts, closed, per) {
    per = per || 3;
    const out = [], n = pts.length;
    const P = (i) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const k = Math.max(2, Math.ceil(d / per));
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        const c = (a, b, c2, e) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - e) * t2 + (-a + 3 * b - 3 * c2 + e) * t3);
        out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(closed ? P(segs) : P(n - 1));
    return out;
  }
  function poly(pts, per) {
    per = per || 3;
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.max(1, Math.ceil(d / per));
      for (let j = 0; j < k; j++) { const t = j / k; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function ellipsePts(cx, cy, rx, ry, a0, sweep, step) {
    const out = [];
    const n = Math.max(12, Math.ceil((Math.abs(sweep) * Math.max(rx, ry)) / (step || 3)));
    for (let i = 0; i <= n; i++) { const a = a0 + (sweep * i) / n; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return out;
  }
  function lengths(s) {
    const L = [0];
    for (let i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    return L;
  }

  // Wobble a sampled path sideways (slow noise) + small fast jitter.
  function wobble(s, o) {
    const r = rng(o.seed || 1);
    const nA = noise(r, o.waves || 5), nB = noise(r, 40);
    const L = lengths(s), tot = L[L.length - 1] || 1;
    const amp = o.wob == null ? 2 : o.wob, fast = o.fast == null ? 0.35 : o.fast;
    const out = [];
    for (let i = 0; i < s.length; i++) {
      const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const t = L[i] / tot;
      const d = amp * nA(t) + fast * nB(t);
      out.push([s[i][0] + nx * d, s[i][1] + ny * d]);
    }
    return out;
  }

  // Filled outline of a variable-width stroke. o: {w, seed, press (0..1 width variance), taper:[in,out] fraction of width at ends, tlen px}
  function strokeD(s, o) {
    const r = rng((o.seed || 1) * 7 + 3);
    const nW = noise(r, o.pwaves || 4), nW2 = noise(r, 25);
    const L = lengths(s), tot = L[L.length - 1] || 1;
    const W = o.w, pv = o.press == null ? 0.22 : o.press;
    const ti = o.taper ? o.taper[0] : 0.75, to = o.taper ? o.taper[1] : 0.6, tl = o.tlen || Math.min(tot * 0.25, W * 2.2);
    const wAt = (i) => {
      const t = L[i] / tot;
      let w = W * (1 + pv * nW(t) + 0.06 * nW2(t));
      const a = Math.min(1, L[i] / tl), b = Math.min(1, (tot - L[i]) / tl);
      w *= (ti + (1 - ti) * Math.sqrt(a)) * (to + (1 - to) * Math.sqrt(b));
      return Math.max(0.4, w);
    };
    let d = "";
    const ws = s.map((_, i) => wAt(i));
    const step = o.joint || 1;
    for (let i = 0; i < s.length; i++) {
      const [x, y] = s[i], w = ws[i] / 2;
      if (i % step === 0 || i === s.length - 1) d += `M${f1(x - w)},${f1(y)}a${f1(w)},${f1(w)} 0 1,0 ${f1(2 * w)},0a${f1(w)},${f1(w)} 0 1,0 ${f1(-2 * w)},0`;
      if (i < s.length - 1) {
        const [x2, y2] = s[i + 1], w2 = ws[i + 1] / 2;
        let nx = -(y2 - y), ny = x2 - x;
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        d += `M${f1(x + nx * w)},${f1(y + ny * w)}L${f1(x2 + nx * w2)},${f1(y2 + ny * w2)}L${f1(x2 - nx * w2)},${f1(y2 - ny * w2)}L${f1(x - nx * w)},${f1(y - ny * w)}Z`;
      }
    }
    return d;
  }

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // One marker / pen stroke along points. o: {smooth (spline) default true, wob, w, color, seed, press, taper, parent, cls}
  function stroke(pts, o) {
    let s = o.smooth === false ? poly(pts, 2.5) : spline(pts, !!o.closed, 2.5);
    if (o.wob !== 0) s = wobble(s, o);
    return el("path", { d: strokeD(s, o), fill: o.color || "#111", "fill-rule": "nonzero", opacity: o.opacity, class: o.cls, filter: o.filter }, o.parent);
  }
  // Loop (ellipse) drawn as one stroke that overlaps or leaves a small gap, like a real hand.
  function loop(cx, cy, rx, ry, o) {
    const r = rng(o.seed || 5);
    const a0 = o.start != null ? o.start : -Math.PI / 2 - 0.4 + r() * 0.8;
    const sweep = Math.PI * 2 * (o.over != null ? o.over : 1.04 + r() * 0.06);
    // slight egg shape / spiral: radius drifts so the ends do not meet
    const pts = ellipsePts(cx, cy, rx, ry, a0, sweep, 4).map((p, i, A) => {
      const t = i / (A.length - 1), k = 1 + (o.drift == null ? 0.03 : o.drift) * (t - 0.5);
      return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k];
    });
    return stroke(pts, Object.assign({ smooth: false }, o));
  }
  // Filled shape with a jittered edge (for colour fills that do not quite meet outlines).
  function blobD(pts, o) {
    o = o || {};
    let s = spline(pts, true, 3);
    s = wobble(s, { seed: o.seed || 9, wob: o.wob == null ? 2.5 : o.wob, waves: 7, fast: 0.5 });
    return "M" + s.map((p) => f1(p[0] + (o.dx || 0)) + "," + f1(p[1] + (o.dy || 0))).join("L") + "Z";
  }
  function polyD(pts, o) {
    o = o || {};
    let s = poly(pts.concat([pts[0]]), 3);
    if (o.wob) s = wobble(s, { seed: o.seed || 9, wob: o.wob, waves: o.waves || 9, fast: o.fast == null ? 0.3 : o.fast });
    return "M" + s.map((p) => f1(p[0] + (o.dx || 0)) + "," + f1(p[1] + (o.dy || 0))).join("L") + "Z";
  }
  let clipN = 0;
  // Marker colouring: back-and-forth strokes clipped to the shape, multiplied so overlaps go darker.
  function scribbleFill(shapeD, o) {
    const id = "clp" + clipN++;
    const defs = o.defs;
    const cp = el("clipPath", { id }, defs);
    el("path", { d: shapeD }, cp);
    const g = el("g", { "clip-path": `url(#${id})`, style: "mix-blend-mode:multiply", opacity: o.opacity == null ? 0.9 : o.opacity }, o.parent);
    if (o.base) el("path", { d: shapeD, fill: o.base }, g);
    const [x0, y0, x1, y1] = o.bbox;
    const ang = ((o.angle == null ? -35 : o.angle) * Math.PI) / 180;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 20;
    const sp = o.spacing || 16, r = rng(o.seed || 11);
    const pts = [];
    let side = -1;
    for (let v = -R; v <= R; v += sp * (0.8 + r() * 0.4)) {
      const u = side * (R + r() * 10);
      pts.push([u, v]);
      side = -side;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const world = pts.map(([u, v]) => [cx + u * ca - v * sa, cy + u * sa + v * ca]);
    stroke(world, { w: o.w || sp * 1.5, color: o.color, seed: o.seed || 11, smooth: false, wob: 3, press: 0.3, parent: g, taper: [0.9, 0.9] });
    return g;
  }
  // Parallel hatch lines (pen) clipped to a shape.
  function hatch(shapeD, o) {
    const id = "clp" + clipN++;
    const cp = el("clipPath", { id }, o.defs);
    el("path", { d: shapeD, "clip-rule": o.rule || "nonzero" }, cp);
    const g = el("g", { "clip-path": `url(#${id})` }, o.parent);
    const [x0, y0, x1, y1] = o.bbox;
    const ang = ((o.angle == null ? 45 : o.angle) * Math.PI) / 180;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10;
    const sp = o.spacing || 7, r = rng(o.seed || 13);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let i = 0;
    for (let v = -R; v <= R; v += sp * (0.85 + r() * 0.3)) {
      const a = -R + r() * 12, b = R - r() * 12;
      const P = [[a, v + (r() - 0.5) * 2], [b, v + (r() - 0.5) * 2]].map(([u, vv]) => [cx + u * ca - vv * sa, cy + u * sa + vv * ca]);
      stroke(P, { w: o.w || 1.6, color: o.color || "#141414", seed: (o.seed || 13) + i++, smooth: false, wob: 1.2, fast: 0.3, press: 0.35, taper: [0.25, 0.2], tlen: 30, parent: g });
    }
    return g;
  }

  // ---- single-stroke capital letters on a 100-high box (y 0 top, 100 baseline) ----
  const E = (cx, cy, rx, ry, a0, sw) => ellipsePts(cx, cy, rx, ry, a0, sw, 3);
  const D2R = Math.PI / 180;
  const G = {
    A: { w: 72, s: [{ p: [[0, 100], [36, 0], [72, 100]] }, { p: [[15, 64], [57, 64]] }] },
    B: { w: 58, s: [{ p: [[0, 100], [0, 0]] }, { p: [[0, 0], [32, 0], [52, 10], [54, 26], [44, 42], [26, 48], [0, 48]], c: 1 }, { p: [[0, 48], [34, 48], [56, 60], [58, 78], [48, 94], [30, 100], [0, 100]], c: 1 }] },
    C: { w: 70, s: [{ p: E(40, 50, 40, 50, -42 * D2R, -276 * D2R), c: 0 }] },
    D: { w: 66, s: [{ p: [[0, 0], [0, 100]] }, { p: [[0, 0], [28, 0], [56, 16], [66, 50], [56, 84], [28, 100], [0, 100]], c: 1 }] },
    E: { w: 54, s: [{ p: [[54, 0], [0, 0], [0, 100], [54, 100]] }, { p: [[0, 50], [44, 50]] }] },
    H: { w: 62, s: [{ p: [[0, 0], [0, 100]] }, { p: [[62, 0], [62, 100]] }, { p: [[0, 50], [62, 50]] }] },
    I: { w: 0, s: [{ p: [[0, 0], [0, 100]] }] },
    L: { w: 50, s: [{ p: [[0, 0], [0, 100], [50, 100]] }] },
    M: { w: 84, s: [{ p: [[0, 100], [2, 0], [42, 68], [82, 0], [84, 100]] }] },
    N: { w: 64, s: [{ p: [[0, 100], [0, 0], [64, 100], [64, 0]] }] },
    O: { w: 80, s: [{ p: E(40, 50, 40, 50, -100 * D2R, 372 * D2R), c: 0 }] },
    R: { w: 60, s: [{ p: [[0, 100], [0, 0]] }, { p: [[0, 0], [34, 0], [56, 12], [58, 28], [48, 44], [30, 50], [0, 50]], c: 1 }, { p: [[28, 50], [62, 100]] }] },
    S: { w: 58, s: [{ p: [[56, 13], [42, 1], [22, 0], [5, 11], [4, 30], [22, 44], [40, 53], [56, 67], [55, 87], [38, 99], [16, 100], [0, 88]], c: 1 }] },
    T: { w: 66, s: [{ p: [[0, 0], [66, 0]] }, { p: [[33, 0], [33, 100]] }] },
    U: { w: 62, s: [{ p: [[0, 0], [0, 68], [8, 91], [31, 100], [54, 91], [62, 68], [62, 0]], c: 1 }] },
    V: { w: 70, s: [{ p: [[0, 0], [35, 100], [70, 0]] }] },
    W: { w: 100, s: [{ p: [[0, 0], [22, 100], [50, 28], [78, 100], [100, 0]] }] },
    Y: { w: 68, s: [{ p: [[0, 0], [34, 52], [68, 0]] }, { p: [[34, 52], [34, 100]] }] },
    F: { w: 54, s: [{ p: [[54, 0], [0, 0], [0, 100]] }, { p: [[0, 48], [42, 48]] }] },
    G: { w: 72, s: [{ p: E(40, 50, 40, 50, -42 * D2R, -276 * D2R), c: 0 }, { p: [[42, 56], [72, 56], [72, 84]] }] },
    J: { w: 52, s: [{ p: [[50, 0], [50, 70], [44, 92], [28, 100], [10, 96], [0, 82]], c: 1 }] },
    K: { w: 58, s: [{ p: [[0, 0], [0, 100]] }, { p: [[56, 0], [0, 58]] }, { p: [[20, 40], [58, 100]] }] },
    P: { w: 58, s: [{ p: [[0, 100], [0, 0]] }, { p: [[0, 0], [34, 0], [56, 12], [58, 28], [48, 44], [30, 50], [0, 50]], c: 1 }] },
    Q: { w: 80, s: [{ p: E(40, 50, 40, 50, -100 * D2R, 372 * D2R), c: 0 }, { p: [[50, 72], [80, 104]] }] },
    X: { w: 66, s: [{ p: [[0, 0], [66, 100]] }, { p: [[66, 0], [0, 100]] }] },
    Z: { w: 60, s: [{ p: [[0, 0], [60, 0], [0, 100], [60, 100]] }] },
    "0": { w: 60, s: [{ p: E(30, 50, 30, 50, -100 * D2R, 372 * D2R), c: 0 }] },
    "1": { w: 24, s: [{ p: [[0, 22], [24, 0], [24, 100]] }] },
    "2": { w: 56, s: [{ p: [[2, 24], [10, 6], [28, 0], [46, 8], [52, 26], [44, 44], [26, 70], [0, 100]], c: 1 }, { p: [[0, 100], [56, 100]] }] },
    "3": { w: 54, s: [{ p: [[2, 14], [16, 2], [34, 0], [50, 10], [52, 26], [40, 42], [22, 48]], c: 1 }, { p: [[22, 48], [42, 54], [54, 68], [52, 86], [36, 99], [16, 100], [0, 90]], c: 1 }] },
    "4": { w: 56, s: [{ p: [[40, 100], [40, 0], [0, 66], [56, 66]] }] },
    "5": { w: 54, s: [{ p: [[50, 0], [6, 0], [2, 44]] }, { p: [[2, 44], [24, 38], [44, 46], [54, 64], [50, 86], [34, 99], [14, 100], [0, 88]], c: 1 }] },
    "6": { w: 54, s: [{ p: [[48, 6], [30, 0], [12, 12], [2, 40], [0, 66], [8, 90], [28, 100], [46, 92], [54, 72], [44, 52], [24, 46], [6, 58]], c: 1 }] },
    "7": { w: 54, s: [{ p: [[0, 0], [54, 0], [22, 100]] }] },
    "8": { w: 56, s: [{ p: E(27, 27, 23, 27, -90 * D2R, 360 * D2R), c: 0 }, { p: E(28, 74, 28, 26, -90 * D2R, 360 * D2R), c: 0 }] },
    "9": { w: 56, s: [{ p: [[8, 94], [26, 100], [44, 88], [54, 60], [56, 34], [48, 10], [28, 0], [10, 8], [2, 28], [12, 48], [32, 54], [50, 42]], c: 1 }] },
    ",": { w: 6, s: [{ p: [[4, 94], [0, 110]] }], dot: [3, 94] },
    ":": { w: 6, s: [], dot: [3, 30], dot2: [3, 90] },
    "%": { w: 64, s: [{ p: [[62, 0], [2, 100]] }, { p: E(12, 18, 11, 14, -90 * D2R, 360 * D2R), c: 0 }, { p: E(52, 82, 11, 14, -90 * D2R, 360 * D2R), c: 0 }] },
    "-": { w: 34, s: [{ p: [[0, 50], [34, 50]] }] },
    "+": { w: 54, s: [{ p: [[27, 20], [27, 80]] }, { p: [[0, 50], [54, 50]] }] },
    "=": { w: 54, s: [{ p: [[0, 36], [54, 36]] }, { p: [[0, 66], [54, 66]] }] },
    "/": { w: 40, s: [{ p: [[40, 0], [0, 100]] }] },
    "?": { w: 52, s: [{ p: [[2, 22], [10, 5], [28, 0], [46, 8], [51, 26], [42, 42], [28, 52], [25, 72]], c: 1 }], dot: [25, 96] },
    ".": { w: 6, s: [], dot: [3, 94] },
    "!": { w: 0, s: [{ p: [[0, 0], [0, 70]] }], dot: [0, 96] },
  };

  // Draw text with the stroke font. o: {x, y (baseline), cap, w (stroke), gap, color, seed, slant, jitter (rotation deg), cond (width scale), parent, colors:{index:color}}
  function letters(text, o) {
    const g = el("g", {}, o.parent);
    const r = rng(o.seed || 21);
    const k = o.cap / 100, sw = o.w, gap = o.gap == null ? o.cap * 0.12 : o.gap, cond = o.cond || 1;
    let x = o.x;
    const boxes = [];
    [...text].forEach((ch, idx) => {
      if (ch === " ") { x += o.space || o.cap * 0.42; return; }
      const gl = G[ch];
      if (!gl) return;
      const gw = gl.w * cond * k;
      const rot = (r() - 0.5) * 2 * (o.jitter == null ? 3 : o.jitter);
      const dy = (r() - 0.5) * (o.bounce == null ? o.cap * 0.06 : o.bounce);
      const sc = 1 + (r() - 0.5) * (o.sizeJ == null ? 0.08 : o.sizeJ);
      const color = (o.colors && o.colors[idx]) || o.color || "#111";
      const cx = x + gw / 2 + sw / 2, cy = o.y - o.cap / 2;
      const lg = el("g", { transform: `rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})` }, g);
      const map = ([px, py]) => {
        const X = px * cond * k, Y = py * k;
        return [x + sw / 2 + (X - gw / 2) * sc + gw / 2 + (o.slant || 0) * (100 * k - Y), o.y - o.cap + (Y - 50 * k) * sc + 50 * k + dy];
      };
      gl.s.forEach((st, si) => {
        stroke(st.p.map(map), { w: sw, color, seed: (o.seed || 21) * 31 + idx * 7 + si, smooth: !!st.c, wob: o.wob == null ? sw * 0.08 : o.wob, press: o.press == null ? 0.16 : o.press, taper: o.taper || [0.82, 0.72], tlen: o.tlen, parent: lg, waves: 3 });
      });
      [gl.dot, gl.dot2].forEach((dd, di) => { if (dd) { const [dx, dy2] = map(dd); loopFill(dx, dy2, sw * 0.62, sw * 0.6, color, lg, (o.seed || 21) + idx + di * 5); } });
      boxes.push({ ch, x0: x, x1: x + gw + sw });
      x += gw + sw + gap;
    });
    g.__width = x - gap - o.x;
    g.__boxes = boxes;
    return g;
  }
  function measure(text, o) {
    const k = o.cap / 100, gap = o.gap == null ? o.cap * 0.12 : o.gap, cond = o.cond || 1;
    let x = 0;
    for (const ch of text) { if (ch === " ") { x += o.space || o.cap * 0.42; continue; } const gl = G[ch]; if (!gl) continue; x += gl.w * cond * k + o.w + gap; }
    return x - gap;
  }
  function loopFill(cx, cy, rx, ry, color, parent, seed) {
    const r = rng(seed || 3);
    const pts = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const k = 0.88 + r() * 0.24; pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]); }
    return el("path", { d: blobD(pts, { seed, wob: 0.6 }), fill: color }, parent);
  }

  window.Rough = { rng, noise, spline, poly, ellipsePts, wobble, strokeD, el, stroke, loop, blobD, polyD, scribbleFill, hatch, letters, measure, loopFill, NS };
})();

// Cut (from the approved EP2 thumbnail build, lib/cut.js): cut-paper pieces with a hard short shadow. Seeded. The canvas glyph tracer (cutText) is left out:
// it depends on a font being loaded when the scene is built. Cut letters: use K.doodle letters or kit text.
(function () {
  const { el, rng } = window.Rough;

  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  // A cut-paper piece: polygon(s) d, fill, hard short shadow, edge line.
  function piece(parent, d, o) {
    const g = el("g", { filter: o.filter }, parent);
    if (o.shadow !== false) el("path", { d, fill: o.shadowColor || "#1d2a33", opacity: o.shadowOp == null ? 0.26 : o.shadowOp, transform: `translate(${o.sx == null ? 4 : o.sx} ${o.sy == null ? 5 : o.sy})`, "fill-rule": "evenodd" }, g);
    if (o.back) el("path", { d, fill: o.back, stroke: o.back, "stroke-width": o.backW || 8, "stroke-linejoin": "miter", "fill-rule": "nonzero", transform: `translate(${o.bx || 0} ${o.by || 0})` }, g);
    el("path", { d, fill: o.fill, "fill-rule": "evenodd", stroke: o.edge || "none", "stroke-width": o.edgeW || 1.2, "stroke-linejoin": "miter" }, g);
    return g;
  }
  // straight-cut polygon from corner points with small jitter per vertex and extra vertices on long edges (scissor wander)
  function cutPoly(pts, o) {
    o = o || {};
    const r = rng(o.seed || 7), out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      out.push([a[0] + (r() - 0.5) * (o.j || 1.5), a[1] + (r() - 0.5) * (o.j || 1.5)]);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.floor(L / (o.seg || 90));
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1) + (r() - 0.5) * 0.1;
        const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, off = (r() - 0.5) * (o.wander || 2.2);
        out.push([a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off]);
      }
    }
    return "M" + out.map((p) => f1(p[0]) + "," + f1(p[1])).join("L") + "Z";
  }
  // polygonal circle / ellipse (scissors go round in short straight snips)
  function cutEllipse(cx, cy, rx, ry, o) {
    o = o || {};
    const r = rng(o.seed || 9), n = o.n || Math.max(14, Math.round((rx + ry) / 7)), pts = [];
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.08; const k = 1 + (r() - 0.5) * (o.k || 0.04); pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]); }
    return "M" + pts.map((p) => f1(p[0]) + "," + f1(p[1])).join("L") + "Z";
  }
  // torn masking-tape strip: centre, length, width, angle(deg)
  function tape(parent, cx, cy, len, wid, ang, o) {
    o = o || {};
    const r = rng(o.seed || 5), pts = [];
    const hl = len / 2, hw = wid / 2;
    const tear = (x, s) => { const P = []; const n = 7; for (let i = 0; i <= n; i++) { const y = -hw + (wid * i) / n; P.push([x + s * (r() * 5 + (i % 2) * 3), y]); } return P; };
    const left = tear(-hl, -1), right = tear(hl, 1).reverse();
    const all = [[-hl + 4, -hw - 0.5], [hl - 4, -hw + 0.5]].concat(right, [[hl - 4, hw + 0.5], [-hl + 4, hw - 0.3]], left.slice().reverse());
    const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const d = "M" + all.map(([x, y]) => f1(cx + x * ca - y * sa) + "," + f1(cy + x * sa + y * ca)).join("L") + "Z";
    el("path", { d, fill: o.fill || "#e9dcb0", opacity: o.op == null ? 0.82 : o.op, filter: o.filter }, parent);
    return d;
  }
  window.Cut = { piece, cutPoly, cutEllipse, tape };
})();

// Paper (from the thumbnail build, lib/paper.js): filters for the grain, mottling, fibres and a slight edge roughening of ink.
// Changed for the Shorts kit: any frame size, the 'bleed' filter (a small blur, re-thresholded) is dropped because the Shorts looks carry no blur, and the exact
// line-card bars (an EP2 thumbnail object) are not included. All filter seeds are fixed.
(function () {
  const { el } = window.Rough;
  function addFilters(defs, o) {
    o = o || {};
    const g = el("filter", { id: "k-grain", x: 0, y: 0, width: "100%", height: "100%", "color-interpolation-filters": "sRGB" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: o.grainF || "0.9", numOctaves: 3, seed: o.seed || 7, stitchTiles: "stitch", result: "n" }, g);
    el("feColorMatrix", { in: "n", type: "matrix", values: "0 0 0 0 0.22  0 0 0 0 0.19  0 0 0 0 0.15  1.6 0 0 0 -0.62" }, g);
    const m = el("filter", { id: "k-mottle", x: 0, y: 0, width: "100%", height: "100%", "color-interpolation-filters": "sRGB" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: o.mottleF || "0.006 0.009", numOctaves: 4, seed: (o.seed || 7) + 3, result: "n" }, m);
    el("feColorMatrix", { in: "n", type: "matrix", values: "0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  2.2 0 0 0 -1.0" }, m);
    const fb = el("filter", { id: "k-fibre", x: 0, y: 0, width: "100%", height: "100%", "color-interpolation-filters": "sRGB" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.004 0.35", numOctaves: 2, seed: (o.seed || 7) + 9, result: "n" }, fb);
    el("feColorMatrix", { in: "n", type: "matrix", values: "0 0 0 0 0.3  0 0 0 0 0.27  0 0 0 0 0.22  3 0 0 0 -1.75" }, fb);
    const ie = el("filter", { id: "k-inkedge", x: "-2%", y: "-2%", width: "104%", height: "104%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: o.edgeF || "0.08", numOctaves: 2, seed: 3, result: "t" }, ie);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "t", scale: o.edgeScale || 3.2, xChannelSelector: "R", yChannelSelector: "G" }, ie);
  }
  function paperOverlay(svg, o) {
    o = o || {};
    const W = o.w || 1080, H = o.h || 1920;
    el("rect", { x: 0, y: 0, width: W, height: H, filter: "url(#k-mottle)", opacity: o.mottle == null ? 0.1 : o.mottle, style: "mix-blend-mode:multiply" }, svg);
    el("rect", { x: 0, y: 0, width: W, height: H, filter: "url(#k-fibre)", opacity: o.fibre == null ? 0.06 : o.fibre, style: "mix-blend-mode:multiply" }, svg);
    el("rect", { x: 0, y: 0, width: W, height: H, filter: "url(#k-grain)", opacity: o.grain == null ? 0.32 : o.grain, style: "mix-blend-mode:multiply" }, svg);
  }
  window.Paper = { addFilters, paperOverlay };
})();

/* =====================================================================
   K.doodle: the marker-doodle look on off-white paper (the look of the approved EP1 and EP2 thumbnails)
   var d = K.doodle.canvas(scene, { x, y, w, h })   a drawing area (defaults to the whole frame); coordinates inside it are local px.
   d.stroke(pts, {w, color, seed, smooth, press, taper})   one marker stroke through points (variable width, slow wobble, tapered ends)
   d.loop(cx, cy, rx, ry, {w})                          a hand-closed ellipse that overshoots its start
   d.line(a, b, {w})                                    one straight marker line
   d.fill(pts, 'orange'|colour, {angle, sp})            marker colouring: back-and-forth strokes clipped to a jittered shape, misregistered from its outline
   d.blob(pts, colour)                                  plain jittered colour fill (paper white, skin)
   d.letters('EVERYONE', {x, y (baseline), cap, w, cond, color}) -> g with g.__width   single-stroke hand capitals A-Z, 0-9 and , : % - + = / ? ! .
   d.cut(pts, colour, {seed})                           a cut-paper piece (straight scissor cuts, hard short shadow);  d.tape(cx, cy, len, wid, angle)
   K.doodle.reveal(tl, t, d, {dir:'left'|'right'|'up'|'down', dur})   the drawing is wiped on like a pen pass (the strokes are filled outlines, so no dash draw-on);
   K.enter(tl, t, d, {from:'pop'}) works as for any kit object.
   Colours: 'ink' 'orange' 'blue' 'grey' 'paper' name the CSS variables --doodle-ink, --doodle-orange, --doodle-blue, --doodle-grey, --doodle-bg (restyle in ep.css).
   The paper grain is part of the doodle ground (K.begin({ground:'doodle'})), fixed to the frame. Everything is seeded: the same frame every render.
   ===================================================================== */
(function () {
  "use strict";
  var K = window.K;
  if (!K || !K.obj) { (window.K && K.fail ? K.fail : console.error)("[doodle] load kit.js before doodle.js"); return; }
  var R = window.Rough, P = window.Paper, C = window.Cut;
  var sv = K.sv;
  var inited = false;
  function css(name, d) { var v = (getComputedStyle(K.root || document.documentElement).getPropertyValue(name) || "").trim(); return v || d; }
  function palette() { return { ink: css("--doodle-ink", "#161514"), orange: css("--doodle-orange", "#ee5f12"), blue: css("--doodle-blue", "#8cc7e8"), grey: css("--doodle-grey", "#a9a59e"), paper: css("--doodle-bg", "#f8f6f0") }; }
  function hex(c) { var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c); if (!m) return null; var h = m[1]; if (h.length === 3) h = h.replace(/./g, "$&$&"); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); if (!x || !y) return a; return "#" + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, "0"); }).join(""); }
  function seedOf(pts) { return Math.floor(Math.abs(pts[0][0] * 13 + pts[0][1] * 7)) % 100000 + 1; }
  /* the shared filter defs: one hidden svg, referenced by url(#k-...) from every drawing */
  function init() {
    if (inited) return;
    inited = true;
    var s = sv("svg", { width: 0, height: 0, "class": "k-doodle-defs" }, K.root);
    s.style.position = "absolute"; s.style.left = "0"; s.style.top = "0"; s.setAttribute("data-layout-ignore", "");
    var defs = sv("defs", {}, s);
    P.addFilters(defs, { seed: 11, edgeScale: 2.6 });
  }
  K.doodle = {
    /* the paper ground: called by K.begin on the doodle ground element */
    paper: function (groundEl) {
      init();
      var s = sv("svg", { width: K.W, height: K.H, viewBox: "0 0 " + K.W + " " + K.H }, groundEl);
      P.paperOverlay(s, { w: K.W, h: K.H, mottle: 0.1, fibre: 0.06, grain: 0.32 });
    },
    canvas: function (parent, o) {
      init();
      o = o || {};
      var w = o.w || K.W, h = o.h || K.H, c = palette();
      var hd = K.obj(parent, "k-doodle", { x: o.x || 0, y: o.y || 0, w: w, h: h, rot: o.rot, show: o.show, id: o.id });
      hd.el.style.pointerEvents = "none";
      var svg = sv("svg", { "class": "k-svg k-doodle-svg", width: w, height: h, viewBox: "0 0 " + w + " " + h }, hd.el);
      var defs = sv("defs", {}, svg), fills = sv("g", {}, svg), ink = sv("g", { filter: "url(#k-inkedge)" }, svg), top = sv("g", {}, svg);
      hd.svg = svg; hd.ink = ink; hd.fills = fills; hd.top = top; hd.defs = defs;
      var col = function (n) { return c[n] || n; };
      hd.stroke = function (pts, q) { q = q || {}; return R.stroke(pts, Object.assign({ w: 12, seed: seedOf(pts), parent: ink }, q, { color: col(q.color || "ink") })); };
      hd.line = function (a, b, q) { return hd.stroke([a, b], Object.assign({ smooth: false, w: 10 }, q)); };
      hd.loop = function (cx, cy, rx, ry, q) { q = q || {}; return R.loop(cx, cy, rx, ry, Object.assign({ w: 11, seed: Math.floor(cx + cy) % 100000 + 1, parent: ink }, q, { color: col(q.color || "ink") })); };
      hd.blob = function (pts, color, q) { q = q || {}; return R.el("path", { d: R.blobD(pts, { seed: q.seed || 5, wob: q.wob == null ? 2 : q.wob, dx: q.dx == null ? 4 : q.dx, dy: q.dy == null ? 3 : q.dy }), fill: col(color || "paper") }, q.parent || fills); };
      hd.fill = function (pts, color, q) {
        q = q || {};
        var cc = col(color || "orange"), d = R.blobD(pts, { seed: q.seed || 5, wob: 3, dx: q.dx == null ? 4 : q.dx, dy: q.dy == null ? 3 : q.dy });
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), sp = q.sp || 18;
        return R.scribbleFill(d, { defs: defs, parent: q.parent || fills, color: cc, base: q.base || mix(cc, c.paper, 0.45), bbox: [Math.min.apply(null, xs) - 10, Math.min.apply(null, ys) - 10, Math.max.apply(null, xs) + 10, Math.max.apply(null, ys) + 10],
          angle: q.angle == null ? -32 : q.angle, spacing: sp, w: sp * 1.9, seed: q.seed || 5, opacity: q.op == null ? 0.92 : q.op });
      };
      hd.letters = function (text, q) { q = q || {}; return R.letters(String(text).toUpperCase(), Object.assign({ x: 0, y: 100, cap: 100, w: 22, seed: 21, jitter: 3, parent: ink }, q, { color: col(q.color || "ink") })); };
      hd.measure = function (text, q) { q = q || {}; return R.measure(String(text).toUpperCase(), Object.assign({ cap: 100, w: 22 }, q)); };
      hd.cut = function (pts, color, q) { q = q || {}; return C.piece(q.parent || top, C.cutPoly(pts, { seed: q.seed || 7, j: q.j, seg: q.seg, wander: q.wander }), { fill: col(color || "paper"), edge: q.edge, edgeW: q.edgeW, sx: q.sx, sy: q.sy, shadowOp: q.shadowOp }); };
      hd.cutEllipse = function (cx, cy, rx, ry, color, q) { q = q || {}; return C.piece(q.parent || top, C.cutEllipse(cx, cy, rx, ry, { seed: q.seed || 9 }), { fill: col(color || "paper"), sx: q.sx, sy: q.sy, shadowOp: q.shadowOp }); };
      hd.tape = function (cx, cy, len, wid, ang, q) { q = q || {}; return C.tape(q.parent || top, cx, cy, len, wid, ang, { seed: q.seed || 5, fill: q.fill }); };
      return hd;
    },
    /* wipe a drawing on: the strokes are filled outlines, so the reveal is a clip that opens in the pen's direction */
    reveal: function (tl, t, hd, o) {
      o = o || {};
      var dir = o.dir || "left", dur = o.dur == null ? 0.7 : o.dur;
      var from = { left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", up: "inset(100% 0% 0% 0%)", down: "inset(0% 0% 100% 0%)" }[dir];
      tl.set(hd.el, { opacity: 1 }, t);
      K.ft(tl, hd.svg, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur, ease: o.ease || "none" }, t);
      return t + dur;
    }
  };
})();
