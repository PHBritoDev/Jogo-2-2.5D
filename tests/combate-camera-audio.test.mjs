/**
 * Missão combate/câmera/movimento/áudio (briefing 17/11/2026) — regras travadas por teste.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PROTA_LOCO, protaMoveDef, BASIC_TRAIL } from '../prota-combat3d.js';
import { MOBILITY } from '../combat-mobility3d.js';
import { BOSS_MOVES } from '../boss-choreography3d.js';
import '../vhazrael3d.js';
import { bossGap } from '../enemy1-squad3d.js';

const m = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../mundo-3d-prototype.html', import.meta.url), 'utf8');

test('P1: canvas acompanha resize/zoom/rotação (sem faixa de fundo); estilo controlado pelo CSS', () => {
  assert.ok(/renderer\.setSize\(innerWidth,innerHeight,false\);/.test(m), 'o setSize inicial não grava px no estilo');
  assert.ok(/function resize\(\)\{[^}]*renderer\.setSize\(w,h,false\)/.test(m), 'todo resize ajusta o buffer');
  assert.ok(/addEventListener\('orientationchange'/.test(m) && /visualViewport\.addEventListener\('resize',resize\)/.test(m));
  assert.ok(/#scene\{position:fixed;inset:0;width:100%;height:100%/.test(html));
});
test('P1: mouse no PC — pointer lock, yaw 360° contínuo, pitch só sem inverter, mesma sensibilidade 1ª/3ª pessoa', () => {
  assert.ok(/requestPointerLock/.test(m) && /document\.addEventListener\('mousemove',e=>\{if\(!mouseLocked\)return;/.test(m));
  assert.ok(/function lookDelta\(dx,dy\)\{const s=\.004\*userSettings\.sensitivity;[^}]*cameraYaw-=dx\*s;cameraPitch=THREE\.MathUtils\.clamp\(cameraPitch\+dy\*s,-1\.32,1\.32\);\}/.test(m));
  assert.ok(!/cameraYaw=THREE\.MathUtils\.clamp/.test(m), 'yaw nunca é limitado');
  assert.ok(/if\(cineActive\|\|dialogueOpen\|\|namePromptOpen\|\|gamePaused\|\|menuGate\)\{try\{document\.exitPointerLock\(\);/.test(m), 'cena/diálogo/pausa soltam o ponteiro');
});
test('P2: sem botão MIRAR; trava suave automática com histerese; golpe sempre orientado ao alvo válido', () => {
  assert.ok(!/id="aim"/.test(html) && !/MIRAR<\/span>/.test(html));
  // missão 19/11: a trava suave com histerese vive em chooseAttackTarget (alvo atual com bônus; analógico não solta o alvo perto)
  assert.ok(/chooseAttackTarget\(from,\{heroYaw:playerYaw,camYaw:cameraYaw\+Math\.PI,stick:st,cands,lockedId,currentId:prota302\.lockId/.test(m));
  assert.ok(/assist:true,range:lockOnActive\?18:9/.test(m));
  assert.ok(/function cycleSoftTarget\(\)/.test(m) && /cycleSoftTarget\(\);\}/.test(m));
});
test('P2: poder inimigo não prende a câmera — tomadas só nas fases de cena (com PULAR); queda/impacto jogáveis com a câmera do jogador', () => {
  const ex = fs.readFileSync(new URL('../vhazrael-extinction3d.js', import.meta.url), 'utf8');
  assert.ok(/else \{ if \(ph !== 'entry'\) shot = null;/.test(ex), 'nenhum resto de tomada na fase jogável');
  assert.ok(/blend: 1 - smooth\(\(u - \.7\) \/ \.3\)/.test(ex), 'a tomada da entrada devolve a câmera com blend antes da queda');
  assert.ok(/cine=!!o&&\/\^\(awaken\|orbit\|entry\)\$\/\.test\(o\.phase\)/.test(m) && /sk\.textContent='PULAR ›'/.test(m), 'tomadas travadas só nas fases de cena, com PULAR');
  assert.ok(/function vzCamRestore\(\)/.test(m) && /\/\*\* MOD 249[^]*nunca trava\s+controle/.test(m), 'deslocamento só no quadro desenhado; câmera do jogador devolvida');
  assert.ok(/if\(engaged&&!lockOnActive\)\{const k=portrait\?\.focusBlend\?\?\(newHero&&rites\.active\?\.def\?\.drive\?\.3:\.22\);/.test(m), 'fora do perfil de retrato de VORGAZHEK, o foco de combate conserva o limite de 30 %');
});
test('P3: VHAZRAEL — cadência por golpe (leve/médio/pesado), telegraph legível, cadeia de 3–4 e pausa tática', () => {
  const pool = BOSS_MOVES.vhazrael; assert.ok(pool.length >= 6);
  for (const mv of pool) {
    const real = mv.duration / mv.rate, first = mv.hits[0] / mv.rate;
    assert.ok(mv.rate >= 1 && mv.rate <= 1.7, mv.id);
    assert.ok(first >= .32, `${mv.id}: 1º impacto em ${first.toFixed(2)} s (precisa dar para ler)`);
    if (mv.fast) assert.ok(real <= .8, mv.id); else if (mv.heavy) assert.ok(real >= 1 && real <= 1.6, mv.id); else assert.ok(real <= 1.75, mv.id);
    for (let i = 1; i < mv.hits.length; i++) assert.ok((mv.hits[i] - mv.hits[i - 1]) / mv.rate >= .2, `${mv.id}: golpes distintos (sem dano duplo no mesmo arco)`);
  }
  const a = { id: 'vz' }; const gaps = Array.from({ length: 12 }, () => bossGap(a));
  assert.ok(gaps.filter(g => g < .2).length >= 8 && gaps.some(g => g > .6), 'quase colados, com respiração');
  const src = fs.readFileSync(new URL('../enemy1-squad3d.js', import.meta.url), 'utf8');
  assert.ok(/act\.t \+= dt \* \(act\.move\?\.rate \|\| 1\)/.test(src), 'janelas/traço/avanço/clipe no mesmo relógio');
  const rt = fs.readFileSync(new URL('../enemy1-squad-runtime3d.js', import.meta.url), 'utf8'); assert.ok(/b\.cur\.time=a\.act\.t/.test(rt), 'o clipe segue act.t (sem timeScale solto)');
});
test('P4: golpe básico sem projétil, dano pelo rastro colado à lâmina', () => {
  for (const mode of ['ground', 'run', 'dash', 'air', 'plunge']) for (let i = 0; i < (mode === 'ground' ? 5 : 1); i++) { const d = protaMoveDef(mode, i); assert.equal(d.energy, null); assert.equal(d.hit, 'physical'); assert.equal(d.trail, BASIC_TRAIL); }
});
test('P5: andar mais ágil (corrida só com comando) e 2º salto mais alto; 1º salto intacto', () => {
  assert.ok(PROTA_LOCO.walk >= 2.8 && PROTA_LOCO.walk <= 3.5 && PROTA_LOCO.run >= 6 && PROTA_LOCO.run <= 7.5);
  assert.ok(MOBILITY.airJumpK ** 2 / .92 ** 2 >= 1.25 && MOBILITY.airJumpK ** 2 / .92 ** 2 <= 1.45 && MOBILITY.maxJumps === 2);
});

/* ---------- P6: áudio real (ElevenLabs, fallback autorizado) no lugar do procedural genérico ---------- */
import { indexManifest, pickVariant, createSampleBank, BANK_LIMITS } from '../audio-banco3d.js';
const man = JSON.parse(fs.readFileSync(new URL('../audio/audio-manifest.json', import.meta.url), 'utf8'));
test('P6: manifesto rastreável — arquivo existe, hash confere, custo e origem registrados, um resultado por chamada', async () => {
  const { createHash } = await import('node:crypto');
  assert.ok(man.assets.length >= 35 && man.gasto_total_creditos > 0);
  for (const a of man.assets) {
    const buf = fs.readFileSync(new URL('../' + a.arquivo, import.meta.url)); assert.equal(createHash('sha256').update(buf).digest('hex'), a.sha256, a.assetId);
    assert.ok((a.custo_creditos_confirmado > 0 || a.custo_observacao) && /1 resultado por chamada/.test(a.origem) && a.prompt && a.evento);
    assert.ok(a.pico_dbfs <= 0 && a.pico_dbfs >= (a.categoria === 'combate378' || a.categoria === 'trilha471' /* −17 LUFS, como as dos Bispos */ ? -8 : -3) || a.loop, a.assetId + ': pico normalizado (Mod 378: combate nivelado por loudness, pico ≤ 0)'); assert.ok(a.media_db > -30, a.assetId + ': não é arquivo mudo');
    // Mod 386: camadas de ambiente longas (~51 s, sem costura) e trilhas de exploração esparsas (2,5 min) — baixadas só no bioma/na hora
    const lim = a.categoria === 'musica' ? 1.6 : a.categoria === 'trilha_exploracao' || a.categoria === 'trilha471' ? 2 : a.loop ? .75 : 200 / 1024;
    assert.ok(buf.length < lim * 1024 * 1024, a.assetId + ': leve para o celular');
  }
  for (const ev of ['swing:0', 'swing:1', 'swing:2', 'hit', 'block', 'parry', 'hurt', 'cb:swing:vhazrael', 'cb:heavy:vhazrael', 'cb:hit:vhazrael', 'whoosh', 'jump', 'land', 'step:grass', 'step:path', 'step:water', 'step:ash', 'thunder', 'amb:forestDay', 'amb:forestNight', 'amb:rain', 'amb:river', 'amb:falls', 'amb:cave', 'amb:dim:bishop1', 'step:dirt', 'step:wood', 'step:snow', 'amb:meadow', 'amb:villageNight', 'spot:bird', 'spot:owl', 'spot:leaves', 'spot:creak', 'spot:drip', 'mus:exploreDay', 'mus:exploreNight', 'mus:bishop1', 'mus:bishop2', 'mus:bishop3', 'mus:bishop4', 'mus:greed'])
    assert.ok(indexManifest(man).has(ev), 'evento coberto: ' + ev);
  assert.ok(!man.assets.some(a => /buraco negro|black hole/i.test(a.assetId + a.prompt)), 'sem sons dos poderes futuros do protagonista');
  assert.ok(!man.assets.some(a => !/^(cb:|mus:greed$)/.test(a.evento) && /ganancia|greed/i.test(a.assetId + a.prompt)), 'Ganância só nos sons de combate/música da Mod 378 (escopo da missão)');
});
test('P6: banco — variação sem repetir, carregamento preguiçoso com fallback, limite de vozes', async () => {
  const idx = indexManifest(man), list = idx.get('swing:0').concat(idx.get('swing:1')); let last = null;
  for (let i = 0; i < 20; i++) { const a = pickVariant(list, last); assert.notEqual(a.assetId, last); last = a.assetId; }
  const decoded = []; const ctx = { state: 'running', currentTime: 0, decodeAudioData: (ab, ok) => { decoded.push(ab); ok({ duration: 1 }); },
    createBufferSource: () => ({ playbackRate: { value: 1 }, connect() {}, start() {}, stop() {} }), createGain: () => ({ gain: { value: 1, setTargetAtTime(v) { this.value = v; } }, connect() {} }) };
  const bank = createSampleBank(ctx, { fetchFn: async (u) => u.endsWith('.json') ? { ok: true, json: async () => man } : { arrayBuffer: async () => new ArrayBuffer(8) } });
  await bank.init; assert.equal(bank.play('hit', {}), false, '1º pedido: ainda carregando → o chamador usa o procedural');
  await new Promise(r => setTimeout(r, 10)); assert.equal(bank.play('hit', {}), true, 'depois: só a amostra');
  for (let i = 0; i < 30; i++) bank.play('hit', {}); assert.ok(bank.stats().vozes <= BANK_LIMITS.voices);
  assert.equal(bank.play('nao-existe', {}), false);
  const mus = createSampleBank(ctx, { fetchFn: async (u) => u.endsWith('.json') ? { ok: true, json: async () => man } : { arrayBuffer: async () => new ArrayBuffer(8) } });
  await mus.init; assert.equal(mus.loop('mus:bishop2', {}, .9, { release: true }), false, 'música só baixa ao entrar na dimensão');
  await new Promise(r => setTimeout(r, 10)); assert.equal(mus.loop('mus:bishop2', {}, .9, { release: true }), true);
  assert.equal(mus.stats().decodificados, 1); mus.loop('mus:bishop2', {}, 0, { release: true });
  assert.equal(mus.stats().decodificados, 1, 'ainda em fade-out: não libera');
  mus.loop('mus:bishop2', {}, 0, { release: true }); assert.equal(mus.stats().decodificados, 0, 'depois do fade-out a faixa sai da memória'); assert.equal(mus.stats().loops, 0);
});
test('P6: trilhas originais por dimensão (4 Bispos + Ganância, Mod 378), custo medido, sem pré-carregar música no celular', () => {
  const mus = man.assets.filter(a => a.categoria === 'musica'); assert.equal(mus.length, 5);
  assert.deepEqual(mus.map(a => a.evento).sort(), ['mus:bishop1', 'mus:bishop2', 'mus:bishop3', 'mus:bishop4', 'mus:greed']);
  for (const a of mus) { assert.ok(/no vocals, no lyrics/i.test(a.prompt) && /^Original instrumental/.test(a.prompt), a.assetId); assert.ok(!/shadow fight|anime|naruto|zelda|dark souls/i.test(a.prompt), a.assetId + ': sem pedir imitação'); }
  assert.ok(mus.filter(a => a.custo_creditos_confirmado > 0).length >= 5);
  const au = fs.readFileSync(new URL('../audio3d.js', import.meta.url), 'utf8');
  assert.ok(/a\.categoria !== 'musica'( && a\.categoria !== 'combate378')?\)/.test(au) && /\{ release: true(, window:|\s*\})/.test(au), 'música baixada ao entrar e liberada depois do fade');
});
test('P6: audio3d usa as amostras nos eventos cobertos (procedural só de reserva); ambiente por bioma/dimensão', () => {
  const au = fs.readFileSync(new URL('../audio3d.js', import.meta.url), 'utf8');
  for (const ev of ["'hit'", "'hurt'", "'block'", "'parry'", "'whoosh'", "'land'", "'thunder'", "'swing:'"]) assert.ok(au.includes('bank.play(' + ev), ev);
  assert.ok(/bank\.loop\('amb:rain'/.test(au) && /L\('amb:dim:bishop1'/.test(au), 'camadas reais por bioma/dimensão');
  // Mod 386: nada de ambiente sintético genérico (grilos/pássaros em tons, vento/folhas/rio em ruído filtrado)
  assert.ok(!/function cricket\(|function bird\(|layers\.(wind|leaves|river|rain|cave) = loopNoise/.test(au), 'ambiente procedural genérico removido');
  assert.ok(/case 'windup':if\(a\?\.T\.boss\)/.test(m) && /combatCue\('hit',a\)/.test(m), 'chefes (VHAZRAEL incluso) com corte no 1º frame de dano e impacto próprios (Mod 378)');
  assert.ok(/biome:audioBiome\(\),dimension:voidMode\?\(dimKey\|\|'void'\):null/.test(m));
  assert.ok(/bank\.loop\(ev, musicBus, on \? \.9 : 0, \{ release: true, window:/.test(au) && /music\.set\(realMusic \? 'silent'/.test(au), 'trilha real da dimensão cala a música sintética');
});
