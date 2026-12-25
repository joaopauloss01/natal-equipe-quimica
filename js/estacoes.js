/* -------------------------------------------------------------------
 * Missão Natal Químico — Estações: um equipamento pequeno por mundo
 *
 * Ficam no caminho, antes do chefe, e são opcionais. Dão função às técnicas de
 * equipamento (Espectro, Equilíbrio, Estrela-guia) em todos os mundos, e o
 * ajuste escolhido volta na fala do(a) professor(a).
 *
 * Cada estação tem duas etapas: `meta` (no caminho) e `perturba` (quando o
 * professor muda a alimentação). As contas usam os mesmos modelos ideais das
 * questões; testes/logica.js confere que toda meta tem solução.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const { num, remove } = raiz.NATAL_EQUIPAMENTOS;
  const E = 1e-9;

  /* ---------- Gráfico: testados, meta e, com a Estrela-guia, a curva ---------- */
  function grafico(def, s, et, painel) {
    const g = def.graf, X0 = 46, X1 = 346, Y0 = 134, Y1 = 14;
    const cx = et.controles.find((c) => c.id === g.eixo);
    const fx = (x) => X0 + ((x - cx.min) / (cx.max - cx.min)) * (X1 - X0);
    const [a, b] = g.faixa(et.par);
    const fy = (y) => Math.max(Y1 - 4, Math.min(Y0 + 4, Y0 - ((y - a) / (b - a)) * (Y0 - Y1)));
    let o = "";
    const alvo = g.alvo(et.par, s);
    if (alvo && !et.semPrevisao) {
      const t = fy(Math.min(b, alvo[1])), h = fy(Math.max(a, alvo[0])) - t;
      o += `<rect x="${X0}" y="${t.toFixed(1)}" width="${X1 - X0}" height="${Math.max(3, h).toFixed(1)}" fill="#34d399" opacity=".24"/><text x="${X1 - 4}" y="${(t + 12).toFixed(1)}" text-anchor="end" class="eq-rot eq-peq">meta</text>`;
    }
    for (let i = 0; i <= 4; i++) {
      const y = a + ((b - a) * i) / 4, x = cx.min + ((cx.max - cx.min) * i) / 4;
      o += `<path d="M${X0} ${fy(y).toFixed(1)}H${X1}" stroke="#fff" opacity=".1"/><text x="${X0 - 5}" y="${(fy(y) + 4).toFixed(1)}" text-anchor="end" class="eq-rot eq-peq">${num(y, g.casas || 0)}</text>`;
      o += `<text x="${fx(x).toFixed(1)}" y="147" text-anchor="middle" class="eq-rot eq-peq">${num(x, 1)}</text>`;
    }
    o += `<path d="M${X0} ${Y1}V${Y0}H${X1}" fill="none" stroke="#a5f3fc" stroke-width="2"/><text x="${(X0 + X1) / 2}" y="163" text-anchor="middle" class="eq-rot eq-peq">${g.rx}</text><text x="${X0 + 5}" y="12" class="eq-rot eq-peq">${g.ry}</text>`;
    if (et.semPrevisao) return o + `<rect x="${X0 + 2}" y="${Y1 + 4}" width="${X1 - X0 - 4}" height="${Y0 - Y1 - 6}" fill="#0f172a" opacity=".86"/><text x="196" y="72" text-anchor="middle" class="eq-rot">Gráfico coberto pelo(a) professor(a)</text><text x="196" y="90" text-anchor="middle" class="eq-rot">use as leituras do medidor</text>`;
    if (painel.guia) {
      let d = "";
      for (let i = 0; i <= 60; i++) { const x = cx.min + ((cx.max - cx.min) * i) / 60; d += `${i ? "L" : "M"}${fx(x).toFixed(1)} ${fy(g.y({ ...s, [g.eixo]: x }, et.par)).toFixed(1)}`; }
      o += `<path d="${d}" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="7 4"/>`;
    }
    (painel.pontos || []).forEach((p, i, l) => { o += `<circle cx="${fx(p.x).toFixed(1)}" cy="${fy(p.y).toFixed(1)}" r="4.5" fill="${p.ok ? "#34d399" : "#fb7185"}" opacity="${i === l.length - 1 ? 1 : 0.55}"/>`; });
    if (g.marca) o += g.marca(s, et.par, fx, fy);
    // Ajuste atual: linha no eixo; a altura só aparece depois de testar
    o += `<path d="M${fx(s[g.eixo]).toFixed(1)} ${Y1}V${Y0}" stroke="#67e8f9" stroke-width="2" stroke-dasharray="3 4"/><path d="M${(fx(s[g.eixo]) - 6).toFixed(1)} ${Y0 + 9}l6 -8l6 8z" fill="#67e8f9"/>`;
    return o;
  }

  const ctrl = (id, rot, un, min, max, passo) => ({ id, rot, un, min, max, passo });
  /* Monta uma estação a partir das contas */
  function estacao(c) {
    const etapa = (id, par, ini, titulo, objetivo, fala) => ({ id, par, titulo, objetivo, fala: () => fala, ini: () => ({ ...ini }), controles: c.controles, avalia: (s) => c.avalia(s, par) });
    const def = {
      id: c.id, titulo: c.titulo, caderno: c.caderno, graf: c.graf, calcula: c.calcula, resumo: c.resumo,
      etapas: [
        etapa("meta", c.par, c.ini, c.acao, c.objetivo(c.par), c.fala),
        etapa("perturba", { ...c.par, ...c.muda.par }, c.muda.ini || c.ini, "Nova alimentação", c.objetivo({ ...c.par, ...c.muda.par }), c.muda.fala)
      ],
      leituras: (s, et) => c.leituras(s, et.par),
      desenho: c.desenho || ((s, et, painel) => grafico(def, s, et, painel))
    };
    return def;
  }
  const ok = (msg) => ({ ok: true, msg }), nao = (msg) => ({ ok: false, msg });

  /* ---------- Contas ---------- */
  const alinhado = (ang) => (ang <= 90 ? 0 : Math.cos(((180 - ang) * Math.PI) / 180) ** 2);
  const vRel = (s, p) => (p.k * alinhado(s.ang) * s.c) / 0.2;
  const tCong = (m, p) => -1.86 * p.i * m;
  const potencia = (s, p) => s.m * (p.wt - 8 / (s.eta / 100));
  const uSujo = (s) => 1 / (0.002 + 0.0005 * (1 - s.limp / 100));
  const calor = (s, p) => (uSujo(s) * s.A * p.dt) / 1000;
  function flash(beta, z) { // β em %, α = 2
    let a = 0, b = 1;
    const y = (x) => (2 * x) / (1 + x);
    for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if ((1 - beta / 100) * x + (beta / 100) * y(x) < z) a = x; else b = x; }
    return { x: a, y: y(a) };
  }
  const xSerie = (s, p) => 1 - (1 + (p.k * s.tau) / s.N) ** -s.N;
  const fo = (s, p) => (p.a * s.dt) / (0.1 / s.n) ** 2;

  const ESTACOES = [
    estacao({
      id: "e0", titulo: "Modelo molecular", acao: "Oriente o ataque",
      caderno: "v = k[CH₃Br][OH⁻] na SN2 elementar. O ângulo é medido em relação à ligação C–Br: 180° é o ataque pelo lado oposto. O efeito do ângulo aqui é um esquema didático; na solução as colisões têm todas as orientações, e isso já está dentro de k.",
      par: { k: 1, meta: 2, max: 0.45 }, ini: { ang: 110, c: 0.2 },
      fala: "O OH⁻ precisa chegar por onde o Br não atrapalha. Mostre o ângulo e a concentração.",
      objetivo: (p) => `Chegue a ${num(p.meta)} vezes a velocidade de referência com [OH⁻] de no máximo ${num(p.max)} mol/L.`,
      controles: [ctrl("ang", "Ângulo de ataque", "°", 90, 180, 5), ctrl("c", "[OH⁻]", "mol/L", 0.1, 0.6, 0.05)],
      graf: { eixo: "c", rx: "[OH⁻] (mol/L)", ry: "Velocidade relativa", casas: 1, faixa: () => [0, 3], y: vRel, alvo: (p) => [p.meta, 3] },
      leituras: (s, p) => [{ id: "v", rot: "Velocidade relativa", val: vRel(s, p), un: "×" }, { id: "al", rot: "Alinhamento", val: 100 * alinhado(s.ang), un: "%" }],
      avalia: (s, p) => s.c > p.max + E ? nao(`A velocidade foi a ${num(vRel(s, p))}×, mas com [OH⁻] acima do limite. Melhore o ângulo em vez de gastar reagente.`)
        : vRel(s, p) < p.meta - E ? nao(alinhado(s.ang) < 0.95 ? `Com ${s.ang}°, o grupo que sai ainda atrapalha: ${num(vRel(s, p))}×. Procure o lado oposto ao Br.` : `Ângulo bom, mas só ${num(vRel(s, p))}×. A ordem em OH⁻ é um: a velocidade acompanha a concentração.`)
          : ok(`${num(vRel(s, p))}× com o ataque a ${s.ang}° e ${num(s.c)} mol/L. É o ataque pelo lado oposto ao Br.`),
      resumo: (s) => `Você atacou a ${s.ang}° com [OH⁻] = ${num(s.c)} mol/L.`,
      muda: { par: { k: 0.5, meta: 1.2, max: 0.5 }, ini: { ang: 150, c: 0.3 }, fala: "Troquei o substrato por um mais impedido: k caiu à metade. Ajuste de novo." }
    }),
    estacao({
      id: "e1", titulo: "Banho de resfriamento", acao: "Ajuste o banho",
      caderno: "ΔT = i·Kc·m, com Kc = 1,86 K·kg/mol para a água. Glicose não se dissocia (i = 1). Para NaCl usamos o limite ideal i = 2; em solução real o valor medido costuma ser um pouco menor.",
      par: { i: 1, alvo: -1.8, max: 1, nome: "glicose" }, ini: { m: 0.4, T: -1 },
      fala: "A calda tem que sair bem fria, mas líquida. Se congelar, entope a linha dos presentes.",
      objetivo: (p) => `Leve o banho a ${num(p.alvo)} °C ou menos sem congelar a calda, com no máximo ${num(p.max)} mol/kg de ${p.nome}.`,
      controles: [ctrl("m", "Molalidade", "mol/kg", 0, 2, 0.1), ctrl("T", "Temperatura do banho", "°C", -5, 0, 0.1)],
      graf: {
        eixo: "m", rx: "Molalidade (mol/kg)", ry: "T de congelamento (°C)", casas: 1, faixa: () => [-5, 0], y: (s, p) => tCong(s.m, p), alvo: (p) => [-5, p.alvo],
        marca: (s, p, fx, fy) => `<path d="M46 ${fy(s.T).toFixed(1)}H346" stroke="#38bdf8" stroke-width="2"/><text x="340" y="${(fy(s.T) - 4).toFixed(1)}" text-anchor="end" class="eq-rot eq-peq">banho</text>`
      },
      leituras: (s, p) => [{ id: "tc", rot: "T de congelamento", val: tCong(s.m, p), un: "°C" }, { id: "folga", rot: "Folga até congelar", val: s.T - tCong(s.m, p), un: "K" }],
      avalia: (s, p) => s.T < tCong(s.m, p) - E ? nao(`Congelou: com ${num(s.m)} mol/kg a calda resiste até ${num(tCong(s.m, p))} °C, e o banho está a ${num(s.T)} °C.`)
        : s.T > p.alvo + E ? nao(`Líquida, mas o banho está a ${num(s.T)} °C. Falta esfriar até ${num(p.alvo)} °C.`)
          : s.m > p.max + E ? nao(`Funciona, mas passou de ${num(p.max)} mol/kg de ${p.nome}. Dá para usar menos.`)
            : ok(`Calda líquida a ${num(s.T)} °C: com ${num(s.m)} mol/kg ela só congelaria a ${num(tCong(s.m, p))} °C.`),
      resumo: (s) => `Você deixou o banho a ${num(s.T)} °C com ${num(s.m)} mol/kg.`,
      muda: { par: { i: 2, alvo: -3.6, nome: "NaCl" }, ini: { m: 0.5, T: -1.8 }, fala: "Troquei a glicose por NaCl: agora cada fórmula vira dois íons. Quero −3,6 °C." }
    }),
    estacao({
      id: "e2", titulo: "Painel da usina", acao: "Alimente as luzes",
      caderno: "Potência líquida = ṁ·(w da turbina − w da bomba). A bomba ideal consome 8 kJ/kg; com eficiência isentrópica η, consome 8/η.",
      par: { wt: 908, meta: 3590, max: 4 }, ini: { m: 3, eta: 60 },
      fala: "As luzes da equipe pedem potência, e a caldeira tem limite de vapor.",
      objetivo: (p) => `Entregue ao menos ${num(p.meta)} kW com no máximo ${num(p.max)} kg/s de vapor.`,
      controles: [ctrl("m", "Vazão de vapor", "kg/s", 1, 6, 0.5), ctrl("eta", "Eficiência da bomba", "%", 50, 100, 5)],
      graf: { eixo: "m", rx: "Vazão de vapor (kg/s)", ry: "Potência líquida (kW)", faixa: () => [0, 6000], y: potencia, alvo: (p) => [p.meta, 6000] },
      leituras: (s, p) => [{ id: "p", rot: "Potência líquida", val: potencia(s, p), un: "kW" }, { id: "b", rot: "Consumo da bomba", val: 8 / (s.eta / 100), un: "kJ/kg" }],
      avalia: (s, p) => s.m > p.max + E ? nao(`Potência de sobra (${num(potencia(s, p), 0)} kW), mas a caldeira só dá ${num(p.max)} kg/s.`)
        : potencia(s, p) < p.meta - E ? nao(s.m < p.max ? `${num(potencia(s, p), 0)} kW. A vazão ainda pode subir.` : `Faltam ${num(p.meta - potencia(s, p), 1)} kW. A bomba está consumindo ${num(8 / (s.eta / 100))} kJ/kg; dá para melhorar.`)
          : ok(`${num(potencia(s, p), 0)} kW. Repare: a bomba pesa pouco, mas na conta justa ela decide.`),
      resumo: (s) => `Você acendeu as luzes com ${num(s.m)} kg/s e bomba a ${s.eta}%.`,
      muda: { par: { wt: 858, meta: 3800, max: 4.5 }, ini: { m: 3.5, eta: 50 }, fala: "O condensador esquentou: a turbina agora entrega 858 kJ/kg." }
    }),
    estacao({
      id: "e3", titulo: "Decantador", acao: "Regule o decantador",
      caderno: raiz.NATAL_EQUIPAMENTOS.MISSAO_DECANTADOR.caderno,
      par: { v: 1.2, f: 1 }, ini: { A: 20 },
      fala: "Hoje a partícula crítica desce a 1,2 m/h e a oficina manda 36 m³/h.",
      objetivo: (p) => `36 m³/h, vₛ = ${num(p.v)} m/h: remova ${num(100 * p.f)}% com a menor área inteira.`,
      controles: [ctrl("A", "Área superficial", "m²", 10, 50, 1)],
      graf: { eixo: "A", rx: "Área (m²)", ry: "Remoção (%)", faixa: () => [0, 100], y: (s, p) => 100 * remove(p.v, s.A, 36), alvo: (p) => [100 * p.f, 100] },
      leituras: (s, p) => [{ id: "ts", rot: "Taxa superficial Q/A", val: 36 / s.A, un: "m/h" }, { id: "r", rot: "Remoção", val: 100 * remove(p.v, s.A, 36), un: "%" }],
      avalia: (s, p) => { const min = Math.ceil((36 * p.f) / p.v - 1e-7); return remove(p.v, s.A, 36) < p.f - E ? nao(`Só ${num(100 * remove(p.v, s.A, 36), 0)}% ficam no tanque. Falta área.`) : s.A > min ? nao(`Atende, com ${s.A - min} m² de sobra.`) : ok(`${s.A} m² é a menor área inteira para ${num(100 * p.f)}% de remoção.`); },
      resumo: (s) => `Você fechou o decantador em ${s.A} m².`,
      muda: { par: { v: 0.8, f: 0.8 }, ini: { A: 30 }, fala: "Mudei a alimentação: partículas mais finas, que descem a 0,8 m/h. Aceito 80% de remoção." }
    }),
    estacao({
      id: "e4", titulo: "Trocador de calor", acao: "Abra módulos e limpe os tubos",
      caderno: "Q̇ = U·A·ΔTml, com F = 1. U limpo = 500 W/(m²·K). A incrustação soma até 0,0005 m²·K/W: 1/U = 0,002 + Rf.",
      par: { dt: 20, meta: 60, max: 7 }, ini: { A: 4, limp: 0 },
      fala: "O trocador está incrustado. Mais módulos ou mais limpeza? O espaço é curto.",
      objetivo: (p) => `Troque ao menos ${num(p.meta)} kW com até ${p.max} m² (ΔTml = ${num(p.dt)} K).`,
      controles: [ctrl("A", "Módulos de 1 m²", "m²", 1, 12, 1), ctrl("limp", "Limpeza dos tubos", "%", 0, 100, 10)],
      graf: { eixo: "A", rx: "Área (m²)", ry: "Calor trocado (kW)", faixa: () => [0, 120], y: calor, alvo: (p) => [p.meta, 120] },
      leituras: (s, p) => [{ id: "q", rot: "Calor trocado", val: calor(s, p), un: "kW" }, { id: "u", rot: "U com incrustação", val: uSujo(s), un: "W/(m²·K)" }],
      avalia: (s, p) => s.A > p.max ? nao(`${num(calor(s, p), 1)} kW, mas não cabem ${s.A} m². Tente limpar.`)
        : calor(s, p) < p.meta - E ? nao(`${num(calor(s, p), 1)} kW. ${s.A < p.max ? "Ainda cabe módulo." : "A área acabou: o que resta é diminuir a resistência da incrustação."}`)
          : ok(`${num(calor(s, p), 1)} kW com ${s.A} m² e ${s.limp}% de limpeza: U subiu para ${num(uSujo(s), 0)} W/(m²·K).`),
      resumo: (s) => `Você usou ${s.A} m² e limpou ${s.limp}% dos tubos.`,
      muda: { par: { dt: 15, meta: 48 }, ini: { A: 5, limp: 20 }, fala: "Mudei as temperaturas: a diferença média caiu para 15 K. Preciso de 48 kW." }
    }),
    estacao({
      id: "e5", titulo: "Vaso de flash", acao: "Divida a corrente",
      caderno: "Um estágio de equilíbrio com α = 2 constante: y = 2x/(1 + x) e z = (1 − β)x + βy, em que β é a fração vaporizada.",
      par: { z: 0.6, y: 0.7, meta: 42 }, ini: { beta: 60, F: 80 },
      fala: "Quero vapor rico em A, e quero bastante. As duas coisas brigam.",
      objetivo: (p) => `Produza ao menos ${num(p.meta)} kmol/h de vapor com yA ≥ ${num(p.y)} (alimentação zA = ${num(p.z)}).`,
      controles: [ctrl("beta", "Fração vaporizada", "%", 5, 95, 5), ctrl("F", "Alimentação", "kmol/h", 50, 150, 5)],
      graf: { eixo: "beta", rx: "Fração vaporizada (%)", ry: "yA no vapor", casas: 2, faixa: () => [0.4, 0.8], y: (s, p) => flash(s.beta, p.z).y, alvo: (p) => [p.y, 0.8] },
      leituras: (s, p) => [{ id: "y", rot: "yA no vapor", val: flash(s.beta, p.z).y, un: "" }, { id: "V", rot: "Vapor", val: (s.beta / 100) * s.F, un: "kmol/h" }],
      avalia: (s, p) => { const f = flash(s.beta, p.z), V = (s.beta / 100) * s.F; return f.y < p.y - E ? nao(`yA = ${num(f.y, 3)}. Quanto mais se vaporiza, mais B vai junto. Vaporize menos.`) : V < p.meta - E ? nao(`Vapor rico (yA = ${num(f.y, 3)}), mas só ${num(V, 1)} kmol/h. Dá para alimentar mais.`) : ok(`${num(V, 1)} kmol/h com yA = ${num(f.y, 3)}; o líquido sai com xA = ${num(f.x, 3)}.`); },
      resumo: (s) => `Você vaporizou ${s.beta}% de ${s.F} kmol/h.`,
      muda: { par: { z: 0.5, y: 0.6, meta: 40 }, ini: { beta: 60, F: 70 }, fala: "Empobreci a alimentação: zA caiu para 0,50. Quero yA de pelo menos 0,60." }
    }),
    estacao({
      id: "e6", titulo: "Tanques em série", acao: "Reconfigure os reatores",
      caderno: "Primeira ordem irreversível, isotérmica, densidade constante, N CSTR ideais iguais: X = 1 − (1 + kτ/N)⁻ᴺ, com τ total. Quando N cresce, X se aproxima do PFR: 1 − exp(−kτ).",
      par: { k: 0.2, X: 0.59, tau: 5, N: 4 }, ini: { N: 1, tau: 5 },
      fala: "Mesmo volume total, mais conversão. Como você divide?",
      objetivo: (p) => `Converta ao menos ${num(100 * p.X)}% com τ total de até ${num(p.tau)} min e o menor número de tanques (k = ${num(p.k)} min⁻¹).`,
      controles: [ctrl("N", "Tanques em série", "", 1, 6, 1), ctrl("tau", "Tempo espacial total", "min", 1, 15, 0.5)],
      graf: { eixo: "tau", rx: "Tempo espacial total (min)", ry: "Conversão (%)", faixa: () => [0, 100], y: (s, p) => 100 * xSerie(s, p), alvo: (p) => [100 * p.X, 100] },
      leituras: (s, p) => [{ id: "x", rot: "Conversão", val: 100 * xSerie(s, p), un: "%" }, { id: "pfr", rot: "Limite do PFR", val: 100 * (1 - Math.exp(-p.k * s.tau)), un: "%" }],
      avalia: (s, p) => s.tau > p.tau + E ? nao(`${num(100 * xSerie(s, p), 1)}%, mas τ passou de ${num(p.tau)} min. Não há mais volume.`)
        : xSerie(s, p) < p.X - E ? nao(`${num(100 * xSerie(s, p), 1)}%. ${s.tau < p.tau ? "Ainda há tempo espacial disponível." : "Mesmo volume, mais divisões: aproxime-se do PFR."}`)
          : s.N > p.N ? nao(`${num(100 * xSerie(s, p), 1)}% com ${s.N} tanques. Dá para fazer com menos.`)
            : ok(`${num(100 * xSerie(s, p), 1)}% com ${s.N} tanques. O PFR de mesmo volume daria ${num(100 * (1 - Math.exp(-p.k * s.tau)), 1)}%.`),
      resumo: (s) => `Você montou ${s.N} tanque${s.N > 1 ? "s" : ""} com τ = ${num(s.tau)} min.`,
      muda: { par: { k: 0.15, tau: 7, N: 3 }, ini: { N: 1, tau: 5 }, fala: "Esfriei o reator: k caiu para 0,15 min⁻¹. Dou até 7 min." }
    }),
    estacao({
      id: "e7", titulo: "Malha da simulação", acao: "Refine a malha",
      caderno: "Difusão 1D por FTCS em uma barra de 0,1 m: Fo = αΔt/Δx², estável se Fo ≤ 0,5. Dividir Δx por 2 divide o maior Δt por 4.",
      par: { a: 1e-5, dt: 1 }, ini: { n: 10, dt: 4 },
      fala: "Quero mais detalhe no perfil, sem a simulação explodir nem levar o Natal inteiro.",
      objetivo: (p) => `Δx de 5 mm ou menos, solução estável e Δt de pelo menos ${num(p.dt)} s.`,
      controles: [ctrl("n", "Intervalos na barra", "", 5, 25, 1), ctrl("dt", "Passo de tempo", "s", 0.25, 6, 0.25)],
      graf: { eixo: "dt", rx: "Passo de tempo (s)", ry: "Fourier de malha", casas: 1, faixa: () => [0, 2], y: fo, alvo: () => [0, 0.5] },
      leituras: (s, p) => [{ id: "fo", rot: "Fourier de malha", val: fo(s, p), un: "" }, { id: "dx", rot: "Δx", val: 100 / s.n, un: "mm" }],
      avalia: (s, p) => fo(s, p) > 0.5 + E ? nao(`Fo = ${num(fo(s, p))}: a temperatura oscila e explode. Reduza Δt.`)
        : 100 / s.n > 5 + E ? nao(`Estável, mas Δx = ${num(100 / s.n, 1)} mm ainda é grosso.`)
          : s.dt < p.dt - E ? nao(`Estável e detalhado, mas com Δt = ${num(s.dt)} s a simulação demora demais.`)
            : ok(`Fo = ${num(fo(s, p))} com Δx = ${num(100 / s.n, 1)} mm: estável, detalhado e sem passos sobrando.`),
      resumo: (s) => `Você usou ${s.n} intervalos com Δt = ${num(s.dt)} s.`,
      muda: { par: { a: 2e-5, dt: 0.5 }, ini: { n: 12, dt: 2 }, fala: "Troquei o material: a difusividade dobrou, para 2 × 10⁻⁵ m²/s." }
    })
  ];

  raiz.NATAL_ESTACOES = { ESTACOES };
})(typeof window !== "undefined" ? window : globalThis);
