// Mod 378 — identidade sonora de combate DEFINITIVA: 6 combatentes × (corte, pesado, contato, dash) ligados aos eventos reais,
// variações sem repetir as 2 últimas, cooldown, música por dimensão (4 Bispos + Ganância) com resequenciamento horizontal por
// intensidade (a janela de loop só avança na fronteira de seção/compasso), sons antigos dos mesmos eventos fora de cena.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { combatantKey, COMBATANTS, COMBAT_GAIN, COMBAT_COOLDOWN, musicWindow, createWorldAudio } from '../audio3d.js';
import { indexManifest, pickVariant } from '../audio-banco3d.js';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const man = JSON.parse(rd('audio/audio-manifest.json')), m = rd('mundo-3d-prototype.js'), idx = indexManifest(man);
const CB = man.assets.filter(a => a.evento.startsWith('cb:'));

test('cobertura: cada um dos 6 combatentes tem corte, contato e dash próprios, com variações; nada compartilhado entre eles', () => {
  for (const who of COMBATANTS) for (const kind of ['swing', 'hit', 'dash']) {
    const l = idx.get(`cb:${kind}:${who}`) || []; assert.ok(l.length >= 2, `${who} ${kind}: ≥ 2 variações (tem ${l.length})`);
  }
  for (const who of ['prota', 'vhazrael']) assert.ok((idx.get(`cb:heavy:${who}`) || []).length >= 2, who + ': golpe pesado próprio (o código distingue)');
  const hashes = CB.map(a => a.sha256); assert.equal(new Set(hashes).size, hashes.length, 'nenhum arquivo reutilizado entre eventos/personagens');
  for (const a of CB) {
    const b = fs.readFileSync(new URL('../' + a.arquivo, import.meta.url)); assert.equal(createHash('sha256').update(b).digest('hex'), a.sha256, a.assetId);
    assert.ok(/^audio\/sfx\/cb_[\w-]+\.mp3$/.test(a.arquivo) && a.categoria === 'combate378' && a.custo_creditos_confirmado > 0 && /Indie Game/.test(a.licenca), a.assetId);
    assert.ok(a.pico_dbfs <= 0 && a.duracao_s <= 1.7 && a.lufs > -24 && a.lufs < -15, a.assetId + ': curto, nivelado, sem clipping');
  }
});

test('mixagem: variações da mesma família niveladas (≤ 3 LU) e ganhos por família', () => {
  for (const [ev, list] of idx) if (ev.startsWith('cb:')) { const l = list.map(a => a.lufs); assert.ok(Math.max(...l) - Math.min(...l) <= 3.1, ev + ' ' + l); }
  for (const k of ['swing', 'heavy', 'hit', 'dash']) assert.ok(COMBAT_GAIN[k] > .5 && COMBAT_GAIN[k] <= 1);
  assert.ok(COMBAT_COOLDOWN > .03 && COMBAT_COOLDOWN < .15);
});

test('anti-repetição: com 3+ variações nunca repete nenhuma das 2 últimas', () => {
  const L = [{ assetId: 'a' }, { assetId: 'b' }, { assetId: 'c' }, { assetId: 'd' }]; const h = []; let r = 0; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 200; i++) { const x = pickVariant(L, h, rnd); assert.ok(!h.slice(-2).includes(x.assetId)); h.push(x.assetId); if (h.length > 3) h.shift(); }
  assert.equal(pickVariant([{ assetId: 'z' }], ['z']).assetId, 'z'); assert.equal(pickVariant(L, 'a', () => 0).assetId, 'b', 'compatível com a assinatura antiga');
});

test('eventos reais → som do combatente certo; o som antigo dos mesmos eventos não toca junto', () => {
  assert.match(m, /case 'windup':if\(a\?\.T\.boss\)\{const m=a\.act\?\.move,r=m\?\.rate\|\|1;[^]*?if\(!combatCue\(m\?\.heavy\?'heavy':'swing',a,\{when:Math\.max\(0,\(d\.at\|\|0\)\/r-\.06\)\}\)&&d\.label\)worldAudio\.whoosh\(\);\}break;/);
  assert.match(m, /case 'meleeHit':if\(d\.result==='hit'\)\{if\(!\(a\?\.T\?\.boss&&combatCue\('hit',a\)\)\)worldAudio\.hit\(\);/);
  assert.match(m, /case 'dashStart':if\(a\)\{a\.dashSndAt=performance\.now\(\);if\(!combatCue\('dash',a\)\)worldAudio\.whoosh\(\);\}break;/);
  for (const k of ['dodge', 'lunge', 'vzClose']) assert.match(m, new RegExp(`case '${k}':if\\(!dashSoundJust\\(a\\)\\)worldAudio\\.whoosh\\(\\);break;`), k + ' não duplica o dash');
  assert.match(m, /if\(!worldAudio\.cue\?\.\('dash','prota'\)\)worldAudio\.whoosh\(\);/, 'dash do herói');
  assert.match(m, /if\(type==='active'&&e\.kind==='basic'\)worldAudio\.swing\(e\.step,e\.sword,!!\(e\.def\?\.finisher\|\|e\.def\?\.launcher\|\|e\.mode==='plunge'\)\);/, 'corte do herói no frame ativo; pesado nos finalizadores');
  assert.ok(!/startFpSwing\(\);worldAudio\.swing\(e\.step,e\.sword\);/.test(m), 'não toca mais no início do gesto');
  assert.equal((m.match(/if\(!worldAudio\.cue\?\.\('hit','prota'\)\)worldAudio\.hit\(\);/g) || []).length, 2, 'contato do herói (alvo e laterais)');
  assert.match(m, /function combatCue\(kind,a,o=\{\}\)\{const who=combatantKey\(a\?\.kind\),opt=\{\.\.\.o,gain:\(o\.gain\?\?1\)\*squadGain\(a\.x,a\.z\),pan:combatPan\(a\.x,a\.z\)\}/, 'distância e lado do chefe');
  assert.ok(!/bossSwing\(|bossHit\(\)/.test(m), 'VHAZRAEL não usa mais os arquivos antigos vz:*');
  assert.ok(!man.assets.some(a => a.evento.startsWith('vz:') || /mus_batalha_|p378_/.test(a.arquivo)), 'assets substituídos fora do manifesto');
  const sq = rd('enemy1-squad3d.js'); assert.match(sq, /if \(act\.type === 'dodge' && act\.anim === 'dash' && a\.T\.boss\) this\.event\('dashStart', \{ actor: a \}\);/);
  assert.equal(combatantKey('greedA'), 'greed'); assert.equal(combatantKey('greedB'), 'greed'); assert.equal(combatantKey('vorgazhek'), 'vorgazhek');
});

test('dash de chefe: o engine emite dashStart uma vez por dash, só para chefes', async () => {
  const { Enemy1Squad } = await import('../enemy1-squad3d.js'); const ev = []; const sq = Object.create(Enemy1Squad.prototype); sq.event = (t, d) => ev.push([t, d.actor.id]); sq.time = 0;
  const boss = { id: 1, T: { boss: true }, anim: { rev: 0 } }, mob = { id: 2, T: {}, anim: { rev: 0 } };
  sq.begin(boss, { type: 'dodge', anim: 'dash' }); sq.begin(mob, { type: 'dodge', anim: 'dash' }); sq.begin(boss, { type: 'melee', anim: 'x' });
  assert.deepEqual(ev, [['dashStart', 1]]);
});

test('música: uma faixa por dimensão, seções em compassos inteiros, janela por intensidade (1 duelo, 2 escalada, 3 clímax)', () => {
  const mus = man.assets.filter(a => a.categoria === 'musica'); assert.equal(mus.length, 5);
  for (const a of mus) {
    const S = a.secoes_s, bar = 240 / a.bpm; assert.deepEqual(Object.keys(S), ['entrada', 'duelo', 'escalada', 'climax'], a.assetId);
    for (const [k, [s, e]] of Object.entries(S)) { assert.ok(Math.abs(s / bar - Math.round(s / bar)) < .02 && Math.abs(e / bar - Math.round(e / bar)) < .02, `${a.assetId} ${k}: fronteira de compasso`); assert.ok(e <= a.duracao_s + .05, a.assetId + ' dentro do arquivo'); }
    assert.ok(S.entrada[1] === S.duelo[0] && S.duelo[1] === S.escalada[0] && S.escalada[1] === S.climax[0], a.assetId + ': seções contíguas (subir de nível segue a música sem corte)');
    assert.deepEqual(musicWindow(a, 0), { start: S.duelo[0], end: S.duelo[1], secao: 'duelo' }); assert.equal(musicWindow(a, 2).secao, 'escalada'); assert.equal(musicWindow(a, 3).secao, 'climax');
  }
  const au = rd('audio3d.js'); assert.match(au, /for \(const k of \['bishop1', 'bishop2', 'bishop3', 'bishop4', 'greed'\]\) \{ const on = s\.dimension === k/);
  assert.match(m, /function musicLevel\(\)\{if\(!\(dimBattle&&dimBattle\.active\)\|\|!squadOn\)return 0;/); assert.match(m, /musicLevel:musicLevel\(\),/);
  const bk = rd('audio-banco3d.js'); assert.match(bk, /w\.start >= L\.src\.loopEnd - \.01/, 'a janela só avança (nunca corta para trás no meio da luta)');
});

test('runtime: cue toca a amostra certa, respeita cooldown, pan/ganho; a janela de música avança só na seção seguinte', async () => {
  const mem = new Map(); globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  globalThis.location = { search: '' }; globalThis.document = { hidden: false, addEventListener() {} };
  const plays = [], sources = []; let now = 0;
  const node = () => ({ gain: { value: 1, setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, Q: { value: 0 }, detune: { value: 0 }, threshold: { value: 0 }, ratio: { value: 0 }, connect() {}, start() {}, stop() {}, playbackRate: { value: 1 }, buffer: null, loop: false });
  class AC { constructor() { this.state = 'running'; this.sampleRate = 8000; this.destination = {}; } get currentTime() { return now; }
    createGain() { return node(); } createDynamicsCompressor() { return node(); } createBiquadFilter() { return node(); } createOscillator() { return node(); } createConvolver() { return node(); } createStereoPanner() { return { pan: { value: 0 }, connect() {} }; }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n), duration: 1 }; } createBufferSource() { const s = node(); sources.push(s); s.start = (w, off) => { plays.push(s); s.off = off; }; return s; }
    decodeAudioData(ab, ok) { ok({ duration: 120 }); } resume() {} suspend() {} }
  globalThis.window = { AudioContext: AC }; const urls = []; globalThis.fetch = async u => { urls.push(u); return u.endsWith('.json') ? { ok: true, json: async () => man } : { arrayBuffer: async () => new ArrayBuffer(8) }; };
  const A = createWorldAudio(); A.unlock(); await new Promise(r => setTimeout(r, 30));
  assert.ok(!urls.some(u => /cb_/.test(u)), 'combate não baixa no carregamento do mundo');
  A.update(.016, { music: 'combat' }); /* espera o que precisa, não um tempo fixo: em máquina cheia 4,5 s não bastavam */ for (let i = 0; i < 300 && urls.filter(u => /cb_/.test(u)).length < CB.length; i++) await new Promise(r => setTimeout(r, 50)); assert.ok(urls.filter(u => /cb_/.test(u)).length === CB.length, 'combate pré-carregado quando a luta começa');
  const n0 = plays.length; assert.equal(A.cue('dash', 'greed'), true); assert.equal(plays.length, n0 + 1);
  assert.equal(A.cue('dash', 'greed'), true); assert.equal(plays.length, n0 + 1, 'cooldown'); now += .2; assert.equal(A.cue('dash', 'greed'), true); assert.equal(plays.length, n0 + 2);
  assert.equal(A.cue('heavy', 'vorgazhek'), false, 'sem variante pesada → o chamador cai no corte comum');
  // música da Ganância: começa na entrada, loop no duelo; nível 3 move a janela para o clímax (nunca volta)
  A.update(.016, { dimension: 'greed', musicLevel: 1 }); await new Promise(r => setTimeout(r, 30)); A.update(.016, { dimension: 'greed', musicLevel: 1 });
  const g = man.assets.find(a => a.evento === 'mus:greed'); const src = sources.find(s => s.loop && s.loopEnd === g.secoes_s.duelo[1]); assert.ok(src, 'loop na janela do duelo'); assert.equal(src.off, 0, 'toca a entrada primeiro');
  A.update(.016, { dimension: 'greed', musicLevel: 3 }); assert.deepEqual([src.loopStart, src.loopEnd], g.secoes_s.climax);
  A.update(.016, { dimension: 'greed', musicLevel: 1 }); assert.deepEqual([src.loopStart, src.loopEnd], g.secoes_s.climax, 'não volta para trás');
  assert.equal(A.bankStats().secoes['mus:greed'], 'climax');
});
