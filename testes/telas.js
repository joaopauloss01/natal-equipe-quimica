/* Robô de teste: joga dentro do iframe pelo que está na tela, como um jogador faria. */
(async () => {
  "use strict";
  const p = new URLSearchParams(location.search);
  // tamanhos=320x568,360x640@125 roda um depois do outro (@125 = fonte a 125%)
  const lista = (p.get("tamanhos") || `${p.get("w") || 390}x${p.get("h") || 844}@${p.get("fonte") || 100}`)
    .split(",").map((t) => { const [wh, f] = t.split("@"); const [w, h] = wh.split("x"); return { w: +w, h: +h, f: +(f || 100) }; });
  let { w: W, h: H, f: fonte } = lista[0];
  const curto = p.get("curto") === "1"; // só mostra falhas
  const base = p.get("base") || "../";
  const cena = p.get("cena") || "batalha";
  const pausa = p.get("pausa") || "";
  const quadro = document.getElementById("aparelho");
  const saida = document.getElementById("saida");
  const linhas = [];
  let falhas = 0;
  const diz = (t) => { linhas.push(t); saida.textContent = linhas.join("\n"); };
  let certos = 0;
  const confere = (ok, t) => { if (ok) certos++; else falhas++; if (!ok || !curto) diz((ok ? "ok    " : "FALHA ") + t); return ok; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  const abre = (url) => new Promise((r) => { quadro.onload = r; quadro.src = url; });
  let doc, win;
  const $ = (s) => doc.querySelector(s);
  const visivel = (el) => !!el && el.getClientRects().length > 0 && win.getComputedStyle(el).visibility !== "hidden";
  async function ate(fn, ms = 6000, nome = "") {
    const t0 = performance.now();
    while (performance.now() - t0 < ms) { const v = fn(); if (v) return v; await espera(40); }
    throw new Error("tempo esgotado: " + nome);
  }
  function toca(el) {
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: "touch", clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, view: win };
    el.dispatchEvent(new win.PointerEvent("pointerdown", o));
    el.dispatchEvent(new win.PointerEvent("pointerup", o));
    el.click();
  }
  // Quem está no centro do elemento é ele mesmo? (nada por cima, dentro da tela)
  function tocavel(el) {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > W || y > H) return false;
    const alvo = doc.elementFromPoint(x, y);
    return !!alvo && (alvo === el || el.contains(alvo));
  }
  function sobraLateral() {
    const ruins = [];
    doc.querySelectorAll(".screen.active *").forEach((el) => {
      if (!visivel(el) || el.closest(".arcade-banner")) return;
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > W + 1 || r.left < -1)) ruins.push(el.id || el.className || el.tagName);
    });
    return ruins;
  }
  async function inicia(extra = "") {
    await abre(`${base}game.html?avatar=9${extra}`);
    win = quadro.contentWindow; doc = quadro.contentDocument;
    doc.documentElement.style.fontSize = fonte + "%";
    // Celular não reserva largura para a barra de rolagem
    const st = doc.createElement("style");
    st.textContent = "*{scrollbar-width:none!important}";
    doc.head.appendChild(st);
    await espera(400);
  }

  const kit = { p, base, pausa, quadro, diz, confere, espera, abre, $, visivel, ate, toca, tocavel, sobraLateral, inicia,
    get doc() { return doc; }, get win() { return win; },
    get W() { return W; }, get H() { return H; }, get fonte() { return fonte; } };
  window.KIT = kit;

  // Entra no mundo pelo mapa. No jogo antigo o mapa abre a fase direto.
  kit.entra = async (mundo, perguntas) => {
    toca($("#goHubBtn")); await espera(150);
    toca(doc.querySelectorAll(".topic-card")[mundo]); await espera(200);
    const comeca = $("#bfComecar");
    if (!comeca) return;
    confere(!sobraLateral().length, `mundo ${mundo}: apresentação cabe na largura`);
    const modos = doc.querySelectorAll("#bfModos .bf-op");
    if (modos.length) toca(modos[perguntas ? 1 : 0]);
    if (pausa === "apresentacao") fim("apresentação");
    comeca.scrollIntoView({ block: "center" }); await espera(60);
    confere(tocavel(comeca), `mundo ${mundo}: botão Começar alcançável`);
    toca(comeca); await espera(200);
  };
  const regula = async (id, v) => { const i = $("#eq_" + id); i.value = v; i.dispatchEvent(new win.Event("input", { bubbles: true })); await espera(40); };
  const responde = async (certo = true) => {
    await espera(60);
    const b = [...doc.querySelectorAll("#eqPergunta .opt-btn, #acaoChefe .opt-btn")].filter((x) => visivel(x) && !x.disabled).find((x) => (x.dataset.correct === "true") === certo);
    b.scrollIntoView({ block: "center" }); await espera(60);
    confere(tocavel(b), "pergunta: alternativa alcançável");
    toca(b); await espera(120);
  };
  const testaEq = async (texto) => {
    const b = $("#eqTestar"); b.scrollIntoView({ block: "nearest" }); await espera(80);
    confere(tocavel(b), "botão Testar alcançável");
    toca(b); await espera(500);
    const m = $("#eqMsg").textContent;
    confere(m.includes(texto), `resposta do equipamento: ${m.slice(0, 110)}`);
  };
  Object.assign(kit, { regula, responde, testaEq });

  const cenas = {
    /* Missão do decantador inteira pelo atalho, errando e acertando */
    async missao() {
      await inicia(p.get("extra") || "");
      await kit.entra(3, false);
      const topo = () => { const r = $("#eqSvg").getBoundingClientRect(); return r.top >= 0 && r.bottom <= H + 1 && r.width > 100; };
      toca($("#skipToBattleBtn")); await ate(() => visivel($("#equipScreen")), 4000, "equipamento"); await espera(150);
      confere(topo(), "decantador inteiro na tela"); confere(!sobraLateral().length, "nada sobrando na largura " + sobraLateral().slice(0, 3));
      if (pausa === "m0") fim("etapa 1");
      await testaEq("escapam".slice(0, 0));
      toca($("#eqBotoes .eq-extra")); await espera(60); toca($("#eqBotoes .eq-extra")); await espera(60);
      await regula("Q", 30); await testaEq("fila de presentes");
      if (pausa === "m1") fim("fila crescendo");
      await regula("Q", 44); await testaEq("%"); await regula("Q", 43); await testaEq("43,2");
      toca($("#eqAvancar")); await espera(300);
      toca($("#skipToBattleBtn")); await ate(() => visivel($("#equipScreen")), 4000, "etapa 2"); await espera(150);
      await responde(false); await responde(true); toca($(".eq-segue")); await espera(100);
      await regula("A", 19); await testaEq("escapam"); await regula("A", 22); await testaEq("ociosos"); await regula("A", 20); await testaEq("20 m²");
      toca($("#eqAvancar")); await espera(300);
      toca($("#skipToBattleBtn")); await ate(() => visivel($("#equipScreen")), 4000, "etapa 3"); await espera(150);
      await regula("A", 40); await testaEq("quatro módulos");
      if (pausa === "m3") fim("40 m²");
      await regula("Q", 24); await testaEq("fila de presentes"); await regula("Q", 36); await regula("A", 35); await testaEq("90%"); await regula("A", 36); await testaEq("36 m² para 90%");
      toca($("#eqAvancar")); await espera(150); await responde(false); await responde(true); toca($(".eq-segue")); await espera(200);
      confere($("#eqFala").textContent.includes("40 m²"), "diálogo lembra os 40 m² escolhidos antes");
      if (pausa === "m4") fim("previsão");
      await regula("A", 24); await testaEq("escapam"); await regula("A", 25); await testaEq("25 m²");
      toca($("#eqAvancar")); await ate(() => $("#worldClearModal.open"), 3000, "estrela");
      confere(true, "estrela conquistada no equipamento");
    },
    /* Percurso de um ou mais mundos, só com toques: mundos=0,3,5 */
    async fase() {
      for (const mundo of (p.get("mundos") || "0").split(",").map(Number)) {
        await inicia("&teste=1" + (p.get("extra") || ""));
        await kit.carregaRobo();
        await kit.entra(mundo, true); await espera(300);
        const w = $("#marioWrap").getBoundingClientRect(), pj = $("#padJump").getBoundingClientRect();
        confere(w.bottom <= H && pj.bottom <= H && w.width > 0, `mundo ${mundo}: percurso ${Math.round(w.width)}x${Math.round(w.height)} e botões cabem na tela`);
        confere(tocavel($("#padJump")) && tocavel($("#skipToBattleBtn")) && !sobraLateral().length, `mundo ${mundo}: botões alcançáveis, nada sobrando ${sobraLateral().slice(0, 3)}`);
        if (pausa.startsWith("x")) { await kit.jogaFase((f) => f.j.x > +pausa.slice(1) && f.j.chao); fim("mundo " + mundo + " em " + pausa); }
        for (const g of ["soldado 1", "soldado 2", "chefe"]) {
          const r = await kit.jogaFase(null, 70);
          confere(r.ok, `mundo ${mundo} até ${g}: ${r.tempo.toFixed(0)} s, ${r.perdeu || 0} coração(ões) perdidos, parou em x=${r.x}`);
          if (!r.ok) break;
          await ate(() => visivel($("#pokeMenu")), 4000, "batalha com " + g);
          if (g === "chefe") break;
          await espera(200);
          toca($("#cmdAttack")); await espera(60);
          const certa = [...doc.querySelectorAll(".opt-btn")].find((b) => b.dataset.correct === "true");
          if (certa && visivel(certa)) toca(certa); else await resolveOrdem();
          await espera(200); toca($("#nextBtn"));
          await ate(() => visivel($("#marioWrap")), 3000, "volta à fase"); await espera(150);
        }
      }
    },
    /* Batalha inteira de um mundo pelo atalho: menu, dica, erro, acerto, especial e K.O. */
    async batalha() {
      const mundo = +(p.get("mundo") || 0);
      await inicia(p.get("extra") || "");
      await kit.entra(mundo, true);
      for (const fase of ["soldado 1", "soldado 2", "chefe 1", "chefe 2"]) {
        if (fase !== "chefe 2") {
          toca($("#skipToBattleBtn"));
          await ate(() => visivel($("#pokeMenu")), 6000, "menu de " + fase);
          await espera(250);
        }
        await rodada(fase);
      }
      await ate(() => $("#worldClearModal.open"), 3000, "fim do mundo");
      confere(true, "mundo concluído");
    }
  };

  /* Joga a fase de plataforma até o próximo guardião só com toques nos botões da tela. */
  async function jogaFase(robo, ate_, maxSeg = 60) {
    const R = robo, P = win.NATAL_PLATAFORMA, espiao = win.NATAL_ESPIAO;
    const dp = $("#dpad"), pu = $("#padJump");
    let lado = 0, pulando = false;
    const ponto = (el, fx) => { const r = el.getBoundingClientRect(); return { bubbles: true, cancelable: true, pointerId: el === dp ? 11 : 12, pointerType: "touch", clientX: r.left + r.width * fx, clientY: r.top + r.height / 2, view: win }; };
    const manda = (a) => {
      const l = a.dir ? 1 : a.esq ? -1 : 0;
      if (l !== lado) {
        if (l === 0) dp.dispatchEvent(new win.PointerEvent("pointerup", ponto(dp, 0.5)));
        else dp.dispatchEvent(new win.PointerEvent(lado === 0 ? "pointerdown" : "pointermove", ponto(dp, l > 0 ? 0.8 : 0.2)));
        lado = l;
      }
      if (!!a.pulo !== pulando) { pulando = !!a.pulo; pu.dispatchEvent(new win.PointerEvent(pulando ? "pointerdown" : "pointerup", ponto(pu, 0.5))); }
    };
    const quadro_ = () => new Promise((r) => win.requestAnimationFrame(r));
    const vidas0 = espiao.vidas;
    let plano = [], base0 = null, planos = 0;
    const t0 = espiao.fase.t;
    while (espiao.ativa) {
      const f = espiao.fase;
      if (f.t - t0 > maxSeg) { manda({}); return { ok: false, tempo: f.t - t0, planos, x: Math.round(f.j.x) }; }
      if (ate_ && ate_(f)) break;
      const g = f.mapa.guardas.find((_, i) => !f.guardas[i]);
      if (!plano.length || !base0) {
        const r = R.busca(P.copia(f), (_, e) => e && e.t === "guarda", () => g.x - 38, 700, true);
        plano = r ? r.acoes.slice() : [1]; base0 = P.copia(f); planos++;
      }
      const a = R.ACOES[plano.shift()];
      manda(a);
      const alvoT = f.t + R.QUADROS * P.PASSO;
      while (espiao.ativa && espiao.fase.t < alvoT - 0.004) await quadro_();
      // Confere se o jogo foi para onde o plano dizia; se desviou, planeja de novo
      for (let q = 0; q < R.QUADROS; q++) P.passo(base0, a);
      base0.eventos.length = 0;
      if (Math.hypot(base0.j.x - espiao.fase.j.x, base0.j.y - espiao.fase.j.y) > 5) base0 = null;
    }
    manda({});
    return { ok: true, tempo: espiao.fase.t - t0, planos, perdeu: vidas0 - espiao.vidas, x: Math.round(espiao.fase.j.x) };
  }
  kit.jogaFase = (ate_, m) => jogaFase(win.ROBO_FASES, ate_, m);
  kit.carregaRobo = async () => {
    const s = doc.createElement("script"); s.src = new URL("fases.js", location.href).href;
    await new Promise((r) => { s.onload = r; doc.body.appendChild(s); });
  };

  async function rodada(fase) {
    const arena = $("#arenaWrap"), card = $(".quest-card");
    const dentro = (el) => { const a = el.getBoundingClientRect(); return a.top >= -1 && a.bottom <= H + 1; };
    confere(dentro(arena), `${fase}: arena inteira na tela (${Math.round(arena.clientWidth)}x${Math.round(arena.clientHeight)})`);
    if (visivel($("#pokeMenu"))) toca($("#cmdAttack"));
    await espera(80);
    confere(card.scrollTop === 0, `${fase}: questão começa do topo`);
    const sobra = sobraLateral();
    confere(!sobra.length, `${fase}: nada passa da largura ${sobra.slice(0, 4).join(", ")}`);
    const dica = $("#hintBtn");
    confere(!!dica && visivel(dica), `${fase}: botão de dica dentro do painel`);
    if (dica && !dica.disabled && fase === "chefe 2") {
      dica.scrollIntoView({ block: "center" }); await espera(80);
      confere(tocavel(dica), `${fase}: dica alcançável`);
      toca(dica); await espera(500);
      confere(visivel($("#hintBox")), `${fase}: dica aberta`);
    }
    if (pausa === fase + ":pergunta") return fim("parado em " + pausa);
    const opcoes = [...doc.querySelectorAll(".opt-btn")].filter(visivel);
    if (opcoes.length) {
      const ultima = opcoes[opcoes.length - 1];
      ultima.scrollIntoView({ block: "end" }); await espera(80);
      confere(tocavel(ultima) && dentro(arena), `${fase}: alternativa D alcançável com a arena à vista`);
      if (fase !== "soldado 1") {
        const antes = $("#heroHpText").textContent;
        const erradas = opcoes.filter((b) => b.dataset.correct === "false" && !b.disabled);
        toca(erradas[0]); toca(erradas[1]); // toque repetido durante o contra-ataque
        await espera(120);
        const perdeu = parseInt(antes, 10) - parseInt($("#heroHpText").textContent, 10);
        confere(perdeu === 1, `${fase}: dois toques seguidos no erro custam 1 coração (custaram ${perdeu})`);
        await espera(700);
        confere(tocavel($("#feedbackTitle")) && dentro(arena), `${fase}: explicação do erro à vista`);
        if (pausa === fase + ":erro") return fim("parado em " + pausa);
        toca($("#nextBtn")); await espera(300);
      }
    }
    // Especial, se estiver carregado
    const sup = $("#superBtn");
    let especial = false;
    if (visivel(sup) && !sup.disabled) { toca(sup); especial = true; await espera(1250); }
    if (opcoes.length) toca(opcoes.find((b) => b.dataset.correct === "true"));
    else await resolveOrdem();
    const vida = $("#enemyHpText").textContent;
    diz(`      ${fase}: vida do inimigo ${vida}${especial ? " com especial" : ""}`);
    if (pausa === fase + ":golpe") { await espera(+(p.get("ms") || 260)); return fim("parado em " + pausa); }
    await espera(1900);
    confere(tocavel($("#feedbackTitle")) && dentro(arena), `${fase}: explicação do acerto à vista, arena também`);
    confere(visivel($("#questText")), `${fase}: enunciado continua no painel`);
    if (pausa === fase + ":depois") return fim("parado em " + pausa);
    $("#nextBtn").scrollIntoView({ block: "center" }); await espera(80);
    confere(tocavel($("#nextBtn")), `${fase}: botão de avanço alcançável`);
    toca($("#nextBtn")); await espera(500);
  }

  async function resolveOrdem() {
    const n = doc.querySelectorAll(".seq-slot").length;
    const travada = !!$(".seq-slot.locked-super");
    const etapas = win.NATAL_STAGES.flatMap((s) => [s.soldier1, s.soldier2, ...s.boss.rounds]).find((q) => q.type === "sequence" && $("#questText").innerHTML.includes(q.question.slice(0, 40))).steps;
    const limpa = (h) => { const d = doc.createElement("div"); d.innerHTML = h; return d.textContent; };
    for (let i = travada ? 1 : 0; i < n; i++) {
      const b = [...doc.querySelectorAll(".seq-item")].find((x) => x.textContent === limpa(etapas[i]));
      toca(b); await espera(60);
    }
    const ok = $("#seqCheckBtn"); ok.scrollIntoView({ block: "center" }); await espera(60);
    confere(tocavel(ok), "ordenação: botão Atacar alcançável");
    toca(ok);
  }

  class Parada extends Error {}
  function fim(t) { throw new Parada(t); }
  kit.fim = fim;
  kit.cenas = cenas;

  await espera(1500);
  if (window.CENAS_EXTRAS) Object.assign(cenas, window.CENAS_EXTRAS(kit));
  let parou = false;
  for (const tam of lista) {
    ({ w: W, h: H, f: fonte } = tam);
    quadro.width = W; quadro.height = H;
    for (const nome of cena.split(",")) {
      const antesOk = certos, antesFalha = falhas;
      try {
        await cenas[nome]();
      } catch (e) {
        if (e instanceof Parada) { diz("PAUSA " + e.message); parou = true; break; }
        falhas++; diz("ERRO " + e.message);
      }
      diz(`== ${nome} ${W}x${H} fonte ${fonte}%: ${certos - antesOk} certos, ${falhas - antesFalha} falhas`);
    }
    if (parou) break;
  }
  if (!parou) diz(falhas ? `TERMINOU com ${falhas} falha(s)` : "TERMINOU sem falhas");
})();
