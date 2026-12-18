/**
 * Eldória — vida dos moradores (Mod 318+): rotina por função, reação ao herói e animações REAIS dos GLBs Meshy.
 *
 * Inventário dos clipes (verificado nos GLBs, ver tests/npcs-vivos.test.mjs):
 *  - homem: Walking, Running, idle (_01a1b3e4…), "inspecionar" (_01a1b3e6…: curva-se e volta), Alert, Arise,
 *    Wave_One_Hand, victory, Regular_Jump, falling_down, Triple_Combo_Attack;
 *  - mulher: Walking, Running, idle (_01a1b3e4…), "inspecionar" (_01a1b3e6…), Wave_One_Hand, SideLying_Reach_Help.
 * Sem morph targets nem ossos faciais nos dois modelos: não há sorriso, piscar ou boca. A atuação é corporal
 * (postura, cabeça, olhar, gesto, ritmo) e fica separada disso na documentação; nenhuma expressão facial é fingida.
 *
 * Cérebro: máquina de estados pequena e DETERMINÍSTICA (semente por NPC), com duração mínima por estado, cooldown de
 * saudação e retomada da tarefa. Puro (sem Three) — testável em Node. O motor (driveVillager) aplica a intenção:
 * crossfade de clipes, olhar/inclinação por cima do clipe e caminhada com a velocidade do passo do próprio clipe
 * (sem deslizar).
 */
/* Mod 440: o "inspecionar" (_01a1b3e6) era um contorcionismo (cabeça jogada para trás, braços abertos, corpo dobrado) — fora.
   Os clipes da biblioteca do Meshy chegam pelos pacotes NpcClipes-* (eldoria-meshy-npcs.js) e têm prioridade; os antigos só
   servem de reserva onde não houver pacote. Ordem = preferência. */
export const NPC_CLIP_PRIORITY = Object.freeze({
  idle: [/^Idle_[379]$/, /^_01a1b3e4/i], inspect: [/^Collect_Object$/], pick: [/^Female_Stand_Pick_Fruit_Basket$/, /^Collect_Object$/],
  wave: [/^wave_one_hand$/i, /^Wave_Library$/], alert: [/^alert$/i], walk: [/^walking$/i],
  talk: [/^Stand_and_Chat$/, /^Talk_with_Hands_Open$/], talk2: [/^Talk_with_Hands_Open$/, /^Stand_and_Chat$/], listen: [/^Listening_Gesture$/],
  agree: [/^Agree_Gesture$/],
});
export const NPC_CLIP_PATTERNS = Object.freeze(Object.fromEntries(Object.entries(NPC_CLIP_PRIORITY).map(([k, L]) => [k, new RegExp(L.map(r => r.source).join('|'), 'i')])));
export const clipFor = (clips, key, prefer = null) => {
  const L = clips || [];
  if (prefer) { const p = L.find(c => c.name === prefer); if (p && (NPC_CLIP_PRIORITY[key] || []).some(r => r.test(prefer))) return p; }
  for (const re of NPC_CLIP_PRIORITY[key] || []) { const c = L.find(x => re.test(x.name)); if (c) return c; }
  return null;
};

/** Perfis: o que cada um faz, para onde olha quando "vigia", com que frequência trabalha e saúda. */
export const VILLAGER_PROFILES = Object.freeze({
  bento: { kind: 'vendor', name: 'Bento', mood: 'cansado', work: .4, stock: .15, rest: .35, watch: 0, greetR: 5, nodEvery: 5.5, greetCooldown: 50 },
  teo: { kind: 'vendor', name: 'Téo', mood: 'desconfiado', work: .3, stock: .2, rest: 0, watch: .35, greetR: 5.5, nodEvery: 4.5, greetCooldown: 45 },
  lia: { kind: 'vendor', name: 'Maren', mood: 'cordial', work: .4, stock: .3, rest: 0, watch: 0, greetR: 6, nodEvery: 3.8, greetCooldown: 40 },
  morador: { kind: 'vendor', name: 'Morador da praça', mood: 'apreensivo', work: .3, rest: 0, watch: .4, greetR: 3.6, nodEvery: 6, greetCooldown: 60 },
  moradora: { kind: 'walker', name: 'Moradora com balde', greetR: 2.6, greetCooldown: 70 },
});

export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const between = (r, a, b) => a + (b - a) * r();

/**
 * Cérebro de um morador. sense: {heroDist, heroAngle (rad, relativo à frente do NPC), heroAhead (bool, no caminho),
 * talking (diálogo aberto com ESTE NPC), atTarget (walker chegou ao ponto), danger (combate perto)}.
 * Devolve a intenção do quadro: {state, clip, once, look:{yaw,pitch}|null, lean, nod, move:boolean, target:int}.
 */
export function createVillagerBrain(profile, seed = 1, { roadYaw = 0, waypoints = 2 } = {}) {
  const P = typeof profile === 'string' ? VILLAGER_PROFILES[profile] : profile, R = rng(seed);
  const B = { state: P.kind === 'walker' ? 'walk' : 'idle', t: 0, dur: between(R, 3, 6), lastGreet: -1e9, clock: 0, target: 1, history: [], att: 0, attCool: 0, cueClip: 'idle', side: 1 };
  const go = (s, dur) => { B.history.push(s); if (B.history.length > 40) B.history.shift(); B.state = s; B.t = 0; B.dur = dur; };
  const ONCE = { work: 4.8, greet: 2.6 };
  function update(dt, sense = {}) {
    B.t += dt; B.clock += dt; const d = sense.heroDist ?? 1e9, canGreet = B.clock - B.lastGreet > P.greetCooldown;
    // reação ao herói tem prioridade, mas nunca interrompe um gesto já começado
    if (sense.danger && B.state !== 'cower') go('cower', 3);
    else if ((sense.talking || (d < P.greetR && canGreet)) && !['greet', 'attend', 'work', 'cower', 'cue'].includes(B.state)) {
      if (P.kind === 'walker' && !sense.heroAhead && !sense.talking) { /* segue o caminho: só olha */ }
      else { B.lastGreet = B.clock; go(sense.talking ? 'attend' : 'greet', sense.talking ? 3 : ONCE.greet); }
    }
    switch (B.state) {
      case 'idle': if (B.t > B.dur) { const r = R(), st = P.stock || 0;
        if (r < P.work) go('work', ONCE.work); else if (r < P.work + st) { B.side = R() < .5 ? -1 : 1; go('stock', ONCE.work + .8); } else if (r < P.work + st + P.rest) go('rest', between(R, 4, 7));
        else if (r < P.work + st + P.rest + P.watch) go('watchRoad', between(R, 3, 5)); else go('lookAround', between(R, 2.5, 4)); } break;
      case 'stock': if (B.t > B.dur) go('idle', between(R, 3, 6)); break;
      case 'cue': if (B.t > B.dur) go('attend', 2.5); break;
      case 'work': if (B.t > B.dur) go('idle', between(R, 3, 7)); break;
      case 'rest': case 'watchRoad': case 'lookAround': if (B.t > B.dur) go('idle', between(R, 2.5, 5)); break;
      case 'greet': if (B.t > B.dur) go('attend', 2); break;
      case 'attend': if (sense.talking || d < P.greetR + 2.5) B.t = Math.min(B.t, B.dur - .01); else if (B.t > B.dur) go(P.kind === 'walker' ? 'walk' : 'resume', 1.5); break;
      case 'resume': if (B.t > B.dur) go(P.kind === 'vendor' ? 'work' : 'idle', P.kind === 'vendor' ? ONCE.work : between(R, 3, 6)); break;
      case 'cower': if (B.t > B.dur && !sense.danger) go(P.kind === 'walker' ? 'walk' : 'idle', 3); break;
      // moradora: vai à fonte seca com o balde, olha dentro, volta; dá passagem ao herói
      case 'walk': if (sense.heroAhead) go('yield', 1.2); else if (sense.atTarget) go('pause', B.target === 1 ? ONCE.work : between(R, 3.5, 6)); break;
      case 'yield': if (B.t > B.dur && !sense.heroAhead) go('walk', 0); break;
      case 'pause': if (B.t > B.dur) { B.target = (B.target + 1) % waypoints; go('walk', 0); } break;
      default: break;
    }
    return intent(sense, dt);
  }
  function intent(sense, dt = 0) {
    // atenção: olha o herói quando está perto e À FRENTE (não gira o pescoço para trás), por alguns segundos; depois
    // desvia o olhar um tempo e volta (sem rastrear sem parar). Conversando, a atenção é total.
    const d = sense.heroDist ?? 1e9, a = Math.abs(sense.heroAngle || 0), near = d < (P.greetR + 3) && a < 1.75;
    if (sense.talking) { B.att = 0; B.attCool = 0; } else if (near && B.attCool <= 0) { B.att += dt; if (B.att > (d < 2 ? 9 : 5.5)) { B.att = 0; B.attCool = 3.5; } } else { B.attCool = Math.max(0, B.attCool - dt); if (!near) B.att = 0; }
    const s = B.state, look = sense.talking || (near && B.attCool <= 0) ? { yaw: sense.heroAngle || 0, pitch: 0 } : null;
    const base = { state: s, clip: 'idle', once: false, look: null, lean: 0, nod: 0, move: false, target: B.target };
    switch (s) {
      case 'work': return { ...base, clip: 'inspect', once: true };
      case 'stock': return { ...base, clip: 'pick', once: true, turn: B.side * .75 }; // vira para a caixa ao lado e colhe/arruma o estoque
      case 'cue': return { ...base, clip: B.cueClip, once: true, look };
      case 'rest': return { ...base, lean: .15, look: { yaw: 0, pitch: .05 } }; // Mod 440: apoio leve no balcão (antes curvado olhando o chão: parecia exausto)
      case 'watchRoad': return { ...base, clip: 'idle', look: look || { yaw: roadYaw, pitch: -.04 } }; // Mod 380: sem a pose de luta (Alert); nota o herói que chega
      case 'lookAround': return { ...base, look: { yaw: Math.sin(B.t * 1.1) * .55, pitch: 0 } }; // Mod 440: o "Short_Breathe" da biblioteca é alguém sem fôlego (curvado, joelhos dobrados) — fora; olha em volta só com o pescoço
      case 'greet': return { ...base, clip: 'wave', once: true, look };
      case 'attend': if (sense.talking) { const c = B.clock % 9; return { ...base, clip: c < 4.2 ? 'talk' : c < 7.4 ? 'listen' : 'agree', look }; } // conversa: fala gesticulando, escuta, concorda
      // falls through
      case 'resume': return { ...base, look, nod: P.nodEvery ? (B.t % P.nodEvery < .55 ? Math.sin(B.t % P.nodEvery / .55 * Math.PI) : 0) : 0 };
      case 'cower': return { ...base, clip: 'alert', look, lean: -.2 };
      case 'walk': return { ...base, clip: 'walk', move: true, look: look && a < 1.2 ? { yaw: look.yaw * .6, pitch: 0 } : null }; // passante nota o herói sem parar
      case 'yield': return { ...base, look };
      case 'pause': return { ...base, clip: B.target === 1 && B.t < 2.4 ? 'inspect' : 'idle', once: B.target === 1 && B.t < 2.4, look };
      default: return { ...base, look };
    }
  }
  /** Gesto pedido de fora (conversa): 'wave' | 'inspect' | 'alert'. Nunca interrompe medo nem caminhada com balde. */
  function cue(clip, dur = 2.4) { if (!clip || clip === 'none' || B.state === 'cower') return false; B.cueClip = clip; go('cue', dur); return true; }
  return { update, cue, get state() { return B.state; }, get history() { return B.history.slice(); }, profile: P };
}

/**
 * Motor: aplica a intenção ao NPC real (mixer, ossos, posição). npc: {holder, model, mixer, animations}.
 * opts.walkSpeed (m/s no timeScale 1, medido no clipe Walking), opts.waypoints [[x,z],…], opts.ground(x,z).
 * Chamado DEPOIS de mixer.update (o mixer reescreve os ossos; os acréscimos não acumulam).
 */
export const IDLE_W = .3;
export function createVillagerDriver(THREE, npc, brain, { walkSpeed = .67, waypoints = null, ground = () => 0, blocked = () => false } = {}) {
  const clips = npc.animations || [], mixer = npc.mixer, actions = {}, head = findBone(npc.model, /^head$/i), chest = findBone(npc.model, /^(upperchest|chest)$/i), neck = findBone(npc.model, /^neck$/i);
  let current = null, curKey = null, look = { yaw: 0, pitch: 0 }, lean = 0, last = null, stuck = 0, baseYaw = null, detour = 0, movedAt = 0, progTarget = -1, progBest = 1e9, progT = 0;
  const action = key => { if (actions[key] !== undefined) return actions[key]; const c = clipFor(clips, key, key === 'idle' ? npc.idleName : null); actions[key] = c && mixer ? mixer.clipAction(c) : null; return actions[key]; };
  if (mixer) mixer.stopAllAction(); // o factory deixou um clipe congelado: a vida assume
  // O idle dos GLBs Meshy balança o corpo inteiro (medido no jogo: cabeça ±9 cm, quadril ±4 cm em 15 s) — lia como
  // "respiração bizarra". O idle toca com peso IDLE_W sobre uma ÂNCORA (o mesmo clipe parado no quadro 0, pose
  // neutra): pesos somam 1 (nunca mistura com a pose de ligação/T-pose) e a amplitude cai para ~30 %.
  const idleClip = clipFor(clips, 'idle', npc.idleName), anchor = idleClip && mixer && /^_01a1b3e4/.test(idleClip.name) ? mixer.clipAction(idleClip.clone()) : null; // só o parado antigo precisa da âncora
  if (anchor) { anchor.play(); anchor.paused = true; anchor.time = 0; anchor.setEffectiveWeight(0); }
  function play(key, it) {
    const a = action(key) || action('idle'); if (!a) return;
    if (key === curKey && !it.once) return; if (key === curKey && it.once && current && current.isRunning()) return; curKey = key;
    a.reset(); a.enabled = true; a.setEffectiveWeight(key === 'idle' && anchor ? IDLE_W : 1);
    a.setLoop(it.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = true;
    a.timeScale = key === 'walk' ? walkScale : 1;
    a.play(); if (current && current !== a) current.crossFadeTo(a, .35, false); current = a;
  }
  const walkScale = .82, speed = walkSpeed * walkScale, _v = new THREE.Vector3();
  let breath = (npc.holder && npc.holder.id || 1) * 1.7; // fase própria: os moradores não respiram em uníssono
  function update(dt, sense) {
    sense.dt = dt; const it = brain.update(dt, sense); last = it;
    play(it.move && movedAt > .2 ? 'idle' : it.clip, it); // Mod 440: nunca anda no lugar — travado = parado de verdade
    if (!it.move) movedAt = 0;
    if (anchor) { let w = 0; for (const k in actions) if (actions[k]) w += actions[k].getEffectiveWeight(); anchor.setEffectiveWeight(Math.max(0, Math.min(1, 1 - w))); }
    // caminhada: anda à velocidade do passo do próprio clipe (sem deslizar), vira suave para o alvo
    if (it.move && waypoints) {
      const h = npc.holder, [tx, tz] = waypoints[it.target % waypoints.length], dx = tx - h.position.x, dz = tz - h.position.z, dist = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz); let dy = want - h.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); h.rotation.y += dy * Math.min(1, dt * 3);
      /* Mod 440 (D2): desvia em vez de empurrar. Tenta o rumo e leques de ±0,5/±1/±1,5 rad; o herói parado no caminho conta
         como obstáculo (contorna, não espera nem "anda parado"). Sem passagem: fica PARADO (clipe parado) e desiste do ponto. */
      const step = Math.min(dist, speed * dt * Math.max(.2, Math.cos(dy))), hx = sense.heroX, hz = sense.heroZ;
      const free = (x, z) => !blocked(x, z) && !(hx !== undefined && Math.hypot(x - hx, z - hz) < 1.05 && Math.hypot(x - hx, z - hz) < Math.hypot(h.position.x - hx, h.position.z - hz));
      const clearAhead = yy => hx === undefined || Math.hypot(h.position.x + Math.sin(yy) * 1.6 - hx, h.position.z + Math.cos(yy) * 1.6 - hz) > 1.25; // olha 1,2 m à frente: desvia cedo, sem esbarrar
      let movedNow = false;
      const offs = detour < 0 ? [0, -.5, .5, -1, 1, -1.5, 1.5] : [0, .5, -.5, 1, -1, 1.5, -1.5]; // mantém o lado do desvio
      for (const [off, probe] of offs.map(o => [o, true]).concat(offs.map(o => [o, false]))) {
        const yy = h.rotation.y + off, nx = h.position.x + Math.sin(yy) * step, nz = h.position.z + Math.cos(yy) * step;
        if ((!probe || clearAhead(yy)) && free(nx, nz)) { h.position.set(nx, ground(nx, nz), nz); if (off) { h.rotation.y += off * Math.min(1, dt * 5); detour = Math.sign(off); } else detour = 0; movedNow = true; break; }
      }
      if (movedNow) { stuck = 0; movedAt = 0; } else { stuck += dt; movedAt += dt; }
      if (progTarget !== it.target || dist < progBest - .15) { progTarget = it.target; progBest = dist; progT = 0; } else progT += dt; // contorna, mas sem rodear para sempre
      sense.atTarget = dist < .35 || stuck > 1.6 || progT > 2.5; // sem passagem/progresso: desiste daquele ponto e volta (nunca trava andando no lugar)
      if (sense.atTarget) { progT = 0; progBest = 1e9; }
      if (sense.atTarget) stuck = 0;
    }
    // virar o corpo: conferir o estoque ao lado (turn) ou ficar de frente para quem conversa; volta à posição de trabalho
    if (!it.move && npc.holder) { const h = npc.holder; if (baseYaw === null) baseYaw = h.rotation.y;
      /* Mod 380: quando o herói chega perto e o NPC está olhando para ele, o CORPO acompanha parte do giro (o pescoço sozinho
         parava no limite e o morador "olhava para o nada" com o herói de lado). Limitado a ±1,1 rad do posto de trabalho. */
      const off = it.look && !it.turn && (sense.heroDist ?? 1e9) < 7 ? THREE.MathUtils.clamp(Math.atan2(Math.sin(h.rotation.y + (sense.heroAngle || 0) - baseYaw), Math.cos(h.rotation.y + (sense.heroAngle || 0) - baseYaw)) * .6, -1.1, 1.1) : 0;
      const want = sense.talking ? h.rotation.y + THREE.MathUtils.clamp(sense.heroAngle || 0, -1.2, 1.2) : baseYaw + (it.turn || 0) + off;
      let dy = want - h.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); h.rotation.y += dy * Math.min(1, dt * 2.2); }
    else if (it.move) baseYaw = null;
    // olhar e postura por cima do clipe (suavizados)
    const k = Math.min(1, dt * 3), tl = it.look || { yaw: 0, pitch: 0 };
    look.yaw += (THREE.MathUtils.clamp(tl.yaw, -.85, .85) - look.yaw) * k; look.pitch += ((tl.pitch || 0) - look.pitch) * k; lean += ((it.lean || 0) - lean) * Math.min(1, dt * 2);
    if (neck) neck.rotateY(look.yaw * .35);
    if (head) { head.rotateY(look.yaw * .65); head.rotateX(look.pitch + (it.nod || 0) * .16); }
    if (chest && lean) chest.rotateX(lean * .2);
    // respiração discreta e orgânica (~14 por minuto, ±0,6°) só parado: não deforma roupa nem mexe no quadril
    breath += dt; if (chest && curKey === 'idle') chest.rotateX(Math.sin(breath * 1.45) * .011);
    return it;
  }
  return { update, brain, cue: (c, d) => brain.cue(c, d), get intent() { return last; }, get walkSpeed() { return speed; } };
}
function findBone(root, re) { let b = null; root && root.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }

/** Velocidade de caminhada pelo próprio clipe: quanto o pé de apoio corre para trás num ciclo (m/s, timeScale 1). */
export function measureWalkSpeed(THREE, npc) {
  const c = clipFor(npc.animations, 'walk'); if (!c || !npc.mixer) return .67;
  const foot = findBone(npc.model, /^leftfoot$/i); if (!foot) return .67;
  const m = new THREE.AnimationMixer(npc.model), a = m.clipAction(c); a.play(); const v = new THREE.Vector3(), zs = [];
  for (let i = 0; i <= 40; i++) { m.setTime(c.duration * i / 40); npc.model.updateMatrixWorld(true); foot.getWorldPosition(v); npc.holder.worldToLocal(v); zs.push(v.z); }
  a.stop(); m.uncacheRoot(npc.model);
  const range = Math.max(...zs) - Math.min(...zs); return range > .1 && range < 2 ? range / c.duration : .67;
}
