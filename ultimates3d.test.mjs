import test from 'node:test';
import assert from 'node:assert/strict';
import { ULTIMATES, ultimateDue, ultimateFor } from './ultimates3d.js';

test('VÉRAXION não tem ultimate genérica (será autoral) e a Ganância não tem mais ultimates genéricas (MOD 342)', () => {
  assert.equal(ULTIMATES.veraxion.kind, 'veraxion_lunar_devourer'); assert.deepEqual(ultimateFor('veraxion').at, [0.4], 'uma vez por luta');
  assert.equal(ULTIMATES.greed3, undefined); assert.equal(ultimateFor('greed3'), null);
  assert.equal(ultimateFor('fallen4').kind, 'veraxion_lunar_devourer'); assert.equal(ultimateFor('fallen4').at.length, 1);
  assert.equal(ultimateFor('greed1'), null);
  assert.equal(ultimateFor('vhazrael').kind, 'reaper');
  assert.equal(ultimateFor('zarkhael').kind, 'zarkhael_six_seals', 'ultimate autoral do Bispo 3');
  assert.equal(ultimateFor('fallen3').kind, 'zarkhael_six_seals', 'mesma ultimate no perfil alternativo');
  assert.equal(ultimateDue('zarkhael', 0.1, 0), 0, 'primeiro limiar habilita ultimate autoral');
  assert.equal(ultimateDue('rival', 0.1, 0), -1);
});

test('cada ultimate sai uma vez por limiar, na ordem; comuns e elites só uma vez', () => {
  assert.equal(ultimateDue('veraxion', 0.5, 0), -1); assert.equal(ultimateDue('veraxion', 0.39, 0), 0); assert.equal(ultimateDue('veraxion', 0.1, 1), -1, 'Bispo 4: uma vez só');
  assert.equal(ultimateDue('zarkhael', 0.9, 0), -1);
  assert.equal(ultimateDue('zarkhael', 0.5, 0), -1, 'Mod 435: nunca com metade da vida ou mais');
  assert.equal(ultimateDue('zarkhael', 0.49, 0), 0);
  assert.equal(ultimateDue('zarkhael', 0.3, 1), -1);
  assert.equal(ultimateDue('zarkhael', 0.19, 1), 1);
  assert.equal(ultimateDue('zarkhael', 0.05, 2), -1);
  assert.equal(ultimateDue('greed3', 0.1, 0), -1);
  assert.equal(ultimateDue('captor', 0.4, 0), -1);
  assert.equal(ultimateDue('captor', 0.2, 0), 0);
  assert.equal(ultimateDue('captor', 0.1, 1), -1);
  assert.equal(ultimateDue('elite2', 0.45, 0), 0);
  for (const u of Object.values(ULTIMATES)) for (let i = 1; i < u.at.length; i++) assert.ok(u.at[i] < u.at[i - 1]);
});
