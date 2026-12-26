# Cartão & Jogo de Natal — Equipe de Química 🎄⚗️

Um cartão interativo de Natal com um jogo 2D feito para celular, criado para celebrar o fim de ano com a equipe de professores de Química e Engenharia Química!

## ✨ O que tem aqui

- **Cartão (`index.html`)**
  - Cena animada de inverno: toque na estrela, acenda a árvore e abra o presente **`De: João Paulo`**.
  - Quem tem pressa toca em **Ler a mensagem agora** (ou abre `index.html#mensagem`). Ninguém precisa jogar para receber o cartão.
  - Os 9 bonequinhos (sem nomes!), cada um com sua mensagem e com o atalho para jogar com ele.
  - Dois modos de jogo: **Missão rápida** (um tema, 3 a 5 minutos) e **Expedição** (oito mundos, com progresso salvo).
- **Missão Natal Químico (`game.html`)**
  - Oito mundos, cada um com percurso de plataforma próprio, dois soldados e um chefe de dois golpes.
  - Duas trilhas de 32 questões: **Conceitos** e **Cálculos** (`game.html?trilha=2`).
  - Em Operações Unitárias 1, a **missão do decantador**: regular área e vazão para salvar os presentes.
  - Cada bonequinho tem uma técnica. Quem orienta o mundo usa a dele contra você e, vencido, vira aliado.
  - A primeira estrela libera uma mensagem. As oito acendem a árvore da equipe.

| Mundo | Percurso | Trilha 1 · Conceitos | Trilha 2 · Cálculos |
|---|---|---|---|
| 🧪 Orgânica | Vale das Moléculas | S<sub>N</sub>2, S<sub>N</sub>1 e esterificação de Fischer | velocidade na S<sub>N</sub>2 |
| ❄️ Físico-Química | Serra Crioscópica | propriedades coligativas | molalidade, crioscopia, fator *i* |
| 🔥 Termodinâmica | Usina de Rankine | ciclo de Rankine | trabalho, rendimento, potência |
| ⏳ Operações 1 | Cânion dos Sólidos | Stokes e filtração | decantador |
| 🌡️ Operações 2 | Forja Térmica | trocadores e incrustação | balanço, área, incrustação |
| 🗼 Operações 3 | Torre de Destilação | McCabe-Thiele | equilíbrio e *flash* |
| ⚗️ Reatores | Reator Polar | CSTR e PFR | conversão e tanques em série |
| 💻 Numérica | Matriz de Neve | diferenças finitas | Fourier e estabilidade |

## 🚀 Como executar

Abra o `index.html` em qualquer navegador moderno, ou acesse a versão publicada:

`https://natal-equipe-quimica.pages.dev/`

A publicação é automática: cada merge na `main` atualiza o site no Cloudflare Pages.

Não há servidor, instalação nem dependência obrigatória. O progresso fica só no navegador de quem joga (`localStorage`); nada é enviado.

Endereços úteis: `game.html?avatar=ID` (1 a 9), `game.html?trilha=2`, `game.html?modo=rapida`, `game.html?modo=expedicao`.

## 🧩 Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Questões da trilha 1 / trilha 2 | `js/questions.js` / `js/trilhas-natal.js` |
| Pistas por erro e retomadas | `js/reforco.js` |
| Quem orienta cada disciplina, técnicas, mensagens | `js/professores.js` (`DISCIPLINAS` está vazio de propósito) |
| Rostos dos bonequinhos no jogo | `assets/rostos/` e `js/rostos.js` (altura do queixo e do gorro de cada um) |
| Percursos dos mundos | `js/fases.js` (física em `js/plataforma.js`, desenho em `js/plataforma-desenho.js`) |
| Decantador e estações dos outros mundos | `js/equipamentos.js` e `js/estacoes.js` |
| O que é salvo | `js/progresso.js` |
| Telas e regras do jogo | `game.html`, `css/game.css`, `js/game.js` |

## ✅ Testes

- `node testes/logica.js`: contas, acervo, equipamentos e progresso salvo.
- `node testes/fases.js`: um robô prova que toda fase tem saída.
- `testes/telas.html?cena=batalha&tamanhos=320x568,360x640,390x844,640x360`: joga sozinho em um celular simulado e confere cada tela. Precisa ser aberto por um servidor (`python3 -m http.server`). Cenas: `cartao`, `mapa`, `batalha`, `missao`, `fase`, `vitoria`, `bonecos` (os nove personagens em cada pose), `golpes` (o inimigo só cai depois da última pergunta).
