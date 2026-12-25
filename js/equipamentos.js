/* -------------------------------------------------------------------
 * Missão Natal Químico — Equipamentos
 *
 * MISSAO_DECANTADOR: missão completa de Operações Unitárias 1.
 * Painel: tela única que serve a qualquer equipamento (controles, desenho,
 * leituras, diálogo e perguntas de previsão).
 *
 * Modelo do decantador: sedimentação discreta ideal, alimentação uniforme na
 * profundidade, todas as partículas com a mesma velocidade vₛ.
 *   taxa superficial = Q/A          fração removida = min(1, vₛ·A/Q)
 * É um modelo de aula, não um dimensionamento industrial.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";

  const num = (n, d = 2) => n.toLocaleString("pt-BR", { maximumFractionDigits: d }).replace("-", "−");
  const remove = (v, A, Q) => Math.min(1, (v * A) / Q);
  const EPS = 1e-9;

  /* ---------- Desenho do decantador ---------- */
  // 20 faixas de entrada, cada uma vale 5%: o que se vê bate com a porcentagem.
  function desenhoDecantador({ Q, A, v, cortina, precisa = 36, extras = 0, trajetorias = true }) {
    const x0 = 24, x1 = 300, y0 = 36, y1 = 126, H = y1 - y0, N = 20;
    const queda = H * (v * A) / Q;
    let g = "";
    for (let j = 0; j < N; j++) {
      const y = y0 + ((j + 0.5) / N) * H, resta = y1 - y;
      const pega = resta <= queda + 1e-6;
      const fx = pega ? x0 + (x1 - x0) * (resta / queda) : x1, fy = pega ? y1 : y + queda;
      const cor = pega ? "#fde047" : "#fb7185";
      g += `<path class="eq-rota" d="M${x0} ${y.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}" stroke="${cor}"/>` +
        (pega ? `<circle cx="${fx.toFixed(1)}" cy="${(fy - 2).toFixed(1)}" r="3" fill="${cor}"/>` : `<rect x="${(fx - 1).toFixed(1)}" y="${(fy - 3).toFixed(1)}" width="6" height="6" fill="${cor}"/>`);
    }
    const falta = Math.max(0, precisa - Q), fila = Math.min(6, Math.ceil(falta / 4));
    let presentes = "";
    for (let i = 0; i < fila; i++) presentes += `<text x="${318 + (i % 2) * 18}" y="${122 - Math.floor(i / 2) * 17}" font-size="15" text-anchor="middle">🎁</text>`;
    let mods = "";
    const larg = Math.min(6.2, 312 / Math.max(A, 1));
    for (let i = 0; i < A; i++) mods += `<rect x="${(24 + i * larg).toFixed(1)}" y="142" width="${(larg - 1).toFixed(1)}" height="9" rx="1.5" fill="${i >= A - extras ? "#fb7185" : "#38bdf8"}"/>`;
    return `<defs><linearGradient id="eqAgua" x2="0" y2="1"><stop stop-color="#1b7fa6"/><stop offset="1" stop-color="#0b3f5a"/></linearGradient></defs>
      <text x="24" y="16" class="eq-rot">Entrada: ${num(Q)} m³/h</text>
      <text x="348" y="16" text-anchor="end" class="eq-rot">vₛ = ${num(v)} m/h</text>
      <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" fill="url(#eqAgua)"/>
      ${trajetorias && !cortina ? g : ""}
      ${cortina ? `<rect x="${x0 + 3}" y="${y0 + 3}" width="${x1 - x0 - 6}" height="${H - 6}" fill="#0f172a" opacity=".82"/><text x="162" y="78" text-anchor="middle" class="eq-rot">Trajetórias cobertas:</text><text x="162" y="95" text-anchor="middle" class="eq-rot">faça a previsão e teste</text>` : ""}
      <path d="M${x0} ${y0 - 6}V${y1}H${x1}V${y0 - 2}" fill="none" stroke="#a5f3fc" stroke-width="3"/>
      <path d="M6 44h16M302 44h16" stroke="#a5f3fc" stroke-width="3"/>
      ${presentes}${mods}
      <text x="24" y="165" class="eq-rot eq-peq">${num(A)} módulos de 1 m²${extras > 0 ? `, ${extras} além do necessário` : ""}</text>
      ${falta > 0 ? `<text x="348" y="140" text-anchor="end" class="eq-rot eq-peq">fila de presentes</text>` : ""}`;
  }

  /* ---------- Missão completa: a estrela do decantador ---------- */
  const leiturasDec = (s, v) => {
    const f = remove(v, s.A, s.Q);
    return [
      { id: "ts", rot: "Taxa superficial Q/A", val: s.Q / s.A, un: "m/h", oculto: s.semMedidor },
      { id: "rem", rot: "Remoção", val: 100 * f, un: "%", oculto: s.cortina }
    ];
  };

  const MISSAO_DECANTADOR = {
    id: "decantador",
    titulo: "A estrela do decantador",
    caderno: "As partículas entram espalhadas por igual na profundidade e todas descem com a mesma velocidade vₛ. No modelo ideal, a taxa superficial é Q/A e a fração removida é min(1, vₛ·A/Q). Cada linha do desenho vale 5% das partículas. O modelo não considera turbulência nem interação entre partículas: serve para entender, não para dimensionar uma estação real.",
    etapas: [
      {
        id: "agua", titulo: "A água da oficina", v: 1.8, precisa: 36,
        objetivo: "Entregue ao menos 36 m³/h sem deixar partícula escapar. Há até 24 m² de área.",
        fala: (c) => c.modulos >= 3
          ? "Você já abriu os três módulos no caminho: 24 m² prontos. Agora escolha a vazão."
          : `Você chegou com ${c.modulos === 2 ? "dois módulos de 8 m² abertos" : "um módulo de 8 m² aberto"}. Dá para abrir o resto aqui.`,
        ini: (c) => ({ Q: 54, A: 8 * Math.max(1, Math.min(3, c.modulos)), semMedidor: !c.medidor }),
        controles: [{ id: "Q", rot: "Vazão", un: "m³/h", min: 12, max: 60, passo: 1 }],
        botoes: (s) => [
          s.A < 24 && { rot: "🧱 Abrir módulo de 8 m²", faz: (x) => { x.A = Math.min(24, x.A + 8); } },
          s.semMedidor && { rot: "⏱️ Instalar o medidor", faz: (x) => { x.semMedidor = false; } }
        ].filter(Boolean),
        avalia(s) {
          const f = remove(1.8, s.A, s.Q);
          if (s.Q < 36) return { ok: false, msg: `A água sai limpa? ${f >= 1 - EPS ? "Sim" : "Nem isso"}. Mas a oficina recebe ${num(36 - s.Q)} m³/h a menos do que precisa, e a fila de presentes cresce.` };
          if (f < 1 - EPS) return { ok: false, msg: `Com Q/A = ${num(s.Q / s.A)} m/h, ${num(100 * (1 - f), 0)}% das partículas saem antes de tocar o fundo. ${s.A < 24 ? "Ainda há módulo para abrir." : "Reduza a vazão sem parar a produção."}` };
          return { ok: true, msg: `Funcionou com ${num(s.Q)} m³/h em ${num(s.A)} m²: a taxa superficial ficou em ${num(s.Q / s.A)} m/h, sem passar de vₛ. Com 24 m², dá para ir até 24 × 1,8 = 43,2 m³/h.` };
        }
      },
      {
        id: "espaco", titulo: "Espaço para os presentes", v: 1.8, precisa: 36,
        objetivo: "Mantenha 36 m³/h e ache a menor área inteira que ainda retém todas as partículas.",
        fala: (c) => `Na etapa anterior você usou ${num(c.hist.agua ? c.hist.agua.A : 24)} m². Os presentes precisam de espaço: quanto dá para devolver?`,
        antes: {
          id: "prev", q: "Antes de mexer, faça a previsão. Com Q = 36 m³/h e vₛ = 1,8 m/h, o que acontece se a área cair para 18 m²?",
          ops: [
            { t: "Q/A sobe para 2,0 m/h e parte das partículas escapa", ok: true },
            { t: "Q/A cai e o decantador retém ainda mais", pista: "A área está no denominador de Q/A. Diminuir a área faz a razão crescer." },
            { t: "Nada muda, porque a vazão é a mesma", pista: "A vazão é a mesma, mas cada metro quadrado passa a receber mais água." }
          ], porque: "36/18 = 2,0 m/h, maior que vₛ. Só 1,8/2,0 = 90% fica no tanque."
        },
        ini: () => ({ Q: 36, A: 32 }),
        controles: [{ id: "A", rot: "Área superficial", un: "m²", min: 10, max: 50, passo: 1 }],
        extras: (s) => Math.max(0, s.A - 20),
        avalia(s) {
          const f = remove(1.8, s.A, 36);
          if (f < 1 - EPS) return { ok: false, msg: `Com ${num(s.A)} m², Q/A = ${num(36 / s.A)} m/h passou de vₛ = 1,8 m/h: ${num(100 * (1 - f), 0)}% escapam. Devolva um pouco de área.` };
          if (s.A > 20) return { ok: false, msg: `Separou tudo, mas ${s.A === 21 ? "um módulo fica ocioso" : `${num(s.A - 20)} módulos ficam ociosos`}. Dá para liberar mais espaço.` };
          return { ok: true, msg: "Área mínima: 36/1,8 = 20 m². Nesse ponto a taxa superficial é igual à velocidade de sedimentação." };
        }
      },
      {
        id: "professor", titulo: "O desafio do(a) professor(a)", v: 0.9, precisa: 36,
        objetivo: "vₛ caiu para 0,9 m/h. Remova 90% ou mais, entregue ao menos 36 m³/h e use a menor área inteira.",
        fala: () => "A água esfriou, ficou mais viscosa e as partículas agora descem na metade da velocidade: 0,9 m/h. E eu só peço 90% de remoção. Cuidado para não me entregar mais do que pedi.",
        ini: () => ({ Q: 36, A: 20 }),
        controles: [{ id: "Q", rot: "Vazão", un: "m³/h", min: 12, max: 60, passo: 1 }, { id: "A", rot: "Área superficial", un: "m²", min: 10, max: 50, passo: 1 }],
        extras: (s) => (s.Q >= 36 && remove(0.9, s.A, s.Q) >= 0.9 - EPS ? Math.max(0, s.A - 36) : 0),
        avalia(s) {
          const f = remove(0.9, s.A, s.Q);
          if (s.Q < 36) return { ok: false, msg: `Você reduziu a vazão para ${num(s.Q)} m³/h. A remoção foi a ${num(100 * f, 0)}%, só que faltam ${num(36 - s.Q)} m³/h e a fila de presentes está crescendo.` };
          if (f < 0.9 - EPS) return { ok: false, msg: `${num(s.A)} m² para ${num(s.Q)} m³/h dão ${num(100 * f, 0)}% de remoção. Eu pedi 90%. Mais área, ou a vazão no mínimo da produção.` };
          if (s.A > 36) return { ok: false, msg: s.Q === 36 && s.A === 40
            ? "Com 40 m² você atendeu à separação: 100%. Mas ocupou quatro módulos a mais do que os 90% pedem."
            : `Com ${num(s.A)} m² você atendeu à separação (${num(100 * f, 0)}%), mas ocupou ${s.A === 37 ? "um módulo" : `${num(s.A - 36)} módulos`} a mais do que o necessário${s.Q > 36 ? ". Trabalhar no mínimo de 36 m³/h ajuda" : ""}.` };
          return { ok: true, msg: "Meta atingida: 0,9 × 36/36 = 0,90. São 36 m² para 90%. Para 100% seriam 40 m²." };
        },
        depois: {
          id: "expl", q: "Explique ao(à) professor(a): por que 36 m² bastam aqui, e não 40?",
          ops: [
            { t: "Porque a meta é 90%, e vₛ·A/Q = 0,9 × 36/36 = 0,90", ok: true },
            { t: "Porque 36 m² já retêm todas as partículas", pista: "Confira a remoção no painel: 10% ainda passam. Reter tudo pediria Q/A = 0,9 m/h." },
            { t: "Porque um tanque mais fundo compensa a área que falta", pista: "No modelo ideal a profundidade não aparece em vₛ·A/Q. Tanque mais fundo dá mais tempo, mas também mais caminho." }
          ], porque: "Remoção parcial pede menos área que remoção total: 0,90 × 36/0,9 = 36 m², contra 36/0,9 = 40 m²."
        }
      },
      {
        id: "transfere", titulo: "Agora sem ver o tanque", v: 1.8, precisa: 45, cortina: true,
        objetivo: "Nova oficina: 45 m³/h, vₛ = 1,8 m/h, reter tudo. Preveja a menor área inteira e só depois teste.",
        fala: (c) => {
          const h = c.hist.professor;
          const cita = h && h.primeiro && h.primeiro.A !== 36 ? `Você começou com ${num(h.primeiro.A)} m² e chegou aos 36.` : "Você acertou os 36 m² de primeira.";
          return `${cita} Última prova: outra vazão, com as trajetórias cobertas. Leve a ideia, não o número.`;
        },
        ini: () => ({ Q: 45, A: 36, cortina: true }),
        controles: [{ id: "A", rot: "Sua previsão de área", un: "m²", min: 10, max: 50, passo: 1 }],
        extras: (s) => (s.cortina ? 0 : Math.max(0, s.A - 25)),
        aoTestar: (s) => { s.cortina = false; },
        avalia(s) {
          const f = remove(1.8, s.A, 45);
          if (f < 1 - EPS) return { ok: false, msg: `Com ${num(s.A)} m², Q/A = ${num(45 / s.A)} m/h e ${num(100 * (1 - f), 0)}% escapam. A condição continua a mesma: Q/A não pode passar de vₛ.` };
          if (s.A > 25) return { ok: false, msg: `Retém tudo, com ${num(s.A - 25)} m² de sobra. Procure o ponto em que Q/A se iguala a vₛ.` };
          return { ok: true, msg: "É isso: 45/1,8 = 25 m². A ideia vale para qualquer vazão." };
        }
      }
    ],
    leituras: (s, et) => leiturasDec(s, et.v),
    // Estrela-guia no decantador: remoção prevista para cada área, na vazão atual
    guia: (s, et) => {
      const X = (a) => 40 + ((a - 8) / 42) * 306, Y = (f) => 74 - f * 60;
      let d = "";
      for (let a = 8; a <= 50; a++) d += `${a > 8 ? "L" : "M"}${X(a).toFixed(1)} ${Y(remove(et.v, a, s.Q)).toFixed(1)}`;
      return `<svg viewBox="0 0 360 96" class="eq-svg" role="img" aria-label="Curva prevista de remoção por área"><path d="M40 10V74H348" fill="none" stroke="#a5f3fc" stroke-width="2"/><path d="${d}" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="7 4"/><circle cx="${X(s.A).toFixed(1)}" cy="${Y(remove(et.v, s.A, s.Q)).toFixed(1)}" r="5" fill="#67e8f9"/><text x="36" y="18" text-anchor="end" class="eq-rot eq-peq">100%</text><text x="36" y="77" text-anchor="end" class="eq-rot eq-peq">0%</text><text x="194" y="90" text-anchor="middle" class="eq-rot eq-peq">remoção prevista para áreas de 8 a 50 m², com ${num(s.Q)} m³/h</text></svg>`;
    },
    desenho: (s, et) => desenhoDecantador({ Q: s.Q, A: s.A, v: et.v, cortina: s.cortina, precisa: et.precisa, extras: s.testou && et.extras ? et.extras(s) : 0 })
  };

  /* ---------------------------------------------------------------
   * Pergunta curta, com pista ligada ao erro
   * ------------------------------------------------------------- */
  function perguntaCurta(el, perg, fim) {
    let errou = false;
    const ops = perg.ops.map((o) => ({ o, k: Math.random() })).sort((a, b) => a.k - b.k).map((x) => x.o);
    el.innerHTML = `<p class="mini-q">${perg.q}</p><div class="options-list"></div><p class="mini-pista" role="status"></p>`;
    const lista = el.querySelector(".options-list"), pista = el.querySelector(".mini-pista");
    ops.forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "opt-btn"; b.dataset.correct = o.ok ? "true" : "false";
      b.innerHTML = `<span class="opt-key">${"ABCD"[i]}</span><span>${o.t}</span>`;
      b.addEventListener("click", () => {
        if (b.disabled) return;
        if (!o.ok) { errou = true; b.disabled = true; b.classList.add("wrong"); pista.textContent = o.pista || "Ainda não. Tente outra."; fim("erro"); return; }
        lista.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        b.classList.add("correct");
        pista.innerHTML = `<strong>${errou ? "Agora sim." : "Certo."}</strong> ${perg.porque || ""}`;
        fim(errou ? "ajuda" : "primeira");
      });
      lista.appendChild(b);
    });
  }

  /* ---------------------------------------------------------------
   * Painel: liga um equipamento à tela
   * ------------------------------------------------------------- */
  class Painel {
    constructor() {
      const $ = (id) => document.getElementById(id);
      this.el = {
        titulo: $("eqTitulo"), etapa: $("eqEtapa"), objetivo: $("eqObjetivo"), fala: $("eqFala"), rosto: $("eqRosto"),
        svg: $("eqSvg"), leituras: $("eqLeituras"), botoes: $("eqBotoes"), controles: $("eqControles"), msg: $("eqMsg"),
        testar: $("eqTestar"), avancar: $("eqAvancar"), pergunta: $("eqPergunta"), ajuste: $("eqAjuste"), caderno: $("eqCaderno"),
        painel: $("eqPainel"), compara: $("eqCompara"), pular: $("eqPular"), guia: $("eqGuia")
      };
      this.el.pular.addEventListener("click", () => { this.op.som("toque"); this.op.aoFim(this.ctx); });
      this.el.testar.addEventListener("click", () => this.testa());
      this.el.avancar.addEventListener("click", () => this.avanca());
    }

    /* op: { def, etapas: [índices], ctx, rosto, salvo, som, aoTestar, aoResponder, aoEtapa, aoFim } */
    abre(op) {
      this.op = op; this.def = op.def; this.fila = op.etapas.slice(); this.ctx = op.ctx;
      this.el.titulo.textContent = this.def.titulo;
      this.el.caderno.textContent = this.def.caderno;
      if (op.rosto) { this.el.rosto.src = op.rosto; this.el.rosto.style.display = ""; } else this.el.rosto.style.display = "none";
      this.comeca(op.salvo);
    }
    comeca(salvo) {
      this.et = this.def.etapas[this.fila[0]];
      this.s = Object.assign(this.et.ini(this.ctx), salvo && salvo.etapa === this.et.id ? salvo.s : null);
      this.testes = salvo && salvo.etapa === this.et.id ? salvo.testes || 0 : 0;
      this.primeiro = salvo && salvo.etapa === this.et.id ? salvo.primeiro : null;
      this.testados = []; this.pontos = [];
      this.venceu = false; this.espectro = false; this.guia = false;
      const { et, el } = this;
      el.etapa.textContent = et.titulo;
      el.objetivo.textContent = et.objetivo;
      el.fala.textContent = et.fala(this.ctx);
      el.msg.textContent = ""; el.msg.className = "eq-msg";
      el.compara.innerHTML = ""; el.pular.style.display = "none";
      el.pergunta.style.display = "none"; el.pergunta.innerHTML = "";
      el.avancar.style.display = "none";
      el.painel.scrollTop = 0;
      this.montaControles();
      if (et.antes && !this.testes && !this.s.previu) this.pergunta(et.antes, () => { this.s.previu = true; this.mostraAjuste(true); });
      else this.mostraAjuste(true);
      this.pinta();
    }
    mostraAjuste(on) { this.el.ajuste.style.display = on ? "" : "none"; }
    pergunta(perg, depois) {
      this.mostraAjuste(false);
      this.el.pergunta.style.display = "";
      perguntaCurta(this.el.pergunta, perg, (r) => {
        if (r === "erro") { this.op.som("erro"); return; }
        this.op.som("certo");
        this.op.aoResponder(`${this.def.id}:${perg.id}`, r === "primeira");
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn btn-primary eq-segue"; b.textContent = "Continuar";
        b.addEventListener("click", () => { this.el.pergunta.style.display = "none"; depois(); this.el.painel.scrollTop = 0; });
        this.el.pergunta.appendChild(b);
        b.scrollIntoView({ block: "nearest" });
      });
    }
    montaControles() {
      const { el, et, s } = this;
      el.controles.innerHTML = "";
      this.sliders = et.controles.map((c) => {
        const l = document.createElement("div");
        l.className = "eq-ctrl";
        l.innerHTML = `<div class="eq-ctrl-top"><label for="eq_${c.id}">${c.rot}</label><output></output></div>
          <div class="eq-ctrl-linha"><button type="button" class="eq-passo" aria-label="Diminuir ${c.rot}">−</button>
          <input id="eq_${c.id}" type="range" min="${c.min}" max="${c.max}" step="${c.passo}">
          <button type="button" class="eq-passo" aria-label="Aumentar ${c.rot}">+</button></div>`;
        const inp = l.querySelector("input"), out = l.querySelector("output"), [menos, mais] = l.querySelectorAll(".eq-passo");
        inp.value = s[c.id];
        const muda = (v) => {
          if (this.venceu) return;
          const n = Math.max(c.min, Math.min(c.max, v));
          s[c.id] = Math.round(n / c.passo) * c.passo;
          s[c.id] = +s[c.id].toFixed(4);
          inp.value = s[c.id]; s.testou = false;
          this.pinta();
        };
        inp.addEventListener("input", () => muda(+inp.value));
        menos.addEventListener("click", () => muda(s[c.id] - c.passo));
        mais.addEventListener("click", () => muda(s[c.id] + c.passo));
        el.controles.appendChild(l);
        return { c, inp, out, botoes: [menos, mais] };
      });
    }
    leiturasAgora() { return this.def.leituras(this.s, this.et, this.ctx); }
    ultimo() { return this.testados[this.testados.length - 1] || null; }
    igual(t) { return this.et.controles.every((c) => Math.abs(t.controles[c.id] - this.s[c.id]) < 1e-6); }
    recado(t) { this.el.msg.textContent = t; this.el.msg.className = "eq-msg info"; }

    /* Técnicas de equipamento. Devolve true ou o motivo de não ter funcionado. */
    tecnica(qual) {
      if (this.venceu || this.el.ajuste.style.display === "none") return "Use enquanto estiver ajustando o equipamento.";
      if (qual === "estrela") {
        if (this.et.semPrevisao) return "O(a) professor(a) cobriu o gráfico: aqui vale só o medidor.";
        this.guia = true;
      } else if (qual === "espectro") {
        if (!this.ultimo()) return "Teste uma vez antes: o Espectro compara com o último teste.";
        this.espectro = true;
      } else {
        const cur = { controles: Object.fromEntries(this.et.controles.map((c) => [c.id, this.s[c.id]])), leituras: this.def.leituras(this.s, this.et, this.ctx) };
        const u = this.ultimo();
        const volta = u && !this.igual(u) ? u : this.testados[this.testados.length - 2];
        if (!volta) return "Teste ao menos dois ajustes diferentes antes de comparar.";
        Object.assign(this.s, volta.controles);
        const lin = (r, a, b) => `<tr><td>${r}</td><td>${a}</td><td>${b}</td></tr>`;
        this.el.compara.innerHTML = `<table class="eq-tabela"><thead><tr><th></th><th>Restaurado</th><th>Você tinha</th></tr></thead><tbody>${
          this.et.controles.map((c) => lin(c.rot, `${num(volta.controles[c.id])} ${c.un}`, `${num(cur.controles[c.id])} ${c.un}`)).join("")}${
          volta.leituras.map((l, i) => lin(l.rot, `${num(l.val)} ${l.un}`, this.def.graf && !(u && this.testados.length > 1 && volta !== u) ? "teste para ver" : `${num(cur.leituras[i].val)} ${cur.leituras[i].un}`)).join("")}</tbody></table>`;
      }
      this.pinta();
      return true;
    }
    // Espectro: ícone e cor no que mudou desde o último teste
    marca(id, val) {
      const u = this.espectro && this.ultimo();
      if (!u) return "";
      const l = u.leituras.find((x) => x.id === id), antes = l ? l.val : u.controles[id];
      if (antes == null || Math.abs(antes - val) < 1e-6) return "";
      return val > antes ? ' <em class="subiu">▲ subiu</em>' : ' <em class="desceu">▼ desceu</em>';
    }
    pinta() {
      const { el, et, s, def } = this;
      this.sliders.forEach(({ c, inp, out, botoes }) => {
        inp.value = s[c.id];
        out.innerHTML = `${num(s[c.id])} ${c.un}${this.marca(c.id, s[c.id])}`;
        inp.disabled = this.venceu; botoes.forEach((b) => { b.disabled = this.venceu; });
      });
      el.svg.innerHTML = def.desenho(s, et, this);
      // Nas estações o medidor só responde depois do teste; no decantador as trajetórias são ao vivo
      const u = this.ultimo(), aoVivo = !def.graf, velho = !aoVivo && u && !this.igual(u);
      el.leituras.innerHTML = this.leiturasAgora().map((l) => {
        const lido = aoVivo ? l : u && u.leituras.find((x) => x.id === l.id);
        const marca = l.oculto || (!aoVivo && !this.espectro) ? "" : this.marca(l.id, l.val);
        const texto = l.oculto ? "?" : !lido ? "teste para ler" : num(lido.val) + (lido.un === "%" ? "%" : " " + lido.un);
        return `<div class="eq-leitura${marca ? " mudou" : ""}${velho ? " velho" : ""}"><span>${l.rot}${velho ? " (último teste)" : ""}</span><strong>${texto}${marca}</strong></div>`;
      }).join("");
      el.guia.innerHTML = this.guia && def.guia ? def.guia(s, et) : "";
      el.guia.style.display = el.guia.innerHTML ? "" : "none";
      el.botoes.innerHTML = "";
      (et.botoes && !this.venceu ? et.botoes(s) : []).forEach((b) => {
        const x = document.createElement("button");
        x.type = "button"; x.className = "eq-extra"; x.textContent = b.rot;
        x.addEventListener("click", () => { b.faz(s); this.op.som("toque"); this.pinta(); });
        el.botoes.appendChild(x);
      });
      el.testar.style.display = this.venceu ? "none" : "";
    }
    testa() {
      if (this.venceu) return;
      const { et, s, el } = this;
      s.testou = true;
      this.testes++;
      const controles = {};
      et.controles.forEach((c) => { controles[c.id] = s[c.id]; });
      if (!this.primeiro) this.primeiro = { ...s };
      const r = et.avalia(s, this.ctx);
      if (et.aoTestar) et.aoTestar(s);
      this.testados.push({ controles, leituras: this.leiturasAgora(), ok: r.ok });
      if (this.def.graf) this.pontos.push({ x: s[this.def.graf.eixo], y: this.def.graf.y(s, et.par), ok: r.ok });
      if (!r.ok && this.op.podePular && this.testes >= this.op.podePular) el.pular.style.display = "";
      if (r.ok) el.pular.style.display = "none";
      el.msg.textContent = r.msg;
      el.msg.className = "eq-msg " + (r.ok ? "ok" : "err");
      this.op.som(r.ok ? "certo" : "erro");
      if (r.ok) {
        this.venceu = true;
        this.ctx.hist[et.id] = { ...s, testes: this.testes, primeiro: this.primeiro };
        el.avancar.style.display = "";
        el.avancar.textContent = et.depois ? "Explicar o resultado" : this.fila.length > 1 ? "Próximo desafio" : "Concluir";
      }
      this.op.aoTestar(r.ok, this.testes, this.estado());
      this.pinta();
      (r.ok ? el.avancar : el.msg).scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    estado() { return { etapa: this.et.id, s: { ...this.s }, testes: this.testes, primeiro: this.primeiro }; }
    avanca() {
      this.op.som("toque");
      const { et } = this;
      if (et.depois && !this.s.explicou) {
        this.el.avancar.style.display = "none";
        this.pergunta(et.depois, () => { this.s.explicou = true; this.segue(); });
        this.el.pergunta.scrollIntoView({ block: "start" });
        return;
      }
      this.segue();
    }
    segue() {
      this.el.avancar.style.display = "none";
      this.op.aoEtapa(this.et.id, this.testes);
      this.fila.shift();
      if (this.fila.length) this.comeca(null); else this.op.aoFim(this.ctx);
    }
  }

  raiz.NATAL_EQUIPAMENTOS = { MISSAO_DECANTADOR, Painel, perguntaCurta, desenhoDecantador, remove, num };
})(typeof window !== "undefined" ? window : globalThis);
