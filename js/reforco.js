/* -------------------------------------------------------------------
 * Missão Natal Químico — Pistas por erro e retomadas
 *
 * Para cada questão, na ordem soldier1, soldier2, chefe 1, chefe 2:
 *   [pistas, retomada]
 * pistas   -> uma por alternativa errada, na ordem em que aparecem no acervo
 *             (em questões de ordenar, uma por posição)
 * retomada -> [pergunta, certa, "erradas|separadas|por barra", dica, porquê]
 *             a mesma habilidade com outro valor; aparece depois de um acerto
 *             com ajuda e nunca impede de seguir.
 * As pistas dizem o que revisar no raciocínio, sem entregar a resposta.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const BRUTO = {
    /* ============ Trilha 1 ============ */
    1: [
      [ // Orgânica
        [["Quem doa o par de elétrons é o nucleófilo. O OH⁻ tem carga e pares livres; o carbono do CH₃Br está pobre em elétrons.", "Br⁻ aparece nos produtos: ele sai, não inicia a reação.", "O bromo é mais eletronegativo que o carbono: a ligação tem δ⁺ no C e δ⁻ no Br."],
          ["Em CH₃CH₂I + CN⁻ → CH₃CH₂CN + I⁻, quem é o nucleófilo?", "CN⁻", "I⁻|CH₃CH₂I|O carbono ligado ao I", "Procure quem chega doando um par de elétrons.", "O cianeto doa o par ao carbono ligado ao iodo, e o iodeto sai."]],
        [["Racemização com v = k[RX] é a assinatura da SN1, que passa por carbocátion planar.", "Na SN2 não há carbocátion: o ataque é por trás, em uma etapa só, e os dois reagentes entram na lei de velocidade.", "O enunciado fala de substituição: o nucleófilo entra no lugar do grupo que sai."],
          ["O (R)-2-bromobutano reage com OH⁻ por SN2. Que 2-butanol se forma?", "(S)-2-butanol", "(R)-2-butanol|Mistura 50:50 de R e S|Nenhum: ocorre só eliminação", "Lembre do guarda-chuva virando ao vento.", "O ataque por trás inverte o centro. O OH ocupa a mesma prioridade do Br, então R passa a S."]],
        [["A força da ligação não explica: no haleto terciário a C–Br até se rompe com mais facilidade.", "Grupos alquila doam densidade eletrônica. É assim que estabilizam o carbocátion.", "É o contrário: solventes polares próticos estabilizam os íons e favorecem a SN1."],
          ["Com o mesmo nucleófilo, qual destes reage mais rápido por SN2?", "CH₃Br", "CH₃CH₂Br|(CH₃)₂CHBr|(CH₃)₃CBr", "Compare o espaço em volta do carbono que sofre o ataque.", "Sem grupos alquila em volta do carbono, o ataque por trás encontra menos impedimento."]],
        [["Comece pelo catalisador: sem ativar a carbonila, o álcool ataca devagar.", "Com a carbonila ativada, falta quem a ataque.", "A água só pode sair depois que existe o intermediário tetraédrico.", "O H⁺ é catalisador: ele precisa voltar no fim."],
          ["A hidrólise ácida de um éster percorre o caminho inverso da esterificação de Fischer. Qual é a primeira etapa?", "Protonação da carbonila do éster", "Saída do álcool|Regeneração do H⁺|Perda de água", "O ácido faz o mesmo papel nos dois sentidos.", "O H⁺ ativa a carbonila também na volta. Depois a água ataca e o álcool sai."]]
      ],
      [ // Físico-Química
        [["Cor e ponto de fusão dependem de qual é o soluto. Aqui importa quantas partículas há.", "Massa molar identifica o soluto. Solutos diferentes, com o mesmo número de partículas, dão o mesmo efeito.", "A pressão externa também muda a ebulição, mas o efeito coligativo vem do que está dissolvido."],
          ["Duas soluções aquosas ideais têm 0,1 mol/kg: uma de ureia, outra de glicose. Qual congela em temperatura mais baixa?", "As duas no mesmo ponto", "A de glicose|A de ureia|Nenhuma das duas congela", "Conte as partículas por quilograma de água.", "Nenhuma se dissocia: mesmo número de partículas, mesmo abaixamento."]],
        [["A comparação já é na mesma molalidade: a massa molar não entra.", "Dissolver CaCl₂ libera calor, mas isso passa. O ponto de congelamento depende das partículas.", "A sacarose não forma íons, e Kc é propriedade do solvente."],
          ["No modelo ideal, com dissociação total e a mesma molalidade, qual baixa mais o ponto de congelamento da água?", "AlCl₃", "NaCl|CaCl₂|Glicose", "Conte os íons de cada fórmula.", "AlCl₃ daria 4 partículas por fórmula, contra 3, 2 e 1."]],
        [["O soluto não volátil dilui o solvente: a pressão de vapor cai, não sobe.", "A pressão de vapor está certa. Mas o soluto dificulta congelar, e a pressão osmótica deixa de ser zero.", "Se a pressão de vapor subisse, a ebulição viria antes. Por Raoult, P = x₁P*, com x₁ menor que 1."],
          ["Uma solução ideal de soluto não volátil tem x₁ = 0,95, e o solvente puro tem P* = 100 kPa. Qual é a pressão de vapor?", "95 kPa", "105 kPa|100 kPa|5 kPa", "Use P = x₁P*.", "0,95 × 100 = 95 kPa: abaixo da do solvente puro."]],
        [["O soluto está só no líquido: o sólido e o gás puros não mudam.", "A entalpia de vaporização não zera. O que muda é o potencial químico do líquido.", "Misturar aumenta a entropia, e é isso que estabiliza o líquido."],
          ["Numa solução ideal, x₁ cai de 0,99 para 0,98. O que acontece com o potencial químico do solvente?", "Diminui um pouco mais", "Aumenta|Não muda|Vai a zero", "Compare ln 0,99 com ln 0,98.", "ln x₁ fica mais negativo, e μ₁ = μ₁* + RT ln x₁ cai."]]
      ],
      [ // Termodinâmica
        [["O condensador retira calor e não tem eixo.", "A bomba recebe trabalho de eixo; não produz.", "A válvula reduz a pressão sem aproveitar trabalho."],
          ["No mesmo ciclo, em qual equipamento o calor é rejeitado para a água de resfriamento?", "Condensador", "Turbina|Bomba|Caldeira", "É onde o vapor volta a líquido.", "O condensador rejeita calor e devolve líquido saturado à bomba."]],
        [["Parta do líquido saturado que sai do condensador: o que falta primeiro é pressão.", "Com a pressão alta, falta fornecer calor.", "Só o vapor de alta pressão pode se expandir e gerar trabalho.", "Para fechar o ciclo, o vapor precisa voltar a líquido."],
          ["No Rankine ideal, o que vem logo depois da expansão na turbina?", "Rejeição de calor no condensador", "Adição de calor na caldeira|Compressão na bomba|Superaquecimento do vapor", "O que sai da turbina ainda é, em boa parte, vapor.", "O vapor de baixa pressão condensa antes de voltar à bomba."]],
        [["Aquecer aumenta a entropia do vapor, e a turbina ideal é isentrópica, não isotérmica.", "Superaquecer aumenta o volume específico, e o ciclo continua precisando do condensador.", "O trabalho da bomba não muda com isso, e o título na saída sobe, não cai."],
          ["A temperatura do vapor superaquecido sobe, na mesma pressão. O que acontece com a umidade na saída da turbina ideal?", "Diminui", "Aumenta|Não muda|Chega a 100%", "Siga uma isentrópica que parte mais à direita no diagrama T-s.", "A expansão parte de uma entropia maior e termina mais seca."]],
        [["O condensador só rejeita calor; não entrega trabalho à bomba.", "Nenhuma máquina passa de 100% de eficiência isentrópica.", "A capacidade calorífica da água não é nula, e não é ela que entra em w = ∫ v dP."],
          ["Com v = 0,001 m³/kg, qual é o trabalho ideal da bomba para elevar a pressão em 5 MPa?", "5 kJ/kg", "0,005 kJ/kg|50 kJ/kg|500 kJ/kg", "5 MPa são 5000 kPa.", "vΔP = 0,001 × 5000 = 5 kJ/kg: muito pouco perto do que a turbina entrega."]]
      ],
      [ // Operações I
        [["Em t = 0 a partícula está parada e acelerando: ainda não há arraste.", "O empuxo não some no fundo: ele existe durante toda a queda.", "Sem viscosidade não haveria arraste viscoso para equilibrar o peso aparente."],
          ["Uma esfera mais densa que o líquido desce com velocidade ainda crescente. O que vale nesse instante?", "Peso aparente maior que o arraste", "Arraste maior que o peso aparente|Arraste igual ao peso aparente|Empuxo maior que o peso", "Velocidade crescente pede força resultante para baixo.", "Enquanto o arraste for menor que o peso aparente, a esfera acelera."]],
        [["O expoente do diâmetro não é 1. Olhe a equação de novo.", "O volume cresce com d³, mas o arraste de Stokes cresce com d. Veja o que sobra.", "O arraste cresce com o diâmetro, mas o peso cresce mais depressa: a velocidade sobe."],
          ["Ainda em Stokes, o diâmetro triplica. Por quanto se multiplica a velocidade terminal?", "9", "3|6|27", "Eleve o fator do diâmetro ao quadrado.", "3² = 9."]],
        [["Os coeficientes juntam viscosidade do filtrado, concentração, área e ΔP. Nenhum deles é viscosidade do sólido.", "Está trocado. Pense no que já existe quando V = 0 e no que cresce com V.", "Com porosidade nula não passaria filtrado, e a área aqui é a do filtro."],
          ["Trocando só a lona por outra com o dobro de Rm, o que muda no gráfico t/V versus V?", "O intercepto dobra e a inclinação fica igual", "A inclinação dobra e o intercepto fica igual|Os dois dobram|Nada muda", "Em qual dos dois termos aparece Rm?", "Rm só está em μRm/(AΔP), o intercepto."]],
        [["Para quadruplicar, a resistência teria de cair. Com s ≈ 1, ela sobe junto com ΔP.", "α = α₀ΔPˢ cresce com a pressão quando s é positivo.", "Quem compacta é a torta. O meio não se fecha por causa disso."],
          ["Se a torta fosse incompressível (s = 0) e dominasse a resistência, o que faria a vazão ao dobrar ΔP, no mesmo volume filtrado?", "Dobraria", "Quase não mudaria|Quadruplicaria|Cairia à metade", "Com s = 0, α não depende de ΔP.", "Com α constante, a vazão acompanha ΔP."]]
      ],
      [ // Operações II
        [["U não é velocidade: a unidade é W/(m²·K).", "Entropia não aparece na equação de projeto.", "As chicanas podem alterar U, mas não são U."],
          ["Duas resistências térmicas em série, por área, valem 0,001 e 0,003 m²·K/W. Quanto vale U?", "250 W/(m²·K)", "1333 W/(m²·K)|500 W/(m²·K)|0,004 W/(m²·K)", "Some as resistências antes de inverter.", "1/0,004 = 250 W/(m²·K)."]],
        [["O arranjo muda a diferença de temperatura, não a convecção nos tubos.", "A queda de pressão vem do escoamento e continua existindo.", "O arranjo não obriga as saídas a ficarem iguais."],
          ["A corrente quente vai de 100 a 60 °C e a fria de 20 a 70 °C. Que arranjo consegue isso?", "Contracorrente", "Cocorrente|Os dois|Nenhum dos dois", "Compare as duas temperaturas de saída.", "A fria sai a 70 °C, acima dos 60 °C da quente. Só em contracorrente."]],
        [["O depósito soma uma resistência em série. Veja o que isso faz com U.", "Com A e ΔTml fixos, Q acompanha U.", "O calor continua indo do fluido quente para o frio."],
          ["U limpo = 1000 W/(m²·K) e Rf = 0,001 m²·K/W. Qual é o U sujo?", "500 W/(m²·K)", "1001 W/(m²·K)|999 W/(m²·K)|2000 W/(m²·K)", "Some Rf a 1/U, não a U.", "1/U = 0,001 + 0,001 = 0,002, então U = 500."]],
        [["Entupido, não há troca para calcular por nenhum dos métodos.", "Sem transferência de calor não há o que calcular, e o ε–NTU vale também em regime turbulento.", "Com entradas iguais, o calor trocado é zero."],
          ["As quatro temperaturas são conhecidas e falta a área. Que caminho é direto?", "Calcular ΔTml e isolar A", "Arbitrar as saídas e iterar|Só é possível medindo a área|Nenhum: faltam dados mesmo com U e Q", "O que faltava antes, agora está dado.", "Com as quatro temperaturas, A = Q/(U ΔTml)."]]
      ],
      [ // Operações III
        [["É o oposto: com y = x, nenhum estágio separa.", "O ponto de ebulição não zera. No azeótropo, a mistura ferve com composição constante.", "O condensador continua necessário. O que falta é diferença entre vapor e líquido."],
          ["Qual valor de αAB facilita mais a separação por destilação?", "2,5", "1,0|1,1|1,5", "Quanto mais longe de 1, mais o vapor difere do líquido.", "Com α = 2,5, a curva de equilíbrio fica mais longe da diagonal."]],
        [["Está trocado. Mais refluxo aproxima a linha de operação da diagonal: pense no número de degraus.", "O refluxo muda a inclinação da linha de operação e, com ela, os estágios.", "A linha coincide com a diagonal no refluxo total, não no mínimo."],
          ["Uma coluna opera com R pouco acima de Rmin. O que acontece com os estágios necessários se R aumentar bastante?", "Diminuem", "Aumentam|Não mudam|Tornam-se infinitos", "Afaste a linha de operação da curva de equilíbrio e conte os degraus.", "Mais refluxo, degraus maiores: menos estágios, com mais energia."]],
        [["Horizontal é q = 0, alimentação de vapor saturado.", "A linha q só cruza a diagonal em zF; nunca coincide com ela.", "A linha q passa por (zF, zF), não pela origem."],
          ["E se a alimentação for metade líquido e metade vapor (q = 0,5)? Qual é a inclinação da linha q?", "−1", "0|+1|Infinita", "Use q/(q − 1).", "0,5/(−0,5) = −1."]],
        [["As retas vêm do balanço de massa com L e V constantes, não do azeótropo.", "O condensador remove calor: é assim que gera o refluxo.", "α define a curva de equilíbrio, não a linha de operação."],
          ["Na retificação, com L = 60 e V = 100 kmol/h constantes, qual é a inclinação da linha de operação?", "0,60", "0,40|1,60|1,67", "A inclinação é L/V.", "60/100 = 0,60, igual em todos os pratos da seção."]]
      ],
      [ // Reatores
        [["Concentração que cai ao longo do comprimento é a descrição do PFR.", "No tanque agitado, a reação ocorre em todo o volume.", "Regime permanente quer dizer que nada muda no tempo, não que a conversão é zero."],
          ["Um CSTR ideal recebe A a 2 mol/L e a saída tem 0,5 mol/L. Qual é a concentração de A dentro do tanque?", "0,5 mol/L", "2 mol/L|1,25 mol/L|1,5 mol/L", "Mistura perfeita: o tanque inteiro é igual a quê?", "Tudo no tanque está nas condições da saída."]],
        [["A mistura perfeita leva o tanque à concentração de saída, onde a taxa é menor.", "Volumes iguais só em ordem zero.", "Com n positivo, 1/(−rA) cresce com X."],
          ["Para ordem zero, com reagente presente até a saída, como se comparam os volumes para a mesma X?", "São iguais", "PFR menor|CSTR menor|Depende do valor de k", "Desenhe 1/(−rA) quando a taxa não depende de X.", "A curva é horizontal: a área e o retângulo coincidem."]],
        [["Cada tanque só acrescenta conversão; ela não tende a zero.", "Um único CSTR é o caso N = 1. Aumentar N afasta o conjunto disso.", "O volume total não mudou, então τ também não."],
          ["Com kτ = 1, um CSTR dá 50% e um PFR dá 63,2%. Que conversão é possível com 5 CSTR iguais em série e o mesmo volume total?", "59,8%", "45%|50%|70%", "O valor fica entre os dois limites.", "1 − (1 + 0,2)⁻⁵ ≈ 0,598."]],
        [["A 2ª lei não decide volume de reator. Quem decide é a forma da taxa com X.", "Em ordem zero a taxa não muda com X: os dois volumes são iguais.", "Volume negativo não existe. Compare o retângulo com a área sob a curva."],
          ["Numa autocatálise com taxa inicial positiva, a taxa cresce até X = 0,5 e depois cai. Para X final de 0,4, quem precisa de menos volume?", "CSTR", "PFR|São iguais|Impossível saber sem T", "Entre 0 e 0,4, a taxa só cresce.", "O tanque inteiro trabalha na maior taxa do intervalo. Passando muito do pico, essa vantagem se perde."]]
      ],
      [ // Numérica
        [["Laplace dá a solução exata de alguns problemas; aqui a ideia é aproximar em pontos.", "Sem condições de contorno o problema não tem solução única.", "Passo infinito não aproxima derivada nenhuma: a precisão vem de passos pequenos."],
          ["Três nós seguidos estão a 20, 26 e 34 °C, com Δx = 1 cm. Qual é a derivada central no nó do meio?", "7 °C/cm", "6 °C/cm|8 °C/cm|14 °C/cm", "Use os dois vizinhos e a distância entre eles.", "(34 − 20)/2 = 7 °C/cm."]],
        [["Nada se discretiza antes de existir a malha e as condições inicial e de contorno.", "Com a malha pronta, o próximo passo é trocar as derivadas.", "Antes de avançar, confira se o passo é estável ou monte o sistema.", "Avançar no tempo é a última etapa."],
          ["Com tudo pronto no esquema explícito, você reduziu Δx. O que refazer antes de avançar no tempo?", "Conferir a estabilidade com o novo Δx", "Nada|Trocar a equação diferencial|Apagar as condições de contorno", "Que grandeza junta Δt e Δx?", "Δx menor aumenta αΔt/Δx²: o passo antigo pode deixar de servir."]],
        [["Com r ≥ 2, o coeficiente central (1 − 2r) é negativo: a solução oscila e cresce.", "Não é um valor exato, é um limite.", "Incondicionalmente estável é o esquema implícito. O explícito tem limite."],
          ["Com α = 1 cm²/s e Δx = 1 cm, qual destes passos é estável no FTCS 1D?", "0,4 s", "0,6 s|1 s|2 s", "Calcule αΔt/Δx² para cada um.", "Só 0,4 s dá r ≤ 0,5."]],
        [["Crank-Nicolson é estável para qualquer r e tem 2ª ordem no tempo.", "Ele é metade implícito: cada passo pede um sistema linear.", "Sem condutividade não haveria condução para simular."],
          ["No Crank-Nicolson, com Δx já muito fino, Δt cai à metade. Por quanto se divide o erro no tempo?", "Cerca de 4", "Cerca de 2|Cerca de 8|Não muda", "O erro no tempo é O(Δt²).", "(1/2)² = 1/4."]]
      ]
    ],
    /* ============ Trilha 2 ============ */
    2: [
      [ // Orgânica
        [["O bromo leva os dois elétrons da ligação. Que carga ele fica tendo?", "OH⁻ é quem chega com o par de elétrons.", "Na SN2 não se forma carbocátion."],
          ["E na reação entre CH₃CH₂Cl e I⁻, que espécie sai?", "Cl⁻", "I⁻|Cl⁺|CH₃CH₂⁺", "Quem sai leva o par da ligação.", "O cloro sai como cloreto, com os dois elétrons."]],
        [["Isso aconteceria se os dois reagentes dobrassem.", "Mais nucleófilo, mais encontros: a velocidade sobe.", "Não mudar seria a SN1, em que o nucleófilo não entra na lei."],
          ["Agora [RX] dobra e [OH⁻] triplica. Por quanto se multiplica a velocidade?", "6", "3|5|9", "As ordens são um e um: multiplique os fatores.", "2 × 3 = 6."]],
        [["Isso valeria se só um reagente fosse diluído. Aqui são os dois.", "k não muda, mas as concentrações mudam.", "Diluir espaça as moléculas: a velocidade cai."],
          ["E se a mesma mistura for diluída até o triplo do volume?", "v/9", "v/3|v/6|3v", "Cada concentração cai a um terço.", "(1/3) × (1/3) = 1/9."]],
        [["[OH⁻] multiplica k; não divide.", "[RX] diminui com o tempo: a reta sobe ou desce?", "Quem está em excesso e constante é o OH⁻, não o RX."],
          ["Com k = 0,02 L/(mol·s) e [OH⁻] = 0,5 mol/L em excesso, qual é a constante aparente?", "0,01 s⁻¹", "0,02 s⁻¹|0,04 s⁻¹|0,52 s⁻¹", "k aparente = k[OH⁻].", "0,02 × 0,5 = 0,01 s⁻¹."]]
      ],
      [ // Físico-Química
        [["Esse é o produto. Molalidade é uma divisão: mol por quilograma de solvente.", "0,10 é a quantidade em mol. Falta dividir pela massa de água.", "0,50 é a massa de água em kg."],
          ["Agora são 0,30 mol de glicose em 1,5 kg de água. Qual é a molalidade em mol/kg?", "0,20", "0,30|0,45|5,0", "Mol dividido por kg de água.", "0,30/1,5 = 0,20 mol/kg."]],
        [["1,86 K seria com 1 mol/kg.", "O abaixamento é o produto Kc × m, com m = 0,20.", "Isso seria com duas partículas por fórmula. A glicose não se dissocia."],
          ["E com glicose a 0,50 mol/kg?", "0,93 K", "0,37 K|1,86 K|3,72 K", "Multiplique Kc pela molalidade.", "1,86 × 0,50 = 0,93 K."]],
        [["Com essa molalidade haveria o dobro de partículas.", "Foi para o lado errado: o sal gera mais partículas, então precisa de menos.", "Isso corresponderia a quatro íons por fórmula. NaCl dá dois."],
          ["E de CaCl₂ totalmente dissociado, para igualar glicose a 0,30 mol/kg?", "0,10 mol/kg", "0,15 mol/kg|0,30 mol/kg|0,90 mol/kg", "CaCl₂ fornece três íons.", "0,30/3 = 0,10 mol/kg."]],
        [["2,00 é o limite ideal. Faça a conta com o valor medido.", "i é ΔT dividido por Kc·m, sem outra divisão por 2.", "i é ΔT dividido por Kc·m, sem multiplicar por 2."],
          ["Outro sal, também a 0,10 mol/kg, deu ΔT = 0,465 K. Qual é o i aparente?", "2,50", "0,25|2,00|4,65", "Divida por 0,186 K.", "0,465/0,186 = 2,50."]]
      ],
      [ // Termodinâmica
        [["A turbina reduz a pressão para extrair trabalho.", "O condensador trabalha em pressão praticamente constante.", "O gerador converte trabalho de eixo em eletricidade; a água não passa por ele."],
          ["No mesmo ciclo, qual componente reduz a pressão do vapor e produz trabalho?", "Turbina", "Bomba|Caldeira|Condensador", "É o que move o gerador.", "O vapor se expande na turbina e entrega trabalho de eixo."]],
        [["Faltou converter: 8 MPa são 8000 kPa.", "Confira a potência de dez: v é 0,001 m³/kg.", "Confira a potência de dez: v é 0,001 m³/kg."],
          ["E se a pressão subir 12 MPa, com o mesmo v?", "12 kJ/kg", "0,012 kJ/kg|1,2 kJ/kg|120 kJ/kg", "Use kPa.", "0,001 × 12000 = 12 kJ/kg."]],
        [["Esse valor ignora o consumo da bomba.", "Isso seria 1000/3000. Calcule primeiro o trabalho líquido.", "Essa é a fração rejeitada no condensador."],
          ["Turbina de 1010 kJ/kg, bomba de 10 kJ/kg e caldeira de 2500 kJ/kg. Qual é o rendimento?", "40%", "25%|40,4%|60%", "Trabalho líquido sobre calor fornecido.", "(1010 − 10)/2500 = 0,40."]],
        [["Esse valor usa a bomba ideal. A real consome mais: divida pela eficiência.", "A vazão multiplica os dois termos: turbina e bomba.", "Esse valor é só da turbina. Falta descontar a bomba."],
          ["E se a eficiência da bomba fosse de 50%, com os outros dados iguais?", "4460 kW", "4490 kW|4500 kW|4520 kW", "A bomba passa a consumir 8/0,5 kJ/kg.", "5 × (908 − 16) = 4460 kW."]]
      ],
      [ // Operações I
        [["A menor tem mais arraste em relação ao peso.", "Chegariam juntas no vácuo. No líquido, a velocidade terminal depende do diâmetro.", "Menor volume é menor diâmetro. Veja como d entra na lei de Stokes."],
          ["Duas esferas de mesmo diâmetro, uma de vidro e outra de aço, sedimentam em Stokes na água. Qual é a mais rápida?", "A de aço", "A de vidro|As duas têm a mesma velocidade|Nenhuma das duas desce", "Olhe a diferença de densidade.", "Com o mesmo d, a velocidade cresce com ρp − ρf, maior para o aço."]],
        [["Esse é só o efeito do diâmetro. A viscosidade também dobrou.", "Os efeitos não se cancelam: compare 2² com 2.", "Esse é só o efeito da viscosidade."],
          ["E se o diâmetro e a viscosidade triplicarem?", "Triplica", "Multiplica por 9|Não muda|Cai a um terço", "Compare 3² com 3.", "9/3 = 3."]],
        [["Isso é 36/0,5: faltou converter mm/s em m/h.", "Com 5 m², Q/A seria 7,2 m/h, mais rápido que a partícula.", "Com 10 m², Q/A seria 3,6 m/h. A partícula desce a 1,8 m/h."],
          ["E para 54 m³/h, com a mesma partícula crítica?", "30 m²", "15 m²|20 m²|108 m²", "A velocidade crítica é 1,8 m/h.", "54/1,8 = 30 m²."]],
        [["Isso seria elevar ao quadrado. A fração é a razão direta das velocidades.", "Divida 0,9 m/h por Q/A.", "Isso vale para partículas com velocidade igual ou maior que Q/A."],
          ["No mesmo tanque, que fração é removida das partículas que descem a 1,35 m/h?", "75%", "50%|56%|100%", "Q/A continua 1,8 m/h.", "1,35/1,8 = 0,75."]]
      ],
      [ // Operações II
        [["Sem perdas externas, nada fica pelo caminho.", "Nenhuma energia é criada no trocador.", "Zero seria sem troca térmica."],
          ["E se 5% do calor cedido (60 kW) se perder para o ambiente?", "57 kW", "55 kW|60 kW|63 kW", "Desconte a perda do que a quente cedeu.", "60 − 3 = 57 kW."]],
        [["Isso é 60/4: faltou a vazão.", "Isso é 60/2: faltou o cp.", "A vazão divide, não multiplica."],
          ["E com 3 kg/s da mesma corrente, absorvendo os mesmos 60 kW?", "5 K", "7,5 K|15 K|20 K", "Mais massa para o mesmo calor.", "60/(3 × 4) = 5 K."]],
        [["Com 3 m² passariam só 30 kW.", "Confira a potência de dez: 500 × 20 = 10 000 W/m².", "Faltou converter 60 kW em 60 000 W."],
          ["E se a diferença média caísse para 10 K?", "12 m²", "3 m²|6 m²|120 m²", "Metade da força motriz, mesma carga.", "60000/(500 × 10) = 12 m²."]],
        [["Essa é a queda de U. A área precisa compensar por 1/0,8.", "A resistência foi de 0,002 para 0,0025. Compare as duas.", "Isso exigiria que a incrustação somasse 0,001 m²·K/W."],
          ["E se a incrustação adicionasse 0,001 m²·K/W?", "50%", "25%|33%|100%", "1/U passa de 0,002 para 0,003.", "0,003/0,002 = 1,5: a área cresce 50%."]]
      ],
      [ // Operações III
        [["αAB maior que 1 quer dizer que A é o mais volátil.", "Nenhum enriqueceria se α fosse 1.", "As frações somam 1: os dois não podem enriquecer juntos."],
          ["E se αAB fosse 0,5?", "B", "A|Nenhum|Os dois", "Abaixo de 1, quem é o mais volátil?", "Com αAB < 1, B é o mais volátil."]],
        [["Essa é a fração de B no vapor.", "Isso seria com α = 1.", "y = 1 só com A puro."],
          ["E para αAB = 3, com o mesmo xA = 0,50?", "3/4", "1/4|1/3|2/3", "Use y = αx/[1 + (α − 1)x].", "1,5/2 = 3/4."]],
        [["Essa é a parte que fica líquida.", "Com 50% de vapor, zA seria a média de 0,50 e 0,667. Confira se bate com 0,60.", "Com 90% de vapor, zA ficaria quase igual a yA."],
          ["E se a alimentação tivesse zA = 0,55, com as mesmas composições de saída?", "30%", "50%|60%|70%", "Use (z − x)/(y − x).", "0,05/0,1667 = 0,30."]],
        [["Com 60% vaporizado, y chega a 2/3, não a 0,80.", "A vazão muda a quantidade, não o equilíbrio.", "Vaporizando tudo, o vapor sai com a composição da alimentação: 0,60."],
          ["Ainda com zA = 0,60 e αAB = 2, qual é o maior yA que um estágio alcança?", "0,75, quando quase nada vaporiza", "0,80, com metade vaporizada|0,60, sempre|1,00, com calor suficiente", "O líquido mais rico em A que se pode ter é a própria alimentação.", "No limite, x = 0,60 e y = 1,2/1,6 = 0,75."]]
      ],
      [ // Reatores
        [["Esse é o inverso: vazão dividida por volume.", "20 é a vazão. Falta relacioná-la com o volume.", "Multiplicou. O tempo espacial é uma divisão."],
          ["E para um reator de 240 L que recebe 30 L/min?", "8 min", "0,125 min|30 min|7200 min", "Volume sobre vazão.", "240/30 = 8 min."]],
        [["Esse é o resultado do PFR.", "Isso é k em porcentagem. Falta combinar com τ.", "Conversão total exigiria τ infinito."],
          ["E se τ fosse 15 min, com o mesmo k?", "75%", "50%|60%|95%", "Agora kτ = 3.", "3/(1 + 3) = 0,75."]],
        [["Esse é o CSTR com o mesmo kτ.", "Essa é a fração que sobra.", "Isso exigiria kτ ≈ 1,39."],
          ["E no mesmo PFR com kτ = 2?", "86,5%", "13,5%|66,7%|100%", "Calcule 1 − exp(−2).", "exp(−2) ≈ 0,135."]],
        [["Isso seria com kτ = 1 em cada tanque.", "Esse é um único CSTR com o volume todo.", "Esse é o limite do PFR."],
          ["E com quatro CSTR iguais e o mesmo kτ total = 1?", "59,0%", "50%|55,6%|63,2%", "Cada tanque tem kτ = 0,25.", "1 − (1/1,25)⁴ ≈ 0,590."]]
      ],
      [ // Numérica
        [["Esse é o número de intervalos. Falta contar uma ponta.", "Esses são só os nós internos.", "Um a mais: os índices vão de 0 a 10."],
          ["E para 25 intervalos?", "26", "24|25|27", "Intervalos mais um.", "Os índices vão de 0 a 25."]],
        [["Confira a potência de dez: Δx² não é 10⁻³.", "Confira a potência de dez: Δx² não é 10⁻⁵.", "Faltou elevar Δx ao quadrado."],
          ["E com Δt = 2 s, mantendo α e Δx?", "0,2", "0,02|0,4|0,8", "Fo é proporcional a Δt.", "2 × 10⁻⁵/10⁻⁴ = 0,2."]],
        [["Essa é a queda, 0,4 × 60. Falta subtrair do valor atual.", "Isso sairia com Fo = 0,2.", "O sinal trocou: os vizinhos estão mais frios, então o nó esfria."],
          ["E com Fo = 0,5?", "30 °C", "0 °C|36 °C|45 °C", "A segunda diferença continua −60 °C.", "60 − 0,5 × 60 = 30 °C: a média dos vizinhos."]],
        [["Isso mantém Fo = 0,4. A pergunta é o passo máximo, com Fo = 0,5.", "Com 2 s, Fo seria 0,8.", "Esse era o limite da malha antiga."],
          ["E se, partindo da mesma malha original, Δx caísse a um terço?", "0,56 s", "0,44 s|1,25 s|1,67 s", "Com 4 s, Fo sobe por um fator 9.", "Fo = 3,6 com 4 s. O limite é 4 × 0,5/3,6 ≈ 0,56 s."]]
      ]
    ]
  };

  const ENCONTROS = ["soldier1", "soldier2", "boss0", "boss1"];
  const REFORCO = {};
  for (const t of ["1", "2"]) BRUTO[t].forEach((mundo, m) => mundo.forEach(([pistas, r], i) => {
    const [q, certa, erradas, dica, porque] = r;
    REFORCO[`${t}:${m}:${ENCONTROS[i]}`] = {
      pistas,
      retomada: { q, porque, ops: [{ t: certa, ok: true }, ...erradas.split("|").map((x) => ({ t: x, pista: dica }))] }
    };
  }));

  // Onde a trilha 1 muda de fenômeno no meio do mundo: o jogo avisa em vez de emendar
  const NOVO_TOPICO = {
    "1:0:boss1": "Esterificação de Fischer",
    "1:3:boss0": "Filtração com torta"
  };

  raiz.NATAL_REFORCO = { REFORCO, NOVO_TOPICO, ENCONTROS };
})(typeof window !== "undefined" ? window : globalThis);
