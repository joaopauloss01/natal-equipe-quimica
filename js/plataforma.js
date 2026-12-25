/* -------------------------------------------------------------------
 * Missão Natal Químico — Motor da fase de plataforma (sem DOM, sem canvas)
 *
 * Passo fixo de 1/120 s: a física é a mesma em qualquer celular e pode ser
 * testada fora do navegador (testes/logica.js prova que cada fase tem saída).
 * Unidades: 1 bloco = 20; y cresce para baixo; altura 0 = chão (y = 300).
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";

  const T = 20;
  const Y0 = 300;
  const PASSO = 1 / 120;
  const FIS = {
    vmax: 172, acel: 1300, freio: 1500, acelAr: 950, acelGelo: 340, freioGelo: 110,
    grav: 1060, pulo: -402, corte: 0.45, coiote: 0.1, buffer: 0.13, terminal: 470,
    mola: -640, meia: 9, alt: 34, inv: 1.5
  };

  /* ---------------------------------------------------------------
   * Obra: montagem de uma fase por trechos, da esquerda para a direita.
   * `dx` conta em blocos a partir do começo do último trecho de chão;
   * `alt` conta em blocos acima do chão 0.
   * ------------------------------------------------------------- */
  class Obra {
    constructor() {
      Object.assign(this, {
        x: 0, p: 0, solidos: [], plats: [], fossos: [], mols: [], blocos: [], dados: [], inimigos: [],
        espinhos: [], jatos: [], pingentes: [], bracos: [], molas: [], bandeiras: [], guardas: [], placas: [],
        cofres: [], cristais: [], portas: [], modulos: [], estacao: null, medidor: null
      });
    }
    _y(alt) { return Y0 - alt * T; }
    _x(dx) { return this.p + dx * T; }
    chao(n, alt = 0, op = {}) {
      this.p = this.x;
      this.solidos.push({ x: this.x, y: this._y(alt), w: n * T, h: 340 - this._y(alt) + 60, tipo: op.tipo || "neve", v: op.v || 0 });
      this.x += n * T;
      return this;
    }
    fosso(n, tipo = "vazio") {
      this.p = this.x;
      this.fossos.push({ x: this.x, w: n * T, tipo });
      this.x += n * T;
      return this;
    }
    solido(dx, alt, w, h, tipo = "pedra") { this.solidos.push({ x: this._x(dx), y: this._y(alt), w: w * T, h: h * T, tipo, v: 0 }); return this; }
    plat(dx, alt, w, op = {}) {
      this.plats.push({ x0: this._x(dx), y0: this._y(alt), w: w * T, h: 10, mx: (op.mx || 0) * T, my: (op.my || 0) * T, per: op.per || 3, fase: op.fase || 0, cai: !!op.cai, pisca: op.pisca || null, tipo: op.tipo || "" });
      return this;
    }
    mol(dx, alt) { this.mols.push({ x: this._x(dx), y: this._y(alt) }); return this; }
    fila(dx, alt, n, passo = 1.5) { for (let i = 0; i < n; i++) this.mol(dx + i * passo, alt); return this; }
    arco(dx, alt, n, larg) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; this.mol(dx + u * larg, alt + Math.sin(u * Math.PI) * 1.6); } return this; }
    bloco(dx, alt, premio) { this.blocos.push({ x: this._x(dx), y: this._y(alt), w: 28, h: 28, premio }); return this; }
    dado(dx, alt, tipo = "rota") { this.dados.push({ x: this._x(dx), y: this._y(alt), tipo }); return this; }
    ini(dx, alt, ate, v = 45, tipo = "anda") { this.inimigos.push({ x0: this._x(dx), y: this._y(alt), dist: ate * T, v, tipo }); return this; }
    voa(dx, alt, ampl, per = 2.6, mx = 0) { this.inimigos.push({ x0: this._x(dx), y: this._y(alt), dist: mx * T, ampl: ampl * T, per, tipo: "voa" }); return this; }
    espinho(dx, alt, w) { this.espinhos.push({ x: this._x(dx), y: this._y(alt) - 9, w: w * T, h: 9 }); return this; }
    jato(dx, alt, h, per = 2.6, on = 1.1, fase = 0) { this.jatos.push({ x: this._x(dx), y: this._y(alt), w: 18, h: h * T, per, on, fase }); return this; }
    pingente(dx, alt) { this.pingentes.push({ x: this._x(dx), y0: this._y(alt) }); return this; }
    braco(dx, alt, raio, n = 1, vel = 2.2, fase = 0) { this.bracos.push({ x: this._x(dx), y: this._y(alt), raio: raio * T, n, vel, fase }); return this; }
    mola(dx, alt) { this.molas.push({ x: this._x(dx), y: this._y(alt) - 10, w: 26, h: 10 }); return this; }
    bandeira(dx, alt = 0) { this.bandeiras.push({ x: this._x(dx), y: this._y(alt) }); return this; }
    guarda(key, dx = 6) { this.guardas.push({ key, x: this._x(dx), y: this._y(0) }); return this; }
    placa(dx, alt, texto) { this.placas.push({ x: this._x(dx), y: this._y(alt), texto }); return this; }
    // Nicho com um dado preso atrás de gelo: abre com o Pulso térmico
    cofre(dx, alt) {
      const x = this._x(dx), y = this._y(alt);
      this.solidos.push({ x: x - 8, y: y - 62, w: 78, h: 14, tipo: "pedra", v: 0 });
      this.solidos.push({ x: x + 56, y: y - 48, w: 14, h: 48, tipo: "pedra", v: 0 });
      this.solidos.push({ x: x - 8, y: y - 48, w: 14, h: 48, tipo: "gelo-porta", v: 0 });
      this.cofres.push({ x: x + 30, y: y - 20 });
      this.dados.push({ x: x + 31, y: y - 20, tipo: "gelo" });
      return this;
    }
    cristal(dx, alt = 0, h = 2) { this.cristais.push({ x: this._x(dx), y: this._y(alt) - h * T, w: 26, h: h * T }); return this; }
    porta(dx, precisa) { this.portas.push({ x: this._x(dx), y: 0, w: 14, h: Y0, precisa, de: this._x(0) }); return this; }
    pronta() {
      const { x, p, ...resto } = this; void p;
      return { ...resto, larg: x };
    }
  }

  /* ---------------------------------------------------------------
   * Estado e regras
   * ------------------------------------------------------------- */
  const posPlat = (pl, t) => {
    const s = pl.mx || pl.my ? Math.sin((t / pl.per) * Math.PI * 2 + pl.fase) : 0;
    return { x: pl.x0 + pl.mx * s, y: pl.y0 + pl.my * s };
  };
  const platLigada = (pl, t) => {
    if (!pl.pisca) return true;
    const [on, off, fase] = pl.pisca;
    return ((t + (fase || 0)) % (on + off)) < on;
  };
  const jatoLigado = (j, t) => ((t + j.fase) % j.per) < j.on;
  function posInimigo(e, i, t) {
    if (e.tipo === "voa") {
      const w = (t / e.per) * Math.PI * 2 + i * 1.7;
      return { x: e.x0 + (e.dist ? Math.sin(w * 0.5) * e.dist : 0), y: e.y + Math.sin(w) * e.ampl, dir: Math.cos(w * 0.5) < 0 ? -1 : 1 };
    }
    // Patrulha em onda triangular: vai e volta sem estado próprio
    const ciclo = (2 * e.dist) / e.v, u = ((t + i * 0.9) % ciclo) * e.v;
    return u < e.dist ? { x: e.x0 + u, y: e.y, dir: 1 } : { x: e.x0 + 2 * e.dist - u, y: e.y, dir: -1 };
  }

  function novaFase(mapa) {
    return {
      mapa, t: 0, congelado: 0, puloExtra: 0, puloExtraUsado: false, ima: false,
      j: { x: 60, y: Y0 - FIS.alt, vx: 0, vy: 0, chao: true, face: 1, coiote: 0, buffer: 0, inv: 0, segurando: false, piso: "neve" },
      volta: { x: 60, y: Y0 - FIS.alt },
      mols: mapa.mols.map(() => false), blocos: mapa.blocos.map(() => false), dados: mapa.dados.map(() => false),
      mortos: mapa.inimigos.map(() => false), cai: mapa.plats.map(() => 0), ping: mapa.pingentes.map(() => null),
      bandeiras: mapa.bandeiras.map(() => false), guardas: mapa.guardas.map(() => false), cristais: mapa.cristais.map(() => false),
      portas: mapa.portas.map(() => false), derretido: mapa.solidos.map(() => false),
      modulos: mapa.modulos.map(() => false), medidor: false, molsPegas: 0, molsTrecho: 0, estacaoPerto: false,
      eventos: []
    };
  }
  // Cópia rasa por listas: o robô de teste explora milhares de futuros
  function copia(f) {
    return {
      ...f, j: { ...f.j }, volta: { ...f.volta }, mols: f.mols.slice(), blocos: f.blocos.slice(), dados: f.dados.slice(),
      mortos: f.mortos.slice(), cai: f.cai.slice(), ping: f.ping.map((p) => (p ? { ...p } : null)), bandeiras: f.bandeiras.slice(),
      guardas: f.guardas.slice(), cristais: f.cristais.slice(), portas: f.portas.slice(), derretido: f.derretido.slice(), modulos: f.modulos.slice(), eventos: []
    };
  }

  const cruza = (ax, ay, aw, ah, b) => ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;

  function parede(f, visita) {
    const m = f.mapa;
    for (let i = 0; i < m.solidos.length; i++) if (!f.derretido[i]) visita(m.solidos[i], "solido", i);
    for (let i = 0; i < m.blocos.length; i++) visita(m.blocos[i], "bloco", i);
    for (let i = 0; i < m.modulos.length; i++) visita(m.modulos[i], "modulo", i);
    for (let i = 0; i < m.cristais.length; i++) if (!f.cristais[i]) visita(m.cristais[i], "cristal", i);
    for (let i = 0; i < m.portas.length; i++) if (!f.portas[i]) visita(m.portas[i], "porta", i);
  }

  function machuca(f, tipo, dir) {
    const j = f.j;
    if (j.inv > 0) return;
    j.inv = FIS.inv;
    j.vy = -230; j.vx = 150 * dir; j.chao = false;
    f.eventos.push({ t: "dano", tipo, x: j.x, y: j.y });
  }
  function renasce(f) {
    Object.assign(f.j, { x: f.volta.x, y: f.volta.y, vx: 0, vy: 0, chao: true, inv: 1.2, coiote: 0, buffer: 0 });
    f.cai.fill(0);
  }

  function passo(f, ent, dt = PASSO) {
    const m = f.mapa, j = f.j, t0 = f.t;
    f.t += dt;
    if (f.congelado > 0) f.congelado = Math.max(0, f.congelado - dt);
    // Cristalização: o relógio dos obstáculos para, o do jogador não
    f.tObst = (f.tObst || 0) + (f.congelado > 0 ? 0 : dt);
    const tA = f.tObst - (f.congelado > 0 ? 0 : dt), tB = f.tObst;
    if (f.puloExtra > 0) f.puloExtra = Math.max(0, f.puloExtra - dt);
    if (j.inv > 0) j.inv = Math.max(0, j.inv - dt);

    // Plataforma móvel carrega quem está em cima
    if (j.chao && j.plat != null) {
      const a = posPlat(m.plats[j.plat], tA), b = posPlat(m.plats[j.plat], tB);
      j.x += b.x - a.x;
      j.y += b.y - a.y;
      if (m.plats[j.plat].cai && f.cai[j.plat] > 0.35) j.y += 95 * dt;
    }

    // Horizontal
    const quer = (ent.dir ? 1 : 0) - (ent.esq ? 1 : 0);
    const gelo = j.chao && j.piso === "gelo";
    const ac = !j.chao ? FIS.acelAr : gelo ? FIS.acelGelo : FIS.acel;
    const fr = !j.chao ? 420 : gelo ? FIS.freioGelo : FIS.freio;
    if (quer) {
      j.face = quer;
      const virando = j.vx * quer < 0 ? (gelo ? 1.5 : 1.7) : 1;
      const v = j.vx * quer; // velocidade no sentido pedido
      j.vx = quer * (v < FIS.vmax ? Math.min(FIS.vmax, v + ac * virando * dt) : Math.max(FIS.vmax, v - 600 * dt));
    } else {
      const d = fr * dt;
      j.vx = Math.abs(j.vx) <= d ? 0 : j.vx - Math.sign(j.vx) * d;
    }

    // Pulo: perdoa quem aperta um pouco antes ou um pouco depois
    if (ent.pulo && !j.segurando) j.buffer = FIS.buffer; else j.buffer = Math.max(0, j.buffer - dt);
    j.coiote = j.chao ? FIS.coiote : Math.max(0, j.coiote - dt);
    if (j.buffer > 0 && j.coiote > 0) {
      j.vy = FIS.pulo; j.chao = false; j.coiote = 0; j.buffer = 0; j.subindo = true; j.plat = null;
      f.eventos.push({ t: "pulo" });
    } else if (j.buffer > 0 && !j.chao && f.puloExtra > 0 && !f.puloExtraUsado) {
      j.vy = FIS.pulo * 1.04; j.buffer = 0; j.subindo = true; f.puloExtraUsado = true;
      f.eventos.push({ t: "puloExtra", x: j.x, y: j.y + 30 });
    }
    if (!ent.pulo && j.subindo && j.vy < -120) { j.vy *= FIS.corte; j.subindo = false; }
    if (j.vy >= 0) j.subindo = false;
    j.segurando = !!ent.pulo;

    j.vy = Math.min(FIS.terminal, j.vy + FIS.grav * dt);

    // Eixo x contra paredes
    const esteira = j.chao && j.esteira ? j.esteira : 0;
    let nx = Math.max(FIS.meia + 2, Math.min(m.larg - FIS.meia - 2, j.x + (j.vx + esteira) * dt));
    parede(f, (s, que, i) => {
      if (que === "bloco" || que === "modulo") return; // blocos flutuantes não travam de lado
      if (j.y + FIS.alt > s.y + 2 && j.y < s.y + s.h && nx + FIS.meia > s.x && nx - FIS.meia < s.x + s.w) {
        // Degrau baixo: sobe sozinho
        if (j.chao && j.y + FIS.alt - s.y <= 6) return;
        if (que === "porta") {
          if (f.molsTrecho >= s.precisa) { f.portas[i] = true; f.eventos.push({ t: "porta", x: s.x, y: j.y }); return; }
          f.eventos.push({ t: "portaFechada", falta: s.precisa - f.molsTrecho });
        }
        if (j.x < s.x + s.w / 2) nx = Math.min(nx, s.x - FIS.meia); else nx = Math.max(nx, s.x + s.w + FIS.meia);
        j.vx = 0;
      }
    });
    j.x = nx;

    // Eixo y
    const antes = j.y;
    j.y += j.vy * dt;
    const estava = j.plat;
    j.chao = false; j.plat = null; j.esteira = 0;
    parede(f, (s, que, i) => {
      if (j.x + FIS.meia <= s.x || j.x - FIS.meia >= s.x + s.w) return;
      if (j.vy >= 0 && antes + FIS.alt <= s.y + 7 && j.y + FIS.alt >= s.y) {
        j.y = s.y - FIS.alt; j.vy = 0; j.chao = true; j.piso = s.tipo; j.esteira = s.v || 0;
        if (que === "cristal") { f.cristais[i] = true; j.vy = -240; j.chao = false; f.eventos.push({ t: "cristal", x: s.x + 13, y: s.y }); }
      } else if (j.vy < 0 && antes >= s.y + s.h - 7 && j.y < s.y + s.h) {
        j.y = s.y + s.h; j.vy = 40; j.subindo = false;
        if (que === "bloco" && !f.blocos[i]) { f.blocos[i] = true; f.eventos.push({ t: "bloco", premio: s.premio, x: s.x + 14, y: s.y }); }
        if (que === "modulo" && !f.modulos[i]) { f.modulos[i] = true; f.eventos.push({ t: "modulo", x: s.x + 14, y: s.y, n: f.modulos.filter(Boolean).length }); }
      }
    });
    for (let i = 0; i < m.plats.length; i++) {
      const pl = m.plats[i];
      if (f.cai[i] > 1.5 || !platLigada(pl, tB)) continue;
      const q = posPlat(pl, tB), qa = posPlat(pl, tA);
      const desce = pl.cai && f.cai[i] > 0.35 ? (f.cai[i] - 0.35) * 95 : 0;
      const y = q.y + desce, ya = qa.y + desce;
      if (j.x + FIS.meia <= q.x || j.x - FIS.meia >= q.x + pl.w) continue;
      if (j.vy >= 0 && antes + FIS.alt <= ya + 8 && j.y + FIS.alt >= y - (estava === i ? 3 : 0)) {
        j.y = y - FIS.alt; j.vy = 0; j.chao = true; j.plat = i; j.piso = "plat"; j.esteira = 0;
      }
    }
    if (j.chao && estava !== j.plat && j.plat != null && m.plats[j.plat].cai && f.cai[j.plat] === 0) f.cai[j.plat] = 0.001;
    for (let i = 0; i < f.cai.length; i++) {
      if (f.cai[i] > 0) { f.cai[i] += dt; if (f.cai[i] > 4) f.cai[i] = 0; }
    }

    // Molas
    for (const mo of m.molas) {
      if (j.vy >= 0 && cruza(j.x - FIS.meia, j.y, FIS.meia * 2, FIS.alt, mo)) {
        j.y = mo.y - FIS.alt; j.vy = FIS.mola; j.chao = false; j.plat = null; j.subindo = false;
        f.eventos.push({ t: "mola", x: mo.x + 13, y: mo.y });
      }
    }

    // Coleta
    const cx = j.x, cy = j.y + FIS.alt / 2;
    const alcance = f.ima ? 46 : 24;
    for (let i = 0; i < m.mols.length; i++) {
      if (f.mols[i]) continue;
      const q = m.mols[i];
      if (Math.abs(cx - q.x) < alcance && Math.hypot(cx - q.x, cy - q.y) < alcance + 2) {
        f.mols[i] = true; f.molsPegas++;
        if (m.portas.some((d) => q.x >= d.de && q.x < d.x)) f.molsTrecho++;
        f.eventos.push({ t: "mol", x: q.x, y: q.y });
      }
    }
    for (let i = 0; i < m.dados.length; i++) {
      if (!f.dados[i] && Math.hypot(cx - m.dados[i].x, cy - m.dados[i].y) < 25) { f.dados[i] = true; f.eventos.push({ t: "dado", i, x: m.dados[i].x, y: m.dados[i].y }); }
    }
    if (m.medidor && !f.medidor && Math.hypot(cx - m.medidor.x, cy - m.medidor.y) < 28) { f.medidor = true; f.eventos.push({ t: "medidor", x: m.medidor.x, y: m.medidor.y }); }
    for (let i = 0; i < m.bandeiras.length; i++) {
      if (!f.bandeiras[i] && Math.abs(cx - m.bandeiras[i].x) < 16 && j.y + FIS.alt <= m.bandeiras[i].y + 4) {
        f.bandeiras[i] = true; f.volta = { x: m.bandeiras[i].x, y: m.bandeiras[i].y - FIS.alt };
        f.eventos.push({ t: "bandeira", x: m.bandeiras[i].x, y: m.bandeiras[i].y });
      }
    }
    f.estacaoPerto = !!m.estacao && Math.abs(cx - m.estacao.x) < 34 && Math.abs(j.y + FIS.alt - m.estacao.y) < 30;

    // Perigos (caixa do jogador um pouco menor: raspar não machuca)
    const bx = j.x - 6, by = j.y + 5, bw = 12, bh = FIS.alt - 7;
    for (let i = 0; i < m.inimigos.length; i++) {
      if (f.mortos[i]) continue;
      const q = posInimigo(m.inimigos[i], i, tB);
      if (Math.abs(q.x - j.x) > 21 || j.y + FIS.alt < q.y - 26 || j.y > q.y - 2) continue;
      if (j.vy > 30 && j.y + FIS.alt < q.y - 9) {
        f.mortos[i] = true; j.vy = ent.pulo ? -360 : -250; j.subindo = false; j.chao = false;
        f.eventos.push({ t: "pisao", x: q.x, y: q.y - 12 });
      } else machuca(f, "inimigo", j.x < q.x ? -1 : 1);
    }
    for (const e of m.espinhos) if (cruza(bx, by, bw, bh + 2, e)) machuca(f, "espinho", -j.face);
    for (const q of m.jatos) if (jatoLigado(q, tB) && cruza(bx, by, bw, bh, { x: q.x + 3, y: q.y - q.h, w: q.w - 6, h: q.h })) machuca(f, "jato", j.x < q.x + 9 ? -1 : 1);
    for (const b of m.bracos) {
      for (let k = 0; k < b.n; k++) {
        const a = b.fase + tB * b.vel + (k / b.n) * Math.PI * 2;
        for (const r of [1, 0.55]) if (cruza(bx, by, bw, bh, { x: b.x + Math.cos(a) * b.raio * r - 6, y: b.y + Math.sin(a) * b.raio * r - 6, w: 12, h: 12 })) machuca(f, "braco", j.x < b.x ? -1 : 1);
      }
    }
    for (let i = 0; i < m.pingentes.length; i++) {
      const q = m.pingentes[i], s = f.ping[i];
      if (!s) { if (Math.abs(cx - q.x) < 38 && j.y > q.y0) f.ping[i] = { a: 0.42, y: q.y0, v: 0 }; continue; }
      if (f.congelado > 0) { if (s.a <= 0 && cruza(bx, by, bw, bh, { x: q.x - 5, y: s.y, w: 10, h: 24 })) machuca(f, "pingente", j.x < q.x ? -1 : 1); continue; }
      if (s.a > 0) { s.a -= dt; continue; }
      s.v += 900 * dt; s.y += s.v * dt;
      if (s.y < 420 && cruza(bx, by, bw, bh, { x: q.x - 5, y: s.y, w: 10, h: 24 })) machuca(f, "pingente", j.x < q.x ? -1 : 1);
      if (s.y > 1100) f.ping[i] = null; // volta a crescer depois de um tempo
    }

    if (j.y > 372) { f.eventos.push({ t: "queda", x: j.x }); renasce(f); }

    // Guardiões: chegar perto, em qualquer altura, abre a batalha
    for (let i = 0; i < m.guardas.length; i++) {
      if (!f.guardas[i] && j.x > m.guardas[i].x - 38) { f.eventos.push({ t: "guarda", key: m.guardas[i].key }); j.x = Math.min(j.x, m.guardas[i].x - 38); j.vx = 0; break; }
    }
    void t0;
    return f;
  }

  // Pulso térmico: derrete gelo perto do jogador
  function derrete(f, raio = 110) {
    let n = 0;
    f.mapa.solidos.forEach((s, i) => {
      if (f.derretido[i] || !/^gelo-/.test(s.tipo)) return;
      const dx = Math.max(s.x - f.j.x, 0, f.j.x - s.x - s.w), dy = Math.max(s.y - f.j.y - 17, 0, f.j.y + 17 - s.y - s.h);
      if (Math.hypot(dx, dy) < raio) { f.derretido[i] = true; n++; f.eventos.push({ t: "derreteu", x: s.x + s.w / 2, y: s.y + s.h / 2 }); }
    });
    return n;
  }
  const geloPerto = (f, raio = 110) => f.mapa.solidos.some((s, i) => !f.derretido[i] && /^gelo-/.test(s.tipo) &&
    Math.hypot(Math.max(s.x - f.j.x, 0, f.j.x - s.x - s.w), Math.max(s.y - f.j.y - 17, 0, f.j.y + 17 - s.y - s.h)) < raio);

  raiz.NATAL_PLATAFORMA = { T, Y0, PASSO, FIS, Obra, novaFase, copia, passo, renasce, derrete, geloPerto, posPlat, platLigada, jatoLigado, posInimigo };
})(typeof window !== "undefined" ? window : globalThis);
