/* ch10 - the silent end card (8.5 s).  Storyboard v3, ch10 beats 1 to 6.  No narration: every time is a fixed number of seconds from the file start.
   J0 at frame 0; wordmark fades out (0.5 s); the end-screen video outline and subscribe ring draw; name, disclosure, sources line;
   stillness; the last 0.5 s fades to black.  Both end-screen zones (x 1000-1780, y 200-639; ring at 1150, 790) hold nothing else. */
(function () {
  var tl = K.begin({ ground: "warm", drift: 0 });

  var s1 = K.scene("card");
  K.show(tl, 0, s1, { dur: 0.01 });

  K.hud(tl, 0, false, { only: "wordmark", dur: 0.5 });          /* beat 1 */
  K.j1().draw(tl, 0.0, { dur: 0.6 });
  K.subscribeRing().draw(tl, 0.0, { dur: 0.6 });

  var name = K.mk("div", "c10-name", s1, "Jizzakhiy Academy");     /* beat 2 */
  var disc = K.mk("div", "c10-line", s1, "Narrated with a synthetic voice.");   /* beat 3 */
  var src = K.mk("div", "c10-line", s1, "Sources are in the description.");     /* beat 4 */
  name.style.top = "380px"; disc.style.top = "480px"; src.style.top = "540px";
  K.fadeIn(tl, 0.4, name, { dur: 0.7, y: 28 });
  K.fadeIn(tl, 0.8, disc, { dur: 0.6, y: 20 });
  K.fadeIn(tl, 1.2, src, { dur: 0.6, y: 20 });

  K.toBlack(tl, K.dur - 0.5 - 1 / K.FPS);                        /* beat 6: the last 0.5 s, fully black on the very last frame */
  K.end();
})();
