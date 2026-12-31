/* Guardar: o gesto já é o registro inteiro. Nome, texto, foto, voz e música são opcionais. */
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
  aoTrocar,
  IPHONE,
  INSTALADO,
  PREVIA,
  conta
} from './base.js';
import { V, moderado } from './nucleo.js';
import { id as novoId } from './cofre.js';
import { atualiza, casa, prendeEssa } from './app.js';
import { listaNomes, folhaInstala } from './ajustes.js';
import { busca, completa, trecho, capaBlob } from './musica.js';

let salvando = false;
export async function guardar() {
  if (salvando) return;
  if (E.exemplo) return avisa('Você está vendo o exemplo. Saia dele para guardar.');
  if (E.atm === 'neutro' && !E.gesto) return atualiza('Mexe primeiro. Depois você guarda.');
  if ((PREVIA || (IPHONE && !INSTALADO)) && !E.aj.instalaVisto)
    return folhaInstala(() => {
      E.aj.instalaVisto = true;
      V.cofre.poe('ajustes', E.aj);
      guardar();
    });
  salvando = true;
  const r = { id: novoId(), t: Date.now(), atm: E.atm, gesto: E.gesto || null, v: 1 };
  try {
    await V.cofre.guarda(r);
  } catch (e) {
    salvando = false;
    return avisa(
      e?.name === 'QuotaExceededError'
        ? 'O celular está sem espaço. Libere um pouco e tente de novo.'
        : 'Não consegui guardar. Tente de novo.'
    );
  }
  E.reg = r;
  if (E.regs) E.regs.push(r);
  const preso = E.presa?.nome === r.atm;
  /* a cor sai de todos os fios e fica só no de hoje */
  V.eco.para();
  V.fios.escrAlvo = 0;
  V.ano.ativo = false;
  V.ano.mostra(new Date(r.t).getFullYear(), E.regs && V.cofre.aberto && V.cofre.temSenha ? E.regs : [r], {
    banho: r.atm,
    dur: 1.0
  });
  V.som.vai('neutro');
  veste('neutro');
  $('#capa').style.opacity = 0;
  setTimeout(() => V.ano.ativo && V.ano.aproxima(V.ano.hoje), moderado() ? 0 : 1250);
  setTimeout(
    () => {
      $('#capa').style.opacity = '';
      salvando = false;
      juntar(r, { preso });
    },
    moderado() ? 300 : 2100
  );
}
const salva = r => {
  if (V.ano.ativo && V.ano.foco !== null) {
    V.ano.pinta();
    V.ano.tinge(false);
  }
  return V.cofre.guarda(r).catch(() => avisa('Não consegui guardar a mudança. Tente de novo.'));
};

/* ---------- a folha de juntar ---------- */
export function juntar(r, { preso = false, depois = null, titulo = 'Guardado.' } = {}) {
  const volta = () => juntar(r, { preso, depois, titulo: 'Quer juntar mais alguma coisa?' }),
    fim = async () => {
      fechaFolha(true);
      if (depois) return depois();
      await prendeEssa(preso ? r.atm : E.presa && E.presa.nome !== r.atm ? E.presa.nome : null);
      casa();
    };
  const b = (t, tem, ao) => et(t + (tem ? ': ' + tem : ''), ao, { 'aria-pressed': tem ? 'true' : undefined });
  const outra = E.presa && E.presa.nome !== r.atm ? E.presa.nome : null,
    bN = et(outra ? 'Voltar para ' + ATM[outra].titulo : 'Voltar ao neutro', () => marca(false)),
    bF = et('Ficar em ' + ATM[r.atm].titulo, () => marca(true)),
    marca = q => {
      preso = q;
      bN.setAttribute('aria-pressed', !q);
      bF.setAttribute('aria-pressed', q);
    };
  marca(preso);
  folha(
    'Juntar ao registro',
    [
      h('div', {}, h('h1', {}, titulo), titulo === 'Guardado.' ? h('p', {}, 'Quer juntar mais alguma coisa?') : null),
      h(
        'div',
        { class: 'cinco' },
        b('Nome', r.nome, () => nome(r, volta)),
        b('Texto', r.texto || r.contexto ? 'escrito' : '', () => texto(r, volta)),
        b('Foto', r.fotos?.length ? String(r.fotos.length) : '', () => foto(r, volta)),
        b('Voz', r.audio ? Math.round(r.audio.dur) + ' s' : '', () => voz(r, volta)),
        b('Música', r.musica ? r.musica.titulo : '', () => musica(r, volta))
      ),
      depois ? null : h('div', {}, h('h2', {}, 'Depois de fechar'), h('div', { class: 'opcoes' }, bN, bF)),
      h('div', { class: 'pe' }, et('Pronto', fim, { class: 'acao' }))
    ],
    { trava: true }
  );
}
const cabeca = (t, sub) => h('div', {}, h('h1', {}, t), sub ? h('p', {}, sub) : null);

function nome(r, volta) {
  /* uma palavra ou várias; quem escolhe dá o nome, a tela não precisa concordar */
  const i = h('input', {
      type: 'text',
      maxlength: '90',
      placeholder: 'Do seu jeito',
      autocomplete: 'off',
      enterkeyhint: 'done'
    }),
    S = new Set((r.nomes || []).filter(n => ATM[n]));
  i.value = r.nome || '';
  let meu = !!r.nome && !S.size;
  const junta = () => {
    const L = [...S].map((n, k) => (k ? ATM[n].titulo.toLowerCase() : ATM[n].titulo));
    return L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || '';
  };
  const ok = async () => {
    const v = i.value.trim();
    if (v) r.nome = v;
    else delete r.nome;
    if (S.size) r.nomes = [...S];
    else delete r.nomes;
    await salva(r);
    volta();
  };
  i.addEventListener('input', () => {
    meu = !!i.value.trim();
  });
  i.addEventListener('keydown', e => e.key === 'Enter' && ok());
  folha(
    'Dar um nome',
    [
      cabeca('Quer dar um nome?', 'Toca em uma palavra ou mais, ou escreve a sua. Não precisa combinar com a tela.'),
      h('label', {}, h('span', {}, 'Nome'), i),
      h('div', { class: 'pe' }, et('Guardar', ok, { class: 'acao' }), et('Voltar', volta)),
      listaNomes(
        (n, b) => {
          S.has(n) ? S.delete(n) : S.add(n);
          b.setAttribute('aria-pressed', S.has(n));
          if (!meu) i.value = junta();
        },
        true,
        S
      )
    ],
    { trava: true }
  );
}
function texto(r, volta) {
  const t = h('textarea', { rows: '6', placeholder: 'Uma palavra já serve.' }),
    c = h('input', { type: 'text', maxlength: '140', placeholder: 'Onde, com quem, o quê', autocomplete: 'off' });
  t.value = r.texto || '';
  c.value = r.contexto || '';
  const pega = () => {
    const a = t.value.trim(),
      b = c.value.trim();
    a ? (r.texto = a) : delete r.texto;
    b ? (r.contexto = b) : delete r.contexto;
    return salva(r);
  };
  E.salva = pega;
  folha(
    'Escrever',
    [
      cabeca('Escreve do seu jeito.'),
      h('label', {}, h('span', {}, 'Texto'), t),
      h('label', {}, h('span', {}, 'O que estava acontecendo? (opcional)'), c),
      h(
        'div',
        { class: 'pe' },
        et(
          'Guardar',
          async () => {
            await pega();
            volta();
          },
          { class: 'acao' }
        ),
        et('Voltar', volta)
      )
    ],
    { trava: true }
  );
  aoTrocar(() => {
    E.salva = null;
  });
}

/* ---------- foto ---------- */
export async function encolhe(arq, lado = 1600) {
  const u = URL.createObjectURL(arq);
  try {
    const im = new Image();
    im.src = u;
    await im.decode();
    const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k);
    c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(o => c.toBlob(o, 'image/jpeg', 0.87));
    return { blob: b, w: c.width, h: c.height };
  } finally {
    URL.revokeObjectURL(u);
  }
}
function foto(r, volta) {
  const grade = h('div', { class: 'fotos' }),
    arq = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true }),
    erro = h('p', { class: 'erro', role: 'alert', hidden: true });
  const desenha = async () => {
    const F = await Promise.all(
      (r.fotos || []).map(async f => {
        const b = await V.cofre.leArquivo(f);
        return h(
          'figure',
          {},
          h('img', { alt: 'Foto do registro', src: b ? URL.createObjectURL(b) : '' }),
          h(
            'button',
            {
              type: 'button',
              onclick: async () => {
                r.fotos = r.fotos.filter(x => x !== f);
                await V.cofre.tira('arquivos', f.id);
                await salva(r);
                desenha();
              }
            },
            'Tirar'
          )
        );
      })
    );
    grade.replaceChildren(...F);
    grade.hidden = !F.length;
  };
  arq.addEventListener('change', async () => {
    erro.hidden = true;
    const n = (r.fotos || []).length;
    let falhou = 0;
    for (const a of [...arq.files].slice(0, 6 - n)) {
      try {
        const { blob, w, h: alt } = await encolhe(a);
        (r.fotos ||= []).push(await V.cofre.guardaArquivo(blob, { w, h: alt }));
      } catch {
        falhou++;
      }
    }
    if (falhou) {
      erro.textContent = 'Não consegui abrir ' + conta(falhou, 'foto', 'fotos') + '. Tente JPG ou PNG.';
      erro.hidden = false;
    }
    if (arq.files.length > 6 - n) {
      erro.textContent = 'Cabem até seis fotos por registro.';
      erro.hidden = false;
    }
    arq.value = '';
    await salva(r);
    desenha();
  });
  folha(
    'Juntar foto',
    [
      cabeca('Quer juntar uma foto?', 'Ela vai aparecer nos fios quando você voltar aqui.'),
      grade,
      erro,
      arq,
      h(
        'div',
        { class: 'pe' },
        et('Escolher foto', () => arq.click(), { class: 'acao' }),
        et('Pronto', volta)
      )
    ],
    { trava: true }
  );
  desenha();
}

/* ---------- voz ---------- */
export function desenhaOnda(c, picos, q = 1, cor = 'currentColor') {
  const dp = Math.min(2, devicePixelRatio || 1),
    w = c.clientWidth,
    a = c.clientHeight;
  if (!w) return;
  if (c.width !== w * dp) {
    c.width = w * dp;
    c.height = a * dp;
  }
  const g = c.getContext('2d'),
    n = picos.length;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = getComputedStyle(c).color;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = i / n < q ? 1 : 0.32;
    const e = Math.max(2 * dp, picos[i] * c.height * 0.94),
      x = (i / n) * c.width;
    g.fillRect(x, (c.height - e) / 2, Math.max(dp, c.width / n - dp * 1.4), e);
  }
}
function voz(r, volta) {
  if (r.audio) return vozPronta(r, volta);
  const onda = h('canvas', { class: 'nivel', 'aria-hidden': 'true' }),
    tempo = h('p', {}, 'Até três minutos.'),
    erro = h('p', { class: 'erro', role: 'alert', hidden: true });
  let gr = null,
    fluxo = null,
    ini = 0,
    picos = [],
    vivo = null,
    ctx = null;
  const para = () => {
    clearInterval(vivo);
    fluxo?.getTracks().forEach(t => t.stop());
    ctx?.close?.();
    fluxo = null;
    V.som.sessao('ambient');
    V.som.abaixa(1);
  };
  const b = et(
    'Gravar',
    async () => {
      if (gr) {
        gr.stop();
        return;
      }
      erro.hidden = true;
      let ctxA;
      try {
        V.som.abaixa(0, 0.2);
        V.som.sessao('play-and-record');
        fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } });
      } catch (e) {
        para();
        erro.textContent =
          e?.name === 'NotAllowedError'
            ? PREVIA
              ? 'O microfone não abre nesta prévia. No endereço definitivo ele funciona.'
              : 'O microfone está bloqueado. Libere nos ajustes do navegador e tente de novo.'
            : 'Não encontrei um microfone.';
        erro.hidden = false;
        return;
      }
      const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t));
      if (!window.MediaRecorder) {
        para();
        erro.textContent = 'Este navegador não grava áudio.';
        erro.hidden = false;
        return;
      }
      ctxA = ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctxA.createAnalyser();
      an.fftSize = 1024;
      ctxA.createMediaStreamSource(fluxo).connect(an);
      const bf = new Float32Array(1024),
        pedacos = [];
      picos = [];
      ini = performance.now();
      gr = new MediaRecorder(fluxo, tipo ? { mimeType: tipo, audioBitsPerSecond: 64000 } : {});
      gr.ondataavailable = e => e.data.size && pedacos.push(e.data);
      gr.onstop = async () => {
        const dur = (performance.now() - ini) / 1000,
          bl = new Blob(pedacos, { type: (gr.mimeType || tipo || 'audio/mp4').split(';')[0] });
        gr = null;
        para();
        if (dur < 0.4 || !bl.size) {
          muda(b, 'Gravar');
          tempo.textContent = 'Muito curto. Tente de novo.';
          return;
        }
        const m = Math.max(0.02, ...picos),
          P = Array.from(
            { length: 64 },
            (_, i) =>
              +Math.min(
                1,
                Math.max(
                  ...picos.slice(
                    Math.floor((i / 64) * picos.length),
                    Math.max(Math.floor((i / 64) * picos.length) + 1, Math.floor(((i + 1) / 64) * picos.length))
                  ),
                  0
                ) / m
              ).toFixed(2)
          );
        r.audio = await V.cofre.guardaArquivo(bl, { dur: +dur.toFixed(1), picos: P });
        await salva(r);
        vozPronta(r, volta);
      };
      gr.start(500);
      muda(b, 'Parar');
      corta(b.parentNode);
      vivo = setInterval(() => {
        an.getFloatTimeDomainData(bf);
        let s = 0;
        for (const x of bf) s += x * x;
        picos.push(Math.min(1, Math.sqrt(s / bf.length) * 3.2));
        desenhaOnda(onda, picos.slice(-90));
        const q = (performance.now() - ini) / 1000;
        tempo.textContent = 'Gravando: ' + Math.floor(q / 60) + ':' + String(Math.floor(q % 60)).padStart(2, '0');
        if (q >= 180) gr?.stop();
      }, 60);
    },
    { class: 'acao' }
  );
  folha(
    'Gravar a voz',
    [
      cabeca('Fala.', 'Ninguém mais vai ouvir.'),
      onda,
      tempo,
      erro,
      h(
        'div',
        { class: 'pe' },
        b,
        et('Voltar', () => {
          if (gr) {
            gr.onstop = null;
            gr.stop();
            gr = null;
          }
          para();
          volta();
        })
      )
    ],
    { trava: true }
  );
  aoTrocar(() => {
    if (gr) {
      gr.onstop = null;
      try {
        gr.stop();
      } catch {}
      gr = null;
      para();
    }
  });
}
function vozPronta(r, volta) {
  folha(
    'Voz gravada',
    [
      cabeca('Gravado.'),
      tocador(r.audio),
      h(
        'div',
        { class: 'pe' },
        et('Pronto', volta, { class: 'acao' }),
        et('Gravar de novo', async () => {
          await V.cofre.tira('arquivos', r.audio.id);
          delete r.audio;
          await salva(r);
          voz(r, volta);
        }),
        et('Apagar', async () => {
          await V.cofre.tira('arquivos', r.audio.id);
          delete r.audio;
          await salva(r);
          volta();
        })
      )
    ],
    { trava: true }
  );
}
/* um som de cada vez, por cima do ambiente mais baixo */
let tocando = null;
export function toca(url, { fim, anda, vol = 1 } = {}) {
  silencia();
  V.som.sessao('playback');
  V.som.abaixa(0.12);
  const a = new Audio(url);
  a.volume = vol;
  tocando = { a, fim };
  a.addEventListener('ended', () => silencia());
  a.addEventListener('timeupdate', () => anda?.(a.currentTime, a.duration));
  return a
    .play()
    .then(() => a)
    .catch(e => {
      silencia();
      throw e;
    });
}
export function silencia() {
  if (!tocando) return;
  const t = tocando;
  tocando = null;
  t.a.pause();
  V.som.sessao('ambient');
  V.som.abaixa(1, 1.6);
  t.fim?.();
}
export function tocador(au) {
  const c = h('canvas', { 'aria-hidden': 'true' });
  let url = null,
    liga = false;
  const b = et('Ouvir', async () => {
    if (liga) return silencia();
    if (!url) {
      const bl = await V.cofre.leArquivo(au);
      if (!bl) return avisa('Não achei esse áudio.');
      url = URL.createObjectURL(bl);
    }
    liga = true;
    muda(b, 'Parar');
    toca(url, {
      fim: () => {
        liga = false;
        muda(b, 'Ouvir');
        desenhaOnda(c, au.picos || [], 1);
      },
      anda: t => desenhaOnda(c, au.picos || [], t / au.dur)
    }).catch(() => avisa('Este navegador não conseguiu tocar o áudio.'));
  });
  requestAnimationFrame(() => desenhaOnda(c, au.picos || [], 1));
  return h(
    'div',
    { class: 'toca' },
    b,
    c,
    h('span', {}, Math.floor(au.dur / 60) + ':' + String(Math.round(au.dur % 60)).padStart(2, '0'))
  );
}

/* ---------- música ---------- */
function musica(r, volta) {
  const i = h('input', {
      type: 'search',
      placeholder: 'Nome da música ou artista',
      autocomplete: 'off',
      enterkeyhint: 'search'
    }),
    L = h('div', { class: 'achados' }),
    est = h('p', { role: 'status' });
  let vez = 0,
    esp;
  const escolhe = async m => {
    est.textContent = 'Guardando a capa.';
    await completa(m);
    const x = { ...m };
    delete x.tocando;
    if (m.capa) {
      const b = await capaBlob(m.capa);
      if (b) x.arte = await V.cofre.guardaArquivo(b);
    }
    if (r.musica?.arte) await V.cofre.tira('arquivos', r.musica.arte.id);
    r.musica = x;
    await salva(r);
    volta();
  };
  const item = (m, sub) =>
    h(
      'button',
      { type: 'button', onclick: () => escolhe(m) },
      m.capa ? h('img', { src: m.capa, alt: '', loading: 'lazy' }) : h('span', { class: 'semcapa' }),
      h('span', {}, h('b', {}, m.titulo), h('small', {}, sub || m.artista))
    );
  const procura = async () => {
    const q = i.value.trim(),
      k = ++vez;
    if (q.length < 2) return;
    est.textContent = 'Procurando.';
    try {
      const R = await busca(q, V.spotify);
      if (k !== vez) return;
      L.replaceChildren(...R.map(m => item(m)));
      est.textContent = R.length ? '' : 'Não achei. Tente só o nome da música.';
    } catch {
      if (k === vez)
        est.textContent = PREVIA
          ? 'A busca não funciona nesta prévia. No endereço definitivo ela funciona.'
          : navigator.onLine === false
            ? 'Sem internet. Dá para escrever o nome e guardar assim mesmo.'
            : 'A busca não respondeu. Tente de novo.';
    }
  };
  i.addEventListener('input', () => {
    clearTimeout(esp);
    esp = setTimeout(procura, 480);
  });
  i.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      clearTimeout(esp);
      procura();
    }
  });
  const agora = h('div', { class: 'achados', hidden: true });
  if (V.spotify.ligado)
    (async () => {
      try {
        const a = await V.spotify.agora(),
          u = a ? [] : (await V.spotify.ultimas()).slice(0, 3);
        if (a || u.length) {
          agora.replaceChildren(
            h(
              'h2',
              {},
              a ? (a.tocando ? 'Tocando agora no seu Spotify' : 'Parada no seu Spotify') : 'As últimas que você ouviu'
            ),
            ...(a ? [item(a)] : u.map(m => item(m)))
          );
          agora.hidden = false;
        }
      } catch {}
    })();
  folha(
    'Juntar música',
    [
      cabeca('Que música é essa?'),
      agora,
      h('label', {}, h('span', {}, 'Procurar'), i),
      est,
      L,
      h(
        'div',
        { class: 'pe' },
        et('Guardar só o que escrevi', () => {
          const v = i.value.trim();
          if (!v) return i.focus();
          const [a, b] = v.split(/\s+-\s+/);
          r.musica = { titulo: a, artista: b || '', album: '', capa: '', trecho: '', de: 'mao' };
          salva(r).then(volta);
        }),
        r.musica
          ? et('Tirar', async () => {
              if (r.musica.arte) await V.cofre.tira('arquivos', r.musica.arte.id);
              delete r.musica;
              await salva(r);
              volta();
            })
          : null,
        et('Voltar', volta)
      )
    ],
    { trava: true }
  );
}
export { trecho };
