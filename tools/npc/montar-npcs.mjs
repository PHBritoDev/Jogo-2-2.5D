// Mod 440 — monta os NPCs variados e os pacotes de clipes a partir de work/npc (malhas repintadas no Meshy + clipes da biblioteca).
// Saída na raiz do jogo: Npc-<Base>-<Papel>.glb (malha repintada + esqueleto/pesos/clipes da base) e NpcClipes-<Base>.glb (só os
// ossos e os clipes da biblioteca redirecionados para aquela base). Uso: NODE_PATH=<ferramentas>/node_modules node tools/npc/montar-npcs.mjs
// Depois deste, rode rosto.mjs --grava (rosto em alta e pintado) e cabelos.mjs (cortes sobre o crânio).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { NodeIO } = require('@gltf-transform/core');
const { prune } = require('@gltf-transform/functions');
const W = 'work/npc', A = `${W}/anim`;
export const BASES = { Mulher: 'MulherNpc-otimizado.glb', Homem: 'NPC_Masculino_Animado_Otimizado_1K.glb', Menino: 'CriancaNpc-otimizado.glb', Menina: 'MeninaNpc-otimizado.glb' };
export const VARIACOES = { 'Mulher-Padeira': 'mulher-padeira', 'Mulher-Pescadora': 'pescadora', 'Mulher-Idosa': 'idosa', 'Mulher-Camponesa': 'camponesa',
  'Homem-Ferreiro': 'ferreiro', 'Homem-Lavrador': 'lavrador', 'Homem-Mercador': 'mercador', 'Homem-Idoso': 'idoso', 'Menino-Aprendiz': 'menino', 'Menina-Florzinha': 'menina' };
const CLIPES = ['Idle_3', 'Idle_9', 'Idle_7', 'Stand_and_Chat', 'Talk_with_Hands_Open', 'Listening_Gesture', 'Short_Breathe_and_Look_Around', 'Female_Stand_Pick_Fruit_Basket',
  'Collect_Object', 'Agree_Gesture', 'Chair_Sit_Idle_F', 'Chair_Sit_Idle_M', 'Dozing_Elderly', 'Sit_Cross_Legged_on_Floor', 'Wave_One_Hand'];
const node = (script, ...a) => execFileSync(process.execPath, [script, ...a], { stdio: ['ignore', 'pipe', 'inherit'], env: process.env }).toString().trim().split('\n').pop();
const io = new NodeIO();
// o prune deixa para trás acessores de clipes descartados (só a raiz os referencia): remove na mão
const limpar = d => { for (const a of d.getRoot().listAccessors()) if (a.listParents().every(p => p.propertyType === 'Root')) a.dispose(); };
for (const [b, file] of Object.entries(BASES)) {
  const tmp = `${W}/${b}-com-clipes.glb`;
  console.log(node('tools/npc/redirecionar-clipes.mjs', file, tmp, ...CLIPES.map(c => `${A}/${c}.glb:${c === 'Wave_One_Hand' ? 'Wave_Library' : c}`)));
  // pacote: só ossos + clipes novos
  const d = await io.read(tmp), R = d.getRoot();
  for (const a of R.listAnimations()) if (!(CLIPES.includes(a.getName()) && a.getName() !== 'Wave_One_Hand') && a.getName() !== 'Wave_Library') a.dispose();
  for (const n of R.listNodes()) { n.setMesh(null); n.setSkin(null); }
  for (const m of R.listMeshes()) m.dispose(); for (const s of R.listSkins()) s.dispose(); for (const t of R.listTextures()) t.dispose(); for (const m of R.listMaterials()) m.dispose();
  await d.transform(prune({ keepLeaves: true })); limpar(d);
  await io.write(`NpcClipes-${b}.glb`, d); console.log('pacote', `NpcClipes-${b}.glb`);
}
for (const [nome, src] of Object.entries(VARIACOES)) {
  const b = nome.split('-')[0], tex = `${W}/${src}-tex.glb`; if (!existsSync(tex)) { console.warn('falta', tex); continue; }
  console.log(node('tools/npc/vestir-variacao.mjs', BASES[b], tex, `Npc-${nome}.glb`));
  // tira da variação os clipes que nenhum morador usa (o contorcionismo "_01a1b3e6", golpes, pulo, comemoração)
  const d = await io.read(`Npc-${nome}.glb`); for (const a of d.getRoot().listAnimations()) if (/^_01a1b3e6|Triple_Combo|Regular_Jump|victory|^Alert$/i.test(a.getName())) a.dispose();
  await d.transform(prune()); limpar(d); await io.write(`Npc-${nome}.glb`, d);
}
// passada final: relê cada arquivo e tira os acessores órfãos que o descarte de clipes deixou
for (const f of [...Object.keys(BASES).map(b => `NpcClipes-${b}.glb`), ...Object.keys(VARIACOES).map(n => `Npc-${n}.glb`)]) {
  if (!existsSync(f)) continue; const d = await io.read(f); limpar(d); await io.write(f, d);
}
