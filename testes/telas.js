/* Robô de teste: joga dentro do iframe pelo que está na tela, como um jogador faria. */
(async () => {
  "use strict";
  const p = new URLSearchParams(location.search);
  const W = +(p.get("w") || 390), H = +(p.get("h") || 844);
  const fonte = +(p.get("fonte") || 100);
  const base = p.get("base") || "../";
  const cena = p.get("cena") || "batalha";
  const pausa = p.get("pausa") || "";
  const quadro = document.getElementById("aparelho");
  const saida = document.getElementById("saida");
  const linhas = [];
  let falhas = 0;
  const diz = (t) => { linhas.push(t); saida.textContent = linhas.join("\n"); };
  const confere = (ok, t) => { if (!ok) falhas++; diz((ok ? "ok    " : "FALHA ") + t); return ok; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  quadro.width = W; quadro.height = H;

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
    await espera(400);
  }

  const kit = { p, W, H, fonte, base, pausa, quadro, diz, confere, espera, abre, $, visivel, ate, toca, tocavel, sobraLateral, inicia,
    get doc() { return doc; }, get win() { return win; } };
  window.KIT = kit;

  const cenas = {
    /* Batalha inteira de um mundo pelo atalho: menu, dica, erro, acerto, especial e K.O. */
    async batalha() {
      const mundo = +(p.get("mundo") || 0);
      await inicia(p.get("extra") || "");
      toca($("#goHubBtn")); await espera(150);
      toca(doc.querySelectorAll(".topic-card")[mundo]); await espera(200);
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

  try {
    diz(`${cena} · ${W}x${H} · fonte ${fonte}% · ${base}`);
    if (window.CENAS_EXTRAS) Object.assign(cenas, window.CENAS_EXTRAS(kit));
    await cenas[cena]();
    diz(falhas ? `TERMINOU com ${falhas} falha(s)` : "TERMINOU sem falhas");
  } catch (e) {
    diz(e instanceof Parada ? "PAUSA " + e.message : "ERRO " + e.message);
  }
})();
