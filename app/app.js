/* Liga tudo: abre o cofre, desenha a folha, cuida da barra, da senha e das versões novas. */
import { E, $, h, ic, avisa, pilha, hoje, calmo, espera, PREVIA, INSTALADO, IPHONE, inertes } from './base.js';
import { tema, miniaturas, papelDe, relevo, luzMuda, alto } from './papel.js';
import { D, cofre, carrega, tranca, aoMudar, abreExemplo, guardaAjustes } from './dados.js';
import { desenha, refaz, ligaArrasto, montaPadrao } from './painel.js';
import { quandoTroca } from './vistas.js';
import { desenhaBarra } from './por.js';
import { abreDia } from './dia.js';
import { spotify } from './conta.js';

const barra = () => (
  altura(),
  desenhaBarra(() => abreDia(hoje(), { escrever: true, de: $('#painel .t-hoje'), origem: () => $('#painel .t-hoje') }))
);
function altura() {
  const v = pilha.findLast(x => !x.folha);
  v
    ? alto(v.papel, !['dia', 'pagina'].includes(v.classe))
    : alto(document.documentElement.dataset.papel === 'nenhum' ? null : document.documentElement.dataset.papel, false, E.eco);
}

/* o que muda numa tela aparece nas outras */
aoMudar(() => {
  refaz();
  const f = document.activeElement,
    digita = f?.matches?.('textarea, input');
  for (const v of pilha) if (v.refaz) v.aoMudar ? v.aoMudar() : digita && v.el.contains(f) ? 0 : v.refaz();
  altura();
});
quandoTroca(barra);

/* ---------- primeira vez ---------- */
function boasVindas() {
  const P = ['saudade', 'alegria', 'intensidade', 'esperanca', 'amor', 'melancolia', 'ansiedade', 'raiva'];
  let i = 0,
    vivo = true;
  const folhas = h('div', { class: 'troca', 'aria-hidden': 'true' }),
    el = h(
      'section',
      { id: 'capa', class: 'inteiro', 'aria-label': 'ECHO' },
      folhas,
      h('div', { class: 'marca' }, h('h1', {}, 'ECHO'), h('p', { lang: 'en' }, 'An interface that feels.')),
      h(
        'div',
        { class: 'entra' },
        h('p', {}, 'Um lugar para colocar o que você sente, vê, ouve e pensa.'),
        h('button', { type: 'button', class: 'bt forte', onclick: () => sai(false) }, h('span', {}, 'Começar')),
        h('button', { type: 'button', class: 'bt', onclick: () => sai(true) }, h('span', {}, 'Ver um ano de exemplo'))
      )
    );
  const vira = () => {
    const id = P[i++ % P.length],
      f = h('div', { class: 'umafolha', style: papelDe(id) }, relevo(id));
    folhas.append(f);
    el.style.cssText = papelDe(id);
    const a =
      i > 1 && !calmo()
        ? f.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], {
            duration: 620,
            easing: 'cubic-bezier(.6,0,.2,1)'
          }).finished
        : Promise.resolve();
    a.then(() => [...folhas.children].slice(0, -1).forEach(x => x.remove())).catch(() => {});
  };
  vira();
  (async () => {
    while (vivo && !calmo()) {
      await espera(2300);
      if (vivo) vira();
    }
  })();
  const sai = async ex => {
    vivo = false;
    E.aj.v2 = true;
    guardaAjustes();
    if (ex) await verExemplo();
    else desenha();
    abreFolha();
    await el
      .animate([{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], {
        duration: calmo() ? 1 : 480,
        easing: 'cubic-bezier(.6,0,.2,1)',
        fill: 'both'
      })
      .finished.catch(() => {});
    el.remove();
    faixas();
  };
  document.body.append(el);
}
/* a folha abre em sanfona, fileira por fileira */
function abreFolha() {
  if (calmo()) return;
  const L = [...document.querySelectorAll('#painel .bloco')],
    t0 = L[0]?.getBoundingClientRect().top || 0;
  L.forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.top > innerHeight) return;
    const n = Math.round((r.top - t0) / Math.max(1, r.width));
    e.style.transformOrigin = '50% 0';
    e.animate(
      [
        { transform: `perspective(900px) rotateX(${n % 2 ? 62 : -62}deg)`, filter: 'brightness(.6)' },
        { transform: 'perspective(900px) rotateX(0)', filter: 'none' }
      ],
      { duration: 420, delay: 60 * n, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
    );
  });
}
export async function verExemplo() {
  const { umAno, blocosDoExemplo } = await import('./exemplo.js');
  await abreExemplo(umAno);
  E.layoutEx = montaPadrao(blocosDoExemplo);
  desenha();
  $('#painel').scrollTop = 0;
}

/* ---------- avisos que ficam no alto até a pessoa resolver ---------- */
function faixas() {
  $('#painel .faixinha')?.remove();
  if (E.exemplo) return;
  const fecha = k => async () => {
      E.aj[k] = Date.now();
      await guardaAjustes();
      faixas();
    },
    poe = (t, acao, k) =>
      $('#painel .margem')?.after(
        h(
          'p',
          { class: 'faixinha' },
          h('span', {}, t),
          acao ? h('button', { type: 'button', class: 'fio', onclick: acao[1] }, acao[0]) : null,
          h('button', { type: 'button', class: 'so', 'aria-label': 'Fechar aviso', onclick: fecha(k) }, ic('fecha', 18))
        )
      );
  if (cofre.provisorio) return poe('Este navegador não deixa guardar. O que você colocar some ao fechar.', null, 'viuProv');
  if (PREVIA && !E.aj.viuPrevia) return poe('Isto é uma prévia. O que você colocar aqui pode sumir.', null, 'viuPrevia');
  if (!PREVIA && IPHONE && !INSTALADO && !E.aj.viuInstala)
    return poe(
      'No navegador o iPhone apaga tudo depois de sete dias sem abrir.',
      ['Resolver', () => import('./ajustes.js').then(m => m.folhaInstala())],
      'viuInstala'
    );
  const velha = Date.now() - (E.aj.copia || 0) > 30 * 864e5,
    lembrou = Date.now() - (E.aj.viuCopia || 0) < 14 * 864e5;
  if (!PREVIA && !D.trancado && D.itens.length >= 25 && velha && !lembrou)
    poe(
      E.aj.copia ? 'Faz um mês que você não salva uma cópia.' : 'Você ainda não salvou nenhuma cópia.',
      ['Salvar', () => import('./ajustes.js').then(m => m.salvaCopia())],
      'viuCopia'
    );
}

/* ---------- começo ---------- */
async function comeca() {
  if (/^127\.|(^|\.)localhost$/.test(location.hostname)) window.ECHO = { E, D, cofre, pilha };
  try {
    history.replaceState({ n: 0 }, '');
  } catch {}
  await cofre.abre();
  E.aj = { luz: 'auto', ia: null, ...((await cofre.le('ajustes')) || {}) };
  if (!E.aj.painel) E.aj.painel = montaPadrao();
  await carrega();
  await Promise.race([document.fonts.load('900 40px ECHO', 'Aa'), espera(2500)]);
  tema(null);
  miniaturas();
  ligaArrasto();
  desenha();
  barra();
  inertes();
  document.body.classList.add('pronto');
  E.aoDesenhar = () => {
    altura();
    if (E.aj.v2) faixas();
  };
  if (!E.aj.v2) boasVindas();
  else {
    abreFolha();
    faixas();
  }
  if (!D.trancado && E.aj.temAlgo !== !!D.itens.length) {
    E.aj.temAlgo = !!D.itens.length;
    guardaAjustes();
  }
  navigator.storage?.persist?.().catch(() => {});
  await spotify.abre();
  if (spotify.ligado) refaz();
  import('./ajustes.js').then(m => m.chegouDoSpotify());
  versao();
}
/* versão nova: troca sozinha se a pessoa ainda não começou nada; senão, oferece */
function versao() {
  if (!('serviceWorker' in navigator) || PREVIA || !isSecureContext) return;
  const tinha = !!navigator.serviceWorker.controller,
    t0 = Date.now();
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinha) return;
    if (Date.now() - t0 < 12000 && !pilha.length && $('#painel').scrollTop < 5) location.reload();
    else avisa('Chegou uma versão nova.', { acao: ['Atualizar', () => location.reload()] });
  });
}

luzMuda(() => {
  desenha();
  miniaturas();
});
let largura = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === largura) return;
  largura = innerWidth;
  refaz();
  for (const v of pilha) if (v.refaz && !v.el.contains(document.activeElement)) v.refaz();
});
let saiu = 0,
  dia = hoje();
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    saiu = Date.now();
    if (document.activeElement?.matches?.('textarea')) document.activeElement.blur();
    return;
  }
  if (cofre.temSenha && cofre.aberto && !E.exemplo && Date.now() - saiu > 120000) {
    while (pilha.length) {
      const v = pilha.pop();
      v.seco = true;
      v.fecha();
    }
    await tranca();
  }
  vira();
});
/* à meia-noite a folha é nova */
async function vira() {
  if (hoje() === dia) return;
  dia = hoje();
  if (D.trancado) await carrega();
  refaz();
}
setInterval(vira, 30000);

comeca().catch(e => {
  console.error(e);
  document.body.append(
    h('p', { class: 'falha' }, 'O ECHO não conseguiu abrir neste navegador. Tente pelo Safari ou pelo Chrome atualizado.')
  );
});
