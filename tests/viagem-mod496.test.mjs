import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RUMO, rumoDaEstrada, PROSAS, prosaAqui, indiceEm, tempoDaFala } from '../viagem3d.js';
import { sampleRoad, ROUTE } from '../sakura-route3d.js';
import { CAVALO, novoCavalo, passoCavalo } from '../montaria.js';

const mundo = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8'), curto = a => Math.atan2(Math.sin(a), Math.cos(a));

test('na estrada batida o galope rende mais, sem passar das asas, e fora dela nada muda', () => {
  const corre = estrada => { const c = novoCavalo(); let z = 0; for (let i = 0; i < 1200; i++) z += passoCavalo(c, { dt: 1 / 60, dx: 0, dz: 1, corre: true, estrada }).z / 60; return z; };
  assert.ok(CAVALO.estrada < 16.5); assert.ok(corre(1) > corre(0) * 1.17); assert.equal(corre(0), corre(undefined));
});

test('a ajuda só entra quando o jogador já vai no sentido da estrada, e serve para ir e para voltar', () => {
  const P = { x: (ROUTE[4].x + ROUTE[5].x) / 2, z: (ROUTE[4].z + ROUTE[5].z) / 2 }, aqui = sampleRoad(P.x, P.z), t = Math.atan2(ROUTE[5].x - ROUTE[4].x, ROUTE[5].z - ROUTE[4].z);
  assert.ok(Math.abs(curto(rumoDaEstrada(P, t + .4, aqui, 8) - t)) < .05); assert.ok(Math.abs(curto(rumoDaEstrada(P, t + Math.PI - .4, aqui, 8) - t - Math.PI)) < .05);
  assert.equal(rumoDaEstrada(P, t + 1.1, aqui, 8), null, 'quem quer sair da estrada sai'); assert.equal(rumoDaEstrada(P, t + 1.5, aqui, 8, true), null);
  assert.equal(rumoDaEstrada(P, t, { ...aqui, d: 30 }, 8, true), null); assert.equal(rumoDaEstrada(P, t, null, 8), null); assert.equal(rumoDaEstrada(P, t, { ...aqui, kind: 'trail' }, 8), null);
});

test('segurando só para a frente, com a câmera atrás, o cavalo segue a estrada nos dois trechos sem sair dela', () => {
  for (const [de, ate] of [[2, 22.5], [24, 56]]) for (const dt of [1 / 60, 1 / 24]) {
    const c = novoCavalo(), P = { x: ROUTE[de].x, z: ROUTE[de].z }; c.yaw = Math.atan2(ROUTE[de + 1].x - P.x, ROUTE[de + 1].z - P.z); let cam = c.yaw, pior = 0, t = 0, i = de;
    while (i < ate && t < 420) { const a = sampleRoad(P.x, P.z), f = rumoDaEstrada(P, cam, a, c.vel, true) ?? cam, r = passoCavalo(c, { dt, dx: Math.sin(f), dz: Math.cos(f), corre: true, estrada: 1 }); P.x += r.x * dt; P.z += r.z * dt; cam += curto(c.yaw - cam) * Math.min(1, dt * 1.9); const s = sampleRoad(P.x, P.z); if (!s) break; pior = Math.max(pior, s.d); if (s.kind === 'main') i = s.i; t += dt; }
    assert.ok(i >= ate, 'parou em ' + i.toFixed(1) + ' a ' + pior.toFixed(1) + ' m'); assert.ok(pior < 7, 'saiu ' + pior.toFixed(1) + ' m');
  }
});

test('as conversas caem nos vazios, longe das lutas, e cada uma acontece uma vez', () => {
  const ocupados = [127, 560, 695, 1248, 1930, 2039, 2930, 3430, 3865, 4470, 5257, 5810, 6400, 6702, 7477, 7972];
  for (const p of PROSAS) { const m = p.falas.reduce((s, t) => s + tempoDaFala(t) + .7, 0) * CAVALO.estrada; for (const o of ocupados) assert.ok(o < p.s - 40 || o > p.s + m, p.id + ' cai em ' + o); assert.ok(p.falas.every(t => t.length < 95)); }
  const p = PROSAS[0]; assert.equal(prosaAqui(p.i + .1, []), p); assert.equal(prosaAqui(p.i + .1, [p.id]), null); assert.equal(prosaAqui(1, []), null); assert.equal(indiceEm(1e9), ROUTE.length - 1);
});

test('ligado no jogo: conversa não abre caixa, e luta ou cena cala o herói', () => {
  assert.match(mundo, /!\[MASTER,ESCADA\.foot\]\.some/, 'a seta da estrada, que anda na frente do herói, não pode desligar o embalo');
  assert.match(mundo, /function prosaQuadro\(now\)\{\n const calado=!monta\.on\|\|[^\n]*cineActive[^\n]*montaLutaGrande\(\)/); assert.doesNotMatch(mundo.match(/function prosaQuadro[\s\S]*?\nfunction/)[0], /showDialogue/);
});

test('Mod 543: a história antiga da irmã não volta nas conversas da estrada nem na tela das galáxias', async () => {
  const { GALAXIES } = await import('../galaxies3d.js'), texto = PROSAS.flatMap(p => p.falas).concat(GALAXIES.map(g => g.lore)).join('\n');
  assert.doesNotMatch(texto, /sua irmã|minha irmã|Nós três|Oi, Lira|buscar mel|Cento e dezessete/);
});
