import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import HALF from './zebra-dots.json';
import { fluid } from './fluid.js';
import { pile, pops } from './pile.js';
import { toy, cloud, thick, lean } from './world.js';
gsap.registerPlugin(ScrollTrigger);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), DPR = () => Math.min(2, window.devicePixelRatio || 1), ease = (u) => u * u * (3 - 2 * u);
const HEAT = [[18, 18, 20], [70, 80, 255], [30, 200, 190], [255, 212, 58], [255, 120, 30], [255, 45, 25]];
const heat = (v) => { v = clamp(v) * 5; const i = Math.min(4, Math.floor(v)), k = v - i; return `rgb(${[0, 1, 2].map((j) => Math.round(HEAT[i][j] + (HEAT[i + 1][j] - HEAT[i][j]) * k))})`; };

export function mount(el, o = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, bag = [], q = (s) => [...el.querySelectorAll(s)];
  let dead = false; const on = (t, e, f, p) => { t.addEventListener(e, f, p); bag.push(() => t.removeEventListener(e, f, p)); };
  // On the design canvas the whole page is shown at once, so nothing scrolls there.
  const tall = () => innerHeight > innerWidth * 2.6, scrolls = !tall();
  const P = { x: 0, y: 0, on: false, t: 0, hit: null };
  on(window, 'pointermove', (e) => { P.x = e.clientX; P.y = e.clientY; P.on = true; P.t = performance.now(); P.hit = e.target && e.target.closest ? e.target.closest('a,button,input,textarea') : null; }, { passive: true });
  on(window, 'pointerup', (e) => { if (e.pointerType !== 'mouse') P.on = false; }); on(window, 'pointerdown', (e) => { P.x = e.clientX; P.y = e.clientY; P.on = true; P.t = performance.now(); }, { passive: true });
  on(document.documentElement, 'pointerleave', () => { P.on = false; });
  const loop = (node, fn) => {
    let vis = true; const io = new IntersectionObserver((s) => { vis = s[s.length - 1].isIntersecting; }); io.observe(node); bag.push(() => io.disconnect());
    let last = 0; const f = (n) => { if (dead) return; requestAnimationFrame(f); if (!vis) return; const t = n / 1000, dt = Math.min(.05, t - last || .016); last = t; fn(t, dt); }; requestAnimationFrame(f);
  };
  const fit = (cv, w, h) => { const d = DPR(); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return x; };

  let lenis = null;
  if (scrolls && !calm) {
    lenis = new Lenis({ lerp: .095, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); bag.push(() => { gsap.ticker.remove(tick); lenis.destroy(); });
    on(el, 'click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return; const d = el.querySelector(a.getAttribute('href')); if (d) { e.preventDefault(); lenis.scrollTo(d, { duration: 1.3 }); } });
  }

  // ---- VENOM: a thick wet arm that leaves the button and grabs the cursor
  q('.ven').forEach((a) => {
    const stk = a.closest('.jst'), sec = stk || a.closest('section'), veil = a.closest('.jend'); if (!sec || calm) return; if (!stk) sec.style.position = 'relative';
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'vencv'; sec.appendChild(cv); bag.push(() => cv.remove());
    const N = 30, pt = Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 })); let out = 0, ready = false, tip = { x: 0, y: 0, vx: 0, vy: 0 }, grab = 0, anc = { x: 0, y: 0 }, c1 = null, c2 = null, rel = { x: 0, y: 0 };
    const col = getComputedStyle(a).backgroundColor, dark = (col.match(/\d+/g) || [0]).slice(0, 3).reduce((s, v) => s + +v, 0) < 380, shine = dark ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
    loop(sec, (t, dt) => {
      if (veil) { const no = veil.style.visibility === 'hidden'; cv.style.visibility = no ? 'hidden' : 'visible'; if (no) { ready = false; out = 0; return; } } const S = sec.getBoundingClientRect(), B = a.getBoundingClientRect(), W = S.width, H = S.height, x = fit(cv, W, H);
      const b = { l: B.left - S.left, t: B.top - S.top, w: B.width, h: B.height }; b.r = b.l + b.w; b.b = b.t + b.h; const cx = b.l + b.w / 2, cy = b.t + b.h / 2, R = b.h / 2;
      const inSec = P.on && performance.now() - P.t < 3200 && P.x >= S.left && P.x <= S.right && P.y >= S.top && P.y <= S.bottom, own = P.hit === a, other = P.hit && !own;
      const mx = P.x - S.left, my = P.y - S.top, want = inSec && !other && !own && (!o.ready || o.ready()) ? 1 : 0;
      out += (want - out) * (want ? .075 : .11); grab += ((want && Math.hypot(tip.x - mx, tip.y - my) < 46 ? 1 : 0) - grab) * .14;
      // the arm starts where the button edge is closest to the cursor
      const ax = clamp(mx, b.l + R * .9, b.r - R * .9), dx = mx - ax, dy = my - cy, D = Math.hypot(dx, dy) || 1, tx = ax + dx / D * R * .55, ty = cy + dy / D * R * .55;
      if (!ready) { ready = true; rel = { x: b.w - R, y: b.h / 2 }; anc = { x: b.r - R, y: cy }; tip = { x: anc.x, y: anc.y, vx: 0, vy: 0 }; pt.forEach((p) => { p.x = p.px = anc.x; p.y = p.py = anc.y; }); }
      if (inSec) { rel.x += (tx - b.l - rel.x) * .09; rel.y += (ty - b.t - rel.y) * .09; } anc.x = b.l + rel.x; anc.y = b.t + rel.y;
      const gx = anc.x + (mx - anc.x) * out, gy = anc.y + (my - anc.y) * out;
      tip.vx = (tip.vx + (gx - tip.x) * .085) * .74; tip.vy = (tip.vy + (gy - tip.y) * .085) * .74; tip.x += tip.vx; tip.y += tip.vy;
      const L = Math.hypot(tip.x - anc.x, tip.y - anc.y), side = clamp((anc.x - cx) / (b.w / 2 - R + 1), -1, 1);
      // two loose control points trail behind, so the arm whips and curls without ever kinking
      const ux = (tip.x - anc.x) / (L || 1), uy = (tip.y - anc.y) / (L || 1), sw = Math.sin(t * 1.5) * .16, h1 = Math.min(330, L * .62), h2 = Math.min(300, L * .5), bend = ux * side >= 0 ? 1 : .6;
      const w1x = anc.x + side * h1 * bend, w1y = anc.y + uy * h1 * .1 + L * (.14 + sw * .6), w2x = tip.x - ux * h2 * .3 - uy * h2 * (.75 + sw) * (side >= 0 ? 1 : -1) * Math.sign(uy || 1) * -1, w2y = tip.y - uy * h2 * .75 + Math.abs(ux) * h2 * (.55 - sw);
      if (!c1) { c1 = { x: anc.x, y: anc.y, vx: 0, vy: 0 }; c2 = { ...c1 }; }
      for (const [c, wx, wy, k, f] of [[c1, w1x, w1y, .07, .8], [c2, w2x, w2y, .045, .86]]) { c.vx = (c.vx + (wx - c.x) * k) * f; c.vy = (c.vy + (wy - c.y) * k) * f; c.x += c.vx; c.y += c.vy; }
      for (let i = 0; i < N; i++) { const u = i / (N - 1), v = 1 - u, a = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, z = u * u * u; pt[i].x = a * anc.x + b1 * c1.x + b2 * c2.x + z * tip.x; pt[i].y = a * anc.y + b1 * c1.y + b2 * c2.y + z * tip.y; }
      const wv = pt.map((p, i) => { const u = i / (N - 1), A = pt[Math.max(0, i - 1)], Z = pt[Math.min(N - 1, i + 1)], d = Math.hypot(Z.x - A.x, Z.y - A.y) || 1, m = Math.sin(Math.PI * u) * Math.min(16, L * .045) * Math.sin(u * 9 - t * 3.2); return [p.x - (Z.y - A.y) / d * m, p.y + (Z.x - A.x) / d * m]; }); wv.forEach((w, i) => { pt[i].x = w[0]; pt[i].y = w[1]; });
      x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round';
      const nrm = (i) => { const A = pt[Math.max(0, i - 1)], Z = pt[Math.min(N - 1, i + 1)], d = Math.hypot(Z.x - A.x, Z.y - A.y) || 1; return [-(Z.y - A.y) / d, (Z.x - A.x) / d]; };
      const mid = clamp(27 - L / 48, 11, 24), wid = (u) => (R * .84 - mid) * Math.pow(1 - u, 4.6) + mid * (.78 - .34 * u + .16 * Math.sin(u * 11 - t * 4.5)) + 6 * Math.pow(u, 9);
      if (L > 5) {
        const l = [], r = []; for (let i = 0; i < N; i++) { const u = i / (N - 1), n = nrm(i), w = wid(u) * clamp(L / 40); l.push([pt[i].x + n[0] * w, pt[i].y + n[1] * w]); r.push([pt[i].x - n[0] * w, pt[i].y - n[1] * w]); }
        const path = (s, go) => { if (go) x.moveTo(s[0][0], s[0][1]); else x.lineTo(s[0][0], s[0][1]); for (let i = 1; i < s.length - 1; i++) x.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); x.lineTo(s[s.length - 1][0], s[s.length - 1][1]); };
        x.beginPath(); path(l, true); path(r.reverse(), false); x.closePath(); x.fill();
        // strands that wind round the arm
        for (let s = 0; s < 4; s++) { x.beginPath(); for (let i = 0; i < N; i++) { const u = i / (N - 1), n = nrm(i), w = (wid(u) + 5 + 5 * Math.sin(u * 5 + s)) * Math.sin(u * (7 + s * 1.7) + t * (1.6 + s * .3) + s * 1.9) * Math.sin(Math.PI * Math.pow(u, .7)) * clamp(L / 120), X = pt[i].x + n[0] * w * 1.25, Y = pt[i].y + n[1] * w * 1.25; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.lineWidth = 2.2 + s * .9; x.stroke(); }
        // wet highlight
        for (const [off, lw, al] of [[-.42, 3.2, dark ? .34 : .13], [.5, 1.3, dark ? .22 : .10]]) { x.beginPath(); for (let i = 2; i < N - 2; i++) { const u = i / (N - 1), n = nrm(i), w = wid(u) * off, s = n[1] > 0 ? 1 : -1, X = pt[i].x + n[0] * w * s, Y = pt[i].y + n[1] * w * s; i > 2 ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.strokeStyle = shine + al + ')'; x.lineWidth = lw; x.stroke(); } x.strokeStyle = col;
        // hand
        const e = pt[N - 1], f = pt[N - 5], an = Math.atan2(e.y - f.y, e.x - f.x), k = clamp(L / 90); x.beginPath(); x.arc(e.x, e.y, 13 * k, 0, 7); x.fill();
        for (let i = 0; i < 6; i++) { const s = (i - 2.5) / 2.5, base = an + s * 1.15, len = (25 + 13 * Math.sin(i * 2.1 + t * 2.4)) * k, cl = s * (1.9 * grab) + .35 * Math.sin(t * 3 + i * 1.7); const c1x = e.x + Math.cos(base) * len, c1y = e.y + Math.sin(base) * len, ex = c1x + Math.cos(base - cl) * len * .95, ey = c1y + Math.sin(base - cl) * len * .95, px = -Math.sin(base) * 8 * k, py = Math.cos(base) * 8 * k; x.beginPath(); x.moveTo(e.x + px, e.y + py); x.quadraticCurveTo(c1x + px * .5, c1y + py * .5, ex, ey); x.quadraticCurveTo(c1x - px * .5, c1y - py * .5, e.x - px, e.y - py); x.fill(); }
      }
      // keep the label clear
      x.save(); x.beginPath(); x.roundRect(b.l + 1, b.t + 1, b.w - 2, b.h - 2, R); x.clip(); x.clearRect(b.l, b.t, b.w, b.h); x.restore();
      // the button itself never sits still
      x.beginPath(); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, X = b.l + R * .6 + (b.w - R * 1.2) * u, h = (5 + 6 * Math.sin(t * 1.3 + i * 2.3)) * (own ? 2.3 : 1), w = 10 + 4 * Math.sin(i * 3.1); if (h > 0) { x.moveTo(X - w, b.b - 2); x.quadraticCurveTo(X - 2, b.b + 1, X + Math.sin(t + i) * 2, b.b + h); x.quadraticCurveTo(X + 2, b.b + 1, X + w, b.b - 2); } } x.fill();
    });
  });

  // ---- 3D PAGE
  const K3 = { bag, on, loop, P, clamp, ease, calm, scrolls, DPR }; q('[data-toy]').forEach((d) => toy(d, K3)); q('[data-cloud]').forEach((d) => cloud(d, K3)); thick(el, K3); lean(el, K3);

  // ---- EYES
  q('[data-eyes]').forEach((d) => {
    const E = o.eyes || [], cv = d.querySelector('canvas'), st = E.map(() => ({ x: 0, y: 0 })), blink = E.map(() => 0); let next = 1.5;
    loop(d, (t) => {
      const r = d.getBoundingClientRect(), W = d.offsetWidth, H = d.offsetHeight, x = fit(cv, W, H), live = P.on && performance.now() - P.t < 6000 && P.y > r.top - 500 && P.y < r.bottom + 500;
      const mx = live ? (P.x - r.left) / r.width * W : W * (.5 + .46 * Math.sin(t * .55)), my = live ? (P.y - r.top) / r.height * H : H * (.32 + .3 * Math.sin(t * .83));
      if (t > next && !calm) { next = t + .5 + Math.random() * 1.6; const k = Math.floor(Math.random() * E.length / 2) * 2; blink[k] = blink[k + 1] = 1; }
      E.forEach((e, i) => {
        const cx = e[0] * W, cy = e[1] * H, rx = e[2] * W, ry = e[3] * W, dx = mx - cx, dy = my - cy, D = Math.hypot(dx, dy) || 1, k = Math.min(1, D / (rx * 3)), s = st[i], g = calm ? 1 : .16 + (i % 5) * .02;
        s.x += (dx / D * k - s.x) * g; s.y += (dy / D * k - s.y) * g; const pr = rx * .56, X = cx + s.x * (rx - pr) * .92, Y = cy + s.y * (ry - pr) * .92;
        x.save(); x.beginPath(); x.ellipse(cx, cy, rx * .99, ry * .99, 0, 0, 7); x.clip(); x.fillStyle = '#0b0a0c'; x.beginPath(); x.arc(X, Y, pr, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - pr * .34, Y - pr * .38, pr * .27, 0, 7); x.arc(X + pr * .3, Y + pr * .34, pr * .11, 0, 7); x.fill();
        if (blink[i] > 0) { const u = Math.sin(blink[i] * Math.PI); x.fillStyle = (o.lids || [])[i >> 1] || '#222'; x.fillRect(cx - rx * 1.1, cy - ry * 1.1, rx * 2.2, ry * 2.2 * u); blink[i] = Math.max(0, blink[i] - .09); } x.restore();
      });
    });
  });

  // ---- HALFTONE: every dot is a particle, the cursor shoves them away and they spring back
  q('canvas[data-half]').forEach((cv) => {
    const C = HALF.c, R = HALF.r, D = []; for (let i = 0; i < HALF.s.length; i++) { const v = parseInt(HALF.s[i], 36); if (v) D.push({ i: i % C, j: Math.floor(i / C), v: v / 35, x: 0, y: 0, a: 0, b: 0 }); }
    loop(cv, (t) => {
      const W = cv.offsetWidth, H = cv.offsetHeight, x = fit(cv, W, H), r = cv.getBoundingClientRect(), p = Math.min(W / C, H / R), ox = (W - p * C) / 2, oy = (H - p * R) / 2, near = P.on && P.x > r.left - 60 && P.x < r.right + 60 && P.y > r.top - 60 && P.y < r.bottom + 60;
      const auto = !near && !calm, mx = near ? (P.x - r.left) / r.width * W : W * (.5 + .34 * Math.sin(t * .7)), my = near ? (P.y - r.top) / r.height * H : H * (.5 + .34 * Math.sin(t * 1.1 + 1)), rad = near ? W * .23 : W * .12, cool = [];
      for (const d of D) {
        const hx = ox + (d.i + (d.j % 2) * .5 + .5) * p, hy = oy + (d.j + .5) * p, X = hx + d.x, Y = hy + d.y; if (near || auto) { const dx = X - mx, dy = Y - my, q2 = dx * dx + dy * dy; if (q2 < rad * rad) { const q1 = Math.sqrt(q2) || 1, f = (1 - q1 / rad); d.a += dx / q1 * f * f * 9; d.b += dy / q1 * f * f * 9; } }
        d.a = (d.a - d.x * .055) * .83; d.b = (d.b - d.y * .055) * .83; d.x += d.a; d.y += d.b; const m = Math.hypot(d.x, d.y) / (W * .11), z = p * .62 * d.v * (1 + Math.min(.5, m * .5)); if (m < .05) cool.push(X, Y, z); else { x.fillStyle = heat(m); x.beginPath(); x.arc(X, Y, z, 0, 7); x.fill(); }
      }
      x.fillStyle = heat(0); x.beginPath(); for (let i = 0; i < cool.length; i += 3) { x.moveTo(cool[i] + cool[i + 2], cool[i + 1]); x.arc(cool[i], cool[i + 1], cool[i + 2], 0, 7); } x.fill();
    });
  });

  // ---- EXPLODED VIEW
  q('[data-explode]').forEach((d) => {
    const F = o.explode; if (!F) return; const cv = d.querySelector('canvas'), im = F.src.map((u) => { const i = new Image(); i.src = u; return i; }), lb = [...d.querySelectorAll('.lbl')], wrap = d.closest('[data-pin]'); let to = 0, cur = 0;
    if (wrap && scrolls && !calm) { wrap.style.height = '300vh'; const st = wrap.firstElementChild; st.style.position = 'sticky'; st.style.top = '0'; st.style.height = '100vh'; ScrollTrigger.create({ trigger: wrap, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { const p = s.progress; to = p < .55 ? ease(p / .55) : p < .74 ? 1 : 1 - ease((p - .74) / .26); } }); }
    let t0 = 0; loop(d, (t) => {
      if (!t0) t0 = t; if (calm) to = 1; else if (!scrolls) to = clamp(.5 - .85 * Math.cos((t - t0) * .75)); cur += (to - cur) * (calm ? 1 : .12); const f = cur * (im.length - 1), a = Math.floor(f), W = d.offsetWidth, H = d.offsetHeight, x = fit(cv, W, H), s = Math.min(W / 1200, H / 860) * (W < 700 ? 1.35 : 1.08), w = 1200 * s, h = 860 * s, ox = (W - w) / 2, oy = (H - h) / 2;
      const A = im[a], Z = im[Math.min(a + 1, im.length - 1)]; if (A && A.naturalWidth) { x.drawImage(A, ox, oy, w, h); if (f - a > .05 && Z.naturalWidth) { x.globalAlpha = f - a; x.drawImage(Z, ox, oy, w, h); x.globalAlpha = 1; } }
      const show = clamp((cur - .45) / .4); lb.forEach((l, k) => { const L = F.lab[k], p0 = F.at[a][k], p1 = F.at[Math.min(a + 1, im.length - 1)][k], g = f - a, px = ox + (p0[0] + (p1[0] - p0[0]) * g) * w, py = oy + (p0[1] + (p1[1] - p0[1]) * g) * h, u = clamp(show * 1.8 - k * .13), X = L[0] * W, Y = L[1] * H; l.style.opacity = u; if (W < 700) { l.style.transform = `translate(${20 + (k % 3) * (W - 24) / 3}px,${H * (.85 + .07 * Math.floor(k / 3))}px)`; return; } l.style.transform = `translate(${X}px,${Y}px) translate(${L[2] ? '-100%' : '0'},-50%)`; if (u > 0) { x.strokeStyle = x.fillStyle = '#0a0a0b'; x.lineWidth = 2; const ex = X + (L[2] ? 10 : -10); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (ex - px) * u, py + (Y - py) * u); x.stroke(); x.beginPath(); x.arc(px, py, 5 * u, 0, 7); x.fill(); } });
    });
  });

  // ---- RIBBON (Three.js)
  q('[data-ribbon]').forEach((d) => {
    const cv = d.querySelector('canvas'); let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { d.classList.add('flat'); return; }
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 60); cam.position.z = 9; const tex = new THREE.TextureLoader().load(o.atlas || '/zb/site/atlas.jpg'); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const N = 420, g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = []; for (let i = 0; i <= N; i++) { uv.set([i / N, 0, i / N, 1], i * 4); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: tex }, off: { value: 0 }, n: { value: 15 } }, vertexShader: 'varying vec2 u; varying float z; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: `uniform sampler2D map; uniform float off, n; varying vec2 u; varying float z;
      void main(){ float s=u.x*n+off, i=mod(floor(s),13.), f=fract(s); float lit=clamp(1.9-z*.1,.5,1.1);
        if(f<.012||f>.988) discard;
        vec2 c=vec2(mod(i,4.),floor(i/4.)), l=vec2(clamp(f,.02,.98),clamp(u.y,.01,.99)); vec4 t=texture2D(map,vec2((c.x+l.x)/4.,1.-(c.y+1.-l.y)/4.),-.4);
        vec3 c3=t.rgb; if(u.y<.045||u.y>.955||f<.022||f>.978) c3=vec3(.96); if(gl_FrontFacing){ float b=sin(s*17.+sin(u.y*5.+s*2.)*1.5+u.y*3.); c3=mix(vec3(1.,.353,.122),vec3(.04),smoothstep(-.06,.06,b)); } gl_FragColor=vec4(c3*lit,1.); }` });
    const rib = new THREE.Mesh(g, m); rib.frustumCulled = false; scene.add(rib);
    // the headline is a plane in the same space, so the ribbon really passes behind and in front of it
    const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 700; const tt = new THREE.CanvasTexture(tc), ink = () => { const c = tc.getContext('2d'); c.clearRect(0, 0, 2048, 700); c.fillStyle = '#f4f5f5'; c.textAlign = 'center'; c.textBaseline = 'middle'; d.dataset.ribbon.split('|').forEach((s, i, a) => { let z = 330; c.font = `900 expanded ${z}px Archivo, "Arial Black", sans-serif`; z *= Math.min(1, 1980 / c.measureText(s).width); c.font = `900 expanded ${z}px Archivo, "Arial Black", sans-serif`; c.fillText(s, 1024, 350 + (i - (a.length - 1) / 2) * 300); }); tt.needsUpdate = true; }; ink(); if (document.fonts) document.fonts.load('900 expanded 80px Archivo').then(ink).catch(() => {});
    tt.anisotropy = 8; const word = new THREE.Mesh(new THREE.PlaneGeometry(8, 8 * 700 / 2048), new THREE.MeshBasicMaterial({ map: tt, transparent: true, alphaTest: .4 })); scene.add(word);
    let W = 0, H = 0, off = 0, push = 0, lx = 0, ly = 0, sy = scrollY; const A = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), path = (s, t, v) => { const a = s * Math.PI * 3.4 + t * .34; return v.set((s - .5) * 15 + 1.7 * Math.sin(a * .7), 1.75 * Math.sin(a + .5) + .45 * Math.sin(a * .43 + t * .2), 2.9 * Math.cos(a)); };
    bag.push(() => { R.dispose(); g.dispose(); tex.dispose(); });
    loop(d, (t, dt) => {
      const w = d.offsetWidth, h = d.offsetHeight; if (w !== W || h !== H) { W = w; H = h; R.setPixelRatio(DPR()); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vis = 2 * 9 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect; word.scale.setScalar(Math.min(1.25, vis * .86 / 8)); rib.scale.setScalar(clamp(vis / 11, .55, 1)); }
      push += ((scrollY - sy) * .0022 - push) * .1; sy = scrollY; const tt = calm ? 2 : t; if (!calm) off += dt * .32 + push; m.uniforms.off.value = off; const r = d.getBoundingClientRect(); if (P.on) { lx += ((P.x / innerWidth - .5) - lx) * .05; ly += (clamp((P.y - r.top) / r.height) - .5 - ly) * .05; } cam.position.set(lx * 2.2, -ly * 1.4, 9); cam.lookAt(0, 0, 0);
      for (let i = 0; i <= N; i++) { const s = i / N; path(s, tt, A); path(s + .003, tt, T).sub(A).normalize(); const tw = .55 * Math.sin(s * 9 - tt * .5) + .25; U.set(0, 1, 0).addScaledVector(T, -T.y).normalize(); V.crossVectors(T, U); U.multiplyScalar(Math.cos(tw)).addScaledVector(V, Math.sin(tw)); const k = .74; pos.set([A.x - U.x * k, A.y - U.y * k, A.z - U.z * k, A.x + U.x * k, A.y + U.y * k, A.z + U.z * k], i * 6); }
      g.attributes.position.needsUpdate = true; R.render(scene, cam);
    });
  });

  // ---- SERVICES: pictures open in stripes
  q('[data-wipe]').forEach((d) => {
    const cv = d.querySelector('canvas'), S = o.services || [], im = S.map((s) => { if (!s.img) return null; const i = new Image(); i.src = s.img; return i; }); let a = 0, b = 0, u = 1; const K = 9;
    const paint = (x, k, W, H, t, z) => { const s = S[k], i = im[k]; x.fillStyle = s.color; x.fillRect(0, 0, W, H); if (i) { if (!i.naturalWidth) return; const r = Math.max(W / i.naturalWidth, H / i.naturalHeight) * z, w = i.naturalWidth * r, h = i.naturalHeight * r; x.drawImage(i, (W - w) * .5, 0, w, h); } else { x.fillStyle = '#0a0a0b'; const n = 13; for (let q0 = 0; q0 < n; q0++) { x.beginPath(); for (let e = 0; e < 2; e++) for (let j = 0; j <= 24; j++) { const v = e ? 1 - j / 24 : j / 24, Y = v * (H + 40) - 20, X = (q0 + (e ? .52 + .16 * Math.sin(v * 7 + q0 * 2 + t) : 0)) * W / n + 26 * Math.sin(v * 5 + q0 * .55 + t * 1.2) + 14 * Math.sin(v * 11 - t); (j || e) ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.fill(); } } };
    d.wipe = (k) => { if (k === b) return; a = b; b = k; u = 0; }; q('.svc').forEach((r, k) => { on(r, 'pointerenter', () => d.wipe(k)); on(r, 'focus', () => d.wipe(k)); });
    loop(d, (t, dt) => { const W = d.offsetWidth, H = d.offsetHeight; if (!W) return; const x = fit(cv, W, H); if (calm) { t = 0; u = 1; } u = Math.min(1, u + dt / .85); paint(x, u < 1 ? a : b, W, H, t, 1); if (u < 1) { x.save(); x.beginPath(); for (let i = 0; i < K; i++) { const v = clamp(u * 1.75 - i / K * .75), e = 1 - Math.pow(1 - v, 4); x.rect(i * W / K, i % 2 ? H * (1 - e) : 0, W / K + 1, H * e); } x.clip(); paint(x, b, W, H, t, 1.16 - .16 * ease(u)); x.restore(); } });
  });

  // ---- WORK: click a stripe and go straight into the site
  const work = el.querySelector('#work'), zoom = el.querySelector('.zoom');
  if (work && zoom) {
    const pic = zoom.querySelector('.zpic'), bar = zoom.querySelector('.zbar'), x = zoom.querySelector('.zx'); let from = null, busy = false, was = false;
    const box = (n) => { const a = n.getBoundingClientRect(), w = work.getBoundingClientRect(); return { left: a.left - w.left, top: a.top - w.top, width: a.width, height: a.height }; };
    const open = (btn) => { if (busy) return; busy = true; setTimeout(() => go(btn), 60); }, go = (btn) => { from = btn; const i = btn.querySelector('img'), r = box(btn), H = work.offsetHeight, W = work.offsetWidth; pic.src = i.src; pic.style.objectPosition = getComputedStyle(i).objectPosition; zoom.hidden = false; gsap.set(zoom, { autoAlpha: 1 }); if (scrolls) { const y = scrollY + work.getBoundingClientRect().top; lenis ? lenis.scrollTo(y, { duration: .9 }) : scrollTo(0, y); }
      const V = scrolls ? Math.min(H, innerHeight) : H, end = V - bar.offsetHeight, slim = i.naturalWidth < i.naturalHeight * 1.2, pw = slim ? Math.min(W, end * .8, i.naturalWidth) : W; bar.style.bottom = H - V + 'px'; gsap.fromTo(zoom, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: getComputedStyle(bar.firstElementChild).backgroundColor, duration: .5, delay: calm ? 0 : .35 }); const T = calm ? 0 : 1; gsap.timeline({ onComplete: () => { busy = false; x.focus({ preventScroll: true }); } }).fromTo(pic, { ...r, borderRadius: 0 }, { left: (W - pw) / 2, top: 0, width: pw, height: end, duration: 1.05 * T, ease: 'expo.inOut' }, 0).fromTo(pic, { scale: 1 }, { keyframes: [{ scale: 1.07, duration: .55 * T, ease: 'power2.in' }, { scale: 1, duration: .75 * T, ease: 'power3.out' }] }, .15 * T).fromTo(bar, { yPercent: 105 }, { yPercent: 0, duration: .7 * T, ease: 'expo.out' }, .8 * T).fromTo(x, { scale: 0 }, { scale: 1, duration: .5 * T, ease: 'back.out(2)' }, .95 * T); };
    const shut = () => { if (busy || zoom.hidden) return; busy = true; const T = calm ? 0 : 1; gsap.timeline({ onComplete: () => { busy = false; zoom.hidden = true; from && from.focus({ preventScroll: true }); } }).to(bar, { yPercent: 105, duration: .35 * T, ease: 'power2.in' }).to(x, { scale: 0, duration: .2 * T }, 0).to(pic, { ...box(from), duration: .8 * T, ease: 'expo.inOut' }, .12 * T).to(zoom, { backgroundColor: 'rgba(0,0,0,0)', duration: .4 * T }, .2 * T).to(zoom, { autoAlpha: 0, duration: .18 * T }, '-=.12'); };
    on(work, 'pointerdown', (e) => { const b = e.target.closest('.stripe'); was = !b || e.pointerType === 'mouse' || b.getAttribute('aria-pressed') === 'true'; }, true);
    on(work, 'click', (e) => { const b = e.target.closest('.stripe'), g = e.target.closest('.goin'); if (g) { const s = work.querySelector('.stripe[aria-pressed=true]'); if (s) open(s); } else if (b && (was || e.detail === 0)) open(b); }); on(x, 'click', shut); on(window, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
  }

  // ---- OIL: the whole page is covered by a thin fluid that wakes up with the cursor
  if (!calm && !el.dataset.dry) {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = `position:${scrolls ? 'fixed' : 'absolute'};left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:60`; el.appendChild(cv); bag.push(() => cv.remove());
    let F, lx = null, ly = 0;
    loop(cv, (t, dt) => { if (F === undefined) { if (!P.on) return; F = null; try { F = fluid(cv, !scrolls); } catch (e) {} } if (!F) return; const w = cv.offsetWidth, h = cv.offsetHeight; F.size(w, h); const r = cv.getBoundingClientRect(), x = P.x - r.left, y = P.y - r.top; if (P.on && lx !== null) { const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); if (d > .6 && d < 900) { const n = Math.min(8, Math.ceil(d / 22)); for (let i = 1; i <= n; i++) F.push(lx + dx * i / n, ly + dy * i / n, dx, dy); } } lx = P.on ? x : null; ly = y; F.step(dt); });
  }

  // ---- FALLING PIECES
  q('canvas[data-pile]').forEach((cv) => { const host = cv.parentElement; let go = null, t0 = 0, shown = false; loop(cv, (t) => { if (cv.dataset.hold === '1') { if (shown && !go(fit(cv, cv.offsetWidth, cv.offsetHeight), cv.offsetWidth, cv.offsetHeight, null, true)) shown = false; return; } const r = cv.getBoundingClientRect(); if (!go) { if (scrolls && r.top > innerHeight * .75) return; go = pile(cv.dataset.pile, o.shots || [], calm); } const W = cv.offsetWidth, H = cv.offsetHeight, near = P.on && P.x > r.left - 90 && P.x < r.right + 90 && P.y > r.top - 90 && P.y < r.bottom + 90; shown = true; go(fit(cv, W, H), W, H, near ? { x: P.x - r.left, y: P.y - r.top } : null); }); });

  // ---- LIQUID LINE: one black stripe that pours down the page as you scroll
  q('[data-line]').forEach((d) => {
    const thin = el.offsetWidth < 760; if (thin && d.dataset.linem === '') return; const pts = ((thin && d.dataset.linem) || d.dataset.line).split(' ').map((p) => p.split(',').map(Number)), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), wide = d.dataset.ink || '#0a0a0b'; svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible'; d.insertBefore(svg, d.firstChild); bag.push(() => svg.remove());
    const mk = (c, w, op) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('opacity', op); p.dataset.w = w; svg.appendChild(p); return p; }, A = mk(wide, 1, 1), B = mk('#fff', .12, .5), drop = document.createElementNS(NS, 'circle'); drop.setAttribute('fill', wide); svg.appendChild(drop);
    let W = 0, H = 0, L = 1, cur = 0; loop(d, (t) => {
      const w = d.offsetWidth, h = d.offsetHeight; if (w !== W || h !== H) { W = w; H = h; const q0 = pts.map((p) => [p[0] * w, p[1] * h]); let s = `M${q0[0]}`; for (let i = 0; i < q0.length - 1; i++) { const a = q0[Math.max(0, i - 1)], b = q0[i], c = q0[i + 1], e = q0[Math.min(q0.length - 1, i + 2)]; s += `C${b[0] + (c[0] - a[0]) / 5.2} ${b[1] + (c[1] - a[1]) / 5.2} ${c[0] - (e[0] - b[0]) / 5.2} ${c[1] - (e[1] - b[1]) / 5.2} ${c}`; } const tk = clamp(w * .021, 11, 32); [A, B].forEach((p) => { p.setAttribute('d', s); p.setAttribute('stroke-width', tk * p.dataset.w); }); B.setAttribute('transform', `translate(${-tk * .2} ${-tk * .2})`); drop.setAttribute('r', tk * .82); L = A.getTotalLength(); }
      const r = d.getBoundingClientRect(), to = calm ? 1 : scrolls ? clamp((innerHeight * .74 - r.top) / r.height) : .5 - .5 * Math.cos(Math.min(1, ((t * .13) % 1.5)) * Math.PI); cur += (to - cur) * .09; const v = L * cur; A.style.strokeDasharray = B.style.strokeDasharray = `${v} ${L + 99}`; const p = A.getPointAtLength(v); drop.setAttribute('cx', p.x); drop.setAttribute('cy', p.y); drop.style.opacity = cur > .002 && cur < .998 ? 1 : 0; });
  });

  // ---- REEL: a small tilted picture unfolds to fill the screen
  q('[data-reel]').forEach((d) => { const w = d.querySelector('.reelw'), i = d.querySelector('.reelin'); if (!scrolls || calm) return; d.style.height = '240vh'; w.style.position = 'sticky'; w.style.top = '0'; w.style.height = '100vh'; const f = d.querySelector('[data-ribbon]'); f.style.height = '100%'; i.style.height = '100%';
    gsap.timeline({ scrollTrigger: { trigger: d, start: 'top 88%', end: '55% bottom', scrub: .5 } }).fromTo(i, { scale: .26, xPercent: -24, yPercent: -22, rotateZ: -9, rotateY: 34, rotateX: 16, borderRadius: 70, transformPerspective: 1300 }, { scale: .72, xPercent: 6, yPercent: 0, rotateZ: 5, rotateY: -20, rotateX: -8, borderRadius: 50, duration: .55, ease: 'sine.inOut' }).to(i, { scale: 1, xPercent: 0, rotateZ: 0, rotateY: 0, rotateX: 0, borderRadius: 0, duration: .45, ease: 'sine.inOut' }); });

  // ---- EXPLODE: the zebra comes apart, every piece gets its name
  const prog = (d, st, t, k) => { const r = d.getBoundingClientRect(); if (calm) return 1; if (scrolls) return clamp(-r.top / Math.max(1, r.height - innerHeight)); return clamp((t * k) % 1.2); };
  q('[data-explode]').forEach((d) => {
    const F = o.explode; if (!F) return; const st = d.querySelector('.jst'), cv = d.querySelector('.jex'), lb = [...d.querySelectorAll('.lbl')], im = F.src.map((u) => { const i = new Image(); i.src = u; return i; });
    if (scrolls && !calm) { d.style.height = '300vh'; st.style.position = 'sticky'; st.style.top = '0'; st.style.height = '100vh'; } let p = 0;
    loop(d, (t) => {
      const W = st.offsetWidth, H = st.offsetHeight, to = prog(d, st, t, .11); if (!scrolls && to < p - .5) p = 0; p += (to - p) * .13; const E = ease(clamp(p / .72)), x = fit(cv, W, H), s = Math.min(W / 1200, H / 860) * (W < 700 ? 1.35 : 1.06), w = 1200 * s, h = 860 * s, cx = W * (W < 700 ? .5 : .55), cy = H / 2;
      const f = E * (im.length - 1), a = Math.floor(f), g = f - a, A = im[a], Z = im[Math.min(a + 1, im.length - 1)]; if (A && A.naturalWidth) { x.drawImage(A, cx - w / 2, cy - h / 2, w, h); if (g > .05 && Z.naturalWidth) { x.globalAlpha = g; x.drawImage(Z, cx - w / 2, cy - h / 2, w, h); x.globalAlpha = 1; } }
      const show = clamp((E - .5) / .4); lb.forEach((l, k) => { const Q = F.lab[k], q0 = F.at[a][k], q1 = F.at[Math.min(a + 1, im.length - 1)][k], X0 = cx - w / 2 + (q0[0] + (q1[0] - q0[0]) * g) * w, Y0 = cy - h / 2 + (q0[1] + (q1[1] - q0[1]) * g) * h, u = clamp(show * 1.8 - k * .13), X = Q[0] * W, Y = Q[1] * H; l.style.opacity = u; if (W < 700) { l.style.transform = `translate(${20 + (k % 3) * (W - 24) / 3}px,${H * (.82 + .07 * Math.floor(k / 3))}px)`; return; } l.style.transform = `translate(${X}px,${Y}px) translate(${Q[2] ? '-100%' : '0'},-50%)`; if (u > 0) { x.strokeStyle = x.fillStyle = '#0a0a0b'; x.lineWidth = 2; const ex = X + (Q[2] ? 10 : -10); x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 + (ex - X0) * u, Y0 + (Y - Y0) * u); x.stroke(); x.beginPath(); x.arc(X0, Y0, 5 * u, 0, 7); x.fill(); } });
    });
  });

  // ---- JOURNEY: a zebra drops onto a blank page, through it, down the tunnel. It was on TV all along. The camera turns: everybody is watching.
  const quad = (W, H, q) => { const [a, b, c, d] = q, dx1 = b[0] - c[0], dx2 = d[0] - c[0], dx3 = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], dy3 = a[1] - b[1] + c[1] - d[1], D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D; return `matrix3d(${[(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W, (d[0] - a[0] + h * d[0]) / H, (d[1] - a[1] + h * d[1]) / H, 0, h / H, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(8)).join(',')})`; };
  q('[data-journey]').forEach((d) => {
    const C = o.cine; if (!C) return; const st = d.querySelector('.jst'), scr = d.querySelector('.jscr'), tv = d.querySelector('.jtun'), fc = d.querySelector('.jfall'), rc = d.querySelector('.jroom'), ec = d.querySelector('.jeye'), end = d.querySelector('.jend'), hold = d.querySelector('[data-pile]'), load = (u) => { const i = new Image(); i.src = u; return i; };
    let fall = null, rm = null, pc = 0, pa = Math.PI, R = null, sc, cm, mt, p = 0, z = 0, lw = 0, mx = 0, my = 0, lp = 0, next = 2; const bits = pops(6), G = C.pano, eyes = Array.from({ length: 18 }, () => ({ x: 0, y: 0 })), blink = Array(9).fill(0), rs = Array.from({ length: 26 }, (_, i) => [((i * 61) % 100) / 100, ((i * 37) % 100) / 100, .5 + ((i * 17) % 10) / 10]);
    if (scrolls && !calm) { d.style.height = '1050vh'; st.style.position = 'sticky'; st.style.top = '0'; st.style.height = '100vh'; }
    // The room is live: one fixed camera inside six big renders of the same spot, so every screen refresh is a new picture.
    const mkRoom = () => {
      let K; try { K = new THREE.WebGLRenderer({ canvas: rc, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return null; } bag.push(() => { K.dispose(); K.forceContextLoss(); });
      const n = G.pt.length, s2 = new THREE.Scene(), c2 = new THREE.Camera(), U = { a: { value: 0 }, f: { value: 1 }, bl: { value: 0 }, c: { value: new THREE.Vector2() }, sz: { value: new THREE.Vector2(1, 1) }, on: { value: Array(n).fill(0) } }; G.pt.forEach((_, i) => { U['t' + i] = { value: null }; });
      const side = innerWidth < 700 ? 1600 : 4096, px = new THREE.DataTexture(new Uint8Array([35, 5, 10, 255]), 1, 1); px.needsUpdate = true;
      const one = G.pt.map(([, a, fov], i) => `if(on[${i}]>0.){ float A=${(a * Math.PI / 180).toFixed(6)}, F=d.x*sin(A)+d.y*cos(A); if(F>.05){ vec2 q=vec2(d.x*cos(A)-d.y*sin(A),d.z)/(F*${Math.tan(fov * Math.PI / 360).toFixed(6)}); vec2 g=smoothstep(vec2(1.),vec2(.86),abs(q)); float k=g.x*g.y*on[${i}]*${fov < 50 ? '60.' : '1.'}+1e-5*step(max(abs(q.x),abs(q.y)),1.); if(k>0.){ o+=k*texture2D(t${i},vec2(.5+.5*q.x,.5-.5*q.y)).rgb; w+=k; } } }`).join('\n');
      const m2 = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float a,f,bl; uniform vec2 c,sz; uniform float on[${n}]; ${G.pt.map((_, i) => `uniform sampler2D t${i};`).join('')}
        vec3 look(vec3 d){ vec3 o=vec3(0.); float w=0.; ${one} return w>0.?o/w:vec3(.137,.02,.04); }
        void main(){ vec2 s=vec2(gl_FragCoord.x,sz.y-gl_FragCoord.y); float x=(s.x-c.x)/f, y=(c.y-s.y)/f; vec3 o=vec3(0.); float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5;
          if(abs(bl)<.0012){ o=look(vec3(sin(a)+x*cos(a),cos(a)-x*sin(a),y)); } else { for(int i=0;i<9;i++){ float b=a+bl*((float(i)+.5+j)/9.-.5); o+=look(vec3(sin(b)+x*cos(b),cos(b)-x*sin(b),y)); } o/=9.; }
          vec2 v=s/sz-.5; gl_FragColor=vec4(o*(1.-.34*dot(v,v)),1.); }` });
      G.pt.forEach((_, i) => { U['t' + i].value = px; }); s2.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m2)); let gone = false; bag.push(() => { gone = true; });
      // decode and hand over one picture at a time, long before the room shows, so nothing stalls mid-shot
      (async () => { for (let i = 0; i < n; i++) { try { const im = load(G.src[i]); await im.decode(); if (gone) return; const z0 = Math.min(side, im.naturalWidth); let b = im; if (window.createImageBitmap) b = await createImageBitmap(im, { resizeWidth: z0, resizeHeight: z0, resizeQuality: 'high' }); if (gone) return; const T = new THREE.Texture(b); T.flipY = false; T.anisotropy = 4; T.minFilter = THREE.LinearMipmapLinearFilter; T.needsUpdate = true; K.initTexture(T); if (b.close) T.onUpdate = null; U['t' + i].value = T; U.on.value[i] = 1; await new Promise((k) => setTimeout(k, 60)); } catch (e) { /* that part of the room stays dark red */ } } d.dataset.room = U.on.value.join(''); })();
      let sw = 0; return (W, H, cam) => { const D = W < 700 ? Math.min(1.5, DPR()) : Math.min(1.5, DPR()); if (sw !== W * 9999 + H) { sw = W * 9999 + H; K.setPixelRatio(D); K.setSize(W, H, false); } U.sz.value.set(rc.width, rc.height); const k = rc.width / W; U.a.value = cam.a; U.f.value = cam.f * k; U.c.value.set(cam.cx * k, cam.cy * k); U.bl.value = cam.bl; K.render(s2, c2); };
    };
    const camera = (u, W, H) => {
      const thin = W < 700, mixf = (a, b, k) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k), k1 = ease(clamp(u / .34)), t0 = clamp((u - .27) / .57), k2 = t0 * t0 * t0 * (t0 * (t0 * 6 - 15) + 10);
      const f0 = Math.max(W / .335, H / .205), f1 = thin ? W * 2.35 : Math.min(H * 2.1, W * 1.5), f2 = 1.17 * (thin ? H * 1.34 : Math.max(W, H * 2.1)), a = Math.PI * (1 - k2);
      let f = mixf(mixf(f0, f1, k1), f2, k2) * (1 - .42 * Math.pow(Math.sin(Math.PI * k2), 1.5)); const lim = 31 * Math.PI / 180; f = Math.max(f, W / 2 / Math.tan(Math.min(1.35, Math.PI + lim - a)), W / 2 / Math.tan(Math.min(1.35, a + lim)), H * 1.1);
      return { a, f, cx: W / 2, cy: H / 2 + (-.1 / 9.45) * f * (1 - k1) + (thin ? H * .06 : .040 * Math.max(W, H * 2.1)) * k2, bl: 0 };
    };
    const see = (c, v) => { const s = Math.sin(c.a), k = Math.cos(c.a), z = v[0] * s + v[1] * k; return [c.cx + c.f * (v[0] * k - v[1] * s) / z, c.cy - c.f * v[2] / z, z]; };
    const boot = () => { fall = load(C.fall); rm = mkRoom(); try { R = new THREE.WebGLRenderer({ canvas: tv, antialias: false }); } catch (e) { return; } bag.push(() => { R.dispose(); R.forceContextLoss(); }); sc = new THREE.Scene(); cm = new THREE.Camera(); mt = new THREE.ShaderMaterial({ uniforms: { z: { value: 0 }, c: { value: 0 }, g: { value: 0 }, a: { value: 1 }, m: { value: new THREE.Vector2() }, s: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform float z,c,g,a,s; uniform vec2 m;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      vec3 pal(float i){ i=mod(i,6.); return i<1.?vec3(1.,.353,.122):i<2.?vec3(1.,.83,.227):i<3.?vec3(.21,.83,.6):i<4.?vec3(.345,.78,1.):i<5.?vec3(.647,.545,1.):vec3(1.,.56,.77); }
      vec3 shot(vec2 p){ p.x*=a; float r0=length(p); p-=m*.34*(1.-smoothstep(0.,1.3,r0)); p+=.13*vec2(sin(z*.33),cos(z*.27))*(1.-smoothstep(0.,1.2,r0)); float r=length(p), t=atan(p.y,p.x), d=.42/max(r,.004)+z; t+=.22*sin(d*.35);
        float w=d*4.6+1.7*sin(t*2.+d*.7)+.95*sin(t*5.-d*1.1)+.5*sin(t*9.+d*1.9), q=sin(w), aa=clamp(.035/max(r,.02)*1.4,.05,.9), k=smoothstep(-aa,aa,q);
        vec3 lit=mix(vec3(.96),pal(floor(w/6.2832)),c); vec3 col=mix(vec3(.022),lit,k);
        float glo=.55+.45*sin(w*.5+1.), depth=smoothstep(.0,.62,r); col*=mix(.06,1.12,depth)*(.78+.22*glo);
        float id=floor(t*26.), sp=h(vec2(id,3.)), l=fract(d*.16*(1.+sp)+sp*7.); col+=smoothstep(.93,1.,l)*step(.62,sp)*depth*mix(vec3(1.),pal(id),c)*(.35+s);
        float core=.055/(r*r+.012)*(.10+g*7.); col+=mix(vec3(1.),vec3(1.,.86,.42),c)*core*.16; return col; }
      void main(){ vec2 p=v; float r=length(p), e=.012*r*(1.+3.*s); vec3 o=vec3(shot(p*(1.+e)).r,shot(p).g,shot(p*(1.-e)).b); o=mix(o,vec3(1.,.83,.227),smoothstep(.55,1.,g)); gl_FragColor=vec4(o,1.); }` }); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mt)); };
    loop(d, (t, dt) => {
      if (!fall) boot(); const W = st.offsetWidth, H = st.offsetHeight, r = st.getBoundingClientRect(), to = prog(d, st, t, .05); if (!scrolls && to < p - .5) p = 0; p += (to - p) * (scrolls ? .10 : .5); const sp = Math.min(3, Math.abs(p - lp) / dt); lp = p; d.dataset.p = p;
      const seg = (a, b) => ease(clamp((p - a) / (b - a))), lin = (a, b) => clamp((p - a) / (b - a)), thin = W < 700, M = Math.min(W, H);
      mx += ((P.on ? clamp((P.x - r.left) / W) * 2 - 1 : 0) - mx) * .06; my += ((P.on ? clamp((P.y - r.top) / H) * 2 - 1 : 0) - my) * .06;
      const cine0 = lin(.52, .93), hole = seg(.13, .25); pc += (cine0 - pc) * (1 - Math.exp(-dt * 7)); if (Math.abs(cine0 - pc) < 1e-5) pc = cine0; const cine = pc, cam = camera(cine, W, H); cam.bl = clamp((cam.a - pa) / Math.max(dt, .004) / 60 * .6, -.06, .06); pa = cam.a;
      const Q0 = G.tv.map((v) => see(cam, v)), tvOn = Q0.every((c) => c[2] > .5) && Math.max(...Q0.map((c) => c[0])) > -20 && Math.min(...Q0.map((c) => c[0])) < W + 20;
      // the tunnel
      if (R) { const on = p > .125 && tvOn; tv.style.visibility = on ? 'visible' : 'hidden'; if (on) { if (lw !== W + H) { lw = W + H; R.setPixelRatio(thin ? 1 : Math.min(1.25, DPR())); R.setSize(W, H, false); mt.uniforms.a.value = W / H; } z += dt * (1.0 + 1.6 * seg(.3, .5)) + sp * dt * 22; const U = mt.uniforms; U.z.value = z; U.m.value.set(mx, -my); U.c.value = seg(.34, .45); U.s.value = clamp(sp * 1.6 + .25); R.render(sc, cm); tv.style.clipPath = hole < 1 ? `circle(${hole * hole * 118}% at 50% ${92 - 42 * hole}%)` : 'none'; } }
      // the one who jumped
      const x = fit(fc, W, H); if (tvOn) {
        if (p < .27) { x.strokeStyle = '#0a0a0b'; x.lineCap = 'round'; const al = lin(0, .05) * (1 - hole); x.globalAlpha = al * .9; for (const [a, b, c] of rs) { const Y = H * 1.3 - ((b + t * (.5 + c * .5) + p * 9 * c) % 1) * H * 1.6, L = H * (.05 + .10 * c); x.lineWidth = 1.5 + 3 * c; x.beginPath(); x.moveTo(a * W, Y); x.lineTo(a * W, Y + L); x.stroke(); } x.globalAlpha = 1; }
        const inn = lin(.01, .13), dn = 1 - Math.pow(1 - inn, 2.4), S = M * ((thin ? 1.28 : .98) * (1 - .52 * seg(.15, .30)) + .07 * Math.sin(t * .8) * hole), X = W / 2 + (mx * W * .13 + Math.sin(t * .7) * W * .05) * hole + Math.sin(t * 1.3) * W * .012, Y = -S * .6 + (H * .47 + S * .6) * dn + Math.sin(t * 1.9) * H * .012 + (my * H * .10 + Math.cos(t * .9) * H * .04) * hole;
        bits.length && hole > .3 && rs.slice(0, 15).forEach(([a, b, c], i) => { const D = 1 - ((b + z * .09 * c) % 1), an = a * 40 + z * .05, rr = .07 / (D + .02) * M, q0 = Math.min(.30, .012 / (D + .02)) * M; if (D > .97) return; x.save(); x.globalAlpha = clamp((1 - D) * 3) * hole; x.translate(W / 2 + Math.cos(an) * rr, H / 2 + Math.sin(an) * rr); x.rotate(t * c + i); x.drawImage(bits[i % 6], -q0, -q0, q0 * 2, q0 * 2); x.restore(); });
        const im = fall, fr = Math.floor(t * 15) % 36, cw = im.naturalWidth / 6; if (cw && p > .008) { x.save(); x.translate(X, Y); x.rotate(Math.sin(t * .5) * .35 + hole * (Math.sin(t * .37) * 1.1)); x.drawImage(im, fr % 6 * cw, Math.floor(fr / 6) * cw, cw, cw, -S / 2, -S / 2, S, S); x.restore(); }
      }
      // the room around the TV
      const y = fit(ec, W, H);
      if (cine > 0) {
        if (rm) rm(W, H, cam);
        const av = G.eyes.map((e) => { const c = see(cam, e[0]); if (c[2] < 1 || c[0] < -60 || c[0] > W + 60) return null; const a = see(cam, e[1]), b = see(cam, e[2]); return [c[0], c[1], Math.abs(a[0] - c[0]), Math.abs(b[1] - c[1])]; }), live = P.on && performance.now() - P.t < 6000, tx = live ? P.x - r.left : W * (.5 + .46 * Math.sin(t * .55)), ty = live ? P.y - r.top : H * (.3 + .3 * Math.sin(t * .83)); if (t > next && !calm) { next = t + .5 + Math.random() * 1.5; blink[Math.floor(Math.random() * 9)] = 1; }
        av.forEach((e, i) => { if (!e) return; const ex = e[0], ey = e[1], ax = e[2], ay = e[3], dx = tx - ex, dy = ty - ey, D = Math.hypot(dx, dy) || 1, k = Math.min(1, D / (ax * 3)), q0 = eyes[i]; q0.x += (dx / D * k - q0.x) * .17; q0.y += (dy / D * k - q0.y) * .17; const pr = ax * .56, X = ex + q0.x * (ax - pr) * .92, Y = ey + q0.y * (ay - pr) * .92; y.save(); y.beginPath(); y.ellipse(ex, ey, ax * .99, ay * .99, 0, 0, 7); y.clip(); y.fillStyle = '#0b0a0c'; y.beginPath(); y.arc(X, Y, pr, 0, 7); y.fill(); y.fillStyle = '#fff'; y.beginPath(); y.arc(X - pr * .34, Y - pr * .38, pr * .27, 0, 7); y.arc(X + pr * .3, Y + pr * .34, pr * .11, 0, 7); y.fill(); const n = i >> 1; if (blink[n] > 0) { y.fillStyle = (o.lids || [])[n] || '#222'; y.fillRect(ex - ax * 1.1, ey - ay * 1.1, ax * 2.2, ay * 2.2 * Math.sin(blink[n] * Math.PI)); if (i & 1) blink[n] = Math.max(0, blink[n] - .09); } y.restore(); });
        const mix = ease(clamp(cine / .10)), full = [[0, 0], [W, 0], [W, H], [0, H]], Q = Q0.map((c, i) => { const X = c[0], Y = c[1]; return [full[i][0] + (X - full[i][0]) * mix, full[i][1] + (Y - full[i][1]) * mix, c[2]]; });
        const vis = tvOn; scr.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) tv.style.visibility = 'hidden'; else { const hh = H + (Math.min(H, W / 1.62) - H) * mix, ww = W + (Math.min(W, H * 1.62) - W) * mix, y0 = (H - hh) / 2, x0 = (W - ww) / 2; scr.style.transform = `${quad(ww, hh, Q)} translate(${-x0}px,${-y0}px)`; scr.style.clipPath = `inset(${y0}px ${x0}px round ${mix * Math.min(ww, hh) * .06}px)`; }
      } else { scr.style.transform = 'none'; scr.style.visibility = 'visible'; scr.style.clipPath = 'none'; }
      const e = seg(.905, .965); end.style.opacity = e; end.style.transform = `translateY(${(1 - e) * 50}px)`; end.style.visibility = e > .02 ? 'visible' : 'hidden'; if (hold) { const h0 = Math.min(p, to); hold.dataset.hold = h0 > (hold.dataset.hold === '0' ? .905 : .93) ? '0' : '1'; hold.style.opacity = clamp((h0 - .78) / .07); }
    });
  });

  // ---- WORDS that fill in as you read, pictures that bend with speed
  if (scrolls && !calm) {
    q('[data-words]').forEach((n) => { const w = n.textContent.trim().split(/\s+/); n.setAttribute('aria-label', n.textContent.trim()); n.innerHTML = w.map((s) => `<span aria-hidden="true" style="display:inline-block">${s}</span>`).join(' '); gsap.fromTo(n.children, { opacity: .12, y: 14 }, { opacity: 1, y: 0, ease: 'none', stagger: .1, scrollTrigger: { trigger: n, start: 'top 86%', end: 'bottom 52%', scrub: .4 } }); });
    const bend = q('[data-bend]'); if (bend.length) { let v = 0, y0 = scrollY; loop(el, () => { v += ((scrollY - y0) - v) * .12; y0 = scrollY; const s = clamp(v / 60, -1, 1); bend.forEach((b, i) => { b.style.transform = `perspective(1100px) rotateX(${(-s * 17).toFixed(2)}deg) skewY(${(s * 3.2 * (i % 2 ? -1 : 1)).toFixed(2)}deg) scale(${1 - Math.abs(s) * .05})`; }); }); }
    q('[data-in]').forEach((n, i) => gsap.from(n, { y: 130, rotate: i % 2 ? 4 : -4, scale: .92, ease: 'expo.out', duration: 1.2, scrollTrigger: { trigger: n, start: 'top 98%' } }));
    q('.svc').forEach((n, i) => gsap.from(n, { xPercent: i % 2 ? 9 : -9, opacity: 0, ease: 'none', scrollTrigger: { trigger: n, start: 'top 100%', end: 'top 74%', scrub: .4 } }));
  }

  // ---- FRAME: menu that stays, stripes between pages, keep scrolling to the next page
  const bar = el.querySelector('.hd0'); if (bar && scrolls) { bar.classList.add('stay'); const lum = (c) => { const m = (c.match(/[\d.]+/g) || []).map(Number); return m.length > 3 && m[3] < .5 ? null : (m[0] * .3 + m[1] * .59 + m[2] * .11); }; let was = null, n = 0; loop(bar, () => { if (n++ % 6) return; let v = 250; for (const s of q('section,footer,.next,.reelin')) { const r = s.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44 && r.left < 60) { const c = s.classList.contains('hero') ? 250 : s.dataset.journey ? (Number(s.dataset.p) > .22 ? 0 : 250) : (() => { let e = s, l = null; while (e && l === null) { l = lum(getComputedStyle(e).backgroundColor); e = e.parentElement; } return l; })(); if (c !== null) v = c; } } if (el.dataset.bg) v = 250; const d = v < 95; if (d !== was) { was = d; bar.style.color = d ? '#f4f5f5' : '#0a0a0b'; bar.classList.toggle('lite', d); } }); }
  if (scrolls && !calm) {
    const sh = document.createElement('div'); sh.setAttribute('aria-hidden', 'true'); sh.style.cssText = 'position:fixed;inset:0;z-index:99;pointer-events:none;display:flex;flex-direction:column;transform:rotate(-14deg) scale(1.75)'; sh.innerHTML = '<i style="flex:1;background:#0a0a0b;transform:scaleY(0);margin:-1px 0"></i>'.repeat(11); el.appendChild(sh); bag.push(() => sh.remove()); const I = sh.children; if (!el.querySelector('.hero')) gsap.fromTo(I, { scaleY: 1.05 }, { scaleY: 0, duration: .7, ease: 'expo.inOut', stagger: { each: .035, from: 'center' } });
// The swipe that opens the next page must not carry on into it: stop scrolling here,
    // and tell the next page to hold at its top (components/site/arrive.ts).
    const leave = (a) => {
      const u = new URL(a.href); try { if (!u.hash) sessionStorage.setItem('zb-top', u.pathname + ' ' + Date.now()); } catch { /* storage blocked */ }
      const no = (e) => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }, o = { capture: true, passive: false }, ev = ['wheel', 'touchmove'], touch = matchMedia('(pointer: coarse)').matches, h = document.documentElement;
      const free = () => { ev.forEach((n) => removeEventListener(n, no, o)); if (touch) h.style.overflow = ''; removeEventListener('pageshow', free); };
      ev.forEach((n) => addEventListener(n, no, o)); if (touch) h.style.overflow = 'hidden'; addEventListener('pageshow', free); setTimeout(free, 4000);
    };
    on(el, 'click', (e) => { const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !/^\/(?!\/)/.test(a.getAttribute('href')) || new URL(a.href).pathname === location.pathname) return; leave(a); gsap.fromTo(I, { scaleY: 0 }, { scaleY: 1.05, duration: .38, ease: 'power3.in', stagger: { each: .018, from: 'edges' } }); gsap.to(I, { scaleY: 0, duration: .5, delay: 3 }); });
    const nx = el.querySelector('.next'); if (nx) { const b = nx.querySelector('.nbar'); let k = 0, done = false; on(window, 'wheel', (e) => { if (e.deltaY > 0 && scrollY + innerHeight > document.documentElement.scrollHeight - 60) k += Math.min(260, Math.abs(e.deltaY)) / 620; }, { passive: true }); let ty = 0; on(window, 'touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true }); on(window, 'touchmove', (e) => { const y = e.touches[0].clientY; if (ty > y && scrollY + innerHeight > document.documentElement.scrollHeight - 60) k += (ty - y) / 420; ty = y; }, { passive: true }); loop(nx, () => { if (done) return; k = Math.max(0, k - .0022); b.style.transform = `scaleX(${clamp(k)})`; if (k >= 1) { done = true; nx.click(); setTimeout(() => { done = false; k = 0; }, 2500); } }); }
  }

  // ---- SCROLL: sections change as you move
  q('.wipe').forEach((w) => { const b = [...w.children]; if (calm) return; if (!scrolls) { b.forEach((n, i) => gsap.set(n, { scaleY: (i + .6) / b.length })); return; } b.forEach((n, i) => gsap.fromTo(n, { scaleY: 0 }, { scaleY: 1.03, ease: 'none', scrollTrigger: { trigger: w, start: `top ${98 - i * 1.5}%`, end: `bottom ${78 - i * 6}%`, scrub: .4 } })); });
  if (scrolls && !calm) {
    const hero = el.querySelector('.hero'), duo = hero && hero.closest('.duo');
    if (duo) { const set = () => { hero.style.position = 'sticky'; hero.style.top = Math.min(0, innerHeight - hero.offsetHeight) + 'px'; }; set(); on(window, 'resize', set); const s = hero.querySelector('.stage'); gsap.to(s, { scale: 1.14, yPercent: 5, ease: 'none', scrollTrigger: { trigger: duo, start: 'top top', end: () => '+=' + innerHeight, scrub: true } }); gsap.to(hero.querySelector('.copy'), { yPercent: -28, ease: 'none', scrollTrigger: { trigger: duo, start: 'top top', end: () => '+=' + innerHeight, scrub: true } }); }
    q('[data-rise]').forEach((n) => gsap.from(n.children, { y: 90, rotate: 2.5, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: n, start: 'top 84%' } }));
    q('[data-grow]').forEach((n) => gsap.fromTo(n, { clipPath: 'inset(12% 14% 12% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: n, start: 'top 95%', end: 'top 35%', scrub: .3 } }));
    q('[data-drift]').forEach((n) => gsap.fromTo(n, { yPercent: 16 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: .5 } }));
    const re = () => ScrollTrigger.refresh(); setTimeout(re, 1200);
    // Arriving on /#services: the pinned scenes change the page height, so go there once they are measured.
    const goal = location.hash.length > 1 && el.querySelector(location.hash.replace(/[^#\w-]/g, '')); if (goal && lenis) setTimeout(() => { if (dead) return; re(); lenis.scrollTo(goal, { immediate: true, force: true }); }, 350); if (document.fonts) document.fonts.ready.then(re);
  }
  return () => { dead = true; bag.forEach((f) => { try { f(); } catch (e) {} }); ScrollTrigger.getAll().forEach((s) => s.trigger && el.contains(s.trigger) && s.kill()); };
}
