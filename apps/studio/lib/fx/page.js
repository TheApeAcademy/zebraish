// Small canvas pieces every page uses, and the homepage film. The heavy effects live in fx.js.
const context = () => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, bag = [];
  const P = {
    dead: false, calm,
    on(t, e, f, o) { t.addEventListener(e, f, o); bag.push(() => t.removeEventListener(e, f, o)); },
    // Runs fn(seconds) every frame while node is on screen.
    loop(node, fn) {
      let vis = true; const io = new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; }); io.observe(node); bag.push(() => io.disconnect());
      const tick = (t) => { if (P.dead) return; if (vis) fn(t / 1000); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    },
    stop() { P.dead = true; bag.forEach((f) => f()); },
  };
  return P;
};

/** The zebra sprite that turns towards the cursor ([data-turn]). */
function turn(P, d) {
  const { calm } = P;
  const n = Number(d.dataset.turn); let cur = n / 2, to = cur, touched = false;
  const set = (f) => { const i = Math.round(f); d.style.backgroundPosition = (i % 6) / 5 * 100 + '% ' + Math.floor(i / 6) / 3 * 100 + '%'; };
  P.on(window, 'pointermove', (e) => { const r = d.getBoundingClientRect(); if (e.clientY < r.top - 80 || e.clientY > r.bottom + 80) return; touched = true; to = Math.max(0, Math.min(n, e.clientX / window.innerWidth * n)); }, { passive: true });
  P.loop(d, (t) => { if (!touched && !calm) to = n / 2 + Math.sin(t * .7) * n / 2; cur += (to - cur) * .09; set(cur); });
}

/** The dotted name in the footer that heats up under the cursor (canvas[data-heat]). */
function heat(P, cv) {
  const { calm } = P;
  const x = cv.getContext('2d'), text = cv.dataset.text, stops = [[0, 244, 245, 245], [.18, 70, 110, 255], [.4, 30, 205, 190], [.6, 255, 226, 60], [.8, 255, 135, 30], [1, 255, 45, 25]];
  const lut = []; for (let i = 0; i < 33; i++) { const v = i / 32; let k = 0; while (k < 4 && v > stops[k + 1][0]) k++; const a = stops[k], b = stops[k + 1], u = (v - a[0]) / (b[0] - a[0]); lut.push('rgb(' + [1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * u)).join() + ')'); }
  let W = 0, H = 0, p = 6, cols = 0, rows = 0, mw = 1, mask = [], h = [], m = null;
  const build = () => {
    W = cv.offsetWidth; H = cv.offsetHeight; if (!W) return; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (text) {
      p = Math.max(3, Math.min(6, W / 240)); rows = Math.floor(H / p); cols = Math.ceil(W / p) + 1;
      const o = document.createElement('canvas'), c = o.getContext('2d'), S = 4, f = '900 expanded ' + Math.round(rows * S * 1.12) + 'px Archivo, "Arial Black", sans-serif';
      c.font = f; mw = Math.ceil(c.measureText(text).width / S); o.width = mw * S; o.height = rows * S; c.font = f; c.textBaseline = 'alphabetic'; c.fillText(text, 0, rows * S * .92);
      const d = c.getImageData(0, 0, o.width, o.height).data; mask = new Uint8Array(mw * rows);
      for (let r = 0; r < rows; r++) for (let k = 0; k < mw; k++) mask[r * mw + k] = d[((r * S + 2) * o.width + k * S + 2) * 4 + 3] > 110 ? 1 : 0;
    } else {
      const C = 240, R = Number(cv.dataset.rows), hex = cv.dataset.bits, s = W < 760 ? 2 : 1; cols = mw = C / s; rows = Math.floor(R / s); p = W / cols; mask = new Uint8Array(cols * rows);
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const i = r * s * C + k * s; mask[r * cols + k] = (parseInt(hex[i >> 2], 16) >> (3 - i % 4)) & 1; }
    }
    h = new Float32Array(cols * rows);
  };
  build(); if (text && document.fonts) document.fonts.load('900 expanded 80px Archivo').then(build).catch(() => {});
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.offsetWidth !== W) build(); }).observe(cv);
  const pt = (e) => { const r = cv.getBoundingClientRect(); m = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  cv.addEventListener('pointermove', pt); cv.addEventListener('pointerdown', pt); cv.addEventListener('pointerleave', () => { m = null; });
  const warm = (cx, cy, rad, amt) => { const a = Math.max(0, Math.floor((cx - rad) / p)), b = Math.min(cols - 1, Math.ceil((cx + rad) / p)); for (let r = 0; r < rows; r++) for (let k = a; k <= b; k++) { const dx = k * p - cx, dy = r * p - cy, q = 1 - (dx * dx + dy * dy) / (rad * rad); if (q > 0) { const i = r * cols + k; h[i] = Math.min(1, h[i] + q * q * amt); } } };
  P.loop(cv, (t) => {
    if (!W) return build(); const off = text && !calm ? t * 15 : 0, o0 = Math.floor(off), fr = off - o0, rad = Math.max(60, H * .6);
    if (m) warm(m.x, m.y, rad, .14); else warm(W * (.5 + .4 * Math.sin(calm ? .6 : t * .45)), H * (.5 + .25 * Math.sin(t * .8)), rad, .045);
    x.clearRect(0, 0, W, H); x.fillStyle = lut[0]; x.beginPath(); const hot = [];
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const i = r * cols + k; h[i] *= .955; if (!mask[r * mw + (k + o0) % mw]) continue; const X = (k - fr + .5) * p, Y = (r + .5) * p; if (h[i] < .05) { x.moveTo(X + p * .39, Y); x.arc(X, Y, p * .39, 0, 6.3); } else hot.push(X, Y, h[i]); }
    x.fill(); for (let j = 0; j < hot.length; j += 3) { const v = hot[j + 2]; x.fillStyle = lut[Math.round(v * 32)]; x.beginPath(); x.arc(hot[j], hot[j + 1], p * (.39 + v * .13), 0, 6.3); x.fill(); }
  });
}

/** The homepage hero: stripe loader, then the zebra builds from the puddle, again every time you scroll back up. */
function intro(P, h) {
  const { calm } = P;
  
  const v = h.querySelector('video'), ink = h.querySelector('.ink'), fill = h.querySelector('.fill'), cv = h.querySelector('.stage canvas'), fin = h.querySelector('.fin');
  v.muted = true; const mid = 10, shots = Array.from({ length: 21 }, (_, i) => `/zb/site/turn${String(i).padStart(2, '0')}.webp`).map((u) => { const i = new Image(); i.src = u; return i; });
  let going = false, alive = false, tok = 0; const live = () => {
    if (calm || alive) return; alive = true; const x = cv.getContext('2d'); let to = mid, cur = mid, seen = -1, idle = true;
    P.on(window, 'pointermove', (e) => { idle = false; to = Math.max(0, Math.min(shots.length - 1, (1 - e.clientX / window.innerWidth) * (shots.length - 1))); }, { passive: true });
    let t0 = 0; P.loop(cv, (t) => { if (going) { seen = -1; idle = true; to = cur = mid; t0 = 0; return; } if (!t0) t0 = t; if (idle) to = mid + Math.sin((t - t0) * .6) * mid * .45; cur += (to - cur) * .06;
      const a = Math.floor(cur), k = cur - a, A = shots[a], Z = shots[Math.min(a + 1, shots.length - 1)]; if (!A.complete || !A.naturalWidth || !Z.naturalWidth) return; if (Math.abs(cur - seen) < .002) return; seen = cur;
      x.globalAlpha = 1; x.drawImage(A, 0, 0, 1600, 900); if (k > .02) { x.globalAlpha = k; x.drawImage(Z, 0, 0, 1600, 900); } cv.style.opacity = 1; });
  };
  if (calm) { h.dataset.s = 'lit'; return; }
  h.dataset.s = 'load'; let t0 = 0, failed = false; v.onerror = () => { failed = true; }; try { v.load(); } catch (e) {}
  const done = () => { if (h.dataset.s === 'lit') return; going = false; tok++; h.dataset.s = 'lit'; ink.style.opacity = ''; live(); };
  const pour = () => {
    const H = h.getBoundingClientRect(), r = v.getBoundingClientRect(), s = Math.max(r.width / 16, r.height / 9), px = r.width < 760 ? .84 : .5, ox = r.left - H.left + (r.width - 16 * s) * px, oy = r.top - H.top + (r.height - 9 * s) * .5;
    const cx = ox + 16 * s * 0.706, cy = oy + 9 * s * 0.69, rx = 16 * s * 0.242, ry = 9 * s * 0.077, big = Math.hypot(H.width, H.height) * 1.1; let a0 = 0;
    ink.style.opacity = 1; h.dataset.s = 'play'; const p = v.play(); if (p && p.catch) p.catch(done); v.pause();
    const step = (n) => { if (P.dead) return; if (!a0) a0 = n; const u = Math.min(1, (n - a0) / 1000), e = 1 - Math.pow(1 - u, 4), w = 1 - e;
      ink.style.clipPath = 'ellipse(' + (rx + (big - rx) * w) + 'px ' + (ry + (big - ry) * Math.pow(w, 1.25)) + 'px at ' + cx + 'px ' + cy + 'px)'; ink.style.opacity = u > .72 ? 1 - (u - .72) / .28 : 1;
      if (u < 1) return requestAnimationFrame(step); ink.style.opacity = 0; v.onended = done; const q = v.play(); if (q && q.catch) q.catch(done); const my = ++tok; setTimeout(() => { if (my === tok) done(); }, 9000); };
    requestAnimationFrame(step);
  };
  const tick = (n) => { if (P.dead) return; if (!t0) t0 = n; const t = (n - t0) / 1000, ok = v.readyState >= 3 || failed || t > 7; const k = ok ? Math.min(1, t / 1.3) : Math.min(.88, t / 1.6);
    fill.style.clipPath = 'inset(0 ' + (100 - k * 100) + '% 0 0)'; if (k >= 1 && t > 1.45) return failed ? done() : pour(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  // the build plays again every time you come back up to the hero. Position is checked every few frames, and a film the browser dropped is loaded again.
  const SRC = v.getAttribute('src'), fresh = () => { failed = false; try { v.src = SRC; v.load(); } catch (e) {} }, rewind = () => { if (v.error || failed || v.networkState === 3) return fresh(); try { if (v.currentTime > .01) v.currentTime = 0; } catch (e) {} };
  const again = () => {
    const my = ++tok, t1 = performance.now(); let tries = 0, last = -1, moved = t1; v.muted = true; v.onended = () => { if (my === tok) done(); }; rewind();
    const go = () => { const q = v.play(); if (q && q.catch) q.catch(() => {}); }; go();
    const watch = () => { if (P.dead || my !== tok) return; const n = performance.now(), c = v.currentTime;
      if (c !== last) { last = c; moved = n; } else if (n - moved > 900) { moved = n; if (++tries > 4) return done(); if (tries > 1 || v.error || failed) fresh(); go(); }
      if (n - t1 > 15000) return done(); setTimeout(watch, 120); }; watch(); };
  const arm = () => { tok++; going = true; h.dataset.s = 'play'; cv.style.opacity = 0; v.onended = null; v.pause(); rewind(); };
  let armed = false, n = 0; const nx = h.nextElementSibling; if (!nx) return;
  const look = () => { if (P.dead) return; requestAnimationFrame(look); if (++n % 4 || h.dataset.s === 'load' || window.innerHeight >= window.innerWidth * 2.6) return;
    const y = nx.getBoundingClientRect().top; if (!armed && y < 4 && (h.dataset.s === 'lit' || tok > 0)) { armed = true; arm(); } else if (armed && y > window.innerHeight * .42) { armed = false; again(); } }; requestAnimationFrame(look);
  P.on(window, 'pageshow', (e) => { if (e.persisted && !armed && h.dataset.s === 'lit') { arm(); again(); } });
}

/** Starts the basics on a page element. Returns a function that stops them. */
export function start(el) {
  const P = context();
  el.querySelectorAll('canvas[data-heat]').forEach((c) => heat(P, c));
  el.querySelectorAll('[data-turn]').forEach((d) => turn(P, d));
  if (!P.calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    el.querySelectorAll('.hd').forEach((h) => { if (h.getBoundingClientRect().top > innerHeight) { h.classList.add('pre'); io.observe(h); } });
  }
  const hero = el.querySelector('.hero[data-film]'); if (hero) intro(P, hero);
  return P.stop;
}

/** Plays (or rewinds) the tracker film to a moment and holds it there. */
export function filmTo(v, to) {
  const my = v.__zb = (v.__zb || 0) + 1, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; v.muted = true;
  const go = () => {
    if (!v.isConnected || my !== v.__zb) return; if (v.readyState < 2) return requestAnimationFrame(go);
    if (calm) { v.currentTime = to; return; }
    if (v.currentTime < to - .04) { if (v.paused) { const q = v.play(); if (q && q.catch) q.catch(() => { v.__zb++; v.currentTime = to; }); } }
    else if (v.currentTime > to + .06) { if (!v.paused) v.pause(); if (!v.seeking) v.currentTime = Math.max(to, v.currentTime - .09); }
    else { v.pause(); return; }
    requestAnimationFrame(go);
  };
  go();
}
