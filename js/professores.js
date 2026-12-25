/* -------------------------------------------------------------------
 * Missão Natal Químico — Professores, disciplinas e técnicas
 *
 * São três configurações separadas:
 *   PROFESSORES  -> qual técnica cada bonequinho usa (inspirada na mensagem
 *                   dele no cartão)
 *   DISCIPLINAS  -> quem orienta cada mundo. VAZIO de propósito: ninguém foi
 *                   associado a uma matéria. Para definir, coloque os ids:
 *                   ex.: 3: [5, 8] (mais de um pode orientar o mesmo mundo).
 *   TECNICAS     -> o que cada técnica faz com e contra o jogador
 *
 * Com DISCIPLINAS vazio, cada mundo recebe um convidado por rodízio, a partir
 * do bonequinho escolhido: ninguém enfrenta a si mesmo e os oito aparecem.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const ORDEM = [1, 4, 2, 6, 9, 5, 8, 3, 7];

  // `mensagem` repete o texto do cartão (index.html): se mudar lá, mude aqui.
  const PROFESSORES = {
    1: { tecnica: "pulso", mensagem: "Que o seu Natal seja uma verdadeira reação exotérmica: liberando muito calor humano, paz e alegria por onde você passar!" },
    4: { tecnica: "espectro", mensagem: "No teste de chama do novo ano, que a sua vida brilhe nas cores mais lindas — com saúde, sucesso e momentos inesquecíveis!" },
    2: { tecnica: "ativacao", mensagem: "Que nunca falte energia de ativação para realizar todos os seus planos e sonhos em 2027 — sempre com esse bom humor!" },
    6: { tecnica: "ligacao", mensagem: "Que os laços com quem você ama continuem tão fortes quanto uma ligação covalente tripla — cheios de carinho e sintonia!" },
    9: { tecnica: "mistura", mensagem: "Que o nosso grupo continue sendo a mistura mais homogênea de parceria e amizade. Um Natal incrível pra todos vocês!" },
    5: { tecnica: "catalise", mensagem: "Você é um verdadeiro catalisador de boas risadas e energia positiva! Que o seu Natal e Ano Novo venham cheios de conquistas!" },
    8: { tecnica: "cristal", mensagem: "Que a sua vida esteja sempre em solução saturada de felicidade, leveza e gratidão — sem precipitar nenhuma preocupação!" },
    3: { tecnica: "equilibrio", mensagem: "Que o equilíbrio químico do seu 2027 esteja sempre deslocado para o lado da saúde, da paz e de grandes realizações!" },
    7: { tecnica: "estrela", mensagem: "Com a precisão de uma titulação perfeita, que cada dia do novo ano traga o ponto exato de alegria, amor e boas surpresas!" }
  };

  const DISCIPLINAS = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };

  /* onde: fase | equip | qualquer.  acao: como o chefe usa (fase = muda o trecho final;
   * medida, ligacao, sentido = pergunta entre os golpes; equip = volta ao equipamento) */
  const TECNICAS = {
    pulso: { nome: "Pulso térmico", icone: "🔥", onde: "fase", efeito: "Derrete uma barreira de gelo perto de você.", acao: "fase", aviso: "vou congelar a rota de baixo. A de cima continua aberta." },
    espectro: { nome: "Espectro", icone: "🌈", onde: "equip", efeito: "Marca no equipamento o que mudou desde o último teste.", acao: "medida", aviso: "vou mostrar duas medições, e só uma interessa." },
    ativacao: { nome: "Energia de ativação", icone: "⚡", onde: "fase", efeito: "Dá um segundo pulo no ar durante 10 segundos.", acao: "fase", aviso: "vou elevar uma plataforma. Procure a rampa ao lado." },
    ligacao: { nome: "Ligação tripla", icone: "💞", onde: "qualquer", efeito: "Protege um coração no próximo erro ou tombo. Não dá a resposta.", acao: "ligacao", aviso: "vou pedir a ligação entre variável, unidade e instrumento." },
    mistura: { nome: "Mistura perfeita", icone: "🎄", onde: "qualquer", efeito: "Troca o aliado no meio da missão, sem perder os dados coletados.", acao: "perturba", aviso: "vou mudar a alimentação do equipamento e pedir outro ajuste." },
    catalise: { nome: "Catálise", icone: "🧪", onde: "qualquer", efeito: "Troca 3 moléculas coletadas por 40% de carga (até 100%).", acao: "fase", aviso: "vou ligar um caminho mais rápido. O resultado cobrado é o mesmo." },
    cristal: { nome: "Cristalização", icone: "❄️", onde: "fase", efeito: "Paralisa os obstáculos móveis por 5 segundos.", acao: "fase", aviso: "vou criar cristais no caminho. Dá para pular ou recolher pisando neles." },
    equilibrio: { nome: "Equilíbrio", icone: "⚖️", onde: "equip", efeito: "Volta ao ajuste anterior do equipamento e mostra os dois lado a lado.", acao: "sentido", aviso: "vou perturbar uma variável e perguntar para que lado o sistema vai." },
    estrela: { nome: "Estrela-guia", icone: "🌟", onde: "equip", efeito: "Mostra a curva prevista antes de você testar.", acao: "semprevisao", aviso: "vou esconder o gráfico. Chegue à meta só pelo medidor." }
  };

  const ESPECIALIZACOES = {
    exploracao: { nome: "Exploração", icone: "🧭", efeito: "Moléculas vêm até você e o primeiro dano de cada missão não conta.", custo: "Leva 2 dicas por missão, em vez de 3." },
    analise: { nome: "Análise", icone: "🔬", efeito: "Leva 4 dicas por missão, e a primeira não conta como ajuda.", custo: "Cada molécula carrega 2% do especial, em vez de 4%." }
  };
  const CUSTO_ALIADO = 25; // % da carga do especial

  function convidado(mundo, jogador) {
    const lista = DISCIPLINAS[mundo] || [];
    if (lista.length) {
      const id = lista.find((x) => x !== jogador) || lista[0];
      return { id, examinador: id === jogador };
    }
    const i = Math.max(0, ORDEM.indexOf(jogador));
    return { id: ORDEM[(i + 1 + mundo) % ORDEM.length], examinador: false };
  }

  /* ---------- Ações do chefe entre os dois golpes: uma por mundo ---------- */
  const med = (q, certa, outra, porque, pista) => ({ q, ops: [{ t: certa, ok: true }, { t: outra, pista }], porque });
  const MEDIDA = [
    med("A SN2 acelerou no mesmo frasco e na mesma temperatura. Qual medição explica?", "[OH⁻] passou de 0,10 para 0,20 mol/L", "O frasco usado tem capacidade de 250 mL", "v = k[RX][OH⁻]: a concentração entra na lei de velocidade, a capacidade do frasco não.", "Procure a grandeza que aparece na lei de velocidade."),
    med("Qual medição serve para prever o ponto de congelamento da calda?", "Molalidade de glicose: 0,20 mol/kg", "Cor da calda: âmbar claro", "ΔT = i·Kc·m depende da quantidade de partículas por quilo de solvente.", "Propriedade coligativa conta partículas."),
    med("Qual medição entra no trabalho ideal da bomba?", "Aumento de pressão: 8 MPa", "Temperatura da sala do gerador: 28 °C", "Para o líquido, w ≈ v·ΔP.", "Lembre de w ≈ v·ΔP."),
    med("Decantador ideal, sedimentação discreta. Qual mudança altera a remoção?", "A taxa superficial Q/A caiu de 2,0 para 1,8 m/h", "A profundidade passou de 3 para 4 m, com a mesma área", "No modelo ideal a remoção é min(1, vₛ·A/Q). Mais fundo dá mais tempo e mais caminho, na mesma proporção.", "Escreva a fração removida: a profundidade aparece?"),
    med("Qual medição aponta incrustação no trocador?", "U caiu de 500 para 400 W/(m²·K), com as mesmas vazões", "O nível do reservatório de água fria subiu 10 cm", "A incrustação soma uma resistência térmica, e U cai.", "Incrustação é uma resistência a mais no caminho do calor."),
    med("Qual dado diz quanto o vapor enriquece em A no equilíbrio?", "Volatilidade relativa α = 2", "Altura do vaso de flash: 2 m", "y = αx/[1 + (α − 1)x]: a composição de equilíbrio depende de α.", "Pense na relação de equilíbrio y–x."),
    med("CSTR de 1ª ordem já em mistura perfeita. Qual medição muda a conversão prevista?", "O tempo espacial passou de 5 para 8 min", "A rotação passou de 120 para 150 rpm", "X = kτ/(1 + kτ). Com mistura já perfeita, girar mais rápido não entra na conta.", "Olhe para a expressão da conversão."),
    med("FTCS em 1D. Qual número diz se a solução vai oscilar e explodir?", "Fourier de malha Fo = 0,6", "Total de 1000 passos de tempo", "O critério é Fo ≤ 0,5, seja qual for o número de passos.", "Qual grandeza aparece no critério de estabilidade?")
  ];
  const lig = (v, un, uE, ins, iE) => ({ v, un: [{ t: un, ok: true }, ...uE.map((t) => ({ t }))], ins: [{ t: ins, ok: true }, ...iE.map((t) => ({ t }))] });
  const LIGACAO = [
    lig("Concentração de OH⁻", "mol/L", ["g/mol", "kJ/mol"], "Bureta, em uma titulação", ["Manômetro", "Termopar"]),
    lig("Ponto de congelamento da calda", "°C", ["mol/kg", "kPa"], "Termômetro", ["Rotâmetro", "Barômetro"]),
    lig("Pressão na saída da bomba", "MPa", ["kJ/kg", "kg/s"], "Manômetro", ["Termopar", "Rotâmetro"]),
    lig("Vazão de entrada do decantador", "m³/h", ["m²", "m/h"], "Medidor de vazão", ["Manômetro", "Termômetro"]),
    lig("Temperatura de saída da corrente fria", "°C", ["kW", "W/(m²·K)"], "Termopar", ["Medidor de vazão", "Manômetro"]),
    lig("Composição do vapor", "mol/mol", ["kPa", "K"], "Cromatógrafo a gás", ["Manômetro", "Termopar"]),
    lig("Vazão de alimentação do reator", "L/min", ["min", "mol/L"], "Rotâmetro", ["pHmetro", "Termopar"]),
    lig("Temperatura da barra, para validar o modelo", "°C", ["m²/s", "s"], "Termopar", ["Cronômetro", "Paquímetro"])
  ];
  const sen = (q, r, porque) => ({ q, ops: [["sobe", "Sobe"], ["igual", "Fica igual"], ["desce", "Desce"]].map(([k, t]) => ({ t, ok: k === r, pista: k === r ? "" : "Escreva a relação entre as duas grandezas e veja de que lado cada uma está." })), porque });
  const SENTIDO = [
    sen("Dobro o volume da mistura SN2 com solvente, sem pôr mais reagente. A velocidade por volume:", "desce", "As duas concentrações caem à metade, e v = k[RX][OH⁻] cai a um quarto."),
    sen("Diluo a calda com mais água. O ponto de congelamento dela:", "sobe", "Menor molalidade, menor abaixamento: o ponto de congelamento volta para perto de 0 °C."),
    sen("Mesma entrada na turbina, mas a pressão do condensador sobe. O trabalho específico da turbina:", "desce", "A expansão termina antes, em entalpia mais alta."),
    sen("A água esfria e a viscosidade aumenta. A velocidade de sedimentação em Stokes:", "desce", "vₜ é inversamente proporcional a μ."),
    sen("Aumento a vazão da água fria, mantendo a mesma carga térmica. A temperatura de saída da água:", "desce", "Q̇ = ṁ·cp·ΔT: com Q̇ fixo, mais massa significa menor aumento de temperatura."),
    sen("Reduzo a pressão do flash, na mesma temperatura e com a mesma carga. A fração vaporizada:", "sobe", "Com pressão menor, os componentes passam mais facilmente para o vapor."),
    sen("Aumento a vazão de alimentação do CSTR, com o mesmo volume. A conversão da reação de ordem positiva:", "desce", "O tempo espacial τ = V/v₀ diminui."),
    sen("Corto Δx pela metade e mantenho Δt. O Fourier de malha Fo = αΔt/Δx²:", "sobe", "Δx está ao quadrado no denominador: Fo fica quatro vezes maior.")
  ];

  raiz.NATAL_PROFESSORES = { ORDEM, PROFESSORES, DISCIPLINAS, TECNICAS, ESPECIALIZACOES, CUSTO_ALIADO, convidado, MEDIDA, LIGACAO, SENTIDO };
})(typeof window !== "undefined" ? window : globalThis);
