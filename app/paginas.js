/* Páginas: a pessoa cria e organiza. Cada página tem linhas de texto, título, lista, foto, música, áudio,
   coisas trazidas do diário e outras páginas dentro. */
import { E, h, ic, bt, so, folha, linha, volta, fechaFolha, avisa, cresce, dataCurta, faz } from './base.js';
import { papelDe, relevo, visiveis, corpo } from './papel.js';
import { D, cofre, guarda, tira, pagina, acha, novoId, sintoDo, mudou, guardaAjustes } from './dados.js';
import { miolo, mini, emPalavras, silencia } from './pecas.js';
import { abreVista } from './vistas.js';
import { abreDia } from './dia.js';
import { arrasta } from './arrasta.js';

const ESCRITA = ['texto', 'titulo', 'lista'];
const nova = (tipo = 'texto', texto = '') => ({ id: novoId(), tipo, texto });
export const novaPagina = (titulo = '', pai = null) => ({
  id: novoId(),
  tipo: 'pagina',
  titulo,
  linhas: [],
  t: Date.now(),
  ...(pai ? { pai } : {})
});
export const raiz = () => D.paginas.filter(p => !p.pai || !pagina(p.pai));
/* a primeira linha escrita serve de resumo */
export function resumo(p) {
  const l = p.linhas.filter(l => ESCRITA.includes(l.tipo) && l.texto),
    f = p.linhas.filter(l => l.tipo === 'lista');
  if (f.length > 1) {
    const n = f.filter(x => !x.feito).length;
    return n
      ? l
          .filter(x => x.tipo === 'lista' && !x.feito)
          .slice(0, 3)
          .map(x => x.texto)
          .join(', ')
      : 'Tudo feito';
  }
  return l[0]?.texto || '';
}

/* ---------- a lista de páginas ---------- */
export function abrePaginas({ de = null, origem = null } = {}) {
  let ordem = false;
  const v = abreVista({
    classe: 'paginas',
    rotulo: 'Páginas',
    de,
    origem,
    papel: null,
    monta: (el, v) => {
      const L = raiz(),
        ul = h(
          'div',
          { class: 'lista' + (ordem ? ' ordem' : '') },
          L.map(p =>
            h(
              'div',
              { class: 'pag', 'data-id': p.id },
              h(
                'button',
                {
                  type: 'button',
                  class: 'abre' + (p.papel ? ' pp' : ''),
                  style: p.papel ? papelDe(p.papel) : '',
                  onclick: e =>
                    abrePagina(p.id, { de: e.currentTarget, origem: () => v.el.querySelector(`[data-id="${p.id}"] .abre`) })
                },
                h('b', {}, p.titulo || 'Sem nome'),
                p.trancada ? ic('cadeado', 18) : null,
                h('small', {}, resumo(p))
              ),
              ordem
                ? h(
                    'button',
                    { type: 'button', class: 'puxa', 'aria-label': 'Mover ' + (p.titulo || 'página') + '. Use as setas.' },
                    ic('puxa')
                  )
                : null
            )
          )
        );
      if (ordem)
        arrasta(ul, '.puxa', async () => {
          const ids = [...ul.children].map(x => x.dataset.id);
          for (const p of L) p.ordem = ids.indexOf(p.id);
          for (const p of L) await guarda(p, true);
        });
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
            h('h1', {}, 'Páginas'),
            h('span', { class: 'vao' }),
            L.length > 1
              ? h(
                  'button',
                  { type: 'button', class: 'fio', onclick: () => ((ordem = !ordem), v.refaz()) },
                  ordem ? 'Pronto' : 'Arrumar'
                )
              : null
          ),
          L.length ? ul : h('p', { class: 'nada' }, 'Lista, ideia, plano, letra, o que for. Cada página é sua.'),
          h(
            'div',
            { class: 'pe' },
            bt('Nova página', () => cria(), { class: 'forte', icone: 'mais' })
          ),
          h('div', { class: 'sugere' })
        )
      );
      sugere(el.querySelector('.sugere'));
    }
  });
  return v;
}
export function cria(pai = null, op = {}) {
  const p = novaPagina('', pai);
  /* abre antes de gravar: no iPhone o teclado só sobe se o foco vier no próprio toque */
  p.v = 2;
  D.paginas.push(p);
  abrePagina(p.id, { ...op, nova: true });
  guarda(p, true).catch(() => avisa('Não consegui guardar.'));
  return p;
}
/* com licença, o celular junta o que fala da mesma coisa */
async function sugere(cx) {
  const { grupos } = await import('./combina.js'),
    G = (await grupos()).filter(g => !D.paginas.some(p => p.titulo.toLowerCase() === g.nome.toLowerCase()));
  if (!G.length || !cx.isConnected) return;
  cx.append(
    h('h2', {}, 'Juntar numa página?'),
    h(
      'div',
      { class: 'linhas' },
      G.map(g =>
        linha(
          g.nome,
          async () => {
            const p = novaPagina(g.nome);
            p.linhas = g.ids.map(i => ({ id: novoId(), tipo: 'ref', ref: i }));
            await guarda(p);
            abrePagina(p.id);
          },
          { sub: g.ids.length + ' coisas falam disso', icone: 'mais' }
        )
      )
    )
  );
}

/* ---------- uma página ---------- */
export function abrePagina(id, { de = null, origem = null, nova: eNova = false } = {}) {
  const p = pagina(id);
  if (!p) return avisa('Essa página não existe mais.');
  let t = null,
    foco = null,
    sujo = false;
  const salva = () => {
      sujo = true;
      clearTimeout(t);
      t = setTimeout(grava, 350);
    },
    grava = async () => {
      clearTimeout(t);
      if (!sujo) return;
      sujo = false;
      p.m = Date.now();
      await guarda(p, true).catch(() => avisa('Não consegui guardar a mudança.'));
    };
  const poeLinha = (l, depois = foco) => {
    const i = depois ? p.linhas.findIndex(x => x.id === depois) : -1;
    /* uma linha vazia no foco dá lugar ao que chegou */
    if (i >= 0 && ESCRITA.includes(p.linhas[i].tipo) && !p.linhas[i].texto && !ESCRITA.includes(l.tipo))
      p.linhas.splice(i, 1, l);
    else p.linhas.splice(i < 0 ? p.linhas.length : i + 1, 0, l);
    salva();
    v.refaz();
    return l;
  };
  const v = abreVista({
    classe: 'pagina',
    rotulo: p.titulo || 'Página',
    de,
    origem,
    papel: p.papel || null,
    dest: {
      poe: async c => poeLinha({ id: novoId(), ...c }),
      pronto: () => {},
      regrava: () => (salva(), v.el.isConnected && !v.el.querySelector('textarea:focus') && v.refaz())
    },
    aoTexto: () => escreve('texto'),
    aoLista: () => escreve('lista'),
    aoSair: () => {
      silencia();
      if (eNova && !p.titulo.trim() && !p.linhas.some(l => l.texto || !ESCRITA.includes(l.tipo))) {
        /* página nova que ficou em branco não fica para trás */
        clearTimeout(t);
        const m = p.pai && pagina(p.pai);
        if (m) {
          m.linhas = m.linhas.filter(l => l.ref !== p.id);
          guarda(m, true);
        }
        const L = E.exemplo ? E.layoutEx : E.aj.painel,
          i = L.findIndex(b => b.ref === p.id);
        if (i >= 0) {
          L.splice(i, 1);
          if (!E.exemplo) guardaAjustes();
        }
        tira(p);
      } else if (sujo) grava().then(() => mudou());
      else mudou();
    },
    monta: (el, v) => {
      v.papel = p.papel || null;
      const tt = h('textarea', {
        class: 'titulo',
        rows: '1',
        placeholder: 'Nome da página',
        'aria-label': 'Nome da página',
        maxlength: '80',
        enterkeyhint: 'next',
        oninput: () => {
          p.titulo = tt.value.replace(/\n/g, ' ');
          tt.style.fontSize = tam();
          salva();
        },
        onkeydown: e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const a = ls.querySelector('textarea');
            a ? a.focus() : escreve('texto');
          }
        }
      });
      const tam = () => corpo(tt.value || 'Nome da página', Math.min(innerWidth, 720) - 32, 130, 62, 30) + 'px';
      tt.value = p.titulo;
      tt.style.fontSize = tam();
      cresce(tt);
      const ls = h(
        'div',
        { class: 'lins' },
        p.linhas.map(l => umaLinha(l))
      );
      arrasta(ls, '.puxa', () => {
        const ids = [...ls.children].map(x => x.dataset.id);
        p.linhas.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        salva();
      });
      const m = p.pai && pagina(p.pai);
      el.replaceChildren(
        h(
          'div',
          { class: 'rola' },
          h(
            'header',
            { class: 'capa', style: papelDe(p.papel) },
            h(
              'div',
              { class: 'barra' },
              h(
                'button',
                { type: 'button', class: 'fio volta', onclick: () => volta() },
                ic('volta', 22),
                h('span', {}, m ? m.titulo || 'Voltar' : 'Voltar')
              ),
              h('span', { class: 'vao' }),
              so('pontos', 'Opções da página', () => opcoes())
            ),
            tt,
            p.papel ? relevo(p.papel, { foco: 0.3 }) : null
          ),
          ls,
          h(
            'button',
            { type: 'button', class: 'fimpagina', 'aria-label': 'Escrever no fim da página', onclick: () => escreve('texto') },
            p.linhas.length ? '' : 'Escreve aqui.'
          )
        ),
        ferramentas()
      );
    }
  });

  /* ---------- linhas ---------- */
  function umaLinha(l) {
    const cx = h('div', { class: 'lin t-' + l.tipo + (l.feito ? ' feito' : ''), 'data-id': l.id });
    if (ESCRITA.includes(l.tipo)) {
      const a = h('textarea', {
        rows: '1',
        'aria-label': l.tipo === 'lista' ? 'Item da lista' : l.tipo === 'titulo' ? 'Título' : 'Texto',
        placeholder: l.tipo === 'lista' ? 'Item' : l.tipo === 'titulo' ? 'Título' : '',
        autocapitalize: 'sentences',
        onfocus: () => ((foco = l.id), v.el.classList.add('escrevendo'), marcaFerramentas(l)),
        onblur: () => setTimeout(() => !v.el.querySelector('.lins textarea:focus') && v.el.classList.remove('escrevendo'), 60),
        oninput: () => {
          if (a.value.includes('\n')) return quebra(l, a);
          l.texto = a.value;
          salva();
        },
        onkeydown: e => tecla(e, l, a)
      });
      a.value = l.texto || '';
      cresce(a);
      if (l.tipo === 'lista')
        cx.append(
          h(
            'button',
            {
              type: 'button',
              class: 'caixa',
              role: 'checkbox',
              'aria-checked': String(!!l.feito),
              'aria-label': 'Feito: ' + (l.texto || 'item'),
              onclick: e => {
                l.feito = !l.feito;
                cx.classList.toggle('feito', l.feito);
                e.currentTarget.setAttribute('aria-checked', String(l.feito));
                salva();
              }
            },
            h('i')
          )
        );
      cx.append(a);
    } else if (l.tipo === 'ref') {
      const o = acha(l.ref);
      cx.append(
        o && o.tipo === 'texto'
          ? h(
              'button',
              {
                type: 'button',
                class: 'trazido bilhete pp',
                style: papelDe(sintoDo(o.dia)),
                onclick: e => abreDia(o.dia, { item: o.id, de: e.currentTarget })
              },
              h('b', {}, o.texto),
              h('small', {}, faz(o.dia) + ', ' + dataCurta(o.dia))
            )
          : o
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'trazido',
                  'aria-label': emPalavras(o) + ', ' + dataCurta(o.dia),
                  onclick: e => abreDia(o.dia, { item: o.id, de: e.currentTarget })
                },
                h('span', { class: 'peq' }, mini(o, 76, 107, sintoDo(o.dia))),
                h('span', {}, h('b', {}, emPalavras(o)), h('small', {}, faz(o.dia) + ', ' + dataCurta(o.dia)))
              )
            : h('p', { class: 'nota' }, D.trancado ? 'Fechado. Abra com a senha para ver.' : 'Isto foi apagado do diário.')
      );
    } else if (l.tipo === 'pagina') {
      const q = pagina(l.ref);
      cx.append(
        q
          ? h(
              'button',
              { type: 'button', class: 'dentro', onclick: e => (grava(), abrePagina(q.id, { de: e.currentTarget })) },
              ic('pagina'),
              h('b', {}, q.titulo || 'Sem nome')
            )
          : h('p', { class: 'nota' }, 'Página apagada.')
      );
    } else cx.append(miolo(l));
    cx.append(
      h(
        'button',
        {
          type: 'button',
          class: 'puxa',
          'aria-label': 'Mover ou tirar esta linha. Use as setas para mover.',
          onclick: () => opcaoLinha(l)
        },
        ic('puxa', 20)
      )
    );
    return cx;
  }
  const area = id => v.el.querySelector(`[data-id="${id}"] textarea`);
  const vaiPara = (id, pos) => {
    const a = area(id);
    if (!a) return;
    a.focus();
    const n = pos ?? a.value.length;
    a.setSelectionRange(n, n);
  };
  /* põe uma linha escrita logo depois de outra, sem refazer a página (o teclado não pode fechar) */
  function junta(l, depois) {
    const i = depois ? p.linhas.indexOf(depois) : p.linhas.length - 1,
      el = umaLinha(l),
      ls = v.el.querySelector('.lins');
    p.linhas.splice(i + 1, 0, l);
    ls.insertBefore(el, ls.children[i + 1] || null);
    v.el.querySelector('.fimpagina').textContent = '';
    salva();
    vaiPara(l.id, 0);
    return l;
  }
  function escreve(tipo) {
    const u = p.linhas[p.linhas.length - 1];
    if (foco && tipo === 'lista' && v.el.classList.contains('escrevendo'))
      return trocaTipo(
        p.linhas.find(x => x.id === foco),
        'lista'
      );
    if (u && ESCRITA.includes(u.tipo) && !u.texto) {
      if (u.tipo !== tipo) trocaTipo(u, tipo);
      return vaiPara(u.id);
    }
    junta(nova(tipo), null);
    area(p.linhas[p.linhas.length - 1].id)?.scrollIntoView({ block: 'center' });
  }
  function trocaTipo(l, tipo) {
    if (!l) return;
    const a = area(l.id),
      pos = a?.selectionStart || 0,
      foi = document.activeElement === a;
    l.tipo = l.tipo === tipo ? 'texto' : tipo;
    const n = umaLinha(l);
    v.el.querySelector(`[data-id="${l.id}"]`).replaceWith(n);
    if (foi) vaiPara(l.id, pos);
    salva();
  }
  /* Enter abre outra linha; colar várias linhas vira várias linhas */
  function quebra(l, a) {
    const P = a.value.split('\n'),
      vazia = l.tipo === 'lista' && P.length === 2 && !P[0].trim() && !P[1].trim();
    if (vazia) {
      a.value = '';
      return trocaTipo(l, 'texto');
    }
    l.texto = a.value = P[0];
    a.dispatchEvent(new Event('input'));
    let u = l;
    for (const x of P.slice(1)) u = junta(nova(l.tipo === 'titulo' ? 'texto' : l.tipo, x), u);
    if (P.length > 2) vaiPara(u.id);
  }
  function tecla(e, l, a) {
    if (e.isComposing) return;
    const i = p.linhas.indexOf(l),
      ini = a.selectionStart === 0 && a.selectionEnd === 0;
    if (e.key === 'Backspace' && ini) {
      if (l.tipo !== 'texto') {
        e.preventDefault();
        return trocaTipo(l, 'texto');
      }
      const b = p.linhas[i - 1];
      if (!b || !ESCRITA.includes(b.tipo)) return;
      e.preventDefault();
      const n = (b.texto || '').length;
      b.texto = (b.texto || '') + a.value;
      const ab = area(b.id);
      ab.value = b.texto;
      ab.dispatchEvent(new Event('input'));
      vaiPara(b.id, n);
      p.linhas.splice(i, 1);
      a.closest('.lin').remove();
      salva();
    }
    if (e.key === 'ArrowUp' && a.selectionStart === 0 && i > 0) {
      e.preventDefault();
      vaiPara(p.linhas[i - 1].id);
    }
    if (e.key === 'ArrowDown' && a.selectionEnd === a.value.length && p.linhas[i + 1]) {
      e.preventDefault();
      vaiPara(p.linhas[i + 1].id, 0);
    }
  }
  /* a régua que fica em cima do teclado */
  function ferramentas() {
    const segura = { onpointerdown: e => e.preventDefault(), onmousedown: e => e.preventDefault() },
      atual = () => p.linhas.find(x => x.id === foco);
    return h(
      'div',
      { class: 'regua', role: 'toolbar', 'aria-label': 'Tipo de linha' },
      h(
        'button',
        { type: 'button', 'data-t': 'lista', ...segura, onclick: () => trocaTipo(atual(), 'lista') },
        ic('lista', 22),
        h('span', {}, 'Lista')
      ),
      h(
        'button',
        { type: 'button', 'data-t': 'titulo', ...segura, onclick: () => trocaTipo(atual(), 'titulo') },
        ic('titulo', 22),
        h('span', {}, 'Título')
      ),
      h('span', { class: 'vao' }),
      h('button', { type: 'button', onclick: () => document.activeElement?.blur() }, h('span', {}, 'Pronto'))
    );
  }
  function marcaFerramentas(l) {
    v.el.querySelectorAll('.regua [data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === l.tipo)));
  }
  function opcaoLinha(l) {
    const i = p.linhas.indexOf(l),
      vai = n => {
        p.linhas.splice(i, 1);
        p.linhas.splice(i + n, 0, l);
        salva();
        fechaFolha(() => v.refaz());
      };
    folha('Linha', [
      h(
        'div',
        { class: 'linhas' },
        i > 0 ? linha('Subir', () => vai(-1), { icone: 'mais' }) : null,
        i < p.linhas.length - 1 ? linha('Descer', () => vai(1), { icone: 'mais' }) : null,
        linha(
          'Tirar da página',
          () => {
            p.linhas.splice(i, 1);
            salva();
            fechaFolha(() => {
              v.refaz();
              avisa('Tirado.', {
                acao: [
                  'Desfazer',
                  () => {
                    p.linhas.splice(i, 0, l);
                    salva();
                    v.refaz();
                  }
                ]
              });
            });
          },
          { icone: 'tira', class: 'perigo' }
        )
      )
    ]);
  }
  function opcoes() {
    folha('Opções da página', [
      h('p', { class: 'sobre' }, p.titulo || 'Sem nome'),
      h(
        'div',
        { class: 'cores grandes', role: 'group', 'aria-label': 'Papel da página' },
        [null, ...visiveis().map(s => s.id)].map(k =>
          h('button', {
            type: 'button',
            class: 'pp',
            style: papelDe(k),
            'aria-label': k ? 'Papel: ' + k : 'Papel branco',
            'aria-pressed': String((p.papel || null) === k),
            onclick: () => {
              p.papel = k;
              salva();
              fechaFolha(() => v.refaz());
            }
          })
        )
      ),
      h(
        'div',
        { class: 'linhas' },
        linha(
          'Pôr no painel',
          async () => {
            const L = E.exemplo ? E.layoutEx : E.aj.painel;
            if (L.some(b => b.ref === p.id)) return fechaFolha(() => avisa('Já está no painel.'));
            L.splice(1, 0, { id: novoId(), tipo: 'pagina', tam: 'p', ref: p.id });
            if (!E.exemplo) await guardaAjustes();
            mudou();
            fechaFolha(() => avisa('Está no painel.', { ms: 1800 }));
          },
          { icone: 'tamanho' }
        ),
        linha(
          'Página dentro desta',
          () =>
            fechaFolha(async () => {
              const q = novaPagina('', p.id);
              await guarda(q, true);
              poeLinha({ id: novoId(), tipo: 'pagina', ref: q.id }, null);
              await grava();
              abrePagina(q.id, { nova: true });
            }),
          { icone: 'pagina' }
        ),
        linha(
          'Copiar o texto',
          async () => {
            const x = [
              p.titulo,
              '',
              ...p.linhas
                .filter(l => ESCRITA.includes(l.tipo))
                .map(l => (l.tipo === 'lista' ? (l.feito ? '[x] ' : '[ ] ') : '') + l.texto)
            ].join('\n');
            const ok = await navigator.clipboard?.writeText(x).then(
              () => true,
              () => false
            );
            fechaFolha(() => avisa(ok ? 'Copiado.' : 'Não consegui copiar.'));
          },
          { icone: 'texto' }
        ),
        cofre.temSenha && !E.exemplo
          ? linha(
              p.trancada ? 'Deixar sem senha' : 'Pedir senha para abrir',
              async () => {
                p.trancada = !p.trancada;
                await guarda(p);
                fechaFolha(() => avisa(p.trancada ? 'Agora ela pede a senha.' : 'Agora ela abre sem senha.'));
              },
              { icone: 'cadeado' }
            )
          : null,
        linha(
          'Apagar a página',
          () =>
            fechaFolha(() => {
              sujo = false;
              clearTimeout(t);
              eNova = false;
              volta(async () => {
                const f = D.paginas.filter(q => q.pai === p.id),
                  volta1 = await tira(p),
                  volta2 = [];
                for (const q of f) volta2.push(await tira(q));
                avisa(f.length ? 'Apagada com as páginas de dentro.' : 'Apagada.', {
                  acao: ['Desfazer', async () => (await volta1(), volta2.forEach(x => x()))]
                });
              });
            }),
          { icone: 'tira', class: 'perigo' }
        )
      )
    ]);
  }
  if (eNova) v.el.querySelector('.titulo').focus({ preventScroll: true });
  return v;
}
