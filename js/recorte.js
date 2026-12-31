/* O corte das etiquetas. Todo botão tem os mesmos 46 pontos; cada atmosfera puxa os pontos para um lado. */
const { sin, PI, abs, min, pow, floor } = Math;
const MG = 12; // quanto a etiqueta pode passar da caixa
const acaso = k => {
  const x = sin(k * 127.1 + 3.7) * 43758.5453;
  return x - floor(x);
};

export function recorte(estilo, w, h, sem = 1) {
  const p = [];
  for (let i = 0; i < 16; i++) p.push([i / 15, 0, 0]);
  for (let i = 1; i < 9; i++) p.push([1, i / 8, 1]);
  for (let i = 14; i >= 0; i--) p.push([i / 15, 1, 2]);
  for (let i = 7; i > 0; i--) p.push([0, i / 8, 3]);
  const canto = (u, v, r) => {
    // canto redondo de raio r
    let x = u * w,
      y = v * h;
    const cx = x < r ? r : x > w - r ? w - r : x,
      cy = y < r ? r : y > h - r ? h - r : y;
    const dx = x - cx,
      dy = y - cy,
      l = Math.hypot(dx, dy);
    if (dx && dy && l) {
      x = cx + (dx / l) * r;
      y = cy + (dy / l) * r;
    }
    return [x, y];
  };
  const F =
    {
      reto: (u, v) => [u * w, v * h],
      capsula: (u, v, l) => {
        const r = min(h / 2, 30),
          x = u * w,
          dx = x < r ? r - x : x > w - r ? x - (w - r) : 0,
          c = r ? Math.sqrt(Math.max(0, 1 - pow(min(1, dx / r), 2))) : 1;
        return l === 0 || l === 2 ? [x, h / 2 + (v - 0.5) * h * c] : [x, h / 2 + (v - 0.5) * 2 * 0.5];
      },
      saia: (u, v) => [
        w / 2 + (u - 0.5) * (w - 18 + 26 * pow(v, 1.4)),
        v * h + (v > 0.5 ? 5 * sin(u * PI) + 1.5 * sin(u * PI * 7) : -1.5 * sin(u * PI))
      ],
      pende: (u, v) => [w / 2 + (u - 0.5) * (w - 8 * v), v * h + (v > 0.5 ? 9 * sin(u * PI) - 1 : 2.5 * sin(u * PI))],
      cintura: (u, v, l) => [
        u * w + (l === 1 ? -1 : l === 3 ? 1 : 0) * 9 * sin(v * PI),
        v * h + (l === 0 ? 1 : l === 2 ? -1 : 0) * 3.5 * sin(u * PI)
      ],
      partido: (u, v) => {
        const f = v < 0.34 ? 0 : v < 0.68 ? 1 : 2;
        return [u * w + [-6, 7, -3][(f + sem) % 3], v * h];
      },
      degrau: (u, v, l) => {
        const q = u * w,
          e = min(q, w - q),
          d = e < 7 ? 9 : e < 26 ? 4.5 : 0;
        return l === 0 ? [q + (e < 7 ? (u < 0.5 ? 0 : 0) : 0), d] : l === 2 ? [q, h - d] : [q, Math.max(9, min(h - 9, v * h))];
      },
      espinho: (u, v, l, k) => {
        const a = acaso(k + sem * 17),
          f = k % 2 ? 2.5 + a * 6.5 : -2 - a * 2;
        return [u * w + (l === 1 ? f : l === 3 ? -f : (a - 0.5) * 5), v * h + (l === 0 ? -f : l === 2 ? f : (a - 0.5) * 5)];
      },
      encolhe: (u, v) => [6 + u * (w - 12) + (v - 0.5) * -5, 5 + v * (h - 10) + (u - 0.5) * (v < 0.5 ? 5 : -3)],
      pente: (u, v, l, k) => [
        u * w + (l === 1 ? 1 : l === 3 ? -1 : 0) * (k % 2 ? 6 : -4),
        v * h + (l === 0 ? -1 : l === 2 ? 1 : 0) * (k % 2 ? 2 : -1.5)
      ],
      oco: (u, v) => [u * w, v * h],
      curva: (u, v) => {
        const [x, y] = canto(u, v, min(18, h / 2));
        return [x, y + 4.5 * sin(u * PI * 2)];
      },
      vento: (u, v) => [
        u * w + (u > 0.5 ? 11 * (1 - abs(v * 2 - 0.7)) : 0),
        v * h + (v < 0.5 ? 4 * (1 - u) * u * 4 * 0.5 - 3 * u * u : 3 * sin(u * PI * 1.3)) * (u > 0.02 ? 1 : 0)
      ],
      sobe: (u, v) => [u * w, v * h - (v < 0.5 ? 10 * u * u - 1 : 1.5 * sin(u * PI))],
      cede: (u, v) => {
        const [x, y] = canto(u, v, 7);
        return [x + (v - 0.5) * 3, y + (v < 0.5 ? 6 * sin(pow(u, 0.8) * PI) : 9 * sin(pow(u, 0.62) * PI))];
      }
    }[estilo] || (() => [0, 0]);
  return (
    'polygon(' +
    p
      .map(([u, v, l], k) => {
        const [x, y] = F(u, v, l, k);
        return (x + MG).toFixed(1) + 'px ' + (y + MG).toFixed(1) + 'px';
      })
      .join(',') +
    ')'
  );
}
