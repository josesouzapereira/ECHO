/* A IA que organiza as memórias. É pequena de propósito e roda inteira dentro do aparelho:
   42 mil palavras em português, cada uma com um lugar num mapa de sentidos. Nenhum texto sai daqui.
   Ela liga memórias por assunto, música, data e palavra. Nunca tenta adivinhar o que a pessoa sente. */
import { de64 } from './cofre.js';

let L = null;
export async function carrega() {
  if (L) return L;
  const x = await (await fetch(new URL('../dados/palavras.json', import.meta.url))).json();
  const r = new Uint16Array(de64(x.r).buffer),
    z = de64(x.z),
    v = new Int8Array(de64(x.v).buffer),
    m = new Map();
  x.p.split(' ').forEach((w, i) => m.set(w, i));
  return (L = { d: x.d, r, z, v, m });
}
const VAZIAS = new Set(
  'hoje ontem amanhã dia dias hora horas vez vezes coisa coisas gente cara tudo nada muito pouco bem mal aqui lá ali assim ainda sempre nunca depois antes agora então fui foi era estava tava estou tou vou vai ia ter tinha tive fazer fiz fez feito ficar fiquei ficou saber acho achei queria quero quis pra pro né tipo meio quase sem com só já também mesmo outro outra outros outras algum alguma alguém ninguém porque quando onde como mais menos todo toda todos todas esse essa isso este esta isto aquele aquela aquilo minha meu meus minhas dele dela deles delas nosso nossa senti sinto sentir sentindo sentimento música foto inteiro inteira novo nova novos novas bom boa bons boas grande grandes pequeno pequena lindo linda tarde cedo noite manhã semana mês ano anos junto juntos perto longe três dois duas quatro cinco parte jeito lado lugar momento forma'.split(
    ' '
  )
);

/* gente e casa contam sempre, mesmo sendo palavras comuns */
const CASA = new Set(
  'família mãe pai irmão irmã avó avô vó vô tia tio primo prima filho filha amigo amiga amigos amigas namorada namorado marido esposa casa trabalho escola mar rio'.split(
    ' '
  )
);

export function palavras(txt) {
  return (
    (txt || '')
      .toLowerCase()
      .normalize('NFC')
      .match(/\p{L}{2,}/gu) || []
  );
}
export function texto(r) {
  return [r.nome, r.texto, r.contexto, ...(r.respostas || []).map(x => x.texto)].filter(Boolean).join(' . ');
}
export function entende(r) {
  const T = palavras(texto(r)),
    V = new Float32Array(L.d),
    peso = new Map();
  let n = 0;
  for (const w of T) {
    if (VAZIAS.has(w)) continue;
    const i = L.m.get(w);
    if (i === undefined) continue;
    const z = L.z[i] / 25;
    if (z > 5.6 && !CASA.has(w)) continue;
    const p = 1 / (1 + Math.pow(10, z - 4.6)),
      q = L.r[i] * L.d;
    for (let k = 0; k < L.d; k++) V[k] += (L.v[q + k] / 127) * p;
    if ((w.length > 3 && z < 5.35) || CASA.has(w)) peso.set(w, Math.max(peso.get(w) || 0, Math.max(0.8, 6.2 - z)));
    n++;
  }
  let s = 0;
  for (const x of V) s += x * x;
  s = Math.sqrt(s) || 1;
  for (let k = 0; k < L.d; k++) V[k] /= s;
  return { V, n, peso };
}
const cos = (a, b) => {
  let s = 0;
  for (let k = 0; k < a.length; k++) s += a[k] * b[k];
  return s;
};
const chave = m => (m ? (m.titulo + '|' + m.artista).toLowerCase() : null);
/* palavras das duas que ficam mais perto uma da outra */
function ponte(a, b) {
  const iguais = [...a.peso.keys()].filter(w => b.peso.has(w)).sort((x, y) => a.peso.get(y) - a.peso.get(x));
  if (iguais.length) return { p: iguais.slice(0, 2), igual: true };
  let m = 0,
    par = null;
  for (const x of a.peso.keys())
    for (const y of b.peso.keys()) {
      const i = L.r[L.m.get(x)] * L.d,
        j = L.r[L.m.get(y)] * L.d;
      let s = 0,
        na = 0,
        nb = 0;
      for (let k = 0; k < L.d; k++) {
        const p = L.v[i + k],
          q = L.v[j + k];
        s += p * q;
        na += p * p;
        nb += q * q;
      }
      s /= Math.sqrt(na * nb) || 1;
      if (s > m) {
        m = s;
        par = [x, y];
      }
    }
  return par && m > 0.5 ? { p: par, igual: false, m } : null;
}

export class Mapa {
  constructor(regs) {
    this.regs = regs;
    this.e = new Map(regs.map(r => [r.id, entende(r)]));
  }
  /* memórias ligadas a uma, com o motivo dito às claras */
  de(r, max = 5) {
    const a = this.e.get(r.id) || entende(r),
      da = new Date(r.t),
      out = [];
    for (const o of this.regs) {
      if (o.id === r.id || (r.soltas || []).includes(o.id) || (o.soltas || []).includes(r.id)) continue;
      const b = this.e.get(o.id),
        db = new Date(o.t);
      let n = 0,
        por = null;
      if (r.musica && chave(r.musica) === chave(o.musica)) {
        n = 3;
        por = 'A mesma música: ' + r.musica.titulo;
      } else if (da.getDate() === db.getDate() && da.getMonth() === db.getMonth() && da.getFullYear() !== db.getFullYear()) {
        const k = Math.abs(da.getFullYear() - db.getFullYear());
        n = 2.6;
        por = 'O mesmo dia, ' + (k === 1 ? 'um ano' : k + ' anos') + (db > da ? ' depois' : ' antes');
      } else {
        const c = a.n > 1 && b.n > 1 ? cos(a.V, b.V) : 0,
          p = ponte(a, b);
        if (p && p.igual) {
          n = 1.1 + c + 0.12 * a.peso.get(p.p[0]);
          por = 'As duas falam de ' + p.p.join(' e ');
        } else if (c > 0.62 && p) {
          n = c;
          por = 'Assunto parecido: ' + p.p.join(' e ');
        } else if (r.musica && o.musica && r.musica.artista.toLowerCase() === o.musica.artista.toLowerCase()) {
          n = 0.9;
          por = 'As duas têm ' + r.musica.artista;
        }
      }
      if (por) out.push({ r: o, por, n });
    }
    return out.sort((x, y) => y.n - x.n).slice(0, max);
  }
  /* grupos que podem virar coleção: um assunto que volta em três ou mais memórias */
  grupos(recusados = []) {
    const c = new Map(),
      per = (x, y) => {
        const i = L.r[L.m.get(x)] * L.d,
          j = L.r[L.m.get(y)] * L.d;
        if (i === j) return 1;
        let s = 0,
          na = 0,
          nb = 0;
        for (let k = 0; k < L.d; k++) {
          const p = L.v[i + k],
            q = L.v[j + k];
          s += p * q;
          na += p * p;
          nb += q * q;
        }
        return s / Math.sqrt(na * nb);
      };
    for (const r of this.regs)
      for (const [w, p] of this.e.get(r.id).peso) {
        const g = c.get(w) || { w, p, ids: new Set() };
        g.ids.add(r.id);
        c.set(w, g);
      }
    const lista = [...c.values()]
      .filter(g => g.ids.size >= 2 && !recusados.includes(g.w))
      .sort((a, b) => b.ids.size * b.p - a.ids.size * a.p)
      .slice(0, 40);
    for (const g of lista) {
      g.soma = new Set(g.ids);
      for (const o of c.values()) if (o !== g && per(g.w, o.w) > 0.6) o.ids.forEach(i => g.soma.add(i));
      g.nota = g.ids.size * 1.5 + (g.soma.size - g.ids.size) * 0.6 + g.p * 0.5;
    }
    const usados = new Set(),
      saida = [];
    for (const g of lista
      .filter(g => g.soma.size >= 3 && g.soma.size <= Math.max(14, this.regs.length * 0.4))
      .sort((a, b) => b.nota - a.nota)) {
      const novo = [...g.soma].filter(i => !usados.has(i));
      if (novo.length < 3 || novo.length < g.soma.size * 0.6) continue;
      g.soma.forEach(i => usados.add(i));
      saida.push({ nome: g.w[0].toUpperCase() + g.w.slice(1), palavra: g.w, ids: [...g.soma] });
      if (saida.length >= 4) break;
    }
    return saida;
  }
}
