(() => {
  "use strict";

  const STAGES = window.NATAL_STAGES || [];
  const AVATAR_ORDER = [1, 4, 2, 6, 9, 5, 8, 3, 7];

  const params = new URLSearchParams(window.location.search);
  const urlAvatar = parseInt(params.get("avatar"), 10);
  let selectedAvatarId = AVATAR_ORDER.includes(urlAvatar) ? urlAvatar : 9;

  /* -------------------------------------------------------------
   * 1. Global Game State (persists across selected topics!)
   * ------------------------------------------------------------- */
  const MAX_HEARTS = 5;
  let stageIdx = 0;
  let phase = "soldier1"; // "soldier1" | "soldier2" | "boss"
  let bossRound = 0;      // 0 (2/2 HP) | 1 (1/2 HP)
  let hearts = MAX_HEARTS;
  let score = 0;
  let xp = 0;
  let combo = 0;
  let superCharge = 50;
  let superArmed = false;
  let hintPotions = 3;
  let totalAnswered = 0;
  let firstTryCorrect = 0;
  let currentAttemptMissed = false;
  let locked = false;

  const completedWorlds = new Set();
  // progress per topic: 0 = before soldier1, 1 = soldier1 defeated, 2 = soldier2 defeated, 3 = boss defeated
  const worldProgress = new Array(STAGES.length).fill(0);

  // Sequence puzzle state
  let seqPoolData = [];
  let seqSelected = [];
  let seqFirstLocked = false;

  // Battle animation state
  let heroPose = "idle";
  let heroPoseTimer = 0;
  let enemyState = "idle";
  let enemyStateTimer = 0;
  let hitSparks = [];
  let projectiles = [];
  let superBeams = [];
  let particles = [];
  let floaters = [];

  // Trava só do contra-ataque: `locked` também controla o botão de avanço.
  let counterLock = false;
  let hintShown = false;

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
  const marioCheckpointText = document.getElementById("marioCheckpointText");
  const skipToBattleBtn = document.getElementById("skipToBattleBtn");
  const marioHeroHead = document.getElementById("marioHeroHead");
  const marioHeroHeadImg = document.getElementById("marioHeroHeadImg");
  const marioEncounterFlash = document.getElementById("marioEncounterFlash");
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
  const wcCopyToast = document.getElementById("wcCopyToast");
  const wcReplayBtn = document.getElementById("wcReplayBtn");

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

  // Retratos desenhados direto no canvas: cabeça e corpo usam a mesma transformação.
  const portraits = new Map();
  function portrait(id) {
    if (!id) return null;
    if (!portraits.has(id)) {
      const img = new Image();
      img.src = avatarSrc(id);
      portraits.set(id, img);
    }
    const img = portraits.get(id);
    // Só vale como retrato se carregou mesmo; senão o rosto padrão continua na tela.
    return img.complete && img.naturalWidth > 0 ? img : null;
  }
  function drawPortrait(c, img, x, y, r, ring) {
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.closePath();
    c.save(); c.clip();
    c.drawImage(img, (img.naturalWidth - side) / 2, 0, side, side, x - r, y - r, r * 2, r * 2);
    c.restore();
    c.strokeStyle = ring; c.lineWidth = Math.max(2, r * 0.11); c.stroke();
    c.restore();
  }

  function getLevel() { return 1 + Math.floor(xp / 180); }
  function getXpPct() { return Math.round(((xp % 180) / 180) * 100); }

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
    [titleScreen, hubScreen, marioScreen, playScreen, victoryScreen].forEach((s) => s.classList.remove("active"));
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
        SFX.tap();
        avatarPicker.querySelectorAll(".avatar-choice").forEach((el) => el.classList.remove("selected"));
        btn.classList.add("selected");
      });
      avatarPicker.appendChild(btn);
    });
  }
  buildAvatarPicker();

  function renderHub() {
    hubAvatarImg.src = avatarSrc(selectedAvatarId);
    hubLvlText.textContent = `Nv. ${getLevel()}`;
    hubScore.textContent = score;
    hubCleared.textContent = `${completedWorlds.size}/${STAGES.length}`;
    hubXpFill.style.width = `${getXpPct()}%`;

    hubGrid.innerHTML = "";
    STAGES.forEach((st, idx) => {
      const done = completedWorlds.has(idx);
      const prog = worldProgress[idx];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "topic-card" + (done ? " done" : "");
      card.style.setProperty("--tc-color", st.color);
      const statusText = done ? "✅ Concluído" : (prog > 0 ? `Em ${prog}/3` : "▶️ Jogar");
      card.innerHTML = `
        <div class="tc-top">
          <span class="tc-icon">${st.icon}</span>
          <span class="tc-status">${statusText}</span>
        </div>
        <div class="tc-name">${st.topic}</div>
        <div class="tc-world">${st.worldName}</div>
        <div class="tc-arc"><span>🟢→🟡→👑</span><span>4 desafios</span></div>
      `;
      card.addEventListener("click", () => {
        SFX.tap();
        enterWorld(idx, false);
      });
      hubGrid.appendChild(card);
    });
  }

  goHubBtn.addEventListener("click", () => {
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });
  hubBackTitleBtn.addEventListener("click", () => { SFX.tap(); showScreen(titleScreen); });
  victoryHubBtn.addEventListener("click", () => { SFX.tap(); renderHub(); showScreen(hubScreen); });

  /* -------------------------------------------------------------
   * 6. Mario 2D Side-Scrolling Platformer World
   * ------------------------------------------------------------- */
  const marioCanvas = document.getElementById("marioCanvas");
  const mCtx = marioCanvas.getContext("2d");
  let mW = 360, mH = 260, mDpr = 1;
  const WORLD_LEN = 1420;
  let camX = 0;
  let marioActive = false;
  let marioLocked = false;
  const input = { left: false, right: false, jump: false };

  const player = { x: 70, y: 0, vx: 0, vy: 0, onGround: true, facing: 1 };
  let marioPlatforms = [];
  let marioMols = [];
  let marioBlocks = [];
  let marioHazards = [];
  let marioEnemies = [];
  let marioPopups = [];

  function resizeMario() {
    const rect = marioCanvas.parentElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    mDpr = Math.min(window.devicePixelRatio || 1, 2);
    mW = rect.width;
    mH = rect.height;
    marioCanvas.width = Math.floor(mW * mDpr);
    marioCanvas.height = Math.floor(mH * mDpr);
  }
  window.addEventListener("resize", resizeMario);

  function buildMarioWorld(resetEnemies = false) {
    const st = STAGES[stageIdx];
    const groundY = 200; // virtual world coordinate height = 240
    if (resetEnemies) worldProgress[stageIdx] = 0;
    const prog = worldProgress[stageIdx];

    marioPlatforms = [
      { x: 185, y: 148, w: 96, h: 14 },
      { x: 525, y: 144, w: 112, h: 14 },
      { x: 710, y: 114, w: 86, h: 14 },
      { x: 960, y: 146, w: 108, h: 14 }
    ];

    marioMols = [
      { x: 155, y: 170, taken: false },
      { x: 232, y: 122, taken: false },
      { x: 325, y: 170, taken: false },
      { x: 575, y: 118, taken: false },
      { x: 750, y: 88, taken: false },
      { x: 905, y: 168, taken: false },
      { x: 1014, y: 120, taken: false },
      { x: 1110, y: 170, taken: false }
    ];

    marioBlocks = [
      { x: 270, y: 92, w: 30, h: 30, hit: false, reward: "super" },
      { x: 645, y: 92, w: 30, h: 30, hit: false, reward: "heart" }
    ];

    marioHazards = [
      { x: 495, y: groundY - 6, w: 46 },
      { x: 915, y: groundY - 6, w: 46 }
    ];

    marioEnemies = [
      { key: "soldier1", x: 420, y: groundY, defeated: prog > 0, isBoss: false, color: st.soldier1.bodyColor },
      { key: "soldier2", x: 830, y: groundY, defeated: prog > 1, isBoss: false, color: st.soldier2.bodyColor },
      { key: "boss",     x: 1210, y: groundY, defeated: prog > 2, isBoss: true, color: st.boss.bodyColor }
    ];

    // Place player just past last defeated enemy
    const spawnXs = [68, 455, 865, 1240];
    player.x = spawnXs[Math.min(prog, 3)];
    player.y = groundY - 36;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    player.facing = 1;
    camX = Math.max(0, player.x - 100);
    marioPopups = [];
    marioLocked = false;
    marioEncounterFlash.classList.remove("show");

    marioHeroHeadImg.src = avatarSrc(selectedAvatarId);
    marioTopicPill.textContent = `${st.icon} ${st.shortName}`;
    marioScore.textContent = score;
    marioSuper.textContent = `${superCharge}%`;
    marioCheckpointText.textContent = `Inimigos derrotados: ${Math.min(prog, 3)}/3`;
  }

  function enterWorld(idx, resetAll = false) {
    stageIdx = idx;
    if (resetAll || worldProgress[idx] >= 3) {
      worldProgress[idx] = 0;
      completedWorlds.delete(idx);
    }
    hearts = MAX_HEARTS;
    hintPotions = 3;
    buildMarioWorld(false);
    marioActive = true;
    showScreen(marioScreen);
  }

  function launchBattleFromMario(enemyKey) {
    marioActive = false;
    marioLocked = true;
    input.left = false; input.right = false; input.jump = false;
    marioEncounterFlash.classList.add("show");
    SFX.fight();
    window.setTimeout(() => {
      marioEncounterFlash.classList.remove("show");
      phase = enemyKey;
      bossRound = 0;
      showScreen(playScreen);
      loadEncounter();
    }, 480);
  }

  marioHubBtn.addEventListener("click", () => {
    marioActive = false;
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });

  skipToBattleBtn.addEventListener("click", () => {
    const nextEnemy = marioEnemies.find((e) => !e.defeated);
    launchBattleFromMario(nextEnemy ? nextEnemy.key : "boss");
  });

  // Ergonomic touch D-Pad bindings (prevents stuck-key bug if finger slides away)
  function bindHold(el, prop) {
    const down = (e) => { e.preventDefault(); input[prop] = true; el.classList.add("pressed"); };
    const up = (e) => { e.preventDefault(); input[prop] = false; el.classList.remove("pressed"); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
  }
  bindHold(padLeft, "left");
  bindHold(padRight, "right");
  padJump.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    input.jump = true;
    padJump.classList.add("pressed");
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
    padJump.addEventListener(ev, () => { input.jump = false; padJump.classList.remove("pressed"); });
  });
  window.addEventListener("blur", () => { input.left = false; input.right = false; input.jump = false; });

  window.addEventListener("keydown", (e) => {
    if (!marioActive) return;
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") input.left = true;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") input.right = true;
    if (e.key === "ArrowUp" || e.key === " " || e.key.toLowerCase() === "w") {
      e.preventDefault();
      input.jump = true;
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") input.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") input.right = false;
    if (e.key === "ArrowUp" || e.key === " " || e.key.toLowerCase() === "w") input.jump = false;
  });

  function updateAndDrawMario(dt, t) {
    if (marioCanvas.width === 0 || Math.abs(marioCanvas.clientWidth - mW) > 2) resizeMario();
    const st = STAGES[stageIdx];
    const scaleY = mH / 240;
    const scaleX = scaleY; // keep crisp proportions
    const viewWorldW = mW / scaleX;
    const groundY = 200;

    if (!marioLocked) {
      const accel = 225;
      if (input.left) { player.vx = -accel; player.facing = -1; }
      else if (input.right) { player.vx = accel; player.facing = 1; }
      else player.vx *= 0.78;

      if (input.jump && player.onGround) {
        player.vy = -370;
        player.onGround = false;
        SFX.jump();
      }

      const prevY = player.y;
      player.vy += 940 * dt;
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.x = Math.max(22, Math.min(WORLD_LEN - 26, player.x));

      player.onGround = false;

      // Ground collision
      if (player.y + 36 >= groundY) {
        player.y = groundY - 36;
        player.vy = 0;
        player.onGround = true;
      }

      // Platform top collisions
      for (const pl of marioPlatforms) {
        if (player.vy >= 0 && player.x + 12 > pl.x && player.x - 12 < pl.x + pl.w) {
          if (prevY + 36 <= pl.y + 8 && player.y + 36 >= pl.y) {
            player.y = pl.y - 36;
            player.vy = 0;
            player.onGround = true;
          }
        }
      }

      // '?' Gift Blocks (bonk from below!)
      for (const bl of marioBlocks) {
        if (bl.hit) continue;
        if (player.vy < 0 && player.x + 12 > bl.x && player.x - 12 < bl.x + bl.w) {
          if (player.y <= bl.y + bl.h && prevY >= bl.y + bl.h - 16) {
            bl.hit = true;
            player.vy = 60;
            SFX.coin();
            if (bl.reward === "super") {
              superCharge = Math.min(100, superCharge + 25);
              marioPopups.push({ x: bl.x + 15, y: bl.y - 8, text: "+25% ⚡", life: 0 });
            } else {
              hearts = Math.min(MAX_HEARTS, hearts + 1);
              marioPopups.push({ x: bl.x + 15, y: bl.y - 8, text: "+1 ❤️", life: 0 });
            }
            marioSuper.textContent = `${superCharge}%`;
          }
        }
      }

      // Collectible molecules
      for (const m of marioMols) {
        if (m.taken) continue;
        if (Math.hypot(player.x - m.x, (player.y + 18) - m.y) < 28) {
          m.taken = true;
          score += 15;
          superCharge = Math.min(100, superCharge + 10);
          SFX.coin();
          marioScore.textContent = score;
          marioSuper.textContent = `${superCharge}%`;
          marioPopups.push({ x: m.x, y: m.y - 6, text: "+15", life: 0 });
        }
      }

      // Gentle frost/acid puddle bump (no frustrating death)
      for (const hz of marioHazards) {
        if (player.y + 36 >= groundY - 4 && player.x + 10 > hz.x && player.x - 10 < hz.x + hz.w) {
          player.vy = -210;
          player.x -= 28 * player.facing;
          SFX.bump();
          marioPopups.push({ x: player.x, y: player.y, text: "Opa!", life: 0 });
        }
      }

      // Trigger Pokémon-style encounter upon reaching an undefeated enemy!
      for (const en of marioEnemies) {
        if (en.defeated) continue;
        if (Math.abs(player.x - en.x) < 42) {
          launchBattleFromMario(en.key);
          break;
        }
      }

      // Smooth camera tracking
      const targetCam = player.x - viewWorldW * 0.34;
      camX += (Math.max(0, Math.min(WORLD_LEN - viewWorldW, targetCam)) - camX) * 0.14;
    }

    // Draw world
    mCtx.save();
    mCtx.scale(mDpr, mDpr);

    // Night winter sky
    const sky = mCtx.createLinearGradient(0, 0, 0, mH);
    sky.addColorStop(0, "#050d22");
    sky.addColorStop(0.65, "#112852");
    sky.addColorStop(1, "#1e3a6d");
    mCtx.fillStyle = sky;
    mCtx.fillRect(0, 0, mW, mH);

    // Subtle colored aurora
    const ag = mCtx.createRadialGradient(mW * 0.5, mH * 0.28, 10, mW * 0.5, mH * 0.28, mW * 0.6);
    ag.addColorStop(0, st.color + "33");
    ag.addColorStop(1, "rgba(0,0,0,0)");
    mCtx.fillStyle = ag;
    mCtx.fillRect(0, 0, mW, mH);

    mCtx.save();
    mCtx.scale(scaleX, scaleY);
    mCtx.translate(-camX, 0);

    // Distant pine silhouettes (parallax vibe)
    mCtx.fillStyle = "rgba(10, 22, 48, 0.72)";
    for (let tx = 80; tx < WORLD_LEN; tx += 155) {
      mCtx.beginPath();
      mCtx.moveTo(tx, groundY - 76);
      mCtx.lineTo(tx - 32, groundY);
      mCtx.lineTo(tx + 32, groundY);
      mCtx.closePath();
      mCtx.fill();
    }

    // Snowy ground floor
    mCtx.fillStyle = "#476a96";
    mCtx.fillRect(0, groundY, WORLD_LEN, 48);
    mCtx.fillStyle = "#dceaf7";
    mCtx.fillRect(0, groundY, WORLD_LEN, 10);

    // Platforms
    for (const pl of marioPlatforms) {
      mCtx.fillStyle = "#334e74";
      mCtx.fillRect(pl.x, pl.y, pl.w, pl.h);
      mCtx.fillStyle = "#e2f0fb";
      mCtx.fillRect(pl.x, pl.y, pl.w, 6);
    }

    // '?' Gift Blocks
    for (const bl of marioBlocks) {
      mCtx.fillStyle = bl.hit ? "#475569" : "#f59e0b";
      mCtx.strokeStyle = bl.hit ? "#94a3b8" : "#fef08a";
      mCtx.lineWidth = 2;
      mCtx.fillRect(bl.x, bl.y, bl.w, bl.h);
      mCtx.strokeRect(bl.x, bl.y, bl.w, bl.h);
      mCtx.fillStyle = "#fffbeb";
      mCtx.font = "900 18px Nunito, sans-serif";
      mCtx.textAlign = "center";
      mCtx.textBaseline = "middle";
      mCtx.fillText(bl.hit ? "✓" : "?", bl.x + bl.w / 2, bl.y + bl.h / 2 + 1);
    }

    // Bubbling puddles
    for (const hz of marioHazards) {
      mCtx.fillStyle = st.color;
      mCtx.globalAlpha = 0.72 + 0.2 * Math.sin(t * 5);
      mCtx.beginPath();
      mCtx.ellipse(hz.x + hz.w / 2, groundY + 1, hz.w / 2, 7, 0, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.globalAlpha = 1;
    }

    // Collectible molecules
    for (const m of marioMols) {
      if (m.taken) continue;
      const my = m.y + Math.sin(t * 4 + m.x * 0.05) * 4;
      mCtx.strokeStyle = "#67e8f9";
      mCtx.fillStyle = "#fde047";
      mCtx.lineWidth = 2;
      mCtx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + t * 1.4;
        const px = m.x + Math.cos(a) * 9;
        const py = my + Math.sin(a) * 9;
        if (k === 0) mCtx.moveTo(px, py); else mCtx.lineTo(px, py);
      }
      mCtx.closePath();
      mCtx.stroke();
      mCtx.beginPath(); mCtx.arc(m.x, my, 3.5, 0, Math.PI * 2); mCtx.fill();
    }

    // Christmas Goal Flagpole at end of world
    const fx = 1320;
    mCtx.fillStyle = "#cbd5e1";
    mCtx.fillRect(fx, groundY - 125, 5, 125);
    mCtx.fillStyle = "#10b981";
    mCtx.beginPath();
    mCtx.moveTo(fx + 5, groundY - 122);
    mCtx.lineTo(fx + 44, groundY - 104);
    mCtx.lineTo(fx + 5, groundY - 86);
    mCtx.closePath();
    mCtx.fill();
    mCtx.fillStyle = "#fde047";
    mCtx.beginPath(); mCtx.arc(fx + 2.5, groundY - 128, 7, 0, Math.PI * 2); mCtx.fill();

    // Enemy Checkpoints
    for (const en of marioEnemies) {
      if (en.defeated) continue;
      const er = en.isBoss ? 22 : 16;
      const ey = en.y - er + Math.sin(t * 4.5 + en.x) * 3;
      mCtx.fillStyle = en.color;
      mCtx.strokeStyle = en.isBoss ? "#fde047" : "#fff";
      mCtx.lineWidth = en.isBoss ? 2.5 : 1.5;
      mCtx.beginPath(); mCtx.arc(en.x, ey, er, 0, Math.PI * 2); mCtx.fill(); mCtx.stroke();
      // eyes
      mCtx.fillStyle = "#0f172a";
      mCtx.beginPath(); mCtx.arc(en.x - 5, ey - 3, 2.5, 0, Math.PI * 2); mCtx.fill();
      mCtx.beginPath(); mCtx.arc(en.x + 4, ey - 3, 2.5, 0, Math.PI * 2); mCtx.fill();
      // crown or santa hat
      mCtx.font = en.isBoss ? "18px serif" : "13px serif";
      mCtx.textAlign = "center";
      mCtx.fillText(en.isBoss ? "👑" : "🎅", en.x, ey - er - 4);
    }

    // Player body (below HTML head overlay!)
    const swing = Math.abs(player.vx) > 20 ? Math.sin(t * 16) * 6 : 0;
    mCtx.strokeStyle = "#1e293b";
    mCtx.lineWidth = 6;
    mCtx.lineCap = "round";
    mCtx.beginPath();
    mCtx.moveTo(player.x - 4, player.y + 22); mCtx.lineTo(player.x - 4 - swing, player.y + 35);
    mCtx.moveTo(player.x + 4, player.y + 22); mCtx.lineTo(player.x + 4 + swing, player.y + 35);
    mCtx.stroke();
    mCtx.fillStyle = "#f8fafc";
    mCtx.strokeStyle = "#334155";
    mCtx.lineWidth = 1.6;
    mCtx.fillRect(player.x - 9, player.y + 8, 18, 17);
    mCtx.strokeRect(player.x - 9, player.y + 8, 18, 17);
    mCtx.fillStyle = "#dc2626";
    mCtx.fillRect(player.x - 9, player.y + 18, 18, 4);

    // Popups
    for (let i = marioPopups.length - 1; i >= 0; i--) {
      const pp = marioPopups[i];
      pp.life += dt;
      mCtx.globalAlpha = Math.max(0, 1 - pp.life / 0.85);
      mCtx.fillStyle = "#fef08a";
      mCtx.font = "900 13px Nunito, sans-serif";
      mCtx.textAlign = "center";
      mCtx.fillText(pp.text, pp.x, pp.y - pp.life * 32);
      mCtx.globalAlpha = 1;
      if (pp.life >= 0.85) marioPopups.splice(i, 1);
    }

    mCtx.restore();
    mCtx.restore();

    // Sync HTML cartoon head overlay right onto the running/jumping body!
    const headScreenX = (player.x - camX) * scaleX;
    const headScreenY = (player.y - 4) * scaleY;
    marioHeroHead.style.left = `${headScreenX}px`;
    marioHeroHead.style.top = `${headScreenY}px`;
  }

  /* -------------------------------------------------------------
   * 7. Pokémon RPG Menu + Street Fighter Battle Logic
   * ------------------------------------------------------------- */
  function updateHud() {
    const st = STAGES[stageIdx];
    hudStage.textContent = `${stageIdx + 1}/8`;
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
      ? "SUPER ARMADO!"
      : superCharge >= 100
        ? "PRONTO! Usar agora"
        : `Carregando (${superCharge}%)`;

    updateSuperButton();
  }

  function updateSuperButton() {
    const enc = getCurrentChallenge();
    if (superArmed && !locked) {
      superBtn.style.display = "block";
      superBtn.disabled = true;
      superBtn.classList.add("armed");
      superBtn.textContent = `🔥 ${STAGES[stageIdx].superName} ARMADO — Acerte para disparar!`;
      return;
    }
    if (superCharge >= 100 && !locked) {
      superBtn.style.display = "block";
      superBtn.disabled = false;
      superBtn.classList.remove("armed");
      superBtn.textContent = enc.type === "sequence"
        ? "⚡ ATIVAR SUPER ESPECIAL! (Trava a 1ª etapa + Ultra Golpe!)"
        : "⚡ ATIVAR SUPER ESPECIAL! (Elimina 2 erradas + Ultra Golpe!)";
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
    showBanner("SUPER CHARGE!", "super");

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
    SFX.tap();
    renderHub();
    showScreen(hubScreen);
  });
  mapBtn.addEventListener("click", () => {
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
    currentAttemptMissed = false;
    superArmed = false;
    seqFirstLocked = false;
    questCard.scrollTop = 0;
    heroPose = "idle";
    heroPoseTimer = 0;
    enemyState = "idle";
    enemyStateTimer = 0;

    // Reset Pokémon command menu & hide hint/question until command tapped
    pokeMenu.style.display = "grid";
    hintBox.style.display = "none";
    questionPanel.style.display = "none";
    feedbackBox.className = "feedback-box";

    updateHud();

    arenaStageTag.textContent = `Fase ${stageIdx + 1} · ${st.topic}`;
    stageTopic.textContent = `${st.icon} ${st.topic}`;
    enemyName.textContent = isBoss ? st.boss.name : enc.name;
    questText.innerHTML = enc.question;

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
        b.addEventListener("click", () => handleChoice(opt.correct, b, enc));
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
    resolveAnswer(ok, enc);
  });

  function handleChoice(isCorrect, btn, enc) {
    if (locked || counterLock) return;
    if (isCorrect) {
      btn.classList.add("correct");
      optionsList.querySelectorAll(".opt-btn").forEach((b) => (b.disabled = true));
      resolveAnswer(true, enc);
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
      resolveAnswer(false, enc);
    }
  }

  function resolveAnswer(isCorrect, enc) {
    const st = STAGES[stageIdx];
    const isBoss = phase === "boss";
    const isBossKO = isBoss && bossRound === 1;

    if (isCorrect) {
      locked = true;
      const usedSuper = superArmed;
      superArmed = false;

      if (!currentAttemptMissed) { firstTryCorrect++; totalAnswered++; }
      combo++;
      if (!usedSuper) superCharge = Math.min(100, superCharge + 50);

      const basePts = isBossKO ? 250 : (isBoss ? 180 : 100);
      const bonus = (combo >= 2 ? 25 * combo : 0) + (usedSuper ? 150 : 0);
      const gained = basePts + bonus;
      score += gained;
      xp += isBossKO ? 120 : (isBoss ? 80 : 50);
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
        nextBtn.textContent = "🔥 Próximo Golpe no Chefe!";
      } else {
        // Final K.O. (Soldiers or Boss Round 2)
        enemyState = "dead";
        enemyStateTimer = KO_FALL;
        enemyHpFill.style.width = "0%";
        enemyHpTrail.style.width = "0%";
        enemyHpText.textContent = isBoss ? "0/2" : "0/1";
        showBanner(isBossKO ? (usedSuper ? "SUPER COMBO K.O.!" : "K.O.!") : st.moveName, isBossKO ? "ko" : "");
        if (isBossKO) later(() => SFX.ko(), 260);
        spawnFloater(usedSuper ? `ULTRA +${gained}` : `+${gained}`, 0.74, 0.34, usedSuper ? "#67e8f9" : "#fde047");

        feedbackBox.className = "feedback-box visible ok";
        feedbackTitle.textContent = isBossKO
          ? `🏆 K.O.! Chefe derrotado! (+${gained} pts)`
          : `✅ ${st.moveName} (+${gained} pts)`;
        feedbackText.innerHTML = enc.explanation;
        nextBtn.textContent = isBossKO ? "🏆 Concluir Tema!" : "🏃 Voltar para a Fase 2D!";
      }
    } else {
      if (!currentAttemptMissed) { currentAttemptMissed = true; totalAnswered++; }
      combo = 0;
      hearts = Math.max(0, hearts - 1);
      updateHud();
      SFX.miss();
      triggerShake(false);

      enemyState = "attack";
      enemyStateTimer = 0.55;
      setHeroPose("hurt", 0.5);
      spawnProjectile("enemy", "#bae6fd", false);
      spawnFloater("-1 ❤️", 0.22, 0.34, "#f87171");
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
        feedbackTitle.textContent = "❌ Ordem incorreta — tente de novo!";
        feedbackText.innerHTML = "Use a 🧪 Dica se precisar! Clique abaixo para reorganizar.";
        nextBtn.textContent = "🔄 Reorganizar etapas";
      } else {
        feedbackBox.className = "feedback-box visible err";
        feedbackTitle.textContent = "❌ Quase! Escolha outra alternativa.";
        feedbackText.innerHTML = "O inimigo contra-atacou, mas você ainda pode acertar!";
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

    if (phase === "soldier1") {
      worldProgress[stageIdx] = Math.max(worldProgress[stageIdx], 1);
      buildMarioWorld(false);
      marioActive = true;
      showScreen(marioScreen);
    } else if (phase === "soldier2") {
      worldProgress[stageIdx] = Math.max(worldProgress[stageIdx], 2);
      buildMarioWorld(false);
      marioActive = true;
      showScreen(marioScreen);
    } else if (bossRound === 0) {
      bossRound = 1;
      loadEncounter();
    } else {
      // Boss defeated -> World Clear!
      worldProgress[stageIdx] = 3;
      completedWorlds.add(stageIdx);
      if (completedWorlds.size >= STAGES.length) {
        showVictory();
      } else {
        openWorldClear();
      }
    }
  });

  function openWorldClear() {
    SFX.victory();
    const st = STAGES[stageIdx];
    wcTitle.textContent = `${st.icon} ${st.shortName} Concluída!`;
    wcSub.textContent = `Você derrotou todos os desafios e deu K.O. em ${st.boss.name}!`;
    wcXp.textContent = `+120 XP`;
    wcScore.textContent = score;
    wcDone.textContent = `${completedWorlds.size}/${STAGES.length}`;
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
    enterWorld(stageIdx, true);
  });

  refillBtn.addEventListener("click", () => {
    SFX.superCharge();
    hearts = MAX_HEARTS;
    superCharge = Math.max(superCharge, 50);
    retryModal.classList.remove("open");
    retryModal.setAttribute("aria-hidden", "true");
    loadEncounter();
  });
  retryMapBtn.addEventListener("click", () => {
    retryModal.classList.remove("open");
    retryModal.setAttribute("aria-hidden", "true");
    renderHub();
    showScreen(hubScreen);
  });

  /* -------------------------------------------------------------
   * 8. Victory & WhatsApp Share
   * ------------------------------------------------------------- */
  function showVictory() {
    SFX.victory();
    const acc = totalAnswered > 0 ? Math.round((firstTryCorrect / totalAnswered) * 100) : 100;
    let rank = "Grão-Mestre da Engenharia Química";
    if (acc < 60) rank = "Sobrevivente da Prova Final";
    else if (acc < 80) rank = "Especialista de Laboratório";
    else if (acc < 95) rank = "Professor(a) Padrão Ouro";

    victoryAvatarImg.src = avatarSrc(selectedAvatarId);
    victoryRank.textContent = `🏅 ${rank}`;
    statScore.textContent = score;
    statAcc.textContent = `${acc}%`;
    statStages.textContent = `${completedWorlds.size}/${STAGES.length}`;
    copyToast.textContent = "";
    showScreen(victoryScreen);
    spawnVictoryFireworks();
  }

  async function copyShareText(toastEl) {
    const cleanUrl = window.location.origin + window.location.pathname;
    const acc = totalAnswered > 0 ? Math.round((firstTryCorrect / totalAnswered) * 100) : 100;
    const msg = [
      `🎄⚗️ Completei ${completedWorlds.size}/${STAGES.length} temas na *Missão Natal Químico*!`,
      `⭐ Pontuação: ${score} pts | Nível ${getLevel()}`,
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
    const face = isBoss ? portrait(STAGES[stageIdx].bossAvatarId) : null;
    const r = Math.min(aW * 0.085, (isBoss ? 30 : 25) * k);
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

    // Fitas da faixa vermelha
    c.strokeStyle = "#ef4444";
    c.lineWidth = 4;
    c.lineCap = "round";
    const wv = Math.sin(t * 9) * 4;
    c.beginPath(); c.moveTo(-16, -76); c.quadraticCurveTo(-32, -78 + wv, -44, -70 - wv); c.stroke();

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
    if (img) drawPortrait(c, img, 0, -70, 23, "#ffd86b");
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
      ey += e * r * 0.16 - Math.sin(k * Math.PI) * r * 0.5;
    } else if (enemyState === "hurt") {
      ex += Math.sin(t * 45) * 6;
      rot = 0.12;
    } else if (enemyState === "attack") {
      ex -= 20;
      rot = -0.12;
    } else {
      ey += Math.sin(t * 5.6) * (isBoss ? 3 : 2.5);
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

    // Corpo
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

    if (face) {
      const hr = r * 0.92;
      drawPortrait(c, face, 0, -r * 1.18, hr, enemyState === "hurt" ? "#ffffff" : "#fde047");
      if (down) { c.globalAlpha = 0.3; c.fillStyle = "#1e293b"; c.beginPath(); c.arc(0, -r * 1.18, hr, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
      drawCrown(c, 0, -r * 1.18 - hr * 0.86, hr * 0.62);
    } else {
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

    // Mario 2D Platformer Loop
    if (marioScreen.classList.contains("active") && marioActive) {
      updateAndDrawMario(dt, tAccum);
    }

    // Street Fighter Battle Arena Loop
    if (playScreen.classList.contains("active")) {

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
})();
