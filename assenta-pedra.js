/**
 * Mod 482 — pedra deitada na encosta. Antes toda pedra ficava na horizontal, com a altura medida só no centro: num barranco
 * de 50° metade dela saía do chão e parecia um bloco flutuando (pedido do criador). Agora ela inclina com o chão e afunda
 * um pouco mais onde é íngreme (a malha desenhada tem células de 5 m e corta as curvas do relevo).
 */
export function assentaPedra(THREE, alvo, altura, x, z, raio, giro, afunda) {
  const e = Math.max(.8, raio), sx = (altura(x + e, z) - altura(x - e, z)) / (2 * e), sz = (altura(x, z + e) - altura(x, z - e)) / (2 * e), k = Math.hypot(sx, sz);
  const n = new THREE.Vector3(-sx, 1, -sz).normalize();
  alvo.position.set(x, altura(x, z), z).addScaledVector(n, -(afunda + Math.min(.6, k * .3)));
  alvo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro));
  return alvo;
}
