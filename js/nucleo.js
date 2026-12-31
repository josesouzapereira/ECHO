/* As partes vivas, criadas uma vez só. */
import { Fios } from './fios.js';
import { Som } from './som.js';
import { Cofre } from './cofre.js';
import { Mao, Decide, Eco } from './gesto.js';
import { Ano } from './ano.js';
import { Spotify } from './musica.js';
import { ATM, SENTIMENTOS } from './atmosferas.js';
import { E, veste } from './base.js';
import { tintaTear } from './tinta.js';

export const V = {}; // fios, som, cofre, mao, decide, eco, ano, spotify
export function cria(tela) {
  V.fios = new Fios(tela, { denso: 2 });
  V.som = new Som();
  V.cofre = new Cofre('echo');
  V.mao = new Mao();
  V.decide = new Decide();
  V.eco = new Eco(V.fios);
  V.ano = new Ano(V.fios);
  V.spotify = new Spotify({ le: k => V.cofre.le(k), poe: (k, v) => V.cofre.poe(k, v) });
  return V;
}
export const guardaAjustes = () => V.cofre.poe('ajustes', E.aj);

let tear;
/* tudo que muda quando a atmosfera muda */
export function mudaAtm(nome, { ja = false, roupa = true, som = true } = {}) {
  E.atm = nome;
  V.ano.some();
  V.fios.destinge();
  V.fios.escrAlvo = 0;
  V.fios.vai(nome, { ja });
  if (ATM[nome].fio.tear && !E.aj.cores?.[nome])
    V.fios.tinge((tear ||= tintaTear()), [0, 0.18, 1, 0.82], { desliza: 0.035, ja });
  if (nome === 'neutro') V.fios.marca({ ja });
  if (som) V.som.vai(nome);
  if (roupa) veste(nome);
}
export const moderado = () => matchMedia('(prefers-reduced-motion: reduce)').matches || E.aj.quieto;
export function aplicaLuz() {
  const l = E.aj.luz || 'auto',
    noite = l === 'noite' || (l === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  V.fios.escuroAlvo = (noite ? 0.6 : 1) * (E.aj.quieto ? 0.88 : 1);
  document.body.classList.toggle('noite', noite);
}
export function aplicaQuieto() {
  document.body.classList.toggle('quieto', !!E.aj.quieto);
  V.fios.mexe = moderado() ? 0.28 : 1;
  aplicaLuz();
}

/* ---------- atmosferas do jeito da pessoa ---------- */
const ORIG = structuredClone(
    Object.fromEntries(SENTIMENTOS.map(n => [n, { fundo: ATM[n].fundo, marca: ATM[n].marca, ui: ATM[n].ui }]))
  ),
  ORIGCOR = Object.fromEntries(SENTIMENTOS.map(n => [n, ATM[n].fio.cor]));
export const TINTES = [
  ['Algodão cru', '#d9ccb2'],
  ['Alvejado', '#e9e6dd'],
  ['Cúrcuma', '#e6a019'],
  ['Macela', '#cfc27a'],
  ['Pau-brasil', '#c9341a'],
  ['Cochonilha', '#a5102f'],
  ['Garança', '#dfa198'],
  ['Campeche', '#6b3f7a'],
  ['Anil claro', '#a9c1c4'],
  ['Anil fundo', '#26396f'],
  ['Jenipapo', '#1b2634'],
  ['Erva-mate', '#5c7f3a'],
  ['Nogueira', '#7a4d2b'],
  ['Ferro', '#5b6670']
];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
  hx = r =>
    '#' +
    r
      .map(v =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0')
      )
      .join(''),
  mist = (a, b, k) => {
    const x = rgb(a),
      y = rgb(b);
    return hx(x.map((v, i) => v + (y[i] - v) * k));
  };
const lum = c => {
  const [r, g, b] = rgb(c).map(v => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a, b) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
export function aplicaCores() {
  for (const n of SENTIMENTOS) {
    const c = E.aj.cores?.[n],
      a = ATM[n];
    if (!c) {
      a.fundo = ORIG[n].fundo;
      a.marca = ORIG[n].marca;
      a.ui = ORIG[n].ui;
      a.fio.cor = ORIGCOR[n];
      continue;
    }
    const claro = lum(c.fundo) > 0.19,
      esc = '#14110f',
      cla = '#faf5e8';
    a.fundo = c.fundo;
    a.marca = c.fio;
    a.fio.cor = (i, u, x, y) => [mist(c.fio, '#ffffff', 0.22 * x), mist(c.fio, '#000000', 0.3 * y), 0.3, 1.1];
    const folha = claro ? mist(c.fundo, '#ffffff', 0.72) : mist(c.fundo, '#000000', 0.42);
    a.ui = {
      chao: claro ? mist(c.fundo, esc, 0.9) : cla,
      papel: folha,
      tinta: claro ? esc : cla,
      acao: claro ? mist(c.fundo, esc, 0.82) : cla,
      acaoT: claro ? cla : esc,
      ...(ORIG[n].ui.faixa ? { faixa: c.fundo } : {})
    };
  }
}
export function aplicaGestos() {
  V.mao.meus = {};
  for (const n in E.aj.gestos || {}) V.mao.ensina(n, E.aj.gestos[n]);
}
