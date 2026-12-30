import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DEMONIOS_ESTRADA, ESPECIES, lutaPerto, rigsDa, vencidasValidas, naEstrada, RAIO_AVISTA, RAIO_CARREGA, RAIO_FUGA } from '../demonios-estrada.js';
import { Enemy1Squad } from '../enemy1-squad3d.js';
import '../enemy2-squad3d.js'; import '../enemy3-squad3d.js'; import '../enemy4-squad3d.js';
import { DEMON1_MOVES } from '../demon1-combat3d.js';
import { killReward } from '../progression3d.js';
import { etapas } from '../tools/seguranca/tabelas.mjs';
import { EXTRA_RE } from '../conta-nuvem.js';
const jogo = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('os quatro demônios lutam na estrada, em três atos, sem repetir formação', () => {
  const vezes = {}; for (const e of DEMONIOS_ESTRADA) for (const k of new Set(e.foes.map(f => f.kind))) vezes[k] = (vezes[k] || 0) + 1;
  for (const k of Object.keys(ESPECIES).filter(k => !ESPECIES[k].chefe)) assert.ok(vezes[k] >= 3, k + ' em ' + vezes[k] + ' lutas');
  assert.equal(new Set(DEMONIOS_ESTRADA.map(e => e.rota)).size, 3, 'o Ato III tem as próprias lutas (gelo3d.js e cerco3.js)');
  const f = DEMONIOS_ESTRADA.map(e => e.foes.map(x => x.kind).sort().join('+')); assert.equal(new Set(f).size, f.length, f.join(' '));
  assert.equal(new Set(DEMONIOS_ESTRADA.map(e => e.id)).size, DEMONIOS_ESTRADA.length);
  assert.ok(DEMONIOS_ESTRADA.some(e => e.foes.length === 4 && new Set(e.foes.map(x => x.kind)).size === 4), 'os quatro juntos');
});
test('cada demônio só aparece na estrada depois de apresentado na história', () => {
  const primeiro = { common: 0, e2: 0, e3: 0, e4: 0 }, ordem = ['cartas', 'via', 'rio']; // o Ato III apresenta o Demônio 3; desde o Mod 507 a estrada do tribunal já é vigiada pelos guardas da torre (Demônio 4)
  for (const e of DEMONIOS_ESTRADA) for (const f of e.foes) assert.ok(ordem.indexOf(e.rota) >= primeiro[f.kind], e.id + ' ' + f.kind);
});
test('falas curtas, com motivo, e final para cada luta', () => {
  for (const e of DEMONIOS_ESTRADA) { assert.ok(e.falas.length >= 1 && e.falas.length <= 6, e.id); for (const l of e.falas) assert.ok(l.who && l.text.length <= 110, l.text); assert.ok(e.fim && e.pergunta && e.moedas > 0); }
});
test('distâncias: carrega antes de avistar e só desiste bem longe; lutas não se encostam', () => {
  assert.ok(RAIO_CARREGA > RAIO_AVISTA * 2 && RAIO_FUGA > RAIO_CARREGA);
  for (const a of DEMONIOS_ESTRADA) for (const b of DEMONIOS_ESTRADA) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > RAIO_FUGA, a.id + ' × ' + b.id);
  for (const e of DEMONIOS_ESTRADA) for (const f of e.foes) assert.ok(Math.hypot(f.x - e.x, f.z - e.z) < 14, e.id);
});
test('luta vencida não volta, e o progresso salvo só aceita ids conhecidos', () => {
  const e = DEMONIOS_ESTRADA[0]; assert.equal(lutaPerto(e.rota, [], e), e); assert.equal(lutaPerto(e.rota, [e.id], e), null); assert.equal(lutaPerto('rio', [], e), null);
  assert.deepEqual(vencidasValidas(['xx', e.id, e.id, 5, null]), [e.id]); assert.deepEqual(vencidasValidas('x'), []);
  assert.deepEqual(rigsDa(DEMONIOS_ESTRADA.find(x => x.id === 'rio-sobraram')).sort(), ['demonio2', 'demonio3', 'enemy1', 'enemy4']);
  for (const k of ['brasa', 'gelo', 'cartas', 'via', 'rio']) assert.match('seven-sins-3d-' + k + '-v1', EXTRA_RE, 'guardado no progresso do ato, que a conta já aceita');
});
test('a conta aceita o que se ganha: sobra teto em todas as etapas', () => {
  const st = { road3: 15, road4: 21, via5: 25, rio6: 27 }, T = etapas(); let xp = 0, ouro = 0;
  for (const e of DEMONIOS_ESTRADA) { xp += 15; ouro += e.moedas; for (const f of e.foes) { const r = killReward(ESPECIES[f.kind].perfil); xp += r.xp; ouro += r.gold; }
    assert.ok(xp < T[st[e.etapa]].xp * .25 && ouro < T[st[e.etapa]].moedas * .25, e.id + ' ' + xp + ' ' + ouro); }
});
test('o jogo chama as lutas nos três atos e cada barra mostra o nome certo', () => {
  for (const r of ['cartas', 'via', 'rio']) assert.match(jogo, new RegExp("demoniosNaEstrada\\('" + r + "'"));
  assert.match(jogo, /P\.mistura&&ESPECIES\[a\.kind\]\?ESPECIES\[a\.kind\]\.perfil/);
});
const luta = (kind, n, seg, perto = true) => { const golpes = {}, atos = {}; let id = 0; const ultimo = {};
  for (const seed of [1, 2, 3]) { const h = { id: 'hero', team: 'hero', x: 0, y: 0, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true, priority: 1 };
    const sq = new Enemy1Squad({ seed, damageTarget: () => 'hit', event: (k, d) => { if (k === 'windup' && d.move) golpes[d.move.id] = (golpes[d.move.id] || 0) + 1; } }); sq.setTargets([h]);
    sq.spawn(Array.from({ length: n }, (_, i) => ({ x: i * 3 - n, z: -8, kind })));
    for (let i = 0; i < seg * 60; i++) { h.attacking = perto && i % 80 < 24; sq.update(1 / 60); for (const a of sq.actors) { const t = a.act && (a.act.spell || a.act.skill) || ''; if (t && ultimo[a.id] !== t) atos[t] = (atos[t] || 0) + 1; ultimo[a.id] = t; } } id++; }
  return { golpes, atos }; };
test('Demônio 1 usa os quatro golpes de garra, não só o gancho', () => {
  const { golpes } = luta('common', 1, 40), total = Object.values(golpes).reduce((a, b) => a + b, 0);
  for (const g of Object.keys(DEMON1_MOVES)) assert.ok(golpes[g] > 0, g + ' ' + JSON.stringify(golpes)); assert.ok(golpes.gancho / total < .6, JSON.stringify(golpes));
});
test('Demônio 3 abre na lâmina e depois usa as duas magias', () => {
  const { golpes, atos } = luta('e3', 1, 40); assert.ok(atos.barrage > 0 && atos.singularity > 0, JSON.stringify(atos));
  const g = Object.values(golpes).reduce((a, b) => a + b, 0), m = atos.barrage + atos.singularity; assert.ok(g > m * 4, 'continua sendo esgrimista: ' + g + ' golpes, ' + m + ' magias');
});
