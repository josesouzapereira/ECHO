/* Música: achar pelo nome, ouvir um trecho, e o Spotify da pessoa quando ela conecta.
   A única coisa que sai do aparelho é o nome que foi procurado. */

/* ---------- busca aberta, sem conta ---------- */
async function apple(q) {
  const r = await fetch(
    'https://itunes.apple.com/search?media=music&entity=song&country=BR&limit=12&term=' + encodeURIComponent(q),
    { signal: AbortSignal.timeout?.(7000) }
  );
  if (!r.ok) throw new Error('apple ' + r.status);
  return (await r.json()).results
    .filter(x => x.trackName)
    .map(x => ({
      titulo: x.trackName,
      artista: x.artistName,
      album: x.collectionName || '',
      ano: (x.releaseDate || '').slice(0, 4),
      capa: (x.artworkUrl100 || '').replace('100x100', '400x400'),
      trecho: x.previewUrl || '',
      de: 'apple'
    }));
}
/* o Deezer só responde rodando um script dele: por isso ele roda numa página à parte, sem acesso ao cofre */
function deezer(q) {
  return new Promise((ok, no) => {
    const f = document.createElement('iframe'),
      k = 'd' + Math.random().toString(36).slice(2);
    f.sandbox = 'allow-scripts';
    f.hidden = true;
    f.src = 'busca.html#' + encodeURIComponent(JSON.stringify({ q, k }));
    const fim = e => {
        clearTimeout(t);
        removeEventListener('message', ouve);
        f.remove();
        e ? no(e) : 0;
      },
      t = setTimeout(() => fim(new Error('deezer demorou')), 9000);
    const ouve = m => {
      if (m.source !== f.contentWindow || !m.data || m.data.k !== k) return;
      fim();
      Array.isArray(m.data.r) ? ok(m.data.r) : no(new Error('deezer'));
    };
    addEventListener('message', ouve);
    document.body.append(f);
  }).then(r =>
    r
      .map(x => ({
        titulo: String(x.titulo || ''),
        artista: String(x.artista || ''),
        album: String(x.album || ''),
        ano: '',
        capa: /^https:\/\//.test(x.capa) ? x.capa : '',
        trecho: /^https:\/\//.test(x.trecho) ? x.trecho : '',
        dz: +x.id || 0,
        de: 'deezer'
      }))
      .filter(x => x.titulo)
  );
}
export async function busca(q, spotify) {
  q = q.trim();
  if (!q) return [];
  if (spotify && spotify.ligado) {
    try {
      const r = await spotify.busca(q);
      if (r.length) return r;
    } catch {}
  }
  try {
    const r = await apple(q);
    if (r.length) return r;
  } catch {}
  return deezer(q);
}
/* trecho e capa para uma música que veio do Spotify, que não dá trecho */
export async function completa(m) {
  if (m.trecho) return m;
  try {
    const r = await busca(m.titulo + ' ' + m.artista),
      s = x =>
        x
          .toLowerCase()
          .normalize('NFD')
          .replace(/[^a-z0-9]/g, '');
    const a = r.find(x => s(x.artista).includes(s(m.artista).slice(0, 8)) || s(m.artista).includes(s(x.artista).slice(0, 8)));
    if (a) {
      m.trecho = a.trecho;
      m.capa ||= a.capa;
      m.dz = a.dz;
    }
  } catch {}
  return m;
}
/* o endereço do trecho do Deezer vence; pega outro na hora de ouvir */
export async function trecho(m) {
  if (m.trecho && m.de !== 'deezer' && !m.dz) return m.trecho;
  const r = await busca(m.titulo + ' ' + m.artista).catch(() => []);
  const a = r.find(x => x.titulo.toLowerCase() === m.titulo.toLowerCase()) || r[0];
  return a?.trecho || m.trecho || '';
}
export async function capaBlob(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout?.(8000) });
    if (!r.ok) return null;
    const b = await r.blob();
    return b.type.startsWith('image/') ? b : null;
  } catch {
    return null;
  }
}
export const linkSpotify = m =>
  m.sp
    ? 'https://open.spotify.com/track/' + encodeURIComponent(m.sp)
    : 'https://open.spotify.com/search/' + encodeURIComponent(m.titulo + ' ' + m.artista);

/* ---------- Spotify da pessoa ---------- */
const ESCOPO = 'user-read-currently-playing user-read-playback-state user-read-recently-played user-modify-playback-state';
const url64 = u =>
  btoa(String.fromCharCode(...new Uint8Array(u)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const faixa = t =>
  t && t.name
    ? {
        titulo: t.name,
        artista: (t.artists || []).map(a => a.name).join(', '),
        album: t.album?.name || '',
        ano: (t.album?.release_date || '').slice(0, 4),
        capa: (t.album?.images || []).find(i => i.width <= 640)?.url || t.album?.images?.[0]?.url || '',
        trecho: '',
        sp: t.id || '',
        uri: t.uri || '',
        de: 'spotify'
      }
    : null;

export class Spotify {
  constructor(guarda) {
    this.g = guarda;
    this.s = null;
  } // guarda: { le(k), poe(k, v) }
  async abre() {
    this.s = (await this.g.le('spotify')) || {};
    return this;
  }
  get ligado() {
    return !!(this.s && this.s.volta);
  }
  get volta() {
    return location.origin + location.pathname.replace(/index\.html$/, '');
  }
  async salva() {
    await this.g.poe('spotify', this.s);
  }
  async conecta(cliente) {
    const v = url64(crypto.getRandomValues(new Uint8Array(48))),
      e = url64(crypto.getRandomValues(new Uint8Array(12)));
    this.s = { cliente: cliente.trim(), v, e };
    await this.salva();
    const d = url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    location.assign(
      'https://accounts.spotify.com/authorize?' +
        new URLSearchParams({
          client_id: this.s.cliente,
          response_type: 'code',
          redirect_uri: this.volta,
          code_challenge_method: 'S256',
          code_challenge: d,
          state: e,
          scope: ESCOPO
        })
    );
  }
  /* quando o Spotify devolve a pessoa para cá; também aceita o endereço colado à mão */
  async recebe(endereco = location.href) {
    const u = new URL(endereco),
      c = u.searchParams.get('code'),
      er = u.searchParams.get('error');
    if (!c && !er) return null;
    if (endereco === location.href) history.replaceState(null, '', this.volta);
    if (er) return { erro: er };
    if (!this.s?.v || u.searchParams.get('state') !== this.s.e) return { erro: 'o pedido não saiu daqui' };
    return this.troca({
      grant_type: 'authorization_code',
      code: c,
      redirect_uri: this.volta,
      client_id: this.s.cliente,
      code_verifier: this.s.v
    });
  }
  async troca(p) {
    const r = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(p)
      }),
      j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (p.grant_type === 'refresh_token' && r.status === 400) {
        this.s = { cliente: this.s.cliente };
        await this.salva();
      }
      return { erro: j.error_description || j.error || 'erro ' + r.status };
    }
    this.s = {
      cliente: this.s.cliente,
      chave: j.access_token,
      volta: j.refresh_token || this.s.volta,
      ate: Date.now() + (j.expires_in - 60) * 1000
    };
    await this.salva();
    return { ok: true };
  }
  async pede(caminho, op = {}) {
    if (!this.ligado) throw new Error('desligado');
    if (Date.now() > (this.s.ate || 0)) {
      const t = await this.troca({ grant_type: 'refresh_token', refresh_token: this.s.volta, client_id: this.s.cliente });
      if (t.erro) throw new Error(t.erro);
    }
    const r = await fetch('https://api.spotify.com/v1/' + caminho, {
      ...op,
      headers: { Authorization: 'Bearer ' + this.s.chave, ...(op.body ? { 'Content-Type': 'application/json' } : {}) }
    });
    if (r.status === 204) return null;
    if (!r.ok) throw new Error('spotify ' + r.status);
    return r.json().catch(() => null);
  }
  async agora() {
    const j = await this.pede('me/player/currently-playing');
    return j && j.item && j.currently_playing_type !== 'episode' ? { ...faixa(j.item), tocando: !!j.is_playing } : null;
  }
  async ultimas() {
    const j = await this.pede('me/player/recently-played?limit=12'),
      v = new Set();
    return (j?.items || []).map(x => faixa(x.track)).filter(x => x && !v.has(x.sp) && v.add(x.sp));
  }
  async busca(q) {
    const j = await this.pede('search?type=track&limit=10&q=' + encodeURIComponent(q));
    return (j?.tracks?.items || []).map(faixa).filter(Boolean);
  }
  async toca(m) {
    await this.pede('me/player/play', { method: 'PUT', body: JSON.stringify({ uris: [m.uri || 'spotify:track:' + m.sp] }) });
  }
  async desliga() {
    this.s = { cliente: this.s?.cliente };
    await this.salva();
  }
}
