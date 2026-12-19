// Mod 431 (B2): o bando pisa no mesmo chão do herói. Em cima de um deque/terraço o inimigo fica na altura do deque
// (antes o chão do bando era só o relevo: o corpo e o ponto de dano ficavam "lá embaixo" e o golpe do herói passava por cima).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Enemy1Squad } from '../enemy1-squad3d.js';

const DECK = 3; // terraço de 3 m entre x -10 e 10
const onDeck = (x, z) => Math.abs(x) < 10 && Math.abs(z) < 10;
// mesmo contrato do jogo: ground(x, z, pés) devolve o apoio mais alto até um degrau acima dos pés
const ground = (x, z, ref) => (onDeck(x, z) && Number.isFinite(ref) && ref + .5 >= DECK ? DECK : 0);

test('inimigo nascido no terraço fica no terraço enquanto luta (e cai ao sair dele)', () => {
  const hero = { id: 'hero', team: 'hero', x: 0, y: DECK, z: 0, vx: 0, vz: 0, radius: .4, height: 1.8, alive: true, priority: 1, iframes: false };
  const sq = new Enemy1Squad({ seed: 5, ground, blocked: () => false, damageTarget: () => 'hit', event: () => {} });
  sq.setTargets([hero]); sq.spawn([{ x: 3, z: 0, y: DECK }]);
  const a = sq.actors[0]; assert.equal(a.y, DECK);
  for (let i = 0; i < 240; i++) { sq.update(1 / 60); if (onDeck(a.x, a.z)) assert.ok(a.y >= DECK - .01, 'no terraço o corpo fica em cima: y=' + a.y); }
  a.x = 14; a.z = 0; a.feetY = DECK; sq.move(a, .01, 0); assert.equal(a.y, 0, 'fora do terraço volta ao relevo');
});

test('o jogo passa o chão real ao bando (relevo + deques de Eldória + pisos de Sakura)', () => {
  const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(src, /function squadGroundAt\(x,z,ref\)\{[^\n]*eldoriaWalk\.supportAt[^\n]*sakuraWorld\.heightAt/);
  assert.match(src, /createEnemy1SquadRuntime\(\{T:THREE,scene,ash:ashFx,(?:holdFallen:[^\n]{0,80}?,)?ground:squadGroundAt,/);
});
