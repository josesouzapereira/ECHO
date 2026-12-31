/* O painel: uma folha dobrada em blocos que a pessoa monta. Três tamanhos, sempre na proporção do papel:
   um pedaço, meia folha deitada, folha em pé. */
import {
  E,
  $,
  h,
  ic,
  so,
  folha,
  linha,
  volta,
  fechaFolha,
  avisa,
  hoje,
  doDia,
  dataCurta,
  diaDe,
  faz,
  SEMANA,
  MESES,
  maius,
  calmo,
  topo,
  conta,
  fechado,
  soma
} from './base.js';
import { papelDe, sent, relevo, corpo, letra, visiveis, tema, tintaDoAvesso } from './papel.js';
import {
  D,
  doDiaTal,
  sintoDo,
  ecoDe,
  acha,
  pagina,
  volta as deVolta,
  guarda,
  guardaAjustes,
  novoId,
  porDia,
  saiExemplo,
  mudou
} from './dados.js';
import { mini, foto, capa, emPalavras, ouveTrecho } from './pecas.js';
import { abreDia } from './dia.js';
import { abreMural } from './mural.js';
import { abreMes, mes } from './mes.js';
import { abrePaginas, abrePagina, raiz, resumo, cria } from './paginas.js';
import { porFoto, porMusica, noDia, enriquece, sentiu } from './por.js';
import { spotify } from './conta.js';

const PERGUNTAS = [
  'O que fica de hoje?',
  'Como foi hoje?',
  'Quem apareceu?',
  'Que música é hoje?',
  'O que você não disse?',
  'O que te pegou?',
  'Onde você estava?',
  'O que você viu?',
  'O que mudou?',
  'Que palavra é hoje?',
  'O que ficou na cabeça?',
  'O que dá para guardar?'
];
const pergunta = () => PERGUNTAS[Math.floor(doDia(hoje()) / 864e5) % PERGUNTAS.length];

export const layout = () => (E.exemplo ? E.layoutEx : E.aj.painel);
export const PADRAO = [
  ['hoje', 'm'],
  ['foto', 'p'],
  ['musica', 'p'],
  ['mural', 'm'],
  ['mes', 'p'],
  ['volta', 'p'],
  ['paginas', 'm']
];
export const montaPadrao = (L = PADRAO) => L.map(([tipo, tam, ref]) => ({ id: novoId(), tipo, tam, ...(ref ? { ref } : {}) }));
const salva = async () => {
  if (E.exemplo) return;
  E.aj.mexeu = true;
  await guardaAjustes();
};

/* ---------- medidas ---------- */
const cols = () => (innerWidth < 700 ? 2 : innerWidth < 1100 ? 4 : 6);
const lado = () => ($('#painel').clientWidth || innerWidth) / cols();
const medida = t => {
  const w = lado();
  return t === 'p' ? [w, w * Math.SQRT2] : t === 'm' ? [w * 2, w * Math.SQRT2] : [w * 2, w * 2 * Math.SQRT2];
};
const alvo =
  (id, s = '') =>
  () =>
    $(`#painel [data-id="${id}"]${s}`);
const todo = (b, rotulo, ao, ...f) =>
  h(
    'button',
    { type: 'button', class: 'todo', 'aria-label': rotulo, onclick: e => ao({ de: e.currentTarget, origem: alvo(b.id) }) },
    ...f
  );
const convite = (icone, t) => h('span', { class: 'convite' }, ic(icone, 34), h('b', {}, t));
const fechadoTxt = () => h('span', { class: 'convite' }, ic('cadeado', 30), h('b', {}, 'Fechado'));
const abreSenha = () => import('./ajustes.js').then(m => m.folhaEntra());

/* ---------- os blocos ---------- */
export const BLOCOS = {
  hoje: {
    nome: 'Hoje',
    sub: 'A página do dia',
    tams: ['m', 'g'],
    faz(b, [w, a], el) {
      const k = hoje(),
        L = doDiaTal(k),
        s = sintoDo(k),
        d = doDia(k),
        T = L.filter(o => o.tipo === 'texto'),
        V = L.filter(o => o.tipo === 'foto' || o.tipo === 'musica').slice(-3),
        ult = T[T.length - 1]?.texto || '',
        g = b.tam === 'g',
        grande = s ? sent(s).nome : ult ? '' : L.length ? dataCurta(k) : pergunta(),
        fw = w - 32,
        dica =
          !L.length && fechado(k) === false && new Date().getHours() < 4 && doDiaTal(soma(k, -1)).length
            ? 'A página de ontem fica aberta até as 4h.'
            : '';
      if (s && E.aj.muda === false) el.style.cssText = papelDe(s);
      const pq = g ? w / 3 : w / 6,
        e = !s && E.eco && sent(E.eco);
      return [
        todo(
          b,
          'Hoje, ' + dataCurta(k) + '. ' + (grande || ult) + '. Abrir a página de hoje',
          op => abreDia(k, op),
          h('span', { class: 'data' }, h('b', {}, 'Hoje'), SEMANA[d.getDay()] + ', ' + dataCurta(k)),
          V.length
            ? h(
                'span',
                { class: 'provas' },
                V.map(o => h('span', { style: `width:${pq}px;height:${pq * Math.SQRT2}px` }, mini(o, pq, pq * Math.SQRT2, s)))
              )
            : null,
          h(
            'span',
            { class: 'diz' },
            grande
              ? h(
                  'b',
                  { class: 'grande', style: `font-size:${corpo(grande, fw, s ? 96 : a * 0.62, g ? 104 : 78, 34)}px` },
                  grande
                )
              : h(
                  'b',
                  {
                    class: 'grande fala',
                    style: `font-size:${corpo(ult, fw, a - (V.length ? 118 : 84), 58, 17, { peso: 820, alt: 1.06, ls: -0.014 })}px;-webkit-line-clamp:${g ? 14 : 7}`
                  },
                  ult
                ),
            s && ult ? h('span', { class: 'sub' }, ult) : dica ? h('span', { class: 'sub' }, dica) : null
          )
        ),
        /* o que se sentiu por último, visto de trás do papel */
        e
          ? h(
              'span',
              {
                class: 'avesso',
                'aria-hidden': 'true',
                style: `font-size:${corpo(e.nome, w * 1.02, 400, 150, 40)}px;color:${tintaDoAvesso(E.eco)}`
              },
              e.nome
            )
          : null,
        s ? relevo(s) : null
      ];
    }
  },
  foto: {
    nome: 'Foto',
    sub: 'A última que você colocou',
    tams: ['p', 'm', 'g'],
    faz(b) {
      if (D.trancado && !acha(b.ref) && !D.itens.some(o => o.tipo === 'foto'))
        return b.ref || E.aj.temAlgo
          ? todo(b, 'Fotos fechadas. Abrir com a senha', abreSenha, fechadoTxt())
          : todo(b, 'Pôr uma foto', () => porFoto(noDia(hoje())), convite('foto', 'Põe uma foto'));
      const o = b.ref ? acha(b.ref) : D.itens.findLast(x => x.tipo === 'foto');
      if (!o) return todo(b, 'Pôr uma foto', () => porFoto(noDia(hoje())), convite('foto', 'Põe uma foto'));
      return todo(
        b,
        emPalavras(o) + ', ' + dataCurta(o.dia),
        op => abreDia(o.dia, { ...op, item: o.id }),
        foto(b.tam === 'p' ? o.mini || o.foto : o.foto, '', o.cor)
      );
    }
  },
  musica: {
    nome: 'Música',
    sub: 'A última, ou a que está tocando no Spotify',
    tams: ['p', 'm'],
    faz(b, [w], el) {
      const o = b.ref ? acha(b.ref) : D.itens.findLast(x => x.tipo === 'musica');
      if (!b.ref && spotify.ligado && !E.exemplo) agora(b, el);
      if (!o) {
        if (D.trancado && (b.ref || E.aj.temAlgo))
          return todo(b, 'Músicas fechadas. Abrir com a senha', abreSenha, fechadoTxt());
        return todo(b, 'Pôr uma música', () => porMusica(noDia(hoje())), convite('musica', 'Que música é hoje?'));
      }
      return cartao(
        b,
        o.musica,
        op => abreDia(o.dia, { ...op, item: o.id }),
        b.tam === 'm' ? (o.nota ? o.nota : faz(o.dia)) : ''
      );
    }
  },
  texto: {
    nome: 'Frase',
    tams: ['p', 'm', 'g'],
    so: true,
    faz(b, [w, a], el) {
      const o = acha(b.ref);
      if (!o) return D.trancado ? todo(b, 'Fechado. Abrir com a senha', abreSenha, fechadoTxt()) : [];
      if (!b.cor) el.style.cssText = papelDe(sintoDo(o.dia));
      return todo(b, o.texto, op => abreDia(o.dia, { ...op, item: o.id }), dito(o.texto, w, a, faz(o.dia)));
    }
  },
  mural: {
    nome: 'Mural',
    sub: 'Tudo o que você colocou',
    tams: ['m', 'g', 'p'],
    faz(b, [w, a]) {
      if (D.trancado)
        return todo(b, 'Mural fechado. Abrir com a senha', abreSenha, h('b', { class: 'nomeb' }, 'Mural'), fechadoTxt());
      const c = b.tam === 'p' ? 3 : 6,
        n = b.tam === 'g' ? 36 : c * 3,
        cw = w / c,
        L = D.itens.slice(-(n - 1)).reverse(),
        S = new Map(),
        cor = k => S.get(k) ?? S.set(k, sintoDo(k)).get(k);
      if (!L.length)
        return todo(
          b,
          'Mural',
          abreMural,
          h('b', { class: 'nomeb' }, 'Mural'),
          h('span', { class: 'convite' }, h('b', {}, 'O que você colocar aparece aqui.'))
        );
      return todo(
        b,
        'Mural, ' + conta(D.itens.length, 'coisa', 'coisas'),
        abreMural,
        h(
          'span',
          { class: 'miudos', style: `--c:${c};--a:${(cw * Math.SQRT2).toFixed(2)}px` },
          h(
            'span',
            { class: 'cabe', style: b.tam === 'p' ? 'grid-column:span 2' : '' },
            h('b', { style: `font-size:${b.tam === 'p' ? 22 : Math.min(20, cw / 3.8)}px` }, 'Mural')
          ),
          L.slice(0, b.tam === 'p' ? n - 2 : n - 1).map(o => h('span', {}, mini(o, cw, cw * Math.SQRT2, cor(o.dia))))
        )
      );
    }
  },
  mes: {
    nome: 'Mês',
    sub: 'Os dias, na cor do que você sentiu',
    tams: ['p', 'g'],
    faz(b) {
      if (D.trancado) return todo(b, 'Calendário fechado. Abrir com a senha', abreSenha, fechadoTxt());
      const d = new Date();
      return todo(
        b,
        'Calendário de ' + MESES[d.getMonth()],
        abreMes,
        h('b', { class: 'nomeb' }, maius(MESES[d.getMonth()])),
        mes(d.getFullYear(), d.getMonth())
      );
    }
  },
  ano: {
    nome: 'Ano',
    sub: 'Os 365 dias de uma vez',
    tams: ['m', 'g'],
    faz(b) {
      if (D.trancado) return todo(b, 'Ano fechado. Abrir com a senha', abreSenha, fechadoTxt());
      const a = new Date().getFullYear(),
        P = porDia();
      return todo(
        b,
        'O ano de ' + a,
        op => abreMes({ ...op, inteiro: true }),
        h('b', { class: 'nomeb' }, String(a)),
        h(
          'span',
          { class: 'trama' },
          MESES.map((_, m) =>
            h(
              'span',
              {},
              Array.from({ length: 31 }, (_, i) => {
                const x = new Date(a, m, i + 1, 12);
                if (x.getMonth() !== m) return h('i', { class: 'fora' });
                const k = diaDe(x),
                  s = P.has(k) && sintoDo(k);
                return h('i', s ? { class: 'pp', style: papelDe(s) } : { class: P.has(k) ? 'tem' : '' });
              })
            )
          )
        )
      );
    }
  },
  volta: {
    nome: 'Uma memória',
    sub: 'Todo dia, uma coisa antiga volta',
    tams: ['p', 'm', 'g'],
    faz(b, [w, a], el) {
      if (D.trancado) return todo(b, 'Fechado. Abrir com a senha', abreSenha, fechadoTxt());
      const o = deVolta();
      if (!o)
        return h(
          'span',
          { class: 'todo' },
          h('span', { class: 'convite' }, h('b', {}, 'Daqui a uma semana, alguma coisa volta aqui.'))
        );
      const s = sintoDo(o.dia),
        ab = op => abreDia(o.dia, { ...op, item: o.id });
      if (!b.cor && s) el.style.cssText = papelDe(s);
      if (o.tipo === 'foto')
        return todo(
          b,
          faz(o.dia) + ': ' + emPalavras(o),
          ab,
          foto(b.tam === 'p' ? o.mini || o.foto : o.foto, '', o.cor),
          h('b', { class: 'selo' }, faz(o.dia))
        );
      if (o.tipo === 'musica') return cartao(b, o.musica, ab, faz(o.dia));
      if (o.tipo === 'audio')
        return todo(b, faz(o.dia) + ': ' + emPalavras(o), ab, h('b', { class: 'quando' }, faz(o.dia)), mini(o, w, a * 0.7, s));
      return [
        todo(b, faz(o.dia) + ': ' + o.texto, ab, dito(o.texto, w, a, faz(o.dia))),
        s && !b.cor ? relevo(s, { forca: 0.8 }) : null
      ];
    }
  },
  paginas: {
    nome: 'Páginas',
    sub: 'As que você criou',
    tams: ['m', 'p', 'g'],
    faz(b, [w, a]) {
      const L = raiz(),
        n = Math.max(1, Math.floor((a - 62) / (b.tam === 'p' ? 42 : 47)));
      return [
        h(
          'button',
          {
            type: 'button',
            class: 'nomeb abre',
            onclick: e => abrePaginas({ de: e.currentTarget.parentNode, origem: alvo(b.id) })
          },
          'Páginas',
          ic('vai', 18)
        ),
        h(
          'div',
          { class: 'rol' },
          L.length
            ? L.slice(0, n).map(p =>
                h(
                  'button',
                  {
                    type: 'button',
                    onclick: e =>
                      p.trancada && D.trancado ? abreSenha() : abrePagina(p.id, { de: e.currentTarget, origem: alvo(b.id) })
                  },
                  h('b', {}, p.titulo || 'Sem nome'),
                  b.tam === 'p' ? null : h('small', {}, resumo(p))
                )
              )
            : h(
                'button',
                { type: 'button', onclick: () => cria() },
                h('b', {}, 'Cria a primeira'),
                h('small', {}, 'Lista, ideia, plano, letra')
              )
        )
      ];
    }
  },
  pagina: {
    nome: 'Nota ou lista',
    sub: 'Uma página à vista, para ler e riscar daqui',
    tams: ['p', 'm', 'g'],
    faz(b, [w, a], el) {
      const p = pagina(b.ref);
      if (!p) return D.trancado ? todo(b, 'Página fechada. Abrir com a senha', abreSenha, fechadoTxt()) : [];
      if (p.papel && !b.cor) el.style.cssText = papelDe(p.papel);
      const L = p.linhas.filter(l => l.texto && ['texto', 'titulo', 'lista'].includes(l.tipo)),
        P = [...L.filter(l => !l.feito), ...L.filter(l => l.feito)],
        n = Math.max(1, Math.floor((a - 58) / 31));
      return [
        h(
          'button',
          {
            type: 'button',
            class: 'nomeb abre',
            onclick: e => abrePagina(p.id, { de: e.currentTarget.parentNode, origem: alvo(b.id) })
          },
          h('span', {}, p.titulo || 'Sem nome')
        ),
        h(
          'div',
          { class: 'mlinhas' },
          P.slice(0, n).map(l =>
            l.tipo === 'lista'
              ? h(
                  'button',
                  {
                    type: 'button',
                    role: 'checkbox',
                    'aria-checked': String(!!l.feito),
                    class: 'risca' + (l.feito ? ' feito' : ''),
                    onclick: async e => {
                      l.feito = !l.feito;
                      e.currentTarget.classList.toggle('feito', l.feito);
                      e.currentTarget.setAttribute('aria-checked', String(l.feito));
                      await guarda(p, true);
                    }
                  },
                  h('i'),
                  h('span', {}, l.texto)
                )
              : h('p', { class: l.tipo }, l.texto)
          )
        )
      ];
    }
  },
  sinto: {
    nome: 'O que eu sinto',
    sub: 'Os papéis à mão, num toque',
    tams: ['p', 'm'],
    faz(b) {
      return h(
        'div',
        { class: 'leque' },
        visiveis()
          .slice(0, b.tam === 'p' ? 14 : 21)
          .map(s =>
            h(
              'button',
              {
                type: 'button',
                class: 'pp',
                style: papelDe(s.id),
                'aria-label': s.nome,
                title: s.nome,
                onclick: async () => sentiu(await noDia(hoje()).poe({ tipo: 'sinto', sinto: s.id }))
              },
              h('span', {}, b.tam === 'm' ? s.nome.slice(0, 3) : s.nome)
            )
          )
      );
    }
  },
  ligacao: {
    nome: 'Ligação',
    sub: 'Duas coisas guardadas que combinam',
    tams: ['m'],
    faz(b, [w, a], el) {
      if (D.trancado) return todo(b, 'Fechado. Abrir com a senha', abreSenha, fechadoTxt());
      const cx = h(
        'div',
        { class: 'todo par' },
        h('span', { class: 'convite' }, h('b', {}, E.aj.ia ? 'Procurando.' : 'Procurar ligações'))
      );
      import('./combina.js').then(async m => {
        if (!m.pode())
          return cx.replaceWith(
            todo(
              b,
              'Procurar ligações',
              () => m.pedeLicenca(() => volta()),
              convite('busca', 'Procurar ligações entre o que eu guardei')
            )
          );
        const x = await m.par();
        if (!cx.isConnected) return;
        if (!x)
          return cx.replaceChildren(
            h('span', { class: 'convite' }, h('b', {}, 'Com mais coisas guardadas, elas começam a combinar.'))
          );
        const um = o =>
          h(
            'button',
            {
              type: 'button',
              'aria-label': emPalavras(o) + ', ' + dataCurta(o.dia),
              onclick: e => abreDia(o.dia, { item: o.id, de: e.currentTarget, origem: alvo(b.id) })
            },
            mini(o, w / 2, a, sintoDo(o.dia))
          );
        cx.replaceChildren(um(x.a), um(x.b), h('p', {}, x.por));
      });
      return cx;
    }
  },
  alguem: {
    nome: 'Alguém',
    sub: 'Uma pessoa a um toque',
    tams: ['p'],
    faz(b) {
      const a = E.aj.alguem;
      return todo(
        b,
        a ? 'Falar com ' + a.nome : 'Escolher uma pessoa',
        () => import('./ajustes.js').then(m => m.folhaAlguem()),
        h('span', { class: 'quando' }, a ? 'Falar com' : 'Alguém'),
        h(
          'b',
          { class: 'fim', style: `font-size:${corpo(a?.nome || 'Quem você chamaria?', lado() - 28, 120, 40, 20)}px` },
          a?.nome || 'Quem você chamaria?'
        )
      );
    }
  }
};
const dito = (t, w, a, q) => {
  const { f, forte, n } = letra(t, w - 28, a - 60, 46, 15);
  return [
    h('b', { class: 'quando' }, q),
    h('span', { class: 'fim ditado' + (forte ? ' forte' : ''), style: `font-size:${f}px;-webkit-line-clamp:${n}` }, t)
  ];
};
function cartao(b, m, ao, sub) {
  return h(
    'div',
    { class: 'todo disco' },
    h(
      'button',
      {
        type: 'button',
        class: 'capa',
        'aria-label': m.titulo + (m.artista ? ', ' + m.artista : ''),
        onclick: e => ao({ de: e.currentTarget.closest('.bloco'), origem: alvo(b.id) })
      },
      capa(m)
    ),
    h(
      'div',
      { class: 'diz' },
      h('b', {}, m.titulo),
      h('span', {}, m.artista),
      b.tam === 'm'
        ? [
            sub ? h('small', {}, sub) : null,
            h('button', { type: 'button', class: 'fio', onclick: e => ouveTrecho(m, e.currentTarget) }, h('span', {}, 'Ouvir'))
          ]
        : null
    ),
    b.tam === 'p' && sub ? h('b', { class: 'selo' }, sub) : null
  );
}
/* o que está tocando no Spotify aparece no lugar da última música */
let ultAgora = { t: 0, m: null };
async function agora(b, el) {
  if (Date.now() - ultAgora.t > 25000) {
    ultAgora.t = Date.now();
    ultAgora.m = await spotify.agora().catch(() => null);
  }
  const m = ultAgora.m;
  if (!m?.tocando || !el.isConnected) return;
  const c = cartao(
    b,
    m,
    () => {
      const d = noDia(hoje()),
        x = { ...m };
      delete x.tocando;
      d.poe({ tipo: 'musica', musica: x }).then(o => (avisa('Está em hoje.', { ms: 1600 }), enriquece(o, d)));
    },
    'Tocando agora'
  );
  c.querySelector('.capa').setAttribute('aria-label', 'Tocando agora: ' + m.titulo + '. Pôr em hoje');
  el.querySelector('.todo')?.replaceWith(c);
}

/* ---------- a folha ---------- */
function bloco(b) {
  const T = BLOCOS[b.tipo],
    el = h('article', { class: `bloco ${b.tam} t-${b.tipo}`, 'data-id': b.id });
  if (b.cor) el.style.cssText = papelDe(b.cor);
  el.append(...[T.faz(b, medida(b.tam), el)].flat().filter(Boolean));
  if (el.style.cssText) el.classList.add('vestido');
  if (E.arruma) el.append(alcas(b, T));
  return el;
}
function alcas(b, T) {
  return h(
    'div',
    { class: 'alcas' },
    h('button', { type: 'button', class: 'pega', 'aria-label': `Mover ${T.nome}. Use as setas do teclado.` }, ic('puxa', 26)),
    h(
      'div',
      {},
      T.tams.length > 1 ? so('tamanho', 'Mudar o tamanho de ' + T.nome, () => cresceBloco(b)) : null,
      ['foto', 'mural', 'hoje'].includes(b.tipo)
        ? null
        : so('sinto', 'Trocar o papel de ' + T.nome, () => trocaPapel(b), b.cor ? { class: 'pp', style: papelDe(b.cor) } : {}),
      b.tipo === 'hoje' ? null : so('tira', 'Tirar ' + T.nome + ' do painel', () => tiraBloco(b))
    )
  );
}
const margem = () =>
  h(
    'header',
    { class: 'margem' },
    h('h1', {}, 'ECHO'),
    E.arruma
      ? h('button', { type: 'button', class: 'fio', onclick: () => arruma(false) }, 'Pronto')
      : [
          D.trancado ? h('button', { type: 'button', class: 'fio', onclick: abreSenha }, 'Abrir') : null,
          h('button', { type: 'button', class: 'fio', onclick: () => arruma(true) }, 'Arrumar'),
          h(
            'button',
            { type: 'button', class: 'fio', onclick: () => import('./ajustes.js').then(m => m.abreAjustes()) },
            'Ajustes'
          )
        ]
  );
let pede = 0;
export function refaz() {
  cancelAnimationFrame(pede);
  pede = requestAnimationFrame(desenha);
}
export function desenha() {
  cancelAnimationFrame(pede);
  const P = $('#painel');
  if (E.quieta) return;
  E.eco = E.aj.muda === false || sintoDo(hoje()) ? null : ecoDe(hoje());
  tema(E.aj.muda === false ? null : sintoDo(hoje()), E.eco);
  const q = E.aj.quieto ? ['hoje', 'paginas', 'pagina', 'alguem'] : null,
    L = layout().filter(
      b => BLOCOS[b.tipo] && (!q || q.includes(b.tipo)) && (!(b.ref && !D.trancado) || acha(b.ref) || pagina(b.ref))
    ),
    s = P.scrollTop,
    g = h(
      'div',
      { class: 'grade' },
      L.map(bloco),
      h(
        'article',
        { class: 'bloco p novo' },
        h(
          'button',
          { type: 'button', class: 'todo', onclick: () => porBloco() },
          h('span', { class: 'convite' }, ic('mais', 34), h('b', {}, 'Pôr um bloco'))
        )
      )
    );
  document.documentElement.toggleAttribute('data-quieto', !!E.aj.quieto);
  const f = h(
    'div',
    { class: 'folhona' },
    margem(),
    E.exemplo
      ? h(
          'p',
          { class: 'exemplo' },
          h('span', {}, 'Isto é um exemplo.'),
          h('button', { type: 'button', class: 'fio', onclick: sai }, 'Começar o meu')
        )
      : null,
    g
  );
  P.replaceChildren(f);
  E.aoDesenhar?.();
  /* os vincos caem exatamente entre as fileiras */
  f.style.setProperty('--my', g.offsetTop + 'px');
  document.body.classList.toggle('arrumando', E.arruma);
  P.scrollTop = s;
}
export function sai() {
  saiExemplo();
  E.arruma = false;
  desenha();
  $('#painel').scrollTop = 0;
  mudou();
}
/* entra e sai do modo de arrumar sem refazer os blocos: o dedo que está segurando um deles não pode perder o chão */
export function arruma(sim) {
  E.arruma = sim;
  document.body.classList.toggle('arrumando', sim);
  $('#painel .margem').replaceWith(margem());
  document.querySelectorAll('#painel .bloco[data-id]').forEach(el => {
    el.querySelector('.alcas')?.remove();
    const b = sim && layout().find(q => q.id === el.dataset.id);
    if (b) el.append(alcas(b, BLOCOS[b.tipo]));
  });
  if (sim) avisa('Segura e arrasta para mudar de lugar.', { ms: 2600 });
}

/* ---------- mudar os blocos ---------- */
/* anima cada bloco do lugar antigo para o novo */
function desliza(muda) {
  const A = new Map([...document.querySelectorAll('#painel .bloco')].map(e => [e.dataset.id, e.getBoundingClientRect()]));
  muda();
  if (calmo()) return;
  document.querySelectorAll('#painel .bloco').forEach(e => {
    const a = A.get(e.dataset.id),
      b = e.getBoundingClientRect();
    if (!a || e.classList.contains('levado')) return;
    const dx = a.left - b.left,
      dy = a.top - b.top;
    if (Math.abs(dx) + Math.abs(dy) > 1)
      e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
        duration: 230,
        easing: 'cubic-bezier(.2,.7,.2,1)'
      });
  });
}
function cresceBloco(b) {
  const T = BLOCOS[b.tipo].tams,
    O = ['p', 'm', 'g'].filter(t => T.includes(t));
  b.tam = O[(O.indexOf(b.tam) + 1) % O.length];
  desliza(desenha);
  salva();
}
function tiraBloco(b) {
  const L = layout(),
    i = L.indexOf(b);
  L.splice(i, 1);
  desliza(desenha);
  salva();
  avisa('Bloco tirado. O que você guardou continua.', {
    acao: [
      'Desfazer',
      () => {
        L.splice(i, 0, b);
        desliza(desenha);
        salva();
      }
    ]
  });
}
function trocaPapel(b) {
  folha('Papel do bloco', [
    h('h2', {}, 'Papel do bloco'),
    h(
      'div',
      { class: 'cores grandes' },
      [null, ...visiveis().map(s => s.id)].map(k =>
        h('button', {
          type: 'button',
          class: 'pp',
          style: papelDe(k),
          'aria-label': k ? sent(k).nome : 'O mesmo da folha',
          'aria-pressed': String((b.cor || null) === k),
          onclick: () => {
            if (k) b.cor = k;
            else delete b.cor;
            salva();
            fechaFolha(desenha);
          }
        })
      )
    )
  ]);
}
export function porBloco() {
  const poe = async (tipo, ref) => {
    layout().push({ id: novoId(), tipo, tam: BLOCOS[tipo].tams[0], ...(ref ? { ref } : {}) });
    await salva();
    fechaFolha(() => {
      desenha();
      const e = [...document.querySelectorAll('#painel .bloco')].at(-2);
      e?.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' });
    });
  };
  /* cria a página já com o lugar dela no painel */
  const nova = async () => {
    const q = cria(null, { origem: () => [...document.querySelectorAll('#painel .t-pagina')].at(-1) });
    layout().push({ id: novoId(), tipo: 'pagina', tam: 'p', ref: q.id });
    await salva();
  };
  const qual = () => {
    if (!D.paginas.length) return fechaFolha(nova);
    folha('Nota ou lista', [
      h('h2', {}, 'Nota ou lista'),
      h(
        'div',
        { class: 'linhas' },
        linha('Escrever uma nova', () => fechaFolha(nova), { icone: 'mais' }),
        D.paginas.map(p => linha(p.titulo || 'Sem nome', () => poe('pagina', p.id), { icone: 'pagina' }))
      )
    ]);
  };
  folha('Pôr um bloco', [
    h('h2', {}, 'Pôr um bloco'),
    h(
      'div',
      { class: 'linhas' },
      Object.entries(BLOCOS)
        .filter(([k, t]) => !t.so && !(k === 'hoje' && layout().some(b => b.tipo === 'hoje')))
        .map(([k, t]) => linha(t.nome, () => (k === 'pagina' ? qual() : poe(k)), { sub: t.sub }))
    )
  ]);
}

/* ---------- arrastar ---------- */
export function ligaArrasto() {
  const P = $('#painel');
  let t = 0;
  P.addEventListener('contextmenu', e => e.target.closest('.bloco') && e.preventDefault());
  P.addEventListener(
    'touchmove',
    e => {
      if (P._leva && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  P.addEventListener('pointerdown', e => {
    const el = e.target.closest('.bloco:not(.novo)');
    if (!el || e.button || topo()) return;
    if (E.arruma && e.target.closest('.alcas .so')) return;
    const x = e.clientX,
      y = e.clientY,
      ja = !!e.target.closest('.pega') || (E.arruma && e.pointerType === 'mouse');
    if (ja) e.preventDefault();
    const larga = () => {
        clearTimeout(t);
        removeEventListener('pointermove', mexe);
        removeEventListener('pointerup', larga);
        removeEventListener('pointercancel', larga);
      },
      mexe = m => Math.hypot(m.clientX - x, m.clientY - y) > 9 && larga();
    t = setTimeout(
      () => {
        larga();
        if (!E.arruma) arruma(true);
        engole();
        leva(el, e, x, y);
      },
      ja ? 0 : E.arruma ? 190 : 480
    );
    if (!ja) {
      addEventListener('pointermove', mexe);
      addEventListener('pointerup', larga);
      addEventListener('pointercancel', larga);
    }
  });
  P.addEventListener('keydown', e => {
    if (!e.target.closest?.('.pega')) return;
    const n = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!n) return;
    e.preventDefault();
    const id = e.target.closest('.bloco').dataset.id,
      L = layout(),
      i = L.findIndex(b => b.id === id),
      j = i + n;
    if (j < 0 || j >= L.length) return;
    L.splice(j, 0, L.splice(i, 1)[0]);
    desliza(desenha);
    salva();
    $(`#painel [data-id="${id}"] .pega`)?.focus();
  });
}
/* depois de segurar, o toque que solta não pode abrir o bloco */
function engole() {
  const f = e => {
    e.stopPropagation();
    e.preventDefault();
  };
  addEventListener('click', f, { capture: true, once: true });
  addEventListener('pointerup', () => setTimeout(() => removeEventListener('click', f, { capture: true }), 350), {
    once: true
  });
}
function leva(el, e, x0, y0) {
  const P = $('#painel'),
    r = el.getBoundingClientRect(),
    f = el.cloneNode(true),
    L = layout(),
    b = L.find(q => q.id === el.dataset.id);
  if (!b) return;
  /* a cópia que acompanha o dedo leva junto o que estava desenhado */
  const C = el.querySelectorAll('canvas');
  f.querySelectorAll('canvas').forEach((c, i) => {
    c.width = C[i].width;
    c.height = C[i].height;
    if (c.width) c.getContext('2d').drawImage(C[i], 0, 0);
  });
  P._leva = true;
  f.classList.add('voa');
  f.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  document.body.append(f);
  el.classList.add('levado');
  let x = e.clientX,
    y = e.clientY,
    vivo = true,
    ult = 0;
  const poe = () => (f.style.transform = `translate(${x - x0}px,${y - y0}px) scale(1.03)`);
  poe();
  const troca = () => {
    if (performance.now() - ult < 140) return;
    const cx = r.left + r.width / 2 + x - x0,
      cy = r.top + r.height / 2 + y - y0,
      o = [...P.querySelectorAll('.bloco[data-id]')].find(q => {
        if (q === el) return false;
        const k = q.getBoundingClientRect();
        return cx > k.left && cx < k.right && cy > k.top + k.height * 0.08 && cy < k.bottom - k.height * 0.08;
      });
    if (!o) return;
    const i = L.indexOf(b),
      j = L.findIndex(q => q.id === o.dataset.id);
    if (j < 0) return;
    ult = performance.now();
    desliza(() => {
      L.splice(j, 0, L.splice(i, 1)[0]);
      const g = P.querySelector('.grade'),
        d = L.slice(L.indexOf(b) + 1).find(q => g.querySelector(`[data-id="${q.id}"]`));
      g.insertBefore(el, d ? g.querySelector(`[data-id="${d.id}"]`) : g.querySelector('.novo'));
    });
  };
  const roda = () => {
    if (!vivo) return;
    const v = y < 120 ? (y - 120) / 8 : y > innerHeight - 150 ? (y - innerHeight + 150) / 8 : 0;
    if (v) {
      P.scrollTop += v;
      troca();
    }
    requestAnimationFrame(roda);
  };
  const anda = m => {
      x = m.clientX;
      y = m.clientY;
      poe();
      troca();
    },
    fim = async () => {
      vivo = false;
      removeEventListener('pointermove', anda);
      removeEventListener('pointerup', fim);
      removeEventListener('pointercancel', fim);
      const q = el.getBoundingClientRect();
      await f
        .animate([{ transform: f.style.transform }, { transform: `translate(${q.left - r.left}px,${q.top - r.top}px)` }], {
          duration: calmo() ? 0 : 180,
          easing: 'ease-out'
        })
        .finished.catch(() => {});
      f.remove();
      el.classList.remove('levado');
      P._leva = false;
      salva();
    };
  addEventListener('pointermove', anda);
  addEventListener('pointerup', fim);
  addEventListener('pointercancel', fim);
  requestAnimationFrame(roda);
}
