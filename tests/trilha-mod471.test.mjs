// Mod 471 (R5) — o diretor da trilha: qual música, quando entra, quando cala, e a volta de onde parou.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../trilha3d.js';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const anda = (d, s, seg, dt = .1) => { let p; for (let i = 0; i < seg / dt; i++) p = d.passo(dt, s); return p; };
const campo = { music: 'explore', regiao: 'eldoria', night: 0 };

test('cada cena tem a sua música e os Bispos mandam na deles', () => {
  assert.equal(T.cenaMusical({ menu: true, perigo: 2 }), 'menu'); assert.equal(T.cenaMusical({ dimension: 'reliquia' }), 'loja'); assert.equal(T.cenaMusical({ dimension: 'memoria' }), 'memoria');
  assert.equal(T.cenaMusical({ ...campo, perigo: 1 }), 'luta'); assert.equal(T.cenaMusical({ ...campo, perigo: 2 }), 'elite'); assert.equal(T.cenaMusical(campo), 'lugar');
  for (const d of T.DOS_BISPOS) assert.equal(T.cenaMusical({ dimension: d, perigo: 2 }), null); assert.equal(T.cenaMusical({ ...campo, cave: {} }), null); assert.equal(T.cenaMusical({ music: 'silent' }), null);
  assert.ok(read('dimensions3d.js').includes("key: 'reliquia'"));
});
test('a luta entra logo, não pisca quando o inimigo some um instante e larga depois', () => {
  const d = T.criaDiretor({ rnd: () => .3 }); anda(d, campo, 5); assert.equal(anda(d, { ...campo, perigo: 1 }, .3).cena, 'lugar', 'meio segundo de confirmação');
  assert.equal(anda(d, { ...campo, perigo: 1 }, .5).cena, 'luta'); assert.equal(anda(d, campo, 3).cena, 'luta'); assert.equal(anda(d, { ...campo, perigo: 1 }, 1).cena, 'luta'); assert.equal(anda(d, campo, 6).cena, 'lugar');
  const e = T.criaDiretor(); anda(e, { ...campo, perigo: 2 }, 2); assert.equal(anda(e, { ...campo, perigo: 1 }, 8).cena, 'elite', 'não cai do chefe para a luta comum');
});
test('exploração: uma vez, silêncio longo, e descanso depois de lutar', () => {
  const d = T.criaDiretor({ rnd: () => .5 }); assert.equal(anda(d, campo, 15).ev, null); const p = anda(d, campo, 10); assert.equal(p.ev, 'mus:exploreDay'); assert.equal(p.laco, false);
  d.acabou(p.ev); assert.equal(anda(d, campo, 100).ev, null, 'silêncio de verdade'); assert.equal(anda(d, campo, 40).ev, 'mus:exploreDay');
  anda(d, { ...campo, perigo: 1 }, 10); assert.equal(anda(d, campo, 25).ev, null, 'respira depois da luta');
});
test('variações: a menos ouvida, nunca a mesma duas vezes seguidas', () => {
  const l = T.TRILHA.luta.evs; assert.equal(T.escolheFaixa(l, {}, l[0], () => 0), l[1]); assert.equal(T.escolheFaixa(l, { [l[0]]: 90 }, '', () => 0), l[1]); assert.equal(T.escolheFaixa(['a'], {}, 'a'), 'a'); assert.equal(T.escolheFaixa([], {}), null);
  const d = T.criaDiretor(), v = []; for (let i = 0; i < 6; i++) { v.push(anda(d, { ...campo, perigo: 1 }, 12).ev); anda(d, campo, 8); } for (let i = 1; i < 6; i++) assert.notEqual(v[i], v[i - 1]);
});
test('faixa volta de onde parou, no começo do compasso, e o laço não perde a conta', () => {
  const L = [4, 84]; assert.equal(T.posicao(0, 30, L), 30); assert.equal(T.posicao(0, 90, L), 10); assert.equal(T.posicao(10, 160 + 5, L), 15);
  const p = T.retoma(31.3, L, 96); assert.ok(p <= 31.3 && 31.3 - p < 2.5); assert.ok(Math.abs((p - 4) / 2.5 - Math.round((p - 4) / 2.5)) < 1e-6);
  assert.equal(T.retoma(0, L, 96), 0); assert.equal(T.retoma(83.5, L, 96), 4, 'quase no fim: recomeça o laço');
});
test('muito tempo na mesma faixa abaixa devagar, sem sumir; fala abaixa pela metade', () => {
  assert.equal(T.ganhoCansado(60), 1); assert.ok(T.ganhoCansado(260) < 1); assert.equal(T.ganhoCansado(9999), T.RITMO.minimo);
  const d = T.criaDiretor(); const a = anda(d, { ...campo, perigo: 1 }, 5).ganho, b = d.passo(.1, { ...campo, perigo: 1, fala: true }).ganho; assert.ok(Math.abs(b / a - .5) < .01);
});
test('sem o arquivo a faixa não é escolhida e nada quebra', () => { const d = T.criaDiretor({ tem: () => false }); assert.equal(anda(d, { ...campo, perigo: 1 }, 3).ev, null); assert.equal(d.passo(.1, { menu: true }).ev, null); });
test('integração: menu, perigo, região, vida e fala chegam ao som', () => {
  const m = read('mundo-3d-prototype.js'), a = read('audio3d.js');
  assert.match(m, /perigo:perigoMusical\(\),regiao:regiaoMusical\(\),fala:dialogueOpen\|\|cineActive/); assert.match(m, /worldAudio\.menu\(/); assert.match(a, /trilha\.tick\(dt, s\)\) realMusic = true/); assert.match(a, /s\.vida < \.25 \? 900 : 18000/);
});
test('manifesto: toda faixa citada existe no disco, com laço em compassos inteiros', () => {
  const man = JSON.parse(read('audio/audio-manifest.json')).assets, evs = [...new Set([...Object.values(T.TRILHA).flatMap(c => c.evs || []), ...['vale', 'inverno', 'via', 'rio', 'deserto', 'eldoria'].flatMap(r => [...T.faixasDoLugar(r, 0), ...T.faixasDoLugar(r, 1)])])];
  for (const e of evs) { const a = man.find(x => x.evento === e); assert.ok(a, e); assert.ok(fs.existsSync(new URL('../' + a.arquivo, import.meta.url)), a.arquivo);
    if (a.laco_s) { const c = (a.laco_s[1] - a.laco_s[0]) / (240 / a.bpm); assert.ok(Math.abs(c - Math.round(c)) < .12, e + ' ' + c); assert.ok(a.laco_s[1] <= a.duracao_s); } }
});
