/**
 * Mod 466 (N4) — os objetos das lutas com propósito: velas do trato, correntes dos moradores, malas do correio e cartas.
 * Tudo procedural e sem luz nova (uma PointLight a mais recompila os materiais no meio da luta): o brilho é emissivo.
 * Uso: const v = createProposito3D(THREE, estado, { chao:(x,z)=>y }); cena.add(v.root); v.tick(dt, t, camera, alvos); v.usa(i, r).
 */
const FAIXA_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
/** Fio de fogo da vela até o demônio: miolo fino, brasas correndo para ele e pontas que somem. */
const FAIXA_F = `varying vec2 vUv; uniform float uT,uK; uniform vec3 uCor;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ float w=(n(vec2(vUv.x*7.-uT*2.2,1.))-.5)*.55, d=abs(vUv.y-.5+w*.5)*2.;
  float miolo=smoothstep(.22,.0,d), halo=pow(max(0.,1.-d),2.6)*.32;
  float brasa=smoothstep(.72,.95,n(vec2(vUv.x*22.-uT*6.,vUv.y*5.)))*(1.-d);
  float ponta=smoothstep(0.,.06,vUv.x)*smoothstep(1.,.86,vUv.x);
  float a=(miolo*(.55+.45*n(vec2(vUv.x*12.-uT*5.,3.)))+halo+brasa)*ponta*uK;
  if(a<.01)discard; gl_FragColor=vec4(mix(uCor,vec3(1.,.93,.74),miolo*.8),a); }`;
const CHAMA_F = `varying vec2 vUv; uniform float uT,uK; uniform vec3 uCor;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 p=vec2((vUv.x-.5)*2.,vUv.y); p.x+=(n(vec2(p.y*3.-uT*2.6,uT*.7))-.5)*.75*p.y;
  float larg=.62*sqrt(max(0.,p.y+.02))*pow(max(0.,1.-p.y),.8)*1.75, d=abs(p.x)/max(.001,larg);
  float a=smoothstep(1.,.35,d)*uK; if(a<.01)discard;
  vec3 c=mix(vec3(1.,.96,.8),uCor,smoothstep(.1,.95,d+p.y*.45)); gl_FragColor=vec4(c*1.25,a); }`;

export function createProposito3D(THREE, estado, { chao = () => 0 } = {}) {
  const root = new THREE.Group(); root.name = 'proposito-' + estado.key;
  const lixo = [], guarda = o => (lixo.push(o), o), itens = [], fios = [];
  const M = (c, r = .85, m = 0, e = null) => guarda(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: .9 } : {}) }));
  const G = g => guarda(g);
  const add = (pai, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; pai.add(o); return o; };
  const fogo = (frag, cor, largo = false) => guarda(new THREE.ShaderMaterial({ vertexShader: FAIXA_V, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uT: { value: Math.random() * 9 }, uK: { value: 1 }, uCor: { value: new THREE.Color(cor) } }, defines: largo ? { LARGO: 1 } : {} }));
  /** Marca no chão: anel fino que respira. Diz "aqui dá para fazer alguma coisa" sem ícone flutuante. */
  const anelG = G(new THREE.RingGeometry(.86, .93, 48)), anelG2 = G(new THREE.RingGeometry(1.0, 1.02, 48));
  const anel = (pai, cor) => { const m = guarda(new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), g = new THREE.Group(); for (const a of [anelG, anelG2]) { const o = new THREE.Mesh(a, m); o.rotation.x = -Math.PI / 2; g.add(o); } g.position.y = .05; pai.add(g); return { g, m }; };

  const FAZ = { vela, corrente, mala, carta };
  estado.def.itens.forEach((it, i) => {
    const g = new THREE.Group(); g.position.set(it.x, chao(it.x, it.z), it.z); g.rotation.y = it.r || 0; root.add(g);
    itens.push({ g, k: 1, alvo: 1, usado: false, ...FAZ[estado.def.tipo](g, i, it) });
  });

  /* ---- vela do trato: castiçal de ferro com cera escorrida e placa de quem pagou ---- */
  function vela(g, i, it) {
    const ferro = M(0x2b2524, .5, .8), cera = M(0xd9c6a0, .62, 0, 0x3a1c08), H = 1.35;
    add(g, G(new THREE.CylinderGeometry(.5, .62, .14, 8)), ferro, 0, .07); add(g, G(new THREE.CylinderGeometry(.07, .13, H - .3, 8)), ferro, 0, .14 + (H - .3) / 2);
    for (const y of [.42, .8]) add(g, G(new THREE.TorusGeometry(.13, .035, 6, 14)), ferro, 0, y, 0, Math.PI / 2);
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; add(g, G(new THREE.TorusGeometry(.22, .028, 5, 12, Math.PI)), ferro, Math.sin(a) * .2, .2, Math.cos(a) * .2, 0, a + Math.PI / 2, 0); }
    add(g, G(new THREE.CylinderGeometry(.36, .2, .1, 12)), ferro, 0, H - .1);
    const perfil = [[0, 0], [.27, 0], [.25, .12], [.22, .3], [.21, .62], [.19, .7], [.13, .68], [0, .64]].map(p => new THREE.Vector2(...p));
    add(g, G(new THREE.LatheGeometry(perfil, 14)), cera, 0, H - .05);
    for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, c = .16 + (k % 3) * .09; add(g, G(new THREE.CapsuleGeometry(.035, c, 3, 6)), cera, Math.sin(a) * .215, H + .5 - c * .6, Math.cos(a) * .215); }
    const chama = new THREE.Mesh(G(new THREE.PlaneGeometry(.75, 1.25)), fogo(CHAMA_F, 0xff5a1a)); chama.position.y = H + 1.18; g.add(chama);
    for (const n of it.liga || []) {
      const N = 16, geo = G(new THREE.BufferGeometry()), pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
      for (let k = 0; k <= N; k++) { uv.set([k / N, 0, k / N, 1], k * 4); if (k < N) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, fogo(FAIXA_F, 0xff6a1e)); m.frustumCulled = false; m.visible = false; root.add(m); fios.push({ m, i, n, N, y: H + .95, k: 1 });
    }
    return { chama, anel: anel(g, 0xff8a3a) };
  }
  /* ---- corrente do morador: estaca fincada na neve e elos até a cintura dele ---- */
  function corrente(g, i, it) {
    const a0 = it.a || 1, l0 = .55 + a0 * .45; // criança: a volta da corrente é mais baixa e mais justa
    const pau = M(0x4a3626, .95), ferro = M(0x3a3a42, .45, .85, 0x2a0808), elo = G(new THREE.TorusGeometry(.075, .022, 5, 10));
    add(g, G(new THREE.CylinderGeometry(.09, .13, 1.7, 7)), pau, -.95, .8, -.25, 0, 0, .12); add(g, G(new THREE.ConeGeometry(.1, .2, 7)), pau, -1.05, 1.74, -.25, 0, 0, .12);
    add(g, G(new THREE.TorusGeometry(.14, .035, 6, 12)), ferro, -.98, 1.15, -.25, Math.PI / 2, 0, .12);
    const elos = new THREE.Group(); g.add(elos);
    for (let k = 0; k < 11; k++) { const t = k / 10, x = -.9 + t * .68, y = 1.13 - Math.sin(t * Math.PI) * .22 - t * (1.13 - a0), z = -.25 + t * .2; add(elos, elo, ferro, x, y, z, k % 2 ? Math.PI / 2 : 0, k % 2 ? 0 : .4, 0); }
    for (let v = 0; v < 2; v++) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; add(elos, elo, ferro, Math.sin(a) * .25 * l0, a0 * .98 + v * .12 + Math.sin(a * 2) * .02, Math.cos(a) * .2 * l0, k % 2 ? Math.PI / 2 : 0, a, 0); }
    return { elos, anel: anel(g, 0xffd27a) };
  }
  /* ---- mala do correio: couro, cantoneiras, correias e o número na etiqueta ---- */
  function mala(g, i) {
    const couro = M([0x5a3420, 0x3d3a2c, 0x6a4426, 0x40281f][i % 4], .78), tira = M(0x2a1a12, .7), lat = M(0xa8823c, .4, .8);
    const w = .92, h = .6, d = .34, c = new THREE.Group(); g.add(c);
    add(c, G(new THREE.BoxGeometry(w, h, d)), couro, 0, h / 2 + .02); add(c, G(new THREE.BoxGeometry(w + .02, .02, d + .02)), tira, 0, h * .68);
    for (const x of [-.28, .28]) { add(c, G(new THREE.BoxGeometry(.07, h + .03, d + .03)), tira, x, h / 2 + .02); add(c, G(new THREE.BoxGeometry(.09, .08, .03)), lat, x, h * .6, d / 2 + .02); }
    for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) add(c, G(new THREE.BoxGeometry(.1, .1, .1)), lat, x * (w / 2 - .04), y ? h - .02 : .06, z * (d / 2 - .04));
    add(c, G(new THREE.TorusGeometry(.11, .022, 6, 12, Math.PI)), tira, 0, h + .02);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#6a4a2a'; x.lineWidth = 6; x.strokeRect(8, 8, 240, 112); x.fillStyle = '#2c1a10'; x.font = '700 76px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(estado.def.numeros[i], 128, 70);
    const tx = guarda(new THREE.CanvasTexture(cv)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const et = add(c, G(new THREE.PlaneGeometry(.42, .21)), guarda(new THREE.MeshStandardMaterial({ map: tx, roughness: .9, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .35 })), 0, .27, d / 2 + .022); et.castShadow = false;
    // Mais três malas empilhadas atrás: a torre inteira é bagagem de quem não voltou.
    for (let k = 0; k < 3; k++) add(g, G(new THREE.BoxGeometry(.8 - k * .12, .3, .5)), k % 2 ? couro : M(0x33302a, .85), (k - 1) * .12, .15 + k * .31, -.62, 0, (k - 1) * .22 + i, 0);
    return { corpo: c, anel: anel(g, 0xb8c8ff) };
  }
  /* ---- carta na estante: papel com lacre, aberto quando é lido ---- */
  function carta(g) {
    const pau = M(0x3c2a20, .85), papel = guarda(new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: .95, side: THREE.DoubleSide, emissive: 0xf0d8a0, emissiveIntensity: .45 })), lacre = M(0x9a1420, .5);
    add(g, G(new THREE.CylinderGeometry(.3, .38, .1, 8)), pau, 0, .05); add(g, G(new THREE.CylinderGeometry(.05, .08, 1, 8)), pau, 0, .55);
    const mesa = new THREE.Group(); mesa.position.y = 1.1; mesa.rotation.x = .62; g.add(mesa); add(mesa, G(new THREE.BoxGeometry(.68, .05, .5)), pau); add(mesa, G(new THREE.BoxGeometry(.68, .06, .05)), pau, 0, .05, .25);
    const folha = new THREE.Group(); folha.position.y = .05; mesa.add(folha); add(folha, G(new THREE.PlaneGeometry(.46, .32)), papel, 0, 0, 0, -Math.PI / 2);
    const aba = new THREE.Group(); aba.position.set(0, .006, -.16); folha.add(aba); add(aba, G(new THREE.PlaneGeometry(.46, .19)), papel, 0, 0, .095, -Math.PI / 2);
    const selo = add(folha, G(new THREE.CylinderGeometry(.045, .05, .02, 10)), lacre, 0, .02, .02);
    return { folha, aba, selo, anel: anel(g, 0xffe2a0) };
  }

  const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), D = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Vector3();
  function tick(dt, t, camera, alvos = []) {
    itens.forEach((o, i) => {
      o.k += (o.alvo - o.k) * Math.min(1, dt * 5);
      const vivo = estado.livre(i);
      o.anel.m.opacity = (vivo ? .5 + .25 * Math.sin(t * 2.6 + i) : 0) * (vivo ? 1 : o.k); o.anel.g.visible = vivo; o.anel.g.scale.setScalar(1 + .05 * Math.sin(t * 2.6 + i));
      if (o.chama) { const u = o.chama.material.uniforms; u.uT.value += dt; u.uK.value = o.k; o.chama.visible = o.k > .02; o.chama.scale.setScalar(.3 + .7 * o.k); if (camera) o.chama.rotation.y = Math.atan2(camera.position.x - o.g.position.x, camera.position.z - o.g.position.z) - o.g.rotation.y; }
      if (o.elos && o.usado) { o.cai = (o.cai || 0) + dt; o.elos.children.forEach((e, k) => { const y0 = e.userData.y ?? (e.userData.y = e.position.y); e.position.y = Math.max(.03, y0 - 4.9 * o.cai * o.cai); e.rotation.x += dt * (o.cai < .5 ? 6 + k % 4 : 0); }); }
      if (o.corpo && o.usado) { const r = o.certo ? 0 : -Math.PI / 2 + .02; o.corpo.rotation.x += (r - o.corpo.rotation.x) * Math.min(1, dt * 6); }
      if (o.folha && o.usado) { o.aba.rotation.x += (-2.6 - o.aba.rotation.x) * Math.min(1, dt * 5); o.folha.position.y += (.3 - o.folha.position.y) * Math.min(1, dt * 1.6); o.selo.visible = false; }
    });
    for (const f of fios) {
      const alvo = alvos[f.n], u = f.m.material.uniforms; if (itens[f.i].usado || !alvo) f.k = Math.max(0, f.k - dt * 3); else f.k = Math.min(1, f.k + dt * 2);
      u.uT.value += dt; u.uK.value = f.k; f.m.visible = f.k > .01 && !!camera; if (alvo) f.fim = [alvo.x, alvo.y + 1.05, alvo.z]; if (!f.m.visible || !f.fim) { f.m.visible = false; continue; }
      const g = itens[f.i].g.position, pos = f.m.geometry.attributes.position; A.set(g.x, g.y + f.y, g.z); B.set(...f.fim); D.subVectors(B, A).normalize();
      for (let k = 0; k <= f.N; k++) { const s = k / f.N; P.lerpVectors(A, B, s); P.y -= Math.sin(s * Math.PI) * .45; V.subVectors(camera.position, P); Q.crossVectors(D, V).normalize().multiplyScalar(.17); pos.setXYZ(k * 2, P.x + Q.x, P.y + Q.y, P.z + Q.z); pos.setXYZ(k * 2 + 1, P.x - Q.x, P.y - Q.y, P.z - Q.z); }
      pos.needsUpdate = true;
    }
  }
  function usa(i, r) { const o = itens[i]; if (!o) return null; o.usado = true; o.certo = !!(r && r.certo); o.alvo = 0; return { x: o.g.position.x, y: o.g.position.y + (o.chama ? 2.4 : 1.1), z: o.g.position.z }; }
  function dispose() { root.removeFromParent(); for (const o of lixo) o.dispose(); lixo.length = 0; }
  return { root, tick, usa, dispose, itens, fios };
}
