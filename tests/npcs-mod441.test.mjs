// Mod 441 — D2/D3: morador não "anda parado" (contorna o herói e obstáculos; travado = parado de verdade), carregador para
// e fala de frente, e a conversa vira um para o outro.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createVillagerBrain, createVillagerDriver } from '../eldoria-npc-life.js';

let THREE = null;
for (const dir of [process.env.COMBAT_THREE_DIR, process.env.AERIAL_THREE_DIR]) {
  if (!dir) continue; try { THREE = await import(pathToFileURL(dir.replace(/\/$/, '') + '/build/three.module.js').href); break; } catch { /* próximo */ }
}
const src = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

function walker(blocked, hero) {
  const model = new THREE.Group(), holder = new THREE.Group(); holder.add(model);
  const mk = n => new THREE.AnimationClip(n, 1, [new THREE.NumberKeyframeTrack('.position[x]', [0, 1], [0, 0])]);
  const npc = { model, holder, mixer: new THREE.AnimationMixer(model), animations: [mk('Walking'), mk('Idle_3'), mk('Stand_and_Chat')], idleName: 'Idle_3' };
  const brain = createVillagerBrain('moradora', 2, { waypoints: 2 });
  const drv = createVillagerDriver(THREE, npc, brain, { walkSpeed: 1, waypoints: [[0, 0], [0, 12]], blocked });
  holder.rotation.y = 0;
  const S = { atTarget: false }; // como no jogo: o mesmo objeto de sentidos a cada quadro
  const run = (secs, onStep) => { const out = []; for (let t = 0; t < secs; t += 1 / 30) { const h = holder.position, d = hero ? Math.hypot(hero.x - h.x, hero.z - h.z) : 1e9; let a = hero ? Math.atan2(hero.x - h.x, hero.z - h.z) - holder.rotation.y : 0; a = Math.atan2(Math.sin(a), Math.cos(a)); Object.assign(S, { heroDist: d, heroAngle: a, heroAhead: d < .8 && Math.abs(a) < .9, heroX: hero?.x, heroZ: hero?.z, talking: false, danger: false }); const before = h.clone(); drv.update(1 / 30, S); npc.mixer.update(1 / 30); const playing = npc.mixer._actions.filter(x => x.isRunning() && x.getEffectiveWeight() > .5).map(x => x.getClip().name); out.push({ moved: h.distanceTo(before), playing, d, state: brain.state }); onStep && onStep(h); } return out; };
  return { holder, run, brain };
}

test('D2: herói parado no caminho — a moradora contorna sem esbarrar e sem parar de vez', { skip: !THREE && 'three.js indisponível' }, () => {
  const hero = { x: 0, z: 5 }, w = walker(() => false, hero);
  const log = w.run(12);
  const minD = Math.min(...log.map(l => l.d));
  assert.ok(minD > .95, 'chegou perto demais: ' + minD.toFixed(2));
  assert.ok(w.holder.position.z > 6, 'passou do herói (z=' + w.holder.position.z.toFixed(2) + ')');
});

test('D2: sem passagem (parede) — nunca toca "andar" sem sair do lugar; desiste do ponto', { skip: !THREE && 'three.js indisponível' }, () => {
  const w = walker((x, z) => z > 3, null);
  const log = w.run(10);
  let inPlace = 0, worst = 0;
  for (const l of log) { if (l.playing.includes('Walking') && l.moved < 1e-4) { inPlace++; worst = Math.max(worst, inPlace); } else inPlace = 0; }
  assert.ok(worst <= 8, 'andou no lugar por ' + worst + ' quadros seguidos');
  assert.ok(w.brain.history.includes('pause'), 'desistiu do ponto e seguiu a rotina');
});

test('D2: encurralada (tudo bloqueado) — fica parada com o clipe parado, não anda no lugar', { skip: !THREE && 'three.js indisponível' }, () => {
  const w = walker(() => true, null), log = w.run(4);
  assert.ok(log.filter(l => l.state === 'walk').slice(15).every(l => l.playing.includes('Idle_3') && !l.playing.includes('Walking')), 'travada tocando andar');
});

test('D2/D3 no jogo: carregador para (parado de verdade) e fala na conversa; diálogo vira um para o outro', () => {
  assert.match(src, /function porterAnim\(P,moving,talking=false\)/);
  assert.match(src, /if\(cityPorter&&\(dialogueOpen\|\|cineActive\)\)\{porterAnim\(cityPorter,false,dialogueOpen&&villageTalkPartner===cityPorter\.c\);return;\}/);
  assert.ok(!/P\.c\.action\)P\.c\.action\.paused=!r\.moving/.test(src), 'o passo não segue tocando parado');
  assert.match(src, /function talkFacePartner\(/);
  assert.match(src, /function showDialogue\(pages,onFinish\)\{vooPousaJa\(\);\n if\(!cineActive&&!storyScene\)try\{[^\n]{0,120}talkFacePartner\(\);/);
  assert.match(src, /S\.heroX=P\.x;S\.heroZ=P\.z;/);
});
