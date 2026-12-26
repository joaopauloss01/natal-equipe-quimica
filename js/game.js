(() => {
  "use strict";

  const TRILHAS = window.NATAL_TRILHAS;
  let STAGES = TRILHAS["1"].stages; // troca em defineTrilha
  const AVATAR_ORDER = [1, 4, 2, 6, 9, 5, 8, 3, 7];

  const params = new URLSearchParams(window.location.search);
  const urlAvatar = parseInt(params.get("avatar"), 10);

  /* -------------------------------------------------------------
   * 1. Estado
   *    P   = progresso permanente (progresso.js): estrelas, recordes, XP, aliados
   *    att = tentativa atual do mundo aberto; é salva a cada objetivo
   * ------------------------------------------------------------- */
  const { bits, deBits } = window.NATAL_PROGRESSO;
  const SAVE = window.NATAL_PROGRESSO.abre();
  let P = SAVE.dados;
  const PROF = window.NATAL_PROFESSORES;
  const TEC = PROF.TECNICAS;
  const EQ = window.NATAL_EQUIPAMENTOS;
  let selectedAvatarId = AVATAR_ORDER.includes(urlAvatar) ? urlAvatar : AVATAR_ORDER.includes(P.avatar) ? P.avatar : 9;
  function defineTrilha(t) { P.trilha = TRILHAS[t] ? t : "1"; STAGES = TRILHAS[P.trilha].stages; }
  defineTrilha(params.get("trilha") || P.trilha);
  const REF = window.NATAL_REFORCO;
  const mundo = (i) => P.trilhas[P.trilha].mundos[i];
  const estrelas = () => P.trilhas[P.trilha].mundos.filter((m) => m.estrela).length;
  let att = null;
  const MAX_HEARTS = 5;
  let stageIdx = 0;
  let phase = "soldier1"; // "soldier1" | "soldier2" | "boss"
  let bossRound = 0;      // 0 (2/2 HP) | 1 (1/2 HP)
  let hearts = MAX_HEARTS;
  let score = 0;
  let combo = 0;
  let superCharge = 50;
  let superArmed = false;
  let hintPotions = 3;
  let currentAttemptMissed = false;
  let locked = false;

  // Sequence puzzle state
  let seqPoolData = [];
  let seqSelected = [];
  let seqFirstLocked = false;

  // Battle animation state
  let heroPose = "idle";
  let heroPoseTimer = 0;
  let enemyState = "idle";
  let enemyStateTimer = 0;
  let porUmFio = false; // levou o golpe, mas só cai depois da última pergunta
  let hitSparks = [];
  let projectiles = [];
  let superBeams = [];
  let particles = [];
  let floaters = [];

  // Trava só do contra-ataque: `locked` também controla o botão de avanço.
  let counterLock = false;
  let hintShown = false;
  let hintHelped = false;

  // Temporizadores da batalha: tudo que for agendado aqui morre ao trocar de rodada.
  const battleTimers = new Set();
  function later(fn, ms) {
    const id = window.setTimeout(() => { battleTimers.delete(id); fn(); }, ms);
    battleTimers.add(id);
    return id;
  }
  function clearBattleFx() {
    battleTimers.forEach((id) => window.clearTimeout(id));
    battleTimers.clear();
    hitSparks = []; projectiles = []; superBeams = []; particles = []; floaters = [];
    counterLock = false;
    arenaWrap.classList.remove("shake", "mega-shake");
    superFlash.classList.remove("active");
    arcadeBanner.classList.remove("show");
  }

  /* -------------------------------------------------------------
   * 2. DOM References
   * ------------------------------------------------------------- */
  const titleScreen = document.getElementById("titleScreen");
  const hubScreen = document.getElementById("hubScreen");
  const marioScreen = document.getElementById("marioScreen");
  const playScreen = document.getElementById("playScreen");
  const equipScreen = document.getElementById("equipScreen");
  const victoryScreen = document.getElementById("victoryScreen");

  const avatarPicker = document.getElementById("avatarPicker");
  const goHubBtn = document.getElementById("goHubBtn");

  const hubAvatarImg = document.getElementById("hubAvatarImg");
  const hubLvlText = document.getElementById("hubLvlText");
  const hubScore = document.getElementById("hubScore");
  const hubCleared = document.getElementById("hubCleared");
  const hubXpFill = document.getElementById("hubXpFill");
  const hubGrid = document.getElementById("hubGrid");
  const hubBackTitleBtn = document.getElementById("hubBackTitleBtn");

  const marioHubBtn = document.getElementById("marioHubBtn");
  const marioTopicPill = document.getElementById("marioTopicPill");
  const marioScore = document.getElementById("marioScore");
  const marioSuper = document.getElementById("marioSuper");
  const marioHearts = document.getElementById("marioHearts");
  const marioDados = document.getElementById("marioDados");
  const marioCheckpointText = document.getElementById("marioCheckpointText");
  const skipToBattleBtn = document.getElementById("skipToBattleBtn");
  const marioWrap = document.getElementById("marioWrap");
  const faseAviso = document.getElementById("faseAviso");
  const marioEncounterFlash = document.getElementById("marioEncounterFlash");
  const dpad = document.getElementById("dpad");
  const padLeft = document.getElementById("padLeft");
  const padRight = document.getElementById("padRight");
  const padJump = document.getElementById("padJump");

  const mapBtn = document.getElementById("mapBtn");
  const hudStage = document.getElementById("hudStage");
  const hudLvl = document.getElementById("hudLvl");
  const hudHearts = document.getElementById("hudHearts");
  const hudScore = document.getElementById("hudScore");
  const hudCombo = document.getElementById("hudCombo");
  const audioBtn = document.getElementById("audioBtn");

  const arenaWrap = document.getElementById("arenaWrap");
  const superFlash = document.getElementById("superFlash");
  const arcadeBanner = document.getElementById("arcadeBanner");
  const heroHpText = document.getElementById("heroHpText");
  const heroHpTrail = document.getElementById("heroHpTrail");
  const heroHpFill = document.getElementById("heroHpFill");
  const superMeter = document.getElementById("superMeter");
  const superFill = document.getElementById("superFill");
  const superText = document.getElementById("superText");
  const enemyHpBox = document.getElementById("enemyHpBox");
  const enemyHpLabel = document.getElementById("enemyHpLabel");
  const enemyTypeShort = document.getElementById("enemyTypeShort");
  const enemyHpText = document.getElementById("enemyHpText");
  const enemyHpTrail = document.getElementById("enemyHpTrail");
  const enemyHpFill = document.getElementById("enemyHpFill");
  const arenaStageTag = document.getElementById("arenaStageTag");

  const questCard = document.getElementById("questCard");
  const enemyBadge = document.getElementById("enemyBadge");
  const stageTopic = document.getElementById("stageTopic");
  const enemyName = document.getElementById("enemyName");
  const pokeMenu = document.getElementById("pokeMenu");
  const cmdAttack = document.getElementById("cmdAttack");
  const cmdSpecial = document.getElementById("cmdSpecial");
  const cmdSpecialSub = document.getElementById("cmdSpecialSub");
  const cmdHint = document.getElementById("cmdHint");
  const hintCount = document.getElementById("hintCount");
  const cmdRun = document.getElementById("cmdRun");
  const hintBox = document.getElementById("hintBox");
  const hintText = document.getElementById("hintText");
  const questionPanel = document.getElementById("questionPanel");
  const questText = document.getElementById("questText");
  const superBtn = document.getElementById("superBtn");
  const hintBtn = document.getElementById("hintBtn");
  const optionsList = document.getElementById("optionsList");
  const seqArea = document.getElementById("seqArea");
  const seqSlots = document.getElementById("seqSlots");
  const seqPool = document.getElementById("seqPool");
  const seqClearBtn = document.getElementById("seqClearBtn");
  const seqCheckBtn = document.getElementById("seqCheckBtn");
  const feedbackBox = document.getElementById("feedbackBox");
  const feedbackTitle = document.getElementById("feedbackTitle");
  const feedbackText = document.getElementById("feedbackText");
  const nextBtn = document.getElementById("nextBtn");

  const worldClearModal = document.getElementById("worldClearModal");
  const wcTitle = document.getElementById("wcTitle");
  const wcSub = document.getElementById("wcSub");
  const wcXp = document.getElementById("wcXp");
  const wcScore = document.getElementById("wcScore");
  const wcDone = document.getElementById("wcDone");
  const wcHubBtn = document.getElementById("wcHubBtn");
  const wcShareBtn = document.getElementById("wcShareBtn");
  const wcAliado = document.getElementById("wcAliado");
  const wcCopyToast = document.getElementById("wcCopyToast");
  const wcReplayBtn = document.getElementById("wcReplayBtn");

  const hubAviso = document.getElementById("hubAviso");
  const hubEspecial = document.getElementById("hubEspecial");
  const hubReiniciar = document.getElementById("hubReiniciar");
  const reiniciaModal = document.getElementById("reiniciaModal");
  const espModal = document.getElementById("espModal");
  const espOpcoes = document.getElementById("espOpcoes");
  const aliadoModal = document.getElementById("aliadoModal");
  const aliadoOpcoes = document.getElementById("aliadoOpcoes");
  const fasePoderes = document.getElementById("fasePoderes");
  const eqPoderes = document.getElementById("eqPoderes");
  const batPoderes = document.getElementById("batPoderes");
  const acaoChefe = document.getElementById("acaoChefe");
  const chefeAviso = document.getElementById("chefeAviso");
  const bfPoderes = document.getElementById("bfPoderes");
  const bfRecomecar = document.getElementById("bfRecomecar");
  const briefModal = document.getElementById("briefModal");
  const bfTitulo = document.getElementById("bfTitulo");
  const bfSub = document.getElementById("bfSub");
  const bfModos = document.getElementById("bfModos");
  const bfComecar = document.getElementById("bfComecar");
  const bfFechar = document.getElementById("bfFechar");

  const retryModal = document.getElementById("retryModal");
  const refillBtn = document.getElementById("refillBtn");
  const retryMapBtn = document.getElementById("retryMapBtn");

  const victoryAvatarImg = document.getElementById("victoryAvatarImg");
  const victoryRank = document.getElementById("victoryRank");
  const statScore = document.getElementById("statScore");
  const statAcc = document.getElementById("statAcc");
  const statStages = document.getElementById("statStages");
  const shareWhatsappBtn = document.getElementById("shareWhatsappBtn");
  const copyToast = document.getElementById("copyToast");
  const victoryHubBtn = document.getElementById("victoryHubBtn");

  /* -------------------------------------------------------------
   * 3. Web Audio API SFX
   * ------------------------------------------------------------- */
  const SFX = (() => {
    let actx = null;
    let muted = false;

    function ensure() {
      if (muted) return null;
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === "suspended") actx.resume().catch(() => {});
      return actx;
    }

    function tone(freq, dur = 0.2, gainPeak = 0.13, type = "sine", delay = 0, freqEnd = null) {
      const c = ensure();
      if (!c) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    return {
      tap: () => tone(760, 0.09, 0.08, "sine"),
      coin: () => { tone(987.77, 0.08, 0.1, "sine", 0); tone(1318.5, 0.18, 0.1, "sine", 0.06); },
      spring: () => tone(260, 0.3, 0.1, "triangle", 0, 1100),
      stomp: () => { tone(300, 0.1, 0.13, "square", 0, 120); tone(700, 0.1, 0.08, "sine", 0.05); },
      flag: () => { tone(659.25, 0.12, 0.1, "triangle"); tone(880, 0.2, 0.1, "triangle", 0.1); },
      jump: () => tone(320, 0.14, 0.08, "triangle", 0, 560),
      bump: () => tone(190, 0.16, 0.12, "square", 0, 110),
      fight: () => { tone(330, 0.16, 0.14, "square", 0, 440); tone(659.25, 0.26, 0.15, "triangle", 0.11); },
      hadouken: () => {
        tone(240, 0.34, 0.15, "sawtooth", 0, 880);
        tone(523.25, 0.28, 0.14, "triangle", 0.08, 1046.5);
        tone(140, 0.2, 0.17, "square", 0.24, 58);
      },
      superCharge: () => {
        [659.25, 880, 1174.66, 1567.98].forEach((f, i) => tone(f, 0.4, 0.12, "triangle", i * 0.045));
      },
      superBeam: () => {
        tone(160, 0.65, 0.2, "sawtooth", 0, 620);
        tone(110, 0.7, 0.19, "square", 0.06, 55);
        [523.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
          tone(f, 0.4, 0.12, "triangle", 0.12 + i * 0.05)
        );
      },
      ko: () => {
        tone(190, 0.36, 0.2, "sawtooth", 0, 52);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.42, 0.14, "triangle", 0.14 + i * 0.07));
      },
      miss: () => {
        tone(230, 0.2, 0.14, "sawtooth", 0, 110);
        tone(165, 0.24, 0.14, "square", 0.1, 75);
      },
      victory: () => {
        [523.25, 659.25, 783.99, 659.25, 1046.5, 987.77, 1046.5].forEach((f, i) =>
          tone(f, 0.46, 0.14, "sine", i * 0.11)
        );
      },
      toggleMute: () => {
        muted = !muted;
        audioBtn.textContent = muted ? "🔇" : "🔊";
      }
    };
  })();

  audioBtn.addEventListener("click", () => SFX.toggleMute());

  /* -------------------------------------------------------------
   * 4. Utilities
   * ------------------------------------------------------------- */
  function avatarSrc(id) { return `assets/avatars/prof_${id}.jpg`; }

  // Cabeças recortadas dos retratos (rostos.js); null enquanto a imagem não carrega
  const ROSTOS = window.NATAL_ROSTOS;
  const portrait = (id) => (id ? ROSTOS.rosto(id) : null);

  function getLevel() { return 1 + Math.floor(P.xp / 180); }
  function getXpPct() { return Math.round(((P.xp % 180) / 180) * 100); }
  // Cada recompensa sai uma única vez: repetir a fase não rende XP infinito
  function ganhaXp(chave, n) {
    const k = `${P.trilha}:${stageIdx}:${chave}`;
    if (P.recompensas[k]) return 0;
    P.recompensas[k] = 1;
    P.xp += n;
    if (att) att.xp += n;
    return n;
  }
  // Acerto inicial, acerto com ajuda e domínio ficam em campos separados
  function anotaResposta(chave, campo) {
    const k = `${P.trilha}:${stageIdx}:${chave}`;
    const r = P.respostas[k] || (P.respostas[k] = { inicial: false, ajuda: false, dominio: false });
    if (campo === "inicial" && (r.ajuda || r.inicial)) return; // só a primeira vez conta como inicial
    r[campo] = true;
  }
  function contaRespostas(idx = null) {
    const ini = idx === null ? P.trilha + ":" : `${P.trilha}:${idx}:`;
    const l = Object.entries(P.respostas).filter(([k]) => k.startsWith(ini) && /:(soldier\d|boss\d)$/.test(k)).map(([, r]) => r);
    return { total: l.length, inicial: l.filter((r) => r.inicial).length, ajuda: l.filter((r) => r.ajuda).length, dominio: l.filter((r) => r.dominio).length };
  }
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const resumoRespostas = (c) => (c.total ? `🎯 ${c.inicial} de primeira${c.ajuda ? ` · 🧪 ${c.ajuda} com ajuda` : ""}${c.dominio ? ` · 💪 ${c.dominio} ${c.dominio === 1 ? "dominada" : "dominadas"} na retomada` : ""}` : "");
  const chaveEncontro = () => (phase === "boss" ? "boss" + bossRound : phase);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function shuffleNotSorted(arr) {
    if (arr.length <= 1) return arr.slice();
    let res = shuffle(arr);
    let tries = 0;
    while (res.every((item, idx) => item.correctIndex === idx) && tries < 10) {
      res = shuffle(arr);
      tries++;
    }
    return res;
  }

  function showScreen(el) {
    [titleScreen, hubScreen, marioScreen, equipScreen, playScreen, victoryScreen].forEach((s) => s.classList.remove("active"));
    el.classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
    if (el === playScreen) requestAnimationFrame(resizeArena);
    if (el === marioScreen) requestAnimationFrame(resizeMario);
  }

  function showBanner(text, mode = "") {
    arcadeBanner.className = "arcade-banner" + (mode ? " " + mode : "");
    arcadeBanner.textContent = text;
    void arcadeBanner.offsetWidth;
    arcadeBanner.classList.add("show");
  }

  function triggerShake(mega = false) {
    arenaWrap.classList.remove("shake", "mega-shake");
    void arenaWrap.offsetWidth;
    arenaWrap.classList.add(mega ? "mega-shake" : "shake");
    later(() => arenaWrap.classList.remove("shake", "mega-shake"), 650);
  }

  function triggerSuperFlash() {
    superFlash.classList.remove("active");
    void superFlash.offsetWidth;
    superFlash.classList.add("active");
    later(() => superFlash.classList.remove("active"), 700);
  }

  function setHeroPose(pose = "idle", dur = 0.6) {
    heroPose = pose;
    heroPoseTimer = dur;
  }

  function getCurrentChallenge() {
    const st = STAGES[stageIdx];
    if (phase === "soldier1") return st.soldier1;
    if (phase === "soldier2") return st.soldier2;
    return st.boss.rounds[bossRound];
  }

  /* -------------------------------------------------------------
   * 5. Title Avatar Picker & Topic Selector Hub
   * ------------------------------------------------------------- */
  function buildAvatarPicker() {
    avatarPicker.innerHTML = "";
    AVATAR_ORDER.forEach((id) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-choice" + (id === selectedAvatarId ? " selected" : "");
      btn.innerHTML = `<img src="${avatarSrc(id)}" alt="Personagem cartoon de Natal" /><span class="check-dot">✓</span>`;
      btn.addEventListener("click", () => {
        selectedAvatarId = id;
        P.avatar = id; SAVE.salva();
        SFX.tap();
        avatarPicker.querySelectorAll(".avatar-choice").forEach((el) => el.classList.remove("selected"));
        btn.classList.add("selected");
      });
      avatarPicker.appendChild(btn);
    });
  }
  buildAvatarPicker();

  const arvore = () => window.NATAL_ARVORE.svg({
    acesas: STAGES.map((_, i) => mundo(i).estrela), cores: STAGES.map((s) => s.color), rostos: AVATAR_ORDER.map(avatarSrc),
    rotulo: `Árvore da equipe com ${estrelas()} de ${STAGES.length} luzes acesas`
  });

  /* Primeira estrela: a mensagem do bonequinho escolhido, com o que a pessoa fez.
   * Fica guardada e pode ser relida no mapa. O texto é o do cartão. */
  function openMensagem() {
    const m = P.mensagem, prof = m && PROF.PROFESSORES[m.avatar];
    if (!prof) return;
    msgRosto.src = avatarSrc(m.avatar);
    msgTexto.textContent = prof.mensagem;
    msgFeito.textContent = m.feito || "";
    openModal(mensagemModal);
  }
  msgFechar.addEventListener("click", () => { SFX.tap(); openModal(mensagemModal, false); });
  hubMensagem.addEventListener("click", () => { SFX.tap(); openMensagem(); });

  function renderHub() {
    hubAvatarImg.src = avatarSrc(selectedAvatarId);
    hubLvlText.textContent = `Nv. ${getLevel()}`;
    hubScore.textContent = P.trilhas[P.trilha].mundos.reduce((a, m) => a + m.recorde.pontos, 0);
    hubCleared.textContent = `${estrelas()}/${STAGES.length}`;
    hubXpFill.style.width = `${getXpPct()}%`;

    hubTrilhas.innerHTML = "";
    Object.entries(TRILHAS).forEach(([id, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "trilha-btn" + (id === P.trilha ? " on" : "");
      b.setAttribute("aria-pressed", id === P.trilha ? "true" : "false");
      b.innerHTML = `<strong>${t.icone} ${t.nome}</strong><small>${t.resumo}</small><small class="trilha-n">⭐ ${P.trilhas[id].mundos.filter((m) => m.estrela).length}/${t.stages.length}</small>`;
      b.addEventListener("click", () => { SFX.tap(); defineTrilha(id); SAVE.salva(); renderHub(); });
      hubTrilhas.appendChild(b);
    });

    const acesas = estrelas();
    hubArvore.innerHTML = arvore();
    hubLuzes.textContent = acesas >= STAGES.length ? "Árvore toda acesa!" : `${acesas} de ${STAGES.length} luzes acesas`;
    hubMensagem.style.display = P.mensagem ? "" : "none";

    hubGrid.innerHTML = "";
    STAGES.forEach((st, idx) => {
      const done = mundo(idx).estrela;
      const t = mundo(idx).tentativa;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "topic-card" + (done ? " done" : "");
      card.style.setProperty("--tc-color", st.color);
      const statusText = t ? `⏸️ Parou em ${t.prog}/3` : done ? "⭐ Conquistada" : "▶️ Jogar";
      card.innerHTML = `
        <div class="tc-top">
          <span class="tc-icon">${st.icon}</span>
          <span class="tc-status">${statusText}</span>
        </div>
        <div class="tc-name">${st.topic}</div>
        <div class="tc-world">${st.worldName}</div>
        <div class="tc-arc"><span>🟢→🟡→👑</span><span>${temMissao(idx) && valeEstrela(idx, true) ? "🎛️ missão" : "4 desafios"}</span></div>
      `;
      card.addEventListener("click", () => {
        SFX.tap();
        rapida = false;
        openBrief(idx);
      });
      hubGrid.appendChild(card);
    });
    hubAviso.textContent = SAVE.aviso;
    hubEspecial.style.display = P.especializacao ? "" : "none";
    if (P.especializacao) { const e = PROF.ESPECIALIZACOES[P.especializacao]; hubEspecial.textContent = `${e.icone} ${e.nome}`; }
    if (!P.especializacao && getLevel() >= 2) openEspecializacao();
  }

  /* Nível 2: uma especialização, com custo e efeito à vista antes da escolha */
  function openEspecializacao() {
    espOpcoes.innerHTML = "";
    Object.entries(PROF.ESPECIALIZACOES).forEach(([id, e]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "bf-op";
      b.innerHTML = `<strong>${e.icone} ${e.nome}</strong><small>Efeito: ${e.efeito}</small><small class="custo">Custo: ${e.custo}</small>`;
      b.addEventListener("click", () => { P.especializacao = id; SAVE.salva(); SFX.superCharge(); openModal(espModal, false); renderHub(); });
      espOpcoes.appendChild(b);
    });
    openModal(espModal);
  }
  hubReiniciar.addEventListener("click", () => { SFX.tap(); openModal(reiniciaModal); });
  document.getElementById("reiniciaNao").addEventListener("click", () => { SFX.tap(); openModal(reiniciaModal, false); });
  document.getElementById("reiniciaSim").addEventListener("click", () => {
    const { trilha } = P;
    P = SAVE.reinicia(); defineTrilha(trilha); P.avatar = selectedAvatarId; SAVE.salva();
    att = null; openModal(reiniciaModal, false); renderHub();
  });

  /* Missão rápida: um tema já sorteado, direto para os detalhes.
   * Expedição: o mapa com os oito mundos. O progresso é o mesmo. */
  let rapida = false;
  function sorteiaTema(menos = -1) {
    const livres = STAGES.map((_, i) => i).filter((i) => i !== menos && !mundo(i).estrela);
    const lista = livres.length ? livres : STAGES.map((_, i) => i).filter((i) => i !== menos);
    return lista[Math.floor(Math.random() * lista.length)];
  }
  goRapidaBtn.addEventListener("click", () => { SFX.tap(); rapida = true; openBrief(sorteiaTema()); });
  bfOutro.addEventListener("click", () => { SFX.tap(); openBrief(sorteiaTema(briefIdx)); });
  goHubBtn.addEventListener("click", () => {
    SFX.tap();
    rapida = false;
    renderHub();
    showScreen(hubScreen);
  });
  // O cartão já pergunta o modo: aqui o botão escolhido vem primeiro e em destaque
  if (params.get("modo") === "expedicao") {
    goRapidaBtn.before(goHubBtn);
    goHubBtn.classList.replace("btn-primary", "btn-gold");
    goRapidaBtn.classList.replace("btn-gold", "btn-ghost");
  }
  if (estrelas()) goHubSub.textContent = `continuar: ${estrelas()} de ${STAGES.length} luzes acesas`;
  hubBackTitleBtn.addEventListener("click", () => { SFX.tap(); showScreen(titleScreen); });
  victoryHubBtn.addEventListener("click", () => { SFX.tap(); renderHub(); showScreen(hubScreen); });

  /* -------------------------------------------------------------
   * 6. Fase de plataforma (regras em plataforma.js, percursos em fases.js)
   * ------------------------------------------------------------- */
  const PLAT = window.NATAL_PLATAFORMA;
  const marioCanvas = document.getElementById("marioCanvas");
  const mCtx = marioCanvas.getContext("2d");
  const GUARDS = ["soldier1", "soldier2", "boss"];
  let mW = 360, mH = 260, mDpr = 1;
  let marioActive = false;
  let fase = null;         // estado do motor: continua o mesmo entre as batalhas
  let faseAcum = 0;
  let estacaoVista = false; // o botão "Operar" só aparece perto da estação
  let faseRecargas = 0;    // recargas seguidas no mesmo trecho
  let cam = { x: 0, y: 0 };
  let fParts = [];
  let fTexts = [];
  const input = { left: false, right: false, jump: false };

  function resizeMario() {
    const w = marioWrap.clientWidth, h = marioWrap.clientHeight;
    if (w === 0 || h === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === mW && h === mH && dpr === mDpr && marioCanvas.width === Math.floor(w * dpr)) return;
    mW = w; mH = h; mDpr = dpr;
    marioCanvas.width = Math.floor(mW * mDpr);
    marioCanvas.height = Math.floor(mH * mDpr);
  }
  if (window.ResizeObserver) new ResizeObserver(resizeMario).observe(marioWrap);
  window.addEventListener("resize", resizeMario);

  // O trecho final do percurso muda conforme a técnica de quem orienta o mundo
  const tecnicaDoChefe = () => TEC[PROF.PROFESSORES[att.professor].tecnica];
  const LISTAS = ["mols", "blocos", "dados", "cristais", "portas", "derretido", "modulos", "bandeiras", "mortos"];
  function buildFase(salva) {
    const tec = PROF.PROFESSORES[att.professor].tecnica;
    fase = PLAT.novaFase(window.NATAL_FASES.montaFase(stageIdx, TEC[tec].acao === "fase" ? tec : null));
    fParts = []; fTexts = []; faseAcum = 0; faseRecargas = 0;
    fase.ima = P.especializacao === "exploracao";
    if (salva) {
      LISTAS.forEach((l) => { fase[l] = deBits(salva[l], fase[l].length); });
      Object.assign(fase, { medidor: !!salva.medidor, molsPegas: salva.molsPegas || 0, molsTrecho: salva.molsTrecho || 0, t: salva.t || 0, tObst: salva.t || 0 });
    }
    GUARDS.forEach((k, i) => { if (i < att.prog) liberaGuarda(k); });
    if (salva && salva.volta) { fase.volta = salva.volta; PLAT.renasce(fase); }
    snapCam();
  }
  const guardaFase = () => {
    const o = { medidor: fase.medidor, molsPegas: fase.molsPegas, molsTrecho: fase.molsTrecho, t: +fase.t.toFixed(1), volta: fase.volta };
    LISTAS.forEach((l) => { o[l] = bits(fase[l]); });
    return o;
  };
  // Salva a tentativa: chamado a cada objetivo (bandeira, batalha, equipamento, estação)
  function salvaTentativa() {
    if (!att || !fase) return;
    Object.assign(att, { hearts, dicas: hintPotions, carga: superCharge, pontos: score, combo, missao: missaoCtx, fase: guardaFase() });
    if (phase === "boss") att.bossRound = bossRound;
    mundo(stageIdx).tentativa = att;
    SAVE.salva();
  }
  window.addEventListener("pagehide", () => { if (att && !titleScreen.classList.contains("active")) salvaTentativa(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && att) salvaTentativa(); });

  // Depois da batalha: o guardião sai do caminho e o jogador segue dali
  function liberaGuarda(key) {
    const i = fase.mapa.guardas.findIndex((g) => g.key === key);
    if (i < 0) return;
    const g = fase.mapa.guardas[i];
    fase.guardas[i] = true;
    fase.volta = { x: g.x + 34, y: g.y - PLAT.FIS.alt };
    PLAT.renasce(fase);
    faseRecargas = 0;
  }

  function viewSize() {
    const k = Math.max(0.5, Math.min(mW / 305, mH / 235));
    return { k, w: mW / k, h: mH / k };
  }
  function camAlvo(v) {
    const j = fase.j;
    return {
      x: Math.max(0, Math.min(fase.mapa.larg - v.w, j.x + j.face * 30 - v.w * 0.38)),
      y: Math.min(345 - v.h, j.y - v.h * 0.5)
    };
  }
  function snapCam() { cam = camAlvo(viewSize()); }

  function renderFaseHud() {
    const st = STAGES[stageIdx];
    marioTopicPill.textContent = `${st.icon} ${st.shortName}`;
    marioScore.textContent = score;
    marioSuper.textContent = `${superCharge}%`;
    marioHearts.textContent = "❤️".repeat(hearts) + "🖤".repeat(Math.max(0, MAX_HEARTS - hearts));
    marioDados.textContent = `${fase.dados.filter(Boolean).length}/${fase.dados.length}`;
    marioCheckpointText.textContent = att.prog >= 2 ? "Falta o chefe" : `Soldados: ${att.prog}/2`;
    renderPoderes("fase");
  }

  let avisoTimer = 0;
  function avisa(texto, ms = 2600) {
    faseAviso.textContent = texto;
    faseAviso.classList.add("show");
    window.clearTimeout(avisoTimer);
    avisoTimer = window.setTimeout(() => faseAviso.classList.remove("show"), ms);
  }

  /* Antes de entrar: o que há no mundo e, em Operações I, qual das duas missões jogar. */
  const temMissao = (idx) => STAGES[idx].id === 3;
  // A estrela de Operações I: na trilha 1 vem do equipamento, na 2 vem das perguntas
  const valeEstrela = (idx, missao) => !temMissao(idx) || missao === (P.trilha === "1");
  let modoMissao = false; // true = os encontros acontecem no decantador
  let briefIdx = 0;
  let briefMissao = true;
  let briefAliado = null;
  function openModal(m, on = true) {
    m.classList.toggle("open", on);
    m.setAttribute("aria-hidden", on ? "false" : "true");
  }
  function openBrief(idx) {
    briefIdx = idx;
    const t = mundo(idx).tentativa;
    briefMissao = t ? t.modo === "missao" : temMissao(idx) && valeEstrela(idx, true);
    briefAliado = t ? t.aliado : P.aliado;
    renderBrief();
    openModal(briefModal);
  }
  function renderBrief() {
    const st = STAGES[briefIdx];
    bfTitulo.textContent = `${st.icon} ${st.worldName}`;
    bfSub.textContent = briefMissao
      ? "Regule o decantador: três metas do equipamento e uma previsão. O percurso traz as peças."
      : "Atravesse a fase, vença dois soldados e dê dois golpes no chefe.";
    bfModos.innerHTML = "";
    if (temMissao(briefIdx)) {
      [[true, "🎛️ Missão do decantador", "três metas e uma previsão"], [false, "⚔️ Batalha de perguntas", P.trilha === "1" ? "Stokes e filtração" : "do diâmetro à remoção"]].forEach(([m, t, d]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "bf-op" + (briefMissao === m ? " on" : "");
        b.innerHTML = `<strong>${t}</strong><small>${d} · ${valeEstrela(briefIdx, m) ? "⭐ vale a estrela" : "treino, sem estrela"}</small>`;
        b.addEventListener("click", () => { SFX.tap(); briefMissao = m; renderBrief(); });
        bfModos.appendChild(b);
      });
    }
    const t = mundo(briefIdx).tentativa, r = mundo(briefIdx).recorde;
    const conv = t ? { id: t.professor, examinador: t.professor === selectedAvatarId } : PROF.convidado(briefIdx, selectedAvatarId);
    const eu = TEC[PROF.PROFESSORES[selectedAvatarId].tecnica], dele = TEC[PROF.PROFESSORES[conv.id].tecnica];
    const linha = (img, topo, tec, custo) => `<div class="bf-linha"><img src="${avatarSrc(img)}" alt=""><div><strong>${topo}: ${tec.icone} ${tec.nome}</strong><small>${tec.efeito}</small><small class="custo">Custo: ${custo}</small></div></div>`;
    bfPoderes.innerHTML = linha(selectedAvatarId, "Seu poder", eu, "1 uso por missão")
      + (briefAliado ? linha(briefAliado, "Aliado(a)", TEC[PROF.PROFESSORES[briefAliado].tecnica], `1 uso por missão e ${PROF.CUSTO_ALIADO}% da carga ⚡`) : "")
      + `<div class="bf-linha chefe"><img src="${avatarSrc(conv.id)}" alt=""><div><strong>${conv.examinador ? "Você mesmo(a), em versão examinadora" : "Professor(a) convidado(a)"}: ${dele.icone} ${dele.nome}</strong><small>Vença para ter essa técnica como aliada.</small></div></div>`
      + (r.pontos ? `<p class="bf-recorde">Recorde: ${r.pontos} pts · 📈 ${r.dados}/3 dados${r.tempo ? ` · ⏱️ ${r.tempo} s de percurso` : ""}</p>` : "");
    if (P.aliados.length > 1) {
      const d = document.createElement("div");
      d.className = "bf-aliados";
      d.innerHTML = getLevel() >= 3 ? "<small>Trocar aliado(a):</small>" : "<small>Troca de aliado(a) liberada no nível 3.</small>";
      if (getLevel() >= 3) P.aliados.forEach((id) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "bf-rosto" + (id === briefAliado ? " on" : "");
        const k = TEC[PROF.PROFESSORES[id].tecnica];
        b.setAttribute("aria-label", k.nome);
        b.innerHTML = `<img src="${avatarSrc(id)}" alt=""><span>${k.icone}</span>`;
        b.addEventListener("click", () => { SFX.tap(); briefAliado = id; P.aliado = id; if (t) t.aliado = id; SAVE.salva(); renderBrief(); });
        d.appendChild(b);
      });
      bfPoderes.insertBefore(d, bfPoderes.querySelector(".chefe"));
    }
    const continua = !!t && (t.modo === "missao") === briefMissao;
    bfComecar.textContent = continua ? "▶️ Continuar de onde parei" : "▶️ Começar";
    bfRecomecar.style.display = continua ? "" : "none";
    bfOutro.style.display = rapida ? "" : "none";
    bfFechar.textContent = rapida ? "🗺️ Ver os oito temas" : "Escolher outro tema";
  }
  bfFechar.addEventListener("click", () => {
    SFX.tap(); openModal(briefModal, false);
    if (rapida) { rapida = false; renderHub(); showScreen(hubScreen); }
  });
  bfComecar.addEventListener("click", () => {
    SFX.tap();
    openModal(briefModal, false);
    enterWorld(briefIdx, briefMissao);
  });
  bfRecomecar.addEventListener("click", () => { SFX.tap(); openModal(briefModal, false); enterWorld(briefIdx, briefMissao, true); });

  function novaTentativa(idx, missao) {
    const an = P.especializacao === "analise", ex = P.especializacao === "exploracao";
    return {
      modo: missao ? "missao" : "perguntas", prog: 0, professor: PROF.convidado(idx, selectedAvatarId).id, aliado: P.aliado,
      hearts: MAX_HEARTS, dicas: an ? 4 : ex ? 2 : 3, carga: 50, pontos: 0, combo: 0, xp: 0, bossRound: 0,
      euUsei: false, aliadoUsou: false, protegido: false, folga: ex, dicaLivre: an, molsGastas: 0,
      acaoFeita: false, estacao: null, missao: null, fase: null
    };
  }
  // Recomeçar troca só a tentativa: a estrela e o recorde ficam
  function enterWorld(idx, missao, zera = false) {
    stageIdx = idx;
    phase = "soldier1"; bossRound = 0;
    const t = mundo(idx).tentativa;
    const segue = !zera && t && (t.modo === "missao") === missao && PROF.PROFESSORES[t.professor];
    att = segue ? { ...novaTentativa(idx, missao), ...t } : novaTentativa(idx, missao);
    modoMissao = missao;
    missaoCtx = { ...novaMissaoCtx(), ...(att.missao || {}) };
    hearts = Math.max(1, Math.min(MAX_HEARTS, att.hearts)); hintPotions = att.dicas; superCharge = att.carga; score = att.pontos; combo = att.combo;
    buildFase(segue ? att.fase : null);
    salvaTentativa();
    openFase();
    if (!segue && att.folga) avisa("Exploração: o primeiro dano desta missão não conta.");
  }
  function openFase() {
    if (att.prog >= 2 && !att.avisouChefe) {
      att.avisouChefe = true;
      const k = tecnicaDoChefe();
      if (k.acao === "fase") avisa(`📣 ${k.icone} Professor(a): no próximo trecho ${k.aviso}`, 5200);
    }
    marioActive = true;
    marioEncounterFlash.classList.remove("show");
    skipToBattleBtn.classList.remove("destaque");
    showScreen(marioScreen);
    renderFaseHud();
  }

  function launchBattleFromMario(enemyKey) {
    if (!marioActive) return;
    marioActive = false;
    input.left = false; input.right = false; input.jump = false;
    marioEncounterFlash.classList.add("show");
    SFX.fight();
    window.setTimeout(() => {
      marioEncounterFlash.classList.remove("show");
      if (!marioScreen.classList.contains("active")) return; // saiu para o mapa no meio do aviso
      phase = enemyKey;
      bossRound = enemyKey === "boss" ? att.bossRound || 0 : 0;
      if (modoMissao) { openMissao(); return; }
      showScreen(playScreen);
      loadEncounter();
    }, 480);
  }

  marioHubBtn.addEventListener("click", () => {
    marioActive = false;
    salvaTentativa();
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });

  skipToBattleBtn.addEventListener("click", () => {
    att.atalho = true; // o tempo de percurso só vira recorde sem atalho
    launchBattleFromMario(GUARDS[Math.min(att.prog, 2)]);
  });

  /* Direcional em uma peça só: dá para escorregar o dedo de um lado para o outro. */
  function dpadAt(e) {
    const r = dpad.getBoundingClientRect();
    const right = e.clientX > r.left + r.width / 2;
    input.left = !right; input.right = right;
    padLeft.classList.toggle("pressed", !right);
    padRight.classList.toggle("pressed", right);
  }
  function dpadOff() {
    input.left = false; input.right = false;
    padLeft.classList.remove("pressed"); padRight.classList.remove("pressed");
  }
  let dpadPointer = null;
  dpad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    dpadPointer = e.pointerId;
    try { dpad.setPointerCapture(e.pointerId); } catch { /* toque sintético */ }
    dpadAt(e);
  });
  dpad.addEventListener("pointermove", (e) => { if (e.pointerId === dpadPointer) dpadAt(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => dpad.addEventListener(ev, (e) => {
    if (e.pointerId === dpadPointer) { dpadPointer = null; dpadOff(); }
  }));
  padJump.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    input.jump = true;
    padJump.classList.add("pressed");
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
    padJump.addEventListener(ev, () => { input.jump = false; padJump.classList.remove("pressed"); });
  });
  marioScreen.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("blur", () => { dpadOff(); input.jump = false; });

  const KEYS = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "jump", " ": "jump", w: "jump" };
  const keyOf = (e) => KEYS[e.key] || KEYS[e.key.toLowerCase()];
  window.addEventListener("keydown", (e) => {
    if (!marioActive || !keyOf(e)) return;
    e.preventDefault();
    input[keyOf(e)] = true;
  });
  window.addEventListener("keyup", (e) => { if (keyOf(e)) input[keyOf(e)] = false; });

  function fText(x, y, texto, cor) { fTexts.push({ x, y, texto, cor, vida: 0 }); }
  function fBurst(x, y, cor, n = 10, v = 70) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = v * (0.4 + Math.random());
      fParts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, r: 1.4 + Math.random() * 2.2, cor, vida: 0, max: 0.35 + Math.random() * 0.4 });
    }
  }
  function gainCharge(n) { superCharge = Math.min(100, superCharge + n); }

  // Ligação tripla e a folga da Exploração seguram um dano, sem dar acerto
  function seguraDano() {
    if (att.protegido) { att.protegido = false; return "💞 Ligação tripla segurou"; }
    if (att.folga) { att.folga = false; return "🧭 Primeiro dano perdoado"; }
    return "";
  }
  function perdeCoracaoNaFase() {
    const seguro = seguraDano();
    if (seguro) { SFX.flag(); fText(fase.j.x, fase.j.y - 28, seguro, "#fbcfe8"); return; }
    fText(fase.j.x, fase.j.y - 14, "-1 ❤️", "#fca5a5");
    hearts--;
    SFX.miss();
    if (navigator.vibrate) navigator.vibrate(40);
    if (hearts > 0) return;
    // Ninguém fica preso: volta à última bandeira com a energia cheia
    hearts = MAX_HEARTS;
    faseRecargas++;
    PLAT.renasce(fase);
    if (faseRecargas >= 2) {
      skipToBattleBtn.classList.add("destaque");
      avisa("Trecho difícil? Dá para ir direto à batalha pelo botão de cima.", 4200);
    } else avisa("Energia recarregada! De volta à última bandeira.");
  }

  function trataEvento(e) {
    const j = fase.j;
    switch (e.t) {
      case "pulo": SFX.jump(); fBurst(j.x, j.y + 34, "#ffffff", 4, 34); break;
      case "mola": SFX.spring(); fBurst(e.x, e.y, "#fca5a5", 8); break;
      case "mol":
        score += 5; gainCharge(P.especializacao === "analise" ? 2 : 4); SFX.coin();
        fBurst(e.x, e.y, "#67e8f9", 6, 50);
        break;
      case "dado":
        score += 60; gainCharge(10); SFX.superCharge(); ganhaXp("dado" + e.i, 10);
        fBurst(e.x, e.y, "#fde047", 20, 110); fText(e.x, e.y - 16, "Dado de laboratório!");
        break;
      case "bloco":
        SFX.coin(); fBurst(e.x, e.y, "#fde047", 10);
        if (e.premio === "coracao") { hearts = Math.min(MAX_HEARTS, hearts + 1); fText(e.x, e.y - 8, "+1 ❤️"); }
        else { gainCharge(20); fText(e.x, e.y - 8, "+20% ⚡"); }
        break;
      case "pisao": SFX.stomp(); score += 10; fBurst(e.x, e.y, STAGES[stageIdx].color, 14, 90); fText(e.x, e.y - 12, "+10"); break;
      case "bandeira": SFX.flag(); fText(e.x, e.y - 54, "Ponto salvo"); faseRecargas = 0; salvaTentativa(); break;
      case "cristal": SFX.coin(); gainCharge(5); fBurst(e.x, e.y, "#ddd6fe", 14, 90); fText(e.x, e.y - 10, "+5% ⚡"); break;
      case "medidor": SFX.flag(); fBurst(e.x, e.y, "#67e8f9", 16, 90); avisa("Medidor de vazão instalado: agora dá para ler a taxa superficial."); break;
      case "modulo": SFX.coin(); fBurst(e.x, e.y, "#22d3ee", 12, 80); fText(e.x, e.y - 8, `+8 m² (${e.n * 8} m²)`); break;
      case "porta": SFX.flag(); fText(j.x, j.y - 14, "Passagem aberta"); break;
      case "portaFechada": if (!faseAviso.classList.contains("show")) avisa(`Faltam ${e.falta} moléculas deste trecho para abrir a passagem.`); break;
      case "derreteu": SFX.superCharge(); fBurst(e.x, e.y, "#bae6fd", 26, 120); break;
      case "puloExtra": SFX.spring(); fBurst(e.x, e.y, "#fde047", 14, 90); break;
      case "dano": fBurst(e.x, e.y + 14, "#f87171", 12, 90); perdeCoracaoNaFase(); break;
      case "queda": perdeCoracaoNaFase(); snapCam(); break;
      case "guarda": launchBattleFromMario(e.key); break;
    }
  }

  function updateAndDrawMario(dt, t) {
    if (marioCanvas.width === 0 || !fase || !att) { resizeMario(); return; }
    if (marioActive) {
      faseAcum = Math.min(0.1, faseAcum + dt);
      const ent = { esq: input.left, dir: input.right, pulo: input.jump };
      let mudou = false;
      while (faseAcum >= PLAT.PASSO && marioActive) {
        faseAcum -= PLAT.PASSO;
        PLAT.passo(fase, ent);
        if (fase.eventos.length) {
          const evs = fase.eventos.splice(0);
          evs.forEach(trataEvento);
          mudou = true;
        }
      }
      const perto = !modoMissao && fase.estacaoPerto;
      if (mudou || perto !== estacaoVista) { estacaoVista = perto; renderFaseHud(); }
    }
    const v = viewSize(), alvo = camAlvo(v);
    const e = 1 - Math.exp(-dt * 7);
    cam.x += (alvo.x - cam.x) * e;
    cam.y += (alvo.y - cam.y) * (1 - Math.exp(-dt * 5));
    cam.x = Math.max(0, Math.min(fase.mapa.larg - v.w, cam.x));

    fParts.forEach((q) => { q.vida += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; });
    fParts = fParts.filter((q) => q.vida < q.max);
    fTexts.forEach((q) => { q.vida += dt; });
    fTexts = fTexts.filter((q) => q.vida < 1.2);

    mCtx.save();
    mCtx.scale(mDpr * v.k, mDpr * v.k);
    window.NATAL_DESENHO.desenha(mCtx, fase, cam, v.w, v.h, window.NATAL_FASES.TEMAS[stageIdx], STAGES[stageIdx], {
      retrato: portrait(selectedAvatarId), retratoChefe: portrait(att.professor),
      particulas: fParts, textos: fTexts, parado: !marioActive,
      temEstacao: !modoMissao, estacaoFeita: !!att.estacao, escudo: att.protegido
    }, t);
    mCtx.restore();
  }

  /* -------------------------------------------------------------
   * 7. Pokémon RPG Menu + Street Fighter Battle Logic
   * ------------------------------------------------------------- */
  /* Missão de Operações I: o que foi feito no percurso chega ao equipamento. */
  const painel = new EQ.Painel();
  const novaMissaoCtx = () => ({ hist: {}, modulos: 0, medidor: false, salvo: null, feitas: [] });
  let missaoCtx = novaMissaoCtx();
  const MISSAO_ETAPAS = { soldier1: [0], soldier2: [1], boss: [2, 3] };
  const somEquip = (s) => { if (s === "certo") SFX.coin(); else if (s === "erro") SFX.bump(); else SFX.tap(); };

  function openMissao() {
    const def = EQ.MISSAO_DECANTADOR;
    let etapas = MISSAO_ETAPAS[phase].filter((i) => !missaoCtx.feitas.includes(def.etapas[i].id));
    if (!etapas.length) etapas = MISSAO_ETAPAS[phase].slice(-1);
    missaoCtx.modulos = fase.modulos.filter(Boolean).length;
    missaoCtx.medidor = fase.medidor;
    showScreen(equipScreen);
    painel.abre({
      def, etapas, ctx: missaoCtx, salvo: missaoCtx.salvo,
      rosto: avatarSrc(att.professor), som: somEquip,
      aoResponder: (id, primeira) => { anotaResposta(id, primeira ? "inicial" : "ajuda"); if (primeira) ganhaXp(id, 10); SAVE.salva(); },
      aoTestar: (ok, testes, estado) => {
        missaoCtx.salvo = estado;
        if (ok) {
          score += Math.max(60, 160 - 20 * (testes - 1)); ganhaXp("eq:" + estado.etapa, 50); gainCharge(20);
          if (estado.etapa === "transfere") anotaResposta("eq:transfere", testes === 1 && !painel.guia ? "dominio" : "ajuda");
        }
        salvaTentativa();
      },
      aoEtapa: (id) => { missaoCtx.salvo = null; missaoCtx.feitas.push(id); salvaTentativa(); },
      aoFim: () => { if (phase === "boss") worldDone(); else avancaMundo(); }
    });
    voltaEquip = () => { salvaTentativa(); renderHub(); showScreen(hubScreen); };
    eqVoltar.textContent = "🗺️ Temas";
    renderPoderes("equip");
  }
  const eqVoltar = document.getElementById("eqVoltar");
  let voltaEquip = () => {};
  eqVoltar.addEventListener("click", () => { SFX.tap(); voltaEquip(); });

  // Soldado vencido (nas perguntas ou no equipamento): segue o percurso
  function avancaMundo() {
    att.prog = Math.max(att.prog, phase === "soldier1" ? 1 : 2);
    liberaGuarda(phase); snapCam();
    salvaTentativa();
    openFase();
  }

  /* Estação do mundo: equipamento opcional no caminho, e também a ação de
   * alguns professores entre os dois golpes. */
  function openEstacao(etapa, { fim, volta, semPrevisao, rotuloVolta }) {
    const base = window.NATAL_ESTACOES.ESTACOES[STAGES[stageIdx].id];
    const etapas = base.etapas.slice();
    if (semPrevisao) etapas[0] = { ...etapas[0], semPrevisao: true, titulo: "Só pelo medidor", fala: () => "Cobri o gráfico. A meta é a mesma: chegue nela lendo só o medidor." };
    showScreen(equipScreen);
    painel.abre({
      def: { ...base, etapas }, etapas: [etapa], ctx: { hist: {} }, salvo: null, rosto: avatarSrc(att.professor), som: somEquip,
      podePular: 4,
      aoResponder: () => {}, aoEtapa: () => {},
      aoTestar: (ok, testes) => { if (ok) { score += Math.max(20, 60 - 10 * (testes - 1)); gainCharge(30); } },
      aoFim: () => fim(painel.venceu ? { resumo: base.resumo(painel.s), testes: painel.testes } : null)
    });
    voltaEquip = volta;
    eqVoltar.textContent = rotuloVolta;
    renderPoderes("equip");
  }
  function operaEstacao() {
    marioActive = false;
    const volta = () => { snapCam(); openFase(); };
    openEstacao(0, {
      rotuloVolta: "↩️ Percurso", volta,
      fim: (r) => { if (r) { att.estacao = r; ganhaXp("estacao", 30); salvaTentativa(); } volta(); if (r) avisa("Equipamento ajustado: +30% de carga. O chefe vai saber disso."); }
    });
  }

  /* -------------------------------------------------------------
   * 6B. Técnicas do bonequinho e do aliado: uma vez por missão cada
   * ------------------------------------------------------------- */
  const LUGARES = { fase: "no percurso", equip: "em um equipamento", batalha: "na batalha" };
  function poderDe(quem) {
    const id = quem === "eu" ? selectedAvatarId : att.aliado;
    if (!id) return null;
    const chave = PROF.PROFESSORES[id].tecnica;
    return { quem, id, chave, tec: TEC[chave], usado: quem === "eu" ? att.euUsei : att.aliadoUsou };
  }
  function renderPoderes(ctx) {
    const cont = { fase: fasePoderes, equip: eqPoderes, batalha: batPoderes }[ctx];
    cont.innerHTML = "";
    if (!att) return;
    ["eu", "aliado"].forEach((quem) => {
      const p = poderDe(quem);
      if (!p) return;
      const aqui = p.tec.onde === "qualquer" || p.tec.onde === ctx;
      if (ctx !== "fase" && !aqui) return; // fora do percurso, só mostra o que serve ali
      if (ctx !== "fase" && p.chave === "mistura" && !P.aliados.some((id) => id !== att.aliado)) return; // sem ninguém para trocar
      const b = document.createElement("button");
      b.type = "button";
      b.className = "poder" + (p.usado ? " usado" : "") + (aqui ? "" : " fora");
      b.innerHTML = `<img src="${avatarSrc(p.id)}" alt=""><span><strong>${p.tec.icone} ${p.tec.nome}</strong><small>${p.usado ? "já usado nesta missão" : aqui ? (quem === "eu" ? "1 uso" : `1 uso · ${PROF.CUSTO_ALIADO}% ⚡`) : "para o equipamento"}</small></span>`;
      b.addEventListener("click", () => {
        const r = usaPoder(p, ctx);
        const diz = { fase: (t) => avisa(t, 3200), equip: (t) => painel.recado(t), batalha: (t) => { batRecado.textContent = t; } }[ctx];
        if (r) diz(r);
        if (ctx === "fase") renderFaseHud(); else renderPoderes(ctx);
      });
      cont.appendChild(b);
    });
    if (ctx === "fase" && !modoMissao && fase && fase.estacaoPerto) {
      const b = document.createElement("button");
      b.type = "button"; b.id = "operarBtn"; b.className = "poder operar";
      b.innerHTML = `<span><strong>🎛️ Operar</strong><small>${att.estacao ? "refazer o ajuste" : "opcional: +30% ⚡"}</small></span>`;
      b.addEventListener("click", () => { SFX.tap(); operaEstacao(); });
      cont.prepend(b);
    }
  }
  // Devolve o recado para o jogador. O uso só é gasto quando o efeito acontece.
  function usaPoder(p, ctx) {
    const { tec, chave, quem } = p;
    if (p.usado) return "Essa técnica já foi usada nesta missão.";
    if (tec.onde !== "qualquer" && tec.onde !== ctx) return `${tec.nome} funciona ${LUGARES[tec.onde]}.`;
    if (quem === "aliado" && superCharge < PROF.CUSTO_ALIADO) return `Chamar o(a) aliado(a) custa ${PROF.CUSTO_ALIADO}% da carga, e você tem ${superCharge}%.`;
    let recado = "";
    if (chave === "pulso") {
      if (!PLAT.derrete(fase)) return "Chegue mais perto de uma barreira de gelo.";
      recado = "O gelo derreteu.";
    } else if (chave === "ativacao") {
      fase.puloExtra = 10; fase.puloExtraUsado = false;
      recado = "Toque em PULAR de novo no ar: vale por 10 segundos, uma vez.";
    } else if (chave === "cristal") {
      fase.congelado = 5; recado = "Obstáculos paralisados por 5 segundos.";
    } else if (chave === "ligacao") {
      att.protegido = true; recado = "Um coração protegido no próximo erro ou tombo.";
    } else if (chave === "catalise") {
      const livres = fase.molsPegas - att.molsGastas;
      if (livres < 3) return `São precisas 3 moléculas; você tem ${livres}.`;
      if (superCharge >= 100) return "A carga já está em 100%.";
      att.molsGastas += 3;
      if (quem === "aliado") superCharge -= PROF.CUSTO_ALIADO;
      gainCharge(40); recado = "3 moléculas viraram 40% de carga.";
    } else if (chave === "mistura") {
      const outros = P.aliados.filter((id) => id !== att.aliado);
      if (!outros.length) return "Ainda não há outro aliado para trocar. Vença mais um chefe.";
      openTrocaAliado(outros, ctx, quem);
      return "";
    } else {
      const r = painel.tecnica(chave);
      if (r !== true) return r;
      recado = { espectro: "O que mudou desde o último teste aparece marcado.", equilibrio: "Ajuste anterior restaurado. Compare os dois.", estrela: "A curva prevista está no desenho." }[chave];
    }
    if (quem === "eu") att.euUsei = true;
    else { att.aliadoUsou = true; if (chave !== "catalise") superCharge -= PROF.CUSTO_ALIADO; }
    SFX.superCharge();
    if (ctx === "batalha") updateHud();
    salvaTentativa();
    return recado;
  }
  function openTrocaAliado(outros, ctx, quem) {
    const estava = marioActive;
    marioActive = false;
    const fecha = () => { openModal(aliadoModal, false); if (ctx === "fase") { marioActive = estava; renderFaseHud(); } else renderPoderes(ctx); };
    aliadoOpcoes.innerHTML = "";
    outros.forEach((id) => {
      const k = TEC[PROF.PROFESSORES[id].tecnica];
      const b = document.createElement("button");
      b.type = "button"; b.className = "bf-op bf-com-rosto";
      b.innerHTML = `<img src="${avatarSrc(id)}" alt=""><span><strong>${k.icone} ${k.nome}</strong><small>${k.efeito}</small><small class="custo">Custo: 1 uso e ${PROF.CUSTO_ALIADO}% da carga</small></span>`;
      b.addEventListener("click", () => {
        if (quem === "eu") att.euUsei = true; else superCharge = Math.max(0, superCharge - PROF.CUSTO_ALIADO);
        att.aliado = id; att.aliadoUsou = false; // chega descansado; os dados coletados ficam
        SFX.superCharge(); salvaTentativa(); fecha();
      });
      aliadoOpcoes.appendChild(b);
    });
    document.getElementById("aliadoFechar").onclick = () => { SFX.tap(); fecha(); };
    openModal(aliadoModal);
  }
  const batRecado = document.getElementById("batRecado");

  function updateHud() {
    const st = STAGES[stageIdx];
    hudStage.textContent = `${stageIdx + 1}/${STAGES.length}`;
    hudLvl.textContent = `Nv.${getLevel()}`;
    hudHearts.textContent = "❤️".repeat(hearts) + "🖤".repeat(Math.max(0, MAX_HEARTS - hearts));
    hudScore.textContent = score;
    hudCombo.textContent = combo >= 2 ? `🔥x${combo}` : "";

    const hpPct = `${(hearts / MAX_HEARTS) * 100}%`;
    heroHpText.textContent = `${hearts}/${MAX_HEARTS}`;
    heroHpFill.style.width = hpPct;
    heroHpTrail.style.width = hpPct;

    superFill.style.width = `${superCharge}%`;
    superText.textContent = `${superCharge}%`;
    superMeter.classList.toggle("ready", superCharge >= 100 || superArmed);

    hintCount.textContent = hintPotions;
    cmdHint.disabled = hintShown || hintPotions <= 0 || locked;
    hintBtn.disabled = cmdHint.disabled;
    hintBtn.textContent = hintShown
      ? "🧪 Dica aberta acima"
      : hintPotions > 0 ? `🧪 Usar dica (${hintPotions})` : "🧪 Sem dicas nesta missão";
    cmdSpecial.classList.toggle("ready", superCharge >= 100 && !superArmed);
    cmdSpecial.disabled = locked || (superCharge < 100 && !superArmed);
    cmdSpecialSub.textContent = superArmed
      ? "Pronto para disparar"
      : superCharge >= 100
        ? "Carregado! Toque para usar"
        : `Carregando (${superCharge}%)`;

    updateSuperButton();
  }

  function updateSuperButton() {
    const enc = getCurrentChallenge();
    if (superArmed && !locked) {
      superBtn.style.display = "block";
      superBtn.disabled = true;
      superBtn.classList.add("armed");
      superBtn.textContent = `🔥 ${STAGES[stageIdx].superName} Acerte para disparar!`;
      return;
    }
    if (superCharge >= 100 && !locked) {
      superBtn.style.display = "block";
      superBtn.disabled = false;
      superBtn.classList.remove("armed");
      superBtn.textContent = enc.type === "sequence"
        ? "⚡ Usar o especial: mostra a 1ª etapa"
        : "⚡ Usar o especial: elimina 2 erradas";
    } else {
      superBtn.style.display = "none";
      superBtn.classList.remove("armed");
    }
  }

  function activateSuper() {
    if (locked || superArmed || superCharge < 100) return;
    superArmed = true;
    superCharge = 0;
    SFX.superCharge();
    triggerSuperFlash();
    setHeroPose("super", 1.1);
    showBanner("ESPECIAL ATIVADO!", "super");

    // Ensure question panel is open immediately
    pokeMenu.style.display = "none";
    questionPanel.style.display = "block";

    const enc = getCurrentChallenge();
    if (enc.type === "choice") {
      const wrongBtns = Array.from(optionsList.querySelectorAll('.opt-btn[data-correct="false"]'))
        .filter((b) => !b.disabled);
      shuffle(wrongBtns).slice(0, 2).forEach((b) => {
        b.disabled = true;
        b.classList.add("eliminated");
      });
    } else {
      const step0Idx = seqPoolData.findIndex((it) => it.correctIndex === 0);
      if (step0Idx !== -1) {
        seqSelected = [step0Idx];
        seqFirstLocked = true;
        renderSequenceUI();
      }
    }
    updateHud();
  }

  cmdAttack.addEventListener("click", () => {
    SFX.tap();
    pokeMenu.style.display = "none";
    questionPanel.style.display = "block";
  });
  cmdSpecial.addEventListener("click", activateSuper);
  superBtn.addEventListener("click", activateSuper);
  function useHint() {
    if (hintShown || hintPotions <= 0 || locked) return;
    const enc = getCurrentChallenge();
    hintPotions--;
    hintShown = true;
    if (att.dicaLivre) att.dicaLivre = false; else hintHelped = true; // Análise: a primeira dica não conta como ajuda
    SFX.coin();
    hintText.innerHTML = enc.hint || "Releia o enunciado com calma e elimine os absurdos!";
    hintBox.style.display = "block";
    updateHud();
    scrollQuestTo(hintBox);
  }
  cmdHint.addEventListener("click", useHint);
  hintBtn.addEventListener("click", useHint);

  // Rola só o painel da questão, nunca a página: a arena fica sempre à vista.
  function scrollQuestTo(el, focus = false) {
    if (focus) el.focus({ preventScroll: true });
    const top = el.getBoundingClientRect().top - questCard.getBoundingClientRect().top + questCard.scrollTop - 10;
    questCard.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  cmdRun.addEventListener("click", () => {
    salvaTentativa();
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });
  mapBtn.addEventListener("click", () => {
    salvaTentativa();
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });

  function loadEncounter() {
    const st = STAGES[stageIdx];
    const isBoss = phase === "boss";
    const enc = getCurrentChallenge();

    clearBattleFx();
    locked = false;
    hintShown = false;
    hintHelped = false;
    currentAttemptMissed = false;
    superArmed = false;
    seqFirstLocked = false;
    questCard.scrollTop = 0;
    heroPose = "idle";
    heroPoseTimer = 0;
    enemyState = "idle";
    enemyStateTimer = 0;
    porUmFio = false;

    // Reset Pokémon command menu & hide hint/question until command tapped
    pokeMenu.style.display = "grid";
    hintBox.style.display = "none";
    questionPanel.style.display = "none";
    acaoChefe.style.display = "none";
    batRecado.textContent = "";
    feedbackBox.className = "feedback-box";
    chefeAviso.style.display = "none";
    if (isBoss) {
      const k = tecnicaDoChefe();
      const antes = att.estacao ? `${att.estacao.resumo} ` : "";
      chefeAviso.innerHTML = `<img src="${avatarSrc(att.professor)}" alt="Professor(a) convidado(a)"><p>${bossRound === 0
        ? `${antes}${k.acao === "fase" ? `Você passou pelo trecho que mudei com ${k.icone} ${k.nome}. Agora, as perguntas.` : `📣 No próximo turno, ${k.aviso}`}`
        : "Último golpe. Mostre que a ideia ficou."}</p>`;
      chefeAviso.style.display = "";
    }
    renderPoderes("batalha");

    updateHud();

    arenaStageTag.textContent = `Mundo ${stageIdx + 1} · ${st.shortName}`;
    stageTopic.textContent = `${st.icon} ${st.topic}`;
    enemyName.textContent = isBoss ? st.boss.name : enc.name;
    const topico = REF.NOVO_TOPICO[`${P.trilha}:${stageIdx}:${chaveEncontro()}`];
    questText.innerHTML = (topico ? `<span class="novo-topico">📌 Outro tópico: ${topico}</span>` : "") + enc.question;

    // Enemy HP bar
    const maxHp = isBoss ? 2 : 1;
    const curHp = isBoss ? (2 - bossRound) : 1;
    const hpPct = `${(curHp / maxHp) * 100}%`;
    enemyHpBox.classList.toggle("boss", isBoss);
    enemyHpLabel.classList.toggle("boss-text", isBoss);
    enemyTypeShort.textContent = isBoss ? "👑 CHEFE" : "SOLDADO";
    enemyHpText.textContent = `${curHp}/${maxHp}`;
    enemyHpFill.className = "hp-fill " + (isBoss ? "arcade-boss" : "arcade-soldier");
    enemyHpFill.style.width = hpPct;
    enemyHpTrail.style.width = hpPct;

    enemyBadge.className = "enemy-badge " + (isBoss ? "boss" : "soldier");
    if (phase === "soldier1") enemyBadge.textContent = `🟢 Soldado 1 · ${enc.difficulty}`;
    else if (phase === "soldier2") enemyBadge.textContent = `🟡 Soldado 2 · ${enc.difficulty}`;
    else enemyBadge.textContent = `👑 Chefe · Etapa ${bossRound + 1}/2 (${enc.difficulty})`;

    // Build options or sequence pool
    if (enc.type === "choice") {
      seqArea.style.display = "none";
      optionsList.style.display = "flex";
      optionsList.innerHTML = "";
      const letters = ["A", "B", "C", "D"];
      shuffle(enc.options).forEach((opt, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt-btn";
        b.dataset.correct = opt.correct ? "true" : "false";
        b.innerHTML = `<span class="opt-key">${letters[i]}</span><span>${opt.text}</span>`;
        b.addEventListener("click", () => handleChoice(opt, b, enc));
        optionsList.appendChild(b);
      });
    } else {
      optionsList.style.display = "none";
      seqArea.style.display = "block";
      seqPoolData = shuffleNotSorted(enc.steps.map((text, idx) => ({ text, correctIndex: idx })));
      seqSelected = [];
      renderSequenceUI();
    }

    // If entering Boss Round 2 directly, open question panel immediately for snappy flow!
    if (isBoss && bossRound === 1) {
      pokeMenu.style.display = "none";
      questionPanel.style.display = "block";
      showBanner("ÚLTIMO GOLPE!", "super");
    } else {
      SFX.fight();
      showBanner(isBoss ? "BOSS FIGHT!" : `ROUND ${phase === "soldier1" ? 1 : 2} · FIGHT!`, isBoss ? "super" : "");
    }
  }

  function renderSequenceUI(evalMode = null) {
    const enc = getCurrentChallenge();
    const total = enc.steps.length;

    seqSlots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "seq-slot";
      const isSuperLocked = seqFirstLocked && i === 0;
      if (seqSelected[i] !== undefined) {
        const item = seqPoolData[seqSelected[i]];
        slot.classList.add("filled");
        if (isSuperLocked) slot.classList.add("locked-super");
        if (evalMode === "ok") slot.classList.add("correct");
        else if (evalMode === "err") slot.classList.add(item.correctIndex === i ? "correct" : "wrong");
        slot.innerHTML = `<span class="slot-num">${isSuperLocked ? "⚡" : (i + 1)}</span><span>${item.text}</span>`;
        if (!locked && !isSuperLocked) {
          slot.addEventListener("click", () => {
            SFX.tap();
            seqSelected.splice(i, 1);
            renderSequenceUI();
          });
        }
      } else {
        slot.innerHTML = `<span class="slot-num">${i + 1}</span><span>Toque na ${i + 1}ª etapa…</span>`;
      }
      seqSlots.appendChild(slot);
    }

    seqPool.innerHTML = "";
    seqPoolData.forEach((item, idx) => {
      const used = seqSelected.includes(idx);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seq-item" + (used ? " used" : "");
      btn.disabled = locked || used;
      btn.innerHTML = item.text;
      btn.addEventListener("click", () => {
        if (locked || seqSelected.length >= total) return;
        SFX.tap();
        seqSelected.push(idx);
        renderSequenceUI();
      });
      seqPool.appendChild(btn);
    });

    seqCheckBtn.disabled = locked || seqSelected.length < total;
    seqClearBtn.disabled = locked || seqSelected.length <= (seqFirstLocked ? 1 : 0);
  }

  seqClearBtn.addEventListener("click", () => {
    if (locked) return;
    SFX.tap();
    seqSelected = seqFirstLocked ? [seqSelected[0]] : [];
    renderSequenceUI();
  });

  seqCheckBtn.addEventListener("click", () => {
    if (locked) return;
    const enc = getCurrentChallenge();
    const ok = seqSelected.every((poolIdx, pos) => seqPoolData[poolIdx].correctIndex === pos);
    renderSequenceUI(ok ? "ok" : "err");
    const fora = seqSelected.findIndex((poolIdx, pos) => seqPoolData[poolIdx].correctIndex !== pos);
    resolveAnswer(ok, enc, ok ? "" : `${fora === 0 ? "" : fora === 1 ? "A 1ª etapa está certa. " : `As ${fora} primeiras etapas estão certas. `}${reforcoAtual().pistas[fora]}`);
  });

  const reforcoAtual = () => REF.REFORCO[`${P.trilha}:${stageIdx}:${chaveEncontro()}`];
  function handleChoice(opt, btn, enc) {
    const isCorrect = opt.correct;
    if (locked || counterLock) return;
    if (isCorrect) {
      btn.classList.add("correct");
      optionsList.querySelectorAll(".opt-btn").forEach((b) => (b.disabled = true));
      resolveAnswer(true, enc);
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
      resolveAnswer(false, enc, reforcoAtual().pistas[enc.options.filter((o) => !o.correct).indexOf(opt)]);
    }
  }

  /* O inimigo só cai quando não falta mais nenhuma pergunta */
  function derrubaInimigo(faixa) {
    const boss = phase === "boss";
    porUmFio = false;
    enemyState = "dead";
    enemyStateTimer = KO_FALL;
    enemyHpFill.style.width = "0%";
    enemyHpTrail.style.width = "0%";
    enemyHpText.textContent = boss ? "0/2" : "0/1";
    showBanner(faixa, boss ? "ko" : "");
    if (boss) later(() => SFX.ko(), 260);
  }
  function nocaute() {
    SFX.hadouken();
    setHeroPose("hadouken", 0.62);
    spawnProjectile("hero", STAGES[stageIdx].color, true);
    derrubaInimigo(phase === "boss" ? "K.O.!" : "NOCAUTE!");
  }

  let querRetomada = false;
  function resolveAnswer(isCorrect, enc, pista = "") {
    const st = STAGES[stageIdx];
    const isBoss = phase === "boss";
    const isBossKO = isBoss && bossRound === 1;

    if (isCorrect) {
      locked = true;
      const usedSuper = superArmed;
      superArmed = false;

      const ajudado = currentAttemptMissed || hintHelped || usedSuper;
      anotaResposta(chaveEncontro(), ajudado ? "ajuda" : "inicial");
      querRetomada = ajudado && !P.respostas[`${P.trilha}:${stageIdx}:${chaveEncontro()}`].dominio;
      combo++;
      if (!usedSuper) superCharge = Math.min(100, superCharge + 50);

      const basePts = isBossKO ? 250 : (isBoss ? 180 : 100);
      const bonus = (combo >= 2 ? 25 * combo : 0) + (usedSuper ? 150 : 0);
      const gained = basePts + bonus;
      score += gained;
      ganhaXp(chaveEncontro(), isBossKO ? 120 : (isBoss ? 80 : 50));
      SAVE.salva();
      updateHud();

      if (usedSuper) {
        SFX.superBeam();
        triggerSuperFlash();
        triggerShake(true);
        setHeroPose("super", 0.95);
        spawnSuperBeam(st.color);
        const edge = enemyEdge();
        spawnHitSpark(edge.x, edge.y, "#fde047", 1.1);
        spawnBurst(edge.x, edge.y, st.color, 30);
      } else {
        SFX.hadouken();
        setHeroPose("hadouken", 0.62);
        spawnProjectile("hero", st.color, true);
      }

      if (isBoss && bossRound === 0) {
        // Boss survives at 1/2 HP — visibly hurt, stays on screen!
        enemyState = "hurt";
        enemyStateTimer = 0.7;
        enemyHpFill.style.width = "50%";
        enemyHpText.textContent = "1/2";
        showBanner(usedSuper ? st.superName : "GOLPE CRÍTICO!", "super");
        spawnFloater(`-${1} HP · +${gained}`, 0.74, 0.34, "#fde047");

        feedbackBox.className = "feedback-box visible ok";
        feedbackTitle.textContent = `💥 1º golpe acertado! Falta 1 golpe para o K.O.! (+${gained} pts)`;
        feedbackText.innerHTML = enc.explanation;
        nextBtn.textContent = querRetomada ? "Continuar" : "🔥 Continuar a luta";
      } else {
        // Último golpe do encontro. Se ainda vem a pergunta de reforço, ela é que derruba.
        if (querRetomada) {
          porUmFio = true;
          enemyState = "hurt";
          enemyStateTimer = 0.7;
          enemyHpFill.style.width = "12%";
          enemyHpTrail.style.width = "12%";
          enemyHpText.textContent = "Quase!";
          showBanner(usedSuper ? st.superName : isBossKO ? "QUASE K.O.!" : st.moveName, usedSuper ? "super" : "");
        } else {
          derrubaInimigo(isBossKO ? (usedSuper ? "SUPER COMBO K.O.!" : "K.O.!") : st.moveName);
        }
        spawnFloater(usedSuper ? `ULTRA +${gained}` : `+${gained}`, 0.74, 0.34, usedSuper ? "#67e8f9" : "#fde047");

        feedbackBox.className = "feedback-box visible ok";
        feedbackTitle.textContent = querRetomada
          ? `💥 Acertou! Balançou, mas segue de pé. (+${gained} pts)`
          : isBossKO
            ? `🏆 K.O.! Chefe derrotado! (+${gained} pts)`
            : `✅ ${st.moveName} (+${gained} pts)`;
        feedbackText.innerHTML = enc.explanation;
        nextBtn.textContent = querRetomada ? "🔥 Derrubar de vez" : isBossKO ? "🏆 Concluir tema" : "Voltar ao jogo";
      }
    } else {
      currentAttemptMissed = true;
      combo = 0;
      const seguro = seguraDano();
      if (!seguro) hearts = Math.max(0, hearts - 1);
      updateHud();
      SFX.miss();
      triggerShake(false);

      enemyState = "attack";
      enemyStateTimer = 0.55;
      setHeroPose("hurt", 0.5);
      spawnProjectile("enemy", "#bae6fd", false);
      spawnFloater(seguro || "-1 ❤️", seguro ? 0.36 : 0.22, 0.34, seguro ? "#fbcfe8" : "#f87171");
      if (seguro) renderPoderes("batalha");
      showBanner("CONTRA-ATAQUE!", "");
      counterLock = true;
      optionsList.classList.add("waiting");
      later(() => { counterLock = false; optionsList.classList.remove("waiting"); }, 700);

      if (hearts <= 0) {
        locked = true;
        later(() => {
          retryModal.classList.add("open");
          retryModal.setAttribute("aria-hidden", "false");
        }, 480);
        return;
      }

      if (enc.type === "sequence") {
        locked = true;
        feedbackBox.className = "feedback-box visible err";
        feedbackTitle.textContent = "❌ A ordem ainda não é essa. Tente de novo!";
        feedbackText.textContent = pista;
        nextBtn.textContent = "🔄 Reorganizar etapas";
      } else {
        feedbackBox.className = "feedback-box visible err";
        feedbackTitle.textContent = "❌ Quase! Escolha outra alternativa.";
        feedbackText.textContent = pista;
        nextBtn.textContent = "👍 Continuar tentando";
      }
    }
    scrollQuestTo(feedbackBox, true);
  }

  nextBtn.addEventListener("click", () => {
    SFX.tap();
    const enc = getCurrentChallenge();
    if (!locked) {
      feedbackBox.classList.remove("visible");
      scrollQuestTo(questText);
      return;
    }

    if (enc.type === "sequence" && feedbackBox.classList.contains("err")) {
      locked = false;
      seqSelected = seqFirstLocked ? [seqSelected[0]] : [];
      feedbackBox.classList.remove("visible");
      renderSequenceUI();
      updateHud();
      return;
    }

    if (querRetomada) { querRetomada = false; openRetomada(prossegue); return; }
    prossegue();
  });
  function prossegue() {
    if (phase !== "boss") avancaMundo();
    else if (bossRound === 0) openAcaoChefe();
    else worldDone();
  }

  /* Depois de um acerto com ajuda: a mesma habilidade com outro valor.
   * Acertar de primeira registra domínio. Não custa coração e dá para pular.
   * No fim do encontro é ela que derruba: respondida ou pulada, o inimigo cai. */
  function openRetomada(depois) {
    const final = porUmFio;
    const chave = chaveEncontro(), { retomada } = reforcoAtual(), enc = getCurrentChallenge();
    pokeMenu.style.display = "none"; questionPanel.style.display = "none"; hintBox.style.display = "none"; chefeAviso.style.display = "none";
    acaoChefe.style.display = "";
    questCard.scrollTop = 0;
    let vai = false;
    const segue = (rotulo, classe) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn " + classe; b.textContent = rotulo;
      b.addEventListener("click", () => { if (vai) return; vai = true; SFX.tap(); acaoChefe.style.display = "none"; depois(); });
      return b;
    };
    const pula = !final ? segue("Seguir sem responder", "btn-ghost eq-pula") : document.createElement("button");
    if (final) {
      pula.type = "button"; pula.className = "btn btn-ghost eq-pula"; pula.textContent = "Seguir sem responder";
      pula.addEventListener("click", () => {
        if (vai) return;
        vai = true;
        SFX.tap();
        acaoChefe.innerHTML = `<p class="mini-q ret-fim">${phase === "boss" ? "🏆 K.O.! Chefe derrotado!" : "✅ Soldado derrotado!"}</p>`;
        nocaute();
        // Tempo de ver a queda; quem abriu o mapa nesse meio-tempo fica no mapa
        later(() => { if (!playScreen.classList.contains("active")) return; acaoChefe.style.display = "none"; depois(); }, 1500);
      });
    }
    EQ.perguntaCurta(acaoChefe, retomada, (r) => {
      if (r === "erro") { SFX.bump(); return; }
      SFX.coin();
      if (r === "primeira") {
        anotaResposta(chave, "dominio");
        ganhaXp("retomada:" + chave, 20); gainCharge(20); score += 40;
        spawnFloater("Domínio!", 0.3, 0.34, "#86efac");
      }
      SAVE.salva(); updateHud();
      pula.remove();
      if (final) nocaute();
      const b = segue(phase !== "boss" ? "Voltar ao jogo" : final ? "🏆 Concluir tema" : "Continuar", "btn-primary eq-segue");
      acaoChefe.appendChild(b);
      scrollQuestTo(b);
    });
    const topo = document.createElement("div");
    topo.className = "ret-topo";
    topo.innerHTML = `<strong>${final ? "🔥 Para derrubar: mesma ideia, outro valor" : "🔁 Mesma ideia, outro valor"}</strong>${P.trilha === "2" ? `<small>A questão era: ${enc.question}</small>` : ""}`;
    acaoChefe.prepend(topo);
    acaoChefe.appendChild(pula);
  }

  /* A ação que o(a) professor(a) anunciou no turno anterior */
  function openAcaoChefe() {
    const segundo = () => {
      att.acaoFeita = true; bossRound = 1;
      salvaTentativa();
      showScreen(playScreen);
      loadEncounter();
    };
    const k = tecnicaDoChefe();
    if (att.acaoFeita || k.acao === "fase") { segundo(); return; }
    if (k.acao === "perturba" || k.acao === "semprevisao") {
      openEstacao(k.acao === "perturba" ? 1 : 0, { semPrevisao: k.acao === "semprevisao", rotuloVolta: "🗺️ Temas", fim: segundo, volta: () => { salvaTentativa(); renderHub(); showScreen(hubScreen); } });
      return;
    }
    const id = STAGES[stageIdx].id, lig = PROF.LIGACAO[id];
    const perguntas = k.acao === "medida" ? [PROF.MEDIDA[id]] : k.acao === "sentido" ? [PROF.SENTIDO[id]] : [
      { q: `<strong>${lig.v}</strong>: em que unidade?`, ops: lig.un, porque: "" },
      { q: `<strong>${lig.v}</strong>: com que instrumento?`, ops: lig.ins, porque: "Variável, unidade e instrumento ligados." }
    ];
    clearBattleFx();
    pokeMenu.style.display = "none"; questionPanel.style.display = "none"; hintBox.style.display = "none";
    chefeAviso.innerHTML = `<img src="${avatarSrc(att.professor)}" alt="Professor(a) convidado(a)"><p>${k.icone} ${k.nome}!</p>`;
    enemyBadge.textContent = `${k.icone} Ação do(a) professor(a)`;
    acaoChefe.style.display = "";
    enemyState = "attack"; enemyStateTimer = 0.6;
    showBanner(k.nome, "super");
    questCard.scrollTop = 0;
    const faz = (i) => EQ.perguntaCurta(acaoChefe, { ...perguntas[i], ops: perguntas[i].ops.map((o) => (o.ok || o.pista ? o : { ...o, pista: "Não combina com essa variável. Tente outra." })) }, (r) => {
      if (r === "erro") {
        SFX.miss();
        const seguro = seguraDano();
        if (!seguro && hearts > 1) hearts--; // a ação do chefe nunca encerra a batalha
        spawnFloater(seguro || "-1 ❤️", 0.24, 0.34, "#f87171");
        updateHud();
        return;
      }
      SFX.coin(); gainCharge(i === perguntas.length - 1 ? 20 : 0); score += 40; updateHud();
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn btn-primary eq-segue";
      b.textContent = i < perguntas.length - 1 ? "Continuar" : "🔥 Último golpe";
      b.addEventListener("click", () => { SFX.tap(); if (i < perguntas.length - 1) faz(i + 1); else segundo(); });
      acaoChefe.appendChild(b);
      scrollQuestTo(b);
    });
    faz(0);
  }

  let ultimaVitoria = null;
  function worldDone() {
    if (!att) return; // segundo toque no mesmo botão
    // Em Operações I a estrela vem do equipamento; as perguntas são treino
    const m = mundo(stageIdx), vale = valeEstrela(stageIdx, modoMissao);
    const dados = fase.dados.filter(Boolean).length, tempo = Math.round(fase.t);
    const r = m.recorde, melhor = score > r.pontos;
    m.recorde = { pontos: Math.max(r.pontos, score), dados: Math.max(r.dados, dados), tempo: att.atalho ? r.tempo : r.tempo ? Math.min(r.tempo, tempo) : tempo };
    const nova = vale && !m.estrela;
    if (vale) m.estrela = true;
    const novoAliado = vale && att.professor !== selectedAvatarId && !P.aliados.includes(att.professor) ? att.professor : null;
    if (novoAliado) { P.aliados.push(novoAliado); P.aliado = novoAliado; }
    ultimaVitoria = { nova, vale, novoAliado, melhor, dados, xp: att.xp };
    m.tentativa = null;
    const primeira = nova && !P.mensagem;
    if (primeira) {
      const c = contaRespostas(stageIdx), partes = [];
      if (modoMissao) partes.push("três metas do decantador");
      else if (c.total) partes.push(`${c.inicial} de ${plural(c.total, "questão", "questões")} de primeira`);
      if (dados) partes.push(plural(dados, "dado de laboratório", "dados de laboratório"));
      P.mensagem = { avatar: selectedAvatarId, feito: `⭐ Sua primeira estrela: ${STAGES[stageIdx].worldName}${partes.length ? `, com ${partes.join(" e ")}` : ""}.` };
    }
    SAVE.salva();
    att = null;
    if (nova && estrelas() >= STAGES.length) showVictory(); else openWorldClear();
    if (primeira) openMensagem(); // por cima do resultado
  }

  function openWorldClear() {
    SFX.victory();
    const st = STAGES[stageIdx];
    wcTitle.textContent = `${st.icon} Tema concluído: ${st.shortName}`;
    wcSub.textContent = modoMissao
      ? "O decantador voltou a funcionar: três metas atingidas e a ideia levada para uma nova vazão." + (ultimaVitoria.vale ? "" : " Nesta trilha, a estrela vem da batalha de perguntas.")
      : ultimaVitoria.vale
        ? `Você derrotou todos os desafios e deu K.O. em ${st.boss.name}!`
        : "Treino concluído! Nesta trilha, a estrela deste mundo vem da missão do decantador.";
    wcXp.textContent = `+${ultimaVitoria.xp}`;
    const al = ultimaVitoria.novoAliado, k = al && TEC[PROF.PROFESSORES[al].tecnica];
    wcAliado.innerHTML = (al ? `<div class="bf-linha"><img src="${avatarSrc(al)}" alt=""><div><strong>Novo(a) aliado(a): ${k.icone} ${k.nome}</strong><small>${k.efeito}</small></div></div>` : "")
      + `<p class="bf-recorde">📈 ${ultimaVitoria.dados}/3 dados do percurso${ultimaVitoria.melhor ? " · 🏅 novo recorde" : ""}</p>`
      + (modoMissao ? "" : `<p class="bf-recorde">${resumoRespostas(contaRespostas(stageIdx))}</p>`);
    wcScore.textContent = score;
    wcDone.textContent = `${estrelas()}/${STAGES.length}`;
    wcCopyToast.textContent = "";
    worldClearModal.classList.add("open");
    worldClearModal.setAttribute("aria-hidden", "false");
  }

  wcHubBtn.addEventListener("click", () => {
    worldClearModal.classList.remove("open");
    worldClearModal.setAttribute("aria-hidden", "true");
    renderHub();
    showScreen(hubScreen);
  });
  wcReplayBtn.addEventListener("click", () => {
    worldClearModal.classList.remove("open");
    worldClearModal.setAttribute("aria-hidden", "true");
    enterWorld(stageIdx, modoMissao, true);
  });

  refillBtn.addEventListener("click", () => {
    SFX.superCharge();
    hearts = MAX_HEARTS;
    superCharge = Math.max(superCharge, 50);
    retryModal.classList.remove("open");
    retryModal.setAttribute("aria-hidden", "true");
    loadEncounter();
    currentAttemptMissed = true; // recarregar não transforma a próxima resposta em acerto inicial
    pokeMenu.style.display = "none";
    questionPanel.style.display = "block";
  });
  retryMapBtn.addEventListener("click", () => {
    retryModal.classList.remove("open");
    retryModal.setAttribute("aria-hidden", "true");
    hearts = MAX_HEARTS;
    salvaTentativa();
    renderHub();
    showScreen(hubScreen);
  });

  /* -------------------------------------------------------------
   * 8. Victory & WhatsApp Share
   * ------------------------------------------------------------- */
  function showVictory() {
    SFX.victory();
    const cont = contaRespostas();
    const acc = cont.total ? Math.round((cont.inicial / cont.total) * 100) : 100;
    let rank = "Grão-Mestre da Engenharia Química";
    if (acc < 60) rank = "Sobrevivente da Prova Final";
    else if (acc < 80) rank = "Especialista de Laboratório";
    else if (acc < 95) rank = "Professor(a) Padrão Ouro";

    victoryAvatarImg.src = avatarSrc(selectedAvatarId);
    victoryArvore.innerHTML = arvore();
    victoryRank.textContent = `🏅 ${rank}`;
    const totalPontos = P.trilhas[P.trilha].mundos.reduce((a, m) => a + m.recorde.pontos, 0);
    statScore.textContent = totalPontos;
    statAcc.textContent = `${acc}%`;
    statStages.textContent = `${estrelas()}/${STAGES.length}`;
    const tr = TRILHAS[P.trilha], n = STAGES.length;
    victoryBadge.textContent = `🏆 ${n} temas da trilha ${tr.nome}!`;
    victoryMsg.innerHTML = `Você completou os ${n} temas e venceu ${plural(n, "chefe", "chefes")}, com ${plural(cont.total, "questão respondida", "questões respondidas")}${P.trilha === "1" ? " e a missão do decantador" : ""}: de ${tr.de} ${tr.ate}!`;
    victoryConta.textContent = resumoRespostas(cont);
    copyToast.textContent = "";
    showScreen(victoryScreen);
    spawnVictoryFireworks();
  }

  async function copyShareText(toastEl) {
    const cleanUrl = window.location.origin + window.location.pathname;
    const cont = contaRespostas();
    const acc = cont.total ? Math.round((cont.inicial / cont.total) * 100) : 100;
    const msg = [
      `🎄⚗️ Completei ${estrelas()}/${STAGES.length} temas da trilha ${TRILHAS[P.trilha].nome} na *Missão Natal Químico*!`,
      `⭐ Pontuação: ${P.trilhas[P.trilha].mundos.reduce((a, m) => a + m.recorde.pontos, 0)} pts | Nível ${getLevel()}`,
      `🎯 Precisão de 1ª tentativa: ${acc}%`,
      "",
      "Quero ver a equipe toda dando K.O. nos Chefes de Química e Eng. Química! 😄",
      cleanUrl
    ].join("\n");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg);
      } else {
        const ta = document.createElement("textarea");
        ta.value = msg;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toastEl.textContent = "✅ Resultado copiado! Cole no WhatsApp!";
      SFX.tap();
    } catch {
      toastEl.textContent = "Não foi possível copiar automaticamente.";
    }
  }
  shareWhatsappBtn.addEventListener("click", () => copyShareText(copyToast));
  wcShareBtn.addEventListener("click", () => copyShareText(wcCopyToast));

  /* -------------------------------------------------------------
   * 9. Ambient Winter Background Canvas (#bgCanvas)
   * ------------------------------------------------------------- */
  const bgCanvas = document.getElementById("bgCanvas");
  const bgCtx = bgCanvas.getContext("2d");
  let bgW = 0, bgH = 0, bgDpr = 1;
  const bgStars = [];
  const bgSnow = [];
  const bgFireworks = [];

  function resizeBg() {
    bgDpr = Math.min(window.devicePixelRatio || 1, 2);
    bgW = window.innerWidth;
    bgH = window.innerHeight;
    bgCanvas.width = Math.floor(bgW * bgDpr);
    bgCanvas.height = Math.floor(bgH * bgDpr);
    bgCanvas.style.width = bgW + "px";
    bgCanvas.style.height = bgH + "px";
  }
  for (let i = 0; i < 80; i++) {
    bgStars.push({ x: Math.random(), y: Math.random() * 0.72, r: 0.6 + Math.random() * 1.5, p: Math.random() * Math.PI * 2, s: 0.8 + Math.random() * 1.6 });
  }
  resizeBg();
  for (let i = 0; i < 55; i++) {
    bgSnow.push({ x: Math.random() * bgW, y: Math.random() * bgH, r: 1 + Math.random() * 2.2, vy: 16 + Math.random() * 26, vx: (Math.random() - 0.5) * 12, d: Math.random() * Math.PI * 2, a: 0.3 + Math.random() * 0.5 });
  }
  window.addEventListener("resize", resizeBg);

  function spawnVictoryFireworks() {
    for (let k = 0; k < 4; k++) {
      window.setTimeout(() => {
        const cx = bgW * (0.2 + Math.random() * 0.6);
        const cy = bgH * (0.14 + Math.random() * 0.32);
        const c = ["#fde047", "#67e8f9", "#86efac", "#f9a8d4"][k % 4];
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * Math.PI * 2;
          const spd = 60 + Math.random() * 100;
          bgFireworks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color: c, life: 0, max: 1.2 + Math.random() * 0.4 });
        }
      }, k * 360);
    }
  }

  /* -------------------------------------------------------------
   * 10. 2D Street Fighter Battle Arena Renderer (#battleCanvas)
   * ------------------------------------------------------------- */
  const bCanvas = document.getElementById("battleCanvas");
  const bCtx = bCanvas.getContext("2d");
  let aW = 360, aH = 196, aDpr = 1;

  function resizeArena() {
    const w = arenaWrap.clientWidth, h = arenaWrap.clientHeight;
    if (w === 0 || h === 0) return; // tela oculta: não mexe no canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === aW && h === aH && dpr === aDpr && bCanvas.width === Math.floor(w * dpr)) return;
    aW = w; aH = h; aDpr = dpr;
    bCanvas.width = Math.floor(aW * aDpr);
    bCanvas.height = Math.floor(aH * aDpr);
  }
  // Acompanha largura e altura (girar o aparelho, barra do navegador, fonte ampliada).
  if (window.ResizeObserver) new ResizeObserver(resizeArena).observe(arenaWrap);
  window.addEventListener("resize", resizeArena);

  /* Geometria única dos lutadores: desenho, feixe e faíscas usam os mesmos números.
   * Os 30 px de baixo são a faixa do aviso, então ninguém pisa nela. */
  const BANNER_STRIP = 30;
  const HUD_STRIP = 50;
  const KO_FALL = 0.55;
  function fighterScale() {
    return Math.max(0.62, Math.min(1.25, (aH - BANNER_STRIP - HUD_STRIP) / 100));
  }
  function floorY() { return aH - BANNER_STRIP; }
  function heroHand() {
    const k = fighterScale();
    return { x: aW * 0.175 + 38 * k, y: floorY() - 36 * k };
  }
  function enemyGeo() {
    const isBoss = phase === "boss";
    const k = fighterScale();
    const face = isBoss && att ? portrait(att.professor) : null;
    // Com rosto, a figura do chefe é alta e estreita: pode crescer mais na largura
    const r = face ? Math.min(aW * 0.115, 28.5 * k) : Math.min(aW * 0.085, (isBoss ? 30 : 25) * k);
    return { x: aW * 0.79, y: floorY() - r * 1.12, r, face, isBoss };
  }
  function enemyEdge() {
    const g = enemyGeo();
    return { x: g.x - g.r * 1.12, y: g.y + g.r * 0.1 };
  }

  function spawnProjectile(from, color, isWave = true) {
    const isHero = from === "hero";
    const edge = enemyEdge();
    projectiles.push({
      x: isHero ? heroHand().x : edge.x,
      y: edge.y,
      targetX: isHero ? edge.x : heroHand().x - 14,
      color,
      isWave,
      progress: 0
    });
  }
  function spawnSuperBeam(color) {
    // O feixe opaco termina na borda do corpo: nunca passa pelo rosto do alvo.
    superBeams.push({ startX: heroHand().x, endX: enemyEdge().x, y: enemyEdge().y, color, life: 0, max: 0.78 });
  }
  function spawnHitSpark(x, y, color, scale = 1) {
    hitSparks.push({ x, y, color, scale, life: 0, max: 0.34 });
  }
  function spawnBurst(x, y, color, count = 22) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20, r: 2 + Math.random() * 3.2, color, life: 0, max: 0.48 + Math.random() * 0.42 });
    }
  }
  function spawnFloater(text, nx, ny, color) {
    floaters.push({ text, nx, ny, color, life: 0, max: 1.05 });
  }

  function drawDiagram(c, kind, t, color) {
    const cx = aW * 0.50;
    const cy = aH * 0.48;
    const s = Math.min(aW * 0.12, aH * 0.22);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.globalAlpha = 0.22;
    c.lineWidth = 2;

    if (kind === "organic") {
      c.rotate(Math.sin(t * 0.8) * 0.12);
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) c.moveTo(Math.cos(a) * s, Math.sin(a) * s);
        else c.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      }
      c.closePath(); c.stroke();
      c.beginPath(); c.arc(0, 0, s * 0.56, 0, Math.PI * 2); c.stroke();
    } else if (kind === "colligative") {
      for (let i = 0; i < 6; i++) {
        c.save(); c.rotate((i / 6) * Math.PI * 2 + t * 0.2);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.stroke();
        c.restore();
      }
    } else if (kind === "rankine") {
      c.strokeRect(-s * 1.4, -s * 0.8, s * 2.8, s * 1.6);
    } else if (kind === "op1") {
      c.strokeRect(-s * 0.7, -s * 0.85, s * 1.4, s * 1.7);
      for (let i = 0; i < 5; i++) {
        const py = -s * 0.7 + (((t * (i % 2 ? 0.25 : 0.55) + i * 0.3) % 1) * s * 1.4);
        c.beginPath(); c.arc(-s * 0.4 + i * s * 0.2, py, i % 2 ? 2.5 : 4, 0, Math.PI * 2); c.fill();
      }
    } else if (kind === "op2") {
      c.strokeStyle = "#f87171"; c.beginPath(); c.moveTo(-s * 1.6, -s * 0.3); c.lineTo(s * 1.6, -s * 0.3); c.stroke();
      c.strokeStyle = "#38bdf8"; c.beginPath(); c.moveTo(-s * 1.6, s * 0.3); c.lineTo(s * 1.6, s * 0.3); c.stroke();
    } else if (kind === "op3") {
      c.strokeRect(-s, -s, s * 2, s * 2);
      c.beginPath(); c.moveTo(-s, s); c.lineTo(s, -s); c.stroke();
      c.beginPath(); c.moveTo(-s, s); c.quadraticCurveTo(-s * 0.2, -s * 0.85, s, -s); c.stroke();
    } else if (kind === "reactors") {
      c.beginPath(); c.arc(-s * 0.55, 0, s * 0.45, 0, Math.PI * 2); c.stroke();
      c.strokeRect(s * 0.08, -s * 0.26, s, s * 0.52);
    } else if (kind === "numeric") {
      c.beginPath(); c.moveTo(-s * 1.8, 0); c.lineTo(s * 1.8, 0); c.stroke();
      for (let i = 0; i < 5; i++) {
        const px = -s * 1.8 + (i / 4) * s * 3.6;
        const h = Math.sin(t * 2.4 - i * 0.85) * s * 0.45;
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, -h); c.stroke();
        c.beginPath(); c.arc(px, -h, 4, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }

  function drawHero(c, t) {
    const k = fighterScale();
    const bob = heroPose === "idle" ? Math.sin(t * 6.8) * 2 : 0;
    const lean = { hadouken: 11, super: 9, hurt: -9 }[heroPose] || 0;
    const shake = heroPose === "hurt" ? Math.sin(t * 50) * 3 : 0;
    const isSuperVisual = heroPose === "super" || superArmed;

    c.save();
    c.translate(aW * 0.175 + (lean + shake) * k, floorY() + bob);
    c.scale(k, k);

    if (isSuperVisual) {
      const grad = c.createRadialGradient(0, -48, 6, 0, -48, 58);
      grad.addColorStop(0, "rgba(253, 224, 71, 0.48)");
      grad.addColorStop(0.55, "rgba(103, 232, 249, 0.24)");
      grad.addColorStop(1, "rgba(103, 232, 249, 0)");
      c.fillStyle = grad;
      c.beginPath(); c.ellipse(0, -48, 48, 60, 0, 0, Math.PI * 2); c.fill();
    }

    // Cachecol ao vento, preso no pescoço
    c.strokeStyle = "#ef4444";
    c.lineWidth = 4;
    c.lineCap = "round";
    const wv = Math.sin(t * 9) * 4;
    c.beginPath(); c.moveTo(-6, -46); c.quadraticCurveTo(-24, -52 + wv, -37, -43 - wv); c.stroke();

    // Pernas em guarda
    c.strokeStyle = "#1e293b";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-6, -22); c.lineTo(-14, -3);
    c.moveTo( 6, -22); c.lineTo( 16, -3);
    c.stroke();

    // Jaleco de luta
    c.fillStyle = "#f8fafc";
    c.strokeStyle = "#334155";
    c.lineWidth = 2;
    if (c.roundRect) { c.beginPath(); c.roundRect(-14, -50, 28, 30, 7); c.fill(); c.stroke(); }
    else { c.fillRect(-14, -50, 28, 30); c.strokeRect(-14, -50, 28, 30); }
    c.fillStyle = "#dc2626"; c.fillRect(-14, -30, 28, 6);
    c.fillStyle = "#ffd86b"; c.fillRect(-4, -31, 8, 8);

    // Braços e luvas
    c.strokeStyle = "#f8fafc"; c.lineWidth = 6.5;
    if (heroPose === "hadouken" || heroPose === "super") {
      c.beginPath(); c.moveTo(8, -40); c.lineTo(28, -36); c.stroke();
      c.fillStyle = "#dc2626"; c.beginPath(); c.arc(31, -36, 6.5, 0, Math.PI * 2); c.fill();
    } else {
      const p = Math.sin(t * 7.2) * 2.5;
      c.beginPath(); c.moveTo(10, -40); c.lineTo(21, -42 - p); c.stroke();
      c.fillStyle = "#dc2626"; c.beginPath(); c.arc(23, -43 - p, 6, 0, Math.PI * 2); c.fill();
    }

    // Cabeça: mesma transformação do corpo
    const img = portrait(selectedAvatarId);
    if (img) {
      const gira = { hadouken: 0.1, super: 0.08, hurt: -0.2 }[heroPose] || Math.sin(t * 3.4) * 0.025;
      ROSTOS.cabeca(c, img, 0, -44, 58, { gira, cor: heroPose === "hurt" ? "#ef4444" : null, forca: 0.28 });
    }
    else {
      c.fillStyle = "#fcd9b6"; c.strokeStyle = "#ffd86b"; c.lineWidth = 2.5;
      c.beginPath(); c.arc(0, -70, 21, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "#0f172a";
      c.beginPath(); c.arc(-6, -72, 2.6, 0, Math.PI * 2); c.arc(8, -72, 2.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#dc2626"; c.beginPath(); c.arc(0, -76, 21, Math.PI, 0); c.fill();
    }
    c.restore();
  }

  function drawEnemy(c, st, t) {
    const g = enemyGeo();
    const { r, face, isBoss } = g;
    const enc = isBoss ? st.boss : getCurrentChallenge();
    const down = enemyState === "dead";
    let ex = g.x, ey = g.y, rot = 0;

    if (down) {
      // Cai, deita e fica no chão até o jogador tocar no botão de avanço.
      const k = 1 - enemyStateTimer / KO_FALL;
      const e = k * k * (3 - 2 * k);
      rot = e * 1.42;
      ex -= e * r * (face ? 0.9 : 0.2);
      ey += e * r * (face ? 0.4 : 0.16) - Math.sin(k * Math.PI) * r * 0.5;
    } else if (enemyState === "hurt") {
      ex += Math.sin(t * 45) * 6;
      rot = 0.12;
    } else if (enemyState === "attack") {
      ex -= 20;
      rot = -0.12;
    } else {
      ey += Math.sin(t * 5.6) * (isBoss ? 3 : 2.5);
      if (porUmFio) rot = 0.1 + Math.sin(t * 3.2) * 0.08; // cambaleia, mas de pé
    }

    c.save();
    c.translate(ex, ey);
    c.rotate(rot);

    if (isBoss && !down) {
      const aura = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.0);
      aura.addColorStop(0, "rgba(255, 216, 107, 0.48)");
      aura.addColorStop(1, "rgba(255, 216, 107, 0)");
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, 0, r * 2.0, 0, Math.PI * 2); c.fill();
    }

    if (face) {
      // Chefe com o rosto do(a) professor(a): corpo inteiro, pescoço em -0,43 r
      c.save();
      c.translate(0, r * 1.12);
      ROSTOS.corpoChefe(c, r * 1.55, { cor: enemyState === "hurt" ? "#ffffff" : enc.bodyColor, faixa: enc.accent, t, golpe: enemyState === "attack", caido: down });
      c.restore();
      const gira = down ? 0.12 : { hurt: 0.16, attack: -0.12 }[enemyState] || Math.sin(t * 2.8) * 0.03;
      c.save();
      c.translate(0, -r * 0.38);
      c.rotate(gira);
      ROSTOS.cabeca(c, face, 0, 0, r * 1.75, { cor: down ? "#1e293b" : enemyState === "hurt" ? "#ffffff" : null, forca: down ? 0.3 : 0.5 });
      drawCrown(c, 0, -r * 1.62, r * 0.42);
      c.restore();
    } else {
      // Corpo redondo dos ajudantes (e do chefe, se o rosto não carregar)
      c.fillStyle = enemyState === "hurt" ? "#ffffff" : enc.bodyColor;
      c.strokeStyle = isBoss ? "#ffd86b" : "rgba(255,255,255,0.65)";
      c.lineWidth = isBoss ? 3 : 2;
      c.beginPath(); c.arc(0, r * 0.1, r, 0, Math.PI * 2); c.fill(); c.stroke();

      // Cachecol
      c.fillStyle = enc.accent;
      c.fillRect(-r * 0.72, r * 0.4, r * 1.44, r * 0.25);

      // Luvas
      const gp = down ? r * 0.7 : Math.sin(t * 7) * 2.5;
      c.fillStyle = isBoss ? "#f59e0b" : "#38bdf8";
      c.beginPath(); c.arc(-r * 1.02, r * 0.1 + gp, r * 0.32, 0, Math.PI * 2); c.fill();

      const eyes = [-r * 0.3, r * 0.26];
      if (down) {
        c.strokeStyle = "#0f172a"; c.lineWidth = Math.max(2, r * 0.09); c.lineCap = "round";
        eyes.forEach((x) => {
          const y = -r * 0.08, d = r * 0.13;
          c.beginPath(); c.moveTo(x - d, y - d); c.lineTo(x + d, y + d);
          c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); c.stroke();
        });
      } else {
        eyes.forEach((x) => {
          c.fillStyle = "#0f172a";
          c.beginPath(); c.arc(x, -r * 0.08, r * 0.13, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#fff";
          c.beginPath(); c.arc(x - r * 0.04, -r * 0.12, r * 0.05, 0, Math.PI * 2); c.fill();
        });
      }
      if (isBoss) {
        drawCrown(c, 0, -r * 0.7, r * 0.62);
      } else {
        c.fillStyle = "#dc2626";
        c.beginPath();
        c.moveTo(-r * 0.64, -r * 0.62); c.quadraticCurveTo(0, -r * 1.55, r * 0.76, -r * 0.96);
        c.lineTo(r * 0.64, -r * 0.62); c.closePath(); c.fill();
        c.fillStyle = "#f8fafc";
        c.fillRect(-r * 0.7, -r * 0.72, r * 1.4, r * 0.2);
      }
    }
    c.restore();

    if (porUmFio) {
      c.save();
      c.font = `${Math.round(r * 0.62)}px serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("💦", ex + r * 1.35, ey - r * (face ? 1.25 : 0.75) + Math.sin(t * 5) * 2);
      c.restore();
    }

    // Estrelinhas de tontura sobre quem foi derrotado
    if (down && enemyStateTimer <= 0) {
      c.save();
      c.font = `${Math.round(r * 0.5)}px serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      const sx = ex + r * (face ? 1.3 : 0.4), sy = ey - r * 1.15;
      for (let i = 0; i < 3; i++) {
        const a = t * 2.4 + (i / 3) * Math.PI * 2;
        c.fillText("⭐", sx + Math.cos(a) * r * 0.8, sy + Math.sin(a) * r * 0.22);
      }
      c.restore();
    }
  }

  function drawCrown(c, x, y, w) {
    c.fillStyle = "#ffd86b"; c.strokeStyle = "#b45309"; c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x - w * 0.9, y); c.lineTo(x - w, y - w); c.lineTo(x - w * 0.36, y - w * 0.5);
    c.lineTo(x, y - w * 1.2); c.lineTo(x + w * 0.36, y - w * 0.5); c.lineTo(x + w, y - w);
    c.lineTo(x + w * 0.9, y); c.closePath(); c.fill(); c.stroke();
  }

  let lastFrame = performance.now();
  let tAccum = 0;

  function tick(ts) {
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    tAccum += dt;

    // Background Canvas
    bgCtx.save();
    bgCtx.scale(bgDpr, bgDpr);
    const sky = bgCtx.createLinearGradient(0, 0, 0, bgH);
    sky.addColorStop(0, "#050b1a"); sky.addColorStop(0.55, "#0c1d3d"); sky.addColorStop(1, "#12264a");
    bgCtx.fillStyle = sky; bgCtx.fillRect(0, 0, bgW, bgH);
    for (const s of bgStars) {
      bgCtx.fillStyle = `rgba(255,250,232,${(0.35 + 0.55 * Math.sin(tAccum * s.s + s.p)).toFixed(3)})`;
      bgCtx.beginPath(); bgCtx.arc(s.x * bgW, s.y * bgH, s.r, 0, Math.PI * 2); bgCtx.fill();
    }
    for (const f of bgSnow) {
      f.d += dt * 1.1; f.x += (f.vx + Math.sin(f.d) * 10) * dt; f.y += f.vy * dt;
      if (f.y > bgH + 8) { f.y = -8; f.x = Math.random() * bgW; }
      bgCtx.fillStyle = `rgba(255,255,255,${f.a.toFixed(3)})`;
      bgCtx.beginPath(); bgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2); bgCtx.fill();
    }
    for (let i = bgFireworks.length - 1; i >= 0; i--) {
      const p = bgFireworks[i];
      p.life += dt; p.vx *= 0.98; p.vy = p.vy * 0.98 + 65 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      bgCtx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      bgCtx.fillStyle = p.color; bgCtx.beginPath(); bgCtx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); bgCtx.fill();
      bgCtx.globalAlpha = 1;
      if (p.life >= p.max) bgFireworks.splice(i, 1);
    }
    bgCtx.restore();

    // Fase de plataforma
    if (marioScreen.classList.contains("active")) {
      updateAndDrawMario(dt, tAccum);
    }

    // Street Fighter Battle Arena Loop
    if (playScreen.classList.contains("active") && att) {

      if (heroPoseTimer > 0) {
        heroPoseTimer = Math.max(0, heroPoseTimer - dt);
        if (heroPoseTimer <= 0 && !superArmed) heroPose = "idle";
      }
      if (enemyStateTimer > 0) {
        enemyStateTimer = Math.max(0, enemyStateTimer - dt);
        if (enemyStateTimer <= 0 && (enemyState === "attack" || enemyState === "hurt")) enemyState = "idle";
      }

      const st = STAGES[stageIdx];
      bCtx.save();
      bCtx.scale(aDpr, aDpr);

      const ag = bCtx.createLinearGradient(0, 0, 0, aH);
      ag.addColorStop(0, "#050d20"); ag.addColorStop(0.65, "#10264c"); ag.addColorStop(1, "#1c3866");
      bCtx.fillStyle = ag; bCtx.fillRect(0, 0, aW, aH);

      const aur = bCtx.createRadialGradient(aW * 0.5, aH * 0.34, 10, aW * 0.5, aH * 0.34, aW * 0.58);
      aur.addColorStop(0, st.color + "38"); aur.addColorStop(1, "rgba(0,0,0,0)");
      bCtx.fillStyle = aur; bCtx.fillRect(0, 0, aW, aH);

      bCtx.beginPath();
      bCtx.moveTo(0, aH); bCtx.lineTo(0, floorY() - 5);
      bCtx.quadraticCurveTo(aW * 0.5, floorY() - 12, aW, floorY() - 4);
      bCtx.lineTo(aW, aH); bCtx.closePath();
      bCtx.fillStyle = "#cde0f5"; bCtx.fill();

      drawDiagram(bCtx, st.diagram, tAccum, st.color);
      // Feixe do especial: desenhado antes dos lutadores, fica atrás do alvo
      for (let i = superBeams.length - 1; i >= 0; i--) {
        const bm = superBeams[i];
        bm.life += dt;
        const p = bm.life / bm.max;
        const alpha = p < 0.72 ? 1 : Math.max(0, (1 - p) / 0.28);
        const thick = (24 + Math.sin(tAccum * 42) * 5) * fighterScale();
        bCtx.save();
        bCtx.globalAlpha = alpha;
        const bgBeam = bCtx.createLinearGradient(0, bm.y - thick, 0, bm.y + thick);
        bgBeam.addColorStop(0, "rgba(0,0,0,0)");
        bgBeam.addColorStop(0.28, bm.color);
        bgBeam.addColorStop(0.5, "#ffffff");
        bgBeam.addColorStop(0.72, bm.color);
        bgBeam.addColorStop(1, "rgba(0,0,0,0)");
        bCtx.fillStyle = bgBeam;
        bCtx.fillRect(bm.startX, bm.y - thick, bm.endX - bm.startX, thick * 2);
        bCtx.strokeStyle = "#fde047"; bCtx.lineWidth = 2.4;
        bCtx.beginPath(); bCtx.moveTo(bm.startX, bm.y);
        for (let seg = 1; seg <= 9; seg++) {
          bCtx.lineTo(bm.startX + ((bm.endX - bm.startX) * seg) / 9, bm.y + (Math.random() - 0.5) * thick * 0.85);
        }
        bCtx.stroke(); bCtx.restore();
        // Faíscas na borda do corpo, onde o feixe termina
        if (alpha > 0.5 && Math.random() < 0.5) spawnBurst(bm.endX, bm.y, Math.random() < 0.5 ? "#fde047" : bm.color, 2);
        if (bm.life >= bm.max) superBeams.splice(i, 1);
      }

      drawHero(bCtx, tAccum);
      drawEnemy(bCtx, st, tAccum);

      // Hadouken / Snowball Projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.progress += dt * 3.1;
        const px = pr.x + (pr.targetX - pr.x) * Math.min(1, pr.progress);
        bCtx.save();
        bCtx.translate(px, pr.y);
        if (pr.isWave) {
          const g = bCtx.createRadialGradient(-4, 0, 2, 0, 0, 22);
          g.addColorStop(0, "#fff"); g.addColorStop(0.45, pr.color); g.addColorStop(1, "rgba(0,0,0,0)");
          bCtx.fillStyle = g; bCtx.beginPath(); bCtx.arc(0, 0, 22, 0, Math.PI * 2); bCtx.fill();
          bCtx.strokeStyle = "#fff"; bCtx.lineWidth = 3;
          bCtx.beginPath(); bCtx.arc(-3, 0, 13, -Math.PI * 0.55, Math.PI * 0.55); bCtx.stroke();
        } else {
          bCtx.fillStyle = "#e0f2fe"; bCtx.beginPath(); bCtx.arc(0, 0, 10, 0, Math.PI * 2); bCtx.fill();
        }
        bCtx.restore();
        if (pr.progress >= 1) {
          spawnHitSpark(pr.targetX, pr.y, pr.color, pr.isWave ? 1.1 : 0.8);
          spawnBurst(pr.targetX, pr.y, pr.color, 24);
          if (pr.isWave) triggerShake(false);
          projectiles.splice(i, 1);
        }
      }

      // Cross hit-sparks
      for (let i = hitSparks.length - 1; i >= 0; i--) {
        const hs = hitSparks[i];
        hs.life += dt;
        const p = hs.life / hs.max;
        const r = (12 + p * 32) * hs.scale;
        bCtx.save();
        bCtx.translate(hs.x, hs.y);
        bCtx.globalAlpha = Math.max(0, 1 - p);
        bCtx.strokeStyle = "#fff"; bCtx.lineWidth = 3.5 * (1 - p) + 1;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI + p * 0.4;
          bCtx.beginPath(); bCtx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); bCtx.lineTo(Math.cos(a) * r, Math.sin(a) * r); bCtx.stroke();
        }
        bCtx.restore();
        if (hs.life >= hs.max) hitSparks.splice(i, 1);
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
        bCtx.globalAlpha = Math.max(0, 1 - p.life / p.max);
        bCtx.fillStyle = p.color; bCtx.beginPath(); bCtx.arc(p.x, p.y, p.r * Math.max(0.2, 1 - p.life / p.max), 0, Math.PI * 2); bCtx.fill();
        bCtx.globalAlpha = 1;
        if (p.life >= p.max) particles.splice(i, 1);
      }

      // Floating numbers
      for (let i = floaters.length - 1; i >= 0; i--) {
        const fl = floaters[i];
        fl.life += dt;
        bCtx.save();
        bCtx.globalAlpha = Math.max(0, 1 - fl.life / fl.max);
        bCtx.font = 'italic 900 17px "Nunito", sans-serif';
        bCtx.textAlign = "center";
        bCtx.fillStyle = "#000"; bCtx.fillText(fl.text, fl.nx * aW + 1.5, fl.ny * aH - fl.life * 40 + 1.5);
        bCtx.fillStyle = fl.color; bCtx.fillText(fl.text, fl.nx * aW, fl.ny * aH - fl.life * 40);
        bCtx.restore();
        if (fl.life >= fl.max) floaters.splice(i, 1);
      }

      bCtx.restore();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  // Só para os testes (game.html?teste=1): deixa o robô enxergar o estado, sem mudar nada
  if (params.get("teste") === "1") window.NATAL_ESPIAO = { get fase() { return fase; }, get ativa() { return marioActive; }, get vidas() { return hearts; }, get att() { return att; }, get P() { return P; }, get carga() { return superCharge; }, set carga(v) { superCharge = v; if (playScreen.classList.contains("active")) updateHud(); }, get painel() { return painel; }, get inimigo() { return { estado: enemyState, porUmFio }; }, desafio: () => getCurrentChallenge(),
    // Põe dois bonecos em pose, para olhar os nove de perto
    pose(av, prof, h = "idle", e = "idle") {
      selectedAvatarId = av; att.professor = prof; phase = "boss";
      heroPose = h; heroPoseTimer = 99; enemyState = e; enemyStateTimer = e === "dead" ? 0 : 99;
      return !!(portrait(av) && portrait(prof));
    } };
})();
