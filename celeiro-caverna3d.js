import { CELEIRO } from './celeiro-caverna.js';
import { caveFloor, caveCeil, ascentFloor, hash2, fbm } from './ascension-layout.js';
import { vortexPortal, dustField } from './ascension-fx3d.js';
/**
 * Mod 460 (B14) — o que a missão do Ato I acrescenta à Caverna da Fronteira e à ilha no alto da escadaria:
 *  - o celeiro: montanhas de trigo de ouro encostadas no salão, rastro de grãos da entrada até o Edrik e poeira dourada;
 *  - a prisão: a jaula do herói (a mesma JaulaRitualAto1 do criador, pendurada numa corrente) e o muro de luz do Aethraziel;
 *  - a porta de VHAZRAEL: dois feixes de trigo de ouro que crescem do chão, se curvam e se fecham num arco sobre o portal.
 * Tudo assentado no piso real da caverna (caveFloor). Cada construtor é filho da zona: some e é descartado com ela.
 */
const OURO = 0xd9a23a;
function sorte(s) { let n = s >>> 0; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }

/** Textura de grãos amontoados (sombra entre eles desenhada: lê como grão de perto e como massa de longe). */
function texturaDeGraos(T, transparente) {
  const c = document.createElement('canvas'), W = c.width = c.height = 512, g = c.getContext('2d'), r = sorte(transparente ? 41 : 77);
  if (!transparente) { g.fillStyle = '#4e3009'; g.fillRect(0, 0, W, W); }
  const n = transparente ? 1500 : 5200;
  for (let i = 0; i < n; i++) {
    let x = r() * W; const y = r() * W, a = r() * 6.28, t = 5.2 + r() * 2.6;
    if (transparente) { x = W / 2 + (r() + r() + r() - 1.5) * W * .33; }
    for (const [dx, dy] of transparente ? [[0, 0]] : [[0, 0], [x < 12 ? W : x > W - 12 ? -W : 0, y < 12 ? W : y > W - 12 ? -W : 0]]) {
      g.save(); g.translate(x + dx, y + dy); g.rotate(a);
      g.fillStyle = 'rgba(38,20,4,.5)'; g.beginPath(); g.ellipse(1, 1.6, t, t * .5, 0, 0, 6.28); g.fill();
      g.fillStyle = ['#dba93c', '#c08a26', '#f0cd74', '#a8741d', '#e6bb55'][(r() * 5) | 0]; g.beginPath(); g.ellipse(0, 0, t, t * .46, 0, 0, 6.28); g.fill();
      g.fillStyle = 'rgba(255,240,190,.55)'; g.beginPath(); g.ellipse(-t * .2, -t * .16, t * .45, t * .12, 0, 0, 6.28); g.fill(); g.restore();
    }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

/** Um monte de grão: talude de ~37°, escorregamentos e base que acompanha o piso da caverna. */
function monte(T, m, k, chao) {
  const A = Math.max(28, Math.round(m.r * 16)), R = Math.max(9, Math.round(m.r * 5)), pos = [], uv = [], cor = [], idx = [], y0 = chao(m.x, m.z);
  for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) {
    const a = (i % A) / A * Math.PI * 2, u = j / R, w = 1 + .16 * (fbm(Math.cos(a) * 1.6 + k * 7, Math.sin(a) * 1.6, 5, 2) - .5) * 2, r = u * m.r * w, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r;
    const corre = .1 * m.h * (fbm(x * .9 + k, z * .9, 9, 2) - .5), topo = y0 + m.h * Math.pow(Math.max(0, 1 - u), 1.04) * (1 - .12 * Math.exp(-u * 9)) + corre * Math.sin(Math.PI * Math.min(1, u)), pe = chao(x, z);
    pos.push(x, j === R ? pe - .12 : Math.max(topo + (pe - y0) * u, pe + .01), z); uv.push(x * .62, z * .62 + (topo - y0) * .5); const s = .55 + .45 * Math.min(1, (1 - u) * 3 + .25); cor.push(s, s * .97, s * .9);
    if (j < R && i < A) { const q = j * (A + 1) + i; idx.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Faixa colada no piso ao longo de uma linha (o rastro de grãos). */
function tapete(T, pts, larg, chao, passo = .5) {
  const pos = [], uv = [], idx = []; let d = 0, n = 0;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L, m = Math.max(1, Math.round(L / passo));
    for (let k = i === 1 ? 0 : 1; k <= m; k++) { const t = k / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t, w = larg * (.75 + .35 * Math.sin((d + L * t) * .7)); for (let s = 0; s <= 4; s++) { const o = (s / 4 - .5) * w, px = x + nx * o, pz = z + nz * o; pos.push(px, chao(px, pz) + .035, pz); uv.push(s / 4, (d + L * t) / larg * .8); } n++; }
    d += L; }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < 4; s++) { const a = i * 5 + s; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function espalha(T, geo, mat, itens) {
  const m = new T.InstancedMesh(geo, mat, itens.length), o = new T.Object3D();
  itens.forEach((p, i) => { o.position.set(p.x, p.y, p.z); if (p.q) o.quaternion.copy(p.q); else o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.scale.set(p.sx, p.sy, p.sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); return m;
}

/** Salão e prisão. Devolve { group, trigo(on), jaula({ visivel, sobe }), muro(k), update(dt) }. */
export function buildCeleiro(T, { GLTFLoader, prepareBaked, lowSpec = false } = {}) {
  const group = new T.Group(); group.name = 'celeiro-mod460'; const r = sorte(460), trigo = new T.Group(); trigo.name = 'celeiro-trigo'; group.add(trigo);
  const tex = texturaDeGraos(T, false), solto = texturaDeGraos(T, true);
  const massa = new T.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.1, vertexColors: true, metalness: .38, roughness: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .13 });
  const graos = [];
  CELEIRO.trigo.forEach((m, k) => {
    const me = new T.Mesh(monte(T, m, k + 1, caveFloor), massa); me.name = 'monte-de-trigo-' + (k + 1); me.receiveShadow = true; me.castShadow = !lowSpec && m.r > 2; trigo.add(me);
    for (let i = 0, n = Math.round((lowSpec ? 14 : 30) * Math.sqrt(m.r)); i < n; i++) { const a = r() * 6.28, d = m.r * (.96 + r() * r() * .8), x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d; graos.push({ x, y: caveFloor(x, z) + .03, z, sx: .05, sy: .022, sz: .024, ry: r() * 6.28, rz: r() * .6 }); }
  });
  const metal = new T.MeshStandardMaterial({ color: 0xe0ac40, metalness: .5, roughness: .4, emissive: 0x5a3808, emissiveIntensity: .6 });
  const g1 = espalha(T, new T.SphereGeometry(1, 7, 5), metal, graos); g1.name = 'celeiro-graos'; trigo.add(g1);
  const chao = new T.MeshStandardMaterial({ map: solto, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, metalness: .4, roughness: .5, emissive: 0xffffff, emissiveMap: solto, emissiveIntensity: .2 });
  const linha = []; for (let z = 5; z >= -36; z -= 2.5) linha.push([-.7 + .75 * Math.sin(z * .23) + .25 * Math.sin(z * .61), z]); linha.push([-.4, -39.4]);
  const rastro = new T.Mesh(tapete(T, linha, 1.35, caveFloor), chao); rastro.name = 'rastro-de-graos'; rastro.receiveShadow = true; rastro.renderOrder = 1; trigo.add(rastro);
  const roda = new T.Mesh(tapete(T, [[-3.2, -40.4], [-1, -40.9], [1.2, -40.8], [3.4, -41.2]], 3.4, caveFloor), chao); roda.name = 'graos-em-volta-do-edrik'; roda.renderOrder = 1; trigo.add(roda);
  const poeira = dustField(T, { count: lowSpec ? 90 : 220, box: [46, 8, 22], color: 0xffd27a, size: 1.7, center: [0, -6, -42] }); trigo.add(poeira.points);
  const luz = new T.PointLight(0xffbf62, 3.2, 30, 1.5); luz.position.set(0, -2.6, -40.5); luz.layers.set(31); luz.name = 'celeiro-luz-trigo'; trigo.add(luz);

  // ---------- jaula pendurada: desce na cabeça do herói e sobe quando o Aethraziel a abre ----------
  const C = CELEIRO.cage, yC = caveFloor(C.x, C.z), jaula = new T.Group(); jaula.name = 'jaula-do-heroi'; jaula.position.set(C.x, yC, C.z); jaula.rotation.y = -.55; jaula.visible = false; group.add(jaula);
  const ferro = new T.MeshStandardMaterial({ color: 0x3a3431, metalness: .7, roughness: .5 }), ALT = 2.85, elos = [], teto = caveCeil(C.x, C.z);
  for (let y = ALT + .12, i = 0; y < teto + 1; y += .25, i++) elos.push({ x: 0, y, z: 0, ry: i % 2 ? Math.PI / 2 : 0, sx: .72, sy: 1.15, sz: .8 });
  const corrente = espalha(T, new T.TorusGeometry(.13, .032, 5, 12), ferro, elos); corrente.name = 'corrente-da-jaula'; jaula.add(corrente);
  const ready = new Promise(ok => {
    if (!GLTFLoader) { ok(); return; }
    new GLTFLoader().load('./JaulaRitualAto1.glb', g => {
      prepareBaked && prepareBaked(g.scene); const cx = new T.Box3().setFromObject(g.scene), s = cx.getSize(new T.Vector3()), c = cx.getCenter(new T.Vector3()), k = ALT / s.y;
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => { if (!o.isMesh) return; // o piso de madeira fica: só as grades sobem (senão as tábuas atravessavam o corpo dele)
        const P = o.geometry.attributes.position, I = o.geometry.index, v = new T.Vector3(), keep = [], n = I ? I.count : P.count, at = i => I ? I.getX(i) : i;
        for (let i = 0; i < n; i += 3) { let dentro = 0; for (let q = 0; q < 3; q++) { v.fromBufferAttribute(P, at(i + q)).applyMatrix4(o.matrixWorld); if (v.y < cx.min.y + s.y * .09 && Math.abs(v.x - c.x) < s.x * .44 && Math.abs(v.z - c.z) < s.z * .44) dentro++; } if (dentro < 2) keep.push(at(i), at(i + 1), at(i + 2)); }
        const geo = o.geometry.clone(); geo.setIndex(keep); o.geometry = geo; });
      const m = g.scene; m.scale.multiplyScalar(k); m.position.set(-c.x * k, -cx.min.y * k, -c.z * k); jaula.add(m); ok();
    }, undefined, () => ok());
  });

  // ---------- muro de luz: onde o Aethraziel segura a horda ----------
  const M = CELEIRO.muro, dir = Math.atan2(C.x - M.x, C.z - M.z), ab = 2.5, mg = new T.CylinderGeometry(M.r, M.r, 5.4, 72, 1, true, dir - ab / 2, ab), mu = { uT: { value: 0 }, uK: { value: 0 }, uB: { value: Array.from({ length: 6 }, () => new T.Vector3(0, 0, 9)) } };
  let qual = 0; // Mod 526: a luz acende em anel onde o golpe bate
  const muro = new T.Mesh(mg, new T.ShaderMaterial({ uniforms: mu, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, toneMapped: false,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT,uK;uniform vec3 uB[6];varying vec2 vU;float h(float n){return fract(sin(n*91.7)*43758.5);}
      float raio(float x,float s){float i=floor(x),f=fract(x),a=h(i+s);return smoothstep(.5,.0,abs(f-.5)/(.35+.65*a))*(.35+.65*a)*(.75+.25*sin(uT*(1.+2.*a)+a*40.));}
      void main(){float y=vU.y,a=raio(vU.x*46.,1.)*.75+raio(vU.x*17.+.3,7.)*.9;float lado=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);
        float alto=1.-smoothstep(.15,1.,y/(.35+.75*h(floor(vU.x*46.)+3.)*uK+.001)*.9);float onda=.6+.4*sin(y*26.-uT*5.);
        float base=exp(-y*9.);float hit=0.;for(int i=0;i<6;i++){vec2 d=vec2((vU.x-uB[i].x)*13.,(vU.y-uB[i].y)*5.4);float r=length(d),q=uB[i].z,v=exp(-q*4.);float cel=abs(sin(d.x*5.+d.y*2.9))*abs(sin(d.y*5.8));hit+=v*(smoothstep(.22,0.,abs(r-q*4.2))*1.05+exp(-r*2.6)*1.05+smoothstep(1.9,.2,r)*smoothstep(.55,.95,1.-cel)*.7);}
        float k=(a*alto*(.45+.25*onda)+base*1.1+hit)*lado*smoothstep(0.,.25,uK);
        gl_FragColor=vec4(mix(vec3(1.,.66,.2),vec3(1.,.93,.7),clamp(a*alto+base,0.,1.))*k*.85,1.);}` }));
  muro.position.set(M.x, caveFloor(M.x, M.z) + 2.6, M.z); muro.visible = false; muro.frustumCulled = false; muro.renderOrder = 6; muro.name = 'muro-de-luz'; group.add(muro);
  const luzP = new T.PointLight(0xffb676, 12, 26, 1.1); luzP.position.set(C.x - 3.4, yC + 4.4, C.z - 1.2); luzP.layers.set(31); luzP.name = 'prisao-luz-tocha'; group.add(luzP);
  let t = 0, alvo = 0;
  return {
    group, ready, trigo(on) { trigo.visible = !!on; }, // os Cobradores e o Edrik são personagens: o jogo cuida deles
    jaula({ visivel = true, sobe = 0 } = {}) { jaula.visible = visivel; jaula.position.y = yC + sobe; }, get jaulaVisivel() { return jaula.visible; },
    muro(on, ja = false) { alvo = on ? 1 : 0; if (ja) mu.uK.value = alvo; },
    bateNoMuro(ang, alt) { mu.uB.value[qual++ % 6].set(.5 + ang / ab, alt / 5.4, 0); },
    get muroAtivo() { return alvo > 0; },
    update(dt) { t += dt; if (trigo.visible) poeira.update(t); mu.uT.value = t; for (const b of mu.uB.value) b.z += dt; mu.uK.value += (alvo - mu.uK.value) * (1 - Math.exp(-dt * (alvo ? 4 : 2.2))); muro.visible = mu.uK.value > .01; luz.intensity = 3.2 + .25 * Math.sin(t * 1.3); luzP.intensity = 12 + .35 * Math.sin(t * 7.1) * Math.sin(t * 2.7); }
  };
}

/** A porta de VHAZRAEL na ilha. Devolve { group, abre(on), update(dt) }. */
export function buildPortaDoBispo(T, { lowSpec = false } = {}) {
  const P = CELEIRO.portal, y0 = ascentFloor(P.x, P.z), R = 3.7, group = new T.Group(); group.name = 'porta-de-vhazrael'; group.position.set(P.x, y0, P.z);
  const r = sorte(1846), ouro = new T.MeshStandardMaterial({ color: OURO, metalness: .55, roughness: .42, emissive: 0x6a3c06, emissiveIntensity: .55, vertexColors: true });
  const portal = vortexPortal(T, { radius: R, lowSpec, deep: 0x4a0608, mid: 0xe0481a, hot: 0xffe2a4, rim: 0xffb23c }); portal.group.position.set(0, R + .75, 0); group.add(portal.group);
  // ---------- dois feixes de talos que se curvam até se encontrarem ----------
  const talos = lowSpec ? 13 : 22, pos = [], nor = [], cor = [], idx = [], espigas = [], folhas = [], SEG = 26, LADOS = 5, cy = R + .75;
  for (const lado of [-1, 1]) for (let i = 0; i < talos; i++) {
    const fora = .35 + r() * 1.05, zz = (r() - .5) * 1.1, fim = 1.28 + r() * .42, raio0 = .085 + r() * .05, torce = (r() - .5) * .5, pts = [];
    for (let q = 0; q <= SEG; q++) { const u = q / SEG, a = -1.02 + (fim + 1.02) * u, e = R + fora * (1 + .25 * Math.sin(u * 9 + i)) * (1 - .35 * u); // ângulo 0 = lado, π/2 = topo
      const aperta = 1 - .55 * Math.exp(-((u - .17) ** 2) / .004); // amarrados por uma corda perto do chão
      pts.push(new T.Vector3(lado * (R + (Math.cos(a) * e - R) * (u < .34 ? aperta * .5 + .5 : 1) + .12 * Math.sin(u * 5 + torce * 9)), cy + Math.sin(a) * e * 1.02 + (u > .86 ? -(((u - .86) / .14) ** 2) * (.35 + r() * .02) : 0), zz * (1 - .55 * u) * (u < .34 ? aperta : 1) + torce * u)); }
    pts[0].y = -.5; const c = new T.CatmullRomCurve3(pts), F = c.computeFrenetFrames(SEG, false), b0 = pos.length / 3, tom = .78 + r() * .34;
    for (let q = 0; q <= SEG; q++) { const u = q / SEG, p = c.getPointAt(u), ra = raio0 * (1 - .6 * u); for (let s = 0; s < LADOS; s++) { const g = s / LADOS * 6.283, n = F.normals[q].clone().multiplyScalar(Math.cos(g)).addScaledVector(F.binormals[q], Math.sin(g)); pos.push(p.x + n.x * ra, p.y + n.y * ra, p.z + n.z * ra); nor.push(n.x, n.y, n.z); const k = tom * (.55 + .45 * Math.min(1, u * 2.4)); cor.push(k, k * .95, k * .82);
      if (q < SEG) { const A = b0 + q * LADOS + s, B = b0 + q * LADOS + (s + 1) % LADOS; idx.push(A, B, A + LADOS, B, B + LADOS, A + LADOS); } } }
    // espiga: grãos em espinha no fim do talo
    const up = new T.Vector3(0, 1, 0), N = lowSpec ? 16 : 26; for (let q = 0; q < N; q++) { const u = .84 + .17 * q / N, p = c.getPointAt(Math.min(1, u)), tg = c.getTangentAt(Math.min(1, u)), l = q % 2 ? 1 : -1, sd = F.binormals[SEG].clone().multiplyScalar(l).addScaledVector(F.normals[SEG], Math.sin(q * 2.1) * .7).normalize(), d = tg.clone().addScaledVector(sd, .55).normalize(), k = 1 - .45 * Math.abs(q / N - .45); if (u > 1) p.addScaledVector(tg, (u - 1) * 6);
      p.addScaledVector(sd, .085); espigas.push({ x: p.x, y: p.y, z: p.z, q: new T.Quaternion().setFromUnitVectors(up, d), sx: .07 * k, sy: .19 * k, sz: .06 * k }); if (q % 3 === 0) folhas.push({ x: p.x + d.x * .3, y: p.y + d.y * .3, z: p.z + d.z * .3, q: new T.Quaternion().setFromUnitVectors(up, d), sx: .008, sy: .42, sz: .008 }); }
  }
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); tg.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); tg.setIndex(idx);
  const feixe = new T.Mesh(tg, ouro); feixe.name = 'feixes-de-trigo'; feixe.castShadow = !lowSpec; group.add(feixe);
  const graoMat = new T.MeshStandardMaterial({ color: 0xf0bd55, metalness: .5, roughness: .36, emissive: 0x8a4a08, emissiveIntensity: .6 }), es = espalha(T, new T.SphereGeometry(1, 7, 6), graoMat, espigas); es.name = 'espigas'; es.castShadow = !lowSpec; group.add(es);
  const ar = espalha(T, new T.CylinderGeometry(.4, 1, 2, 4), graoMat, folhas); ar.name = 'aristas'; group.add(ar);
  // cordas que amarram os feixes e o trigo derramado no pé
  const corda = new T.MeshStandardMaterial({ color: 0x5a1a14, roughness: .85, emissive: 0x2a0604, emissiveIntensity: .6 });
  for (const lado of [-1, 1]) for (const [y, k] of [[1.02, 1], [1.2, 1.02], [1.36, .98]]) { const b = new T.Mesh(new T.TorusGeometry(.62 * k, .075, 7, 26), corda); b.rotation.x = Math.PI / 2; b.rotation.y = lado * .18; b.scale.set(1.05, .8, 1); b.position.set(lado * (R + .12), y, 0); b.name = 'corda-do-feixe'; group.add(b); }
  const tex = texturaDeGraos(T, false), massa = new T.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1, vertexColors: true, metalness: .38, roughness: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .14 }), chao = (x, z) => ascentFloor(x + P.x, z + P.z) - y0;
  [{ x: -4.3, z: .4, r: 2.1, h: 1.25 }, { x: 4.4, z: .2, r: 2.3, h: 1.4 }, { x: -2.4, z: 1.5, r: 1.1, h: .5 }, { x: 2.7, z: 1.7, r: .95, h: .42 }].forEach((m, k) => { const me = new T.Mesh(monte(T, m, k + 11, chao), massa); me.receiveShadow = true; me.name = 'trigo-no-pe-da-porta-' + (k + 1); group.add(me); });
  const luz = new T.PointLight(0xffa648, 5.5, 46, 1.35); luz.position.set(0, R + 1.2, 3.2); luz.layers.set(31); luz.name = 'porta-luz'; group.add(luz);
  let t = 0, abre = 0, alvo = 0;
  return { group, pulse() { portal.pulse(); }, abre(on) { alvo = on ? 1 : 0; },
    update(dt) { t += dt; abre += (alvo - abre) * (1 - Math.exp(-dt * 1.6)); portal.update(dt * (.45 + .75 * abre)); const k = .5 + .5 * abre; portal.group.scale.setScalar(k); luz.intensity = (3.2 + 3 * abre) * (1 + .05 * Math.sin(t * 2.1)); } };
}
