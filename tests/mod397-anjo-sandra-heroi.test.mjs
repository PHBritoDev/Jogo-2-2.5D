// Mod 397 — Anjo-Guia novo (Meshy) com gestos de conversa, Sandra com golpes e poderes próprios, herói com nado/queda/nocaute novos.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const glbJson = f => { const b = fs.readFileSync(new URL('../' + f, import.meta.url)); assert.equal(b.readUInt32LE(0), 0x46546c67, f + ' é GLB'); const n = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + n).toString('utf8')); };
const world = read('mundo-3d-prototype.js');

test('AnjoGuia396.glb: modelo novo com malha, pele e os 9 clipes (repouso, andar, correr e 6 gestos), leve para celular', () => {
  const j = glbJson('AnjoGuia396.glb'), names = j.animations.map(a => a.name);
  for (const n of ['Idle', 'Walking', 'Running', 'Talk', 'Agree', 'Listen', 'Bow', 'Cast', 'Slam']) assert.ok(names.includes(n), n);
  assert.ok(j.skins && j.skins.length && j.meshes.length, 'malha com pele');
  for (const a of j.animations) assert.ok(a.channels.length >= 20, a.name + ' anima o corpo inteiro (não é clipe vazio de pose)');
  assert.ok(fs.statSync(new URL('../AnjoGuia396.glb', import.meta.url)).size < 6e6);
});

test('AnimKit396.glb: kit sem malha com os clipes do herói e da Sandra', () => {
  const j = glbJson('AnimKit396.glb'), names = j.animations.map(a => a.name);
  for (const n of ['SwimForward', 'SwimIdle', 'Fall', 'HitReaction', 'KnockDown', 'Arise', 'LungeKick', 'FlyingKick', 'SpellCast', 'Dodge', 'RunFast']) assert.ok(names.includes(n), n);
  assert.ok(!j.meshes && !j.images, 'só esqueleto e clipes');
});

test('Anjo-Guia: gestos tocam nas falas (Talk/Agree/Bow) e quando o herói fala (Listen); luta e jaula com Slam/Cast', () => {
  assert.match(world, /const GUIDE_GESTURES=\['Talk','Agree','Listen','Bow','Cast','Slam'\]/);
  assert.match(world, /function guideSpeaks\(who,text\)/);
  assert.match(world, /try\{guideSpeaks\(who,text\);\}catch\(_\)\{\}/, 'gancho no diretor de falas');
  assert.match(world, /guideGesture\('Slam',\{loop:true,force:true\}\)/);
  assert.match(world, /guideGesture\('Cast',\{force:true\}\)/);
  assert.match(world, /if\(mt\.metalnessMap\)mt\.metalness=\.36;/, 'ouro sem envMap não fica marrom');
});

test('Herói: kit Meshy transferido por direção dos ossos (nado, queda, golpe, nocaute e levantar)', () => {
  assert.match(world, /retargetWorldClips\(g,model,\/\^\(SwimForward\|SwimIdle\|Fall\|HitReaction\|KnockDown\|Arise\)\$\/,\{hips:true,absY:true,srcName:MESHY_RIG_NAMES\}\)/);
  assert.match(world, /actions\.knockDown=mixer\.clipAction\(c\.KnockDown\)/);
  assert.match(world, /actions\.kipUp=mixer\.clipAction\(c\.Arise\)/);
  assert.match(world, /heroKitPose\.apply\('SwimForward'/);
  assert.match(world, /heroKitPose\.apply\('Fall'/);
  assert.match(world, /travPoses\.tilt\(model,0,\.38\*moving\*trav\.swimW\)/, 'de bruços as costas sobem até a linha d’água');
  assert.match(world, /\(!actions\.knockDown\|\|activeAction!==actions\.knockDown\)/, 'o nocaute (voo para trás) não é puxado para o chão pelos pés');
});

test('retargetWorldClips: cada clipe parte da mesma pose; absY mede o quadril contra o repouso da origem', () => {
  const w = read('experiments/aerial-combat/world-protagonist.js');
  assert.match(w, /export const MESHY_RIG_NAMES=/);
  assert.match(w, /for\(const \[o,p,r\] of rest\)\{o\.position\.copy\(p\);o\.quaternion\.copy\(r\);\}/);
  assert.match(w, /absY\?sRestY:s0\.y-sGround/);
  assert.match(read('protagonist-aerial3d.js'), /world-protagonist\.js\?v=mod397b/);
});

test('Sandra: três golpes próprios (Corte Carmesim, Ilusão Rubra, Selo Escarlate), corre com RunFast e esquiva', () => {
  assert.match(world, /const SANDRA_MOVES=\[\{clip:'LungeKick'[^\]]*fx:'crescent'\},\{clip:'FlyingKick'[^\]]*fx:'illusion'\},\{clip:'SpellCast'[^\]]*fx:'seal'\}\]/);
  assert.match(world, /if\(!play\('RunFast'\)\)play\('run'\)/);
  assert.match(world, /play\('Dodge',true,\.55\)/);
  assert.match(world, /import \{createSandraVFX\} from '\.\/sandra-ally-vfx3d\.js\?v=mod396'/);
});

test('Poderes da Sandra: vermelho com núcleo branco, aditivos, pool fixo, sem fumaça; a ilusão usa skinning', async () => {
  const src = read('sandra-ally-vfx3d.js');
  assert.doesNotMatch(src, /smoke|puff|cloudTex|fbm\(/i, 'nenhuma textura/ruído de fumaça');
  assert.match(src, /AdditiveBlending/);
  assert.match(src, /#include <skinning_vertex>/);
  assert.match(src, /vec3\(1\., \.08, \.12\)/, 'carmim');
  const m = await import('../sandra-ally-vfx3d.js');
  assert.equal(m.SANDRA_VFX_BUILD, '396-sandra-poderes');
});

test('Ferramenta glb-merge-clips: junta clipes por nome de nó, sem Blender', () => {
  const t = read('tools/visual-lab/glb-merge-clips.cjs');
  assert.match(t, /nodeByName\.get\(nodeName\)/);
  assert.match(t, /--strip-mesh/);
});

test('Depuração: act1Ally/heroPlay/heroDrop/heroTrav expostos só no objeto de debug', () => {
  assert.match(world, /act1Ally\(\)\{const A=a1Ally;/);
  assert.match(world, /heroPlay\(n,f\)\{/);
  assert.match(world, /heroDrop\(h\)\{/);
});
