/* O papel. Cada sentimento é uma cor de papel e um jeito de marcar a folha.
   O relevo vem em cinza (luz traçada antes, na oficina) e é tingido aqui, na cor que a pessoa escolher. */
import { E, $, h } from './base.js';

/* cor em OKLCH: claridade, força, matiz */
export const SENT = {
  alegria: { nome: 'Alegria', cor: [0.83, 0.16, 84], frase: 'Aberta em leque.' },
  ansiedade: { nome: 'Ansiedade', cor: [0.755, 0.15, 58], frase: 'Sanfona apertada.' },
  intensidade: { nome: 'Intensidade', cor: [0.575, 0.205, 31], frase: 'Dobra de quina viva.' },
  raiva: { nome: 'Raiva', cor: [0.37, 0.13, 25], frase: 'Amassada e aberta de novo.' },
  amor: { nome: 'Amor', cor: [0.8, 0.085, 8], frase: 'Fechada como carta.' },
  nostalgia: { nome: 'Nostalgia', cor: [0.745, 0.07, 70], frase: 'Papel de pão.' },
  confusao: { nome: 'Confusão', cor: [0.775, 0.112, 108], frase: 'Mapa dobrado errado.' },
  esperanca: { nome: 'Esperança', cor: [0.47, 0.1, 153], frase: 'Abre com um puxão só.' },
  tranquilidade: { nome: 'Tranquilidade', cor: [0.83, 0.04, 212], frase: 'Uma dobra só.' },
  saudade: { nome: 'Saudade', cor: [0.385, 0.15, 265], frase: 'Carbono de uma carta.' },
  melancolia: { nome: 'Melancolia', cor: [0.45, 0.07, 276], frase: 'Papel de seda.' },
  medo: { nome: 'Medo', cor: [0.27, 0.028, 200], frase: 'Dobrada até ficar pequena.' },
  cansaco: { nome: 'Cansaço', cor: [0.74, 0.012, 85], frase: 'Papel que perdeu o corpo.' },
  vazio: { nome: 'Vazio', cor: [0.945, 0.003, 240], frase: 'A marca de uma foto que saiu.' }
};
const TIRA = [
  'tranquilidade',
  'alegria',
  'melancolia',
  'intensidade',
  'confusao',
  'nostalgia',
  'raiva',
  'medo',
  'ansiedade',
  'vazio',
  'amor',
  'saudade',
  'esperanca',
  'cansaco'
];
/* onde olhar em cada folha quando ela aparece numa faixa fina */
const FAIXA = { amor: 0.5, vazio: 0.46, tranquilidade: 0.475, saudade: 0.36, cansaco: 0.2, intensidade: 0.4, alegria: 0.3 };

/* a pessoa pode renomear, trocar o papel, esconder e criar os dela */
export function sent(id) {
  const s = SENT[id],
    m = E.aj.sent?.[id] || {};
  if (!s && !m.nome) return null;
  return {
    id,
    nome: m.nome || s.nome,
    cor: m.cor || s?.cor || SENT.vazio.cor,
    relevo: m.relevo || (s ? id : 'vazio'),
    frase: s?.frase || '',
    meu: !s
  };
}
export const todos = () => [...Object.keys(SENT), ...Object.keys(E.aj.sent || {}).filter(k => !SENT[k] && !E.aj.sent[k].fora)];
export const visiveis = () =>
  todos()
    .filter(k => !E.aj.sent?.[k]?.fora)
    .map(sent);

/* ---------- cor ---------- */
export function linear([L, C, H]) {
  const a = C * Math.cos((H * Math.PI) / 180),
    b = C * Math.sin((H * Math.PI) / 180),
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ].map(v => Math.min(1, Math.max(0, v)));
}
const gama = v => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const srgb = c => linear(c).map(gama);
export const hex = c =>
  '#' +
  srgb(c)
    .map(v =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
const lum = c => {
  const [r, g, b] = linear(c);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/* ---------- luz do quarto: de noite o papel é o mesmo, com menos luz em cima ---------- */
const escuro = matchMedia('(prefers-color-scheme: dark)');
export const noite = () => (E.aj.luz === 'noite' ? true : E.aj.luz === 'dia' ? false : escuro.matches);
export const luzMuda = f => escuro.addEventListener?.('change', f);
/* com pouca luz o amarelo puxa para o laranja, não para o verde */
const baixa = ([L, C, H]) => (noite() ? [L < 0.5 ? L * 0.84 : L * 0.82, C * 0.88, H > 64 && H < 100 ? H - 9 : H] : [L, C, H]);
const FOLHA = () => (noite() ? [0.275, 0.007, 250] : [0.953, 0.003, 240]);
const VERSO = () => (noite() ? [0.215, 0.007, 250] : [0.965, 0.003, 240]);

/* papel e tinta: a tinta é a que mais aparece naquele papel */
export function tons(cor) {
  const p = baixa(cor),
    esc = [0.2, Math.min(0.055, p[1] * 0.6), p[2]],
    cla = [0.978, Math.min(0.014, p[1] * 0.2), p[2]],
    t = contraste(p, esc) >= contraste(p, cla) ? esc : cla;
  return { papel: p, tinta: t };
}
/* atrás da hora do celular, que é sempre branca: papel escuro passa por baixo; papel claro começa logo depois */
export function alto(papel, verso, eco) {
  const t = verso ? { papel: VERSO(), tinta: [0.2, 0.01, 260] } : eco ? avesso(eco) : cores(papel);
  document.body.style.setProperty(
    '--faixa',
    t.papel[0] > 0.6 ? hex([0.2, Math.min(0.05, t.tinta[1]), t.tinta[2]]) : 'transparent'
  );
}
export const cores = id =>
  id ? tons(sent(id)?.cor || SENT.vazio.cor) : { papel: FOLHA(), tinta: noite() ? [0.93, 0.004, 250] : [0.2, 0.01, 260] };
const vars = t => `--papel:${hex(t.papel)};--tinta:${hex(t.tinta)};--claro:${t.tinta[0] > 0.5 ? 0 : 1}`;
/* folha nova: branca, mas a tinta do último dia aparece de leve pelo avesso */
export function avesso(id) {
  const s = id && sent(id);
  if (!s) return cores(null);
  const [L, C, H] = s.cor,
    n = noite();
  return {
    papel: n ? [0.3, Math.min(0.045, C * 0.5), H] : [Math.max(0.885, 0.93 - (0.9 - L) * 0.05), Math.min(0.036, C * 0.3), H],
    tinta: n ? [0.93, 0.006, H] : [0.2, Math.min(0.04, C * 0.5), H]
  };
}
export const tintaDoAvesso = id => {
  const [L, C, H] = sent(id).cor;
  return hex(noite() ? [Math.max(L, 0.6), C, H] : [Math.min(L, 0.58), Math.max(C, 0.02) * 1.1, H]);
};
/* veste um pedaço da folha com o papel de um sentimento */
export const papelDe = id => (id && sent(id) ? `${vars(cores(id))};--mini:var(--r-${id})` : `${vars(cores(null))};--mini:none`);
export function tema(id, eco = null) {
  const s = document.documentElement.style,
    v = VERSO(),
    n = noite(),
    t = id ? cores(id) : avesso(eco);
  for (const x of vars(t).split(';')) {
    const [k, w] = x.split(':');
    s.setProperty(k, w);
  }
  s.setProperty('--verso', hex(v));
  s.setProperty('--vtinta', n ? '#e9ebee' : '#16191e');
  s.setProperty('--vsuave', n ? '#a3a9b1' : '#565c66');
  s.setProperty('--vlinha', n ? '#e9ebee2e' : '#16191e26');
  document.documentElement.dataset.luz = n ? 'noite' : 'dia';
  document.documentElement.dataset.papel = id || 'nenhum';
  $('meta[name=theme-color]').content = hex(t.papel);
}

/* ---------- tingir o relevo ---------- */
/* devolve, para cada cinza do relevo, a cor e a transparência da película */
function tinge(cor, opaco) {
  const p = tons(cor),
    [L, C, H] = p.papel,
    bl = linear(p.papel),
    B = bl.map(gama),
    S = srgb([Math.max(0.1, L * 0.26), Math.min(C * 0.8, 0.075), H]),
    K = srgb([Math.min(0.985, L + 0.3 + (L < 0.5 ? 0.1 : 0)), C * (L < 0.6 ? 0.62 : 0.5), H]),
    dS = S.map((v, i) => v - B[i]),
    dK = K.map((v, i) => v - B[i]),
    mS = dS.reduce((s, v) => s + v * v, 0) || 1e-6,
    mK = Math.max(
      dK.reduce((s, v) => s + v * v, 0),
      0.02
    ),
    escura = p.tinta[0] < 0.5,
    r = new Uint8ClampedArray(1024);
  for (let i = 0; i < 256; i++) {
    const s = (i / 255) * 1.8,
      q = Math.max(0, s - 1),
      alvo = bl.map(b =>
        gama(
          Math.min(1, s < 1 ? b * s ** (1 + 0.45 * (1 - Math.sqrt(b))) : b * (1 + 0.9 * q) + (0.16 * q + 0.5 * q * q) * (1 - b))
        )
      ),
      d = s < 1 ? dS : dK,
      m = s < 1 ? mS : mK;
    let a = Math.min(1, Math.max(0, alvo.reduce((t, v, k) => t + (v - B[k]) * d[k], 0) / m));
    /* a sombra e a luz não podem comer a letra impressa */
    a *= s < 1 ? (escura ? 0.8 : 0.95) : escura ? 0.9 : 0.54;
    const c = s < 1 ? S : K;
    for (let k = 0; k < 3; k++) r[i * 4 + k] = 255 * (opaco ? B[k] + (c[k] - B[k]) * a : c[k]);
    r[i * 4 + 3] = opaco ? 255 : 255 * a;
  }
  return r;
}
function aplica(g, w, a, t) {
  const im = g.getImageData(0, 0, w, a),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = d[i] * 4;
    d[i] = t[k];
    d[i + 1] = t[k + 1];
    d[i + 2] = t[k + 2];
    d[i + 3] = t[k + 3];
  }
  g.putImageData(im, 0, 0);
}
const img = {},
  foi = new Set();
const carrega = u =>
  (img[u] ||= new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => (foi.add(u), ok(i));
    i.onerror = () => {
      delete img[u];
      no(new Error(u));
    };
    i.src = new URL('../papeis/' + u, import.meta.url);
  }));

/* todas as miniaturas de uma vez; viram variáveis de CSS e chegam sozinhas a quem usa */
let vez = 0;
const urls = [];
export async function miniaturas() {
  const eu = ++vez,
    tira = await carrega('miniaturas.webp').catch(() => null);
  if (!tira) return;
  const w = 168,
    a = 237,
    novas = [];
  await Promise.all(
    todos().map(async id => {
      const s = sent(id),
        c = document.createElement('canvas');
      c.width = w;
      c.height = a;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(tira, Math.max(0, TIRA.indexOf(s.relevo)) * w, 0, w, a, 0, 0, w, a);
      aplica(g, w, a, tinge(s.cor, true));
      const b = await new Promise(o => c.toBlob(o, 'image/jpeg', 0.9));
      if (eu !== vez) return;
      const u = URL.createObjectURL(b);
      novas.push(u);
      document.documentElement.style.setProperty('--r-' + id, `url(${u})`);
    })
  );
  if (eu === vez) {
    const velhas = urls.splice(0, urls.length, ...novas);
    setTimeout(() => velhas.forEach(u => URL.revokeObjectURL(u)), 4000);
  }
}

/* relevo grande, por cima da letra: a palavra fica impressa no papel marcado */
export function relevo(id, { foco = 0.42, faixa = false, forca = 1 } = {}) {
  const s = sent(id),
    c = h('canvas', { class: 'relevo' + (s && foi.has(s.relevo + '.webp') ? ' ja' : ''), 'aria-hidden': 'true' });
  if (!s || E.aj.quieto) return c;
  const pinta = async () => {
    const im = await carrega(s.relevo + '.webp').catch(() => null);
    if (!im || !c.isConnected) return;
    const w = c.offsetWidth,
      a = c.offsetHeight;
    if (!w || !a) return;
    const dp = Math.min(devicePixelRatio || 1, 2),
      k = faixa ? 800 / Math.max(w, 390) : Math.min(800 / w, 1131 / a),
      sw = w * k,
      sh = a * k,
      W = Math.round(Math.min(sw, w * dp)),
      A = Math.round((W / w) * a);
    if (c._t === W + 'x' + A) return;
    c._t = W + 'x' + A;
    c.width = W;
    c.height = A;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(
      im,
      (800 - sw) * (faixa ? 0 : 0.5),
      (1131 - sh) * (faixa ? (FAIXA[s.relevo] ?? 0.4) : foco),
      sw,
      sh,
      0,
      0,
      W,
      A
    );
    aplica(g, W, A, tinge(s.cor, false));
    c.style.opacity = forca;
  };
  c._pinta = pinta;
  RO.observe(c);
  return c;
}
const RO = new ResizeObserver(L => L.forEach(x => (x.target.isConnected ? x.target._pinta?.() : RO.unobserve(x.target))));

/* ---------- tamanho de letra que enche uma caixa sem estourar: mede as palavras e simula as linhas ---------- */
let regua = null;
const larg = new Map();
function largura(p, peso) {
  const k = peso + p;
  if (!larg.has(k)) {
    if (larg.size > 8000) larg.clear();
    regua ||= document.createElement('canvas').getContext('2d');
    regua.font = `${peso} 100px ECHO, Georgia, serif`;
    larg.set(k, regua.measureText(p).width);
  }
  return larg.get(k);
}
export function corpo(txt, w, a, max = 64, min = 13, { peso = 900, alt = 0.92, ls = -0.025 } = {}) {
  const L = txt
      .slice(0, 600)
      .split('\n')
      .map(l => l.split(/\s+/).filter(Boolean)),
    cabe = f => {
      const k = (f / 100) * (f < 30 ? 1.06 : 1.015),
        e = largura(' ', peso) * k;
      let n = 0;
      for (const P of L) {
        let x = 0;
        n++;
        for (const p of P) {
          const q = (largura(p, peso) + p.length * ls * 100) * k;
          if (q > w) return false;
          if (x && x + e + q > w) {
            n++;
            x = q;
          } else x += (x ? e : 0) + q;
        }
      }
      return n * alt * f <= a;
    };
  let x = min,
    y = max;
  if (cabe(max)) return max;
  while (y - x > 0.4) {
    const m = (x + y) / 2;
    cabe(m) ? (x = m) : (y = m);
  }
  return Math.round(x * 10) / 10;
}
/* texto de alguém numa caixa: letra pesada quando é pouco, letra de ler quando é muito */
export function letra(txt, w, a, max, min) {
  let f = corpo(txt, w, a, max, min, { peso: 860, alt: 1.05, ls: -0.012 });
  const forte = f > 23;
  if (!forte) f = corpo(txt, w, a, 23, min, { peso: 640, alt: 1.16, ls: 0 });
  return { f, forte, n: Math.max(1, Math.floor((a + 1) / (f * (forte ? 1.04 : 1.15)))) };
}
