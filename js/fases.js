/* -------------------------------------------------------------------
 * Missão Natal Químico — As oito fases 2D
 *
 * Cada mundo tem o próprio percurso, o próprio obstáculo e o próprio cenário.
 * Estrutura comum: trecho A -> soldado 1 -> trecho B -> soldado 2 -> trecho C
 * (com a estação do equipamento) -> trecho do(a) professor(a) -> chefe.
 *
 * Três dados de laboratório por fase:
 *   rota    -> pede um caminho mais difícil
 *   gelo    -> atrás de uma barreira de gelo (Pulso térmico)
 *   energia -> alto demais para um pulo só (Energia de ativação)
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const { Obra } = raiz.NATAL_PLATAFORMA;

  const guarda = (o, key) => o.chao(9).guarda(key, 6);
  // Cofre de gelo com um degrau antes, para quem passa por cima sem abrir
  const cofre = (o, alt = 0) => o.chao(11, alt).solido(1.2, alt + 1.3, 1.6, 1.3).cofre(5, alt).mol(1.9, alt + 2.4);
  const chegada = (o) => o.chao(13).bandeira(1).guarda("boss", 8);
  const estacao = (o, alt = 0) => {
    o.chao(9, alt).bandeira(1.2, alt).placa(3, alt, "🎛️");
    o.estacao = { x: o.p + 5.2 * 20, y: 300 - alt * 20 };
    return o;
  };

  /* Trecho final: o(a) professor(a) convidado(a) muda o caminho com a própria técnica. */
  function trechoProfessor(o, tecnica) {
    switch (tecnica) {
      case "pulso": // congela a rota de baixo e mantém a de cima
        return o.chao(20).solido(5, 4.2, 9, 0.7).solido(5, 3.5, 0.7, 3.5, "gelo-rota").solido(13.3, 3.5, 0.7, 3.5, "gelo-rota")
          .plat(1.6, 2.2, 2).fila(6.5, 1, 4, 1.7).fila(7, 5.2, 4, 1.7).ini(6, 4.2, 6, 45);
      case "ativacao": // eleva a plataforma; a rampa ao lado resolve
        return o.chao(20).solido(11, 6.2, 3, 6.2).plat(2, 2, 2).plat(4.8, 3.8, 2).plat(7.6, 5.4, 2.2).arco(2.4, 3, 4, 6).plat(15, 3.4, 2);
      case "catalise": // esteira rápida embaixo, caminho lento em cima; a porta cobra o mesmo resultado
        return o.chao(3).chao(14, 0, { tipo: "esteira", v: 70 }).fila(2, 0.8, 3, 3).espinho(4.4, 0, 0.9).espinho(8.6, 0, 0.9)
          .plat(1, 3, 2.2).plat(5, 3.4, 2.2).plat(9, 3, 2.2).fila(2, 4.2, 3, 4).porta(13.2, 3).chao(4);
      case "cristal": // cristais no caminho: dá para pular ou recolher pisando
        return o.chao(20).cristal(3, 0, 2).cristal(7, 0, 2.6).cristal(11, 0, 2).cristal(14.4, 0, 3).ini(8.6, 0, 1.8, 30);
      default:
        return o.chao(7).ini(2, 0, 4, 60).fosso(4).plat(1.1, 1.5, 1.8, { my: 0.8, per: 2.6 }).chao(6, 1).voa(3, 3, 1.1, 2.2).fila(1, 2, 3);
    }
  }

  const MUNDOS = [
    /* 0 · Orgânica: molas, patrulhas e moléculas-plataforma que balançam */
    (o) => {
      o.chao(12).placa(3.5, 0, "?").fila(6, 1, 3).chao(9).bloco(2, 5, "super").ini(4, 0, 4, 40);
      o.fosso(3).arco(0, 1.6, 3, 3).chao(6, 1).mol(3, 2).fosso(4).plat(1, 2.4, 2, { tipo: "mol" }).mol(2, 3.6);
      guarda(o, "soldier1");
      o.chao(10).mola(4, 0).plat(6, 7.5, 3, { tipo: "mol" }).dado(7.5, 8.6).fila(6.4, 9, 3, 1.1);
      o.fosso(5).plat(1.5, 1.4, 2, { mx: 1.3, per: 3.2, tipo: "mol" }).chao(6, 1).ini(1, 1, 4, 50);
      o.fosso(6).plat(0.8, 1.6, 1.8, { tipo: "mol" }).plat(3.6, 2.8, 1.6, { tipo: "mol" }).arco(1, 3, 4, 4).chao(8).bloco(2, 5, "coracao").voa(5.5, 1.8, 1);
      cofre(o);
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(7).plat(0.8, 1.8, 1.9, { my: 1, per: 2.8, tipo: "mol" }).plat(4.2, 2.6, 1.9, { my: 1.2, per: 2.8, fase: 2, tipo: "mol" });
      o.chao(8).ini(1, 0, 6, 62).dado(5, 6.8, "energia").bloco(1.6, 5, "super");
    },
    /* 1 · Físico-Química: piso liso e pingentes de gelo que caem */
    (o) => {
      o.chao(9).fila(5, 1, 2).chao(12, 0, { tipo: "gelo" }).pingente(4, 7).pingente(8.5, 7).fila(3, 1, 4, 2);
      o.fosso(3).chao(8, 0, { tipo: "gelo" }).ini(2, 0, 4, 38).bloco(5, 5, "super").fosso(4).plat(1, 1.6, 2).mol(2, 2.8);
      guarda(o, "soldier1");
      o.chao(5).chao(7, 1.6, { tipo: "gelo" }).pingente(3.5, 8).fosso(4).chao(4, 2.6, { tipo: "gelo" }).fosso(4).plat(1.2, 2.6, 1.7).chao(7, 1, { tipo: "gelo" }).espinho(5.6, 1, 1.1).mol(3, 2.2);
      o.fosso(5).plat(1.6, 2, 2, { mx: 1.2, per: 3 }).plat(1.4, 5.2, 1.7).dado(2.2, 6.4).chao(10, 0, { tipo: "gelo" }).pingente(3, 7).pingente(5.6, 7).pingente(8.2, 7).bloco(1, 5, "coracao");
      cofre(o, 1.5); o.chao(2);
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(3).chao(3, 1, { tipo: "gelo" }).fosso(3).chao(3, 2, { tipo: "gelo" }).pingente(1.5, 8).fosso(4).chao(9, 0, { tipo: "gelo" }).ini(2, 0, 5, 55).dado(5, 6.8, "energia").pingente(7.5, 8);
    },
    /* 2 · Termodinâmica: jatos de vapor com ritmo e esteiras */
    (o) => {
      o.chao(9).fila(5, 1, 3).chao(12).jato(3, 0, 4.4, 2.6, 1.1).jato(8, 0, 4.4, 2.6, 1.1, 1.3).fila(4.5, 1, 2).bloco(5, 5, "super");
      o.chao(9, 0, { tipo: "esteira", v: -55 }).espinho(5, 0, 1).fosso(4).plat(1.1, 1.4, 1.8).mol(2, 2.7);
      guarda(o, "soldier1");
      o.chao(5).chao(11, 0, { tipo: "esteira", v: 60 }).jato(5, 0, 4.6, 2.4, 1).espinho(8.6, 0, 1).fila(2, 2.6, 3, 3.2);
      o.fosso(6).plat(1, 2, 2, { my: 1.5, per: 3 }).plat(4, 3, 1.7).plat(1.2, 6.2, 1.8).dado(2.1, 7.4).chao(8, 1).jato(2, 1, 4.4, 2.2, 1).jato(4.6, 1, 4.4, 2.2, 1, 0.8).bloco(6, 6, "coracao");
      cofre(o);
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(4).plat(1, 1.2, 2, { mx: 0.6, per: 2.4 }).chao(12).jato(2.5, 0, 4.6, 2.4, 1.1).jato(5.5, 0, 4.6, 2.4, 1.1, 0.8).jato(8.5, 0, 4.6, 2.4, 1.1, 1.6).fila(4, 1, 3, 3);
      o.fosso(3).chao(8).bandeira(0.8).dado(4.6, 6.8, "energia").ini(2.4, 0, 4, 50);
    },
    /* 3 · Operações I: medidor, módulos do decantador e plataformas que afundam */
    (o) => {
      o.chao(13).placa(4, 0, "vₛ = 1,8 m/h").plat(7.4, 2.6, 3.2);
      o.medidor = { x: o.p + 9 * 20, y: 300 - 3.8 * 20 };
      o.fosso(3).chao(13, 1);
      o.modulos = [2.2, 5.4, 8.6].map((dx) => ({ x: o.p + dx * 20, y: 300 - 6 * 20, w: 44, h: 28 }));
      o.fila(3.2, 2.4, 3, 3.2).ini(6, 1, 5, 40).fosso(5).plat(0.7, 1.4, 1.7, { cai: true }).plat(3, 1.4, 1.7, { cai: true }).arco(0.8, 2.6, 3, 3.6);
      cofre(o);
      guarda(o, "soldier1");
      o.chao(6).fosso(8).plat(0.7, 1.6, 1.7, { cai: true }).plat(3.3, 2.6, 1.7, { cai: true }).plat(5.9, 1.6, 1.7, { cai: true }).plat(3.4, 5.6, 1.6).dado(4.2, 6.8).arco(1.4, 3.6, 4, 5);
      o.chao(8).ini(1, 0, 5, 52).bloco(5, 5, "coracao").fosso(3).chao(5, 1.4).voa(2.5, 3.2, 1).fosso(3).plat(0.6, 1.4, 1.8, { cai: true });
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(9).plat(0.8, 1.2, 1.6, { cai: true }).plat(3.2, 2.2, 1.6, { my: 0.9, per: 2.6 }).plat(5.8, 2.6, 1.6, { cai: true }).fila(1.6, 2.6, 3, 2.6);
      o.chao(9).ini(1, 0, 3, 45).ini(5, 0, 3, 45).dado(5, 6.8, "energia").bloco(2, 5, "super");
    },
    /* 4 · Operações II: lava e placas que alternam entre quente e fria */
    (o) => {
      o.chao(10).fila(5, 1, 3).fosso(4, "lava").plat(1, 1, 2).chao(7).jato(3, 0, 4.4, 2.4, 1).bloco(4.6, 5, "super");
      o.fosso(6, "lava").plat(0.6, 1.2, 1.9, { pisca: [2, 1.1] }).plat(3.4, 1.8, 1.9, { pisca: [2, 1.1, 1.5] }).arco(1, 2.6, 4, 4);
      guarda(o, "soldier1");
      o.chao(6).ini(2, 0, 3, 45).fosso(8, "lava").plat(0.7, 1.4, 1.8, { pisca: [1.9, 1] }).plat(3.2, 2.4, 1.8).plat(5.8, 1.6, 1.8, { pisca: [1.9, 1, 1] }).plat(3.4, 5.4, 1.6, { pisca: [2.2, 1.2, 0.4] }).dado(4.2, 6.6);
      o.chao(9, 1).jato(3, 1, 4.6, 2.2, 1).jato(6, 1, 4.6, 2.2, 1, 1.1).mol(4.6, 2).fosso(4, "lava").plat(1.1, 2, 1.8, { my: 1, per: 2.6 }).chao(6).bloco(3, 5, "coracao").voa(4.4, 1.8, 0.9);
      o.fosso(3, "lava"); cofre(o, 2);
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(10, "lava").plat(0.7, 1.2, 1.8, { pisca: [1.8, 1] }).plat(3.2, 2.2, 1.7, { my: 0.9, per: 2.6 }).plat(5.7, 2.2, 1.8, { pisca: [1.8, 1, 0.9] }).plat(8, 1.4, 1.7).arco(1.4, 3, 5, 7);
      o.chao(9).jato(3, 0, 4.6, 2, 1).ini(4.4, 0, 3.4, 55).dado(5, 6.8, "energia");
    },
    /* 5 · Operações III: sobe a coluna de prato em prato com as bolhas */
    (o) => {
      o.chao(10).fila(5, 1, 3).chao(4, 2).chao(4, 4).chao(5, 6).mol(2.5, 7.2).bloco(1, 11, "super");
      o.fosso(5).plat(1.2, 5, 2, { my: 1.6, per: 3.2, tipo: "bolha" }).chao(5, 3).ini(0.6, 3, 3.4, 42).fosso(3);
      guarda(o, "soldier1");
      o.chao(6).plat(5, 2.6, 1.8, { my: 1, per: 2.8, tipo: "bolha" }).fosso(9).plat(1, 4.4, 1.8, { my: 1.2, per: 3, fase: 1, tipo: "bolha" }).plat(3.8, 6.6, 1.8, { my: 1, per: 2.6, tipo: "bolha" }).plat(6.6, 5.4, 1.8, { tipo: "bolha" }).plat(3.9, 9.6, 1.7, { tipo: "bolha" }).dado(4.8, 10.8).plat(1.4, 0.6, 1.8).plat(4.2, 1.2, 1.8, { cai: true }).plat(6.8, 2.4, 1.7).arco(4, 3, 3, 3);
      o.chao(6, 3).voa(3, 5, 1.1).bloco(1, 8, "coracao");
      cofre(o, 5); o.chao(3, 2.5);
      guarda(o, "soldier2");
      estacao(o);
      o.chao(3, 2).fosso(4).plat(1, 3.4, 1.8, { my: 1, per: 2.6, tipo: "bolha" }).chao(3, 5).espinho(1.2, 5, 0.9).fosso(5).plat(1.5, 5.4, 1.9, { mx: 1.1, per: 2.8, tipo: "bolha" }).chao(4, 4).ini(0.6, 4, 2.6, 40);
      o.chao(9).mola(1.4, 0).dado(6, 7, "energia").fila(4, 1, 3);
    },
    /* 6 · Reatores: pás de agitador girando e tanques em série */
    (o) => {
      o.chao(9).fila(5, 1, 2).chao(11).solido(4.6, 1.2, 1.2, 1.2).braco(5.2, 2.2, 2.2, 1, 2).fila(8, 1, 2).fosso(4).plat(1, 1.4, 2).chao(6).bloco(2, 5, "super").ini(1, 0, 4, 48);
      guarda(o, "soldier1");
      o.chao(12, 0, { tipo: "esteira", v: 45 }).braco(4, 0.6, 2.1, 2, 1.8).ini(7, 0, 3.6, 40).fosso(5).braco(2.5, 3.4, 2, 1, 2.4).plat(0.7, 1.4, 1.5).plat(3, 1.4, 1.5).arco(0.8, 2.8, 3, 3.4);
      o.chao(5, 1).fosso(8).plat(0.8, 2, 1.8, { cai: true }).plat(3.3, 3, 1.8, { my: 1, per: 2.6 }).plat(5.9, 2, 1.8, { cai: true }).plat(3.4, 6.6, 1.6).dado(4.2, 7.8).chao(7).bloco(2, 5, "coracao").espinho(5, 0, 1);
      cofre(o);
      guarda(o, "soldier2");
      estacao(o);
      o.chao(13).solido(3.4, 1.2, 1.2, 1.2).braco(4, 2.2, 2.2, 2, 1.7).solido(9, 1.2, 1.2, 1.2).braco(9.6, 2.2, 2.2, 2, -1.7).fila(6, 1, 2, 1.2);
      o.fosso(6).plat(0.8, 1.4, 1.7, { cai: true }).plat(3.4, 2.2, 1.8, { mx: 0.5, my: 0.6, per: 2.4 }).chao(7).dado(3.5, 6.8, "energia").ini(1, 0, 4.4, 58);
    },
    /* 7 · Numérica: nós que existem só em alguns passos de tempo */
    (o) => {
      o.chao(9).fila(5, 1, 3).fosso(8).plat(0.6, 1, 1.6, { pisca: [1.6, 0.8], tipo: "no" }).plat(3, 1.8, 1.6, { pisca: [1.6, 0.8, 1.6], tipo: "no" }).plat(5.5, 1, 1.7, { pisca: [1.6, 0.8, 0.8], tipo: "no" }).arco(1.2, 2.4, 4, 5.2);
      o.chao(9).ini(1, 0, 6, 60).bloco(3, 5, "super").voa(6.5, 2, 1);
      guarda(o, "soldier1");
      o.chao(5).fosso(3).chao(1.6, 1).fosso(3).chao(1.6, 2).fosso(3).chao(1.6, 3).fosso(4).plat(1.3, 3.2, 1.4, { pisca: [1.8, 0.8], tipo: "no" }).chao(5, 1.5).voa(2.5, 3.4, 1.1, 2).mol(1, 2.8);
      o.fosso(9).plat(0.7, 1.6, 1.6, { pisca: [1.7, 0.8], tipo: "no" }).plat(3.2, 2.6, 1.6, { my: 0.8, per: 2.4, tipo: "no" }).plat(5.8, 2.6, 1.6, { pisca: [1.7, 0.8, 0.9], tipo: "no" }).plat(3.4, 6, 1.5, { pisca: [2.2, 0.9], tipo: "no" }).dado(4.2, 7.2).arco(1.4, 3.6, 4, 5.6).chao(7).bloco(2, 5, "coracao").ini(1, 0, 4.6, 55);
      guarda(o, "soldier2");
      estacao(o);
      o.fosso(11).plat(0.7, 1.2, 1.6, { pisca: [1.6, 0.8], tipo: "no" }).plat(3.1, 2.2, 1.6, { pisca: [1.6, 0.8, 1.6], tipo: "no" }).plat(5.6, 2.2, 1.6, { mx: 0.7, per: 2.2, tipo: "no" }).plat(8.4, 1.6, 1.7, { pisca: [1.6, 0.8, 0.8], tipo: "no" }).arco(1.4, 3, 5, 8);
      cofre(o, 1);
      o.chao(9).ini(1, 0, 3, 55).voa(6.5, 1.7, 1, 1.9).dado(5, 6.8, "energia").espinho(5, 0, 0.8);
    }
  ];

  // Cenário de cada mundo: céu, silhueta ao fundo, terra e topo do chão
  const TEMAS = [
    { ceu: ["#120b33", "#3b1d6e", "#6d3fa8"], fundo: "moleculas", longe: "#2a1757", perto: "#1d1040", terra: "#4c2f86", topo: "#efe7ff", detalhe: "#a78bfa" },
    { ceu: ["#041c33", "#0b4a6f", "#4aa3c7"], fundo: "montanhas", longe: "#0f3f63", perto: "#0a2c49", terra: "#2b6d94", topo: "#f2fbff", detalhe: "#a5f3fc" },
    { ceu: ["#1d0a08", "#5a2010", "#b0561c"], fundo: "usina", longe: "#40180d", perto: "#2a0f08", terra: "#6b3a22", topo: "#ffe7cf", detalhe: "#fb923c" },
    { ceu: ["#1c1206", "#5b3b10", "#c08a2c"], fundo: "canion", longe: "#4a2f0f", perto: "#301d08", terra: "#8a5a24", topo: "#fff0c9", detalhe: "#fbbf24" },
    { ceu: ["#17050a", "#4c0f1c", "#a42a2a"], fundo: "forja", longe: "#3a0c16", perto: "#25070d", terra: "#4b3038", topo: "#ffd9d2", detalhe: "#f87171" },
    { ceu: ["#031a18", "#0b4a40", "#2f9a7a"], fundo: "torres", longe: "#0a3a33", perto: "#062622", terra: "#1f6657", topo: "#dffcef", detalhe: "#34d399" },
    { ceu: ["#150a2b", "#3a1a63", "#8a4bb8"], fundo: "tanques", longe: "#2b1350", perto: "#1b0b36", terra: "#54407c", topo: "#f3e8ff", detalhe: "#c084fc" },
    { ceu: ["#020c1f", "#07305c", "#1f78b4"], fundo: "malha", longe: "#0a2c52", perto: "#061c38", terra: "#1d4e7e", topo: "#e0f4ff", detalhe: "#38bdf8" }
  ];

  function montaFase(idx, tecnica) {
    const o = new Obra();
    MUNDOS[idx](o);
    trechoProfessor(o, tecnica);
    chegada(o);
    return o.pronta();
  }

  raiz.NATAL_FASES = { montaFase, TEMAS, total: MUNDOS.length };
})(typeof window !== "undefined" ? window : globalThis);
