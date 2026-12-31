/* Como cada coisa aparece: grande na página do dia, pequena no mural e nos blocos. */
import { h, ic, so, hora, dataCurta, diaDe, avisa } from './base.js';
import { papelDe, sent, letra, relevo } from './papel.js';
import { url, urlJa } from './dados.js';
import { trecho, linkSpotify } from './musica.js';

/* ---------- foto: só sai do cofre quando chega perto da tela ---------- */
const IO = new IntersectionObserver(
  L =>
    L.forEach(x => {
      if (!x.isIntersecting) return;
      IO.unobserve(x.target);
      url(x.target._a).then(u => {
        if (u) x.target.src = u;
        else x.target.classList.add('sem');
      });
    }),
  { rootMargin: '500px' }
);
export function foto(a, alt = 'Foto', cor = '') {
  const i = h('img', { alt, decoding: 'async', style: cor ? 'background:' + cor : '' });
  if (a?.w) {
    i.width = a.w;
    i.height = a.h;
  }
  i.draggable = false;
  i._a = a;
  const ja = urlJa(a);
  if (ja && !a.url) {
    i.className = 'veio';
    i.src = ja;
    return i;
  }
  i.addEventListener('load', () => i.classList.add('veio'));
  IO.observe(i);
  return i;
}
/* sem capa, a música ganha uma feita com as letras do próprio nome */
const PAPEIS = [
  'alegria',
  'intensidade',
  'esperanca',
  'nostalgia',
  'melancolia',
  'amor',
  'ansiedade',
  'confusao',
  'raiva',
  'tranquilidade',
  'medo'
];
export function capa(m) {
  if (m.arte) return foto(m.arte, '');
  if (m.capa) {
    const i = h('img', { src: m.capa, alt: '', class: 'veio', loading: 'lazy' });
    i.addEventListener('error', () => i.replaceWith(letras(m)));
    return i;
  }
  return letras(m);
}
function letras(m) {
  const n = [...(m.titulo + m.artista)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7),
    l = (m.titulo.match(/[\p{L}\p{N}]/gu) || ['?']).slice(0, 3).join('');
  return h(
    'span',
    { class: 'arte pp a' + ((n >>> 5) % 4), style: papelDe(PAPEIS[n % PAPEIS.length]), 'aria-hidden': 'true' },
    h('b', {}, l[0].toUpperCase() + l.slice(1).toLowerCase())
  );
}

/* ---------- som: um de cada vez ---------- */
let tocando = null;
const sessao = t => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = t;
  } catch {}
};
export { sessao };
export function silencia() {
  if (!tocando) return;
  const t = tocando;
  tocando = null;
  t.a.pause();
  t.fim?.();
}
export function toca(u, { fim, anda } = {}) {
  silencia();
  sessao('playback');
  const a = new Audio(u);
  tocando = { a, fim };
  a.addEventListener('ended', silencia);
  a.addEventListener('timeupdate', () => anda?.(a.currentTime));
  return a.play().catch(e => {
    silencia();
    throw e;
  });
}
const min = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
/* a voz desenhada: barras retas, como um corte no papel */
export function onda(P, w = 200, a = 44) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    n = P.length || 1,
    f = q => {
      let d = '';
      for (let i = 0; i < n; i++) {
        const e = Math.max(2.5, P[i] * a);
        d += `M${(((i + 0.5) / n) * w).toFixed(1)} ${((a - e) / 2).toFixed(1)}v${e.toFixed(1)}`;
      }
      return d;
    };
  s.setAttribute('viewBox', `0 0 ${w} ${a}`);
  s.setAttribute('preserveAspectRatio', 'none');
  s.setAttribute('class', 'onda');
  s.setAttribute('aria-hidden', 'true');
  for (const c of ['resto', 'foi']) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', f());
    p.setAttribute('class', c);
    p.setAttribute('stroke-width', Math.max(1.5, (w / n) * 0.55));
    s.append(p);
  }
  s.anda = q => (s.lastChild.style.clipPath = `inset(0 ${(100 - q * 100).toFixed(1)}% 0 0)`);
  s.anda(1);
  return s;
}
export function tocador(au) {
  const o = onda(au.picos || [], 240, 48),
    t = h('span', { class: 'dur' }, min(au.dur || 0));
  let liga = false;
  const b = so('toca', 'Ouvir', async () => {
    if (liga) return silencia();
    const u = await url(au);
    if (!u) return avisa('Não achei esse áudio.');
    liga = true;
    b.replaceChildren(ic('para'));
    b.setAttribute('aria-label', 'Parar');
    o.anda(0);
    toca(u, {
      fim: () => {
        liga = false;
        b.replaceChildren(ic('toca'));
        b.setAttribute('aria-label', 'Ouvir');
        o.anda(1);
      },
      anda: q => o.anda(Math.min(1, q / (au.dur || 1)))
    }).catch(() => avisa('Este navegador não conseguiu tocar.'));
  });
  return h('div', { class: 'tocador' }, b, o, t);
}
/* trinta segundos da música, quando dá */
export function ouveTrecho(m, b) {
  if (b._liga) return silencia();
  b._liga = true;
  const v = b.lastChild.textContent;
  b.lastChild.textContent = 'Parar';
  const fim = () => {
    b._liga = false;
    b.lastChild.textContent = v;
  };
  /* o iPhone só deixa tocar se o áudio nascer no toque: crio agora e dou o endereço depois */
  silencia();
  sessao('playback');
  const a = new Audio();
  tocando = { a, fim };
  a.addEventListener('ended', silencia);
  a.play().catch(() => {});
  trecho(m)
    .then(u => {
      if (tocando?.a !== a) return;
      if (!u) throw 0;
      a.src = u;
      return a.play();
    })
    .catch(() => {
      if (tocando?.a === a) silencia();
      avisa(navigator.onLine === false ? 'Sem internet para ouvir.' : 'Não achei um trecho dessa.');
    });
}

/* ---------- texto, com endereços que abrem ---------- */
export function comLinks(t) {
  return t
    .split(/(https?:\/\/[^\s]+)/g)
    .map((p, i) =>
      i % 2
        ? h(
            'a',
            { href: p, target: '_blank', rel: 'noopener noreferrer', onclick: e => e.stopPropagation() },
            p.replace(/^https?:\/\/(www\.)?/, '').slice(0, 42)
          )
        : p
    );
}
/* pouca palavra ganha letra grande; muita palavra ganha letra de ler */
export const porte = t => (t.length <= 34 ? 'g1' : t.length <= 90 ? 'g2' : t.length <= 240 ? 'g3' : 'g4');

/* ---------- a coisa grande ---------- */
export function miolo(o, { aoTexto = null } = {}) {
  if (o.tipo === 'texto')
    return h(
      'div',
      { class: 'dito ' + porte(o.texto) + (aoTexto ? ' muda' : ''), onclick: aoTexto ? e => aoTexto(e.currentTarget) : null },
      comLinks(o.texto)
    );
  if (o.tipo === 'foto')
    return h('figure', {}, foto(o.foto, o.legenda || 'Foto', o.cor), o.legenda ? h('figcaption', {}, o.legenda) : null);
  if (o.tipo === 'audio') return h('div', {}, tocador(o.audio), o.legenda ? h('p', { class: 'nota' }, o.legenda) : null);
  if (o.tipo === 'sinto') {
    const s = sent(o.sinto);
    return h(
      'div',
      { class: 'faixa', style: papelDe(o.sinto) },
      h('span', {}, s?.nome || 'Outro'),
      relevo(o.sinto, { faixa: true })
    );
  }
  const m = o.musica;
  return h(
    'div',
    { class: 'cancao' },
    h('div', { class: 'capa' }, capa(m)),
    h(
      'div',
      { class: 'diz' },
      h('b', {}, m.titulo),
      m.artista ? h('span', {}, m.artista) : null,
      h(
        'div',
        { class: 'acoes' },
        m.de === 'mao' && !m.artista
          ? null
          : h('button', { type: 'button', class: 'fio', onclick: e => ouveTrecho(m, e.currentTarget) }, h('span', {}, 'Ouvir')),
        h('a', { class: 'fio', href: linkSpotify(m), target: '_blank', rel: 'noopener' }, 'Spotify')
      )
    ),
    o.nota ? h('p', { class: 'nota' }, o.nota) : null
  );
}
export const ecos = o =>
  o.ecos?.length
    ? h(
        'ul',
        { class: 'ecos' },
        o.ecos.map(e => h('li', {}, h('small', {}, dataCurta(diaDe(e.t)) + ', ' + hora(e.t)), h('p', {}, comLinks(e.texto))))
      )
    : null;

/* ---------- a coisa pequena ---------- */
/* w e a: tamanho em pixels, para a letra caber */
export function mini(o, w, a, dia = null) {
  const g = w > 120;
  if (o.tipo === 'foto')
    return h('div', { class: 'mi t-foto' }, foto(w > 230 ? o.foto : o.mini || o.foto, o.legenda || 'Foto', o.cor));
  if (o.tipo === 'sinto') {
    const n = sent(o.sinto)?.nome || '';
    return h(
      'div',
      { class: 'mi t-sinto pp', style: papelDe(o.sinto) },
      h('b', { style: `font-size:${Math.min(g ? 30 : 18, (w - 14) / (n.length * 0.55)).toFixed(1)}px` }, n)
    );
  }
  if (o.tipo === 'texto') {
    const p = g ? 13 : 7,
      { f, forte, n: l } = letra(o.texto, w - p * 2, a - p * 2, g ? 44 : 15, g ? 14 : 8.8);
    return h(
      'div',
      { class: 'mi t-texto pp' + (forte ? ' forte' : ''), style: `${papelDe(dia)};padding:${p}px` },
      h('p', { style: `font-size:${f}px;-webkit-line-clamp:${l}` }, o.texto)
    );
  }
  if (o.tipo === 'audio')
    return h(
      'div',
      { class: 'mi t-audio pp', style: papelDe(dia) },
      onda(o.audio.picos || [], 100, 40),
      h('small', {}, min(o.audio.dur || 0))
    );
  const m = o.musica;
  return h(
    'div',
    { class: 'mi t-musica' + (w > a ? ' deitada' : ''), style: papelDe(dia) },
    h('div', { class: 'capa' }, capa(m)),
    h('div', { class: 'diz' }, h('b', {}, m.titulo), h('span', {}, m.artista))
  );
}
/* em palavras, para quem ouve a tela */
export const emPalavras = o =>
  o.tipo === 'texto'
    ? o.texto.slice(0, 90)
    : o.tipo === 'foto'
      ? 'Foto' + (o.legenda ? ': ' + o.legenda : '')
      : o.tipo === 'audio'
        ? 'Áudio de ' + min(o.audio.dur || 0)
        : o.tipo === 'sinto'
          ? sent(o.sinto)?.nome || ''
          : o.musica.titulo + (o.musica.artista ? ', ' + o.musica.artista : '');
