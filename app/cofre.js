/* O cofre: tudo fica neste aparelho.
   Guardar não pede senha: cada registro é cifrado com a chave pública.
   Ler pede: a chave que abre fica trancada pela senha. Sem ela, nem o próprio ECHO lê. */

const S = crypto.subtle,
  enc = new TextEncoder(),
  dec = new TextDecoder(),
  VOLTAS = 420000;
const EC = { name: 'ECDH', namedCurve: 'P-256' };
export const id = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
const acaso = n => crypto.getRandomValues(new Uint8Array(n));
export const b64 = u => {
  u = new Uint8Array(u);
  let r = '';
  for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(r);
};
export const de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

/* ---------- banco ---------- */
function abreBanco(nome) {
  return new Promise((ok, no) => {
    const r = indexedDB.open(nome, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('meta');
      d.createObjectStore('itens', { keyPath: 'id' });
      d.createObjectStore('arquivos', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error('bloqueado'));
  });
}
const pede = r =>
  new Promise((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });

export class Cofre {
  constructor(nome = 'echo') {
    this.nome = nome;
    this.priv = null;
    this.memoria = null;
  }
  async abre() {
    try {
      this.db = await abreBanco(this.nome);
      await this.poe('teste', 1);
    } catch (e) {
      this.db = null;
      this.memoria = { meta: new Map(), itens: new Map(), arquivos: new Map() };
    } // sem banco: vale só enquanto a página estiver aberta
    this.chave = await this.le('chave');
    if (!this.chave) await this.novaChave();
    this.pub = await S.importKey('raw', this.chave.pub, EC, false, []);
    if (this.chave.priv) this.priv = await S.importKey('pkcs8', this.chave.priv, EC, false, ['deriveBits']);
    return this;
  }
  get temSenha() {
    return !!this.chave.cofre;
  }
  get aberto() {
    return !!this.priv;
  }
  get provisorio() {
    return !this.db;
  }

  loja(n, modo = 'readonly') {
    return this.db.transaction(n, modo).objectStore(n);
  }
  async le(k) {
    return this.db ? pede(this.loja('meta').get(k)) : this.memoria.meta.get(k);
  }
  async poe(k, v) {
    return this.db ? pede(this.loja('meta', 'readwrite').put(v, k)) : void this.memoria.meta.set(k, v);
  }
  async tudo(n) {
    return this.db ? pede(this.loja(n).getAll()) : [...this.memoria[n].values()];
  }
  async um(n, i) {
    return this.db ? pede(this.loja(n).get(i)) : this.memoria[n].get(i);
  }
  async bota(n, o) {
    return this.db ? pede(this.loja(n, 'readwrite').put(o)) : void this.memoria[n].set(o.id, o);
  }
  async tira(n, i) {
    return this.db ? pede(this.loja(n, 'readwrite').delete(i)) : void this.memoria[n].delete(i);
  }
  async conta(n) {
    return this.db ? pede(this.loja(n).count()) : this.memoria[n].size;
  }

  /* ---------- chaves ---------- */
  async novaChave() {
    const p = await S.generateKey(EC, true, ['deriveBits']);
    this.chave = { pub: await S.exportKey('raw', p.publicKey), priv: await S.exportKey('pkcs8', p.privateKey) };
    await this.poe('chave', this.chave);
  }
  async daSenha(senha, sal, voltas) {
    const m = await S.importKey('raw', enc.encode(senha.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return S.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: voltas },
      m,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }
  async tranca(pkcs8, senha) {
    const sal = acaso(16),
      iv = acaso(12),
      k = await this.daSenha(senha, sal, VOLTAS);
    return { sal, iv, voltas: VOLTAS, d: await S.encrypt({ name: 'AES-GCM', iv }, k, pkcs8) };
  }
  async destranca(cofre, senha) {
    const k = await this.daSenha(senha, cofre.sal, cofre.voltas);
    return S.decrypt({ name: 'AES-GCM', iv: cofre.iv }, k, cofre.d);
  }
  async criaSenha(senha) {
    if (!this.chave.priv) throw new Error('ja-tem');
    const cofre = await this.tranca(this.chave.priv, senha);
    this.chave = { pub: this.chave.pub, cofre };
    await this.poe('chave', this.chave);
  }
  async entra(senha) {
    let p;
    try {
      p = await this.destranca(this.chave.cofre, senha);
    } catch {
      return false;
    }
    this.priv = await S.importKey('pkcs8', p, EC, false, ['deriveBits']);
    return true;
  }
  async trocaSenha(velha, nova) {
    let p;
    try {
      p = await this.destranca(this.chave.cofre, velha);
    } catch {
      return false;
    }
    this.chave = { pub: this.chave.pub, cofre: await this.tranca(p, nova) };
    await this.poe('chave', this.chave);
    return true;
  }
  fecha() {
    if (this.temSenha) this.priv = null;
  }

  /* ---------- cifrar e decifrar ---------- */
  async mistura(bits, sal, uso) {
    const h = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    return S.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt: sal, info: enc.encode('echo-1') },
      h,
      { name: 'AES-GCM', length: 256 },
      false,
      [uso]
    );
  }
  async cifra(obj, pub = this.pub) {
    const ef = await S.generateKey(EC, true, ['deriveBits']),
      e = new Uint8Array(await S.exportKey('raw', ef.publicKey)),
      iv = acaso(12);
    const k = await this.mistura(await S.deriveBits({ name: 'ECDH', public: pub }, ef.privateKey, 256), e, 'encrypt');
    return { e, iv, d: await S.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj))) };
  }
  async decifra(c, priv = this.priv) {
    if (!priv) throw new Error('trancado');
    const p = await S.importKey('raw', c.e, EC, false, []),
      k = await this.mistura(await S.deriveBits({ name: 'ECDH', public: p }, priv, 256), c.e, 'decrypt');
    return JSON.parse(dec.decode(await S.decrypt({ name: 'AES-GCM', iv: c.iv }, k, c.d)));
  }

  /* ---------- registros, coleções ---------- */
  async guarda(o) {
    o.id ||= id();
    const m = Date.now();
    o.m = m;
    await this.bota('itens', { id: o.id, m, c: await this.cifra(o) });
    return o;
  }
  async lista() {
    /* tudo junto num pacote só, também cifrado, abre muito mais rápido do que item por item;
       aqui só se abre de novo o que mudou desde o último pacote */
    const T = await this.tudo('itens'),
      p = await this.le('junto'),
      ja = new Map(p ? (await this.decifra(p).catch(() => [])).map(o => [o.id, o]) : []),
      F = T.filter(x => ja.get(x.id)?.m !== x.m);
    let ruins = 0;
    for (let i = 0; i < F.length; i += 40)
      await Promise.all(
        F.slice(i, i + 40).map(x =>
          this.decifra(x.c).then(
            o => ja.set(x.id, o),
            () => (ruins++, ja.delete(x.id))
          )
        )
      );
    this.ruins = ruins;
    const r = T.map(x => ja.get(x.id)).filter(Boolean);
    if (F.length > 60)
      this.cifra(r)
        .then(c => this.poe('junto', c))
        .catch(() => {});
    return r;
  }
  async apaga(o) {
    for (const a of o.arquivos || []) await this.tira('arquivos', a.id);
    for (const v of o.respostas || []) for (const a of v.arquivos || []) await this.tira('arquivos', a.id);
    await this.tira('itens', o.id);
  }

  /* ---------- fotos e áudios: cada arquivo tem a própria chave, guardada dentro do registro ---------- */
  async guardaArquivo(blob, extra = {}) {
    const k = await S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']),
      iv = acaso(12),
      i = id();
    await this.bota('arquivos', { id: i, iv, d: await S.encrypt({ name: 'AES-GCM', iv }, k, await blob.arrayBuffer()) });
    return { id: i, tipo: blob.type, k: b64(await S.exportKey('raw', k)), ...extra };
  }
  async leArquivo(a) {
    const r = await this.um('arquivos', a.id);
    if (!r) return null;
    const k = await S.importKey('raw', de64(a.k), 'AES-GCM', false, ['decrypt']);
    return new Blob([await S.decrypt({ name: 'AES-GCM', iv: r.iv }, k, r.d)], { type: a.tipo });
  }

  /* ---------- cópia de segurança: um arquivo só, tudo ainda cifrado ---------- */
  async copia() {
    if (!this.temSenha) throw new Error('sem-senha');
    const partes = [];
    let pos = 0;
    const guarda = d => {
      const u = d instanceof ArrayBuffer ? new Uint8Array(d) : d;
      partes.push(u);
      const r = [pos, u.byteLength];
      pos += u.byteLength;
      return r;
    };
    const itens = (await this.tudo('itens')).map(x => ({
      id: x.id,
      m: x.m,
      e: guarda(x.c.e),
      iv: guarda(x.c.iv),
      d: guarda(x.c.d)
    }));
    const arquivos = (await this.tudo('arquivos')).map(x => ({ id: x.id, iv: guarda(x.iv), d: guarda(x.d) }));
    const c = this.chave.cofre,
      idx = enc.encode(
        JSON.stringify({
          app: 'ECHO',
          v: 1,
          quando: Date.now(),
          pub: b64(this.chave.pub),
          cofre: { sal: b64(c.sal), iv: b64(c.iv), voltas: c.voltas, d: b64(c.d) },
          itens,
          arquivos
        })
      );
    const cab = new Uint8Array(12);
    cab.set(enc.encode('ECHO0001'));
    new DataView(cab.buffer).setUint32(8, idx.byteLength);
    await this.poe('copia', { quando: Date.now(), n: itens.length });
    return new Blob([cab, idx, ...partes], { type: 'application/octet-stream' });
  }
  async leCopia(arquivo) {
    const u = new Uint8Array(await arquivo.arrayBuffer());
    if (dec.decode(u.subarray(0, 8)) !== 'ECHO0001') throw new Error('nao-e-copia');
    const n = new DataView(u.buffer).getUint32(8),
      x = JSON.parse(dec.decode(u.subarray(12, 12 + n))),
      b = 12 + n,
      p = r => u.slice(b + r[0], b + r[0] + r[1]);
    return {
      quando: x.quando,
      pub: de64(x.pub),
      cofre: { sal: de64(x.cofre.sal), iv: de64(x.cofre.iv), voltas: x.cofre.voltas, d: de64(x.cofre.d).buffer },
      itens: x.itens.map(i => ({ id: i.id, m: i.m, c: { e: p(i.e), iv: p(i.iv), d: p(i.d).buffer } })),
      arquivos: x.arquivos.map(a => ({ id: a.id, iv: p(a.iv), d: p(a.d).buffer }))
    };
  }
  /* junta uma cópia ao que já existe; devolve quantos registros entraram */
  async traz(k, senha) {
    const igual = b64(k.pub) === b64(this.chave.pub);
    let pk;
    try {
      pk = await this.destranca(k.cofre, senha);
    } catch {
      return -1;
    }
    const priv = await S.importKey('pkcs8', pk, EC, false, ['deriveBits']),
      meus = new Map((await this.tudo('itens')).map(x => [x.id, x]));
    let novos = 0;
    if (!igual && !meus.size) {
      this.chave = { pub: k.pub.buffer, cofre: k.cofre };
      await this.poe('chave', this.chave);
      this.pub = await S.importKey('raw', this.chave.pub, EC, false, []);
      this.priv = priv;
      for (const x of k.itens) {
        await this.bota('itens', x);
        novos++;
      }
    } else
      for (const x of k.itens) {
        const t = meus.get(x.id);
        if (t && t.m >= x.m) continue;
        if (igual) await this.bota('itens', x);
        else {
          const o = await this.decifra(x.c, priv);
          await this.bota('itens', { id: x.id, m: x.m, c: await this.cifra(o) });
        }
        novos++;
      }
    const tem = new Set(this.db ? await pede(this.loja('arquivos').getAllKeys()) : this.memoria.arquivos.keys());
    for (const a of k.arquivos) if (!tem.has(a.id)) await this.bota('arquivos', a);
    return novos;
  }
  async apagaTudo() {
    if (this.db) {
      for (const n of ['itens', 'arquivos', 'meta']) await pede(this.loja(n, 'readwrite').clear());
    } else for (const n in this.memoria) this.memoria[n].clear();
    this.priv = null;
    await this.novaChave();
    this.pub = await S.importKey('raw', this.chave.pub, EC, false, []);
    this.priv = await S.importKey('pkcs8', this.chave.priv, EC, false, ['deriveBits']);
  }
}
