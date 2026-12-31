/* O motor dos fios: física simples no processador, desenho com luz e sombra na placa de vídeo.
   367 fios x 36 nós. Cada nó tem um lugar para onde quer voltar (a escultura) e um desvio (o que a mão fez). */

import { N, M, A, B, C, D, FORMAS } from './esculturas.js';
import { ATM } from './atmosferas.js';
import { tintaEco, tintaParede } from './tinta.js';

const SEG = 84,
  NM = N * M,
  OLHO = 4.4,
  OLHOY = 0.12,
  MIRAY = -0.03;

/* ---------- matrizes ---------- */
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const persp = (tanY, a, n, f) =>
  new Float32Array([1 / (tanY * a), 0, 0, 0, 0, 1 / tanY, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
const nor = v => {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
};
const cru = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const olha = (e, c, up) => {
  const z = nor([e[0] - c[0], e[1] - c[1], e[2] - c[2]]),
    x = nor(cru(up, z)),
    y = cru(z, x);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -pto(x, e),
    -pto(y, e),
    -pto(z, e),
    1
  ]);
};

/* ---------- cor ---------- */
const lin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
export const hex = h => {
  const n = parseInt(h.slice(1), 16);
  return [lin(((n >> 16) & 255) / 255), lin(((n >> 8) & 255) / 255), lin((n & 255) / 255)];
};

/* ---------- shaders ---------- */
const COMUM = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
`;
const V_FIO = sombra =>
  COMUM +
  `
uniform sampler2D uPos, uCor;
uniform mat4 uVP; uniform vec3 uOlho; uniform vec2 uTela; uniform float uLarg, uMin;
out vec3 vP, vT, vL; out float vC, vS, vPx, vAlfa; flat out int vI;
const float M = ${M}.;
vec4 no(int j, int i){ return texelFetch(uPos, ivec2(clamp(j, 0, ${M - 1}), i), 0); }
void main(){
  int i = gl_InstanceID, k = gl_VertexID; float t = float(k >> 1) / ${SEG}., c = float(k & 1) * 2. - 1.;
  float x = t * (M - 1.); int j = int(min(floor(x), M - 2.)); float f = x - float(j);
  vec4 a = no(j - 1, i), b = no(j, i), d = no(j + 1, i), e = no(j + 2, i);
  if (j == 0) a = 2. * b - d; if (j == ${M - 2}) e = 2. * d - b;
  vec3 p = .5 * ((2. * b.xyz) + (-a.xyz + d.xyz) * f + (2. * a.xyz - 5. * b.xyz + 4. * d.xyz - e.xyz) * f * f + (-a.xyz + 3. * b.xyz - 3. * d.xyz + e.xyz) * f * f * f);
  vec3 T = .5 * ((-a.xyz + d.xyz) + 2. * (2. * a.xyz - 5. * b.xyz + 4. * d.xyz - e.xyz) * f + 3. * (-a.xyz + 3. * b.xyz - 3. * d.xyz + e.xyz) * f * f);
  float lt = length(T); T = lt > 1e-6 ? T / lt : vec3(0., -1., 0.);
  float w = uLarg * mix(b.w, d.w, f) * texelFetch(uCor, ivec2(2, i), 0).x;
  vec3 V = uOlho - p; float dist = length(V); V /= dist;
  vec3 S = cross(T, V); float ls = length(S); S = ls > 1e-4 ? S / ls : vec3(1., 0., 0.);
  float px = w * uTela.y * .5 * ${OLHO.toFixed(1)} / dist, alarga = max(1., uMin / max(px, 1e-4));
  p += S * c * w * .5 * alarga;
  vP = p; vT = T; vC = c; vS = t; vI = i; vPx = px; vAlfa = 1. / alarga; vL = S;
  gl_Position = uVP * vec4(p, 1.);
}`;
const F_SOMBRA = COMUM + `in float vAlfa; void main(){ if (vAlfa < .04) discard; }`;
const LUZ = `
uniform sampler2DShadow uSom; uniform mat4 uLVP; uniform vec3 uLuz, uLuzCor, uAlvo, uFundo; uniform float uAmb, uSomF, uSuave, uFoco, uQueda, uOclu;
float ig(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
const vec2 PO[8] = vec2[8](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893));
float sombra(vec3 p, float raio, float bias){
  vec4 q = uLVP * vec4(p, 1.); vec3 s = q.xyz / q.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  float g = ig(gl_FragCoord.xy) * 6.2831853; mat2 r = mat2(cos(g), sin(g), -sin(g), cos(g)); float a = 0.;
  for (int k = 0; k < 8; k++) a += texture(uSom, vec3(s.xy + r * PO[k] * raio, s.z - bias));
  return a * .125;
}
float foco(vec3 p){ vec3 d = normalize(p - uLuz), e = normalize(uAlvo - uLuz); float a = acos(clamp(dot(d, e), -1., 1.)); return smoothstep(uFoco, uFoco * uQueda, a); }
float grao(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 sai(vec3 c, vec2 fc){ c = max(c, 0.); c = mix(c, .74 + .30 * (1. - exp(-(c - .74) / .30)), step(.74, c)); c = mix(1.055 * pow(c, vec3(1. / 2.4)) - .055, c * 12.92, vec3(lessThan(c, vec3(.0031308)))); return c + (grao(fc + 17.) - .5) * uGrao; }
`;
const F_FIO =
  COMUM +
  `
in vec3 vP, vT, vL; in float vC, vS, vPx, vAlfa; flat in int vI;
uniform sampler2D uCor, uTinta; uniform vec3 uOlho; uniform float uBri, uPol, uTin, uGrao, uExp, uNevoa, uTorce, uSlip; uniform vec4 uTinR;
out vec4 cor;
` +
  LUZ +
  `
void main(){
  vec4 a = texelFetch(uCor, ivec2(0, vI), 0), b = texelFetch(uCor, ivec2(1, vI), 0), e = texelFetch(uCor, ivec2(2, vI), 0);
  vec3 base = mix(a.rgb, b.rgb, smoothstep(a.a, b.a, vS));
  if (uTin > 0.) {
    float u = (float(vI) + .5) / ${N}., s = (vS - uTinR.y) / uTinR.w + (e.y - .5) * uSlip; u = (u - uTinR.x) / uTinR.z;
    if (s > 0. && s < 1. && u > 0. && u < 1.) { vec4 q = textureLod(uTinta, vec2(u, s), 0.); base = mix(base, pow(q.rgb, vec3(2.2)), q.a * uTin); }
  }
  base *= .88 + .24 * e.y;
  float fio = clamp((vPx - 3.) / 5., 0., 1.);
  base *= 1. - fio * .30 * (.5 + .5 * sin(vS * uTorce + vC * 2.6));
  vec3 T = normalize(vT), V = normalize(uOlho - vP), S = normalize(cross(T, V)), Z = cross(S, T);
  vec3 n = normalize(S * vC + Z * sqrt(max(0., 1. - vC * vC)));
  vec3 L = uLuz - vP; L = normalize(L);
  float so = mix(1., sombra(vP + L * .020, .0030, .0004), uSomF * .92), fo = foco(vP);
  float tl = dot(T, L), dif = sqrt(max(0., 1. - tl * tl)), nl = max(0., (dot(n, L) + .35) / 1.35);
  vec3 H = normalize(L + V); float th = dot(T, H), esp = pow(max(0., 1. - th * th), uPol) * uBri;
  vec3 amb = mix(vec3(1.), uFundo * 2.2, .55) * uAmb;
  amb *= mix(1., .38, smoothstep(.06, -.12, vP.z) * uOclu); so *= mix(1., .55, smoothstep(.05, -.12, vP.z) * uOclu);
  vec3 c = base * (amb + uLuzCor * fo * so * (dif * .38 + nl * .56)) + uLuzCor * esp * so * fo * mix(vec3(1.), base * 1.6, .55);
  float fz = clamp((-vP.z - .05) * uNevoa, 0., .85); c = mix(c, uFundo * (uAmb + .55 * fo), fz);
  float borda = vPx > 2.4 ? smoothstep(1., .80, abs(vC)) : 1.;
  cor = vec4(sai(c * uExp, gl_FragCoord.xy), vAlfa * borda);
}`;
const V_TELA =
  COMUM +
  `out vec2 vN; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; vN = p; gl_Position = vec4(p, 1., 1.); }`;
const F_FUNDO =
  COMUM +
  `
in vec2 vN; uniform mat4 uIVP; uniform vec3 uOlho; uniform float uGrao, uExp, uChao, uEscr, uConc; uniform sampler2D uParede; uniform vec4 uParR; out vec4 cor;
` +
  LUZ +
  `
const float ZP = -1.05, R = .62;
void main(){
  vec4 q = uIVP * vec4(vN, 1., 1.); vec3 d = normalize(q.xyz / q.w - uOlho), p, n;
  float tp = (ZP - uOlho.z) / d.z; p = uOlho + d * tp; n = vec3(0., 0., 1.);
  if (p.y < uChao + R) {
    float tc = d.y < 0. ? (uChao - uOlho.y) / d.y : 1e9; vec3 f = uOlho + d * tc;
    if (d.y < 0. && f.z > ZP + R) { p = f; n = vec3(0., 1., 0.); }
    else { vec2 o = vec2(uOlho.y - (uChao + R), uOlho.z - (ZP + R)), e = d.yz; float A2 = dot(e, e), B2 = dot(o, e), C2 = dot(o, o) - R * R, h = max(0., B2 * B2 - A2 * C2); float t = (-B2 + sqrt(h)) / A2; p = uOlho + d * t; n = normalize(vec3(0., uChao + R - p.y, ZP + R - p.z)); }
  }
  vec3 base = uFundo; base *= 1. + (grao(floor(p.xy * 900.)) - .5) * .02;
  float cc = uConc * smoothstep(.90, .995, n.z);
  if (cc > .01) { /* parede de concreto com a marca das tábuas */
    vec2 w = vec2(p.x + p.z * .35, p.y - p.z * .8); float tb = floor(w.y / .235), fy = fract(w.y / .235), of = grao(vec2(tb, 3.)) * 1.7, bx = (w.x + of) / 1.15, cx = floor(bx);
    float tom = grao(vec2(cx, tb) + 7.) - .5, veio = grao(vec2(cx * 7. + tb, floor(w.y * 420.))) - .5, mancha = sin(w.x * 5.1 + tb * 2.) * sin(w.y * 7.3 + cx) * .5;
    float junta = smoothstep(.016, .0, min(fy, 1. - fy)) * .8 + smoothstep(.0035, 0., min(fract(bx), 1. - fract(bx))) * .7;
    vec2 g = floor(w * 74.); float poro = step(.988, grao(g + 5.)) * smoothstep(.42, .12, length(fract(w * 74.) - .5));
    base *= 1. + cc * (tom * .13 + veio * .045 + mancha * .05 - junta * .20 - poro * .35);
  }
  if (uEscr > 0.) { vec2 w = (p.xy - uParR.xy) / uParR.zw; w.y = 1. - w.y; if (w.x > 0. && w.x < 1. && w.y > 0. && w.y < 1.) { vec4 z = textureLod(uParede, w, 0.); base = mix(base, base * .26, z.a * uEscr); } }
  vec3 L = uLuz - p; float dl = length(L); L /= dl;
  float so = mix(1., sombra(p + n * .01, uSuave, .0008), uSomF), fo = foco(p), nl = max(0., dot(n, L)), qd = 14. / (dl * dl);
  vec3 c = base * (uAmb * .92 + uLuzCor * fo * so * nl * qd);
  cor = vec4(sai(c * uExp, gl_FragCoord.xy), 1.);
}`;

/* ---------- o motor ---------- */
export class Fios {
  constructor(tela, { denso = 2 } = {}) {
    this.tela = tela;
    this.denso = denso;
    this.t = 0;
    this.P = new Float32Array(NM * 3);
    this.P2 = new Float32Array(NM * 3);
    this.d = new Float32Array(NM * 3);
    this.v = new Float32Array(NM * 3);
    this.X = new Float32Array(NM * 4);
    this.G = new Float32Array(NM).fill(1);
    this.cor = new Float32Array(N * 12);
    this.corAlvo = new Float32Array(N * 12);
    this.c = { a: 0.46, w: 0.4, base: -0.42, chao: -0.55, foge: 0 };
    this.piso = null;
    this.firme = 0;
    this.dedos = new Map();
    this.nome = 'neutro';
    this.pre = null;
    this.w = 0;
    this.mexe = 1;
    this.morfa = 9;
    this.luz = this.lerLuz(ATM.neutro);
    this.luzAlvo = this.luz;
    this.forma = FORMAS.neutro;
    this.formaLivre = null;
    this.tin = 0;
    this.tinAlvo = 0;
    this.tinR = [0, 0, 1, 1];
    this.escr = 0;
    this.escrAlvo = 0;
    this.escuro = 1;
    this.escuroAlvo = 1;
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        const s = j / (M - 1);
        this.G[i * M + j] = 1 - 0.35 * Math.pow(s, 14);
      }
    this.G0 = this.G.slice();
    this.fontes = {};
    this.pinta('neutro', true);
    this.mede();
    this.gl = null;
    try {
      this.liga();
    } catch (e) {
      this.gl = null;
      this.plano = tela.getContext('2d');
    }
    tela.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.perdido = true;
    });
    tela.addEventListener('webglcontextrestored', () => {
      this.perdido = false;
      try {
        this.liga();
        for (const k in this.fontes) this.imagem(k, this.fontes[k]);
      } catch {}
    });
    this.forma(this.P, 0, this.c);
  }
  /* a interface ocupa a base da tela; as esculturas se ajustam ao espaço que sobra em cima dela */
  calcula(P, fn) {
    fn(P, this.t, this.c);
    if (fn === this.formaLivre || this.piso === null) return;
    const a = 0.84,
      k = (a - this.pisoAgora) / (a - this.c.chao);
    if (Math.abs(k - 1) < 0.004) return;
    for (let q = 1; q < NM * 3; q += 3) if (P[q] < a) P[q] = a + (P[q] - a) * k;
  }
  poePiso(px) {
    const n = 1 - (px / this.H) * 2,
      y = (n * this.vp[15] - this.vp[13]) / (this.vp[5] - n * this.vp[7]);
    this.piso = Math.max(-0.68, Math.min(-0.12, y));
    this.pisoAgora ??= this.piso;
  }
  lerLuz(a) {
    const l = a.luz;
    return {
      fundo: hex(a.fundo),
      pos: [...l.pos],
      alvo: [...(l.alvo || [0, 0.05, -0.2])],
      cor: hex(l.cor || '#fff6ea').map(x => x * (l.forca ?? 1)),
      amb: l.amb ?? 0.34,
      foco: l.foco ?? 0.62,
      queda: l.queda ?? 0.35,
      som: l.sombra ?? 0.8,
      oclu: a.fio.oclu ?? 0.8,
      concreto: l.concreto ?? 0,
      suave: l.suave ?? 0.008,
      bri: a.fio.brilho ?? 0.35,
      pol: a.fio.polido ?? 26,
      larg: a.fio.larg ?? 0.002,
      nevoa: l.nevoa ?? 0,
      exp: l.exp ?? 1,
      grao: 0.028
    };
  }
  liga() {
    const gl = this.tela.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    if (!gl) throw new Error('sem webgl2');
    this.gl = gl;
    const faz = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f]
      ]) {
        const x = gl.createShader(t);
        gl.shaderSource(x, s);
        gl.compileShader(x);
        if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
        gl.attachShader(p, x);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      for (let k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k < n; k++) {
        const a = gl.getActiveUniform(p, k).name.replace('[0]', '');
        u[a] = gl.getUniformLocation(p, a);
      }
      return { p, u };
    };
    this.pFio = faz(V_FIO(), F_FIO);
    this.pSom = faz(V_FIO(true), F_SOMBRA);
    this.pFun = faz(V_TELA, F_FUNDO);
    this.vao = gl.createVertexArray();
    const tex = (w, h, i, f, t) => {
      const x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texStorage2D(gl.TEXTURE_2D, 1, i, w, h);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, f],
        [gl.TEXTURE_MAG_FILTER, f],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      return x;
    };
    this.tPos = tex(M, N, gl.RGBA32F, gl.NEAREST);
    this.tCor = tex(3, N, gl.RGBA32F, gl.NEAREST);
    this.tTin = gl.createTexture();
    this.tPar = gl.createTexture();
    for (const x of [this.tTin, this.tPar]) {
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    this.ls = 1536;
    this.tSom = tex(this.ls, this.ls, gl.DEPTH_COMPONENT24, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.fSom = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSom);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tSom, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  mede() {
    const r = this.tela.getBoundingClientRect(),
      w = Math.max(1, r.width || 414),
      h = Math.max(1, r.height || 896);
    const dp = Math.min(this.denso, window.devicePixelRatio || 1);
    this.W = w;
    this.H = h;
    this.tela.width = Math.round(w * dp);
    this.tela.height = Math.round(h * dp);
    this.dp = dp;
    const a = w / h;
    this.c.a = a;
    this.c.w = Math.min(0.46, a * 0.82);
    this.view = olha([0, OLHOY, OLHO], [0, MIRAY, 0], [0, 1, 0]);
    this.vp = mul(persp(1 / OLHO, a, 1, 12), this.view);
    this.ivp = inverte(this.vp);
  }
  /* cores por fio */
  pinta(nome, ja) {
    const a = ATM[nome],
      T = this.corAlvo;
    for (let i = 0; i < N; i++) {
      const [ca, cb, e0, e1, l] = a.fio.cor(i, (i + 0.5) / N, A[i], B[i], C[i]);
      const x = hex(ca),
        y = hex(cb),
        k = i * 12;
      T[k] = x[0];
      T[k + 1] = x[1];
      T[k + 2] = x[2];
      T[k + 3] = e0;
      T[k + 4] = y[0];
      T[k + 5] = y[1];
      T[k + 6] = y[2];
      T[k + 7] = e1;
      T[k + 8] = l ?? 1;
      T[k + 9] = D[i];
    }
    if (ja) this.cor.set(T);
  }
  /* cor e largura fio a fio, para quando os fios são um calendário ou uma foto */
  pintaCom(fn) {
    const T = this.corAlvo;
    for (let i = 0; i < N; i++) {
      const [ca, cb, e0, e1, l] = fn(i),
        x = hex(ca),
        y = hex(cb),
        k = i * 12;
      T.set([x[0], x[1], x[2], e0, y[0], y[1], y[2], e1, l ?? 1, D[i]], k);
    }
  }
  luzCom(nome, muda = {}) {
    this.luzAlvo = this.lerLuz(ATM[nome]);
    Object.assign(this.luzAlvo, muda);
  }
  vai(nome, { ja = false, dur } = {}) {
    if (!ATM[nome]) nome = 'neutro';
    const f = FORMAS[ATM[nome].forma || nome];
    if (f !== this.forma || this.formaLivre) {
      this.formaLivre = null;
      this.calcula(this.P2, f);
      if (!ja) for (let k = 0; k < NM * 3; k++) this.d[k] += this.P[k] - this.P2[k];
      else {
        this.d.fill(0);
        this.v.fill(0);
      }
      this.P.set(this.P2);
      this.forma = f;
      this.morfa = ja ? 9 : 0;
    }
    this.nome = nome;
    this.durMorfa = dur || ATM[nome].fis.chega || 1.4;
    this.luzAlvo = this.lerLuz(ATM[nome]);
    if (ja) this.luz = this.lerLuz(ATM[nome]);
    this.pinta(nome, ja);
  }
  /* uma forma avulsa, usada pelas memórias */
  vaiForma(fn, { ja = false, dur = 1.2 } = {}) {
    fn(this.P2, this.t, this.c);
    if (!ja) for (let k = 0; k < NM * 3; k++) this.d[k] += this.P[k] - this.P2[k];
    else {
      this.d.fill(0);
      this.v.fill(0);
    }
    this.P.set(this.P2);
    this.forma = fn;
    this.formaLivre = fn;
    this.morfa = ja ? 9 : 0;
    this.durMorfa = dur;
  }
  imagem(qual, fonte) {
    this.fontes[qual] = fonte;
    const gl = this.gl;
    if (!gl) return;
    gl.bindTexture(gl.TEXTURE_2D, qual === 'parede' ? this.tPar : this.tTin);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
  }
  dedo(id, x, y, f = 1) {
    const nx = (x / this.W) * 2 - 1,
      ny = 1 - (y / this.H) * 2,
      q = this.dedos.get(id);
    if (!q) this.dedos.set(id, { x: nx, y: ny, vx: 0, vy: 0, f, seg: 0, px: nx, py: ny });
    else {
      q.px = q.x;
      q.py = q.y;
      q.x = nx;
      q.y = ny;
      q.novo = true;
      q.f = f;
    }
  }
  solta(id) {
    this.dedos.delete(id);
  }
  /* entrada: os fios vêm de cima, cada um no seu tempo */
  queda(espera = 0.4) {
    const { d, v } = this;
    this.segura = espera;
    for (let i = 0, k = 0; i < N; i++) {
      const y = 1.5 + 0.9 * A[i] + 0.5 * Math.sin(i * 0.05);
      for (let j = 0; j < M; j++, k += 3) {
        d[k] += (B[i] - 0.5) * 0.05;
        d[k + 1] += y;
        v[k + 1] = -1.5;
      }
    }
    this.morfa = 0.5;
    this.durMorfa = 1;
    this.firme = espera + 2.2;
  }
  /* tinge os fios com uma imagem; r = [u0, s0, largura, altura] dentro do pano */
  tinge(fonte, r = [0, 0, 1, 1], { forca = 1, ja = false, desliza = 0.012 } = {}) {
    const mesma = this.fontes.tinta === fonte && this.tinAlvo > 0;
    this.imagem('tinta', fonte);
    this.tinR = r;
    this.slip = desliza;
    this.tinAlvo = forca;
    if (ja) this.tin = forca;
    else if (!mesma) this.tin = Math.min(this.tin, 0.02);
  }
  destinge() {
    this.tinAlvo = 0;
  }
  marca({ ja = false } = {}) {
    /* a primeira linha começa logo abaixo do topo da tela, seja qual for o tamanho dela */
    const k = this.piso === null ? 1 : (0.84 - this.piso) / (0.84 - this.c.chao),
      n = 1 - ((this.topo || 74) / this.H) * 2,
      y = Math.min(0.95, (n * this.vp[15] - this.vp[13]) / (this.vp[5] - n * this.vp[7])),
      u = y < 0.84 ? 0.84 + (y - 0.84) / k : y,
      L = 1.32 - this.c.base,
      s0 = (1.32 - u) / L;
    this.tinge((this.eco ||= tintaEco()), [0.012, s0, 0.976, 0.945 - s0], { ja, desliza: 0.009 });
    if (!this.temParede) {
      this.imagem('parede', (this.par ||= tintaParede()));
      this.temParede = true;
    }
    this.escrAlvo = 0.8;
    if (ja) this.escr = 0.8;
  }

  fisica(dt) {
    const { P, d, v, c } = this,
      fis = ATM[this.nome].fis,
      m = this.vp,
      a = c.a;
    const chega = Math.min(1, this.morfa / this.durMorfa),
      ce = chega * chega * (3 - 2 * chega);
    const k0 = this.formaLivre ? 60 : this.firme > 0 ? Math.max(90, fis.k) : fis.k,
      k1 = 9 + (k0 - 9) * ce,
      am = this.formaLivre ? 0.9 : fis.amort + (1.02 - fis.amort) * (1 - ce);
    const T = (this.formaLivre ? 300 : fis.tensao) * (0.25 + 0.75 * ce),
      V = (this.formaLivre ? 0 : fis.vizinho) * ce,
      pres = (fis.preso ?? 1) ? 1 : 0;
    /* a mão */
    for (const q of this.dedos.values()) {
      const vx = q.vx * a,
        vy = q.vy,
        R = (this.formaLivre ? 0.1 : fis.dedo * (1 + (fis.abre || 0) * Math.min(1, q.seg))) * (0.6 + 0.4 * q.f),
        R2 = R * R,
        em = (this.formaLivre ? 0.5 : fis.empurra) * q.f,
        ar = Math.min(0.95, (this.formaLivre ? 0.25 : fis.arrasta) * q.f),
        pf = (this.formaLivre ? 0.2 : fis.fundo) * q.f;
      const fx = q.x * a,
        fy = q.y;
      for (let i = 0, k = 0; i < N; i++)
        for (let j = 0; j < M; j++, k += 3) {
          const X = P[k] + d[k],
            Y = P[k + 1] + d[k + 1],
            Z = P[k + 2] + d[k + 2],
            iw = 1 / (m[7] * Y + m[11] * Z + m[15]);
          const dx = X * m[0] * iw * a - fx;
          if (dx > R || dx < -R) continue;
          const dy = (m[5] * Y + m[9] * Z + m[13]) * iw - fy,
            r2 = dx * dx + dy * dy;
          if (r2 > R2) continue;
          const r = Math.sqrt(r2) + 1e-5,
            h = 1 - r / R,
            pen = R - r,
            g = h * h * (3 - 2 * h);
          d[k] += (dx / r) * pen * em;
          d[k + 1] += (dy / r) * pen * em * 0.3;
          d[k + 2] -= pen * pf;
          v[k] += (vx * 1.1 - v[k]) * ar * g;
          v[k + 1] += (vy * 0.8 - v[k + 1]) * ar * g * 0.7;
        }
    }
    for (let i = 0, k = 0; i < N; i++) {
      const ki = k1 * (0.72 + 0.56 * A[i]),
        ci = 2 * Math.sqrt(ki) * am;
      for (let j = 0; j < M; j++, k += 3) {
        const topo = j ? 3 : 0,
          fim = j < M - 1 ? 3 : 0,
          es = i ? M * 3 : 0,
          di = i < N - 1 ? M * 3 : 0;
        for (let e = 0; e < 3; e++) {
          const q = k + e,
            D0 = d[q];
          let f = -ki * D0 - ci * v[q] + T * (d[q - topo] + d[q + fim] - 2 * D0);
          if (V) f += V * (d[q - es] + d[q + di] - 2 * D0);
          v[q] += f * dt;
        }
      }
      if (pres && ce > 0.5) {
        const z = k - M * 3;
        v[z] = v[z + 1] = v[z + 2] = 0;
        d[z] *= 0.9;
        d[z + 1] *= 0.9;
        d[z + 2] *= 0.9;
      }
    }
    for (let q = 0; q < NM * 3; q++) d[q] += v[q] * dt;
  }
  anda(dt) {
    dt = Math.min(dt, 0.05);
    this.t += dt * this.mexe;
    this.morfa += dt;
    for (const q of this.dedos.values()) {
      if (q.novo) {
        q.vx += ((q.x - q.px) / dt - q.vx) * 0.5;
        q.vy += ((q.y - q.py) / dt - q.vy) * 0.5;
        q.novo = false;
        q.px = q.x;
        q.py = q.y;
      } else {
        q.vx *= 0.7;
        q.vy *= 0.7;
      }
      q.seg = Math.hypot(q.vx, q.vy) < 0.12 ? q.seg + dt * 0.8 : Math.max(0, q.seg - dt * 2);
    }
    /* o medo foge da mão */
    let fuga = 0;
    for (const q of this.dedos.values()) {
      const dx = this.c.foge / this.c.a - q.x;
      if (Math.abs(dx) < 0.8) fuga += (dx < 0 ? -1 : 1) * (0.8 - Math.abs(dx)) * 1.3;
    }
    const lim = this.c.a * 0.74;
    this.c.foge = Math.max(-lim, Math.min(lim, this.c.foge + (fuga ? fuga * dt * 1.4 : -this.c.foge * dt * 0.5)));
    if (this.piso !== null) this.pisoAgora += (this.piso - this.pisoAgora) * (1 - Math.exp(-dt * 4));
    this.calcula(this.P, this.forma);
    if (this.firme > 0) this.firme -= dt;
    if (this.segura > 0) {
      this.segura -= dt;
      if (this.dedos.size) this.segura = 0;
    } else {
      const p = Math.max(1, Math.ceil(dt * 120));
      for (let k = 0; k < p; k++) this.fisica(dt / p);
    }
    const e = 1 - Math.exp(-dt * 2.6),
      C0 = this.cor,
      C1 = this.corAlvo;
    for (let k = 0; k < C0.length; k++) C0[k] += (C1[k] - C0[k]) * e;
    const l = this.luz,
      z = this.luzAlvo;
    for (const k in z)
      if (Array.isArray(z[k])) for (let q = 0; q < 3; q++) l[k][q] += (z[k][q] - l[k][q]) * e;
      else l[k] += (z[k] - l[k]) * e;
    this.tin += (this.tinAlvo - this.tin) * (1 - Math.exp(-dt * 4));
    if (Math.abs(this.tin) < 0.002 && !this.tinAlvo) this.tin = 0;
    this.escr += (this.escrAlvo - this.escr) * (1 - Math.exp(-dt * 3));
    if (this.escr < 0.004 && !this.escrAlvo) this.escr = 0;
    this.escuro += (this.escuroAlvo - this.escuro) * e;
  }
  desenha() {
    const { gl, P, d, X, G, luz: l } = this;
    if (this.plano) return this.desenhaPlano();
    if (!gl || this.perdido || gl.isContextLost()) return;
    for (let k = 0, q = 0, o = 0; k < NM; k++, q += 3, o += 4) {
      X[o] = P[q] + d[q];
      X[o + 1] = P[q + 1] + d[q + 1];
      X[o + 2] = P[q + 2] + d[q + 2];
      X[o + 3] = G[k];
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tPos);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, M, N, gl.RGBA, gl.FLOAT, X);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.tCor);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, N, gl.RGBA, gl.FLOAT, this.cor);
    const lvp = mul(persp(0.52, 1, 1, 9), olha(l.pos, l.alvo, [0, 1, 0.01]));
    gl.bindVertexArray(this.vao);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    /* 1. sombra */
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSom);
    gl.viewport(0, 0, this.ls, this.ls);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    let { p, u } = this.pSom;
    gl.useProgram(p);
    gl.uniform1i(u.uPos, 0);
    gl.uniform1i(u.uCor, 1);
    gl.uniformMatrix4fv(u.uVP, false, lvp);
    gl.uniform3fv(u.uOlho, l.pos);
    gl.uniform2f(u.uTela, this.ls, this.ls / 0.52 / OLHO);
    gl.uniform1f(u.uLarg, l.larg);
    gl.uniform1f(u.uMin, 1.25);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, N);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    /* 2. fundo infinito */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.tela.width, this.tela.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.tSom);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.tTin);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.tPar);
    const olho = [0, OLHOY, OLHO],
      ex = l.exp * this.escuro;
    const luz = u => {
      gl.uniform1i(u.uSom, 2);
      gl.uniformMatrix4fv(u.uLVP, false, lvp);
      gl.uniform3fv(u.uLuz, l.pos);
      gl.uniform3fv(u.uLuzCor, l.cor);
      gl.uniform3fv(u.uAlvo, l.alvo);
      gl.uniform3fv(u.uFundo, l.fundo);
      gl.uniform1f(u.uAmb, l.amb);
      gl.uniform1f(u.uSomF, l.som);
      gl.uniform1f(u.uSuave, l.suave);
      gl.uniform1f(u.uFoco, l.foco);
      gl.uniform1f(u.uQueda, l.queda);
      gl.uniform1f(u.uGrao, l.grao);
      gl.uniform1f(u.uOclu, l.oclu);
      gl.uniform1f(u.uExp, ex);
      gl.uniform3fv(u.uOlho, olho);
    };
    ({ p, u } = this.pFun);
    gl.useProgram(p);
    luz(u);
    gl.uniformMatrix4fv(u.uIVP, false, this.ivp);
    gl.uniform1f(u.uChao, this.pisoAgora ?? this.c.chao);
    gl.uniform1i(u.uParede, 4);
    gl.uniform1f(u.uConc, l.concreto);
    gl.uniform1f(u.uEscr, this.escr);
    {
      const lw = Math.min(this.c.a, 0.47) * 1.12,
        k = this.piso === null ? 1 : (0.84 - this.pisoAgora) / (0.84 - this.c.chao);
      gl.uniform4f(u.uParR, -lw, 0.98 - lw * 2.43 * Math.min(1, k + 0.1), lw * 2, lw * 2.43 * Math.min(1, k + 0.1));
    }
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    /* 3. fios */
    ({ p, u } = this.pFio);
    gl.useProgram(p);
    luz(u);
    gl.uniform1i(u.uPos, 0);
    gl.uniform1i(u.uCor, 1);
    gl.uniform1i(u.uTinta, 3);
    gl.uniformMatrix4fv(u.uVP, false, this.vp);
    gl.uniform2f(u.uTela, this.tela.width, this.tela.height);
    gl.uniform1f(u.uLarg, l.larg);
    gl.uniform1f(u.uMin, 1.15);
    gl.uniform1f(u.uBri, l.bri);
    gl.uniform1f(u.uPol, l.pol);
    gl.uniform1f(u.uTin, this.tin);
    gl.uniform4fv(u.uTinR, this.tinR);
    gl.uniform1f(u.uSlip, this.slip ?? 0.012);
    gl.uniform1f(u.uNevoa, l.nevoa);
    gl.uniform1f(u.uTorce, 420);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, N);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
  /* aparelho sem WebGL 2: os mesmos fios, desenhados chapados */
  desenhaPlano() {
    const g = this.plano,
      W = this.tela.width,
      H = this.tela.height,
      { P, d, vp: m, luz: l, cor } = this,
      rgb = (r, q, b) =>
        `rgb(${[r, q, b].map(x => Math.round(255 * Math.min(1, Math.pow(Math.max(0, x) * this.escuro, 1 / 2.2)))).join()})`;
    g.globalAlpha = 1;
    g.fillStyle = rgb(...l.fundo);
    g.fillRect(0, 0, W, H);
    g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const c = i * 12,
        e0 = cor[c + 3],
        e1 = cor[c + 7];
      for (let a = 0; a < M - 1; a += 7) {
        g.beginPath();
        for (let j = a; j <= Math.min(M - 1, a + 7); j++) {
          const k = (i * M + j) * 3,
            X = P[k] + d[k],
            Y = P[k + 1] + d[k + 1],
            Z = P[k + 2] + d[k + 2],
            w = m[7] * Y + m[11] * Z + m[15],
            x = (((m[0] * X) / w + 1) / 2) * W,
            y = ((1 - (m[5] * Y + m[9] * Z + m[13]) / w) / 2) * H;
          j === a ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        const q = Math.max(0, Math.min(1, ((a + 3.5) / (M - 1) - e0) / (e1 - e0 || 1)));
        g.strokeStyle = rgb(...[0, 1, 2].map(o => cor[c + o] + (cor[c + 4 + o] - cor[c + o]) * q));
        g.lineWidth = Math.max(0.7 * this.dp, (l.larg * cor[c + 8] * H) / 2);
        g.stroke();
      }
    }
  }
}

function inverte(m) {
  const o = new Float32Array(16),
    a = m,
    b = [];
  b[0] = a[0] * a[5] - a[1] * a[4];
  b[1] = a[0] * a[6] - a[2] * a[4];
  b[2] = a[0] * a[7] - a[3] * a[4];
  b[3] = a[1] * a[6] - a[2] * a[5];
  b[4] = a[1] * a[7] - a[3] * a[5];
  b[5] = a[2] * a[7] - a[3] * a[6];
  b[6] = a[8] * a[13] - a[9] * a[12];
  b[7] = a[8] * a[14] - a[10] * a[12];
  b[8] = a[8] * a[15] - a[11] * a[12];
  b[9] = a[9] * a[14] - a[10] * a[13];
  b[10] = a[9] * a[15] - a[11] * a[13];
  b[11] = a[10] * a[15] - a[11] * a[14];
  const t = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
  o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * t;
  o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * t;
  o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * t;
  o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * t;
  o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * t;
  o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * t;
  o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * t;
  o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * t;
  o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * t;
  o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * t;
  o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * t;
  o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * t;
  o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * t;
  o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * t;
  o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * t;
  o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * t;
  return o;
}
