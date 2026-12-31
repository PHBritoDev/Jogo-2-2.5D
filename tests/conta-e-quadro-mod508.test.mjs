import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXTRA_RE, pacoteLocal, aplicaLocal, limpaLocal, PROGRESSO_KEY } from '../conta-nuvem.js';
import { dentroDoQuadro } from '../camera-heroi.js';

const RAIZ = new URL('..', import.meta.url), le = f => fs.readFileSync(new URL(f, RAIZ), 'utf8');
const loja = o => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k), tudo: () => Object.fromEntries(m) }; };
/** O que é do aparelho, não da pessoa: som, imagem, tela, avisos já vistos. Chave nova que não esteja aqui TEM de ir para a conta. */
const DO_APARELHO = /^(seven-sins-3d-(settings|graphics|fps|audio|daynight|cavalo|moedas-antigas|abertura-vista|map|map-v[2-5]|deserto-|revanche|portal-bispo)|seven-sins-(tela-cheia-nao|vivo|caiu|voltas)|sevenSins3DCampaignV\d?)$/;

test('tudo o que o jogo guarda da história vai para a conta', () => {
  const vistas = new Set(); for (const f of fs.readdirSync(RAIZ).filter(f => /\.js$/.test(f))) for (const m of le(f).matchAll(/'(seven-sins-[a-z0-9-]+|sevenSins3D[A-Za-z0-9]+)'/g)) vistas.add(m[1]);
  assert.ok(vistas.size > 25); const fora = [...vistas].filter(k => !DO_APARELHO.test(k) && !EXTRA_RE.test(k) && !EXTRA_RE.test(k + 'x')); assert.deepEqual(fora, [], 'fica só neste aparelho');
});
test('trocar de aparelho no meio do Ato III leva o progresso junto, e sair da conta não deixa nada para trás', () => {
  const gelo = JSON.stringify({ ev: ['porta'], read: ['p1'], oleos: ['o1', 'o2'], mira: 1, ragna: 2, cerco: { onda: 3 } }), a = loja({ [PROGRESSO_KEY]: '{"questStep":18}', 'seven-sins-3d-gelo-v2': gelo, 'seven-sins-3d-relicario-v1': '{"ouvidas":["a"]}', 'seven-sins-3d-audio': '1' });
  const p = JSON.parse(JSON.stringify(pacoteLocal(a))), b = loja({}); aplicaLocal(b, p);
  assert.equal(b.getItem('seven-sins-3d-gelo-v2'), gelo); assert.equal(b.getItem('seven-sins-3d-relicario-v1'), '{"ouvidas":["a"]}'); assert.equal(b.getItem('seven-sins-3d-audio'), null);
  limpaLocal(a); assert.deepEqual(Object.keys(a.tudo()), ['seven-sins-3d-audio']);
});
test('o servidor novo aceita as mesmas chaves (migração ainda não aplicada)', () => assert.ok(le('supabase/migrations/20261229160000_evolucao.sql').includes(EXTRA_RE.source)));
test('a borda do quadro: peito no meio passa, fora da tela ou atrás não', () => {
  assert.ok(dentroDoQuadro({ x: 0, y: 0, z: -3.4 }, 55, 16 / 9)); assert.ok(!dentroDoQuadro({ x: 0, y: 0, z: 2 }, 55, 1.7));
  const t = Math.tan(55 * Math.PI / 360) * 3.4; assert.ok(!dentroDoQuadro({ x: 0, y: -1.49 * t, z: -3.4 }, 55, 1.7), 'o caso visto na torre'); assert.ok(!dentroDoQuadro({ x: -1.96 * t * 1.7, y: 0, z: -3.4 }, 55, 1.7));
});
test('a trava gira só o que falta e deixa em paz quem já aparece', { skip: !process.env.COMBAT_THREE_DIR }, async () => {
  const THREE = await import(process.env.COMBAT_THREE_DIR + '/build/three.module.js'), { criaQuadro } = await import('../camera-heroi.js'), quadro = criaQuadro(THREE);
  const cam = new THREE.PerspectiveCamera(55, 16 / 9, .1, 100), peito = new THREE.Vector3(0, 1, 0), tela = () => { cam.updateMatrixWorld(); return peito.clone().project(cam); };
  cam.position.set(0, 2, 6); cam.lookAt(0, 1.2, 0); const q = cam.quaternion.clone(); assert.equal(quadro(cam, peito), 0); assert.ok(cam.quaternion.equals(q));
  let antes = null; for (let y = 1; y < 14; y += .1) { cam.position.set(.4, 2.4, 3.2); cam.lookAt(1, y, -4); quadro(cam, peito); const v = tela(); assert.ok(Math.abs(v.x) <= .83 && Math.abs(v.y) <= .81 && v.z < 1, 'mira ' + y); if (antes) assert.ok(cam.quaternion.angleTo(antes) < .05, 'sem tranco em ' + y); antes = cam.quaternion.clone(); }
});
