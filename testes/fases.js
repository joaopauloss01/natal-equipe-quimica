/* node testes/fases.js [mundo] — prova que toda fase tem saída.
 * Um robô explora futuros do motor de verdade (busca A*), trecho por trecho,
 * só com os três botões do jogador e sem perder coração. */
"use strict";
(() => {
if (typeof require === "function") { require("../js/plataforma.js"); require("../js/fases.js"); }
const { novaFase, copia, passo, PASSO, FIS } = globalThis.NATAL_PLATAFORMA;
const { montaFase, total } = globalThis.NATAL_FASES;
const QUADROS = 12; // 0,1 s por decisão
const ACOES = [{ dir: 1 }, { dir: 1, pulo: 1 }, {}, { esq: 1 }, { esq: 1, pulo: 1 }, { pulo: 1 }];

// `parcial`: devolve o melhor caminho achado até o limite (o robô do navegador replaneja andando)
function busca(ini, chegou, alvoX, limite = 60000, parcial = false) {
  // Fila por baldes: prioridade inteira = custo + distância que falta
  const baldes = []; let menor = 0;
  const poe = (n) => { const k = Math.max(0, Math.round((n.c * 0.55 + Math.abs(alvoX(n.f) - n.f.j.x) / (FIS.vmax * QUADROS * PASSO)) * 4)); (baldes[k] = baldes[k] || []).push(n); if (k < menor) menor = k; };
  const vistos = new Set();
  poe({ f: ini, c: 0, ant: null, a: -1 });
  let n = 0, melhor = null;
  const falta = (x) => Math.abs(alvoX(x.f) - x.f.j.x);
  const volta = (x) => { const r = []; for (; x.ant; x = x.ant) r.unshift(x.a); return r; };
  while (menor < baldes.length) {
    const b = baldes[menor];
    if (!b || !b.length) { menor++; continue; }
    const no = b.pop();
    if (parcial && no.f.j.chao && (!melhor || falta(no) < falta(melhor))) melhor = no;
    if (++n > limite) return parcial && melhor ? { f: melhor.f, acoes: volta(melhor), n } : null;
    for (let i = 0; i < ACOES.length; i++) {
      const f = copia(no.f);
      let ruim = false, fim = false;
      for (let q = 0; q < QUADROS; q++) {
        passo(f, ACOES[i]);
        for (const e of f.eventos) { if (e.t === "dano" || e.t === "queda") ruim = true; if (chegou(f, e)) fim = true; }
        f.eventos.length = 0;
        if (chegou(f, null)) fim = true;
        if (ruim || fim) break;
      }
      if (ruim) continue;
      const novo = { f, c: no.c + 1, ant: no, a: i };
      if (fim) return { f, acoes: volta(novo), n };
      const j = f.j;
      const chave = [Math.round(j.x / 7), Math.round(j.y / 9), Math.round(j.vx / 70), Math.round(j.vy / 90), j.chao ? 1 : 0, j.segurando ? 1 : 0, Math.round(f.tObst * 2) % 8, f.molsTrecho, f.puloExtraUsado ? 1 : 0].join();
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      poe(novo);
    }
  }
  return null;
}

function provaFase(idx, tecnica) {
  const mapa = montaFase(idx, tecnica);
  let f = novaFase(mapa), passos = 0;
  for (const g of mapa.guardas) {
    const r = busca(f, (_, e) => e && e.t === "guarda" && e.key === g.key, () => g.x - 38);
    if (!r) return { ok: false, onde: g.key, mapa };
    passos += r.acoes.length;
    f = r.f; f.guardas[mapa.guardas.indexOf(g)] = true;
    Object.assign(f.j, { x: g.x + 34, y: 300 - FIS.alt, vx: 0, vy: 0, chao: true });
  }
  return { ok: true, tempo: passos * QUADROS * PASSO, mapa };
}
// O dado da rota difícil precisa ser alcançável sem poder; os outros dois, não.
function provaDado(idx, tipo) {
  const mapa = montaFase(idx, null);
  const i = mapa.dados.findIndex((d) => d.tipo === tipo), d = mapa.dados[i];
  const antes = [{ x: 26 }, ...mapa.guardas, ...mapa.bandeiras].filter((g) => g.x < d.x).sort((a, b) => a.x - b.x).pop();
  const f = novaFase(mapa);
  mapa.guardas.forEach((g, k) => { if (g.x < d.x) f.guardas[k] = true; });
  Object.assign(f.j, { x: antes.key || antes.x < 60 ? antes.x + 34 : antes.x, y: (antes.key || !antes.y ? 300 : antes.y) - FIS.alt });
  const poder = tipo === "energia" ? (g) => { g.puloExtra = 99; } : null;
  if (poder) poder(f);
  const r = busca(f, (h) => h.dados[i], () => d.x, tipo === "rota" || poder ? 90000 : 9000);
  return !!r;
}

if (typeof module === "undefined") { window.ROBO_FASES = { busca, ACOES, QUADROS }; return; }
module.exports = { busca, provaFase, provaDado, ACOES, QUADROS };
if (require.main === module) {
  const so = process.argv[2] != null ? [+process.argv[2]] : [...Array(total).keys()];
  let falhas = 0;
  for (const i of so) {
    for (const tec of [null, "pulso", "ativacao", "catalise", "cristal"]) {
      const r = provaFase(i, tec);
      if (!r.ok) falhas++;
      console.log(`mundo ${i} ${tec || "comum"}: ${r.ok ? `tem saída, ${r.tempo.toFixed(0)} s no melhor caso, ${(r.mapa.larg / 20).toFixed(0)} blocos` : "SEM SAÍDA até " + r.onde}`);
    }
    const rota = provaDado(i, "rota"), energia = provaDado(i, "energia");
    if (!rota || !energia) falhas++;
    console.log(`mundo ${i} dados: rota ${rota ? "alcançável" : "INALCANÇÁVEL"}, energia com pulo extra ${energia ? "alcançável" : "INALCANÇÁVEL"}`);
  }
  console.log(falhas ? `${falhas} falha(s)` : "fases ok");
  process.exit(falhas ? 1 : 0);
}
})();
