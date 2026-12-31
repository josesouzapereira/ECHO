/* Peças comuns: estado, montagem de elementos, ícones, datas, avisos, folhas e a pilha de vistas. */

export const E = { aj: {}, exemplo: false, arruma: false };
export const PREVIA = !/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname);
export const INSTALADO = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const IPHONE =
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const calmo = () => !!E.aj.quieto || matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  for (const x of f.flat(4)) if (x !== null && x !== undefined && x !== false) e.append(x);
  return e;
}

/* ---------- ícones: traço reto, como instrução de dobra ---------- */
const TRACO = {
  texto: 'M4 6h16M4 12h16M4 18h9',
  foto: 'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4',
  musica: 'M8.5 18V5l11-2v13M4 16.500h4.500V20H4zM15 14.500h4.500V18H15z',
  audio: 'M3 10v4M7.500 7v10M12 3v18M16.500 7v10M21 10v4',
  sinto: 'M3 3h18v18H3zM3 3l18 18M12 12l9-9M3 14l9-2',
  lista: 'M3 4h5v5H3zM3 15h5v5H3zM12 6.500h9M12 17.500h9',
  titulo: 'M4 5h16M12 5v15',
  pagina: 'M5 3h9l5 5v13H5zM14 3v5h5',
  volta: 'M14.500 4L6.500 12l8 8',
  vai: 'M9.500 4l8 8-8 8',
  fecha: 'M5 5l14 14M19 5L5 19',
  mais: 'M12 4v16M4 12h16',
  pontos: 'M4 10.500h3v3H4zM10.500 10.500h3v3h-3zM17 10.500h3v3h-3z',
  busca: 'M10.500 3.500a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM15.500 15.500L21 21',
  toca: 'M7 4l13 8-13 8z',
  para: 'M6 5h4v14H6zM14 5h4v14h-4z',
  tamanho: 'M3 3h18v18H3zM3 12h9V3M12 12v9',
  tira: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  puxa: 'M7 4h3v3H7zM7 10.500h3v3H7zM7 17h3v3H7zM14 4h3v3h-3zM14 10.500h3v3h-3zM14 17h3v3h-3z',
  cadeado: 'M5 11h14v10H5zM8 11V7.500a4 4 0 0 1 8 0V11'
};
export function ic(nome, tam = 24) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', tam);
  s.setAttribute('height', tam);
  s.setAttribute('class', 'ic' + (nome === 'toca' || nome === 'para' || nome === 'pontos' || nome === 'puxa' ? ' cheio' : ''));
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', TRACO[nome]);
  s.append(p);
  return s;
}
export const bt = (texto, ao, p = {}) => {
  const { class: c = '', icone, ...o } = p;
  return h(
    'button',
    { type: 'button', class: 'bt ' + c, onclick: ao, ...o },
    icone ? ic(icone, 20) : null,
    h('span', {}, texto)
  );
};
export const so = (icone, rotulo, ao, p = {}) => {
  const { class: c = '', ...o } = p;
  return h('button', { type: 'button', class: 'so ' + c, 'aria-label': rotulo, title: rotulo, onclick: ao, ...o }, ic(icone));
};
export const muda = (b, texto) => (b.lastChild.textContent = texto);

/* ---------- datas, em português ---------- */
export const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
export const SEMANA = 'domingo segunda terça quarta quinta sexta sábado'.split(' ');
const p2 = n => String(n).padStart(2, '0');
export const maius = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const conta = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
export const hora = t => {
  const d = new Date(t);
  return d.getHours() + 'h' + p2(d.getMinutes());
};
/* o dia é uma chave: 2026-12-31 */
export const diaDe = t => {
  const d = new Date(t);
  return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
};
export const doDia = k => {
  const [a, m, d] = k.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
};
export const hoje = () => diaDe(Date.now());
export const soma = (k, n) => {
  const d = doDia(k);
  d.setDate(d.getDate() + n);
  return diaDe(d);
};
/* a página de ontem ainda aceita coisas até as quatro da manhã */
export const fechado = k => k < hoje() && !(k === soma(hoje(), -1) && new Date().getHours() < 4);
export const nDia = d => (d.getDate() === 1 ? '1º' : String(d.getDate()));
export const dataCurta = k => {
  const d = doDia(k);
  return (
    nDia(d) + ' de ' + MESES[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : '')
  );
};
export const dataLonga = k => SEMANA[doDia(k).getDay()] + ', ' + dataCurta(k);
export const distancia = k => Math.round((doDia(hoje()) - doDia(k)) / 864e5);
export function faz(k) {
  const n = distancia(k),
    a = new Date(),
    d = doDia(k);
  if (n <= 0) return 'Hoje';
  if (n === 1) return 'Ontem';
  const m = (a.getFullYear() - d.getFullYear()) * 12 + a.getMonth() - d.getMonth() - (a.getDate() < d.getDate() ? 1 : 0);
  if (m >= 12) return 'Há ' + conta(Math.floor(m / 12), 'ano', 'anos');
  return m >= 1 ? 'Há ' + conta(m, 'mês', 'meses') : 'Há ' + n + ' dias';
}

/* ---------- aviso curto, com ação quando dá para desfazer ---------- */
let tA;
export function avisa(t, { ms = 3400, acao = null } = {}) {
  const a = $('#aviso');
  a.replaceChildren(h('span', {}, t));
  if (acao)
    a.append(
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            a.classList.remove('vem');
            acao[1]();
          }
        },
        acao[0]
      )
    );
  a.classList.add('vem');
  clearTimeout(tA);
  tA = setTimeout(() => a.classList.remove('vem'), acao ? 7000 : ms);
}

/* ---------- pilha: cada vista ou folha aberta fecha com o gesto de voltar ---------- */
export const pilha = [];
/* na prévia o histórico não é nosso: a pilha anda sozinha */
let HIST = !PREVIA;
export const topo = () => pilha[pilha.length - 1] || null;
export function empilha(v) {
  pilha.push(v);
  if (!HIST) return;
  try {
    history.pushState({ n: pilha.length }, '');
  } catch {
    HIST = false;
  }
}
function tiraDoTopo() {
  const v = pilha.pop();
  v.fecha();
  if (v.depois) setTimeout(v.depois, 0);
}
export function volta(ao) {
  if (!pilha.length) return ao?.();
  if (ao) topo().depois = ao;
  if (HIST) history.back();
  else tiraDoTopo();
}
addEventListener('popstate', e => {
  const n = e.state?.n || 0;
  while (pilha.length > n) tiraDoTopo();
});
export const inertes = () => {
  /* só o que está por cima recebe toque e foco */
  const t = topo();
  $('#painel').inert = !!t;
  document.querySelectorAll('#vistas > .vista').forEach(x => (x.inert = !!t && t.el !== x));
  $('#aba').inert = !!t?.folha;
};
/* ---------- folha de baixo: uma aba que desdobra ---------- */
let F = null;
export const folhaAberta = () => !!F;
export function folha(rotulo, itens, { aoSair = null } = {}) {
  const miolo = h('div', { class: 'rola' }, itens);
  if (F) {
    F.aoSair?.();
    F.aoSair = aoSair;
    F.el.setAttribute('aria-label', rotulo);
    F.miolo.replaceWith(miolo);
    F.miolo = miolo;
  } else {
    const de = document.activeElement,
      fundo = h('div', { class: 'fundo', onclick: () => volta() }),
      el = h('div', { class: 'folha', role: 'dialog', 'aria-modal': 'true', 'aria-label': rotulo, tabindex: '-1' }, miolo),
      cx = h('div', { class: 'cx' }, fundo, el);
    $('#folhas').append(cx);
    F = { cx, el, miolo, aoSair, de, folha: true, fecha: somefolha };
    empilha(F);
    inertes();
    el.getBoundingClientRect();
    requestAnimationFrame(() => cx.classList.add('aberta'));
  }
  F.el.focus({ preventScroll: true });
  return miolo;
}
function somefolha() {
  const x = F;
  F = null;
  if (!x) return;
  x.aoSair?.();
  x.cx.classList.remove('aberta');
  inertes();
  setTimeout(() => x.cx.remove(), 320);
  if (x.de?.isConnected) x.de.focus({ preventScroll: true });
}
export const fechaFolha = ao => (F ? volta(ao) : ao?.());
export const linha = (texto, ao, { sub = '', icone = null, class: c = '', ...p } = {}) =>
  h(
    'button',
    { type: 'button', class: 'linha ' + c, onclick: ao, ...p },
    icone ? ic(icone) : null,
    h('span', {}, texto, sub ? h('small', {}, sub) : null)
  );
export function confirma(titulo, texto, sim, ao, { perigo = true } = {}) {
  folha(titulo, [
    h('h2', {}, titulo),
    texto ? h('p', {}, texto) : null,
    h(
      'div',
      { class: 'pe' },
      bt(sim, () => fechaFolha(ao), { class: perigo ? 'forte perigo' : 'forte' }),
      bt('Voltar', () => volta())
    )
  ]);
}
addEventListener('keydown', e => {
  if (e.key === 'Escape' && pilha.length) {
    e.preventDefault();
    if (document.activeElement?.matches?.('textarea, input')) document.activeElement.blur();
    else volta();
  }
  if (e.key === 'Tab' && F) {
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

/* ---------- campo que cresce com o texto ---------- */
export function cresce(t) {
  const f = () => {
    t.style.height = 'auto';
    t.style.height = t.scrollHeight + 'px';
  };
  t.addEventListener('input', f);
  requestAnimationFrame(f);
  return f;
}

/* no iPhone o teclado cobre a tela sem avisar: guardo a altura dele */
if (window.visualViewport) {
  const v = window.visualViewport,
    f = () => {
      const k = Math.max(0, innerHeight - v.height - v.offsetTop),
        a = k > 90;
      document.documentElement.style.setProperty('--tec', (a ? Math.round(k) : 0) + 'px');
      if (a && !document.body.classList.contains('digitando')) {
        /* o campo pode ter ficado atrás do teclado */
        const c = document.activeElement;
        if (c?.closest?.('.vista .rola'))
          setTimeout(() => c.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' }), 80);
      }
      document.body.classList.toggle('digitando', a);
    };
  v.addEventListener('resize', f);
  v.addEventListener('scroll', f);
}
export const espera = ms => new Promise(r => setTimeout(r, ms));
