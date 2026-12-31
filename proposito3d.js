/**
 * Mod 466 (N4) — os objetos das lutas com propósito: correntes dos moradores e cristais dos anos.
 * Tudo procedural e sem luz nova (uma PointLight a mais recompila os materiais no meio da luta): o brilho é emissivo.
 * Uso: const v = createProposito3D(THREE, estado, { chao:(x,z)=>y }); cena.add(v.root); v.tick(dt, t); v.usa(i, r).
 */
export function createProposito3D(THREE, estado, { chao = () => 0, kit = null } = {}) {
  const root = new THREE.Group(); root.name = 'proposito-' + estado.key;
  const lixo = [], guarda = o => (lixo.push(o), o), itens = [];
  const M = (c, r = .85, m = 0, e = null) => guarda(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: .9 } : {}) }));
  const G = g => guarda(g);
  const add = (pai, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; pai.add(o); return o; };
  /** Marca no chão: anel fino que respira. Diz "aqui dá para fazer alguma coisa" sem ícone flutuante. */
  const anelG = G(new THREE.RingGeometry(.86, .93, 48)), anelG2 = G(new THREE.RingGeometry(1.0, 1.02, 48));
  const anel = (pai, cor) => { const m = guarda(new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), g = new THREE.Group(); for (const a of [anelG, anelG2]) { const o = new THREE.Mesh(a, m); o.rotation.x = -Math.PI / 2; g.add(o); } g.position.y = .05; pai.add(g); return { g, m }; };

  const FAZ = { corrente, ano };
  estado.def.itens.forEach((it, i) => {
    const g = new THREE.Group(); g.position.set(it.x, chao(it.x, it.z), it.z); g.rotation.y = it.r || 0; root.add(g);
    itens.push({ g, k: 1, alvo: 1, usado: false, ...FAZ[estado.def.tipo](g, i, it) });
  });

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
  /* ---- cristal com os anos de alguém (CercoKit.glb): quebra em cacos que sobem ---- */
  function ano(g) {
    const base = kit && kit.AnoBase && kit.AnoBase.clone(), cristal = kit && kit.Ano ? kit.Ano.clone() : new THREE.Group();
    if (base) g.add(base); g.add(cristal);
    const caco = G(new THREE.TetrahedronGeometry(.17)), vidro = guarda(new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: .2, emissive: 0x5fb8ff, emissiveIntensity: 1.1 })), cacos = new THREE.Group(); cacos.visible = false; g.add(cacos);
    for (let k = 0; k < 16; k++) { const a = k * 2.4; add(cacos, caco, vidro, Math.sin(a) * .3, .9 + k * .09, Math.cos(a) * .3, a, k, 0).castShadow = false; }
    return { cristal, cacos, anel: anel(g, 0x9fdcff) };
  }

  function tick(dt, t) {
    itens.forEach((o, i) => {
      o.k += (o.alvo - o.k) * Math.min(1, dt * 5);
      const vivo = estado.livre(i);
      o.anel.m.opacity = (vivo ? .5 + .25 * Math.sin(t * 2.6 + i) : 0) * (vivo ? 1 : o.k); o.anel.g.visible = vivo; o.anel.g.scale.setScalar(1 + .05 * Math.sin(t * 2.6 + i));
      if (o.elos && o.usado) { o.cai = (o.cai || 0) + dt; o.elos.children.forEach((e, k) => { const y0 = e.userData.y ?? (e.userData.y = e.position.y); e.position.y = Math.max(.03, y0 - 4.9 * o.cai * o.cai); e.rotation.x += dt * (o.cai < .5 ? 6 + k % 4 : 0); }); }
      if (o.cristal) {
        if (!o.usado) o.cristal.rotation.y = Math.sin(t * .5 + i) * .25;
        else { o.cai = (o.cai || 0) + dt; o.cristal.visible = false; o.cacos.visible = o.cai < 2.2; o.cacos.children.forEach((e, k) => { const a = k * 2.4, v = 1.6 + k % 4 * .5; e.position.x += Math.sin(a) * v * dt; e.position.z += Math.cos(a) * v * dt; e.position.y += (1.6 - o.cai * .3) * dt; e.rotation.x += dt * 5; e.scale.setScalar(Math.max(.01, 1 - o.cai / 2.2)); }); }
      }
      if (o.corpo && o.usado) { const r = o.certo ? 0 : -Math.PI / 2 + .02; o.corpo.rotation.x += (r - o.corpo.rotation.x) * Math.min(1, dt * 6); }
      if (o.folha && o.usado) { o.aba.rotation.x += (-2.6 - o.aba.rotation.x) * Math.min(1, dt * 5); o.folha.position.y += (.3 - o.folha.position.y) * Math.min(1, dt * 1.6); o.selo.visible = false; }
    });
  }
  function usa(i, r) { const o = itens[i]; if (!o) return null; o.usado = true; o.certo = !!(r && r.certo); o.alvo = 0; return { x: o.g.position.x, y: o.g.position.y + 1.1, z: o.g.position.z }; }
  function dispose() { root.removeFromParent(); for (const o of lixo) o.dispose(); lixo.length = 0; }
  return { root, tick, usa, dispose, itens };
}
