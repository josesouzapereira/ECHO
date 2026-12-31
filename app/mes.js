/* O tempo: o mês como uma folha de papeizinhos, o ano inteiro de uma vez. */
import { h, ic, so, volta, MESES, SEMANA, maius, diaDe, hoje, dataLonga, calmo } from './base.js';
import { papelDe } from './papel.js';
import { D, sintoDo, porDia } from './dados.js';
import { foto, emPalavras } from './pecas.js';
import { abreVista } from './vistas.js';
import { abreDia } from './dia.js';
import { parede } from './mural.js';

const chave = (a, m, d) => diaDe(new Date(a, m, d, 12));
/* um mês em sete colunas; do tamanho que for */
export function mes(a, m, { grande = false, aoDia = null, dias = porDia() } = {}) {
  const n = new Date(a, m + 1, 0).getDate(),
    v = new Date(a, m, 1).getDay(),
    H = hoje();
  return h(
    'div',
    { class: 'mes' + (grande ? ' grande' : '') },
    Array.from({ length: v }, () => h('i')),
    Array.from({ length: n }, (_, i) => {
      const k = chave(a, m, i + 1),
        L = dias.get(k),
        s = L && sintoDo(k),
        f = grande && L?.find(o => o.tipo === 'foto'),
        c = 'd' + (s ? ' pp' : L ? ' tem' : '') + (k === H ? ' hoje' : '') + (k > H ? ' vem' : '');
      if (!aoDia) return h('i', { class: c, style: s ? papelDe(s) : '' }, String(i + 1));
      return h(
        'button',
        {
          type: 'button',
          'data-k': k,
          class: c + (f ? ' comfoto' : ''),
          style: s ? papelDe(s) : '',
          disabled: k > H,
          'aria-label': maius(dataLonga(k)) + (L ? ': ' + L.map(emPalavras).join('; ').slice(0, 160) : ', vazio'),
          onclick: e => aoDia(k, e.currentTarget)
        },
        f ? foto(f.mini || f.foto, '', f.cor) : null,
        h('b', {}, String(i + 1)),
        grande && !f && L?.some(o => o.tipo !== 'sinto') ? h('span', { class: 'ponto' }) : null
      );
    })
  );
}
export function abreMes({ de = null, origem = null, ano = null, mesN = null, inteiro = false } = {}) {
  const A = new Date();
  let a = ano ?? A.getFullYear(),
    m = mesN ?? A.getMonth(),
    tudo = inteiro,
    v = null;
  const primeiro = () => D.itens[0]?.dia || hoje();
  const anda = n => {
    if (tudo) a += n;
    else {
      const d = new Date(a, m + n, 1);
      a = d.getFullYear();
      m = d.getMonth();
    }
    v.refaz();
    if (!calmo())
      v.el.querySelector('.corpo').animate(
        [
          { transform: `translateX(${n * 30}px)`, opacity: 0.2 },
          { transform: 'none', opacity: 1 }
        ],
        { duration: 200, easing: 'ease-out' }
      );
  };
  const temAntes = () => (tudo ? a > +primeiro().slice(0, 4) : chave(a, m, 1) > primeiro()),
    temDepois = () => (tudo ? a < A.getFullYear() : chave(a, m + 1, 1) <= hoje());
  v = abreVista({
    classe: 'tempo',
    rotulo: 'Calendário',
    de,
    origem,
    papel: null,
    monta: el => {
      const dias = porDia(),
        corpo = h('div', { class: 'corpo' });
      if (tudo)
        corpo.append(
          h(
            'div',
            { class: 'ano' },
            MESES.map((n, i) =>
              h(
                'button',
                { type: 'button', 'aria-label': maius(n) + ' de ' + a, onclick: () => ((tudo = false), (m = i), v.refaz()) },
                h('b', {}, n.slice(0, 3)),
                mes(a, i, { dias })
              )
            )
          )
        );
      else {
        const pre = `${a}-${String(m + 1).padStart(2, '0')}`,
          L = D.itens.filter(o => o.dia.startsWith(pre) && o.tipo !== 'sinto').reverse();
        corpo.append(
          h(
            'div',
            { class: 'semana', 'aria-hidden': 'true' },
            SEMANA.map(s => h('span', {}, s[0].toUpperCase()))
          ),
          mes(a, m, {
            grande: true,
            dias,
            aoDia: (k, e) => abreDia(k, { de: e, origem: () => v.el.querySelector(`[data-k="${k}"]`) })
          }),
          ...(L.length
            ? [h('h2', { class: 'ficou' }, 'O que ficou de ' + MESES[m]), parede(L, el.clientWidth || innerWidth)]
            : [])
        );
      }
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
            h('h1', {}, tudo ? String(a) : maius(MESES[m]), tudo || a === A.getFullYear() ? null : h('small', {}, ' ' + a)),
            h('span', { class: 'vao' }),
            so('volta', tudo ? 'Ano anterior' : 'Mês anterior', () => anda(-1), { disabled: !temAntes() }),
            so('vai', tudo ? 'Ano seguinte' : 'Mês seguinte', () => anda(1), { disabled: !temDepois() })
          ),
          h(
            'div',
            { class: 'filtros', role: 'group', 'aria-label': 'Ver' },
            h('button', { type: 'button', 'aria-pressed': String(!tudo), onclick: () => ((tudo = false), v.refaz()) }, 'Mês'),
            h(
              'button',
              { type: 'button', 'aria-pressed': String(tudo), onclick: () => ((tudo = true), v.refaz()) },
              'Ano inteiro'
            )
          ),
          corpo
        )
      );
      /* passar o dedo para o lado troca o mês */
      let x0 = null,
        y0;
      corpo.addEventListener('pointerdown', e => ((x0 = e.clientX), (y0 = e.clientY)));
      corpo.addEventListener('pointerup', e => {
        if (x0 === null) return;
        const dx = e.clientX - x0,
          dy = e.clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) dx < 0 ? temDepois() && anda(1) : temAntes() && anda(-1);
      });
    }
  });
  return v;
}
