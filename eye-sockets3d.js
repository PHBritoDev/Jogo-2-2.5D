/**
 * MOD 377 — SOQUETES OCULARES medidos nas malhas reais (raycast na face texturizada, pose de repouso, espaço LOCAL do
 * osso `Head`). Cada brilho/pupila é filho do osso da cabeça, fica na superfície do olho pintado (não à frente do rosto)
 * e acompanha qualquer animação, dash, voo ou troca de fase — nenhuma coordenada de mundo fixa.
 *
 * Medição (tools/visual-lab, registro em docs/combate/MOD377-OLHOS-E-COMBATE.md): câmera frontal no headfront, raio pelo
 * centro de cada olho pintado; o PRIMEIRO acerto na pele (ignorando mechas de cabelo à frente) é o soquete.
 * Unidades = unidades locais do osso Head do arquivo (metros nos rigs com Head em escala 1; centímetros nos rigs com 0,01).
 * `size` = diâmetro aproximado do olho pintado nessas unidades. As silhuetas da abertura (assets/loading) têm o MESMO
 * esqueleto dos arquivos de origem, então usam os mesmos soquetes.
 */
export const EYE_SOCKETS = Object.freeze({
  NewGanancia1: { L: [-0.033, 0.0730, 0.0570], R: [0.031, 0.0722, 0.0570], size: 0.017 },
  NewGanancia2: { L: [-0.0226, 0.0545, 0.0514], R: [0.0246, 0.0535, 0.0470], size: 0.016 },
  VHAZRAEL: { C: [-1.02, 2.27, 2.19], size: 1.2 },
  NewBispo2_Otimizado: { L: [-2.136, 3.465, 4.474], R: [2.158, 4.117, 5.093], size: 1.5 },
  NewBispo3: { L: [-0.0323, 0.1109, 0.0903], R: [0.0386, 0.1112, 0.0880], size: 0.02 }
});
/** Silhuetas da abertura → arquivo de origem (mesmo esqueleto). */
export const SILHOUETTE_SOURCE = Object.freeze({ 'ganancia-silhueta.glb': 'NewGanancia1', 'ganancia2-silhueta.glb': 'NewGanancia2', 'bispo1-silhueta.glb': 'VHAZRAEL', 'bispo2-silhueta.glb': 'NewBispo2_Otimizado', 'bispo3-silhueta.glb': 'NewBispo3' });
export function socketKey(file) { const f = String(file || '').split('/').pop().split('?')[0]; return SILHOUETTE_SOURCE[f] || f.replace(/\.glb$/, ''); }

/**
 * Prende um brilho ao osso da cabeça no soquete. `side`: -1 = olho em −X local, +1 = +X, 0 = central.
 * A face do plano olha para fora do rosto (direção cabeça→headfront no espaço local); fica a 8 % do tamanho do olho
 * acima da pele (sem atravessar nem flutuar) e com teste de profundidade: cabelo e pálpebras escondem o brilho.
 */
export function attachEyeGlow(T, { head, headfront, key, side, geometry, material, scale = 1, lift = 0.08 }) {
  const S = EYE_SOCKETS[key]; if (!S || !head) return null;
  const p = side < 0 ? S.L : side > 0 ? S.R : S.C || S.R; if (!p) return null;
  const n = new T.Vector3(0, 0, 1);
  if (headfront) { head.updateWorldMatrix(true, false); headfront.updateWorldMatrix(true, false); const hf = head.worldToLocal(headfront.getWorldPosition(new T.Vector3())); hf.y = 0; if (hf.lengthSq() > 1e-10) n.copy(hf.normalize()); }
  const o = new T.Mesh(geometry, material); o.name = 'eye-glow-' + key + (side < 0 ? '-L' : side > 0 ? '-R' : '-C');
  o.position.fromArray(p).addScaledVector(n, S.size * lift); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n);
  o.scale.setScalar(S.size * scale); o.renderOrder = 12; o.frustumCulled = false;
  if (material) { material.depthTest = true; material.depthWrite = false; material.polygonOffset = true; material.polygonOffsetFactor = -2; material.polygonOffsetUnits = -2; }
  head.add(o); return o;
}
