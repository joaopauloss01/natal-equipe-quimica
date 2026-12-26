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
    const alvo = doc.elementFromPoint(x, y); // null fora da tela
    return !!alvo && (alvo === el || el.contains(alvo));
  }
  function sobraLateral() {
    const ruins = [];
    doc.querySelectorAll(".screen.active *, .modal.open *").forEach((el) => {
      if (!visivel(el) || el.closest(".arcade-banner")) return;
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > W + 1 || r.left < -1)) ruins.push(el.id || el.className || el.tagName);
    });
    return ruins;
  }
  /* Cada cena começa sem progresso, ou com o progresso que ela pedir */
  async function inicia(extra = "", progresso = null, pagina = "game.html") {
    await abre("about:blank"); // sai do jogo antes, porque ele salva ao fechar
    try {
      if (progresso) localStorage.setItem("natal-quimico", JSON.stringify(progresso));
      else if (p.get("manter") !== "1") localStorage.removeItem("natal-quimico");
    } catch { /* sem armazenamento */ }
    await abre(pagina === "game.html" ? `${base}game.html?avatar=${p.get("avatar") || 9}&teste=1${extra}` : base + pagina);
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
    confere(!sobraLateral().length, `mundo ${mundo}: apresentação cabe na largura ${sobraLateral().slice(0, 4)}`);
    const modos = doc.querySelectorAll("#bfModos .bf-op");
    if (modos.length) toca(modos[perguntas ? 1 : 0]);
    if (pausa === "apresentacao") { await espera(200); fim("apresentação"); }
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
      confere(true, "estrela conquistada no equipamento"); await fechaMensagem();
    },
    /* Percurso de um ou mais mundos, só com toques: mundos=0,3,5 */
    async fase() {
      for (const mundo of (p.get("mundos") || "0").split(",").map(Number)) {
        await inicia(p.get("extra") || "");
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
      await ate(() => $("#worldClearModal.open") || $("#victoryScreen.active"), 3000, "fim do mundo");
      confere(true, "mundo concluído");
      await fechaMensagem();
      if (pausa === "resultado") fim("resultado do mundo");
      const m = $("#worldClearModal.open");
      if (m) { const b = $("#wcHubBtn"); b.scrollIntoView({ block: "nearest" }); await espera(80); confere(tocavel(b), "resultado: botão alcançável"); }
    },
    /* Tela de abertura, mapa, trilhas, especialização, progresso guardado */
    async mapa() {
      await inicia(p.get("extra") || "");
      for (const id of ["goRapidaBtn", "goHubBtn"]) { const b = $("#" + id); b.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(b), "abertura: " + id); }
      confere(!sobraLateral().length, "abertura cabe na largura " + sobraLateral().slice(0, 3));
      if (pausa === "abertura") fim("abertura");
      toca($("#goRapidaBtn")); await espera(250);
      confere(visivel($("#bfOutro")) && $("#briefModal.open"), "missão rápida abre um tema direto");
      const antes = $("#bfTitulo").textContent; toca($("#bfOutro")); await espera(100);
      confere($("#bfTitulo").textContent !== antes, "sortear troca o tema");
      if (pausa === "rapida") fim("rápida");
      toca($("#bfFechar")); await espera(200);
      confere(visivel($("#hubGrid")) && !sobraLateral().length, "mapa cabe na largura " + sobraLateral().slice(0, 3));
      if (pausa === "mapa") fim("mapa");
      const [t1, t2] = doc.querySelectorAll(".trilha-btn");
      toca(t2); await espera(100); confere(doc.querySelectorAll(".trilha-btn")[1].classList.contains("on"), "seletor troca de trilha");
      await inicia(p.get("extra") || "", progressoDe(5)); toca($("#goHubBtn")); await espera(300);
      confere(/5 de 8/.test($("#hubLuzes").textContent), "árvore com 5 luzes depois de reabrir");
      if (pausa === "mapa5") fim("mapa com 5 luzes");
      toca($("#hubMensagem")); await espera(200); confere($("#mensagemModal.open") && $("#msgTexto").textContent.length > 40, "mensagem pode ser relida");
      if (pausa === "mensagem") fim("mensagem");
      toca($("#msgFechar"));
      toca(doc.querySelectorAll(".topic-card")[6]); await espera(250);
      if (pausa === "aliados") fim("aliados");
      const c = $("#bfComecar"); c.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(c), "apresentação com aliados: Começar alcançável");
      await inicia("", { ...progressoDe(1), especializacao: null, xp: 200 }); toca($("#goHubBtn")); await espera(300);
      confere(!!$("#espModal.open"), "nível 2 oferece a especialização");
      if (pausa === "especial") fim("especialização");
    },
    /* Último mundo: a árvore inteira acende */
    async vitoria() {
      const d = progressoDe(8); d.trilhas[1].mundos[0].estrela = false;
      const guarda = inicia; const ex = p.get("extra") || "";
      await guarda(ex, d); await kit.entra(0, true);
      for (const f of ["soldado 1", "soldado 2", "chefe 1", "chefe 2"]) {
        if (f !== "chefe 2") { toca($("#skipToBattleBtn")); await ate(() => visivel($("#pokeMenu")), 6000, f); await espera(200); }
        await rodada(f);
      }
      await ate(() => $("#victoryScreen.active"), 3000, "vitória"); await espera(400);
      confere(!!$("#victoryArvore .cheia"), "árvore completa na vitória"); confere(!sobraLateral().length, "vitória cabe na largura " + sobraLateral().slice(0, 3));
      if (pausa === "vitoria") { $("#victoryArvore").scrollIntoView({ block: "center" }); fim("vitória"); }
    },
    /* Fim de cada encontro: enquanto houver pergunta, o inimigo fica de pé; depois, cai */
    async golpes() {
      const roteiros = [
        [["direto"], ["direto"], ["direto"], ["direto"]],
        [["erro", "responde"], ["dica", "pula"], ["erro", "pula"], ["especial", "responde"]],
        [["especial", "pula"], ["dica", "erra"], ["especial", "responde"], ["erro", "pula"]],
        [["dica", "responde"], ["especial", "erra"], ["dica", "erra"], ["dica", "erra"]]
      ];
      const nomes = ["soldado 1", "soldado 2", "chefe 1", "chefe 2"];
      for (let r = 0; r < roteiros.length; r++) {
        if (p.get("roteiro") && +p.get("roteiro") !== r) continue;
        await inicia(p.get("extra") || ""); await kit.entra(+(p.get("mundo") || 0), true);
        const E = win.NATAL_ESPIAO;
        let deitado = 0; // pergunta sem resposta com o inimigo no chão
        const vigia = setInterval(() => {
          const aberta = [...doc.querySelectorAll("#optionsList .opt-btn, #acaoChefe .opt-btn")].some((b) => visivel(b) && !b.disabled);
          if (visivel($("#playScreen")) && E.inimigo.estado === "dead" && aberta) deitado++;
        }, 30);
        for (let n = 0; n < 4; n++) {
          const [ajuda, fimDe] = roteiros[r][n], nome = `${nomes[n]}, ${ajuda}${fimDe ? " e " + fimDe : ""}`;
          if (visivel($("#marioScreen"))) toca($("#skipToBattleBtn"));
          await ate(() => visivel($("#pokeMenu")) || visivel($("#questionPanel")), 6000, nome); await espera(300);
          if (ajuda === "especial") E.carga = 100;
          if (visivel($("#pokeMenu"))) toca($("#cmdAttack")); await espera(100);
          const ops = [...doc.querySelectorAll("#optionsList .opt-btn")].filter(visivel);
          if (ajuda === "erro" && ops.length) { toca(ops.find((b) => b.dataset.correct === "false")); await espera(900); toca($("#nextBtn")); await espera(150); }
          if (ajuda === "dica" || (ajuda === "erro" && !ops.length)) { toca($("#hintBtn")); await espera(150); }
          if (ajuda === "especial") { const s = $("#superBtn"); s.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(s), `${nome}: especial alcançável`); toca(s); await espera(1250); }
          if (ops.length) toca(ops.find((b) => b.dataset.correct === "true")); else await resolveOrdem();
          await espera(120);
          const ultimo = n !== 2, extra = ajuda !== "direto";
          confere((E.inimigo.estado === "dead") === (ultimo && !extra), `${nome}: ${ultimo && !extra ? "cai na hora" : "continua de pé"}`);
          if (extra && ultimo) confere(E.inimigo.porUmFio && $("#enemyHpText").textContent === "Quase!" && /Derrubar/.test($("#nextBtn").textContent), `${nome}: vida, texto e botão mostram que falta derrubar`);
          await espera(1300);
          if (pausa === `r${r}n${n}:golpe`) fim(nome);
          $("#nextBtn").scrollIntoView({ block: "center" }); await espera(60); toca($("#nextBtn")); await espera(300);
          if (extra) {
            confere(visivel($(".ret-topo")) && E.inimigo.estado !== "dead", `${nome}: reforço com o inimigo de pé`);
            confere(!sobraLateral().length, `${nome}: reforço cabe na largura`);
            if (pausa === `r${r}n${n}:reforco`) fim(nome);
            const vida = E.vidas;
            if (fimDe === "erra") { await responde(false); confere(E.vidas === vida && E.inimigo.estado !== "dead", `${nome}: errar no reforço não custa coração nem derruba`); }
            if (fimDe === "pula") {
              const b = $(".eq-pula"); b.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(b), `${nome}: pular alcançável`); toca(b);
              if (ultimo) { await espera(700); confere(E.inimigo.estado === "dead" && visivel($("#playScreen")), `${nome}: cai mesmo pulando`); if (pausa === `r${r}n${n}:queda`) fim(nome); await espera(1100); }
            } else {
              await responde(true); if (ultimo) confere(E.inimigo.estado === "dead" && /^0/.test($("#enemyHpText").textContent), `${nome}: a resposta derruba`);
              await espera(700); if (pausa === `r${r}n${n}:queda`) fim(nome);
              const b = $("#acaoChefe .eq-segue"); b.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(b), `${nome}: seguir alcançável (${b.textContent})`); toca(b);
            }
            await espera(300);
          }
          if (n === 2) await acaoDoChefe();
        }
        await ate(() => $("#worldClearModal.open"), 4000, "fim do mundo");
        clearInterval(vigia);
        confere(!deitado, `roteiro ${r}: nenhuma pergunta aberta com o inimigo no chão`);
      }
    },
    /* Os nove bonecos, como jogador e como chefe, em cada pose: batalha e percurso */
    async bonecos() {
      const so = (p.get("ids") || "1,2,3,4,5,6,7,8,9").split(",").map(Number), par = (i) => so[(so.indexOf(i) + 1) % so.length];
      const quais = pausa === "percurso" ? [] : [["idle", "idle"], ["hadouken", "hurt"], ["hurt", "attack"], ["idle", "dead"]];
      await inicia(); await kit.entra(0, true); await espera(300);
      const E = win.NATAL_ESPIAO, col = quais.length + 1, folha = document.createElement("canvas"), x = folha.getContext("2d");
      const tira = async (cv, n, k, corte) => {
        await new Promise((r) => win.requestAnimationFrame(() => win.requestAnimationFrame(r)));
        const [sx, sy, sw, sh] = corte ? corte(cv) : [0, 0, cv.width, cv.height];
        const w = 250, h = Math.round(w * sh / sw);
        if (!folha.width || folha.width !== col * w) { folha.width = col * w; folha.height = so.length * Math.round(w * 0.56); }
        x.drawImage(cv, sx, sy, sw, sh, k * w, n * Math.round(w * 0.56), w, h);
      };
      const g = E.fase.mapa.guardas[2];
      for (let n = 0; n < so.length; n++) {
        const i = so[n];
        E.fase.guardas[0] = E.fase.guardas[1] = true; E.fase.j.x = g.x - 62; E.fase.j.y = g.y - 34; E.fase.j.vx = 0;
        await ate(() => E.pose(i, par(i)), 5000, "rosto " + i); await espera(n ? 700 : 1500);
        confere(true, "rosto " + i + " carregou");
        await tira($("#marioCanvas"), n, 0, (cv) => { const w = cv.width * 0.72; return [cv.width * 0.14, cv.height * 0.98 - w * 0.62, w, w * 0.56]; });
      }
      if (pausa === "quadro") { // três por linha, só a batalha
        toca($("#skipToBattleBtn")); await ate(() => visivel($("#pokeMenu")), 6000, "batalha"); await espera(2500);
        const cv = $("#battleCanvas"), w = 400, h = Math.round(w * cv.height / cv.width);
        folha.width = 3 * w; folha.height = Math.ceil(so.length / 3) * h;
        for (let n = 0; n < so.length; n++) {
          E.pose(so[n], par(so[n]), "idle", "idle"); await espera(120);
          x.drawImage(cv, (n % 3) * w, Math.floor(n / 3) * h, w, h);
        }
      } else if (quais.length) {
        toca($("#skipToBattleBtn")); await ate(() => visivel($("#pokeMenu")), 6000, "batalha"); await espera(500);
        for (let n = 0; n < so.length; n++) for (let k = 0; k < quais.length; k++) {
          E.pose(so[n], par(so[n]), ...quais[k]); await espera(60);
          await tira($("#battleCanvas"), n, k + 1);
        }
      }
      folha.style.cssText = "display:block;width:100%"; quadro.style.display = "none";
      document.body.prepend(folha);
      if (pausa) fim("bonecos");
    },
    /* O cartão: caminho normal, acesso direto e os dois modos */
    async cartao() {
      await inicia("", progressoDe(3), "index.html"); await espera(900);
      if (pausa === "capa") fim("capa");
      confere(tocavel($("#directBtn")) && tocavel($("#starHotspot")), "capa: estrela e mensagem direta alcançáveis");
      toca($("#starHotspot")); await espera(2300); confere(tocavel($("#giftHotspot")), "presente aparece");
      toca($("#giftHotspot")); await ate(() => $("#revealOverlay.visible"), 3000, "saudação"); await espera(700);
      confere(true, "caminho original funciona");
      if (pausa === "saudacao") fim("saudação");
      const bs = [...doc.querySelectorAll(".surprise-game-btn")];
      confere(bs.length === 2 && /modo=rapida/.test(bs[0].href) && /modo=expedicao/.test(bs[1].href), "dois modos no presente");
      for (const b of bs) { b.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(b), "modo alcançável: " + b.textContent.trim().slice(0, 18)); }
      if (pausa === "modos") fim("modos");
      confere(/3 de 8/.test($("#expedicaoSub").textContent), "cartão mostra o progresso guardado");
      const o = doc.querySelectorAll(".ornament-btn"); confere(o.length === 9, "nove bonequinhos"); o[3].click(); await espera(300);
      confere(/avatar=6$/.test($("#modalPlayBtn").href), "bonequinho leva ao jogo com avatar");
      await inicia("", null, "index.html"); await espera(500); toca($("#directBtn")); await ate(() => $("#revealOverlay.visible"), 3000, "mensagem direta");
      confere(true, "mensagem direta em um toque");
    }
  };

  // Progresso de mentira com n estrelas na trilha 1
  function progressoDe(n) {
    const m = (e) => ({ estrela: e, recorde: { pontos: e ? 700 : 0, dados: e ? 2 : 0, tempo: e ? 48 : 0 }, tentativa: null });
    return { v: 1, avatar: 9, trilha: "1", xp: 220 * n, especializacao: "analise", aliados: [5, 8, 3, 7].slice(0, n), aliado: 5, respostas: {}, recompensas: {},
      mensagem: { avatar: 9, feito: "⭐ Sua primeira estrela: Vale das Moléculas, com 3 de 4 questões de primeira e 2 dados de laboratório." },
      trilhas: { 1: { mundos: Array.from({ length: 8 }, (_, i) => m(i < n)) }, 2: { mundos: Array.from({ length: 8 }, () => m(false)) } } };
  }
  async function fechaMensagem() {
    await espera(150);
    const m = $("#mensagemModal.open"); if (!m) return;
    if (pausa === "primeira") fim("primeira estrela");
    const b = $("#msgFechar"); b.scrollIntoView({ block: "nearest" }); await espera(60);
    confere(tocavel(b), "primeira estrela libera a mensagem"); toca(b); await espera(150);
  }
  /* Resolve o equipamento da tela procurando um ajuste que atenda à meta */
  async function resolveEquip() {
    const pn = win.NATAL_ESPIAO.painel, svg = $("#eqSvg").getBoundingClientRect();
    confere(svg.top >= 0 && svg.bottom <= H + 1, "equipamento inteiro na tela"); confere(!sobraLateral().length, "equipamento cabe na largura " + sobraLateral().slice(0, 3));
    if (pausa === "estacao") fim("estação");
    const vals = (c) => { const o = []; for (let v = c.min; v <= c.max + 1e-9; v += c.passo) o.push(+v.toFixed(4)); return o; };
    const [a, b] = pn.et.controles; let sol = null;
    for (const x of vals(a)) { for (const y of b ? vals(b) : [0]) { const e = { ...pn.s, [a.id]: x }; if (b) e[b.id] = y; if (pn.et.avalia(e, pn.op.ctx).ok) { sol = e; break; } } if (sol) break; }
    await regula(a.id, sol[a.id]); if (b) await regula(b.id, sol[b.id]);
    const t = $("#eqTestar"); t.scrollIntoView({ block: "nearest" }); await espera(80); confere(tocavel(t), "botão Testar alcançável"); toca(t); await espera(500);
    confere(visivel($("#eqAvancar")), "meta do equipamento atingida"); toca($("#eqAvancar")); await espera(200);
    if (visivel($("#eqPergunta"))) { await responde(true); toca($("#eqPergunta .eq-segue")); await espera(200); }
  }
  // Entre os dois golpes: a ação que o(a) professor(a) anunciou
  async function acaoDoChefe() {
    await espera(200);
    if (visivel($("#equipScreen"))) { diz("      ação: " + $("#eqEtapa").textContent); await resolveEquip(); await ate(() => visivel($("#playScreen")), 3000, "volta à batalha"); await espera(200); return; }
    for (let i = 0; i < 2 && visivel($("#acaoChefe")); i++) {
      if (pausa === "acao") fim("ação do chefe");
      if (!i) diz("      ação: " + $("#acaoChefe .mini-q").textContent.slice(0, 70));
      confere(!sobraLateral().length, "ação do chefe cabe na largura " + sobraLateral().slice(0, 3));
      if (!i) await responde(false);
      await responde(true); const b = $("#acaoChefe .eq-segue"); b.scrollIntoView({ block: "center" }); await espera(80); confere(tocavel(b), "ação do chefe: seguir alcançável"); toca(b); await espera(200);
    }
  }
  // Depois de um acerto com ajuda: a retomada com outro valor
  async function retomada(fase) {
    if (!$(".ret-topo") || !visivel($(".ret-topo"))) return;
    if (pausa === fase + ":retomada") fim("retomada");
    confere(!sobraLateral().length, `${fase}: retomada cabe na largura ${sobraLateral().slice(0, 3)}`);
    await responde(true); const b = $("#acaoChefe .eq-segue"); b.scrollIntoView({ block: "center" }); await espera(80);
    confere(tocavel(b), `${fase}: retomada respondida`); toca(b); await espera(300);
  }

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
        for (let i = 0; i < 20 && !tocavel($("#feedbackTitle")); i++) await espera(60); // rolagem suave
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
    await retomada(fase);
    if (fase === "chefe 1") await acaoDoChefe();
  }

  async function resolveOrdem() {
    const n = doc.querySelectorAll(".seq-slot").length;
    const travada = !!$(".seq-slot.locked-super");
    const etapas = win.NATAL_TRILHAS["1"].stages.flatMap((s) => [s.soldier1, s.soldier2, ...s.boss.rounds]).find((q) => q.type === "sequence" && $("#questText").innerHTML.includes(q.question.slice(0, 40))).steps;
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
