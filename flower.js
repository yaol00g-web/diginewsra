/* گل سه‌بعدی مقایسه‌گر: گلبرگ‌های پیچ‌خورده که تماماً روی کارت گرافیک ساخته می‌شوند.
   بدون کتابخانه و بدون فایل ویدیویی. اگر WebGL2 نباشد null برمی‌گرداند. */
window.DGNFlower = function () {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const small = Math.min(screen.width, screen.height) < 700;
  const N = small ? 34 : 46, GU = small ? 34 : 46, GV = small ? 26 : 34;
  const VS = `#version 300 es
precision highp float;
uniform float T,ASP,SCL; uniform vec3 ROT; uniform vec2 OFF; uniform float OPEN,LOOSE;
out vec3 vN; out vec3 vP; out vec2 vUV; out float vH; out float vPh;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 petal(float u,float v,float i){
  float a=i*2.39996+h(i)*.5, k=i/${N}.0;
  float ph=h(i+3.)*6.283, t=mix(-.75,1.18,k)+(h(i+7.)-.5)*.5;
  t*=OPEN;
  vec3 R=vec3(cos(a),sin(a),0.), S=vec3(-sin(a),cos(a),0.), Z=vec3(0.,0.,1.);
  float L=mix(.95,.56,k)*(.82+.4*h(i+11.)), W=(.40+.24*h(i+13.))*mix(1.12,.8,k);
  float b=t+v*v*(h(i+17.)-.35)*1.5+.06*sin(T*.7+ph);
  vec3 D=cos(b)*R+sin(b)*Z, Nn=cos(b)*Z-sin(b)*R;
  float w=W*(.34+.9*smoothstep(0.,.75,v));
  float am=.17*(.7+.6*h(i+19.));
  float r=am*pow(v,1.2)*sin(3.4*u+ph+T*.35)
        +.62*am*pow(v,1.8)*sin(7.7*u+ph*2.+3.*v-T*.42)
        +.34*am*pow(v,3.)*sin(16.*u+ph*3.+5.*v+T*.5)
        +.14*am*pow(v,4.)*sin(31.*u+ph*5.);
  float sx=.06*v*sin(9.*v+ph+u*4.);
  vec3 B=R*(.30-.10*k)+Z*(k*.26-.12);
  return B+D*L*v+S*(u*w+sx)+Nn*r+D*(.05*v*sin(11.*u+ph));
}
mat3 rot(vec3 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y),e=cos(r.z),f=sin(r.z);
  return mat3(1.,0.,0.,0.,a,b,0.,-b,a)*mat3(c,0.,-d,0.,1.,0.,d,0.,c)*mat3(e,f,0.,-f,e,0.,0.,0.,1.);}
layout(location=0) in vec2 uv;
void main(){
  float i=float(gl_InstanceID), e=.012; vec2 q=uv;
  vec3 p=petal(q.x,q.y,i), pu=petal(q.x+e,q.y,i), pv=petal(q.x,q.y+e,i);
  mat3 M=rot(ROT);
  vN=M*normalize(cross(pu-p,pv-p)); vP=M*p; vUV=q; vH=h(i+23.); vPh=h(i+3.)*6.283;
  /* گلبرگ‌های رها: دور گل شناورند و آرام می‌چرخند */
  if(i>=${N}.0){ float s=h(i+31.),a=T*(.10+.10*s)+s*6.283,rr=1.18+.42*h(i+37.),k=.13+.10*h(i+41.),w=T*(.5+s)+s*9.;
    vec3 ax=normalize(vec3(h(i+43.)-.5,h(i+47.)-.5,.6)); vec3 l=(p-petal(0.,.5,i))*k; float cw=cos(w),sw=sin(w);
    l=l*cw+cross(ax,l)*sw+ax*dot(ax,l)*(1.-cw); vec3 nn=normalize(cross(pu-p,pv-p)); nn=nn*cw+cross(ax,nn)*sw+ax*dot(ax,nn)*(1.-cw);
    vP=l+vec3(cos(a)*rr,sin(a*1.3+s*4.)*.95,.35+sin(a)*.55)*LOOSE; vN=nn; }
  vec3 c=vP*SCL; float z=3.4-c.z;
  gl_Position=vec4((c.x*2.5/z+OFF.x)/ASP*1., c.y*2.5/z+OFF.y, (c.z*-.2), 1.);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vN,vP; in vec2 vUV; in float vH,vPh; out vec4 o;
uniform vec3 C1,C2,C3,CK,CR; uniform float FADE;
void main(){
  float u=vUV.x,v=vUV.y;
  float ed=.90+.05*sin(6.*u+vPh)+.035*sin(17.*u+vPh*3.)+.022*sin(41.*u+vPh*5.)+.012*sin(83.*u);
  ed*=sqrt(max(0.,1.-.75*pow(abs(u),5.)));
  float d=ed-v; if(d<0.) discard;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; if(n.z<0.) n=-n;
  float y=clamp(vP.y*.62+.5+(vH-.5)*.42+vP.x*.10,0.,1.);
  vec3 base=mix(C3,C2,smoothstep(.02,.48,y)); base=mix(base,C1,smoothstep(.46,.92,y));
  vec3 K=normalize(vec3(.35,.85,.62)), F=normalize(vec3(-.55,-.5,.6)), H=normalize(K+vec3(0.,0.,1.));
  float kd=max(0.,dot(n,K)), fd=max(0.,dot(n,F)), tr=pow(max(0.,dot(-n,K)*.5+.5),2.2);
  float vein=.94+.06*sin(u*70.+8.*v+vPh);
  float ao=mix(.10,1.,smoothstep(0.,.72,v))*mix(.42,1.,smoothstep(-.75,.55,vP.z));
  float sp=pow(max(0.,dot(n,H)),34.);
  float fr=pow(1.-abs(n.z),2.6);
  vec3 c=base*vein*(.13+1.05*kd*CK+.42*fd*vec3(.55,.62,1.25)+.30*tr*C1);
  c+=sp*.42*CK*smoothstep(.2,.8,y+.2)+fr*.34*mix(CR,C1,y)*v;
  c+=smoothstep(.05,0.,d)*.20*mix(C2,vec3(1.),y)*(.35+kd);
  /* درخشش صدفی که با چرخش رنگ عوض می‌کند، و نور لبه */
  vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+n.x*.55+n.y*.35+v*.4+vH));
  c+=ir*fr*.20*smoothstep(.25,1.,v)*(.3+kd); c+=pow(fr,1.6)*.30*vec3(1.,.82,1.)*kd;
  c*=ao; c=c/(1.+c*.20); c=pow(c,vec3(.86));
  float a=smoothstep(0.,.012,d)*FADE; o=vec4(c*a,a);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const pts = [], ix = [];
  for (let j = 0; j <= GV; j++) for (let i = 0; i <= GU; i++) pts.push(i / GU * 2 - 1, j / GV);
  for (let j = 0; j < GV; j++) for (let i = 0; i < GU; i++) { const a = j * (GU + 1) + i, b = a + GU + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  /* توری نصف‌شده برای دستگاه کند */
  const full = ix.length; for (let j = 0; j < GV; j += 2) for (let i = 0; i < GU; i += 2) { const a = j * (GU + 1) + i, b = a + 2 * (GU + 1); ix.push(a, b, a + 2, a + 2, b, b + 2); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const U = {}; ['T', 'ASP', 'SCL', 'ROT', 'OFF', 'OPEN', 'LOOSE', 'C1', 'C2', 'C3', 'CK', 'CR', 'FADE'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const PAL = {
    violet: [[1, .36, .95], [.52, .16, .92], [.07, .11, .86], [1.25, 1, 1.2], [1, .32, .22]],
    ember: [[1, .60, .10], [1, .27, .03], [.30, .05, .55], [1.3, 1.08, .8], [.9, .1, .5]],
    ocean: [[.35, .85, 1], [.16, .32, 1], [.30, .06, .72], [1.05, 1.15, 1.25], [1, .2, .6]],
    rose: [[1, .50, .62], [.95, .12, .42], [.32, .05, .62], [1.25, 1.05, 1.05], [.4, .2, 1]],
    lime: [[.72, 1, .62], [.10, .72, .62], [.12, .10, .72], [1.15, 1.2, 1], [.9, .2, .9]]
  };
  let cur = PAL.violet.map(c => c.slice()), tgt = PAL.violet;
  const pose = { rx: -.35, ry: .1, rz: 0, s: 1, x: 0, y: 0, open: 1, fade: 1, loose: 1 }, to = Object.assign({}, pose);
  let mx = 0, my = 0, smx = 0, smy = 0, box = null, raf = 0, last = 0, t0 = performance.now(), W = 0, H = 0, seen = true, res = 1, slow = 0, turn = 0, vel = 0, dragX = null;
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches, half = false, clock = 2;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (dragX != null) { const d = e.clientX - dragX; dragX = e.clientX; turn += d * .006; vel = d * .3; } }, { passive: true });
  cv.addEventListener('pointerdown', e => dragX = e.clientX); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => dragX = null));
  const ro = new ResizeObserver(() => { if (box) { W = box.clientWidth; H = box.clientHeight; kick(); } }), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; kick(); });
  function draw(now) {
    raf = 0; if (!box || !box.isConnected || document.hidden || !seen || !W) return;
    /* دستگاه کند: کیفیت خودکار کم می‌شود تا حرکت روان بماند */
    const gap = now - last; if (gap < 1500) { slow = Math.max(0, slow + (gap > 60 ? 4 : gap > 24 ? 1 : -.5)); if (slow > 24) { slow = 0; if (res > .56) { res = Math.max(.55, res * (gap > 60 ? .6 : .85)); half = res < .75; } else if (gap > 60) still = true; } }
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75) * res;
    const w = Math.max(2, Math.round(W * dpr)), h = Math.max(2, Math.round(H * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const e = 1 - Math.exp(-dt * 3.2); for (const k in pose) pose[k] += (to[k] - pose[k]) * e;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) cur[i][j] += (tgt[i][j] - cur[i][j]) * e;
    smx += (mx - smx) * e; smy += (my - smy) * e; vel *= Math.exp(-dt * 1.6); if (dragX == null) turn += (vel + (still ? 0 : .05)) * dt;
    if (!still) clock = (now - t0) / 1000; const T = clock;
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.T, T); gl.uniform1f(U.ASP, w / h); gl.uniform1f(U.SCL, pose.s); gl.uniform1f(U.OPEN, pose.open + (still ? 0 : .035 * Math.sin(T * .6))); gl.uniform1f(U.LOOSE, pose.loose); gl.uniform1f(U.FADE, pose.fade);
    gl.uniform3f(U.ROT, pose.rx + smy * .35 + .05 * Math.sin(T * .4), pose.ry + smx * .5 + .09 * Math.sin(T * .31), pose.rz + turn + .05 * Math.sin(T * .23));
    gl.uniform2f(U.OFF, pose.x, pose.y);
    [U.C1, U.C2, U.C3, U.CK, U.CR].forEach((l, i) => gl.uniform3fv(l, cur[i]));
    gl.drawElementsInstanced(gl.TRIANGLES, half ? ix.length - full : full, gl.UNSIGNED_SHORT, half ? full * 2 : 0, N + (small ? 7 : 11));
    if (!still || Math.abs(to.s - pose.s) > .002 || Math.abs(to.ry - pose.ry) > .002) raf = requestAnimationFrame(draw);
  }
  function kick() { if (!raf && box) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  document.addEventListener('visibilitychange', kick); 
  return {
    el: cv,
    mount(el, p, name, jump) { if (box !== el) { if (box) { ro.unobserve(box); io.unobserve(box); } box = el; seen = true; el.prepend(cv); W = el.clientWidth; H = el.clientHeight; ro.observe(el); io.observe(el); } if (p) { Object.assign(to, p); if (jump) Object.assign(pose, to); } if (name && PAL[name]) { tgt = PAL[name]; if (jump) cur = tgt.map(c => c.slice()); } kick(); },
    /* شکفتن: گلبرگ‌ها جمع و دوباره باز می‌شوند */
    bloom(v) { pose.open = v == null ? .15 : v; pose.loose = .5; vel += 1.3; kick(); },
    stop() { if (box) { ro.unobserve(box); io.unobserve(box); } box = null; }
  };
};
