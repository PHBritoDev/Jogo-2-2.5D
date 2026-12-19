import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/* Mod 446: as ações de cena passam por todos os atos, um de cada vez, e o primeiro que reconhece o nome responde.
   Com nome repetido, a manhã do Ato I nunca nascia e a Mira do Ato III nunca ia embora. */
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8').split('\n');
const acts = new Map(); let cur = null;
for (const l of src) {
  const m = /^function (\w*[sS]toryDo\w*)\(/.exec(l);
  if (m) { cur = new Set(); acts.set(m[1], cur); } else if (/^}/.test(l)) cur = null;
  if (cur) for (const c of l.matchAll(/case '([^']+)'/g)) cur.add(c[1]);
}

test('Mod 446: nenhuma ação de cena tem o mesmo nome em dois atos', () => {
  assert.ok(acts.size >= 8, 'tratadores encontrados: ' + [...acts.keys()]);
  const dono = new Map(), rep = [];
  for (const [fn, set] of acts) for (const id of set) { if (dono.has(id)) rep.push(id + ': ' + dono.get(id) + ' e ' + fn); else dono.set(id, fn); }
  assert.deepEqual(rep, []);
});

test('Mod 446: o amanhecer do Ato I é do Ato I, e a saída da Mira no Ato III é do Ato III', () => {
  assert.ok(acts.get('storyDo').has('amanhecer'));
  for (const id of ['ato3-amanhecer', 'ato3-mira-parte', 'ato3-anjo-cura', 'ato3-anjo-chega']) assert.ok(acts.get('storyDo3').has(id), id);
  assert.ok(acts.get('storyDo7').has('ato7-anjo-chega'));
});

test('Mod 446: no Marco, quem é cobrado é gente da vila, a Nyra fala por si e o Edrik de ouro não sai andando', () => {
  const w = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const cast = w.slice(w.indexOf('const DEBTOR_CAST='), w.indexOf('function addStrawHat'));
  assert.equal((cast.match(/variant:'/g) || []).length, 4); assert.match(cast, /EDRIK_LOOK,\{sex:'girl'/);
  const spots = eval(w.match(/const DEBTOR_SPOTS=(\[\[.*?\]\]);/)[1]); assert.equal(spots.length, 5);
  assert.match(w, /case 'edrik-cai':edrikFalls\(\)/); assert.match(w, /turnGold\(e\);e\.statue=true/); assert.match(w, /if\(!v\.go&&!v\.statue\)/);
  const road = readFileSync(new URL('../prologue-road-flow.js', import.meta.url), 'utf8');
  for (const l of road.split('\n').filter(l => /say\(T\.nyra/.test(l))) for (const m of l.matchAll(/say\(T\.nyra, '[^']*', \{ actor: '(\w+)' \}/g)) assert.equal(m[1], 'menina');
});
