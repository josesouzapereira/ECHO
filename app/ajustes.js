/* Ajustes: a luz, os papéis, senha, cópia, Spotify, alguém à mão. */
import {
  E,
  h,
  ic,
  bt,
  folha,
  linha,
  volta,
  fechaFolha,
  avisa,
  confirma,
  conta,
  faz,
  diaDe,
  IPHONE,
  INSTALADO,
  PREVIA
} from './base.js';
import { SENT, sent, todos, papelDe, miniaturas, relevo } from './papel.js';
import { D, cofre, guardaAjustes, mudou, carrega, entra, tranca, criaSenha, novoId } from './dados.js';
import { abreVista } from './vistas.js';
import { spotify } from './conta.js';

const chave = (texto, sub, liga, ao) =>
  h(
    'button',
    { type: 'button', class: 'linha chave', role: 'switch', 'aria-checked': String(liga), onclick: ao },
    h('span', {}, texto, sub ? h('small', {}, sub) : null),
    h('i', {})
  );
const escolha = (rotulo, L, atual, ao) =>
  h(
    'div',
    { class: 'filtros', role: 'group', 'aria-label': rotulo },
    L.map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(atual === k), onclick: () => ao(k) }, n))
  );
const poe = async (k, v) => {
  E.aj[k] = v;
  await guardaAjustes();
  mudou();
};

export function abreAjustes() {
  return abreVista({
    classe: 'ajustes',
    rotulo: 'Ajustes',
    papel: null,
    aba: null,
    monta: (el, v) => {
      const c = E.aj.copia,
        n = D.itens.length;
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
            h('h1', {}, 'Ajustes')
          ),
          h('h2', {}, 'A folha'),
          escolha(
            'Luz da folha',
            [
              ['auto', 'Automática'],
              ['dia', 'Dia'],
              ['noite', 'Noite']
            ],
            ['dia', 'noite'].includes(E.aj.luz) ? E.aj.luz : 'auto',
            async k => {
              await poe('luz', k);
              miniaturas();
            }
          ),
          chave('Mudar com o que eu sinto', 'A folha inteira vira o papel do sentimento de hoje.', E.aj.muda !== false, () =>
            poe('muda', E.aj.muda === false)
          ),
          chave('Mais quieta', 'Só hoje e as páginas, sem relevo e sem movimento.', !!E.aj.quieto, () =>
            poe('quieto', !E.aj.quieto)
          ),
          linha('Sentimentos e papéis', folhaSentimentos, {
            sub: 'Trocar nome, cor e papel, esconder, criar o seu',
            icone: 'sinto'
          }),
          h('h2', {}, 'Só seu'),
          cofre.temSenha
            ? linha('Senha', folhaSenha, { sub: D.trancado ? 'Fechado agora' : 'Pede para ver o que passou', icone: 'cadeado' })
            : linha('Criar uma senha', () => folhaCriaSenha(), {
                sub: 'Colocar continua sem senha. Ela só pede para ver o que passou',
                icone: 'cadeado'
              }),
          linha('Salvar uma cópia', salvaCopia, {
            sub: c ? 'A última foi ' + faz(diaDe(c)).toLowerCase() : 'Um arquivo fechado, que só abre com a sua senha',
            icone: 'pagina'
          }),
          linha('Trazer uma cópia', abreCopia, { sub: 'O que já está aqui continua', icone: 'mais' }),
          h('h2', {}, 'Ajuda do celular'),
          linha('Spotify', () => folhaSpotify(), {
            sub: spotify.ligado ? 'Ligado' : 'Mostra o que está tocando',
            icone: 'musica'
          }),
          chave(
            'Procurar ligações',
            'Acha o que combina entre o que você guardou, sem sair do celular.',
            E.aj.ia === true,
            () => poe('ia', E.aj.ia !== true)
          ),
          linha('Alguém à mão', folhaAlguem, {
            sub: E.aj.alguem ? E.aj.alguem.nome : 'Uma pessoa de confiança e o CVV',
            icone: 'sinto'
          }),
          h('h2', {}, 'O ECHO'),
          !INSTALADO && !PREVIA
            ? linha('Pôr na Tela de Início', () => folhaInstala(), { sub: 'Para o celular não apagar nada', icone: 'mais' })
            : null,
          E.exemplo
            ? linha('Sair do exemplo', () => volta(() => import('./painel.js').then(m => m.sai())), { icone: 'fecha' })
            : linha('Ver um ano de exemplo', () => volta(() => import('./app.js').then(m => m.verExemplo())), {
                sub: 'O seu não muda',
                icone: 'vai'
              }),
          linha('Apagar tudo', apagaTudo, {
            sub: n ? conta(n, 'coisa', 'coisas') + ' e ' + conta(D.paginas.length, 'página', 'páginas') : 'Começar do zero',
            icone: 'tira',
            class: 'perigo'
          }),
          h(
            'p',
            { class: 'miudo' },
            'O que você coloca fica só neste celular. Saem daqui apenas o nome da música que você procura e o pedido da capa e do trecho. ',
            h('a', { href: 'https://github.com/josesouzapereira/ECHO', target: '_blank', rel: 'noopener' }, 'Código e créditos')
          )
        )
      );
    }
  });
}

/* ---------- sentimentos do jeito da pessoa ---------- */
const TINTAS = [
  ...Object.entries(SENT).map(([k, s]) => [s.nome, s.cor]),
  ['Vinho', [0.33, 0.1, 5]],
  ['Terracota', [0.6, 0.12, 40]],
  ['Lilás', [0.76, 0.075, 305]],
  ['Turquesa', [0.7, 0.1, 190]],
  ['Rosa forte', [0.63, 0.2, 0]],
  ['Preto', [0.22, 0.004, 260]]
];
function folhaSentimentos() {
  folha('Sentimentos e papéis', [
    h('h2', {}, 'Sentimentos e papéis'),
    h(
      'div',
      { class: 'papeis curtos' },
      todos().map(k => {
        const s = sent(k);
        return h(
          'button',
          { type: 'button', class: 'pp' + (E.aj.sent?.[k]?.fora ? ' fora' : ''), style: papelDe(k), onclick: () => folhaUm(k) },
          h('span', {}, s.nome),
          h('small', {}, E.aj.sent?.[k]?.fora ? 'Escondido' : s.frase)
        );
      })
    ),
    h(
      'div',
      { class: 'pe' },
      bt('Criar o seu', () => novoSentimento(() => folhaSentimentos()), { class: 'forte', icone: 'mais' })
    )
  ]);
}
const grava = async (k, o) => {
  E.aj.sent = { ...(E.aj.sent || {}), [k]: { ...(E.aj.sent?.[k] || {}), ...o } };
  await guardaAjustes();
  await miniaturas();
  mudou();
};
function escolhePapel(s, ao) {
  const mesma = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.004);
  return [
    h('h3', {}, 'Cor'),
    h(
      'div',
      { class: 'cores grandes' },
      TINTAS.map(([n, c]) => {
        const id = '_' + c.join();
        E.aj.sent = { ...(E.aj.sent || {}) };
        return h('button', {
          type: 'button',
          style: `background:${corCss(c)}`,
          'aria-label': n,
          title: n,
          'aria-pressed': String(mesma(c, s.cor)),
          'data-id': id,
          onclick: () => ao({ cor: c })
        });
      })
    ),
    h('h3', {}, 'Jeito do papel'),
    h(
      'div',
      { class: 'cores grandes altas' },
      Object.keys(SENT).map(k =>
        h('button', {
          type: 'button',
          class: 'pp',
          style: papelDe(k),
          'aria-label': SENT[k].frase,
          title: SENT[k].frase,
          'aria-pressed': String(s.relevo === k),
          onclick: () => ao({ relevo: k })
        })
      )
    )
  ];
}
const corCss = ([L, C, H]) => `oklch(${L} ${C} ${H})`;
function folhaUm(k) {
  const s = sent(k),
    m = E.aj.sent?.[k] || {},
    n = h('input', { type: 'text', value: s.nome, maxlength: '24', 'aria-label': 'Nome', autocomplete: 'off' });
  n.addEventListener('change', () => grava(k, { nome: n.value.trim() || SENT[k]?.nome || s.nome }).then(() => folhaUm(k)));
  folha(s.nome, [
    h('div', { class: 'amostra', style: papelDe(k) }, h('b', {}, s.nome), relevo(k, { faixa: true })),
    h('label', {}, h('span', {}, 'Nome'), n),
    ...escolhePapel(s, async o => {
      await grava(k, o);
      folhaUm(k);
    }),
    h(
      'div',
      { class: 'pe' },
      bt('Pronto', folhaSentimentos, { class: 'forte' }),
      bt(m.fora ? 'Mostrar' : 'Esconder', async () => {
        await grava(k, { fora: !m.fora });
        folhaSentimentos();
      }),
      !s.meu && (m.nome || m.cor || m.relevo)
        ? bt('Voltar ao original', async () => {
            delete E.aj.sent[k];
            await grava(k, {});
            folhaUm(k);
          })
        : null
    )
  ]);
}
export function novoSentimento(ao) {
  const id = 'm' + novoId().slice(0, 8),
    s = { nome: '', cor: TINTAS[16][1], relevo: 'melancolia' };
  const n = h('input', {
    type: 'text',
    maxlength: '24',
    placeholder: 'Uma palavra',
    'aria-label': 'Que palavra é?',
    autocomplete: 'off',
    enterkeyhint: 'done'
  });
  const abre = () => {
    const v = n.value;
    folha('Criar um sentimento', [
      h('h2', {}, 'Que palavra é?'),
      n,
      ...escolhePapel(s, o => {
        Object.assign(s, o);
        abre();
      }),
      h(
        'div',
        { class: 'pe' },
        bt(
          'Criar',
          async () => {
            const t = n.value.trim();
            if (!t) return n.focus();
            await grava(id, { ...s, nome: t });
            fechaFolha(() => ao(id));
          },
          { class: 'forte' }
        ),
        bt('Voltar', () => volta())
      )
    ]);
    n.value = v;
  };
  abre();
  n.focus();
}

/* ---------- alguém ---------- */
const num = t => (t || '').replace(/[^\d+]/g, '');
export function folhaAlguem() {
  const a = E.aj.alguem,
    link = (t, u, c = '') =>
      h(
        'a',
        { class: 'bt ' + c, href: u, ...(u.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) },
        h('span', {}, t)
      ),
    z = num(a?.fone).replace(/^\+/, ''),
    wa = z.length >= 12 ? z : '55' + z;
  folha('Alguém', [
    h('h2', {}, a ? 'Falar com ' + a.nome : 'Quem você chamaria?'),
    a
      ? h(
          'div',
          { class: 'pe' },
          link('Ligar', 'tel:' + num(a.fone), 'forte'),
          link('WhatsApp', 'https://wa.me/' + wa),
          link('Mensagem', 'sms:' + num(a.fone))
        )
      : [
          h('p', {}, 'Deixa aqui o contato de uma pessoa de confiança. Fica só neste celular, a um toque.'),
          h('div', { class: 'pe' }, bt('Escolher a pessoa', editaAlguem, { class: 'forte' }))
        ],
    h('h3', {}, 'CVV, 188'),
    h('p', {}, 'Apoio emocional por telefone, de graça, 24 horas, em todo o Brasil. Você não precisa dizer o nome.'),
    h(
      'div',
      { class: 'pe' },
      link('Ligar 188', 'tel:188', a ? '' : 'forte'),
      link('Conversar por chat', 'https://cvv.org.br/chat/')
    ),
    h('p', { class: 'miudo' }, 'Em emergência, ligue 192 (SAMU).'),
    h(
      'div',
      { class: 'linhas' },
      chave('Deixar o ECHO mais quieto', 'Menos coisa na tela.', !!E.aj.quieto, async () => {
        await poe('quieto', !E.aj.quieto);
        folhaAlguem();
      }),
      a ? linha('Trocar a pessoa', editaAlguem) : null
    )
  ]);
}
function editaAlguem() {
  const a = E.aj.alguem || {},
    n = h('input', { type: 'text', maxlength: '40', value: a.nome || '', autocomplete: 'off' }),
    f = h('input', { type: 'tel', maxlength: '20', value: a.fone || '', placeholder: 'Com DDD', autocomplete: 'off' }),
    erro = h('p', { class: 'erro', role: 'alert' });
  folha('Pessoa de confiança', [
    h('h2', {}, 'Quem você chamaria?'),
    h('label', {}, h('span', {}, 'Nome'), n),
    h('label', {}, h('span', {}, 'Telefone'), f),
    erro,
    h(
      'div',
      { class: 'pe' },
      bt(
        'Guardar',
        async () => {
          if (!n.value.trim() || num(f.value).replace(/\D/g, '').length < 10)
            return (erro.textContent = 'Falta o nome ou o telefone com DDD.');
          await poe('alguem', { nome: n.value.trim(), fone: f.value.trim() });
          folhaAlguem();
        },
        { class: 'forte' }
      ),
      E.aj.alguem
        ? bt('Tirar', async () => {
            await poe('alguem', null);
            folhaAlguem();
          })
        : null
    )
  ]);
}

/* ---------- senha ---------- */
const campoSenha = (rotulo, novo) => {
  const i = h('input', {
    type: 'password',
    autocomplete: novo ? 'new-password' : 'current-password',
    maxlength: '80',
    enterkeyhint: 'done'
  });
  return [i, h('label', {}, h('span', {}, rotulo), i)];
};
const avisoExemplo = () => (E.exemplo ? (avisa('Você está vendo o exemplo. Saia dele antes.'), true) : false);
export function folhaCriaSenha(ok) {
  if (avisoExemplo()) return;
  const [a, la] = campoSenha('Senha', true),
    [b, lb] = campoSenha('De novo', true),
    erro = h('p', { class: 'erro', role: 'alert' });
  const vai = async () => {
    if (a.value.length < 4) return ((erro.textContent = 'Use pelo menos quatro letras ou números.'), a.focus());
    if (a.value !== b.value) return ((erro.textContent = 'As duas estão diferentes.'), b.focus());
    erro.textContent = 'Fechando.';
    await criaSenha(a.value);
    mudou();
    fechaFolha(() => (avisa('Senha criada.'), ok?.()));
  };
  b.addEventListener('keydown', e => e.key === 'Enter' && vai());
  folha('Criar senha', [
    h('h2', {}, 'Cria uma senha.'),
    h(
      'p',
      {},
      'Colocar continua sem senha. Ela só é pedida para ver o que já passou. Se você esquecer, ninguém recupera, nem eu.'
    ),
    la,
    lb,
    erro,
    h(
      'div',
      { class: 'pe' },
      bt('Criar', vai, { class: 'forte' }),
      bt('Agora não', () => volta())
    )
  ]);
  a.focus();
}
export function folhaEntra(ok) {
  const [a, la] = campoSenha('Senha'),
    erro = h('p', { class: 'erro', role: 'alert' });
  let vez = 0;
  const vai = async () => {
    if (!a.value) return a.focus();
    erro.textContent = 'Abrindo.';
    if (await entra(a.value)) fechaFolha(ok);
    else {
      erro.textContent = ++vez > 2 ? 'Não é essa. Lembra se tinha maiúscula ou número?' : 'Não é essa.';
      a.value = '';
      a.focus();
    }
  };
  a.addEventListener('keydown', e => e.key === 'Enter' && vai());
  folha('Abrir', [
    h('h2', {}, 'Sua senha.'),
    la,
    erro,
    h(
      'div',
      { class: 'pe' },
      bt('Abrir', vai, { class: 'forte' }),
      bt('Voltar', () => volta())
    )
  ]);
  a.focus();
}
function folhaSenha() {
  folha('Senha', [
    h('h2', {}, 'Senha'),
    h('p', {}, 'Hoje e as páginas abrem sem senha. O resto pede. Fora do ECHO por dois minutos, ele fecha sozinho.'),
    h(
      'div',
      { class: 'linhas' },
      D.trancado
        ? linha('Abrir agora', () => folhaEntra(), { icone: 'cadeado' })
        : linha(
            'Fechar agora',
            () =>
              fechaFolha(async () => {
                await tranca();
                avisa('Fechado.');
              }),
            { icone: 'cadeado' }
          ),
      linha('Trocar a senha', trocaSenha, { icone: 'texto' })
    )
  ]);
}
function trocaSenha() {
  const [v, lv] = campoSenha('Senha de agora'),
    [a, la] = campoSenha('Senha nova', true),
    [b, lb] = campoSenha('Senha nova de novo', true),
    erro = h('p', { class: 'erro', role: 'alert' });
  folha('Trocar senha', [
    h('h2', {}, 'Trocar a senha.'),
    lv,
    la,
    lb,
    erro,
    h(
      'div',
      { class: 'pe' },
      bt(
        'Trocar',
        async () => {
          if (a.value.length < 4 || a.value !== b.value)
            return (erro.textContent =
              a.value.length < 4 ? 'Use pelo menos quatro letras ou números.' : 'As duas novas estão diferentes.');
          erro.textContent = 'Trocando.';
          if (await cofre.trocaSenha(v.value, a.value))
            fechaFolha(() => avisa('Senha trocada. Cópias antigas ainda abrem com a antiga.', { ms: 5200 }));
          else erro.textContent = 'A senha de agora não é essa.';
        },
        { class: 'forte' }
      )
    )
  ]);
  v.focus();
}

/* ---------- cópia ---------- */
export async function salvaCopia() {
  if (avisoExemplo()) return;
  if (!cofre.temSenha) {
    folha('Salvar uma cópia', [
      h('h2', {}, 'Primeiro, uma senha.'),
      h('p', {}, 'A cópia sai fechada. Só abre com a sua senha, em qualquer aparelho.'),
      h(
        'div',
        { class: 'pe' },
        bt('Criar senha', () => folhaCriaSenha(salvaCopia), { class: 'forte' }),
        bt('Agora não', () => volta())
      )
    ]);
    return;
  }
  avisa('Preparando a cópia.', { ms: 20000 });
  try {
    /* a arrumação do painel e os sentimentos criados vão junto */
    const { painel, sent, muda, luz, ia, alguem } = E.aj;
    await cofre.guarda({ id: 'ajustes', v: 2, tipo: 'ajustes', aj: { painel, sent, muda, luz, ia, alguem } });
    const b = await cofre.copia(),
      nome = `ECHO-${diaDe(Date.now())}.echo`,
      f = new File([b], nome, { type: 'application/octet-stream' }),
      marca = async t => {
        E.aj.copia = Date.now();
        await guardaAjustes();
        mudou();
        avisa(t, { ms: 5000 });
      };
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
        return marca('Cópia pronta. Guarda num lugar fora do celular.');
      } catch (e) {
        if (e.name === 'AbortError') return avisa('Cópia cancelada.');
      }
    }
    const u = URL.createObjectURL(b),
      a = h('a', { href: u, download: nome });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    marca('Cópia salva: ' + nome + '.');
  } catch {
    avisa('Não consegui fazer a cópia.');
  }
}
function abreCopia() {
  if (avisoExemplo()) return;
  const arq = h('input', { type: 'file', hidden: true }),
    [s, ls] = campoSenha('Senha dessa cópia'),
    info = h('p', { role: 'status' }),
    erro = h('p', { class: 'erro', role: 'alert' });
  let k = null;
  ls.hidden = true;
  const b = bt('Escolher arquivo', () => arq.click(), { class: 'forte' }),
    v = bt(
      'Trazer',
      async () => {
        if (!s.value) return s.focus();
        erro.textContent = 'Trazendo.';
        const n = await cofre.traz(k, s.value);
        if (n < 0) return (erro.textContent = 'A senha não é essa.');
        await carrega();
        if (D.ajustes && !E.aj.mexeu) {
          E.aj = { ...E.aj, ...D.ajustes };
          await guardaAjustes();
          miniaturas();
        }
        mudou();
        fechaFolha(() => avisa(n ? conta(n, 'item entrou.', 'itens entraram.') : 'Já estava tudo aqui.'));
      },
      { class: 'forte', hidden: true }
    );
  arq.addEventListener('change', async () => {
    try {
      k = await cofre.leCopia(arq.files[0]);
      info.textContent =
        'Cópia de ' + faz(diaDe(k.quando)).toLowerCase() + ', com ' + conta(k.itens.length, 'item', 'itens') + '.';
      ls.hidden = v.hidden = false;
      b.hidden = true;
      erro.textContent = '';
      s.focus();
    } catch {
      erro.textContent = 'Esse arquivo não é uma cópia do ECHO.';
    }
  });
  folha('Trazer uma cópia', [
    h('h2', {}, 'Trazer uma cópia.'),
    h('p', {}, 'O que já está neste celular continua. O que estiver na cópia entra junto.'),
    arq,
    info,
    ls,
    erro,
    h('div', { class: 'pe' }, b, v)
  ]);
}
function apagaTudo() {
  if (avisoExemplo()) return;
  confirma(
    'Apagar tudo?',
    'Some tudo deste celular: o diário, as páginas, a senha e os ajustes. Se quiser voltar um dia, salva uma cópia antes.',
    'Apagar tudo',
    async () => {
      await cofre.apagaTudo();
      try {
        Object.keys(localStorage)
          .filter(k => k.startsWith('echo-'))
          .forEach(k => localStorage.removeItem(k));
      } catch {}
      location.reload();
    }
  );
}

/* ---------- Spotify ---------- */
export function folhaSpotify(erroTxt = '') {
  const S = spotify;
  if (S.ligado) {
    folha('Spotify', [
      h('h2', {}, 'Spotify ligado.'),
      h('p', {}, 'O bloco Música mostra o que está tocando. Ao colocar uma música, ela aparece primeiro.'),
      h(
        'div',
        { class: 'pe' },
        bt(
          'Testar',
          async () => {
            try {
              const a = await S.agora();
              avisa(a ? 'Tocando: ' + a.titulo + ', ' + a.artista + '.' : 'Funcionou. Nada tocando agora.');
            } catch (e) {
              avisa('O Spotify não respondeu: ' + e.message + '.');
            }
          },
          { class: 'forte' }
        ),
        bt('Desligar', async () => {
          await S.desliga();
          mudou();
          folhaSpotify();
        })
      )
    ]);
    return;
  }
  const i = h('input', {
      type: 'text',
      value: S.s?.cliente || '',
      placeholder: '32 letras e números',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false'
    }),
    erro = h('p', { class: 'erro', role: 'alert' }, erroTxt),
    ret = h('input', { type: 'text', placeholder: 'https://', autocomplete: 'off', autocapitalize: 'off' }),
    cp = h(
      'button',
      {
        type: 'button',
        class: 'fio',
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(S.volta);
            avisa('Endereço copiado.');
          } catch {}
        }
      },
      S.volta
    );
  folha('Ligar o Spotify', [
    h('h2', {}, 'Ligar o Spotify.'),
    PREVIA ? h('p', { class: 'erro' }, 'Na prévia não dá para ligar. Faça isso no endereço definitivo.') : null,
    h(
      'ol',
      { class: 'passos' },
      h('li', {}, 'Entre em developer.spotify.com/dashboard com a sua conta Premium e toque em Create app.'),
      h('li', {}, 'Dê o nome ECHO. Em Redirect URI, cole este endereço (toque para copiar): ', cp),
      h('li', {}, 'Marque Web API, aceite os termos e salve.'),
      h('li', {}, 'Abra Settings, copie o Client ID e cole aqui.')
    ),
    h('label', {}, h('span', {}, 'Client ID'), i),
    erro,
    h(
      'div',
      { class: 'pe' },
      bt(
        'Ligar',
        async () => {
          if (!/^[0-9a-f]{32}$/i.test(i.value.trim()))
            return (erro.textContent = 'O Client ID tem 32 letras e números. Confere se copiou inteiro.');
          await S.conecta(i.value);
        },
        { class: 'forte', disabled: PREVIA }
      )
    ),
    S.s?.v
      ? h(
          'div',
          {},
          h('label', {}, h('span', {}, 'Voltou para outro lugar? Cole aqui o endereço da página que abriu'), ret),
          h(
            'div',
            { class: 'pe' },
            bt('Concluir', async () => {
              try {
                const r = await S.recebe(ret.value.trim());
                r?.ok
                  ? (mudou(), folhaSpotify())
                  : (erro.textContent = 'Não deu certo: ' + (r?.erro || 'endereço sem código') + '.');
              } catch {
                erro.textContent = 'Esse endereço não serve.';
              }
            })
          )
        )
      : null
  ]);
}
export async function chegouDoSpotify() {
  const r = await spotify.recebe().catch(e => ({ erro: e.message }));
  if (!r) return;
  if (r.ok) {
    folhaSpotify();
    avisa('Spotify ligado.');
    mudou();
  } else folhaSpotify('O Spotify não ligou: ' + (r.erro === 'access_denied' ? 'você não autorizou' : r.erro) + '.');
}

/* ---------- pôr na tela de início ---------- */
export function folhaInstala() {
  folha('Pôr na Tela de Início', [
    h('h2', {}, 'Põe o ECHO na Tela de Início.'),
    h(
      'p',
      {},
      IPHONE
        ? 'No navegador, o iPhone apaga tudo se você ficar sete dias sem abrir. Na Tela de Início, não.'
        : 'Assim ele abre como aplicativo, mesmo sem internet.'
    ),
    h(
      'ol',
      { class: 'passos' },
      IPHONE
        ? [
            h('li', {}, 'Toque em Compartilhar, o quadrado com a seta para cima.'),
            h('li', {}, 'Escolha Adicionar à Tela de Início.'),
            h('li', {}, 'Abra o ECHO pelo ícone. O que ficar aqui no navegador não vai junto.')
          ]
        : [h('li', {}, 'Abra o menu do navegador.'), h('li', {}, 'Escolha Instalar ou Adicionar à tela inicial.')]
    ),
    h(
      'div',
      { class: 'pe' },
      bt('Entendi', () => volta(), { class: 'forte' })
    )
  ]);
}
