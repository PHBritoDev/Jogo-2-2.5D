import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { GUARDADOR, devedoresSpots } from '../guardador3d.js';
import { DEEP_SITES, DEEP_PATH, inDeep } from '../desert-deep3d.js';
import { statueScene, returnStatueScene } from '../act6-flow.js';

const main = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('Mod 452: os três modelos existem e cabem no carregamento', () => {
  for (const f of ['GuardadorEstatua.glb', 'BocaDaRaiz.glb', 'DevedorDePedra.glb']) {
    const u = new URL('../' + f, import.meta.url); assert(existsSync(u), f); assert(statSync(u).size < 2.6e6, f + ' pesado');
  }
});

test('Mod 452: os devedores olham para a estátua e deixam livres a avenida, a esfera, a Mira e os portais', () => {
  for (const low of [false, true]) {
    const spots = devedoresSpots(DEEP_SITES, low); assert(spots.length >= 14);
    for (const s of spots) {
      assert(inDeep(s.x, s.z));
      const olhar = Math.atan2(DEEP_SITES.statue.x - s.x, DEEP_SITES.statue.z - s.z); assert(Math.abs(s.yaw - olhar) < .13);
      assert(d(s, DEEP_SITES.offer) > 4.5, 'em cima da esfera'); assert(d(s, DEEP_SITES.sandraStop) > 3, 'em cima da Mira'); assert(d(s, DEEP_SITES.mystery) > 6, 'na frente da boca'); assert(d(s, DEEP_SITES.angels) > 6, 'na frente do portal do fim');
      if (s.z < DEEP_SITES.offer.z) assert(Math.abs(s.x - DEEP_SITES.offer.x) > 4.5, 'no meio da avenida');
    }
  }
});

test('Mod 452: a esfera fica entre as mãos da estátua', () => {
  const y = (DEEP_SITES.orb.y) / GUARDADOR.escala - GUARDADOR.meia, z = (DEEP_SITES.statue.z - DEEP_SITES.orb.z) / GUARDADOR.escala;
  assert(y > 0 && y < .16, 'altura ' + y); assert(z > .36 && z < .5, 'frente ' + z);
});

test('Mod 452: o portal toma a tela antes do caos, nas duas vezes, e o portal do fim só aparece no fim', () => {
  for (const c of [statueScene(), returnStatueScene()]) {
    const i = c.findIndex(s => s.id === 'portal-toma-tela'), j = c.findIndex(s => s.id === 'caos' && s.type === 'do'); assert(i > 0 && j > i);
  }
  assert(main.includes("case 'portal-toma-tela':")); assert(main.includes('act1Sub>=1||!!W.angelsOn'));
  assert(!/put\('(Estatua|PortalMisterioso|PortalAnjos)'/.test(main), 'os objetos antigos não voltam');
});
