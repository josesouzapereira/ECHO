/* ECHO. A tela principal: você mexe, os fios respondem, você guarda. */
import { ATM } from './atmosferas.js';
import { E, $, h, et, muda, corta, avisa, folhaAberta, PREVIA } from './base.js';
import { V, cria, mudaAtm, guardaAjustes, aplicaLuz, aplicaQuieto, aplicaCores, aplicaGestos, moderado } from './nucleo.js';
import { vetor } from './gesto.js';
import { guardar } from './guardar.js';
import { irMemorias, tocaAno, tranca, redesenha } from './memorias.js';
import { folhaNomes, folhaAlguem, folhaAjustes, chegouDoSpotify } from './ajustes.js';

const tela = $('#fios'),
  topo = $('#topo'),
  base = $('#base');
const CONVITES = [
  'Alisa, arranha, segura. Para quando parecer com você.',
  'Como você está? Mostra com a mão.',
  'Não precisa explicar. Mexe.',
  'Mexe até a tela parecer com o que você sente.'
];
let frase, bPrende;

/* ---------- a tela da mão ---------- */
export function telaMao() {
  E.tela = 'mao';
  V.decide.zera();
  V.mao.limpa();
  V.eco.para();
  document.body.dataset.tela = 'mao';
  base.replaceChildren(
    (frase = h('p', { id: 'frase', 'aria-live': 'polite' })),
    h('div', { class: 'fila' }, (bPrende = et('Prender', prende, { class: 'fina' }))),
    h(
      'nav',
      { class: 'tres', 'aria-label': 'Principal' },
      et('Memórias', () => irMemorias()),
      et('Guardar', () => guardar(), { class: 'acao' }),
      et('Sentimentos', () =>
        folhaNomes(n => {
          E.gesto = null;
          mudaAtm(n);
          atualiza();
        })
      )
    )
  );
  corta();
  atualiza();
}
/* depois de guardar, ou ao voltar: a casa é a atmosfera presa, ou o neutro */
export function casa() {
  E.gesto = null;
  mudaAtm(E.presa ? E.presa.nome : 'neutro');
  telaMao();
}

export function atualiza(texto) {
  if (E.tela !== 'mao') return;
  const n = E.atm,
    presa = E.presa?.nome === n;
  frase.replaceChildren(
    n === 'neutro' ? '' : h('span', { class: 'ouvido' }, ATM[n].titulo + '. '),
    h(
      'mark',
      {},
      texto ||
        (n === 'neutro'
          ? E.gesto
            ? 'Quase. Faz por mais tempo, ou escolhe pelo nome.'
            : CONVITES[(E.aj.vezes || 0) % CONVITES.length]
          : presa && !E.gesto
            ? 'Ainda é isso?'
            : 'É isso?')
    )
  );
  bPrende.hidden = n === 'neutro';
  muda(bPrende, presa ? 'Soltar' : 'Prender');
  bPrende.setAttribute('aria-pressed', presa);
  bPrende.title = presa ? 'Volta para o neutro' : 'Deixa o ECHO assim até você soltar';
  corta(base);
  piso();
}
/* as esculturas terminam logo acima das palavras */
function piso() {
  const t = $('#topo').getBoundingClientRect().bottom + 16,
    novo = Math.abs((V.fios.topo || 0) - t) > 2;
  V.fios.topo = t;
  V.fios.poePiso(frase.getBoundingClientRect().top - 6);
  if (E.atm === 'neutro' && (novo || E.pisoAntes !== V.fios.piso) && V.fios.tinAlvo && !V.ano.ativo)
    V.fios.marca({ ja: V.fios.tin > 0.9 });
  E.pisoAntes = V.fios.piso;
}
async function prende() {
  if (E.presa?.nome === E.atm) {
    E.presa = null;
    await V.cofre.poe('presa', null);
    mudaAtm('neutro');
    E.gesto = null;
    atualiza();
    avisa('Solta. O ECHO voltou ao neutro.');
  } else {
    E.presa = { nome: E.atm, t: Date.now() };
    await V.cofre.poe('presa', E.presa);
    atualiza();
    avisa('Presa. O ECHO fica assim até você soltar.');
  }
}
export async function prendeEssa(nome) {
  E.presa = nome ? { nome, t: Date.now() } : null;
  await V.cofre.poe('presa', E.presa);
}

/* só o final do gesto ecoa, para o eco não durar mais do que o próprio gesto */
function ultimo(riscos, ms) {
  const fim = Math.max(...riscos.map(r => r[r.length - 1][0])),
    de = Math.max(0, fim - ms);
  return riscos.map(r => r.filter(p => p[0] >= de).map(([t, x, y]) => [t - de, x, y])).filter(r => r.length > 1);
}

/* ---------- a mão ---------- */
let subiu = 0,
  ecoar = 0;
export function acordaSom() {
  if (E.aj.som !== false && !V.som.ligado) V.som.liga();
  else V.som.acorda();
}
tela.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  e.preventDefault();
  try {
    tela.setPointerCapture(e.pointerId);
  } catch {}
  acordaSom();
  V.eco.para();
  clearTimeout(ecoar);
  E.ocioso = 0;
  V.fios.dedo(e.pointerId, e.clientX, e.clientY);
  if (folhaAberta()) return;
  if (E.tela === 'memorias') return tocaAno(e, 'desce');
  if (E.tela === 'mao' || E.tela === 'ensina') {
    if (!V.mao.vivos.size && performance.now() - subiu > 2600) V.mao.limpa();
    V.mao.desce(e.pointerId, e.clientX, e.clientY, performance.now(), V.fios.W, V.fios.H);
    document.body.classList.add('mexendo');
  }
});
tela.addEventListener('pointermove', e => {
  if (!V.fios.dedos.has(e.pointerId)) return;
  E.ocioso = 0;
  V.fios.dedo(e.pointerId, e.clientX, e.clientY);
  if (folhaAberta()) return;
  if (E.tela === 'memorias') return tocaAno(e, 'move');
  if (E.tela === 'mao' || E.tela === 'ensina')
    for (const c of (e.getCoalescedEvents?.() || []).slice(-3).concat(e))
      V.mao.move(e.pointerId, c.clientX, c.clientY, performance.now());
});
const solta = e => {
  if (!V.fios.dedos.has(e.pointerId)) return;
  V.fios.solta(e.pointerId);
  if (folhaAberta()) return;
  if (E.tela === 'memorias') return tocaAno(e, 'sobe');
  if (E.tela !== 'mao' && E.tela !== 'ensina') return;
  const t = performance.now();
  V.mao.sobe(e.pointerId, t);
  if (V.mao.vivos.size) return;
  subiu = t;
  const g = V.mao.frase(t);
  if (E.tela === 'ensina') {
    E.aprende?.(vetor(V.mao.mede(t)), g);
    document.body.classList.remove('mexendo');
    return;
  }
  E.gesto = g;
  setTimeout(() => {
    if (!V.mao.vivos.size) {
      document.body.classList.remove('mexendo');
      atualiza();
    }
  }, 380);
  const c = ATM[E.atm].eco;
  if (g && !moderado())
    ecoar = setTimeout(() => V.eco.toca(ultimo(g, 3200), { atraso: c[0], volta: c[1], vezes: c[2], forca: c[1] * 1.3 }), 60);
};
tela.addEventListener('pointerup', solta);
tela.addEventListener('pointercancel', solta);
tela.addEventListener('contextmenu', e => e.preventDefault());
for (const t of ['touchstart', 'touchmove', 'gesturestart'])
  tela.addEventListener(t, e => e.preventDefault(), { passive: false });

/* ---------- cada quadro ---------- */
let ult = 0,
  amostras = [];
function quadro(ts) {
  requestAnimationFrame(quadro);
  if (document.hidden) {
    ult = ts;
    return;
  }
  let dt = (ts - ult) / 1000;
  if (dt <= 0) return;
  if (E.ocioso > 25 && dt < 0.03) return;
  ult = ts;
  if (dt < 0.2 && E.ocioso < 20) ritmo(dt);
  dt = Math.min(dt, 0.05);
  E.ocioso = V.fios.dedos.size ? 0 : E.ocioso + dt;
  const agora = performance.now();
  if (E.tela === 'mao' && !folhaAberta() && (V.mao.vivos.size || agora - subiu < 700)) {
    const d = V.decide.passo(V.mao, agora, dt, E.atm);
    /* presa é presa: os fios respondem, mas a atmosfera só muda depois que a pessoa soltar */
    if (d.muda && E.presa?.nome !== E.atm) mudaAtm(d.nome);
  }
  V.eco.anda(dt);
  V.ano.quadro(dt);
  V.fios.anda(dt);
  V.fios.desenha();
  E.cada?.(dt);
}
/* se o aparelho não acompanha, diminui a resolução; se isso não ajudar (bateria fraca trava em 30 quadros), devolve */
const DENSO = [2, 1.4, 1.05];
let nivel = 0,
  antes = 0,
  testando = false,
  parou = false;
function ritmo(dt) {
  if (parou) return;
  amostras.push(dt);
  if (amostras.length < 50) return;
  const m = amostras.sort((a, b) => a - b)[25];
  amostras = [];
  const poe = n => {
    nivel = n;
    V.fios.denso = DENSO[n];
    V.fios.mede();
  };
  if (testando) {
    testando = false;
    if (m > antes * 0.88) {
      poe(nivel - 1);
      parou = true;
    }
  } else if (m > 0.0235 && nivel < DENSO.length - 1) {
    antes = m;
    testando = true;
    poe(nivel + 1);
  }
}

/* ---------- começo ---------- */
function montaTopo() {
  const bSom = et(
    'Som',
    () => {
      E.aj.som = !(E.aj.som !== false);
      guardaAjustes();
      E.aj.som ? V.som.liga() : V.som.desliga();
      bSom.setAttribute('aria-pressed', E.aj.som);
    },
    { class: 'fina somb', 'aria-pressed': E.aj.som !== false }
  );
  topo.replaceChildren(
    et('ECHO', () => folhaAjustes(), { class: 'marca fina', 'aria-label': 'ECHO, abrir ajustes' }),
    h('span', { class: 'vao' }),
    bSom,
    et('Alguém', () => folhaAlguem(), { class: 'fina', 'aria-label': 'Alguém: falar com uma pessoa agora' })
  );
  E.bSom = bSom;
}
async function comeca() {
  cria(tela);
  if (/^127\.|^localhost$/.test(location.hostname)) window.ECHO = { V, E };
  await V.cofre.abre();
  E.aj = {
    som: true,
    vol: 0.8,
    luz: 'auto',
    quieto: false,
    ia: null,
    cores: {},
    gestos: {},
    recusados: [],
    vezes: 0,
    ...((await V.cofre.le('ajustes')) || {})
  };
  E.presa = (await V.cofre.le('presa')) || null;
  if (E.presa && !ATM[E.presa.nome]) E.presa = null;
  aplicaCores();
  aplicaGestos();
  V.som.vol = E.aj.vol;
  await Promise.race([document.fonts.load('20px ECHO', 'Aa'), new Promise(r => setTimeout(r, 2500))]);
  const n = E.presa ? E.presa.nome : 'neutro';
  montaTopo();
  mudaAtm(n, { ja: true });
  aplicaQuieto();
  V.fios.escuro = V.fios.escuroAlvo;
  telaMao();
  /* os fios caem do alto e assentam */
  if (!moderado()) V.fios.queda(E.presa ? 0 : E.aj.vezes ? 0.7 : 1.7);
  E.aj.vezes = (E.aj.vezes || 0) + 1;
  guardaAjustes();
  navigator.storage?.persist?.().catch(() => {});
  requestAnimationFrame(t => {
    ult = t;
    requestAnimationFrame(quadro);
  });
  document.body.classList.add('pronto');
  if (E.aj.som !== false)
    setTimeout(() => {
      try {
        V.som.prepara();
      } catch {}
    }, 1500);
  await V.spotify.abre();
  chegouDoSpotify();
  if ('serviceWorker' in navigator && !PREVIA && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
}
addEventListener('resize', () => {
  V.fios?.mede();
  if (E.tela === 'mao' && frase) piso();
  if (E.tela === 'memorias') redesenha();
  corta();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => aplicaLuz());
let saiu = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    saiu = Date.now();
    E.salva?.();
    V.som.ctx?.suspend?.();
  } else {
    if (V.som.ligado) V.som.acorda();
    if (V.cofre.temSenha && V.cofre.aberto && Date.now() - saiu > 120000) tranca();
  }
});
comeca().catch(e => {
  console.error(e);
  base.replaceChildren(
    h('p', { class: 'sub' }, 'O ECHO não conseguiu abrir neste navegador. Tente pelo Safari ou pelo Chrome atualizado.')
  );
});
