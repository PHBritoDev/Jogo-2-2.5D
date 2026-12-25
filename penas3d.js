/**
 * Mod 469 (R3) — penas soltas de verdade: haste curva, barbas abertas dos dois lados e uma falha no contorno, em vez do retângulo
 * branco que caía do Anjo-Guia. Um só InstancedMesh por conjunto. Cada pena cai como pena cai: escorrega de lado, freia, vira e
 * escorrega para o outro (o vaivém de uma folha), sempre com a barriga para baixo.
 */
export function geometriaPena(T, N = 9) {
  const p = [], c = [], idx = [], larg = v => .115 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + v * .97)), .62) * (v < .16 ? .3 + v * 4.4 : 1);
  for (let i = 0; i <= N; i++) { const v = i / N, l = larg(v), fz = -.1 * Math.sin(v * 1.9), falha = i === 6 ? .72 : 1;
    p.push(-l * .72 * falha, v - .5, fz - .022, 0, v - .5, fz + .012, l, v - .5, fz - .03); const s = .8 + .2 * v; c.push(s, s, s, .52, .52, .52, s, s, s); }
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; idx.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function createPenas(T, cena, { quantas = 24, claro = 0xf6eee0, ponta = 0x2a2430, luz = .22 } = {}) {
  const tempo = { value: 0 }, uPonta = { value: new T.Color(ponta) }, m = new T.MeshStandardMaterial({ color: claro, roughness: .78, side: T.DoubleSide, vertexColors: true, emissive: claro, emissiveIntensity: luz });
  m.onBeforeCompile = s => { s.uniforms.uPonta = uPonta; s.vertexShader = 'varying float vV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvV=position.y+.5;'); s.fragmentShader = 'uniform vec3 uPonta;varying float vV;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uPonta,smoothstep(.66,.94,vV));'); };
  m.customProgramCacheKey = () => 'penas-469';
  const im = new T.InstancedMesh(geometriaPena(T), m, quantas), o = new T.Object3D(), L = []; im.name = 'penas'; im.frustumCulled = false; im.castShadow = false; im.visible = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < quantas; i++) { L.push({ t: -1 }); im.setMatrixAt(i, o.matrix); } cena.add(im);
  let prox = 0;
  /** Solta uma pena em (x,y,z). v = empurrão inicial (m/s); some = segundos de vida; tam = comprimento em metros. */
  function solta(x, y, z, { v = null, vida = 4.6, tam = .26, sobe = 0 } = {}) { const p = L[prox]; prox = (prox + 1) % quantas; Object.assign(p, { t: 0, x, y, z, vx: v ? v.x : 0, vy: v ? v.y : 0, vz: v ? v.z : 0, vida, tam: tam * (.75 + Math.random() * .5), sobe, dir: Math.random() * 6.283, f: 1.5 + Math.random() * .9, p: Math.random() * 6.283, gira: (Math.random() - .5) * 1.6 }); im.visible = true; }
  function update(dt, chao) { if (!im.visible) return; tempo.value += dt; let vivas = 0;
    for (let i = 0; i < quantas; i++) { const p = L[i]; if (p.t < 0) continue; p.t += dt; const fr = Math.exp(-2.1 * dt), bal = Math.sin(p.t * p.f + p.p), queda = -.62 + .34 * Math.abs(bal) + p.sobe; p.vx *= fr; p.vz *= fr; p.vy = p.vy * fr + queda * (1 - fr); p.dir += p.gira * dt;
      const c = Math.cos(p.dir), s = Math.sin(p.dir); p.x += (p.vx + c * bal * .62) * dt; p.z += (p.vz + s * bal * .62) * dt; p.y += p.vy * dt;
      let k = Math.min(1, p.t * 6) * Math.min(1, (p.vida - p.t) * 1.6); const g = chao ? chao(p.x, p.z) + .02 : -1e9; if (p.y < g) { p.y = g; p.vx = p.vz = 0; p.gira = 0; p.t += dt * 2; }
      if (p.t >= p.vida) { p.t = -1; k = 0; } else vivas++;
      const pousada = p.y <= g; o.position.set(p.x, p.y, p.z); o.rotation.set(-Math.PI / 2 + (pousada ? 0 : Math.cos(p.t * p.f + p.p) * .35), pousada ? 0 : bal * .75, -p.dir, 'YXZ'); o.scale.setScalar(p.tam * Math.max(0, k)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true; if (!vivas) im.visible = false; }
  return { solta, update, get vivas() { return L.filter(p => p.t >= 0).length; }, limpa() { for (const p of L) p.t = -1; im.visible = false; }, dispose() { cena.remove(im); im.geometry.dispose(); m.dispose(); im.dispose(); } };
}

/** Fita fina de ar que sai da ponta de cada asa. Vira sempre de frente para a câmera, afina e some para trás. */
export function createRastroAsa(T, cena, { pontos = 22, cor = 0xfff1d6 } = {}) {
  const P = [], pos = new Float32Array(pontos * 6), al = new Float32Array(pontos * 2), idx = []; for (let i = 0; i < pontos - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aA', new T.BufferAttribute(al, 1).setUsage(T.DynamicDrawUsage)); g.setAttribute('aL', new T.Float32BufferAttribute(Array.from({ length: pontos * 2 }, (_, i) => i % 2 ? 1 : -1), 1)); g.setIndex(idx);
  const m = new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(cor) } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute float aA,aL;varying float vA,vL;void main(){vA=aA;vL=aL;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float vA,vL;void main(){float a=vA*pow(1.-abs(vL),1.4);gl_FragColor=vec4(c*a,a*.35);}' });
  const malha = new T.Mesh(g, m); malha.frustumCulled = false; malha.visible = false; malha.renderOrder = 4; cena.add(malha); const d = new T.Vector3(), v = new T.Vector3(), n = new T.Vector3(); let forca = 0;
  function update(dt, ponta, camera, quer, larg = .05) { forca += (quer - forca) * (1 - Math.exp(-dt * 5)); if (forca < .01) { malha.visible = false; P.length = 0; return; } malha.visible = true;
    const u = P[0]; if (!u || u.distanceToSquared(ponta) > .02) { P.unshift(ponta.clone()); if (P.length > pontos) P.pop(); } else u.copy(ponta);
    for (let i = 0; i < pontos; i++) { const a = P[Math.min(i, P.length - 1)], b = P[Math.min(i + 1, P.length - 1)] || a, k = i / (pontos - 1); d.copy(a).sub(b); if (d.lengthSq() < 1e-8) d.set(0, 0, 1); v.copy(camera.position).sub(a); n.crossVectors(d, v).normalize().multiplyScalar(larg * (1 - k * .5)); const j = i * 6; pos[j] = a.x - n.x; pos[j + 1] = a.y - n.y; pos[j + 2] = a.z - n.z; pos[j + 3] = a.x + n.x; pos[j + 4] = a.y + n.y; pos[j + 5] = a.z + n.z; al[i * 2] = al[i * 2 + 1] = i < P.length ? forca * Math.min(1, k * 6) * (1 - k) * (1 - k) : 0; }
    g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = true; }
  return { update, dispose() { cena.remove(malha); g.dispose(); m.dispose(); } };
}
