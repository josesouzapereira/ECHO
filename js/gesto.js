/* O jeito do toque.
   Guarda o caminho do dedo, mede como ele foi feito e aponta a atmosfera que mais combina.
   O ECHO nunca diz o que a pessoa sente: ele só muda o que está na tela. Quem dá nome é ela. */

const U = 400; // 1 medida = 400 px de tela, mais ou menos a largura de um celular
const JANELA = 2600; // quanto do passado conta, em ms
const { exp, log2, abs, max, min, hypot, atan2, cos, sin, PI } = Math;
const acima = (x, a, b) => {
  const q = min(1, max(0, (x - a) / (b - a)));
  return q * q * (3 - 2 * q);
};
const abaixo = (x, a, b) => 1 - acima(x, a, b);
const entre = (x, a, b, c, d) => acima(x, a, b) * abaixo(x, c, d);

export class Mao {
  constructor() {
    this.riscos = [];
    this.vivos = new Map();
    this.meus = {};
  }
  limpa() {
    this.riscos = [];
    this.vivos.clear();
  }
  desce(id, x, y, t, W, H) {
    const r = { id, t0: t, t1: t, W, H, p: [[t, x, y]], vivo: true };
    this.riscos.push(r);
    this.vivos.set(id, r);
  }
  move(id, x, y, t) {
    const r = this.vivos.get(id);
    if (!r) return;
    const u = r.p[r.p.length - 1];
    if (t - u[0] < 7 && hypot(x - u[1], y - u[2]) < 6) return;
    r.p.push([t, x, y]);
    r.t1 = t;
  }
  sobe(id, t) {
    const r = this.vivos.get(id);
    if (!r) return;
    r.t1 = t;
    r.vivo = false;
    this.vivos.delete(id);
  }

  /* mede só o que aconteceu agora há pouco */
  mede(agora) {
    const de = agora - JANELA,
      f = {
        v: 0,
        seg: 0,
        vai: 0,
        eixo: 0,
        gira: 0,
        volta: 0,
        mx: 0,
        my: 0,
        para: 0,
        parado: 0,
        toques: 0,
        risco: 0,
        dedos: this.vivos.size,
        borda: 0,
        folga: 0,
        L: 0,
        Tp: 0,
        tempo: 0
      };
    let sx = 0,
      sy = 0,
      ax = 0,
      ay = 0,
      sl = 0,
      ns = 0,
      segs = 0,
      rev = 0,
      gs = 0,
      ga = 0,
      tPara = 0,
      tMexe = 0,
      ini = agora,
      dois = 0,
      som = 0,
      nr = 0,
      curtos = 0,
      ne = 0,
      e2 = 0;
    const R = this.riscos;
    while (R.length && !R[0].vivo && R[0].t1 < agora - 16000) R.shift();
    const usa = R.filter(r => (r.vivo ? agora : r.t1) > de);
    for (const r of usa) {
      const p = r.p;
      let A = null,
        F = null,
        h0 = null,
        L = 0;
      ini = min(ini, max(de, r.t0));
      if (r.t0 >= de) {
        f.toques++;
      }
      let ult = p[0];
      /* caminho suavizado, em passos iguais */
      let B = [p[0][1] / U, p[0][2] / U];
      for (let k = 1; k < p.length; k++) {
        const q = p[k],
          a = p[k - 1];
        if (q[0] < de) {
          ult = q;
          B = [q[1] / U, q[2] / U];
          continue;
        }
        const dx = (q[1] - a[1]) / U,
          dy = (q[2] - a[2]) / U,
          d = hypot(dx, dy),
          dt = max(1, q[0] - a[0]);
        if ((d / dt) * 1000 < 0.1) tPara += min(dt, 400);
        else {
          tMexe += min(dt, 120);
          f.L += d;
          L += d;
        }
        const X = q[1] / U,
          Y = q[2] / U;
        /* idas e voltas */
        if (!A) {
          A = [a[1] / U, a[2] / U];
          F = [X, Y];
        }
        const fx = F[0] - A[0],
          fy = F[1] - A[1],
          fl = hypot(fx, fy),
          px = X - F[0],
          py = Y - F[1],
          pl = hypot(px, py);
        if (hypot(X - A[0], Y - A[1]) >= fl) F = [X, Y];
        else if (pl > 0.012 && fx * px + fy * py < -0.25 * fl * pl) {
          rev++;
          segs += fl;
          ns++;
          const an = atan2(fy, fx);
          ax += cos(2 * an) * fl;
          ay += sin(2 * an) * fl;
          sl += fl;
          A = F;
          F = [X, Y];
        }
        /* rotação, a cada 0,03 de caminho */
        const bx = X - B[0],
          by = Y - B[1],
          bl = hypot(bx, by);
        if (bl > 0.03) {
          const h = atan2(by, bx);
          if (h0 !== null) {
            let e = h - h0;
            while (e > PI) e -= 2 * PI;
            while (e < -PI) e += 2 * PI;
            if (abs(e) < 2.3) {
              gs += e;
              ga += abs(e);
              e2 += e * e;
              ne++;
            }
          }
          h0 = h;
          B = [X, Y];
        }
        sx += dx;
        sy += dy;
        ult = q;
      }
      if (A && F) {
        const fx = F[0] - A[0],
          fy = F[1] - A[1],
          fl = hypot(fx, fy);
        if (fl > 0.008) {
          segs += fl;
          ns++;
          const an = atan2(fy, fx);
          ax += cos(2 * an) * fl;
          ay += sin(2 * an) * fl;
          sl += fl;
        }
      }
      if (r.vivo) {
        const q = min(agora - max(ult[0], de), JANELA);
        if (q > 60) tPara += q;
      }
      if (r.vivo || agora - r.t1 < 700) {
        const z = p[p.length - 1];
        let k = p.length - 1;
        while (k > 0 && hypot(p[k - 1][1] - z[1], p[k - 1][2] - z[2]) < U * 0.04) k--;
        f.parado = max(f.parado, ((r.vivo ? agora : r.t1) - p[k][0]) / 1000);
      }
      som += L;
      nr++;
      if (L < 0.13) curtos++;
      if (!r.vivo && L > 0.2 && agora - r.t1 < 1500) {
        const e = p[p.length - 1],
          b = p[max(0, p.length - 6)],
          vx = e[1] - b[1];
        if ((e[1] < r.W * 0.1 && vx < -3) || (e[1] > r.W * 0.9 && vx > 3)) f.borda = 1;
      }
      if (r.vivo) {
        const e = p[p.length - 1],
          b = p[max(0, p.length - 6)],
          vx = e[1] - b[1];
        if (L > 0.2 && ((e[1] < r.W * 0.07 && vx < -2) || (e[1] > r.W * 0.93 && vx > 2))) f.borda = 1;
      }
    }
    /* dois dedos ao mesmo tempo */
    for (const a of usa)
      for (const b of usa)
        if (a !== b) {
          const t0 = max(a.t0, b.t0, de),
            t1 = min(a.vivo ? agora : a.t1, b.vivo ? agora : b.t1);
          dois = max(dois, t1 - t0);
        }
    f.tempo = max(0.12, (agora - ini) / 1000);
    f.Tp = (tPara + tMexe) / 1000;
    f.v = tMexe ? f.L / (tMexe / 1000) : 0;
    f.seg = ns ? segs / ns : 0;
    f.volta = rev / f.tempo;
    f.eixo = sl ? 1 - hypot(ax, ay) / sl : 0;
    f.gira = ga > 0.5 ? abs(gs) / ga : 0;
    f.voltas = abs(gs) / (2 * PI);
    {
      const m = ne ? gs / ne : 0;
      f.solto = ne > 6 && m ? min(4, Math.sqrt(max(0, e2 / ne - m * m)) / abs(m)) : 4;
    }
    f.rodando = f.voltas / f.tempo;
    f.torto = f.L ? ga / f.L : 0;
    f.mx = f.L ? sx / f.L : 0;
    f.my = f.L ? sy / f.L : 0;
    f.para = f.Tp ? tPara / 1000 / f.Tp : 0;
    f.risco = nr ? som / nr : 0;
    f.curtos = nr ? curtos / nr : 0;
    f.ritmo = f.toques / f.tempo;
    f.dois = dois / 1000;
    f.folga = 1 - min(1, f.Tp / f.tempo);
    f.lv = log2(f.v + 0.03);
    return f;
  }

  /* quanto cada atmosfera combina com o gesto, de 0 a 1 */
  notas(f) {
    const n = {},
      lento = abaixo(f.v, 0.75, 1.35),
      rapido = acima(f.v, 0.95, 1.7),
      voando = acima(f.v, 1.9, 3.0);
    const reto = abaixo(f.eixo, 0.3, 0.62),
      comp = acima(f.seg, 0.22, 0.42),
      roda = acima(f.gira, 0.72, 0.9) * acima(f.voltas, 0.55, 0.95) * abaixo(f.solto, 0.75, 1.3),
      sozinho = abaixo(f.dois, 0.15, 0.4),
      poucas = abaixo(f.volta, 0.5, 1.1);
    const treme = acima(f.volta, 4.2, 6.5) * abaixo(f.seg, 0.085, 0.15),
      pics = acima(f.ritmo, 3.4, 4.8) * abaixo(f.risco, 0.07, 0.16) * acima(f.toques, 3, 5);
    n.vazio = acima(f.parado, 0.55, 1.0) * abaixo(f.toques, 2, 4) * sozinho;
    n.amor = max(
      acima(f.dois, 0.35, 0.75) * acima(f.L, 0.1, 0.3) * abaixo(f.v, 2.2, 3.6),
      roda * abaixo(f.rodando, 0.74, 1.0) * sozinho
    );
    n.ansiedade = max(treme, pics) * abaixo(f.dois, 0.5, 1);
    n.raiva = rapido * acima(f.volta, 2.2, 3.5) * entre(f.seg, 0.07, 0.13, 0.5, 0.72) * reto * (1 - treme) * sozinho;
    n.intensidade = voando * acima(f.seg, 0.4, 0.62) * (1 - 0.8 * n.raiva) * (1 - roda) * sozinho;
    n.alegria =
      max(
        roda * acima(f.rodando, 0.76, 1.0),
        entre(f.v, 1.0, 1.7, 5.5, 8) *
          acima(-f.my, 0.4, 0.65) *
          acima(f.toques, 1.4, 2.4) *
          entre(f.risco, 0.08, 0.16, 1.0, 1.5)
      ) * sozinho;
    n.confusao =
      entre(f.v, 0.5, 0.85, 5, 8) *
      acima(f.torto, 2.3, 3.4) *
      max(abaixo(f.gira, 0.78, 0.94), acima(f.solto, 0.8, 1.3)) *
      acima(f.L, 0.7, 1.3) *
      acima(f.seg, 0.13, 0.22) *
      (1 - treme) *
      abaixo(f.toques, 4, 7) *
      sozinho;
    n.nostalgia =
      entre(f.v, 0.1, 0.22, 1.35, 2.0) *
      entre(f.volta, 0.08, 0.3, 2.5, 3.6) *
      acima(f.seg, 0.13, 0.25) *
      reto *
      abaixo(f.torto, 2.2, 3.4) *
      acima(f.L, 0.28, 0.55) *
      (1 - roda) *
      sozinho;
    n.medo =
      entre(f.ritmo, 0.7, 1.15, 3.2, 4.4) *
      acima(f.toques, 2, 3) *
      acima(f.curtos, 0.5, 0.8) *
      abaixo(f.risco, 0.09, 0.17) *
      (1 - treme) *
      abaixo(f.parado, 0.6, 1) *
      abaixo(abs(f.my) * acima(f.risco, 0.04, 0.07), 0.5, 0.85) *
      sozinho;
    n.saudade = lento * acima(abs(f.mx), 0.66, 0.84) * f.borda * acima(f.L, 0.4, 0.7) * poucas * sozinho * 1.05;
    n.esperanca = lento * acima(-f.my, 0.6, 0.8) * comp * acima(f.L, 0.3, 0.55) * poucas * sozinho;
    n.melancolia = lento * acima(f.my, 0.6, 0.8) * acima(f.risco, 0.3, 0.46) * acima(f.L, 0.34, 0.6) * poucas * sozinho;
    n.cansaco =
      abaixo(f.v, 0.55, 1.0) *
      acima(f.my, 0.45, 0.72) *
      entre(f.risco, 0.025, 0.055, 0.3, 0.44) *
      acima(f.toques, 1.2, 2) *
      sozinho;
    n.tranquilidade =
      lento *
      comp *
      acima(f.L, 0.45, 0.8) *
      abaixo(abs(f.my), 0.42, 0.66) *
      abaixo(f.volta, 0.8, 1.7) *
      (1 - 0.85 * f.borda) *
      (1 - roda) *
      (1 - 0.9 * n.nostalgia) *
      abaixo(f.torto, 2.6, 4.4) *
      sozinho;
    /* o que a pessoa ensinou vale mais do que o que veio pronto */
    let M = 0;
    const meu = {};
    for (const k in this.meus) {
      meu[k] = Math.max(...this.meus[k].map(a => perto(vetor(f), a)));
      M = max(M, meu[k]);
    }
    if (M) for (const k in n) n[k] = k in meu ? max(meu[k] * 1.12, n[k] * 0.5) : n[k] * (1 - 0.82 * M);
    return n;
  }
  /* a pessoa ensina o próprio gesto */
  ensina(nome, vetores) {
    if (vetores && vetores.length) this.meus[nome] = vetores;
    else delete this.meus[nome];
  }

  /* o gesto que será guardado: o último trecho contínuo, com as pausas longas encurtadas */
  frase(agora) {
    let R = this.riscos.filter(r => r.p.length),
      i = R.length - 1;
    if (i < 0) return null;
    while (i > 0 && R[i].t0 - max(...R.slice(0, i).map(r => r.t1)) < 2600 && R[R.length - 1].t1 - R[i - 1].t0 < 12000) i--;
    R = R.slice(i);
    const t0 = R[0].t0;
    let corte = 0,
      fim = R[0].t1;
    const saida = [];
    for (const r of R) {
      const vao = r.t0 - fim;
      if (vao > 700) corte += vao - 700;
      fim = max(fim, r.vivo ? agora : r.t1);
      const pts = [];
      let ult = -99;
      r.p.forEach((q, k) => {
        const t = Math.round(q[0] - t0 - corte);
        if (t - ult >= 15 || k === r.p.length - 1) {
          pts.push([t, +(q[1] / r.W).toFixed(4), +(q[2] / r.H).toFixed(4)]);
          ult = t;
        }
      });
      const f = Math.round((r.vivo ? agora : r.t1) - t0 - corte);
      const e = pts[pts.length - 1];
      if (f - e[0] > 60) pts.push([f, e[1], e[2]]);
      saida.push(pts);
    }
    return saida;
  }
}

/* resumo numérico do gesto, para comparar com os que a pessoa ensinou */
export function vetor(f) {
  return [
    f.lv * 0.55,
    log2(f.seg + 0.03) * 0.5,
    log2(1 + f.volta) * 0.75,
    f.eixo * 1.3,
    f.gira * acima(f.voltas, 0.4, 0.9) * 1.4,
    abs(f.mx) * 1.1,
    f.my * 1.6,
    f.para * 1.0,
    log2(1 + f.ritmo) * 0.7,
    log2(f.risco + 0.05) * 0.35,
    min(1, f.dois) * 2.2,
    f.borda * 0.8
  ];
}
function perto(a, b) {
  let s = 0;
  for (let k = 0; k < a.length; k++) s += (a[k] - b[k]) * (a[k] - b[k]);
  return exp(-s / 1.5);
}

/* Quem decide a hora de mudar: junta certeza enquanto o gesto continua. */
export class Decide {
  constructor() {
    this.zera();
  }
  zera() {
    this.nome = null;
    this.c = 0;
    this.f = null;
  }
  passo(mao, agora, dt, atual) {
    const f = (this.f = mao.mede(agora)),
      n = (this.n = mao.notas(f));
    let a = null,
      va = 0,
      vb = 0;
    for (const k in n)
      if (n[k] > va) {
        vb = va;
        va = n[k];
        a = k;
      } else if (n[k] > vb) vb = n[k];
    const mexe = mao.vivos.size > 0 || f.ritmo > 0;
    if (!a || va < 0.22) {
      this.c = max(0, this.c - dt * 1.1);
      return { nome: this.nome, c: this.c };
    }
    if (a !== this.nome) {
      if (this.c > 0.12) {
        this.c -= dt * 3.2;
        return { nome: this.nome, c: this.c };
      }
      this.nome = a;
      this.c = 0;
    }
    if (mexe)
      this.c +=
        dt *
        (1.15 + (a === 'vazio' ? 1.4 : a === 'raiva' || a === 'ansiedade' ? 0.7 : 0)) *
        va *
        (0.45 + 0.55 * min(1, (va - vb) / 0.35));
    this.c = min(1.2, this.c);
    const muda = this.c >= 1 && a !== atual;
    if (muda) this.c = 1.2;
    return { nome: a, c: min(1, this.c), muda };
  }
}

/* O eco: depois que a mão sai, o gesto volta, cada vez mais fraco. */
export class Eco {
  constructor(fios) {
    this.fios = fios;
    this.fila = [];
    this.ids = new Set();
  }
  para() {
    this.fila = [];
    for (const id of this.ids) this.fios.solta(id);
    this.ids.clear();
  }
  /* riscos: [[t,x,y],...] com x e y de 0 a 1 */
  toca(riscos, { atraso = 420, volta = 0.5, vezes = 3, forca = 1, vel = 1, ao = null } = {}) {
    if (!riscos.length) return 0;
    let t = atraso,
      f = forca;
    const dur = max(...riscos.map(r => r[r.length - 1][0])) / vel;
    const agora = this.t || 0;
    for (let k = 0; k < vezes && f > 0.1; k++) {
      this.fila.push({ ini: agora + t, f, riscos, vel, n: k, dur, ao });
      t += dur + atraso;
      f *= volta;
    }
    return t;
  }
  anda(dt) {
    this.t = (this.t || 0) + dt * 1000;
    const W = this.fios.W,
      H = this.fios.H;
    for (const e of this.fila) {
      const q = (this.t - e.ini) * e.vel;
      if (q < 0) continue;
      e.riscos.forEach((r, k) => {
        const id = 'eco' + e.n + '_' + e.ini + '_' + k,
          a = r[0][0],
          b = r[r.length - 1][0];
        if (q >= a && q <= b + 20) {
          let j = e['j' + k] || 0;
          while (j < r.length - 1 && r[j + 1][0] < q) j++;
          e['j' + k] = j;
          const p = r[j],
            s = r[min(j + 1, r.length - 1)],
            m = s[0] > p[0] ? min(1, (q - p[0]) / (s[0] - p[0])) : 0;
          this.fios.dedo(id, (p[1] + (s[1] - p[1]) * m) * W, (p[2] + (s[2] - p[2]) * m) * H, e.f);
          this.ids.add(id);
          if (e.ao) e.ao(p[1] + (s[1] - p[1]) * m, p[2] + (s[2] - p[2]) * m, e.f);
        } else if (this.ids.has(id)) {
          this.fios.solta(id);
          this.ids.delete(id);
        }
      });
      if (q > e.dur * e.vel + 40) e.fim = true;
    }
    if (this.fila.some(e => e.fim)) {
      for (const e of this.fila)
        if (e.fim)
          e.riscos.forEach((r, k) => {
            const id = 'eco' + e.n + '_' + e.ini + '_' + k;
            this.fios.solta(id);
            this.ids.delete(id);
          });
      this.fila = this.fila.filter(e => !e.fim);
    }
  }
  get vivo() {
    return this.fila.length > 0;
  }
}
