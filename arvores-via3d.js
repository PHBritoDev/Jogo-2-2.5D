/**
 * Mod 533 — as árvores da Via (Ato V): pinheiro-manso, cipreste e oliveira. Antes eram bolas e cones lisos.
 * Folhagem de jogo de anime: placas com desenho de folha recortado e a luz tirada de uma bola invisível em volta de cada tufo,
 * por isso a copa fica macia e com volume em vez de um monte de papel. O vento mexe só a ponta dos ramos.
 * Um material para as três; o desenho de cada folha fica num canto da mesma imagem.
 */
const TAU = Math.PI * 2;
function sorteio(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const TIPOS = Object.freeze({ umbrella: 0, cypress: 1, olive: 2, moita: 2 });

/** Junta tronco (tubos) e placas de folha. aF: x = é folha, y = quanto o vento mexe, z = sorteio do tufo. */
function criaMalha() {
  const P = [], N = [], U = [], C = [], F = [], I = [];
  const v = (p, n, u, c, f) => { P.push(...p); N.push(...n); U.push(...u); C.push(...c); F.push(...f); return P.length / 3 - 1; };
  return {
    tubo(pts, raios, lados, cor) { // tronco e galho: anéis ao longo dos pontos, com a casca marcada na cor
      const base = P.length / 3; pts.forEach((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1; d.forEach((q, i) => { d[i] = q / L; });
        const s = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], l = Math.hypot(...e); e.forEach((q, i) => { e[i] = q / l; }); const g = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
        for (let j = 0; j <= lados; j++) { const t = j / lados * TAU, c = Math.cos(t), z = Math.sin(t), n = [e[0] * c + g[0] * z, e[1] * c + g[1] * z, e[2] * c + g[2] * z], r = raios[k] * (1 + .12 * Math.sin(t * 3 + k * 1.7)), q = .78 + .3 * Math.abs(Math.sin(j * 2.1 + k)); v([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, [j, p[1]], cor.map(x => x * q), [0, 0, 0]); } });
      for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < lados; j++) { const a = base + k * (lados + 1) + j, b = a + lados + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    },
    /** Uma placa em `p`, olhando para `d`, com a luz de uma bola de centro `c`. `luz` 0 (miolo e baixo) a 1 (alto). */
    placa(p, d, larg, alt, giro, canto, c, cor, vento, semente) {
      const L = Math.hypot(...d) || 1, w = d.map(q => q / L), s = Math.abs(w[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let e = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]]; const l = Math.hypot(...e); e = e.map(q => q / l); const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]], co = Math.cos(giro), si = Math.sin(giro), ids = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = (a * co - b * si) * larg / 2, y = (a * si + b * co) * alt / 2, q = [0, 1, 2].map(i => p[i] + e[i] * x + g[i] * y), n = [0, 1, 2].map(i => q[i] - c[i]), m = Math.hypot(...n) || 1; ids.push(v(q, n.map(t => t / m), [(canto + .5 + a * .485) / 3, .5 + b * .49], cor, [1, vento, semente])); }
      I.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    },
    fecha(T) { const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', C, 3); f('aF', F, 3); g.setIndex(I); return g; }
  };
}
const mistura = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);

/** `leve`: menos placas, um pouco maiores. */
export function geoArvore(T, tipo, leve = false) {
  const R = sorteio(tipo.length * 977 + 5), M = criaMalha(), k = leve ? .55 : 1, gordo = leve ? 1.28 : 1;
  /** Tufo achatado: placas na casca de um elipsoide, mais escuras embaixo. */
  const tufo = (c, r, n, tam, canto, baixo, alto, vento) => { n = Math.round(n * k); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + R(), q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], f = .72 + .3 * R(), p = [c[0] + d[0] * r[0] * f, c[1] + d[1] * r[1] * f, c[2] + d[2] * r[2] * f];
    const luz = Math.max(0, Math.min(1, .5 + .5 * y + .25 * (f - .85))); M.placa(p, [d[0] + (R() - .5) * .7, d[1] * .7 + .25 + (R() - .5) * .5, d[2] + (R() - .5) * .7], tam * gordo * (.85 + R() * .4), tam * gordo * (.85 + R() * .4), R() * TAU, canto, [c[0], c[1] - r[1] * .6, c[2]], mistura(baixo, alto, luz).map(q => q * (.9 + R() * .2)), vento * (.6 + .4 * R()), i % 5 / 5); } };
  if (tipo === 'umbrella') { // pinheiro-manso: tronco limpo, galhos subindo de 30° a 60° e o guarda-sol largo e raso
    const casca = [.42, .27, .18], topo = [.35, 4.7, .1]; M.tubo([[0, -.4, 0], [.04, .5, 0], [.16, 2.2, .06], [.3, 3.8, .1], topo], [.44, .31, .26, .22, .17], leve ? 5 : 8, casca);
    const n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + .3 * R(), L = i % 2 ? 2.5 : 1.9, h = 5.75 + .3 * R(), p = [topo[0] + Math.cos(a) * L, h, topo[2] + Math.sin(a) * L], m = [topo[0] + Math.cos(a) * L * .45, 5.15, topo[2] + Math.sin(a) * L * .45];
      M.tubo([[.3 + Math.cos(a) * .05, 4.1 + .5 * R(), .1], m, p], [.11, .07, .03], leve ? 3 : 5, casca); tufo([p[0], p[1] + .3, p[2]], [1.35, .55, 1.35], 26, 1.02, 0, [.05, .10, .05], [.25, .38, .13], .5); }
    tufo([topo[0], 6.35, topo[2]], [1.7, .62, 1.7], 34, 1.08, 0, [.05, .10, .05], [.29, .43, .15], .4);
  } else if (tipo === 'cypress') { // cipreste: coluna estreita, ramos colados que sobem
    M.tubo([[0, -.3, 0], [0, .5, 0], [.02, 1.6, 0], [0, 6.8, 0]], [.24, .17, .13, .02], leve ? 4 : 7, [.30, .22, .16]);
    const n = Math.round(150 * k); for (let i = 0; i < n; i++) { const t = (i + R()) / n, y = .55 + t * 7.1, r = .8 * Math.pow(Math.sin(Math.min(1, t * 1.02 + .1) * Math.PI * .5 + .12 * (1 - t)), .8) * Math.pow(1 - t, .62) + .1, a = i * 2.39996, d = [Math.cos(a), .15, Math.sin(a)], f = .8 + .28 * R();
      M.placa([d[0] * r * f, y, d[2] * r * f], [d[0] + (R() - .5) * .5, .3, d[2] + (R() - .5) * .5], .62 * gordo * (1 - .35 * t), 1.15 * gordo * (1 - .3 * t), (R() - .5) * .35, 1, [0, y - .5, 0], mistura([.035, .075, .045], [.13, .22, .10], Math.min(1, .25 + .6 * t + .3 * R())), .1 + .5 * t, i % 5 / 5); }
  } else if (tipo === 'moita') { // alecrim e giesta secos na beira da estrada
    tufo([0, .3, 0], [.62, .36, .55], 26, .5, 2, [.13, .13, .07], [.40, .42, .22], .9); tufo([.45, .2, .3], [.4, .26, .4], 12, .42, 2, [.13, .12, .07], [.46, .43, .2], .9);
  } else { // oliveira: tronco grosso e torcido que abre em três, copa prateada em nuvens
    const casca = [.38, .34, .29]; M.tubo([[0, -.3, 0], [.1, .35, .03], [-.05, .8, .1], [.06, 1.15, .02]], [.46, .33, .27, .24], leve ? 5 : 8, casca);
    for (const [i, a] of [[0, .3], [1, 2.3], [2, 4.4]]) { const L = 1.05 + .2 * i, p = [Math.cos(a) * L, 2.25 + .2 * (i % 2), Math.sin(a) * L]; M.tubo([[.05, 1, .03], [Math.cos(a) * .5, 1.6, Math.sin(a) * .5 + .08], p], [.18, .11, .05], leve ? 4 : 6, casca); tufo([p[0], p[1] + .28, p[2]], [.98, .7, .98], 34, .78, 2, [.12, .15, .09], [.34, .41, .25], .7); }
    tufo([.1, 3.0, 0], [1.0, .68, 1.0], 34, .78, 2, [.13, .16, .10], [.39, .46, .29], .7);
  }
  return M.fecha(T);
}

/** Desenho das folhas: três cantos lado a lado (agulhas em leque, escamas de cipreste, ramo de oliveira). */
export function desenhaFolhas(x, S) {
  const R = sorteio(533); x.clearRect(0, 0, S * 3, S); x.lineCap = 'round';
  const tom = () => { const q = 175 + Math.floor(R() * 80); return `rgb(${q},${q},${q})`; };
  for (let i = 0; i < 26; i++) { const a = R() * TAU, r = S * .22 * Math.sqrt(R()), cx = S / 2 + Math.cos(a) * r, cy = S / 2 + Math.sin(a) * r; for (let j = 0; j < 26; j++) { const b = j / 26 * TAU + R() * .2, L = S * (.13 + .11 * R()); x.strokeStyle = tom(); x.lineWidth = S * .013; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(b) * L, cy + Math.sin(b) * L); x.stroke(); } }
  for (let i = 0; i < 90; i++) { const t = i / 90, w = S * .3 * Math.sin(Math.PI * Math.min(1, .12 + t * .86)), y = S * (.95 - t * .82), o = S * 1.5 + (R() - .5) * 2 * w; x.strokeStyle = tom(); for (let j = 0; j < 5; j++) { x.lineWidth = S * (.034 - j * .005); x.beginPath(); x.moveTo(o, y); x.lineTo(o + (R() - .5) * S * .12, y - S * (.05 + .05 * R())); x.stroke(); } }
  for (let g = 0; g < 9; g++) { const a = g / 9 * TAU + R() * .4, L = S * (.3 + .1 * R()), cx = S * 2.5, cy = S / 2; x.strokeStyle = 'rgb(120,120,120)'; x.lineWidth = S * .012; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke();
    for (let j = 1; j <= 7; j++) for (const s of [-1, 1]) { const q = j / 7, px = cx + Math.cos(a) * L * q, py = cy + Math.sin(a) * L * q; x.save(); x.translate(px, py); x.rotate(a + s * (.75 - .25 * q)); x.fillStyle = tom(); x.beginPath(); x.ellipse(S * .055, 0, S * .062, S * .019, 0, 0, TAU); x.fill(); x.restore(); } }
}
/** Material das três árvores. `time`: { value } em segundos (o vento). */
export function materialArvore(T, time) {
  const S = 256, c = document.createElement('canvas'); c.width = S * 3; c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); desenhaFolhas(x, S);
  // a cor em volta do recorte recebe cinza claro: sem isso a borda da folha escurece de longe
  const im = x.getImageData(0, 0, S * 3, S), q = im.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3] < 40) q[i] = q[i + 1] = q[i + 2] = 205; const map = new T.DataTexture(new Uint8Array(q.buffer), S * 3, S); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide, map, alphaTest: .4 }); m.name = 'arvores-da-via';
  const vento = `#include <begin_vertex>
#ifdef USE_INSTANCING
float fA=instanceMatrix[3].x*.31+instanceMatrix[3].z*.27;
#else
float fA=0.;
#endif
vF=aF.x;transformed.xz+=aF.y*(.045*sin(uT*1.3+fA+position.y*.6)+.025*sin(uT*3.1+aF.z*21.+fA))*vec2(1.,.6)*position.y*.4;transformed.y+=aF.y*.03*sin(uT*2.3+aF.z*31.);`;
  m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'attribute vec3 aF;uniform float uT;varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', vento);
    s.fragmentShader = 'varying float vF;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vF>.5){vec4 fo=texture2D(map,vMapUv);float px=fwidth(vMapUv.y)*256.;diffuseColor.a=fo.a*(1.+clamp(px-1.,0.,4.)*.35);diffuseColor.rgb*=.55+.6*fo.r;}')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>', '#if NUM_DIR_LIGHTS>0\nif(vF>.5){float tr=pow(clamp(dot(normalize(vViewPosition),-directionalLights[0].direction)*.5+.5,0.,1.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.1,1.2,.45)*tr*.32;}\n#endif\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'arvore-via533'; return m;
}
/** Espalha as árvores em pedaços do mapa: o pedaço que a câmera não vê não é desenhado. */
export function plantaArvores(T, raiz, listas, { altura, giro, cor, time, leve = false, lado = 220 }) {
  const m = materialArvore(T, time), sombra = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.map, alphaTest: .4, side: T.DoubleSide }), d = new T.Object3D(), c = new T.Color(), feitas = [];
  sombra.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 aF;varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF.x;'); s.fragmentShader = 'varying float vF;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vF>.5)diffuseColor.a=texture2D(map,vMapUv).a;'); };
  for (const [tipo, L] of Object.entries(listas)) { const g = geoArvore(T, tipo, leve), partes = new Map(); for (const t of L) { const k = Math.floor(t.x / lado) + ',' + Math.floor(t.z / lado); if (!partes.has(k)) partes.set(k, []); partes.get(k).push(t); }
    for (const P of partes.values()) { const im = new T.InstancedMesh(g, m, P.length); im.customDepthMaterial = sombra; P.forEach((t, i) => { d.position.set(t.x, altura(t.x, t.z) - .1, t.z); d.rotation.set(0, giro(t), 0); d.scale.set(t.s, t.s * (.92 + .16 * (giro(t) % 1)), t.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, cor(t, c)); }); im.castShadow = !leve; im.receiveShadow = true; im.name = 'via-' + tipo; im.computeBoundingSphere(); raiz.add(im); feitas.push(im); } }
  return feitas;
}
