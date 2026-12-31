/* Colocar: texto, foto, música, áudio e o que se sente. A barra de baixo serve para isto. */
import { $, h, ic, bt, so, folha, volta, fechaFolha, topo, avisa, hoje, fechado, PREVIA, espera, calmo } from './base.js';
import { visiveis, papelDe, relevo, sent } from './papel.js';
import { D, guarda, guardaArquivo, tira } from './dados.js';
import { busca, completa, capaBlob } from './musica.js';
import { capa, onda, sessao, silencia, tocador } from './pecas.js';
import { abreVista } from './vistas.js';
import { spotify } from './conta.js';

/* para onde vai: um dia ou uma página */
export const noDia = dia => ({
  dia,
  poe: c => guarda({ ...c, dia, t: Date.now(), ...(fechado(dia) ? { depois: true } : {}) })
});
export const destino = () => topo()?.dest || noDia(hoje());

const falhou = e =>
  avisa(
    e?.name === 'QuotaExceededError'
      ? 'O celular está sem espaço. Libere um pouco e tente de novo.'
      : 'Não consegui guardar. Tente de novo.',
    { ms: 5000 }
  );

/* ---------- foto ---------- */
async function quadro(im, lado, q) {
  const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)),
    c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(im.naturalWidth * k));
  c.height = Math.max(1, Math.round(im.naturalHeight * k));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return { blob: await new Promise(o => c.toBlob(o, 'image/jpeg', q)), w: c.width, h: c.height, c };
}
export async function preparaFoto(arq) {
  const u = URL.createObjectURL(arq);
  try {
    const im = new Image();
    im.src = u;
    await im.decode();
    const g = await quadro(im, 1600, 0.86),
      p = await quadro(im, 520, 0.8),
      m = document.createElement('canvas');
    m.width = m.height = 8;
    const x = m.getContext('2d');
    x.drawImage(p.c, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data,
      s = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k] / 64;
    return {
      tipo: 'foto',
      foto: await guardaArquivo(g.blob, { w: g.w, h: g.h }),
      mini: await guardaArquivo(p.blob, { w: p.w, h: p.h }),
      cor: '#' + s.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')
    };
  } finally {
    URL.revokeObjectURL(u);
  }
}
let campo = null,
  paraOnde = null;
export function porFoto(dest = destino()) {
  if (!campo) {
    campo = h('input', {
      type: 'file',
      accept: 'image/*',
      multiple: true,
      hidden: true,
      id: 'campofoto',
      'aria-label': 'Escolher foto'
    });
    campo.addEventListener('change', async () => {
      const L = [...campo.files],
        d = paraOnde;
      campo.value = '';
      if (!L.length) return;
      if (L.length > 1 || L[0].size > 3e6) avisa(L.length > 1 ? 'Guardando as fotos.' : 'Guardando a foto.', { ms: 12000 });
      let ruim = 0;
      for (const a of L)
        try {
          const c = await preparaFoto(a);
          await d.poe(c);
        } catch (e) {
          if (e?.name === 'QuotaExceededError') return falhou(e);
          ruim++;
        }
      if (ruim)
        avisa(ruim === L.length ? 'Não consegui abrir. Tente JPG ou PNG.' : 'Uma parte não abriu. Tente JPG ou PNG.', {
          ms: 5000
        });
      else d.pronto ? d.pronto() : avisa(L.length > 1 ? 'Guardadas.' : 'Guardada.', { ms: 1600 });
    });
    document.body.append(campo);
  }
  paraOnde = dest;
  campo.click();
}

/* ---------- música ---------- */
/* guarda na hora; a capa e o trecho chegam depois, sem segurar a pessoa */
export async function enriquece(o, dest) {
  const m = o.musica,
    antes = m.capa + m.trecho;
  await completa(m).catch(() => {});
  if (m.capa && !m.arte) {
    const b = await capaBlob(m.capa);
    if (b) m.arte = await guardaArquivo(b);
  }
  if (!m.arte && m.capa + m.trecho === antes) return;
  if (dest.regrava) dest.regrava();
  else if (D.itens.includes(o)) guarda(o).catch(() => {});
}
export function porMusica(dest = destino()) {
  const i = h('input', {
      type: 'search',
      placeholder: 'Nome da música ou artista',
      autocomplete: 'off',
      enterkeyhint: 'search',
      'aria-label': 'Procurar música'
    }),
    L = h('div', { class: 'achados' }),
    est = h('p', { class: 'estado', role: 'status' }),
    agora = h('div', { class: 'achados' });
  let vez = 0,
    esp,
    foi = false;
  const escolhe = async m => {
    if (foi) return;
    foi = true;
    try {
      const x = { ...m };
      delete x.tocando;
      const o = await dest.poe({ tipo: 'musica', musica: x });
      fechaFolha(dest.pronto);
      enriquece(o, dest);
    } catch (e) {
      foi = false;
      falhou(e);
    }
  };
  const item = m =>
      h(
        'button',
        { type: 'button', class: 'achado', onclick: () => escolhe(m) },
        h('span', { class: 'capa' }, capa(m)),
        h('span', { class: 'diz' }, h('b', {}, m.titulo), h('span', {}, m.artista))
      ),
    amao = h(
      'button',
      {
        type: 'button',
        class: 'linha',
        hidden: true,
        onclick: () => {
          const [a, b] = i.value.trim().split(/\s+[-–]\s+/);
          escolhe({ titulo: a, artista: b || '', album: '', capa: '', trecho: '', de: 'mao' });
        }
      },
      ic('mais'),
      h('span', {}, '')
    );
  const procura = async () => {
    const q = i.value.trim(),
      k = ++vez;
    if (q.length < 2) return;
    est.textContent = 'Procurando.';
    try {
      const R = await busca(q, spotify);
      if (k !== vez) return;
      L.replaceChildren(...R.map(item));
      est.textContent = R.length ? '' : 'Não achei. Dá para guardar só o nome.';
    } catch {
      if (k === vez)
        est.textContent = PREVIA
          ? 'Nesta prévia a busca não funciona. Dá para guardar só o nome.'
          : navigator.onLine === false
            ? 'Sem internet. Dá para guardar só o nome.'
            : 'A busca não respondeu. Dá para guardar só o nome.';
    }
  };
  i.addEventListener('input', () => {
    const q = i.value.trim();
    amao.hidden = q.length < 2;
    amao.lastChild.textContent = 'Guardar só “' + q + '”';
    if (q.length < 2) L.replaceChildren();
    clearTimeout(esp);
    esp = setTimeout(procura, 450);
  });
  i.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      clearTimeout(esp);
      procura();
    }
  });
  if (spotify.ligado)
    (async () => {
      try {
        const a = await spotify.agora(),
          u = a ? [] : (await spotify.ultimas()).slice(0, 4);
        if (a || u.length)
          agora.append(
            h('h3', {}, a ? (a.tocando ? 'Tocando agora' : 'Parada no Spotify') : 'As últimas que você ouviu'),
            ...(a ? [a] : u).map(item)
          );
      } catch {}
    })();
  folha('Música', [h('h2', {}, 'Que música é?'), agora, i, est, L, amao]);
  i.focus();
}

/* ---------- áudio ---------- */
export function porAudio(dest = destino()) {
  const cx = h('div', { class: 'grava' }, onda(Array(60).fill(0.02), 300, 90)),
    tempo = h('p', { class: 'estado', role: 'status' }, 'Até cinco minutos.');
  let gr = null,
    fluxo = null,
    ctx = null,
    vivo = null,
    ini = 0,
    picos = [];
  const para = () => {
      clearInterval(vivo);
      fluxo?.getTracks().forEach(t => t.stop());
      ctx?.close?.().catch?.(() => {});
      fluxo = ctx = null;
    },
    larga = () => {
      if (gr) {
        gr.onstop = null;
        try {
          gr.stop();
        } catch {}
        gr = null;
      }
      para();
      silencia();
    };
  const b = bt(
    'Gravar',
    async () => {
      if (gr) return gr.stop();
      silencia();
      sessao('play-and-record');
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } });
        if (!window.MediaRecorder) throw new Error('sem gravador');
      } catch (e) {
        para();
        tempo.textContent = PREVIA
          ? 'O microfone não abre nesta prévia. No endereço definitivo ele funciona.'
          : e?.name === 'NotAllowedError'
            ? 'O microfone está bloqueado. Libere nos ajustes do celular e tente de novo.'
            : 'Não consegui usar o microfone.';
        return;
      }
      const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t)),
        an = ctx.createAnalyser(),
        bf = new Float32Array(1024),
        ped = [];
      an.fftSize = 1024;
      ctx.createMediaStreamSource(fluxo).connect(an);
      ctx.resume?.();
      picos = [];
      ini = performance.now();
      gr = new MediaRecorder(fluxo, tipo ? { mimeType: tipo, audioBitsPerSecond: 64000 } : {});
      gr.ondataavailable = e => e.data.size && ped.push(e.data);
      gr.onstop = async () => {
        const dur = (performance.now() - ini) / 1000,
          bl = new Blob(ped, { type: (gr.mimeType || tipo || 'audio/mp4').split(';')[0] });
        gr = null;
        para();
        if (dur < 0.5 || !bl.size) {
          b.lastChild.textContent = 'Gravar';
          tempo.textContent = 'Muito curto. Tente de novo.';
          return;
        }
        const m = Math.max(0.02, ...picos),
          n = picos.length,
          P = Array.from({ length: 60 }, (_, i) => {
            const a = Math.floor((i / 60) * n);
            return +Math.min(1, Math.max(0, ...picos.slice(a, Math.max(a + 1, Math.floor(((i + 1) / 60) * n)))) / m).toFixed(2);
          });
        pronto(bl, +dur.toFixed(1), P);
      };
      gr.start(500);
      b.lastChild.textContent = 'Parar';
      vivo = setInterval(() => {
        an.getFloatTimeDomainData(bf);
        let s = 0;
        for (const x of bf) s += x * x;
        picos.push(Math.min(1, Math.sqrt(s / bf.length) * 3.2));
        const u = picos.slice(-60);
        cx.replaceChildren(onda([...Array(60 - u.length).fill(0.02), ...u], 300, 90));
        const q = (performance.now() - ini) / 1000;
        tempo.textContent = Math.floor(q / 60) + ':' + String(Math.floor(q % 60)).padStart(2, '0');
        if (q >= 300) gr?.stop();
      }, 70);
    },
    { class: 'forte' }
  );
  const pronto = (bl, dur, picos) => {
    const u = URL.createObjectURL(bl);
    folha('Áudio gravado', [
      h('h2', {}, 'Fica assim?'),
      tocador({ url: u, dur, picos }),
      h(
        'div',
        { class: 'pe' },
        bt(
          'Guardar',
          async () => {
            silencia();
            try {
              await dest.poe({ tipo: 'audio', audio: await guardaArquivo(bl, { dur, picos }) });
              fechaFolha(dest.pronto);
            } catch (e) {
              falhou(e);
            }
          },
          { class: 'forte' }
        ),
        bt('Gravar de novo', () => porAudio(dest))
      )
    ]);
  };
  folha('Áudio', [h('h2', {}, 'Fala.'), cx, tempo, h('div', { class: 'pe' }, b)], { aoSair: larga });
}

/* ---------- sentimento: o mostruário de papéis ---------- */
export const sentiu = o => avisa(sent(o.sinto).nome + '.', { acao: ['Desfazer', () => tira(o)] });
export function porSinto(dest = destino(), { de = null } = {}) {
  let foi = false;
  const escolhe = async (id, el) => {
    if (foi) return;
    foi = true;
    const r = el.getBoundingClientRect(),
      o = await dest.poe({ tipo: 'sinto', sinto: id });
    setTimeout(() => sentiu(o), calmo() ? 0 : 1900);
    mostraPapel(id, r, () => {
      const t = topo();
      if (t) t.seco = true;
      volta(dest.pronto);
    });
  };
  abreVista({
    classe: 'mostruario',
    rotulo: 'O que você sente',
    de,
    aba: null,
    monta: el =>
      el.replaceChildren(
        h(
          'div',
          { class: 'rola' },
          h(
            'header',
            { class: 'topo' },
            h('h1', {}, 'O que você sente?'),
            so('fecha', 'Fechar', () => volta())
          ),
          h(
            'div',
            { class: 'papeis' },
            visiveis().map(s =>
              h(
                'button',
                { type: 'button', style: papelDe(s.id), onclick: e => escolhe(s.id, e.currentTarget) },
                h('span', {}, s.nome),
                relevo(s.id, { faixa: true })
              )
            )
          ),
          h(
            'div',
            { class: 'rodape' },
            h(
              'button',
              {
                type: 'button',
                class: 'fio',
                onclick: () => import('./ajustes.js').then(m => m.novoSentimento(s => escolhe(s, el)))
              },
              'Outra palavra'
            ),
            h(
              'button',
              { type: 'button', class: 'fio', onclick: () => import('./ajustes.js').then(m => m.folhaAlguem()) },
              'Falar com alguém'
            )
          )
        )
      )
  });
}
/* o papel escolhido abre inteiro, dá tempo de ver, e dobra de volta no lugar de hoje */
async function mostraPapel(id, r, troca) {
  if (calmo()) return troca();
  const s = sent(id),
    H = innerHeight,
    el = h(
      'div',
      { class: 'inteiro', style: papelDe(id), 'aria-hidden': 'true' },
      h('b', {}, s.nome),
      h('small', {}, s.frase),
      relevo(id)
    ),
    corta = q =>
      `inset(${Math.max(0, q.top)}px ${Math.max(0, innerWidth - q.right)}px ${Math.max(0, H - q.bottom)}px ${Math.max(0, q.left)}px)`;
  document.body.append(el);
  await el
    .animate([{ clipPath: corta(r) }, { clipPath: 'inset(0px 0px 0px 0px)' }], {
      duration: 360,
      easing: 'cubic-bezier(.2,.7,.2,1)',
      fill: 'both'
    })
    .finished.catch(() => {});
  troca();
  await Promise.race([espera(760), new Promise(o => el.addEventListener('pointerdown', o, { once: true }))]);
  const alvo = topo()?.el?.querySelector('header.capa') || (topo() ? null : $('#painel .t-hoje')),
    q = alvo?.getBoundingClientRect();
  await (
    q && q.bottom > 80
      ? el.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: corta(q) }], {
          duration: 420,
          easing: 'cubic-bezier(.6,0,.2,1)',
          fill: 'both'
        })
      : el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'both' })
  ).finished.catch(() => {});
  await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).finished.catch(() => {});
  el.remove();
}

/* ---------- a barra ---------- */
export function desenhaBarra(aoTexto) {
  const t = topo(),
    v = t?.folha ? null : t,
    b = $('#aba'),
    some = v && v.aba === null;
  b.classList.toggle('some', !!some);
  if (some) return;
  const B = (n, r, f) => h('button', { type: 'button', onclick: f }, ic(n, 26), h('span', {}, r));
  b.replaceChildren(
    ...[
      B('texto', 'Texto', () => (v?.aoTexto ? v.aoTexto() : aoTexto())),
      v?.aoLista ? B('lista', 'Lista', () => v.aoLista()) : null,
      B('foto', 'Foto', () => porFoto()),
      B('musica', 'Música', () => porMusica()),
      B('audio', 'Áudio', () => porAudio()),
      v?.aoLista ? null : B('sinto', 'Sinto', e => porSinto(destino(), { de: e.currentTarget }))
    ].filter(Boolean)
  );
}
