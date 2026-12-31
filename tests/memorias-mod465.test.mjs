// Mod 465 (N2) — as memórias dos Bispos: textos, corte da cena da queda, ritmo e caminho livre até cada luz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MEMORIAS, cortaNaMemoria, criaRoteiro, duracaoDaMemoria, tempoDaFala } from '../memorias-flow.js';
import { vhazraelDefeatScene } from '../act1-flow.js';
import { vorgazhekDefeatScene } from '../act2-flow.js';
import { zarkhaelDefeatScene } from '../act3-flow.js';
import { veraxionDefeatScene } from '../act4-flow.js';
import { greedFallScene } from '../act6-flow.js';

const cenas = { vhazrael: vhazraelDefeatScene, vorgazhek: vorgazhekDefeatScene, zarkhael: zarkhaelDefeatScene, veraxion: veraxionDefeatScene, greedB: greedFallScene };
// O módulo de desenho importa sem Three (recebe o THREE por parâmetro): dá para testar o lugar aqui.
const { MEMORIA_PONTOS, MEMORIA_LUGAR, memoriaLivre } = await import('../memorias3d.js');

test('cada Bispo tem três momentos curtos e uma última fala', () => {
  assert.deepEqual(Object.keys(MEMORIAS), Object.keys(cenas));
  for (const [k, M] of Object.entries(MEMORIAS)) {
    assert.equal(M.momentos.length, 3, k); assert.ok(M.fim.length >= 1, k);
    for (const f of M.momentos.flatMap(m => m.falas).concat(M.fim)) assert.ok(f.who && f.text && f.text.length <= 130, k + ': ' + f.text);
    assert.ok(duracaoDaMemoria(k) < 60, k + ' passa de um minuto de fala');
  }
  assert.ok(tempoDaFala('Oi.') >= 2.6 && tempoDaFala('a'.repeat(400)) <= 7);
});

test('a cena da queda é cortada uma vez só e nada se perde', () => {
  for (const [k, cena] of Object.entries(cenas)) {
    const c = cena(), [a, b] = cortaNaMemoria(c);
    assert.ok(b, k + ' sem a marca da memória'); assert.equal(a.length + b.length, c.length - 1, k);
    assert.ok(a.some(s => s.type === 'say') && b.some(s => s.type === 'say'), k + ': precisa de conversa antes e depois');
    assert.equal(cortaNaMemoria(b)[1], null, k);
  }
  const s = [{ type: 'say' }]; assert.deepEqual(cortaNaMemoria(s), [s, null]);
});

test('o roteiro só anda quando o herói chega na luz e termina na virada', () => {
  for (const k of Object.keys(MEMORIAS)) {
    const P = MEMORIA_PONTOS[k], ditas = [], mom = []; let viradas = 0;
    const r = criaRoteiro(k, P, { fala: l => ditas.push(l), momento: i => mom.push(i), virada: () => viradas++ });
    r.tick(60, 0, 40); assert.equal(r.fase, 'ir'); assert.equal(ditas.length, 0); assert.equal(r.avanca(), false);
    for (let i = 0; i < 3; i++) { r.tick(.1, P[i].x, P[i].z); assert.equal(r.fase, 'fala'); for (let t = 0; t < 60 && r.i === i && r.fase === 'fala'; t += .25) r.tick(.25, 0, 40); }
    assert.equal(r.fase, 'virada'); assert.equal(viradas, 1); assert.deepEqual(mom, [1, 2]);
    assert.equal(ditas.length, MEMORIAS[k].momentos.flatMap(m => m.falas).length);
    r.tick(5, P[2].x, P[2].z); assert.equal(viradas, 1);
  }
});

test('dá para andar da entrada até cada luz sem ficar preso', () => {
  for (const [k, P] of Object.entries(MEMORIA_PONTOS)) {
    assert.ok(memoriaLivre(k, 0, 17), k + ': entrada'); assert.equal(memoriaLivre(k, 0, MEMORIA_LUGAR.raio + 1), false);
    const S = .5, id = (x, z) => x + ',' + z, visto = new Set([id(0, 34)]), fila = [[0, 34]];
    while (fila.length) { const [a, b] = fila.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + dx, z = b + dz, q = id(x, z); if (visto.has(q) || !memoriaLivre(k, x * S, z * S)) continue; visto.add(q); fila.push([x, z]); } }
    P.forEach((p, i) => assert.ok([...visto].some(q => { const [x, z] = q.split(',').map(v => v * S); return Math.hypot(x - p.x, z - p.z) < p.r - .5; }), k + ': luz ' + (i + 1) + ' sem caminho'));
  }
});

test('o jogo toca a memória no meio da queda e devolve o herói à luta', () => {
  const s = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(s, /contaAQueda\(kind,id,cena\)/); assert.match(s, /quedaDoBispo\('vhazrael','vhazrael-cai',vhazraelDefeatScene\(\)\)/);
  assert.match(s, /if\(pulou\)\{soltaMemoria\(\);resto\(\);cineDirector\.skip\(\);return;\}/, 'pular a conversa ainda entrega o fim');
  assert.match(s, /voidSpec=b\.spec;dimKey=b\.key;voidMode=b\.voidMode/); assert.match(s, /whiteLease\.locked\|\|memoria\.on/, 'não ataca dentro da memória');
});
