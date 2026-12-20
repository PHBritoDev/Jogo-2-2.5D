/**
 * MOD 256 — VORGAZHEK (Bispo 2), Habilidade 1: VÓRTICES DO PACTO ESCARLATE.
 *
 * Lógica pura (createTornadoRitual, testável em node) + VFX (createTornadoVFX) dirigidos pelo MESMO relógio.
 * Estados: windup → onda 1 (selos → formação 1,3 s → plenitude 1,3 s → dissipação) → pausa → onda 2 → fim.
 * Cada onda: 5 selos/tornados recalculados em volta da posição ATUAL do jogador (só entre ondas); um deles pressiona
 * perto (força a reagir), os outros cercam em arco deixando saída. Dano assim que a formação começa, nunca no pré-aviso;
 * sucção progressiva em até 9,5 m prioriza a fonte mais forte (não acumula 5 forças), dash reduz a pressão;
 * hitbox acompanha o corpo visível, tique com recarga por alvo (sem acumular por sobreposição),
 * i-frames do dash respeitados. Duas ondas por ativação, nunca infinitas.
 *
 * Arte: o selo é a PRÓPRIA arte enviada pelo criador (vorgazhek-selo-ritual.png), revelada do centro para fora e girando
 * devagar; o vórtice em si foi refeito na Mod 459 (ver createTornadoVFX).
 */
import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
export const VORGAZHEK_TORNADO_BUILD = '259-suction-range-9p5';
export const TORNADO = { windup: .6, form: 1.3, hold: 1.3, dissolve: .8, gap: .5, waves: 2, min: 5, max: 5, R: 1.55, H: 7.2, ring: [3, 5.6], near: [1, 1.8], activeAt: 0, tick: .6, dmg: 10, pullRange: 9.5, pullSpeed: 6.1, dashResistance: .17 };
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/** Ritual puro: opts { rand, ground(x,z), blocked(x,z), dmg, R } */
export function createTornadoRitual(opts = {}) {
  const T = { ...TORNADO, ...(opts.T || {}) }, rand = opts.rand || Math.random, ground = opts.ground || (() => 0), blocked = opts.blocked || (() => false), R = opts.R || T.R, dmg = opts.dmg || T.dmg;
  const st = { phase: 'idle', t: 0, wave: 0, tornados: [], lastHit: -9, clock: 0, done: false, aborted: false };
  function layout(px, pz) { // 5 posições em volta do jogador, com pressão perto e saídas abertas
    const n = T.min + Math.floor(rand() * (T.max - T.min + 1)), out = [], a0 = rand() * Math.PI * 2, gap = Math.PI * (.55 + .25 * rand());
    const tryPut = (x, z) => { if (blocked(x, z)) return false; for (const o of out) if (Math.hypot(o.x - x, o.z - z) < R * 1.8) return false; out.push({ x, z }); return true; };
    for (let k = 0; k < 10; k++) { const a = a0 + rand() * 6.283, d = T.near[0] + rand() * (T.near[1] - T.near[0]); if (tryPut(px + Math.cos(a) * d, pz + Math.sin(a) * d)) break; } // um pressiona perto
    const span = Math.PI * 2 - gap, ring = n - out.length; // os outros cercam em arco, deixando uma saída (gap)
    for (let s = 0; s < ring; s++) for (let k = 0; k < 6; k++) { const a = a0 + gap / 2 + span * (s + .5) / ring + (rand() - .5) * .3, d = T.ring[0] + rand() * (T.ring[1] - T.ring[0]); if (tryPut(px + Math.cos(a) * d, pz + Math.sin(a) * d)) break; }
    for (let k = 0; out.length < T.min && k < 40; k++) { const a = rand() * 6.283, d = T.ring[0] + rand() * (T.ring[1] - T.ring[0]); tryPut(px + Math.cos(a) * d, pz + Math.sin(a) * d); }
    for (let k = 0; out.length < T.min; k++) { const a = a0 + k * 2.1; out.push({ x: px + Math.cos(a) * T.ring[1], z: pz + Math.sin(a) * T.ring[1] }); } // terreno muito bloqueado: nunca menos de 3
    return out.slice(0, T.max).map((p, i) => ({ ...p, y: ground(p.x, p.z), i, seed: rand(), t: 0, grow: 0, dis: 0, seal: 0, active: false, state: 'seal', delay: i * .06 }));
  }
  function radiusOf(o) { return R * .78 * (.35 + .65 * sm(o.grow)) * (1 - .6 * o.dis); }
  const api = {
    T, R, st, radiusOf,
    /** Sucção (m/s): escolhe o tornado mais forte, sem somar cinco forças.
     * O dash vence a pressão; o motor aplica deslocamento com colisões. */
    pullAt(x, z, dashing = false) {
      if (st.done || st.aborted || st.phase !== 'wave') return null;
      let strongest = 0, pullX = 0, pullZ = 0;
      for (const o of st.tornados) {
        if (!o.active || (o.state !== 'form' && o.state !== 'hold' && o.state !== 'dissolve')) continue;
        const dx = o.x - x, dz = o.z - z, dist = Math.hypot(dx, dz);
        const maturity = sm(o.grow), fade = 1 - sm(o.dis);
        const reach = T.pullRange * (.78 + .22 * maturity) * fade;
        if (dist < .08 || dist >= reach || reach < .1) continue;
        const attenuation = Math.pow(1 - dist / reach, .65);
        const speed = T.pullSpeed * (.42 + .58 * maturity) * attenuation * fade;
        if (speed <= strongest) continue;
        strongest = speed;
        // Componente tangencial discreta: rotação sem anular a fuga.
        const swirl = .13 * maturity;
        pullX = (dx - dz * swirl) / dist * speed;
        pullZ = (dz + dx * swirl) / dist * speed;
      }
      if (!strongest) return null;
      const factor = dashing ? T.dashResistance : 1;
      return { x: pullX * factor, z: pullZ * factor, strength: strongest * factor };
    },
    get done() { return st.done; },
    start(p) { st.phase = 'windup'; st.t = 0; st.wave = 0; st.done = false; st.aborted = false; st.tornados = []; st.anchor = { x: p.x, z: p.z }; return api; },
    /** Encerramento sistêmico (morte, saída, troca de dimensão): tudo se desfaz rápido, sem dano e sem nova onda. */
    abort() { if (st.done || st.aborted) return; st.aborted = true; for (const o of st.tornados) if (o.state !== 'gone') { o.state = 'dissolve'; o.fast = true; } if (!st.tornados.length) st.done = true; st.phase = 'end'; },
    /** Um passo. player {x,z,iframes,radius}. Devolve eventos: {type:'hit',dmg} | 'wave' | 'active' | 'end'. */
    step(dt, player) {
      const ev = []; if (st.done) return ev; st.t += dt; st.clock += dt;
      if (st.phase === 'windup' && st.t >= T.windup) { st.phase = 'wave'; st.t = 0; st.wave = 1; st.tornados = layout(player.x, player.z); ev.push({ type: 'wave', n: st.wave, count: st.tornados.length }); }
      else if (st.phase === 'gap' && st.t >= T.gap) { st.phase = 'wave'; st.t = 0; st.wave++; st.tornados = layout(player.x, player.z); ev.push({ type: 'wave', n: st.wave, count: st.tornados.length }); }
      for (const o of st.tornados) {
        o.t += dt; const k = o.t - o.delay; if (k < 0) continue;
        if (o.state === 'seal') { o.seal = Math.min(1, k / .55); o.grow = 0; if (o.seal >= 1 && !st.aborted) { o.state = 'form'; o.ft = 0; o.active = true; ev.push({ type: 'active', i: o.i }); } } // o selo se completa antes do vórtice
        else if (o.state === 'form') { o.ft += dt; o.grow = Math.min(1, o.ft / T.form); if (o.ft >= T.form) { o.state = 'hold'; o.ht = 0; } }
        else if (o.state === 'hold') { o.ht += dt; o.grow = 1; if (o.ht >= T.hold) { o.state = 'dissolve'; o.dt = 0; } }
        else if (o.state === 'dissolve') { o.dt = (o.dt || 0) + dt; o.dis = Math.min(1, o.dt / (o.fast ? .4 : T.dissolve)); if (o.dis > .4 || o.fast) o.active = false; o.seal = 1 - sm(o.dis); if (o.dis >= 1) o.state = 'gone'; }
      }
      // dano: hitbox = raio atual do tornado; um tique por alvo a cada T.tick (sobreposições não somam)
      if (!st.aborted && !player.iframes && st.clock - st.lastHit >= T.tick) {
        for (const o of st.tornados) { if (!o.active) continue; if (Math.hypot(player.x - o.x, player.z - o.z) < radiusOf(o) + (player.radius || .4) * .5) { st.lastHit = st.clock; ev.push({ type: 'hit', dmg, i: o.i, x: o.x, z: o.z }); break; } }
      }
      if (st.phase === 'wave' && st.tornados.length && st.tornados.every(o => o.state === 'gone')) { // a próxima onda só depois que TODOS sumiram
        if (st.wave >= T.waves) { st.phase = 'end'; st.done = true; st.tornados = []; ev.push({ type: 'end' }); } else { st.phase = 'gap'; st.t = 0; st.tornados = []; }
      }
      if (st.aborted && (!st.tornados.length || st.tornados.every(o => o.state === 'gone'))) { st.done = true; st.tornados = []; ev.push({ type: 'end', aborted: true }); }
      return ev;
    }
  };
  return api;
}

/* ---------------- VFX (Mod 459) ---------------- */
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const SEAL_V = `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SEAL_F = `${NOISE} uniform sampler2D map; uniform float reveal, alpha, pulse, rot, time; varying vec2 vU;
void main(){ vec2 c=vU-.5; float r=length(c)*2., a=atan(c.y,c.x); if(r>1.) discard;
 float edge=reveal*1.08+.06*(n2(vec2(a*6.,time*2.))-.5); if(r>edge) discard; // traçado nasce do centro para fora
 float cs=cos(rot), sn=sin(rot); vec2 q=vec2(c.x*cs-c.y*sn, c.x*sn+c.y*cs)+.5; vec4 t=texture2D(map,q);
 vec3 col=t.rgb; float red=step(col.g*1.6+.05,col.r); col=mix(col,col*vec3(1.6,.6,.7)+vec3(.25,0.,.02),red*pulse);
 col+=vec3(.6,0.,.05)*smoothstep(edge-.06,edge,r)*step(reveal,.99); float a2=t.a*alpha; if(a2<.03) discard; gl_FragColor=vec4(col,a2); }`;

/**
 * VFX: { T (three), scene, base (URL dos assets) }. update(ritual, dt, qualidade, inclinação, câmera) a cada quadro.
 * O selo é a arte enviada pelo criador. O vórtice são duas paredes de fogo carmim rasgadas, girando em velocidades
 * diferentes, com cometas presos à correnteza, luz do chão puxada para dentro (mostra a sucção) e chão rachado embaixo.
 */
export function createTornadoVFX(T, scene, { base = './' } = {}) {
  const root = new T.Group(); root.name = 'VorgazhekTornados'; scene.add(root); const uTime = { value: 0 }, mats = [], MAX = 5, N = 16, pts = new Float32Array(N * 3);
  const K = createPoderAbissal(T, root, { feixes: 0, cortes: 0, funis: MAX * 2, trincas: MAX, claroes: MAX, pontos: 520, lascas: 22, chamas: 420, faixas: MAX * 2, segs: 16, novas: 0 }), { al } = K;
  const tex = new T.TextureLoader().load(base + 'vorgazhek-selo-ritual.png?v=mod257'); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const sealG = new T.PlaneGeometry(1, 1); sealG.rotateX(-Math.PI / 2);
  const selos = Array.from({ length: MAX }, () => { const m = new T.ShaderMaterial({ vertexShader: SEAL_V, fragmentShader: SEAL_F, uniforms: { map: { value: tex }, reveal: { value: 0 }, alpha: { value: 1 }, pulse: { value: 0 }, rot: { value: 0 }, time: uTime }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false, fog: false }); mats.push(m); const seal = new T.Mesh(sealG, m); seal.renderOrder = 2; seal.frustumCulled = false; seal.visible = false; root.add(seal); return { seal, conta: 0, estado: '' }; });
  const LARGO = 1.4, Q = new T.Quaternion(), P = new T.Vector3(), UP = new T.Vector3(0, 1, 0), liso = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; let time = 0;
  return {
    root,
    update(ritual, dt, quality = 1, slope, camera) {
      time += dt; uTime.value = time; const low = quality === 0, list = ritual ? ritual.st.tornados : []; if (camera) K.comeca(camera, dt, low);
      for (let i = 0; i < MAX; i++) { const p = selos[i], o = list[i]; if (!o || o.state === 'gone') { p.seal.visible = false; p.estado = ''; continue; }
        const R = ritual.R, H = ritual.T.H * (.92 + .16 * o.seed), forma = liso(o.grow), some = liso(o.dis), vivo = o.state === 'form' || o.state === 'hold', u = p.seal.material.uniforms;
        p.seal.visible = true; p.seal.position.set(o.x, o.y + .05, o.z); p.seal.scale.set(R * 2.9, 1, R * 2.9); if (slope) { const n = slope(o.x, o.z); P.set(n[0], n[1], n[2]).normalize(); Q.setFromUnitVectors(UP, P); p.seal.quaternion.copy(Q); }
        u.reveal.value = o.state === 'seal' ? liso(o.seal) : 1; u.alpha.value = o.state === 'dissolve' ? 1 - some : 1; u.pulse.value = o.active ? .6 + .4 * Math.sin(time * 9) : 0; u.rot.value = time * .35 + o.seed * 6.28;
        if (o.state === 'seal' || !camera) { p.estado = o.state; continue; }
        if (p.estado === 'seal') { K.estouro(o.x, o.y + .2, o.z, low ? 6 : 14, 5.5, { de: .3, ate: 1.1, vida: .55, alto: .5, chao: o.y }); K.quebra(o.x, o.y + .1, o.z, low ? 1 : 4, 4, .17); K.faiscas(o.x, o.y + .3, o.z, low ? 5 : 14, 6); }
        p.estado = o.state;
        K.funil(o.x, o.y, o.z, LARGO * R * (1 - .25 * some), H, Math.max(.03, forma), { sem: o.seed, desfaz: some });
        K.trinca(o.x, o.y, o.z, R * (1.1 + .9 * forma), R * (1.1 + .9 * forma), { giro: o.seed * 6, forca: 1 - some, calor: .55 + .45 * forma, sem: o.seed }); K.clarao(o.x, o.y + .5, o.z, 1.7 + .5 * forma, .55 * forma * (1 - some), 'carmim', o.seed, .35);
        for (let f = 0; f < (low ? 1 : 2); f++) { const s = f ? 1.15 : 1.35, cab = (time * s * .42 + o.seed * 3 + f * .5) % 1.25; /* cometas na correnteza, de baixo para cima */
          for (let j = 0; j < N; j++) { const h = Math.max(0, Math.min(1, cab - j / (N - 1) * .24)), a = o.seed * 6.283 + f * 3.1 + h * 11 + time * 1.5, r = LARGO * R * (.16 + 1.02 * Math.pow(h, 1.3)); pts[j * 3] = o.x + Math.cos(a) * r; pts[j * 3 + 1] = o.y + .1 + h * H * .94; pts[j * 3 + 2] = o.z + Math.sin(a) * r; }
          K.faixas.poe(pts, N, .15 + .1 * f, forma * (1 - some) * liso(cab * 5) * (1 - liso((cab - 1) / .25)), f ? 'vazio' : 'carmim', o.seed + f * .4, COMETA); }
        p.conta += dt * (low ? 14 : 38) * (vivo ? 1 : .3); for (; p.conta >= 1; p.conta--) { const g = al() * 6.283, r = 2.6 + 3.4 * al(); K.fagulhas.puxa(o.x + Math.cos(g) * r, o.y + .1 + .6 * al(), o.z + Math.sin(g) * r, o.x, o.y + 1.2 + 2.6 * al(), o.z, .6 + .5 * al(), .09 + .05 * al(), al() < .25 ? 'vazio' : 'carmim');
          if (al() < .3) { const y = al(), b = LARGO * R * (.2 + .95 * y * y); K.chamas.solta(o.x + Math.cos(g) * b, o.y + y * H * .9, o.z + Math.sin(g) * b, { vx: -Math.sin(g) * 5, vz: Math.cos(g) * 5, vy: 1.2, vida: .4 + .35 * al(), de: .25, ate: .7 + .5 * y, cor: 'carmim', sobe: 2.4, estica: 1.6 }); } }
      }
      if (camera) K.termina();
    },
    clear() { for (const p of selos) { p.seal.visible = false; p.estado = ''; } K.clear(); },
    dispose() { scene.remove(root); K.dispose(); sealG.dispose(); for (const m of mats) m.dispose(); tex.dispose(); }
  };
}
