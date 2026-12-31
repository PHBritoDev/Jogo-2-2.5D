import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRAV, TRECHOS, EVENTOS, avisoDe, criaRota, corpoDoSalto, criaTravessia, premioDaTravessia, pilotoDaTravessia } from '../travessia6.js';
import { DEEP_PATH } from '../desert-deep3d.js';

const rota = () => criaRota(DEEP_PATH.slice(0, -2)), src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
/** Joga a travessia inteira com `mao(T)` e devolve o que aconteceu. */
function joga(mao, fps = 60, max = 400) {
  const T = criaTravessia({ total: rota().total }), ev = []; let t = 0;
  for (; t < max; t += 1 / fps) { const c = mao(T) || {}; for (const e of T.passo({ dt: 1 / fps, x: c.x || 0, y: c.y || 0, arranca: !!c.arranca })) { ev.push(e.t); if (e.t === 'cai') T.volta(); if (e.t === 'fim') return { t, ev, fim: e, S: T.S }; } }
  return { t, ev, fim: null, S: T.S };
}

test('Mod 509: dá para passar sem erro, em computador rápido e em celular lento', () => {
  for (const fps of [60, 20]) { const r = joga(pilotoDaTravessia, fps); assert.ok(r.fim && r.fim.perfeito, fps + ' fps'); assert.equal(r.S.batidas, 0); assert.ok(r.t > 60 && r.t < 120, 'entre 1 e 2 minutos: ' + r.t); }
});
test('Mod 509: quem não desvia cai, e volta do último trecho em vez do começo', () => {
  const r = joga(() => ({}), 60, 200); assert.ok(r.ev.includes('bate')); assert.ok(r.ev.includes('cai')); assert.ok(!r.fim || !r.fim.perfeito);
  const T = criaTravessia({ total: rota().total, desde: TRECHOS[1] }); T.S.s = TRECHOS[1] + 200; T.volta(); assert.ok(T.S.s >= TRECHOS[1] - 1 && T.S.s < TRECHOS[1] + 60); assert.equal(T.S.caiu, false);
});
test('Mod 509: todo perigo avisa antes, com tempo para reagir', () => {
  for (const e of EVENTOS) if (e.tipo === 'bote' || e.tipo === 'salto') assert.ok(avisoDe(e) / TRAV.vel >= 1, e.tipo + ' ' + e.s);
  assert.deepEqual(TRECHOS[0], 0); assert.ok(EVENTOS.every((e, i) => !i || e.s >= EVENTOS[i - 1].s) && EVENTOS.at(-1).s < rota().total);
});
test('Mod 509: o corpo que se vê no salto é o mesmo que machuca', () => {
  const e = EVENTOS.find(x => x.tipo === 'salto'); const meio = []; for (let s = e.s - 40; s < e.s + 20; s++) meio.push(corpoDoSalto(e, s, 80, 32)); assert.ok(meio.some(C => C.length > 10));
  const v = readFileSync(new URL('../travessia6-3d.js', import.meta.url), 'utf8'); assert.match(v, /corpoDoSalto\(e, s/); assert.match(v, /alturaDoBote\(e, s\)/);
});
test('Mod 509: sem erro paga metade a mais', () => { const a = premioDaTravessia(false), b = premioDaTravessia(true); assert.equal(b.moedas, a.moedas * 1.5); assert.equal(b.xp, Math.round(a.xp * 1.5)); });
test('Mod 509: no jogo — a travessia manda no voo, a câmera vai junto e a porta só abre quando o Verme bate', () => {
  for (const re of [/if\(tr6On\(\)\)\{tr6Voa\(dt\);return;\}/, /if\(tr6Camera\(dt\)\)return;/, /return 'ABRIR AS ASAS'/, /return 'ENTRAR PELA PORTA'/, /W\.portaFechada/, /ferirAliado6\(/, /classList\.remove\('travessia'\)/]) assert.match(src, re);
  // aliado machuca pela mesma porta dos golpes do herói e nunca mata
  assert.match(src, /a\.hp<=n\+1\)return 0;const d=squadSq\(\)\.damageActor/);
});
