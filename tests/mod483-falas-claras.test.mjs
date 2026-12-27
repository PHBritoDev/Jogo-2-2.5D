/* Mod 483 — textos do jogo em português de todo dia: curtos nas lutas, sem "tu/vós" e sem palavra pomposa. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GALAXIES } from '../galaxies3d.js';
import { SHOP_ITEMS, SHOP_SECTORS, BESTIARY } from '../progression3d.js';
import { MEMORIAL, FLOOR_ECHOES } from '../act4-approach3d.js';
import { MARKET_STALLS } from '../coliseum-build3d.js';

const PESADAS = /\b(carmesim|rubr[oa]s?|singularidade|cataclismo|omnidirecional|convergem|conjurador|lacaios?|jamais|outrora|vós|tu|teus?|tuas?|contigo|chamar-te)\b/i;
const textos = [
  ...GALAXIES.flatMap(g => [g.lore, g.hint, g.quote, g.subtitle]),
  ...SHOP_ITEMS.map(i => i.desc), ...SHOP_SECTORS.map(s => s.blurb), ...BESTIARY.map(b => b.lore),
  MEMORIAL.line, ...Object.values(FLOOR_ECHOES).map(e => e.text), ...MARKET_STALLS.map(m => m.line)
].filter(Boolean);

test('descrições da loja, do bestiário, das galáxias e dos lugares sem palavra pomposa', () => {
  assert.ok(textos.length > 50);
  for (const t of textos) assert.ok(!PESADAS.test(t), t);
});

test('nenhuma descrição passa de 260 letras', () => {
  for (const t of textos) assert.ok(t.length <= 260, t.length + ': ' + t);
});

test('avisos de luta dizem o que fazer, sem as frases antigas', () => {
  const s = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  for (const velho of ['A singularidade se desfez', 'aura carmesim', 'OMNIDIRECIONAL', 'CATACLISMO', 'rasga o céu', 'O vazio não devolve ninguém', 'Sem corações. Recupere']) assert.ok(!s.includes(velho), velho);
  for (const novo of ['Saia da marca no chão!', 'Corra para a BORDA da arena: lá é seguro!', 'Entre no círculo de luz, ou use o DASH na hora da explosão!']) assert.ok(s.includes(novo), novo);
});

test('os títulos dos Bispos continuam os do criador', () => {
  const l = id => BESTIARY.find(b => b.id === id).lore;
  assert.match(l('vhazrael'), /^O Ceifador dos Condenados\./);
  assert.match(l('vorgazhek'), /^O Arauto das Almas Endividadas\./);
});

test('nos seis selos do Terceiro Bispo o aviso de como se salvar fica na tela', () => {
  const h = fs.readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8');
  assert.match(h, /body\.zark-ult-cine #status \{visibility:visible!important;opacity:1!important/);
  assert.match(h, /body\.zark-ult-cine #top \{opacity:1!important;top:/);
});
