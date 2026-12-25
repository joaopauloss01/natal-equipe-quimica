/* -------------------------------------------------------------------
 * Missão Natal Químico — Progresso salvo no aparelho
 *
 * Tudo fica no localStorage deste navegador; nada é enviado.
 * Sem armazenamento (aba anônima, bloqueio, espaço cheio), o jogo segue
 * na memória até a página fechar.
 *
 * Esquema 1:
 *   avatar, trilha, xp, especializacao, aliados[], aliado, mensagem
 *   respostas["trilha:mundo:encontro"] = { inicial, ajuda, dominio }
 *   recompensas["chave"] = 1           (cada XP e cada item único sai uma vez)
 *   trilhas[t].mundos[i] = { estrela, recorde:{pontos,dados,tempo}, tentativa }
 * `recorde` é permanente; `tentativa` é a partida em andamento.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const CHAVE = "natal-quimico";
  const VERSAO = 1;
  const MUNDOS = 8;

  const novoMundo = () => ({ estrela: false, recorde: { pontos: 0, dados: 0, tempo: 0 }, tentativa: null });
  const novo = () => ({
    v: VERSAO, avatar: null, trilha: "1", xp: 0, especializacao: null, aliados: [], aliado: null, mensagem: null,
    respostas: {}, recompensas: {},
    trilhas: { 1: { mundos: Array.from({ length: MUNDOS }, novoMundo) }, 2: { mundos: Array.from({ length: MUNDOS }, novoMundo) } }
  });

  // Completa o que faltar e descarta o que não tiver a forma esperada
  function arruma(d) {
    const b = novo();
    if (!d || typeof d !== "object") return b;
    const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
    b.avatar = Number.isInteger(d.avatar) ? d.avatar : null;
    b.trilha = d.trilha === "2" ? "2" : "1";
    b.xp = Number.isFinite(d.xp) && d.xp > 0 ? Math.floor(d.xp) : 0;
    b.especializacao = ["exploracao", "analise"].includes(d.especializacao) ? d.especializacao : null;
    b.aliados = Array.isArray(d.aliados) ? [...new Set(d.aliados.filter((n) => Number.isInteger(n) && n >= 1 && n <= 9))] : [];
    b.aliado = b.aliados.includes(d.aliado) ? d.aliado : b.aliados[b.aliados.length - 1] || null;
    b.mensagem = d.mensagem && typeof d.mensagem === "object" ? d.mensagem : null;
    b.respostas = obj(d.respostas); b.recompensas = obj(d.recompensas);
    for (const t of ["1", "2"]) {
      const m = obj(obj(d.trilhas)[t]).mundos;
      if (!Array.isArray(m)) continue;
      b.trilhas[t].mundos = b.trilhas[t].mundos.map((base, i) => {
        const x = obj(m[i]), r = obj(x.recorde);
        return { estrela: x.estrela === true, recorde: { pontos: +r.pontos || 0, dados: +r.dados || 0, tempo: +r.tempo || 0 }, tentativa: x.tentativa && typeof x.tentativa === "object" ? x.tentativa : base.tentativa };
      });
    }
    return b;
  }
  // Uma linha por versão antiga, quando o esquema mudar
  const MIGRA = {};

  function caixa(armazem) {
    let ok = true, dados = novo(), aviso = "";
    try {
      const bruto = armazem.getItem(CHAVE);
      if (bruto) {
        let d = null;
        try { d = JSON.parse(bruto); } catch { armazem.setItem(CHAVE + ".defeituoso", bruto); aviso = "O progresso salvo estava ilegível e foi guardado à parte."; }
        if (d && d.v > VERSAO) { ok = false; aviso = "Este progresso é de uma versão mais nova do jogo. Ele foi preservado, e esta visita não será salva."; }
        else { while (d && d.v < VERSAO && MIGRA[d.v]) d = MIGRA[d.v](d); dados = arruma(d); }
      }
      if (ok) { armazem.setItem(CHAVE + ".teste", "1"); armazem.removeItem(CHAVE + ".teste"); }
    } catch { ok = false; aviso = "Este navegador não deixa salvar. O jogo funciona, mas o progresso dura só esta visita."; }

    return {
      get dados() { return dados; },
      get salvando() { return ok; },
      get aviso() { return aviso; },
      salva() {
        if (!ok) return false;
        try { armazem.setItem(CHAVE, JSON.stringify(dados)); return true; } catch { ok = false; aviso = "Não deu para salvar agora. O progresso dura só esta visita."; return false; }
      },
      reinicia() {
        dados = novo();
        if (ok) { try { armazem.removeItem(CHAVE); } catch { ok = false; } }
        return dados;
      }
    };
  }
  function abre() {
    let a;
    try { a = raiz.localStorage; } catch { a = null; }
    return caixa(a || { getItem() { throw new Error("sem armazenamento"); } });
  }

  // Listas de sim/não viram texto curto
  const bits = (l) => l.map((x) => (x ? "1" : "0")).join("");
  const deBits = (s, n) => Array.from({ length: n }, (_, i) => typeof s === "string" && s[i] === "1");

  raiz.NATAL_PROGRESSO = { abre, caixa, arruma, novo, bits, deBits, CHAVE, VERSAO };
})(typeof window !== "undefined" ? window : globalThis);
