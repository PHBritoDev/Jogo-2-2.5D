/**
 * MOD 377 — BATALHA EM ONDAS do Campo da Última Guerra (lógica pura, determinística, sem Three.js; o desenho fica em
 * loading-battle3d.js). Substitui a coreografia em que os NPCs esperavam parados e um golpe limpava o campo.
 *
 *  • Tetos SIMULTÂNEOS de NPCs vivos por chefe (WAVE_CAPS): Bispo 1 = 10, Bispo 2 = 13, Bispo 3 = 15, Bispo 4 = 17,
 *    Ganância = 20. Cada morte libera o slot e um reforço entra JÁ (escalonado em ~0,1–0,4 s, por pontos de entrada
 *    diferentes da borda), sem nunca passar do teto. Pool fixo (teto + margem para quem ainda se desfaz): nada é criado
 *    durante a luta.
 *  • NPCs com estados explícitos — approach, circle, attack, combo, defend, evade, chase, airborne, recover, defeated —
 *    fichas de ataque (no máximo 3–4 atacam juntos, com recargas aleatórias: ninguém sincroniza no mesmo quadro),
 *    investida com dash, defesa (guarda), esquiva lateral com i-frames, salto (duplo para os líderes), perseguição
 *    quando o chefe se afasta, recuo/tranco ao apanhar.
 *  • Chefes com estados próprios e estilo distinto (STYLES): combos de vários golpes nos instantes reais dos clipes,
 *    dash ofensivo e evasivo, contra-ataque após aparar, saltos com troca de golpes no ar e aterrissagem com peso.
 *    O chefe escolhe um alvo REAL e vira para ele; sem alvo no alcance, a corrente é interrompida (nunca golpeia o vazio).
 *  • Vida: NPC 100; golpe básico 26–40 (nenhum NPC cai com um golpe básico), finalizador mais forte, guarda reduz.
 *    Especiais (ultimates) ficam fora desta lógica: são os VFX/roteiros originais de cada chefe (loading-battle3d.js).
 */
/* Mod 438 (C6): o criador pediu MENOS NPCs por chefe e uma luta de verdade — 5–8 de cada vez, cada um reage, cai, levanta e
   devolve o golpe; o chefe não fica parado batendo (medido: parado 60–89 % do tempo, 0 saltos): agora fecha a distância com
   dash que já entra no golpe, emenda a corrente trocando de alvo com dash, salta sobre quem está longe e se reposiciona. */
export const WAVE_CAPS = Object.freeze({ bispo1: 3, bispo2: 3, bispo3: 4, bispo4: 4, ganancia: 5 });
export const NPC_STATES = Object.freeze(['approach', 'circle', 'attack', 'combo', 'defend', 'evade', 'chase', 'airborne', 'recover', 'down', 'arise', 'defeated']);
export const BOSS_STATES = Object.freeze(['approach', 'circle', 'attack', 'combo', 'defend', 'evade', 'chase', 'airborne', 'recover']);
export const NPC_HP = 100;
const H = (t, dmg, reach, arc = 1.7, knock = 1.6, extra = {}) => ({ t, dmg, reach, arc, knock, ...extra });
/** Golpes: clipe, início no clipe (s), duração útil (s), golpes em s desde o início do golpe (instantes medidos no QA). */
export const STYLES = Object.freeze({
  // VHAZRAEL — superioridade: giro amplo do machado, combo pesado, poucos saltos, contra-ataque frio
  bispo1: { name: 'VHAZRAEL', slash: 'vhazrael', run: 3.6, dash: 14, dashCd: 2.2, evadeAt: 3, counter: .45, guard: .55, air: .34, airH: 2.4, tokens: 3,
    moves: { giro: { clip: 'Axe_Spin_Attack', from: .35, dur: 1.45, hits: [H(.65, 30, 2.5, 6.3, 2.2), H(1.1, 34, 2.5, 6.3, 2.4)] },
             combo3: { clip: 'Triple_Combo_Attack', from: .6, dur: 2.95, hits: [H(.5, 28, 2.3), H(1.65, 30, 2.3), H(2.7, 46, 2.5, 1.9, 3.2, { fin: true })] } },
    chains: [['combo3'], ['giro', 'combo3'], ['giro']] },
  // VORGAZHEK — pesado e paciente: lâminas duplas, contra-ataca muito, quase não salta, dash curto
  bispo2: { name: 'VORGAZHEK', slash: 'vorgazhek', run: 3.2, dash: 12, dashCd: 2.8, evadeAt: 3, counter: .6, guard: .7, air: .26, airH: 1.8, tokens: 3,
    moves: { lam3: { clip: 'Triple_Combo_Attack', from: .4, dur: 3.1, hits: [H(.7, 30, 2.4), H(1.85, 30, 2.4), H(2.9, 44, 2.6, 2, 3, { fin: true })] },
             giro2: { clip: 'Double_Blade_Spin', from: 1.0, dur: 2.8, hits: [H(.3, 28, 2.6, 6.3, 2), H(1.4, 28, 2.6, 6.3, 2), H(2.6, 40, 2.8, 6.3, 2.8, { fin: true })] },
             estocada: { clip: 'Attack', from: .5, dur: 1.1, hits: [H(.7, 38, 3.0, 1.0, 3.2)] } },
    chains: [['lam3'], ['estocada', 'giro2'], ['giro2']] },
  // ZAR'KHAEL — circular e evasivo: gira em volta da horda, salta alto, troca golpes no ar
  bispo3: { name: "ZAR'KHAEL", slash: 'zarkhael', run: 4.0, dash: 15, dashCd: 2.0, evadeAt: 3, counter: .35, guard: .35, air: .5, airH: 3.2, tokens: 4,
    moves: { foice: { clip: 'Weapon_Combo', from: .35, dur: 2.75, hits: [H(.8, 28, 2.6, 2.2), H(1.6, 28, 2.6, 2.2), H(2.65, 40, 2.8, 2.4, 2.8, { fin: true })] },
             roda: { clip: 'Axe_Spin_Attack', from: .3, dur: 1.4, hits: [H(.7, 30, 2.7, 6.3, 2.3), H(1.15, 30, 2.7, 6.3, 2.3)] } },
    chains: [['foice'], ['roda', 'foice'], ['roda']] },
  // VÉRAXION — sentenças: quase imóvel, desliza (dash) e as espadas telecinéticas golpeiam à distância
  bispo4: { name: 'VÉRAXION', slash: 'veraxionA', slash2: 'veraxionB', run: 2.4, dash: 16, dashCd: 2.2, evadeAt: 3, counter: .4, guard: .3, air: .3, airH: 2, tokens: 4, ranged: true,
    moves: { sentenca: { clip: 'Double_Combo_Attack', from: .45, dur: 1.6, hits: [H(.55, 30, 4.6, .9, 1.8, { remote: true }), H(1.25, 32, 4.6, .9, 1.8, { remote: true })] },
             rosario: { clip: 'Weapon_Combo', from: .65, dur: 2.6, hits: [H(.5, 26, 3.4, 6.3, 1.6, { remote: true }), H(1.3, 26, 3.4, 6.3, 1.6, { remote: true }), H(2.35, 42, 3.6, 6.3, 2.6, { remote: true, fin: true })] } },
    chains: [['sentenca'], ['rosario'], ['sentenca', 'rosario']] },
  // GANÂNCIA — agressiva: dash constante, combos longos, salta muito e cai com peso
  ganancia: { name: 'GANÂNCIA', slash: 'greedBlood', slash2: 'greedCosmic', run: 4.2, dash: 16, dashCd: 1.6, evadeAt: 4, counter: .5, guard: .4, air: .5, airH: 3.0, tokens: 4,
    moves: { tri: { clip: 'Triple_Combo_Attack', from: .5, dur: 2.9, hits: [H(.6, 30, 2.6), H(1.75, 30, 2.6), H(2.8, 46, 2.8, 2, 3.2, { fin: true })] },
             foices: { clip: 'Weapon_Combo', from: .45, dur: 2.65, hits: [H(.7, 28, 2.7, 2.2), H(1.5, 28, 2.7, 2.2), H(2.55, 42, 2.9, 2.4, 2.8, { fin: true })] },
             duplo: { clip: 'Double_Combo_Attack', from: .3, dur: 1.5, hits: [H(.7, 32, 2.5), H(1.4, 36, 2.5, 1.8, 2.4)] } },
    chains: [['tri'], ['duplo', 'foices'], ['foices', 'duplo'], ['duplo']] }
});

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ang = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createWaveFight({ boss = 'ganancia', cap = WAVE_CAPS[boss], seed = 377, arena = { x: 0, z: 0, r: 9 }, reinforce = true } = {}) {
  const S = STYLES[boss], R = rng(seed), A = arena, POOL = cap + 5;
  const B = { id: boss, x: A.x, z: A.z, y: 0, vy: 0, yaw: 0, st: 'circle', t: 0, move: null, mt: 0, chain: [], ci: 0, hitsDone: 0, target: -1, dashCd: 1, lastChain: -1, hp: 1000, cdAir: 2.2, air: null, flinch: 0, counterOf: -1, counters: 0, combosDone: 0, lastMove: null };
  const N = Array.from({ length: POOL }, (_, i) => ({ i, on: false, st: 'defeated', t: 0, x: 0, z: 0, y: 0, vy: 0, yaw: 0, hp: NPC_HP, ring: 3, a: 0, cd: 0, token: false, leader: false, kb: [0, 0], ev: null, jumps: 0, hitsTaken: 0, lastDmg: 0, guard: 0, iframe: 0, agi: .3, dis: 0, gen: 0 }));
  const F = { t: 0, cap, alive: 0, maxAlive: 0, spawned: 0, defeated: 0, pending: [], entry: 0, reinforce, events: [], stats: { npcStates: {}, bossMoves: {}, bossStates: {}, hits: 0, blocked: 0, evaded: 0, parries: 0, counters: 0, aborts: 0, whiffs: 0, oneHitKills: 0, airExchanges: 0, dashes: 0, npcHits: 0, overCap: 0, jumps: 0 } };
  const ev = (type, o = {}) => F.events.push({ type, t: +F.t.toFixed(3), ...o });
  const setN = (n, st) => { if (n.st !== st) { n.st = st; n.t = 0; F.stats.npcStates[st] = (F.stats.npcStates[st] || 0) + 1; } };
  const setB = (st) => { if (B.st !== st) { B.st = st; B.t = 0; F.stats.bossStates[st] = (F.stats.bossStates[st] || 0) + 1; ev('bossState', { st }); } };
  const aliveN = () => N.filter(n => n.on && n.st !== 'defeated');
  const dist = (n) => Math.hypot(n.x - B.x, n.z - B.z);
  function spawn() {
    const n = N.find(q => !q.on); if (!n) return null; F.entry++; const a = F.entry * 2.399963 + R() * .4; // ângulo áureo: nunca o mesmo ponto de entrada
    n.on = true; n.gen++; n.hp = NPC_HP; n.x = A.x + Math.sin(a) * (A.r + 1.5); n.z = A.z + Math.cos(a) * (A.r + 1.5); n.y = 0; n.vy = 0; n.kb = [0, 0]; n.jumps = 0; n.hitsTaken = 0; n.guard = 0; n.iframe = 0; n.dis = 0; n.token = false;
    n.leader = F.spawned % 5 === 4; n.ring = 2.3 + R() * 1.5; n.a = Math.atan2(n.x - B.x, n.z - B.z) + (R() - .5) * .8; n.cd = .4 + R() * 1.6; n.agi = n.leader ? .45 : .2 + R() * .25; n.yaw = Math.atan2(B.x - n.x, B.z - n.z);
    setN(n, 'approach'); F.spawned++; ev('spawn', { n: n.i, gen: n.gen, x: +n.x.toFixed(2), z: +n.z.toFixed(2), leader: n.leader }); return n;
  }
  function fill(dt) { // reforços: o slot liberado é ocupado já, escalonado, sem passar do teto
    for (const p of F.pending) p.d -= dt; F.pending.sort((a, b) => a.d - b.d); while (F.pending.length && F.pending[0].d <= 0) { F.pending.shift(); if (F.alive < cap) { spawn(); F.alive++; } }
    if (!F.reinforce) return; let want = cap - F.alive - F.pending.length; while (want-- > 0) F.pending.push({ d: .08 + F.pending.length * .08 + R() * .05 }); // fila: um reforço a cada ~0,08 s
  }
  function damage(n, dmg, knock, from, kind) {
    if (n.iframe > 0 || n.st === 'defeated') { F.stats.evaded++; ev('evaded', { n: n.i }); return false; }
    let d = dmg; const blocked = n.st === 'defend' && n.guard > 0; if (blocked) { d *= .4; F.stats.blocked++; }
    const full = n.hp >= NPC_HP; n.hp -= d; n.hitsTaken++; n.lastDmg = d; F.stats.hits++;
    const dx = n.x - from.x, dz = n.z - from.z, L = Math.hypot(dx, dz) || 1; n.kb = [dx / L * knock * (blocked ? .45 : 1), dz / L * knock * (blocked ? .45 : 1)];
    ev('hit', { n: n.i, dmg: +d.toFixed(1), blocked, kind, x: +n.x.toFixed(2), y: +(n.y + 1.2).toFixed(2), z: +n.z.toFixed(2) });
    if (n.hp <= 0) { if (full && kind !== 'special') F.stats.oneHitKills++; setN(n, 'defeated'); n.dis = 0; n.token = false; F.defeated++; F.alive--; ev('defeat', { n: n.i, gen: n.gen }); return true; }
    if (blocked) n.guardHit = true; // aparou: devolve o golpe quando a guarda baixa
    else if (kind === 'fin' || kind === 'land' || knock >= 2.7) { setN(n, 'down'); n.token = false; ev('knockdown', { n: n.i }); } // golpe pesado: cai e levanta
    else { setN(n, 'recover'); n.token = false; } return true;
  }
  /** Especial/finalizador roteirizado (ultimate original do chefe): derruba quem estiver no raio. */
  function special(x, z, r) { for (const n of aliveN()) if (Math.hypot(n.x - x, n.z - z) < r) { n.iframe = 0; n.st = n.st === 'defend' ? 'recover' : n.st; damage(n, 999, 3.2, { x, z }, 'special'); } }
  /* ---------- chefe ---------- */
  function pickTarget() { let best = -1, bs = -1e9; for (const n of aliveN()) { if (n.st === 'approach' && dist(n) > A.r) continue; const d = dist(n), w = -d + (n.st === 'attack' || n.st === 'combo' ? 2 : 0) + (n.leader ? .6 : 0) + R() * .8 - (n.y > .3 ? 1.5 : 0); if (w > bs) { bs = w; best = n.i; } } return best; }
  function startChain(counter = false) {
    let ci; do ci = Math.floor(R() * S.chains.length); while (S.chains.length > 1 && ci === B.lastChain && R() < .85); B.lastChain = ci; B.chain = S.chains[ci]; B.ci = 0; startMove(B.chain[0]); if (counter) { F.stats.counters++; ev('counter', { target: B.target }); } }
  function startMove(id) { B.move = { id, ...S.moves[id] }; B.mt = 0; B.hitsDone = 0; setB(B.ci > 0 ? 'combo' : 'attack'); F.stats.bossMoves[id] = (F.stats.bossMoves[id] || 0) + 1; B.lastMove = id; ev('bossMove', { id, clip: B.move.clip, from: B.move.from, target: B.target }); }
  function bossHit(h) {
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw); let n0 = 0;
    for (const n of aliveN()) { const dx = n.x - B.x, dz = n.z - B.z, d = Math.hypot(dx, dz); if (d > h.reach + .35) continue; if (Math.abs(n.y - B.y) > (B.air ? 2.2 : 1.4)) continue;
      if (h.arc < 6) { const c = (dx * fx + dz * fz) / Math.max(.01, d); if (c < Math.cos(h.arc / 2)) continue; } n0++; damage(n, h.dmg, h.knock, B, h.fin ? 'fin' : 'basic'); }
    ev('bossSwing', { move: B.move ? B.move.id : 'salto', hit: B.hitsDone, n: n0, remote: !!h.remote, reach: h.reach, arc: h.arc });
    if (!n0) F.stats.whiffs++; return n0;
  }
  const reachOf = () => S.moves[S.chains[0][0]].hits[0].reach * .85;
  /** Reposição: dash para o lado/para trás, saindo do meio da roda, e volta no ataque (a corrente seguinte já começa no dash). */
  function reposition() {
    let bx = 0, bz = 0; for (const n of aliveN()) { const d = dist(n) || 1; if (d < 5) { bx -= (n.x - B.x) / d; bz -= (n.z - B.z) / d; } }
    const side = R() < .5 ? 1 : -1, L0 = Math.hypot(bx, bz); if (L0 < .2) { bx = Math.cos(B.yaw) * side; bz = -Math.sin(B.yaw) * side; } else { const px = -bz / L0 * side * .7, pz = bx / L0 * side * .7; bx = bx / L0 + px; bz = bz / L0 + pz; }
    const L = Math.hypot(bx, bz) || 1; B.dashTo = { x: clamp(B.x + bx / L * 3.4, A.x - A.r + 1, A.x + A.r - 1), z: clamp(B.z + bz / L * 3.4, A.z - A.r + 1, A.z + A.r - 1) };
    B.dashCd = S.dashCd * .7; F.stats.dashes++; F.stats.repositions = (F.stats.repositions || 0) + 1; ev('dash', { kind: 'reposition', from: [+B.x.toFixed(2), +B.z.toFixed(2)], to: [+B.dashTo.x.toFixed(2), +B.dashTo.z.toFixed(2)] }); setB('evade');
  }
  function stepBoss(dt) {
    if (B.hold) { if (!B.air && B.st !== 'circle') { B.move = null; setB('circle'); } return; } // roteiro da ultimate: o chefe sai da IA
    B.t += dt; B.dashCd -= dt; B.cdAir -= dt; if (B.flinch > 0) B.flinch -= dt;
    const tgt = B.target >= 0 && N[B.target].on && N[B.target].st !== 'defeated' ? N[B.target] : null;
    // salto / troca no ar
    if (B.air) { const q = B.air; q.t += dt; B.vy -= 14 * dt; B.y = Math.max(0, B.y + B.vy * dt); B.x += q.vx * dt; B.z += q.vz * dt;
      if (!q.hit && B.vy < 1.2) { q.hit = true; const h = { dmg: 32, reach: 2.6, arc: 6.3, knock: 2.6 }; const n0 = bossHit(h); if (n0) F.stats.airExchanges++; ev('airStrike', { n: n0 }); }
      if (B.y <= 0 && q.t > .2) { B.y = 0; B.vy = 0; B.air = null; ev('land', { x: +B.x.toFixed(2), z: +B.z.toFixed(2) }); for (const n of aliveN()) if (dist(n) < 2.3 && n.y < .2) damage(n, 26, 2.4, B, 'land'); setB('recover'); } return; }
    if (B.st === 'attack' || B.st === 'combo') {
      const m = B.move; B.mt += dt; if (tgt) { const want = Math.atan2(tgt.x - B.x, tgt.z - B.z); B.yaw += ang(want - B.yaw) * Math.min(1, dt * (B.mt < .35 ? 9 : 3)); const d = dist(tgt); if (d > 1.4 && !m.hits[0].remote) { const k = Math.min(d - 1.3, 3.2 * dt); B.x += Math.sin(B.yaw) * k; B.z += Math.cos(B.yaw) * k; } }
      // passo de cada golpe: o corpo entra no corte (~0,8 m nos 0,26 s antes do impacto) em vez de bater plantado no lugar
      { const h = m.hits[B.hitsDone]; if (h && !h.remote && B.mt > h.t - .26 && B.mt <= h.t) { const step = (h.fin ? 4.2 : 3.1) * dt; B.x += Math.sin(B.yaw) * step; B.z += Math.cos(B.yaw) * step; }
        // fora do passo, gira em volta da roda (pé de esgrima): troca de lado a cada corrente; VÉRAXION desliza enquanto as espadas golpeiam
        else { const side = B.lastChain % 2 ? 1 : -1, lat = side * (m.hits[0].remote ? 2.4 : 1.4) * dt; B.x += Math.cos(B.yaw) * lat; B.z -= Math.sin(B.yaw) * lat; } }
      // depois de cada golpe mira quem ainda está de pé mais perto (não insiste em quem caiu)
      if (tgt && (tgt.st === 'down' || tgt.st === 'arise' || tgt.st === 'defeated')) { const nt = pickTarget(); if (nt >= 0) B.target = nt; }
      while (B.hitsDone < m.hits.length && B.mt >= m.hits[B.hitsDone].t) { const n0 = bossHit(m.hits[B.hitsDone]); B.hitsDone++;
        if (!n0 && !aliveN().some(n => dist(n) < m.hits[Math.min(B.hitsDone, m.hits.length - 1)].reach + 1)) { F.stats.aborts++; ev('abort', { move: m.id }); B.move = null; setB('recover'); return; } } // sem ninguém no alcance: interrompe (nunca golpeia o vazio)
      if (B.mt >= m.dur) { B.combosDone++; B.ci++; const nt = pickTarget(); B.target = nt;
        if (B.ci < B.chain.length && nt >= 0 && dist(N[nt]) < (S.moves[B.chain[B.ci]].hits[0].reach + 1.6)) startMove(B.chain[B.ci]);
        else if (B.ci < B.chain.length && nt >= 0 && dist(N[nt]) < 7) { B.move = null; B.pending = B.chain[B.ci]; F.stats.dashes++; ev('dash', { kind: 'chain', target: nt }); setB('chase'); } // troca de alvo com dash e continua a corrente
        else { B.move = null; setB('recover'); } }
      return; }
    if (B.st === 'recover') { if (B.t > .22) { setB('circle'); const r = R(); // respiro curto; depois uma batida: salto, reposição com dash ou volta direto
        if (B.cdAir <= 0 && r < Math.min(.7, S.air * 2.2)) B.wantAir = true;
        else if (B.dashCd <= 0 && r < .75 && aliveN().length > 1) { reposition(); return; } } return; }
    if (B.st === 'defend') { if (B.t > .32) { if (B.counterOf >= 0 && N[B.counterOf].on && N[B.counterOf].st !== 'defeated') { B.target = B.counterOf; B.counterOf = -1; startChain(true); } else setB('circle'); } return; }
    if (B.st === 'evade') { const q = B.dashTo; const d = Math.hypot(q.x - B.x, q.z - B.z); if (d < .1 || B.t > .5) { setB('circle'); B.target = pickTarget(); if (B.target >= 0) { if (dist(N[B.target]) > reachOf() + .3) { F.stats.dashes++; ev('dash', { kind: 'attack', target: B.target }); setB('chase'); } else startChain(true); } } else { const k = Math.min(d, S.dash * dt); B.x += (q.x - B.x) / d * k; B.z += (q.z - B.z) / d * k; } return; }
    // cercado: dash evasivo para fora da roda e contra-ataque
    const near = aliveN().filter(n => dist(n) < 1.9 && n.y < .3).length;
    if (near >= S.evadeAt && B.dashCd <= 0) { let bx = 0, bz = 0; for (const n of aliveN()) { const d = dist(n) || 1; if (d < 4) { bx -= (n.x - B.x) / d; bz -= (n.z - B.z) / d; } } const L = Math.hypot(bx, bz) || 1;
      B.dashTo = { x: clamp(B.x + bx / L * 4.2, A.x - A.r + 1, A.x + A.r - 1), z: clamp(B.z + bz / L * 4.2, A.z - A.r + 1, A.z + A.r - 1) }; B.dashCd = S.dashCd; F.stats.dashes++; ev('dash', { kind: 'evade', from: [+B.x.toFixed(2), +B.z.toFixed(2)], to: [+B.dashTo.x.toFixed(2), +B.dashTo.z.toFixed(2)] }); setB('evade'); return; }
    // salto (combate aéreo): sobe sobre um alvo do anel e golpeia no ápice; NPCs próximos saltam para interceptar
    const farT = B.target >= 0 && N[B.target].on && N[B.target].st !== 'defeated' && dist(N[B.target]) > 3.2;
    if (B.cdAir <= 0 && (B.wantAir || R() < S.air * dt * (farT ? 3 : .6))) { B.wantAir = false; const t2 = pickTarget(); if (t2 >= 0) { const n = N[t2], d = Math.max(.5, dist(n)); B.cdAir = 2.6 + R() * 2.2; B.vy = Math.sqrt(2 * 14 * S.airH); const T2 = 2 * B.vy / 14; B.air = { t: 0, vx: (n.x - B.x) / d * Math.max(0, d - 1.1) / T2, vz: (n.z - B.z) / d * Math.max(0, d - 1.1) / T2, hit: false };
        B.target = t2; B.yaw = Math.atan2(n.x - B.x, n.z - B.z); setB('airborne'); ev('jump', { who: 'boss' }); let k = 0; for (const q of aliveN().sort((a, b) => dist(a) - dist(b))) { if (k >= 2) break; if (q.st === 'circle' || q.st === 'approach') { npcJump(q, true); k++; } } return; } }
    // alvo: aproxima (corre ou dash ofensivo) e ataca
    if (!tgt) { B.target = pickTarget(); if (B.target < 0) { setB('circle'); return; } }
    const t = N[B.target], d = dist(t), reach = S.moves[S.chains[0][0]].hits[0].reach * .85; B.yaw += ang(Math.atan2(t.x - B.x, t.z - B.z) - B.yaw) * Math.min(1, dt * 6);
    if (d > reach) { if ((d > 2.6 && B.dashCd <= 0) || B.st === 'chase') { const k = Math.min(d - reach * .8, S.dash * dt); B.x += Math.sin(B.yaw) * k; B.z += Math.cos(B.yaw) * k; if (B.st !== 'chase') { F.stats.dashes++; ev('dash', { kind: 'attack', target: t.i }); setB('chase'); } if (d - k < reach * 1.1) { B.dashCd = S.dashCd * .6; if (B.pending) { const p = B.pending; B.pending = null; startMove(p); } else startChain(false); } } // chega do dash já golpeando
      else { setB('approach'); const k = Math.min(d - reach * .9, S.run * dt); B.x += Math.sin(B.yaw) * k; B.z += Math.cos(B.yaw) * k; } }
    else if (B.pending) { const p = B.pending; B.pending = null; startMove(p); } else startChain(false);
  }
  /* ---------- NPCs ---------- */
  function npcJump(n, intercept) { if (n.y > .05) return; n.vy = 6.2 + (n.leader ? .6 : 0); n.jumps = 1; setN(n, 'airborne'); n.intercept = intercept; F.stats.jumps++; ev('npcJump', { n: n.i, intercept }); }
  function stepNpc(n, dt) {
    n.t += dt; n.cd -= dt; n.iframe = Math.max(0, n.iframe - dt); n.guard = Math.max(0, n.guard - dt);
    if (n.st === 'defeated') { n.dis += dt; n.x += n.kb[0] * dt; n.z += n.kb[1] * dt; n.kb[0] *= Math.max(0, 1 - dt * 3); n.kb[1] *= Math.max(0, 1 - dt * 3); n.y = Math.max(0, n.y - 6 * dt); if (n.dis > 1.15) { n.on = false; ev('free', { n: n.i }); } return; }
    const d = dist(n), toB = Math.atan2(B.x - n.x, B.z - n.z); n.yaw += ang(toB - n.yaw) * Math.min(1, dt * 7);
    // reação ao golpe que vem: guarda ou esquiva (cada um decide sozinho; nunca todos ao mesmo tempo)
    if (B.move && (B.st === 'attack' || B.st === 'combo') && B.hitsDone < B.move.hits.length && n.st !== 'recover' && n.st !== 'airborne' && n.st !== 'evade' && n.st !== 'defend') {
      const h = B.move.hits[B.hitsDone], dtHit = h.t - B.mt; if (dtHit > 0 && dtHit < .3 && d < h.reach + .6 && !n.react) { n.react = true; const r = R();
        if (r < n.agi) { setN(n, 'evade'); n.iframe = .32; const s = R() < .5 ? 1 : -1; n.ev = [Math.cos(toB) * s * 6.5, -Math.sin(toB) * s * 6.5]; n.token = false; }
        else if (r < n.agi + .32) { setN(n, 'defend'); n.guard = .5; } } }
    if (!(B.move && B.hitsDone < (B.move.hits || []).length)) n.react = false;
    switch (n.st) {
      case 'approach': case 'chase': { const tx = B.x + Math.sin(n.a) * n.ring, tz = B.z + Math.cos(n.a) * n.ring, dx = tx - n.x, dz = tz - n.z, L = Math.hypot(dx, dz); const sp = n.st === 'chase' ? 4.2 : 3.3;
        if (L < .4) setN(n, 'circle'); else { n.x += dx / L * Math.min(L, sp * dt); n.z += dz / L * Math.min(L, sp * dt); } break; }
      case 'circle': { n.a += (n.i % 2 ? 1 : -1) * dt * (.35 + n.agi * .4) / Math.max(1, n.ring * .5); const tx = B.x + Math.sin(n.a) * n.ring, tz = B.z + Math.cos(n.a) * n.ring, dx = tx - n.x, dz = tz - n.z, L = Math.hypot(dx, dz);
        if (L > 2.2) { setN(n, 'chase'); break; } if (L > .05) { n.x += dx / L * Math.min(L, 1.6 * dt); n.z += dz / L * Math.min(L, 1.6 * dt); }
        const busy = aliveN().filter(q => q.token).length; if (n.cd <= 0 && busy < S.tokens && B.st !== 'airborne' && !B.air) { n.token = true; setN(n, n.leader ? 'combo' : 'attack'); n.hitN = 0; n.lunge = d > 2.4; if (n.lunge) ev('npcDash', { n: n.i }); }
        else if (n.cd <= 0 && R() < dt * .25) npcJump(n, false); break; }
      case 'attack': case 'combo': { const want = 1.25; if (d > want) { const sp = n.lunge ? 6.5 : 2.4, k = Math.min(d - want, sp * dt); n.x += Math.sin(toB) * k; n.z += Math.cos(toB) * k; }
        const hitAt = .55 + n.hitN * .5; if (n.t >= hitAt && n.hitN < (n.st === 'combo' ? 2 : 1)) { n.hitN++; F.stats.npcHits++; ev('npcSwing', { n: n.i, k: n.hitN });
          if (d < 1.9) { // o chefe apara (e contra-ataca) ou absorve com um tranco
            if ((B.st === 'circle' || B.st === 'approach' || B.st === 'recover') && R() < S.guard) { F.stats.parries++; ev('parry', { n: n.i }); setB('defend'); if (R() < S.counter) B.counterOf = n.i; n.kb = [-Math.sin(toB) * 1.8, -Math.cos(toB) * 1.8]; setN(n, 'recover'); n.token = false; break; }
            B.hp = Math.max(300, B.hp - 8); B.flinch = .2; ev('bossHurt', { n: n.i }); } }
        if (n.t > (n.st === 'combo' ? 1.65 : 1.05)) { n.token = false; n.cd = .9 + R() * 2.2; setN(n, 'circle'); } break; }
      case 'defend': if (n.t > .55) { const busy = aliveN().filter(q => q.token).length; // aparou um golpe: contra-ataca com investida
          if (n.guardHit && busy < S.tokens && !B.air) { n.guardHit = false; n.token = true; setN(n, 'attack'); n.hitN = 0; n.lunge = true; F.stats.npcCounters = (F.stats.npcCounters || 0) + 1; ev('npcCounter', { n: n.i }); ev('npcDash', { n: n.i }); }
          else { n.guardHit = false; setN(n, 'circle'); } } break;
      case 'down': n.x += n.kb[0] * dt; n.z += n.kb[1] * dt; n.kb[0] *= Math.max(0, 1 - dt * 3); n.kb[1] *= Math.max(0, 1 - dt * 3); if (n.y > 0) { n.vy -= 14 * dt; n.y = Math.max(0, n.y + n.vy * dt); }
        if (n.t > .95 && n.y <= 0) { setN(n, 'arise'); ev('arise', { n: n.i }); } break;
      case 'arise': n.iframe = Math.max(n.iframe, .1); if (n.t > 1.05) { setN(n, 'circle'); n.a = Math.atan2(n.x - B.x, n.z - B.z); n.cd = .3 + R() * .6; } break;
      case 'evade': n.x += n.ev[0] * dt; n.z += n.ev[1] * dt; n.ev[0] *= Math.max(0, 1 - dt * 5); n.ev[1] *= Math.max(0, 1 - dt * 5); if (n.t > .55) { setN(n, 'circle'); n.a = Math.atan2(n.x - B.x, n.z - B.z); } break;
      case 'airborne': { n.vy -= 14 * dt; n.y += n.vy * dt; if (n.intercept) { const k = Math.min(d - 1.1, 3.6 * dt); if (k > 0) { n.x += Math.sin(toB) * k; n.z += Math.cos(toB) * k; } }
        if (n.leader && n.jumps === 1 && n.vy < 0 && n.y > 1) { n.vy = 5.2; n.jumps = 2; ev('npcDoubleJump', { n: n.i }); } // salto duplo dos líderes
        if (n.intercept && !n.airHit && B.air && Math.abs(n.y - B.y) < 1 && d < 1.8) { n.airHit = true; F.stats.airExchanges++; ev('airClash', { n: n.i }); B.hp = Math.max(300, B.hp - 6); }
        if (n.y <= 0) { n.y = 0; n.vy = 0; n.airHit = false; setN(n, 'recover'); n.cd = .6 + R(); } break; }
      case 'recover': n.x += n.kb[0] * dt; n.z += n.kb[1] * dt; n.kb[0] *= Math.max(0, 1 - dt * 4); n.kb[1] *= Math.max(0, 1 - dt * 4); if (n.y > 0) { n.vy -= 14 * dt; n.y = Math.max(0, n.y + n.vy * dt); } if (n.t > .5 && n.y <= 0) { setN(n, 'circle'); n.a = Math.atan2(n.x - B.x, n.z - B.z); } break;
    }
  }
  function separate() { const L = aliveN(); for (let i = 0; i < L.length; i++) { const a = L[i]; const db = dist(a); if (db < .85 && a.y < .5 && !B.air) { const k = (.85 - db) / Math.max(.01, db); a.x += (a.x - B.x) * k; a.z += (a.z - B.z) * k; }
      for (let j = i + 1; j < L.length; j++) { const b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < .62 && d > 1e-4) { const k = (.62 - d) / d * .5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } }
      const ex = a.x - A.x, ez = a.z - A.z, er = Math.hypot(ex, ez); if (a.st !== 'approach' && er > A.r) { a.x = A.x + ex / er * A.r; a.z = A.z + ez / er * A.r; } }
    const bx = B.x - A.x, bz = B.z - A.z, br = Math.hypot(bx, bz); if (br > A.r - 1) { B.x = A.x + bx / br * (A.r - 1); B.z = A.z + bz / br * (A.r - 1); } }
  return {
    B, N, F, S, cap,
    /** Avança dt (s) e devolve os eventos do passo. */
    step(dt) { F.events = []; F.t += dt; fill(dt); stepBoss(dt); for (const n of N) if (n.on) stepNpc(n, dt); separate();
      F.alive = aliveN().length; if (F.alive > cap) F.stats.overCap++; F.maxAlive = Math.max(F.maxAlive, F.alive); return F.events; },
    /** Para de repor (fim narrativo do segmento). */
    stopReinforcements() { F.reinforce = false; F.pending.length = 0; },
    special,
    /** Entrega o chefe ao roteiro (ultimate) e devolve. */
    hold(v = true) { B.hold = !!v; },
    /** Todos os NPCs no chão saltam contra o chefe (interceptação aérea). */
    jumpAll() { for (const n of aliveN()) if (n.y <= .05 && n.st !== 'recover') npcJump(n, true); },
    stats() { return { t: +F.t.toFixed(2), cap, alive: F.alive, maxAlive: F.maxAlive, spawned: F.spawned, defeated: F.defeated, pool: POOL, bossState: B.st, bossMove: B.move && B.move.id, ...F.stats }; }
  };
}
