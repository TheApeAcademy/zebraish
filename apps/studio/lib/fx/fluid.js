// Real fluid simulation drawn over the page as a thin film of oil. Faster cursor, stronger film.
export function fluid(cv, big) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null; gl.getExtension('OES_texture_float_linear');
  const VS = '#version 300 es\nin vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }', H = '#version 300 es\nprecision highp float; in vec2 v; out vec4 o; uniform vec2 px; ';
  const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, H + f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const P = {
    splat: prog('uniform sampler2D a; uniform vec2 c; uniform vec3 f; uniform float r, asp; void main(){ vec2 d=v-c; d.x*=asp; o=vec4(texture(a,v).xyz+f*exp(-dot(d,d)/r),1.); }'),
    adv: prog('uniform sampler2D a,b; uniform float k; uniform vec2 s; void main(){ o=vec4(texture(a,v-s*texture(b,v).xy).xyz*k,1.); }'),
    div: prog('uniform sampler2D a; void main(){ float l=texture(a,v-vec2(px.x,0.)).x,r=texture(a,v+vec2(px.x,0.)).x,b=texture(a,v-vec2(0.,px.y)).y,t=texture(a,v+vec2(0.,px.y)).y; o=vec4(.5*(r-l+t-b),0.,0.,1.); }'),
    jac: prog('uniform sampler2D a,b; void main(){ o=vec4((texture(a,v-vec2(px.x,0.)).x+texture(a,v+vec2(px.x,0.)).x+texture(a,v-vec2(0.,px.y)).x+texture(a,v+vec2(0.,px.y)).x-texture(b,v).x)*.25,0.,0.,1.); }'),
    sub: prog('uniform sampler2D a,b; void main(){ vec2 g=.5*vec2(texture(b,v+vec2(px.x,0.)).x-texture(b,v-vec2(px.x,0.)).x,texture(b,v+vec2(0.,px.y)).x-texture(b,v-vec2(0.,px.y)).x); o=vec4(texture(a,v).xy-g,0.,1.); }'),
    show: prog(`uniform sampler2D a; vec2 T(vec2 q){ return (texture(a,q).xy*2.+texture(a,q+vec2(px.x,0.)).xy+texture(a,q-vec2(px.x,0.)).xy+texture(a,q+vec2(0.,px.y)).xy+texture(a,q-vec2(0.,px.y)).xy)/6.; }
      void main(){ vec2 k=px*2.; vec2 m=T(v); float h=m.x/(1.+m.x*.55), e=m.y; vec2 g=vec2(T(v+vec2(k.x,0.)).x-T(v-vec2(k.x,0.)).x,T(v+vec2(0.,k.y)).x-T(v-vec2(0.,k.y)).x)/(1.+m.x);
      float s=length(g); vec3 n=normalize(vec3(-g*4.5,1.)), l=normalize(vec3(-.5,.62,.6)); float sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),18.)*smoothstep(.015,.16,s), dk=smoothstep(.02,.34,s)*max(0.,dot(normalize(g+1e-5),vec2(-.6,.75))*.5+.5);
      float hot=smoothstep(.12,1.1,e), body=smoothstep(.05,.7,h); vec3 film=.55+.45*cos(6.283*(vec3(0.,.33,.67)+h*.62+(v.x+v.y)*.35)); vec3 c=mix(vec3(.05,.05,.06),film,hot*.85);
      float A=clamp(dk*(.22+.38*hot)+body*(.045+.26*hot),0.,.62), S=sp*(.55+.35*hot); o=vec4(c*A+vec3(S),clamp(A+S,0.,1.)); }`)
  };
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; }, two = (w, h) => ({ a: tex(w, h), b: tex(w, h), flip() { const c = this.a; this.a = this.b; this.b = c; } });
  let V, D, R, G, asp = 1, W = 0, HH = 0, live = 0;
  const run = (p, to, set) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height); set(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }, use = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(u, i); };
  const size = (w, h) => { if (w === W && h === HH) return; W = w; HH = h; asp = w / h; const s = Math.min(1, Math.sqrt((big ? 1.3e6 : 1.1e6) / (w * h))); cv.width = w * s; cv.height = h * s; const b = asp > 1 ? 110 : Math.min(110, Math.max(64, 420 * asp)), sw = Math.round(asp > 1 ? b * asp : b), sh = Math.round(asp > 1 ? b : b / asp), k = asp > 1 ? 4 : 3; if (V) [V.a, V.b, D.a, D.b, R.a, R.b, G].forEach((t) => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); V = two(sw, sh); R = two(sw, sh); G = tex(sw, sh); D = two(sw * k, sh * k); };
  return {
    push(x, y, dx, dy) { if (!V) return; const sp = Math.min(1, Math.hypot(dx, dy) / 95), c = [x / W, 1 - y / HH], rad = (.00030 + sp * .0016) * Math.min(1, 700 / HH) * (900 / HH > 1 ? 1 : 1); live = 260;
      run(P.splat, V.b, (u) => { use(u.a, 0, V.a); gl.uniform2fv(u.c, c); gl.uniform3f(u.f, dx * .55, -dy * .55, 0); gl.uniform1f(u.r, rad * 2.2); gl.uniform1f(u.asp, asp); }); V.flip();
      run(P.splat, D.b, (u) => { use(u.a, 0, D.a); gl.uniform2fv(u.c, c); gl.uniform3f(u.f, (.10 + sp * .34) * .8, sp * sp * .75, 0); gl.uniform1f(u.r, rad * 1.5); gl.uniform1f(u.asp, asp); }); D.flip(); },
    step(dt) { if (!V || live <= 0) { return false; } live--; const S = V.a, px = [1 / S.w, 1 / S.h], k = dt * 60;
      run(P.adv, V.b, (u) => { use(u.a, 0, V.a); use(u.b, 1, V.a); gl.uniform1f(u.k, .972); gl.uniform2f(u.s, px[0] * .55 * k, px[1] * .55 * k); }); V.flip();
      run(P.div, G, (u) => { use(u.a, 0, V.a); gl.uniform2fv(u.px, px); }); for (let i = 0; i < 14; i++) { run(P.jac, R.b, (u) => { use(u.a, 0, R.a); use(u.b, 1, G); gl.uniform2fv(u.px, px); }); R.flip(); }
      run(P.sub, V.b, (u) => { use(u.a, 0, V.a); use(u.b, 1, R.a); gl.uniform2fv(u.px, px); }); V.flip();
      run(P.adv, D.b, (u) => { use(u.a, 0, D.a); use(u.b, 1, V.a); gl.uniform1f(u.k, .974); gl.uniform2f(u.s, px[0] * .55 * k, px[1] * .55 * k); }); D.flip();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); run(P.show, null, (u) => { use(u.a, 0, D.a); gl.uniform2f(u.px, 1.5 / D.a.w, 1.5 / D.a.h); }); return true; }, size
  };
}
