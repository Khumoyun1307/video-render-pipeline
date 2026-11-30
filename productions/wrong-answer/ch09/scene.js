/* ch09 - the silent end card (8.5 s). Storyboard v2, ch09 beats 1 to 4. Text only from Part 4: the channel name and the
   sources line (same wording as EP1). End-screen zones: video outline (x 1000-1780, y 200-639) and the subscribe ring
   (diameter 200, centre 1150, 790); nothing else in them.
   2026-11-30, by the Owner's instruction (relayed by the EP): the line `Narrated with a synthetic voice.` is removed. The
   sources line moves up into its place (y 452, one line under the name), so the block reads as a name with one line under it
   (y 352 to about 495, centred on the end-screen outline's middle, y 420) and no gap shows. Length and frame count unchanged;
   the cue `disclosure_in` stays in cues.json, unused. */
(function () {
  var at = K.at;
  var tl = K.begin({ ground: "warm", drift: 0 });
  var s = K.scene("card"); gsap.set(s.el, { autoAlpha: 1 });

  var tName = at("name_in", 0.3), tSrc = at("sources_in", 1.2), tZones = at("zones_in", 1.4);
  K.hud(tl, 0, false, { only: "wordmark", dur: 0.5 });                    /* the big name replaces the corner wordmark */

  var name = K.obj(s, "c9-name", { x: 150, y: 352 }); name.el.textContent = "Jizzakhiy Academy";
  var src = K.obj(s, "c9-line", { x: 152, y: 452 }); src.el.textContent = "Sources are in the description.";
  K.ft(tl, name.el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, tName);
  K.ft(tl, src.el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, tSrc);

  var j1 = K.j1(); j1.draw(tl, tZones, { dur: 1.0 });
  K.subscribeRing().draw(tl, tZones + 0.3, { dur: 1.0 });

  K.toBlack(tl, at("to_black", K.dur - 0.5), { dur: 0.5 });
  K.end();
})();
