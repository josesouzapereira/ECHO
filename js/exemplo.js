/* Um ano inventado, só para ver a cortina cheia. Nunca se mistura com o que é da pessoa. */
import { diasDo } from './ano.js';
const T = [
  ['alegria', 'Primeiro mergulho do ano', 'Fui à praia com a minha avó. O mar estava gelado e ela entrou primeiro.', 0],
  ['tranquilidade', null, 'Rede, sombra, nada marcado.', 0],
  ['amor', 'Domingo', 'Almoço na casa da minha mãe. A família toda na cozinha.', 0],
  ['intensidade', null, 'Ensaio da banda até a meia-noite.', 1],
  ['ansiedade', 'Véspera', 'Amanhã entrego o cartaz do festival. Não consigo parar quieto.', 1],
  ['alegria', 'Aprovado', 'O cliente aprovou o cartaz sem mexer em nada.', 1],
  ['cansaco', null, 'Três dias seguidos de trabalho.', 1],
  ['nostalgia', 'Caixa de fotos', 'Achei as fotos do meu avô na oficina.', 2],
  ['saudade', null, 'Ouvi o áudio antigo dela. Só isso.', 2],
  ['melancolia', null, 'Choveu o dia inteiro.', 3],
  ['melancolia', 'Janela', null, 3],
  ['vazio', null, null, 3],
  ['cansaco', null, 'Dormi às oito da noite.', 3],
  ['raiva', 'Reunião', 'Falaram por cima de mim o tempo todo.', 4],
  ['confusao', null, 'Proposta de mudar de cidade. Não sei.', 4],
  ['medo', null, null, 4],
  ['esperanca', 'A horta', 'Nasceu o primeiro pé de tomate no quintal.', 5],
  ['tranquilidade', null, 'Café cedo, a rua ainda vazia.', 5],
  ['amor', null, 'Ela riu da minha piada velha.', 5],
  ['intensidade', 'Show no Sesc', 'Todo mundo cantando junto no fim. Perdi a voz.', 6],
  ['alegria', null, null, 6],
  ['nostalgia', 'Rua da infância', 'A padaria ainda está lá. O campinho, não.', 6],
  ['saudade', 'Rodoviária', null, 7],
  ['saudade', null, 'O quarto ficou grande.', 7],
  ['vazio', null, null, 7],
  ['esperanca', null, 'Voltei a desenhar.', 8],
  ['ansiedade', null, null, 8],
  ['confusao', 'Mudança', 'Metade da casa em caixa.', 8],
  ['cansaco', null, null, 8],
  ['tranquilidade', 'Casa nova', 'Primeira noite. Dá para ouvir o rio.', 9],
  ['alegria', null, 'A família veio conhecer a casa.', 9],
  ['raiva', null, null, 9],
  ['amor', 'Aniversário da mãe', 'Minha mãe chorou com o bolo.', 10],
  ['medo', 'Exame', null, 10],
  ['esperanca', 'Resultado', 'Deu tudo certo.', 10],
  ['intensidade', null, 'Gravamos o disco em dois dias.', 10],
  ['nostalgia', null, 'Doze meses e parece uma vida.', 11],
  ['alegria', 'Praia de novo', 'O mar, a areia, a minha avó. Igual a janeiro.', 11]
];
const M = [
  ['Oceano', 'Djavan'],
  ['Tempo Perdido', 'Legião Urbana'],
  ['Sangue Latino', 'Secos & Molhados'],
  ['Preta Pretinha', 'Novos Baianos'],
  ['Construção', 'Chico Buarque'],
  ['Trem Azul', 'Lô Borges'],
  ['Alucinação', 'Belchior'],
  ['Refazenda', 'Gilberto Gil']
];

export function gestoDe(nome, u) {
  // u(a, b): sorteio
  const R = [],
    linha = (t0, dur, f) => {
      const p = [];
      for (let t = 0; t <= dur; t += 24) {
        const [x, y] = f(t / dur, t / 1000);
        p.push([
          Math.round(t0 + t),
          +Math.min(0.98, Math.max(0.02, x)).toFixed(4),
          +Math.min(0.95, Math.max(0.05, y)).toFixed(4)
        ]);
      }
      R.push(p);
    };
  const X = u(0.3, 0.7),
    Y = u(0.32, 0.5);
  (
    ({
      tranquilidade: () => {
        for (let k = 0; k < 3; k++)
          linha(k * 1900, 1500, q => [k % 2 ? 0.85 - 0.7 * q : 0.15 + 0.7 * q, Y + 0.06 * k + 0.02 * Math.sin(q * 5)]);
      },
      alegria: () => linha(0, 3000, (q, t) => [0.5 + 0.24 * Math.cos(t * 8.5), 0.42 + 0.11 * Math.sin(t * 8.5)]),
      melancolia: () => {
        for (let k = 0; k < 3; k++) linha(k * 1900, 1600, q => [X + 0.12 * (k - 1), 0.18 + 0.38 * q]);
      },
      intensidade: () => linha(0, 2600, (q, t) => [0.5 + 0.4 * Math.sin(t * 12), 0.4 + 0.1 * Math.sin(t * 2)]),
      confusao: () =>
        linha(0, 3600, (q, t) => [
          0.5 + 0.16 * (Math.sin(t * 3) + Math.sin(t * 5.3)),
          0.4 + 0.08 * (Math.sin(t * 3.7 + 1) + Math.sin(t * 6.1))
        ]),
      nostalgia: () => linha(0, 4200, (q, t) => [0.5 + 0.26 * Math.sin(t * 2.4), Y]),
      raiva: () =>
        linha(0, 1800, (q, t) => [0.5 + 0.16 * Math.sin(t * 24) + 0.1 * q, 0.38 + 0.08 * Math.sin(t * 24) + 0.05 * q]),
      medo: () => {
        for (let k = 0; k < 6; k++)
          linha(k * 520, 170, q => [X + 0.05 * k * (k % 2 ? 1 : -1) + 0.02 * Math.sin(q * 3), Y + 0.03 * (k % 3)]);
      },
      ansiedade: () => linha(0, 2600, (q, t) => [0.5 + 0.025 * Math.sin(t * 40), 0.42 + 0.008 * Math.cos(t * 37) + 0.03 * q]),
      vazio: () => linha(0, 2600, () => [X, Y]),
      amor: () => linha(0, 4000, (q, t) => [0.5 + 0.17 * Math.cos(t * 3.2), 0.42 + 0.09 * Math.sin(t * 3.2)]),
      saudade: () => {
        for (let k = 0; k < 3; k++) linha(k * 1800, 1500, q => [0.25 + 0.74 * q, 0.3 + 0.07 * k]);
      },
      esperanca: () => {
        for (let k = 0; k < 3; k++) linha(k * 1900, 1600, q => [X + 0.1 * (k - 1), 0.64 - 0.4 * q]);
      },
      cansaco: () => {
        for (let k = 0; k < 4; k++) linha(k * 1100, 700, q => [X, Y + 0.08 * q]);
      }
    })[nome] || (() => {})
  )();
  return R;
}
export function anoDeExemplo(ate = Date.now()) {
  let s = 41;
  const u = (a, b) => {
      s = (s * 16807) % 2147483647;
      return a + (b - a) * (s / 2147483647);
    },
    ano = new Date(ate).getFullYear(),
    cheio = new Date(ate).getMonth() >= 10 ? ano : ano - 1,
    r = [];
  let id = 0;
  const novo = (atm, nome, texto, t) => {
    if (cheio === ano && t > ate) return;
    r.push({ id: 'ex' + id++, t, atm, nome, texto, gesto: gestoDe(atm, u), exemplo: true });
  };
  T.forEach(([atm, nome, texto, mes], k) =>
    novo(
      atm,
      nome,
      texto,
      new Date(cheio, mes, 1 + Math.floor(u(0, 27)), Math.floor(u(7, 23.9)), Math.floor(u(0, 59))).getTime()
    )
  );
  /* fases: cada pedaço do ano puxa mais para alguns sentimentos */
  const fase = [
    ['alegria', 'tranquilidade', 'amor'],
    ['intensidade', 'ansiedade', 'alegria'],
    ['nostalgia', 'saudade', 'tranquilidade'],
    ['melancolia', 'cansaco', 'vazio'],
    ['raiva', 'confusao', 'medo', 'ansiedade'],
    ['esperanca', 'tranquilidade', 'amor'],
    ['intensidade', 'alegria', 'nostalgia'],
    ['saudade', 'vazio', 'melancolia'],
    ['confusao', 'ansiedade', 'cansaco', 'esperanca'],
    ['tranquilidade', 'alegria', 'raiva'],
    ['amor', 'medo', 'esperanca', 'intensidade'],
    ['nostalgia', 'alegria', 'saudade']
  ];
  for (let d = 0; d < diasDo(cheio); d++)
    if (u(0, 1) < 0.3) {
      const D = new Date(cheio, 0, 1 + d),
        F = fase[D.getMonth()];
      novo(
        F[Math.floor(u(0, F.length * 0.999))],
        null,
        null,
        new Date(cheio, 0, 1 + d, Math.floor(u(7, 23.9)), Math.floor(u(0, 59))).getTime()
      );
    }
  r.sort((a, b) => a.t - b.t);
  r.forEach((x, k) => {
    if (k % 5 === 2) {
      const [titulo, artista] = M[Math.floor(u(0, M.length * 0.999))];
      x.musica = { titulo, artista, album: '', capa: '', trecho: '' };
    }
  });
  return r;
}
