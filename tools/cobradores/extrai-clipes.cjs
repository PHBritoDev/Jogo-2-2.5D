/* Mod 481 — tira do modelo do protagonista só os golpes de espada e guarda num arquivo leve (esqueleto + clipes) para os Cobradores.
   Uso: node tools/cobradores/extrai-clipes.cjs <pasta node_modules> [entrada.glb] [saida.glb] */
const path = require('path'), nm = process.argv[2], req = m => require(path.join(nm, m));
(async () => {
  const { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions'), { prune, resample, meshopt, dedup } = req('@gltf-transform/functions'), { MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder }), doc = await io.read(process.argv[3] || 'Prota_otimizado_2K.glb'), root = doc.getRoot();
  const quero = { Combat_Stance: 'guarda', _01a1b3e4_6f0c_705b_82f5_e9447d85cbef: 'parado', Weapon_Combo: 'combo', Weapon_Combo_1: 'combo1', Weapon_Combo_2: 'combo2', Triple_Combo_Attack: 'triplo', Skill_03: 'pesado', Quick_Step_and_Spin_Dodge: 'esquiva', Dead: 'queda', _01a1b3e6_e46e_7367_9007_2e104dc2e6b7: 'dor', Walk_Backward: 'recuo', Walking: 'anda', Running: 'corre' };
  for (const a of root.listAnimations()) { const n = quero[a.getName()]; if (!n) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); continue; } a.setName(n);
    for (const c of a.listChannels()) if (c.getTargetPath() !== 'rotation' && !(c.getTargetPath() === 'translation' && /hips/i.test(c.getTargetNode()?.getName() || ''))) c.dispose(); }
  for (const n of root.listNodes()) { n.setMesh(null); n.setSkin(null); }
  for (const s of root.listSkins()) s.dispose(); for (const m of root.listMeshes()) m.dispose(); for (const m of root.listMaterials()) m.dispose(); for (const t of root.listTextures()) t.dispose();
  await doc.transform(resample({ tolerance: 2e-4 }), dedup(), prune({ keepLeaves: true, keepAttributes: false }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(process.argv[4] || 'CobradorClipes.glb', doc); console.log('ok', root.listAnimations().map(a => a.getName()).join(' '));
})();
