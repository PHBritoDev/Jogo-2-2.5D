// Mod 395 — faixas brancas/rosadas: o relevo além de fog.far tem de sair na tela com a cor PRETENDIDA da névoa
// (o céu não passa pelo ACES; a névoa passava, e o vale distante brilhava mais que o céu).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { acesFilmic, inverseAces } from '../fog-tone3d.js';
import { sampleTimeOfDay } from '../eldoria-nostalgic-light.js';

const lin = hex => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map(v => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });

test('névoa compensada: depois do ACES a cor é a pretendida em todas as horas', () => {
  for (let h = 0; h < 24; h += .5) {
    const L = sampleTimeOfDay(h), want = L.fog.map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
    const got = acesFilmic(inverseAces(want, L.exposure), L.exposure);
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(got[c] - want[c]) < 2e-3, `h=${h} canal ${c}: ${got[c]} vs ${want[c]}`);
  }
});

test('sem a compensação a faixa clareava (o defeito que esta mudança corrige)', () => {
  const want = lin(0xe0c39e), raw = acesFilmic(want, 1.04);
  assert.ok(raw[2] - want[2] > .08 && Math.min(...raw) > Math.min(...want) + .08, 'ACES direto desbota a névoa para branco/rosa');
});

test('integração: sincronizada a cada quadro no mundo aberto, antes do render', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(w, /const syncFogTone=createFogToneSync\(THREE\)/);
  assert.match(w, /updateInstanceCulling\(\);if\(!voidMode\)syncFogTone\(scene,renderer\);/);
});
