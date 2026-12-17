// Mod 377 — olhos presos ao rig (soquetes medidos, filhos do osso Head, na pele) e Rito do Olho (transição II → III da
// Ganância no estilo da referência olho.mp4). Testes sem GPU: geometria dos soquetes, contrato do rito e do diretor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EYE_SOCKETS, SILHOUETTE_SOURCE, socketKey, attachEyeGlow } from '../eye-sockets3d.js';
import { RITE, RITE_BEATS, RITE_LENGTH, RITE_STAGE_AT, riteBeat } from '../greed-eye-rite3d.js';

const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR, new URL('../node_modules/three', import.meta.url).pathname, '/tmp/claude-0/tools/node_modules/three']) {
  if (!dir) continue; try { THREE = await import(dir.replace(/\/$/, '') + '/build/three.module.js'); break; } catch { /* próximo */ }
}

test('soquetes: todo modelo com olhos tem soquete medido e as silhuetas da abertura usam o esqueleto de origem', () => {
  for (const k of ['NewGanancia1', 'NewGanancia2', 'VHAZRAEL', 'NewBispo2_Otimizado', 'NewBispo3']) assert.ok(EYE_SOCKETS[k], k);
  for (const [sil, src] of Object.entries(SILHOUETTE_SOURCE)) { assert.equal(socketKey('assets/loading/' + sil + '?v=1'), src); assert.ok(fs.existsSync(new URL('../assets/loading/' + sil, import.meta.url)), sil); assert.ok(fs.existsSync(new URL('../' + src + '.glb', import.meta.url)), src); }
  assert.equal(socketKey('NewGanancia2.glb'), 'NewGanancia2');
  for (const [k, S] of Object.entries(EYE_SOCKETS)) { assert.ok(S.size > 0, k); if (S.L && S.R) { assert.ok(S.L[0] < 0 && S.R[0] > 0, k + ': olho L em −X e R em +X'); const sep = S.R[0] - S.L[0]; assert.ok(sep > S.size * 1.5 && sep < S.size * 6, k + ': separação plausível'); } }
  assert.ok(!EYE_SOCKETS.NewBispo4, 'Bispo 4 continua com olhos escuros (sem brilho)');
});

test('attachEyeGlow: brilho é filho do osso Head, no soquete, a 8% do tamanho acima da pele e com profundidade', { skip: !THREE && 'three ausente' }, () => {
  const T = THREE, head = new T.Bone(), hf = new T.Bone(); head.add(hf); hf.position.set(0, .02, .12); const root = new T.Group(); root.add(head); root.rotation.y = 1.1; root.position.set(3, 1, -2); root.updateMatrixWorld(true);
  const mat = new T.MeshBasicMaterial(), g = new T.PlaneGeometry(1, 1);
  const L = attachEyeGlow(T, { head, headfront: hf, key: 'NewGanancia2', side: -1, geometry: g, material: mat });
  assert.equal(L.parent, head); const S = EYE_SOCKETS.NewGanancia2;
  const d = L.position.clone().sub(new T.Vector3(...S.L)); assert.ok(Math.abs(d.length() - S.size * .08) < 1e-9, 'lift = 8% do olho'); assert.ok(d.z > 0, 'para fora do rosto (lado do headfront)');
  assert.equal(mat.depthTest, true); assert.equal(mat.depthWrite, false); assert.equal(mat.polygonOffset, true);
  const n = new T.Vector3(0, 0, 1).applyQuaternion(L.quaternion); assert.ok(n.z > .99, 'plano encara a frente do rosto');
  // anda/gira/voa junto: mover o corpo move o brilho (nenhuma coordenada de mundo fixa)
  const w0 = L.getWorldPosition(new T.Vector3()); root.position.y += 5; head.rotation.y = .6; root.updateMatrixWorld(true); const w1 = L.getWorldPosition(new T.Vector3());
  assert.ok(Math.abs(w1.y - w0.y - 5) < .05, 'sobe com o voo'); assert.equal(attachEyeGlow(T, { head, key: 'NewBispo4', side: 1, geometry: g, material: mat }), null);
  const C = attachEyeGlow(T, { head, headfront: hf, key: 'VHAZRAEL', side: 0, geometry: g, material: mat }); assert.ok(C.name.endsWith('-C'));
});

test('integração: abertura e Ganância in-game usam os soquetes (sem o vórtice à frente do headfront)', () => {
  const kit = rd('loading-kit3d.js'), rt = rd('greed-runtime3d.js');
  assert.match(kit, /import \{ EYE_SOCKETS, socketKey, attachEyeGlow \} from '\.\/eye-sockets3d\.js'/); assert.match(kit, /attachEyeGlow\(T, \{ head, headfront: a\.bones\.headfront, key, side/);
  assert.match(rt, /const key = phase2 \? 'NewGanancia2' : 'NewGanancia1', e = attachEyeGlow\(T, \{ head, headfront: hf, key, side: s/);
  assert.doesNotMatch(rt, /addScaledVector\(fwd, \.028\)/, 'o deslocamento de ~3 cm à frente do rosto saiu');
  const ev = JSON.parse(rd('docs/combate/evidencias/377-olhos-ganancia-in-game.json'));
  assert.deepEqual(ev.fases.map(f => f.fase), ['I', 'II', 'III']);
  for (const f of ev.fases) for (const o of f.olhos) { assert.equal(o.pai, 'Head'); assert.ok(o.skinGap_m != null && o.skinGap_m < .006 && o.skinGap_m > -.05, f.fase + ' ' + o.olho + ' na pele: ' + o.skinGap_m); }
});

test('Rito do Olho: as 12 batidas da referência, em ordem, contíguas e ligadas aos estágios do diretor', () => {
  assert.deepEqual(RITE_BEATS.map(b => b[0]), ['fenda', 'sigilo', 'pontos', 'jaula', 'manga', 'neon', 'lasers', 'tunel', 'coroa', 'pilar', 'erupcao', 'feixe']);
  for (let i = 1; i < RITE_BEATS.length; i++) assert.equal(RITE_BEATS[i][1], RITE_BEATS[i - 1][2], 'contíguas');
  assert.equal(RITE_BEATS[0][1], 0); assert.ok(Math.abs(RITE_LENGTH - (RITE.charge + RITE.rise + RITE.burst + RITE.reveal)) < 1e-9);
  assert.equal(riteBeat(RITE_STAGE_AT.rise + .01).name, 'pilar'); assert.equal(riteBeat(RITE_STAGE_AT.burst + .01).name, 'erupcao'); assert.equal(riteBeat(RITE_STAGE_AT.reveal + .01).name, 'feixe');
  assert.ok(RITE.charge >= 8, 'o olho tem tempo de tela (não truncado)'); assert.ok(RITE_LENGTH < 16, 'transição não arrasta a luta');
});

test('diretor II → III usa as durações do rito; HP/fases preservados; nada de fumaça no rito', async () => {
  const G = await import('../greed-boss3d.js'); const R = G.GK.phase.revive;
  assert.equal(R.charge, RITE.charge); assert.equal(R.rise, RITE.rise); assert.equal(R.burst, RITE.burst); assert.equal(R.reveal, RITE.reveal);
  const src = rd('greed-eye-rite3d.js'); assert.doesNotMatch(src, /smoke|fumaca(?!\.)|SpriteMaterial|PointsMaterial/i); assert.match(src, /Nada de fumaça/);
  const vfx = rd('greed-vfx3d.js'); assert.match(vfx, /if \(d\.stage === 'burst' && !RITE\) \{ abyssBoom\(/, 'o núcleo violeta genérico não aparece com o rito');
  const m = rd('mundo-3d-prototype.js'); assert.match(m, /const rc=squadRT&&squadRT\.greedRT&&squadRT\.greedRT\.rite&&squadRT\.greedRT\.rite\.cam;if\(rc\)\{camera\.position\.copy\(rc\.from\)/);
  assert.match(m, /d\.stage==='charge'\?GK_RITE\.charge\+\.2/, 'o herói não interrompe o rito');
});

test('Rito do Olho roda sem GPU: estado por batida, câmera autoral, corpo oculto só nas batidas do olho/coroa', { skip: !THREE && 'three ausente' }, async () => {
  const { createEyeRite } = await import('../greed-eye-rite3d.js'); const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, .1, 500);
  const r = createEyeRite(T, scene); r.start({ x: 2, y: -10, z: 1, yaw: 0 }, { x: 0, z: 1 }); const seen = new Set(); let hid = 0, shown = 0;
  for (let t = 0; t < RITE_LENGTH + .2; t += 1 / 30) { const c = r.update(1 / 30, cam); if (!c) break; seen.add(c.beat); if (r.hideBody) hid++; else shown++; assert.ok(Number.isFinite(c.from.x) && Number.isFinite(c.to.y) && c.fov > 20 && c.fov < 80); cam.position.copy(c.from); cam.lookAt(c.to); }
  assert.equal(seen.size, 12, [...seen].join()); assert.ok(hid > 0 && shown > 0); assert.equal(r.active, false, 'termina sozinho'); assert.equal(r.cam, null);
  r.start({ x: 0, y: 0, z: 0 }, null); r.stage('burst'); assert.equal(riteBeat(r.t).name, 'erupcao'); r.stage('rise'); assert.equal(riteBeat(r.t).name, 'erupcao', 'nunca volta no tempo'); r.stage('done'); assert.equal(r.active, false);
  r.dispose(); assert.equal(scene.children.length, 0);
});

test('fidelidade registrada do rito contra olho.mp4: média ≥ 0,80, nenhuma batida < 0,70, 12/12 batidas; rito visto in-game', () => {
  const f = JSON.parse(rd('docs/combate/evidencias/377-rito-olho-fidelidade.json'));
  assert.equal(f.batidas.length, 12); assert.ok(f.media_img >= .8, 'média ' + f.media_img); assert.ok(f.min_img >= .7, 'mínimo ' + f.min_img); assert.equal(f.checklist_batidas, '12/12');
  const g = JSON.parse(rd('docs/combate/evidencias/377-rito-olho-in-game.json')); assert.equal(g.batidas_vistas.length, 12); assert.deepEqual(g.erros, []); assert.equal(g.fim.phase, 3);
});

test('sintaxe ESM real dos módulos do Mod 377 (o carregador do navegador aceita cada arquivo)', async () => {
  const { spawnSync } = await import('node:child_process');
  const files = ['eye-sockets3d.js', 'greed-eye-rite3d.js', 'loading-kit3d.js', 'loading-cinematic3d.js', 'loading-battle3d.js', 'loading-waves3d.js', 'loading-fx3d.js', 'greed-boss3d.js', 'greed-vfx3d.js', 'greed-runtime3d.js', 'enemy1-squad-runtime3d.js', 'mundo-3d-prototype.js'];
  const code = `const vm=require('vm'),fs=require('fs');let bad=[];for(const f of ${JSON.stringify(files)}){try{new vm.SourceTextModule(fs.readFileSync(f,'utf8'))}catch(e){bad.push(f+': '+e.message)}}console.log(JSON.stringify(bad))`;
  const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', code], { cwd: (await import('node:url')).fileURLToPath(new URL('../', import.meta.url)), encoding: 'utf8' });
  assert.deepEqual(JSON.parse(r.stdout.trim() || '["sem saída: ' + r.stderr.replace(/"/g, "'") + '"]'), []);
});

test('nenhum comentário do Mod 377 engole código na mesma linha', () => {
  const files = ['eye-sockets3d.js', 'greed-eye-rite3d.js', 'loading-kit3d.js', 'loading-cinematic3d.js', 'loading-battle3d.js', 'loading-waves3d.js', 'greed-boss3d.js', 'greed-vfx3d.js', 'greed-runtime3d.js', 'enemy1-squad-runtime3d.js', 'mundo-3d-prototype.js', 'prota-blackhole-vfx3d.js', 'adm-panel3d.js', 'game-flow.js'];
  const bad = []; for (const f of files) rd(f).split('\n').forEach((l, i) => { const k = l.indexOf('// MOD 377'); if (k < 0) return; const tail = l.slice(k); if (/\b\w+\.\w+\([^)]*\)\s*;|\b(const|let|if|return)\s|\w+\s*=\s*[\w.]+\s*;|\}\s*\}/.test(tail)) bad.push(f + ':' + (i + 1)); });
  assert.deepEqual(bad, []);
});
