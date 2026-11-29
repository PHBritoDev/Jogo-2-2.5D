// Mod 378 (TESTE) — protótipos sonoros integrados em modo reversível: eventos reais por combatente, fallback para os sons
// atuais, dash de chefe com evento real, corte do herói no frame ativo, faixa da Ganância só na dimensão dela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { readProto378, combatantKey, PROTO378_GAIN, PROTO378_KEY, createWorldAudio } from '../audio3d.js';
import { createSampleBank, indexManifest } from '../audio-banco3d.js';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const man = JSON.parse(rd('audio/audio-manifest.json')), m = rd('mundo-3d-prototype.js');
const P = man.assets.filter(a => a.evento.startsWith('p378:'));

test('manifesto: 7 protótipos rastreáveis (arquivo, hash, custo real, origem, licença) marcados como PROTÓTIPO', () => {
  assert.deepEqual(P.map(a => a.evento).sort(), ['p378:dash:prota', 'p378:dash:zarkhael', 'p378:hit:greed', 'p378:mus:greed', 'p378:swing:prota', 'p378:swing:veraxion', 'p378:swing:vorgazhek']);
  for (const a of P) {
    const b = fs.readFileSync(new URL('../' + a.arquivo, import.meta.url)); assert.equal(createHash('sha256').update(b).digest('hex'), a.sha256, a.assetId);
    assert.ok(a.custo_creditos_confirmado > 0 && /1 resultado por chamada/.test(a.origem) && /Indie Game/.test(a.licenca) && /PROTÓTIPO/.test(a.aprovacao), a.assetId);
    assert.ok(/^audio\/(sfx|musica)\/p378_[\w-]+\.mp3$/.test(a.arquivo), 'caminho aceito pelo pacote público');
  }
  assert.equal(P.reduce((s, a) => s + a.custo_creditos_confirmado, 0), 1700);
  const log = JSON.parse(rd('docs/audio/prototipos-378/log.json')); assert.equal(log.length, 7); assert.ok(log.every(e => e.custo_real > 0 && e.request_id !== undefined));
  assert.ok(!/xi-api-key"\s*:\s*"(?!x")/.test(JSON.stringify(log)), 'nenhuma credencial registrada');
  for (const ev of Object.keys(PROTO378_GAIN)) assert.ok(indexManifest(man).has('p378:' + ev), ev);
  const mus = P.find(a => a.evento === 'p378:mus:greed'); assert.equal(mus.categoria, 'musica', 'não é pré-carregada'); assert.equal(mus.loop_inicio_s, 16); assert.equal(mus.bpm, 120);
  assert.equal(16 % (60 / 120 * 4), 0, 'o loop volta numa fronteira de compasso');
});

test('modo de teste reversível: ?som378=1 liga e salva, ?som378=0 desliga, padrão = sons atuais', () => {
  const mem = new Map(), st = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(readProto378('', st), false);
  assert.equal(readProto378('?som378=1', st), true); assert.equal(mem.get(PROTO378_KEY), '1'); assert.equal(readProto378('', st), true);
  assert.equal(readProto378('?som378=0', st), false); assert.equal(readProto378('', st), false);
  assert.equal(readProto378('?som378=1', null), true); assert.equal(readProto378('', { getItem() { throw Error('bloqueado'); } }), false);
  assert.equal(combatantKey('greedA'), 'greed'); assert.equal(combatantKey('greedB'), 'greed'); assert.equal(combatantKey('vorgazhek'), 'vorgazhek');
});

test('roteamento: eventos reais → protótipo do combatente certo; sem protótipo/desligado → som atual', () => {
  assert.match(m, /case 'meleeHit':if\(d\.result==='hit'\)\{if\(a\?\.kind==='vhazrael'&&worldAudio\.bossHit\)worldAudio\.bossHit\(\);else if\(!worldAudio\.cue\?\.\('hit',combatantKey\(a\?\.kind\)\)\)worldAudio\.hit\(\);/);
  assert.match(m, /worldAudio\.cue\?\.\('swing',combatantKey\(a\.kind\),\{when:Math\.max\(0,\(d\.at\|\|0\)\/r-\.06\)\}\)/, 'corte do chefe agendado no 1º frame de dano');
  assert.match(m, /case 'dashStart':if\(a\)\{a\.dashSndAt=performance\.now\(\);if\(!worldAudio\.cue\?\.\('dash',combatantKey\(a\.kind\)\)\)worldAudio\.whoosh\(\);\}break;/);
  for (const k of ['dodge', 'lunge', 'vzClose']) assert.match(m, new RegExp(`case '${k}':if\\(!dashSoundJust\\(a\\)\\)worldAudio\\.whoosh\\(\\);break;`), k + ' não duplica o dash');
  assert.match(m, /if\(!worldAudio\.cue\?\.\('dash','prota'\)\)worldAudio\.whoosh\(\);/, 'dash do herói');
  assert.match(m, /if\(type==='active'&&e\.kind==='basic'\)worldAudio\.swing\(e\.step,e\.sword\);/, 'corte do herói no frame ativo');
  assert.ok(!/startFpSwing\(\);worldAudio\.swing\(e\.step,e\.sword\);/.test(m), 'não toca mais no início do gesto');
  const sq = rd('enemy1-squad3d.js'); assert.match(sq, /if \(act\.type === 'dodge' && act\.anim === 'dash' && a\.T\.boss\) this\.event\('dashStart', \{ actor: a \}\);/, 'todo dash de chefe (inclusive Ganância) emite evento');
  const sw = rd('sword-rites3d.js'); assert.match(sw, /if\(a\.kind==='basic'&&a\.t>=a\.def\.open&&!a\.released\)\{a\.released=true;this\.api\.event\('active',a\);\}/, "'active' dispara uma vez por golpe, na abertura da janela de dano");
});

test('dash de chefe: o engine emite dashStart uma vez por dash, só para chefes', async () => {
  const { Enemy1Squad: EnemySquad } = await import('../enemy1-squad3d.js');
  const ev = []; const sq = Object.create(EnemySquad.prototype); sq.event = (t, d) => ev.push([t, d.actor.id]); sq.time = 0;
  const boss = { id: 1, T: { boss: true }, anim: { rev: 0 } }, mob = { id: 2, T: {}, anim: { rev: 0 } };
  sq.begin(boss, { type: 'dodge', anim: 'dash' }); sq.begin(mob, { type: 'dodge', anim: 'dash' }); sq.begin(boss, { type: 'melee', anim: 'x' });
  assert.deepEqual(ev, [['dashStart', 1]]);
});

test('cue(): só toca com o modo ligado, respeita cooldown e devolve false sem amostra (o chamador mantém o som atual)', async () => {
  const mem = new Map(); globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  globalThis.location = { search: '' }; globalThis.document = { hidden: false, addEventListener() {} };
  const plays = []; let now = 0;
  const node = () => ({ gain: { value: 1, setTargetAtTime() {}, cancelScheduledValues() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, Q: { value: 0 }, detune: { value: 0 }, threshold: { value: 0 }, ratio: { value: 0 }, connect() {}, start() {}, stop() {}, playbackRate: { value: 1 }, buffer: null, loop: false });
  class AC { constructor() { this.state = 'running'; this.sampleRate = 8000; this.destination = {}; } get currentTime() { return now; }
    createGain() { return node(); } createDynamicsCompressor() { return node(); } createBiquadFilter() { return node(); } createOscillator() { return node(); } createConvolver() { return node(); } createStereoPanner() { return { pan: { value: 0 }, connect() {} }; }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n), duration: 1 }; } createBufferSource() { const s = node(); const st = s.start; s.start = (w) => { plays.push(s); }; return s; }
    decodeAudioData(ab, ok) { ok({ duration: 1 }); } resume() {} suspend() {} }
  globalThis.window = { AudioContext: AC }; globalThis.fetch = async u => u.endsWith('.json') ? { ok: true, json: async () => man } : { arrayBuffer: async () => new ArrayBuffer(8) };
  const A = createWorldAudio(); A.unlock(); await new Promise(r => setTimeout(r, 30));
  assert.equal(A.proto378, false); assert.equal(A.cue('dash', 'prota'), false, 'desligado: sons atuais');
  A.setProto378(true); assert.equal(mem.get(PROTO378_KEY), '1');
  assert.equal(A.cue('dash', 'vhazrael'), false, 'sem protótipo para esse combatente/evento → som atual');
  const n0 = plays.length; assert.equal(A.cue('dash', 'prota'), true); assert.equal(plays.length, n0 + 1);
  assert.equal(A.cue('dash', 'prota'), true); assert.equal(plays.length, n0 + 1, 'cooldown: não metralha'); now += .2;
  assert.equal(A.cue('dash', 'prota'), true); assert.equal(plays.length, n0 + 2);
  A.setProto378(false); assert.equal(A.cue('dash', 'prota'), false); assert.equal(mem.get(PROTO378_KEY), '0');
});

test('música da Ganância: só no modo de teste e só dentro da dimensão; loop volta ao duelo (compasso)', () => {
  const au = rd('audio3d.js'); assert.match(au, /const on = proto378 && s\.dimension === 'greed'; if \(bank\.loop\('p378:mus:greed', musicBus, on \? \.9 : 0, \{ release: true \}\)/);
  const bk = rd('audio-banco3d.js'); assert.match(bk, /src\.loopStart = a\.loop_inicio_s; src\.loopEnd = src\.buffer\.duration; src\.start\(0, 0\);/);
  assert.match(rd('adm-panel3d.js'), /\['som','🔊 Som · Mod 378'/); assert.match(m, /onSound378:\(\)=>worldAudio\.setProto378\(!worldAudio\.proto378\)/);
});
