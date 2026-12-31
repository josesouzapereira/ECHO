/* O ano na cortina. Cada fio é um dia: a altura é a hora, a cor é a atmosfera que foi guardada.
   Os dias que ainda não chegaram ficam enrolados no alto. O fio 367 costura as coleções. */
import { N, M, A } from './esculturas.js';
import { ATM } from './atmosferas.js';

const DIA = 864e5,
  HR = 96; // 96 linhas: uma a cada 15 minutos
export const diasDo = a => (new Date(a, 1, 29).getMonth() === 1 ? 366 : 365);
export const diaDe = t => {
  const d = new Date(t);
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / DIA);
};
export const horaDe = t => {
  const d = new Date(t);
  return d.getHours() + d.getMinutes() / 60;
};
export const dataDo = (ano, i) => new Date(ano, 0, 1 + i, 12);
const sst = (a, b, x) => {
  const q = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return q * q * (3 - 2 * q);
};

export class Ano {
  constructor(fios) {
    this.f = fios;
    this.i0 = 182;
    this.sp = 0.0023;
    this.ai0 = 182;
    this.asp = 0.0023;
    this.reg = [];
    this.sel = -1;
    this.sels = new Float32Array(N);
    this.banho = 0;
    this.fio = null;
    this.tela = document.createElement('canvas');
    this.tela.width = 366;
    this.tela.height = HR;
    this.g = this.tela.getContext('2d', { willReadFrequently: false });
    this.forma = this.forma.bind(this);
  }
  get larg() {
    return this.f.c.a * 0.92;
  }
  /* S0 e S1: onde começa e termina o dia no comprimento do fio */
  alvo(ano, mes) {
    const w = Math.min(this.larg, 1.15);
    this.ano = ano;
    this.mes = mes ?? null;
    this.dias = diasDo(ano);
    if (this.mes === null) {
      this.ai0 = (this.dias - 1) / 2;
      this.asp = (2 * w) / (this.dias - 1);
    } else {
      const a = diaDe(new Date(ano, mes, 1)),
        n = new Date(ano, mes + 1, 0).getDate();
      this.ai0 = a + (n - 1) / 2;
      this.asp = (2 * w * 0.95) / (n - 1);
    }
  }
  mostra(ano, regs, { mes = null, ja = false, banho = null, dur = 1.2 } = {}) {
    this.foco = null;
    this.alvo(ano, mes);
    if (ja || !this.ativo) {
      this.i0 = this.ai0;
      this.sp = this.asp;
    }
    this.reg = regs.filter(r => new Date(r.t).getFullYear() === ano);
    this.porDia = new Map();
    for (const r of this.reg) {
      const d = diaDe(r.t);
      (this.porDia.get(d) || this.porDia.set(d, []).get(d)).push(r);
    }
    const h = new Date();
    this.hoje = h.getFullYear() === ano ? diaDe(h) : ano < h.getFullYear() ? 999 : -1;
    if (banho) {
      this.banho = 1;
      this.corBanho = ATM[banho].marca;
      this.diaBanho = this.hoje;
    } else if (!this.ativo) this.banho = 0;
    this.pinta();
    this.tinge(ja || !!banho);
    if (!this.ativo) {
      this.ativo = true;
      this.f.vaiForma(this.forma, { ja, dur });
    } else this.f.formaLivre = this.forma;
  }
  /* chega perto de um dia só, no meio da tela */
  aproxima(d) {
    this.foco = d;
    this.ai0 = d;
    this.asp = (Math.min(this.larg, 0.5) * 2) / 23;
    this.sel = d;
    this.pinta();
    this.tinge(false);
  }
  some() {
    this.ativo = false;
    this.foco = null;
    this.sel = -1;
    this.fio = null;
    this.sels.fill(0);
    this.f.G.set(this.f.G0);
  }

  forma(P, t, c) {
    const d = this.dias,
      y1 = this.fimY ?? c.base + 0.05,
      li = c.a + 0.35;
    for (let i = 0, k = 0; i < N; i++) {
      const costura = i === N - 1;
      if (costura) {
        this.linha(P, k, t, c, y1);
        continue;
      }
      let x = (i - this.i0) * this.sp;
      const fora = i >= d;
      if (x > li) x = li + (x - li) * 0.02;
      if (x < -li) x = -li + (x + li) * 0.02;
      const futuro = i > this.hoje,
        yb = fora ? 1.2 : futuro ? 0.86 + 0.03 * A[i] : y1 + 0.012 * (A[i] - 0.5),
        s1 = this.sels[i],
        z0 = (this.porDia?.has(i) ? 0.02 : 0) + s1 * 0.1;
      for (let j = 0; j < M; j++, k += 3) {
        const s = j / (M - 1);
        P[k] = x + 0.004 * Math.sin(t * 0.6 + i * 0.09 + s * 2) * s * s;
        P[k + 1] = 1.32 + (yb - 1.32) * s;
        P[k + 2] = z0 + 0.01 * Math.sin(i * 0.31 + t * 0.4) * s;
      }
    }
  }
  /* o fio que passa por todos os dias de uma coleção */
  linha(P, k, t, c, y1) {
    const p = this.fio;
    if (!p || !p.length) {
      for (let j = 0; j < M; j++, k += 3) {
        P[k] = -c.a - 1.2;
        P[k + 1] = 0.3;
        P[k + 2] = 0;
      }
      return;
    }
    const pts = [
      [-c.a - 0.25, this.yHora(p[0].h, y1) + 0.05, 0.06],
      ...p.map((q, n) => [(q.d - this.i0) * this.sp, this.yHora(q.h, y1), n & 1 ? 0.05 : 0.085]),
      [c.a + 0.25, this.yHora(p[p.length - 1].h, y1) - 0.05, 0.06]
    ];
    const n = pts.length - 1,
      larg = [0];
    for (let q = 0; q < n; q++)
      larg.push(larg[q] + Math.hypot(pts[q + 1][0] - pts[q][0], (pts[q + 1][1] - pts[q][1]) * 0.6) + 0.01);
    const T = larg[n];
    let q = 0;
    for (let j = 0; j < M; j++, k += 3) {
      const L = (j / (M - 1)) * T;
      while (q < n - 1 && larg[q + 1] < L) q++;
      const f = (L - larg[q]) / (larg[q + 1] - larg[q]),
        a = pts[q],
        b = pts[q + 1],
        e = f * f * (3 - 2 * f);
      P[k] = a[0] + (b[0] - a[0]) * f;
      P[k + 1] = a[1] + (b[1] - a[1]) * e - 0.03 * Math.sin(f * Math.PI) + 0.003 * Math.sin(t + j);
      P[k + 2] = a[2] + (b[2] - a[2]) * e;
    }
  }
  /* .27 e .66 são o começo e o tamanho do dia no fio */
  yHora(h, y1) {
    return 1.32 + (y1 - 1.32) * (0.27 + (0.66 * h) / 24);
  }

  pinta() {
    const mes = this.mes !== null || this.foco !== null,
      lm = Math.min(7, (this.asp / 0.00212) * 0.5);
    this.f.pintaCom(i => {
      if (i === N - 1) return ['#c8321a', '#c8321a', 2, 3, mes ? 3.6 : 3.4];
      const tem = this.porDia.has(i),
        fut = i > this.hoje;
      const l = mes ? (i === this.foco ? lm * 1.7 : tem ? lm * 1.25 : lm * 0.62) : tem ? 2.7 : 1;
      return [A[i] > 0.5 ? '#ece0c8' : '#ddcfb2', A[i] > 0.5 ? '#d8c7a4' : '#cbb891', 0.5, 1.4, fut ? l * 0.8 : l];
    });
    /* nós: um para cada coisa guardada, na altura da hora */
    const G = this.f.G;
    G.set(this.f.G0);
    if (mes)
      for (const [d, L] of this.porDia)
        for (const r of L) {
          const n =
              1 +
              (r.fotos?.length ? 1 : 0) +
              (r.audio ? 1 : 0) +
              (r.musica ? 1 : 0) +
              (r.texto || r.contexto ? 1 : 0) +
              (r.nome ? 1 : 0),
            s = 0.27 + (0.66 * horaDe(r.t)) / 24;
          for (let q = 0; q < Math.min(6, n); q++) {
            const j = Math.round((s + q * 0.045) * (M - 1));
            if (j < M) G[d * M + j] = 1.75;
          }
        }
    if (this.fio) for (let j = 0; j < M; j++) G[(N - 1) * M + j] = 1;
    this.f.luzCom('neutro');
  }
  tinge(ja) {
    const g = this.g;
    g.clearRect(0, 0, 366, HR);
    for (const [d, L] of this.porDia) {
      L.forEach((r, n) => {
        const cor = ATM[r.atm]?.marca || '#888',
          h = (horaDe(r.t) / 24) * HR,
          al = this.foco === d ? 13 : 9;
        g.globalAlpha = L.length > 1 ? 0.42 : 0.62;
        g.fillStyle = cor;
        g.fillRect(d, 0, 1, HR);
        for (let q = -al; q <= al; q++) {
          g.globalAlpha = Math.pow(1 - Math.abs(q) / (al + 1), 0.6);
          g.fillRect(d, Math.floor(h + q), 1, 1);
        }
      });
    }
    if (this.banho > 0.001) {
      const R = Math.pow(this.banho, 1.6) * 420,
        D = this.diaBanho;
      g.fillStyle = this.corBanho;
      for (let i = 0; i < 366; i++) {
        const q = Math.abs(i - D),
          a = sst(R, R - 26, q) * (this.banho > 0.97 ? 1 : 1);
        if (a > 0.003 && !(this.porDia.has(i) && this.banho < 0.5)) {
          g.globalAlpha = a;
          g.fillRect(i, 0, 1, HR);
        }
      }
    }
    g.globalAlpha = 1;
    this.f.tinge(this.tela, [0, 0.27, 366 / N, 0.66], { ja, desliza: 0.02 });
  }
  quadro(dt) {
    if (!this.ativo) return;
    const e = 1 - Math.exp(-dt * 5.5);
    this.i0 += (this.ai0 - this.i0) * e;
    this.sp = Math.exp(Math.log(this.sp) + (Math.log(this.asp) - Math.log(this.sp)) * e);
    for (let i = 0; i < N; i++) this.sels[i] += ((i === this.sel ? 1 : 0) - this.sels[i]) * (1 - Math.exp(-dt * 12));
    if (this.banho > 0) {
      this.banho = Math.max(0, this.banho - dt / 1.7);
      this.tinge(true);
    }
  }
  /* dia embaixo do dedo; perto de um dia com memória, ele puxa */
  diaEm(x, ima = 16) {
    const xw = ((x / this.f.W) * 2 - 1) * this.f.c.a,
      i = Math.round(this.i0 + xw / this.sp);
    let m = null,
      dm = ((ima / (this.f.W / 2)) * this.f.c.a) / this.sp;
    for (const d of this.porDia.keys()) {
      const q = Math.abs(d - (this.i0 + xw / this.sp));
      if (q < dm) {
        dm = q;
        m = d;
      }
    }
    if (m !== null) return m;
    const a = this.mes === null ? 0 : diaDe(new Date(this.ano, this.mes, 1)),
      b = this.mes === null ? this.dias - 1 : a + new Date(this.ano, this.mes + 1, 0).getDate() - 1;
    return Math.max(a, Math.min(b, i));
  }
  xDo(i) {
    return ((((i - this.ai0) * this.asp) / this.f.c.a + 1) / 2) * this.f.W;
  }
  costura(regs) {
    this.fio = regs
      ? regs
          .filter(r => new Date(r.t).getFullYear() === this.ano)
          .sort((a, b) => a.t - b.t)
          .map(r => ({ d: diaDe(r.t), h: horaDe(r.t) }))
      : null;
    if (this.fio && this.fio.length > 32) {
      const k = this.fio.length / 32;
      this.fio = Array.from({ length: 32 }, (_, i) => this.fio[Math.floor(i * k)]);
    }
  }
}
