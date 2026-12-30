import test from 'node:test'; import assert from 'node:assert/strict'; import * as E from '../enemy1-squad3d.js'; import { perigoDe, AVISOS, LEITURA, chanceDeLer } from '../leitura-inimigos.js';
const Squad = Object.values(E).find(v => typeof v === 'function' && /class/.test(String(v).slice(0, 6)) && v.prototype.damageActor);
test('chance de desviar cresce com a experiência e tem teto', () => { const a = { T: {}, kind: 'common' }; assert.ok(chanceDeLer(a, 2) > chanceDeLer(a)); assert.ok(chanceDeLer({ T: {}, kind: 'e4' }, 9) <= LEITURA.teto); });
test('só poder conhecido vira perigo', () => { assert.equal(perigoDe('magic', 'summon', null, {}, { x: 0, z: 0 }), null); const p = perigoDe('magic', 'launch', null, {}, { x: 1, z: 2 }); assert.equal(p.x, 1); assert.ok(Object.keys(AVISOS).length >= 6); });
test('parte do bando sai do poder com dash ou pulo, o resto apanha', () => {
  let fugiu = 0, apanhou = 0, pulos = 0; for (let k = 1; k <= 60; k++) { const sq = new Squad({ seed: k, ground: () => 0, blocked: () => false, los: () => true });
    sq.spawn([0, 1, 2].map(i => ({ x: i * .8, z: 0, kind: 'common' }))); sq.directorOff = true;
    const alvo = { id: 'heroi', x: 0, y: 0, z: 9, alive: true, team: 'hero', radius: .4, vx: 0, vz: 0 }; sq.targets = [alvo]; for (let i = 0; i < 20; i++) sq.update(1 / 60);
    (sq.perigos ||= []).push(perigoDe('magic', 'launch', null, {}, { x: .8, z: sq.actors[1].z })); const pv = sq.actors.map(a => a.hp); for (let i = 0; i < 30; i++) { sq.update(1 / 60); if (sq.actors.some(a => a.airY > .4)) pulos++; }
    sq.actors.forEach((a, i) => { sq.damageActor(a, 20, { kind: 'area', by: 'hero' }); a.hp === pv[i] ? fugiu++ : apanhou++; }); }
  assert.ok(fugiu > 8, 'desviam às vezes: ' + fugiu); assert.ok(apanhou > fugiu, 'e na maioria apanham: ' + apanhou); assert.ok(pulos > 0);
});
