// Clear glass over whatever is really behind it, moving or not. In Chromium the card's rolled edge bends the live page
// (an SVG displacement map used as a backdrop filter); other browsers keep the plain pane drawn in site.css.
const NS = 'http://www.w3.org/2000/svg';
const make = (name, attrs, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

// Red and green say how far to look sideways and down; blue says how flat the glass is there (1 in the middle).
function lens(w, h, radius, edge) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  const cx = w / 2, cy = h / 2;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + .5 - cx, py = y + .5 - cy, qx = Math.abs(px) - cx + radius, qy = Math.abs(py) - cy + radius, ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay);
    const depth = radius - l - Math.min(Math.max(qx, qy), 0), t = Math.min(1, Math.max(0, depth / edge)), s = 1 - t;
    let nx = 0, ny = 0; if (l > 0) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1;
    const m = s * s * (3 - 2 * s) * s; // steep at the rim, flat inside
    d[i] = 128 - Math.sign(px) * nx * m * 127; d[i + 1] = 128 - Math.sign(py) * ny * m * 127; d[i + 2] = 255 * t * t; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
}

export function mountGlass(card) {
  const chromium = /Chrome\/\d/.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'blur(1px)');
  if (!chromium) return () => {};
  const id = 'glass-' + Math.random().toString(36).slice(2, 8), svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
  let key = '';
  const draw = () => {
    const w = card.offsetWidth, h = card.offsetHeight; if (!w || !h || key === w + 'x' + h) return; key = w + 'x' + h;
    const all = { x: 0, y: 0, width: w, height: h };
    svg.replaceChildren(); const f = make('filter', { id, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', ...all }, svg);
    make('feImage', { href: lens(w, h, parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0, 38), preserveAspectRatio: 'none', result: 'map', ...all }, f);
    make('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 110, xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }, f);
    make('feGaussianBlur', { in: 'bent', stdDeviation: 7, result: 'soft' }, f);
    make('feColorMatrix', { in: 'map', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', result: 'flat' }, f);
    make('feComposite', { in: 'soft', in2: 'flat', operator: 'in', result: 'middle' }, f);
    const m = make('feMerge', {}, f); make('feMergeNode', { in: 'bent' }, m); make('feMergeNode', { in: 'middle' }, m);
    card.style.setProperty('--bend', `url(#${id})`); card.dataset.gl = '1';
  };
  document.body.append(svg); const ro = new ResizeObserver(draw); ro.observe(card);
  return () => { ro.disconnect(); svg.remove(); card.style.removeProperty('--bend'); delete card.dataset.gl; };
}
