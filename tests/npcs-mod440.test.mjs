// Mod 440 — NPCs sem repetição e com animação de verdade: variações do Meshy (mesma malha/esqueleto da base, roupa e rosto
// próprios), pacotes de clipes da biblioteca redirecionados, rotina sem o contorcionismo antigo e sem o clipe "sem fôlego".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ELDORIA_NPC_VARIANTS, ELDORIA_NPC_CLIP_PACKS, ELDORIA_NPC_ROTATION, pickNpcVariant, npcRoleClipName, NPC_IDLE_CLIPS } from '../eldoria-meshy-npcs.js';
import { NPC_CLIP_PRIORITY, clipFor, createVillagerBrain } from '../eldoria-npc-life.js';

const root = new URL('../', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8');
function glbJson(file) { const b = fs.readFileSync(new URL(file, root)), len = b.readUInt32LE(12); return JSON.parse(b.slice(20, 20 + len).toString()); }
const PACK_CLIPS = ['Idle_3', 'Idle_9', 'Idle_7', 'Stand_and_Chat', 'Talk_with_Hands_Open', 'Listening_Gesture', 'Female_Stand_Pick_Fruit_Basket', 'Collect_Object', 'Agree_Gesture', 'Chair_Sit_Idle_F', 'Chair_Sit_Idle_M', 'Dozing_Elderly', 'Sit_Cross_Legged_on_Floor', 'Wave_Library'];

test('variações: GLB com pele (JOINTS/WEIGHTS), textura própria, esqueleto da base e sem os clipes quebrados', () => {
  const seen = new Set();
  for (const [name, v] of Object.entries(ELDORIA_NPC_VARIANTS)) {
    const j = glbJson(v.file), p = j.meshes[0].primitives[0];
    assert.ok(p.attributes.JOINTS_0 !== undefined && p.attributes.WEIGHTS_0 !== undefined, name + ': pele');
    assert.equal(j.images.length, 1, name + ': uma textura');
    assert.ok(j.skins[0].joints.map(i => j.nodes[i].name).includes('Head'), name + ': esqueleto');
    const clips = (j.animations || []).map(a => a.name);
    assert.ok(!clips.some(c => /^_01a1b3e6|Triple_Combo|Regular_Jump|victory|^Alert$/.test(c)), name + ': sem contorcionismo/luta');
    assert.ok(clips.includes('Walking'), name + ': anda');
    const bytes = fs.statSync(new URL(v.file, root)).size; assert.ok(bytes < 2.2e6, name + ': leve');
    seen.add(v.file);
  }
  assert.equal(seen.size, 10, '10 pessoas diferentes');
});

test('pacotes por base têm os clipes da biblioteca', () => {
  for (const [sex, file] of Object.entries(ELDORIA_NPC_CLIP_PACKS)) {
    const names = (glbJson(file).animations || []).map(a => a.name);
    for (const c of PACK_CLIPS) assert.ok(names.includes(c), `${sex}: ${c}`);
  }
});

test('rotina: nunca o "inspecionar" contorcido nem o "sem fôlego"; conversa gesticula, escuta e concorda', () => {
  const all = Object.values(NPC_CLIP_PRIORITY).flat().map(r => r.source).join(' ');
  assert.ok(!/01a1b3e6|Short_Breathe/i.test(all));
  const clips = PACK_CLIPS.concat(['_01a1b3e4_x', '_01a1b3e6_x', 'Walking', 'Wave_One_Hand']).map(name => ({ name }));
  assert.equal(clipFor(clips, 'inspect').name, 'Collect_Object');
  assert.equal(clipFor(clips, 'idle').name, 'Idle_3');
  assert.equal(clipFor(clips, 'idle', 'Idle_7').name, 'Idle_7');
  const b = createVillagerBrain('morador', 3), seen = new Set();
  for (let i = 0; i < 400; i++) seen.add(b.update(.05, { heroDist: 1.5, heroAngle: 0, talking: true }).clip);
  for (const k of ['talk', 'listen', 'agree']) assert.ok(seen.has(k), 'conversa: ' + k);
  const r = createVillagerBrain('morador', 5); const states = new Set();
  for (let i = 0; i < 4000; i++) { const it = r.update(.1, {}); states.add(it.clip); if (it.state === 'rest') assert.ok(it.lean <= .2, 'sem curvar exausto'); }
  assert.ok(!states.has('look'));
});

test('rodízio: pedidos seguidos do mesmo tipo nunca saem iguais; papel parado/sentado anima de verdade', () => {
  for (const sex of ['man', 'woman', 'boy', 'girl']) {
    const c = {}; let last;
    for (let i = 0; i < 8; i++) { const v = pickNpcVariant(c, sex, 'adult'); assert.notEqual(v, last, sex + ' repetiu em sequência'); last = v; }
  }
  assert.equal(pickNpcVariant({}, 'man', 'elder'), 'Homem-Idoso');
  assert.equal(pickNpcVariant({}, 'man', 'adult', { variant: null }), null);
  for (const sex of Object.keys(NPC_IDLE_CLIPS)) assert.ok(/^Idle_[379]$/.test(npcRoleClipName('idle', sex, 'adult', 7)));
  assert.equal(npcRoleClipName('sit', 'man', 'adult', 1, { seat: true }), 'Chair_Sit_Idle_M');
  assert.equal(npcRoleClipName('sit', 'woman', 'elder', 1, { seat: true }), 'Dozing_Elderly');
  assert.ok(ELDORIA_NPC_ROTATION.man.length >= 3);
});

test('o jogo não usa mais o Npc-lod2 genérico para moradores (só bandidos e Gaspar)', () => {
  const src = read('mundo-3d-prototype.js');
  const calls = [...src.matchAll(/makeTownsfolk\(b,[^)]*\)/g)].map(m => m[0]).filter(c => !/b,tint,clipName,look/.test(c));
  for (const c of calls) assert.match(c, /bandit:true/, 'morador comum ainda clonado do Npc-lod2: ' + c);
  assert.match(src, /mk\('sensei',\{sex:'woman',variant:'Mulher-Idosa',p:MASTER/);
  assert.match(src, /villageTalkPartner=talker\.c;if\(trySideQuestTalk/);
});
