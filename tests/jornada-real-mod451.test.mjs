import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROUTE, DETOURS, CITY_ROAD, FROM_CITY, DOJO, THRONE } from '../sakura-route3d.js';
import { CEREJEIRAS, OLEOS, TRENO, POSTO, FUGITIVOS } from '../gelo3d.js';
import { inDeep, DEEP_PATH, DEEP_SITES, DEEP_EVENTS, DEEP_ARRIVAL, pathQuery } from '../desert-deep3d.js';
import { guiaNaRota } from '../rio-vendido3d.js';
import { nodes, supported, inBasin } from '../volcano-cave-layout.js';
import { ROUTE as JORNADA, TRAIL2 } from '../jornada3d.js';

const main = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
/** Anda pela bússola como um jogador: sempre em linha reta para onde ela aponta. */
function segue(rota, adiante, passo = 1) {
  let p = { x: rota[0].x, z: rota[0].z }; const fim = rota[rota.length - 1], trilha = [p];
  for (let n = 0; n < 20000 && Math.hypot(fim.x - p.x, fim.z - p.z) > adiante; n++) { const g = guiaNaRota(rota, p.x, p.z, adiante), d = Math.hypot(g.x - p.x, g.z - p.z) || 1; p = { x: p.x + (g.x - p.x) / d * passo, z: p.z + (g.z - p.z) / d * passo }; trilha.push(p); }
  return trilha;
}
const perto = (trilha, a) => Math.min(...trilha.map(p => Math.hypot(p.x - a.x, p.z - a.z)));

test('Mod 451: o deserto do Ato VI não invade a estrada de Invernália', () => {
  for (const r of [ROUTE, CITY_ROAD, FROM_CITY, ...DETOURS.map(d => d.points)]) for (let i = 1; i < r.length; i++) for (let k = 0; k <= 20; k++) {
    const x = r[i - 1].x + (r[i].x - r[i - 1].x) * k / 20, z = r[i - 1].z + (r[i].z - r[i - 1].z) * k / 20;
    assert(!inDeep(x, z, 200), `deserto (ou o Monstro de Areia) em ${x.toFixed(0)},${z.toFixed(0)}`);
  }
  for (const [x, z] of DEEP_PATH) assert(inDeep(x, z), 'a travessia do Ato VI continua no deserto');
  for (const p of [DEEP_ARRIVAL, DEEP_SITES.statue, ...DEEP_EVENTS]) assert(inDeep(p.x, p.z));
});
test('Mod 451: quem segue a bússola do Ato III passa pelos encontros da estrada', () => {
  const ida = segue(FROM_CITY.concat(ROUTE.slice(0, 24)), 32), volta = segue(ROUTE.slice(24, 63), 32);
  for (const [n, p] of Object.entries({ CEREJEIRAS, OLEO1: OLEOS[0] })) assert(perto(ida, p) < 14, n + ' a ' + perto(ida, p).toFixed(0) + ' m');
  for (const [n, p] of Object.entries({ OLEO2: OLEOS[1], TRENO, POSTO, FUGITIVOS: FUGITIVOS[0] })) assert(perto(volta, p) < 14, n + ' a ' + perto(volta, p).toFixed(0) + ' m');
  assert(perto(ida, DOJO) < 33 && perto(volta, THRONE) < 33);
});
test('Mod 451: dentro do vulcão a bússola não manda o herói para o abismo', () => {
  const nomes = main.match(/VULCAO_TRILHA=\[([^\]]+)\]/)[1].split(',').map(s => s.replace(/'/g, '')), rota = nomes.map(n => ({ x: nodes[n][0], z: nodes[n][1] }));
  for (const p of segue(rota, 9, .5)) assert(supported(p.x, p.z) || inBasin(p.x, p.z), `sem chão em ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
});
test('Mod 451: a bússola do Ato II vai pela estrada até a boca do vulcão', () => {
  const c = JORNADA.findIndex(([x]) => x < -1206), rota = JORNADA.slice(0, c + 1).concat(TRAIL2).map(([x, z]) => ({ x, z })), t = segue(rota, 32);
  assert(t.length > 1000 && t.length < 2400);
  assert(main.includes("mark(act2Guia(px,pz,true))") && main.includes('act2Guia(px,pz,false)'));
});
test('Mod 451: o jogo guarda e devolve o lugar do herói', () => {
  assert(main.includes("LUGAR_STORE='seven-sins-3d-lugar-v1'"), 'o prefixo seven-sins- faz o botão de reiniciar apagar também esta chave');
  assert(/function voltaAoLugar\(\)/.test(main) && /function guardaLugar\(\)/.test(main) && main.includes("addEventListener('pagehide',guardaLugar)"));
  assert(main.includes('roadLostAt'), 'prólogo: quem recarrega antes das asas volta ao prado');
});
test('Mod 451: a lista de ossos da pose não vai para o userData (o clone copiaria só o texto dela)', () => {
  assert(!main.includes('userData.poseRig')); assert(main.includes('const poseRigs=new WeakMap()'));
});
test('Mod 451: quem anda pela trilha do deserto encontra todas as descobertas', () => {
  for (const e of DEEP_EVENTS) assert(pathQuery(e.x, e.z).d < e.r - 6, e.id + ' a ' + pathQuery(e.x, e.z).d.toFixed(0) + ' m da trilha, raio ' + e.r);
});
test('Mod 451: a conversa com a Ganância usa o lugar dela, não o do chefe anterior', () => {
  assert(main.includes("heroiPerto(squadSq()?.actors.find(a=>a.alive)||arenaSpots('greed').boss,5.6)")); assert(!main.includes('heroiPerto(enemy.position,5.6);/* Mod 449: conversa de perto'));
  assert(main.includes('questStep>=ACT5N.step&&questStep!==FINALE.done'), 'a bússola do Ato VII não pode ser apagada pelo arco final antigo');
});
test('Mod 451: fechar o jogo no Ato VII (ou depois de zerar) não volta para o começo dele', async () => {
  const { migrateProgress, LAST_STEP } = await import('../act1-flow.js'), { ACT7N } = await import('../act7-flow.js');
  assert.equal(LAST_STEP, ACT7N.done);
  for (let s = 0; s <= ACT7N.done; s++) assert.equal(migrateProgress({ version: 6, act1Rev: 2, questStep: s, act1Sub: 1 }).questStep, s === 29 ? 30 : s); // Mod 556: quem estava na porta da Ganância vai primeiro para o dragão
  assert.equal(migrateProgress({ version: 6, act1Rev: 2, questStep: 34, act1Sub: 0, finaleClaimed: true }).act1Sub, 2); assert.equal(migrateProgress({ version: 6, act1Rev: 2, questStep: 34, act1Sub: 0 }).act1Sub, 0);
  assert.equal(migrateProgress({ version: 6, act1Rev: 2, questStep: 99 }).questStep, ACT7N.done);
});
test('Mod 451: os Cobradores ficam mais fortes a cada ato', () => {
  const m = main.match(/COBRADOR_VIDA=Object\.freeze\(\{2:([\d.]+),3:([\d.]+),5:([\d.]+),6:([\d.]+)\}\)/); assert(m);
  const v = m.slice(1).map(Number); for (let i = 1; i < v.length; i++) assert(v[i] > v[i - 1]);
  assert.equal(main.split('ROAD.banditHp*COBRADOR_VIDA[').length - 1, 3, 'a estrada do Ato I, o desertor e a água (Mod 500: o Ato III não tem mais Cobradores)');
});
