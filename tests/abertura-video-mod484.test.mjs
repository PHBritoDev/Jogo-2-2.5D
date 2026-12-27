// Mod 484 (U5) — a abertura é um filme gravado: só toca em aparelho forte; os outros ficam com a imagem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { escolheFilme, confirmaFilme, volumeDoFilme, FILMES, PASTA, CAPA } from '../abertura-video.js';

const arq = f => new URL('../' + PASTA + f, import.meta.url);

test('computador forte vê em 1080p; computador médio e celular forte em 720p', () => {
  assert.equal(escolheFilme({ nivel: 'cheia' }), '1080'); assert.equal(escolheFilme({ nivel: 'maxima', memoria: 8, nucleos: 16 }), '1080');
  assert.equal(escolheFilme({ nivel: 'leve', memoria: 8, nucleos: 8 }), '720');
  assert.equal(escolheFilme({ toque: true, memoria: 8, nucleos: 8 }), '720');
});

test('aparelho fraco, economia de dados, internet lenta ou aparelho que já ficou sem memória: só a imagem', () => {
  for (const s of [{ toque: true, memoria: 4 }, { toque: true, nucleos: 4 }, { memoria: 4, nivel: 'cheia' }, { nucleos: 2 }, { nivel: 'cheia', economia: true }, { nivel: 'cheia', rede: '3g' }, { nivel: 'cheia', rede: 'slow-2g' }, { nivel: 'cheia', caiu: true }])
    assert.equal(escolheFilme(s), null, JSON.stringify(s));
});

test('o navegador confirma se o vídeo corre liso; se não, desce um degrau', async () => {
  const mc = ok => ({ decodingInfo: async c => ({ supported: true, smooth: ok(c.video.height) }) });
  assert.equal(await confirmaFilme('1080', mc(() => true)), '1080');
  assert.equal(await confirmaFilme('1080', mc(h => h === 720)), '720');
  assert.equal(await confirmaFilme('1080', mc(() => false)), null);
  assert.equal(await confirmaFilme(null, mc(() => true)), null);
  assert.equal(await confirmaFilme('1080', null), '720', 'sem como perguntar: o mais leve');
});

test('arquivos do filme: existem, começam a tocar sem baixar tudo e cabem no site', () => {
  for (const q of ['1080', '720']) {
    const b = readFileSync(arq(FILMES[q].arquivo)); assert.equal(b.subarray(4, 8).toString(), 'ftyp');
    const moov = b.indexOf('moov'), mdat = b.indexOf('mdat'); assert.ok(moov > 0 && moov < mdat, q + ': índice no começo do arquivo');
    assert.ok(b.indexOf('avcC') > 0, q + ': H.264, que todo aparelho abre'); assert.ok(b.indexOf('mp4a') > 0, q + ': com a trilha');
  }
  assert.ok(statSync(arq(FILMES[1080].arquivo)).size < 60e6); assert.ok(statSync(arq(FILMES[720].arquivo)).size < 24e6); assert.ok(statSync(arq(CAPA)).size < 300e3);
});

test('o som do filme respeita os ajustes do jogador', () => {
  assert.equal(volumeDoFilme({ muted: true, music: 1, sfx: 1 }), 0); assert.equal(volumeDoFilme({ music: 0, sfx: 0 }), 0); assert.ok(volumeDoFilme() > .4); assert.equal(volumeDoFilme({ music: 1, sfx: 1 }), 1);
});

test('o jogo não carrega mais a cena 3D da abertura nem as silhuetas', () => {
  const html = readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8'), fluxo = readFileSync(new URL('../game-flow.js', import.meta.url), 'utf8'), filme = readFileSync(new URL('../abertura-video.js', import.meta.url), 'utf8');
  assert.match(html, /abertura-video\.js\?v=/); assert.ok(!/silhueta\.glb/.test(fluxo + filme)); assert.ok(!/from 'three'|loading-battle3d/.test(filme));
  assert.match(html, /<div class="ab-titulo"[^>]*><span>A Batalha Contra os<\/span><strong>7 Pecados Capitais<\/strong>/);
  assert.match(filme, /v\.muted = true/); assert.match(filme, /droppedVideoFrames/); assert.match(filme, /prefers-reduced-motion/);
});
