import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../gelo3d.js';
import { BOSS_TALK } from '../boss-taunts3d.js';

const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const linha = re => src.split('\n').filter(l => re.test(l)).join('\n');

test('Mod 447: todo Bispo que cai na campanha tem a cena da queda', () => {
  for (const [fn, cena] of [['vorgazhekSquadDone', 'vorgazhekDefeatScene'], ['zarkhaelSquadDone', 'zarkhaelDefeatScene'], ['veraxionSquadDone', 'veraxionDefeatScene']]) {
    const i = src.indexOf('function ' + fn + '('); assert.ok(i > 0, fn);
    assert.ok(src.slice(i, src.indexOf('\nfunction ', i + 10)).includes(cena + '()'), fn + ' não toca ' + cena);
  }
});

test('Mod 447 (N3): o Arauto e o vigia falam durante a luta, frases curtas e sem repetição', () => {
  const vistas = new Set();
  for (const k of ['vhazrael', 'vorgazhek', 'zarkhael', 'veraxion']) for (const tipo of ['start', 'dodge', 'heroHit', 'block', 'hurtHero', 'heroLow', 'repeat', 'fury', 'nearDeath']) {
    const L = BOSS_TALK[k].lines[tipo]; assert.ok(L && L.length >= 2, k + ' ' + tipo);
    for (const t of L) { assert.ok(t.length <= 60, t); assert.ok(!vistas.has(t), 'repetida: ' + t); vistas.add(t); }
  }
});

test('Mod 447: o povo da escada fica em cima do degrau, com espaço para os pés atrás', () => {
  for (const k of G.AJOELHADOS) {
    const dentro = ((k.z - G.ESCADA.z0) / G.DEGRAU.fundo + .5) % 1 * G.DEGRAU.fundo;
    assert.ok(dentro > .4 && dentro < .75, k.id + ' na beira do degrau: ' + dentro.toFixed(2));
    assert.ok(Math.abs(k.y - (G.ESCADA.y0 + .2 * (k.z - G.ESCADA.z0) + .34)) < .2, 'altura longe da escada: ' + k.id);
    assert.ok(k.variant, 'sem roupa própria: ' + k.id);
  }
});

test('Mod 447: a Mira não some no começo da conversa nem volta depois de partir', () => {
  assert.match(linha(/brasaMira\.brasaMirante&&!brasaMira\.leaving/), /!brasaMira\.falando/);
  assert.match(linha(/geloMira\.tag==='estrada'&&!geloMira\.leaving/), /!geloMira\.falando/);
  assert.match(linha(/const wantM=want&&/), /!geloMiraGone/);
  assert.match(linha(/case 'ato3-mira-parte'/), /geloMiraGone=true/);
});

test('Mod 447: quem provoca a luta na estrada já está lá quando fala', () => {
  for (const f of ['familiaBarkLines()', 'desertorBarkLines()', 'aguaBarkLines()', 'bark()']) assert.ok(src.includes('lutaComFala(' + f), f);
  assert.match(linha(/^function lutaComFala/), /startPack\(\{\.\.\.o,hold:true\}\)/);
});
