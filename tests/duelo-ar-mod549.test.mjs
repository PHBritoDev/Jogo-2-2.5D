import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as D from '../duelo-mestra.js'; import * as A from '../combate-aereo3d.js';
import { SHOP_ITEMS, SWORDS, shopStatus } from '../progression3d.js'; import { espadaMoveDef, ritmo } from '../repertorio-espadas3d.js'; import { protaMoveDef } from '../prota-combat3d.js';
const raiz = f => new URL('../' + f, import.meta.url), mundo = fs.readFileSync(raiz('mundo-3d-prototype.js'), 'utf8');

test('duelo: uma chance só, sem poder nenhum, e a espada não se compra', () => {
  assert.ok(D.podeDuelar(0)); assert.ok(!D.podeDuelar(D.DUELO.VENCEU)); assert.ok(!D.podeDuelar(D.DUELO.PERDEU));
  for (const k of ['magic', 'magic2', 'magic3', 'ultimate', 'sword-skill', 'bispo']) assert.ok(D.PROIBIDO.has(k), k); for (const k of ['attack', 'dash', 'jump']) assert.ok(!D.PROIBIDO.has(k), k);
  const it = SHOP_ITEMS.find(i => i.id === D.DUELO.premio); assert.ok(it.premio); assert.ok(SWORDS[D.DUELO.premio]); assert.equal(shopStatus(it, { questStep: 40, level: 60, coins: 1e6, owned: new Set() }).state, 'locked');
});
test('duelo: falas curtas e em português comum', () => {
  const l = [...D.ofertaScene(false), ...D.ofertaScene(true), ...D.aceitaScene(), ...D.recusaDuelo(), ...D.venceuScene(), ...D.perdeuScene(false), ...D.perdeuScene(true)].filter(p => p.type === 'say');
  assert.ok(l.length > 15); for (const p of l) assert.ok(p.text.length < 95, p.text); assert.ok(D.fase2Fala.length <= 48);
});
test('ar: broca de longe, roda depois da pausa, três cortes e descida', () => {
  const g = A.golpeNoAr; assert.equal(g({ n: 0, dist: 6 }), 'broca'); assert.equal(g({ n: 0, dist: 1.5 }), 'air'); assert.equal(g({ n: 0, dist: null }), 'air'); assert.equal(g({ n: 0, dist: 14 }), 'air');
  assert.equal(g({ n: 1, dist: 1.5, parado: 0 }), 'air', 'apertar sem parar continua o combo'); assert.equal(g({ n: 1, dist: 1.5, parado: .3 }), 'roda'); assert.equal(g({ n: 3, dist: 1.5, parado: 0 }), 'plunge'); assert.equal(g({ n: 3, dist: 1.5, parado: 0, alto: false }), 'air');
  const ar = { ...A.novoAr(), broca: true, roda: true }; assert.equal(g({ n: 1, dist: 6, parado: .3, ar }), 'air', 'cada especial vale uma vez por salto');
});
test('ar: o pisão pega só quem está embaixo do pé, e no máximo três vezes', () => {
  const t = { id: 'e1', alive: true, x: 1, z: 0, y: .9, height: 1.8, radius: .5 }, ar = A.novoAr(); assert.equal(A.degrau({ x: 0, y: 1.6, z: 0 }, [t], ar), t); assert.equal(A.degrau({ x: 0, y: 5, z: 0 }, [t], ar), null); assert.equal(A.degrau({ x: 6, y: 1.6, z: 0 }, [t], ar), null);
  assert.equal(A.degrau({ x: 0, y: 1.6, z: 0 }, [{ ...t, alive: false }], ar), null); assert.equal(A.degrau({ x: 0, y: 1.6, z: 0 }, [t], { ...ar, pisoes: 3 }), null);
});
test('ar: o corpo começa e acaba em pé; o dano não passa do combo do chão', () => {
  for (const q of A.ESPECIAIS) { const d = A.especialDef(q); assert.ok(d.open > 0 && d.close > d.open && d.close < d.duration && d.cancelAt <= d.duration); for (const r of d.rehit) assert.ok(r > d.open && r < d.close);
    const a = A.corpoNoAr(d, 0), z = A.corpoNoAr(d, d.duration), V = Math.PI * 2, volta = x => Math.abs(Math.sin(x / 2)); assert.ok(volta(a.tomba) < 1e-6 && volta(z.tomba) < 1e-6 && volta(z.rola) < 1e-6 && Math.abs(z.tomba + z.rola) > V);
    for (const s of ['prota', 'aurora', 'vigilia', 'quantum', 'celeste', 'sakura']) { const mv = s === 'prota' ? protaMoveDef : (m, i) => espadaMoveDef(s, m, i), e = A.especialDef(q, mv('air', 1).multiplier), dps = e.multiplier * (1 + e.rehit.length) / (e.duration / e.speed); const chao = ritmo(s, (_, m, i) => mv(m, i)); assert.ok(dps < chao * 2.2, `${s} ${q} ${dps.toFixed(2)} contra ${chao.toFixed(2)}`); } }
});
test('mundo: a habilidade só sai quando pode, não é cortada na metade, e a marca do chão é de energia', () => {
  assert.match(mundo, /!riteReady\(\)\|\|!ritoPode\(\)/); assert.match(mundo, /pz\.broke&&!rites\.locksMovement/); assert.match(mundo, /if\(pisaNoInimigo\(\)\)return/); assert.doesNotMatch(mundo, /hazardRimGeo|const warnRing/);
  assert.match(mundo, /hazards\.push\(\{marca,/);
});
