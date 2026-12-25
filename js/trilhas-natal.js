// Carregar depois de questions.js e antes de game.js.
// Trilha 2 pelo seletor do mapa ou direto em game.html?trilha=2.
// A seleção é por trilha inteira para manter a sequência. O jogo embaralha as opções.
(() => {
  const linhas = [
    [
      ["Na reação SN2 entre CH₃Br e OH⁻, que espécie sai com o par da ligação C–Br?", "Br⁻|Br⁺|OH⁻|CH₃⁺", "A ligação se rompe heteroliticamente.", "O Br leva os dois elétrons da ligação e sai como brometo."],
      ["Em uma SN2 elementar, dobramos apenas [OH⁻]. Como muda a velocidade inicial?", "Dobra|Quadruplica|Cai à metade|Não muda", "Use v = k[RX][OH⁻].", "A ordem parcial em OH⁻ é um."],
      ["Duplicamos o volume de uma mistura SN2 com o mesmo solvente, mantendo k e os mols. Qual é a nova velocidade por volume?", "v/4|v/2|v|2v", "A diluição altera os dois reagentes.", "Cada concentração cai à metade. O produto cai a um quarto."],
      ["Em outra SN2, [OH⁻] fica praticamente constante por grande excesso. O gráfico de ln([RX]/[RX]₀) contra t é linear. Qual a inclinação?", "−k[OH⁻]|−k/[OH⁻]|+k[OH⁻]|−2k[RX]₀", "Agrupe os termos constantes.", "A cinética aparente é de primeira ordem, com k aparente igual a k[OH⁻]."]
    ],[
      ["Uma calda contém 0,10 mol de glicose e 0,50 kg de água. Qual é a molalidade em mol/kg?", "0,20|0,05|0,10|0,50", "Use a massa do solvente.", "0,10/0,50 = 0,20 mol/kg."],
      ["Para glicose ideal a 0,20 mol/kg em água, Kc = 1,86 K·kg/mol. Qual o abaixamento crioscópico?", "0,372 K|1,86 K|0,093 K|0,744 K", "Glicose não se dissocia.", "ΔT = 1 × 1,86 × 0,20 K."],
      ["Para NaCl totalmente dissociado, qual molalidade ideal produz o mesmo efeito que glicose a 0,20 mol/kg?", "0,10 mol/kg|0,20 mol/kg|0,40 mol/kg|0,05 mol/kg", "Iguale i vezes a molalidade.", "Cada unidade de NaCl fornece dois íons no modelo ideal."],
      ["Com NaCl a 0,10 mol/kg e Kc = 1,86 K·kg/mol, mede-se ΔT = 0,335 K. Qual é o fator i aparente?", "1,80|2,00|0,90|3,60", "Divida ΔT por Kc m.", "0,335/0,186 ≈ 1,80. Interações iônicas podem afastar o resultado do limite ideal."]
    ],[
      ["No ciclo de Rankine, qual componente eleva a pressão da água líquida?", "Bomba|Turbina|Condensador|Gerador elétrico", "Siga o líquido depois do condensador.", "A bomba recebe trabalho para pressurizar o líquido."],
      ["Uma bomba ideal eleva a pressão em 8 MPa. Para v = 0,001 m³/kg constante, qual o trabalho específico consumido?", "8 kJ/kg|0,008 kJ/kg|80 kJ/kg|800 kJ/kg", "Converta MPa em kPa.", "vΔP = 0,001 × 8000 = 8 kJ/kg."],
      ["A turbina fornece 908 kJ/kg, a bomba exige 8 kJ/kg e a caldeira fornece 3000 kJ/kg. Qual é o rendimento térmico?", "30%|30,27%|33,3%|70%", "Desconte a bomba.", "O trabalho líquido é 900 kJ/kg. A razão 900/3000 é 0,30."],
      ["A bomba agora tem eficiência isentrópica de 80%. Com trabalho ideal de 8 kJ/kg, turbina de 908 kJ/kg e vazão de 5 kg/s, qual a potência líquida?", "4490 kW|4500 kW|4508 kW|4540 kW", "A bomba real consome mais.", "O consumo é 8/0,8 = 10 kJ/kg. A potência é 5 × (908 − 10) kW."]
    ],[
      ["Duas esferas isoladas do mesmo material sedimentam em regime de Stokes no mesmo líquido. Qual chega primeiro ao fundo, partindo da mesma altura à velocidade terminal?", "A de maior diâmetro|A de menor diâmetro|Chegam juntas|A de menor volume", "Considere partículas mais densas que o líquido.", "A velocidade terminal é proporcional ao quadrado do diâmetro."],
      ["Em Stokes, se o diâmetro dobra e a viscosidade também dobra, mantendo densidades e g, como muda a velocidade terminal?", "Dobra|Quadruplica|Não muda|Cai à metade", "Compare d²/μ.", "O fator é 4/2 = 2."],
      ["Um decantador ideal recebe 36 m³/h. A partícula crítica sedimenta a 0,5 mm/s. Qual é a área superficial mínima?", "20 m²|72 m²|5 m²|10 m²", "Iguale Q/A à velocidade crítica.", "0,5 mm/s = 1,8 m/h. A = 36/1,8 = 20 m²."],
      ["No modelo ideal de sedimentação discreta, Q = 36 m³/h e A = 20 m². Que fração de partículas com velocidade de 0,9 m/h é removida para alimentação uniforme na profundidade?", "50%|25%|75%|100%", "Compare a velocidade com Q/A.", "A fração é o menor valor entre 1 e 0,9/1,8. Dobrar apenas a profundidade não altera essa razão."]
    ],[
      ["Em regime permanente, sem perdas externas, a corrente quente cede 60 kW. Quanto recebe a fria?", "60 kW|30 kW|120 kW|0 kW", "Faça um balanço no trocador.", "O calor cedido por uma corrente é recebido pela outra."],
      ["Uma corrente de 2 kg/s absorve 60 kW sem mudar de fase. Com cp = 4 kJ/(kg·K), qual é a elevação de temperatura?", "7,5 K|15 K|30 K|120 K", "Use Q̇ = ṁ cp ΔT.", "60/(2 × 4) = 7,5 K."],
      ["Para transferir 60 kW com U = 500 W/(m²·K), diferença média logarítmica de 20 K e F = 1, qual área é necessária?", "6 m²|3 m²|60 m²|0,006 m²", "Uniformize W e kW.", "A = 60000/(500 × 20) = 6 m²."],
      ["U limpo = 500 W/(m²·K). A incrustação adiciona 0,0005 m²·K/W na mesma base. Para manter a carga e a diferença média, quanto deve aumentar a área?", "25%|20%|5%|50%", "Some resistências antes de inverter.", "1/U passa de 0,002 para 0,0025 m²·K/W. U cai 20%, e a área cresce 25%."]
    ],[
      ["No equilíbrio binário com αAB = 2 e ambos os componentes presentes, qual componente enriquece o vapor em relação ao líquido?", "A|B|Nenhum|Os dois", "Compare αAB com 1.", "A razão A/B no vapor é o dobro da razão no líquido."],
      ["Se xA = 0,50 e αAB = 2, qual é a fração molar de A no vapor em equilíbrio?", "2/3|1/3|1/2|1", "Use y = αx/[1 + (α − 1)x].", "y = 1/1,5 = 2/3."],
      ["Em uma vaporização parcial, xA = 0,50, yA = 2/3 e a alimentação tem zA = 0,60. Que fração molar da alimentação sai como vapor?", "60%|40%|50%|90%", "Escreva z = (1 − β)x + βy.", "β = (0,60 − 0,50)/(2/3 − 0,50) = 0,60."],
      ["Um estágio de equilíbrio recebe zA = 0,60 e αAB constante igual a 2. É possível retirar vapor com yA = 0,80 sem outra alimentação?", "Não, exigiria xA = 2/3, superior a zA|Sim, com 60% vaporizado|Sim, basta reduzir a vazão à metade|Sim, vaporizando tudo", "A composição global deve ficar entre as duas composições de saída.", "Invertendo a relação de equilíbrio, x = y/(2 − y) = 2/3. Ambas as saídas seriam mais ricas em A que a alimentação."]
    ],[
      ["Um reator de 100 L recebe 20 L/min. Qual é o tempo espacial?", "5 min|0,2 min|20 min|2000 min", "Divida o volume pela vazão de entrada.", "τ = 100/20 = 5 min."],
      ["Em CSTR ideal permanente, reação irreversível de primeira ordem, densidade constante, k = 0,2 min⁻¹ e τ = 5 min. Qual é X?", "50%|63,2%|20%|100%", "X = kτ/(1 + kτ).", "kτ = 1, logo X = 1/2."],
      ["Em PFR ideal isotérmico de densidade constante, primeira ordem irreversível e kτ = 1, qual é X?", "63,2%|50%|36,8%|75%", "A fração remanescente é exp(−kτ).", "X = 1 − exp(−1) ≈ 0,632."],
      ["Divida o volume em dois CSTR ideais iguais em série. Para primeira ordem irreversível isotérmica, densidade constante e kτ total = 1, qual é X global?", "55,6%|75%|50%|63,2%", "Cada tanque tem kτ = 0,5.", "A fração remanescente é (1/1,5)² = 4/9. A conversão é 5/9."]
    ],[
      ["Uma barra de 1 m é dividida em 10 intervalos uniformes. Quantos nós há contando as duas pontas?", "11|10|9|12", "Inclua o nó de origem.", "Os índices vão de 0 a 10."],
      ["No FTCS de difusão 1D, α = 10⁻⁵ m²/s, Δx = 0,01 m e Δt = 4 s. Quanto vale Fo?", "0,4|0,04|4|0,004", "Fo = αΔt/Δx².", "Fo = 4 × 10⁻⁵/10⁻⁴ = 0,4."],
      ["Um nó interno está a 60 °C e seus vizinhos a 20 e 40 °C. Com Fo = 0,4, malha uniforme e sem fonte, qual a próxima temperatura por FTCS?", "36 °C|24 °C|48 °C|84 °C", "Some Fo vezes a segunda diferença ao valor atual.", "60 + 0,4 × (20 − 120 + 40) = 36 °C."],
      ["Em difusão 1D por FTCS, Fo inicial = 0,4 para Δt = 4 s. Ao reduzir Δx à metade, qual é o maior passo permitido pelo critério Fo ≤ 0,5?", "1,25 s|1 s|2 s|5 s", "Diferencie manter Fo de atingir seu limite.", "Com 4 s, Fo sobe a 1,6. O limite é 4 × 0,5/1,6 = 1,25 s. Usar 1 s preservaria Fo = 0,4."]
    ]
  ]
  const extras = linhas.map((grupo, id) => grupo.map(([question, escolhas, hint, explanation], i) => ({
    id: 'extra-' + id + '-' + i, type: 'choice', question, hint, explanation,
    difficulty: ['Fácil','Médio','Difícil','Profundo'][i],
    options: escolhas.split('|').map((text,j) => ({text, correct:j === 0}))
  })))
  const base = window.NATAL_STAGES
  const segunda = base.map(st => {
    const q = extras[st.id]
    if (!q) return st
    return {...st, soldier1:{...st.soldier1,...q[0]}, soldier2:{...st.soldier2,...q[1]},
      boss:{...st.boss,rounds:q.slice(2)}}
  })
  // As duas trilhas ficam disponíveis; o jogo escolhe pelo seletor ou por ?trilha=2
  window.NATAL_TRILHAS = {
    1: { nome: 'Conceitos', icone: '💡', resumo: 'O porquê de cada fenômeno', de: 'S<sub>N</sub>2', ate: 'a Crank-Nicolson', stages: base },
    2: { nome: 'Cálculos', icone: '🧮', resumo: 'Um fenômeno por mundo, com contas', de: 'S<sub>N</sub>2', ate: 'à estabilidade numérica', stages: segunda }
  }
})()
