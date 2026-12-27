// Mod 484 (U5) — a tela de entrada é um vídeo que se repete sem emenda, com os chefes vivos; a música é um arquivo à parte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { escolheFilme, confirmaFilme, volumeDaMusica, FILMES, MUSICA, PASTA, CAPA } from '../abertura-video.js';

import { VOLTA } from '../tools/abertura/chefes-vivos.mjs';
const arq = f => new URL('../' + PASTA + f, import.meta.url);

test('computador forte vê em 1080p; computador médio e celular forte em 720p', () => {
  assert.equal(escolheFilme({ nivel: 'cheia' }), '1080'); assert.equal(escolheFilme({ nivel: 'maxima', memoria: 8, nucleos: 16 }), '1080');
  assert.equal(escolheFilme({ nivel: 'leve', memoria: 8, nucleos: 8 }), '720');
  assert.equal(escolheFilme({ toque: true, memoria: 8, nucleos: 8 }), '720');
});

test('aparelho fraco, 3G ou que já ficou sem memória: 480p, nunca parado; só economia de dados e 2G ficam com a imagem', () => {
  for (const s of [{ toque: true, memoria: 4 }, { toque: true, nucleos: 4 }, { memoria: 4, nivel: 'cheia' }, { nucleos: 2 }, { nivel: 'cheia', rede: '3g' }, { nivel: 'cheia', caiu: true }])
    assert.equal(escolheFilme(s), '480', JSON.stringify(s));
  for (const s of [{ nivel: 'cheia', economia: true }, { nivel: 'cheia', rede: 'slow-2g' }, { rede: '2g' }]) assert.equal(escolheFilme(s), null, JSON.stringify(s));
});

test('o navegador confirma se o vídeo corre liso; se não, desce um degrau', async () => {
  const mc = ok => ({ decodingInfo: async c => ({ supported: true, smooth: ok(c.video.height) }) });
  assert.equal(await confirmaFilme('1080', mc(() => true)), '1080');
  assert.equal(await confirmaFilme('1080', mc(h => h === 720)), '720');
  assert.equal(await confirmaFilme('1080', mc(() => false)), '480');
  assert.equal(await confirmaFilme(null, mc(() => true)), null);
  assert.equal(await confirmaFilme('1080', null), '720', 'sem como perguntar: o mais leve');
});

test('arquivos: existem, começam a tocar sem baixar tudo, têm a mesma volta da música e são leves', () => {
  for (const [q, teto] of [['1080', 20e6], ['720', 8e6], ['480', 3.6e6]]) {
    const b = readFileSync(arq(FILMES[q].arquivo)); assert.equal(b.subarray(4, 8).toString(), 'ftyp');
    const moov = b.indexOf('moov'), mdat = b.indexOf('mdat'); assert.ok(moov > 0 && moov < mdat, q + ': índice no começo do arquivo');
    assert.ok(b.indexOf('avcC') > 0, q + ': H.264, que todo aparelho abre'); assert.ok(b.indexOf('mp4a') < 0, q + ': sem som dentro do vídeo'); assert.ok(b.length < teto, q + ': ' + b.length);
    const m = b.indexOf('mvhd'); assert.ok(Math.abs(b.readUInt32BE(m + 20) / b.readUInt32BE(m + 16) - VOLTA) < .05, q + ': uma volta inteira');
  }
  assert.equal(MUSICA.volta, VOLTA); assert.ok(statSync(arq(MUSICA.arquivo)).size < 700e3); assert.ok(statSync(arq(CAPA)).size < 300e3);
});

test('todos os cinco chefes se mexem: repouso próprio, gesto próprio e número inteiro de ciclos por volta', () => {
  const cena = readFileSync(new URL('../tools/abertura/chefes-vivos.mjs', import.meta.url), 'utf8');
  for (const id of ['bispo1', 'bispo2', 'bispo3', 'bispo4']) assert.ok((cena.match(new RegExp(id + ':', 'g')) || []).length >= 5, id);
  const ciclos = cena.match(/CICLOS = \{([^}]+)\}/)[1].match(/\d+(\.\d+)?(?=,| |$)/g).map(Number); assert.ok(ciclos.every(Number.isInteger));
});

test('a música respeita os ajustes do jogador', () => {
  assert.equal(volumeDaMusica({ muted: true, music: 1 }), 0); assert.equal(volumeDaMusica({ music: 0 }), 0); assert.ok(volumeDaMusica() > .4); assert.equal(volumeDaMusica({ music: 1 }), 1);
});

test('o jogo não carrega mais a cena 3D da abertura nem as silhuetas', () => {
  const html = readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8'), fluxo = readFileSync(new URL('../game-flow.js', import.meta.url), 'utf8'), filme = readFileSync(new URL('../abertura-video.js', import.meta.url), 'utf8');
  assert.match(html, /abertura-video\.js\?v=/); assert.ok(!/silhueta\.glb/.test(fluxo + filme)); assert.ok(!/from 'three'|loading-battle3d/.test(filme));
  assert.match(html, /<div class="ab-titulo"[^>]*><span>A Batalha Contra os<\/span><strong>7 Pecados Capitais<\/strong>/);
  assert.match(filme, /v\.muted = true/); assert.match(filme, /droppedVideoFrames/); assert.match(filme, /prefers-reduced-motion/);
});
