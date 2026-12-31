/* As folhas de apoio: os catorze nomes, alguém para falar, senha, cópia, Spotify, atmosferas do seu jeito. */
import { ATM, SENTIMENTOS } from './atmosferas.js';
import { E, $, h, et, corta, avisa, folha, fechaFolha, IPHONE, INSTALADO, PREVIA, quando, conta } from './base.js';
import { V, mudaAtm, guardaAjustes, aplicaLuz, aplicaQuieto, aplicaCores, aplicaGestos, TINTES } from './nucleo.js';
import { casa, telaMao, atualiza } from './app.js';
import { verExemplo, tranca } from './memorias.js';

/* ---------- os catorze, cada um na própria letra ---------- */
export function listaNomes(ao, curtos, marcados) {
  return h(
    'div',
    { class: 'nomes' + (curtos ? ' curtos' : '') },
    SENTIMENTOS.map(n => {
      const a = ATM[n];
      return h(
        'button',
        {
          type: 'button',
          onclick: e => ao(n, e.currentTarget),
          'aria-pressed': marcados ? String(marcados.has(n)) : undefined,
          style: `background:${a.fundo};color:${a.ui.chao};font-variation-settings:${a.g};letter-spacing:${a.ls}`
        },
        h('span', {}, a.titulo),
        curtos ? null : h('small', {}, a.tinte)
      );
    })
  );
}
export function folhaNomes(ao) {
  folha('Sentimentos', [
    h('div', {}, h('h1', {}, 'Escolhe pelo nome.'), h('p', {}, 'Cada um vira um lugar. Se nenhum servir, volta e mexe.')),
    listaNomes(n => {
      fechaFolha(true);
      ao(n);
    }),
    h(
      'div',
      { class: 'pe' },
      et('Fechar', () => fechaFolha())
    )
  ]);
}

/* ---------- alguém ---------- */
const so = t => (t || '').replace(/[^\d+]/g, '');
export function folhaAlguem() {
  const a = E.aj.alguem,
    link = (t, u, c = '') =>
      h(
        'a',
        { class: 'et ' + c, href: u, ...(u.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) },
        h('i', { class: 'corte', 'aria-hidden': 'true' }),
        h('span', {}, t)
      ),
    z = so(a?.fone).replace(/^\+/, ''),
    wa = z.length >= 12 ? z : '55' + z;
  const bq = et(
    E.aj.quieto ? 'Voltar ao normal' : 'Deixar mais quieto',
    async () => {
      E.aj.quieto = !E.aj.quieto;
      await guardaAjustes();
      aplicaQuieto();
      folhaAlguem();
    },
    { 'aria-pressed': String(!!E.aj.quieto) }
  );
  folha('Alguém', [
    h('h1', {}, a ? 'Quer falar com ' + a.nome + '?' : 'Quer falar com alguém?'),
    a
      ? h(
          'div',
          { class: 'pe' },
          link('Ligar', 'tel:' + so(a.fone), 'acao'),
          link('WhatsApp', 'https://wa.me/' + wa),
          link('Mensagem', 'sms:' + so(a.fone))
        )
      : h(
          'div',
          {},
          h('p', {}, 'Deixa aqui o contato de uma pessoa de confiança. Fica só neste celular, a um toque.'),
          h('div', { class: 'opcoes', style: 'margin-top:12px' }, et('Escolher a pessoa', editaAlguem))
        ),
    h(
      'div',
      {},
      h('h2', {}, 'CVV, 188'),
      h('p', {}, 'Apoio emocional por telefone, de graça, 24 horas, em todo o Brasil. Você não precisa dizer o nome.'),
      h(
        'div',
        { class: 'opcoes', style: 'margin-top:12px' },
        link('Ligar 188', 'tel:188', a ? '' : 'acao'),
        link('Conversar por chat', 'https://cvv.org.br/chat/')
      )
    ),
    h('p', { class: 'miudo' }, 'Em emergência, ligue 192 (SAMU).'),
    h(
      'div',
      {},
      h('h2', {}, 'O ECHO agora'),
      h('p', {}, 'Menos movimento e menos coisa na tela.'),
      h('div', { class: 'opcoes', style: 'margin-top:12px' }, bq)
    ),
    h(
      'div',
      { class: 'pe' },
      a ? et('Trocar a pessoa', editaAlguem) : null,
      et('Fechar', () => fechaFolha())
    )
  ]);
}
function editaAlguem() {
  const a = E.aj.alguem || {},
    n = h('input', { type: 'text', maxlength: '40', value: a.nome || '', autocomplete: 'off' }),
    f = h('input', { type: 'tel', maxlength: '20', value: a.fone || '', placeholder: 'Com DDD', autocomplete: 'off' }),
    erro = h('p', { class: 'erro', role: 'alert' });
  folha('Pessoa de confiança', [
    h('h1', {}, 'Quem você chamaria?'),
    h('label', {}, h('span', {}, 'Nome'), n),
    h('label', {}, h('span', {}, 'Telefone'), f),
    erro,
    h(
      'div',
      { class: 'pe' },
      et(
        'Guardar',
        async () => {
          const q = so(f.value);
          if (!n.value.trim() || q.replace(/\D/g, '').length < 10) {
            erro.textContent = 'Falta o nome ou o telefone com DDD.';
            return;
          }
          E.aj.alguem = { nome: n.value.trim(), fone: f.value.trim() };
          await guardaAjustes();
          folhaAlguem();
        },
        { class: 'acao' }
      ),
      E.aj.alguem
        ? et('Tirar', async () => {
            E.aj.alguem = null;
            await guardaAjustes();
            folhaAlguem();
          })
        : null,
      et('Voltar', folhaAlguem)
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
export function folhaCriaSenha(ok, agoraNao) {
  const [a, la] = campoSenha('Senha', true),
    [b, lb] = campoSenha('De novo', true),
    erro = h('p', { class: 'erro', role: 'alert' });
  const vai = async () => {
    if (a.value.length < 4) {
      erro.textContent = 'Use pelo menos quatro letras ou números.';
      return a.focus();
    }
    if (a.value !== b.value) {
      erro.textContent = 'As duas estão diferentes.';
      return b.focus();
    }
    erro.textContent = 'Trancando.';
    await V.cofre.criaSenha(a.value);
    delete E.aj.semSenha;
    await guardaAjustes();
    fechaFolha(true);
    avisa('Senha criada.');
    ok?.();
  };
  b.addEventListener('keydown', e => e.key === 'Enter' && vai());
  folha('Criar senha', [
    h('h1', {}, 'Cria uma senha para as suas memórias.'),
    h('p', {}, 'Guardar continua sem senha. Só quem tem a senha lê. Se você esquecer, ninguém recupera, nem eu.'),
    la,
    lb,
    erro,
    h(
      'div',
      { class: 'pe' },
      et('Criar', vai, { class: 'acao' }),
      agoraNao
        ? et('Agora não', () => {
            fechaFolha(true);
            agoraNao();
          })
        : et('Voltar', folhaAjustes)
    )
  ]);
  setTimeout(() => a.focus(), 420);
}
export function folhaEntra(ok) {
  const [a, la] = campoSenha('Senha'),
    erro = h('p', { class: 'erro', role: 'alert' });
  let vez = 0;
  const vai = async () => {
    if (!a.value) return a.focus();
    erro.textContent = 'Abrindo.';
    if (await V.cofre.entra(a.value)) {
      fechaFolha(true);
      ok();
    } else {
      erro.textContent = ++vez > 2 ? 'Não é essa. Lembra se tinha maiúscula ou número?' : 'Não é essa.';
      a.value = '';
      a.focus();
    }
  };
  a.addEventListener('keydown', e => e.key === 'Enter' && vai());
  folha('Abrir memórias', [
    h('h1', {}, 'Sua senha.'),
    la,
    erro,
    h(
      'div',
      { class: 'pe' },
      et('Abrir', vai, { class: 'acao' }),
      et('Voltar', () => fechaFolha())
    )
  ]);
  setTimeout(() => a.focus(), 420);
}
function trocaSenha() {
  const [v, lv] = campoSenha('Senha de agora'),
    [a, la] = campoSenha('Senha nova', true),
    [b, lb] = campoSenha('Senha nova de novo', true),
    erro = h('p', { class: 'erro', role: 'alert' });
  folha('Trocar senha', [
    h('h1', {}, 'Trocar a senha.'),
    lv,
    la,
    lb,
    erro,
    h(
      'div',
      { class: 'pe' },
      et(
        'Trocar',
        async () => {
          if (a.value.length < 4 || a.value !== b.value) {
            erro.textContent =
              a.value.length < 4 ? 'Use pelo menos quatro letras ou números.' : 'As duas novas estão diferentes.';
            return;
          }
          erro.textContent = 'Trocando.';
          if (await V.cofre.trocaSenha(v.value, a.value)) {
            avisa('Senha trocada. Cópias antigas ainda abrem com a senha antiga.', 5200);
            folhaAjustes();
          } else erro.textContent = 'A senha de agora não é essa.';
        },
        { class: 'acao' }
      ),
      et('Voltar', folhaAjustes)
    )
  ]);
}

/* ---------- cópia de segurança ---------- */
async function salvaCopia() {
  if (!V.cofre.temSenha) return folhaCriaSenha(salvaCopia);
  try {
    const b = await V.cofre.copia(),
      d = new Date(),
      nome = `ECHO-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.echo`,
      f = new File([b], nome, { type: 'application/octet-stream' });
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
        avisa('Cópia pronta. Guarda num lugar fora do celular.');
        return folhaAjustes();
      } catch (e) {
        if (e.name === 'AbortError') return folhaAjustes();
      }
    }
    const u = URL.createObjectURL(b),
      a = h('a', { href: u, download: nome });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    avisa('Cópia salva como ' + nome + '.');
    folhaAjustes();
  } catch {
    avisa('Não consegui fazer a cópia.');
  }
}
function abreCopia() {
  const arq = h('input', { type: 'file', hidden: true }),
    [s, ls] = campoSenha('Senha dessa cópia'),
    info = h('p', { role: 'status' }),
    erro = h('p', { class: 'erro', role: 'alert' });
  let k = null;
  ls.hidden = true;
  const b = et('Escolher arquivo', () => arq.click(), { class: 'acao' }),
    v = et(
      'Trazer',
      async () => {
        if (!s.value) return s.focus();
        erro.textContent = 'Trazendo.';
        const n = await V.cofre.traz(k, s.value);
        if (n < 0) {
          erro.textContent = 'A senha não é essa.';
          return;
        }
        E.regs = E.cols = null;
        erro.textContent = '';
        avisa(n ? conta(n, 'item entrou.', 'itens entraram.') : 'Já estava tudo aqui.');
        folhaAjustes();
      },
      { class: 'acao', hidden: true }
    );
  arq.addEventListener('change', async () => {
    try {
      k = await V.cofre.leCopia(arq.files[0]);
      info.textContent = 'Cópia de ' + quando(k.quando) + ', com ' + conta(k.itens.length, 'item', 'itens') + '.';
      ls.hidden = v.hidden = false;
      b.hidden = true;
      erro.textContent = '';
      corta(v.parentNode);
      s.focus();
    } catch {
      erro.textContent = 'Esse arquivo não é uma cópia do ECHO.';
    }
  });
  folha('Abrir cópia', [
    h('h1', {}, 'Trazer uma cópia.'),
    h('p', {}, 'O que já está neste celular continua. O que estiver na cópia entra junto.'),
    arq,
    info,
    ls,
    erro,
    h('div', { class: 'pe' }, b, v, et('Voltar', folhaAjustes))
  ]);
}

/* ---------- Spotify ---------- */
function folhaSpotify(erroTxt = '') {
  const S = V.spotify,
    i = h('input', {
      type: 'text',
      value: S.s?.cliente || '',
      placeholder: '32 letras e números',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false'
    }),
    erro = h('p', { class: 'erro', role: 'alert' }, erroTxt),
    volta = h('input', { type: 'text', placeholder: 'https://', autocomplete: 'off', autocapitalize: 'off' });
  if (S.ligado)
    return folha('Spotify', [
      h('h1', {}, 'Spotify ligado.'),
      h('p', {}, 'Ao juntar uma música, a que estiver tocando aparece primeiro.'),
      h(
        'div',
        { class: 'pe' },
        et(
          'Testar',
          async () => {
            try {
              const a = await S.agora();
              avisa(a ? 'Tocando: ' + a.titulo + ', ' + a.artista + '.' : 'Funcionou. Nada tocando agora.');
            } catch (e) {
              avisa('O Spotify não respondeu: ' + e.message + '.');
            }
          },
          { class: 'acao' }
        ),
        et('Desligar', async () => {
          await S.desliga();
          folhaSpotify();
        }),
        et('Voltar', folhaAjustes)
      )
    ]);
  const cp = h(
    'button',
    {
      type: 'button',
      class: 'copiar',
      style: 'text-align:left;text-decoration:underline',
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
    h('h1', {}, 'Ligar o Spotify.'),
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
      et(
        'Ligar',
        async () => {
          if (!/^[0-9a-f]{32}$/i.test(i.value.trim())) {
            erro.textContent = 'O Client ID tem 32 letras e números. Confere se copiou inteiro.';
            return;
          }
          await S.conecta(i.value);
        },
        { class: 'acao', disabled: PREVIA }
      ),
      et('Voltar', folhaAjustes)
    ),
    S.s?.v
      ? h(
          'div',
          {},
          h('label', {}, h('span', {}, 'Voltou para outro lugar? Cole aqui o endereço da página que abriu'), volta),
          h(
            'div',
            { class: 'opcoes', style: 'margin-top:10px' },
            et('Concluir', async () => {
              try {
                const r = await S.recebe(volta.value.trim());
                r?.ok ? folhaSpotify() : (erro.textContent = 'Não deu certo: ' + (r?.erro || 'endereço sem código') + '.');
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
  const r = await V.spotify.recebe().catch(e => ({ erro: e.message }));
  if (!r) return;
  r.ok
    ? (folhaSpotify(), avisa('Spotify ligado.'))
    : folhaSpotify('O Spotify não ligou: ' + (r.erro === 'access_denied' ? 'você não autorizou' : r.erro) + '.');
}

/* ---------- instalar ---------- */
export function folhaInstala(seguir) {
  const p = PREVIA
    ? [h('p', {}, 'Isto é uma prévia. O que você guardar aqui pode sumir. Para usar de verdade, espere o endereço definitivo.')]
    : [
        h(
          'p',
          {},
          'No navegador, o iPhone apaga o que foi guardado se você ficar sete dias sem abrir. Na Tela de Início, não.'
        ),
        h(
          'ol',
          { class: 'passos' },
          h('li', {}, 'Toque em Compartilhar, o quadrado com a seta para cima.'),
          h('li', {}, 'Escolha Adicionar à Tela de Início.'),
          h('li', {}, 'Abra o ECHO pelo ícone. O que ficar aqui no navegador não vai junto.')
        )
      ];
  folha('Colocar na Tela de Início', [
    h('h1', {}, PREVIA ? 'Antes de guardar.' : 'Antes de guardar, coloca o ECHO na Tela de Início.'),
    ...p,
    h(
      'div',
      { class: 'pe' },
      seguir
        ? et('Só experimentar', () => {
            fechaFolha(true);
            seguir();
          })
        : null,
      et('Entendi', () => fechaFolha(), { class: 'acao' })
    )
  ]);
}

/* ---------- atmosferas do seu jeito ---------- */
function folhaAtmosferas() {
  folha('Atmosferas', [
    h('h1', {}, 'Do seu jeito.'),
    h('p', {}, 'Escolhe uma para trocar a cor ou ensinar o seu gesto.'),
    listaNomes(folhaUma, true),
    h('div', { class: 'pe' }, et('Voltar', folhaAjustes))
  ]);
}
function folhaUma(n) {
  mudaAtm(n);
  if (E.tela === 'mao') atualiza();
  const a = ATM[n],
    c = E.aj.cores?.[n];
  const paleta = (qual, atual) =>
    h(
      'div',
      { class: 'amostras' },
      TINTES.map(([t, x]) =>
        h('button', {
          type: 'button',
          style: 'background:' + x,
          'aria-label': t,
          title: t,
          'aria-pressed': String(atual === x),
          onclick: async () => {
            const k = (E.aj.cores ||= {})[n] || { fundo: a.fundo, fio: a.marca };
            k[qual] = x;
            E.aj.cores[n] = k;
            aplicaCores();
            await guardaAjustes();
            folhaUma(n);
          }
        })
      )
    );
  folha(
    a.titulo,
    [
      h('h1', {}, a.titulo + '.'),
      h('div', {}, h('h2', {}, 'Cor do fundo'), paleta('fundo', c?.fundo)),
      h('div', {}, h('h2', {}, 'Cor do fio'), paleta('fio', c?.fio)),
      h(
        'div',
        {},
        h('h2', {}, 'Gesto'),
        h('p', {}, E.aj.gestos?.[n] ? 'O ECHO já conhece o seu.' : 'Hoje vale o gesto que veio com o ECHO.'),
        h(
          'div',
          { class: 'opcoes', style: 'margin-top:10px' },
          et(E.aj.gestos?.[n] ? 'Ensinar de novo' : 'Ensinar o meu', () => ensina(n)),
          E.aj.gestos?.[n]
            ? et('Esquecer o meu', async () => {
                delete E.aj.gestos[n];
                await guardaAjustes();
                aplicaGestos();
                folhaUma(n);
              })
            : null
        )
      ),
      h(
        'div',
        { class: 'pe' },
        et(
          'Pronto',
          () => {
            fechaFolha(true);
            casa();
          },
          { class: 'acao' }
        ),
        c
          ? et('Cor original', async () => {
              delete E.aj.cores[n];
              aplicaCores();
              await guardaAjustes();
              folhaUma(n);
            })
          : null,
        et('Outra', folhaAtmosferas)
      )
    ],
    { fecha: () => casa() }
  );
}
function ensina(n) {
  fechaFolha(true);
  E.tela = 'ensina';
  document.body.dataset.tela = 'ensina';
  V.mao.limpa();
  V.eco.para();
  const base = $('#base'),
    L = [],
    f = h('p', { id: 'frase' }),
    txt = () => f.replaceChildren(h('mark', {}, ['Faz do seu jeito.', 'Mais uma vez.', 'Só mais uma.'][L.length]));
  const fim = () => {
    E.aprende = null;
    telaMao();
    folhaUma(n);
  };
  base.replaceChildren(
    f,
    h('p', { class: 'sub', style: 'margin-bottom:16px' }, h('mark', {}, ATM[n].titulo + '. Mexe na tela e solta.')),
    h('nav', { class: 'tres' }, et('Parar', fim, { class: 'fica' }))
  );
  txt();
  corta(base);
  let esp;
  E.aprende = v => {
    clearTimeout(esp);
    esp = setTimeout(async () => {
      if (V.mao.vivos.size || E.tela !== 'ensina') return;
      L.push(v);
      V.mao.limpa();
      if (L.length < 3) return txt();
      (E.aj.gestos ||= {})[n] = L;
      await guardaAjustes();
      aplicaGestos();
      avisa('Aprendi.');
      fim();
    }, 900);
  };
}

/* ---------- ajustes ---------- */
export async function folhaAjustes() {
  const c = await V.cofre.le('copia'),
    n = await V.cofre.conta('itens'),
    a = E.aj,
    op = (nome, vals, atual, ao) =>
      h(
        'div',
        {},
        h('h2', {}, nome),
        h(
          'div',
          { class: 'opcoes' },
          vals.map(([v, t]) =>
            et(
              t,
              async () => {
                ao(v);
                await guardaAjustes();
                folhaAjustes();
              },
              { class: 'fina', 'aria-pressed': String(v === atual) }
            )
          )
        )
      );
  const linha = (t, sub, ...b) =>
      h('div', { class: 'linha' }, h('div', {}, h('b', {}, t), sub ? h('small', {}, sub) : null), ...b),
    vol = h('input', { type: 'range', min: '0', max: '1', step: '.05', 'aria-label': 'Volume do som ambiente' });
  vol.value = a.vol;
  vol.addEventListener('input', () => {
    a.vol = +vol.value;
    V.som.vol = a.vol;
    if (V.som.pronto) V.som.volume(0.3);
  });
  vol.addEventListener('change', guardaAjustes);
  folha('Ajustes', [
    h('div', {}, h('h1', {}, 'ECHO'), h('p', {}, 'Um lugar para guardar o que você sente sem precisar explicar.')),
    PREVIA
      ? h('p', { class: 'erro' }, 'Isto é uma prévia. O que você guardar aqui pode sumir.')
      : !INSTALADO && IPHONE
        ? h(
            'div',
            { class: 'opcoes' },
            et('Colocar na Tela de Início', () => folhaInstala())
          )
        : null,
    h(
      'div',
      {},
      h('h2', {}, 'Volume do som ambiente'),
      vol,
      IPHONE ? h('p', { class: 'miudo' }, 'Com o iPhone no silencioso, o som ambiente fica mudo.') : null
    ),
    op(
      'Luz',
      [
        ['auto', 'Automática'],
        ['dia', 'Dia'],
        ['noite', 'Noite']
      ],
      a.luz || 'auto',
      v => {
        a.luz = v;
        aplicaLuz();
      }
    ),
    op(
      'Movimento',
      [
        [false, 'Normal'],
        [true, 'Mais quieto']
      ],
      !!a.quieto,
      v => {
        a.quieto = v;
        aplicaQuieto();
      }
    ),
    h(
      'div',
      {},
      h('h2', {}, 'Suas memórias'),
      linha(
        'Senha',
        V.cofre.temSenha ? 'As memórias só abrem com ela.' : 'Ainda não tem.',
        et(V.cofre.temSenha ? 'Trocar' : 'Criar', V.cofre.temSenha ? trocaSenha : () => folhaCriaSenha(folhaAjustes), {
          class: 'fina'
        }),
        V.cofre.temSenha && V.cofre.aberto
          ? et(
              'Trancar',
              () => {
                tranca();
                folhaAjustes();
                avisa('Trancado.');
              },
              { class: 'fina' }
            )
          : null
      ),
      linha(
        'Cópia de segurança',
        c
          ? 'Última: ' + quando(c.quando) + '.'
          : n
            ? 'Nenhuma ainda. Sem ela, perder o celular é perder tudo.'
            : 'Um arquivo cifrado, para guardar fora do celular.',
        et('Salvar', salvaCopia, { class: 'fina', disabled: !n }),
        et('Trazer', abreCopia, { class: 'fina' })
      ),
      linha(
        'Achar ligações',
        a.ia ? 'Uma IA pequena, dentro do aparelho, lê seus textos. Nada é enviado.' : 'Desligado. Nenhum texto é lido.',
        et(
          a.ia ? 'Desligar' : 'Ligar',
          async () => {
            a.ia = !a.ia;
            await guardaAjustes();
            folhaAjustes();
          },
          { class: 'fina' }
        )
      )
    ),
    h(
      'div',
      {},
      h('h2', {}, 'Mais'),
      linha(
        'Spotify',
        V.spotify.ligado ? 'Ligado.' : 'Puxa a música que está tocando.',
        et(V.spotify.ligado ? 'Ver' : 'Ligar', () => folhaSpotify(), { class: 'fina' })
      ),
      linha('Alguém', a.alguem ? a.alguem.nome : 'Uma pessoa a um toque.', et('Abrir', folhaAlguem, { class: 'fina' })),
      linha('Atmosferas', 'Trocar cores e ensinar o seu gesto.', et('Abrir', folhaAtmosferas, { class: 'fina' })),
      linha('Um ano de exemplo', 'Inventado, para ver a cortina cheia.', et('Ver', verExemplo, { class: 'fina' }))
    ),
    h(
      'div',
      {},
      h('h2', {}, 'O que sai do celular'),
      h(
        'p',
        { class: 'miudo' },
        'Só o nome da música, quando você procura uma, e o endereço da capa. Gestos, textos, fotos e áudios nunca saem, a não ser na cópia que você mesmo salva.'
      )
    ),
    h(
      'div',
      {},
      h('h2', {}, 'Créditos'),
      h(
        'p',
        { class: 'miudo' },
        'Ideia e direção: Pietro. Letra: Roboto Flex (OFL). Mapa de palavras: fastText da Explosion (CC0) e wordfreq (CC BY-SA 4.0). O ECHO não é acompanhamento profissional.'
      )
    ),
    n
      ? h(
          'div',
          {},
          h('h2', {}, 'Apagar'),
          et(
            'Apagar tudo deste celular',
            () =>
              folha('Apagar tudo', [
                h('h1', {}, 'Apagar tudo?'),
                h(
                  'p',
                  {},
                  conta(n, 'item some', 'itens somem') + ' deste celular, com a senha junto. Só volta se você tiver uma cópia.'
                ),
                h(
                  'div',
                  { class: 'pe' },
                  et(
                    'Apagar tudo',
                    async () => {
                      await V.cofre.apagaTudo();
                      E.regs = E.cols = null;
                      E.presa = null;
                      await guardaAjustes();
                      fechaFolha(true);
                      casa();
                      avisa('Apagado.');
                    },
                    { class: 'acao' }
                  ),
                  et('Não apagar', folhaAjustes)
                )
              ]),
            { class: 'fina' }
          )
        )
      : null,
    h(
      'div',
      { class: 'pe' },
      et('Fechar', () => fechaFolha(), { class: 'acao' })
    )
  ]);
}
