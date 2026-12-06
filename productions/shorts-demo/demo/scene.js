/* demo (about 8 s): the three looks of the Shorts kit in turn, with a character, a speech bubble, the caption component and a held test frame.
   Look 1  test:   one big centred word, a held frame with the captions off.
   Look 2  poster: a huge numeral, thick black lines, a flat label.
   Look 3  doodle: marker lettering and fills on off-white paper, one of the channel's doodle characters, a speech bubble.
   The numbers and words are placeholders for the demo only. Everything is timed from cues.js (K.at). */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "test" });

  /* ---------- look 1: test ground, the first frame already shows the word ---------- */
  var s1 = K.scene("test", { shown: true });
  var ask = K.mk("div", "k-obj dm-ask", s1, "Was it on the list?");
  ask.style.left = "40px"; ask.style.width = K.SAFE.right - 80 + "px"; ask.style.top = "300px"; ask.style.opacity = "1";
  var word = K.stimulus(s1, { text: "SLEEP", show: true });
  var cap = K.captions();
  var tHeld = at("held", 1.7), tNum = at("num", 2.2);
  cap.off(tl, tHeld, tNum - 0.12);                                   /* a held test frame: nothing but the stimulus, for about a second */
  K.ft(tl, word.el, { scale: 1 }, { scale: 1.06, duration: 0.5, ease: "power1.inOut" }, 0.2);

  /* ---------- look 2: poster ground, a hard cut ---------- */
  var s2 = K.scene("poster", { ink: true });
  var num = K.numeral(s2, { text: "42", x: 60, y: 520, size: 560, show: true });
  var ln = K.line(s2, { pts: [[60, 1130], [880, 1130]], w: 22 });
  var box = K.line(s2, { pts: [[40, 470], [900, 470], [900, 1190], [40, 1190]], w: 16, close: true, join: "miter" });
  var slab = K.slab(s2, { x: 60, y: 300, w: 560, h: 130, color: "ink", text: "DEMO NUMBER", size: 54 });
  K.tx.cut(tl, tNum, s1, s2, { ground: "poster" });
  slab.el.style.opacity = "1";
  K.draw(tl, tNum + 0.05, box.path, { dur: 0.7 });
  K.draw(tl, at("big", tNum + 0.5), ln.path, { dur: 0.5 });
  K.ft(tl, num.el, { scale: 1 }, { scale: 1.05, duration: 0.8, ease: "power2.out" }, tNum);

  /* ---------- look 3: doodle ground, a hard cut ---------- */
  var s3 = K.scene("doodle", { ink: true });
  var tPer = at("person", 4.6);
  var title = K.doodle.canvas(s3, { x: 0, y: 0, w: 1080, h: 700, show: true });
  title.letters("ONE THING", { x: 60, y: 400, cap: 120, w: 26, cond: 0.8, gap: 12, seed: 31 });
  title.stroke([[60, 470], [520, 458], [890, 466]], { w: 14, smooth: false });
  var art = K.doodle.canvas(s3, { x: 0, y: 700, w: 1080, h: 800 });
  var pts = Rough.ellipsePts(400, 520, 250, 230, 0, Math.PI * 2, 14).slice(0, -1);
  art.fill(pts, "orange", { seed: 8, angle: -28, sp: 20 });
  art.loop(400, 520, 262, 242, { w: 12, seed: 21, over: 1.05, drift: 0.02 });
  var you = K.person(s3, { x: 400, y: 1330, scale: 0.78, look: 1, pose: "front", face: "smile", onPaper: true, seed: 7 });
  K.tx.cut(tl, tPer, s2, s3, { ground: "doodle" });
  K.doodle.reveal(tl, tPer + 0.1, art, { dir: "left", dur: 0.7 });
  K.enter(tl, tPer + 0.5, you, { from: "bottom", dur: 0.7 });
  you.glance(tl, tPer + 1.3, "right", { hold: 0.6, head: 7 });
  you.say(tl, at("saying", tPer + 1.4), "Hi", { ink: true, accent: false, hold: 2 });

  K.end();
})();
