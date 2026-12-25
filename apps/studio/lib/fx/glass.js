// A thick slab of clear glass over a picture: it bends what is behind it at its rounded edges, splits the light a little
// there, and carries reflections that slide as the page scrolls or the pointer moves. Drawn only when something changed.
const FRAG = `precision highp float; uniform vec2 size,img; uniform vec4 slab,hole; uniform vec2 light; uniform float px,drift; uniform sampler2D pic; varying vec2 v;
float box(vec2 p,vec4 b,float r){ vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5,q=abs(p-c)-h+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float glass(vec2 p){ return max(box(p,slab,46.*px),-box(p,hole,26.*px)); } // below 0 is inside the slab; the window for the town is cut out of it
vec3 back(vec2 p,float soft){ vec2 u=p/size; float a=size.x/size.y,b=img.x/img.y; u-=.5; if(a>b)u.y*=b/a; else u.x*=a/b; u=u*.86+.5; u.y=1.-u.y+drift*.05; return pow(texture2D(pic,u,soft).rgb,vec3(1.25)); }
/* the room it stands in: two tall windows and a lamp overhead */
float room(vec3 d){ vec2 q=d.xy/max(.25,d.z+.35)+light; float w=smoothstep(.30,.24,abs(q.x+.62))*smoothstep(1.5,1.2,abs(q.y)); w+=.7*smoothstep(.10,.06,abs(q.x-.02))*smoothstep(1.5,1.2,abs(q.y)); w+=1.2*smoothstep(.55,.9,d.y+light.y*.25); w+=.5*smoothstep(.6,.95,-d.y); return w; }
void main(){ vec2 p=v*size; p.y=size.y-p.y; float d=glass(p); vec3 c;
  if(d>0.){ float sh=smoothstep(60.*px,0.,d); c=back(p,1.)*.62*(1.-.5*sh); }
  else { float e=1.5*px; vec2 g=vec2(glass(p+vec2(e,0.))-glass(p-vec2(e,0.)),glass(p+vec2(0.,e))-glass(p-vec2(0.,e)))/(2.*e); float W=44.*px,t=clamp(-d/W,0.,1.),s=1.-t,slope=s*s*s*1.0+.55*s*s; vec3 n=normalize(vec3(g*slope*1.9,1.)); // a rolled edge, flat in the middle
    float bend=150.*px; vec2 o=-n.xy*bend; vec3 b; b.r=back(p+o*.88,0.).r; b.g=back(p+o,0.).g; b.b=back(p+o*1.14,0.).b; float lens=smoothstep(0.,1.,t); b=mix(b*.74,b*.38,lens); b=mix(b,mix(vec3(dot(b,vec3(.33))),b,.62)*vec3(.93,1.,.98),smoothstep(.9,.2,t));
    vec3 r=reflect(vec3((v-.5)*vec2(.5,.3),-1.),vec3(n.x,-n.y,n.z)); float f=.045+.95*pow(1.-n.z,2.2); float spec=room(r); c=b+spec*f*vec3(1.,1.,.98)*1.5;
    c+=.075*room(vec3((v-.5)*vec2(size.x/size.y,1.)*.9,.6))*(1.-.4*v.y); // the windows, faint, across the flat face
    float lip=smoothstep(2.6*px,.6*px,abs(-d-1.4*px)); c+=lip*(.28+.6*max(0.,dot(g,normalize(vec2(-.5+light.x,-1.))))); float inner=smoothstep(5.*px,0.,abs(-d-W*.80)); c+=inner*.05; }
  gl_FragColor=vec4(c,1.); }`;

export function mountGlass(section, slab, hole, src) {
  const cv = document.createElement('canvas'); cv.className = 'gcv'; cv.setAttribute('aria-hidden', 'true'); const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return () => {};
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || 'glass'); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(P, n), u = Object.fromEntries(['size', 'img', 'slab', 'hole', 'light', 'px', 'drift'].map((n) => [n, U(n)])), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dead = false, raf = 0, seen = false, ready = false, D = 1, last = 0, mx = 0, my = 0, lx = 0, ly = 0, key = '';
  const im = new Image(); im.onload = () => { if (dead) return; const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(im, 0, 0, n, n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.uniform2f(u.img, im.naturalWidth, im.naturalHeight); ready = true; section.prepend(cv); section.dataset.gl = '1'; }; im.src = src;
  const rect = (e, o) => { const r = e.getBoundingClientRect(); return [(r.left - o.left) * D, (r.top - o.top) * D, (r.right - o.left) * D, (r.bottom - o.top) * D]; };
  const frame = (now) => { if (dead) return; raf = requestAnimationFrame(frame); if (!seen || !ready) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000), k = 1 - Math.exp(-5 * dt); last = now; const o = section.getBoundingClientRect(), p = calm ? 0 : Math.max(-1, Math.min(1, (o.top + o.height / 2 - innerHeight / 2) / innerHeight)); lx += (mx * .35 + p * .9 - lx) * k; ly += (my * .3 + p * .35 - ly) * k;
    D = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 2 : 1.5); const w = Math.round(o.width * D), h = Math.round(o.height * D), S = rect(slab, o), H = rect(hole, o), id = [w, h, ...S, ...H, lx.toFixed(4), ly.toFixed(4)].map((q) => +(+q).toFixed(4)).join(); if (id === key) return; key = id;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(u.size, w, h); gl.uniform4f(u.slab, ...S); gl.uniform4f(u.hole, ...H); gl.uniform2f(u.light, lx, ly); gl.uniform1f(u.px, D * (innerWidth < 760 ? .72 : 1)); gl.uniform1f(u.drift, ly); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const move = (e) => { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; } }; if (!calm) addEventListener('pointermove', move, { passive: true });
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: '100px' }); io.observe(section); raf = requestAnimationFrame(frame);
  return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); delete section.dataset.gl; };
}
