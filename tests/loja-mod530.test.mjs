import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ACHIEVEMENTS, CONTADORES, GRUPOS, contadorDoPerfil, atosProntos, espelha } from '../conquistas.js';
import { BESTIARY, SHOP_ITEMS, KILL_REWARDS } from '../progression3d.js';
import { ESPECIES, DEMONIOS_ESTRADA } from '../demonios-estrada.js';
import { quemFala, moradorDaConversa, ganhoDaFoto } from '../retrato-fala.js';
import { CONQUISTAS, conquistas } from '../tools/seguranca/monta-migracao.mjs';
import { simula } from '../tools/balanco/jornada.mjs';
import { migrateProgress } from '../act1-flow.js';
const existe = p => fs.existsSync(new URL('../' + p, import.meta.url));

test('Mod 530: conquistas únicas, com foto que existe, contador guardado e grupo certo', () => {
  assert.ok(ACHIEVEMENTS.length >= 40 && ACHIEVEMENTS.length <= 64, 'o servidor guarda até 64'); assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, ACHIEVEMENTS.length);
  assert.equal(new Set(ACHIEVEMENTS.map(a => a.stat + a.goal)).size, ACHIEVEMENTS.length, 'duas conquistas não saem do mesmo feito');
  for (const a of ACHIEVEMENTS) { assert.ok(existe(a.img), a.img); assert.ok(CONTADORES.includes(a.stat), a.stat); assert.ok(GRUPOS.some(g => g[0] === a.grupo)); assert.ok(a.desc.length < 60); }
});
test('Mod 530: toda meta de caça cabe na jornada', () => {
  const n = {}; const soma = (p, q) => { const k = contadorDoPerfil(p); n.kills = (n.kills || 0) + q; if (k) n[k] = (n[k] || 0) + q; };
  for (const l of simula().linhas) if (l.perfil) soma(l.perfil, l.n); for (const e of DEMONIOS_ESTRADA) for (const f of e.foes) soma(ESPECIES[f.kind].perfil, 1);
  for (const a of ACHIEVEMENTS) if (a.grupo === 'caca' && a.stat !== 'worms' || a.stat === 'kills') assert.ok(n[a.stat] >= a.goal, a.id + ': ' + n[a.stat] + ' < ' + a.goal);
  for (const p of Object.keys(KILL_REWARDS)) assert.ok(!contadorDoPerfil(p) || CONTADORES.includes(contadorDoPerfil(p)));
});
test('Mod 530: contadores do herói só sobem e sobrevivem ao save', () => {
  const s = {}; assert.equal(espelha(s, { etapa: 15, bispos: 2, nivel: 9, tem: ['magic', 'aurora'], itens: SHOP_ITEMS }), true);
  assert.deepEqual([s.atos, s.bishops, s.nivel, s.poderes, s.espadas], [2, 2, 9, 1, 2]); assert.equal(espelha(s, { etapa: 1 }), false); assert.equal(s.nivel, 9);
  assert.equal(atosProntos(0), 0); assert.equal(atosProntos(35), 7);
  const m = migrateProgress({ version: 6, act1Rev: 2, questStep: 15, economia: 2, stats: { ...s, kmCavalo: 4, semErro: 2 } }); assert.equal(m.stats.kmCavalo, 4); assert.equal(m.stats.semErro, 2);
});
test('Mod 530: o servidor guarda os mesmos contadores', () => { const t = fs.readFileSync(CONQUISTAS, 'utf8').replace(/\r\n/g, '\n'); assert.equal(t, conquistas()); for (const k of CONTADORES) assert.ok(t.includes("'" + k + "'")); });
test('Mod 530: arquivo com foto própria de cada inimigo', () => { assert.equal(new Set(BESTIARY.map(b => b.img)).size, BESTIARY.length); for (const b of BESTIARY) assert.ok(existe(b.img), b.img); });
test('Mod 530: cada fala com o rosto certo, e na dúvida nenhum', () => {
  assert.equal(quemFala('Davi', 'Davi').tipo, 'heroi'); assert.equal(quemFala('Mara · Ervas').tipo, 'vivo');
  for (const n of ['Anjo-Guia', 'Mira', 'VHAZRAEL', "ZAR'KHAEL", 'Placa do açude', 'Ordem de VORGAZHEK', 'Cobrador']) { const q = quemFala(n); assert.equal(q.tipo, 'foto', n); assert.ok(existe(q.src), q.src); }
  assert.match(quemFala('Ordem de VORGAZHEK').src, /pergaminho/); assert.equal(quemFala('Miranda').tipo, 'vivo');
  assert.equal(moradorDaConversa([{ who: 'Téo' }, { who: 'Davi' }, { who: 'Mira' }], 'Davi'), 'Téo'); assert.equal(moradorDaConversa([{ who: 'Téo' }, { who: 'Mara' }], 'Davi'), '');
  assert.equal(ganhoDaFoto(new Uint8Array(32 * 32 * 4)), 0); assert.ok(ganhoDaFoto(new Uint8Array(32 * 32 * 4).fill(40)) > 2); assert.ok(ganhoDaFoto(new Uint8Array(32 * 32 * 4).fill(230)) < 1);
});
