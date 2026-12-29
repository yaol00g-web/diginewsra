/* لوگوی سه‌بعدی و شیشه‌ای DIGINEWSRA (WebGL2 خالص، بدون کتابخانه). شکل حروف از فونت آزاد Estedad گرفته شده است.
   دو چیدمان دارد: مکعب شیشه‌ای با نام سایت روی هر چهار رو، و تیر چهارگوشی که نام کامل در یک خط روی هر چهار ضلعش است. */
window.DGNLogo = function () {
  'use strict';
  const GLYPH = {"D":{"w":582,"h":661,"r":[[0,661,0,0,248,0,274,1,322,5,365,14,404,28,438,45,469,66,495,89,507,102,528,130,545,160,559,192,569,225,576,260,581,295,582,331,581,367,576,402,569,437,559,470,545,502,518,546,495,573,482,585,469,597,438,617,404,634,385,641,344,653,298,659,274,661],[248,137,176,137,176,523,278,522,315,513,336,503,354,490,375,463,386,440,397,399,402,349,402,312,399,278,390,234,375,198,354,171,326,152,291,141]],"i":[[20,641,20,20,248,20,272,21,319,25,360,33,396,46,428,62,456,82,481,104,491,115,511,141,527,169,540,199,550,230,557,263,561,296,562,331,561,365,557,399,550,432,540,463,527,493,502,535,481,559,469,570,457,581,428,600,396,616,379,622,340,633,296,639,273,641],[249,117,156,117,156,544,280,542,322,532,347,520,368,504,393,474,405,447,417,403,422,350,422,311,419,275,410,228,393,188,368,156,335,134,295,121]],"t":[1,34,35,33,34,1,33,1,2,33,2,3,33,3,4,33,4,5,33,5,6,33,6,7,33,7,8,33,8,9,33,9,10,10,11,12,10,12,13,10,13,14,10,14,15,10,15,16,10,16,17,10,17,18,10,18,19,10,19,20,10,20,21,10,21,22,10,22,23,10,23,24,10,24,25,10,25,26,10,26,27,10,27,28,10,28,29,29,30,31,29,31,32,29,32,0,0,1,35,0,35,36,0,36,37,50,33,10,29,0,37,29,37,38,29,38,39,29,39,40,29,40,41,29,41,42,49,50,10,10,29,42,10,42,43,10,43,44,10,44,45,10,45,46,10,46,47,10,47,48,10,48,49]},"I":{"w":176,"h":661,"r":[[0,0,176,0,176,661,0,661]],"i":[[20,20,156,20,156,641,20,641]],"t":[2,3,0,2,0,1]},"G":{"w":622,"h":671,"r":[[467,436,607,493,588,536,562,574,547,591,511,622,490,635,468,646,443,655,417,662,358,670,301,671,255,666,214,658,176,644,127,617,99,595,64,556,45,527,30,496,18,463,9,428,3,392,0,355,0,317,3,280,9,243,18,208,30,175,46,144,65,114,87,88,113,64,143,44,177,27,195,20,234,9,256,5,326,0,383,2,418,6,479,18,520,33,544,46,568,60,601,87,622,107,622,379,303,379,303,253,446,253,446,163,420,151,387,142,353,139,310,143,272,154,255,162,226,185,214,199,203,216,195,235,188,256,181,307,180,355,186,407,194,436,205,461,226,491,243,507,271,523,303,532,337,533,373,526,407,510,427,494,437,485,453,463]],"i":[[476,461,580,504,570,526,546,561,533,577,499,606,480,617,460,628,437,636,413,643,356,650,302,651,258,647,219,638,185,626,138,600,113,581,80,544,63,518,48,488,37,457,28,424,23,389,20,354,20,317,23,282,29,248,37,214,49,183,63,153,81,126,102,101,126,80,153,61,185,45,201,39,239,28,258,25,326,20,382,22,415,25,473,38,512,52,535,63,556,77,588,102,602,115,602,359,323,359,323,273,466,273,466,150,427,132,390,123,353,119,306,123,264,135,244,145,212,170,197,187,186,206,176,228,169,252,161,305,160,356,166,411,175,443,188,471,211,505,231,523,264,542,300,552,339,553,379,545,417,527,441,509,452,498,470,473]],"t":[77,0,1,77,1,2,77,2,3,77,3,4,77,4,5,77,5,6,77,6,7,77,7,8,77,8,9,77,9,10,10,11,12,10,12,13,10,13,14,10,14,15,10,15,16,10,16,17,10,17,18,10,18,19,10,19,20,10,20,21,10,21,22,10,22,23,10,23,24,24,25,26,24,26,27,24,27,28,24,28,29,24,29,30,24,30,31,24,31,32,24,32,33,24,33,34,24,34,35,24,35,36,24,36,37,24,37,38,24,38,39,39,40,41,39,41,42,39,42,43,39,43,44,39,44,45,39,45,46,47,48,49,47,49,50,47,50,51,76,77,10,46,47,51,46,51,52,46,52,53,46,53,54,75,76,10,39,46,54,39,54,55,39,55,56,39,56,57,39,57,58,74,75,10,24,39,58,24,58,59,24,59,60,24,60,61,24,61,62,24,62,63,24,63,64,24,64,65,24,65,66,24,66,67,24,67,68,73,74,10,10,24,68,10,68,69,10,69,70,10,70,71,10,71,72,10,72,73]},"N":{"w":591,"h":661,"r":[[0,0,176,0,176,378,180,378,428,0,591,0,591,661,415,661,415,282,411,282,163,661,0,661]],"i":[[20,20,156,20,156,398,191,398,439,20,571,20,571,641,435,641,435,262,400,262,152,641,20,641]],"t":[10,11,0,10,0,1,10,1,2,10,2,3,10,3,4,4,5,6,4,6,7,4,7,8,4,8,9,4,9,10]},"E":{"w":447,"h":661,"r":[[0,0,447,0,447,137,176,137,176,268,421,268,421,394,176,394,176,523,447,523,447,661,0,661]],"i":[[20,20,427,20,427,117,156,117,156,288,401,288,401,374,156,374,156,543,427,543,427,641,20,641]],"t":[0,1,2,0,2,3,0,3,4,4,5,6,4,6,7,8,9,10,8,10,11,8,11,0,0,4,7,0,7,8]},"W":{"w":934,"h":661,"r":[[180,0,349,0,465,418,469,418,583,0,752,0,934,661,747,661,660,246,656,246,545,661,390,661,278,246,273,246,186,661,0,661]],"i":[[196,20,334,20,450,438,485,438,598,20,737,20,907,641,763,641,676,226,640,226,529,641,405,641,293,226,257,226,170,641,26,641]],"t":[14,15,0,0,1,2,3,4,5,5,6,7,5,7,8,5,8,9,9,10,11,13,14,0,3,5,9,3,9,11,12,13,0,12,0,2,2,3,11,2,11,12]},"S":{"w":548,"h":679,"r":[[272,0,307,1,341,4,372,10,401,18,427,28,452,40,474,54,494,71,511,89,524,109,535,131,542,154,547,179,548,206,544,246,532,280,520,299,492,326,454,350,405,372,282,415,237,433,215,446,203,460,199,471,198,484,202,500,208,510,217,519,230,526,245,530,263,532,298,530,316,524,331,515,342,505,350,493,354,479,355,469,532,469,531,487,526,521,516,553,501,582,492,595,470,618,444,638,430,647,397,661,361,672,299,679,234,678,176,667,125,648,110,640,83,621,71,610,50,586,42,572,28,543,24,527,19,493,20,447,25,422,40,389,56,369,76,351,115,325,166,300,208,284,308,250,342,235,358,223,366,209,368,191,360,174,344,161,321,152,292,148,254,149,225,156,212,162,197,172,186,185,181,195,176,218,0,218,3,180,6,162,16,130,23,114,42,87,52,74,78,52,108,34,124,26,161,13,181,8,224,2]],"i":[[272,20,306,21,338,24,367,30,395,37,419,46,442,57,462,70,480,85,495,101,507,119,516,138,523,159,527,182,528,206,525,241,514,271,504,286,480,310,445,332,398,354,275,396,228,415,202,431,186,449,179,467,178,486,183,507,192,523,206,535,222,544,241,550,263,552,302,549,324,542,342,532,357,518,368,501,374,483,374,489,511,489,511,485,507,517,498,545,484,571,477,582,457,603,433,622,421,629,390,642,357,652,298,659,236,658,182,648,134,630,121,623,96,605,86,596,67,574,59,562,47,536,43,523,39,492,40,450,44,429,58,400,70,383,88,366,125,342,174,319,215,303,316,269,353,252,373,236,386,216,388,188,377,162,355,143,326,132,293,128,252,129,218,137,203,144,184,157,169,173,161,188,160,198,21,198,22,182,25,167,35,137,41,124,58,99,67,88,90,68,117,51,132,44,167,32,185,28,226,22]],"t":[98,99,0,98,0,1,98,1,2,98,2,3,98,3,4,98,4,5,98,5,6,98,6,7,98,7,8,98,8,9,98,9,10,98,10,11,98,11,12,98,12,13,98,13,14,98,14,15,15,16,17,15,17,18,15,18,19,15,19,20,15,20,21,15,21,22,37,38,39,37,39,40,41,42,43,41,43,44,41,44,45,41,45,46,41,46,47,41,47,48,41,48,49,41,49,50,41,50,51,41,51,52,41,52,53,41,53,54,41,54,55,55,56,57,55,57,58,55,58,59,55,59,60,55,60,61,55,61,62,55,62,63,55,63,64,55,64,65,55,65,66,55,66,67,55,67,68,55,68,69,55,69,70,85,86,87,85,87,88,85,88,89,85,89,90,85,90,91,85,91,92,85,92,93,85,93,94,85,94,95,85,95,96,85,96,97,85,97,98,36,37,40,84,85,98,35,36,40,83,84,98,34,35,40,82,83,98,33,34,40,81,82,98,80,81,98,79,80,98,78,79,98,77,78,98,77,98,15,76,77,15,75,76,15,74,75,15,73,74,15,73,15,22,73,22,23,72,73,23,72,23,24,71,72,24,70,71,24,70,24,25,55,70,25,55,25,26,55,26,27,55,27,28,55,28,29,55,29,30,55,30,31,55,31,32,55,32,33,55,33,40]},"R":{"w":590,"h":661,"r":[[282,230,400,0,590,0,444,255,460,262,489,280,513,302,532,327,546,356,552,372,556,389,560,426,560,466,559,485,556,502,546,535,532,565,512,590,501,601,475,621,444,637,427,643,390,653,348,659,301,661,0,661,0,0,176,0,176,230],[297,368,176,368,176,523,297,523,320,522,344,514,354,508,366,497,376,478,381,454,379,427,372,404,358,387,344,378,319,370]],"i":[[294,250,412,20,562,16,416,264,451,280,477,296,498,315,515,338,528,364,532,378,536,393,540,427,540,465,539,482,536,498,527,528,514,554,497,577,488,586,464,604,436,619,421,624,386,634,346,639,300,641,20,641,20,20,156,20,156,250],[298,348,156,348,156,543,298,543,323,541,352,533,366,524,382,509,395,484,401,455,399,423,389,395,372,372,352,359,323,350]],"t":[26,30,31,26,27,28,0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,16,17,18,16,18,19,16,19,20,16,20,21,16,21,22,16,22,23,16,23,24,16,24,25,25,26,31,25,31,32,25,32,33,25,33,34,30,26,28,30,28,0,16,25,34,16,34,35,16,35,36,16,36,37,16,37,38,16,38,39,16,39,40,29,30,0,0,16,40,0,40,41,0,41,42,0,42,43,0,43,29]},"A":{"w":707,"h":661,"r":[[257,661,0,0,193,0,241,143,468,143,515,0,707,0,452,661],[424,267,285,267,352,470,357,470]],"i":[[271,641,29,20,178,20,227,163,483,163,529,20,678,20,438,641],[451,247,257,247,338,490,372,490]],"t":[1,9,10,1,2,3,4,5,6,4,6,7,0,1,10,0,10,11,9,1,3,9,3,4,7,0,11,7,11,8,8,9,4,8,4,7]}};
  const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'DIGINEWSRA');
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl2');
  const VS = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec2 q; layout(location=2) in vec3 n;
uniform mat3 R,L; uniform vec3 C,HB; uniform vec2 S; uniform float D,SC,F,CORE,RAD; uniform vec2 ASP,OFF;
out vec3 vn,vp,vl;
void main(){ vec3 a=vec3(p*S, q.x*(D*.5-q.y*S.y*20.)); vl=vec3(p,q.x);
  vec3 w=R*(L*a+C)*SC; vn=R*(L*vec3(n.xy,n.z)); if(CORE>.5){ w=R*(vec3(p,q.x)*HB+n*RAD)*SC; vn=R*n; } vp=w; float z=F-w.z;
  gl_Position=vec4((w.xy*F+OFF*z)*ASP, (z-F)*.55*z/F, z); }`;
  const FS = `#version 300 es
precision highp float; in vec3 vn,vp,vl; out vec4 o; uniform float F,CORE,BK,FADE;
/* استودیوی نور بی‌رنگ: دو پنل نرم، نوار باریک و زمین تیره */
float box(vec2 d, vec2 c, vec2 s, float e){ vec2 k=smoothstep(s+e,s-e,abs(d-c)); return k.x*k.y; }
float env(vec3 d){ float a=atan(d.x,d.z), h=d.y; float v=.10+.20*smoothstep(-.7,.9,h);
  v+=1.25*box(vec2(a,h),vec2(-.95,.38),vec2(.42,.42),.16);
  v+=.85*box(vec2(a,h),vec2(1.25,.12),vec2(.20,.75),.12);
  v+=.55*box(vec2(a,h),vec2(2.7,.3),vec2(.5,.3),.2);
  v+=1.5*smoothstep(.80,.97,h); v+=.35*box(vec2(a,h),vec2(.15,-.55),vec2(.7,.07),.06); return v; }
void main(){
  vec3 N=normalize(vn), V=normalize(vec3(0,0,F)-vp); if(BK>.5) N=-N; float nv=clamp(dot(N,V),0.,1.);
  float fr=.05+.95*pow(1.-nv,3.4), r=env(reflect(-V,N)); vec3 t=refract(-V,N,.68);
  float hl=pow(max(dot(N,normalize(V+normalize(vec3(-.5,.9,.8)))),0.),60.);
  if(CORE>.5){ /* بدنه‌ی شیشه‌ای شفاف */
    float e=pow(1.-nv,2.2), c=BK>.5 ? .05+.30*e+.10*env(t) : r*(.16+.75*fr)+.05+.22*e+hl*.5;
    float a=BK>.5 ? .10+.18*e : .30+.45*e+.25*c; o=vec4(vec3(min(c*.85,a)),a)*FADE; return; }
  /* حروف: کریستال نقره‌ای بی‌رنگ */
  float g=.6*env(t)+.4*env(normalize(t+vec3(.12,.05,0.)));
  float r2=env(reflect(-normalize(vec3(-vp.x*1.5,-vp.y*1.9+.3,3.2)),N));
  float c=BK>.5 ? .3+g*.3 : .60+.30*r*(.4+.6*fr)+.42*(r2-.2)+.16*g+.14*N.y+hl*.8; c=c/(1.+max(c-.55,0.)*.35);
  float a=BK>.5 ? .4 : clamp(.84+.16*c,0.,1.); o=vec4(vec3(min(c,1.)*a),a)*FADE; }`;
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); });
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'link'); gl.useProgram(pr);
  const U = {}; ['R', 'L', 'C', 'S', 'D', 'SC', 'F', 'ASP', 'OFF', 'CORE', 'HB', 'RAD', 'BK', 'FADE'].forEach(k => U[k] = gl.getUniformLocation(pr, k));

  /* ساخت مش: رو، پخِ گرد، دیواره، پشت */
  const buf = [], range = {}; const V = (x, y, zs, bv, nx, ny, nz) => buf.push(x, y, zs, bv, nx, ny, nz);
  for (const ch in GLYPH) {
    const g = GLYPH[ch], st = buf.length / 7, cx = g.w / 2, cy = g.h / 2, I = g.i.flat();
    for (const s of [1, -1]) for (let k = 0; k < g.t.length; k += 3) (s > 0 ? [0, 1, 2] : [0, 2, 1]).forEach(j => { const q = g.t[k + j]; V(I[q * 2] - cx, I[q * 2 + 1] - cy, s, 0, 0, 0, s); });
    g.r.forEach((r, ri) => {
      const m = r.length / 2, ins = g.i[ri], en = [];
      for (let k = 0; k < m; k++) { const j = (k + 1) % m, dx = r[j * 2] - r[k * 2], dy = r[j * 2 + 1] - r[k * 2 + 1], l = Math.hypot(dx, dy) || 1; en.push([dy / l, -dx / l]); }
      const nrm = (k, e) => { const a = en[(k - 1 + m) % m], b = en[k], d = a[0] * b[0] + a[1] * b[1]; if (d < .8) return en[e]; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
      for (let k = 0; k < m; k++) {
        const j = (k + 1) % m, a = nrm(k, k), b = nrm(j, k), P = i => [r[i * 2] - cx, r[i * 2 + 1] - cy], Q = i => [ins[i * 2] - cx, ins[i * 2 + 1] - cy];
        const quad = (A, B, C, D) => { V(...A); V(...B); V(...C); V(...A); V(...C); V(...D); };
        quad([...P(k), -1, 1, ...a, 0], [...P(j), -1, 1, ...b, 0], [...P(j), 1, 1, ...b, 0], [...P(k), 1, 1, ...a, 0]);
        const h = .35, z = .94;
        quad([...P(k), 1, 1, ...a, 0], [...P(j), 1, 1, ...b, 0], [...Q(j), 1, 0, b[0] * h, b[1] * h, z], [...Q(k), 1, 0, a[0] * h, a[1] * h, z]);
        quad([...Q(k), -1, 0, a[0] * h, a[1] * h, -z], [...Q(j), -1, 0, b[0] * h, b[1] * h, -z], [...P(j), -1, 1, ...b, 0], [...P(k), -1, 1, ...a, 0]);
      }
    });
    range[ch] = [st, buf.length / 7 - st];
  }
  const cs = buf.length / 7;            // مکعب لبه‌گرد
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
    const st = [-1, -.72, -.38, -.15, 0], ct = [...st.map(t => [-1, t]), ...st.slice().reverse().map(t => [1, -t])], pt = (u, v) => {
      const n = [0, 0, 0], c = [0, 0, 0]; const [uu, un] = ct[u], [vv, vn] = ct[v]; n[ax] = sg; n[(ax + 1) % 3] = un; n[(ax + 2) % 3] = vn; c[ax] = sg; c[(ax + 1) % 3] = uu; c[(ax + 2) % 3] = vv; const l = Math.hypot(...n); return [c[0], c[1], c[2], 0, n[0] / l, n[1] / l, n[2] / l]; };
    for (let u = 0; u < 9; u++) for (let v = 0; v < 9; v++) { const A = pt(u, v), B = pt(u + 1, v), C = pt(u + 1, v + 1), D = pt(u, v + 1); (sg > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]).forEach(q => V(...q)); }
  }
  const cn = buf.length / 7 - cs;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(buf), gl.STATIC_DRAW);
  [[2, 0], [2, 8], [3, 16]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  /* چیدمان‌ها */
  const row = (t, W, gap, sy) => { const w = t.reduce((s, c) => s + GLYPH[c].w, 0) + gap * (t.length - 1), k = W / w; let x = -W / 2; return { h: 700 * (sy || k), l: t.map(c => { const g = GLYPH[c], o = { c, x: x + g.w * k / 2, sx: k, sy: (sy || k) * 700 / g.h }; x += (g.w + gap) * k; return o; }) }; };
  const cubeRows = [row([...'DIGI'], .98, 70), row([...'NEWS'], .98, 60), row([...'RA'], .98, 60, .00056)], gp = .05, CH = cubeRows.reduce((s, r) => s + r.h, 0) + gp * 2;
  let yy = CH / 2; const cube = cubeRows.flatMap(r => { const c = yy - r.h / 2; yy -= r.h + gp; return r.l.map(o => ({ ...o, y: c })); });
  const LW = 2.1, lineRow = row([...'DIGINEWSRA'], LW, 62), LH = lineRow.h, line = lineRow.l;
  /* form=0 مکعب، form=1 تیر چهارگوش: [نیمِ پهنا، نیمِ بلندی، نیمِ عمق، شعاع لبه، ضخامت حرف] */
  const FORM = [{ hb: [.56, CH / 2 + .075, .56], rad: .05, d: .11 }, { hb: [LW / 2 + .07, LH / 2 + .045, LH / 2 + .045], rad: .03, d: .07 }];
  const LET = []; for (let f = 0; f < 4; f++) for (let i = 0; i < 10; i++) LET.push({ c: 'DIGINEWSRA'[i], f, i });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth <= 760;
  const pose = { s: 1, x: 0, y: 0, tilt: .34, roll: 0, form: 0, fade: 1 }, to = { ...pose };
  let ang = .55, vel = 0, base = .42, mx = 0, my = 0, smx = 0, smy = 0, box = null, raf = 0, last = 0, seen = true, W = 0, H = 0, res = 1, slow = 0, dragX = null;
  const size = () => { if (!box) return; W = box.clientWidth; H = box.clientHeight; };
  const ro = new ResizeObserver(() => { size(); kick(); }), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; kick(); });
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (dragX != null) { const d = e.clientX - dragX; dragX = e.clientX; ang += d * .008; vel = d * .45; } }, { passive: true });
  addEventListener('pointerup', () => dragX = null); addEventListener('pointercancel', () => dragX = null);
  cv.addEventListener('pointerdown', e => { dragX = e.clientX; });
  const m3 = new Float32Array(9), l3 = new Float32Array(9), ease = t => t * t * (3 - 2 * t);
  function draw(now) {
    raf = 0; if (!box || !box.isConnected || document.hidden || !seen || !W) return;
    const gapMs = now - last, dt = Math.min(.05, gapMs / 1000 || .016); last = now;
    /* اگر دستگاه کند باشد، کیفیت خودکار کم می‌شود تا حرکت روان بماند */
    if (gapMs < 200) { slow += (gapMs > 24 ? 1 : -.5); if (slow < 0) slow = 0; if (slow > 24 && res > .72) { res *= .82; slow = 0; } }
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.6) * res, w = Math.max(2, Math.round(W * dpr)), h = Math.max(2, Math.round(H * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const e = 1 - Math.exp(-dt * 3.4); for (const k in pose) pose[k] += (to[k] - pose[k]) * (k === 'form' ? 1 - Math.exp(-dt * 2.1) : e);
    smx += (mx - smx) * e; smy += (my - smy) * e; vel *= Math.exp(-dt * 1.7); if (!still && dragX == null) ang += (base + vel) * dt;
    const beam = pose.form > .5, fm = FORM[+beam], pop = still ? 1 : ease(Math.min(1, Math.abs(pose.form - .5) * 2.05));   // هنگام تغییر شکل جمع و دوباره باز می‌شود
    let M; const mul = (a, b) => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]));
    const RX = t => [1, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t)], RY = t => [Math.cos(t), 0, Math.sin(t), 0, 1, 0, -Math.sin(t), 0, Math.cos(t)], RZ = t => [Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t), 0, 0, 0, 1];
    if (beam) M = mul(RZ(.07 - smx * .08 + pose.roll), mul(RY(-.38 + .26 * Math.sin(ang * .5) + smx * .5), RX(-ang + smy * .4)));
    else M = mul(RZ(-.07 - smx * .1 + pose.roll), mul(RX(pose.tilt + smy * .35), RY(ang + smx * .35)));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m3[c * 3 + r] = M[r * 3 + c];
    const F = 6, asp = w / h, sc = Math.min(pose.s, asp * (beam ? .74 : .94)) * (.25 + .75 * pop)   /* هیچ‌وقت از کناره‌ها بیرون نمی‌زند */;
    gl.viewport(0, 0, w, h); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(U.R, false, m3); gl.uniform1f(U.SC, sc); gl.uniform1f(U.F, F); gl.uniform1f(U.FADE, pose.fade * pop); gl.uniform2f(U.OFF, pose.x, pose.y); gl.uniform2f(U.ASP, 1 / asp, 1);
    const set = beam ? line : cube, dz = fm.hb[2] + fm.d * .42;
    for (const L of LET) {
      const A = set[L.i], t = L.f * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); L.A = A; L.co = c; L.si = s;
      if (beam) { L.x = A.x; L.y = s * dz; L.zz = c * dz; } else { L.x = c * A.x + s * dz; L.y = A.y; L.zz = -s * A.x + c * dz; }
      const nx = beam ? 0 : s, ny = beam ? s : 0, nz = c, X = M[0] * L.x + M[1] * L.y + M[2] * L.zz, Y = M[3] * L.x + M[4] * L.y + M[5] * L.zz; L.z = M[6] * L.x + M[7] * L.y + M[8] * L.zz;
      const Nx = M[0] * nx + M[1] * ny + M[2] * nz, Ny = M[3] * nx + M[4] * ny + M[5] * nz, Nz = M[6] * nx + M[7] * ny + M[8] * nz; L.front = -Nx * X * sc - Ny * Y * sc + Nz * (F - L.z * sc) > 0;
    }
    LET.sort((p, q) => p.front - q.front || p.z - q.z); gl.uniform1f(U.D, fm.d);
    gl.uniform3f(U.HB, fm.hb[0] - fm.rad, fm.hb[1] - fm.rad, fm.hb[2] - fm.rad); gl.uniform1f(U.RAD, fm.rad);
    const core = () => { gl.uniform1f(U.CORE, 1); gl.depthMask(false); [[gl.FRONT, 1], [gl.BACK, 0]].forEach(([c, b]) => { gl.cullFace(c); gl.uniform1f(U.BK, b); gl.drawArrays(gl.TRIANGLES, cs, cn); }); gl.uniform1f(U.CORE, 0); };
    let done = false;
    for (const L of LET) {
      if (L.front && !done) { core(); done = true; }
      const c = L.co, s = L.si; l3.fill(0); if (beam) { l3[0] = 1; l3[4] = c; l3[5] = -s; l3[7] = s; l3[8] = c; } else { l3[0] = c; l3[2] = -s; l3[4] = 1; l3[6] = s; l3[8] = c; }
      gl.uniformMatrix3fv(U.L, false, l3); gl.uniform3f(U.C, L.x, L.y, L.zz); gl.uniform2f(U.S, L.A.sx, L.A.sy); const [o, n] = range[L.c];
      gl.depthMask(L.front); gl.uniform1f(U.BK, L.front ? 0 : 1); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, o, n);
    }
    if (!still || Object.keys(pose).some(k => Math.abs(to[k] - pose[k]) > .002)) raf = requestAnimationFrame(draw);
  }
  function kick() { if (!raf && box) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  document.addEventListener('visibilitychange', kick);
  return {
    el: cv,
    /* pose: s اندازه، x/y جابه‌جایی، tilt زاویه‌ی دید، form: ۰ مکعب، ۱ تیر چهارگوش */
    mount(el, p, jump) { if (box !== el) { if (box) { ro.unobserve(box); io.unobserve(box); } box = el; seen = true; el.prepend(cv); size(); ro.observe(el); io.observe(el); } if (p) { Object.assign(to, p); if (jump) Object.assign(pose, p); } kick(); },
    spin(v) { vel += v; kick(); }, face(a) { ang = a; }, stop() { if (box) { ro.unobserve(box); io.unobserve(box); } box = null; }
  };
};
