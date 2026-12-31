/* Voltar pelo tempo: o ano na cortina, o mês em cordões, a lista, uma memória, as coleções e o filme do período. */
import { ATM } from './atmosferas.js';
import {
  E,
  $,
  h,
  et,
  muda,
  corta,
  veste,
  avisa,
  folha,
  fechaFolha,
  MESES,
  hora,
  dataCurta,
  dataLonga,
  quando,
  maius,
  conta
} from './base.js';
import { V, mudaAtm, moderado, guardaAjustes } from './nucleo.js';
import { casa } from './app.js';
import { folhaEntra, folhaCriaSenha } from './ajustes.js';
import { toca, silencia, tocador } from './guardar.js';
import { trecho, linkSpotify } from './musica.js';
import { diaDe, dataDo } from './ano.js';
import { lencol } from './esculturas.js';
import { carrega, Mapa } from './ligacoes.js';
import { anoDeExemplo } from './exemplo.js';

const base = $('#base');
let vista = { ano: new Date().getFullYear(), mes: null, col: null },
  dia,
  tit,
  regua,
  mapaDe = null;
const nomeDe = r =>
  r.nome ||
  (r.texto
    ? r.texto.split('\n')[0].slice(0, 46) + (r.texto.length > 46 ? '…' : '')
    : r.musica
      ? r.musica.titulo
      : 'Só o gesto');

/* ---------- entrar ---------- */
export async function irMemorias() {
  if (E.exemplo) return telaAno();
  if (!V.cofre.temSenha && !E.aj.semSenha && (await V.cofre.conta('itens')))
    return folhaCriaSenha(irMemorias, () => {
      E.aj.semSenha = true;
      irMemorias();
    });
  if (!V.cofre.aberto) return folhaEntra(irMemorias);
  if (!E.regs) {
    const L = await V.cofre.lista();
    E.regs = L.filter(x => x.tipo !== 'colecao').sort((a, b) => a.t - b.t);
    E.cols = L.filter(x => x.tipo === 'colecao');
    if (V.cofre.ruins) avisa('Não consegui abrir ' + conta(V.cofre.ruins, 'memória', 'memórias') + '.');
  }
  const u = E.regs[E.regs.length - 1];
  vista = { ano: u ? new Date(u.t).getFullYear() : new Date().getFullYear(), mes: null, col: null };
  telaAno();
  lembraCopia();
}
/* sem cópia, perder o celular é perder tudo; um aviso por semana, no máximo, e só quando faz diferença */
async function lembraCopia() {
  const c = await V.cofre.le('copia'),
    mes = 30 * 864e5,
    agora = Date.now();
  if (E.regs.length < 5 || agora - (c?.quando || 0) < mes || agora - (E.aj.lembrei || 0) < 7 * 864e5) return;
  E.aj.lembrei = agora;
  guardaAjustes();
  avisa(
    c
      ? 'Faz mais de um mês da última cópia. Toque em ECHO, no alto, para salvar outra.'
      : 'Você ainda não tem uma cópia. Toque em ECHO, no alto, para salvar.',
    6000
  );
}
export function tranca() {
  if (!V.cofre.temSenha) return;
  if (E.exemplo) {
    V.cofre.fecha();
    E.regsMeus = E.colsMeus = null;
    return;
  }
  V.cofre.fecha();
  E.regs = E.cols = null;
  mapaDe = null;
  silencia();
  E.cada = null;
  if (E.tela !== 'mao' && E.tela !== 'ensina') {
    fechaFolha(true);
    casa();
    avisa('As memórias foram trancadas.');
  }
}
const sai = () => {
  silencia();
  E.cada = null;
  if (E.exemplo) {
    E.exemplo = false;
    E.regs = E.regsMeus;
    E.cols = E.colsMeus;
    mapaDe = null;
  }
  casa();
};
export function verExemplo() {
  if (E.exemplo) {
    fechaFolha(true);
    return telaAno();
  }
  E.regsMeus = E.regs;
  E.colsMeus = E.cols;
  E.exemplo = true;
  E.regs = anoDeExemplo();
  E.cols = [];
  mapaDe = null;
  vista = { ano: new Date(E.regs[E.regs.length - 1].t).getFullYear(), mes: null, col: null };
  fechaFolha(true);
  telaAno();
  avisa('Este ano é inventado. Nada aqui é seu.', 5000);
}

/* ---------- a cortina do ano ---------- */
export function telaAno() {
  E.tela = 'memorias';
  document.body.dataset.tela = 'memorias';
  document.body.classList.remove('mexendo');
  V.eco.para();
  E.cada = null;
  const muito = E.regs.length;
  const passa = d => {
    if (vista.mes === null) vista.ano += d;
    else {
      vista.mes += d;
      if (vista.mes < 0) {
        vista.mes = 11;
        vista.ano--;
      }
      if (vista.mes > 11) {
        vista.mes = 0;
        vista.ano++;
      }
    }
    V.ano.sel = -1;
    pinta();
  };
  const zoom = m => {
    const s = V.ano.sel;
    vista.mes = m ? (s >= 0 ? dataDo(vista.ano, s).getMonth() : ultimoMes()) : null;
    pinta();
  };
  const bA = et('Ano', () => zoom(false), { class: 'fina' }),
    bM = et('Mês', () => zoom(true), { class: 'fina' });
  base.replaceChildren(
    (regua = h('div', { class: 'regua', 'aria-hidden': 'true' })),
    h(
      'div',
      { class: 'ano' },
      et('‹', () => passa(-1), { class: 'fina', 'aria-label': 'Anterior' }),
      (tit = h('h1', { 'aria-live': 'polite' })),
      et('›', () => passa(1), { class: 'fina', 'aria-label': 'Próximo' })
    ),
    (dia = h('div', { class: 'dia', 'aria-live': 'polite' })),
    h(
      'div',
      { class: 'fila' },
      bA,
      bM,
      et('Lista', folhaLista, { class: 'fina' }),
      vista.col
        ? et(
            'Descosturar',
            () => {
              vista.col = null;
              telaAno();
            },
            { class: 'fina' }
          )
        : null
    ),
    h(
      'nav',
      { class: 'tres', 'aria-label': 'Memórias' },
      et(E.exemplo ? 'Sair do exemplo' : 'Voltar', sai, { class: 'fica' }),
      et('Assistir', () => assistir(doPeriodo()), { class: 'acao' }),
      et('Coleções', folhaColecoes)
    )
  );
  veste('neutro');
  V.som.vai('neutro');
  E.atm = 'neutro';
  if (!V.ano.ativo) V.fios.escrAlvo = 0;
  pinta();
  function pinta() {
    bA.setAttribute('aria-pressed', vista.mes === null);
    bM.setAttribute('aria-pressed', vista.mes !== null);
    desenhaPeriodo(muito);
    corta(base);
  }
}
export function redesenha() {
  if (E.regs) {
    desenhaPeriodo(E.regs.length);
    corta(base);
  }
}
const ultimoMes = () => {
  const L = E.regs.filter(r => new Date(r.t).getFullYear() === vista.ano);
  return new Date(L.length ? L[L.length - 1].t : Date.now()).getMonth();
};
const doPeriodo = () =>
  (vista.col ? E.regs.filter(r => vista.col.ids.includes(r.id)) : E.regs).filter(r => {
    const d = new Date(r.t);
    return d.getFullYear() === vista.ano && (vista.mes === null || d.getMonth() === vista.mes);
  });
function desenhaPeriodo(muito) {
  const m = vista.mes,
    regs = vista.col ? E.regs.filter(r => vista.col.ids.includes(r.id)) : E.regs,
    L = doPeriodo();
  tit.textContent = m === null ? vista.ano : maius(MESES[m]);
  tit.title = m === null ? '' : vista.ano;
  /* a cortina termina logo acima da régua */
  const yR = regua.getBoundingClientRect().top - 8,
    F = V.fios,
    nd = 1 - (yR / F.H) * 2;
  V.ano.fimY = (nd * F.vp[15] - F.vp[13]) / (F.vp[5] - nd * F.vp[7]);
  V.ano.mostra(vista.ano, regs, { mes: m, dur: 1.2 });
  V.ano.costura(vista.col ? regs : null);
  const pt = [];
  if (m === null) {
    for (let k = 0; k < 12; k++) pt.push([V.ano.xDo(diaDe(new Date(vista.ano, k, 15))), MESES[k][0].toUpperCase(), false]);
  } else {
    const n = new Date(vista.ano, m + 1, 0).getDate(),
      a = diaDe(new Date(vista.ano, m, 1));
    for (let k = 0; k < n; k++) {
      const tem = V.ano.porDia.has(a + k);
      if (tem || k === 0 || k === n - 1 || (k + 1) % 5 === 0) pt.push([V.ano.xDo(a + k), k + 1, tem]);
    }
  }
  const nums = pt.filter(([x, , tem]) => tem || !pt.some(([y, , t]) => t && Math.abs(x - y) < 17));
  regua.replaceChildren(
    ...nums.map(([x, t, tem]) => h('span', { class: tem ? 'tem' : '', style: `left:${x.toFixed(1)}px` }, String(t)))
  );
  mostraDia(
    V.ano.sel,
    L.length
      ? vista.col
        ? vista.col.nome + ': ' + conta(L.length, 'memória', 'memórias') + (m === null ? ' neste ano.' : ' neste mês.')
        : conta(L.length, 'memória', 'memórias') + '. Passa o dedo nos fios para achar um dia.'
      : muito
        ? m === null
          ? 'Nada guardado neste ano.'
          : 'Nada guardado neste mês.'
        : 'Ainda não tem nada aqui. Guarda um momento, e o fio de hoje ganha cor.'
  );
}
function mostraDia(i, vazio) {
  if (i < 0) {
    dia.replaceChildren(h('p', { class: 'sub' }, vazio));
    return;
  }
  const L = V.ano.porDia.get(i) || [],
    t = dataDo(vista.ano, i);
  dia.replaceChildren(
    h('p', { class: 'grande' }, maius(dataLonga(t))),
    L.length
      ? h(
          'div',
          { class: 'opcoes' },
          L.slice()
            .sort((a, b) => a.t - b.t)
            .slice(0, 4)
            .map(r => et(hora(r.t) + ' ' + (r.nome || ATM[r.atm].titulo).slice(0, 18), () => abre(r), { class: 'fina' }))
        )
      : h('p', { class: 'sub' }, i > V.ano.hoje ? 'Esse dia ainda não chegou.' : 'Nada guardado nesse dia.')
  );
  corta(dia);
}
let ulD = -1;
export function tocaAno(e, fase) {
  if (fase === 'sobe') return;
  const d = V.ano.diaEm(e.clientX);
  if (d !== V.ano.sel || d !== ulD) {
    V.ano.sel = ulD = d;
    mostraDia(d, '');
  }
}
addEventListener('keydown', e => {
  if (E.tela !== 'memorias' || $('#capa').inert || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const D = [...V.ano.porDia.keys()].sort((a, b) => a - b);
  if (!D.length) return;
  e.preventDefault();
  const p = e.key === 'ArrowRight',
    i = V.ano.sel;
  const n = p ? (D.find(x => x > i) ?? D[0]) : (D.filter(x => x < i).pop() ?? D[D.length - 1]);
  V.ano.sel = n;
  mostraDia(n, '');
});

/* ---------- lista ---------- */
function linhaReg(r, ao) {
  const tem = [
    r.texto && 'texto',
    r.fotos?.length && conta(r.fotos.length, 'foto', 'fotos'),
    r.audio && 'voz',
    r.musica && r.musica.titulo,
    r.respostas?.length && conta(r.respostas.length, 'resposta', 'respostas')
  ]
    .filter(Boolean)
    .join(', ');
  return h(
    'button',
    { type: 'button', class: 'item', onclick: () => ao(r) },
    h('i', { style: 'background:' + ATM[r.atm].marca }),
    h(
      'span',
      {},
      h('b', {}, nomeDe(r)),
      h('small', {}, dataCurta(r.t) + ', ' + hora(r.t) + '. ' + ATM[r.atm].titulo + (tem ? '. ' + maius(tem) + '.' : '.'))
    )
  );
}
function folhaLista() {
  const G = new Map();
  for (const r of (vista.col ? E.regs.filter(r => vista.col.ids.includes(r.id)) : E.regs).slice().reverse()) {
    const d = new Date(r.t),
      k = MESES[d.getMonth()] + ' de ' + d.getFullYear();
    (G.get(k) || G.set(k, []).get(k)).push(r);
  }
  folha('Lista de memórias', [
    h('h1', {}, vista.col ? vista.col.nome : 'Tudo que você guardou'),
    G.size
      ? h(
          'div',
          { class: 'lista' },
          [...G].map(([k, L]) =>
            h(
              'section',
              {},
              h('h2', {}, maius(k)),
              L.map(r =>
                linhaReg(r, x => {
                  fechaFolha(true);
                  abre(x);
                })
              )
            )
          )
        )
      : h('p', {}, 'Ainda não tem nada aqui.'),
    h(
      'div',
      { class: 'pe' },
      E.regs.some(r => r.musica) ? et('Ver pelas músicas', folhaMusicas) : null,
      et('Fechar', () => fechaFolha())
    )
  ]);
}
/* as músicas que já apareceram, separadas pela atmosfera em que apareceram */
function folhaMusicas() {
  const G = new Map();
  for (const r of E.regs)
    if (r.musica) {
      const g = G.get(r.atm) || G.set(r.atm, new Map()).get(r.atm),
        k = (r.musica.titulo + '|' + r.musica.artista).toLowerCase();
      (g.get(k) || g.set(k, []).get(k)).push(r);
    }
  folha('Músicas', [
    h('div', {}, h('h1', {}, 'As suas músicas'), h('p', {}, 'Cada uma leva ao último dia em que apareceu.')),
    ...[...G]
      .sort((a, b) => b[1].size - a[1].size)
      .map(([n, g]) =>
        h(
          'section',
          {},
          h(
            'div',
            { class: 'nomes curtos' },
            h(
              'p',
              {
                class: 'banda',
                style: `background:${ATM[n].fundo};color:${ATM[n].ui.chao};font-variation-settings:${ATM[n].g};letter-spacing:${ATM[n].ls}`
              },
              ATM[n].titulo
            )
          ),
          h(
            'div',
            { class: 'achados' },
            [...g.values()]
              .sort((a, b) => b.length - a.length)
              .map(L => {
                const r = L[L.length - 1],
                  m = r.musica,
                  c = h('span', { class: 'semcapa' });
                if (m.arte)
                  V.cofre.leArquivo(m.arte).then(b => b && c.replaceWith(h('img', { src: URL.createObjectURL(b), alt: '' })));
                return h(
                  'button',
                  {
                    type: 'button',
                    onclick: () => {
                      fechaFolha(true);
                      abre(r);
                    }
                  },
                  c,
                  h(
                    'span',
                    {},
                    h('b', {}, m.titulo),
                    h('small', {}, [m.artista, L.length > 1 ? L.length + ' vezes' : dataCurta(r.t)].filter(Boolean).join('. '))
                  )
                );
              })
          )
        )
      ),
    h('div', { class: 'pe' }, et('Voltar', folhaLista))
  ]);
}

/* ---------- uma memória ---------- */
let atual = null;
export async function abre(r) {
  atual = r;
  E.tela = 'memoria';
  document.body.dataset.tela = 'memoria';
  silencia();
  V.ano.some();
  E.cada = null;
  mudaAtm(r.atm);
  const urls = [];
  let palco = 'gesto',
    prox = 0;
  const cont = h('div', { class: 'conteudo', tabindex: '0', role: 'region', 'aria-label': 'Memória' }),
    lig = h('div', {}),
    F = r.fotos || [];
  const bG = et('Gesto', () => troca('gesto'), { class: 'fina', 'aria-pressed': 'true' }),
    bF = F.map((f, k) =>
      et(F.length > 1 ? 'Foto ' + (k + 1) : 'Foto', () => troca(f), { class: 'fina', 'aria-pressed': 'false' })
    ),
    bI = et('Ver inteira', () => inteira(palco), { class: 'fina', hidden: true });
  async function troca(q) {
    palco = q;
    bG.setAttribute('aria-pressed', q === 'gesto');
    bF.forEach((b, k) => b.setAttribute('aria-pressed', F[k] === q));
    bI.hidden = q === 'gesto';
    V.eco.para();
    if (q === 'gesto') {
      mudaAtm(r.atm, { roupa: false, som: false });
      prox = 1.2;
    } else await fotoNosFios(q, r, cont, urls);
    corta(base);
  }
  const m = r.musica,
    dt = h('p', { class: 'data' }, maius(dataLonga(r.t)) + ', ' + hora(r.t));
  let capa = null;
  if (m) {
    capa = h('span', { class: 'semcapa' });
    if (m.arte)
      V.cofre.leArquivo(m.arte).then(b => {
        if (b) {
          const u = URL.createObjectURL(b);
          urls.push(u);
          capa.replaceWith(h('img', { src: u, alt: 'Capa de ' + (m.album || m.titulo) }));
        }
      });
  }
  const respostas = h(
    'div',
    {},
    (r.respostas || []).map(x =>
      h(
        'div',
        { class: 'resposta', style: 'margin-top:14px' },
        h('p', { class: 'data' }, maius(quando(x.t))),
        h('p', { class: 'texto' }, x.texto)
      )
    )
  );
  cont.append(
    ...[
      h(
        'div',
        {},
        dt,
        r.nome ? h('h1', {}, r.nome) : !r.texto && !r.audio && !m && !F.length ? h('h1', {}, 'Só o gesto.') : null
      ),
      r.texto ? h('p', { class: 'texto' }, r.texto) : null,
      r.contexto ? h('div', {}, h('h2', {}, 'O que estava acontecendo'), h('p', { class: 'texto' }, r.contexto)) : null,
      r.audio ? tocador(r.audio) : null,
      m
        ? h(
            'div',
            {},
            h('div', { class: 'musica' }, capa, h('div', {}, h('b', {}, m.titulo), h('span', {}, m.artista))),
            h('div', { class: 'opcoes', style: 'margin-top:12px' }, botaoTrecho(m), botaoSpotify(m))
          )
        : null,
      r.respostas?.length ? h('div', {}, h('h2', {}, 'Respostas'), respostas) : null,
      lig
    ].filter(Boolean)
  );
  base.replaceChildren(
    h('div', { class: 'palco' }, F.length ? [bG, ...bF, bI] : null),
    cont,
    h(
      'nav',
      { class: 'tres', 'aria-label': 'Memória' },
      et(
        'Voltar',
        () => {
          limpa();
          telaAno();
        },
        { class: 'fica' }
      ),
      et('Responder', () => responder(r), { class: 'acao', disabled: E.exemplo }),
      et('Mais', () => mais(r))
    )
  );
  corta(base);
  base.querySelector('.palco').hidden = !F.length;
  ligacoes(r, lig);
  const limpa = () => {
    urls.forEach(u => URL.revokeObjectURL(u));
    silencia();
    E.cada = null;
    V.fios.c.fimLencol = undefined;
  };
  /* o gesto se refaz de tempos em tempos */
  prox = 1.5;
  E.cada = d => {
    if (palco !== 'gesto' || !r.gesto || V.eco.vivo || V.fios.dedos.size) return;
    prox -= d;
    if (prox <= 0) {
      V.eco.toca(r.gesto, { atraso: 10, volta: 1, vezes: 1, forca: moderado() ? 0.35 : 0.95 });
      prox = moderado() ? 9 : 3.2;
    }
  };
  if (F.length)
    setTimeout(() => {
      if (atual === r && palco === 'gesto' && E.tela === 'memoria') troca(F[0]);
    }, 4200);
}
async function fotoNosFios(f, r, cont, urls) {
  const b = await V.cofre.leArquivo(f);
  if (!b) return avisa('Não achei essa foto.');
  const im = await createImageBitmap(b),
    F = V.fios,
    W = F.W,
    H = F.H,
    m = F.vp,
    a = F.c.a;
  const topo = $('#topo').getBoundingClientRect().bottom + 14,
    fim = base.querySelector('.palco').getBoundingClientRect().top - 16,
    lm = Math.min(W * 0.97, 900),
    am = Math.max(120, fim - topo),
    k = Math.min(lm / im.width, am / im.height),
    w = im.width * k,
    alt = im.height * k,
    x0 = (W - w) / 2,
    y0 = topo + (am - alt) / 2;
  const Y = p => {
      const n = 1 - (p / H) * 2;
      return (n * m[15] - m[13]) / (m[5] - n * m[7]);
    },
    X = p => ((p / W) * 2 - 1) * a * (m[15] / (m[0] * a)),
    yf = Y(Math.min(fim + 4, y0 + alt + 26)),
    lw = a * 1.03;
  F.c.fimLencol = yf;
  const c = document.createElement('canvas');
  c.width = Math.min(734, Math.round(w * 1.4));
  c.height = Math.round((c.width * alt) / w);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  im.close?.();
  F.vaiForma(lencol, { dur: 1.1 });
  F.pintaCom(i => ['#efe7d8', '#e4d9c4', 0.5, 1.4, 1.5]);
  F.luzCom(r.atm, {
    pos: [-0.6, 1.3, 3.9],
    alvo: [0, 0.3, 0],
    cor: [1.02, 1.0, 0.96],
    amb: 0.52,
    foco: 1.1,
    queda: 0.55,
    som: 0.5,
    oclu: 0.25,
    bri: 0.06,
    larg: 0.0024 * Math.max(1, a / 0.46)
  });
  F.tinge(
    c,
    [
      (X(x0) + lw) / (2 * lw),
      (1.32 - Y(y0)) / (1.32 - yf),
      (X(x0 + w) - X(x0)) / (2 * lw),
      (Y(y0) - Y(y0 + alt)) / (1.32 - yf)
    ],
    { desliza: 0.004 }
  );
}
async function inteira(f) {
  const b = await V.cofre.leArquivo(f);
  if (!b) return;
  const u = URL.createObjectURL(b),
    cx = h(
      'div',
      { class: 'inteira', role: 'dialog', 'aria-label': 'Foto inteira' },
      h('img', { src: u, alt: 'Foto guardada nesta memória' }),
      et('Fechar', () => {
        URL.revokeObjectURL(u);
        cx.remove();
        $('#capa').inert = false;
      })
    );
  $('#capa').inert = true;
  $('#folhas').append(cx);
  corta(cx);
  cx.querySelector('button').focus();
}
function botaoTrecho(m) {
  let liga = false;
  const b = et(
    'Ouvir trecho',
    async () => {
      if (liga) return silencia();
      muda(b, 'Abrindo');
      const u = await trecho(m).catch(() => '');
      if (!u) {
        muda(b, 'Ouvir trecho');
        return avisa(navigator.onLine === false ? 'Sem internet para tocar o trecho.' : 'Essa música não tem trecho.');
      }
      liga = true;
      muda(b, 'Parar');
      toca(u, {
        fim: () => {
          liga = false;
          muda(b, 'Ouvir trecho');
        }
      }).catch(() => avisa('Não consegui tocar o trecho.'));
    },
    { class: 'fina' }
  );
  return b;
}
function botaoSpotify(m) {
  if (V.spotify.ligado && m.sp)
    return et(
      'Tocar no Spotify',
      async () => {
        try {
          await V.spotify.toca(m);
          avisa('Tocando no seu Spotify.');
        } catch {
          window.open(linkSpotify(m), '_blank', 'noopener');
        }
      },
      { class: 'fina' }
    );
  return h(
    'a',
    { class: 'et fina', href: linkSpotify(m), target: '_blank', rel: 'noopener' },
    h('i', { class: 'corte', 'aria-hidden': 'true' }),
    h('span', {}, 'Abrir no Spotify')
  );
}

function responder(r) {
  const t = h('textarea', { rows: '6', placeholder: 'De hoje para aquele dia.' }),
    ok = async () => {
      const v = t.value.trim();
      if (!v) return t.focus();
      (r.respostas ||= []).push({ t: Date.now(), texto: v });
      await V.cofre.guarda(r);
      mapaDe = null;
      fechaFolha(true);
      abre(r);
    };
  folha('Responder', [
    h('h1', {}, 'O que mudou?'),
    h('p', {}, 'A memória fica como foi. Sua resposta entra embaixo, com a data de hoje.'),
    h('label', {}, h('span', {}, 'Resposta'), t),
    h(
      'div',
      { class: 'pe' },
      et('Guardar', ok, { class: 'acao' }),
      et('Voltar', () => fechaFolha())
    )
  ]);
}
function mais(r) {
  const cs = (E.cols || []).filter(c => c.ids.includes(r.id));
  folha('Mais', [
    h('h1', {}, nomeDe(r)),
    cs.length ? h('p', {}, 'Está em: ' + cs.map(c => c.nome).join(', ') + '.') : null,
    h(
      'div',
      { class: 'cinco' },
      et('Juntar numa coleção', () => escolheColecao(r)),
      et('Assistir ao gesto', () => {
        fechaFolha(true);
        if (r.gesto) V.eco.toca(r.gesto, { atraso: 10, volta: 1, vezes: 1, forca: 1 });
      })
    ),
    E.exemplo
      ? null
      : h(
          'div',
          {},
          h('h2', {}, 'Apagar'),
          et('Apagar esta memória', () =>
            folha('Apagar', [
              h('h1', {}, 'Apagar de vez?'),
              h('p', {}, 'O gesto, o texto, as fotos e o áudio desta memória somem deste celular. Não dá para desfazer.'),
              h(
                'div',
                { class: 'pe' },
                et(
                  'Apagar',
                  async () => {
                    await V.cofre.apaga(r);
                    if (r.musica?.arte) await V.cofre.tira('arquivos', r.musica.arte.id);
                    E.regs = E.regs.filter(x => x !== r);
                    for (const c of E.cols || [])
                      if (c.ids.includes(r.id)) {
                        c.ids = c.ids.filter(i => i !== r.id);
                        await V.cofre.guarda(c);
                      }
                    mapaDe = null;
                    fechaFolha(true);
                    telaAno();
                    avisa('Apagada.');
                  },
                  { class: 'acao' }
                ),
                et('Não apagar', () => mais(r))
              )
            ])
          )
        ),
    h(
      'div',
      { class: 'pe' },
      et('Fechar', () => fechaFolha())
    )
  ]);
}

/* ---------- ligações: a IA de dentro do aparelho ---------- */
async function mapa() {
  if (mapaDe && mapaDe.n === E.regs.length) return mapaDe.m;
  await carrega();
  mapaDe = { n: E.regs.length, m: new Mapa(E.regs) };
  return mapaDe.m;
}
function pedeIA(ok) {
  return h(
    'div',
    {},
    h('h2', {}, 'Ligações'),
    h('p', {}, 'Posso ler seus textos aqui no aparelho para achar memórias parecidas? Nada é enviado.'),
    h(
      'div',
      { class: 'opcoes', style: 'margin-top:10px' },
      et(
        'Pode',
        async () => {
          E.aj.ia = true;
          await guardaAjustes();
          ok();
        },
        { class: 'fina', 'aria-pressed': 'true' }
      ),
      et(
        'Não',
        async () => {
          E.aj.ia = false;
          await guardaAjustes();
          ok();
        },
        { class: 'fina' }
      )
    )
  );
}
async function ligacoes(r, onde) {
  if (E.regs.length < 3) return;
  if (E.aj.ia === null && !E.exemplo) {
    onde.replaceChildren(
      pedeIA(() => {
        onde.replaceChildren();
        ligacoes(r, onde);
      })
    );
    corta(onde);
    return;
  }
  if (E.aj.ia === false && !E.exemplo) return;
  try {
    const M = await mapa(),
      L = M.de(r, 4);
    if (atual !== r || !L.length) return;
    onde.replaceChildren(
      h('h2', {}, 'Ligadas a esta'),
      ...L.map(({ r: o, por }) =>
        h(
          'button',
          { type: 'button', class: 'ligada', onclick: () => abre(o) },
          h('b', {}, h('i', { class: 'cor', style: 'background:' + ATM[o.atm].marca }), nomeDe(o)),
          h('small', {}, por + '. ' + maius(dataCurta(o.t)) + '.')
        )
      )
    );
  } catch {}
}

/* ---------- coleções: um fio que costura os dias ---------- */
async function folhaColecoes() {
  const cx = h('div', {}),
    pinta = async () => {
      if (E.aj.ia === null && !E.exemplo && E.regs.length > 5)
        return (cx.replaceChildren(pedeIA(() => folhaColecoes())), corta(cx));
      if (!E.exemplo && !E.aj.ia) return;
      try {
        const M = await mapa(),
          ja = new Set((E.cols || []).map(c => c.nome.toLowerCase())),
          G = M.grupos(E.aj.recusados || []).filter(g => !ja.has(g.nome.toLowerCase()));
        if (!G.length) return;
        cx.replaceChildren(
          h('h2', {}, 'Voltam bastante'),
          ...G.map(g =>
            h(
              'div',
              { class: 'linha' },
              h('div', {}, h('b', {}, g.nome), h('small', {}, conta(g.ids.length, 'memória', 'memórias'))),
              et(
                'Juntar',
                async () => {
                  await novaColecao(g.nome, g.ids);
                },
                { class: 'fina' }
              ),
              et(
                'Não',
                async () => {
                  (E.aj.recusados ||= []).push(g.palavra);
                  await guardaAjustes();
                  folhaColecoes();
                },
                { class: 'fina' }
              )
            )
          )
        );
        corta(cx);
      } catch {}
    };
  folha('Coleções', [
    h('h1', {}, 'Coleções'),
    h('p', {}, 'Uma coleção é um fio que passa pelos dias que têm a ver um com o outro.'),
    (E.cols || []).length
      ? h(
          'div',
          { class: 'lista' },
          E.cols.map(c =>
            h(
              'button',
              {
                type: 'button',
                class: 'item',
                onclick: () => {
                  fechaFolha(true);
                  verColecao(c);
                }
              },
              h('i', { style: 'background:#c8321a' }),
              h('span', {}, h('b', {}, c.nome), h('small', {}, conta(c.ids.length, 'memória', 'memórias')))
            )
          )
        )
      : null,
    cx,
    h(
      'div',
      { class: 'pe' },
      et('Nova coleção', () => criaColecao(), { class: 'acao' }),
      et('Fechar', () => fechaFolha())
    )
  ]);
  pinta();
}
async function novaColecao(nome, ids) {
  const c = { tipo: 'colecao', nome, ids: [...new Set(ids)], t: Date.now() };
  if (E.exemplo) c.id = 'x' + Math.random();
  else await V.cofre.guarda(c);
  (E.cols ||= []).push(c);
  fechaFolha(true);
  verColecao(c);
}
function verColecao(c) {
  const L = E.regs.filter(r => c.ids.includes(r.id));
  vista = { ano: L.length ? new Date(L[L.length - 1].t).getFullYear() : vista.ano, mes: null, col: c };
  V.ano.sel = -1;
  telaAno();
}
function criaColecao(pre = []) {
  const n = h('input', { type: 'text', maxlength: '40', placeholder: 'Nome da coleção', autocomplete: 'off' }),
    S = new Set(pre),
    erro = h('p', { class: 'erro', role: 'alert' }),
    L = h(
      'div',
      { class: 'lista' },
      E.regs
        .slice()
        .reverse()
        .slice(0, 120)
        .map(r => {
          const b = linhaReg(r, () => {
            S.has(r.id) ? S.delete(r.id) : S.add(r.id);
            b.setAttribute('aria-pressed', S.has(r.id));
            b.style.opacity = S.has(r.id) ? 1 : 0.55;
          });
          b.setAttribute('aria-pressed', S.has(r.id));
          b.style.opacity = S.has(r.id) ? 1 : 0.55;
          return b;
        })
    );
  folha('Nova coleção', [
    h('h1', {}, 'Nova coleção'),
    h('label', {}, h('span', {}, 'Nome'), n),
    h('div', {}, h('h2', {}, 'Quais memórias?'), L),
    erro,
    h(
      'div',
      { class: 'pe' },
      et(
        'Criar',
        () => {
          const v = n.value.trim();
          if (!v) {
            erro.textContent = 'Falta o nome.';
            return n.focus();
          }
          if (!S.size) {
            erro.textContent = 'Escolhe pelo menos uma memória.';
            return;
          }
          novaColecao(v, S);
        },
        { class: 'acao' }
      ),
      et('Voltar', folhaColecoes)
    )
  ]);
}
function escolheColecao(r) {
  folha('Juntar numa coleção', [
    h('h1', {}, 'Em qual coleção?'),
    h(
      'div',
      { class: 'cinco' },
      (E.cols || []).map(c =>
        et(
          (c.ids.includes(r.id) ? 'Tirar de ' : '') + c.nome,
          async () => {
            c.ids = c.ids.includes(r.id) ? c.ids.filter(i => i !== r.id) : [...c.ids, r.id];
            if (!E.exemplo) await V.cofre.guarda(c);
            fechaFolha(true);
            avisa(c.ids.includes(r.id) ? 'Juntei em ' + c.nome + '.' : 'Tirei de ' + c.nome + '.');
          },
          { 'aria-pressed': String(c.ids.includes(r.id)) }
        )
      ),
      et('Nova coleção', () => criaColecao([r.id]))
    ),
    h(
      'div',
      { class: 'pe' },
      et('Voltar', () => mais(r))
    )
  ]);
}

/* ---------- assistir: a retrospectiva ---------- */
function assistir(L) {
  if (!L.length) return avisa('Não tem nada guardado neste período.');
  const total = L.length;
  if (L.length > 48) {
    const k = L.length / 48;
    const cheias = L.filter(r => r.texto || r.fotos || r.musica || r.nome);
    L =
      cheias.length >= 48
        ? cheias.filter((_, i) => i % Math.ceil(cheias.length / 48) === 0)
        : [...new Set([...cheias, ...Array.from({ length: 48 - cheias.length }, (_, i) => L[Math.floor(i * k)])])].sort(
            (a, b) => a.t - b.t
          );
  }
  const dur = Math.max(2.3, Math.min(6, 110 / L.length));
  let i = -1,
    resta = 0.1,
    pausa = false,
    urls = [];
  const era = { ...vista },
    nome = vista.col ? vista.col.nome : vista.mes === null ? String(vista.ano) : maius(MESES[vista.mes]) + ' de ' + vista.ano;
  E.tela = 'assistir';
  document.body.dataset.tela = 'assistir';
  V.ano.some();
  const f = h('p', { id: 'frase', class: 'menor' }),
    s = h('p', { class: 'sub', style: 'margin-bottom:16px;min-height:1.4em' }),
    bP = et(
      'Pausar',
      () => {
        pausa = !pausa;
        muda(bP, pausa ? 'Continuar' : 'Pausar');
      },
      { class: 'acao' }
    );
  const fim = () => {
    silencia();
    E.cada = null;
    V.eco.para();
    urls.forEach(u => URL.revokeObjectURL(u));
    vista = era;
    telaAno();
  };
  base.replaceChildren(
    f,
    h('div', { class: 'solto' }, s),
    h(
      'nav',
      { class: 'tres', 'aria-label': 'Assistir' },
      et('Parar', fim, { class: 'fica' }),
      bP,
      et('Próxima', () => {
        resta = 0;
        pausa = false;
        muda(bP, 'Pausar');
      })
    )
  );
  corta(base);
  const mostra = r => {
    mudaAtm(r.atm);
    V.eco.para();
    f.replaceChildren(h('mark', {}, r.nome || (r.texto ? r.texto.split('\n')[0].slice(0, 90) : ATM[r.atm].titulo)));
    s.replaceChildren(
      h(
        'mark',
        {},
        maius(dataCurta(r.t)) +
          (r.musica ? '. ' + r.musica.titulo + (r.musica.artista ? ', ' + r.musica.artista : '') : '') +
          '. ' +
          (i + 1) +
          ' de ' +
          L.length
      )
    );
    if (r.gesto) {
      const d = Math.max(...r.gesto.map(x => x[x.length - 1][0]));
      V.eco.toca(r.gesto, {
        atraso: 380,
        volta: 1,
        vezes: 1,
        forca: moderado() ? 0.35 : 1,
        vel: Math.max(1, d / (dur * 1000 - 900))
      });
    }
    silencia();
    if (r.musica?.trecho && dur > 3.4 && r.musica.de === 'apple') toca(r.musica.trecho, { vol: 0.8 }).catch(() => {});
  };
  f.replaceChildren(h('mark', {}, nome));
  s.replaceChildren(
    h('mark', {}, conta(total, 'memória', 'memórias') + (total > L.length ? ', ' + L.length + ' no filme.' : '.'))
  );
  mudaAtm('neutro');
  V.fios.destinge();
  V.fios.escrAlvo = 0;
  resta = 2.2;
  E.cada = d => {
    E.ocioso = 0;
    if (pausa) return;
    resta -= d;
    if (resta > 0) return;
    i++;
    if (i >= L.length) return fim();
    resta = dur;
    mostra(L[i]);
  };
}
