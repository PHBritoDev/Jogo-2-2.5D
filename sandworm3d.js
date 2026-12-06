/**
 * MOD 394 — O MONSTRO DE AREIA do deserto profundo (Ato VI).
 * Modelo do criador (MonstroDeAreia.glb, Tripo) com rig próprio feito no Blender: 16 ossos da cauda à cabeça, mandíbula superior e inferior,
 * animações de corpo — 'nadar', 'parado', 'ataque' e 'rugido' — e duas de mandíbula ('morder', 'mastigar').
 *
 * Como funciona (princípios de vermes de areia de jogos e filmes — aviso claro, emboscada, janela de esquiva):
 *  1. CAÇA: ele nada por baixo da areia na direção do herói; só se vê o rastro (morro de areia + poeira) e se ouve o tremor.
 *  2. AVISO: perto, o chão treme e um anel de areia afunda onde ele vai sair (1,7 s para correr).
 *  3. EMERGE: sai POR BAIXO do herói (arremessa e machuca quem ficou no anel) ou NA FRENTE dele, bloqueando o caminho.
 *  4. RUGE, ARMA O BOTE e a BOCA vai até o herói: a mandíbula (ossos jawU/jawL) fecha nele, o verme o ergue preso,
 *     mastiga e cospe longe. Quem corre de lado ou dá dash depois que ele mira escapa — e ele morde a areia.
 *  5. MERGULHA de volta e some por um tempo.
 * Física pesada: o herói é lançado no ar, a câmera treme, blocos de areia e pedra caem com gravidade e quicam no chão.
 */
export const WORM = Object.freeze({
  scale: 54,          // ~31 m acima da areia, boca de ~15 m
  sandLine: .33,      // altura (fração do modelo) que fica no nível do chão quando ele está fora
  neckZ: .3,          // o pescoço sai da areia neste ponto do modelo (frente = +Z)
  stalkSpeed: 15, stalkFrom: 130, warnAt: 26, warnTime: 1.7,
  riseTime: .95, roarTime: 1.5, lungeLen: 24, diveTime: 1.6,
  cooldown: [18, 32], firstDelay: 9,
  underR: 10, biteR: 9.5, catchR: 3.4, underDmg: 45, biteDmg: 70
});

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);
const angDiff = (a, b) => ((a - b + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;

/** Decide onde emergir: debaixo do herói (padrão) ou à frente dele quando está correndo. Puro (testado). */
export function chooseEmergence(hero, vel, rnd = Math.random()) {
  const sp = Math.hypot(vel.x, vel.z);
  if (sp > 3 && rnd < .55) { const k = 28 / sp; return { mode: 'front', x: hero.x + vel.x * k, z: hero.z + vel.z * k }; }
  return { mode: 'under', x: hero.x, z: hero.z };
}
/** Onde o verme pode caçar: dentro do deserto, longe da estátua (palco das cenas) e da chegada. */
export function wormAllowed(x, z, { inDeep, sites, arrival }) {
  if (!inDeep(x, z)) return false;
  if (Math.hypot(x - sites.statue.x, z - sites.statue.z) < 180) return false;
  if (Math.hypot(x - arrival.x, z - arrival.z) < 120) return false;
  return true;
}

export function createSandworm(THREE, gltf, { heightAt }) {
  const S = WORM.scale, holder = new THREE.Group(); holder.name = 'monstro-de-areia'; holder.rotation.order = 'YXZ'; holder.visible = false;
  const model = gltf.scene; model.scale.setScalar(S); model.position.set(0, -WORM.sandLine * S, -WORM.neckZ * S);
  let head = null, mouth = null; model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.material) { o.material.roughness = .92; } } if (o.isBone && o.name === 'b15') head = o; if (o.isBone && o.name === 'boca') mouth = o; });
  holder.add(model);
  const mixer = new THREE.AnimationMixer(model), clips = {};
  // corpo e mandíbula tocam juntos: cada clipe fica só com os seus ossos
  const JAW = /^(jawU|jawL|boca)[.]/, isJawClip = n => n === 'morder' || n === 'mastigar';
  for (const c of gltf.animations) { c.tracks = c.tracks.filter(t => isJawClip(c.name) ? /^jaw[UL][.]/.test(t.name) : !JAW.test(t.name)); clips[c.name] = mixer.clipAction(c); }
  for (const k of ['ataque', 'rugido']) if (clips[k]) { clips[k].setLoop(THREE.LoopOnce); clips[k].clampWhenFinished = true; }
  let cur = null, jawA = null;
  const playJaw = name => { const a = clips[name]; if (!a) return; if (jawA && jawA !== a) jawA.fadeOut(.1); a.reset(); a.setLoop(name === 'mastigar' ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = true; a.fadeIn(.05).play(); jawA = a; };
  const stopJaw = () => { if (jawA) jawA.fadeOut(.35); jawA = null; };
  const toDive = () => { st.mode = 'dive'; st.t = 0; play('nadar', .4); st.x = holder.position.x; st.z = holder.position.z; st.dy0 = holder.position.y; st.rx0 = holder.rotation.x; };
  const play = (name, fade = .25) => { const a = clips[name]; if (!a || cur === a) return; a.reset().play(); if (cur) a.crossFadeFrom(cur, fade, false); cur = a; };

  /* --- rastro sob a areia (morro que anda + poeira) --- */
  const moundMat = new THREE.MeshStandardMaterial({ color: 0xc98f58, roughness: 1 });
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), moundMat); mound.scale.set(5, 1.4, 9); mound.visible = false; mound.receiveShadow = true;
  /* --- anel de aviso (areia afundando) --- */
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5a3418, transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48), ringMat); ring.rotation.x = -Math.PI / 2; ring.visible = false;
  /* --- partículas com gravidade (areia) e blocos que quicam --- */
  const NP = 340, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3), plife = new Float32Array(NP);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xd9ac74, map: dot, size: 1.6, transparent: true, opacity: .8, depthWrite: false })); pts.frustumCulled = false;
  const NC = 18, chunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6a42, roughness: 1, flatShading: true });
  const chunks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), chunkMat, NC); chunks.castShadow = true; chunks.frustumCulled = false;
  const ch = Array.from({ length: NC }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1, life: 0, r: new THREE.Euler() }));
  const dummy = new THREE.Object3D();
  for (let i = 0; i < NC; i++) { dummy.position.set(0, -1e4, 0); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix); }
  let pi = 0;
  function emit(x, y, z, n, up, spread) { for (let k = 0; k < n; k++) { const i = pi++ % NP, a = Math.random() * 6.283, s = spread * Math.random();
    pp[i * 3] = x + Math.cos(a) * s * .3; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z + Math.sin(a) * s * .3;
    pv[i * 3] = Math.cos(a) * s; pv[i * 3 + 1] = up * (.5 + Math.random()); pv[i * 3 + 2] = Math.sin(a) * s; plife[i] = 2.5 + Math.random() * 1.5; } }
  function burstChunks(x, y, z, power) { for (const c of ch) { const a = Math.random() * 6.283, s = power * (.4 + Math.random() * .8);
    c.p.set(x + Math.cos(a) * 4, y + 1, z + Math.sin(a) * 4); c.v.set(Math.cos(a) * s * .6, power * (1 + Math.random()), Math.sin(a) * s * .6); c.s = .5 + Math.random() * 1.3; c.life = 5; } }

  const fx = new THREE.Group(); fx.add(mound, ring, pts, chunks);

  /* --- estado --- */
  const st = { mode: 'off', t: 0, cd: WORM.firstDelay, x: 0, z: 0, tx: 0, tz: 0, emerge: null, yaw: 0, hitDone: false, lunge: null };
  const headPos = new THREE.Vector3();

  /**
   * ctx: { hero:{x,y,z}, vel:{x,z}, allowed(bool), hurt(dmg,{x,z,up,push}) , shake(k), audio, busy }
   */
  function update(dt, ctx) {
    mixer.update(dt);
    physics(dt);
    const H = ctx.hero;
    if (!ctx.allowed && (st.mode === 'off' || st.mode === 'stalk')) { st.mode = 'off'; mound.visible = false; holder.visible = false; return; }
    st.t += dt;
    switch (st.mode) {
      case 'off':
        if (ctx.busy) return;
        if ((st.cd -= dt) > 0) return;
        { const a = Math.random() * 6.283; st.x = H.x + Math.cos(a) * WORM.stalkFrom; st.z = H.z + Math.sin(a) * WORM.stalkFrom; st.mode = 'stalk'; st.t = 0; mound.visible = true; }
        break;
      case 'stalk': {
        const dx = H.x - st.x, dz = H.z - st.z, d = Math.hypot(dx, dz), s = Math.min(d, WORM.stalkSpeed * dt);
        st.x += dx / d * s; st.z += dz / d * s; const gy = heightAt(st.x, st.z);
        mound.position.set(st.x, gy - .3 + .25 * Math.sin(st.t * 9), st.z); mound.rotation.y = Math.atan2(dx, dz);
        if (Math.random() < dt * 40) emit(st.x, gy + .2, st.z, 3, 4, 3);
        if (st.t % 1.2 < dt) ctx.audio?.wormRumble?.(clamp(1 - d / WORM.stalkFrom, .25, 1));
        if (d < 60) ctx.shake?.(.004 * (1 - d / 60));
        if (d < WORM.warnAt && !ctx.busy) { st.emerge = pickEmerge(H, ctx.vel); st.mode = 'warn'; st.t = 0; mound.visible = false;
          ring.visible = true; ring.position.set(st.emerge.x, heightAt(st.emerge.x, st.emerge.z) + .15, st.emerge.z); ctx.audio?.wormRumble?.(1); }
        break; }
      case 'warn': {
        const k = st.t / WORM.warnTime, E = st.emerge; ring.scale.setScalar(WORM.underR * (.5 + .5 * ease(Math.min(1, k * 1.3)))); ringMat.opacity = .25 + .4 * k;
        ring.position.y = heightAt(E.x, E.z) + .15 - k * .4;
        if (Math.random() < dt * 60) emit(E.x + (Math.random() - .5) * WORM.underR * 1.6, heightAt(E.x, E.z), E.z + (Math.random() - .5) * WORM.underR * 1.6, 2, 3 + k * 5, 2);
        ctx.shake?.(.012 + .03 * k);
        if (k >= 1) { st.mode = 'rise'; st.t = 0; ring.visible = false; st.yaw = Math.atan2(H.x - E.x, H.z - E.z); if (E.mode === 'under') st.yaw += Math.PI * (Math.random() < .5 ? .5 : -.5);
          holder.visible = true; holder.rotation.set(0, st.yaw, 0); play('rugido', 0); const gy = heightAt(E.x, E.z);
          emit(E.x, gy, E.z, 200, 22, 12); burstChunks(E.x, gy, E.z, 14); ctx.audio?.wormBurst?.(1); ctx.shake?.(.35);
          const dd = Math.hypot(H.x - E.x, H.z - E.z);
          if (dd < WORM.underR) { const ang = dd > .5 ? Math.atan2(H.x - E.x, H.z - E.z) : Math.random() * 6.283; ctx.hurt?.(WORM.underDmg, { x: Math.sin(ang), z: Math.cos(ang), up: 17, push: 11 }); } }
        break; }
      case 'rise': {
        const E = st.emerge, k = Math.min(1, st.t / WORM.riseTime), gy = heightAt(E.x, E.z);
        holder.position.set(E.x, gy - (1 - ease(k)) * (1.05 - WORM.sandLine) * S, E.z);
        if (Math.random() < dt * 30) emit(E.x, gy, E.z, 6, 10, 9);
        if (k >= 1) { st.mode = 'roar'; st.t = 0; ctx.audio?.wormRoar?.(1); }
        break; }
      case 'roar': {
        const E = st.emerge, want = Math.atan2(H.x - E.x, H.z - E.z); let dy = ((want - st.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        st.yaw += dy * Math.min(1, dt * 2.2); holder.rotation.y = st.yaw; ctx.shake?.(.02);
        if (st.t > WORM.roarTime) { st.mode = 'lunge'; st.t = 0; st.hitDone = false; st.jawOn = false; play('ataque', .15);
          st.lunge = { x0: E.x, z0: E.z, dx: Math.sin(st.yaw), dz: Math.cos(st.yaw) }; }
        break; }
      case 'lunge': {
        // 1) arma o bote seguindo o herói; 2) a BOCA vai até onde ele está (o corpo acompanha); 3) fecha a mandíbula.
        const L = st.lunge, p = st.t / 1.2;
        if (p < .18) { L.tx = H.x; L.tz = H.z; L.ty = H.y + 1.2; // trava a mira cedo: correr de lado ou dar dash escapa
          st.yaw += angDiff(Math.atan2(H.x - holder.position.x, H.z - holder.position.z), st.yaw) * Math.min(1, dt * 4); holder.rotation.y = st.yaw; }
        if (!st.jawOn && p > .27) { st.jawOn = true; playJaw('morder'); }
        const strike = ease(clamp((p - .36) / .2, 0, 1));
        holder.rotation.x = -.14 * ease(clamp(p / .36, 0, 1)) * (1 - strike) + .95 * strike;
        if (strike > 0 && mouth) { model.updateMatrixWorld(true); mouth.getWorldPosition(headPos); const k = Math.min(1, dt * 14) * (.25 + .75 * strike);
          holder.position.x += (L.tx - headPos.x) * k; holder.position.z += (L.tz - headPos.z) * k; holder.position.y += (L.ty - headPos.y) * k;
          if (Math.random() < dt * 50) emit(holder.position.x, heightAt(holder.position.x, holder.position.z), holder.position.z, 5, 9, 8); }
        if (!st.hitDone && p > .58 && mouth) { st.hitDone = true; mouth.getWorldPosition(headPos);
          const d = Math.hypot(headPos.x - H.x, headPos.y - (H.y + 1.2), headPos.z - H.z);
          const caught = d < WORM.catchR && ctx.hurt?.(Math.round(WORM.biteDmg * .6), { hold: true }) !== false;
          if (caught) { st.mode = 'chew'; st.t = 0; playJaw('mastigar'); ctx.shake?.(.32); ctx.audio?.wormBurst?.(.7); }
          else { st.mode = 'miss'; st.t = 0; const gy = heightAt(headPos.x, headPos.z); emit(headPos.x, gy, headPos.z, 120, 14, 10); burstChunks(headPos.x, gy, headPos.z, 9); ctx.audio?.wormBurst?.(.8); ctx.shake?.(.25);
            const dd = Math.hypot(H.x - headPos.x, H.z - headPos.z); if (dd < WORM.biteR) ctx.push?.({ x: (H.x - headPos.x) / (dd || 1), z: (H.z - headPos.z) / (dd || 1), up: 7, push: 10 }); } }
        break; }
      case 'chew': {
        // o herói fica PRESO na boca: o verme ergue a cabeça, chacoalha e cospe longe.
        const k = ease(Math.min(1, st.t / .8));
        holder.rotation.x = .95 - .75 * k + .06 * Math.sin(st.t * 24); holder.position.y += dt * 11 * (1 - k);
        model.updateMatrixWorld(true); mouth.getWorldPosition(headPos); ctx.hold?.({ x: headPos.x, y: headPos.y - 1.6, z: headPos.z }); ctx.shake?.(.025);
        if (st.t > 2) { ctx.hold?.(null); stopJaw(); const fx = Math.sin(st.yaw), fz = Math.cos(st.yaw);
          ctx.hurt?.(WORM.biteDmg - Math.round(WORM.biteDmg * .6), { x: fx, z: fz, up: 15, push: 18 }); ctx.audio?.wormRoar?.(.7); toDive(); }
        break; }
      case 'miss': {
        // mordeu a areia: a cabeça fica cravada um instante e ele se recolhe
        holder.rotation.x = .95 + .03 * Math.sin(st.t * 30);
        if (st.t > .9) { stopJaw(); toDive(); }
        break; }
      case 'dive': {
        const k = Math.min(1, st.t / WORM.diveTime), gy = heightAt(st.x, st.z);
        holder.position.y = st.dy0 - ease(k) * (1.1 - WORM.sandLine) * S; holder.rotation.x = st.rx0 + k * .35;
        if (Math.random() < dt * 30) emit(st.x, gy, st.z, 5, 8, 8);
        if (k >= 1) { holder.visible = false; holder.rotation.x = 0; st.mode = 'off'; st.cd = WORM.cooldown[0] + Math.random() * (WORM.cooldown[1] - WORM.cooldown[0]); }
        break; }
    }
  }
  function physics(dt) {
    const g = 22, a = pg.attributes.position;
    for (let i = 0; i < NP; i++) { if (plife[i] <= 0) continue; plife[i] -= dt;
      pv[i * 3 + 1] -= g * dt; pp[i * 3] += pv[i * 3] * dt; pp[i * 3 + 1] += pv[i * 3 + 1] * dt; pp[i * 3 + 2] += pv[i * 3 + 2] * dt;
      const gy = heightAt(pp[i * 3], pp[i * 3 + 2]); if (pp[i * 3 + 1] < gy) { pp[i * 3 + 1] = gy; pv[i * 3] *= .3; pv[i * 3 + 2] *= .3; pv[i * 3 + 1] = 0; }
      if (plife[i] <= 0) pp[i * 3 + 1] = -1e4; }
    a.needsUpdate = true;
    let any = false;
    ch.forEach((c, i) => { if (c.life <= 0) return; any = true; c.life -= dt; c.v.y -= g * dt; c.p.addScaledVector(c.v, dt);
      const gy = heightAt(c.p.x, c.p.z) + c.s * .5; if (c.p.y < gy) { c.p.y = gy; c.v.y = -c.v.y * .32; c.v.x *= .6; c.v.z *= .6; if (Math.abs(c.v.y) < 1) c.v.y = 0; }
      c.r.x += c.v.z * dt * .4; c.r.z -= c.v.x * dt * .4;
      dummy.position.copy(c.p); if (c.life < 1) dummy.position.y -= (1 - c.life) * c.s * 1.2; dummy.rotation.copy(c.r); dummy.scale.setScalar(c.s); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix);
      if (c.life <= 0) { dummy.position.set(0, -1e4, 0); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix); } });
    if (any) chunks.instanceMatrix.needsUpdate = true;
  }
  /** QA/ADM: força um ataque já (modo 'under' ou 'front'). */
  function force(H, mode = 'under') { st.mode = 'stalk'; st.t = 0; st.cd = 0; const a = Math.random() * 6.283; st.x = H.x + Math.cos(a) * (WORM.warnAt + 4); st.z = H.z + Math.sin(a) * (WORM.warnAt + 4); st.forceMode = mode; mound.visible = true; }
  function pickEmerge(H, v) {
    const m = st.forceMode; st.forceMode = null; if (!m) return chooseEmergence(H, v);
    if (m === 'under') return { mode: 'under', x: H.x, z: H.z };
    const sp = Math.hypot(v.x, v.z), dx = sp > .5 ? v.x / sp : (H.x - st.x) / (Math.hypot(H.x - st.x, H.z - st.z) || 1), dz = sp > .5 ? v.z / sp : (H.z - st.z) / (Math.hypot(H.x - st.x, H.z - st.z) || 1);
    return { mode: 'front', x: H.x + dx * 26, z: H.z + dz * 26 };
  }
  const api = { holder, fx, update, force, state: () => ({ mode: st.mode, cd: +st.cd.toFixed(1), x: +st.x.toFixed(1), z: +st.z.toFixed(1), emerge: st.emerge && st.emerge.mode, visible: holder.visible, at: [+holder.position.x.toFixed(1), +holder.position.y.toFixed(1), +holder.position.z.toFixed(1)] }) };
  play('nadar', 0);
  return api;
}
