// A1-SAVE-FALLBACK-02: regressão isolada do código REAL do controlador.
// Não executa WebGL nem modifica o save do jogador.
// Rodar: node --test tools/agentes-externos/a1-save-fallback.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ECONOMIA, converteEconomia } from '../../moedas3d.js';
import { SHOP_ITEMS } from '../../progression3d.js';

const source = readFileSync(new URL('../../mundo-3d-prototype.js', import.meta.url), 'utf8');
const begin = source.indexOf("const PROGRESS_KEY='sevenSins3DCampaignV6';");
const end = source.indexOf('let saved3DProgress=read3DProgress();', begin);
assert.ok(begin >= 0 && end > begin, 'trecho real de persistência não foi localizado; revisar extração');
const actualSaveReader = source.slice(begin, end);

function load(entries, extra = {}) {
  const storage = new Map(Object.entries(entries));
  const sandbox = {
    ECONOMIA,
    SHOP_ITEMS,
    converteEconomia: extra.converteEconomia || converteEconomia,
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
    },
    migrateProgress: (raw) => ({ coins: Number(raw?.coins) || 0, questStep: Number(raw?.questStep) || 0 }),
  };
  return runInNewContext(actualSaveReader + '\nread3DProgress()', sandbox);
}

const atual = (coins, questStep, version = 6) => JSON.stringify({ version, economia: ECONOMIA, coins, questStep });

test('save V6 válido tem prioridade sobre V5', () => {
  const result = load({
    sevenSins3DCampaignV6: atual(18, 5),
    sevenSins3DCampaignV5: atual(47, 3, 5),
  });
  assert.equal(result.coins, 18);
  assert.equal(result.questStep, 5);
});

test('sem save, o progresso inicia com zero moedas', () => {
  assert.equal(load({}).coins, 0);
});

test('A1-SAVE-FALLBACK-02: V6 corrompida não pode apagar V5 válida', () => {
  // Antes da correção retornava 0 moedas/missão 0: um JSON inválido na V6 abortava a leitura de todos os slots.
  const result = load({
    sevenSins3DCampaignV6: '{bad-json',
    sevenSins3DCampaignV5: atual(47, 3, 5),
  });
  assert.equal(result.coins, 47);
  assert.equal(result.questStep, 3);
});

test('V6 e V5 corrompidas: recupera a V4 válida mais recente', () => {
  const result = load({
    sevenSins3DCampaignV6: '{bad-json',
    sevenSins3DCampaignV5: '[[[',
    sevenSins3DCampaignV4: atual(9, 2, 4),
  });
  assert.deepEqual([result.coins, result.questStep], [9, 2]);
});

test('V6 que não é um objeto de save não apaga a V5', () => {
  for (const ruim of ['[]', 'true', '1', '"vazio"']) {
    const result = load({
      sevenSins3DCampaignV6: ruim,
      sevenSins3DCampaignV5: atual(47, 3, 5),
    });
    assert.deepEqual([result.coins, result.questStep], [47, 3], ruim);
  }
});

test('save anterior ao Mod 502 não zera moedas nem etapa', () => {
  const result = load({
    sevenSins3DCampaignV6: JSON.stringify({ version: 6, coins: 18, questStep: 5 }),
  });
  assert.equal(result.questStep, 5);
  assert.equal(result.coins, converteEconomia({ version: 6, coins: 18, questStep: 5 }, SHOP_ITEMS).coins);
  assert.ok(result.coins >= 180);
});

test('troca de moedas que quebra na V6 ainda lê a V5', () => {
  const result = load({
    sevenSins3DCampaignV6: JSON.stringify({ version: 6, coins: 18, questStep: 5 }),
    sevenSins3DCampaignV5: atual(47, 3, 5),
  }, {
    converteEconomia: () => { throw new Error('troca'); },
  });
  assert.equal(result.coins, 47);
  assert.equal(result.questStep, 3);
});

test('localStorage inacessível (modo privado) ainda carrega um progresso vazio', () => {
  const sandbox = { localStorage: { getItem: () => { throw new Error('SecurityError'); } }, migrateProgress: (raw) => ({ coins: Number(raw?.coins) || 0, questStep: 0 }) };
  assert.equal(runInNewContext(actualSaveReader + '\nread3DProgress()', sandbox).coins, 0);
});

test('todos os slots corrompidos não interrompem o carregamento', () => {
  assert.equal(load({ sevenSins3DCampaignV6: '{bad-json' }).coins, 0);
});
