import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import { GOLPES, SEQUENCIAS, BANDIT, BANDIT_R, BANDIT_P, escolheSequencia } from '../bandit-squad3d.js';
import { COBRADORES, escalaCobradores, ehCobrador } from '../cobradores3d.js';
const world = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), rt = fs.readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8'), vfx = fs.readFileSync(new URL('../slash-vfx3d.js', import.meta.url), 'utf8'), dash = fs.readFileSync(new URL('../dash-streak3d.js', import.meta.url), 'utf8');
const TIPOS = ['bandit', 'banditR', 'banditP'], existe = f => fs.existsSync(new URL('../' + f.replace('./', ''), import.meta.url));

function luta(n, seed, s = 25) {
  const L = { golpes: 0, dano: 0, seqs: new Set(), quem: new Set(), inv: 0, max: 0, parado: 0, colados: 0, am: 0 }, heroi = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true, priority: 1, iframes: false };
  const sq = new Enemy1Squad({ seed, damageTarget: (id, d) => { L.golpes++; L.dano += d; return 'hit'; }, event: (k, d) => { if (k === 'windup' && d.move) { L.seqs.add(d.actor.kind + '.' + d.move.id); L.quem.add(d.actor.id); } if (k === 'dashStart') L.inv++; } });
  sq.setTargets([heroi]); sq.spawn(escalaCobradores(n).map((kind, i) => ({ x: Math.sin(i * 1.3) * 5, z: -8 + Math.cos(i * 1.3) * 2, kind }))); let p = 0;
  for (let i = 0; i < s * 60; i++) { sq.update(1 / 60); const m = sq.actors.filter(a => a.act && a.act.token === 'melee').length; L.max = Math.max(L.max, m); p = m ? 0 : p + 1 / 60; if (i > 300) L.parado = Math.max(L.parado, p);
    if (i > 300 && i % 15 === 0) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { L.am++; if (Math.hypot(sq.actors[a].x - sq.actors[b].x, sq.actors[a].z - sq.actors[b].z) < 1) L.colados++; } }
  L.magias = sq.spells.length; return L;
}

test('três Cobradores com corpo, espada, golpes e sequências diferentes; os arquivos existem', () => {
  assert.deepEqual(Object.keys(COBRADORES), [...TIPOS, 'mestra', 'campeao'], 'Mod 549: a Mestra do dojo usa o mesmo corpo de luta'); assert.equal(new Set(TIPOS.map(t => COBRADORES[t].espada)).size, 3, 'uma espada para cada'); assert.ok(TIPOS.every(ehCobrador)); assert.ok(!ehCobrador('e2'));
  for (const t of TIPOS) { const C = COBRADORES[t]; for (const f of [C.corpo, C.clipes, C.espada]) assert.ok(existe(f), f);
    for (const [nome, lista] of Object.entries(SEQUENCIAS[t])) for (const g of lista) assert.ok(GOLPES[t][g], t + '.' + nome + ' usa golpe inexistente ' + g);
    for (const g of Object.values(GOLPES[t])) for (const h of g.hits) assert.ok(h.t > .2 && h.t < g.dur, 'todo corte dá aviso e cai dentro do golpe');
    assert.ok(Math.min(...GOLPES[t].gancho.hits.map(h => h.t)) >= .28, 'o primeiro corte é legível'); }
  assert.ok(BANDIT_R.speed.run > BANDIT.speed.run && BANDIT.speed.run > BANDIT_P.speed.run); assert.ok(BANDIT_P.poise > BANDIT.poise && BANDIT.poise > BANDIT_R.poise);
  assert.deepEqual(new Set(escalaCobradores(3)).size, 3, 'num grupo de três ninguém é igual');
});

test('a sequência muda com a situação e não se repete em seguida', () => {
  const meio = () => .5; for (const t of TIPOS) { assert.equal(escolheSequencia(t, { defendendo: true }, null, meio), 'quebra'); assert.equal(escolheSequencia(t, { recuperando: true }, null, meio), 'castigo'); assert.equal(escolheSequencia(t, { fugindo: true }, null, meio), 'curta'); assert.notEqual(escolheSequencia(t, {}, 'pressao', meio), 'pressao'); }
});

test('sozinho ele ataca de verdade: sem ficar parado nem só recuar', () => {
  for (const seed of [1, 2, 3, 4]) { const L = luta(1, seed); assert.ok(L.golpes >= 12, 'golpes: ' + L.golpes); assert.ok(L.parado < 2.5, 'maior pausa ' + L.parado.toFixed(1) + ' s (antes passava de 14 s)'); assert.ok(L.inv >= 1); assert.ok(L.seqs.size >= 3); }
});

test('em grupo: revezam, abrem a roda, investem e nunca passam de dois golpes ao mesmo tempo', () => {
  for (const n of [3, 5]) for (const seed of [1, 2, 3, 4]) { const L = luta(n, seed); assert.ok(L.max <= 2); assert.equal(L.magias, 0); assert.ok(L.quem.size >= (n === 5 ? 3 : 2), 'atacantes: ' + L.quem.size); assert.ok(L.inv >= 4, 'investidas: ' + L.inv); assert.ok(L.colados / L.am < .04, 'ninguém empilhado'); assert.ok(L.dano >= 90 && L.dano <= 500, 'Mod 517 apertou, mas sem virar muro: ' + L.dano); }
});

test('efeitos: rastro na lâmina, golpe final diferente, investida com cor própria e tingimento mantido na cópia', () => {
  for (const t of TIPOS) { assert.match(vfx, new RegExp('\\b' + COBRADORES[t].rastro + ': \\{')); assert.match(vfx, new RegExp('\\b' + COBRADORES[t].rastro + 'F: \\{')); assert.match(dash, new RegExp('\\b' + t + ': \\[')); }
  assert.match(rt, /if \(b\.fio\) cobradorSlashes\(b, a\);/); assert.match(rt, /c\.onBeforeCompile = mt\.onBeforeCompile; c\.customProgramCacheKey = mt\.customProgramCacheKey;/); assert.match(world, /ehCobrador\(a\.kind\)&&d\.move\)for\(const h of d\.move\.hits\)worldAudio\.cue/);
});

test('o anjo e as vítimas deformados saíram do jogo; no vulcão ficou gente da vila', () => {
  for (const f of ['Anjo-rig.glb', 'Vitima-rig.glb']) assert.ok(!existe(f), f); for (const f of ['mundo-3d-prototype.js', 'galaxies-cinematic-models.js']) assert.doesNotMatch(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /['"]\.?\/?(Anjo|Vitima)-rig\.glb/, f);
  const v = world.slice(world.indexOf('function spawnVolcanoVictims()'), world.indexOf('function clearVolcanoVictims()')); assert.match(v, /townsfolkVariant\(\{sex:i%2\?'woman':'man'/); assert.match(v, /name==='queda'/); assert.doesNotMatch(world, /new THREE\.TorusGeometry\(\.17,\.03,6,16\),tfMat\(0x2a1a14\)/, 'cinto do chefe montado por código saiu');
});
