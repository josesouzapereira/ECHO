/* Um ano inventado, só para ver a folha cheia. Nunca se mistura com o que é da pessoa.
   As fotos foram feitas em código, menos o café e a gata, que são livres (CC0). */
import { hoje, doDia, soma } from './base.js';

const U = n => new URL('../exemplo/' + n, import.meta.url).href;
const F = {
  janela: [900, 1200, '#7a6a5c'],
  chuva: [900, 1200, '#3a3632'],
  mar: [900, 1200, '#7c8790'],
  fios: [900, 1200, '#c08f86'],
  areia: [900, 1200, '#d8b78f'],
  ceu: [900, 1200, '#a9bccb'],
  cafe: [900, 765, '#9a5a35'],
  gata: [900, 900, '#a98a6c']
};
const foto = (n, legenda) => ({
  tipo: 'foto',
  foto: { url: U(n + '.jpg'), w: F[n][0], h: F[n][1] },
  mini: { url: U(n + '-p.jpg'), w: F[n][0], h: F[n][1] },
  cor: F[n][2],
  ...(legenda ? { legenda } : {})
});
const T = texto => ({ tipo: 'texto', texto }),
  S = sinto => ({ tipo: 'sinto', sinto }),
  M = (titulo, artista, nota) => ({
    tipo: 'musica',
    musica: { titulo, artista, album: '', capa: '', trecho: '' },
    ...(nota ? { nota } : {})
  });
const picos = s => {
  let r = s;
  const u = () => (r = (r * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 60 }, (_, i) => +(0.18 + 0.5 * Math.abs(Math.sin(i * 0.23 + s)) * u() + 0.28 * u()).toFixed(2));
};
const A = (n, dur, legenda) => ({
  tipo: 'audio',
  audio: { url: U(n + '.mp3'), dur, picos: picos(dur * 7 + n.length) },
  legenda
});

/* dias atrás, hora, o que foi colocado */
const L = [
  [0, 9.3, S('saudade'), T('Achei as fotos do meu avô na oficina.'), foto('janela'), M('Oceano', 'Djavan')],
  [1, 22.4, T('Rede, sombra, nada marcado.'), S('tranquilidade')],
  [2, 13.1, foto('cafe', 'Primeiro café no lugar novo.'), T('Café cedo, a rua ainda vazia.')],
  [3, 19, S('alegria'), foto('mar', 'Praia de novo.')],
  [4, 23.2, M('Trem Azul', 'Lô Borges')],
  [5, 21, S('cansaco')],
  [6, 8.5, T('Doze meses e parece uma vida.'), S('nostalgia')],
  [8, 18.2, S('intensidade'), T('Gravamos o disco em dois dias.')],
  [9, 23.6, A('chuva', 8, 'Chuva no telhado.')],
  [10, 12, S('esperanca'), T('Deu tudo certo.')],
  [11, 7.4, S('medo')],
  [12, 20.3, S('amor'), T('Minha mãe chorou com o bolo.')],
  [14, 17.5, foto('ceu'), T('Terça.')],
  [16, 22.1, S('raiva'), T('Falaram por cima de mim o tempo todo.')],
  [17, 9, S('alegria'), T('O cliente aprovou o cartaz sem mexer em nada.')],
  [19, 23.4, M('Tempo Perdido', 'Legião Urbana', 'O caminho de volta da escola.')],
  [20, 15, foto('gata', 'Ela decide a hora.'), S('tranquilidade')],
  [22, 21.2, S('confusao'), T('Proposta de mudar de cidade. Não sei.')],
  [24, 11.6, S('vazio')],
  [26, 19.4, S('esperanca'), T('Voltei a desenhar.')],
  [29, 18.1, foto('fios', 'Seis da tarde, sem filtro.'), S('melancolia')],
  [33, 22.5, S('ansiedade'), T('Amanhã entrego o cartaz do festival. Não consigo parar quieto.')],
  [36, 20, S('intensidade'), T('Todo mundo cantando junto no fim. Perdi a voz.'), M('Sangue Latino', 'Secos & Molhados')],
  [41, 13.2, T('A família veio conhecer a casa.'), S('alegria')],
  [44, 23, foto('chuva', 'Voltando.'), S('melancolia')],
  [48, 8, S('cansaco'), T('Três dias seguidos de trabalho.')],
  [53, 17, T('Nasceu o primeiro pé de tomate no quintal.'), S('esperanca')],
  [58, 21.4, M('Preta Pretinha', 'Novos Baianos'), S('alegria')],
  [63, 19, S('saudade'), T('O quarto ficou grande.')],
  [69, 10.1, foto('areia')],
  [74, 22, S('raiva')],
  [80, 23.3, T('Ensaio da banda até a meia-noite.'), S('intensidade')],
  [87, 16, S('confusao'), T('Metade da casa em caixa.')],
  [95, 20.2, T('Primeira noite. Dá para ouvir o rio.'), S('tranquilidade'), A('mar', 9, 'Da janela.')],
  [103, 12.3, M('Alucinação', 'Belchior')],
  [112, 18, S('medo')],
  [121, 9.2, S('nostalgia'), T('A padaria ainda está lá. O campinho, não.')],
  [133, 21, S('amor'), T('Ela riu da minha piada velha.')],
  [146, 22.2, S('vazio')],
  [158, 14, T('Dormi às oito da noite.'), S('cansaco')],
  [171, 23.1, S('ansiedade')],
  [185, 19.2, M('Refazenda', 'Gilberto Gil'), S('esperanca')],
  [199, 17.4, S('melancolia'), T('Choveu o dia inteiro.')],
  [214, 20, S('saudade'), T('Ouvi o áudio antigo dela. Só isso.')],
  [231, 11, S('alegria'), foto('ceu', 'Do ônibus.')],
  [249, 22.3, S('raiva'), T('Eu devia ter falado.')],
  [268, 13, S('amor'), T('Almoço na casa da minha mãe. A família toda na cozinha.')],
  [290, 21.1, S('intensidade')],
  [311, 9.4, S('alegria'), T('Fui à praia com a minha avó. O mar estava gelado e ela entrou primeiro.')],
  [338, 18.3, S('nostalgia'), M('Construção', 'Chico Buarque')]
];
export function umAno() {
  const itens = [],
    h0 = hoje();
  let n = 0;
  for (const [d, hh, ...C] of L) {
    const k = soma(h0, -d),
      b = doDia(k);
    C.forEach((c, i) => {
      const t = d
        ? new Date(b.getFullYear(), b.getMonth(), b.getDate(), Math.floor(hh), Math.round((hh % 1) * 60) + i * 4).getTime()
        : Date.now() - (C.length - i) * 5 * 6e4;
      itens.push({ v: 2, id: 'ex' + n++, dia: k, t, ...c });
    });
  }
  /* entre um e outro, dias em que só coube um sentimento */
  let s = 41;
  const u = () => (s = (s * 16807) % 2147483647) / 2147483647,
    tem = new Set(itens.map(o => o.dia)),
    P = [
      'tranquilidade',
      'alegria',
      'cansaco',
      'saudade',
      'amor',
      'ansiedade',
      'melancolia',
      'esperanca',
      'intensidade',
      'nostalgia',
      'confusao',
      'medo',
      'vazio',
      'raiva'
    ];
  for (let d = 7; d < 364; d++) {
    const k = soma(h0, -d);
    if (tem.has(k) || u() > 0.34) continue;
    const b = doDia(k);
    itens.push({
      v: 2,
      id: 'ex' + n++,
      dia: k,
      t: new Date(b.getFullYear(), b.getMonth(), b.getDate(), 8 + Math.floor(u() * 15), Math.floor(u() * 59)).getTime(),
      ...S(P[Math.floor(u() * u() * 13.99)])
    });
  }
  const eco = itens.find(o => o.texto?.startsWith('Proposta de mudar'));
  eco.ecos = [{ t: new Date(doDia(soma(h0, -3))).getTime(), texto: 'Fui. Ainda bem.' }];
  const id = q => itens.find(q).id,
    li = (tipo, texto, feito) => ({ id: 'l' + n++, tipo, texto, ...(feito ? { feito } : {}) }),
    paginas = [
      {
        id: 'pg1',
        titulo: 'Discos para ouvir',
        linhas: [
          li('lista', 'Clube da Esquina'),
          li('lista', 'Acabou Chorare', true),
          li('lista', 'Da Lama ao Caos'),
          li('lista', 'Transa'),
          li('lista', 'A Tábua de Esmeralda'),
          li('lista', 'Elis & Tom', true)
        ]
      },
      {
        id: 'pg2',
        titulo: 'Frases que ouvi por aí',
        papel: 'nostalgia',
        linhas: [
          li('texto', '“Volta que eu faço café.”'),
          li('texto', '“Isso não é atraso, é caminho.”'),
          li('texto', '“Aqui o vento chega antes da gente.”')
        ]
      },
      {
        id: 'pg3',
        titulo: 'Casa nova',
        papel: 'esperanca',
        linhas: [
          li('lista', 'Trocar o chuveiro', true),
          li('lista', 'Cortina da sala'),
          li('lista', 'Vaso para a varanda'),
          li('lista', 'Chave para a minha mãe'),
          li('titulo', 'O que já é casa'),
          { id: 'l' + n++, tipo: 'ref', ref: id(o => o.texto?.startsWith('Primeira noite')) },
          { id: 'l' + n++, tipo: 'ref', ref: id(o => o.legenda?.startsWith('Primeiro café')) }
        ]
      },
      {
        id: 'pg4',
        titulo: 'Ideias pro festival',
        linhas: [
          li('texto', 'Palco baixo, na altura do chão.'),
          li('texto', 'Cartaz impresso em papel de pão.'),
          li('texto', 'Abrir com quem mora na rua do lado.')
        ]
      }
    ].map((p, i) => ({ v: 2, tipo: 'pagina', t: doDia(soma(h0, -90 + i)).getTime(), ordem: i, ...p }));
  return { itens, paginas };
}
export const blocosDoExemplo = [
  ['hoje', 'm'],
  ['foto', 'p'],
  ['musica', 'p'],
  ['mural', 'm'],
  ['mes', 'p'],
  ['volta', 'p'],
  ['paginas', 'm'],
  ['pagina', 'p', 'pg3'],
  ['sinto', 'p'],
  ['ano', 'm']
];
