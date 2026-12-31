/* As quinze atmosferas: a neutra, crua, e catorze sentimentos.
   Cada uma muda a escultura, a cor, a luz, a letra, o corte dos botões, o ritmo, o eco e o som.
   O lugar das coisas na tela não muda nunca.
   São direções artísticas, não definições: em Ajustes dá para mudar cor e ensinar outro gesto. */
const TODA = [2, 3];                       // a cor A vale no fio inteiro
export const ATM = {
  neutro: {
    fundo: '#a29d95', luz: { pos: [-2.3, 1.9, 2.7], forca: 1.25, amb: .28, foco: .60, sombra: .86, suave: .007, concreto: 1 },
    fio: { larg: .00212, brilho: .16, polido: 14, cor: (i, u, a, b) => [a > .5 ? '#efe4cd' : a > .2 ? '#e0d2b6' : '#cdbb98', b > .5 ? '#dccba9' : '#c9b48d', .5, 1.4] },
    fis: { k: 26, amort: .16, tensao: 900, vizinho: 260, dedo: .15, empurra: .30, arrasta: .30, fundo: .25, abre: .4, chega: 1.6 }
  },
  tranquilidade: {
    fundo: '#a9c1c4', luz: { pos: [-1.4, 2.6, 2.6], forca: 1.15, amb: .36, foco: .7, sombra: .6, suave: .014 },
    fio: { larg: .0024, brilho: .5, polido: 30, cor: (i, u, a) => [a > .5 ? '#f1f2ea' : '#cfe0e2', u > .62 ? '#2f6680' : u > .34 ? '#5f93a8' : '#9fc0c9', .10 + .3 * a, .95] },
    fis: { k: 9, amort: .30, tensao: 1500, vizinho: 900, dedo: .20, empurra: .16, arrasta: .16, fundo: .35, chega: 2.4 }
  },
  alegria: {
    fundo: '#e6a019', luz: { pos: [-1.5, 2.6, 2.9], forca: 1.3, amb: .38, foco: .75, sombra: .7, suave: .006 },
    fio: { larg: .0030, brilho: .4, polido: 24, cor: (i, u) => { const g = Math.floor(u * 15) % 3; return g === 0 ? ['#fff4dc', '#fff4dc', ...TODA] : g === 1 ? ['#c8321a', '#c8321a', ...TODA] : ['#fff4dc', '#c8321a', .55, .6]; } },
    fis: { k: 60, amort: .10, tensao: 1600, vizinho: 300, dedo: .14, empurra: .4, arrasta: .4, fundo: .2, chega: .9 }
  },
  melancolia: {
    fundo: '#6d7884', luz: { pos: [-3.0, 1.3, 1.9], forca: 1.15, amb: .26, foco: .56, sombra: .85, suave: .012 },
    fio: { larg: .0030, brilho: .9, polido: 60, cor: (i, u, a) => [a > .75 ? '#9aa6af' : '#4b5866', a > .75 ? '#63717d' : a > .4 ? '#1f2a36' : '#33414e', .25, .9] },
    fis: { k: 12, amort: .55, tensao: 700, vizinho: 120, dedo: .13, empurra: .16, arrasta: .2, fundo: .2, chega: 2.6 }
  },
  intensidade: {
    fundo: '#a5102f', luz: { pos: [2.2, 1.7, 2.7], forca: 1.45, amb: .20, foco: .52, sombra: .95, suave: .004 },
    fio: { larg: .0030, brilho: .7, polido: 40, cor: (i) => i & 1 ? ['#fff1e2', '#fff1e2', ...TODA] : ['#24060f', '#24060f', ...TODA] },
    fis: { k: 150, amort: .06, tensao: 4200, vizinho: 0, dedo: .13, empurra: .45, arrasta: .6, fundo: .3, chega: .7 }
  },
  confusao: {
    fundo: '#8d8193', luz: { pos: [-1.8, 2.2, 2.8], forca: 1.2, amb: .32, foco: .62, sombra: .85, suave: .005 },
    fio: { larg: .0030, brilho: .3, polido: 20, cor: (i, u, a, b) => { const g = i % 3; return g === 0 ? ['#43264f', '#43264f', ...TODA] : g === 1 ? ['#d99a2b', '#e9dfcb', b, b + .02] : ['#e9dfcb', '#5d8c93', b, b + .02]; } },
    fis: { k: 22, amort: .22, tensao: 500, vizinho: 0, dedo: .17, empurra: .3, arrasta: .5, fundo: .2, preso: 0, chega: 1.3 }
  },
  nostalgia: {
    fundo: '#c7a273', luz: { pos: [2.6, 1.2, 2.5], cor: '#ffe2b4', forca: 1.2, amb: .32, foco: .58, sombra: .8, suave: .012 },
    fio: { larg: .0028, brilho: .16, polido: 14, tear: 1, cor: (i, u, a, b) => i & 1 ? ['#5d3519', '#7a4d2b', .3 + .2 * b, .9] : ['#ecdcba', '#d9c08f', .5 + .2 * a, 1.1] },
    fis: { k: 7, amort: .14, tensao: 900, vizinho: 500, dedo: .15, empurra: .2, arrasta: .22, fundo: .2, chega: 2.0 }
  },
  raiva: {
    fundo: '#c9341a', luz: { pos: [-1.6, 2.4, 2.6], forca: 1.5, amb: .18, foco: .55, sombra: 1, suave: .003 },
    fio: { larg: .0038, brilho: .35, polido: 30, cor: (i, u, a, b, c) => c > .16 ? ['#1c0d09', '#1c0d09', ...TODA] : ['#f4e6d2', '#f4e6d2', ...TODA] },
    fis: { k: 340, amort: .17, tensao: 7200, vizinho: 0, dedo: .16, empurra: .5, arrasta: .5, fundo: .2, preso: 0, chega: .38 }
  },
  medo: {
    fundo: '#1b2634', luz: { pos: [.9, 1.6, 3.4], alvo: [0, .12, -.1], cor: '#f3f1e6', forca: 1.5, amb: .10, foco: .30, queda: .2, sombra: .95, suave: .006 },
    fio: { larg: .0024, brilho: .3, polido: 20, cor: () => ['#d9d8cc', '#9fa6a4', .3, 1.1] },
    fis: { k: 190, amort: .30, tensao: 1800, vizinho: 0, dedo: .30, empurra: .10, arrasta: 0, fundo: .4, chega: .55 }
  },
  ansiedade: {
    fundo: '#cfc27a', luz: { pos: [-1.2, 2.2, 3.1], forca: 1.15, amb: .42, foco: .8, sombra: .55, suave: .003 },
    fio: { larg: .0027, brilho: .15, polido: 14, cor: (i) => i & 1 ? ['#26280f', '#26280f', ...TODA] : ['#7c7a35', '#7c7a35', ...TODA] },
    fis: { k: 420, amort: .05, tensao: 6000, vizinho: 0, dedo: .10, empurra: .5, arrasta: .3, fundo: .1, chega: .6 }
  },
  vazio: {
    fundo: '#dcd9d1', luz: { pos: [-2.6, 2.0, 2.4], forca: 1.1, amb: .34, foco: .6, sombra: .8, suave: .010 },
    fio: { larg: .0024, brilho: .1, polido: 12, cor: (i) => i === 183 ? ['#2a2724', '#2a2724', 2, 3, 1.3] : ['#eceae3', '#e3e0d7', .4, 1.2] },
    fis: { k: 12, amort: .7, tensao: 900, vizinho: 60, dedo: .2, empurra: .2, arrasta: .1, fundo: .2, abre: 1.4, chega: 2.6 }
  },
  amor: {
    fundo: '#dfa198', luz: { pos: [-1.9, 1.9, 2.7], cor: '#ffe9dc', forca: 1.25, amb: .34, foco: .62, sombra: .75, suave: .010 },
    fio: { larg: .0032, brilho: .45, polido: 30, cor: (i, u, a) => i & 1 ? ['#a3142f', '#7d0c23', .5, 1.2] : ['#fbe7dd', '#f3cfc5', .5, 1.2] },
    fis: { k: 22, amort: .34, tensao: 1200, vizinho: 0, dedo: .26, empurra: -.10, arrasta: .3, fundo: 0, chega: 2.2 }
  },
  saudade: {
    fundo: '#26396f', luz: { pos: [-2.4, 1.6, 2.6], cor: '#f2efe6', forca: 1.35, amb: .26, foco: .62, sombra: .7, suave: .014 },
    fio: { larg: .0026, brilho: .5, polido: 34, cor: (i, u, a) => ['#efeadb', a > .4 ? '#2b4079' : '#4c69a8', .22 + .30 * a, .80 + .2 * a] },
    fis: { k: 8, amort: .26, tensao: 1100, vizinho: 500, dedo: .18, empurra: .2, arrasta: .3, fundo: .2, chega: 2.6 }
  },
  esperanca: {
    fundo: '#c6cf9b', luz: { pos: [1.7, 2.9, 2.3], alvo: [.05, .1, -.1], cor: '#fff7dc', forca: 1.3, amb: .34, foco: .66, sombra: .75, suave: .008 },
    fio: { larg: .0032, brilho: .4, polido: 26, cor: (i, u, a, b) => [a > .35 ? '#fbf6c8' : '#d3dc7c', b > .5 ? '#2f5a22' : '#4a7430', .02, .62] },
    fis: { k: 34, amort: .26, tensao: 1100, vizinho: 60, dedo: .15, empurra: .25, arrasta: .3, fundo: .2, preso: 0, chega: 2.8 }
  },
  cansaco: {
    fundo: '#9d8f7d', luz: { pos: [-2.4, 1.6, 2.6], forca: 1.05, amb: .30, foco: .60, sombra: .85, suave: .012 },
    fio: { larg: .0030, brilho: .12, polido: 12, cor: (i, u, a) => [a > .5 ? '#6b5a49' : '#5a4a3c', '#473a2f', .3, 1.1] },
    fis: { k: 5, amort: .9, tensao: 260, vizinho: 40, dedo: .15, empurra: .12, arrasta: .12, fundo: .1, chega: 3.0 }
  }
};

/* letra: a mesma fonte com outro temperamento. g = grande, m = miúda */
const F = (wght, wdth, slnt, XTRA, YOPQ, XOPQ, YTLC, YTAS, YTUC, opsz) => `"wght" ${wght},"wdth" ${wdth},"slnt" ${slnt},"XTRA" ${XTRA},"YOPQ" ${YOPQ},"XOPQ" ${XOPQ},"YTLC" ${YTLC},"YTAS" ${YTAS},"YTUC" ${YTUC},"opsz" ${opsz}`;
/* titulo, como aparece escrito | tinte: de onde vem a cor | marca: cor no fio do dia
   ui: chao = texto direto no fundo, papel/tinta = etiqueta, acao/acaoT = botão principal
   ritmo: [ms, curva] | eco: [espera, volta, vezes] */
const X = {
  neutro: { titulo: 'Neutro', tinte: 'algodão cru', marca: '#8b8171', corte: 'reto',
    ui: { chao: '#121417', papel: '#ece2cf', tinta: '#16181c', acao: '#1b2a5c', acaoT: '#f5ecda' },
    g: F(640, 104, 0, 480, 84, 104, 520, 750, 712, 36), m: F(560, 104, 0, 480, 80, 96, 520, 750, 712, 16), ls: '-.015em', ritmo: [420, 'cubic-bezier(.2,.7,.2,1)'], eco: [420, .52, 3] },
  tranquilidade: { titulo: 'Tranquilidade', tinte: 'anil claro', marca: '#7fb0c0', corte: 'capsula',
    ui: { chao: '#0f2f3b', papel: '#eef2ee', tinta: '#12303c', acao: '#235a73', acaoT: '#f3f6f2' },
    g: F(340, 128, 0, 520, 68, 88, 500, 750, 690, 30), m: F(440, 108, 0, 490, 72, 90, 510, 750, 700, 16), ls: '0em', ritmo: [900, 'cubic-bezier(.45,.05,.35,1)'], eco: [900, .62, 3] },
  alegria: { titulo: 'Alegria', tinte: 'cúrcuma', marca: '#e6a019', corte: 'saia',
    ui: { chao: '#340b04', papel: '#fff3da', tinta: '#3a0d05', acao: '#ad2611', acaoT: '#fff4dc' },
    g: F(860, 151, 0, 520, 108, 142, 566, 760, 712, 36), m: F(760, 116, 0, 490, 96, 122, 556, 756, 712, 16), ls: '-.025em', ritmo: [320, 'cubic-bezier(.3,1.7,.45,1)'], eco: [240, .66, 4] },
  melancolia: { titulo: 'Melancolia', tinte: 'ferro', marca: '#55636f', corte: 'pende',
    ui: { chao: '#ffffff', papel: '#2b3743', tinta: '#e8ecee', acao: '#e8ecee', acaoT: '#1f2a36' },
    g: F(380, 82, -10, 455, 64, 84, 450, 854, 760, 28), m: F(440, 88, -10, 470, 66, 84, 470, 830, 740, 16), ls: '.005em', ritmo: [1100, 'cubic-bezier(.5,0,.3,1)'], eco: [1100, .5, 2] },
  intensidade: { titulo: 'Intensidade', tinte: 'cochonilha', marca: '#a5102f', corte: 'cintura',
    ui: { chao: '#fff1e2', papel: '#24060f', tinta: '#fff1e2', acao: '#fff1e2', acaoT: '#5a0518' },
    g: F(1000, 52, -5, 400, 98, 146, 566, 750, 750, 36), m: F(860, 66, -4, 420, 92, 126, 556, 750, 740, 16), ls: '-.005em', ritmo: [200, 'cubic-bezier(.1,.9,.2,1)'], eco: [130, .74, 5] },
  confusao: { titulo: 'Confusão', tinte: 'campeche', marca: '#6b3f7a', corte: 'partido',
    ui: { chao: '#170a1d', papel: '#e9dfcb', tinta: '#2a1533', acao: '#43264f', acaoT: '#f5ecda', faixa: '#988c9f' },
    g: F(520, 100, 0, 600, 118, 44, 424, 854, 540, 36), m: F(540, 100, 0, 560, 108, 62, 460, 810, 620, 16), ls: '.02em', ritmo: [360, 'steps(4, end)'], eco: [310, .6, 4] },
  nostalgia: { titulo: 'Nostalgia', tinte: 'casca de nogueira', marca: '#9c6436', corte: 'degrau',
    ui: { chao: '#331c0c', papel: '#f0e2c2', tinta: '#3a210f', acao: '#5d3519', acaoT: '#f7ecd3' },
    g: F(560, 96, 0, 424, 132, 54, 500, 720, 712, 36), m: F(560, 98, 0, 440, 118, 66, 506, 730, 712, 16), ls: '.01em', ritmo: [800, 'steps(9, end)'], eco: [820, .7, 4] },
  raiva: { titulo: 'Raiva', tinte: 'pau-brasil', marca: '#d63c1c', corte: 'espinho',
    ui: { chao: '#fff1e1', papel: '#170806', tinta: '#fae9da', acao: '#f7e9d6', acaoT: '#170806', faixa: '#c9341a' },
    g: F(1000, 96, 0, 340, 126, 168, 566, 704, 712, 36), m: F(900, 92, 0, 400, 104, 132, 556, 720, 712, 16), ls: '-.03em', ritmo: [90, 'linear'], eco: [90, .6, 4] },
  medo: { titulo: 'Medo', tinte: 'jenipapo', marca: '#1b2634', corte: 'encolhe',
    ui: { chao: '#dddcd1', papel: '#2b3949', tinta: '#e6e5da', acao: '#d9d8cc', acaoT: '#1b2634' },
    g: F(250, 28, 0, 468, 79, 96, 514, 854, 760, 30), m: F(440, 50, 0, 468, 79, 96, 514, 830, 740, 14), ls: '.02em', ritmo: [260, 'cubic-bezier(.6,0,.9,.4)'], eco: [700, .34, 2] },
  ansiedade: { titulo: 'Ansiedade', tinte: 'macela', marca: '#b3a834', corte: 'pente',
    ui: { chao: '#17190a', papel: '#f1ebbc', tinta: '#1b1d08', acao: '#26280f', acaoT: '#f1ebbc', faixa: '#e3d995' },
    g: F(640, 60, 0, 368, 62, 126, 560, 704, 712, 36), m: F(620, 70, 0, 400, 72, 112, 550, 720, 712, 16), ls: '-.02em', ritmo: [140, 'steps(3, end)'], eco: [110, .78, 6] },
  vazio: { titulo: 'Vazio', tinte: 'alvejado', marca: '#f7f6f2', corte: 'oco',
    ui: { chao: '#2a2724', papel: 'transparent', tinta: '#2a2724', acao: '#2a2724', acaoT: '#efede6', folha: '#dedbd3' },
    g: F(300, 151, 0, 580, 62, 72, 490, 750, 640, 22), m: F(410, 112, 0, 520, 72, 84, 500, 750, 690, 14), ls: '.05em', ritmo: [1500, 'cubic-bezier(.7,0,.3,1)'], eco: [2200, .4, 1] },
  amor: { titulo: 'Amor', tinte: 'garança', marca: '#e0868a', corte: 'curva',
    ui: { chao: '#450511', papel: '#fdebe2', tinta: '#5a0a1a', acao: '#a3142f', acaoT: '#fff1eb' },
    g: F(470, 114, -10, 500, 72, 108, 540, 780, 712, 36), m: F(520, 108, -8, 490, 78, 102, 540, 770, 712, 16), ls: '-.012em', ritmo: [700, 'cubic-bezier(.35,0,.2,1)'], eco: [520, .72, 4] },
  saudade: { titulo: 'Saudade', tinte: 'anil fundo', marca: '#2f4a95', corte: 'vento',
    ui: { chao: '#f0ecdf', papel: '#34488a', tinta: '#f4f0e4', acao: '#efeadb', acaoT: '#1d2c5a' },
    g: F(320, 108, -10, 530, 62, 80, 474, 854, 704, 30), m: F(420, 104, -10, 500, 66, 84, 490, 830, 706, 16), ls: '.012em', ritmo: [1000, 'cubic-bezier(.2,.4,.1,1)'], eco: [1300, .7, 4] },
  esperanca: { titulo: 'Esperança', tinte: 'erva-mate', marca: '#5c8a34', corte: 'sobe',
    ui: { chao: '#182c0d', papel: '#faf6d6', tinta: '#1c3310', acao: '#2f5a22', acaoT: '#faf6d6' },
    g: F(430, 92, 0, 474, 68, 92, 436, 854, 760, 36), m: F(500, 96, 0, 470, 76, 94, 470, 840, 750, 16), ls: '-.005em', ritmo: [760, 'cubic-bezier(.16,1,.3,1)'], eco: [620, .58, 3] },
  cansaco: { titulo: 'Cansaço', tinte: 'barbatimão', marca: '#6b5a49', corte: 'cede',
    ui: { chao: '#1e150e', papel: '#cfc2ae', tinta: '#241a12', acao: '#473a2f', acaoT: '#eee3d2' },
    g: F(680, 140, 0, 536, 62, 128, 418, 656, 536, 36), m: F(600, 108, 0, 500, 70, 104, 456, 696, 620, 16), ls: '-.005em', ritmo: [1400, 'cubic-bezier(.75,0,.6,1)'], eco: [1500, .3, 1] }
};
for (const k in X) Object.assign(ATM[k], X[k]);
export const NOMES = Object.keys(ATM);
export const SENTIMENTOS = NOMES.filter(n => n !== 'neutro');
