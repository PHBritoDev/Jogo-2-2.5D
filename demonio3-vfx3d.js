/**
 * Demonio3 — VFX das garras (identidade própria: rasgo carmesim fino com núcleo quase branco, sem fumaça).
 *
 * • Garras legíveis sem deformar a malha: os vértices das garras (pele presa SÓ ao osso da mão e além da palma, medidos
 *   na pose de ligação) ganham um atributo de máscara; o material acende a ponta em brasa carmesim só durante a janela
 *   do golpe (antecipação → contato → apaga). Nenhum vértice se move; zero draw call extra.
 * • Rastro: amostra a base e a ponta reais da mão (pontos presos ao osso) nas janelas de dano; três riscos finos
 *   (garras) nos golpes comuns, crescente única e larga nos finalizadores. Impacto curto no contato.
 */
export const D3_STYLE = Object.freeze({
  // golpes da cadeia: três riscos finos, vida curta (leitura rápida, nada de tela poluída)
  demonio3: { core: 0xfff1ee, body: 0xe0122b, rim: 0x2a0006, accent: 0xff5a3c, dark: 0x050002, blend: 'normal', rakes: 3, width: .62, ext: 1.05, inner: .06, life: .2, sparks: 0xff3a2a, spark2: 0x140003, star: 0xffd8d0 },
  // finalizador: crescente única, mais larga e um pouco mais longa (pontua o fim da cadeia)
  demonio3F: { core: 0xffffff, body: 0xff1f3a, rim: 0x3a0008, accent: 0xffe2dc, dark: 0x060002, blend: 'add', rakes: 1, width: 1.05, ext: 1.15, inner: .08, life: .3, sparks: 0xff6a4a, spark2: 0x3a0006, star: 0xffffff }
});

/** Máscara das garras na geometria (cache por geometria): 0 no braço/palma → 1 na ponta. */
export function clawMask(T, mesh) {
  const g = mesh.geometry; if (g.userData.d3claw) return g.userData.d3claw;
  const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bones = mesh.skeleton.bones;
  const out = new Float32Array(P.count);
  const hands = ['LeftHand', 'RightHand'].map(n => bones.findIndex(b => b.name === n));
  if (hands.some(i => i < 0)) { g.setAttribute('aClaw', new T.BufferAttribute(out, 1)); return (g.userData.d3claw = { ok: false }); }
  // eixo de cada mão na pose de ligação (posição da mão → ponta do osso filho/fim), no espaço da malha
  const inv = mesh.skeleton.boneInverses, head = i => new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(inv[i]).invert());
  const axes = hands.map(i => { const h = head(i), child = bones[i].children.find(c => c.isBone), ci = child ? bones.indexOf(child) : -1;
    const tip = ci >= 0 ? head(ci) : h.clone().add(new T.Vector3(Math.sign(h.x) || 1, 0, 0).multiplyScalar(.2)); return { h, dir: tip.clone().sub(h).normalize() }; });
  const v = new T.Vector3();
  for (let k = 0; k < P.count; k++) {
    let w = 0, side = -1; const IX = [SI.getX(k), SI.getY(k), SI.getZ(k), SI.getW(k)], WX = [SW.getX(k), SW.getY(k), SW.getZ(k), SW.getW(k)]; // three r160: sem getComponent
    for (let j = 0; j < 4; j++) { const bi = IX[j], bw = WX[j]; const s = hands.indexOf(bi); if (s >= 0 && bw > w) { w = bw; side = s; } }
    if (side < 0 || w < .85) continue;
    v.fromBufferAttribute(P, k); const A = axes[side], along = v.clone().sub(A.h).dot(A.dir);
    out[k] = Math.max(0, Math.min(1, (along - .1) / .16)) ** 1.6; // além da palma: base das garras 0 → ponta 1
  }
  g.setAttribute('aClaw', new T.BufferAttribute(out, 1));
  return (g.userData.d3claw = { ok: true });
}

/** Acende as pontas das garras (uniform por corpo). */
export function clawHeatMaterial(material, heatU) {
  material.onBeforeCompile = sh => {
    sh.uniforms.uClawHeat = heatU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aClaw;varying float vClaw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvClaw=aClaw;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uClawHeat;varying float vClaw;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(.55,.02,.04), vec3(1.,.55,.42), vClaw*vClaw) * vClaw * (.18 + 1.6 * uClawHeat);');
  };
  material.customProgramCacheKey = () => 'demonio3-garras';
  material.needsUpdate = true;
}

/** Calor das garras no tempo do golpe: sobe na antecipação, pico no contato, apaga logo depois. */
export function clawHeat(act) {
  if (!act || !act.nm) return 0; let h = 0;
  for (const hit of act.nm.hits) { const d = act.t - hit.t; if (d > -.22 && d < .14) h = Math.max(h, d < 0 ? 1 + d / .22 : 1 - d / .14); }
  return Math.max(0, Math.min(1, h));
}
