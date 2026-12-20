/**
 * Mod 450 — a lâmina do Cerco (magia 1). Desenho próprio das espadas celestiais, com a mesma família da
 * Espada do Chamado: aço marfim facetado, guarda em asas que abraçam a lâmina, auréola atrás da guarda e um veio de luz.
 * Quadro local: +Y é a ponta, X a largura, Z a espessura. Duas malhas (corpo + luz) por espada.
 */
export const CELESTIAL_BLADE = Object.freeze({ tip: 1.62, pommel: -.43, halo: .2, scale: .84 });
const STATIONS = [[.05, .046], [.15, .078], [.32, .062], [.92, .056], [1.2, .074], [1.36, .06], [1.62, 0]];
/** Meia largura da lâmina na altura y (o fio de luz da magia acompanha esta linha). */
export function bladeHalfWidth(y) {
  if (y <= STATIONS[0][0]) return STATIONS[0][1];
  for (let i = 1; i < STATIONS.length; i++) { const [y1, w1] = STATIONS[i], [y0, w0] = STATIONS[i - 1]; if (y <= y1) return w0 + (w1 - w0) * (y - y0) / (y1 - y0); }
  return 0;
}

/** Junta peças já sem índice (posição, normal e cor) numa malha só. */
function join(T, parts) {
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), out = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of parts) { a.set(g.attributes[k].array, o); o += g.attributes[k].count * 3; } out.setAttribute(k, new T.BufferAttribute(a, 3)); }
  return out;
}

export function createCelestialBlade(T) {
  const IVORY = [1, .985, .94], STEEL = [.6, .69, .88], GOLD = [1, .74, .3], NAVY = [.13, .16, .33], LIGHT = [.34, .76, 1], STAR = [1, .93, .72];
  const body = [], light = [];
  const paint = (geo, color) => {
    let g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.computeVertexNormals();
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const k = typeof color === 'function' ? color(p.getX(i), p.getY(i), p.getZ(i)) : color; c.set(k, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
  };
  const tris = list => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flat(2), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(list.length * 6, 2)); return g; };

  // lâmina: fio claro (bisel) e plano de aço mais frio, com a nervura no meio
  const edge = [], flat = [];
  for (let i = 1; i < STATIONS.length; i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const at = ([y, w]) => ({ o: [sx * w, y, 0], b: [sx * w * .58, y, sz * w * .2], r: [0, y, sz * w * .34] }), a = at(STATIONS[i - 1]), b = at(STATIONS[i]), flip = sx * sz > 0;
    const quad = (out, p, q, r, s) => flip ? out.push([p, q, r], [p, r, s]) : out.push([p, r, q], [p, s, r]);
    quad(edge, a.o, b.o, b.b, a.b); quad(flat, a.b, b.b, b.r, a.r);
  }
  body.push(paint(tris(edge), IVORY), paint(tris(flat), STEEL));

  // asas: três penas de cada lado, curvadas para a ponta, do marfim ao ouro
  const feather = (len, ang, depth, root) => {
    const s = new T.Shape(); s.moveTo(0, -.026); s.quadraticCurveTo(len * .55, -.052, len, .05); s.quadraticCurveTo(len * .5, .034, 0, .03); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 1, curveSegments: 7 });
    g.translate(0, 0, -depth / 2); g.rotateZ(ang); g.translate(.026, root, 0); return g;
  };
  for (const [len, ang, depth, root] of [[.36, .1, .03, -.02], [.3, .48, .024, .012], [.22, .86, .018, .04]]) for (const left of [0, 1]) {
    const g = feather(len, ang, depth, root); if (left) g.rotateY(Math.PI);
    body.push(paint(g, (x, y) => { const k = Math.min(1, Math.hypot(x, y) / .34), e = k * k; return GOLD.map((v, i) => v + (IVORY[i] - v) * e); }));
  }
  // punho, anéis e pomo em meia-lua
  body.push(paint(new T.CylinderGeometry(.02, .024, .27, 8).translate(0, -.18, 0), NAVY));
  for (const y of [-.06, -.18, -.3]) body.push(paint(new T.TorusGeometry(.026, .0075, 5, 10).rotateX(Math.PI / 2).translate(0, y, 0), GOLD));
  body.push(paint(new T.TorusGeometry(.052, .011, 5, 14, Math.PI * 1.25).rotateZ(-Math.PI * 1.125 + Math.PI).translate(0, -.375, 0), GOLD));
  body.push(paint(new T.OctahedronGeometry(.05, 0).scale(1, 1.25, .9).translate(0, .005, 0), GOLD));
  // auréola com raios, atrás da guarda
  body.push(paint(new T.TorusGeometry(CELESTIAL_BLADE.halo, .0085, 5, 36).translate(0, .06, 0), GOLD));
  for (const a of [-.62, -.31, .31, .62, Math.PI - .62, Math.PI - .31, Math.PI + .31, Math.PI + .62]) {
    const long = Math.abs(Math.abs(a > 1.6 ? a - Math.PI : a) - .31) < .01 ? .075 : .05;
    body.push(paint(new T.OctahedronGeometry(1, 0).scale(long, .011, .008).translate(CELESTIAL_BLADE.halo + long * .85, 0, 0).rotateZ(a + Math.PI / 2 * 0).translate(0, .06, 0), GOLD));
  }
  // veio de luz na nervura, estrela da guarda e gota do pomo
  const vein = []; for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    const P = [[0, .1, sz * .032], [sx * .023, .3, sz * .019], [sx * .017, .95, sz * .018], [0, 1.44, sz * .02]], R = [[0, .3, sz * .031], [0, .95, sz * .029]], push = (a, b, c) => sx * sz > 0 ? vein.push([a, c, b]) : vein.push([a, b, c]);
    push(P[0], P[1], R[0]); push(P[1], P[2], R[0]); push(R[0], P[2], R[1]); push(P[2], P[3], R[1]);
  }
  light.push(paint(tris(vein), LIGHT));
  for (const z of [-.05, .05]) { light.push(paint(new T.OctahedronGeometry(1, 0).scale(.017, .075, .012).translate(0, .01, z), STAR)); light.push(paint(new T.OctahedronGeometry(1, 0).scale(.05, .015, .012).translate(0, .01, z), STAR)); }
  light.push(paint(new T.OctahedronGeometry(.03, 0).scale(.8, 1.4, .8).translate(0, -.385, 0), LIGHT));

  const bodyGeo = join(T, body), lightGeo = join(T, light); for (const g of [...body, ...light]) g.dispose();
  for (const g of [bodyGeo, lightGeo]) { g.rotateX(Math.PI / 2); g.scale(CELESTIAL_BLADE.scale, CELESTIAL_BLADE.scale, CELESTIAL_BLADE.scale); g.computeBoundingSphere(); } // a ponta olha para +Z, como a pose da magia espera
  const bodyMat = new T.MeshStandardMaterial({ vertexColors: true, metalness: .28, roughness: .3, emissive: 0x8fb4ff, emissiveIntensity: .16, transparent: true });
  const lightMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true });
  return { bodyGeo, lightGeo, bodyMat, lightMat,
    make() { const g = new T.Group(); g.add(new T.Mesh(bodyGeo, bodyMat), new T.Mesh(lightGeo, lightMat)); g.name = 'lamina-celestial'; return g; },
    dispose() { bodyGeo.dispose(); lightGeo.dispose(); bodyMat.dispose(); lightMat.dispose(); } };
}
