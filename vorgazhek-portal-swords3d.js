/**
 * MOD 260 — VORGAZHEK (Bispo 2), Habilidade 3: DOMÍNIO DAS LÂMINAS ENDIVIDADAS.
 *
 * Lógica pura (createPortalSwords, testável em node) + VFX (createPortalSwordsVFX) no MESMO relógio e com os MESMOS
 * pontos de colisão. 20–24 portais abrem quase juntos NO ALTO (6–14 m, três camadas) à volta do herói e do bispo,
 * dentro da arena. Cada portal faz EXATAMENTE 3 espadas: a espada atravessa o portal com a PONTA primeiro (o que ainda
 * está atrás do plano do portal é recortado no shader), fica armada à frente dele e entra numa fila GLOBAL: uma espada
 * lançada por vez, alternando lado/altura. A mira é a posição do herói com antecipação curta e limitada NO LANÇAMENTO;
 * depois o rumo fica travado (nada teleguiado). Colisão por segmento (sem atravessar por velocidade) contra o herói e o
 * chão; um acerto por espada; o impacto (preto-violeta) nasce no ponto real. Só quando a espada daquele portal termina
 * (acerto, chão ou tempo-limite) a próxima começa a sair do MESMO portal. Depois da 3ª, o portal fecha.
 *
 * Arte (referências do criador): portal = poço com núcleo quase preto e espirais índigo/azul elétrico/violeta com borda
 * lilás, recortado no ar; espada = montante demoníaco escuro (lâmina larga de aço preto, gume vermelho incandescente,
 * inscrições claras, guarda com espinhos e gema escarlate, cabo longo), 3D e ~1,6× uma espada comum. Mod 459: portal,
 * rastro e impacto refeitos (ver createPortalSwordsVFX).
 */
export const PORTAL_SWORDS_BUILD = '260-portal-swords';
import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
export const PORTAL_SWORDS = { min: 20, max: 24, shots: 3, openStagger: .22, open: .5, draw: .55, cadence: .12, speed: 34, lead: .35, leadCap: 2.6, life: 1.6, hitR: .5, heroH: 1.75, close: .45, dmg: 5, minHitGap: .55, alt: [7, 9.8, 12.6], len: 1.75 };

export function createPortalSwords(opts = {}) {
  const T = { ...PORTAL_SWORDS, ...(opts.T || {}) }, rand = opts.rand || Math.random, ground = opts.ground || (() => 0), dmg = opts.dmg || T.dmg;
  const st = { phase: 'idle', t: 0, portals: [], swords: [], order: [], cursor: 0, nextFire: 0, fired: 0, lastHit: -9, done: false, aborted: false };
  function layout(hero, boss, arena) { // portais altos, à volta dos dois, em camadas, dentro da arena e sem se atravessar
    const n = T.min + Math.floor(rand() * (T.max - T.min + 1)), mx = (hero.x + boss.x) / 2, mz = (hero.z + boss.z) / 2, ax = boss.x - hero.x, az = boss.z - hero.z, al = Math.hypot(ax, az) || 1, fx = ax / al, fz = az / al;
    const out = [], A = arena || { x: mx, z: mz, r: 22 }, safeR = Math.max(6, A.r - 3);
    const anchors = [[boss.x, boss.z, 1], [hero.x, hero.z, -1], [mx, mz, 0]];
    for (let i = 0, k = 0; out.length < n && k < n * 40; k++) {
      const [cx, cz, side] = anchors[i % 3], baseAng = Math.atan2(fz, fx) + (side === 1 ? 0 : side === -1 ? Math.PI : (i % 2 ? 1.5708 : -1.5708)), ang = baseAng + (rand() - .5) * 2.4, d = 3 + rand() * 9;
      let x = cx + Math.cos(ang) * d, z = cz + Math.sin(ang) * d; const dd = Math.hypot(x - A.x, z - A.z); if (dd > safeR) { x = A.x + (x - A.x) / dd * safeR; z = A.z + (z - A.z) / dd * safeR; }
      const layer = out.length % 3, y = ground(x, z) + T.alt[layer] + (rand() - .5) * 1.6;
      if (out.some(o => Math.hypot(o.x - x, o.y - y, o.z - z) < 2.8)) continue;
      out.push({ i: out.length, x, y, z, layer, seed: rand(), state: 'closed', t: 0, fired: 0, sword: null, openAt: rand() * T.openStagger, k: 0, closeT: 0 }); i++;
    }
    for (const p of out) { const dx = hero.x - p.x, dy = (ground(hero.x, hero.z) + 1) - p.y, dz = hero.z - p.z, l = Math.hypot(dx, dy, dz) || 1; p.nx = dx / l; p.ny = dy / l; p.nz = dz / l; } // olha para a arena/herói ao abrir; depois fixo
    // ordem de disparo alternando lado/altura: intercala por ângulo em volta do meio e por camada
    const byAng = out.map(p => ({ p, a: Math.atan2(p.z - mz, p.x - mx) })).sort((a, b) => a.a - b.a).map(o => o.p), half = Math.ceil(byAng.length / 2), order = [];
    for (let i = 0; i < half; i++) { order.push(byAng[i]); if (byAng[i + half]) order.push(byAng[i + half]); }
    return { portals: out, order: order.map(p => p.i) };
  }
  const api = {
    T, st,
    get done() { return st.done; },
    start(hero, boss, arena) { const L = layout(hero, boss, arena); Object.assign(st, { phase: 'open', t: 0, portals: L.portals, order: L.order, swords: [], cursor: 0, nextFire: T.open + T.draw + .05, fired: 0, done: false, aborted: false }); return api; },
    abort() { if (st.done || st.aborted) return; st.aborted = true; st.swords = st.swords.filter(s => s.state === 'impact'); for (const p of st.portals) if (p.state !== 'gone') { p.state = 'close'; p.closeT = 0; p.sword = null; } },
    /** hero {x,y,z,vx,vz,iframes}. Devolve eventos: open | draw | fire | impact{kind:'hero'|'ground'} | hit{dmg} | close | end. */
    step(dt, hero) {
      const ev = []; if (st.done) return ev; st.t += dt; const gy = Number.isFinite(hero.y) ? hero.y : ground(hero.x, hero.z);
      for (const p of st.portals) {
        if (p.state === 'closed' && st.t >= p.openAt && !st.aborted) { p.state = 'opening'; p.t = 0; ev.push({ type: 'open', i: p.i }); }
        if (p.state === 'opening') { p.t += dt; p.k = Math.min(1, p.t / T.open); if (p.k >= 1) { p.state = 'armed'; } }
        if (p.state === 'armed' && !p.sword && p.fired < T.shots && !st.aborted) { // a próxima espada atravessa o portal: ponta primeiro
          p.sword = { portal: p.i, n: p.fired, state: 'draw', t: 0, draw: 0, x: p.x, y: p.y, z: p.z, dx: p.nx, dy: p.ny, dz: p.nz }; st.swords.push(p.sword); ev.push({ type: 'draw', i: p.i, n: p.fired }); }
        if (p.state === 'close') { p.closeT += dt; p.k = Math.max(0, 1 - p.closeT / T.close); if (p.closeT >= T.close) { p.state = 'gone'; ev.push({ type: 'close', i: p.i }); } }
      }
      for (const s of st.swords) {
        const p = st.portals[s.portal];
        if (s.state === 'draw') { s.t += dt; s.draw = Math.min(1, s.t / T.draw); const out = s.draw * (T.len + .15); s.x = p.x + p.nx * (out - T.len); s.y = p.y + p.ny * (out - T.len); s.z = p.z + p.nz * (out - T.len); // a ponta (s + dir*len) sai primeiro
          if (s.draw >= 1) { s.state = 'ready'; } }
        if (s.state === 'ready') { // armada à frente do portal, apontando para o herói até a sua vez
          const tx = hero.x - s.x, ty = gy + 1 - s.y, tz = hero.z - s.z, l = Math.hypot(tx, ty, tz) || 1; s.dx += (tx / l - s.dx) * Math.min(1, dt * 10); s.dy += (ty / l - s.dy) * Math.min(1, dt * 10); s.dz += (tz / l - s.dz) * Math.min(1, dt * 10); const n = Math.hypot(s.dx, s.dy, s.dz) || 1; s.dx /= n; s.dy /= n; s.dz /= n; }
        if (s.state === 'fly') { const px = s.x, py = s.y, pz = s.z; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.trail.push([s.x, s.y, s.z]); if (s.trail.length > 16) s.trail.shift();
          // colisão por SEGMENTO com o herói (cápsula vertical) — nunca atravessa por velocidade
          let hitHero = false, hx = 0, hy = 0, hz = 0;
          if (!hero.iframes && !st.aborted) { const sx = s.x - px, sz = s.z - pz, sl2 = sx * sx + sz * sz; let u = sl2 > 1e-9 ? ((hero.x - px) * sx + (hero.z - pz) * sz) / sl2 : 0; u = Math.max(0, Math.min(1, u)); const cx = px + sx * u, cy = py + (s.y - py) * u, cz = pz + sz * u;
            if (Math.hypot(cx - hero.x, cz - hero.z) < T.hitR && cy > gy - .1 && cy < gy + T.heroH + .2) { hitHero = true; hx = cx; hy = cy; hz = cz; } }
          const g = ground(s.x, s.z);
          if (hitHero) { s.state = 'impact'; s.t = 0; s.ix = hx; s.iy = hy; s.iz = hz; s.kind = 'hero'; ev.push({ type: 'impact', kind: 'hero', i: s.portal, x: hx, y: hy, z: hz });
            if (st.t - st.lastHit >= T.minHitGap) { st.lastHit = st.t; ev.push({ type: 'hit', dmg, i: s.portal, x: hx, y: hy, z: hz }); } }
          else if (s.y <= g) { const k = (py - ground(px, pz)) / Math.max(1e-6, (py - ground(px, pz)) - (s.y - g)), ix = px + (s.x - px) * k, iz = pz + (s.z - pz) * k; s.state = 'impact'; s.t = 0; s.ix = ix; s.iz = iz; s.iy = ground(ix, iz); s.kind = 'ground'; ev.push({ type: 'impact', kind: 'ground', i: s.portal, x: ix, y: s.iy, z: iz }); }
          else if (s.t > T.life) { s.state = 'impact'; s.t = 0; s.ix = s.x; s.iy = s.y; s.iz = s.z; s.kind = 'timeout'; }
          if (s.state === 'impact' && p && p.sword === s) { p.sword = null; p.fired = Math.max(p.fired, s.n + 1); if (p.fired >= T.shots && !st.aborted) { p.state = 'close'; p.closeT = 0; } } // libera o portal para a próxima
        } else if (s.state === 'impact') { s.t += dt; if (s.t > .7) s.state = 'gone'; }
      }
      st.swords = st.swords.filter(s => s.state !== 'gone');
      // fila global: uma espada lançada por vez, alternando lados/alturas
      if (!st.aborted && st.t >= st.nextFire && st.order.length) {
        for (let k = 0; k < st.order.length; k++) { const idx = st.order[(st.cursor + k) % st.order.length], p = st.portals[idx], s = p.sword;
          if (s && s.state === 'ready') { st.cursor = (st.cursor + k + 1) % st.order.length;
            const sp = Math.hypot(hero.vx || 0, hero.vz || 0), dist = Math.hypot(hero.x - s.x, gy + 1 - s.y, hero.z - s.z), lead = Math.min(T.leadCap, sp * Math.min(T.lead, dist / T.speed));
            const ax = hero.x + (sp > .1 ? hero.vx / sp : 0) * lead, az = hero.z + (sp > .1 ? hero.vz / sp : 0) * lead, ay = ground(ax, az) + .9, dx = ax - s.x, dy = ay - s.y, dz = az - s.z, l = Math.hypot(dx, dy, dz) || 1;
            s.dx = dx / l; s.dy = dy / l; s.dz = dz / l; s.vx = s.dx * T.speed; s.vy = s.dy * T.speed; s.vz = s.dz * T.speed; s.state = 'fly'; s.t = 0; s.trail = [[s.x, s.y, s.z]]; s.target = { x: ax, y: ay, z: az };
            st.fired++; st.nextFire = st.t + T.cadence; ev.push({ type: 'fire', i: idx, n: s.n, x: s.x, y: s.y, z: s.z }); break; } }
      }
      if (st.portals.length && st.portals.every(p => p.state === 'gone') && !st.swords.length) { st.done = true; st.phase = 'end'; ev.push({ type: 'end', fired: st.fired, aborted: st.aborted }); }
      return ev;
    }
  };
  return api;
}

/* ---------------- VFX (Mod 459) ---------------- */
/* espada: partes por vértice (aPart), recorte pelo plano do portal (aPlane) */
const SWORD_V = `attribute float aPart; attribute vec4 aPlane; varying float vPart; varying vec3 vN; varying vec3 vW; varying vec4 vPl; varying vec3 vL;
void main(){ vPart=aPart; vPl=aPlane; vL=position; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const SWORD_F = `uniform float time; varying float vPart; varying vec3 vN; varying vec3 vW; varying vec4 vPl; varying vec3 vL;
void main(){ if(dot(vW,vPl.xyz)<vPl.w) discard; // ainda dentro do portal
 vec3 n=normalize(vN), v=normalize(cameraPosition-vW); float l=max(0.,dot(n,normalize(vec3(.4,.9,.3))))*.85+.15, rim=pow(1.-abs(dot(n,v)),3.);
 vec3 c; if(vPart<.5){ c=vec3(.07,.065,.075)*l+vec3(.5,.05,.08)*rim*.6; } // aço preto/cinza
 else if(vPart<1.5){ c=mix(vec3(1.,.08,.06),vec3(1.,.75,.6),.25+.2*sin(time*12.+vL.y*9.)); } // gume vermelho incandescente
 else if(vPart<2.5){ c=vec3(.32,.02,.04)*l+vec3(.9,.1,.12)*rim*.5; } // guarda vermelho/negra com espinhos
 else if(vPart<3.5){ c=vec3(1.,.12,.1)*(1.2+.3*sin(time*5.)); } // gema escarlate
 else if(vPart<4.5){ c=vec3(.05,.03,.035)*l; } // cabo
 else { c=vec3(.95,.9,.86); } // inscrições claras
 gl_FragColor=vec4(c,1.); }`;
function swordGeo(T, len) { // montante demoníaco procedural (+Y = ponta); partes: 0 aço, 1 gume, 2 guarda, 3 gema, 4 cabo, 5 runas
  const P = [], N = [], A = [], push = (g, part) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); A.push(part); } g.dispose(); };
  const blade = len * .7, grip = len * .22, s = len / 1.75;
  { const prof = [[0, .11], [.18, .14], [.45, .12], [.62, .135], [.82, .09], [.96, .03], [1, 0]], pos = [], idx = []; // lâmina larga angulosa, seção losango
    for (let i = 0; i < prof.length; i++) { const [u, w] = prof[i], y = .06 * s + u * blade, W = w * s, t = .026 * s * (1 - u * .6) + .002; pos.push(-W, y, 0, 0, y, t, W * .92, y, 0, 0, y, -t); if (i) { const a = (i - 1) * 4, b = i * 4; for (let k = 0; k < 4; k++) { const k1 = (k + 1) % 4; idx.push(a + k, b + k, a + k1, a + k1, b + k, b + k1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); push(g, 0);
    const e = [], ei = []; for (let i = 0; i < prof.length; i++) { const [u, w] = prof[i], y = .06 * s + u * blade, W = w * s; e.push(W * .92, y, 0, W * .92 + .022 * s, y, 0, -W, y, 0, -W - .022 * s, y, 0); if (i) { const a = (i - 1) * 4, b = i * 4; ei.push(a, b, a + 1, a + 1, b, b + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); } }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(e, 3)); ge.setIndex(ei); push(ge, 1);
    for (let r = 0; r < 9; r++) { const g2 = new T.PlaneGeometry(.022 * s, .045 * s); g2.translate((r % 2 ? .012 : -.012) * s, .3 * s + r * .085 * s, .03 * s * (1 - .3 * r / 9)); push(g2, 5); const g3 = g2.clone(); g3.rotateY(Math.PI); push(g3, 5); } }
  { const g = new T.BoxGeometry(.5 * s, .07 * s, .09 * s); g.translate(0, .03 * s, 0); push(g, 2); // guarda
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const c = new T.ConeGeometry(.035 * s, (.16 + .05 * i) * s, 4); c.rotateZ(sd * (1.2 + i * .35)); c.translate(sd * (.18 + i * .07) * s, (.06 - i * .03) * s, 0); push(c, 2); }
    const c2 = new T.ConeGeometry(.06 * s, .22 * s, 4); c2.translate(0, .17 * s, 0); push(c2, 2);
    const gem = new T.OctahedronGeometry(.055 * s, 0); gem.translate(0, .05 * s, .07 * s); push(gem, 3); const gem2 = gem.clone(); gem2.translate(0, 0, -.14 * s); push(gem2, 3); }
  { const g = new T.CylinderGeometry(.03 * s, .036 * s, grip, 7); g.translate(0, -grip / 2, 0); push(g, 4); const pm = new T.OctahedronGeometry(.06 * s, 0); pm.scale(1, 1.5, 1); pm.translate(0, -grip - .04 * s, 0); push(pm, 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aPart', new T.Float32BufferAttribute(A, 1)); return g;
}

/**
 * Cada portal é um CORTE no ar: nasce como um risco aceso, rasga para os lados e mostra o vazio lá dentro (estrelas e
 * redemoinho com profundidade). As espadas saem dele, deixam um cometa no voo e racham o chão onde cravam.
 */
export function createPortalSwordsVFX(T, scene) {
  const root = new T.Group(); root.name = 'VorgazhekPortalSwords'; scene.add(root); const uTime = { value: 0 }, MAX = 30, N = 12, pts = new Float32Array(N * 3), liso = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const K = createPoderAbissal(T, root, { feixes: 0, cortes: 0, rasgos: 24, trincas: 16, claroes: 26, pontos: 620, lascas: 26, chamas: 380, faixas: 16, segs: 12, novas: 0, brasa: 0x2a0a50 });
  const g = swordGeo(T, PORTAL_SWORDS.len), plano = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('aPlane', plano);
  const m = new T.ShaderMaterial({ vertexShader: SWORD_V, fragmentShader: SWORD_F, uniforms: { time: uTime }, side: T.DoubleSide, toneMapped: false, fog: false }), espadas = new T.InstancedMesh(g, m, MAX); espadas.frustumCulled = false; espadas.count = 0; root.add(espadas);
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1), D = new T.Vector3(), UP = new T.Vector3(0, 1, 0), restos = []; let time = 0;
  const cauda = (tr, forca, sem) => { const n = Math.min(N, tr.length); if (n < 2) return; for (let j = 0; j < n; j++) { const p = tr[tr.length - 1 - Math.round(j * (tr.length - 1) / (n - 1))]; pts[j * 3] = p[0]; pts[j * 3 + 1] = p[1]; pts[j * 3 + 2] = p[2]; } K.faixas.poe(pts, n, .15, forca, 'carmim', sem, COMETA); };
  return {
    root,
    update(ps, camera, dt, quality = 1) {
      time += dt; uTime.value = time; const low = quality === 0; K.comeca(camera, dt, low); let n = 0;
      if (ps) {
        for (const p of ps.st.portals) { if (p.state === 'closed' || p.state === 'gone') continue; const abre = liso(p.k) * (1 + .05 * Math.sin(time * 5 + p.seed * 9));
          K.rasgo(p.x, p.y + .05 * Math.sin(time * 1.3 + p.seed * 6), p.z, p.nx, p.ny, p.nz, 1.75, abre, { sem: p.seed, forca: Math.min(1, p.k * 4) });
          if (p.state === 'opening' && p.k < .25) K.clarao(p.x, p.y, p.z, 1.5, 1 - p.k * 4, 'vazio', p.seed);
          if (p.k > .5 && K.al() < dt * (low ? 1.2 : 3.5)) { const a = K.al() * 6.283; K.fagulhas.cai(p.x + Math.cos(a) * .6, p.y + Math.sin(a) * .8, p.z, (K.al() - .5) * 1.5, K.al(), (K.al() - .5) * 1.5, .8, .08, 'vazio'); } }
        for (const s of ps.st.swords) {
          if (s.state === 'draw' || s.state === 'ready' || s.state === 'fly') { const p = ps.st.portals[s.portal], L = PORTAL_SWORDS.len * .75; D.set(s.dx, s.dy, s.dz).normalize(); if (n < MAX) { M.compose(P.set(s.x, s.y, s.z), Q.setFromUnitVectors(UP, D), S); espadas.setMatrixAt(n, M); if (s.state === 'draw') plano.setXYZW(n, p.nx, p.ny, p.nz, p.nx * p.x + p.ny * p.y + p.nz * p.z - .02); else plano.setXYZW(n, 0, 0, 0, -1e6); n++; }
            if (s.state === 'ready') K.clarao(s.x + D.x * L, s.y + D.y * L, s.z + D.z * L, .5 + .12 * Math.sin(time * 14 + s.portal), .8, 'carmim', s.portal * .1); /* antecipação na ponta */
            if (s.state === 'fly') { if (s.trail) cauda(s.trail, 1, s.portal * .13); K.clarao(s.x + D.x * L, s.y + D.y * L, s.z + D.z * L, .8, .9, 'carmim', .3); } }
          else if (s.state === 'impact' && s.kind !== 'timeout') { const heroi = s.kind === 'hero', k = s.t / .7, sem = (s.portal * .713 + s.n * .31) % 1;
            if (!s.marcou) { s.marcou = true; K.faiscas(s.ix, s.iy + .2, s.iz, low ? 5 : heroi ? 9 : 14, 7, 'carmim', .09); if (!heroi) { K.estouro(s.ix, s.iy + .15, s.iz, low ? 3 : 7, 4.5, { cor: 'vazio', de: .25, ate: .9, vida: .5, alto: .9, chao: s.iy }); K.quebra(s.ix, s.iy + .05, s.iz, low ? 1 : 2, 4, .13); } if (s.trail && restos.length < 8) restos.push({ tr: s.trail.slice(), t: 0, sem: s.portal * .13 }); }
            K.clarao(s.ix, s.iy + .35, s.iz, (heroi ? .6 : 1.25) * (1 + k), .8 * (1 - liso(k * 2.6)), 'vazio', sem); if (!heroi) K.trinca(s.ix, s.iy, s.iz, 1.5, 1.5, { giro: sem * 6, forca: 1 - liso((k - .45) / .55), calor: 1.1 - k, cor: 'vazio', sem, abre: liso(k * 6) }); } }
      }
      for (let i = restos.length - 1; i >= 0; i--) { const r = restos[i]; r.t += dt; if (r.t > .3) { restos.splice(i, 1); continue; } cauda(r.tr, 1 - r.t / .3, r.sem); }
      espadas.count = n; if (n) { espadas.instanceMatrix.needsUpdate = true; plano.needsUpdate = true; } K.termina();
    },
    clear() { restos.length = 0; espadas.count = 0; K.clear(); },
    dispose() { scene.remove(root); K.dispose(); g.dispose(); m.dispose(); espadas.dispose(); }
  };
}
