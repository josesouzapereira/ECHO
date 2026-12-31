/* A página do dia: o diário. Escreve direto, coloca as coisas, e o dia fecha sozinho. */
import {
  E,
  h,
  bt,
  so,
  folha,
  linha,
  volta,
  fechaFolha,
  avisa,
  cresce,
  hoje,
  fechado,
  dataLonga,
  dataCurta,
  diaDe,
  hora,
  maius,
  faz,
  ic
} from './base.js';
import { papelDe, sent, relevo, corpo } from './papel.js';
import { D, doDiaTal, sintoDo, guarda, tira, responde, novoId, guardaAjustes, mudou } from './dados.js';
import { miolo, ecos, emPalavras, mini, porte, silencia } from './pecas.js';
import { abreVista } from './vistas.js';
import { noDia, preparaFoto } from './por.js';

/* dá para mexer no que é de hoje; o resto fica como foi */
export const aberto = o => !o.origem && (!fechado(o.dia) || diaDe(o.t) === hoje());

/* ---------- rascunho: o que foi digitado não se perde nem se o celular desligar ---------- */
const RAS = 'echo-rascunho-';
const ras = {
  le: k => {
    try {
      return localStorage.getItem(RAS + k) || '';
    } catch {
      return '';
    }
  },
  poe: (k, v) => {
    try {
      v ? localStorage.setItem(RAS + k, v) : localStorage.removeItem(RAS + k);
    } catch {}
  }
};

export function abreDia(dia, { de = null, item = null, escrever = false, origem = null } = {}) {
  let campo = null,
    comete = async () => {};
  const v = abreVista({
    classe: 'dia',
    rotulo: dataLonga(dia),
    dia,
    de,
    origem,
    papel: sintoDo(dia),
    dest: { ...noDia(dia), pronto: () => desce() },
    aoTexto: () => {
      campo?.focus();
      campo?.scrollIntoView({ block: 'center' });
    },
    aoSair: () => {
      silencia();
      comete();
    },
    monta: (el, v) => {
      const s = sintoDo(v.dia),
        L = doDiaTal(v.dia),
        fe = fechado(v.dia);
      v.papel = s;
      el.setAttribute('aria-label', dataLonga(v.dia));
      /* o cabeçalho só muda quando muda o dia ou o papel */
      const marca =
          v.dia +
          '|' +
          s +
          '|' +
          (E.aj.sent?.[s] ? JSON.stringify(E.aj.sent[s]) : '') +
          document.documentElement.dataset.luz +
          D.itens.length * !s,
        velho = v._marca === marca && el.querySelector('header.capa');
      v._marca = marca;
      const cab =
        velho ||
        h(
          'header',
          { class: 'capa', style: papelDe(s) },
          h(
            'div',
            { class: 'barra' },
            h(
              'button',
              { type: 'button', class: 'fio volta', onclick: () => volta() },
              ic('volta', 22),
              h('span', {}, 'Voltar')
            ),
            h('span', { class: 'vao' }),
            so('volta', 'Dia anterior', () => passa(-1), { disabled: !vizinho(v.dia, -1) }),
            so('vai', 'Dia seguinte', () => passa(1), { disabled: !vizinho(v.dia, 1) })
          ),
          s
            ? h('p', { class: 'data' }, maius(dataLonga(v.dia)))
            : h(
                'p',
                { class: 'data' },
                v.dia === hoje() ? 'Hoje, ' + dataLonga(v.dia).split(',')[0] : maius(dataLonga(v.dia).split(',')[0])
              ),
          s
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'nome',
                  'aria-label': sent(s).nome + ', opções',
                  onclick: () =>
                    menu(
                      D.itens.findLast(o => o.dia === v.dia && o.tipo === 'sinto'),
                      v
                    )
                },
                titulo(sent(s).nome)
              )
            : titulo(dataCurta(v.dia)),
          s ? relevo(s) : null
        );
      const cs = h(
        'div',
        { class: 'coisas' },
        so1(L).map(o => peca(o, v))
      );
      if (fe && !L.length) cs.append(h('p', { class: 'nada' }, 'Nada neste dia.'));
      el.replaceChildren(h('div', { class: 'rola' }, cab, cs, escrita(v, fe)));
    },
    /* se a pessoa está escrevendo, só entra o que é novo; o campo e o teclado ficam */
    aoMudar() {
      if (v.el.querySelector('.coisas textarea:focus')) return;
      if (document.activeElement !== campo) return v.refaz();
      const cs = v.el.querySelector('.coisas');
      cs.replaceChildren(...so1(doDiaTal(v.dia)).map(o => peca(o, v)));
    }
  });
  const passa = async n => {
    await comete();
    const k = vizinho(v.dia, n);
    if (!k) return;
    v.dia = k;
    Object.assign(v.dest, noDia(k));
    v.monta(v.el, v);
    v.el.querySelector('.rola').scrollTop = 0;
    v.el.querySelector('.rola').animate(
      [
        { transform: `translateX(${n * 26}px)`, opacity: 0.2 },
        { transform: 'none', opacity: 1 }
      ],
      { duration: 190, easing: 'ease-out' }
    );
  };
  const desce = () => {
    const x = v.el.querySelector('.coisas > :last-child');
    x?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  /* escrever é aqui mesmo, no fim da página */
  function escrita(v, fe) {
    const t = h('textarea', {
        class: 'escrita',
        rows: '1',
        placeholder: fe
          ? 'Acrescentar hoje.'
          : D.itens.some(o => o.dia === v.dia && o.tipo === 'texto')
            ? 'Mais alguma coisa?'
            : 'Escreve aqui.',
        'aria-label': 'Escrever em ' + dataLonga(v.dia),
        autocapitalize: 'sentences'
      }),
      dia = v.dia,
      dest = noDia(dia),
      p = bt('Pronto', () => t.blur(), { class: 'forte', onpointerdown: e => e.preventDefault() });
    t.value = ras.le(dia);
    const f = cresce(t);
    campo = t;
    comete = async () => {
      const x = t.value.trim();
      if (!x) return;
      t.value = '';
      ras.poe(dia, '');
      try {
        await dest.poe({ tipo: 'texto', texto: x });
      } catch {
        t.value = x;
        ras.poe(dia, x);
        f();
        avisa('Não consegui guardar. O texto continua aqui.', { ms: 5000 });
      }
    };
    t.addEventListener('input', () => {
      ras.poe(dia, t.value);
      cx.classList.toggle('tem', !!t.value.trim());
    });
    /* colar uma imagem aqui vira foto */
    t.addEventListener('paste', async e => {
      const F = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/'));
      if (!F.length) return;
      e.preventDefault();
      for (const f of F) await preparaFoto(f).then(dest.poe, () => avisa('Não consegui abrir a imagem.'));
    });
    t.addEventListener('focus', () => cx.classList.add('foco'));
    t.addEventListener('blur', () => {
      cx.classList.remove('foco');
      comete();
    });
    const cx = h('div', { class: 'escrever' + (t.value ? ' tem' : '') }, t, p);
    return cx;
  }
  if (item) {
    const x = v.el.querySelector('#c-' + CSS.escape(item));
    if (x) {
      x.scrollIntoView({ block: 'center' });
      setTimeout(() => x.classList.add('acha'), 420);
    }
  }
  if (escrever) campo.focus({ preventScroll: true });
  return v;
}
/* um sentimento só no dia já está no alto da página; quando são vários, cada um entra na sua hora */
const so1 = L =>
  L.filter(o => o.tipo === 'sinto').length > 1 ? L : L.filter(o => o.tipo !== 'sinto' || o.ecos?.length || o.depois);
/* o dia ao lado que tem alguma coisa (hoje sempre conta) */
function vizinho(k, n) {
  const H = hoje(),
    S = [...new Set([...D.itens.map(o => o.dia), H])].sort();
  return n < 0 ? S.findLast(x => x < k) || null : S.find(x => x > k) || null;
}
function titulo(t) {
  const w = Math.min(innerWidth, 720) - 32;
  return h('h1', { style: `font-size:${corpo(t, w, 150, 78, 40)}px` }, t);
}

/* ---------- uma coisa na página ---------- */
export function peca(o, v) {
  const muda = aberto(o),
    a = h('article', { class: 'coisa t-' + o.tipo, id: 'c-' + o.id });
  a.append(
    h(
      'div',
      { class: 'hora' },
      h('span', {}, o.depois ? 'Acrescentado em ' + dataCurta(diaDe(o.t)) + ', ' + hora(o.t) : hora(o.t)),
      so('pontos', 'Opções: ' + emPalavras(o), () => menu(o, v))
    ),
    miolo(o, { aoTexto: muda && o.tipo === 'texto' ? el => edita(o, el) : null }),
    ...[ecos(o)].filter(Boolean)
  );
  return a;
}
/* o texto vira campo no mesmo lugar, com a mesma letra */
function edita(o, el) {
  const t = h('textarea', { class: el.className + ' campo', rows: '1', 'aria-label': 'Editar texto' });
  t.value = o.texto;
  el.replaceWith(t);
  cresce(t);
  t.addEventListener('input', () => (t.className = 'dito campo ' + porte(t.value)));
  t.focus();
  t.setSelectionRange(t.value.length, t.value.length);
  t.addEventListener(
    'blur',
    async () => {
      const x = t.value.trim();
      if (x && x !== o.texto) {
        o.texto = x;
        await guarda(o).catch(() => avisa('Não consegui guardar a mudança.'));
      } else if (!x) apaga(o);
      else mudou(o);
    },
    { once: true }
  );
}
async function apaga(o) {
  const antes = o.origem ? 'Apagado com o que foi guardado junto.' : 'Apagado.',
    desfaz = await tira(o);
  avisa(antes, { acao: ['Desfazer', desfaz] });
}

/* ---------- o que dá para fazer com uma coisa ---------- */
export function menu(o, v) {
  const q = emPalavras(o);
  folha('Opções', [
    h('p', { class: 'sobre' }, q),
    h(
      'div',
      { class: 'linhas' },
      o.tipo === 'texto' && aberto(o) && v?.classe === 'dia'
        ? linha('Editar', () => fechaFolha(() => edita(o, v.el.querySelector('#c-' + CSS.escape(o.id) + ' .dito'))), {
            icone: 'texto'
          })
        : null,
      (o.tipo === 'foto' || o.tipo === 'audio' || o.tipo === 'musica') && aberto(o)
        ? linha(
            o.tipo === 'musica'
              ? o.nota
                ? 'Mudar o que ela guarda'
                : 'O que ela guarda?'
              : o.legenda
                ? 'Mudar a legenda'
                : 'Escrever uma legenda',
            () => legenda(o),
            { icone: 'texto' }
          )
        : null,
      o.tipo !== 'sinto' || !aberto(o)
        ? linha(fechado(o.dia) ? 'Responder hoje' : 'Responder', () => responder(o), { icone: 'mais' })
        : null,
      o.tipo !== 'sinto' && o.tipo !== 'audio' ? linha('Pôr no painel', () => fixa(o), { icone: 'tamanho' }) : null,
      linha('Pôr numa página', () => paraPagina(o), { icone: 'pagina' }),
      linha('O que combina com isto', () => import('./combina.js').then(m => m.combina(o)), { icone: 'busca' }),
      v?.classe !== 'dia'
        ? linha('Abrir o dia', () => fechaFolha(() => abreDia(o.dia, { item: o.id })), { icone: 'vai' })
        : null,
      linha('Apagar', () => fechaFolha(() => apaga(o)), { icone: 'tira', class: 'perigo' })
    )
  ]);
}
function legenda(o) {
  const mus = o.tipo === 'musica',
    k = mus ? 'nota' : 'legenda',
    t = h('textarea', { rows: '2', maxlength: '400', 'aria-label': mus ? 'O que ela guarda' : 'Legenda' });
  t.value = o[k] || '';
  folha(mus ? 'O que ela guarda' : 'Legenda', [
    h('h2', {}, mus ? 'O que ela guarda?' : 'Legenda'),
    t,
    h(
      'div',
      { class: 'pe' },
      bt(
        'Guardar',
        async () => {
          o[k] = t.value.trim();
          await guarda(o);
          fechaFolha();
        },
        { class: 'forte' }
      )
    )
  ]);
  cresce(t);
  t.focus();
}
function responder(o) {
  const t = h('textarea', { rows: '3', 'aria-label': 'Resposta de hoje', placeholder: 'O que você diria hoje?' });
  folha('Responder', [
    h('h2', {}, faz(o.dia) === 'Hoje' ? 'Responder' : faz(o.dia) + ' você colocou isto.'),
    h('div', { class: 'previa' }, mini(o, 150, 106, sintoDo(o.dia))),
    t,
    h('p', { class: 'miudo' }, 'O que foi guardado fica como está. A resposta entra por cima, com a data de hoje.'),
    h(
      'div',
      { class: 'pe' },
      bt(
        'Guardar',
        async () => {
          const x = t.value.trim();
          if (!x) return t.focus();
          await responde(o, x);
          fechaFolha();
        },
        { class: 'forte' }
      )
    )
  ]);
  cresce(t);
  t.focus();
}
function fixa(o) {
  const L = E.exemplo ? E.layoutEx : E.aj.painel;
  if (L.some(b => b.ref === o.id)) return fechaFolha(() => avisa('Já está no painel.'));
  L.splice(1, 0, { id: novoId(), tipo: o.tipo, tam: o.tipo === 'texto' && o.texto.length > 90 ? 'm' : 'p', ref: o.id });
  if (!E.exemplo) guardaAjustes();
  mudou();
  fechaFolha(() => avisa('Está no painel.', { ms: 1800 }));
}
function paraPagina(o) {
  const poe = async p => {
    p.linhas.push({ id: novoId(), tipo: 'ref', ref: o.id });
    p.m = Date.now();
    await guarda(p);
    fechaFolha(() => avisa('Está em “' + p.titulo + '”.', { ms: 2200 }));
  };
  const n = h('input', {
      type: 'text',
      maxlength: '60',
      placeholder: 'Nome da página nova',
      'aria-label': 'Nome da página nova',
      enterkeyhint: 'done'
    }),
    cria = async () => {
      const t = n.value.trim();
      if (!t) return n.focus();
      poe({ id: novoId(), tipo: 'pagina', titulo: t, linhas: [], t: Date.now() });
    };
  n.addEventListener('keydown', e => e.key === 'Enter' && cria());
  folha('Pôr numa página', [
    h('h2', {}, 'Em qual página?'),
    h(
      'div',
      { class: 'linhas' },
      D.paginas.map(p => linha(p.titulo || 'Sem nome', () => poe(p), { icone: 'pagina' }))
    ),
    h('div', { class: 'junto' }, n, bt('Criar', cria, { class: 'forte' }))
  ]);
}
