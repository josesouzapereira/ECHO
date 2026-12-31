/* O mural: tudo o que foi colocado, na mesma parede. Do mais novo para o mais antigo. */
import { h, ic, volta, maius, MESES, dataLonga } from './base.js';
import { papelDe, sent, visiveis } from './papel.js';
import { D, sintoDo } from './dados.js';
import { mini, emPalavras } from './pecas.js';
import { abreVista } from './vistas.js';
import { abreDia, menu } from './dia.js';

const soma = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
/* quantas casas cada coisa ocupa: a folha tem quatro colunas, e todo pedaço mantém a proporção do papel */
function casas(o) {
  const n = soma(o.id) % 10;
  if (o.tipo === 'foto') {
    const r = (o.foto.w || 3) / (o.foto.h || 4);
    return r > 1.1 ? (n < 3 ? [4, 2] : [2, 1]) : n < 1 ? [4, 4] : [2, 2];
  }
  if (o.tipo === 'texto') return o.texto.length <= 70 ? [2, 1] : o.texto.length <= 260 ? [2, 2] : [4, 2];
  if (o.tipo === 'musica') return n < 4 ? [2, 2] : [2, 1];
  if (o.tipo === 'audio') return [2, 1];
  return [1, 1];
}
export const colunas = w => (w < 700 ? 4 : w < 1100 ? 8 : 12);
export function parede(L, W, cab = null) {
  const c = colunas(W),
    w = W / c,
    a = w * Math.SQRT2,
    dias = new Map(),
    cor = k => dias.get(k) ?? dias.set(k, sintoDo(k)).get(k);
  return h(
    'div',
    { class: 'parede', style: `--c:${c};--a:${a.toFixed(2)}px` },
    cab ? h('div', { class: 'cel cabe', style: 'grid-column:span 2' }, cab) : null,
    L.map(o => {
      const [x, y] = casas(o);
      return h(
        'button',
        {
          type: 'button',
          class: 'cel',
          style: `grid-column:span ${x};grid-row:span ${y}`,
          'aria-label': emPalavras(o) + ', ' + dataLonga(o.dia),
          onclick: () => abreDia(o.dia, { item: o.id }),
          oncontextmenu: e => (e.preventDefault(), menu(o))
        },
        mini(o, w * x, a * y, cor(o.dia))
      );
    })
  );
}
const sem = t =>
  (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const texto = o =>
  sem(
    [
      o.texto,
      o.legenda,
      o.nota,
      o.musica?.titulo,
      o.musica?.artista,
      o.sinto && sent(o.sinto)?.nome,
      ...(o.ecos || []).map(e => e.texto)
    ]
      .filter(Boolean)
      .join(' ')
  );

export function abreMural({ de = null, origem = null } = {}) {
  let tipo = '',
    cor = '',
    q = '',
    ate = 0;
  const campo = h('input', {
      type: 'search',
      placeholder: 'Procurar',
      'aria-label': 'Procurar no mural',
      autocomplete: 'off',
      enterkeyhint: 'search'
    }),
    corpo = h('div', { class: 'corpo' });
  campo.addEventListener('input', () => {
    q = sem(campo.value.trim());
    enche();
  });
  const TIPOS = [
    ['', 'Tudo'],
    ['texto', 'Textos'],
    ['foto', 'Fotos'],
    ['musica', 'Músicas'],
    ['audio', 'Áudios']
  ];
  const filtros = () =>
    h(
      'div',
      { class: 'filtros', role: 'group', 'aria-label': 'Mostrar' },
      TIPOS.map(([k, n]) =>
        h('button', { type: 'button', 'aria-pressed': String(tipo === k), onclick: () => ((tipo = k), v.refaz()) }, n)
      )
    );
  const cores = () => {
    const S = new Set(D.itens.filter(o => o.tipo === 'sinto').map(o => o.sinto));
    return S.size > 1
      ? h(
          'div',
          { class: 'cores', role: 'group', 'aria-label': 'Mostrar os dias de um sentimento' },
          visiveis()
            .filter(s => S.has(s.id))
            .map(s =>
              h('button', {
                type: 'button',
                class: 'pp',
                style: papelDe(s.id),
                'aria-label': s.nome,
                title: s.nome,
                'aria-pressed': String(cor === s.id),
                onclick: () => ((cor = cor === s.id ? '' : s.id), v.refaz())
              })
            )
        )
      : null;
  };
  let MM = [];
  const enche = (quantos = 1) => {
    const dias = cor ? new Set(D.itens.filter(o => o.sinto === cor).map(o => o.dia)) : null,
      L = D.itens.filter(o => (!tipo || o.tipo === tipo) && (!dias || dias.has(o.dia)) && (!q || texto(o).includes(q))),
      m = new Map();
    for (let i = L.length - 1; i >= 0; i--) {
      const k = L[i].dia.slice(0, 7);
      (m.get(k) || m.set(k, []).get(k)).push(L[i]);
    }
    MM = [...m];
    ate = 0;
    corpo.replaceChildren();
    if (!MM.length)
      corpo.append(
        h(
          'p',
          { class: 'nada' },
          D.itens.length ? (q ? 'Nada com essa palavra.' : 'Nada assim por aqui.') : 'O que você colocar aparece aqui.'
        )
      );
    while (ate < MM.length && (ate < quantos || !ate)) mais();
  };
  const mais = () => {
    corpo.querySelector('i.mais')?.remove();
    const W = v?.el.clientWidth || innerWidth;
    let n = 0;
    while (ate < MM.length && n < 60) {
      const [k, L] = MM[ate++],
        [a, m] = k.split('-').map(Number);
      n += L.length;
      corpo.append(parede(L, W, [h('b', {}, maius(MESES[m - 1])), h('span', {}, String(a))]));
    }
    if (ate < MM.length) {
      const s = h('i', { class: 'mais' });
      corpo.append(s);
      new IntersectionObserver((x, ob) => x[0].isIntersecting && (ob.disconnect(), s.isConnected && mais()), {
        rootMargin: '900px'
      }).observe(s);
    }
  };
  let v = null;
  v = abreVista({
    classe: 'mural',
    rotulo: 'Mural',
    de,
    origem,
    papel: null,
    monta: el => {
      const f = document.activeElement === campo,
        q0 = ate;
      el.replaceChildren(
        h(
          'div',
          { class: 'rola' },
          h(
            'header',
            { class: 'topo' },
            h(
              'button',
              { type: 'button', class: 'fio volta', onclick: () => volta(), 'aria-label': 'Voltar' },
              ic('volta', 22)
            ),
            h('h1', {}, 'Mural'),
            h('label', { class: 'busca' }, ic('busca', 20), campo)
          ),
          filtros(),
          cores(),
          corpo
        )
      );
      enche(q0 || 1);
      if (f) campo.focus();
    }
  });
  return v;
}
