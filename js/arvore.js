/* -------------------------------------------------------------------
 * Missão Natal Químico — A árvore da equipe
 * Cada estrela de um mundo acende a luz da cor dele. Com as oito, a árvore
 * inteira acende e os nove bonequinhos viram enfeites.
 * ------------------------------------------------------------------- */
(function (raiz) {
  "use strict";
  // Lugar de cada luz e de cada rosto no desenho de 320 x 300
  const LUZES = [[160, 57], [160, 137], [131, 167], [189, 167], [131, 222], [189, 222], [50, 262], [270, 262]];
  const ROSTOS = [[160, 95], [128, 134], [192, 134], [102, 180], [160, 192], [218, 180], [82, 244], [160, 250], [238, 244]];

  function estrela(x, y, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
      d += `${i ? "L" : "M"}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    return d + "Z";
  }

  /* acesas: lista de sim/não por mundo; cores: cor de cada mundo;
   * rostos: endereços das imagens (só aparecem com a árvore completa) */
  function svg({ acesas, cores, rostos = [], rotulo = "" }) {
    const cheia = acesas.length > 0 && acesas.every(Boolean);
    const andar = (y1, y2, meia, cor) => `<path d="M160 ${y1} L${160 + meia} ${y2} Q160 ${y2 + 14} ${160 - meia} ${y2} Z" fill="${cor}"/>`;
    const luzes = LUZES.slice(0, acesas.length).map(([x, y], i) => acesas[i]
      ? `<g class="luz"><circle cx="${x}" cy="${y}" r="17" fill="${cores[i]}" opacity="0.28"/><circle cx="${x}" cy="${y}" r="8.5" fill="${cores[i]}" stroke="#fffbeb" stroke-width="2"/></g>`
      : `<circle cx="${x}" cy="${y}" r="7.5" fill="#12352c" stroke="#5b8a7a" stroke-width="2"/>`).join("");
    const caras = cheia ? rostos.slice(0, ROSTOS.length).map((src, i) => {
      const [x, y] = ROSTOS[i];
      return `<clipPath id="arv${i}"><circle cx="${x}" cy="${y}" r="21"/></clipPath><image href="${src}" x="${x - 21}" y="${y - 21}" width="42" height="50" preserveAspectRatio="xMidYMin slice" clip-path="url(#arv${i})"/><circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#ffd86b" stroke-width="3"/>`;
    }).join("") : "";
    return `<svg viewBox="0 0 320 300" role="img" aria-label="${rotulo}" class="arvore${cheia ? " cheia" : ""}">
      <rect x="146" y="266" width="28" height="30" rx="4" fill="#7c4a21"/>
      ${andar(118, 272, 134, "#0b5d46")}${andar(70, 206, 102, "#0e7355")}${andar(26, 136, 68, "#138a66")}
      ${caras}${luzes}
      <path d="${estrela(160, 26, cheia ? 21 : 16)}" fill="${cheia ? "#fde047" : "#3f5d55"}" stroke="${cheia ? "#fffbeb" : "#6b8d82"}" stroke-width="2"/>
    </svg>`;
  }
  raiz.NATAL_ARVORE = { svg };
})(typeof window !== "undefined" ? window : globalThis);
