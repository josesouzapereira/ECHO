/* Peças comuns: estado, montagem de elementos, etiquetas, folhas e avisos. */
import { ATM } from './atmosferas.js';
import { recorte } from './recorte.js';

/* tudo que o app sabe agora */
export const E = {
  tela: 'mao',
  atm: 'neutro',
  presa: null,
  gesto: null,
  reg: null,
  regs: null,
  exemplo: false,
  aj: {},
  ocioso: 0
};
export const PREVIA = !/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname);
export const INSTALADO = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const IPHONE =
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, p = {}, ...f) {
  const e = document.createElement(tag);
  for (const k in p) {
    const v = p[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const x of f.flat(3)) if (x !== null && x !== undefined && x !== false) e.append(x);
  return e;
}
/* etiqueta: o botão do ECHO */
export function et(texto, ao, p = {}) {
  const { class: c = '', ...o } = p;
  return h(
    'button',
    { type: 'button', class: 'et ' + c, onclick: ao, ...o },
    h('i', { class: 'corte', 'aria-hidden': 'true' }),
    h('span', {}, texto)
  );
}
export const muda = (b, texto) => {
  b.lastChild.textContent = texto;
};

/* ---------- vestir a atmosfera ---------- */
let sem = 0;
const RO = new ResizeObserver(L => L.forEach(x => corta1(x.target)));
function corta1(e) {
  const w = e.offsetWidth,
    a = e.offsetHeight;
  if (!w || !a) return;
  e._s ??= ++sem;
  const i = e.firstElementChild;
  if (!i || !i.classList.contains('corte')) return;
  i.style.clipPath = i.style.webkitClipPath = recorte(
    ATM[E.vestida || 'neutro'].corte,
    w,
    a + (e.classList.contains('folha') ? 30 : 0),
    e._s
  );
}
export function corta(raiz = document) {
  raiz.querySelectorAll('.et, .folha').forEach(e => {
    corta1(e);
    RO.observe(e);
  });
}
export function veste(nome) {
  const a = ATM[nome],
    u = a.ui,
    s = document.documentElement.style;
  E.vestida = nome;
  for (const [k, v] of Object.entries({
    '--papel': u.papel,
    '--tinta': u.tinta,
    '--acao': u.acao,
    '--acaoT': u.acaoT,
    '--chao': u.chao,
    '--folha': u.folha || u.papel,
    '--faixa': u.faixa || 'transparent',
    '--g': a.g,
    '--m': a.m,
    '--ls': a.ls,
    '--dur': a.ritmo[0] + 'ms',
    '--curva': a.ritmo[1]
  }))
    s.setProperty(k, v);
  document.documentElement.dataset.corte = a.corte;
  document.body.classList.toggle('faixa', !!u.faixa);
  $('meta[name=theme-color]').content = a.fundo;
  corta();
}

/* ---------- aviso curto ---------- */
let tA;
export function avisa(t, ms = 3600) {
  const a = $('#aviso');
  a.textContent = t;
  a.classList.add('vem');
  clearTimeout(tA);
  tA = setTimeout(() => a.classList.remove('vem'), ms);
}

/* ---------- folhas ---------- */
let F = null;
export const folhaAberta = () => !!F;
/* monta: função que devolve os elementos; é chamada de novo quando a folha troca de conteúdo */
export function folha(rotulo, itens, { fecha = null, trava = false } = {}) {
  const miolo = h('div', { class: 'rola' }, itens);
  if (F) {
    F.aoTrocar?.();
    F.fecha = fecha;
    F.trava = trava;
    F.cx.firstChild.classList.toggle('livre', trava);
    F.aoTrocar = null;
    F.el.setAttribute('aria-label', rotulo);
    F.rola.replaceWith(miolo);
    F.rola = miolo;
  } else {
    const volta = document.activeElement,
      fundo = h('div', { class: 'fundo' + (trava ? ' livre' : '') }),
      el = h(
        'div',
        { class: 'folha', role: 'dialog', 'aria-modal': 'true', 'aria-label': rotulo, tabindex: '-1' },
        h('i', { class: 'corte', 'aria-hidden': 'true' }),
        miolo
      ),
      cx = h('div', {}, fundo, el);
    $('#folhas').append(cx);
    $('#capa').inert = true;
    F = { cx, el, rola: miolo, fecha, trava, volta };
    fundo.addEventListener('click', () => {
      if (!F?.trava) fechaFolha();
    });
    el.getBoundingClientRect();
    requestAnimationFrame(() => cx.classList.add('aberta'));
  }
  corta(F.el);
  F.el.focus({ preventScroll: true });
  return miolo;
}
export function aoTrocar(fn) {
  if (F) F.aoTrocar = fn;
}
export function fechaFolha(quieta) {
  if (!F) return;
  const x = F;
  F = null;
  x.aoTrocar?.();
  x.cx.classList.remove('aberta');
  $('#capa').inert = false;
  setTimeout(() => x.cx.remove(), 420);
  if (x.volta && x.volta.isConnected) x.volta.focus({ preventScroll: true });
  if (!quieta) x.fecha?.();
}
addEventListener('keydown', e => {
  if (!F) return;
  if (e.key === 'Escape' && !F.trava) {
    e.preventDefault();
    fechaFolha();
  }
  if (e.key === 'Tab') {
    const L = [...F.el.querySelectorAll('button, input, textarea, a[href], select')].filter(
      x => !x.disabled && x.offsetParent !== null
    );
    if (!L.length) return;
    const a = L[0],
      z = L[L.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === F.el)) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  }
});

/* ---------- datas, em português ---------- */
export const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const SEM = 'domingo segunda terça quarta quinta sexta sábado'.split(' ');
export const hora = t => {
  const d = new Date(t);
  return d.getHours() + 'h' + String(d.getMinutes()).padStart(2, '0');
};
export const dataCurta = t => {
  const d = new Date(t);
  return (d.getDate() === 1 ? '1º' : d.getDate()) + ' de ' + MESES[d.getMonth()];
};
export const dataLonga = t => {
  const d = new Date(t),
    a = new Date().getFullYear();
  return SEM[d.getDay()] + ', ' + dataCurta(t) + (d.getFullYear() !== a ? ' de ' + d.getFullYear() : '');
};
export function quando(t) {
  const a = new Date(),
    d = new Date(t),
    q = Math.round(
      (new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5
    );
  return q === 0 ? 'hoje, ' + hora(t) : q === 1 ? 'ontem, ' + hora(t) : dataCurta(t) + ', ' + hora(t);
}
export const maius = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const conta = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

/* no iPhone o teclado cobre a tela sem avisar: a folha sobe junto com ele */
if (window.visualViewport) {
  const v = window.visualViewport,
    f = () => {
      const k = Math.max(0, innerHeight - v.height - v.offsetTop);
      document.documentElement.style.setProperty('--tec', (k > 90 ? Math.round(k) : 0) + 'px');
    };
  v.addEventListener('resize', f);
  v.addEventListener('scroll', f);
}
