import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { pedeTelaCheia, caiuDaUltimaVez, podeVoltarSozinho } from '../aparelho3d.js';
import { montaMissoes, ATOS } from '../missoes3d.js';
import { createSideState } from '../sidequests3d.js';
import { WAYSTONES, PEDRAS_DA_NARA } from '../map3d.js';
import { SIDE_QUEST_WAYSTONES } from '../sidequests3d.js';
const src = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const world = src('mundo-3d-prototype.js'), html = src('mundo-3d-prototype.html'), css = src('hud3d.css'), gx = src('galaxies3d.js'), ap = src('aparelho3d.js');

test('Mod 479: tela cheia é pedida quando o dedo solta, tenta de novo se falhar e respeita quem saiu dela', () => {
  assert.match(ap, /addEventListener\('pointerup', solta/); assert.doesNotMatch(ap, /'pointerdown', *solta|attempted/); assert.doesNotMatch(html, /attempted/);
  const base = { toque: true, noBotaoDeComecar: false, jaCheia: false, quisSair: false };
  assert.equal(pedeTelaCheia(base), true); assert.equal(pedeTelaCheia({ ...base, quisSair: true }), false); assert.equal(pedeTelaCheia({ ...base, jaCheia: true }), false);
  assert.equal(pedeTelaCheia({ ...base, toque: false }), false, 'mouse só nos botões de começar'); assert.equal(pedeTelaCheia({ ...base, toque: false, noBotaoDeComecar: true }), true);
});
test('Mod 479: queda só conta com sinal de vida recente e sem outra aba; volta sozinho no máximo duas vezes', () => {
  const agora = 1e12; assert.equal(caiuDaUltimaVez({ vivo: String(agora - 5000), outraAba: false, agora }), true); assert.equal(caiuDaUltimaVez({ vivo: null, outraAba: false, agora }), false);
  assert.equal(caiuDaUltimaVez({ vivo: String(agora - 5000), outraAba: true, agora }), false); assert.equal(caiuDaUltimaVez({ vivo: String(agora - 9e8), outraAba: false, agora }), false);
  assert.equal(podeVoltarSozinho([], agora), true); assert.equal(podeVoltarSozinho([agora - 1000, agora - 2000], agora), false); assert.equal(podeVoltarSozinho([agora - 4e5, agora - 2000], agora), true);
});
test('Mod 479: toque duplo não aproxima a tela', () => { assert.match(css, /:where\(html,body,body \*\)\{touch-action:manipulation\}/); assert.match(ap, /gesturestart/); assert.match(css, /font-size:max\(16px,1em\)/); });
test('Mod 479: os cinco botões da tela de planetas abrem alguma coisa', () => {
  assert.doesNotMatch(gx, /'soon'/); for (const k of ['loja', 'inventario', 'missoes', 'settings', 'conta']) assert.ok(gx.includes("'" + k + "'"), k);
  for (const k of ['onLoja:', 'onInventario:openInventory', 'onMissoes:abreTelaMissoes', 'onSettings:', 'onConta:']) assert.ok(world.includes(k), k);
});
test('Mod 479: a tela de missões mostra o ato atual e não conta o que vem depois', () => {
  const lados = createSideState({ ervas: { state: 'active', progress: 2 }, agua: { state: 'done', progress: 1 } }), L = montaMissoes({ questStep: 9, titulo: 'ATO II', objetivo: 'Siga a estrada', lados });
  assert.equal(L.filter(m => m.grupo === 'historia').length, 7); assert.equal(L.find(m => m.id === 'ato-I').estado, 'feita'); const dois = L.find(m => m.id === 'ato-II'); assert.equal(dois.estado, 'atual'); assert.equal(dois.agora, 'Siga a estrada');
  const tres = L.find(m => m.id === 'ato-III'); assert.equal(tres.estado, 'fechada'); assert.equal(tres.nome, 'Ainda por vir'); assert.equal(tres.resumo, '');
  const ervas = L.find(m => m.id === 'ervas'); assert.equal(ervas.conta, '2 de 4'); assert.equal(ervas.quem, 'Mara'); assert.equal(L.find(m => m.id === 'agua').estado, 'feita');
  assert.ok(ATOS.every((a, i) => !i || a.de === ATOS[i - 1].ate), 'um ato começa onde o outro termina'); assert.equal(montaMissoes({ questStep: NaN }).filter(m => m.estado === 'atual').length, 1);
});
test('Mod 479: corações e pontos de clicar saíram do jogo; os lugares registram sozinhos', () => {
  assert.doesNotMatch(world, /hearts3d|spendHeart|heartState|coraç(ão|ões) (se|não)|useWaystone|nearStone/i); assert.doesNotMatch(html, /heart-pill/); assert.doesNotMatch(css, /heart-pill/);
  assert.deepEqual([...PEDRAS_DA_NARA], [...SIDE_QUEST_WAYSTONES]); assert.ok(PEDRAS_DA_NARA.every(id => WAYSTONES.some(w => w.id === id)));
  assert.match(world, /function passaPorPonto/); assert.match(world, /function pousoPerto/); assert.match(html, /id="map-loja"/); assert.match(world, /loja:lojaPeloMapa/);
});
