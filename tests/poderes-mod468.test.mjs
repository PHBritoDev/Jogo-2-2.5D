/** Mod 468 — ciclone, vórtices, Olho da Tempestade, Espada do Círculo e o equilíbrio dos poderes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { StormEye, STORM, STORM_TOTAL } from '../skill-storm-eye3d.js';
import { dadosRuido, alturaTeto } from '../ciclone3d.js';
import { CIRCULO, saidaDaEspada } from '../espada-circulo3d.js';
import { SKILLS, EXTRA_SKILLS, MANA } from '../skills3d.js';
import { SHOP_ITEMS } from '../progression3d.js';
import { HOWTO } from '../unlock3d.js';
import { PHOENIX_TOTAL } from '../celestial-phoenix3d.js';
import { WHITE_HOLE } from '../celestial-whitehole3d.js';
import { XRUP } from '../skill-x-rupture3d.js';
import { PORTALS } from '../skill-twin-portals3d.js';
import { DRAGON } from '../skill-judgment-dragon3d.js';
import { ACT2 } from '../act2-flow.js';

const bicho = (id, x, z, o = {}) => ({ id, x, y: 0, z, height: 1.8, radius: .5, alive: true, pesado: false, ...o });
function tempestade(lista, fps = 60, o = {}) {
  const hits = [], ev = [], s = new StormEye({ alvos: () => lista, hit: (d, id, tipo) => hits.push([d, id, tipo]), puxa: (id, x, z) => { const t = lista.find(a => a.id === id); t.x += x; t.z += z; }, event: k => ev.push(k), ...o });
  assert.ok(s.start({ x: 0, y: 0, z: 0 }, lista[0])); for (let i = 0; i < fps * 8 && s.active; i++) s.update(1 / fps, lista[0]); return { s, hits, ev, lista };
}
const soma = (h, id) => h.filter(x => x[1] === id).reduce((n, x) => n + x[0], 0);

test('Olho da Tempestade junta o grupo, e cada um leva o dano inteiro uma vez por pulso', () => {
  const { s, hits, ev, lista } = tempestade([bicho(1, 0, 9), bicho(2, 5, 9), bicho(3, -4, 12), bicho(4, 0, 30)]);
  assert.ok(!s.active); assert.deepEqual(ev.filter(e => e !== 'pulso'), ['nasce', 'puxa', 'aperta', 'raio', 'some', 'finish']);
  assert.equal(soma(hits, 1), STORM_TOTAL); for (const i of [1, 2]) assert.ok(Math.hypot(lista[i].x - s.at.x, lista[i].z - s.at.z) < 1.6, 'puxado até o meio');
  for (const id of [2, 3]) assert.ok(soma(hits, id) >= STORM.final + 3 * STORM.pulso); assert.equal(soma(hits, 4), 0); assert.equal(lista[3].z, 30, 'quem está longe não sente');
});
test('chefe leva o dano e não sai do lugar; a parede segura puxão e raio', () => {
  const a = tempestade([bicho(1, 0, 9), bicho(9, 3, 9, { pesado: true })]); assert.equal(a.lista[1].x, 3); assert.ok(soma(a.hits, 9) >= STORM.final);
  const b = tempestade([bicho(1, 0, 9), bicho(2, 4, 9)], 60, { blocked: p => p.x > 1.9 && p.x < 2.3 }); assert.equal(b.lista[1].x, 4); assert.equal(soma(b.hits, 2), 0);
});
test('a tempestade é igual em 30, 60 e 120 quadros, e morto não leva golpe', () => {
  const r = f => { const x = tempestade([bicho(1, 0, 9), bicho(2, 5, 8)], f); return [x.hits.length, +x.lista[1].x.toFixed(2), +x.lista[1].z.toFixed(2)]; };
  assert.deepEqual(r(30), r(60)); assert.deepEqual(r(120), r(60));
  const L = [bicho(1, 0, 9), bicho(2, 1, 9, { alive: false })]; assert.equal(soma(tempestade(L).hits, 2), 0);
});
test('uma barra cheia de mana não derruba sozinha o Bispo com menos vida', () => {
  const porUso = { magic: 5 * 14, magic2: 240, magic3: PHOENIX_TOTAL + CIRCULO.dano, ultimate: WHITE_HOLE.damage, skill_x_rupture: XRUP.damage, skill_twin_portals: 2 * PORTALS.contact + 6 * PORTALS.pulse + PORTALS.finisher, skill_judgment_dragon: DRAGON.ball + DRAGON.bite + DRAGON.blast, skill_storm_eye: STORM_TOTAL };
  const melhor = Array(MANA.max + 1).fill(0); for (let m = 1; m <= MANA.max; m++) for (const k in porUso) { const c = SKILLS[k].mana; if (c <= m) melhor[m] = Math.max(melhor[m], melhor[m - c] + porUso[k]); }
  assert.ok(melhor[MANA.max] < ACT2.bossHp, 'máximo ' + melhor[MANA.max]);
  for (const k in porUso) { const r = porUso[k] / SKILLS[k].mana; assert.ok(r >= 2.7 && r <= 6, k + ' ' + r.toFixed(1) + ' por mana'); }
});
test('o poder novo está à venda e explicado; a Espada do Círculo é um aprimoramento que funciona', () => {
  assert.ok(EXTRA_SKILLS.includes('skill_storm_eye')); const i = SHOP_ITEMS.find(x => x.id === 'skill_storm_eye'); assert.ok((i.cost ?? i.price ?? i.gold) > 0 && HOWTO.skill_storm_eye.length >= 2);
  const mundo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'); assert.match(mundo, /type==='impact'&&ownedItems\.has\('magic3_plus'\)\)circleSword/); assert.ok(!/SwirlTexture|createTowerVortex/.test(mundo));
  assert.equal(saidaDaEspada(0), 0); assert.ok(saidaDaEspada(CIRCULO.abre + CIRCULO.sobe + .3) > .98); assert.ok(saidaDaEspada(9) < .01);
});
test('ruído do ciclone se repete sem emenda e o teto é contínuo', () => {
  const L = 64, d = dadosRuido(L), v = (x, y) => d[(y * L + x) * 4]; let borda = 0, dentro = 0;
  for (let i = 0; i < L; i++) { borda = Math.max(borda, Math.abs(v(0, i) - v(L - 1, i))); for (let x = 1; x < L; x++) dentro = Math.max(dentro, Math.abs(v(x, i) - v(x - 1, i))); }
  assert.ok(borda <= dentro, borda + ' > ' + dentro); for (let r = 1; r < 200; r++) assert.ok(Number.isFinite(alturaTeto(r)));
});
const TD = process.env.COMBAT_THREE_DIR;
test('os efeitos rodam sem criar objeto por quadro e saem da cena', { skip: !TD }, async () => {
  const T = await import(TD + '/build/three.module.js'), { createStormEyeVFX } = await import('../skill-storm-eye-vfx3d.js'), { createEspadaCirculo } = await import('../espada-circulo3d.js'), { createChaosVFX } = await import('../enemy2-chaos-vfx3d.js');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(), v = createStormEyeVFX(T, scene), e = createEspadaCirculo(T, scene), c = createChaosVFX(T, scene);
  const conta = () => { let n = 0; scene.traverse(() => n++); return n; }, L = [bicho(1, 0, 9)], s = new StormEye({ alvos: () => L, event: (k, d) => v.event?.(k, d) }); let bate = 0;
  e.setEspada(new T.Mesh(new T.BoxGeometry(.2, 1.7, .05), new T.MeshStandardMaterial())); const ec = createEspadaCirculo(T, scene, { bate: () => bate++ }), n0 = conta();
  s.start({ x: 0, y: 0, z: 0 }, L[0]); e.solta(1, 2); ec.solta(0, 0); for (let i = 0; i < 480; i++) { s.update(1 / 60); v.update(s, cam, 2); e.update(1 / 60); ec.update(1 / 60); c.update(1 / 60, cam, []); }
  assert.equal(conta(), n0); assert.equal(bate, 1); assert.ok(!v.root.visible && !e.root.visible && !e.ativa);
});
