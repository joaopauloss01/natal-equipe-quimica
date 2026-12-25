/* -------------------------------------------------------------------
 * Missão Natal Químico — Os bonecos com o rosto de cada pessoa
 *
 * assets/rostos/rosto_N.webp é o retrato de assets/avatars recortado no
 * contorno do gorro, do cabelo e do queixo. O retrato inteiro continua no
 * cartão, na escolha e na árvore.
 * MEDIDAS: [x do queixo, y do queixo, largura, altura] em pixels do recorte.
 * Do topo do gorro ao queixo são sempre 240 px, então toda cabeça sai do
 * mesmo tamanho, com cabelo comprido ou não.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  const ALTURA = 240, TAU = Math.PI * 2;
  const MEDIDAS = {
    1: [88, 240, 221, 242], 2: [134, 240, 218, 242], 3: [127, 240, 205, 242], 4: [151, 240, 252, 320], 5: [81, 240, 207, 242],
    6: [139, 240, 246, 265], 7: [128, 240, 213, 243], 8: [111, 240, 261, 307], 9: [86, 240, 226, 244]
  };
  const imagens = new Map(), prontas = new Map();

  // Só vale se carregou mesmo; sem isso, o jogo desenha o rosto padrão
  function rosto(id) {
    if (!MEDIDAS[id]) return null;
    if (!imagens.has(id)) {
      const img = new Image();
      img.src = `assets/rostos/rosto_${id}.webp`;
      imagens.set(id, img);
    }
    const img = imagens.get(id);
    return img.complete && img.naturalWidth > 0 ? { id, img } : null;
  }

  /* Cópia já no tamanho da tela: reduzir de uma vez a cada quadro deixaria o
   * rosto serrilhado e tremendo. `cor` devolve a silhueta, para golpe e queda. */
  function copia(r, px, cor) {
    const alt = Math.max(16, Math.min(ALTURA, Math.ceil(px / 6) * 6)), chave = `${r.id}:${alt}:${cor || ""}`;
    if (prontas.has(chave)) return prontas.get(chave);
    const [, , w, h] = MEDIDAS[r.id], k = alt / ALTURA;
    let fonte = r.img, fw = w, fh = h;
    while (fw * 0.5 > w * k) { // metade por metade, para não perder os traços finos
      const m = document.createElement("canvas");
      m.width = Math.ceil(fw / 2); m.height = Math.ceil(fh / 2);
      m.getContext("2d").drawImage(fonte, 0, 0, m.width, m.height);
      fonte = m; fw = m.width; fh = m.height;
    }
    const t = document.createElement("canvas");
    t.width = Math.max(1, Math.round(w * k)); t.height = Math.max(1, Math.round(h * k));
    const c = t.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(fonte, 0, 0, t.width, t.height);
    if (cor) { c.globalCompositeOperation = "source-in"; c.fillStyle = cor; c.fillRect(0, 0, t.width, t.height); }
    if (prontas.size > 40) prontas.clear();
    prontas.set(chave, t);
    return t;
  }

  /* Cabeça com a ponta do queixo em (x, y) e altura `alt` do gorro ao queixo.
   * gira: inclinação em torno do queixo; cor e forca: clarão do golpe ou sombra da queda. */
  function cabeca(c, r, x, y, alt, { gira = 0, cor = null, forca = 0 } = {}) {
    const [qx, qy, w, h] = MEDIDAS[r.id], k = alt / ALTURA;
    const m = c.getTransform ? c.getTransform() : { a: 2, b: 0 };
    const px = alt * Math.hypot(m.a, m.b);
    c.save();
    c.translate(x, y);
    if (gira) c.rotate(gira);
    c.drawImage(copia(r, px), -qx * k, -qy * k, w * k, h * k);
    if (cor && forca) { c.globalAlpha *= forca; c.drawImage(copia(r, px, cor), -qx * k, -qy * k, w * k, h * k); }
    c.restore();
  }

  function caixa(c, x, y, w, h, q) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, q); else c.rect(x, y, w, h);
  }

  /* Corpo do(a) professor(a) chefe, de frente para o jogador (à esquerda).
   * Pés em y = 0 e pescoço em y = -alt; as medidas saem de `alt`. */
  function corpoChefe(c, alt, { cor, faixa, t = 0, golpe = false, caido = false }) {
    const u = alt / 47;
    c.save();
    c.scale(u, u);
    c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = "#1e293b"; c.lineWidth = 9; c.beginPath();
    c.moveTo(-6, -18); c.lineTo(-13, -3); c.moveTo(6, -18); c.lineTo(12, -3); c.stroke();
    // Braço de trás, casaco e braço da frente
    const p = caido ? 9 : Math.sin(t * 7) * 2.5, braco = (x0, x1, y1) => {
      c.strokeStyle = "#ffd86b"; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, -38); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = cor; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, -38); c.lineTo(x1, y1); c.stroke();
      c.fillStyle = "#f59e0b"; c.strokeStyle = "#7c2d12"; c.lineWidth = 1.2; c.beginPath(); c.arc(x1, y1, 6.5, 0, TAU); c.fill(); c.stroke();
    };
    braco(11, 23, -28 + p);
    c.fillStyle = cor; c.strokeStyle = "#ffd86b"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-12, -48); c.lineTo(12, -48); c.quadraticCurveTo(19, -30, 20, -14); c.lineTo(-20, -14); c.quadraticCurveTo(-19, -30, -12, -48); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#f8fafc"; caixa(c, -20.5, -17, 41, 6, 3); c.fill();
    c.fillStyle = faixa; c.fillRect(-17.5, -29, 35, 5.5);
    c.fillStyle = "#ffd86b"; caixa(c, -4.5, -30.5, 9, 8.5, 2); c.fill();
    braco(-11, golpe ? -33 : -25, golpe ? -37 : -35 + p);
    c.restore();
  }

  raiz.NATAL_ROSTOS = { rosto, cabeca, corpoChefe, MEDIDAS, ALTURA };
})(typeof window !== "undefined" ? window : globalThis);
