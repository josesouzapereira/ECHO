/* O que é tingido nos fios (e pintado na parede): a palavra, a foto, o padrão antigo.
   Tudo é desenhado numa tela comum e cada fio pega a sua fatia. */
import { ECO, PAREDE } from './letras.js';

const cria = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/* ECHO quatro vezes, cada mergulho com menos anil. */
export function tintaEco() {
  const W = 732,
    H = 1540,
    c = cria(W, H),
    g = c.getContext('2d'),
    l = ECO.l[0],
    p = new Path2D(l.d);
  const e = (W - 24) / l.w,
    alt = ECO.cap * e,
    passo = (H - alt) / 4;
  [
    ['#1b2a5c', 1],
    ['#47598c', 0.88],
    ['#8792ab', 0.66],
    ['#b3b3b0', 0.5],
    ['#c4bfb2', 0.34]
  ].forEach(([cor, a], k) => {
    g.save();
    g.fillStyle = cor;
    g.globalAlpha = a;
    g.translate(12, alt + k * passo);
    g.scale(e, e);
    g.fill(p);
    g.restore();
  });
  return c;
}

/* A frase que fica escrita na parede, atrás da cortina. */
export function tintaParede() {
  const W = 1024,
    H = 1244,
    c = cria(W, H),
    g = c.getContext('2d'),
    mx = Math.max(...PAREDE.l.map(l => l.w)),
    e = (W * 0.8) / mx,
    alt = PAREDE.cap * e;
  g.fillStyle = '#000';
  PAREDE.l.forEach((l, k) => {
    g.save();
    g.translate(W * 0.1, H * 0.235 + k * alt * 1.62);
    g.scale(e, e);
    g.fill(new Path2D(l.d));
    g.restore();
  });
  return c;
}

/* Losangos de tear, desbotados: o pano da nostalgia. */
export function tintaTear() {
  const W = 366,
    H = 900,
    c = cria(W, H),
    g = c.getContext('2d');
  const cores = ['#4a2a17', '#7b8f84', '#efe0bd', '#9c4a2c'];
  for (let y = 0; y < H; y += 3)
    for (let x = 0; x < W; x += 3) {
      const u = Math.abs(((x / 122) % 1) - 0.5) * 2,
        v = Math.abs(((y / 150) % 1) - 0.5) * 2,
        r = u * 0.5 + v * 0.5,
        f = Math.floor(y / 150);
      let k = r < 0.16 ? 3 : r < 0.3 ? 2 : r < 0.52 ? 1 : r < 0.62 ? 2 : 0;
      if (y % 150 < 9) k = 2;
      if (y % 150 > 141) k = 0;
      g.globalAlpha = 0.82 - 0.5 * (y / H) * 0.6;
      g.fillStyle = cores[(k + (f & 1 && k === 1 ? 2 : 0)) % 4];
      g.fillRect(x, y, 3, 3);
    }
  return c;
}
