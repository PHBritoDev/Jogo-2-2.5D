import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const js = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const corpo = js.slice(js.indexOf('const bordaSegura='), js.indexOf('/** MOD 302: o dash atravessa corpos'));
/** Roda a função de verdade com um mundo mínimo: chão até x=5, abismo depois. */
function mundo({ luta = true, chao = true } = {}) {
  const P = { x: 0, y: 0, z: 0 }, t = { v: 1000 };
  const f = new Function('w', `let {ascKey,inVolcano,voidSpec,cineActive,ascFallFrom,player,grounded,squadOn,pack,enemy,enemyAlive,playerHP,moveVX,moveVZ,performance}=w;${corpo};return seguraNaBorda;`)({
    ascKey: null, inVolcano: true, voidSpec: { x: 0, z: 0, hazard: x => x > 5 }, cineActive: false, ascFallFrom: null, player: { position: P }, grounded: chao, squadOn: luta, pack: null,
    enemy: { visible: false, position: P }, enemyAlive: false, playerHP: 100, moveVX: 9, moveVZ: 0, performance: { now: () => t.v } });
  return { P, t, f };
}
test('na luta, o golpe ou a esquiva param na borda e deslizam por ela', () => {
  const { P, f, t } = mundo(); P.x = 4.8; f(); t.v += 16; P.x = 5.4; P.z = .5; f();
  assert.equal(P.x, 4.8); assert.equal(P.z, .5);
});
test('fora da luta a queda continua valendo', () => { const { P, f, t } = mundo({ luta: false }); P.x = 4.8; f(); t.v += 16; P.x = 5.4; f(); assert.equal(P.x, 5.4); });
test('quem pula para fora no meio da luta cai', () => { const { P, f } = mundo({ chao: false }); P.x = 5.4; f(); assert.equal(P.x, 5.4); });
test('a borda é conferida antes de o jogo decidir a queda', () => { assert.ok(js.indexOf('\nseguraNaBorda();') < js.indexOf('const ascVoidEdge=') && js.includes('\nseguraNaBorda();')); });
