/* -------------------------------------------------------------------
 * Missão Natal Químico — Acervo Progressivo (32 Desafios em 8 Temas)
 * Estrutura por tema:
 *   soldier1  -> 🟢 Nível 1 (Fácil · Fundamento)
 *   soldier2  -> 🟡 Nível 2 (Médio · Equação / Raciocínio)
 *   boss      -> 👑 Nível 3 (Chefe da Matéria · 2 HP = 2 rodadas profundas)
 *
 * Para colocar o professor da matéria como Chefe no futuro:
 * basta preencher `bossAvatarId: 1..9` no tema correspondente!
 * (Deixe `null` para usar o Chefe temático em 2D.)
 * ------------------------------------------------------------------- */
window.NATAL_STAGES = [
  {
    id: 0,
    topic: "Química Orgânica",
    shortName: "Orgânica",
    worldName: "Vale das Moléculas",
    icon: "🧪",
    diagram: "organic",
    color: "#a78bfa",
    moveName: "HADOUKEN DE WALDEN!",
    superName: "⚡ ULTRA ESTERIFICAÇÃO!",
    bossAvatarId: null,
    soldier1: {
      name: "Aprendiz Nucleófilo",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#dbeafe",
      accent: "#7c3aed",
      question: "Na reação <strong>CH<sub>3</sub>Br + OH<sup>−</sup> → CH<sub>3</sub>OH + Br<sup>−</sup></strong>, quem atua como <strong>nucleófilo</strong> e qual átomo é o centro <strong>eletrofílico</strong>?",
      hint: "Nucleófilo = 'amigo de núcleo' (rico em elétrons, geralmente com carga negativa ou par livre). Eletrófilo = deficiente em elétrons (δ<sup>+</sup>).",
      options: [
        { text: "OH<sup>−</sup> é o nucleófilo e o carbono ligado ao Br (δ<sup>+</sup>) é o eletrófilo", correct: true },
        { text: "CH<sub>3</sub>Br é o nucleófilo e o íon OH<sup>−</sup> recebe o par de elétrons", correct: false },
        { text: "O brometo (Br<sup>−</sup>) ataca o OH<sup>−</sup> para iniciar a reação", correct: false },
        { text: "Não há polarização na ligação C–Br, pois têm eletronegatividades iguais", correct: false }
      ],
      explanation: "O íon hidróxido (OH<sup>−</sup>) doa um par de elétrons ao carbono parcialmente positivo (δ<sup>+</sup>) ligado ao bromo, mais eletronegativo."
    },
    soldier2: {
      name: "Boneco de Neve Eletrofílico",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#c4b5fd",
      accent: "#5b21b6",
      question: "Evoluindo o raciocínio: em uma substituição nucleofílica bimolecular (<strong>S<sub>N</sub>2</strong>) realizada em um carbono quiral, quais são o efeito estereoquímico e a lei de velocidade característicos?",
      hint: "S<sub>N</sub>2 é concertada (1 etapa): o nucleófilo ataca por trás enquanto o grupo abandonador sai. Pense em um guarda-chuva virando ao vento!",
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
      bodyColor: "#7c3aed",
      accent: "#fbbf24",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Por que o haleto terciário <strong>(CH<sub>3</sub>)<sub>3</sub>C–Br</strong> reage preferencialmente por <strong>S<sub>N</sub>1</strong> e praticamente <em>não</em> sofre <strong>S<sub>N</sub>2</strong>?",
          hint: "Compare o espaço ao redor do carbono para um ataque traseiro e a estabilidade do carbocátion formado.",
          options: [
            { text: "O impedimento estérico bloqueia o ataque traseiro da S<sub>N</sub>2, e os 3 grupos alquila estabilizam o carbocátion terciário", correct: true },
            { text: "A ligação C–Br é muito mais forte no haleto terciário que no metílico", correct: false },
            { text: "Grupos metila retiram elétrons por indução, tornando o carbono mais positivo para a S<sub>N</sub>2", correct: false },
            { text: "Haletos terciários não conseguem formar carbocátions em solventes polares próticos", correct: false }
          ],
          explanation: "Na S<sub>N</sub>2 os três grupos –CH<sub>3</sub> impedem estericamente o ataque traseiro. Já na S<sub>N</sub>1, a saída do Br<sup>−</sup> gera um carbocátion terciário altamente estabilizado por hiperconjugação e efeito indutivo."
        },
        {
          type: "sequence",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Para liberar o aroma natalino dos ésteres, ordene as 4 etapas clássicas da <strong>Esterificação de Fischer</strong> (ácido carboxílico + álcool, catalisada por H<sup>+</sup>):",
          hint: "Comece ativando a carbonila com o catalisador ácido (H<sup>+</sup>) e termine regenerando esse mesmo H<sup>+</sup>.",
          steps: [
            "Protonação da carbonila pelo H<sup>+</sup> (aumenta a eletrofilicidade)",
            "Ataque nucleofílico do álcool formando o intermediário tetraédrico",
            "Transferência de próton e eliminação de H<sub>2</sub>O",
            "Desprotonação final regenerando H<sup>+</sup> e formando o éster"
          ],
          explanation: "A catálise ácida ativa a carbonila, permite o ataque do álcool, promove a saída da água como bom grupo abandonador e regenera o catalisador H<sup>+</sup> ao final."
        }
      ]
    }
  },
  {
    id: 1,
    topic: "Físico-Química",
    shortName: "Fís-Quím",
    worldName: "Serra Crioscópica",
    icon: "❄️",
    diagram: "colligative",
    color: "#67e8f9",
    moveName: "SHORYUKEN CRIOSCÓPICO!",
    superName: "⚡ TEMPESTADE VAN 'T HOFF!",
    bossAvatarId: null,
    soldier1: {
      name: "Floco Solúvel",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#bae6fd",
      accent: "#0284c7",
      question: "Em uma solução diluída ideal, do que dependem diretamente as <strong>propriedades coligativas</strong> (tonoscopia, ebulioscopia, crioscopia e osmose)?",
      hint: "Pense em contar partículas na neve: importa mais 'quantas' ou 'quais' são?",
      options: [
        { text: "Apenas do número (concentração) de partículas de soluto dissolvidas, não da sua identidade química", correct: true },
        { text: "Exclusivamente da cor e do ponto de fusão do soluto puro", correct: false },
        { text: "Somente da massa molar elevada do soluto", correct: false },
        { text: "Apenas da pressão atmosférica externa, independentemente do soluto", correct: false }
      ],
      explanation: "Por definição, propriedades coligativas são governadas pelo número de entidades (moléculas ou íons) presentes por quantidade de solvente."
    },
    soldier2: {
      name: "Duende do Gelo",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#38bdf8",
      accent: "#0369a1",
      question: "Pela crioscopia (<strong>ΔT<sub>c</sub> = i · K<sub>c</sub> · m</strong>), por que o <strong>CaCl<sub>2</sub></strong> abaixa muito mais o ponto de congelamento da água do que a sacarose na mesma molalidade?",
      hint: "Conte quantos íons o sal CaCl<sub>2</sub> gera ao se dissociar em água diluída!",
      options: [
        { text: "Porque se dissocia em 3 íons (fator de van 't Hoff ideal i = 3 vs. i = 1)", correct: true },
        { text: "Porque sua massa molar é menor que a da sacarose, reduzindo a densidade", correct: false },
        { text: "Porque o CaCl<sub>2</sub> reage exotermicamente evaporando o gelo ao redor", correct: false },
        { text: "Porque a sacarose é um eletrólito forte que eleva K<sub>c</sub>", correct: false }
      ],
      explanation: "Em solução ideal diluída, CaCl<sub>2</sub> → Ca<sup>2+</sup> + 2 Cl<sup>−</sup> gera i ≈ 3, enquanto a sacarose não se dissocia (i = 1)."
    },
    boss: {
      name: "Barão Crioscópico",
      bodyColor: "#0e7490",
      accent: "#fde047",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Ao adicionar um <strong>soluto não volátil</strong> a um solvente puro (solução diluída ideal), quais as 4 variações coligativas simultâneas corretas?",
          hint: "A água leva mais 'trabalho' para sair da fase líquida (tanto para evaporar quanto para congelar).",
          options: [
            { text: "P<sub>vap</sub> ↓, T<sub>cong</sub> ↓, T<sub>ebul</sub> ↑ e pressão osmótica Π ↑", correct: true },
            { text: "P<sub>vap</sub> ↑, T<sub>cong</sub> ↑, T<sub>ebul</sub> ↓ e pressão osmótica Π ↓", correct: false },
            { text: "P<sub>vap</sub> ↓, T<sub>cong</sub> ↑, T<sub>ebul</sub> ↑ e pressão osmótica Π = 0", correct: false },
            { text: "P<sub>vap</sub> ↑, T<sub>cong</sub> ↓, T<sub>ebul</sub> ↓ e pressão osmótica Π ↑", correct: false }
          ],
          explanation: "O soluto não volátil diminui a pressão de vapor (Raoult), expande a faixa líquida (T<sub>cong</sub> ↓ e T<sub>ebul</sub> ↑) e eleva a pressão osmótica Π."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Qual é a justificativa <strong>termodinâmica</strong> mais profunda para a diminuição de T<sub>cong</sub> e o aumento de T<sub>ebul</sub> em solução ideal?",
          hint: "Lembre da expressão do potencial químico do solvente líquido: μ<sub>1</sub> = μ<sub>1</sub>* + RT ln x<sub>1</sub>, sendo x<sub>1</sub> &lt; 1!",
          options: [
            { text: "Como x<sub>1</sub> &lt; 1, ln x<sub>1</sub> &lt; 0, reduzindo o potencial químico do líquido (μ<sub>1</sub> &lt; μ<sub>1</sub>*) e ampliando a faixa de estabilidade líquida", correct: true },
            { text: "O soluto aumenta o potencial químico do sólido e do gás simultaneamente", correct: false },
            { text: "A entalpia de vaporização ΔH<sub>vap</sub> torna-se exatamente zero com o soluto", correct: false },
            { text: "A entropia de mistura é negativa, desestabilizando a fase líquida", correct: false }
          ],
          explanation: "A mistura aumenta a entropia e abaixa a curva de μ<sub>1</sub>(T) do solvente líquido em relação às fases pura sólida e gasosa, deslocando os pontos de equilíbrio para T menores (fusão) e maiores (ebulição)."
        }
      ]
    }
  },
  {
    id: 2,
    topic: "Termodinâmica",
    shortName: "Termo",
    worldName: "Usina de Rankine",
    icon: "🔥",
    diagram: "rankine",
    color: "#fb923c",
    moveName: "RAIO DE RANKINE!",
    superName: "⚡ SUPERAQUECIMENTO MÁXIMO!",
    bossAvatarId: null,
    soldier1: {
      name: "Faísca da Caldeira",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#fed7aa",
      accent: "#ea580c",
      question: "Em uma termelétrica a vapor operando segundo o <strong>Ciclo de Rankine</strong>, em qual equipamento o vapor de alta pressão se expande produzindo <strong>trabalho de eixo</strong>?",
      hint: "É o equipamento conectado diretamente ao gerador elétrico!",
      options: [
        { text: "Turbina a vapor", correct: true },
        { text: "Condensador", correct: false },
        { text: "Bomba de alimentação", correct: false },
        { text: "Válvula de alívio", correct: false }
      ],
      explanation: "Na turbina o vapor de alta pressão e temperatura expande-se, reduzindo sua entalpia e convertendo energia térmica em trabalho mecânico de eixo."
    },
    soldier2: {
      name: "Duende do Vapor",
      type: "sequence",
      difficulty: "Médio",
      bodyColor: "#f97316",
      accent: "#fde047",
      question: "Ordene a sequência correta do fluido de trabalho no <strong>Ciclo de Rankine Ideal</strong>, iniciando pela pressurização do líquido saturado:",
      hint: "Pense: primeiro aumenta a pressão do líquido, depois aquece, depois gera potência e por fim condensa.",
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
      bodyColor: "#b91c1c",
      accent: "#ffd86b",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Qual é o <strong>duplo benefício</strong> de <strong>superaquecer o vapor</strong> na saída da caldeira (mantendo a mesma pressão de operação)?",
          hint: "Pense tanto no rendimento térmico (Carnot/temperatura média) quanto na integridade física das pás da turbina.",
          options: [
            { text: "Eleva a temperatura média de adição de calor (↑ η) e aumenta o título (x) na saída da turbina", correct: true },
            { text: "Reduz a entropia na caldeira e transforma a turbina em processo isotérmico", correct: false },
            { text: "Diminui o volume específico do vapor e elimina a necessidade de condensador", correct: false },
            { text: "Aumenta o trabalho da bomba e reduz o título de vapor evitando superaquecimento", correct: false }
          ],
          explanation: "Superaquecer aumenta a eficiência térmica η e eleva o título <em>x</em> no estágio final da turbina, protegendo as pás contra erosão por gotículas líquidas."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Por que o trabalho consumido pela <strong>bomba no Ciclo de Rankine</strong> é minúsculo comparado ao de um compressor no Ciclo Brayton (gás) para o mesmo ΔP?",
          hint: "Olhe para o trabalho específico reversível em regime permanente: w = ∫ v dP!",
          options: [
            { text: "Porque w = ∫ v dP e o volume específico (v) do líquido é ordens de grandeza menor que o de um gás", correct: true },
            { text: "Porque o condensador fornece trabalho mecânico gratuito diretamente à bomba", correct: false },
            { text: "Porque a bomba opera com eficiência isentrópica maior que 100%", correct: false },
            { text: "Porque a água líquida tem capacidade calorífica nula sob alta pressão", correct: false }
          ],
          explanation: "Como o líquido é praticamente incompressível e muito mais denso (v<sub>líq</sub> ≪ v<sub>gás</sub>), elevar sua pressão em w = ∫ v dP exige fração mínima do trabalho gerado pela turbina."
        }
      ]
    }
  },
  {
    id: 3,
    topic: "Operações Unitárias 1",
    shortName: "Op. Unit. 1",
    worldName: "Cânion dos Sólidos",
    icon: "⏳",
    diagram: "op1",
    color: "#fbbf24",
    moveName: "GOLPE DE STOKES!",
    superName: "⚡ ESMAGAMENTO DE RUTH!",
    bossAvatarId: null,
    soldier1: {
      name: "Grão Decantador",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#fef08a",
      accent: "#b45309",
      question: "Na sedimentação gravitacional de uma partícula sólida mais densa que o fluido (ρ<sub>p</sub> &gt; ρ<sub>f</sub>), quando ela atinge a <strong>velocidade terminal (v<sub>t</sub>)</strong>?",
      hint: "Velocidade constante significa aceleração nula (segunda lei de Newton: ΣF = 0)!",
      options: [
        { text: "Quando a força de arraste equilibra o peso aparente (peso − empuxo)", correct: true },
        { text: "Exatamente no instante t = 0, antes de começar a se mover", correct: false },
        { text: "Apenas quando o empuxo se torna zero no fundo do tanque", correct: false },
        { text: "Quando a viscosidade do fluido cai para exatamente zero", correct: false }
      ],
      explanation: "Na velocidade terminal a aceleração é nula: F<sub>arraste</sub> + F<sub>empuxo</sub> = F<sub>peso</sub>, mantendo a partícula descendo em ritmo constante."
    },
    soldier2: {
      name: "Floco Sedimentado",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#eab308",
      accent: "#92400e",
      question: "Na sedimentação em regime laminar (<strong>Re<sub>p</sub> &lt; 0,1</strong>, <strong>Lei de Stokes</strong>), o que ocorre com a velocidade terminal <strong>v<sub>t</sub></strong> se o diâmetro <strong>d<sub>p</sub></strong> for dobrado?",
      hint: "Observe o expoente de d<sub>p</sub> em v<sub>t</sub> = g(ρ<sub>p</sub> − ρ<sub>f</sub>)d<sub>p</sub><sup>2</sup> / (18μ).",
      options: [
        { text: "Aumenta 4 vezes, pois v<sub>t</sub> ∝ d<sub>p</sub><sup>2</sup>", correct: true },
        { text: "Dobra (2 vezes), pois v<sub>t</sub> é linear em d<sub>p</sub>", correct: false },
        { text: "Aumenta 8 vezes, pois v<sub>t</sub> ∝ d<sub>p</sub><sup>3</sup>", correct: false },
        { text: "Cai pela metade devido ao dobro da área de arraste", correct: false }
      ],
      explanation: "Pela Lei de Stokes, v<sub>t</sub> cresce com o quadrado do diâmetro: dobrar d<sub>p</sub> multiplica v<sub>t</sub> por 2<sup>2</sup> = 4!"
    },
    boss: {
      name: "Colosso da Torta de Filtração",
      bodyColor: "#78350f",
      accent: "#fcd34d",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Na filtração de torta incompressível a <strong>ΔP constante</strong> (Equação de Ruth), traçando o gráfico linear <strong>t/V versus V</strong>, o que os coeficientes angular e linear permitem estimar?",
          hint: "A torta cresce com o volume filtrado V; o meio filtrante já existe desde V = 0!",
          options: [
            { text: "Angular: permite estimar a resistência específica da torta (α); Linear: a do meio filtrante (R<sub>m</sub>), conhecidos μ, C, A e ΔP", correct: true },
            { text: "Angular: viscosidade do sólido; Linear: queda de pressão crítica (ΔP<sub>c</sub>)", correct: false },
            { text: "Angular: resistência do meio (R<sub>m</sub>); Linear: resistência específica da torta (α)", correct: false },
            { text: "Angular: porosidade nula da torta; Linear: área total do decantador", correct: false }
          ],
          explanation: "Em t/V = (μ α C / (2 A<sup>2</sup> ΔP))·V + μ R<sub>m</sub> / (A ΔP), a inclinação é μαC/(2A<sup>2</sup>ΔP) e o intercepto é μR<sub>m</sub>/(AΔP). Nenhum dos dois é α ou R<sub>m</sub> sozinho: com μ, C, A e ΔP conhecidos, os coeficientes permitem estimar os dois."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Em uma torta <strong>altamente compressível</strong> com índice s ≈ 1 (<strong>α = α<sub>0</sub> · ΔP<sup>s</sup></strong>), o que acontece com a vazão de filtrado se você <strong>dobrar ΔP</strong>?",
          hint: "Substitua α = α<sub>0</sub>·ΔP na razão ΔP / α!",
          options: [
            { text: "Quase não aumenta: a torta compacta e α dobra junto com ΔP, anulando o ganho na razão ΔP/α", correct: true },
            { text: "A vazão quadruplica imediatamente pela maior pressão motriz", correct: false },
            { text: "A resistência específica α cai pela metade", correct: false },
            { text: "O meio filtrante torna-se completamente impermeável ao líquido puro", correct: false }
          ],
          explanation: "Quando s ≈ 1, a taxa de filtração é proporcional a ΔP / (α<sub>0</sub>ΔP) ≈ constante. Por isso, em tortas moles/gelatinosas usa-se auxiliar de filtração ou menor ΔP!"
        }
      ]
    }
  },
  {
    id: 4,
    topic: "Operações Unitárias 2",
    shortName: "Op. Unit. 2",
    worldName: "Forja Térmica",
    icon: "🌡️",
    diagram: "op2",
    color: "#f87171",
    moveName: "ONDA CONTRACORRENTE!",
    superName: "⚡ CHOQUE TÉRMICO U-MAX!",
    bossAvatarId: null,
    soldier1: {
      name: "Brasa Convectiva",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#fecaca",
      accent: "#b91c1c",
      question: "Na equação de projeto de trocadores de calor <strong>Q = U · A · ΔT<sub>ml</sub></strong>, o que representa fisicamente o termo <strong>U</strong>?",
      hint: "Pense na soma em série de todas as resistências térmicas entre o fluido quente e o frio.",
      options: [
        { text: "O coeficiente global de transferência de calor (engloba convecções interna/externa e condução na parede)", correct: true },
        { text: "A velocidade média axial do fluido no casco em m/s", correct: false },
        { text: "A diferença de entropia entre a entrada e a saída dos tubos", correct: false },
        { text: "O número de chicanas instaladas no casco", correct: false }
      ],
      explanation: "U é o inverso da resistência térmica total por unidade de área: 1/U = 1/h<sub>i</sub> + e/k + 1/h<sub>e</sub> (+ R<sub>f</sub> quando há incrustação)."
    },
    soldier2: {
      name: "Gnomo do Fouling",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#f43f5e",
      accent: "#fecdd3",
      question: "Para as mesmas temperaturas de entrada e saída (sem mudança de fase), por que um trocador <strong>contracorrente</strong> exige menor área que um <strong>cocorrente</strong>?",
      hint: "Compare os perfis de temperatura ao longo do comprimento e a possibilidade de T<sub>f,saída</sub> ultrapassar T<sub>q,saída</sub>.",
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
      bodyColor: "#9f1239",
      accent: "#fde047",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Quando surge <strong>incrustação (fouling, R<sub>f</sub> &gt; 0)</strong> nos tubos de um trocador (com área A e ΔT<sub>ml</sub> fixos), qual o efeito imediato em <strong>Q = U · A · ΔT<sub>ml</sub></strong>?",
          hint: "A incrustação funciona como um cobertor térmico indesejado sobre a parede do tubo!",
          options: [
            { text: "Aumenta a resistência total (1/U = 1/U<sub>limpo</sub> + R<sub>f</sub>), reduzindo U e o calor trocado Q", correct: true },
            { text: "Aumenta o coeficiente global U pela maior rugosidade térmica", correct: false },
            { text: "Mantém Q constante independentemente de R<sub>f</sub>", correct: false },
            { text: "Inverte o sentido do fluxo de calor do fluido frio para o quente", correct: false }
          ],
          explanation: "O depósito de incrustação age como isolante térmico em série: soma R<sub>f</sub> à resistência 1/U, derrubando U e reduzindo a taxa de transferência de calor Q."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Em engenharia de trocadores, quando o <strong>método ε–NTU</strong> é muito mais vantajoso que o método da <strong>MLDT (ΔT<sub>ml</sub>)</strong>?",
          hint: "Lembre: para calcular ΔT<sub>ml</sub> você precisa conhecer TODAS as 4 temperaturas (entradas e saídas).",
          options: [
            { text: "Quando a área A e as temperaturas de entrada são conhecidas e desejamos calcular as temperaturas de saída sem iterações", correct: true },
            { text: "Apenas quando o trocador está completamente entupido (Q = 0)", correct: false },
            { text: "Exclusivamente em escoamento laminar sem transferência de calor", correct: false },
            { text: "Somente quando os dois fluidos têm a mesma temperatura de entrada", correct: false }
          ],
          explanation: "Em problemas de avaliação/desempenho (A, U e T<sub>entradas</sub> dados), o método da MLDT exige tentativa e erro; o ε–NTU fornece T<sub>saídas</sub> diretamente."
        }
      ]
    }
  },
  {
    id: 5,
    topic: "Operações Unitárias 3",
    shortName: "Op. Unit. 3",
    worldName: "Torre de Destilação",
    icon: "🗼",
    diagram: "op3",
    color: "#34d399",
    moveName: "TORNADO McCABE-THIELE!",
    superName: "⚡ REFLUXO INFINITO!",
    bossAvatarId: null,
    soldier1: {
      name: "Bolha Azeotrópica",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#a7f3d0",
      accent: "#047857",
      question: "Na destilação de uma mistura binária, o que significa ter volatilidade relativa <strong>α<sub>AB</sub> = 1,0</strong> (ponto de azeótropo)?",
      hint: "Se o vapor que sobe tem a mesma composição do líquido que fica, a torre consegue separar?",
      options: [
        { text: "A composição do vapor é igual à do líquido (y = x), impedindo a separação por destilação simples convencional", correct: true },
        { text: "Os componentes se separam perfeitamente em apenas 1 estágio ideal", correct: false },
        { text: "O ponto de ebulição do componente A cai para zero", correct: false },
        { text: "A coluna deixa de precisar de condensador no topo", correct: false }
      ],
      explanation: "No azeótropo (α<sub>AB</sub> = 1), a curva de equilíbrio toca a diagonal y = x: não há enriquecimento do vapor e exige-se destilação especial (extratora, azeotrópica ou pressão variável)."
    },
    soldier2: {
      name: "Duende do Refluxo",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#10b981",
      accent: "#a7f3d0",
      question: "No método gráfico de <strong>McCabe-Thiele</strong>, o que ocorre nos dois casos limite: <strong>refluxo total (R → ∞)</strong> e <strong>refluxo mínimo (R = R<sub>min</sub>)</strong>?",
      hint: "Mais refluxo = maior custo de energia/refervedor, porém menos pratos. Menos refluxo = mais pratos!",
      options: [
        { text: "R → ∞ leva ao nº mínimo de estágios (N<sub>min</sub>); R = R<sub>min</sub> exige infinitos estágios (pinch)", correct: true },
        { text: "R → ∞ exige infinitos estágios; R = R<sub>min</sub> resolve a coluna em 1 único estágio", correct: false },
        { text: "Ambos levam ao mesmo número de estágios, mudando apenas a altura do refervedor", correct: false },
        { text: "Em R = R<sub>min</sub> a linha de operação coincide com a diagonal y = x", correct: false }
      ],
      explanation: "No refluxo total a linha de operação coincide com y = x (N<sub>min</sub>). Em R<sub>min</sub> ocorre o ponto de estrangulamento (<em>pinch</em> → N → ∞)."
    },
    boss: {
      name: "Mestre McCabe-Thiele",
      bodyColor: "#065f46",
      accent: "#ffd86b",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Quando a alimentação entra como <strong>líquido saturado no ponto de bolha (q = 1)</strong>, como é traçada a <strong>linha q</strong> no diagrama x-y?",
          hint: "A inclinação da linha q vale q / (q − 1)!",
          options: [
            { text: "Reta vertical passando por (z<sub>F</sub>, z<sub>F</sub>), pois q/(q − 1) → ∞", correct: true },
            { text: "Reta horizontal passando por (z<sub>F</sub>, z<sub>F</sub>), com inclinação nula", correct: false },
            { text: "Reta com inclinação igual a +1 coincidindo com a diagonal", correct: false },
            { text: "Reta com inclinação −1/2 passando pela origem (0, 0)", correct: false }
          ],
          explanation: "Para líquido saturado (q = 1), o denominador (q − 1) zera e a reta q é perfeitamente vertical em x = z<sub>F</sub>."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Qual é a hipótese termodinâmica fundamental que garante que as <strong>linhas de operação</strong> de retificação e esgotamento sejam <strong>retas</strong> no diagrama de McCabe-Thiele?",
          hint: "Se L e V variarem de prato para prato, o balanço de massa deixa de ser linear!",
          options: [
            { text: "Fluxo molar constante (hipótese de Lewis): entalpias molares de vaporização semelhantes e coluna adiabática", correct: true },
            { text: "A mistura precisa ser necessariamente um azeótropo ideal", correct: false },
            { text: "O condensador deve operar sem nenhuma remoção de calor", correct: false },
            { text: "A volatilidade relativa α precisa ser obrigatoriamente menor que 1", correct: false }
          ],
          explanation: "Com ΔH<sub>vap</sub> molares próximos, perdas térmicas desprezíveis e calor sensível pequeno, cada mol que condensa vaporiza outro mol — mantendo L e V constantes em cada seção!"
        }
      ]
    }
  },
  {
    id: 6,
    topic: "Cinética e Reatores",
    shortName: "Reatores",
    worldName: "Reator Polar",
    icon: "⚗️",
    diagram: "reactors",
    color: "#c084fc",
    moveName: "IMPACTO PFR!",
    superName: "⚡ CASCATA INFINITA CSTR!",
    bossAvatarId: null,
    soldier1: {
      name: "Bolinha Ideal",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#e9d5ff",
      accent: "#7e22ce",
      question: "Qual é a hipótese central de escoamento de um reator <strong>CSTR ideal</strong> operando em regime permanente?",
      hint: "O 'S' e o 'T' significam tanque agitado (<em>Stirred Tank</em>)!",
      options: [
        { text: "Mistura perfeita: concentração e temperatura são uniformes no reator e iguais às da corrente de saída", correct: true },
        { text: "Não há mistura axial alguma e a concentração cai gradualmente ao longo do comprimento", correct: false },
        { text: "A reação só ocorre nas paredes metálicas externas do tanque", correct: false },
        { text: "O reagente nunca atinge conversão diferente de zero em regime permanente", correct: false }
      ],
      explanation: "Por ter mistura perfeita, todo o volume do CSTR opera nas condições da saída (menor concentração de reagente para reações de ordem positiva)."
    },
    soldier2: {
      name: "Duende do Volume",
      type: "choice",
      difficulty: "Médio",
      bodyColor: "#8b5cf6",
      accent: "#ddd6fe",
      question: "Para uma reação irreversível isotérmica de <strong>ordem positiva (n &gt; 0)</strong> até a mesma conversão X, qual reator exige <strong>menor volume</strong> no gráfico de Levenspiel (<strong>F<sub>A0</sub>/(−r<sub>A</sub>) vs. X</strong>)?",
      hint: "Compare a área sob a curva crescente com o retângulo que vai até o ponto mais alto!",
      options: [
        { text: "PFR, pois a área sob a curva é menor que o retângulo do CSTR", correct: true },
        { text: "CSTR, pois a mistura perfeita sempre maximiza a taxa de reação", correct: false },
        { text: "Ambos têm exatamente o mesmo volume para qualquer ordem n &gt; 0", correct: false },
        { text: "CSTR apenas quando n = 2, pois 1/(−r<sub>A</sub>) decai com X", correct: false }
      ],
      explanation: "Como (−r<sub>A</sub>) diminui conforme X aumenta, o PFR aproveita concentrações médias maiores ao longo do tubo e gera área (volume) menor que o retângulo do CSTR."
    },
    boss: {
      name: "Titã CSTR-PFR",
      bodyColor: "#581c87",
      accent: "#ffd86b",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — Conectando <strong>N reatores CSTR iguais em série</strong> para uma reação de 1ª ordem isotérmica (mesmo volume total V), o que ocorre quando <strong>N → ∞</strong>?",
          hint: "Lembre do limite clássico (1 + kτ/N)<sup>−N</sup> quando N cresce sem limite!",
          options: [
            { text: "O desempenho converge exatamente para o de um PFR de mesmo volume total", correct: true },
            { text: "A conversão tende a zero pelo excesso de tempo morto entre tanques", correct: false },
            { text: "O conjunto se comporta como um único CSTR gigante de volume V", correct: false },
            { text: "O tempo espacial total τ cai para zero e a seletividade é anulada", correct: false }
          ],
          explanation: "Na série de N CSTRs, C<sub>A</sub>/C<sub>A0</sub> = (1 + kτ/N)<sup>−N</sup> → e<sup>−kτ</sup>, que é exatamente a equação de um PFR."
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Existe alguma situação em que um <strong>CSTR exige menor volume que um PFR</strong> para a mesma conversão X?",
          hint: "Pense em reações onde o próprio produto acelera a velocidade (a curva F<sub>A0</sub>/(−r<sub>A</sub>) DESCE até o X desejado)!",
          options: [
            { text: "Sim! Quando a taxa inicial é positiva e (−r<sub>A</sub>) cresce em todo o intervalo de 0 a X, como na autocatálise antes do pico da taxa", correct: true },
            { text: "Nunca! Pela 2ª Lei da Termodinâmica, o PFR é sempre menor", correct: false },
            { text: "Apenas em reações de ordem zero isotérmicas (onde CSTR e PFR diferem em 50%)", correct: false },
            { text: "Somente quando o volume do PFR é negativo", correct: false }
          ],
          explanation: "Se a taxa só cresce de 0 até X, o CSTR trabalha inteiro na maior taxa do intervalo, e o retângulo fica menor que a área do PFR. Crescer só no começo não basta: passado o pico da taxa, a vantagem diminui e pode se inverter. Sem taxa inicial positiva, o PFR nem parte."
        }
      ]
    }
  },
  {
    id: 7,
    topic: "Simulação Numérica",
    shortName: "Numérico",
    worldName: "Matriz de Neve",
    icon: "💻",
    diagram: "numeric",
    color: "#38bdf8",
    moveName: "PULSO FTCS!",
    superName: "⚡ SUPER CONVERGÊNCIA!",
    bossAvatarId: null,
    soldier1: {
      name: "Nó de Fronteira",
      type: "choice",
      difficulty: "Fácil",
      bodyColor: "#bae6fd",
      accent: "#0369a1",
      question: "Qual é a ideia central do <strong>Método das Diferenças Finitas (MDF)</strong> na solução de equações diferenciais da Engenharia Química?",
      hint: "Como um computador que só soma, subtrai, multiplica e divide calcula uma derivada?",
      options: [
        { text: "Substituir derivadas contínuas por aproximações algébricas (via série de Taylor) nos pontos discretos de uma malha", correct: true },
        { text: "Resolver toda EDP exclusivamente por transformada de Laplace exata", correct: false },
        { text: "Eliminar todas as condições de contorno do problema físico", correct: false },
        { text: "Trocar o passo de tempo Δt por um valor infinito para ganhar precisão", correct: false }
      ],
      explanation: "O MDF discretiza o domínio em uma malha de nós e usa truncamentos de série de Taylor para transformar EDPs/EDOs em equações algébricas."
    },
    soldier2: {
      name: "Gnomo da Malha",
      type: "sequence",
      difficulty: "Médio",
      bodyColor: "#0ea5e9",
      accent: "#e0f2fe",
      question: "Ordene o fluxo correto para resolver a condução de calor 1D transiente (<strong>∂T/∂t = α·∂<sup>2</sup>T/∂x<sup>2</sup></strong>) pelo método das <strong>Diferenças Finitas</strong>:",
      hint: "Não dá para marchar no tempo antes de criar a malha, discretizar e checar estabilidade!",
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
      bodyColor: "#0f172a",
      accent: "#ffd86b",
      rounds: [
        {
          type: "choice",
          difficulty: "Difícil",
          question: "1º Golpe no Chefe — No método <strong>explícito FTCS</strong> para difusão de calor 1D transiente, qual condição sobre o número de Fourier de malha <strong>r = α·Δt / Δx<sup>2</sup></strong> garante estabilidade numérica?",
          hint: "Se Δt for grande demais para um Δx fino, o coeficiente central (1 − 2r) fica negativo!",
          options: [
            { text: "r = α·Δt / Δx<sup>2</sup> ≤ 1/2", correct: true },
            { text: "r = α·Δt / Δx<sup>2</sup> ≥ 2", correct: false },
            { text: "r = α·Δt / Δx<sup>2</sup> = π", correct: false },
            { text: "Nenhuma condição — o esquema explícito é incondicionalmente estável", correct: false }
          ],
          explanation: "Pela análise de von Neumann, o esquema explícito FTCS 1D é estável se e somente se r ≤ 0,5. Acima disso, erros de arredondamento explodem em oscilações!"
        },
        {
          type: "choice",
          difficulty: "Profundo",
          question: "Golpe Final (K.O.) — Qual é a grande vantagem e a estrutura linear do método de <strong>Crank-Nicolson</strong> na condução 1D transiente?",
          hint: "Ele faz a média exata entre o passo explícito (t<sup>n</sup>) e o implícito (t<sup>n+1</sup>)!",
          options: [
            { text: "Incondicionalmente estável, precisão de 2ª ordem O(Δt<sup>2</sup>, Δx<sup>2</sup>) e gera sistema linear tridiagonal (TDMA/Thomas)", correct: true },
            { text: "Exige r ≤ 1/4 para não divergir e tem apenas precisão de 1ª ordem no tempo", correct: false },
            { text: "Elimina a necessidade de resolver qualquer sistema linear em cada passo", correct: false },
            { text: "Só funciona quando a condutividade térmica é nula", correct: false }
          ],
          explanation: "Crank-Nicolson combina estabilidade incondicional com precisão O(Δt<sup>2</sup>, Δx<sup>2</sup>), e em 1D sua matriz é tridiagonal — resolvida em tempo linear O(N) pelo algoritmo de Thomas (TDMA)!"
        }
      ]
    }
  }
];
