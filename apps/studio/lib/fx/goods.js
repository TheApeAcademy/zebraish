// Our own products beside Malik's bottles: a watch that keeps the visitor's time and glows in the dark, a can that pops
// open and changes flavour, and a pair of sneakers that walk, jump, change colour and come apart. Models: blender/products.py.
// They float scattered about the stage with the bottles (pictures until one is picked up; then Malik's own page draws it live).
// Pick one and it comes forward while the rest drift back. One hidden renderer draws whichever are on screen.
// To add a product: a place in SPOT, an <Item> in BottlesSection.tsx and, if it is drawn here, a model with its SET, L and step().
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
const APART = { sole: [0, -.72, 0], insole: [.05, -.30, 0], toe: [.62, -.02, 0], heel: [-.60, .04, 0], tongue: [-.12, .62, .10], laces: [.16, .74, -.04] };
export const FLAVOURS = [['#f4f5f5', '#0a0a0b', '#0a0a0b'], ['#ffd43a', '#0a0a0b', '#0a0a0b'], ['#ff5a1f', '#0a0a0b', '#0a0a0b'], ['#0a0a0b', '#f4f5f5', '#f4f5f5']]; // can, stripes, words

function room(R) { // a dark studio: big soft boxes with darkness between them, so metal has edges to show
  const s = new THREE.Scene(); s.background = new THREE.Color(.035, .035, .04);
  const add = (x, y, z, w, h, k, c = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  add(0, 6, 2, 6, 3, 8, '#fffaf2'); add(-6, 1, 2.6, 1.7, 8, 9); add(6, .6, 1.4, 1, 8, 8, '#eaf2ff'); add(3.2, 1.6, 6, .35, 5, 5); add(-5, 1, -5, 2.6, 8, 9, '#ffe9cc'); add(5, 2, -5, 2.6, 8, 9, '#dfeaff'); add(0, -6, 1, 8, 5, 1.2, '#fff2e2');
  const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, .015); p.dispose(); return t.texture;
}
const sheet = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/* zebra stripes that close up round the can: wavy bands that swell, pinch and fork */
function zebra(c, w, h, ink, n = 11) {
  c.fillStyle = ink; const y = (k, u) => h * ((k + .5) / n + (.33 * Math.sin(u * 2 + k * .9) + .19 * Math.sin(u * 5 - k * 1.7)) / n); const S = 160;
  for (let k = -1; k <= n; k++) for (const half of [0, 1]) {
    c.beginPath(); const a0 = (k * 2.4 + half * Math.PI) % (Math.PI * 2), len = Math.PI * (half ? .93 : 1.04), top = [], bot = [];
    for (let i = 0; i <= S; i++) { const f = i / S, u = a0 + f * len, fat = h / n * .33 * Math.pow(Math.sin(Math.PI * f), .55) * (1 + .28 * Math.sin(u * 3 + k)), m = y(k, u) + (half ? h / n * .10 * Math.sin(f * Math.PI) : 0); top.push([u, m - fat]); bot.push([u, m + fat]); }
    for (const off of [-1, 0, 1]) { const P = top.concat(bot.reverse()); bot.reverse(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo']((u / (Math.PI * 2) + off) * w, v)); c.closePath(); }
    c.fill();
  }
}
function label(c, w, h, [ground, stripe, words], font) {
  c.fillStyle = ground; c.fillRect(0, 0, w, h); zebra(c, w, h, stripe);
  for (const at of [.75, .25]) { // the name runs up the front and up the back
    c.save(); c.translate(at * w, h / 2); c.rotate(-Math.PI / 2); c.font = `900 ${h * .172}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = 'zebraish', tw = c.measureText(t).width, ph = h * .235;
    c.fillStyle = ground; c.beginPath(); c.roundRect(-tw / 2 - h * .045, -ph / 2, tw + h * .09, ph, h * .03); c.fill(); c.fillStyle = words; c.fillText(t, 0, -h * .008); c.restore();
  }
  c.fillStyle = ground; c.fillRect(0, h * .94, w, h * .06); c.fillRect(0, 0, w, h * .035); c.fillStyle = words; c.font = `800 ${h * .019}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const at of [.75, .25]) c.fillText('SPARKLING WATER  ·  330 ML', at * w, h * .957);
}
function dial(c, w, h, font) {
  const g = c.createRadialGradient(w / 2, h * .42, 0, w / 2, h / 2, w * .52); g.addColorStop(0, '#26272b'); g.addColorStop(1, '#08080a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = .55; c.beginPath(); c.arc(w / 2, h / 2, w * .30, 0, 7); c.clip(); zebra(c, w, h, '#3a3b41', 15); c.restore();
  c.translate(w / 2, h / 2); c.strokeStyle = '#f4f5f5'; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.lineWidth = w * (i % 5 ? .0026 : .006); c.beginPath(); c.moveTo(0, -w * .478); c.lineTo(0, -w * (i % 5 ? .458 : .448)); c.stroke(); c.restore(); }
  c.fillStyle = '#f4f5f5'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${w * .062}px ${font}`; c.fillText('zebraish', 0, -w * .165); c.font = `700 ${w * .020}px ${font}`; c.fillStyle = '#b9bcc0'; c.fillText('AUTOMATIC', 0, w * .165);
}

export const PAIRS = [['#f4f5f5', '#0c0c0e', '#121214', '#ff5a1f', '#eceae4'], ['#ffd43a', '#0c0c0e', '#121214', '#ff2f7a', '#f4f5f5'], ['#ff9ccb', '#d6114f', '#f4f5f5', '#d6114f', '#f4f5f5'], ['#17171a', '#f4f5f5', '#0c0c0e', '#58c7ff', '#17171a']]; // cloth, stripes, leather, accents, sole

/* one step, from heel down (0) round to heel down again. Each row: when, forward, toe up, bend at the ball of the foot, height */
const STEP = [[0, .62, .34, .10, 0], [.10, .44, .04, 0, 0], [.30, .02, 0, 0, 0], [.46, -.32, -.22, .24, 0], [.60, -.60, -.74, .66, .02], [.70, -.58, -1.02, .34, .20], [.82, .02, -.40, .02, .30], [.93, .56, .22, .06, .16]];
function gait(f) { f = ((f % 1) + 1) % 1; const n = STEP.length; let i = n - 1; while (STEP[i][0] > f) i--; const g = (k) => STEP[((k % n) + n) % n], a = g(i), b = g(i + 1), len = (i === n - 1 ? 1 : b[0]) - a[0], u = (f - a[0]) / len, h = (c) => { const at = (k) => g(k)[0] + Math.floor(k / n), m = (k) => (g(k + 1)[c] - g(k - 1)[c]) / (at(k + 1) - at(k - 1)) * len, p = a[c], q = b[c], u2 = u * u, u3 = u2 * u; return p * (2 * u3 - 3 * u2 + 1) + m(i) * (u3 - 2 * u2 + u) + q * (3 * u2 - 2 * u3) + m(i + 1) * (u3 - u2); }; const pitch = h(2), bend = Math.max(0, h(3)); // the lowest of heel, ball and toe rests on the ground
  const low = Math.min(-1.42 * Math.sin(pitch), .62 * Math.sin(pitch), .62 * Math.sin(pitch) + .8 * Math.sin(pitch + bend) + .10); return { x: h(1), pitch, bend, y: -low + Math.max(0, h(4)) }; }
/* lets a material bend the shoe where a foot bends */
function bendy(m, U) { m.onBeforeCompile = (s) => { s.uniforms.bend = U; s.vertexShader = 'uniform float bend;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
    { float bf=clamp((position.x-.30)/.60,0.,1.)*bend; objectNormal.xy=mat2(cos(bf),sin(bf),-sin(bf),cos(bf))*objectNormal.xy; }`).replace('#include <begin_vertex>', `#include <begin_vertex>
    if(position.x>.30){ float bt=max(bend,.0005), bf=clamp((position.x-.30)/.60,0.,1.)*bt, R=.60/bt, up=position.y-.12, rest=max(0.,position.x-.90); transformed.x=.30+(R-up)*sin(bf)+rest*cos(bf); transformed.y=.12+R-(R-up)*cos(bf)+rest*sin(bf); }`); }; m.customProgramCacheKey = () => 'bendy'; return m; }

/* where each one floats: [across, down, size, tilt, depth], as shares of the stage. Wide stages first, then phones */
const SPOT = {
  oud: [[.155, .56, .66, -9, .9], [.25, .385, .62, -8, .9]], can: [[.345, .31, .46, 15, .5], [.79, .535, .48, 14, .5]], watch: [[.60, .40, .66, -8, 1], [.70, .335, .58, 8, 1]],
  tall: [[.785, .27, .50, 11, .35], [.24, .875, .52, -8, .35]], sneaker: [[.455, .765, .74, 0, 1.2], [.46, .685, .90, 0, 1.2]], small: [[.90, .67, .56, 9, .8], [.76, .865, .50, 9, .7]],
};
const BLEED = 1.5; // each picture is drawn wider than its box, so nothing is cut when it is turned or comes apart
const out3 = (v) => 1 - (1 - v) ** 3, back = (v) => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2, bounce = (v) => { const n = 7.5625, d = 2.75; return v < 1 / d ? n * v * v : v < 2 / d ? n * (v -= 1.5 / d) * v + .75 : v < 2.5 / d ? n * (v -= 2.25 / d) * v + .9375 : n * (v -= 2.625 / d) * v + .984375; };
/* how each one arrives, e from 0 to 1: [across, down, size, tilt, seen], added to where it floats */
const ENTER = {
  oud: (e) => [0, .55 * (1 - out3(e)), 1, 0, Math.min(1, e * 2)], tall: (e) => [.4 * (1 - out3(e)), -.12 * (1 - out3(e)), 1, 70 * (1 - out3(e)), Math.min(1, e * 4)], small: (e) => [.3 * (1 - back(e)), .2 * (1 - out3(e)), Math.max(.01, back(e)), -160 * (1 - out3(e)), Math.min(1, e * 4)],
  can: (e) => [0, -.9 * (1 - bounce(e)), 1, 26 * Math.sin(e * 9) * (1 - e), 1], watch: (e) => [0, 0, Math.max(.01, back(e)), 0, Math.min(1, e * 3)], sneaker: (e) => [-.7 * (1 - e) * (1 - e * .3), 0, 1, 0, 1],
};

/* stage: the box they float in. Each [data-it] in it is one product; a [data-good] is drawn here, the rest are pictures */
export function mountGoods(stage, { ready, failed, says, picked }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = document.createElement('canvas'), items = [...stage.querySelectorAll('[data-it]')], boxes = items.filter((e) => e.dataset.good), off = []; let R = null;
  const on = (e, k, f, o) => { e.addEventListener(k, f, o); off.push(() => e.removeEventListener(k, f, o)); };
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { failed(); }
  if (R) { R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.setClearColor(0, 0); }
  const env = R && room(R), font = getComputedStyle(stage).fontFamily, grain = sheet(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = Math.random() * w, y = Math.random() * h, r = 1 + Math.random() * 3.4; c.fillStyle = Math.random() < .5 ? 'rgba(40,40,40,.22)' : 'rgba(215,215,215,.2)'; c.beginPath(); c.ellipse(x, y, r, r * .7, Math.random() * 3, 0, 7); c.fill(); } }, false);
  const M = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o });
  const cloth = sheet(128, 128, (c, w, h) => { c.fillStyle = '#777'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#b5b5b5' : '#4a4a4a'; c.fillRect(x * 8 + 1, y * 8 + 1, 6, 6); } }, false);
  const rep = (m, x, y) => { const t = m.clone(); t.repeat.set(x, y); t.needsUpdate = true; return t; };
  const L = {
    zebra: () => M({ map: sheet(innerWidth < 760 ? 512 : 1024, innerWidth < 760 ? 2048 : 4096, (c, w, h) => skin(c, w, h, PAIRS[0][0], PAIRS[0][1])), roughness: .46, clearcoat: .25, clearcoatRoughness: .35, bumpMap: rep(grain, 2, 14), bumpScale: .5 }),
    black: () => M({ color: '#121214', roughness: .42, clearcoat: .3, clearcoatRoughness: .3, bumpMap: rep(grain, .5, .5), bumpScale: .8 }), lining: () => M({ color: '#1b1b1e', roughness: .95, side: THREE.DoubleSide }), lace: () => M({ color: '#f4f5f5', roughness: .85, bumpMap: rep(cloth, 1.5, 5), bumpScale: 2.2 }),
    rubber: () => M({ color: '#eceae4', roughness: .55 }), gum: () => M({ color: '#ff5a1f', roughness: .5 }),
    steel: () => M({ color: '#dfe2e6', metalness: 1, roughness: .1 }), brushed: () => M({ color: '#c3c7cc', metalness: 1, roughness: .3, anisotropy: .7 }), accent: () => M({ color: '#ff5a1f', roughness: .3, clearcoat: 1 }), thread: () => M({ color: '#e9e6df', roughness: .8 }),
    leather: () => M({ color: '#141416', roughness: .52, bumpMap: rep(grain, 1.2, 2.4), bumpScale: 1.6, sheen: .3, sheenRoughness: .5 }),
    dial: () => M({ map: sheet(1400, 1400, (c, w, h) => dial(c, w, h, font)), roughness: .42, clearcoat: .5, clearcoatRoughness: .1 }), crystal: () => new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .02, metalness: 0, transparent: true, opacity: .07, depthWrite: false, specularIntensity: 1, envMapIntensity: 1.1 }),
    label: () => M({ map: sheet(innerWidth < 760 ? 2048 : 3072, innerWidth < 760 ? 1430 : 2145, (c, w, h) => label(c, w, h, FLAVOURS[0], font)), metalness: .15, roughness: .3, clearcoat: .8, clearcoatRoughness: .08 }), alu: () => M({ color: '#d9dcdf', metalness: 1, roughness: .22 }), tab: () => M({ color: '#ff5a1f', metalness: .8, roughness: .22 }), hole: () => new THREE.MeshBasicMaterial({ color: '#050506' }),
  };
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 60), G = {}; let D = 1, dead = false, raf = 0, last = 0, t = 0;
  const SET = { watch: { tall: 3.05, wide: 2.5, rest: [.10, -.42], lie: [.22, .62, .1] }, can: { tall: 2.86, wide: 1.5, rest: [.20, -.16], lie: [.30, 0, 0] }, sneaker: { tall: 2.35, wide: 3.35, rest: [.24, .52], lie: [.36, -.62, 0], open: [3.3, 3.9], stroll: [2.7, 4.4] } };
  if (R) boxes.forEach((el) => {
    const id = el.dataset.it, s = new THREE.Scene(), g = new THREE.Group(); s.environment = env; const k = new THREE.DirectionalLight('#fff', 1.3); k.position.set(-2.5, 4, 4); s.add(k, g);
    G[id] = { id, el, s, g, k, ...SET[id], q: new THREE.Quaternion(), v: [0, 0], idle: 0, held: false, free: 0, on: false, a: 0, kick: 0, o: null, p: {}, h: 1, seen: false, va: 0, hold: 0, turns: 0, res: 0, front: false, out: el.querySelector('canvas') }; G[id].c = G[id].out.getContext('2d');
  });
  /* the stage: where everything is, and which one is in front */
  let W = 1, H = 1, S = 1, phone = false, cur = null, spot = null, mx = 0, my = 0, px = 0, py = 0, came = 0, view = true;
  const I = items.map((el, n) => ({ id: el.dataset.it, el, n, x: 0, y: 0, k: .5, r: 0, o: 0, in: calm ? 1 : 0, set: false, seen: false }));
  const place = () => { W = stage.clientWidth || 1; H = stage.clientHeight || 1; phone = W < 760; S = phone ? Math.min(W * .94, innerHeight * .56) : Math.min(H * .80, W * .50); stage.style.setProperty('--s', S + 'px'); D = Math.min(devicePixelRatio || 1, 2); for (const b of Object.values(G)) { b.h = S; b.res = 0; } if (R) { const n = Math.round(S * BLEED * D); R.setPixelRatio(1); R.setSize(n, n, false); } if (cur) spot = aimAt(); };
  const aimAt = () => (phone ? [W / 2, clamp(innerHeight * .37 - stage.getBoundingClientRect().top, S * .5, H - S * .5 - 230)] : [W * .345, H * .5]);
  function pick(id) {
    if (id === cur) return; const was = cur && G[cur]; if (was) { was.front = false; was.held = false; was.free = 0; if (was.on) act[cur](); } cur = id; for (const i of I) { if (i.id === id) i.el.dataset.front = '1'; else delete i.el.dataset.front; } stage.dataset.cur = id || ''; if (id) spot = aimAt(); const b = id && G[id]; if (b) { b.front = true; b.free = 0; b.idle = 0; b.v = [0, 0]; }
    if (b && !calm) { if (id === 'can') { b.v = [13, 0]; b.free = 1.1; } if (id === 'sneaker') setTimeout(() => cur === id && !b.on && act.sneaker(), 900); if (id === 'watch') { setTimeout(() => cur === id && !b.on && act.watch(), 700); setTimeout(() => cur === id && b.on && act.watch(), 2700); } } // each one shows its trick as it arrives
    picked(id, spot && { x: spot[0], y: spot[1] });
  }

  /* what each one can do */
  const act = {
    watch() { const b = G.watch; b.on = !b.on; says('watch', b.on); },
    can() { const b = G.can; b.on = !b.on; b.kick = 1; if (b.on) burst(); says('can', b.on); },
    sneaker() { const b = G.sneaker; b.on = !b.on; b.hold = 2.6; says('sneaker', b.on); }, jump() { move('jump'); }, flip() { move('flip'); },
  };
  let flavour = 0; const pour = () => { const b = G.can; if (!b.o) return; flavour = (flavour + 1) % FLAVOURS.length; const F = FLAVOURS[flavour], m = b.mats.label, im = m.map.image; label(im.getContext('2d'), im.width, im.height, F, font); m.map.needsUpdate = true; b.v = [calm ? 0 : 9, 0]; b.free = 2.2; };
  function move(kind) { const b = G.sneaker; if (!b?.o || calm) return; if (b.on) act.sneaker(); if (!b.move) b.move = { kind, t: 0 }; }
  let pair = 0; const lace = () => { const b = G.sneaker; if (!b.o) return; pair = (pair + 1) % PAIRS.length; const [cloth2, stripe, leather, accent, sole] = PAIRS[pair], im = b.mats.zebra.map.image; skin(im.getContext('2d'), im.width, im.height, cloth2, stripe); b.mats.zebra.map.needsUpdate = true; for (const m of [b.mats, b.mats2]) { m.black.color.set(leather); m.accent.color.set(accent); m.gum.color.set(accent); m.rubber.color.set(sole); } if (!b.on && !b.move) { b.v = [calm ? 0 : 9, 0]; b.free = 2.2; } };
  const skin = (c, w, h, g, i) => { c.fillStyle = g; c.fillRect(0, 0, w, h); zebra(c, w, h, i, 27); };
  const N = 90, fizz = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#fff', size: .035, transparent: true, opacity: 0, depthWrite: false })), fp = new Float32Array(N * 3), fv = new Float32Array(N * 3); fizz.geometry.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fizz.frustumCulled = false; let life = 0;
  function burst() { if (calm) return; for (let i = 0; i < N; i++) { fp.set([(Math.random() - .5) * .18, 1.19, .16 + (Math.random() - .5) * .16], i * 3); const a = Math.random() * 6.3, r = Math.random() * .8; fv.set([Math.cos(a) * r, 1.4 + Math.random() * 2.4, .5 + Math.sin(a) * r], i * 3); } life = 1; }

  const load = new GLTFLoader();
  if (R) Promise.all(Object.values(G).map(async (b) => {
    const { scene } = await load.loadAsync(`/zb/goods/${b.id}.glb`); if (dead) return; b.mats = {}; const lit = [];
    scene.traverse((o) => { b.p[o.name] = o; if (!o.isMesh) return; const n = o.material.name; if (/^(mark\d+|hour|minute)$/.test(o.name)) { o.material = M({ color: '#f1f3f4', metalness: .55, roughness: .2 }); lit.push(o.material); } else o.material = b.mats[n] ||= (L[n] || L.steel)(); });
    if (b.id === 'watch') { for (const m of lit) m.emissive = new THREE.Color('#7dffc4'); b.lit = lit; b.p.crystal.renderOrder = 5; }
    if (b.id === 'can') { b.g.add(fizz); b.p.mouth.visible = false; }
    if (b.id === 'sneaker') { // the other foot: the same shoe mirrored, bending by itself, over a zebra crossing that rolls by
      b.U = [{ value: 0 }, { value: 0 }]; b.mats2 = {}; for (const k in b.mats) { b.mats2[k] = bendy(b.mats[k].clone(), b.U[1]); bendy(b.mats[k], b.U[0]); } const two = scene.clone(); two.traverse((o) => { if (o.isMesh) o.material = b.mats2[Object.keys(b.mats).find((k) => b.mats[k] === o.material)]; }); b.two = new THREE.Group(); b.two.add(two); two.scale.z = -1; b.g.add(b.two); b.walk = calm ? 0 : 1; b.beat = 0;
      b.road = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { go: { value: 0 }, on: { value: 1 }, a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 p; uniform float go,on; uniform vec3 a,b; float foot(vec3 f){ vec2 d=(p-f.xy)/vec2(1.55,.55); return smoothstep(1.25,.25,length(d))*(1.-f.z); }
        void main(){ float w=fract((p.x+go)/1.1), e=fwidth(p.x/1.1), bar=smoothstep(0.,e,w)*smoothstep(.5+e,.5,w)*smoothstep(1.32,1.28,abs(p.y)); float fade=smoothstep(3.1,1.1,length(p*vec2(1.,1.5))); float s=(1.-.8*foot(a))*(1.-.8*foot(b)); gl_FragColor=vec4(vec3(mix(.10,.86,bar))*s,on*fade*mix(.55,.92,bar)); }` })); b.road.rotation.x = -Math.PI / 2; b.road.position.y = -.71; b.road.renderOrder = -1; b.g.add(b.road); }
    b.g.add(scene); b.o = scene; await R.compileAsync(b.s, cam);
  })).then(() => { if (dead) return; ready(); }).catch((e) => { console.warn(e); if (!dead) failed(); });

  const E = new THREE.Euler(), turn = new THREE.Quaternion(), aim = new THREE.Quaternion(), roll = (b, x, y) => { b.q.premultiply(turn.setFromAxisAngle(Y, x)).premultiply(turn.setFromAxisAngle(X, y)).normalize(); };
  function step(b, dt) {
    if (b.held) b.free = 5; else { const l = Math.hypot(...b.v); if (l > .02) { roll(b, b.v[0] * dt, b.v[1] * dt); const k = Math.exp(-1.5 * dt); b.v = [b.v[0] * k, b.v[1] * k]; } b.free = Math.max(0, b.free - dt); }
    if (!b.held && !b.free) { if (!calm) b.idle += dt; b.v = [0, 0]; const w = b.idle; if (b.front) aim.setFromEuler(E.set(b.rest[0] + (b.id === 'can' ? b.a * .34 : 0) + Math.sin(w * .8) * .05, b.rest[1] * Math.cos(w * .5), 0));
      else if (b.id === 'can') aim.setFromEuler(E.set(b.lie[0], w * .55, 0)); // the can keeps turning, the watch rocks, the shoes walk
      else if (b.id === 'watch') aim.setFromEuler(E.set(b.lie[0] + Math.sin(w * .7) * .12, b.lie[1] * Math.cos(w * .42), b.lie[2] * Math.sin(w * .6))); else aim.setFromEuler(E.set(b.lie[0], b.lie[1] + Math.sin(w * .3) * .22, 0)); b.q.slerp(aim, 1 - Math.exp(-dt * 2.6)); }
    if (b.id === 'sneaker' && b.on && !b.held && (b.hold -= dt) <= 0) act.sneaker(); // it puts itself back together
    if (calm) b.a = +b.on; else if (b.id === 'sneaker') for (let i = 0; i < 4; i++) { b.va += ((+b.on - b.a) * 95 - b.va * 11) * dt / 4; b.a += b.va * dt / 4; } else b.a = damp(b.a, +b.on, 7, dt);
    b.g.quaternion.copy(b.q);
    if (b.id === 'watch') {
      const n = new Date(), s = n.getSeconds() + (calm ? 0 : Math.floor(n.getMilliseconds() / 125) / 8), m = n.getMinutes() + s / 60, h = n.getHours() % 12 + m / 60; const e = b.turns; b.p.second.rotation.z = -s * Math.PI / 30 + e * 60; b.p.minute.rotation.z = -m * Math.PI / 30 + e * 26; b.p.hour.rotation.z = -h * Math.PI / 6 + e * 6; // as it arrives the hands race round to now
      b.s.environmentIntensity = 1 - .93 * b.a; b.k.intensity = 1.3 * (1 - b.a); for (const x of b.lit) x.emissiveIntensity = b.a * 1.25;
    } else if (b.id === 'sneaker') { // each layer goes its own way, in the order the shoe is made
      for (const k in APART) { const [x, y, r] = APART[k], o = b.p[k]; o.position.set(x * b.a, y * b.a, 0); o.rotation.z = r * b.a; }
      const w = b.walk = calm ? 0 : damp(b.walk, b.front ? 0 : 1, 5, dt); b.beat += dt / 1.25; let hop = 0, tip = 0, flip = 0, flex = 0;
      if (b.move) { const m = b.move; m.t += dt / (m.kind === 'flip' ? 1.05 : .95); const f = Math.min(1, m.t), crouch = Math.sin(Math.min(1, f / .22) * Math.PI), air = clamp((f - .2) / .62, 0, 1), arc = 4 * air * (1 - air), land = f > .82 ? Math.sin((f - .82) / .18 * Math.PI) : 0; hop = arc * .72 - crouch * .05 - land * .05; tip = arc * (m.kind === 'jump' ? .30 : .08) - crouch * .16; flex = crouch * .34 + land * .22 + (m.kind === 'jump' ? arc * .15 : 0); if (m.kind === 'flip') flip = air * air * (3 - 2 * air) * Math.PI * 2; if (f >= 1) b.move = null; }
      const A = gait(b.beat), B = gait(b.beat + .5), D2 = b.road.material.uniforms, set = (o, q, z) => { o.position.set(q.x * w, -.70 + q.y * w + (z > 0 ? hop : 0) - .10 * b.a, z * w); o.rotation.set(z > 0 ? flip : 0, 0, q.pitch * w + (z > 0 ? tip : 0)); };
      set(b.o, A, .56); set(b.two, B, -.56); b.o.position.y += flip ? .45 * (1 - Math.cos(flip)) / 2 : 0; b.two.scale.setScalar(Math.max(.001, w)); b.two.visible = b.road.visible = w > .02; b.U[0].value = A.bend * w + flex; b.U[1].value = B.bend; D2.go.value = b.beat * 1.22 / .6; D2.on.value = w; D2.a.value.set(A.x, -.56, Math.min(1, A.y * 1.6)); D2.b.value.set(B.x, .56, Math.min(1, B.y * 1.6));
    } else {
      const lift = b.a; b.p.tab.rotation.x = Math.sin(Math.min(1, lift * 1.02) * Math.PI) * .75 + lift * .06; b.p.mouth.visible = lift > .45; b.kick = Math.max(0, b.kick - dt * 1.8); b.g.rotation.z += Math.sin(t * 46) * .02 * b.kick;
      if (life > 0) { life = Math.max(0, life - dt * 1.1); for (let i = 0; i < N; i++) { fv[i * 3 + 1] -= 5.2 * dt; for (let j = 0; j < 3; j++) fp[i * 3 + j] += fv[i * 3 + j] * dt; } fizz.geometry.attributes.position.needsUpdate = true; } fizz.material.opacity = Math.min(1, life * 2); fizz.visible = life > 0;
    }
  }
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, .001, .05), real = clamp((now - last) / 1000, .001, .3); last = now; if (!view) return; t += dt; if (came) came += real; /* they arrive in the same time on a slow phone */ px = damp(px, mx, 3, dt); py = damp(py, my, 3, dt);
    const drift = calm ? 0 : clamp((stage.getBoundingClientRect().top + H / 2 - innerHeight / 2) / innerHeight, -1, 1);
    for (const i of I) {
      const [x, y, k, tilt, deep] = (SPOT[i.id] || SPOT.can)[phone ? 1 : 0], front = i.id === cur, b = G[i.id]; if (came > .25 + i.n * .22) i.in = Math.min(1, i.in + real / (i.id === 'can' ? 1.25 : 1.05)); const e = i.in < 1 ? (ENTER[i.id] || ENTER.oud)(i.in) : [0, 0, 1, 0, 1];
      let X = x * W, Y = y * H, K = k, T = tilt, O = 1; if (front) { [X, Y] = spot; K = 1; T = 0; } else { if (cur) { X += (X - spot[0]) * (phone ? .22 : .5); Y += (Y - spot[1]) * .16; K *= .8; O = phone ? .14 : x > .55 ? .1 : .26; } if (!calm) { X += px * deep * W * -.018; Y += py * deep * H * -.022 + drift * deep * H * .10; if (i.over) K *= 1.06; } }
      const v = 5.2; if (!i.set || calm) Object.assign(i, { x: X, y: Y, k: K, r: T, o: O, set: true }); else { i.x = damp(i.x, X, v, dt); i.y = damp(i.y, Y, v, dt); i.k = damp(i.k, K, v, dt); i.r = damp(i.r, T, v, dt); i.o = damp(i.o, O, v, dt); }
      const sway = calm || front || i.id === 'sneaker' ? 0 : 1, bob = sway * Math.sin(t * .8 + i.n * 1.7) * S * .022, rock = sway * Math.sin(t * .55 + i.n * 2.3) * (b ? 1.5 : 4);
      i.el.style.transform = `translate3d(${(i.x + e[0] * W - S / 2).toFixed(2)}px,${(i.y + e[1] * H + bob - S / 2).toFixed(2)}px,0) rotate(${(i.r + e[3] + rock).toFixed(3)}deg) scale(${(i.k * e[2]).toFixed(4)})`; i.el.style.opacity = (i.o * e[4]).toFixed(3); i.el.style.zIndex = front ? 20 : 2 + Math.round(deep * 5);
      if (!b || !b.o || !i.seen) continue; if (b.id === 'watch') b.turns = i.in < 1 ? (1 - out3(i.in)) : 0;
      step(b, dt); const res = front ? 1 : clamp(k * 1.12, .4, 1), n = Math.round(S * BLEED * D * res); if (b.res !== n) { b.res = n; b.out.width = b.out.height = n; }
      const f = Math.tan(cam.fov * Math.PI / 360) * 2, o = b.open ? clamp(b.a, 0, 1) : 0, w = b.walk || 0, size = (j, base) => { const v = base + ((b.stroll?.[j] || 0) - base) * w; return v + (Math.max(v, b.open?.[j] || 0) - v) * o; }, need = Math.max(size(0, b.tall) / .86, size(1, b.wide) / .94);
      cam.position.set(0, 0, need * BLEED / f + .6); cam.updateProjectionMatrix(); R.setViewport(0, 0, n, n); R.render(b.s, cam); b.c.clearRect(0, 0, n, n); b.c.drawImage(cv, 0, cv.height - n, n, n, 0, 0, n, n);
    }
  }

  /* the hand: a tap brings one forward. In front, a drag turns it and another tap does its trick */
  for (const i of I) {
    const b = G[i.id]; let p = null, from = null, stamp = 0; const k = () => 5 / Math.min(S * .8, 620);
    on(i.el, 'pointerenter', (e) => { i.over = e.pointerType === 'mouse'; }); on(i.el, 'pointerleave', () => { i.over = false; });
    on(i.el, 'click', (e) => { if (i.id !== cur) { e.stopPropagation(); pick(i.id); } });
    on(i.el, 'keydown', (e) => { const go = e.key === 'Enter' || e.key === ' '; if (i.id !== cur) { if (go) { e.preventDefault(); pick(i.id); } return; } const d = { ArrowLeft: [-1.6, 0], ArrowRight: [1.6, 0], ArrowUp: [0, -1.6], ArrowDown: [0, 1.6] }[e.key]; if (!b) return; if (d) { e.preventDefault(); b.v = d; b.free = 5; } else if (go) { e.preventDefault(); b.free = 0; act[b.id](); } });
    if (!b) continue;
    on(i.el, 'pointerdown', (e) => { if (i.id !== cur || e.button || p) return; p = [e.pointerId, e.clientX, e.clientY]; from = [e.clientX, e.clientY]; try { i.el.setPointerCapture(e.pointerId); } catch {} b.held = true; b.v = [0, 0]; stamp = performance.now(); });
    on(i.el, 'pointermove', (e) => { if (!p || p[0] !== e.pointerId) return; const dx = (e.clientX - p[1]) * k(), dy = (e.clientY - p[2]) * k(), n = performance.now(), s = Math.max(4, n - stamp) / 1000; stamp = n; p = [e.pointerId, e.clientX, e.clientY]; roll(b, dx, dy); b.v = [b.v[0] * .6 + clamp(dx / s, -14, 14) * .4, b.v[1] * .6 + clamp(dy / s, -14, 14) * .4]; });
    const drop = (e) => { if (!p || p[0] !== e.pointerId) return; p = null; b.held = false; if (performance.now() - stamp > 90) b.v = [0, 0]; if (e.type === 'pointerup' && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) { b.free = 0; act[b.id](); } }; on(i.el, 'pointerup', drop); on(i.el, 'pointercancel', drop);
  }
  on(stage, 'click', (e) => { if (cur && !e.target.closest('[data-it],[data-info]')) pick(null); }); on(window, 'keydown', (e) => { if (e.key === 'Escape' && cur) pick(null); });
  on(stage, 'pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = stage.getBoundingClientRect(); mx = ((e.clientX - r.left) / W - .5) * 2; my = ((e.clientY - r.top) / H - .5) * 2; });
  on(window, 'scroll', () => { if (cur && phone && Math.abs(stage.getBoundingClientRect().top + spot[1] - innerHeight * .37) > innerHeight * .55) pick(null); }, { passive: true }); // scrolled past it: put it back
  on(cv, 'webglcontextlost', (e) => { e.preventDefault(); failed(); });
  const ro = new ResizeObserver(place); ro.observe(stage); place(); const io = new IntersectionObserver((L2) => { for (const e of L2) { if (e.target === stage) { view = e.isIntersecting; if (e.intersectionRatio > .12 && !came) came = .001; } else I.find((i) => i.el === e.target).seen = e.isIntersecting; } }, { threshold: [0, .15] }); io.observe(stage); items.forEach((e) => io.observe(e)); raf = requestAnimationFrame(frame);
  const end = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); off.forEach((f) => f()); if (R) { R.dispose(); R.forceContextLoss(); } }; end.act = act; end.pour = pour; end.lace = lace; end.pick = pick; end.G = G; end.I = I; return end;
}
