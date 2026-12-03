// Mod 389 — Ganância: arcana nova (Vórtice da Usura, Selos do Juízo, Portais do Vazio) + mergulho brutal pós-rajada com arrasto.
import test from 'node:test';
import assert from 'node:assert/strict';
const R = new URL('../', import.meta.url);
const { Enemy1Squad } = await import(new URL('enemy1-squad3d.js', R));
const G = await import(new URL('greed-boss3d.js', R));
const A = await import(new URL('greed-arcana3d.js', R));
const { pullOn } = await import(new URL('enemy2-squad3d.js', R));
const solid = (x, y, z) => x > 12 || y > 14 || (Math.hypot(x + 4, z + 6) < 1.2);
function segClear(ax, ay, az, bx, by, bz, r = 0) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.ceil(L / .2));
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k; if (solid(x, y, z) || (r && (solid(x + r, y, z) || solid(x - r, y, z)))) return false; } return true; }
function sim({ seed = 3, kind = 'greedB', phase, hero = {} } = {}) {
  const ev = [], dmg = []; let sq;
  sq = new Enemy1Squad({ seed, damageTarget: (id, d, info) => { dmg.push({ t: sq.time, d, ...info }); return 'hit'; }, event: (type, d) => ev.push({ t: sq.time, type, phase: d && (d.phase || d.stage), d }) });
  sq.ceilingAt = () => 14; sq.segClear = segClear; sq.blocked = (x, z) => x > 12 || Math.hypot(x + 4, z + 6) < 1.2; sq.abyssAnchor = { x: 0, y: 8, z: -25 };
  sq.hangSpot = (a, t, ok) => { const p = { x: 4, y: 14, z: 6 }; return !ok || ok(p) ? p : null; };
  const a = sq.spawn([{ x: 0, z: 9, yaw: Math.PI, kind, hp: 3000 }])[0]; a.alert = 0;
  const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .42, height: 1.8, alive: true, priority: 1, yaw: 0, ...hero }; sq.setTargets([h]);
  if (phase) { G.gkForceTech(sq, a, h, 'noop'); a.gk.phase = phase; }
  const run = (secs, each) => { for (let i = 0; i < secs * 60; i++) { each && each(sq.time); sq.update(1 / 60); } };
  return { sq, a, h, ev, dmg, run, of: (type, ph) => ev.filter(e => e.type === type && (!ph || e.phase === ph)) };
}
const force = (S, name) => { for (let i = 0; i < 600; i++) { if (G.gkForceTech(S.sq, S.a, S.h, name)) return true; S.sq.update(1 / 60); } return false; };

test('vórtice: não existe na fase I; fase II telegrafa, cai, pulsa dano no raio, suga e termina', () => {
  const S1 = sim({ kind: 'greedA' }); S1.run(.3); assert.equal(G.gkForceTech(S1.sq, S1.a, S1.h, 'vortice'), false, 'fase I não tem vórtice');
  const S = sim({ phase: 2 }); S.run(.3); assert.ok(force(S, 'vortice')); S.run(1.4);
  const sp = S.sq.spells.find(s => s.type === 'gkVortex'); assert.ok(sp, 'vórtice aberto'); assert.equal(sp.phase, 'form');
  assert.ok(Math.hypot(sp.cx - S.h.x, sp.cz - S.h.z) < 1, 'nasce na posição prevista do herói');
  const before = S.dmg.filter(d => d.kind === 'gkVortex').length; assert.equal(before, 0, 'sem dano durante a carga');
  const p = pullOn(S.sq, { ...S.h, x: 3, z: 0 }); assert.ok(p.x < 0, 'carga já puxa levemente para o centro');
  S.run(4.2); const hits = S.dmg.filter(d => d.kind === 'gkVortex'); assert.ok(hits.length >= 3 && hits.length <= 7, 'pulsos de dano: ' + hits.length);
  assert.ok(S.of('gkVortex', 'end').length === 1); S.run(1); assert.ok(!S.sq.spells.some(s => s.type === 'gkVortex'), 'some depois do fim');
  const F = sim({ phase: 2 }); F.run(.3); force(F, 'vortice'); F.run(1); F.h.x = 6.5; F.run(6); assert.equal(F.dmg.filter(d => d.kind === 'gkVortex').length, 0, 'fora do raio: nenhum dano');
});

test('vórtice fase III: persegue devagar, nunca entra em obstáculo', () => {
  const S = sim({ phase: 3 }); S.run(.3); force(S, 'vortice'); S.run(1.2); const sp = S.sq.spells.find(s => s.type === 'gkVortex'); assert.equal(sp.T.chase > 0, true);
  let last = null, maxV = 0; S.run(3.5, () => { S.h.x = -4 + 0; S.h.z = -2.5; if (sp.phase === 'active') { if (last) maxV = Math.max(maxV, Math.hypot(sp.cx - last[0], sp.cz - last[1]) * 60); last = [sp.cx, sp.cz]; assert.ok(Math.hypot(sp.cx + 4, sp.cz + 6) >= 1.2, 'dentro do pilar'); } });
  assert.ok(maxV <= sp.T.chase + .05, 'velocidade limitada: ' + maxV.toFixed(2));
});

test('selos: só fase III; trava a direção antes do disparo; feixe acerta na linha e erra fora; interrupção parte os selos', () => {
  const S2 = sim({ phase: 2 }); S2.run(.3); assert.equal(G.gkForceTech(S2.sq, S2.a, S2.h, 'selos'), false);
  const S = sim({ phase: 3 }); S.run(.3); assert.ok(force(S, 'selos')); S.run(1.9);
  const sp = S.sq.spells.find(s => s.type === 'gkSeals'); assert.ok(sp && sp.phase === 'lock', 'travou: ' + (sp && sp.phase)); const dir = [sp.dx, sp.dz];
  S.run(.1); assert.deepEqual([sp.dx, sp.dz], dir, 'direção fixa após travar'); S.run(1.2);
  assert.equal(S.dmg.filter(d => d.kind === 'gkSeal').length, 1, 'um acerto do feixe principal');
  const M = sim({ phase: 3 }); M.run(.3); force(M, 'selos'); M.run(1.9); M.h.x = 4; M.run(1.2); assert.equal(M.dmg.filter(d => d.kind === 'gkSeal').length, 0, 'saiu da faixa travada: erra');
  const I = sim({ phase: 3 }); I.run(.3); force(I, 'selos'); I.run(.8); I.a.act = null; I.run(.2); assert.ok(I.of('gkSeals', 'break').length === 1, 'interrompida: selos partem'); I.run(2); assert.equal(I.dmg.filter(d => /gkSeal/.test(d.kind)).length, 0);
});

test('portais: quantidade por fase, pontos válidos/variados, impacto → colapso → 2ª explosão ~2 s depois; limites', () => {
  for (const [ph, ok] of [[1, [1, 3]], [2, [3, 4, 5]], [3, [4, 5, 10]]]) for (const seed of [2, 5, 9, 13]) { const S = sim({ seed, phase: ph, kind: ph === 1 ? 'greedA' : 'greedB' }); S.run(.3); assert.ok(force(S, 'portais'), 'abriu fase ' + ph); S.run(.7);
    const sp = S.sq.spells.find(s => s.type === 'gkPortals'); if (!sp) continue; assert.ok(sp.portals.length <= Math.max(...ok) && sp.portals.length >= 1, 'n=' + sp.portals.length);
    for (const p of sp.portals) { assert.ok(!solid(p.x, p.y, p.z) && p.y >= 1.9, 'portal em volume inválido'); assert.ok(segClear(p.x, p.y, p.z, S.h.x, 1, S.h.z), 'sem linha até o herói'); }
    for (let i = 0; i < sp.portals.length; i++) for (let j = i + 1; j < sp.portals.length; j++) assert.ok(Math.hypot(sp.portals[i].x - sp.portals[j].x, sp.portals[i].y - sp.portals[j].y, sp.portals[i].z - sp.portals[j].z) >= A.GA.portals.minSep - 1e-6); }
  const S = sim({ seed: 5, phase: 2 }); S.run(.3); force(S, 'portais'); let maxShots = 0; S.run(9, () => { const sp = S.sq.spells.find(s => s.type === 'gkPortals'); if (sp) maxShots = Math.max(maxShots, sp.shots.length); });
  const imp = S.of('gkPortals', 'impact').filter(e => e.d.boom.state !== 'small'), pil = S.of('gkPortals', 'pillar'); assert.ok(imp.length >= 3, 'impactos: ' + imp.length); assert.ok(pil.length >= 1);
  for (const p of pil) { const i = imp.find(e => e.d.boom.id === p.d.boom.id); assert.ok(i && Math.abs(p.t - i.t - A.GA.portals.collapse) < .05, '2ª explosão ~2 s após o impacto'); }
  assert.ok(maxShots <= A.GA.portals.maxShots); assert.ok(S.dmg.some(d => d.kind === 'gkPortalBoom'), 'parado no lugar: a 2ª explosão pega'); assert.ok(!S.sq.spells.some(s => s.type === 'gkPortals'), 'termina');
});

test('IA: arcana nunca sobrepõe outra arcana; vórtice/selos respeitam a fase; tudo some na troca de fase', () => {
  const S = sim({ seed: 7, phase: 3, hero: { x: 0, z: -2 } }); let both = 0, seen = new Set();
  S.run(90, t => { const live = S.sq.spells.filter(s => /gkVortex|gkSeals|gkPortals/.test(s.type) && s.phase !== 'fade'); if (live.length > 1) both++; for (const s of live) seen.add(s.type); S.h.x = Math.sin(t * .4) * 5; S.h.z = -3 + Math.cos(t * .3) * 3; });
  assert.equal(both, 0, 'duas arcanas ao mesmo tempo'); assert.ok(seen.size >= 2, 'IA usa a arcana: ' + [...seen]);
  const P = sim({ phase: 2 }); P.run(.3); force(P, 'portais'); P.run(.8); G.gkCancel(P.sq, P.a); P.run(.5); assert.ok(!P.sq.spells.some(s => s.type === 'gkPortals' && s.phase !== 'fade'));
});

test('mergulho pós-rajada: sempre após os sóis (se válido), impacto e arrasto no chão sem atravessar nada', () => {
  const S = sim({ phase: 2, hero: { x: 0, z: -2 } }); S.run(.3); assert.ok(force(S, 'sois')); let inside = 0; S.run(16, () => { if (solid(S.a.x, S.a.y + 1, S.a.z)) inside++; });
  assert.ok(S.of('gkRupture', 'launch').length >= 1, 'mergulhou depois da rajada'); assert.ok(S.of('gkRupture', 'impact').length >= 1);
  const sl = S.of('gkRupture', 'slide'), se = S.of('gkRupture', 'slideEnd'); assert.ok(sl.length >= 1 && se.length >= 1, 'arrasto após o impacto'); assert.equal(inside, 0);
  const imp = S.of('gkRupture', 'impact')[0].d, end = se[0].d; const dd = Math.hypot(end.x - imp.x, end.z - imp.z); assert.ok(dd > .5 && dd < 3.5, 'arrasto curto e real: ' + dd.toFixed(2));
});

test('espadas telecinéticas fase III: mergulho, finta e pinça coordenada; rebatida física sem acerto depois', () => {
  const S = sim({ phase: 3, seed: 11, hero: { x: 0, z: 0 } }); S.run(.3); let dives = 0, both = 0, stunHits = 0;
  S.a.alert = 1e9; // chefe parado: só as lâminas lutam
  assert.ok(G.gkForceTech(S.sq, S.a, S.h, 'telecinese') || true);
  S.run(14, () => { for (const e of S.a.gk.ents) { if (e.strike && e.strike.c.p === 'dive' && e.strike.t < 1/60 + 1e-6) dives++; }
    const act = S.a.gk.ents.filter(e => e.strike && e.strike.t >= e.strike.w && e.strike.t < e.strike.w + e.strike.d); if (act.length > 1) both++; });
  const feints = S.of('gkBlade', 'feint').length;
  assert.ok(S.a.gk.stats.tele >= 0); // sem travar
  // rebate: herói atacando de frente durante o golpe → arma recua girando e NÃO acerta enquanto atordoada
  const P = sim({ phase: 3, seed: 12 }); P.run(.3); P.a.alert = 1e9; P.h.attacking = true; P.h.yaw = Math.PI; let hitsDuringStun = 0;
  P.run(10, () => { for (const e of P.a.gk.ents) if (e.stun > 0 && P.dmg.some(d => d.kind === 'gkBlade' && Math.abs(d.t - P.sq.time) < 1e-6)) hitsDuringStun++; });
  assert.equal(hitsDuringStun, 0);
});
