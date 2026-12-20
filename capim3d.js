/**
 * Mod 453 (E2) — capim macio.
 * O tufo antigo eram triângulos largos e escuros terminando em ponta: de perto pareciam espinhos. Aqui cada lâmina é uma fita
 * fina que se curva para fora e termina arredondada, com tamanhos bem diferentes no mesmo tufo. A base tem a cor do chão (o
 * tufo nasce dele, sem mancha escura) e as normais apontam para cima, para a luz bater igual no capim e no terreno.
 */
const rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

/** Dados puros do tufo: posições, cores, normais e índices. `gomos` = divisões da lâmina (mais gomos, curva mais suave). */
export function tufoMacio({ laminas = 17, gomos = 2, altura = .36, largura = .017, raio = .3, curva = .15, semente = 453, base = [.1, .22, .045], ponta = [.29, .47, .13] } = {}) {
  const r = rng(semente), pos = [], cor = [], nor = [], idx = [];
  for (let b = 0; b < laminas; b++) {
    const ang = (b + r() * .8) / laminas * Math.PI * 2, d = Math.sqrt(r()) * raio, h = altura * (.5 + r() * .62), w = largura * (.75 + r() * .5), dobra = curva * (.35 + r() * .9) * h / altura;
    const ox = Math.cos(ang), oz = Math.sin(ang), giro = ang + Math.PI / 2 + (r() - .5) * 1.3, lx = Math.cos(giro), lz = Math.sin(giro), k = pos.length / 3, claro = .85 + r() * .3;
    const poe = (f, meia) => { // f = fração da altura; a fita cai para fora conforme sobe
      const fora = d + dobra * f * f, y = h * (f - .16 * f * f * dobra / curva), x = ox * fora, z = oz * fora;
      for (const s of meia ? [-1, 1] : [0]) { pos.push(x + lx * meia * s, y, z + lz * meia * s); nor.push(ox * .22 * f, 1, oz * .22 * f); for (let q = 0; q < 3; q++) cor.push((base[q] + (ponta[q] - base[q]) * f ** 1.25) * (f ? claro : 1)); }
    };
    for (let g = 0; g <= gomos; g++) { const f = g / gomos * .9; poe(f, w * (1 - .5 * (g / gomos) ** 2)); if (g) { const a = k + g * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    poe(1, 0); const t = k + gomos * 2; idx.push(t, t + 1, t + 2); // a fita ainda tem meia largura aqui: a ponta fica redonda, não agulha
  }
  return { pos, cor, nor, idx };
}

export function geometriaCapim(THREE, opcoes) {
  const { pos, cor, nor, idx } = tufoMacio(opcoes), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.computeBoundingSphere(); return g;
}

/** A lâmina tem duas faces, mas a normal vale para as duas: sem isto o three.js inverte a de trás e metade do capim fica preta. */
export function luzDosDoisLados(THREE, material) {
  const antes = material.onBeforeCompile, chave = material.customProgramCacheKey?.() || '';
  material.onBeforeCompile = (sh, r) => { antes?.call(material, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  material.customProgramCacheKey = () => chave + '|capim453'; return material;
}
