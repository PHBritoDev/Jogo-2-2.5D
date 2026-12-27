/**
 * Mod 482 — saia do chão das estradas. O chão da estrada e o do lugar vizinho são malhas separadas e, onde uma termina, a altura
 * das duas não casa: pela diferença se via o céu (o "limbo" que o criador achou no mapa). Em toda borda livre desce uma parede
 * curta com a cor e a luz da própria borda, vista dos dois lados.
 *
 * `cheias` = índices `j * w + i` das células que existem num bloco de `w` × `h` vértices. Devolve novos vetores e completa `indices`.
 */
export function saiaDoChao(cheias, w, h, { P, N, C, UV }, indices, fundo = 4) {
  const tem = new Set(cheias), beiras = [];
  const vazia = (i, j) => i < 0 || j < 0 || i >= w - 1 || j >= h - 1 || !tem.has(j * w + i);
  for (const a of cheias) { const i = a % w, j = (a - i) / w;
    if (vazia(i, j - 1)) beiras.push([a, a + 1]);
    if (vazia(i, j + 1)) beiras.push([a + w, a + w + 1]);
    if (vazia(i - 1, j)) beiras.push([a, a + w]);
    if (vazia(i + 1, j)) beiras.push([a + 1, a + w + 1]); }
  const n = P.length / 3, novo = new Map();
  for (const b of beiras) for (const v of b) if (!novo.has(v)) novo.set(v, n + novo.size);
  const cresce = (de, por) => { const t = new Float32Array((n + novo.size) * por); t.set(de); for (const [v, k] of novo) for (let c = 0; c < por; c++) t[k * por + c] = de[v * por + c]; return t; };
  const sai = { P: cresce(P, 3), N: cresce(N, 3), C: cresce(C, 3), UV: cresce(UV, 2) };
  for (const k of novo.values()) sai.P[k * 3 + 1] -= fundo;
  for (const [a, b] of beiras) { const c = novo.get(a), d = novo.get(b); indices.push(a, b, c, b, d, c, a, c, b, b, c, d); }
  return sai;
}
