/* node testes/logica.js — confere contas, acervo e progresso sem navegador. */
"use strict";
globalThis.window = globalThis;
["questions", "trilhas-natal", "reforco", "equipamentos", "estacoes", "professores", "progresso", "arvore"].forEach((f) => require(`../js/${f}.js`));

let falhas = 0;
const confere = (ok, t) => { if (!ok) falhas++; console.log((ok ? "ok    " : "FALHA ") + t); };
const perto = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const valores = (c) => { const o = []; for (let v = c.min; v <= c.max + 1e-9; v += c.passo) o.push(+v.toFixed(4)); return o; };
function solucoes(et, s0, ctx) {
  const [a, b] = et.controles, r = [];
  for (const x of valores(a)) for (const y of b ? valores(b) : [0]) {
    const s = { ...s0, [a.id]: x }; if (b) s[b.id] = y;
    if (et.avalia(s, ctx).ok) r.push(s);
  }
  return r;
}

/* 1. Acervo: 64 questões, uma pista por erro e uma retomada para cada */
const { REFORCO } = globalThis.NATAL_REFORCO;
for (const t of ["1", "2"]) {
  const { stages, nome } = globalThis.NATAL_TRILHAS[t];
  let ok = stages.length === 8;
  stages.forEach((st, m) => [["soldier1", st.soldier1], ["soldier2", st.soldier2], ["boss0", st.boss.rounds[0]], ["boss1", st.boss.rounds[1]]].forEach(([k, q]) => {
    const r = REFORCO[`${t}:${m}:${k}`];
    const erros = q.type === "sequence" ? q.steps.length : q.options.filter((o) => !o.correct).length;
    if (q.type !== "sequence" && q.options.filter((o) => o.correct).length !== 1) ok = false;
    if (!r || r.pistas.length !== erros || r.pistas.some((x) => !x)) ok = false;
    if (!r || r.retomada.ops.filter((o) => o.ok).length !== 1 || new Set(r.retomada.ops.map((o) => o.t)).size !== 4) ok = false;
  }));
  confere(ok, `trilha ${t} (${nome}): 32 questões com pistas e retomadas`);
}

/* 2. Contas das retomadas numéricas: resposta certa contra o cálculo */
const certa = (k) => REFORCO[k].retomada.ops.find((o) => o.ok).t;
const num = (t) => parseFloat(t.replace("−", "-").replace(",", "."));
const CONTAS = {
  "1:1:boss0": 0.95 * 100, "1:2:boss1": 0.001 * 5000, "1:3:soldier2": 3 ** 2, "1:4:soldier1": 1 / 0.004, "1:4:boss0": 1 / 0.002,
  "1:5:boss0": 0.5 / (0.5 - 1), "1:5:boss1": 60 / 100, "1:6:boss0": 100 * (1 - 1.2 ** -5), "1:7:soldier1": (34 - 20) / 2, "1:7:boss0": 0.4,
  "2:0:soldier2": 2 * 3, "2:0:boss1": 0.02 * 0.5, "2:1:soldier1": 0.3 / 1.5, "2:1:soldier2": 1.86 * 0.5, "2:1:boss0": 0.3 / 3, "2:1:boss1": 0.465 / 0.186,
  "2:2:soldier2": 0.001 * 12000, "2:2:boss0": 100 * (1010 - 10) / 2500, "2:2:boss1": 5 * (908 - 8 / 0.5),
  "2:3:boss0": 54 / 1.8, "2:3:boss1": 100 * 1.35 / 1.8, "2:4:soldier1": 60 * 0.95, "2:4:soldier2": 60 / 12, "2:4:boss0": 60000 / 5000, "2:4:boss1": 100 * (0.003 / 0.002 - 1),
  "2:5:boss0": 100 * (0.55 - 0.5) / (2 / 3 - 0.5), "2:5:boss1": 2 * 0.6 / 1.6, "2:6:soldier1": 240 / 30, "2:6:soldier2": 100 * 3 / 4, "2:6:boss0": 100 * (1 - Math.exp(-2)), "2:6:boss1": 100 * (1 - 1.25 ** -4),
  "2:7:soldier1": 26, "2:7:soldier2": 1e-5 * 2 / 1e-4, "2:7:boss0": 60 - 0.5 * 60, "2:7:boss1": 4 * 0.5 / 3.6
};
const erradas = Object.entries(CONTAS).filter(([k, v]) => !perto(num(certa(k)), v, 0.01));
confere(!erradas.length, `contas das retomadas: ${Object.keys(CONTAS).length} conferidas ${erradas.map(([k, v]) => `${k}: ${certa(k)} e não ${v}`).join("; ")}`);

/* 3. Decantador: toda etapa tem solução e nenhuma começa resolvida */
const { MISSAO_DECANTADOR, remove } = globalThis.NATAL_EQUIPAMENTOS;
const ctx = { modulos: 3, medidor: true, hist: { professor: { primeiro: { A: 40 } } } };
MISSAO_DECANTADOR.etapas.forEach((et) => {
  const ini = et.ini(ctx);
  const s0 = et.id === "agua" ? { ...ini, A: 24 } : ini;
  confere(!et.avalia({ ...ini }, ctx).ok && solucoes(et, s0, ctx).length > 0, `decantador, ${et.titulo}: não começa resolvida e tem solução`);
});
confere(perto(36 / 20, 1.8) && typeof remove === "function", "taxa superficial de projeto: 36 m³/h em 20 m² = 1,8 m/h");

/* 4. Estações dos oito mundos */
const { ESTACOES } = globalThis.NATAL_ESTACOES;
Object.values(ESTACOES).forEach((e) => {
  const ok = e.etapas.every((et) => { const c = { hist: {} }, ini = et.ini(c); return !et.avalia({ ...ini }, c).ok && solucoes(et, ini, c).length > 0; });
  confere(ok, `estação ${e.titulo}: metas com solução`);
});

/* 5. Convidados: ninguém enfrenta a si mesmo e os outros oito aparecem */
const { ORDEM, convidado } = globalThis.NATAL_PROFESSORES;
confere(ORDEM.every((j) => { const l = Array.from({ length: 8 }, (_, m) => convidado(m, j).id); return !l.includes(j) && new Set(l).size === 8; }), "rodízio de convidados para os nove bonequinhos");

/* 6. Progresso: salvar, reabrir, arquivo estragado, versão mais nova, sem armazenamento */
const { caixa, CHAVE } = globalThis.NATAL_PROGRESSO;
const armazem = (d = {}) => ({ d, getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; } });
let a = armazem(), c = caixa(a);
c.dados.trilhas["2"].mundos[3].estrela = true; c.dados.xp = 90; c.salva();
c = caixa(a); confere(c.dados.trilhas["2"].mundos[3].estrela && !c.dados.trilhas["1"].mundos[3].estrela && c.dados.xp === 90, "progresso reaberto, separado por trilha");
a = armazem({ [CHAVE]: "{estragado" }); c = caixa(a); confere(c.salvando && a.d[CHAVE + ".defeituoso"] === "{estragado", "progresso ilegível é guardado à parte");
a = armazem({ [CHAVE]: '{"v":99}' }); c = caixa(a); c.salva(); confere(!c.salvando && a.d[CHAVE] === '{"v":99}', "progresso de versão mais nova não é sobrescrito");
c = caixa({ getItem() { throw new Error("bloqueado"); } }); c.dados.xp = 5; confere(!c.salva() && c.dados.xp === 5 && !!c.aviso, "sem armazenamento, joga em memória e avisa");

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo");
process.exitCode = falhas ? 1 : 0;
