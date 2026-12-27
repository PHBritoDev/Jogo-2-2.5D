// Mod 421 — Ato II · A Brasa (brasa3d.js): lugares alcançáveis na estrada e em Cinzária, props que não fecham o caminho,
// falas sem nome fixo e o mundo ligado (estado salvo, rótulos, sino no fim, cidade engolida).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as B from '../brasa3d.js';
import { inJourney, journeyBlocked, journeyHeight, ROUTE, TRAIL2, CITY2, CITY_PROPS, polyProject } from '../jornada3d.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname]) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const cum = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const ROUTE_CUM = cum(ROUTE), TRAIL_CUM = cum(TRAIL2);
const walk = p => inJourney(p.x, p.z) && !journeyBlocked(p.x, p.z, 99) && journeyHeight(p.x, p.z) !== null;

test('Mod 421: quem fala e onde se anda no Ato II fica em chão caminhável da jornada', () => {
  const spots = [B.CRUZES, B.FAMILIA, B.FAMILIA.dario, B.FAMILIA.bela, B.FAMILIA.chair, ...B.FAMILIA.foes, B.MIRANTE, B.MIRANTE.mira, B.FORJA, B.FORJA.anvil, B.MARCO.anselmo,
    B.TORRE.ring, B.SOCORRO, B.TITO, B.SACO, B.FAMILIA_CIDADE.dario, B.FAMILIA_CIDADE.bela, B.FAMILIA_CIDADE.chair, ...B.ESTATUAS, ...B.BRASA_READABLES, ...B.BRASA_EVENTS];
  for (const p of spots) assert.ok(walk(p), 'fora do chão: ' + JSON.stringify(p).slice(0, 80));
});

test('Mod 421: os lugares seguem a estrada em ordem, com no máximo ~300 m sem nada', () => {
  const s = [B.CRUZES, B.FAMILIA, B.MIRANTE, B.FORJA, B.MARCO, { x: CITY2.x, z: CITY2.z }].map(p => polyProject(p.x, p.z, ROUTE, ROUTE_CUM));
  for (let i = 1; i < s.length; i++) { assert.ok(s[i].s > s[i - 1].s, 'fora de ordem: ' + i); assert.ok(s[i].s - s[i - 1].s < 300, 'trecho vazio de ' + Math.round(s[i].s - s[i - 1].s) + ' m'); }
  assert.ok(s[0].s < 200, 'o primeiro evento vem logo depois da Garganta');
  for (const p of [B.CRUZES, B.FAMILIA, B.MIRANTE, B.MARCO]) assert.ok(s[0] && polyProject(p.x, p.z, ROUTE, ROUTE_CUM).d < 14, 'longe da estrada');
  assert.ok(polyProject(B.SACO.x, B.SACO.z, TRAIL2, TRAIL_CUM).d < 3, 'o saco do Tito fica na trilha das pegadas');
});

test('Mod 421: as estátuas de cinza ficam nas portas, olhando para a praça, sem cair na rua principal', () => {
  assert.equal(B.ESTATUAS.length, 6);
  for (const e of B.ESTATUAS) {
    const d = Math.hypot(e.x - CITY2.x, e.z - CITY2.z); assert.ok(d > 12 && d < CITY2.r - 6, e.id);
    assert.ok(Math.abs(e.z - CITY2.z) > 5.2, 'na rua principal: ' + e.id);
    const yaw = Math.atan2(CITY2.x - e.x, CITY2.z - e.z); assert.ok(Math.abs(Math.atan2(Math.sin(yaw - e.yaw), Math.cos(yaw - e.yaw))) < .01, 'não olha a fonte: ' + e.id);
  }
  assert.ok(Math.hypot(B.TORRE.ring.x - CITY_PROPS.tower.x, B.TORRE.ring.z - CITY_PROPS.tower.z) < 4.5, 'o ponto de tocar o sino fica ao pé da torre');
});

test('Mod 421: falas do Ato II têm pedido concreto, a pergunta do ato, a memória e nenhum nome fixo', () => {
  const lines = [...B.familiaBarkLines(), ...Object.values(B.FAMILIA_LINES).flat(), ...B.miraMiranteLines(), ...Object.values(B.ANSELMO_LINES).flat(), ...B.forjaMemoryLines(),
    ...Object.values(B.SOCORRO_LINES).flat(), ...Object.values(B.TITO_LINES).flat()];
  const t = lines.map(l => l.text).join(' \n ') + B.BRASA_READABLES.map(r => r.text).join(' ') + B.BRASA_EVENTS.map(e => e.line).join(' ');
  for (const re of [/A Lira está viva\?/, /Em Cinzária, todo mundo está/, /comadre de fogueira/, /Eu não vou\. Queima/, /ISAURA/, /Cento e dez anos/, /Coliseu/, /Deitar e não acordar/,
    /Joana, da casa da estalagem/, /a mão esquerda dela/, /A menina da fita/, /Viva viva/, /VELA DO MÊS|vela do mês/i, /Quem tocou por ele foi o Arauto/, /NÃO CHAMA MAIS/])
    assert.match(t, re);
  assert.doesNotMatch(t, /Paulo|me ajude, herói/i);
  for (const l of lines) assert.ok(l.who && l.text && l.text.length < 200, 'fala grande ou sem quem fala: ' + l.text);
});

test('Mod 421: props do Ato II — sólidos não fecham a estrada; a cidade engolida troca a praça pela crosta e pela torre', { skip: !THREE && 'three.js indisponível (defina COMBAT_THREE_DIR)' }, () => {
  const ctx = new Proxy({}, { get: (o, k) => k === 'measureText' ? () => ({ width: 40 }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {} , set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }) };
  const W = B.createBrasaProps(THREE, { heightAt: (x, z) => journeyHeight(x, z) ?? 0 });
  assert.ok(W.solids.length > 30);
  for (let s = 0; s < ROUTE_CUM[ROUTE_CUM.length - 1]; s += 1.5) {
    let i = 1; while (i < ROUTE_CUM.length - 1 && ROUTE_CUM[i] < s) i++;
    const a = ROUTE[i - 1], b = ROUTE[i], t = (s - ROUTE_CUM[i - 1]) / Math.max(1e-6, ROUTE_CUM[i] - ROUTE_CUM[i - 1]), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    assert.ok(!W.solidAt(x, z, .45), 'prop na estrada em ' + x.toFixed(1) + ',' + z.toFixed(1));
  }
  for (const p of [B.FAMILIA.dario, B.MIRANTE.mira, B.TORRE.ring, B.SOCORRO, B.TITO, B.SACO]) assert.ok(!W.solidAt(p.x, p.z, 0), 'preso num prop: ' + JSON.stringify(p));
  assert.equal(W.buried.visible, false); assert.equal(W.city.visible, true);
  const tw = CITY_PROPS.tower; assert.ok(!W.solidAt(tw.x, tw.z, 0), 'torre enterrada só bloqueia depois do fim');
  W.setCityGone(true); assert.equal(W.buried.visible, true); assert.equal(W.city.visible, false); assert.ok(W.solidAt(tw.x, tw.z, 0), 'a torre de fora bloqueia');
  W.setFamily('city'); assert.equal(W.cadeiraEstrada.visible, false);
  delete globalThis.document;
});

test('Mod 421: o mundo liga o Ato II (estado salvo, rótulos, sino da torre, Mira, cidade engolida) e o roteiro antigo saiu', () => {
  const w = read('mundo-3d-prototype.js');
  for (const re of [/createBrasaProps\(THREE/, /BRASA_STORE='seven-sins-3d-brasa-v1'/, /function updateBrasa\(/, /return brasaLabel\(\);/, /return brasaInteract\(l\);/, /'TOCAR O SINO'/, /'PEGAR O SACO'/,
    /brasaWorld\.setCityGone\(act2Abyss\)/, /brasaWorld&&inJourney\(x,z\)&&brasaWorld\.solidAt\(x,z\)/, /goldScene\(\{socorro:st\.socorro>=1\}\)/, /afterVorgazhekScene\(\{familia:st\.familia>=3,socorro:st\.socorro>=1\}\)/,
    /questStep=15;act1Sub=0;/, /lutaComFala\(familiaBarkLines\(\),\{rig:'bandit',profile:'bandit1',hp:ROAD\.banditHp\*COBRADOR_VIDA\[2\],spots:FAMILIA\.foes/])
    assert.match(w, re);
  for (const re of [/banditScene\b(?!4)/, /rivalDefeatScene/, /case 'buraco-negro'/, /case 'sombra-no-ceu'/, /bishop4Sky/, /function rivalDown/]) assert.doesNotMatch(w, re);
  assert.match(w.slice(w.indexOf('function startBishop2Dimension'), w.indexOf('function startBishop2Dimension') + 400), /enterDimension|startDimensionBattle|const back=/); assert.doesNotMatch(w, /spendHeart|heartState/, 'Mod 479: os corações saíram');
  assert.match(read('audio3d.js'), /bell\(k = 1\)/);
});
