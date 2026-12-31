/* Ligações entre o que foi guardado, achadas dentro do celular e só com licença. */
import { E, h, bt, folha, fechaFolha, faz, volta } from './base.js';
import { D, sintoDo, guardaAjustes, mudou } from './dados.js';
import { carrega, Mapa } from './ligacoes.js';
import { mini, emPalavras } from './pecas.js';
import { abreDia } from './dia.js';

/* cada coisa, no formato que o mapa de palavras entende */
const forma = o => ({
  id: o.id,
  t: o.t,
  dia: o.dia,
  nome: '',
  texto: [o.texto, o.legenda, o.nota].filter(Boolean).join(' . '),
  respostas: o.ecos || [],
  musica: o.musica || null
});
let M = null,
  n = -1;
export async function mapa() {
  await carrega();
  const L = D.itens.filter(o => o.tipo !== 'sinto');
  if (!M || n !== L.length) {
    M = new Mapa(L.map(forma));
    n = L.length;
  }
  return M;
}
export const pode = () => E.aj.ia === true;
export function pedeLicenca(ao) {
  folha('Ligações', [
    h('h2', {}, 'Posso procurar ligações entre o que você guardou?'),
    h(
      'p',
      {},
      'Leio só palavras, músicas e datas. Acontece dentro do celular, nada sai daqui. Não tento adivinhar o que você sente.'
    ),
    h(
      'div',
      { class: 'pe' },
      bt(
        'Pode',
        async () => {
          E.aj.ia = true;
          await guardaAjustes();
          mudou();
          ao();
        },
        { class: 'forte' }
      ),
      bt('Não', () => volta())
    )
  ]);
}
export async function combina(o) {
  if (!pode()) return pedeLicenca(() => combina(o));
  folha('Combina com isto', [h('h2', {}, 'Combina com isto'), h('p', { class: 'estado' }, 'Procurando.')]);
  const m = await mapa().catch(() => null),
    L = m ? m.de(forma(o), 8).filter(x => x.r.dia !== o.dia) : [];
  folha('Combina com isto', [
    h('h2', {}, L.length ? 'Combina com isto' : 'Ainda não achei nada que combine.'),
    L.length ? null : h('p', {}, 'Com mais coisas guardadas, aparece.'),
    h(
      'div',
      { class: 'pares' },
      L.map(x => {
        const q = D.itens.find(i => i.id === x.r.id);
        return q
          ? h(
              'button',
              {
                type: 'button',
                'aria-label': emPalavras(q) + '. ' + x.por,
                onclick: () => fechaFolha(() => abreDia(q.dia, { item: q.id }))
              },
              h('span', { class: 'peq' }, mini(q, 62, 88, sintoDo(q.dia))),
              h('span', {}, h('b', {}, faz(q.dia)), h('small', {}, x.por))
            )
          : null;
      })
    )
  ]);
}
/* para o bloco do painel: um par por dia */
export async function par() {
  if (!pode() || D.itens.length < 8) return null;
  const m = await mapa().catch(() => null);
  if (!m) return null;
  const L = D.itens.filter(o => o.tipo !== 'sinto'),
    d = Math.floor(Date.now() / 864e5);
  for (let i = 0; i < Math.min(L.length, 24); i++) {
    const a = L[(d * 7919 + i * 31) % L.length],
      x = m.de(forma(a), 4).find(q => q.r.dia !== a.dia);
    if (x) return { a, b: D.itens.find(q => q.id === x.r.id), por: x.por };
  }
  return null;
}
export async function grupos() {
  if (!pode()) return [];
  const m = await mapa().catch(() => null);
  return m ? m.grupos(E.aj.recusados || []) : [];
}
