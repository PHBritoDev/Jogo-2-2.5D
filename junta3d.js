/**
 * Mod 575 — peças paradas desenhadas juntas. Um portão eram 18 pedidos de desenho para 216 triângulos; o oratório, 14; as
 * coisinhas soltas da vila, umas 40. Cada pedido custa ao processador o mesmo que uma casa inteira. Irmãs paradas do mesmo
 * material viram uma malha só (a cor de cada uma vai nos pontos, então a imagem é a mesma).
 * As originais continuam na cena, só fora do desenho: valem para colisão da câmera e, se qualquer uma mexer, sumir, trocar
 * de cor ou de dono, a malha junta se desfaz na hora e elas voltam.
 */
const PARTE = Symbol('parte'), CALMA = Symbol('calma'), CAM = 1 << 30, CELA = 24;
const pose = o => { const p = o.position, q = o.quaternion, s = o.scale; return [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z]; };
const igual = (a, o) => { const p = o.position, q = o.quaternion, s = o.scale; return a[0] === p.x && a[1] === p.y && a[2] === p.z && a[3] === q.x && a[4] === q.y && a[5] === q.z && a[6] === q.w && a[7] === s.x && a[8] === s.y && a[9] === s.z; };
const cara = m => [m.color.r, m.color.g, m.color.b, m.emissive.r, m.emissive.g, m.emissive.b, m.emissiveIntensity, m.opacity, m.roughness, m.metalness, m.visible, m.transparent, m.version].join();
const MAPAS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'bumpMap', 'displacementMap', 'lightMap', 'envMap'];

/** Serve para juntar? Devolve a chave do grupo ou ''. */
export function chaveDe(o) {
  const m = o.material, g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || Array.isArray(m) || !m?.isMeshStandardMaterial || m.isMeshPhysicalMaterial) return '';
  if (!o.visible || o.layers.mask !== 1 || !o.frustumCulled || !o.matrixAutoUpdate || o.renderOrder || o.morphTargetInfluences || o.customDepthMaterial) return '';
  if (Object.hasOwn(o, 'onBeforeRender') || Object.hasOwn(o, 'raycast') || Object.hasOwn(m, 'onBeforeCompile') || Object.hasOwn(m, 'customProgramCacheKey')) return '';
  if (m.transparent || !m.visible || m.wireframe || m.alphaTest || m.polygonOffset || !m.depthWrite || !m.depthTest || m.clippingPlanes) return '';
  const a = g.attributes; if (!a.position || !a.normal || a.position.count > 3000 || g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return '';
  for (const k in a) if (a[k].isInterleavedBufferAttribute || a[k].usage !== 35044) return '';
  const temMapa = MAPAS.some(k => m[k]), cor = m.vertexColors && a.color ? a.color.itemSize : 0; if (cor === 4) return '';
  return [o.castShadow, o.receiveShadow, temMapa ? m.uuid + Object.keys(a).sort() : ['liso', m.roughness, m.metalness, m.side, m.flatShading, m.fog, m.toneMapped, m.dithering, m.emissive.getHex(), m.emissiveIntensity, m.envMapIntensity]].join('|');
}
/** Uma malha com todas as peças, no espaço do pai delas. */
export function costura(T, L) {
  const liso = !MAPAS.some(k => L[0].material[k]), nomes = liso ? ['position', 'normal'] : Object.keys(L[0].geometry.attributes).filter(k => k !== 'color'); let nv = 0, ni = 0;
  for (const o of L) { nv += o.geometry.attributes.position.count; ni += (o.geometry.index || o.geometry.attributes.position).count; }
  const S = {}, cor = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); for (const k of nomes) S[k] = new Float32Array(nv * L[0].geometry.attributes[k].itemSize);
  const v = new T.Vector3(), N = new T.Matrix3(); let bv = 0, bi = 0;
  for (const o of L) { const g = o.geometry, A = g.attributes, n = A.position.count, m = o.material, c = m.color; o.updateMatrix(); N.getNormalMatrix(o.matrix); const avesso = o.matrix.determinant() < 0;
    for (const k of nomes) { const a = A[k], z = a.itemSize; for (let i = 0; i < n; i++) {
      if (z >= 3 && (k === 'position' || k === 'normal' || k === 'tangent')) { v.fromBufferAttribute(a, i); if (k === 'position') v.applyMatrix4(o.matrix); else if (k === 'normal') v.applyMatrix3(N).normalize(); else v.transformDirection(o.matrix); const d = (bv + i) * z; S[k][d] = v.x; S[k][d + 1] = v.y; S[k][d + 2] = v.z; if (z === 4) S[k][d + 3] = avesso ? -a.getW(i) : a.getW(i); }
      else for (let q = 0; q < z; q++) S[k][(bv + i) * z + q] = a.getComponent(i, q); } }
    const vc = m.vertexColors && A.color; for (let i = 0; i < n; i++) { const d = (bv + i) * 3; cor[d] = c.r * (vc ? vc.getX(i) : 1); cor[d + 1] = c.g * (vc ? vc.getY(i) : 1); cor[d + 2] = c.b * (vc ? vc.getZ(i) : 1); }
    const I = g.index, q = I ? I.count : n; for (let i = 0; i < q; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, e = I ? I.getX(i + 2) : i + 2; idx[bi++] = bv + a; idx[bi++] = bv + (avesso ? e : b); idx[bi++] = bv + (avesso ? b : e); }
    bv += n; }
  const G = new T.BufferGeometry(); for (const k of nomes) G.setAttribute(k, new T.BufferAttribute(S[k], L[0].geometry.attributes[k].itemSize)); G.setAttribute('color', new T.BufferAttribute(cor, 3)); G.setIndex(new T.BufferAttribute(idx, 1)); G.computeBoundingSphere();
  const mat = L[0].material.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true; mat.name = 'junta'; const M = new T.Mesh(G, mat); M.name = 'pecas-juntas'; M.castShadow = L[0].castShadow; M.receiveShadow = L[0].receiveShadow; M.raycast = () => { }; M.userData.junta = L.length; return M;
}
export function juntaParadas(T, cena, { espera = 5000, passo = 1500, agora = () => performance.now() } = {}) {
  const R = T.Raycaster.prototype; if (!R.__junta) { R.__junta = true; for (const k of ['intersectObject', 'intersectObjects']) { const f = R[k]; R[k] = function (...a) { this.layers.mask |= CAM; return f.apply(this, a); }; } } // peça fora do desenho segue parando a câmera
  const grupos = new Set(); let prox = 0, refeitas = 0;
  const desfaz = (g, culpada) => { grupos.delete(g); refeitas++; g.malha.removeFromParent(); g.malha.geometry.dispose(); g.malha.material.dispose(); for (const p of g.partes) { if (p.o.layers.mask === CAM) p.o.layers.mask = 1; p.o[PARTE] = null; const c = p.o[CALMA]; if (c) { c.desde = agora(); if (p.o === culpada) c.vezes++; } } };
  const confere = () => { for (const g of grupos) { if (g.malha.parent !== g.pai) { desfaz(g); continue; }
    for (const p of g.partes) { const o = p.o, m = p.m; if (o.parent !== g.pai || !o.visible || o.material !== m || o.geometry !== p.g || o.layers.mask !== CAM || m.version !== p.v || !m.visible || m.opacity !== p.op || m.color.r !== p.r || m.color.g !== p.gr || m.color.b !== p.b || m.emissiveIntensity !== p.ei || m.emissive.r !== p.er || !igual(p.pose, o)) { desfaz(g, o); break; } } } };
  const procura = () => { const t = agora(), pais = [cena];
    while (pais.length) { const pai = pais.pop(), B = new Map();
      for (const o of pai.children) { if (!o.visible) continue; if (o.children.length) pais.push(o); if (o[PARTE] || o.userData.junta) continue; const k = chaveDe(o); if (!k) continue;
        const c = o[CALMA], cr = cara(o.material); if (!c || !igual(c.pose, o) || c.cara !== cr) { o[CALMA] = { pose: pose(o), cara: cr, desde: t, vezes: c ? c.vezes : 0 }; continue; }
        if (t - c.desde < espera || c.vezes > 3) continue; const q = k + (pai === cena ? '|' + Math.floor(o.position.x / CELA) + ',' + Math.floor(o.position.z / CELA) : ''); if (!B.has(q)) B.set(q, []); B.get(q).push(o); }
      for (const L of B.values()) if (L.length > 1) { const malha = costura(T, L), g = { pai, malha, partes: L.map(o => { const m = o.material; o.layers.mask = CAM; o[PARTE] = malha; return { o, m, g: o.geometry, v: m.version, op: m.opacity, r: m.color.r, gr: m.color.g, b: m.color.b, er: m.emissive.r, ei: m.emissiveIntensity, pose: pose(o) }; }) }; pai.add(malha); grupos.add(g); return true; } }
    return false; };
  return { quadro() { confere(); const t = agora(); if (t < prox) return; prox = t + (procura() ? 120 : passo); }, estado: () => ({ grupos: grupos.size, pecas: [...grupos].reduce((s, g) => s + g.partes.length, 0), refeitas, lista: [...grupos].map(g => (g.pai.name || '?') + ' ' + g.partes.length) }), desfazTudo() { for (const g of [...grupos]) desfaz(g); prox = Infinity; } };
}
