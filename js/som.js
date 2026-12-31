/* O som ambiente. Tudo é corda: vento passando em fios esticados, como numa harpa eólica,
   mais o ar do lugar e, às vezes, um fio beliscado. Nada é gravação; o aparelho toca na hora. */

const st = (n, b = 110) => b * Math.pow(2, n / 12); // semitons acima do lá grave
/* tons: cordas | q: nitidez | raj: [duração mín, máx] das rajadas em s | ar: [corte, q, nível, balanço s] | grave: [Hz, nível]
   belisca: [de, até] s entre toques, nível | verb: sala | lp: abafado | ganho */
export const SONS = {
  neutro: {
    tons: [-7, 0, 5, 12, 17],
    q: 90,
    raj: [5, 9],
    corda: 0.3,
    ar: [320, 0.5, 0.1, 11],
    grave: [73.4, 0.021],
    belisca: null,
    verb: 0.5,
    lp: 2600,
    ganho: 1.633
  },
  tranquilidade: {
    tons: [-7, 0, 5, 9, 12, 14, 17],
    q: 130,
    raj: [6, 11],
    corda: 0.5,
    ar: [480, 0.4, 0.22, 9],
    grave: [73.4, 0.042],
    belisca: null,
    verb: 0.6,
    lp: 2400,
    ganho: 1.216
  },
  alegria: {
    tons: [12, 16, 19, 21, 24, 26, 31],
    q: 70,
    raj: [2, 4],
    corda: 0.2,
    ar: [1800, 0.4, 0.05, 3],
    grave: [110, 0.025],
    belisca: [0.16, 0.55, 0.55],
    verb: 0.35,
    lp: 7000,
    ganho: 0.871
  },
  melancolia: {
    tons: [-7, 0, 3, 8, 12, 17, 19],
    q: 150,
    raj: [7, 13],
    corda: 0.5,
    ar: [3200, 0.3, 0.07, 13],
    grave: [73.4, 0.05],
    belisca: [4, 9, 0.2],
    verb: 0.7,
    lp: 1700,
    ganho: 1.202
  },
  intensidade: {
    tons: [-17, -5, 2, 7, 14, 19],
    q: 60,
    raj: [1, 2.4],
    corda: 0.55,
    ar: [700, 0.8, 0.12, 2.2],
    grave: [41.2, 0.126],
    belisca: [0.1, 0.22, 0.22],
    treme: 7.2,
    verb: 0.4,
    lp: 4200,
    ganho: 0.809
  },
  confusao: {
    tons: [3, 4, 9, 10, 14, 17, 18],
    q: 80,
    raj: [0.7, 3],
    corda: 0.42,
    ar: [900, 1.2, 0.12, 1.7],
    grave: [65.4, 0.029],
    belisca: [0.25, 1.6, 0.3],
    solto: 1,
    verb: 0.5,
    lp: 3400,
    ganho: 1.511
  },
  nostalgia: {
    tons: [-4, 3, 7, 12, 15, 22],
    q: 110,
    raj: [4, 8],
    corda: 0.42,
    ar: [1200, 0.3, 0.05, 7],
    grave: [87.3, 0.034],
    belisca: [1.2, 3.4, 0.3],
    ondula: 14,
    chia: 1,
    verb: 0.45,
    lp: 1900,
    ganho: 1.531
  },
  raiva: {
    tons: [-12, -11, -6, 0, 1, 12],
    q: 26,
    raj: [0.4, 1.6],
    corda: 0.6,
    ar: [260, 1.0, 0.22, 1.1],
    grave: [55, 0.143],
    aspero: 1,
    treme: 13,
    belisca: null,
    verb: 0.25,
    lp: 2400,
    ganho: 0.456
  },
  medo: {
    tons: [31, 32, 38, 43],
    q: 260,
    raj: [3, 8],
    corda: 0.16,
    ar: [180, 0.7, 0.1, 12],
    grave: [41.2, 0.084],
    belisca: [5, 13, 0.12],
    verb: 0.85,
    lp: 6000,
    ganho: 0.813
  },
  ansiedade: {
    tons: [10, 11, 22, 23],
    q: 90,
    raj: [0.5, 1.4],
    corda: 0.22,
    ar: [2400, 0.8, 0.05, 0.9],
    grave: [98, 0.021],
    repete: 8.3,
    verb: 0.2,
    lp: 4600,
    ganho: 2.627
  },
  vazio: {
    tons: [5, 12],
    q: 240,
    raj: [9, 15],
    corda: 0.07,
    ar: [220, 0.4, 0.11, 15],
    grave: [55, 0.013],
    belisca: [8, 14, 0.2],
    verb: 0.95,
    lp: 3000,
    ganho: 1.622
  },
  amor: {
    tons: [-5, 2, 7, 11, 14, 16, 21],
    q: 110,
    raj: [4, 7],
    corda: 0.52,
    ar: [420, 0.4, 0.07, 8],
    grave: [82.4, 0.05],
    par: 5,
    belisca: [2.2, 5, 0.16],
    verb: 0.5,
    lp: 2300,
    ganho: 1.38
  },
  saudade: {
    tons: [0, 7, 12, 14, 15, 19, 22],
    q: 130,
    raj: [6, 10],
    corda: 0.55,
    ar: [760, 1.4, 0.2, 6],
    grave: [55, 0.055],
    belisca: null,
    verb: 0.75,
    lp: 1900,
    ganho: 1.161
  },
  esperanca: {
    tons: [-2, 5, 10, 12, 14, 17, 21, 24],
    q: 100,
    raj: [4, 8],
    corda: 0.34,
    ar: [4200, 0.3, 0.05, 5],
    grave: [98, 0.029],
    belisca: [0.6, 1.5, 0.32],
    sobe: 1,
    verb: 0.55,
    lp: 5200,
    ganho: 1.462
  },
  cansaco: {
    tons: [-9, -2, 1, 6, 10],
    q: 90,
    raj: [8, 14],
    corda: 0.5,
    ar: [240, 0.4, 0.16, 14],
    grave: [65.4, 0.059],
    cai: 34,
    belisca: null,
    verb: 0.5,
    lp: 850,
    ganho: 1.049
  }
};
const CORDAS = 8;

export class Som {
  constructor(ctx) {
    this.ctx = ctx || null;
    this.ligado = false;
    this.nome = 'neutro';
    this.vol = 1;
    this.baixa = 1;
  }
  prepara() {
    if (this.pronto) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx) {
      if (!C) return;
      this.sessao('ambient');
      this.ctx = new C({ latencyHint: 'playback' });
    }
    const x = this.ctx,
      sr = x.sampleRate,
      G = v => {
        const g = x.createGain();
        g.gain.value = v;
        return g;
      };
    /* ruído rosa em laço */
    const nb = x.createBuffer(2, sr * 7, sr);
    let sem = 9;
    const rnd = () => (sem = (sem * 16807) % 2147483647) / 1073741823.5 - 1;
    for (let c = 0; c < 2; c++) {
      const d = nb.getChannelData(c);
      let a = 0,
        b = 0,
        e = 0;
      for (let i = 0; i < d.length; i++) {
        const w = rnd();
        a = 0.99765 * a + w * 0.099046;
        b = 0.963 * b + w * 0.2965164;
        e = 0.57 * e + w * 1.0526913;
        d[i] = (a + b + e + w * 0.1848) * 0.11;
      }
      const n = 4000;
      for (let i = 0; i < n; i++) {
        const q = i / n;
        d[i] = d[i] * q + d[d.length - n + i] * (1 - q);
      }
    }
    this.ruido = x.createBufferSource();
    this.ruido.buffer = nb;
    this.ruido.loop = true;
    this.ruido.loopEnd = 7 - 4000 / sr;
    /* um fio beliscado, calculado uma vez */
    const kb = x.createBuffer(1, sr * 3, sr),
      k = kb.getChannelData(0),
      P = Math.round(sr / 220),
      an = new Float32Array(P);
    for (let i = 0; i < P; i++) an[i] = rnd() * (0.5 + 0.5 * Math.sin((i / P) * Math.PI));
    for (let r = 0; r < 3; r++) for (let i = 0; i < P; i++) an[i] = (an[i] + an[(i + 1) % P]) * 0.5;
    let ul = 0;
    for (let i = 0; i < k.length; i++) {
      const j = i % P,
        v = an[j];
      an[j] = 0.4988 * (v + ul);
      ul = v;
      k[i] = v * Math.min(1, i / 40) * Math.pow(1 - i / k.length, 1.4) * 1.8;
    }
    this.fio = kb;
    /* sala */
    const ir = x.createBuffer(2, sr * 3.4, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let y = 0;
      for (let i = 0; i < d.length; i++) {
        const q = i / d.length,
          ab = 0.12 + 0.5 * q;
        y += (rnd() - y) * (1 - ab * 0.9);
        d[i] = y * Math.pow(1 - q, 2.6) * (i < sr * 0.012 ? 0 : 1);
      }
    }
    this.fim = G(0);
    this.lp = x.createBiquadFilter();
    this.lp.type = 'lowpass';
    this.lp.frequency.value = 2400;
    this.lp.Q.value = 0.3;
    this.seco = G(0.9);
    this.verb = G(0.5);
    const cv = x.createConvolver();
    cv.buffer = ir;
    this.lim = x.createDynamicsCompressor();
    this.lim.threshold.value = -16;
    this.lim.ratio.value = 6;
    this.lim.knee.value = 12;
    this.lim.attack.value = 0.01;
    this.lim.release.value = 0.3;
    this.bus = G(0.5);
    this.bus.connect(this.lp);
    this.lp.connect(this.seco);
    this.lp.connect(cv);
    cv.connect(this.verb);
    this.seco.connect(this.lim);
    this.verb.connect(this.lim);
    this.lim.connect(this.fim);
    this.fim.connect(x.destination);
    /* aspereza, para a raiva */
    this.asp = x.createWaveShaper();
    const cu = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const v = i / 512 - 1;
      cu[i] = Math.tanh(v * 5) * 0.7;
    }
    this.asp.curve = cu;
    this.aspE = G(0);
    this.aspS = G(0.3);
    this.aspE.connect(this.asp);
    this.asp.connect(this.aspS);
    this.aspS.connect(this.bus);
    this.cordaBus = G(1);
    this.cordaBus.connect(this.bus);
    this.cordaBus.connect(this.aspE);
    /* tremor */
    this.trem = x.createOscillator();
    this.trem.type = 'sine';
    this.trem.frequency.value = 7;
    this.tremG = G(0);
    this.trem.connect(this.tremG);
    this.tremG.connect(this.cordaBus.gain);
    this.trem.start();
    this.cordas = [];
    for (let i = 0; i < CORDAS; i++) {
      const f1 = x.createBiquadFilter(),
        f2 = x.createBiquadFilter();
      f1.type = f2.type = 'bandpass';
      const g = G(0),
        h = G(0.35),
        p = x.createStereoPanner ? x.createStereoPanner() : G(1);
      if (p.pan) p.pan.value = (i % 2 ? 1 : -1) * (0.15 + 0.09 * i);
      this.ruido.connect(f1);
      this.ruido.connect(f2);
      f1.connect(g);
      f2.connect(h);
      h.connect(g);
      g.connect(p);
      p.connect(this.cordaBus);
      this.cordas.push({ f1, f2, g, h, livre: 0 });
    }
    this.arF = x.createBiquadFilter();
    this.arF.type = 'lowpass';
    this.arG = G(0);
    this.ruido.connect(this.arF);
    this.arF.connect(this.arG);
    this.arG.connect(this.bus);
    this.gr = [x.createOscillator(), x.createOscillator()];
    this.grG = G(0);
    this.gr.forEach((o, i) => {
      o.type = i ? 'sine' : 'triangle';
      o.connect(this.grG);
      o.start();
    });
    this.grG.connect(this.bus);
    this.grG.connect(this.aspE);
    this.ruido.start();
    this.ate = x.currentTime;
    this.pronto = true;
    this.aplica(this.nome, 0.1);
  }
  /* 'ambient' toca por cima da música que já estiver tocando e respeita a chave de silêncio do iPhone */
  sessao(t) {
    try {
      if (navigator.audioSession) navigator.audioSession.type = t;
    } catch {}
  }
  liga() {
    this.prepara();
    if (!this.pronto) return;
    this.ligado = true;
    if (this.ctx.state !== 'running') this.ctx.resume?.();
    this.volume(3);
    this.laco();
  }
  desliga() {
    this.ligado = false;
    if (!this.pronto) return;
    this.volume(0.8);
    clearTimeout(this.tm);
    setTimeout(() => {
      if (!this.ligado) this.ctx.suspend?.();
    }, 1600);
  }
  volume(dur = 1) {
    const v = this.ligado ? 0.9 * this.vol * this.baixa * SONS[this.nome].ganho : 0;
    this.fim.gain.setTargetAtTime(v, this.ctx.currentTime, dur / 3);
  }
  abaixa(k, dur = 0.8) {
    this.baixa = k;
    if (this.pronto) this.volume(dur);
  }
  vai(nome, dur = 2.4) {
    this.nome = SONS[nome] ? nome : 'neutro';
    if (this.pronto) {
      this.aplica(this.nome, dur);
      this.volume(dur);
    }
  }
  aplica(nome, dur) {
    const s = SONS[nome],
      t = this.ctx.currentTime,
      k = dur / 3,
      vai = (p, v, q = k) => {
        p.cancelScheduledValues(t);
        p.setTargetAtTime(v, t, Math.max(0.02, q));
      };
    vai(this.lp.frequency, s.lp);
    vai(this.verb.gain, s.verb);
    vai(this.arF.frequency, s.ar[0]);
    vai(this.arF.Q, s.ar[1]);
    vai(this.grG.gain, s.grave[1]);
    vai(this.gr[0].frequency, s.grave[0]);
    vai(this.gr[1].frequency, s.grave[0] * (s.par ? 1.006 : 2.003));
    vai(this.aspE.gain, s.aspero ? 1.4 : 0);
    vai(this.tremG.gain, s.treme ? 0.42 : 0);
    if (s.treme) vai(this.trem.frequency, s.treme);
    this.cordas.forEach((c, i) => {
      const n = s.tons[i % s.tons.length],
        f = st(n) * (s.par && i & 1 ? 1.004 : 1);
      c.hz = f;
      vai(c.f1.frequency, f);
      vai(c.f2.frequency, f * (i % 3 ? 2 : 3));
      vai(c.f1.Q, s.q);
      vai(c.f2.Q, s.q * 1.1);
      c.g.gain.cancelScheduledValues(t);
      c.g.gain.setTargetAtTime(0, t, k * 0.6);
      c.livre = t + dur * 0.35 + i * 0.22;
    });
    this.arT = t;
    this.bel = t + dur * 0.5;
    this.rep = t + dur * 0.4;
    this.chi = t + dur * 0.5;
    this.ate = Math.max(this.ate || 0, t);
    this.subida = 0;
  }
  /* escreve o futuro próximo: rajadas, toques, chiado */
  agenda(ate) {
    const s = SONS[this.nome],
      x = this.ctx,
      a = (p, q) => p + Math.random() * (q - p),
      amp = Math.sqrt(s.q) * 0.115 * s.corda;
    this.cordas.forEach((c, i) => {
      while (c.livre < ate) {
        const d = a(s.raj[0], s.raj[1]),
          pico = (amp * a(0.35, 1) * (i < 2 ? 1.1 : 0.9)) / Math.pow(c.hz / 110, 0.18),
          t = c.livre;
        c.g.gain.setTargetAtTime(pico, t, d * 0.22);
        c.g.gain.setTargetAtTime(pico * 0.06, t + d * 0.55, d * 0.2);
        if (s.ondula || s.cai || s.solto) {
          const de = s.cai ? -s.cai : s.solto ? a(-45, 45) : a(-s.ondula, s.ondula);
          c.f1.detune.setTargetAtTime(de, t, d * 0.3);
          c.f2.detune.setTargetAtTime(de, t, d * 0.3);
          if (s.cai) {
            c.f1.detune.setTargetAtTime(8, t + d * 0.9, 0.3);
            c.f2.detune.setTargetAtTime(8, t + d * 0.9, 0.3);
          }
        } else {
          c.f1.detune.setTargetAtTime(a(-4, 4), t, 1);
          c.f2.detune.setTargetAtTime(a(-4, 4), t, 1);
        }
        c.livre = t + d * a(0.75, 1.25);
      }
    });
    while (this.arT < ate) {
      const d = s.ar[3] * a(0.35, 0.65),
        n = s.ar[2] * a(0.45, 1.15);
      this.arG.gain.setTargetAtTime(n, this.arT, d * 0.4);
      if (s.ar[1] > 1) this.arF.frequency.setTargetAtTime(s.ar[0] * a(0.6, 1.6), this.arT, d * 0.5);
      this.arT += d;
    }
    if (s.belisca)
      while (this.bel < ate) {
        let n;
        if (s.sobe) {
          n = s.tons[this.subida++ % s.tons.length] + 12 * (this.subida % 3 === 0 ? 1 : 0);
        } else n = s.tons[Math.floor(Math.random() * s.tons.length)] + (Math.random() < 0.25 ? 12 : 0);
        this.toque(n, this.bel, s.belisca[2] * a(0.45, 1), a(-0.6, 0.6), s);
        this.bel += a(s.belisca[0], s.belisca[1]) * (Math.random() < 0.12 ? 2.4 : 1);
      }
    if (s.repete)
      while (this.rep < ate) {
        const v = 0.5 + 0.5 * Math.sin(this.rep * 1.7) * Math.sin(this.rep * 0.63);
        this.toque(
          s.tons[Math.floor(this.rep * 1.3) % 2] + 12,
          this.rep,
          0.2 * v * a(0.6, 1),
          Math.sin(this.rep * 3) * 0.5,
          s,
          0.16
        );
        this.rep += (1 / s.repete) * a(0.84, 1.2);
      }
    if (s.chia)
      while (this.chi < ate) {
        const b = x.createBufferSource(),
          g = x.createGain(),
          f = x.createBiquadFilter();
        b.buffer = this.ruido.buffer;
        f.type = 'highpass';
        f.frequency.value = 1400;
        g.gain.setValueAtTime(0, this.chi);
        g.gain.linearRampToValueAtTime(a(0.02, 0.22), this.chi + 0.001);
        g.gain.exponentialRampToValueAtTime(0.0005, this.chi + a(0.004, 0.016));
        b.connect(f);
        f.connect(g);
        g.connect(this.lim);
        b.start(this.chi, a(0, 5), 0.03);
        this.chi += Math.pow(Math.random(), 2.2) * 0.7 + 0.02;
      }
  }
  toque(n, t, v, pan, s, dur = 2.6) {
    const x = this.ctx,
      b = x.createBufferSource(),
      g = x.createGain(),
      p = x.createStereoPanner ? x.createStereoPanner() : null;
    b.buffer = this.fio;
    b.playbackRate.value = st(n) / 220;
    if (s.ondula) b.detune?.setValueAtTime((Math.random() - 0.5) * 2 * s.ondula, t);
    g.gain.setValueAtTime(v, t);
    if (dur < 1) g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    b.connect(g);
    if (p) {
      p.pan.value = pan;
      g.connect(p);
      p.connect(this.bus);
    } else g.connect(this.bus);
    b.start(t);
    b.stop(t + Math.min(dur, 2.9));
  }
  laco() {
    clearTimeout(this.tm);
    if (!this.ligado) return;
    if (this.ctx.state === 'running') this.agenda(this.ctx.currentTime + 1.6);
    this.tm = setTimeout(() => this.laco(), 500);
  }
  acorda() {
    if (this.ligado && this.ctx && this.ctx.state !== 'running') this.ctx.resume?.();
  }
}
