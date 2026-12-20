import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { corteCaverna, relevoPendurado, abobada, TORRE } from '../dimensoes-interiores3d.js';
import { VIDA, LIMITES, createVida } from '../vida-ambiente3d.js';
import { ICE_CAVE, iceCaveWalkable, DISTORTED, INN, innWalkable } from '../snow3d.js';
import { TOWER_HALL } from '../tower3d.js';
import { REGIOES } from '../mapa-ui3d.js';

const base = process.env.COMBAT_THREE_DIR, THREE = base ? await import(base + '/build/three.module.js') : null;
const main = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 454: a caverna de gelo cobre todo o chão andável, sem fresta e com altura para o herói', () => {
  let n = 0; for (let z = ICE_CAVE.path[0].z; z > ICE_CAVE.end.z - ICE_CAVE.end.r; z -= .25) { const c = corteCaverna(z); for (let x = -13; x <= 13; x += .25) if (iceCaveWalkable(x, z)) { n++; assert(Math.abs(x - c.x) < c.w - .25, `parede dentro do caminho em ${x},${z}`); const u = Math.abs(x - c.x) / c.w, y = c.h * (1 - u ** 2.5) ** .36; assert(y > 1.9, `teto baixo em ${x},${z}: ${y}`); } }
  assert(n > 4000);
});

test('Mod 454: o mundo pendurado fica alto sobre a arena e a serra se abre na direção do portal', () => {
  for (let a = 0; a < 6.28; a += .1) for (let d = 0; d <= DISTORTED.floor.r; d += 2) assert(relevoPendurado(Math.sin(a) * d, Math.cos(a) * d) < 9);
  const media = centro => { let s = 0; for (let i = -5; i <= 5; i++) { const a = centro + i * .04; s += relevoPendurado(Math.sin(a) * 75, -Math.cos(a) * 75); } return s / 11; };
  assert(media(0) < media(Math.PI / 2) && media(0) < media(Math.PI)); assert(DISTORTED.portal.z < 0);
});

test('Mod 454: a abóbada da torre fecha acima do salão inteiro', () => { for (let d = 0; d < TOWER_HALL.r; d += .5) assert(abobada(d) > TORRE.ombro); assert(TORRE.apotema > TOWER_HALL.r); });

test('Mod 454: as mesas da estalagem são sólidas e o caminho da porta ao quarto continua livre', () => {
  for (const t of INN.tables) assert(!innWalkable(t.x, t.z));
  const rota = [INN.spawn.hall, { x: 2.4, z: -.2 }, INN.stairsUp, { x: INN.stairs.x, z: INN.stairs.z1 }, { x: INN.stairs.x, z: INN.roomDoor.z }];
  for (let i = 1; i < rota.length; i++) for (let k = 0; k <= 1; k += .05) { const x = rota[i - 1].x + (rota[i].x - rota[i - 1].x) * k, z = rota[i - 1].z + (rota[i].z - rota[i - 1].z) * k; assert(innWalkable(x, z), x.toFixed(1) + ',' + z.toFixed(1)); }
});

test('Mod 454: toda região do mapa tem bichos, e nenhum aparece dentro das dimensões', () => {
  for (const r of REGIOES) assert(VIDA[r.id]?.ave, r.nome); assert(!VIDA.inverno.borboleta && !VIDA.deserto.salto);
  assert.match(main, /vida\.update\(dt,t,player\.position,\{dia:1-night,oculto:voidMode/);
});

test('Mod 454: o bando cisca, foge do herói e some; nada passa do limite nem pisa onde não pode', { skip: !THREE }, () => {
  let s = 7; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, voos = [];
  const v = createVida(THREE, { chao: () => 0, livre: x => x > -8, regiao: () => 'eldoria', aleatorio: r, aoVoar: d => voos.push(d) }), p = { x: 0, z: 0 }; let t = 0;
  for (let i = 0; i < 1200; i++) v.update(.033, t += .033, p); assert(v.bandos.length > 0 && v.bandos.length <= LIMITES.bandos);
  for (const b of v.bandos) for (const a of b.aves) assert(a.x > -8 && a.y >= 0); for (const k of ['borboleta', 'salto']) assert(v.soltos[k].length > 0 && v.soltos[k].length <= LIMITES[k === 'salto' ? 'saltos' : 'borboletas']);
  const b = v.bandos[0], antes = voos.length; p.x = b.x; p.z = b.z; v.update(.033, t += .033, p); assert.equal(voos.length, antes + 1); for (let i = 0; i < 60; i++) v.update(.033, t += .033, p); for (const a of b.aves) assert(a.y > 1.5); for (let i = 0; i < 240; i++) v.update(.033, t += .033, p); assert(!v.bandos.includes(b));
  v.update(.033, t, p, { oculto: true }); assert(!v.grupo.visible && !v.bandos.length && !v.soltos.salto.length);
  const q = createVida(THREE, { chao: () => 0, livre: () => false, regiao: () => 'eldoria', aleatorio: r }); for (let i = 0; i < 300; i++) q.update(.1, i * .1, p); assert(!q.bandos.length && !q.soltos.borboleta.length);
});

test('Mod 454: coelho e pássaro dourado não nascem na areia nem na neve', async () => {
  const { habitatOk } = await import('../fauna3d.js'), i = main.indexOf('function faunaBiome(x,z){'), fim = main.indexOf('\n}', i) + 2;
  const { regiaoDe } = await import('../mapa-ui3d.js');
  const bioma = new Function('regiaoDe', `const voidMode=false,inJourney=()=>false,terrain3D={boundaryDistance:()=>-5},VILLAGE_CENTER={x:0,z:-9999},treeObstacles=[];${main.slice(i, fim)};return faunaBiome`)(regiaoDe);
  const ctx = { biome: bioma, water: () => -1, road: () => false, lava: () => 0, blocked: () => false };
  for (const [x, z] of [[850, 800], [1800, 600], [400, 1000], [600, -1200]]) for (const k of ['coelho', 'dourado', 'grilo']) assert(!habitatOk(k, x, z, ctx), `${k} em ${x},${z}`);
  assert.equal(bioma(600, -1200), 'serra'); assert.equal(bioma(0, 20), 'prado');
});

test('Mod 454: dois toques no portal fazem uma passagem só', () => {
  const i = main.indexOf('let veilGoing=false;'), fim = main.indexOf('\n', main.indexOf('function travelVeil', i)), fila = []; let n = 0;
  const veu = new Function('document', 'setTimeout', main.slice(i, fim) + ';return travelVeil')({ getElementById: () => null }, f => fila.push(f));
  veu(() => n++); veu(() => n++); while (fila.length) fila.shift()(); assert.equal(n, 1); veu(() => n++); while (fila.length) fila.shift()(); assert.equal(n, 2);
  assert.match(main, /towerPortal\.visible&&!pack&&!act1Busy\(\)&&d\(c,3\)\)return 'SUBIR AO '/);
});
