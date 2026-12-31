/**
 * Mod 565 — os poderes que faltavam de cada Bispo, na mão do herói. O movimento e o desenho são os MESMOS módulos que os Bispos usam:
 * aqui só se troca o lado do alvo, encurta a cena para caber numa luta de rua e manda bater.
 * Cada receita recebe (alvo, f, B): f = feitio do lançamento (legado.js), B = ajudantes deste lançamento (bate, depois, segue, prende).
 * Devolve { passo(dt) → continua vivo }. `ctx` está descrito em poderes-bispos3d.js.
 */
import { GOLPE as G } from './legado.js';
import { SKILLS } from './enemy1-squad3d.js';
import { THRONE, BOMBARD, ORBITAL } from './vhazrael3d.js';
import { VG_CRESCENT } from './vorgazhek-crescent3d.js';
import { createCrescentVFX } from './vorgazhek-crescent-vfx3d.js';
import { createPortalSwords, createPortalSwordsVFX } from './vorgazhek-portal-swords3d.js';
import { createEclipseSword, createEclipseVFX } from './vorgazhek-eclipse-sword3d.js';
import { createCosmicUlt, createCosmicUltVFX } from './vorgazhek-ultimate3d.js';
import { buildCosmicSword } from './vorgazhek-cosmic-sword3d.js';
import { createHydraJudgment, createHydraVFX } from './zarkhael-hydra3d.js';
import { createBlackMoonFlames, createFlameHazards, createBlackFlameVFX } from './zarkhael-blackflame3d.js';
import { createZarkhaelCircularSword, createZarkhaelCircularSwordVFX } from './zarkhael-circular-sword3d.js';
import { createZarkhaelSixSeals } from './zarkhael-six-seals-ultimate3d.js';
import { createSixSealsVFX } from './zarkhael-six-seals-vfx3d.js';
import { createBlueCyclone } from './veraxion-blue-cyclone3d.js';
import { createBlueCycloneVFX } from './veraxion-blue-cyclone-vfx3d.js';
import { VX_BLOOM } from './veraxion-squad3d.js';
import { createVeraxionBloomVFX } from './veraxion-bloom-vfx3d.js';
import { createLunarArenaImpact } from './veraxion-lunar-arena-impact3d.js';
import { createMeshyDevorador, DEVORADOR_SCALE } from './veraxion-lunar-devorador3d.js';
import { createPoderAbissal } from './poder-abissal3d.js';

const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, volta = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Ritmo do poder: em cada trecho do relógio do Bispo, quantas vezes mais rápido ele corre na mão do herói. Pura, para teste. */
export function ritmo(trechos, t) { for (const [ate, v] of trechos) if (t < ate) return v; return trechos.at(-1)[1]; }
export const RITMO = Object.freeze({
  hidra: [[1.6, 3.2], [4.6, 2.9], [7.2, 2.3], [99, 1.25]], ciclone: [[1.9, 4.2], [5.9, 2.5], [7, 1.7], [9.6, 1.5], [99, 1.3]], juizo: [[3.3, 5.5], [7.7, 3.2], [11.7, 2.3], [99, 1.15]]
});
/** As lâminas da flor: a mesma frente de onda do Bispo, com um acerto por alvo em cada flor. Pura, para teste. */
export function florDeLaminas(h, { sorte = Math.random, id = 1, gira = 0, espera = 0 } = {}) {
  const base = h.yaw + gira + sorte() * .2, arcs = []; for (let i = 0; i < VX_BLOOM.arcs; i++) arcs.push({ th: base + i * Math.PI * 2 / VX_BLOOM.arcs + (sorte() - .5) * .12, r: .3, pr: 0, age: -espera - (i % 3) * VX_BLOOM.stagger, alive: true, big: i === 0 || i === VX_BLOOM.arcs / 2, curl: (sorte() - .5) * 2, h: VX_BLOOM.height * (.78 + sorte() * .4), wall: false });
  return { id, ox: h.x, oy: h.y, oz: h.z, hit: new Set(), arcs };
}
export function passoDaFlor(w, dt, alcance, alvos, bloqueado, acerta) {
  let vivos = 0; for (const c of w.arcs) { if (!c.alive) continue; c.age += dt; vivos++; if (c.age < 0) continue; const u = Math.min(1, c.r / alcance); c.pr = c.on ? c.r : 0; c.on = true; c.r += VX_BLOOM.speed * (1 - VX_BLOOM.decel * u) * dt;
    if (bloqueado(w.ox + Math.sin(c.th) * c.r, w.oz + Math.cos(c.th) * c.r) || c.r >= alcance) { c.alive = false; vivos--; }
    for (const q of alvos) { if (w.hit.has(q.id)) continue; const dx = q.x - w.ox, dz = q.z - w.oz, d = Math.hypot(dx, dz), R = q.radius || .5; if (c.pr > d + R || c.r < d - R || Math.abs(volta(Math.atan2(dx, dz) - c.th)) * d > VX_BLOOM.halfW + R + .35) continue; w.hit.add(q.id); acerta(q); } }
  return vivos > 0;
}

/** Desenho de cada poder. Os três do VHAZRAEL (e os espinhos) dividem o mesmo. */
export const FAMILIA = Object.freeze({ espinhos: 'vhazrael', bombardeio: 'vhazrael', crepusculo: 'vhazrael', extincao: 'vhazrael' });
export function desenhosDoLegado(THREE, scene, ctx) {
  return {
    laminas: () => createPortalSwordsVFX(THREE, scene), crescente: () => createCrescentVFX(THREE, scene), eclipse: () => createEclipseVFX(THREE, scene),
    juizo: () => { const v = createCosmicUltVFX(THREE, scene, { makeSword: () => buildCosmicSword(THREE, { clip: true }) }); v.prepara?.(); return v; },
    hidra: () => createHydraVFX(THREE, scene), chamas: () => createBlackFlameVFX(THREE, scene), onda: () => createZarkhaelCircularSwordVFX(THREE, scene), selos: () => createSixSealsVFX(THREE, scene),
    ciclone: () => createBlueCycloneVFX(THREE, scene, { low: ctx.leve() }), florescer: () => createVeraxionBloomVFX(THREE, scene),
    devorador: gltf => desenhoDoDevorador(THREE, scene, gltf, ctx.leve())
  };
}
/** O Devorador sobe do chão atrás do inimigo, abre a boca, cospe a luz da lua e se desfaz. */
function desenhoDoDevorador(THREE, scene, gltf, leve) {
  const root = new THREE.Group(); root.name = 'DevoradorDoHeroi'; root.visible = false; scene.add(root); const bicho = createMeshyDevorador(THREE, gltf, { low: leve }), corpo = new THREE.Group(); corpo.add(bicho.root); corpo.scale.setScalar(.78); root.add(corpo);
  const impacto = createLunarArenaImpact(THREE, scene, { low: leve }), K = createPoderAbissal(THREE, root, { feixes: 6, cortes: 0, trincas: 2, claroes: 6, pontos: 520, lascas: 10, chamas: 420, faixas: 0, novas: 0, brasa: 0x2a0a50 }), boca = new THREE.Vector3(); let tempo = 0, idade = -1;
  return {
    root, boca, get idade() { return idade; }, alto: 1.45 * DEVORADOR_SCALE * .78,
    poe(x, y, z, yaw) { root.visible = true; corpo.position.set(x, y, z); corpo.rotation.y = yaw; bicho.play('lunar_idle'); idade = -1; },
    clipe(n) { bicho.play(n); }, estoura(x, y, z) { idade = 0; impacto.reset(x, y, z); impacto.root.scale.setScalar(.52); },
    /** nasce 0..1 · carga 0..1 · feixe 0..1 até o ponto p */
    update(dt, camera, { nasce, carga, feixe, p, chao }) {
      tempo += dt; bicho.mat.uniforms.uReveal.value = chao + this.alto * 1.05 * nasce; corpo.visible = nasce > .01; bicho.update(dt, tempo); bicho.eyeWorld(boca);
      K.comeca(camera, Math.min(.05, dt), leve); const c = corpo.position, { al } = K, topo = chao + this.alto * nasce;
      if (nasce > .01 && nasce < .99) for (let i = leve ? 3 : 8; i > 0; i--) { const a = al() * 6.283, r = 1 + 4 * al(); K.chamas.solta(c.x + Math.cos(a) * r, topo - .4, c.z + Math.sin(a) * r, { vy: 1 + 2 * al(), vida: .5 + .4 * al(), de: .5, ate: 1.8, cor: 'vazio', sobe: 2.4, estica: 1.6 }); }
      if (nasce > .01) K.trinca(c.x, chao, c.z, 5 * nasce, 5 * nasce, { forca: nasce, calor: .4 + .5 * carga, cor: 'vazio', sem: .3, abre: nasce });
      if (carga > .02 && feixe <= 0) { for (let i = Math.ceil((leve ? 2 : 5) * carga); i > 0; i--) { const a = al() * 6.283, b = al() * 3.14, r = 3 + 4 * al(); K.fagulhas.puxa(boca.x + Math.cos(a) * Math.sin(b) * r, boca.y + Math.cos(b) * r, boca.z + Math.sin(a) * Math.sin(b) * r, boca.x, boca.y, boca.z, .4 + .3 * al(), .16, al() < .3 ? 'ouro' : 'vazio'); } K.clarao(boca.x, boca.y, boca.z, .8 + 2.2 * carga, .9 * carga, 'vazio', .4); }
      if (feixe > .01) { K.feixe(boca.x, boca.y, boca.z, p.x, p.y + .4, p.z, 1.1 * feixe, 2.6 * feixe, { forca: .9 * feixe, cor: 'vazio', rasgo: .15, vel: 4, duro: 0, pa: .02, pb: .04 }); K.feixe(boca.x, boca.y, boca.z, p.x, p.y + .4, p.z, .5 * feixe, 1.2 * feixe, { forca: feixe, cor: 'ouro', vel: 5, duro: .4, pa: .01, pb: .02 }); K.clarao(p.x, p.y + 1, p.z, 4 * feixe, feixe, 'vazio', .2); }
      K.termina(); if (idade >= 0) { idade += dt; impacto.update(idade, camera, leve); if (idade > 2.8) { impacto.clear(); idade = -1; } }
    },
    clear() { root.visible = false; idade = -1; impacto.clear(); K.clear(); }
  };
}

export function receitasDoLegado(ctx, vfx) {
  const qual = () => ctx.leve() ? 0 : 1, chao = ctx.chao, som = ctx.som, treme = ctx.treme;
  /** Palco falso para as magias do VHAZRAEL e a Crescente: elas foram escritas para o motor de grupo. */
  function palco(B, alvo, ouve) {
    const h = ctx.heroi(), ator = { id: 'heroi', kind: 'heroi', x: h.x, y: h.y, z: h.z, yaw: Math.atan2(alvo.x - h.x, alvo.z - h.z), alive: true, hp: 1, maxHp: 10, T: {}, act: null, style: {} }, ponto = () => { const q = B.segue(); return { vx: 0, vz: 0, air: 0, height: 1.9, ...q, alive: true }; };
    const sq = { nextId: 1, time: 0, rand: Math.random, spells: [], ground: chao, blocked: ctx.bloqueado, wallBlocked: ctx.bloqueado, los: () => true, actor: id => id === 'heroi' ? ator : null, target: ponto, get targets() { const L = ctx.alvos(); return L.length ? L.map(q => ({ vx: 0, vz: 0, air: 0, ...q, alive: true })) : [ponto()]; }, event: (t, e) => ouve(t, e, sq), damageTarget: () => 'hit', burst() {}, kill() {} };
    return { sq, ator, anda(dt) { sq.time += dt; const p = ctx.heroi(); ator.x = p.x; ator.y = p.y; ator.z = p.z; for (const s of [...sq.spells]) { s.t += dt; SKILLS[s.type].step(sq, s, dt); } sq.spells = sq.spells.filter(s => !s.dead); return sq.spells.length > 0; } };
  }
  const vhaz = (P, dt) => vfx('vhazrael').update(dt, ctx.camera, P.sq.spells, [P.ator], qual(), { heroi: ctx.lamina() }, P.sq.target());
  /** Quem está na faixa entre a e b. */
  const naFaixa = (ax, az, bx, bz, larg) => { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; return ctx.alvos().filter(q => { const u = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.z - az) * dz) / L2)); return Math.hypot(q.x - ax - dx * u, q.z - az - dz * u) <= larg + (q.radius || .5); }); };

  return {
    bombardeio(alvo, f, B) {
      const g = G.bombardeio, dura = g.dura * (f.final ? 1.4 : 1); let ult = { x: alvo.x, z: alvo.z };
      const P = palco(B, alvo, (t, e) => { if (t === 'bombard') som('tear', .9); if (t === 'bombardShot' && e.shot.n % 3 === 0) som('launch', .35); if (t === 'bombardImpact') { const p = e.shot; ult = p; som('boom', p.n % 2 ? .22 : .4); treme(.05); B.area(p.x, p.z, g.raio * p.scale, g.tiro); } if (t === 'bombardEnd' && f.queima) B.queima(ult.x, ult.z); });
      P.ator.T = { bombard: { ...BOMBARD, rise: .4, dur: dura + .6, every: .19, fall: .5, side: 1.7, r: g.raio * f.raio, fireR: 1.2, fireLife: 1.1, maxFires: 8, alt: 11 } }; SKILLS.bombard.spawn(P.sq, P.ator, B.segue());
      return { passo(dt) { const v = P.anda(dt); vhaz(P, dt); return v; } };
    },
    crepusculo(alvo, f, B) {
      const g = G.crepusculo, P = palco(B, alvo, (t, e) => { const s = e.spell;
        if (t === 'throneSlash') { som('blade', 1); som('launch', .9); treme(.2); }
        if (t === 'throneImpact') { som('boom', .9); treme(.3); B.bate(naFaixa(s.x, s.z, s.ix, s.iz, 2.3), g.corte); }
        if (t === 'throneBlast') { som('boom', 1); treme(.32); B.area(s.ix, s.iz, g.raio, g.onda); if (f.final) B.depois(.7, () => B.estoura(s.ix, s.iz, g.raio * 1.2, g.onda, 'usura')); } });
      P.ator.T = { throne: { ...THRONE, raise: .22, charge: 1.15, cut: 1.36, range: 24, blast: .45, impact: 1.7, fade: .9 } }; som('gravity', .8); SKILLS.throne.spawn(P.sq, P.ator, B.segue());
      /* o motor pergunta se o dono ainda segura a magia: na mão do herói, sempre segura */
      P.ator.act = { type: 'cast', spellId: P.sq.spells[0].id };
      return { trava: 1.45, passo(dt) { const v = P.anda(dt); ctx.vira(P.ator.yaw = Math.atan2(P.sq.target().x - P.ator.x, P.sq.target().z - P.ator.z)); vhaz(P, dt); return v; } };
    },
    extincao(alvo, f, B) {
      const g = G.extincao, P = palco(B, alvo, (t, e) => { if (t === 'orbital_fall') som('launch', 1);
        if (t === 'orbitalImpact') { som('boom', 1); som('heavy', 1); treme(.6); B.area(e.x, e.z, 5, g.corpo); B.depois(.3, () => B.area(e.x, e.z, g.raio, g.onda)); if (f.queima) B.queima(e.x, e.z, 1.7); if (f.final) B.depois(1.1, () => B.estoura(e.x, e.z, g.raio, g.onda * .45, 'solar')); } });
      P.ator.T = { orbital: { ...ORBITAL, awaken: .45, orbit: 0, entry: .3, fall: 1.7, impact: 1.6, after: 1.3, meteorR: 4.2, approach: 170, blastR: g.raio * f.raio, blastH: 6 } }; const s = SKILLS.orbital.spawn(P.sq, P.ator, B.segue()); som('storm', .9);
      return { passo(dt) { if (s.phase === 'awaken' && s.t + dt >= .45) { s.phase = 'orbit'; s.t = 0; } const v = P.anda(dt); vhaz(P, dt); return v; } };
    },

    laminas(alvo, f, B) {
      const g = G.laminas, tiros = Math.round(g.tiros * f.vezes), r = createPortalSwords({ ground: chao, T: { min: 6, max: 7, shots: tiros, open: .3, draw: .28, cadence: .075, close: .35, alt: [5.5, 7.5, 9.5], speed: 36 } }).start(B.segue(), ctx.heroi(), null), conta = {};
      return { passo(dt) {
        for (const e of r.step(dt, { ...B.segue(), iframes: true })) { if (e.type === 'open' && e.i % 2 === 0) som('tear', .45); if (e.type === 'fire') som('blade', .35); if (e.type === 'impact') { som('stick', .5); treme(.05); conta[e.i] = (conta[e.i] || 0) + 1; B.area(e.x, e.z, g.raio, g.espada); if (f.final && conta[e.i] === tiros) B.estoura(e.x, e.z, 2.4, g.espada * 1.3, 'eclipse'); } }
        vfx('laminas').update(r, ctx.camera, dt, qual()); return !r.done;
      } };
    },
    crescente(alvo, f, B) {
      const g = G.crescente, n = Math.round(g.luas * f.vezes), T = { ...VG_CRESCENT, every: .14, dmg: 1, tilts: [.52, -.52, 1.32, .9, -.9], range: 18 }, voltou = new Set();
      const P = palco(B, alvo, (t, e, sq) => { if (t !== 'vgCrescent') return; const s = e.spell; if (e.phase === 'release' || e.phase === 'fly') som('blade', .8); if (e.phase === 'hit') { B.bate(ctx.alvos().filter(q => q.id === e.target), g.lua); som('heavy', .5); treme(.1); }
        if ((e.phase === 'fade' || e.phase === 'wall') && f.final && !voltou.has(s.id)) { const v = { ...s, id: sq.nextId++, phase: 'fly', t: T.steerT, dx: -s.dx, dz: -s.dz, dist: 0, hit: new Set(), from: { x: s.x, y: s.y, z: s.z } }; voltou.add(v.id); sq.spells.push(v); som('blade', .6); } });
      P.sq.burst = (s, por) => { if (por === 'wall') { s.phase = 'burst'; s.t = 0; } }; P.ator.T = { vgCrescent: T }; P.ator.hp = .1; SKILLS.vgCrescent.spawn(P.sq, P.ator, B.segue());
      const molde = P.sq.spells[1]; for (let i = 3; i < n; i++) P.sq.spells.push({ ...molde, id: P.sq.nextId++, n: i, of: n, wait: i * T.every, tilt: T.tilts[i], off: (i === 3 ? -1 : 1) * T.spread * 1.9, seed: Math.random() * 100, hit: new Set() });
      return { passo(dt) { const v = P.anda(dt); vfx('crescente').update(dt, ctx.camera, P.sq.spells, qual(), chao); return v; } };
    },
    eclipse(alvo, f, B) {
      const g = G.eclipse, novo = curto => createEclipseSword({ ground: chao, blocked: ctx.bloqueado, T: curto ? { charge: .12, windup: .12, impact: 1.5, speed: 36, stages: [.02, .05, .08] } : { charge: 1.05, windup: .24, impact: f.final ? .5 : 1.7, speed: 34, stages: [.25, .55, .85] } }).start(); let r = novo(false), vez = 1;
      return { trava: 1.3, passo(dt) {
        const h = ctx.heroi(), L = ctx.lamina(), q = B.segue(), yaw = Math.atan2(q.x - h.x, q.z - h.z); if (!r.st.released) ctx.vira(yaw);
        for (const e of r.step(dt, { ...q, iframes: true }, { from: L.b, boss: h })) { if (e.type === 'stage') som('gravity', .35 + .12 * e.n); if (e.type === 'release') { som('blade', 1); som('launch', .7); } if (e.type === 'impact') { som('boom', .9); treme(.3); B.area(e.x, e.z, g.raio, g.corte * (vez > 1 ? .4 : 1)); } }
        if (f.final && vez === 1 && r.st.phase === 'fade') { vez = 2; r = novo(true); }
        vfx('eclipse').update(r, { camera: ctx.camera, boss: { x: h.x, y: h.y, z: h.z, yaw }, hand: L.a, armDir: L.d, low: ctx.leve(), moonGround: h.y, oldMoon: null }, dt); return !r.done;
      } };
    },
    juizo(alvo, f, B) {
      const g = G.juizo, u = createCosmicUlt({ ground: chao }).start(B.segue(), ctx.heroi(), null), P = u.st.P, h = ctx.heroi(), eu = { x: h.x, y: h.y, z: h.z, yaw: Math.atan2(alvo.x - h.x, alvo.z - h.z) }; som('gravity', 1); if (f.prende) B.prende(P.x, P.z, 6, 3.4);
      return { passo(dt) {
        const w = dt * ritmo(RITMO.juizo, u.st.t); for (const e of u.step(w, { x: P.x, z: P.z, iframes: true })) { if (e.type === 'circle') som('tear', .7); if (e.type === 'impact') { som('stick', 1); som('heavy', 1); treme(.35); B.area(P.x, P.z, 4.5, g.queda); } if (e.type === 'detonate') { som('boom', 1); treme(.6); B.area(P.x, P.z, g.raio, g.onda); if (f.final) B.depois(.7, () => B.estoura(P.x, P.z, g.raio, g.onda * .4, 'juizo')); } }
        if (u.st.pi === 3 && u.st.pt > 3.25) u.abort(); vfx('juizo').update(u, { camera: ctx.camera, boss: eu, low: ctx.leve() }, dt); return !u.done;
      } };
    },

    hidra(alvo, f, B) {
      const g = G.hidra, r = createHydraJudgment({ ground: chao }).start(ctx.heroi(), B.segue(), null); som('gravity', .8);
      /* A Hidra do Bispo nasce ao lado dele e taparia a câmera do herói: aqui ela sobe atrás do inimigo, um pouco de lado, olhando para ele. */
      { const h = ctx.heroi(), dx = alvo.x - h.x, dz = alvo.z - h.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d, x = alvo.x + fx * 5 + fz * 4.2, z = alvo.z + fz * 5 - fx * 4.2, ex = alvo.x - x, ez = alvo.z - z, e = Math.hypot(ex, ez) || 1; r.st.C = { x, y: chao(x, z), z }; r.st.f = [ex / e, ez / e]; }
      return { passo(dt) {
        const w = dt * ritmo(RITMO.hidra, r.st.t); for (const e of r.step(w, { ...B.segue(), iframes: true })) { if (e.type === 'roar') som('storm', .6); if (e.type === 'fire') som('launch', .8); if (e.type === 'impact') { som('boom', .8); treme(.24); B.area(e.x, e.z, g.raio, g.esfera * (f.final && e.i === 2 ? 2 : 1), f.prende ? .9 : 0); } }
        vfx('hidra').update(r, { camera: ctx.camera, low: ctx.leve() }, dt); return !r.done;
      } };
    },
    chamas(alvo, f, B) {
      const g = G.chamas, n = Math.round(5 * f.vezes), ate = .35 + n * .19, dura = f.queima ? 5 : 3, T = { shots: n, firstShot: .35, shotGap: .19, windup: .18, finalAt: f.final ? ate + .1 : 999, finalCharge: .7, smallSpeed: 21, bigSpeed: 18, fieldSmall: dura, fieldBig: dura, fieldSmallR: g.raio * f.raio, fieldBigR: 4.4, maxFields: 10, smallScale: .8, bigScale: 1.9 };
      const hz = createFlameHazards({ ground: chao, T }), r = createBlackMoonFlames({ hazards: hz, ground: chao, T }).start(); let tique = 0, foi = 0;
      return { passo(dt) {
        const h = ctx.heroi(), mao = ctx.lamina().a, q = B.segue(); let fim = r.done;
        if (!fim) for (const e of r.step(dt, { from: mao, hero: { vx: 0, vz: 0, ...q, iframes: true } })) { if (e.type === 'fire') som('launch', .4); if (e.type === 'final_charge') som('gravity', .7); if (e.type === 'impact') { som('boom', e.big ? .9 : .35); treme(e.big ? .3 : .06); if (!e.big) { foi++; for (const s of r.st.shots) if (s.state === 'impact') s.kind = 'hero'; /* rajada menor: não tapa a câmera */ } B.area(e.x, e.z, e.big ? 4.4 : g.raio, e.big ? g.chama * 3 : g.chama); } }
        if (!f.final && foi >= n && r.st.shots.every(s => s.state === 'gone')) fim = true; hz.step(dt, null);
        if ((tique += dt) >= .8) { tique -= .8; const F = hz.st.fields.filter(c => c.t < c.dur); if (F.length) B.bate(ctx.alvos().filter(a => F.some(c => Math.hypot(a.x - c.x, a.z - c.z) < c.r + (a.radius || .5))), g.brasa * (f.queima ? 1.5 : 1), 0, true); }
        vfx('chamas').update(r, hz, { camera: ctx.camera, hero: null, hand: mao, boss: h, groundY: h.y, low: ctx.leve() }, dt); return !fim || hz.st.fields.length > 0;
      } };
    },
    onda(alvo, f, B) {
      const g = G.onda, alcance = g.raio * f.raio, nova = () => createZarkhaelCircularSword({ T: { aura: .12, charge: .5, spin: .32, range: alcance, speed: 24, afterBurst: .7 } }).start(ctx.heroi()); let r = nova(), vez = 1, pegos = new Set(); som('gravity', .6);
      return { trava: .9, passo(dt) {
        const h = ctx.heroi(), eu = r.st.boss; for (const e of r.step(dt, null)) { if (e.type === 'spin') som('blade', 1); if (e.type === 'release') { som('launch', 1); treme(.2); } if (e.type === 'burst') som('boom', .6); }
        if (r.st.phase === 'wave' || r.st.phase === 'detonate') { const L = ctx.alvos().filter(q => !pegos.has(q.id) && Math.hypot(q.x - eu.x, q.z - eu.z) - (q.radius || .5) <= r.st.radius + .6); for (const q of L) pegos.add(q.id); if (L.length) B.bate(L, g.onda * (vez > 1 ? .4 : 1), f.prende); }
        vfx('onda').update(r, { boss: { ...eu, yaw: h.yaw }, camera: ctx.camera, low: ctx.leve(), ground: chao }, dt); if (r.done && f.final && vez === 1) { vez = 2; pegos = new Set(); r = nova(); } return !r.done;
      } };
    },
    selos(alvo, f, B) {
      const g = G.selos, raio = g.raio * f.raio, q = B.segue(), y = chao(q.x, q.z), h = ctx.heroi(), r = createZarkhaelSixSeals({ U: { aura: .45, seals: 1.9, sealGap: .26, sealBuild: .42, explosions: 3, burstAt: .3, heights: [.11, 3.2, 6.2, 9.2, 12.2, 15.2], safeArea: 0 } }).start({ x: h.x, y: h.y, z: h.z, yaw: h.yaw }, { x: q.x, z: q.z, y, r: raio }); som('storm', 1); if (f.prende) B.prende(q.x, q.z, raio, 2.4);
      return { passo(dt) {
        for (const e of r.step(dt, null)) { if (e.type === 'seal') som('tear', .5 + .08 * e.n); if (e.type === 'burst') { som('boom', 1); som('heavy', 1); treme(.6); B.area(q.x, q.z, g.raio, g.estouro); if (f.final) B.queima(q.x, q.z, 1.8); } }
        const p = ctx.heroi(); vfx('selos').update(r, { boss: { x: p.x, y: p.y, z: p.z, yaw: p.yaw }, camera: ctx.camera, low: ctx.leve(), ground: chao, tip: ctx.lamina().b }, dt); return !r.done;
      } };
    },

    florescer(alvo, f, B) {
      const g = G.florescer; let t = 0, abriu = 0, volta0 = false; const W = [], abre = (escala, gira) => { const h = ctx.heroi(), w = florDeLaminas(h, { id: ++abriu, gira }); w.escala = escala; W.push(w); const V = vfx('florescer'); V.release({ x: h.x, y: h.y + 1.1, z: h.z }, h.y); V.sync(W); som('blade', 1); som('launch', .6); treme(.16); };
      return { trava: .55, passo(dt) {
        t += dt; const V = vfx('florescer'), L = ctx.lamina(); if (!abriu) { V.charge(L.b, sm(t / .5)); if (t >= .5) abre(1, 0); }
        if (abriu === 1 && f.vezes > 1 && t >= .85) abre(.5, Math.PI / VX_BLOOM.arcs); let vivos = false; for (const w of W) { if (passoDaFlor(w, dt, g.raio * f.raio, ctx.alvos(), ctx.bloqueado, q => { som('heavy', .4); B.bate([q], g.corte * w.escala); })) vivos = true; }
        if (abriu && !vivos && f.final && !volta0) { volta0 = true; abre(.4, .2); vivos = true; }
        V.sync(W); V.update(dt, qual()); return t < .6 || vivos || V.stats().arcs > 0;
      } };
    },
    ciclone(alvo, f, B) {
      const g = G.ciclone, h = ctx.heroi(), eu = { x: h.x, y: h.y, z: h.z, yaw: Math.atan2(alvo.x - h.x, alvo.z - h.z), h: 2 }, T = { satDist: 8, R: 7.5, blastR: g.raio, afterFireR: 6, afterFireN: 14, afterLife: 2.6, fireLife: 2.5, fireGap: 1.6, fireEnd: 12.6, end: 13.1 }, r = createBlueCyclone({ ground: chao, blocked: ctx.bloqueado, T }).start(eu, B.segue(), null), p0 = r.st.p0, passo0 = .45 / f.vezes; let conta = 0; som('tear', .8);
      return { passo(dt) {
        const w = dt * ritmo(RITMO.ciclone, r.st.t); for (const e of r.step(w, { hero: { x: p0.x, y: p0.y, z: p0.z, iframes: true, alive: false } })) { if (e.type === 'spawn') som('storm', .5); if (e.type === 'merge') { som('gravity', 1); treme(.2); } if (e.type === 'implode') som('tear', 1); if (e.type === 'blast') { som('boom', 1); treme(.5); B.area(p0.x, p0.z, g.raio, g.estouro * (f.final ? 1.6 : 1)); if (f.queima) B.queima(p0.x, p0.z, 1.6); } }
        conta += dt; const bate = conta >= passo0; if (bate) conta -= passo0; const M = r.st.mega, mega = M.alpha > .5 && r.st.implode < .6, L = [];
        for (const q of ctx.alvos()) { const F = !q.pesado && r.pullAt(q.x, q.z); if (F) ctx.puxa(q.id, F.x * dt * .8, F.z * dt * .8); if (bate && (mega && Math.hypot(q.x - p0.x, q.z - p0.z) < 3.4 + (q.radius || .5) || r.st.torn.some(o => o.alpha * o.grow > .5 && Math.hypot(q.x - o.x, q.z - o.z) < 1.8 + (q.radius || .5)))) L.push(q); }
        if (L.length) B.bate(L, g.toque); vfx('ciclone').update(r, { camera: ctx.camera, boss: eu, low: ctx.leve() }, dt); return !r.done;
      } };
    },
    devorador(alvo, f, B) {
      const g = G.devorador, h = ctx.heroi(), q = B.segue(), d = Math.hypot(q.x - h.x, q.z - h.z) || 1, ux = (q.x - h.x) / d, uz = (q.z - h.z) / d, bx = q.x + ux * 9.5, bz = q.z + uz * 9.5, by = chao(q.x, q.z), V = vfx('devorador'); let t = 0, foi = false, disparou = false, p = { x: q.x, y: by, z: q.z }; V.poe(bx, by, bz, Math.atan2(-ux, -uz)); som('storm', 1); som('gravity', .8);
      return { passo(dt) {
        t += dt; if (t > .6 && t < 1.9) V.clipe('jaw_charge'); if (t < 1.95) { const a = B.segue(); p = { x: a.x, y: chao(a.x, a.z), z: a.z }; }
        if (t >= 1.95 && !disparou) { disparou = true; V.clipe('launch'); som('launch', 1); treme(.25); }
        if (t >= 2.12 && !foi) { foi = true; V.estoura(p.x, p.y, p.z); som('boom', 1); som('heavy', 1); treme(.65); B.area(p.x, p.z, g.raio, g.golpe); if (f.final) B.queima(p.x, p.z, 1.8); } if (t > 2.6) V.clipe('recoil');
        V.update(dt, ctx.camera, { nasce: sm(t / .95) * (1 - sm((t - 3.2) / 1.1)), carga: t < 1.95 ? sm((t - .7) / 1.2) : 0, feixe: t < 1.95 ? 0 : Math.min(1, (t - 1.95) / .1) * (1 - sm((t - 2.35) / .45)), p, chao: by }); return t < 4.95;
      } };
    }
  };
}
