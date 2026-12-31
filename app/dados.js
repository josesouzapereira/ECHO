/* O que a pessoa colocou: as coisas de cada dia e as páginas. Tudo passa pelo cofre deste aparelho. */
import { E, diaDe, doDia, hoje, fechado } from './base.js';
import { Cofre, id as novoId } from './cofre.js';

export { novoId };
export const cofre = new Cofre();
export const D = { itens: [], paginas: [], trancado: false };
let meus = null; // guarda o que é da pessoa enquanto o exemplo está aberto

const ouvem = new Set();
export const aoMudar = f => (ouvem.add(f), () => ouvem.delete(f));
export const mudou = q => ouvem.forEach(f => f(q));

/* ---------- registros da primeira versão do ECHO viram coisas do dia ---------- */
function antigo(r) {
  if (r.tipo === 'colecao') return [];
  const b = { t: r.t, dia: diaDe(r.t), origem: r.id, v: 2 },
    s = [];
  if (r.atm && r.atm !== 'neutro') s.push({ ...b, id: r.id + ':s', tipo: 'sinto', sinto: r.atm });
  const txt = [r.nome, r.texto, r.contexto].filter(Boolean).join('\n');
  if (txt) s.push({ ...b, id: r.id + ':t', tipo: 'texto', texto: txt });
  (r.fotos || []).forEach((f, i) => s.push({ ...b, id: r.id + ':f' + i, tipo: 'foto', foto: f, mini: f }));
  if (r.audio) s.push({ ...b, id: r.id + ':a', tipo: 'audio', audio: r.audio });
  if (r.musica) s.push({ ...b, id: r.id + ':m', tipo: 'musica', musica: r.musica });
  if (r.respostas?.length && s.length) s[s.length - 1].ecos = r.respostas.map(x => ({ t: x.t, texto: x.texto || '' }));
  return s;
}
const ordena = () => {
  D.itens.sort((a, b) => a.t - b.t);
  D.paginas.sort((a, b) => (a.ordem ?? a.t) - (b.ordem ?? b.t));
};
function separa(L) {
  D.itens = [];
  D.paginas = [];
  for (const o of L) {
    if (o.tipo === 'ajustes') {
      D.ajustes = o.aj;
      continue;
    }
    if (o.v !== 2) D.itens.push(...antigo(o));
    else if (o.tipo === 'pagina') D.paginas.push(o);
    else D.itens.push(o);
  }
  ordena();
}

/* ---------- com senha, hoje e as páginas abertas ficam à mão; o que passou fica fechado ---------- */
const doAberto = o => (o.tipo === 'pagina' ? !o.trancada : !o.origem && !fechado(o.dia));
async function salvaAberto() {
  if (!cofre.temSenha) return;
  await cofre.poe('aberto', [...D.itens, ...D.paginas].filter(doAberto));
}
export async function carrega() {
  if (cofre.aberto) {
    separa(await cofre.lista());
    D.trancado = false;
    await salvaAberto();
  } else {
    const L = ((await cofre.le('aberto')) || []).filter(doAberto);
    separa(L);
    D.trancado = true;
    await cofre.poe('aberto', L);
  }
}
export async function entra(senha) {
  if (!(await cofre.entra(senha))) return false;
  await carrega();
  mudou();
  return true;
}
export async function tranca() {
  if (!cofre.temSenha || E.exemplo) return;
  cofre.fecha();
  await carrega();
  mudou();
}
export async function criaSenha(s) {
  await cofre.criaSenha(s);
  await salvaAberto();
}

/* ---------- guardar, mudar, tirar ---------- */
export async function guarda(o, quieto) {
  o.v = 2;
  o.id ||= novoId();
  o.t ||= Date.now();
  const L = o.tipo === 'pagina' ? D.paginas : D.itens;
  if (o.tipo !== 'pagina') o.dia ||= diaDe(o.t);
  const i = L.findIndex(x => x.id === o.id);
  if (i < 0) L.push(o);
  else L[i] = o;
  ordena();
  if (!E.exemplo) {
    await cofre.guarda(o);
    await salvaAberto();
  }
  if (!quieto) mudou(o);
  return o;
}
/* responder a uma coisa antiga: ela fica como foi, a resposta entra por cima */
export async function responde(o, texto) {
  const e = { t: Date.now(), texto };
  (o.ecos ||= []).push(e);
  if (o.origem && !E.exemplo) {
    const r = await cofre.decifra((await cofre.um('itens', o.origem)).c);
    (r.respostas ||= []).push(e);
    await cofre.guarda(r);
  } else await guarda(o, true);
  mudou(o);
}
const anexos = o => {
  const s = [o.foto, o.mini, o.audio, o.musica?.arte];
  for (const l of o.linhas || []) s.push(l.foto, l.mini, l.audio, l.musica?.arte);
  return s.filter(a => a?.id);
};
/* tira agora; os arquivos só somem depois, para dar tempo de desfazer */
export async function tira(o) {
  const irmaos = o.origem ? D.itens.filter(x => x.origem === o.origem) : [o],
    L = o.tipo === 'pagina' ? D.paginas : D.itens,
    velho = o.origem && !E.exemplo ? await cofre.um('itens', o.origem) : null;
  for (const x of irmaos) L.splice(L.indexOf(x), 1);
  if (!E.exemplo) {
    await cofre.tira('itens', o.origem || o.id);
    await salvaAberto();
  }
  mudou(o);
  const ex = E.exemplo,
    t = setTimeout(() => ex || irmaos.flatMap(anexos).forEach(a => cofre.tira('arquivos', a.id).catch(() => {})), 9000);
  return async () => {
    clearTimeout(t);
    if (velho) await cofre.bota('itens', velho);
    L.push(...irmaos);
    ordena();
    if (!velho) for (const x of irmaos) await guarda(x, true);
    mudou(o);
  };
}

/* ---------- perguntas que as telas fazem ---------- */
export const doDiaTal = k => D.itens.filter(o => o.dia === k);
export const acha = id => D.itens.find(o => o.id === id);
export const pagina = id => D.paginas.find(o => o.id === id);
/* o que vale é o último do próprio dia; o que foi acrescentado depois só conta se não havia nenhum */
export function sintoDo(k) {
  let d = null;
  for (let i = D.itens.length - 1; i >= 0; i--) {
    const o = D.itens[i];
    if (o.dia !== k || o.tipo !== 'sinto') continue;
    if (!o.depois) return o.sinto;
    d ??= o.sinto;
  }
  return d;
}
/* o sentimento que ainda aparece pelo avesso da folha de hoje */
export function ecoDe(k) {
  const o = D.itens.findLast(o => o.tipo === 'sinto' && o.dia < k);
  return o && (doDia(k) - doDia(o.dia)) / 864e5 <= 4 ? o.sinto : null;
}
export function porDia() {
  const m = new Map();
  for (const o of D.itens) (m.get(o.dia) || m.set(o.dia, []).get(o.dia)).push(o);
  return m;
}
/* uma coisa antiga volta por dia: primeiro as da mesma data, depois qualquer uma com mais de uma semana */
export function volta() {
  const h0 = doDia(hoje()),
    L = D.itens.filter(o => o.tipo !== 'sinto' && (h0 - doDia(o.dia)) / 864e5 >= 7);
  if (!L.length) return null;
  const igual = L.filter(o => doDia(o.dia).getDate() === h0.getDate()),
    C = igual.length ? igual : L,
    n = Math.floor(h0 / 864e5);
  return C[(n * 7919) % C.length];
}

/* ---------- arquivos ---------- */
const urls = new Map(),
  prontas = new Map();
/* o endereço de um arquivo que já saiu do cofre: evita a imagem piscar quando a tela é refeita */
export const urlJa = a => a?.url || prontas.get(a?.id) || '';
export function url(a) {
  if (!a) return Promise.resolve('');
  if (a.url) return Promise.resolve(a.url);
  if (!urls.has(a.id)) {
    urls.set(
      a.id,
      cofre.leArquivo(a).then(
        b => {
          const u = b ? URL.createObjectURL(b) : '';
          if (u) prontas.set(a.id, u);
          return u;
        },
        () => ''
      )
    );
    if (urls.size > 260) {
      const [k, p] = urls.entries().next().value;
      urls.delete(k);
      prontas.delete(k);
      p.then(u => u && !document.querySelector(`img[src="${u}"]`) && URL.revokeObjectURL(u));
    }
  }
  return urls.get(a.id);
}
export const guardaArquivo = (b, x) =>
  E.exemplo ? Promise.resolve({ url: URL.createObjectURL(b), tipo: b.type, ...x }) : cofre.guardaArquivo(b, x);

/* ---------- exemplo: um ano inventado, que nunca se mistura com o da pessoa ---------- */
export async function abreExemplo(faz) {
  meus = { itens: D.itens, paginas: D.paginas, trancado: D.trancado };
  E.exemplo = true;
  const x = faz();
  D.itens = x.itens;
  D.paginas = x.paginas;
  D.trancado = false;
  ordena();
}
export function saiExemplo() {
  if (!meus) return;
  E.exemplo = false;
  Object.assign(D, meus);
  meus = null;
}

export const guardaAjustes = () => cofre.poe('ajustes', E.aj);
