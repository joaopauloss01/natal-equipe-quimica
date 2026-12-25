/* -------------------------------------------------------------------
 * Missão Natal Químico — Desenho da fase de plataforma
 * Recebe o estado do motor e pinta. Não muda nenhuma regra.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const P = raiz.NATAL_PLATAFORMA;
  const { T, Y0 } = P;
  const TAU = Math.PI * 2;

  function caixa(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  }
  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  /* ---------- Fundo ---------- */
  function hex(c, x, y, r, giro = 0) {
    c.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + giro; c[k ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
  }
  const SILHUETAS = {
    moleculas(c, x, b, i, cor) {
      const h = 90 + hash(i) * 90;
      c.strokeStyle = cor; c.lineWidth = 9; c.fillStyle = cor;
      c.beginPath(); c.moveTo(x, b); c.lineTo(x, b - h); c.stroke();
      hex(c, x, b - h - 26, 28, Math.PI / 6); c.stroke();
      c.beginPath(); c.moveTo(x + 24, b - h - 40); c.lineTo(x + 50, b - h - 56); c.stroke();
      c.beginPath(); c.arc(x + 54, b - h - 60, 11, 0, TAU); c.fill();
    },
    montanhas(c, x, b, i, cor) {
      const h = 120 + hash(i) * 110, w = 130;
      c.fillStyle = cor; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x, b - h); c.lineTo(x + w, b); c.fill();
      c.fillStyle = "rgba(240,250,255,.32)"; c.beginPath(); c.moveTo(x, b - h); c.lineTo(x - w * 0.24, b - h * 0.76); c.lineTo(x - w * 0.06, b - h * 0.8); c.lineTo(x + w * 0.08, b - h * 0.72); c.lineTo(x + w * 0.24, b - h * 0.76); c.fill();
    },
    usina(c, x, b, i, cor, t) {
      const h = 110 + hash(i) * 60;
      c.fillStyle = cor; c.fillRect(x - 60, b - h * 0.5, 120, h * 0.5);
      c.beginPath(); c.moveTo(x - 46, b - h * 0.45); c.quadraticCurveTo(x - 24, b - h * 0.9, x - 34, b - h - 20); c.lineTo(x + 10, b - h - 20); c.quadraticCurveTo(x, b - h * 0.9, x + 22, b - h * 0.45); c.fill();
      for (let k = 0; k < 3; k++) { const u = (t * 0.12 + k / 3 + hash(i)) % 1; c.globalAlpha = 0.16 * (1 - u); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 12 + u * 34, b - h - 26 - u * 70, 12 + u * 22, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = "rgba(255,190,90,.55)";
      for (let k = 0; k < 4; k++) c.fillRect(x - 50 + k * 27, b - h * 0.32, 11, 9);
    },
    canion(c, x, b, i, cor) {
      const h = 90 + hash(i) * 120, w = 60 + hash(i + 9) * 50;
      c.fillStyle = cor; c.beginPath(); c.moveTo(x - w - 26, b); c.lineTo(x - w, b - h * 0.6); c.lineTo(x - w + 12, b - h); c.lineTo(x + w - 8, b - h); c.lineTo(x + w, b - h * 0.55); c.lineTo(x + w + 30, b); c.fill();
      c.strokeStyle = "rgba(255,220,150,.14)"; c.lineWidth = 5;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - w, b - h * (0.24 * k)); c.lineTo(x + w, b - h * (0.24 * k) - 6); c.stroke(); }
    },
    forja(c, x, b, i, cor, t) {
      const h = 100 + hash(i) * 70;
      c.fillStyle = cor; caixa(c, x - 58, b - h, 116, h + 10, 12); c.fill(); c.fillRect(x + 18, b - h - 46, 24, 60);
      const g = 0.45 + 0.2 * Math.sin(t * 3 + i);
      c.fillStyle = `rgba(255,120,50,${g})`; c.beginPath(); c.arc(x - 12, b - h * 0.42, 20, Math.PI, 0); c.lineTo(x + 8, b - h * 0.25); c.lineTo(x - 32, b - h * 0.25); c.fill();
    },
    torres(c, x, b, i, cor) {
      const h = 170 + hash(i) * 130;
      c.fillStyle = cor; caixa(c, x - 26, b - h, 52, h + 10, 22); c.fill();
      c.strokeStyle = "rgba(170,255,220,.18)"; c.lineWidth = 3;
      for (let y = 26; y < h - 10; y += 22) { c.beginPath(); c.moveTo(x - 20, b - y); c.lineTo(x + 20, b - y); c.stroke(); }
      c.strokeStyle = cor; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 20, b - h + 24); c.lineTo(x + 58, b - h + 24); c.lineTo(x + 58, b); c.stroke();
    },
    tanques(c, x, b, i, cor, t) {
      const h = 90 + hash(i) * 60;
      c.fillStyle = cor; caixa(c, x - 48, b - h, 96, h - 14, 26); c.fill(); c.fillRect(x - 36, b - 18, 8, 20); c.fillRect(x + 28, b - 18, 8, 20);
      c.strokeStyle = "rgba(230,200,255,.28)"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x, b - h - 24); c.lineTo(x, b - h * 0.4); const a = Math.cos(t * 2 + i) * 26; c.moveTo(x - a, b - h * 0.4); c.lineTo(x + a, b - h * 0.4); c.stroke();
    },
    malha(c, x, b, i, cor, t) {
      c.strokeStyle = cor; c.lineWidth = 4;
      for (let k = 0; k < 4; k++) { const h = 60 + 70 * (0.5 + 0.5 * Math.sin(i * 1.3 + k * 0.7 + t * 0.4)); c.beginPath(); c.moveTo(x + k * 40 - 60, b); c.lineTo(x + k * 40 - 60, b - h); c.stroke(); c.fillStyle = "rgba(125,211,252,.4)"; c.beginPath(); c.arc(x + k * 40 - 60, b - h, 6, 0, TAU); c.fill(); }
    }
  };

  function fundo(c, tema, cam, vw, vh, t) {
    const g = c.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, tema.ceu[0]); g.addColorStop(0.55, tema.ceu[1]); g.addColorStop(1, tema.ceu[2]);
    c.fillStyle = g; c.fillRect(0, 0, vw, vh);
    c.fillStyle = "#fff";
    for (let i = 0; i < 46; i++) {
      c.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 0.8 + i * 2.1));
      const x = (((hash(i) * 900 - cam.x * 0.05) % vw) + vw) % vw;
      c.fillRect(x, hash(i + 50) * vh * 0.6, 1.6, 1.6);
    }
    c.globalAlpha = 1;
    // Lua
    const lx = vw * 0.78 - cam.x * 0.012, ly = 44 - Math.min(0, cam.y) * 0.05;
    const h = c.createRadialGradient(lx, ly, 4, lx, ly, 60); h.addColorStop(0, "rgba(255,250,220,.5)"); h.addColorStop(1, "rgba(255,250,220,0)");
    c.fillStyle = h; c.fillRect(lx - 60, ly - 60, 120, 120);
    c.fillStyle = "#fff7d6"; c.beginPath(); c.arc(lx, ly, 15, 0, TAU); c.fill();
    const pinta = SILHUETAS[tema.fundo];
    [[0.22, tema.longe, 230, 0], [0.45, tema.perto, 300, 40]].forEach(([par, cor, passo, desce], camada) => {
      const base = Y0 + 34 - cam.y * (0.75 + par * 0.4) + desce * 0.6;
      const off = cam.x * par;
      const i0 = Math.floor((off - 160) / passo), i1 = Math.ceil((off + vw + 160) / passo);
      c.save();
      if (camada) c.globalAlpha = 0.92;
      for (let i = i0; i <= i1; i++) pinta(c, i * passo - off + hash(i + camada * 77) * 60, base, i + camada * 31, cor, t);
      c.restore();
    });
    // Névoa perto do chão separa o fundo do percurso
    const n = c.createLinearGradient(0, vh * 0.5, 0, vh);
    n.addColorStop(0, "rgba(255,255,255,0)"); n.addColorStop(1, tema.ceu[2] + "88");
    c.fillStyle = n; c.fillRect(0, vh * 0.5, vw, vh * 0.5);
  }

  /* ---------- Peças ---------- */
  function solido(c, s, tema, t) {
    if (s.tipo === "gelo-porta" || s.tipo === "gelo-rota") {
      const g = c.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
      g.addColorStop(0, "rgba(224,250,255,.96)"); g.addColorStop(1, "rgba(103,200,240,.85)");
      c.fillStyle = g; c.fillRect(s.x, s.y, s.w, s.h);
      c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.strokeRect(s.x + 0.7, s.y + 0.7, s.w - 1.4, s.h - 1.4);
      c.beginPath(); c.moveTo(s.x + 3, s.y + s.h * 0.3); c.lineTo(s.x + s.w - 3, s.y + s.h * 0.5); c.lineTo(s.x + 4, s.y + s.h * 0.75); c.stroke();
      return;
    }
    if (s.tipo === "pedra") {
      c.fillStyle = tema.perto; caixa(c, s.x, s.y, s.w, s.h, 3); c.fill();
      c.strokeStyle = tema.detalhe; c.globalAlpha = 0.55; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = tema.topo; caixa(c, s.x - 1, s.y - 2, s.w + 2, 5, 3); c.fill();
      return;
    }
    const g = c.createLinearGradient(0, s.y, 0, s.y + 70);
    g.addColorStop(0, tema.terra); g.addColorStop(1, tema.perto);
    c.fillStyle = g; c.fillRect(s.x, s.y, s.w, s.h);
    // Textura: grãos fixos no mundo
    c.fillStyle = tema.detalhe; c.globalAlpha = 0.16;
    for (let x = Math.ceil(s.x / 26) * 26; x < s.x + s.w - 8; x += 26) { const r = 2 + hash(x) * 4; c.beginPath(); c.arc(x + 6, s.y + 20 + hash(x + 3) * 24, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    if (s.tipo === "gelo") {
      const k = c.createLinearGradient(0, s.y, 0, s.y + 12); k.addColorStop(0, "#e8fbff"); k.addColorStop(1, "#7fd3f2");
      c.fillStyle = k; c.fillRect(s.x, s.y, s.w, 12);
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 1.6; c.beginPath();
      for (let x = s.x + 10; x < s.x + s.w - 14; x += 34) { c.moveTo(x, s.y + 7); c.lineTo(x + 12, s.y + 3); }
      c.stroke();
    } else if (s.tipo === "esteira") {
      c.fillStyle = "#1f2937"; c.fillRect(s.x, s.y, s.w, 12);
      c.fillStyle = "#fbbf24"; const d = Math.sign(s.v), o = ((t * s.v) % 24 + 24) % 24;
      c.save(); c.beginPath(); c.rect(s.x, s.y, s.w, 12); c.clip();
      for (let x = s.x - 24 + o; x < s.x + s.w + 24; x += 24) { c.beginPath(); c.moveTo(x, s.y + 2); c.lineTo(x + 7 * d, s.y + 6); c.lineTo(x, s.y + 10); c.fill(); }
      c.restore();
    } else {
      c.fillStyle = tema.topo; c.beginPath(); c.moveTo(s.x, s.y + 7);
      c.lineTo(s.x, s.y + 1); c.lineTo(s.x + s.w, s.y + 1); c.lineTo(s.x + s.w, s.y + 7);
      for (let x = s.x + s.w; x > s.x; x -= 14) c.quadraticCurveTo(x - 7, s.y + 9 + hash(Math.round(x)) * 6, Math.max(s.x, x - 14), s.y + 7);
      c.fill();
    }
  }

  function plataforma(c, pl, i, f, tema, t) {
    const tb = f.tObst || 0;
    const q = P.posPlat(pl, tb);
    let y = q.y, x = q.x;
    if (pl.cai && f.cai[i] > 0) {
      if (f.cai[i] > 1.5) return;
      if (f.cai[i] < 0.35) x += Math.sin(t * 60) * 1.4; else y += (f.cai[i] - 0.35) * 95;
    }
    let alfa = 1;
    if (pl.pisca) {
      const [on, off, fase] = pl.pisca, u = (tb + (fase || 0)) % (on + off);
      if (u >= on) alfa = 0.16; else if (on - u < 0.5) alfa = Math.sin(t * 30) > 0 ? 1 : 0.4;
    }
    c.save(); c.globalAlpha = alfa;
    if (pl.tipo === "bolha") {
      c.fillStyle = "rgba(167,243,208,.28)"; c.strokeStyle = "#a7f3d0"; c.lineWidth = 1.6;
      caixa(c, x - 3, y - 1, pl.w + 6, 20, 10); c.fill(); c.stroke();
      c.fillStyle = "#ecfdf5"; caixa(c, x, y, pl.w, 5, 3); c.fill();
      c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x + 8, y + 11, 2.6, 0, TAU); c.arc(x + pl.w - 10, y + 13, 1.8, 0, TAU); c.fill();
    } else if (pl.tipo === "mol") {
      c.strokeStyle = tema.detalhe; c.lineWidth = 3; c.fillStyle = tema.perto;
      const n = Math.max(1, Math.round(pl.w / 20));
      for (let k = 0; k < n; k++) { hex(c, x + (k + 0.5) * (pl.w / n), y + 11, 10.5, 0); c.fill(); c.stroke(); }
      c.fillStyle = tema.topo; caixa(c, x, y, pl.w, 5, 2.5); c.fill();
    } else if (pl.tipo === "no") {
      c.fillStyle = "#082f49"; c.strokeStyle = "#7dd3fc"; c.lineWidth = 2; caixa(c, x, y, pl.w, 12, 3); c.fill(); c.stroke();
      c.fillStyle = "#e0f2fe"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + pl.w * (0.2 + 0.3 * k), y + 6, 2.4, 0, TAU); c.fill(); }
    } else {
      c.fillStyle = pl.pisca ? "#b91c1c" : tema.terra; caixa(c, x, y, pl.w, 12, 4); c.fill();
      c.strokeStyle = tema.detalhe; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = tema.topo; caixa(c, x - 1, y - 1, pl.w + 2, 5, 3); c.fill();
      if (pl.cai) { c.fillStyle = tema.detalhe; for (let k = 0; k < 3; k++) c.fillRect(x + 6 + k * (pl.w - 14) / 2, y + 12, 2, 3 + ((t * 8 + k * 2) % 5)); }
    }
    c.restore();
  }

  function inimigo(c, e, i, f, cor, t) {
    const q = P.posInimigo(e, i, f.tObst || 0);
    const gelado = f.congelado > 0;
    c.save(); c.translate(q.x, q.y); c.scale(q.dir, 1);
    if (e.tipo === "voa") {
      const w = Math.sin(t * 18) * 7;
      c.fillStyle = "rgba(224,242,254,.75)"; c.beginPath(); c.ellipse(-12, -19 - w * 0.4, 9, 4, -0.5, 0, TAU); c.ellipse(12, -19 - w * 0.4, 9, 4, 0.5, 0, TAU); c.fill();
      c.fillStyle = gelado ? "#bae6fd" : cor; c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -13, 11, 0, TAU); c.fill(); c.stroke();
    } else {
      const a = gelado ? 0 : Math.sin(t * 12 + i) * 3;
      c.strokeStyle = "#1e293b"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-5, -6); c.lineTo(-5 - a, -1); c.moveTo(5, -6); c.lineTo(5 + a, -1); c.stroke();
      // Erlenmeyer rabugento
      c.fillStyle = gelado ? "#bae6fd" : cor; c.strokeStyle = "#fff"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-5, -27); c.lineTo(-5, -21); c.lineTo(-13, -5); c.quadraticCurveTo(0, -1, 13, -5); c.lineTo(5, -21); c.lineTo(5, -27); c.closePath(); c.fill(); c.stroke();
    }
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, -13, 3.6, 0, TAU); c.arc(7, -13, 3.6, 0, TAU); c.fill();
    c.fillStyle = "#0f172a"; c.beginPath(); c.arc(1.2, -12.6, 1.7, 0, TAU); c.arc(8.2, -12.6, 1.7, 0, TAU); c.fill();
    c.strokeStyle = "#0f172a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3.5, -18); c.lineTo(2, -16); c.moveTo(10.5, -18); c.lineTo(6, -16); c.stroke();
    c.restore();
  }

  function heroi(c, f, op, t) {
    const j = f.j;
    if (j.inv > 0 && Math.sin(t * 40) > 0.2 && !op.parado) return;
    const pe = j.y + 34, anda = Math.abs(j.vx) > 14 && j.chao;
    const ciclo = j.x * 0.16;
    const estica = j.chao ? 1 : 1 + Math.max(-0.05, Math.min(0.06, -j.vy / 5000));
    c.save();
    c.translate(j.x, pe); c.scale(1 / estica, estica);
    if (f.puloExtra > 0 && !f.puloExtraUsado) { c.strokeStyle = "#fde047"; c.lineWidth = 2; c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 10); c.beginPath(); c.arc(0, -18, 24, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (op.escudo) { c.strokeStyle = "#f9a8d4"; c.fillStyle = "rgba(249,168,212,.16)"; c.lineWidth = 2; c.beginPath(); c.arc(0, -18, 25, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = "rgba(0,0,0,.22)"; if (j.chao) { c.beginPath(); c.ellipse(0, 1, 12, 3, 0, 0, TAU); c.fill(); }
    // Pernas
    c.strokeStyle = "#1e293b"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath();
    if (!j.chao) { c.moveTo(-3, -10); c.lineTo(-8 * j.face, -4); c.moveTo(3, -10); c.lineTo(7 * j.face, -7); }
    else { const s = anda ? Math.sin(ciclo) * 7 : 3; c.moveTo(-2, -10); c.lineTo(-s, -2); c.moveTo(2, -10); c.lineTo(s, -2); }
    c.stroke();
    // Cachecol ao vento
    c.strokeStyle = "#ef4444"; c.lineWidth = 4; const v = Math.sin(t * 12) * 2; c.beginPath(); c.moveTo(-3 * j.face, -19); c.quadraticCurveTo(-12 * j.face, -20 + v, -16 * j.face - j.vx * 0.03, -15 - v); c.stroke();
    // Jaleco
    c.fillStyle = "#f8fafc"; c.strokeStyle = "#475569"; c.lineWidth = 1.2; caixa(c, -8, -21, 16, 13, 4); c.fill(); c.stroke();
    c.strokeStyle = "#f8fafc"; c.lineWidth = 4; c.beginPath(); const b = anda ? Math.sin(ciclo + 2) * 5 : 1; c.moveTo(6 * j.face, -17); c.lineTo(11 * j.face, j.chao ? -11 + b : -22); c.stroke();
    // Cabeça
    const img = op.retrato;
    if (img) raiz.NATAL_ROSTOS.cabeca(c, img, 0, -18, 33, { gira: j.chao ? (anda ? j.face * 0.07 + Math.sin(ciclo) * 0.04 : 0) : j.face * -0.09 });
    else { c.fillStyle = "#fcd9b6"; c.strokeStyle = "#ffd86b"; c.lineWidth = 2; c.beginPath(); c.arc(0, -30, 12, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#dc2626"; c.beginPath(); c.arc(0, -33, 12, Math.PI, 0); c.fill(); }
    c.restore();
  }

  function guardiao(c, g, st, t, op) {
    const chefe = g.key === "boss", cor = chefe ? st.boss : st[g.key], r = chefe ? 21 : 15;
    const y = g.y - r - 3 + Math.sin(t * 4 + g.x) * 2;
    if (chefe) { const a = c.createRadialGradient(g.x, y, r * 0.5, g.x, y, r * 2.4); a.addColorStop(0, "rgba(255,216,107,.5)"); a.addColorStop(1, "rgba(255,216,107,0)"); c.fillStyle = a; c.beginPath(); c.arc(g.x, y, r * 2.4, 0, TAU); c.fill(); }
    const rosto = chefe && op.retratoChefe;
    if (rosto) {
      const s = Math.sin(t * 4 + g.x);
      c.save();
      c.translate(g.x, g.y);
      raiz.NATAL_ROSTOS.corpoChefe(c, 31, { cor: cor.bodyColor, faixa: cor.accent, t });
      raiz.NATAL_ROSTOS.cabeca(c, rosto, 0, -29 + s * 0.8, 36, { gira: s * 0.03 });
      c.font = "15px serif"; c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.fillText("👑", 0, -61 + s * 0.8);
      c.restore();
      return;
    }
    c.fillStyle = cor.bodyColor; c.strokeStyle = chefe ? "#fde047" : "#fff"; c.lineWidth = chefe ? 2.5 : 1.8; c.beginPath(); c.arc(g.x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = cor.accent; c.fillRect(g.x - r * 0.72, y + r * 0.35, r * 1.44, r * 0.26);
    { c.fillStyle = "#fff"; c.beginPath(); c.arc(g.x - r * 0.35, y - r * 0.12, r * 0.24, 0, TAU); c.arc(g.x + r * 0.15, y - r * 0.12, r * 0.24, 0, TAU); c.fill(); c.fillStyle = "#0f172a"; c.beginPath(); c.arc(g.x - r * 0.35, y - r * 0.12, r * 0.15, 0, TAU); c.arc(g.x + r * 0.15, y - r * 0.12, r * 0.15, 0, TAU); c.fill(); }
    c.font = `${chefe ? 19 : 14}px serif`; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText(chefe ? "👑" : "🎅", g.x, y - r * 0.85);
  }

  function balao(c, x, y, texto, tema) {
    c.font = "800 11px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    const w = Math.max(24, c.measureText(texto).width + 14);
    c.fillStyle = "#6b4a2b"; c.fillRect(x - 2, y - 24, 4, 24);
    c.fillStyle = "#fef3c7"; c.strokeStyle = "#92400e"; c.lineWidth = 2; caixa(c, x - w / 2, y - 44, w, 22, 5); c.fill(); c.stroke();
    c.fillStyle = "#451a03"; c.fillText(texto, x, y - 32.5); void tema;
  }

  /* ---------- Cena completa ---------- */
  function desenha(c, f, cam, vw, vh, tema, st, op, t) {
    const m = f.mapa, tb = f.tObst || 0;
    fundo(c, tema, cam, vw, vh, t);
    c.save();
    c.translate(-cam.x, -cam.y);
    const vis = (x, w = 0) => x + w > cam.x - 60 && x < cam.x + vw + 60;

    for (const q of m.fossos) {
      if (!vis(q.x, q.w)) continue;
      if (q.tipo !== "lava") {
        const b = c.createLinearGradient(0, Y0 - 6, 0, Y0 + 70); b.addColorStop(0, "rgba(2,6,23,0)"); b.addColorStop(0.45, "rgba(2,6,23,.78)"); b.addColorStop(1, "rgba(2,6,23,.95)");
        c.fillStyle = b; c.fillRect(q.x, Y0 - 6, q.w, 130);
        continue;
      }
      const g = c.createLinearGradient(0, Y0 + 10, 0, Y0 + 60); g.addColorStop(0, "#fde047"); g.addColorStop(0.3, "#f97316"); g.addColorStop(1, "#7f1d1d");
      c.fillStyle = g; c.beginPath(); c.moveTo(q.x, Y0 + 90); c.lineTo(q.x, Y0 + 20);
      for (let x = q.x; x <= q.x + q.w; x += 10) c.lineTo(Math.min(x, q.x + q.w), Y0 + 20 + Math.sin(x * 0.09 + t * 3) * 3);
      c.lineTo(q.x + q.w, Y0 + 90); c.fill();
    }
    for (const j of m.jatos) {
      if (!vis(j.x, j.w)) continue;
      const u = (tb + j.fase) % j.per, on = u < j.on, avisa = u > j.per - 0.5;
      c.fillStyle = "#475569"; caixa(c, j.x - 3, j.y - 6, j.w + 6, 8, 2); c.fill();
      if (on || avisa) {
        const h = on ? j.h : 16;
        for (let k = 0; k < (on ? 9 : 2); k++) { const v = (t * 2.2 + k / 9) % 1; c.globalAlpha = 0.75 * (1 - v * 0.7); c.fillStyle = k % 3 ? "#f1f5f9" : "#cbd5e1"; c.beginPath(); c.arc(j.x + j.w / 2 + Math.sin(k * 5 + t * 9) * 4, j.y - 6 - v * h, 6 + v * 5, 0, TAU); c.fill(); }
        c.globalAlpha = 1;
      }
    }
    m.solidos.forEach((s, i) => { if (!f.derretido[i] && vis(s.x, s.w)) solido(c, s, tema, tb); });
    m.plats.forEach((pl, i) => { if (vis(pl.x0 - Math.abs(pl.mx), pl.w + 2 * Math.abs(pl.mx))) plataforma(c, pl, i, f, tema, t); });
    for (const e of m.espinhos) {
      if (!vis(e.x, e.w)) continue;
      c.fillStyle = "#e2e8f0"; c.strokeStyle = "#64748b"; c.lineWidth = 1;
      const n = Math.max(1, Math.round(e.w / 9)), p = e.w / n;
      for (let k = 0; k < n; k++) { c.beginPath(); c.moveTo(e.x + k * p, e.y + 10); c.lineTo(e.x + (k + 0.5) * p, e.y - 3); c.lineTo(e.x + (k + 1) * p, e.y + 10); c.closePath(); c.fill(); c.stroke(); }
    }
    for (const mo of m.molas) {
      if (!vis(mo.x)) continue;
      c.strokeStyle = "#94a3b8"; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k < 4; k++) c.lineTo(mo.x + (k % 2 ? 20 : 6), mo.y + 9 - k * 2.4); c.stroke();
      c.fillStyle = "#ef4444"; caixa(c, mo.x, mo.y - 3, mo.w, 6, 3); c.fill();
      c.fillStyle = "#fff"; c.font = "900 10px Nunito, sans-serif"; c.textAlign = "center"; c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); c.fillText("▲", mo.x + 13, mo.y - 9); c.globalAlpha = 1;
    }
    m.blocos.forEach((b, i) => {
      if (!vis(b.x)) return;
      const pego = f.blocos[i], y = b.y + (pego ? 0 : Math.sin(t * 3 + i) * 1.2);
      c.fillStyle = pego ? "#475569" : "#dc2626"; c.strokeStyle = pego ? "#94a3b8" : "#fde047"; c.lineWidth = 2; caixa(c, b.x, y, b.w, b.h, 5); c.fill(); c.stroke();
      if (!pego) { c.fillStyle = "#fde047"; c.fillRect(b.x + 12, y, 4, b.h); c.fillRect(b.x, y + 12, b.w, 4); }
      c.fillStyle = "#fffbeb"; c.font = "900 16px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(pego ? "✓" : "?", b.x + 14, y + 15);
    });
    m.modulos.forEach((b, i) => {
      if (!vis(b.x)) return;
      const on = f.modulos[i];
      c.fillStyle = on ? "#0e7490" : "#334155"; c.strokeStyle = on ? "#67e8f9" : "#fde047"; c.lineWidth = 2; caixa(c, b.x, b.y, b.w, b.h, 4); c.fill(); c.stroke();
      if (on) { c.fillStyle = "#22d3ee"; c.fillRect(b.x + 4, b.y + 10 + Math.sin(t * 3 + i) * 1.5, b.w - 8, 13); }
      c.fillStyle = "#fff"; c.font = "900 11px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("8 m²", b.x + b.w / 2, b.y + 15);
    });
    m.cristais.forEach((q, i) => {
      if (f.cristais[i] || !vis(q.x)) return;
      const g = c.createLinearGradient(q.x, q.y, q.x + q.w, q.y + q.h); g.addColorStop(0, "#fdf4ff"); g.addColorStop(1, "#a78bfa");
      c.fillStyle = g; c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x, q.y + q.h); c.lineTo(q.x, q.y + 6); c.lineTo(q.x + 7, q.y); c.lineTo(q.x + q.w - 7, q.y); c.lineTo(q.x + q.w, q.y + 6); c.lineTo(q.x + q.w, q.y + q.h); c.closePath(); c.fill(); c.stroke();
    });
    m.portas.forEach((q, i) => {
      if (f.portas[i] || !vis(q.x)) return;
      c.fillStyle = "rgba(251,191,36,.3)"; c.fillRect(q.x, 0, q.w, q.h); c.strokeStyle = "#fbbf24"; c.lineWidth = 2; c.strokeRect(q.x, -200, q.w, q.h + 200);
      c.fillStyle = "#1c1917"; c.strokeStyle = "#fbbf24"; caixa(c, q.x - 24, Y0 - 104, 62, 24, 6); c.fill(); c.stroke();
      c.fillStyle = "#fde68a"; c.font = "900 13px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`⬡ ${Math.min(q.precisa, f.molsTrecho)}/${q.precisa}`, q.x + 7, Y0 - 91);
    });
    m.bandeiras.forEach((b, i) => {
      if (!vis(b.x)) return;
      const on = f.bandeiras[i];
      c.fillStyle = "#e2e8f0"; c.fillRect(b.x - 1.5, b.y - 46, 3, 46);
      c.fillStyle = on ? "#10b981" : "#64748b"; const w = on ? Math.sin(t * 6) * 2 : 0;
      c.beginPath(); c.moveTo(b.x + 1, b.y - 45); c.lineTo(b.x + 24, b.y - 38 + w); c.lineTo(b.x + 1, b.y - 30); c.fill();
    });
    for (const p of m.placas) if (vis(p.x)) balao(c, p.x, p.y, p.texto === "?" ? "bata nos blocos por baixo" : p.texto, tema);
    if (m.estacao && op.temEstacao && vis(m.estacao.x)) {
      const s = m.estacao, brilho = 0.5 + 0.5 * Math.sin(t * 4);
      c.fillStyle = "#1e293b"; c.strokeStyle = op.estacaoFeita ? "#34d399" : "#fde047"; c.lineWidth = 2; caixa(c, s.x - 20, s.y - 46, 40, 30, 5); c.fill(); c.stroke();
      c.fillStyle = "#475569"; c.fillRect(s.x - 5, s.y - 16, 10, 16);
      c.fillStyle = "#0ea5e9"; c.fillRect(s.x - 15, s.y - 41, 30, 13);
      c.fillStyle = op.estacaoFeita ? "#34d399" : `rgba(253,224,71,${0.5 + brilho * 0.5})`; c.beginPath(); c.arc(s.x - 9, s.y - 22, 3, 0, TAU); c.arc(s.x + 1, s.y - 22, 3, 0, TAU); c.arc(s.x + 11, s.y - 22, 3, 0, TAU); c.fill();
    }
    if (m.medidor && !f.medidor) {
      const q = m.medidor, y = q.y + Math.sin(t * 3) * 3;
      c.fillStyle = "#0f172a"; c.strokeStyle = "#67e8f9"; c.lineWidth = 3; c.beginPath(); c.arc(q.x, y, 14, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = "#fde047"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + Math.cos(-0.8 + Math.sin(t * 2) * 0.6) * 10, y + Math.sin(-0.8 + Math.sin(t * 2) * 0.6) * 10); c.stroke();
      c.fillStyle = "#fff"; c.font = "900 9px Nunito, sans-serif"; c.textAlign = "center"; c.fillText("m³/h", q.x, y + 25);
    }
    m.mols.forEach((q, i) => {
      if (f.mols[i] || !vis(q.x)) return;
      const y = q.y + Math.sin(t * 4 + q.x * 0.05) * 3;
      c.strokeStyle = "#67e8f9"; c.lineWidth = 2; hex(c, q.x, y, 8, t * 1.4); c.stroke();
      c.fillStyle = "#fde047"; c.beginPath(); c.arc(q.x, y, 3.2, 0, TAU); c.fill();
    });
    m.dados.forEach((q, i) => {
      if (f.dados[i] || !vis(q.x)) return;
      const y = q.y + Math.sin(t * 2.6 + i) * 3;
      const g = c.createRadialGradient(q.x, y, 2, q.x, y, 24); g.addColorStop(0, "rgba(253,224,71,.55)"); g.addColorStop(1, "rgba(253,224,71,0)"); c.fillStyle = g; c.beginPath(); c.arc(q.x, y, 24, 0, TAU); c.fill();
      c.fillStyle = "#fffbeb"; c.strokeStyle = "#d97706"; c.lineWidth = 2; caixa(c, q.x - 10, y - 12, 20, 24, 4); c.fill(); c.stroke();
      c.strokeStyle = "#0284c7"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q.x - 6, y + 6); c.lineTo(q.x - 2, y - 1); c.lineTo(q.x + 2, y + 3); c.lineTo(q.x + 6, y - 6); c.stroke();
    });
    m.pingentes.forEach((q, i) => {
      if (!vis(q.x)) return;
      const s = f.ping[i];
      const y = s ? s.y : q.y0, x = q.x + (s && s.a > 0 ? Math.sin(t * 60) * 1.6 : 0);
      if (!s || s.a > 0) { c.fillStyle = "#cbeaf7"; caixa(c, q.x - 16, q.y0 - 10, 32, 12, 5); c.fill(); }
      if (y > 420) return;
      c.fillStyle = "#e0f7ff"; c.strokeStyle = "#38bdf8"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x, y + 26); c.closePath(); c.fill(); c.stroke();
    });
    for (const b of m.bracos) {
      if (!vis(b.x)) continue;
      c.strokeStyle = "#94a3b8"; c.lineWidth = 5; c.lineCap = "round";
      for (let k = 0; k < b.n; k++) {
        const a = b.fase + tb * b.vel + (k / b.n) * TAU, x = b.x + Math.cos(a) * b.raio, y = b.y + Math.sin(a) * b.raio;
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(x, y); c.stroke();
        c.fillStyle = f.congelado > 0 ? "#bae6fd" : "#ef4444"; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill();
        c.fillStyle = f.congelado > 0 ? "#e0f2fe" : "#fca5a5"; c.beginPath(); c.arc(b.x + Math.cos(a) * b.raio * 0.55, b.y + Math.sin(a) * b.raio * 0.55, 5, 0, TAU); c.fill();
      }
      c.fillStyle = "#e2e8f0"; c.beginPath(); c.arc(b.x, b.y, 6, 0, TAU); c.fill();
    }
    m.inimigos.forEach((e, i) => { if (!f.mortos[i] && vis(e.x0 - 80, e.dist + 160)) inimigo(c, e, i, f, tema.detalhe, t); });
    m.guardas.forEach((g, i) => { if (!f.guardas[i] && vis(g.x)) guardiao(c, g, st, t, op); });
    heroi(c, f, op, t);

    for (const p of op.particulas) { c.globalAlpha = Math.max(0, 1 - p.vida / p.max); c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    for (const p of op.textos) {
      c.globalAlpha = Math.max(0, Math.min(1, 1.6 - p.vida * 1.5)); c.font = "900 14px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.strokeStyle = "rgba(2,6,23,.85)"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeText(p.texto, p.x, p.y - p.vida * 34); c.fillStyle = p.cor || "#fef9c3"; c.fillText(p.texto, p.x, p.y - p.vida * 34);
    }
    c.globalAlpha = 1;
    c.restore();
    // Neve na frente
    c.fillStyle = "#fff";
    for (let i = 0; i < 26; i++) {
      const u = hash(i + 200), x = ((((u * 1200 + Math.sin(t + i) * 14 - cam.x * (0.6 + u * 0.5)) % vw) + vw) % vw), y = (hash(i + 300) * vh + t * (22 + u * 30)) % vh;
      c.globalAlpha = 0.3 + u * 0.4; c.beginPath(); c.arc(x, y, 1 + u * 1.4, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    if (f.congelado > 0) { c.fillStyle = "rgba(186,230,253,.18)"; c.fillRect(0, 0, vw, vh); }
  }

  raiz.NATAL_DESENHO = { desenha, caixa };
})(typeof window !== "undefined" ? window : globalThis);
