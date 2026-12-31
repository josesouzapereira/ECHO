/* Uma folha só: abrir um bloco é desdobrar a folha, voltar é dobrar de novo. */
import { $, h, empilha, topo, inertes, calmo } from './base.js';
import { hex, cores } from './papel.js';

const px = n => n.toFixed(1) + 'px';
let vez = 0;
/* as abas em volta do bloco: primeiro para os lados, depois para cima e para baixo */
function abas(r, cor) {
  const W = innerWidth,
    H = innerHeight,
    x = Math.max(0, r.left),
    y = Math.max(0, Math.min(H - 40, r.top)),
    w = Math.min(W, r.right) - x,
    a = Math.max(40, Math.min(H, r.bottom) - y),
    pc = (l, t, lw, la, org, gira) => {
      if (lw < 2 || la < 2) return null;
      const e = h(
        'i',
        { style: `left:${px(l)};top:${px(t)};width:${px(lw)};height:${px(la)};background:${cor};transform-origin:${org}` },
        h('b')
      );
      e._g = gira;
      return e;
    };
  return {
    base: pc(x, y, w, a, 'center', ''),
    lados: [pc(0, y, x, a, '100% 50%', 'rotateY(92deg)'), pc(x + w, y, W - x - w, a, '0 50%', 'rotateY(-92deg)')].filter(
      Boolean
    ),
    altos: [pc(0, 0, W, y, '50% 100%', 'rotateX(-92deg)'), pc(0, y + a, W, H - y - a, '50% 0', 'rotateX(92deg)')].filter(
      Boolean
    )
  };
}
const gira = (L, abre, ms) =>
  Promise.all(
    L.flatMap(e => {
      const k = [{ transform: e._g }, { transform: 'none' }],
        s = [{ opacity: 0.55 }, { opacity: 0 }],
        o = { duration: ms, easing: abre ? 'cubic-bezier(.2,.7,.25,1)' : 'cubic-bezier(.5,0,.8,.4)', fill: 'both' };
      return [e.animate(abre ? k : k.reverse(), o).finished, e.firstChild.animate(abre ? s : s.reverse(), o).finished];
    })
  ).catch(() => {});

async function desdobra(el, r, cor) {
  const eu = ++vez,
    cx = $('#dobra');
  if (calmo() || !r) {
    cx.replaceChildren();
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
    return;
  }
  const A = abas(r, cor);
  el.style.opacity = 0;
  cx.replaceChildren(A.base, ...A.lados);
  A.base.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90 });
  if (A.lados.length) await gira(A.lados, true, 170);
  if (eu !== vez) return;
  cx.append(...A.altos);
  setTimeout(() => {
    el.style.opacity = '';
    if (el.isConnected) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170 });
  }, 150);
  cx.classList.add('sob');
  await gira(A.altos, true, 250);
  if (eu === vez) {
    cx.replaceChildren();
    cx.classList.remove('sob');
  }
}
async function dobra(el, r, cor) {
  const eu = ++vez,
    cx = $('#dobra');
  cx.classList.remove('sob');
  if (calmo() || !r) {
    cx.replaceChildren();
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'both' }).finished.catch(() => {});
    el.remove();
    return;
  }
  const A = abas(r, cor);
  cx.replaceChildren(A.base, ...A.lados, ...A.altos);
  cx.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 80 });
  await new Promise(o => setTimeout(o, 80));
  el.remove();
  await gira(A.altos, false, 190);
  if (eu !== vez) return;
  A.altos.forEach(e => e.remove());
  if (A.lados.length) await gira(A.lados, false, 130);
  if (eu !== vez) return;
  A.lados.forEach(e => e.remove());
  await A.base.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'both' }).finished.catch(() => {});
  if (eu === vez) cx.replaceChildren();
}

let aoTrocar = () => {};
export const quandoTroca = f => (aoTrocar = f);

/* v: { classe, rotulo, monta(el, v), de, origem(), papel, dest, aba, aoSair } */
export function abreVista(v) {
  const el = h('section', { class: 'vista ' + v.classe, 'aria-label': v.rotulo, tabindex: '-1' }),
    r = v.de?.isConnected ? v.de.getBoundingClientRect() : null;
  v.el = el;
  v.refaz = () => {
    const s = el.querySelector('.rola')?.scrollTop || 0;
    v.monta(el, v);
    const n = el.querySelector('.rola');
    if (n) n.scrollTop = s;
  };
  v.fecha = () => {
    v.aoSair?.();
    inertes();
    aoTrocar();
    if (v.seco) return el.remove();
    const o = v.origem?.() || null,
      q = o?.isConnected ? o.getBoundingClientRect() : null;
    dobra(el, q && q.bottom > 60 && q.top < innerHeight - 100 ? q : null, hex(cores(v.papel).papel));
  };
  $('#vistas').append(el);
  v.monta(el, v);
  empilha(v);
  inertes();
  aoTrocar();
  desdobra(el, r, hex(cores(v.papel).papel));
  if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
  return v;
}
export const vistaDe = c => {
  const t = topo();
  return t?.classe === c ? t : null;
};
