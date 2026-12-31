/* As esculturas do ECHO.
   Os mesmos 366 fios, um para cada dia do ano, formam todas elas. O 367º é o que costura as coleções.
   Cada função recebe P (posições), t (segundos) e c (contexto) e escreve x, y, z de cada nó.
   Medidas: a tela vai de y = 1 (topo) a y = -1 (base); x = 0 é o centro. */

export const N = 367; // fios
export const M = 36; // nós em cada fio

/* Sorteio fixo por fio: o mesmo fio tem sempre o mesmo temperamento. */
function sorteio(semente) {
  let h = semente >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let r = Math.imul(h ^ (h >>> 15), 1 | h);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const rd = sorteio(1926);
export const A = new Float32Array(N),
  B = new Float32Array(N),
  C = new Float32Array(N),
  D = new Float32Array(N);
for (let i = 0; i < N; i++) {
  A[i] = rd();
  B[i] = rd();
  C[i] = rd();
  D[i] = rd();
}

/* Ruído suave de uma dimensão, um caminho para cada fio e cada eixo. */
const TAB = new Float32Array(4096);
{
  const r = sorteio(77);
  for (let i = 0; i < 4096; i++) TAB[i] = r() * 2 - 1;
}
export function ruido(k, x) {
  const f = Math.floor(x),
    q = x - f,
    w = q * q * (3 - 2 * q);
  const a = TAB[(k * 131 + f) & 4095],
    b = TAB[(k * 131 + f + 1) & 4095];
  return a + (b - a) * w;
}

/* O mesmo ruído com quina viva, para o fio que muda de ideia de repente. */
export function quina(k, x) {
  const f = Math.floor(x),
    q = x - f,
    a = TAB[(k * 131 + f) & 4095],
    b = TAB[(k * 131 + f + 1) & 4095];
  return a + (b - a) * q;
}

const { sin, cos, PI, pow, abs, min, max, sqrt, floor } = Math;
const TAU = PI * 2;
const mix = (a, b, k) => a + (b - a) * k;
const sst = (a, b, x) => {
  const q = min(1, max(0, (x - a) / (b - a)));
  return q * q * (3 - 2 * q);
};

const U = new Float32Array(N),
  S = new Float32Array(M);
for (let i = 0; i < N; i++) U[i] = (i + 0.5) / N;
for (let j = 0; j < M; j++) S[j] = j / (M - 1);

/* Neutro: a cortina crua, pendurada fora do quadro. */
function cortina(P, t, c) {
  const w = c.w;
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      x0 = -w + 2 * w * u,
      yb = c.base + 0.02 * (A[i] - 0.5) + 0.014 * sin(u * 9 + 1) - (A[i] > 0.975 ? 0.06 : 0);
    const o = u * 21 + 0.9 * sin(u * 7.3) + 0.35 * sin(t * 0.19),
      dob = 0.078 * sin(o) + 0.022 * sin(u * 57 + 1.1 + 0.4 * sin(t * 0.27));
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        ab = 0.35 + 0.65 * s;
      P[k] = x0 + 0.01 * cos(o) * ab + 0.007 * sin(t * 0.55 + u * 4 + s * 2) * s * s;
      P[k + 1] = mix(1.32, yb, s);
      P[k + 2] = dob * ab + 0.006 * sin(t * 0.7 + u * 11) * s;
    }
  }
}

/* Tranquilidade: uma rede de dormir, presa fora do quadro, balançando devagar. */
function rede(P, t, c) {
  const L = max(0.86, c.a * 1.25),
    giro = 0.16 * sin(t * 0.55),
    cg = cos(giro),
    sg = sin(giro);
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      f = (u - 0.5) * 2.5,
      R = 0.3,
      cf = cos(f),
      sf = sin(f);
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        q = 4 * s * (1 - s),
        abre = pow(sin(PI * min(0.999, max(0.001, s))), 0.62);
      const yy = -q * 0.98 + abre * R * (1 - cf) * 1.25 - 0.012 * sin(5 * s - t * 0.8 + u * 5) * q;
      const zz = abre * R * sf * 1.55;
      P[k] = mix(-L, L, s) + 0.02 * sin(t * 0.55) * q;
      P[k + 1] = 0.74 + yy * cg - zz * sg;
      P[k + 2] = yy * sg + zz * cg;
    }
  }
}

/* Alegria: a roda de uma saia girando. */
function saia(P, t, c) {
  const g = t * 1.5,
    sobe = 0.035 * sin(t * 2.6),
    Rm = min(0.42, c.a * 0.93);
  for (let i = 0, k = 0; i < N; i++) {
    const f = TAU * U[i];
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        fi = f + g - 0.95 * s,
        on = sin(7 * f + t * 3.2 - 1.6 * s) * s * s;
      const r = 0.04 + (Rm - 0.04) * pow(s, 0.82) * (1 + 0.045 * on),
        z = r * sin(fi);
      P[k] = r * cos(fi);
      P[k + 2] = z;
      P[k + 1] = 0.46 + sobe - 0.62 * pow(s, 1.75) - 0.1 * s + 0.055 * on + z * 0.42;
    }
  }
}

/* Melancolia: fio molhado, juntando em mechas que pesam. */
function mechas(P, t, c) {
  const Q = 17,
    Rm = min(0.4, c.a * 0.84),
    vai = 0.05 * sin(t * 0.36);
  for (let i = 0, k = 0; i < N; i++) {
    const m = i % Q,
      fm = m * 2.399963 + 0.4,
      rm = Rm * (0.2 + 0.8 * sqrt((m + 0.5) / Q)),
      f = fm + (A[i] - 0.5) * 1.25,
      r = rm * (0.8 + 0.4 * B[i]);
    const yb = c.base - 0.08 + 0.34 * pow(rm / Rm, 1.5) * (0.4 + 0.6 * C[i]) + 0.05 * (D[i] - 0.5),
      sobe = 0.1 + 0.1 * (rm / Rm);
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j];
      if (s < 0.2) {
        const q = s / 0.2;
        P[k] = 0.013 * cos(i * 2.4) + vai * 0.12 * q;
        P[k + 1] = mix(1.32, 0.6, q);
        P[k + 2] = 0.013 * sin(i * 2.4);
        continue;
      }
      const q = (s - 0.2) / 0.8,
        ab = 1 - pow(1 - min(1, q * 1.7), 2.6),
        jt = sst(0.45, 1, q) * 0.72;
      const fx = mix(f, fm, jt),
        rx = mix(r, rm, jt);
      P[k] = cos(fx) * rx * ab + 0.013 * cos(i * 2.4) * (1 - ab) + vai * (0.12 + 0.5 * q * q);
      P[k + 1] = 0.6 + sobe * 4 * q * max(0, 1 - q * 2.1) - (0.6 - yb) * pow(q, 1.75);
      P[k + 2] = sin(fx) * rx * ab * 0.85 + 0.013 * sin(i * 2.4) * (1 - ab);
    }
  }
}

/* Intensidade: a torção. Fios retos entre dois aros que giram ao contrário. */
function torcao(P, t, c) {
  const tor = 2.62 + 0.2 * sin(t * 1.9),
    g = t * 0.95,
    R = min(0.42, c.a * 0.92);
  for (let i = 0, k = 0; i < N; i++) {
    const f = TAU * U[i] + (i & 1 ? 0.02 : 0),
      f1 = f + g,
      f2 = f + g + (i & 1 ? tor : -tor * 0.92);
    const x1 = R * cos(f1),
      z1 = R * sin(f1),
      x2 = R * 1.02 * cos(f2),
      z2 = R * 1.02 * sin(f2);
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        vib = 0.01 * sin(PI * s) * sin(t * 38 + i * 2.4);
      P[k] = mix(x1, x2, s) + vib;
      P[k + 1] = mix(0.76, -0.5, s);
      P[k + 2] = mix(z1, z2, s);
    }
  }
}

/* Confusão: o emaranhado. Cada fio muda de ideia em pontos diferentes. */
function emaranhado(P, t, c) {
  const rx = min(0.46, c.a * 0.98);
  for (let i = 0, k = 0; i < N; i++) {
    const v = 1.6 + 4.2 * A[i],
      o = t * (0.05 + 0.08 * B[i]) + 20 * C[i],
      g = i % 3,
      R = 0.5 + 0.62 * D[i] * D[i] + (B[i] > 0.93 ? 0.5 : 0),
      duro = i % 5 < 2;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j] * v + o,
        r = duro ? quina : ruido;
      const a = r(i, s),
        b = r(i + 401, s * 1.07 + 3.1),
        d = r(i + 811, s * 0.9 + 7.7);
      P[k] = rx * R * a * 1.25 + 0.055 * (g - 1);
      P[k + 1] = 0.12 + 0.72 * R * b * 1.12 + 0.05 * (g - 1);
      P[k + 2] = 0.4 * R * d;
    }
  }
}

/* Nostalgia: uma franja antiga, em bico, com a própria sombra atrasada. */
function franja(P, t, c) {
  const w = c.w * 0.86,
    v1 = 0.11 * sin(t * 0.62),
    v2 = 0.11 * sin(t * 0.62 - 0.55);
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      par = i & 1,
      v = par ? v1 : v2,
      x0 = -w + 2 * w * u;
    const deg = floor(abs(u - 0.5) * 14) / 7,
      yb = mix(c.base - 0.05, 0.34, deg) + 0.03 * (A[i] - 0.5);
    const L = 1.32 - yb;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        a = v * (0.35 + 0.65 * s);
      P[k] = x0 + L * s * sin(a) * 0.55 + (par ? 0.012 : -0.012);
      P[k + 1] = 1.32 - L * s * cos(a);
      P[k + 2] = (par ? 0.05 : -0.09) + 0.012 * sin(u * 40) * s;
    }
  }
}

/* Raiva: tudo sai do mesmo ponto. */
const DIR = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
  const y = 1 - (2 * (i + 0.5)) / N,
    r = sqrt(1 - y * y),
    f = i * 2.399963;
  DIR[i * 3] = r * cos(f);
  DIR[i * 3 + 1] = y;
  DIR[i * 3 + 2] = r * sin(f);
}
function espinho(P, t, c) {
  const cx = 0,
    cy = 0.14;
  for (let i = 0, k = 0; i < N; i++) {
    const dx = DIR[i * 3],
      dy = DIR[i * 3 + 1],
      dz = DIR[i * 3 + 2],
      b = B[i];
    const pul = pow(max(0, sin(t * 2.3 + A[i] * 1.2)), 6);
    const Lx = (0.26 + 0.62 * b * b + (b > 0.9 ? 0.45 : 0)) * (1 + 0.07 * pul);
    const q1 = 0.18 + 0.5 * C[i],
      q2 = q1 + 0.16,
      z1 = 0.022 * (D[i] - 0.5) * 2;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        r = 0.012 + Lx * s,
        q = s < q1 ? 0 : s < q2 ? (s - q1) / (q2 - q1) : 1;
      const zig = z1 * q * (s < q2 ? 1 : 1) + 0.003 * sin(t * 47 + i);
      P[k] = cx + dx * r - dy * zig;
      P[k + 1] = cy + dy * r + dx * zig;
      P[k + 2] = dz * r;
    }
  }
}

/* Medo: a fresta. Todos os fios encostados uns nos outros, tremendo. */
function fresta(P, t, c) {
  const cx = (c.foge || 0) + c.a * 0.46,
    wf = 0.026 + 0.004 * sin(t * 0.9),
    res = 0.5 + 0.5 * sin(t * 1.3);
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      x0 = (u - 0.5) * 2 * wf,
      tr = 0.003 * sin(t * 31 + i * 1.9) + 0.002 * sin(t * 23 + i),
      fino = A[i] > 0.9 ? 1 : 0;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        cur = -0.05 * sin(s * 3.3 + 0.5) + 0.012 * sin(s * 7 + t * 0.8);
      P[k] =
        cx +
        cur +
        x0 * (1 + 0.5 * s * s) +
        tr * (0.4 + 0.6 * sin(s * 9 + i)) +
        fino * (B[i] - 0.5) * 0.16 * s * s * (1 + 0.3 * res);
      P[k + 1] = mix(1.32, -0.6 + 0.1 * C[i] * C[i], s);
      P[k + 2] = (C[i] - 0.5) * 0.06;
    }
  }
}

/* Ansiedade: fio esticado de ponta a ponta, tremendo, com o espaço apertando e soltando. */
function cordas(P, t, c) {
  const w = c.a * 1.16;
  for (let i = 0, k = 0; i < N; i++) {
    const par = i & 1,
      q = floor(i / 2),
      u = (q + 0.5) / (N / 2);
    const ap = u + 0.03 * sin(u * 21 + t * 1.7) + 0.018 * sin(u * 47 - t * 2.9) + (par ? 0.006 * sin(t * 0.8) : 0);
    const x0 = (-w + 2 * w * ap) * (par ? 1 : 1.13),
      z = par ? 0.1 : -0.32,
      am = 0.0034 + 0.004 * A[i];
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j];
      P[k] = x0 + am * sin(PI * s) * sin(t * 44 + i * 2.1 + s * 6);
      P[k + 1] = mix(1.32, -1.25, s);
      P[k + 2] = z;
    }
  }
}

/* Vazio: os fios foram para as beiradas. Ficou um. */
function vao(P, t, c) {
  const w = c.a * 1.05;
  for (let i = 0, k = 0; i < N; i++) {
    const so = i === 183,
      u = U[i],
      l = u < 0.5 ? -1 : 1,
      d = abs(u - 0.5) * 2;
    const x0 = so ? 0.0 : l * (w * 0.86 + d * d * w * 0.36),
      yb = so ? c.base + 0.22 : -0.78 + 0.05 * A[i];
    const v = so ? 0.02 * sin(t * 0.5) : 0;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j];
      P[k] = x0 + v * s * s + (so ? 0 : -l * 0.03 * sin(PI * s) * (1 - d));
      P[k + 1] = mix(1.32, yb, s);
      P[k + 2] = so ? 0.12 : 0.05 * sin(u * 60) + 0.05;
    }
  }
}

/* Amor: dois feixes que vêm de longe e se enrolam. */
function tranca(P, t, c) {
  const g = t * 0.34,
    larg = min(0.4, c.a * 0.84);
  for (let i = 0, k = 0; i < N; i++) {
    const l = i & 1,
      q = floor(i / 2) / (N / 2),
      r = 0.086 * sqrt((q * 7.13) % 1),
      f = q * TAU * 61.8;
    const cr = r * cos(f),
      sr = r * sin(f),
      sg = l ? 1 : -1,
      abre = 0.06 * (A[i] - 0.5);
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        une = sst(0.02, 0.4, s),
        h = une * (s - 0.18) * 11.2 + g + (l ? 0 : PI);
      const R = 0.078 * une * (1 - 0.12 * s),
        solta = sst(0.86, 1, s);
      const cx = mix(sg * larg, 0, une) + R * cos(h),
        cz = R * sin(h);
      const esp = mix(1.15, 0.8, une) + solta * 0.9;
      P[k] = cx + cr * cos(h * 0.6) * esp + abre * (1 - une);
      P[k + 1] = mix(1.28, c.base - 0.06 - 0.05 * B[i] * solta, s) + sr * esp * 0.22;
      P[k + 2] = cz + sr * cos(h * 0.6) * esp;
    }
  }
}

/* Saudade: o vento leva os fios para fora do quadro. */
function vento(P, t, c) {
  const L = c.a * 2 + 0.55,
    x0 = -c.a - 0.18;
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i] - 0.5,
      q = B[i] - 0.5,
      La = L * (0.72 + 0.36 * A[i]);
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j],
        o = 4.4 * s - t * 0.85 + u * 2.0,
        am = 0.012 + 0.105 * s,
        ab = 0.055 + 0.8 * pow(s, 1.25);
      P[k] = x0 + La * s;
      P[k + 1] = 0.5 + u * ab + am * sin(o) + 0.032 * s * sin(o * 2.1 + q * 3.0) + 0.1 * q * s * s - 0.1 * s * s;
      P[k + 2] = 0.04 * (C[i] - 0.5) + 0.22 * sin(o * 0.8 + u * 3.4) * s + 0.16 * q * s;
    }
  }
}

/* Esperança: nascem do chão e procuram a luz. */
function broto(P, t, c) {
  const chao = c.chao,
    lar = min(1, c.a / 0.46);
  for (let i = 0, k = 0; i < N; i++) {
    const r = sqrt((i + 0.5) / N),
      f = i * 2.399963,
      bx = 0.085 * r * cos(f),
      bz = 0.085 * r * sin(f);
    const an = (0.14 + 0.56 * r) * lar,
      H = (0.8 + 0.46 * (1 - r) + 0.16 * A[i]) * (0.97 + 0.03 * sin(t * 0.5 + i)),
      pende = 0.05 * r * r;
    const cf = cos(f),
      sf = sin(f);
    for (let j = 0; j < M; j++, k += 3) {
      const s = 1 - S[j],
        ab = sin(an * pow(s, 0.9) * 1.15) * H * 0.62,
        sv = 0.022 * sin(t * 0.8 + f * 0.5 + s * 2.2) * s;
      P[k] = bx + cf * ab + 0.13 * s * s * s + sv;
      P[k + 1] = chao + H * s - pende * s * s * s * s * 1.2;
      P[k + 2] = bz + sf * ab * 0.8 + 0.06 * s * s;
    }
  }
}

/* Cansaço: fio comprido demais, amontoado no chão. */
function monte(P, t, c) {
  const chao = c.chao + 0.055,
    w = c.w * 0.3;
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      x0 = -w + 2 * w * u,
      sfi = 0.42 + 0.07 * (A[i] - 0.5),
      res = 0.01 * sin(t * 0.5 + u * 2),
      al = 0.16 * B[i] * B[i];
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j];
      if (s < sfi) {
        const q = s / sfi,
          ba = sin(q * PI * 1.15) * 0.1;
        P[k] =
          -0.12 +
          x0 * (1.25 - 0.75 * sin(q * PI * 0.62)) +
          0.2 * q * q +
          ba * (0.8 + 0.5 * u) +
          0.02 * ruido(i, q * 3) * q +
          res * q;
        P[k + 1] = mix(1.32, chao + al, q);
        P[k + 2] = 0.07 * sin(u * 13 + 1) * (1 - 0.5 * q) + 0.05 * q;
      } else {
        const q = (s - sfi) / (1 - sfi),
          v = q * 4.6 + 2 * C[i],
          cai = pow(1 - q, 1.7);
        const px = 0.08 + x0 * 0.35,
          e = sst(0, 0.22, q);
        P[k] = px + e * (0.34 * ruido(i + 90, v) * (0.55 + 0.6 * D[i]) + 0.12 * (u - 0.5)) + (1 - e) * 0.02;
        P[k + 1] = chao + 0.01 + al * cai + 0.06 * B[i] * abs(sin(v * 2.1 + i)) * (1 - q * 0.7);
        P[k + 2] = 0.02 + e * (0.26 * ruido(i + 211, v + 2) + 0.14);
      }
    }
  }
}

export const FORMAS = {
  neutro: cortina,
  tranquilidade: rede,
  alegria: saia,
  melancolia: mechas,
  intensidade: torcao,
  confusao: emaranhado,
  nostalgia: franja,
  raiva: espinho,
  medo: fresta,
  ansiedade: cordas,
  vazio: vao,
  amor: tranca,
  saudade: vento,
  esperanca: broto,
  cansaco: monte
};

/* Lençol: os fios lado a lado, de ponta a ponta, para receber uma foto. */
export function lencol(P, t, c) {
  const w = c.a * 1.03;
  for (let i = 0, k = 0; i < N; i++) {
    const u = U[i],
      x0 = -w + 2 * w * u;
    for (let j = 0; j < M; j++, k += 3) {
      const s = S[j];
      P[k] = x0 + 0.003 * sin(t * 0.5 + u * 5 + s * 3);
      P[k + 1] = mix(1.32, c.fimLencol ?? -0.62, s) + (j === M - 1 ? 0.02 * (A[i] - 0.5) : 0);
      P[k + 2] = 0.012 * sin(u * 23 + t * 0.3) * (0.4 + s);
    }
  }
}
