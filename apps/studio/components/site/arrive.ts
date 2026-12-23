// Runs before the page draws. When you arrive from another page of the site, it starts at the top
// and stays there until the swipe that brought you has ended (lib/fx/fx.js sets "zb-top").
export const ARRIVE = `(function () {
  var key = "zb-top", v = null;
  try { v = sessionStorage.getItem(key); sessionStorage.removeItem(key); } catch (e) {}
  if (!v) return;
  v = v.split(" ");
  if (v[0] !== location.pathname || Date.now() - v[1] > 30000) return;
  var html = document.documentElement, touch = matchMedia("(pointer: coarse)").matches;
  var start = Date.now(), last = start, calm = 0, held = true, fingers = 0, acted = false;
  var opts = { capture: true, passive: false }, moves = ["wheel", "touchmove"], lifts = ["touchstart", "touchend", "touchcancel"], acts = ["touchstart", "wheel", "keydown", "pointerdown"];
  history.scrollRestoration = "manual";
  function busy() { last = Date.now(); calm = 0; }
  function top() { if (scrollY > 0 && (held || !acted)) { busy(); scrollTo({ top: 0, behavior: "instant" }); } }
  function stop(e) { busy(); if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
  function finger(e) { busy(); fingers = e.touches.length; }
  function act() { if (!held) acted = true; }
  moves.forEach(function (n) { addEventListener(n, stop, opts); });
  lifts.forEach(function (n) { addEventListener(n, finger, true); });
  acts.forEach(function (n) { addEventListener(n, act, true); });
  addEventListener("scroll", top, true);
  if (touch) html.style.overflow = "hidden";
  (function wait() {
    top();
    calm++;
    var age = Date.now() - start;
    // Held for at least 0.7s, then until no finger is down and scrolling has been quiet for a moment.
    if (held && age > 700 && ((!fingers && calm > 8 && Date.now() - last > 200) || age > 4000)) {
      held = false;
      moves.forEach(function (n) { removeEventListener(n, stop, opts); });
      lifts.forEach(function (n) { removeEventListener(n, finger, true); });
      if (touch) html.style.overflow = "";
    }
    // Until you touch, scroll or press a key, any other jump is undone for the first 3 seconds.
    if (held || (!acted && age < 3000)) return requestAnimationFrame(wait);
    acts.forEach(function (n) { removeEventListener(n, act, true); });
    removeEventListener("scroll", top, true);
    history.scrollRestoration = "auto";
  })();
})()`;
