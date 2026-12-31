import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as M from '../maestria.js'; import { criaMagiasVivas } from '../magias3d.js'; import { ondaDeEspinhos, ESPINHO } from '../poderes-bispos3d.js';
import { CelestialSiege } from '../celestial-siege3d.js'; import { StormEye } from '../skill-storm-eye3d.js'; import { existsSync } from 'node:fs'; const temIcone = id => existsSync(new URL('../assets/ui/dons/' + id + '.webp', import.meta.url)); import { progressionFields } from '../act1-flow.js';
import { magias, MAGIAS as SQL } from '../tools/seguranca/monta-migracao.mjs';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), mundo = le('mundo-3d-prototype.js');

test('quem derruba leva os pontos inteiros, quem ajudou leva metade e a espada não rouba o que a magia fez', () => {
  const ms = M.leMaestria({ magias: {} }), a = {}; M.marca(a, 'magic', 0); M.marca(a, 'magic2', 1000);
  assert.deepEqual(M.paga(ms, a, 'vhazrael', 2000).map(g => [g.id, g.pontos]), [['magic', M.valorDoInimigo('vhazrael') / 2], ['magic2', M.valorDoInimigo('vhazrael')]]);
  const b = {}; M.marca(b, 'magic3', 0); M.marca(b, 'espada', 100); const g = M.paga(ms, b, 'vhazrael', 200); assert.deepEqual(g.map(x => x.id), ['magic3']);
  const c = {}; M.marca(c, 'magic', 0); M.marca(c, 'espada', 9000); assert.equal(M.paga(ms, c, 'vhazrael', 9000).length, 0, 'ajuda velha não conta');
});
test('meio ponto não se perde e magia que o jogador não tem não ganha nada', () => {
  const ms = M.leMaestria({ magias: {} }), um = () => { const a = {}; M.marca(a, 'magic', 0); M.marca(a, 'espada', 1); return M.paga(ms, a, 'comum-qualquer', 2); }; const v = M.valorDoInimigo('comum-qualquer');
  um(); um(); assert.equal(ms.pontos.magic, v); const a = {}; M.marca(a, 'magic2', 0); assert.equal(M.paga(ms, a, 'vhazrael', 1, { tem: new Set(['magic']) }).length, 0);
});
test('o teto da etapa vale na hora e nunca tira o que já existe', () => {
  const ms = M.leMaestria({ magias: { magic: 39 } }, 1), a = () => M.marca({}, 'magic', 0); M.paga(ms, a(), 'vhazrael', 1, { teto: 40 }); assert.equal(ms.pontos.magic, 40);
  ms.pontos.magic = 60; M.paga(ms, a(), 'vhazrael', 1, { teto: 40 }); assert.equal(ms.pontos.magic, 60);
});
test('caminho só abre no nível III, pode ser trocado e o save volta igual', () => {
  const ms = M.leMaestria({ magias: { magic: 44 } }, 30, [], 2); assert.equal(M.escolheCaminho(ms, 'magic', 'guarda'), false); ms.pontos.magic = 45;
  assert.ok(M.escolheCaminho(ms, 'magic', 'guarda')); assert.ok(M.escolheCaminho(ms, 'magic', 'laminas')); assert.equal(M.escolheCaminho(ms, 'magic', 'ninho'), false);
  assert.equal(M.escolhePoder(ms, 'espinhos', 2), false); assert.ok(M.recebePoder(ms, 'espinhos', 2)); assert.ok(M.escolhePoder(ms, 'espinhos', 2)); assert.equal(M.escolhePoder(ms, 'fera', 2), false);
  const g = M.gravaMaestria(ms), v = progressionFields({ ...g, bishopsDefeated: 2 }, 30); assert.deepEqual([v.magias, v.caminhos, v.poderBispo], [g.magias, g.caminhos, 'espinhos']);
});
test('todo caminho tem ícone, texto curto e efeito próprio; nada repete', () => {
  const ids = M.IDS.flatMap(id => M.MAGIAS[id].caminhos.map(c => c.id)); assert.equal(ids.length, 16); assert.equal(new Set(ids).size, 16);
  for (const id of M.IDS) { assert.equal(M.MAGIAS[id].caminhos.length, 2); assert.ok(M.FINAL[id]); for (const c of M.MAGIAS[id].caminhos) { assert.ok(temIcone(c.id), c.id); assert.ok(c.texto.length < 125, c.texto); assert.ok(M.EFEITO[c.id], c.id); } }
});
test('Cerco com sete espadas acerta sete vezes; a explosão é maior nas Sete Lâminas e dupla no nível IV', () => {
  let n = 0; const s = new CelestialSiege({ hit: () => n++ }), a = { id: 1, alive: true, x: 0, y: 1, z: 5 }; s.start(a, 10, { n: 7 }); for (let i = 0; i < 300 && s.active; i++) s.update(1 / 60, a); assert.equal(n, 7);
  const roda = ms => { const c = vivas(ms, []); c.V.evento('magic', 'explode', { p: { x: 1, z: 2 } }); for (let i = 0; i < 90; i++) c.V.tick(1 / 60); return c.L; };
  assert.deepEqual(roda(M.leMaestria({ magias: {} })).map(x => x[3]), [M.EFEITO.cerco.raio]); assert.deepEqual(roda(M.leMaestria({ magias: { magic: 45 }, caminhos: { magic: 'laminas' } }, 30)).map(x => x[3]), [M.EFEITO.laminas.raio]); assert.equal(roda(M.leMaestria({ magias: { magic: 110 } }, 30)).length, 2);
});
test('Olho Largo alcança quem o olho comum não alcança', () => {
  const conta = op => { let n = 0; const s = new StormEye({ hit: () => n++, alvos: () => [{ id: 1, x: 0, y: 0, z: 5.6, radius: .3, alive: true, pesado: true }] }); s.start({ x: 0, y: 0, z: -8 }, { id: 9, alive: true, x: 0, y: 0, z: 0, radius: .5 }, 0, 1, op); for (let i = 0; i < 600 && s.active; i++) s.update(1 / 60, { id: 9, alive: true, x: 0, y: 0, z: 0, radius: .5 }); return n; };
  assert.equal(conta(), 0); assert.ok(conta(M.EFEITO.largo) > 0);
});
function vivas(ms, alvos) { const L = []; const fx = new Proxy({}, { get: () => () => {} }); return { L, V: criaMagiasVivas(ms, { com: (id, f) => f(), alvos: () => alvos, area: (x, z, r, d) => L.push(['area', x, z, r, Math.round(d)]), um: (id, d) => L.push(['um', id, Math.round(d)]), atordoa: (id, s) => L.push(['atordoa', id, s]), puxa: () => {}, cura: k => L.push(['cura', k]), heroi: () => ({ x: 0, z: 0 }), chao: () => 0, fx: () => fx, explode: () => {}, cometa: () => {}, corteDeVolta: (p, d, f) => L.push(['volta', f]), treme: () => {}, som: () => {} }) }; }
test('final do nível IV só acontece no nível IV, e o chão em brasa para de queimar', () => {
  const alvo = [{ id: 1, x: 0, y: 0, z: 0, radius: .5 }], s = { aim: { x: 0, z: 0 } };
  const c = vivas(M.leMaestria({ magias: { magic3: 45 }, caminhos: { magic3: 'brasa' } }, 30), alvo); c.V.evento('magic3', 'impact', null, s); for (let i = 0; i < 900; i++) c.V.tick(1 / 60); assert.equal(c.L.length, Math.floor(M.EFEITO.brasa.dura / .8 + 1e-9)); assert.equal(c.V.vivos, 0);
  const d = vivas(M.leMaestria({ magias: { magic3: 110 } }, 30), alvo); d.V.evento('magic3', 'impact', null, s); for (let i = 0; i < 200; i++) d.V.tick(1 / 60); assert.equal(d.L.length, 1); assert.equal(d.L[0][3], M.FINAL.magic3.raio);
});
test('Julgamento: Sentença pesa em quem está fraco e Clemência cura uma vez por inimigo', () => {
  const a = vivas(M.leMaestria({ magias: { ultimate: 45 }, caminhos: { ultimate: 'sentenca' } }, 30), []); assert.equal(a.V.juizo(100, { id: 1, x: 0, z: 0, vida: .9 }), 100); assert.equal(a.V.juizo(100, { id: 1, x: 0, z: 0, vida: .1 }), 150);
  const b = vivas(M.leMaestria({ magias: { ultimate: 45 }, caminhos: { ultimate: 'clemencia' } }, 30), []); b.V.juizo(1, { id: 1, x: 0, z: 0, vida: 1 }); b.V.juizo(1, { id: 1, x: 0, z: 0, vida: 1 }); b.V.juizo(1, { id: 2, x: 0, z: 0, vida: 1 }); assert.equal(b.L.filter(x => x[0] === 'cura').length, 2);
});
test('espinhos do Bispo nascem embaixo do alvo e em roda, sem entrar na parede', () => {
  const L = ondaDeEspinhos({ x: 3, z: 4 }, 0, { sorte: () => .5 }); assert.deepEqual([L[0].x, L[0].z], [3, 4]); for (const p of L.slice(1)) assert.ok(Math.hypot(p.x - 3, p.z - 4) <= ESPINHO.raio); assert.equal(ondaDeEspinhos({ x: 0, z: 0 }, 1, { bloqueado: () => true }).length, 1);
});
test('ligado no jogo: save, botão, som da conjuração e migração iguais ao que o jogo usa', () => {
  assert.match(mundo, /\.\.\.gravaMaestria\(maestria\)/); assert.match(mundo, /'KeyB'[^{]*\{usaHabilidade\(\)/); assert.match(le('mundo-3d-prototype.html'), /id="bispo"/);
  assert.match(mundo, /\n worldAudio\.magic\(kind\);/); assert.equal(fs.readFileSync(SQL, 'utf8').replace(/\r\n/g, '\n'), magias());
});
