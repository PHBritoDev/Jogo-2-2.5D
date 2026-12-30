/**
 * MOD 261 — VORGAZHEK (Bispo 2), ESPECIAL DE ESPADA: ECLIPSE DA DÍVIDA.
 *
 * Três etapas no MESMO relógio (lógica pura `createEclipseSword`, testável em node; VFX em `createEclipseVFX`):
 *  A) charge 3,2 s — no primeiro quadro um eclipse anular escuro surge no céu, composto atrás/acima do bispo pela
 *     direção câmera→bispo (moonPlacement); a espada cósmica procedural aparece na mão direita, erguida, e uma tempestade
 *     violeta-negra com NÚCLEO branco-lilás cresce em 4 estágios por todo o corpo e pela arma (fitas, chicotes negros,
 *     feixe acima da ponta) — redesenhada na Mod 459, ver createEclipseVFX.
 *  B) release ≤ 2,0 s — antecipação curta (0,42 s), golpe para baixo e um corte crescente enorme (núcleo branco, corpo
 *     violeta, manto negro rasgado) que voa rápido até o ponto previsto do herói NO LANÇAMENTO; depois o rumo é fixo.
 *     Colisão por varredura (sem túnel), um único acerto, i-frames respeitados. Errou: bate no chão (ou no cenário) no
 *     ponto real da trajetória.
 *  C) impact 2,4 s — colapso esférico em espiral (faixas largas girando à volta de um centro brilhante), no ponto real do
 *     choque, sem dano contínuo. Depois tudo se desfaz (fade 0,45 s) e o cenário volta ao que era.
 */
import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
import { projectileWallFraction } from './projectile-occlusion3d.js';
export const ECLIPSE_SWORD_BUILD = '274-eclipse-sakuga-crimson';
export const ECLIPSE = { charge: 3.2, windup: .42, releaseMax: 2.0, impact: 2.4, fade: .45, abortFade: .3, speed: 30, lead: .3, leadCap: 2.5, hitHalfW: 1.25, hitHalfH: 1.15, heroH: 1.8, dmg: 22, maxRange: 46, stages: [.6, 1.5, 2.5], swordScale: 1.05, grip: -.3, moonDist: 45, moonAng: .135 };

const clamp01 = x => Math.max(0, Math.min(1, x));
/**
 * Composição do eclipse: a partir da câmera, mira um ponto acima do bispo (sobre a ponta da espada erguida), sobe um
 * pouco mais e desloca para o lado da espada, para a lua ficar logo atrás/acima do ombro sem tapar a silhueta.
 * Devolve posição no mundo e raio (tamanho angular fixo), sempre acima do chão.
 */
export function moonPlacement(cam, boss, o = {}) {
  const E = { ...ECLIPSE, ...o }, side = o.side || 1, ground = o.ground ?? boss.y;
  let tx = boss.x - cam.x, ty = (boss.y + (o.aimH ?? 4.6)) - cam.y, tz = boss.z - cam.z; const hl = Math.hypot(tx, tz) || 1, hx = tx / hl, hz = tz / hl;
  let elev = Math.atan2(ty, hl) + (o.up ?? .12), yaw = Math.atan2(hx, hz) - side * (o.lat ?? .14); // pitch acima do bispo, lateral para o lado da espada
  elev = Math.max(.12, Math.min(1.05, elev));
  const D = o.dist ?? Math.max(14, Math.min(E.moonDist, hl + 6)), /* logo além do bispo: entre ele e as construções do fundo, nunca escondida atrás delas */ c = Math.cos(elev), x = cam.x + Math.sin(yaw) * c * D, y = cam.y + Math.sin(elev) * D, z = cam.z + Math.cos(yaw) * c * D, r = Math.tan(E.moonAng) * D;
  return { x, y: Math.max(y, ground + r + 3), z, r, elev, yaw, dist: D };
}

/**
 * Pose dos braços (direções no referencial do bispo: [frente, cima, direita]) por cima do clipe: a espada é erguida
 * acima da cabeça na carga, sobe um pouco mais na antecipação e desce num corte para a frente. w = peso da camada.
 */
export function eclipseArms(st) {
  if (!st || st.phase === 'idle' || st.done) return null; const T = ECLIPSE, sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, L = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const UP = { rua: [.12, 1, .22], rla: [.04, 1, .06], lua: [.35, -.15, -.9], lla: [.55, .2, -.75], lean: -.12 }, BACK = { rua: [-.3, 1, .18], rla: [-.35, .95, .08], lua: [.3, .1, -.9], lla: [.5, .4, -.7], lean: -.22 }, DOWN = { rua: [.9, -.35, .2], rla: [.95, -.45, .05], lua: [.4, -.6, -.6], lla: [.6, -.4, -.5], lean: .3 };
  const mix = (A, B, k) => ({ rua: L(A.rua, B.rua, k), rla: L(A.rla, B.rla, k), lua: L(A.lua, B.lua, k), lla: L(A.lla, B.lla, k), lean: A.lean + (B.lean - A.lean) * k });
  if (st.phase === 'charge') return { ...UP, w: sm(st.pt / .25), shake: st.pt > T.stages[2] ? .025 : 0 };
  if (st.phase === 'release') { const p = st.pt; if (p < T.windup - .12) return { ...mix(UP, BACK, sm(p / (T.windup - .12))), w: 1 }; if (p < T.windup + .1) return { ...mix(BACK, DOWN, sm((p - T.windup + .12) / .22)), w: 1 }; return { ...DOWN, w: 1 - sm((p - T.windup - .45) / .4) }; }
  return null;
}

export function createEclipseSword(opts = {}) {
  const T = { ...ECLIPSE, ...(opts.T || {}) }, ground = opts.ground || (() => 0), blocked = opts.blocked || (() => false), dmg = opts.dmg || T.dmg;
  const st = { phase: 'idle', t: 0, pt: 0, level: 0, stage: 0, released: false, slash: null, impact: null, hits: 0, done: false, aborted: false, moon: 0, aura: 0 };
  const api = {
    T, st,
    get done() { return st.done; },
    /** Bispo está canalizando/golpeando (fica parado de frente, sem outros golpes). */
    get holdBoss() { return st.phase === 'charge' || (st.phase === 'release' && st.pt < T.windup + .35); },
    start() { Object.assign(st, { phase: 'charge', t: 0, pt: 0, level: 0, stage: 1, released: false, slash: null, impact: null, hits: 0, done: false, aborted: false, moon: 1, aura: 0 }); return api; },
    abort() { if (st.done || st.aborted || st.phase === 'idle') return; st.aborted = true; st.phase = 'abort'; st.pt = 0; st.slash = null; },
    /** hero {x,y,z,vx,vz,iframes}; ctx {from:{x,y,z} (ponta da espada no lançamento), boss:{x,y,z}}. */
    step(dt, hero, ctx = {}) {
      const ev = []; if (st.done || st.phase === 'idle') return ev; st.t += dt; st.pt += dt;
      if (st.phase === 'charge') {
        if (st.t === dt) ev.push({ type: 'start' });
        st.level = clamp01(st.pt / T.charge); st.aura = st.level; const sg = 1 + T.stages.filter(s => st.pt >= s).length; if (sg !== st.stage) { st.stage = sg; ev.push({ type: 'stage', n: sg }); }
        if (st.pt >= T.charge) { st.phase = 'release'; st.pt = 0; ev.push({ type: 'swing' }); }
        return ev;
      }
      if (st.phase === 'release') {
        st.aura = st.released ? Math.max(0, 1 - (st.pt - T.windup) / .7) : 1;
        if (!st.released && st.pt >= T.windup) { // lança: mira na posição prevista do herói AGORA e trava
          st.released = true; const f = ctx.from || { x: ctx.boss?.x || 0, y: (ctx.boss?.y || 0) + 2.6, z: ctx.boss?.z || 0 };
          const sp = Math.hypot(hero.vx || 0, hero.vz || 0), dist0 = Math.hypot(hero.x - f.x, hero.z - f.z), lead = Math.min(T.leadCap, sp * Math.min(T.lead, dist0 / T.speed));
          const ax = hero.x + (sp > .1 ? hero.vx / sp : 0) * lead, az = hero.z + (sp > .1 ? hero.vz / sp : 0) * lead, ay = ground(ax, az);
          let dx = ax - f.x, dy = ay - f.y, dz = az - f.z; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
          st.slash = { x: f.x, y: f.y, z: f.z, dx, dy, dz, target: { x: ax, y: ay, z: az }, travelled: 0, path: [[f.x, f.y, f.z]] };
          ev.push({ type: 'release', x: f.x, y: f.y, z: f.z, dx, dy, dz, target: { x: ax, y: ay, z: az } });
        }
        const s = st.slash;
        if (s) {
          const px = s.x, py = s.y, pz = s.z, step = T.speed * dt;
          const nx = px + s.dx * step, ny = py + s.dy * step, nz = pz + s.dz * step;
          // 30 m/s a 60 fps anda 0,5 m. O ponto final pula uma parede de 1 cm e o corte
          // (que varre o herói) fere quem está atrás. A amostra de 8 mm para no último livre.
          const wallFraction = projectileWallFraction(px, pz, nx, nz, blocked);
          const move = wallFraction === null ? 1 : wallFraction;
          s.x = px + (nx - px) * move; s.y = py + (ny - py) * move; s.z = pz + (nz - pz) * move;
          s.travelled += step * move; s.path.push([s.x, s.y, s.z]); if (s.path.length > 24) s.path.shift();
          let hit = null;
          if (!hero.iframes && !st.hits) { const hx = s.dx, hz = s.dz, hl = Math.hypot(hx, hz) || 1, fx = hx / hl, fz = hz / hl, rx = fz, rz = -fx, seg = Math.hypot(s.x - px, s.z - pz);
            const along = (hero.x - px) * fx + (hero.z - pz) * fz, lat = (hero.x - px) * rx + (hero.z - pz) * rz, gy = Number.isFinite(hero.y) ? hero.y : ground(hero.x, hero.z);
            const reach = wallFraction === null ? seg + .45 : seg; // a folga do corpo não atravessa a parede
            if (along >= -.45 && along <= reach && Math.abs(lat) <= T.hitHalfW) { const u = seg > 1e-6 ? clamp01(along / seg) : 0, cy = py + (s.y - py) * u;
              if (cy - T.hitHalfH <= gy + T.heroH && cy + T.hitHalfH >= gy) hit = { x: hero.x - fx * .45, y: Math.max(gy + .3, Math.min(gy + 1.4, cy)), z: hero.z - fz * .45 }; } }
          const g = ground(s.x, s.z);
          if (hit) { st.hits = 1; st.slash = null; st.impact = { ...hit, kind: 'hero', t: 0 }; ev.push({ type: 'hit', dmg, ...hit }, { type: 'impact', kind: 'hero', ...hit }); }
          else if (wallFraction !== null) { st.slash = null; st.impact = { x: s.x, y: Math.max(ground(s.x, s.z), s.y - 1), z: s.z, kind: 'wall', t: 0 }; ev.push({ type: 'impact', kind: 'wall', ...st.impact }); }
          else if (s.y <= g + .05) { const pg = ground(px, pz), k = clamp01((py - pg) / Math.max(1e-6, (py - pg) - (s.y - g))), ix = px + (s.x - px) * k, iz = pz + (s.z - pz) * k; st.slash = null; st.impact = { x: ix, y: ground(ix, iz), z: iz, kind: 'ground', t: 0 }; ev.push({ type: 'impact', kind: 'ground', x: ix, y: st.impact.y, z: iz }); }
          else if (s.travelled > T.maxRange || st.pt >= T.releaseMax) { const ix = s.x, iz = s.z; st.slash = null; st.impact = { x: ix, y: ground(ix, iz), z: iz, kind: 'ground', t: 0 }; ev.push({ type: 'impact', kind: 'ground', x: ix, y: st.impact.y, z: iz, late: true }); }
          if (st.impact) { st.phase = 'impact'; st.pt = 0; }
        }
        return ev;
      }
      if (st.phase === 'impact') { st.aura = 0; st.impact.t = st.pt; if (st.pt >= T.impact) { st.phase = 'fade'; st.pt = 0; } return ev; }
      if (st.phase === 'fade' || st.phase === 'abort') { const d = st.phase === 'fade' ? T.fade : T.abortFade; st.moon = 1 - clamp01(st.pt / d); st.aura *= Math.max(0, 1 - dt * 8); if (st.pt >= d) { st.done = true; st.moon = 0; st.aura = 0; st.impact = null; ev.push({ type: 'end', aborted: st.aborted, hits: st.hits }); } }
      return ev;
    }
  };
  return api;
}

/* ============================== VFX ============================== */
const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}`;
/* Eclipse anular: halo branco-azulado por trás, nuvens escuras com bordas acesas, corpo escuro em crescente, interior claro. */
const MOON_V = `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const MOON_F = `${NOISE} uniform float time,show,side; varying vec2 vU;
void main(){ vec2 p=(vU*2.-1.)*2.6; p.x*=side; float r=length(p), a=atan(p.y,p.x); vec2 o=vec2(-.13,.07); float r2=length(p-o);
 float k=smoothstep(0.,1.,show); float reveal=smoothstep(r-.25,r+.05,k*2.8); if(reveal<.01) discard;
 // nuvens escuras ao redor, com bordas acesas pela luz atrás do eclipse
 float cl=fbm(p*1.35+vec2(time*.03,0.)), cl2=fbm(p*2.6-vec2(0.,time*.05));
 float cloud=smoothstep(.42,.7,cl*.75+cl2*.35+(r-1.)*.08);
 vec3 halo=vec3(.75,.82,1.)*exp(-(r-1.)*1.7)*1.25; float rays=pow(max(0.,sin(a*13.+n2(vec2(a*3.,time*.2))*2.)),12.)*exp(-(r-1.)*.9)*.5;
 vec3 col=halo+vec3(.8,.85,1.)*rays; float al=clamp(exp(-(r-1.)*1.15)*1.15,0.,1.);
 col=mix(col,vec3(.05,.05,.08)+vec3(.85,.9,1.)*smoothstep(.55,.75,cl2)*exp(-(r-1.)*1.3)*.9,cloud*.85); al=max(al,cloud*smoothstep(2.6,1.6,r)*.9);
 // interior luminoso (nuvens claras vistas através do anel)
 if(r2<.84){ float ic=fbm(p*2.2+vec2(time*.02,1.)); col=mix(vec3(1.,1.,1.05),vec3(.55,.58,.7),smoothstep(.35,.75,ic)*.7)*(1.1-.25*r2); al=1.; }
 // corpo escuro do crescente (anel grosso de um lado, fino do outro) com aro de luz
 float ring=step(r,1.)*step(.84,r2); if(ring>.5){ col=vec3(.02,.02,.035)+vec3(.7,.75,1.)*smoothstep(.93,1.,r)*.55; al=1.; }
 // estrela na borda fina
 vec2 sp=p-vec2(-.92,.42); float star=exp(-length(sp)*9.)*1.6+exp(-abs(sp.y)*40.)*exp(-abs(sp.x)*2.5)*.6; col+=vec3(.95,.97,1.)*star; al=max(al,clamp(star,0.,1.));
 al*=reveal*smoothstep(2.6,2.1,r)*show; if(al<.01) discard; gl_FragColor=vec4(col,al); }`;

/**
 * Desenho do Eclipse (refeito na Mod 459: antes eram tubos de fitas emendadas, farpas, octaedros e uma bola no impacto).
 *  carga   — luz do chão puxada para a espada, cometas carmim e violeta subindo em volta do corpo, lâmina de luz crescendo;
 *  corte   — uma lua crescente de gume branco, em pé na diagonal, com dois ecos e o ar rasgado atrás dela;
 *  impacto — a estrela que estoura no ponto real do choque, chão rachado e a luz voltando para dentro no fim.
 */
export function createEclipseVFX(T, scene) {
  const root = new T.Group(); root.name = 'VorgazhekEclipse'; scene.add(root); const uTime = { value: 0 }, V = () => new T.Vector3(), M = new T.Matrix4(), D = V(), X = V(), Y = V(), Z = V(), C = V(), B2 = V(), UP = new T.Vector3(0, 1, 0), cam = V(), tmp = V(), right = V(), N = 22, pts = new Float32Array(N * 3);
  const K = createPoderAbissal(T, root, { feixes: 4, cortes: 4, segsCorte: 34, trincas: 4, claroes: 8, pontos: 560, lascas: 24, chamas: 480, faixas: 8, segs: 20, novas: 1 }), { al } = K;
  const moonU = { time: uTime, show: { value: 0 }, side: { value: 1 } }, moonG = new T.PlaneGeometry(2, 2), moonM = new T.ShaderMaterial({ toneMapped: false, fog: false, vertexShader: MOON_V, fragmentShader: MOON_F, transparent: true, depthWrite: false, uniforms: moonU }), moon = new T.Mesh(moonG, moonM); moon.frustumCulled = false; moon.visible = false; moon.renderOrder = 3; root.add(moon); const moonPos = V(); let moonSet = false;
  /* espada cósmica presa à mão */
  const holder = new T.Group(); holder.name = 'EspadaCosmicaHolder'; holder.visible = false; root.add(holder); let swordMats = [], swordReady = false;
  /** o.own: usa o próprio modelo (espada cósmica da Mod 262, com materiais e shader próprios); o.grip/o.tip: y local da pega e da ponta. */
  function setSwordModel(model, scale = ECLIPSE.swordScale, o = {}) { if (swordReady) return; const grip = o.grip ?? ECLIPSE.grip, tipY = o.tip ?? .95, m = o.own ? model : model.clone(true);
    m.traverse(x => { if (x.isMesh) { if (!o.own) x.material = x.material.clone(); if (x.material.isMeshStandardMaterial) { x.material.transparent = true; x.material.emissive = new T.Color(0xe21b35); x.material.emissiveIntensity = 0; swordMats.push(x.material); } x.frustumCulled = false; x.castShadow = true; } });
    m.scale.setScalar(scale); m.position.y = -grip * scale; holder.add(m); holder.userData.len = (tipY - grip) * scale; swordReady = true; }
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; let time = 0, st0 = null, conta = 0, trilho = [];
  const ponta = (o, u) => { D.set(0, 1, 0).applyQuaternion(holder.quaternion); return o.copy(holder.position).addScaledVector(D, holder.userData.len * u); };

  function carga(B, L, A, low, estagio) {
    const espada = swordReady && holder.visible; if (espada) ponta(X, 1); else X.set(B.x, B.y + 3.4, B.z);
    conta += K.passo * (low ? 26 : 62) * (.5 + 1.3 * L) * A; for (; conta >= 1; conta--) { const g = al() * 6.283, r = 3 + 6.5 * al(), x = B.x + Math.cos(g) * r, z = B.z + Math.sin(g) * r, c = al() < .4 ? 'vazio' : 'carmim'; if (al() < .62) K.fagulhas.puxa(x, B.y + .1 + 1.5 * al(), z, X.x, X.y, X.z, .8 + .6 * al(), .09 + .07 * al(), c); else K.fagulhas.sobe(x, B.y + .05, z, .6 + al(), 1.6, .07 + .05 * al(), c);
      if (al() < .3) { const q = .4 + .8 * al(); K.chamas.solta(B.x + Math.cos(g) * q, B.y + .1, B.z + Math.sin(g) * q, { vy: 1.5 + 3 * al() * L, vida: .6 + .4 * al(), de: .22, ate: .6 + .5 * L, cor: c, sobe: 3.4, estica: 1.8, chao: B.y }); } }
    const n = low ? 4 : 7; for (let f = 0; f < n; f++) { const s = f % 2 ? 1 : -1, cab = (time * (.48 + .3 * L) + f / n) % 1.35; for (let j = 0; j < N; j++) { const u = Math.max(0, Math.min(1, cab - j / (N - 1) * .42)), e = u * u, a = f * 2.4 + s * (u * 6.4 + time * .7), r = (1.7 + 1.9 * L + f * .16) * Math.pow(1 - u, .75) + .1; pts[j * 3] = B.x + (X.x - B.x) * e + Math.cos(a) * r; pts[j * 3 + 1] = B.y + .12 + (X.y - B.y) * Math.pow(u, 1.2); pts[j * 3 + 2] = B.z + (X.z - B.z) * e + Math.sin(a) * r; }
      K.faixas.poe(pts, N, .1 + .15 * L, A * sm(L * 4) * sm(cab * 6) * (1 - sm((cab - 1.05) / .3)), f % 3 === 1 ? 'vazio' : 'carmim', f * .31, COMETA); }
    if (espada) { const ext = .25 + 4.4 * Math.pow(L, 1.5), bx = X.x + D.x * ext, by = X.y + D.y * ext, bz = X.z + D.z * ext; ponta(Y, .22); K.feixe(Y.x, Y.y, Y.z, bx, by, bz, .34 + .75 * L, .2 + .4 * L, { forca: .6 * A, cor: 'vazio', rasgo: .3, vel: 1.4, duro: 0, pb: .5, sem: .4 }); K.feixe(Y.x, Y.y, Y.z, bx, by, bz, .16 + .34 * L, .06 + .12 * L, { forca: A, vel: 2, duro: .3, pb: .4 }); K.clarao(X.x, X.y, X.z, .8 + 1.5 * L, .7 * A, 'carmim', .2); }
    if (st0.estagio !== estagio) { st0.estagio = estagio; st0.bate = time; if (estagio > 1) { K.estouro(B.x, B.y + .15, B.z, (low ? 6 : 12) + 4 * estagio, 4.5 + 1.6 * estagio, { de: .3, ate: .8 + .2 * estagio, vida: .55, alto: .25, chao: B.y }); K.faiscas(X.x, X.y, X.z, low ? 8 : 22, 5 + estagio, 'carmim'); K.quebra(B.x, B.y + .1, B.z, low ? 2 : 5, 3 + .6 * estagio, .15); } }
    const bate = Math.exp(-(time - st0.bate) * 4); K.trinca(B.x, B.y, B.z, 2 + 2.6 * L, 2 + 2.6 * L, { forca: A * sm(L * 6), calor: .5 + .35 * L + .5 * bate, sem: .42, abre: .4 + .6 * sm(L * 1.3) });
  }

  /** lua crescente: o arco fica num plano em pé, inclinado, com o gume para a frente do voo */
  function crescente(x, y, z, s, raio, forca, rasgo, cor, sem) {
    Z.set(s.dx, s.dy, s.dz).normalize(); X.crossVectors(UP, Z).normalize(); Y.crossVectors(Z, X); const c = Math.cos(1.02), q = Math.sin(1.02); C.copy(X).multiplyScalar(c).addScaledVector(Y, q); B2.copy(X).multiplyScalar(q).addScaledVector(Y, -c).multiplyScalar(.8).addScaledVector(Z, .6).normalize();
    const ox = x - B2.x * raio * .78, oy = y - B2.y * raio * .78, oz = z - B2.z * raio * .78;
    K.cortes.poe((w, o) => { const u = w * 2 - 1, a = u * 1.3, e = raio * .5 * Math.pow(1 - u * u, .85) + .02; for (let i = 0; i < 2; i++) { const r = i ? raio : raio - e, A = Math.sin(a) * r, F = Math.cos(a) * r; o[i * 3] = ox + C.x * A + B2.x * F; o[i * 3 + 1] = oy + C.y * A + B2.y * F; o[i * 3 + 2] = oz + C.z * A + B2.z * F; } }, { forca, rasgo, cor, sem, crescente: true });
  }
  function voo(s, low, gy) {
    const e = (d, f, r, c, k) => { const q = s.travelled - d; if (q > 0) crescente(s.x - s.dx * d, s.y - s.dy * d, s.z - s.dz * d, s, k, f, r, c, d); };
    if (!low) e(2.6, .35, .5, 'vazio', 3.3); e(1.3, .55, .28, 'vazio', 3.2); e(0, 1, 0, 'carmim', 3.1); if (s.travelled <= 0) crescente(s.x, s.y, s.z, s, 3.1, 1, 0, 'carmim', 0); K.clarao(s.x, s.y, s.z, 2.6, .5, 'carmim', .5);
    trilho.push([s.x, s.y, s.z]); if (trilho.length > 16) trilho.shift(); const n = trilho.length; if (n > 2) for (const l of [1, -1]) { for (let j = 0; j < n; j++) { const p = trilho[n - 1 - j]; pts[j * 3] = p[0] + C.x * 2.9 * l; pts[j * 3 + 1] = p[1] + C.y * 2.9 * l; pts[j * 3 + 2] = p[2] + C.z * 2.9 * l; } K.faixas.poe(pts, n, .24, .9, l > 0 ? 'carmim' : 'vazio', l * .3, COMETA); }
    for (let i = low ? 1 : 3; i > 0; i--) { const u = (al() * 2 - 1) * 2.7; K.chamas.solta(s.x + C.x * u, s.y + C.y * u, s.z + C.z * u, { vx: -s.dx * 5 + (al() - .5) * 3, vy: 1 + 2 * al(), vz: -s.dz * 5 + (al() - .5) * 3, vida: .4 + .3 * al(), de: .3, ate: 1, cor: al() < .4 ? 'vazio' : 'carmim', sobe: 1.5, estica: 1.5 }); K.fagulhas.cai(s.x + C.x * u, s.y + C.y * u, s.z + C.z * u, (al() - .5) * 7, 2 + 4 * al(), (al() - .5) * 7, .6, .1); }
    if (!st0.risco) st0.risco = [s.x, s.z]; const [rx, rz] = st0.risco, l = Math.hypot(s.x - rx, s.z - rz); if (l > 1) K.trinca((s.x + rx) / 2, gy, (s.z + rz) / 2, .8, l / 2, { giro: Math.atan2(s.dx, s.dz), forca: .8, calor: .9, sem: .6, comprida: true });
  }
  function impacto(I, low, gy) {
    const t = I.t, heroi = I.kind === 'hero', R = heroi ? 2.7 : 4.2;
    if (!st0.bateu) { st0.bateu = true; K.nova.explode({ x: I.x, y: Math.max(I.y, gy + 1.1), z: I.z, gy, raio: R, paleta: 'eclipse', dura: heroi ? 1.5 : 1.9, pronta: true }); K.estouro(I.x, gy + .3, I.z, low ? 10 : 24, 11, { de: .5, ate: 1.6, vida: .7, alto: .35, chao: gy }); K.estouro(I.x, gy + .4, I.z, low ? 4 : 9, 5, { cor: 'vazio', de: .5, ate: 1.5, vida: .9, alto: 1.4, chao: gy }); K.faiscas(I.x, gy + 1, I.z, low ? 16 : 50, 13, 'carmim', .11); K.quebra(I.x, gy + .1, I.z, low ? 5 : 14, 7, .26); }
    if (t > .9 && t < 1.7) for (let i = low ? 1 : 3; i > 0; i--) { const g = al() * 6.283, r = 2.5 + 3 * al(); K.fagulhas.puxa(I.x + Math.cos(g) * r, gy + .1 + 2 * al(), I.z + Math.sin(g) * r, I.x, gy + 1.2, I.z, .45 + .2 * al(), .1, 'vazio'); }
    const k = Math.min(1, t / .25), frio = 1 - sm((t - .7) / 1.7); K.trinca(I.x, gy, I.z, 4.6, 4.6, { forca: frio, calor: .15 + frio, sem: .3, abre: .4 + .6 * k });
    if (st0.risco && frio > .01) { const [rx, rz] = st0.risco, l = Math.hypot(I.x - rx, I.z - rz); if (l > 1) K.trinca((I.x + rx) / 2, gy, (I.z + rz) / 2, .8, l / 2, { giro: Math.atan2(I.x - rx, I.z - rz), forca: .8 * frio, calor: .9 * frio, sem: .6, comprida: true }); }
  }
  return {
    root, holder, setSwordModel, get swordReady() { return swordReady; },
    /** Posição da ponta da espada (para o lançamento). */
    swordTip(out) { return swordReady && holder.visible ? ponta(out, 1) : null; },
    /** ctx: {camera, boss:{x,y,z,yaw}, hand:Vector3|null, armDir:Vector3|null, low, moonGround, oldMoon} */
    update(es, ctx, dt) {
      time += dt; uTime.value = time; const camera = ctx.camera, low = !!ctx.low, st = es && es.st; cam.copy(camera.position); K.comeca(camera, dt, low);
      if (st && !st.done) {
        if (!st0 || st0.de !== st || st.t < st0.t) { st0 = { de: st, estagio: 1, bate: -9, t: 0 }; trilho = []; } st0.t = st.t; const B = ctx.boss, gy = ctx.moonGround ?? B.y;
        // lua: aparece já no 1º quadro, composta atrás/acima do bispo pelo lado da espada
        right.set(-Math.cos(B.yaw), 0, Math.sin(B.yaw)); tmp.set(camera.matrixWorld.elements[0], 0, camera.matrixWorld.elements[2]); const sideSign = right.dot(tmp) >= 0 ? 1 : -1; // lado da mão direita do bispo, visto da câmera
        const mp = moonPlacement(cam, B, { side: sideSign, ground: gy }); tmp.set(mp.x, mp.y, mp.z);
        if (!moonSet) { moonPos.copy(tmp); moonSet = true; } else moonPos.lerp(tmp, Math.min(1, dt * (st.t < 1.1 ? 3 : .8)));
        moon.visible = st.moon > .001; moon.position.copy(moonPos); moon.lookAt(cam); moon.scale.setScalar(mp.r * 2.6); moonU.show.value = Math.min(1, st.t / .35) * st.moon; moonU.side.value = sideSign;
        // espada real na mão direita, ao longo do antebraço
        if (swordReady && ctx.hand && ctx.armDir) { holder.position.copy(ctx.hand); Y.copy(ctx.armDir).normalize(); X.set(-Math.cos(B.yaw), 0, Math.sin(B.yaw)); X.addScaledVector(Y, -X.dot(Y)); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); holder.quaternion.setFromRotationMatrix(M);
          const show = st.phase === 'charge' ? Math.min(1, st.pt / .3) : st.phase === 'release' || st.phase === 'impact' ? 1 : st.moon; holder.visible = show > .01; for (const m of swordMats) { m.opacity = show; m.emissiveIntensity = .2 + 1.6 * st.aura; m.depthWrite = show > .95; } } else holder.visible = false;
        const A = st.aura * (st.phase === 'abort' ? st.moon : 1), L = sm(st.level); if (st.phase === 'charge' || (st.phase === 'release' && A > .02)) carga(B, L, st.phase === 'charge' ? Math.min(1, st.pt / .35) : A, low, st.stage);
        if (st.slash) voo(st.slash, low, gy); if (st.impact && st.phase === 'impact') impacto(st.impact, low, gy);
        if (ctx.oldMoon) ctx.oldMoon.visible = false;
      } else { moon.visible = false; holder.visible = false; moonSet = false; }
      K.termina();
    },
    clear(oldMoon) { K.clear(); st0 = null; trilho = []; moon.visible = false; holder.visible = false; moonSet = false; if (oldMoon) oldMoon.visible = true; },
    dispose() { K.dispose(); scene.remove(root); moonG.dispose(); moonM.dispose(); for (const m of swordMats) m.dispose(); }
  };
}
