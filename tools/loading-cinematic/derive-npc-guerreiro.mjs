/**
 * Mod 438 (C6) — NPC COM TEXTURA para a batalha da abertura. O criador: "os NPCs estão sem textura nenhuma e muito feios
 * [...] pode colocar as texturas nos NPCs, as caras". A silhueta (derive-silhouettes.mjs) continua na marcha; na batalha
 * entra este derivado do MESMO morador Meshy do jogo (mesmo esqueleto e clipes), com rosto e roupa: texturas reduzidas a
 * 512 px, malha simplificada com UV preservada, só os clipes usados na luta, meshopt.
 *
 * Uso (raiz do repositório):  NODE_PATH=<ferramentas>/node_modules node tools/loading-cinematic/derive-npc-guerreiro.mjs
 */
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
const require = createRequire(import.meta.url);
const R = p => require(require.resolve(p, { paths: [process.env.NODE_PATH || process.cwd()] }));
const { NodeIO } = R('@gltf-transform/core');
const { ALL_EXTENSIONS } = R('@gltf-transform/extensions');
const { prune, dedup, weld, simplify, resample, meshopt, textureCompress, quantize } = R('@gltf-transform/functions');
const { MeshoptSimplifier, MeshoptEncoder } = R('meshoptimizer');
const sharp = R('sharp');

export const SOURCE = { src: 'NPC_Masculino_Animado_Otimizado_1K.glb', out: 'assets/loading/npc-guerreiro.glb',
  clips: ['Walking', 'falling_down', 'Running', 'Alert', 'Regular_Jump', 'Triple_Combo_Attack', 'Arise'], ratio: .55, size: 512 };

await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const s = SOURCE, doc = await io.read(s.src), root = doc.getRoot();
for (const a of root.listAnimations()) if (!s.clips.includes(a.getName())) a.dispose();
await doc.transform(
  dedup(), weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: s.ratio, error: .002, lockBorder: true }),
  resample(), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [s.size, s.size], quality: 82 }),
  quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeWeight: 8 }),
  meshopt({ encoder: MeshoptEncoder, level: 'high' })
);
await io.write(s.out, doc);
console.log(s.out, (statSync(s.out).size / 1048576).toFixed(2) + ' MB', 'clips:', root.listAnimations().map(a => a.getName()).join(','),
  'texturas:', root.listTextures().map(t => t.getMimeType() + ' ' + (t.getSize() || []).join('x')).join(', '));
