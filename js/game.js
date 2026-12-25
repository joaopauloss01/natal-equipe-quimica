(() => {
  "use strict";

  /* -------------------------------------------------------------
   * 1. Avatars (balanced order across 3x3 grid, NO names shown!)
   * ------------------------------------------------------------- */
  const AVATAR_ORDER = [1, 4, 2, 6, 9, 5, 8, 3, 7];

  const params = new URLSearchParams(window.location.search);
  const urlAvatar = parseInt(params.get("avatar"), 10);
  let selectedAvatarId = AVATAR_ORDER.includes(urlAvatar) ? urlAvatar : 9;

  /* -------------------------------------------------------------
   * 2. 8 Stages × 2 Encounters (1 Soldier + 1 Boss = 16 Challenges)
   *    All original challenging questions preserved verbatim +
   *    Street Fighter move names & Super Special names!
   * ------------------------------------------------------------- */
  const STAGES = [
    {
      id: 0,
      topic: "Química Orgânica",
      icon: "🧪",
      diagram: "organic",
      color: "#a78bfa",
      moveName: "HADOUKEN DE WALDEN!",
      superName: "⚡ ULTRA ESTERIFICAÇÃO!",
      soldier: {
        name: "Boneco de Neve Eletrofílico",
        type: "choice",
        bodyColor: "#dbeafe",
        accent: "#7c3aed",
        question: "Em uma substituição nucleofílica bimolecular (<strong>S<sub>N</sub>2</strong>) realizada em um carbono quiral, quais são o efeito estereoquímico e a lei de velocidade característicos?",
        options: [
          { text: "Inversão de configuração (Walden) e cinética de 2ª ordem: v = k[RX][Nu<sup>−</sup>]", correct: true },
          { text: "Racemização completa (50:50) e cinética de 1ª ordem: v = k[RX]", correct: false },
          { text: "Retenção total de configuração via carbocátion planar e v = k[Nu<sup>−</sup>]", correct: false },
          { text: "Eliminação competitiva com formação exclusiva de alceno menos substituído", correct: false }
        ],
        explanation: "A reação S<sub>N</sub>2 ocorre em etapa única por ataque traseiro (<em>backside attack</em>), causando inversão de Walden e dependendo simultaneamente de [RX] e [Nu<sup>−</sup>]."
      },
      boss: {
        name: "Lorde Carbocátion",
        type: "sequence",
        bodyColor: "#7c3aed",
        accent: "#fbbf24",
        question: "Para liberar o aroma natalino dos ésteres, ordene corretamente as 4 etapas clássicas da <strong>Esterificação de Fischer</strong> (ácido carboxílico + álcool, catalisada por H<sup>+</sup>):",
        steps: [
          "Protonação da carbonila pelo H<sup>+</sup> (aumenta a eletrofilicidade)",
          "Ataque nucleofílico do álcool formando o intermediário tetraédrico",
          "Transferência de próton e eliminação de H<sub>2</sub>O",
          "Desprotonação final regenerando H<sup>+</sup> e formando o éster"
        ],
        explanation: "A catálise ácida ativa a carbonila, permite o ataque do álcool, promove a saída da água como bom grupo abandonador e regenera o catalisador H<sup>+</sup> ao final."
      }
    },
    {
      id: 1,
      topic: "Físico-Química",
      icon: "❄️",
      diagram: "colligative",
      color: "#67e8f9",
      moveName: "SHORYUKEN CRIOSCÓPICO!",
      superName: "⚡ TEMPESTADE VAN 'T HOFF!",
      soldier: {
        name: "Duende do Gelo",
        type: "choice",
        bodyColor: "#38bdf8",
        accent: "#0284c7",
        question: "Pela crioscopia (<strong>ΔT<sub>c</sub> = i · K<sub>c</sub> · m</strong>), por que o <strong>CaCl<sub>2</sub></strong> abaixa muito mais o ponto de congelamento da água do que a sacarose na mesma molalidade?",
        options: [
          { text: "Porque se dissocia em 3 íons (fator de van 't Hoff ideal i = 3 vs. i = 1)", correct: true },
          { text: "Porque sua massa molar é menor que a da sacarose, reduzindo a densidade", correct: false },
          { text: "Porque o CaCl<sub>2</sub> reage exotermicamente evaporando o gelo ao redor", correct: false },
          { text: "Porque a sacarose é um eletrólito forte que eleva K<sub>c</sub>", correct: false }
        ],
        explanation: "Propriedades coligativas dependem do <em>número de partículas</em> em solução. Em solução ideal diluída, CaCl<sub>2</sub> → Ca<sup>2+</sup> + 2 Cl<sup>−</sup> gera i ≈ 3, enquanto a sacarose não se dissocia (i = 1)."
      },
      boss: {
        name: "Barão Crioscópico",
        type: "choice",
        bodyColor: "#0e7490",
        accent: "#fde047",
        question: "Ao adicionar um <strong>soluto não volátil</strong> a um solvente puro (solução diluída ideal), quais as 4 variações coligativas simultâneas corretas?",
        options: [
          { text: "P<sub>vap</sub> ↓, T<sub>cong</sub> ↓, T<sub>ebul</sub> ↑ e pressão osmótica Π ↑", correct: true },
          { text: "P<sub>vap</sub> ↑, T<sub>cong</sub> ↑, T<sub>ebul</sub> ↓ e pressão osmótica Π ↓", correct: false },
          { text: "P<sub>vap</sub> ↓, T<sub>cong</sub> ↑, T<sub>ebul</sub> ↑ e pressão osmótica Π = 0", correct: false },
          { text: "P<sub>vap</sub> ↑, T<sub>cong</sub> ↓, T<sub>ebul</sub> ↓ e pressão osmótica Π ↑", correct: false }
        ],
        explanation: "A redução do potencial químico do solvente diminui a pressão de vapor (Lei de Raoult), abaixa o congelamento, eleva a ebulição e aumenta a pressão osmótica Π."
      }
    },
    {
      id: 2,
      topic: "Termodinâmica",
      icon: "🔥",
      diagram: "rankine",
      color: "#fb923c",
      moveName: "RAIO DE RANKINE!",
      superName: "⚡ SUPERAQUECIMENTO MÁXIMO!",
      soldier: {
        name: "Duende do Vapor",
        type: "sequence",
        bodyColor: "#f97316",
        accent: "#fde047",
        question: "Ordene a sequência correta do fluido de trabalho no <strong>Ciclo de Rankine Ideal</strong>, iniciando pela pressurização do líquido saturado:",
        steps: [
          "Bomba — compressão isentrópica do líquido",
          "Caldeira — adição isobárica de calor até vapor",
          "Turbina — expansão isentrópica gerando trabalho",
          "Condensador — rejeição isobárica de calor"
        ],
        explanation: "No ciclo de Rankine: 1→2 Bomba (s = cte), 2→3 Caldeira (P = cte), 3→4 Turbina (s = cte) e 4→1 Condensador (P = cte)."
      },
      boss: {
        name: "Gigante do Ciclo Rankine",
        type: "choice",
        bodyColor: "#b91c1c",
        accent: "#ffd86b",
        question: "Qual é o <strong>duplo benefício</strong> de <strong>superaquecer o vapor</strong> na saída da caldeira (mantendo a mesma pressão de operação)?",
        options: [
          { text: "Eleva a temperatura média de adição de calor (↑ η) e aumenta o título (x) na saída da turbina", correct: true },
          { text: "Reduz a entropia na caldeira e transforma a turbina em processo isotérmico", correct: false },
          { text: "Diminui o volume específico do vapor e elimina a necessidade de condensador", correct: false },
          { text: "Aumenta o trabalho da bomba e reduz o título de vapor evitando superaquecimento", correct: false }
        ],
        explanation: "Superaquecer aumenta a eficiência térmica η e eleva o título <em>x</em> no estágio final da turbina, protegendo as pás contra erosão por gotículas líquidas."
      }
    },
    {
      id: 3,
      topic: "Operações Unitárias 1",
      icon: "⏳",
      diagram: "op1",
      color: "#fbbf24",
      moveName: "GOLPE DE STOKES!",
      superName: "⚡ ESMAGAMENTO DE RUTH!",
      soldier: {
        name: "Floco Sedimentado",
        type: "choice",
        bodyColor: "#eab308",
        accent: "#92400e",
        question: "Na sedimentação de partículas esféricas em regime laminar (<strong>Re<sub>p</sub> &lt; 0,1</strong>, <strong>Lei de Stokes</strong>), o que ocorre com a velocidade terminal <strong>v<sub>t</sub></strong> se o diâmetro <strong>d<sub>p</sub></strong> for dobrado?",
        options: [
          { text: "Aumenta 4 vezes, pois v<sub>t</sub> ∝ d<sub>p</sub><sup>2</sup>", correct: true },
          { text: "Dobra (2 vezes), pois v<sub>t</sub> é linear em d<sub>p</sub>", correct: false },
          { text: "Aumenta 8 vezes, pois v<sub>t</sub> ∝ d<sub>p</sub><sup>3</sup>", correct: false },
          { text: "Cai pela metade devido ao dobro da área de arraste", correct: false }
        ],
        explanation: "Pela Lei de Stokes, v<sub>t</sub> = g(ρ<sub>p</sub> − ρ<sub>f</sub>)d<sub>p</sub><sup>2</sup> / (18μ). Logo, dobrar d<sub>p</sub> multiplica v<sub>t</sub> por 2<sup>2</sup> = 4!"
      },
      boss: {
        name: "Colosso da Torta de Filtração",
        type: "choice",
        bodyColor: "#78350f",
        accent: "#fcd34d",
        question: "Na filtração de torta incompressível a <strong>ΔP constante</strong> (Equação de Ruth), traçando o gráfico linear <strong>t/V versus V</strong>, o que determinam os coeficientes angular e linear?",
        options: [
          { text: "Angular: resistência específica da torta (α); Linear: resistência do meio filtrante (R<sub>m</sub>)", correct: true },
          { text: "Angular: viscosidade do sólido; Linear: queda de pressão crítica (ΔP<sub>c</sub>)", correct: false },
          { text: "Angular: resistência do meio (R<sub>m</sub>); Linear: resistência específica da torta (α)", correct: false },
          { text: "Angular: porosidade nula da torta; Linear: área total do decantador", correct: false }
        ],
        explanation: "Em t/V = (μ α C / (2 A<sup>2</sup> ΔP))·V + (μ R<sub>m</sub> / (A ΔP)), a inclinação fornece α (torta) e o intercepto fornece R<sub>m</sub> (meio filtrante)."
      }
    },
    {
      id: 4,
      topic: "Operações Unitárias 2",
      icon: "🌡️",
      diagram: "op2",
      color: "#f87171",
      moveName: "ONDA CONTRACORRENTE!",
      superName: "⚡ CHOQUE TÉRMICO U-MAX!",
      soldier: {
        name: "Gnomo do Fouling",
        type: "choice",
        bodyColor: "#f43f5e",
        accent: "#fecdd3",
        question: "Para as mesmas temperaturas de entrada e saída (sem mudança de fase), por que um trocador <strong>contracorrente</strong> exige menor área que um <strong>cocorrente</strong>?",
        options: [
          { text: "Apresenta maior ΔT<sub>ml</sub> e permite cruzamento térmico (T<sub>f,saída</sub> &gt; T<sub>q,saída</sub>)", correct: true },
          { text: "Zera completamente a resistência convectiva dos tubos", correct: false },
          { text: "Elimina qualquer queda de pressão no casco", correct: false },
          { text: "Garante que os dois fluidos saiam sempre na mesma temperatura", correct: false }
        ],
        explanation: "No escoamento contracorrente o gradiente térmico é mais uniforme ao longo do trocador, resultando em maior MLDT (ΔT<sub>ml</sub>) e menor área A necessária."
      },
      boss: {
        name: "Dragão do Trocador Incrustado",
        type: "choice",
        bodyColor: "#9f1239",
        accent: "#fde047",
        question: "Quando surge <strong>incrustação (fouling, R<sub>f</sub> &gt; 0)</strong> nos tubos de um trocador (com área A e ΔT<sub>ml</sub> fixos), qual o efeito imediato na equação <strong>Q = U · A · ΔT<sub>ml</sub></strong>?",
        options: [
          { text: "Aumenta a resistência total (1/U = 1/U<sub>limpo</sub> + R<sub>f</sub>), reduzindo U e o calor trocado Q", correct: true },
          { text: "Aumenta o coeficiente global U pela maior rugosidade térmica", correct: false },
          { text: "Mantém Q constante independentemente de R<sub>f</sub>", correct: false },
          { text: "Inverte o sentido do fluxo de calor do fluido frio para o quente", correct: false }
        ],
        explanation: "O depósito de incrustação age como isolante térmico em série: soma R<sub>f</sub> à resistência 1/U, derrubando U e reduzindo a taxa de transferência de calor Q."
      }
    },
    {
      id: 5,
      topic: "Operações Unitárias 3",
      icon: "🗼",
      diagram: "op3",
      color: "#34d399",
      moveName: "TORNADO McCABE-THIELE!",
      superName: "⚡ REFLUXO INFINITO!",
      soldier: {
        name: "Duende do Refluxo",
        type: "choice",
        bodyColor: "#10b981",
        accent: "#a7f3d0",
        question: "No método gráfico de <strong>McCabe-Thiele</strong> para destilação binária, o que ocorre nos dois casos limite: <strong>refluxo total (R → ∞)</strong> e <strong>refluxo mínimo (R = R<sub>min</sub>)</strong>?",
        options: [
          { text: "R → ∞ leva ao nº mínimo de estágios (N<sub>min</sub>); R = R<sub>min</sub> exige infinitos estágios (pinch)", correct: true },
          { text: "R → ∞ exige infinitos estágios; R = R<sub>min</sub> resolve a coluna em 1 único estágio", correct: false },
          { text: "Ambos levam ao mesmo número de estágios, mudando apenas a altura do refervedor", correct: false },
          { text: "Em R = R<sub>min</sub> a linha de operação coincide com a diagonal y = x", correct: false }
        ],
        explanation: "No refluxo total a linha de operação coincide com y = x (maior distância da curva de equilíbrio → N<sub>min</sub>). Em R<sub>min</sub> há ponto de estrangulamento (<em>pinch</em> → N → ∞)."
      },
      boss: {
        name: "Mestre McCabe-Thiele",
        type: "choice",
        bodyColor: "#065f46",
        accent: "#ffd86b",
        question: "Quando a alimentação de uma coluna de destilação entra como <strong>líquido saturado no ponto de bolha (q = 1)</strong>, como é traçada a <strong>linha q</strong> no diagrama x-y?",
        options: [
          { text: "Reta vertical passando por (z<sub>F</sub>, z<sub>F</sub>), pois q/(q − 1) → ∞", correct: true },
          { text: "Reta horizontal passando por (z<sub>F</sub>, z<sub>F</sub>), com inclinação nula", correct: false },
          { text: "Reta com inclinação igual a +1 coincidindo com a diagonal", correct: false },
          { text: "Reta com inclinação −1/2 passando pela origem (0, 0)", correct: false }
        ],
        explanation: "A linha q tem inclinação q / (q − 1). Para líquido saturado (q = 1), o denominador zera e a reta é perfeitamente vertical em x = z<sub>F</sub>."
      }
    },
    {
      id: 6,
      topic: "Cinética e Reatores",
      icon: "⚗️",
      diagram: "reactors",
      color: "#c084fc",
      moveName: "IMPACTO PFR!",
      superName: "⚡ CASCATA INFINITA CSTR!",
      soldier: {
        name: "Duende do Volume",
        type: "choice",
        bodyColor: "#8b5cf6",
        accent: "#ddd6fe",
        question: "Para uma reação irreversível isotérmica de <strong>ordem positiva (n &gt; 0)</strong> até a mesma conversão X, qual reator exige <strong>menor volume</strong> no gráfico de Levenspiel (<strong>F<sub>A0</sub>/(−r<sub>A</sub>) vs. X</strong>)?",
        options: [
          { text: "PFR, pois a área sob a curva é menor que o retângulo do CSTR", correct: true },
          { text: "CSTR, pois a mistura perfeita sempre maximiza a taxa de reação", correct: false },
          { text: "Ambos têm exatamente o mesmo volume para qualquer ordem n &gt; 0", correct: false },
          { text: "CSTR apenas quando n = 2, pois 1/(−r<sub>A</sub>) decai com X", correct: false }
        ],
        explanation: "Como (−r<sub>A</sub>) diminui com o aumento da conversão X, o PFR aproveita concentrações médias maiores ao longo do tubo e gera área (volume) menor que o retângulo do CSTR."
      },
      boss: {
        name: "Titã CSTR-PFR",
        type: "choice",
        bodyColor: "#581c87",
        accent: "#ffd86b",
        question: "Conectando <strong>N reatores CSTR iguais em série</strong> para uma reação de 1ª ordem isotérmica (mantendo o mesmo volume total V), o que acontece quando <strong>N → ∞</strong>?",
        options: [
          { text: "O desempenho converge exatamente para o de um PFR de mesmo volume total", correct: true },
          { text: "A conversão tende a zero pelo excesso de tempo morto entre tanques", correct: false },
          { text: "O conjunto se comporta como um único CSTR gigante de volume V", correct: false },
          { text: "O tempo espacial total τ cai para zero e a seletividade é anulada", correct: false }
        ],
        explanation: "Na série de N CSTRs, C<sub>A</sub>/C<sub>A0</sub> = (1 + kτ/N)<sup>−N</sup>. Quando N → ∞, esse limite clássico converge exatamente para e<sup>−kτ</sup> (PFR)."
      }
    },
    {
      id: 7,
      topic: "Simulação Numérica",
      icon: "💻",
      diagram: "numeric",
      color: "#38bdf8",
      moveName: "PULSO FTCS!",
      superName: "⚡ SUPER CONVERGÊNCIA!",
      soldier: {
        name: "Gnomo da Malha",
        type: "sequence",
        bodyColor: "#0ea5e9",
        accent: "#e0f2fe",
        question: "Ordene o fluxo correto para resolver a condução de calor 1D transiente (<strong>∂T/∂t = α·∂<sup>2</sup>T/∂x<sup>2</sup></strong>) pelo método das <strong>Diferenças Finitas</strong>:",
        steps: [
          "Definir a malha (Δx, Δt) e as condições inicial e de contorno",
          "Substituir as derivadas pelas aproximações em diferenças finitas",
          "Verificar estabilidade (ou montar o sistema algébrico implícito)",
          "Avançar a solução no tempo passo a passo (t<sup>n</sup> → t<sup>n+1</sup>)"
        ],
        explanation: "Primeiro discretiza-se o domínio (malha e CIs/CCs), depois aproximam-se as derivadas, valida-se a estabilidade numérica e só então integra-se no tempo."
      },
      boss: {
        name: "Dr. Divergência Numérica",
        type: "choice",
        bodyColor: "#0f172a",
        accent: "#ffd86b",
        question: "No método <strong>explícito FTCS</strong> para difusão de calor 1D transiente, qual condição sobre o número de Fourier de malha <strong>r = α·Δt / Δx<sup>2</sup></strong> garante estabilidade numérica?",
        options: [
          { text: "r = α·Δt / Δx<sup>2</sup> ≤ 1/2", correct: true },
          { text: "r = α·Δt / Δx<sup>2</sup> ≥ 2", correct: false },
          { text: "r = α·Δt / Δx<sup>2</sup> = π", correct: false },
          { text: "Nenhuma condição — o esquema explícito é incondicionalmente estável", correct: false }
        ],
        explanation: "Pela análise de von Neumann, o esquema explícito FTCS 1D é estável se e somente se r ≤ 0,5. Acima disso, erros de arredondamento explodem em oscilações!"
      }
    }
  ];

  /* -------------------------------------------------------------
   * 3. Game State & DOM References
   * ------------------------------------------------------------- */
  const MAX_HEARTS = 5;
  let stageIdx = 0;
  let phase = "soldier"; // "soldier" | "boss"
  let hearts = MAX_HEARTS;
  let score = 0;
  let combo = 0;
  let superCharge = 50; // starts at 50% so player unlocks Super right on Boss 1!
  let superArmed = false;
  let totalAnswered = 0;
  let firstTryCorrect = 0;
  let currentAttemptMissed = false;
  let locked = false;
  let completedStages = new Set();

  // Current shuffled sequence data
  let seqPoolData = [];
  let seqSelected = [];
  let seqFirstLocked = false; // true when Super Special locked Slot 1

  // Street Fighter animation state
  let heroPose = "idle"; // "idle" | "hadouken" | "super" | "hurt"
  let heroPoseTimer = 0;
  let enemyState = "idle"; // "idle" | "attack" | "hurt" | "dead"
  let enemyStateTimer = 0;
  let hitSparks = [];
  let projectiles = [];
  let superBeams = [];
  let particles = [];
  let floaters = [];

  const titleScreen = document.getElementById("titleScreen");
  const playScreen = document.getElementById("playScreen");
  const victoryScreen = document.getElementById("victoryScreen");
  const avatarPicker = document.getElementById("avatarPicker");
  const startGameBtn = document.getElementById("startGameBtn");

  const hudStage = document.getElementById("hudStage");
  const hudHearts = document.getElementById("hudHearts");
  const hudScore = document.getElementById("hudScore");
  const hudCombo = document.getElementById("hudCombo");
  const audioBtn = document.getElementById("audioBtn");
  const mapBtn = document.getElementById("mapBtn");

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
  const heroSprite = document.getElementById("heroSprite");
  const heroAvatarImg = document.getElementById("heroAvatarImg");
  const arenaStageTag = document.getElementById("arenaStageTag");

  const enemyBadge = document.getElementById("enemyBadge");
  const stageTopic = document.getElementById("stageTopic");
  const enemyName = document.getElementById("enemyName");
  const questText = document.getElementById("questText");
  const superBtn = document.getElementById("superBtn");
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

  const mapModal = document.getElementById("mapModal");
  const mapGrid = document.getElementById("mapGrid");
  const mapCloseBtn = document.getElementById("mapCloseBtn");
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
  const playAgainBtn = document.getElementById("playAgainBtn");

  /* -------------------------------------------------------------
   * 4. Upgraded Web Audio API Arcade SFX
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

    function tone(freq, dur = 0.22, gainPeak = 0.14, type = "sine", delay = 0, freqEnd = null) {
      const c = ensure();
      if (!c) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    return {
      tap: () => tone(760, 0.09, 0.08, "sine"),
      fight: () => {
        tone(330, 0.16, 0.14, "square", 0, 440);
        tone(659.25, 0.28, 0.15, "triangle", 0.12);
      },
      hadouken: () => {
        tone(240, 0.34, 0.15, "sawtooth", 0, 880);
        tone(523.25, 0.28, 0.14, "triangle", 0.08, 1046.5);
        tone(140, 0.22, 0.18, "square", 0.24, 58);
      },
      superCharge: () => {
        [659.25, 880, 1174.66, 1567.98].forEach((f, i) => tone(f, 0.42, 0.13, "triangle", i * 0.045));
      },
      superBeam: () => {
        tone(160, 0.65, 0.2, "sawtooth", 0, 620);
        tone(110, 0.72, 0.2, "square", 0.06, 55);
        [523.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
          tone(f, 0.42, 0.12, "triangle", 0.12 + i * 0.05)
        );
      },
      ko: () => {
        tone(190, 0.38, 0.22, "sawtooth", 0, 52);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.44, 0.15, "triangle", 0.14 + i * 0.07));
      },
      miss: () => {
        tone(230, 0.22, 0.15, "sawtooth", 0, 110);
        tone(165, 0.26, 0.15, "square", 0.11, 75);
      },
      victory: () => {
        const seq = [523.25, 659.25, 783.99, 659.25, 1046.5, 987.77, 1046.5];
        seq.forEach((f, i) => tone(f, 0.48, 0.14, "sine", i * 0.11));
      },
      toggleMute: () => {
        muted = !muted;
        audioBtn.textContent = muted ? "🔇" : "🔊";
      }
    };
  })();

  audioBtn.addEventListener("click", () => SFX.toggleMute());

  /* -------------------------------------------------------------
   * 5. Helpers & Arcade Juice (Banner, Flash, Screen Shake)
   * ------------------------------------------------------------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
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
    [titleScreen, playScreen, victoryScreen].forEach((s) => s.classList.remove("active"));
    el.classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function avatarSrc(id) {
    return `assets/avatars/prof_${id}.jpg`;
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
    window.setTimeout(() => arenaWrap.classList.remove("shake", "mega-shake"), 650);
  }

  function triggerSuperFlash() {
    superFlash.classList.remove("active");
    void superFlash.offsetWidth;
    superFlash.classList.add("active");
    window.setTimeout(() => superFlash.classList.remove("active"), 860);
  }

  function triggerHeroAnim(cls, pose = "idle", poseDur = 0.6) {
    heroPose = pose;
    heroPoseTimer = poseDur;
    heroSprite.classList.remove("hero-idle", "hero-hadouken", "hero-super", "hero-hurt");
    void heroSprite.offsetWidth;
    heroSprite.classList.add(cls);
    window.setTimeout(() => {
      heroSprite.classList.remove(cls);
      heroSprite.classList.add("hero-idle");
    }, Math.max(480, poseDur * 1000));
  }

  /* -------------------------------------------------------------
   * 6. Avatar Picker on Title Screen
   * ------------------------------------------------------------- */
  function buildAvatarPicker() {
    avatarPicker.innerHTML = "";
    AVATAR_ORDER.forEach((id) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-choice" + (id === selectedAvatarId ? " selected" : "");
      btn.setAttribute("aria-label", `Escolher personagem ${id}`);
      btn.innerHTML = `
        <img src="${avatarSrc(id)}" alt="Personagem cartoon de Natal" />
        <span class="check-dot">✓</span>
      `;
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

  /* -------------------------------------------------------------
   * 7. HUD, Super Meter & Encounter Rendering
   * ------------------------------------------------------------- */
  function updateHud() {
    hudStage.textContent = `${stageIdx + 1}/${STAGES.length}`;
    hudHearts.textContent = "❤️".repeat(hearts) + "🖤".repeat(Math.max(0, MAX_HEARTS - hearts));
    hudScore.textContent = score;
    hudCombo.textContent = combo >= 2 ? `🔥x${combo}` : "";

    const hpPct = `${(hearts / MAX_HEARTS) * 100}%`;
    heroHpText.textContent = `${hearts}/${MAX_HEARTS}`;
    heroHpFill.style.width = hpPct;
    heroHpTrail.style.width = hpPct;
    heroAvatarImg.src = avatarSrc(selectedAvatarId);

    // Super Combo gauge
    superFill.style.width = `${superCharge}%`;
    superText.textContent = `${superCharge}%`;
    superMeter.classList.toggle("ready", superCharge >= 100 || superArmed);
    updateSuperButton();
  }

  function updateSuperButton() {
    const enc = STAGES[stageIdx][phase];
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

  superBtn.addEventListener("click", () => {
    if (locked || superArmed || superCharge < 100) return;
    superArmed = true;
    superCharge = 0;
    SFX.superCharge();
    triggerSuperFlash();
    triggerHeroAnim("hero-super", "super", 1.2);
    showBanner("SUPER CHARGE!", "super");

    const enc = STAGES[stageIdx][phase];
    if (enc.type === "choice") {
      // Eliminate 2 wrong options (keep correct + 1 distractor)
      const wrongBtns = Array.from(optionsList.querySelectorAll('.opt-btn[data-correct="false"]'))
        .filter((b) => !b.disabled);
      shuffle(wrongBtns).slice(0, 2).forEach((b) => {
        b.disabled = true;
        b.classList.add("eliminated");
      });
    } else {
      // Lock Step 1 in Slot 1
      const step0PoolIdx = seqPoolData.findIndex((it) => it.correctIndex === 0);
      if (step0PoolIdx !== -1) {
        seqSelected = [step0PoolIdx];
        seqFirstLocked = true;
        renderSequenceUI();
      }
    }

    updateHud();
  });

  function loadEncounter() {
    const st = STAGES[stageIdx];
    const enc = st[phase];
    const isBoss = phase === "boss";

    locked = false;
    currentAttemptMissed = false;
    superArmed = false;
    seqFirstLocked = false;
    heroPose = "idle";
    heroPoseTimer = 0;
    enemyState = "idle";
    enemyStateTimer = 0;

    updateHud();

    arenaStageTag.textContent = `Fase ${stageIdx + 1} · ${st.topic}`;
    stageTopic.textContent = `${st.icon} ${st.topic}`;
    enemyName.textContent = enc.name;
    questText.innerHTML = enc.question;

    // Enemy HP bar styling (mirrored right-to-left)
    enemyHpBox.classList.toggle("boss", isBoss);
    enemyHpLabel.classList.toggle("boss-text", isBoss);
    enemyTypeShort.textContent = isBoss ? "👑 CHEFE" : "SOLDADO";
    enemyHpText.textContent = isBoss ? "2/2" : "1/1";
    enemyHpFill.className = "hp-fill " + (isBoss ? "arcade-boss" : "arcade-soldier");
    enemyHpFill.style.width = "100%";
    enemyHpTrail.style.width = "100%";

    enemyBadge.className = "enemy-badge " + (isBoss ? "boss" : "soldier");
    enemyBadge.textContent = isBoss ? "👑 Chefe da Fase" : "⚔️ Soldado";

    feedbackBox.className = "feedback-box";

    if (enc.type === "choice") {
      seqArea.style.display = "none";
      optionsList.style.display = "flex";
      optionsList.innerHTML = "";

      const letters = ["A", "B", "C", "D"];
      const shuffledOpts = shuffle(enc.options);
      shuffledOpts.forEach((opt, i) => {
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
      seqPoolData = shuffleNotSorted(
        enc.steps.map((text, idx) => ({ text, correctIndex: idx }))
      );
      seqSelected = [];
      renderSequenceUI();
    }

    // Round start arcade callout!
    SFX.fight();
    showBanner(isBoss ? "BOSS FIGHT!" : `ROUND ${stageIdx + 1} · FIGHT!`, isBoss ? "super" : "");
  }

  function renderSequenceUI(evalMode = null) {
    const enc = STAGES[stageIdx][phase];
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
        else if (evalMode === "err") {
          slot.classList.add(item.correctIndex === i ? "correct" : "wrong");
        }
        const badge = isSuperLocked ? "⚡" : (i + 1);
        slot.innerHTML = `<span class="slot-num">${badge}</span><span>${item.text}</span>`;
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
    if (seqFirstLocked) {
      const lockedIdx = seqSelected[0];
      seqSelected = [lockedIdx];
    } else {
      seqSelected = [];
    }
    renderSequenceUI();
  });

  seqCheckBtn.addEventListener("click", () => {
    if (locked) return;
    const enc = STAGES[stageIdx][phase];
    const allCorrect = seqSelected.every((poolIdx, pos) => seqPoolData[poolIdx].correctIndex === pos);
    renderSequenceUI(allCorrect ? "ok" : "err");
    resolveAnswer(allCorrect, enc);
  });

  function handleChoice(isCorrect, clickedBtn, enc) {
    if (locked) return;
    const allBtns = optionsList.querySelectorAll(".opt-btn");
    if (isCorrect) {
      clickedBtn.classList.add("correct");
      allBtns.forEach((b) => (b.disabled = true));
      resolveAnswer(true, enc);
    } else {
      clickedBtn.classList.add("wrong");
      clickedBtn.disabled = true;
      resolveAnswer(false, enc);
    }
  }

  function resolveAnswer(isCorrect, enc) {
    const st = STAGES[stageIdx];
    const isBoss = phase === "boss";

    if (isCorrect) {
      locked = true;
      const usedSuper = superArmed;
      superArmed = false;

      if (!currentAttemptMissed) {
        firstTryCorrect++;
        totalAnswered++;
      }

      combo++;
      if (!usedSuper) {
        superCharge = Math.min(100, superCharge + 50);
      }

      const basePts = isBoss ? 200 : 100;
      const comboBonus = combo >= 2 ? 25 * combo : 0;
      const superBonus = usedSuper ? 150 : 0;
      const gained = basePts + comboBonus + superBonus;
      score += gained;
      updateHud();

      // Street Fighter Power Strike!
      if (usedSuper) {
        SFX.superBeam();
        triggerSuperFlash();
        triggerShake(true);
        triggerHeroAnim("hero-super", "super", 0.95);
        spawnSuperBeam(st.color);
        spawnHitSpark(aW * 0.78, aH - 64, "#fde047", 1.5);
        spawnBurst(aW * 0.78, aH - 64, st.color, 36);
        showBanner(isBoss ? "SUPER COMBO K.O.!" : st.superName, isBoss ? "ko" : "super");
      } else {
        SFX.hadouken();
        triggerHeroAnim("hero-hadouken", "hadouken", 0.65);
        spawnProjectile("hero", st.color, true);
        if (isBoss) {
          showBanner("K.O.!", "ko");
          window.setTimeout(() => SFX.ko(), 260);
        } else {
          showBanner(st.moveName, "");
        }
      }

      enemyState = "dead";
      enemyStateTimer = 0.85;
      enemyHpFill.style.width = "0%";
      enemyHpTrail.style.width = "0%";
      enemyHpText.textContent = isBoss ? "0/2" : "0/1";
      spawnFloater(usedSuper ? `ULTRA +${gained}` : `+${gained}`, 0.74, 0.34, usedSuper ? "#67e8f9" : "#fde047");

      if (isBoss) completedStages.add(stageIdx);

      feedbackBox.className = "feedback-box visible ok";
      feedbackTitle.textContent = usedSuper
        ? `⚡ ${st.superName} (+${gained} pts)`
        : isBoss
          ? `🎉 K.O.! Chefe derrotado! (+${gained} pts)`
          : `✅ ${st.moveName} (+${gained} pts)`;
      feedbackText.innerHTML = enc.explanation;

      if (isBoss && stageIdx === STAGES.length - 1) {
        nextBtn.textContent = "🏆 Ver Vitória Final!";
      } else if (isBoss) {
        nextBtn.textContent = `Próxima Fase (${stageIdx + 2}/8) ➡️`;
      } else {
        nextBtn.textContent = "👑 Enfrentar o Chefe!";
      }
    } else {
      if (!currentAttemptMissed) {
        currentAttemptMissed = true;
        totalAnswered++;
      }
      combo = 0;
      hearts = Math.max(0, hearts - 1);
      updateHud();
      SFX.miss();
      triggerShake(false);

      enemyState = "attack";
      enemyStateTimer = 0.55;
      triggerHeroAnim("hero-hurt", "hurt", 0.52);
      spawnProjectile("enemy", "#bae6fd", false);
      spawnFloater("-1 ❤️", 0.22, 0.34, "#f87171");
      showBanner("CONTRA-ATAQUE!", "");

      if (hearts <= 0) {
        locked = true;
        window.setTimeout(() => {
          retryModal.classList.add("open");
          retryModal.setAttribute("aria-hidden", "false");
        }, 480);
        return;
      }

      if (enc.type === "sequence") {
        locked = true;
        feedbackBox.className = "feedback-box visible err";
        feedbackTitle.textContent = "❌ Ordem incorreta — tente de novo!";
        feedbackText.innerHTML = "Dica: observe bem qual etapa ativa ou inicia o processo. Clique abaixo para reorganizar!";
        nextBtn.textContent = "🔄 Reorganizar etapas";
      } else {
        feedbackBox.className = "feedback-box visible err";
        feedbackTitle.textContent = "❌ Quase! Escolha outra alternativa.";
        feedbackText.innerHTML = "O inimigo contra-atacou com uma rajada gelada, mas você ainda pode acertar!";
        nextBtn.textContent = "👍 Continuar tentando";
      }
    }
  }

  nextBtn.addEventListener("click", () => {
    SFX.tap();
    const enc = STAGES[stageIdx][phase];
    if (!locked) {
      feedbackBox.classList.remove("visible");
      return;
    }

    if (enc.type === "sequence" && feedbackBox.classList.contains("err")) {
      locked = false;
      if (seqFirstLocked) {
        const lockedIdx = seqSelected[0];
        seqSelected = [lockedIdx];
      } else {
        seqSelected = [];
      }
      feedbackBox.classList.remove("visible");
      renderSequenceUI();
      updateSuperButton();
      return;
    }

    if (phase === "soldier") {
      phase = "boss";
      loadEncounter();
    } else if (stageIdx < STAGES.length - 1) {
      stageIdx++;
      phase = "soldier";
      loadEncounter();
    } else {
      showVictory();
    }
  });

  /* -------------------------------------------------------------
   * 8. Stage Map & Retry Modals
   * ------------------------------------------------------------- */
  function openMap() {
    mapGrid.innerHTML = "";
    STAGES.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isDone = completedStages.has(idx);
      const isCurr = idx === stageIdx;
      btn.className = "map-node" + (isDone ? " done" : "") + (isCurr ? " current" : "");
      const status = isDone ? "✅" : (isCurr ? "▶️" : "⚔️");
      btn.innerHTML = `
        <div class="map-node-top">
          <span>${st.icon} Fase ${idx + 1}</span>
          <span>${status}</span>
        </div>
        <div class="map-node-name">${st.topic}</div>
      `;
      btn.addEventListener("click", () => {
        SFX.tap();
        stageIdx = idx;
        phase = "soldier";
        closeMap();
        retryModal.classList.remove("open");
        retryModal.setAttribute("aria-hidden", "true");
        showScreen(playScreen);
        loadEncounter();
      });
      mapGrid.appendChild(btn);
    });
    mapModal.classList.add("open");
    mapModal.setAttribute("aria-hidden", "false");
  }
  function closeMap() {
    mapModal.classList.remove("open");
    mapModal.setAttribute("aria-hidden", "true");
  }
  mapBtn.addEventListener("click", () => { SFX.tap(); openMap(); });
  mapCloseBtn.addEventListener("click", closeMap);
  mapModal.addEventListener("click", (e) => { if (e.target === mapModal) closeMap(); });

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
    openMap();
  });

  /* -------------------------------------------------------------
   * 9. Start, Victory & WhatsApp Share
   * ------------------------------------------------------------- */
  function startNewGame() {
    stageIdx = 0;
    phase = "soldier";
    hearts = MAX_HEARTS;
    score = 0;
    combo = 0;
    superCharge = 50;
    superArmed = false;
    totalAnswered = 0;
    firstTryCorrect = 0;
    completedStages.clear();
    showScreen(playScreen);
    loadEncounter();
  }

  startGameBtn.addEventListener("click", startNewGame);
  playAgainBtn.addEventListener("click", () => {
    SFX.tap();
    showScreen(titleScreen);
  });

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
    statStages.textContent = `${completedStages.size}/${STAGES.length}`;
    copyToast.textContent = "";
    showScreen(victoryScreen);
    spawnVictoryFireworks();
  }

  shareWhatsappBtn.addEventListener("click", async () => {
    const cleanUrl = window.location.origin + window.location.pathname;
    const acc = totalAnswered > 0 ? Math.round((firstTryCorrect / totalAnswered) * 100) : 100;
    const msg = [
      "🎄⚗️ Completei a *Missão Natal Químico* (8/8 fases)!",
      `⭐ Pontuação: ${score} pts`,
      `🎯 Precisão de 1ª tentativa: ${acc}%`,
      `🏅 Patente: ${victoryRank.textContent.replace("🏅 ", "")}`,
      "",
      "Quero ver a equipe toda dando K.O. no Dr. Divergência Numérica! 😄",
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
      copyToast.textContent = "✅ Resultado copiado! Agora é só colar no WhatsApp!";
      SFX.tap();
    } catch {
      copyToast.textContent = "Não foi possível copiar automaticamente.";
    }
  });

  /* -------------------------------------------------------------
   * 10. Ambient Winter Background Canvas (#bgCanvas)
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

  for (let i = 0; i < 85; i++) {
    bgStars.push({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.6 + Math.random() * 1.6,
      p: Math.random() * Math.PI * 2,
      s: 0.8 + Math.random() * 1.7
    });
  }
  resizeBg();
  for (let i = 0; i < 60; i++) {
    bgSnow.push({
      x: Math.random() * bgW,
      y: Math.random() * bgH,
      r: 1 + Math.random() * 2.4,
      vy: 16 + Math.random() * 28,
      vx: (Math.random() - 0.5) * 12,
      d: Math.random() * Math.PI * 2,
      a: 0.3 + Math.random() * 0.5
    });
  }
  window.addEventListener("resize", resizeBg);

  function spawnVictoryFireworks() {
    for (let k = 0; k < 4; k++) {
      window.setTimeout(() => {
        const cx = bgW * (0.2 + Math.random() * 0.6);
        const cy = bgH * (0.14 + Math.random() * 0.32);
        const pal = ["#fde047", "#67e8f9", "#86efac", "#f9a8d4", "#fb923c"];
        const c = pal[k % pal.length];
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * Math.PI * 2;
          const spd = 60 + Math.random() * 100;
          bgFireworks.push({
            x: cx, y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            color: c,
            life: 0,
            max: 1.2 + Math.random() * 0.4
          });
        }
      }, k * 360);
    }
  }

  /* -------------------------------------------------------------
   * 11. 2D Street Fighter Battle Arena Renderer (#battleCanvas)
   * ------------------------------------------------------------- */
  const bCanvas = document.getElementById("battleCanvas");
  const bCtx = bCanvas.getContext("2d");
  let aW = 360, aH = 240, aDpr = 1;

  function resizeArena() {
    const rect = bCanvas.parentElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    aDpr = Math.min(window.devicePixelRatio || 1, 2);
    aW = rect.width;
    aH = rect.height;
    bCanvas.width = Math.floor(aW * aDpr);
    bCanvas.height = Math.floor(aH * aDpr);
  }
  window.addEventListener("resize", resizeArena);

  function spawnProjectile(from, color, isWave = true) {
    const isHero = from === "hero";
    projectiles.push({
      x: isHero ? aW * 0.25 : aW * 0.72,
      y: aH - 60,
      targetX: isHero ? aW * 0.77 : aW * 0.19,
      from,
      color,
      isWave,
      progress: 0
    });
  }

  function spawnSuperBeam(color) {
    superBeams.push({
      startX: aW * 0.24,
      endX: aW * 0.84,
      y: aH - 60,
      color,
      life: 0,
      max: 0.78
    });
  }

  function spawnHitSpark(x, y, color, scale = 1) {
    hitSparks.push({ x, y, color, scale, life: 0, max: 0.34 });
  }

  function spawnBurst(x, y, color, count = 22) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        r: 2 + Math.random() * 3.4,
        color,
        life: 0,
        max: 0.48 + Math.random() * 0.45
      });
    }
  }

  function spawnFloater(text, nx, ny, color) {
    floaters.push({ text, nx, ny, color, life: 0, max: 1.1 });
  }

  function drawDiagram(c, kind, t, color) {
    const cx = aW * 0.50;
    const cy = aH * 0.46;
    const s = Math.min(aW * 0.13, aH * 0.22);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.globalAlpha = 0.24;
    c.lineWidth = 2;

    if (kind === "organic") {
      c.rotate(Math.sin(t * 0.8) * 0.12);
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * s;
        const py = Math.sin(a) * s;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(0, 0, s * 0.58, 0, Math.PI * 2);
      c.stroke();
    } else if (kind === "colligative") {
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i / 6) * Math.PI * 2 + t * 0.2);
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(0, -s * 1.05);
        c.moveTo(0, -s * 0.65); c.lineTo(-s * 0.22, -s * 0.85);
        c.moveTo(0, -s * 0.65); c.lineTo(s * 0.22, -s * 0.85);
        c.stroke();
        c.restore();
      }
    } else if (kind === "rankine") {
      const w = s * 1.5, h = s * 0.9;
      c.strokeRect(-w / 2, -h / 2, w, h);
      const prog = (t * 0.45) % 4;
      let bx = -w / 2, by = h / 2;
      if (prog < 1) { bx = -w / 2; by = h / 2 - prog * h; }
      else if (prog < 2) { bx = -w / 2 + (prog - 1) * w; by = -h / 2; }
      else if (prog < 3) { bx = w / 2; by = -h / 2 + (prog - 2) * h; }
      else { bx = w / 2 - (prog - 3) * w; by = h / 2; }
      c.globalAlpha = 0.62;
      c.beginPath(); c.arc(bx, by, 5, 0, Math.PI * 2); c.fill();
    } else if (kind === "op1") {
      c.strokeRect(-s * 0.7, -s * 0.9, s * 1.4, s * 1.8);
      for (let i = 0; i < 6; i++) {
        const big = i % 2 === 0;
        const speed = big ? 0.55 : 0.22;
        const py = -s * 0.75 + (((t * speed + i * 0.27) % 1) * s * 1.45);
        const px = -s * 0.48 + (i / 5) * s * 0.96;
        c.beginPath(); c.arc(px, py, big ? 4.5 : 2.5, 0, Math.PI * 2); c.fill();
      }
    } else if (kind === "op2") {
      const w = s * 1.7;
      c.strokeStyle = "#f87171";
      c.beginPath(); c.moveTo(-w / 2, -s * 0.3); c.lineTo(w / 2, -s * 0.3); c.stroke();
      const hotX = -w / 2 + ((t * 0.65) % 1) * w;
      c.fillStyle = "#f87171";
      c.beginPath(); c.arc(hotX, -s * 0.3, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#38bdf8";
      c.beginPath(); c.moveTo(-w / 2, s * 0.3); c.lineTo(w / 2, s * 0.3); c.stroke();
      const coldX = w / 2 - ((t * 0.65) % 1) * w;
      c.fillStyle = "#38bdf8";
      c.beginPath(); c.arc(coldX, s * 0.3, 4, 0, Math.PI * 2); c.fill();
    } else if (kind === "op3") {
      const sz = s * 1.05;
      c.strokeRect(-sz, -sz, sz * 2, sz * 2);
      c.beginPath(); c.moveTo(-sz, sz); c.lineTo(sz, -sz); c.stroke();
      c.beginPath(); c.moveTo(-sz, sz); c.quadraticCurveTo(-sz * 0.25, -sz * 0.85, sz, -sz); c.stroke();
      c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(0, sz); c.lineTo(0, -sz * 0.6); c.stroke();
      c.setLineDash([]);
    } else if (kind === "reactors") {
      c.beginPath(); c.arc(-s * 0.55, 0, s * 0.48, 0, Math.PI * 2); c.stroke();
      const ang = t * 3;
      c.beginPath();
      c.moveTo(-s * 0.55 - Math.cos(ang) * s * 0.28, -Math.sin(ang) * s * 0.14);
      c.lineTo(-s * 0.55 + Math.cos(ang) * s * 0.28, Math.sin(ang) * s * 0.14);
      c.stroke();
      c.strokeRect(s * 0.08, -s * 0.28, s * 1.05, s * 0.56);
    } else if (kind === "numeric") {
      const n = 5, w = s * 1.9;
      c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke();
      for (let i = 0; i < n; i++) {
        const px = -w / 2 + (i / (n - 1)) * w;
        const h = Math.sin(t * 2.4 - i * 0.85) * s * 0.45;
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, -h); c.stroke();
        c.beginPath(); c.arc(px, -h, 4.5, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }

  /* Draws the Hero's cute 2D chibi Street Fighter karate/lab-coat body under the HTML avatar head */
  function drawHeroBody(c, st, t) {
    const hx = aW * 0.175;
    const baseY = aH - 22;
    const bob = heroPose === "idle" ? Math.sin(t * 6.8) * 3 : 0;
    const lean = heroPose === "hadouken" ? 12 : (heroPose === "super" ? 10 : (heroPose === "hurt" ? -10 : 0));
    const isSuperVisual = heroPose === "super" || superArmed;

    c.save();
    c.translate(hx + lean, baseY + bob);

    // Shadow
    c.fillStyle = "rgba(2, 8, 23, 0.48)";
    c.beginPath();
    c.ellipse(0, 2 - bob, 26, 7, 0, 0, Math.PI * 2);
    c.fill();

    // Super Golden-Cyan Aura Flames (when armed or firing Super!)
    if (isSuperVisual) {
      for (let i = 0; i < 3; i++) {
        const flicker = Math.sin(t * 16 + i * 2.1) * 5;
        const grad = c.createRadialGradient(0, -48, 8, 0, -48, 56 + flicker);
        grad.addColorStop(0, "rgba(253, 224, 71, 0.52)");
        grad.addColorStop(0.5, "rgba(103, 232, 249, 0.25)");
        grad.addColorStop(1, "rgba(103, 232, 249, 0)");
        c.fillStyle = grad;
        c.beginPath();
        c.ellipse(0, -52, 46 + flicker * 0.5, 68 + flicker, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Flowing red headband ribbons trailing behind the head
    c.save();
    c.strokeStyle = "#ef4444";
    c.lineWidth = 4.5;
    c.lineCap = "round";
    const wave1 = Math.sin(t * 9) * 5;
    const wave2 = Math.cos(t * 10) * 6;
    c.beginPath();
    c.moveTo(-18, -82);
    c.quadraticCurveTo(-34, -84 + wave1, -48, -74 + wave2);
    c.stroke();
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-16, -77);
    c.quadraticCurveTo(-32, -74 + wave2, -44, -62 + wave1);
    c.stroke();
    c.restore();

    // Legs (wide Street Fighter stance!)
    const stanceW = (heroPose === "hadouken" || heroPose === "super") ? 17 : 12;
    c.strokeStyle = "#1e293b";
    c.lineWidth = 10;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-7, -26); c.lineTo(-stanceW, -4);
    c.moveTo( 7, -26); c.lineTo( stanceW + 4, -4);
    c.stroke();

    // Boots/feet
    c.fillStyle = "#b91c1c";
    c.beginPath(); c.ellipse(-stanceW - 2, -2, 8, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(stanceW + 6, -2, 8, 4.5, 0, 0, Math.PI * 2); c.fill();

    // White karate / lab-coat torso
    c.fillStyle = "#f8fafc";
    c.strokeStyle = "#334155";
    c.lineWidth = 2;
    c.beginPath();
    if (c.roundRect) c.roundRect(-16, -58, 32, 34, 8);
    else c.rect(-16, -58, 32, 34);
    c.fill();
    c.stroke();

    // Lab coat / gi lapels
    c.strokeStyle = "#94a3b8";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-6, -56); c.lineTo(2, -38);
    c.moveTo( 6, -56); c.lineTo(-2, -38);
    c.stroke();

    // Festive red-and-gold martial arts belt
    c.fillStyle = "#dc2626";
    c.fillRect(-16, -37, 32, 7);
    c.fillStyle = "#ffd86b";
    c.fillRect(-4, -38, 8, 9);

    // Arms & Fighting Gloves!
    c.strokeStyle = "#f8fafc";
    c.lineWidth = 7;
    c.lineCap = "round";
    if (heroPose === "hadouken" || heroPose === "super") {
      // Thrust forward firing energy!
      c.beginPath();
      c.moveTo(8, -48); c.lineTo(30, -40);
      c.moveTo(-2, -46); c.lineTo(26, -34);
      c.stroke();
      // Gloves
      c.fillStyle = "#dc2626";
      c.beginPath(); c.arc(32, -40, 7, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(28, -34, 6.5, 0, Math.PI * 2); c.fill();
      // Charging energy orb right at hands
      const orbR = isSuperVisual ? 15 + Math.sin(t * 20) * 3 : 9;
      const og = c.createRadialGradient(38, -38, 1, 38, -38, orbR);
      og.addColorStop(0, "#ffffff");
      og.addColorStop(0.5, st.color);
      og.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = og;
      c.beginPath(); c.arc(38, -38, orbR, 0, Math.PI * 2); c.fill();
    } else if (heroPose === "hurt") {
      c.beginPath();
      c.moveTo(-10, -48); c.lineTo(-22, -56);
      c.moveTo( 10, -48); c.lineTo(20, -60);
      c.stroke();
      c.fillStyle = "#dc2626";
      c.beginPath(); c.arc(-23, -57, 6.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(21, -61, 6.5, 0, Math.PI * 2); c.fill();
    } else {
      // Classic rhythmic Street Fighter guard stance
      const pump = Math.sin(t * 7.5) * 3;
      c.beginPath();
      c.moveTo(-12, -48); c.lineTo(4, -46 + pump);
      c.moveTo( 12, -48); c.lineTo(22, -54 - pump);
      c.stroke();
      c.fillStyle = "#dc2626";
      c.beginPath(); c.arc(6, -46 + pump, 6.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(24, -55 - pump, 6.5, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  }

  /* Draws the Rival/Boss with Street Fighter fighting gloves, aura & KO knockback */
  function drawEnemy(c, st, isBoss, t) {
    if (enemyState === "dead" && enemyStateTimer <= 0) return;

    let ex = aW * 0.79;
    const baseY = aH - 22;
    const bounce = enemyState === "idle" ? Math.sin(t * (isBoss ? 5.2 : 6.0)) * (isBoss ? 5 : 3.5) : 0;
    const r = Math.min(aW * (isBoss ? 0.095 : 0.078), aH * (isBoss ? 0.165 : 0.135));
    let scale = 1;
    let rot = 0;

    if (enemyState === "dead") {
      const k = 1 - enemyStateTimer / 0.85;
      ex += k * 46;
      rot = k * 0.75;
      scale = Math.max(0.12, enemyStateTimer / 0.85);
    } else if (enemyState === "attack") {
      ex -= 22;
    }

    c.save();
    c.translate(ex, baseY - r * 1.32 + bounce);
    c.rotate(rot);
    c.scale(scale, scale);

    // Ground shadow
    c.save();
    c.fillStyle = "rgba(2, 8, 23, 0.45)";
    c.beginPath();
    c.ellipse(0, r * 1.32 - bounce, r * 1.12, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    const enc = st[phase];

    // Boss golden menacing aura
    if (isBoss) {
      const aura = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.0);
      aura.addColorStop(0, "rgba(255, 216, 107, 0.45)");
      aura.addColorStop(1, "rgba(255, 216, 107, 0)");
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, 0, r * 2.0, 0, Math.PI * 2); c.fill();
    }

    // Little fighter feet
    c.fillStyle = "#1e293b";
    c.beginPath(); c.ellipse(-r * 0.45, r * 1.18, r * 0.3, r * 0.18, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse( r * 0.42, r * 1.18, r * 0.3, r * 0.18, 0, 0, Math.PI * 2); c.fill();

    // Round body
    const bodyGrad = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.18);
    bodyGrad.addColorStop(0, "#ffffff");
    bodyGrad.addColorStop(0.28, enc.bodyColor);
    bodyGrad.addColorStop(1, "#0f172a");
    c.fillStyle = bodyGrad;
    c.beginPath(); c.arc(0, r * 0.08, r * 1.02, 0, Math.PI * 2); c.fill();
    c.strokeStyle = isBoss ? "#ffd86b" : "rgba(255,255,255,0.6)";
    c.lineWidth = isBoss ? 3 : 2;
    c.stroke();

    // Martial arts scarf/belt
    c.fillStyle = enc.accent;
    c.beginPath();
    if (c.roundRect) c.roundRect(-r * 0.78, r * 0.42, r * 1.56, r * 0.28, 6);
    else c.rect(-r * 0.78, r * 0.42, r * 1.56, r * 0.28);
    c.fill();

    // Raised boxing gloves facing left (toward Hero!)
    const glovePump = Math.sin(t * 7.2) * 3;
    const gx = enemyState === "attack" ? -r * 1.48 : -r * 1.02;
    c.fillStyle = isBoss ? "#f59e0b" : "#38bdf8";
    c.strokeStyle = "#0f172a";
    c.lineWidth = 2;
    c.beginPath(); c.arc(gx, r * 0.05 + glovePump, r * 0.34, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(gx + r * 0.28, r * 0.34 - glovePump, r * 0.30, 0, Math.PI * 2); c.fill(); c.stroke();

    // Eyes
    c.fillStyle = "#0f172a";
    c.beginPath(); c.arc(-r * 0.32, -r * 0.08, r * 0.13, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc( r * 0.26, -r * 0.08, r * 0.13, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.arc(-r * 0.36, -r * 0.12, r * 0.05, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc( r * 0.22, -r * 0.12, r * 0.05, 0, Math.PI * 2); c.fill();

    // Fierce brows
    c.strokeStyle = isBoss ? "#fde047" : "#0f172a";
    c.lineWidth = 2.6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-r * 0.50, -r * 0.32); c.lineTo(-r * 0.16, -r * 0.20);
    c.moveTo( r * 0.44, -r * 0.32); c.lineTo( r * 0.10, -r * 0.20);
    c.stroke();

    // Mouth
    c.strokeStyle = "#0f172a";
    c.lineWidth = 2.2;
    c.beginPath();
    if (enemyState === "dead") {
      c.arc(-r * 0.02, r * 0.26, r * 0.18, 0, Math.PI * 2);
    } else if (isBoss) {
      c.arc(-r * 0.02, r * 0.26, r * 0.18, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      c.arc(-r * 0.02, r * 0.10, r * 0.15, Math.PI * 0.15, Math.PI * 0.85);
    }
    c.stroke();

    // Santa Hat (Soldier) or Golden Crown (Boss)
    if (isBoss) {
      c.fillStyle = "#ffd86b";
      c.strokeStyle = "#b45309";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-r * 0.56, -r * 0.72);
      c.lineTo(-r * 0.62, -r * 1.38);
      c.lineTo(-r * 0.20, -r * 1.04);
      c.lineTo(0, -r * 1.52);
      c.lineTo(r * 0.20, -r * 1.04);
      c.lineTo(r * 0.62, -r * 1.38);
      c.lineTo(r * 0.56, -r * 0.72);
      c.closePath();
      c.fill();
      c.stroke();
    } else {
      c.fillStyle = "#dc2626";
      c.beginPath();
      c.moveTo(-r * 0.66, -r * 0.62);
      c.quadraticCurveTo(0, -r * 1.58, r * 0.78, -r * 0.98);
      c.lineTo(r * 0.66, -r * 0.62);
      c.closePath();
      c.fill();
      c.fillStyle = "#f8fafc";
      c.beginPath();
      if (c.roundRect) c.roundRect(-r * 0.72, -r * 0.74, r * 1.44, r * 0.24, 8);
      else c.rect(-r * 0.72, -r * 0.74, r * 1.44, r * 0.24);
      c.fill();
      c.beginPath(); c.arc(r * 0.80, -r * 1.00, r * 0.18, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  }

  let lastFrame = performance.now();
  let tAccum = 0;

  function tick(ts) {
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    tAccum += dt;

    // --- Background Canvas ---
    bgCtx.save();
    bgCtx.scale(bgDpr, bgDpr);
    const sky = bgCtx.createLinearGradient(0, 0, 0, bgH);
    sky.addColorStop(0, "#050b1a");
    sky.addColorStop(0.52, "#0c1d3d");
    sky.addColorStop(1, "#12264a");
    bgCtx.fillStyle = sky;
    bgCtx.fillRect(0, 0, bgW, bgH);

    for (const s of bgStars) {
      const a = 0.35 + 0.55 * Math.sin(tAccum * s.s + s.p);
      bgCtx.fillStyle = `rgba(255,250,232,${a.toFixed(3)})`;
      bgCtx.beginPath(); bgCtx.arc(s.x * bgW, s.y * bgH, s.r, 0, Math.PI * 2); bgCtx.fill();
    }
    for (const f of bgSnow) {
      f.d += dt * 1.1;
      f.x += (f.vx + Math.sin(f.d) * 10) * dt;
      f.y += f.vy * dt;
      if (f.y > bgH + 8) { f.y = -8; f.x = Math.random() * bgW; }
      if (f.x > bgW + 8) f.x = -8;
      if (f.x < -8) f.x = bgW + 8;
      bgCtx.fillStyle = `rgba(255,255,255,${f.a.toFixed(3)})`;
      bgCtx.beginPath(); bgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2); bgCtx.fill();
    }
    for (let i = bgFireworks.length - 1; i >= 0; i--) {
      const p = bgFireworks[i];
      p.life += dt;
      p.vx *= 0.98;
      p.vy = p.vy * 0.98 + 65 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = Math.max(0, 1 - p.life / p.max);
      bgCtx.globalAlpha = a;
      bgCtx.fillStyle = p.color;
      bgCtx.beginPath(); bgCtx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); bgCtx.fill();
      bgCtx.globalAlpha = 1;
      if (p.life >= p.max) bgFireworks.splice(i, 1);
    }
    bgCtx.restore();

    // --- Battle Arena Canvas ---
    if (playScreen.classList.contains("active")) {
      if (bCanvas.width === 0 || Math.abs(bCanvas.clientWidth - aW) > 2) resizeArena();

      if (heroPoseTimer > 0) {
        heroPoseTimer = Math.max(0, heroPoseTimer - dt);
        if (heroPoseTimer <= 0 && !superArmed) heroPose = "idle";
      }
      if (enemyStateTimer > 0) {
        enemyStateTimer = Math.max(0, enemyStateTimer - dt);
        if (enemyStateTimer <= 0 && enemyState === "attack") enemyState = "idle";
      }

      const st = STAGES[stageIdx];
      bCtx.save();
      bCtx.scale(aDpr, aDpr);

      // Night dojo / lab sky
      const ag = bCtx.createLinearGradient(0, 0, 0, aH);
      ag.addColorStop(0, "#050d20");
      ag.addColorStop(0.6, "#10264c");
      ag.addColorStop(1, "#1c3866");
      bCtx.fillStyle = ag;
      bCtx.fillRect(0, 0, aW, aH);

      // Subtle aurora tint colored by current discipline
      const aur = bCtx.createRadialGradient(aW * 0.5, aH * 0.34, 10, aW * 0.5, aH * 0.34, aW * 0.58);
      aur.addColorStop(0, st.color + "38");
      aur.addColorStop(1, "rgba(0,0,0,0)");
      bCtx.fillStyle = aur;
      bCtx.fillRect(0, 0, aW, aH);

      // Snowy arena floor ledge
      bCtx.beginPath();
      bCtx.moveTo(0, aH);
      bCtx.lineTo(0, aH - 30);
      bCtx.quadraticCurveTo(aW * 0.5, aH - 38, aW, aH - 28);
      bCtx.lineTo(aW, aH);
      bCtx.closePath();
      const sg = bCtx.createLinearGradient(0, aH - 38, 0, aH);
      sg.addColorStop(0, "#dceaf7");
      sg.addColorStop(1, "#6b8fb8");
      bCtx.fillStyle = sg;
      bCtx.fill();

      // Animated live schematic diagram for current stage
      drawDiagram(bCtx, st.diagram, tAccum, st.color);

      // Hero Street Fighter body (below HTML head) & Rival/Boss
      drawHeroBody(bCtx, st, tAccum);
      drawEnemy(bCtx, st, phase === "boss", tAccum);

      // Full-span crackling SUPER COMBO BEAM!
      for (let i = superBeams.length - 1; i >= 0; i--) {
        const bm = superBeams[i];
        bm.life += dt;
        const p = bm.life / bm.max;
        const alpha = p < 0.72 ? 1 : Math.max(0, (1 - p) / 0.28);
        const thick = (32 + Math.sin(tAccum * 42) * 7) * (p < 0.8 ? 1 : (1 - p) / 0.2);

        bCtx.save();
        bCtx.globalAlpha = alpha;
        // outer plasma glow
        const bgBeam = bCtx.createLinearGradient(0, bm.y - thick, 0, bm.y + thick);
        bgBeam.addColorStop(0, "rgba(0,0,0,0)");
        bgBeam.addColorStop(0.28, bm.color);
        bgBeam.addColorStop(0.5, "#ffffff");
        bgBeam.addColorStop(0.72, bm.color);
        bgBeam.addColorStop(1, "rgba(0,0,0,0)");
        bCtx.fillStyle = bgBeam;
        bCtx.fillRect(bm.startX, bm.y - thick, bm.endX - bm.startX, thick * 2);

        // jagged crackling lightning arcs inside beam
        bCtx.strokeStyle = "#fde047";
        bCtx.lineWidth = 2.5;
        bCtx.beginPath();
        bCtx.moveTo(bm.startX, bm.y);
        for (let seg = 1; seg <= 10; seg++) {
          const lx = bm.startX + ((bm.endX - bm.startX) * seg) / 10;
          const ly = bm.y + (Math.random() - 0.5) * thick * 0.9;
          bCtx.lineTo(lx, ly);
        }
        bCtx.stroke();

        // expanding shockwave ring at muzzle
        bCtx.strokeStyle = "#ffffff";
        bCtx.lineWidth = 3;
        bCtx.beginPath();
        bCtx.ellipse(bm.startX + 10, bm.y, 10 + p * 18, thick * 0.95, 0, 0, Math.PI * 2);
        bCtx.stroke();
        bCtx.restore();

        if (bm.life >= bm.max) superBeams.splice(i, 1);
      }

      // Hadouken Energy Wave & Enemy Counter-Attack Orbs
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.progress += dt * 3.1;
        const clamped = Math.min(1, pr.progress);
        const px = pr.x + (pr.targetX - pr.x) * clamped;
        const py = pr.y;

        bCtx.save();
        bCtx.translate(px, py);
        if (pr.isWave) {
          // Iconic crescent Hadouken wave!
          const g = bCtx.createRadialGradient(-4, 0, 2, 0, 0, 24);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.45, pr.color);
          g.addColorStop(1, "rgba(0,0,0,0)");
          bCtx.fillStyle = g;
          bCtx.beginPath(); bCtx.arc(0, 0, 24, 0, Math.PI * 2); bCtx.fill();

          bCtx.strokeStyle = "#ffffff";
          bCtx.lineWidth = 3.5;
          bCtx.beginPath();
          bCtx.arc(-3, 0, 14, -Math.PI * 0.55, Math.PI * 0.55);
          bCtx.stroke();
        } else {
          // Icy enemy snowball counter-attack
          bCtx.fillStyle = "#e0f2fe";
          bCtx.shadowColor = "#38bdf8";
          bCtx.shadowBlur = 14;
          bCtx.beginPath(); bCtx.arc(0, 0, 11, 0, Math.PI * 2); bCtx.fill();
        }
        bCtx.restore();

        if (pr.progress >= 1) {
          spawnHitSpark(pr.targetX, py, pr.color, pr.isWave ? 1.15 : 0.85);
          spawnBurst(pr.targetX, py, pr.color, 26);
          if (pr.isWave) triggerShake(false);
          projectiles.splice(i, 1);
        }
      }

      // Street Fighter cross hit-sparks!
      for (let i = hitSparks.length - 1; i >= 0; i--) {
        const hs = hitSparks[i];
        hs.life += dt;
        const p = hs.life / hs.max;
        const r = (14 + p * 36) * hs.scale;
        bCtx.save();
        bCtx.translate(hs.x, hs.y);
        bCtx.globalAlpha = Math.max(0, 1 - p);
        bCtx.strokeStyle = "#ffffff";
        bCtx.lineWidth = 4 * (1 - p) + 1;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI + p * 0.4;
          bCtx.beginPath();
          bCtx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
          bCtx.lineTo( Math.cos(a) * r,  Math.sin(a) * r);
          bCtx.stroke();
        }
        bCtx.restore();
        if (hs.life >= hs.max) hitSparks.splice(i, 1);
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        const a = Math.max(0, 1 - p.life / p.max);
        bCtx.globalAlpha = a;
        bCtx.fillStyle = p.color;
        bCtx.beginPath(); bCtx.arc(p.x, p.y, p.r * a + 0.6, 0, Math.PI * 2); bCtx.fill();
        bCtx.globalAlpha = 1;
        if (p.life >= p.max) particles.splice(i, 1);
      }

      // Floating damage/score popups
      for (let i = floaters.length - 1; i >= 0; i--) {
        const fl = floaters[i];
        fl.life += dt;
        const a = Math.max(0, 1 - fl.life / fl.max);
        const fx = fl.nx * aW;
        const fy = fl.ny * aH - fl.life * 46;
        bCtx.save();
        bCtx.globalAlpha = a;
        bCtx.font = 'italic 900 18px "Nunito", sans-serif';
        bCtx.textAlign = "center";
        bCtx.fillStyle = "#000";
        bCtx.fillText(fl.text, fx + 1.5, fy + 1.5);
        bCtx.fillStyle = fl.color;
        bCtx.fillText(fl.text, fx, fy);
        bCtx.restore();
        if (fl.life >= fl.max) floaters.splice(i, 1);
      }

      bCtx.restore();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
