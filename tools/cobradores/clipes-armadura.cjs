/* Mod 481 — leva os golpes de espada (CobradorClipes.glb) para o esqueleto do corpo de armadura (Protagonista.glb) e grava só os clipes.
   Uso (com um servidor local na raiz do projeto): node tools/cobradores/clipes-armadura.cjs <pasta node_modules> http://127.0.0.1:4174 [origem.glb] [saida.glb] [Clipe,Clipe] */
const path = require('path'), nm = process.argv[2], base = process.argv[3], origem = process.argv[4] || 'CobradorClipes.glb', saida = process.argv[5] || 'CobradorArmaduraClipes.glb', quais = process.argv[6] ? process.argv[6].split(',') : null, req = m => require(path.join(nm, m)), { chromium } = req('playwright');
(async () => {
  const b = await chromium.launch({ headless: true }); let clipes, ossos;
  try {
    const p = await b.newPage(); p.on('pageerror', e => console.log(e.message));
    await p.route('**/__three/**', r => r.fulfill({ path: path.join(nm, 'three', r.request().url().split('/__three/')[1].split('?')[0]), contentType: 'text/javascript' }));
    await p.route('**/__assar.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="importmap">{"imports":{"three":"/__three/build/three.module.js","three/addons/":"/__three/examples/jsm/"}}</script>' }));
    await p.goto(base + '/__assar.html');
    [clipes, ossos] = await p.evaluate(async ([origem, quais]) => {
      const T = await import('three'), { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js'), L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
      const src = await L.loadAsync('/' + origem), dst = await L.loadAsync('/Protagonista.glb'), Sn = src.scene, Tn = dst.scene;
      const s = n => Sn.getObjectByName(n), t = n => Tn.getObjectByName('mixamorig' + n), W = o => o.getWorldPosition(new T.Vector3());
      const lados = f => ['Left', 'Right'].flatMap(f);
      const cadeia = [['Spine', 'Spine1', 'Spine', 'Chest'], ['Spine1', 'Spine2', 'Chest', 'UpperChest'], ['Spine2', 'Neck', 'UpperChest', 'Neck'], ['Neck', 'Head', 'Neck', 'Head'],
        ...lados(d => [[d + 'Shoulder', d + 'Arm', d + 'Shoulder', d + 'UpperArm'], [d + 'Arm', d + 'ForeArm', d + 'UpperArm', d + 'LowerArm'], [d + 'ForeArm', d + 'Hand', d + 'LowerArm', d + 'Hand'],
          [d + 'UpLeg', d + 'Leg', d + 'UpperLeg', d + 'LowerLeg'], [d + 'Leg', d + 'Foot', d + 'LowerLeg', d + 'Foot'], [d + 'Foot', d + 'ToeBase', d + 'Foot', d + 'Toes']])];
      const falta = cadeia.flat().filter((n, i) => !(i % 4 < 2 ? t(n) : s(n))); if (falta.length) throw Error('ossos ausentes: ' + falta);
      const base = (o, r, u) => { const x = r.clone().normalize(), z = new T.Vector3().crossVectors(x, u).normalize(), y = new T.Vector3().crossVectors(z, x).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
      const bQuadril = (h, l, r, sp) => base(h, W(r).sub(W(l)), W(sp).sub(W(h)));
      const dedo = (d, n) => t(d + 'Hand' + n + '1'), bMao = (h, i, m, p) => base(h, W(p).sub(W(i)), W(m).sub(W(h)));
      const repouso = []; Tn.traverse(o => { if (o.isBone) repouso.push([o, o.position.clone(), o.quaternion.clone()]); });
      Tn.updateMatrixWorld(true); Sn.updateMatrixWorld(true);
      const Q = o => o.getWorldQuaternion(new T.Quaternion()), poe = (o, q) => { o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize(); o.updateWorldMatrix(false, true); };
      const tH = t('Hips'), sH = s('Hips'), alt = (h, a, c) => W(h).y - Math.min(W(a).y, W(c).y), ratio = alt(tH, t('LeftFoot'), t('RightFoot')) / alt(sH, s('LeftFoot'), s('RightFoot'));
      const offH = bQuadril(tH, t('LeftUpLeg'), t('RightUpLeg'), t('Spine')).invert().multiply(Q(tH)), mx = new T.AnimationMixer(Sn), out = [], nomes = [tH, ...cadeia.map(c => t(c[0])), t('LeftHand'), t('RightHand')];
      const maos = {}; for (const d of ['Left', 'Right']) if (dedo(d, 'Index') && dedo(d, 'Middle') && dedo(d, 'Pinky')) maos[d] = bMao(t(d + 'Hand'), dedo(d, 'Index'), dedo(d, 'Middle'), dedo(d, 'Pinky')).invert().multiply(Q(t(d + 'Hand')));
      const pe = Math.min(W(t('LeftFoot')).y, W(t('RightFoot')).y), peS = Math.min(W(s('LeftFoot')).y, W(s('RightFoot')).y);
      for (const c of src.animations.filter(c => !quais || quais.includes(c.name))) {
        mx.stopAllAction(); const ac = mx.clipAction(c); ac.play(); const n = Math.ceil(c.duration * 30), tempos = [], val = nomes.map(() => []), pos = [];
        for (let f = 0; f <= n; f++) {
          const tt = Math.min(c.duration * f / n, c.duration - 1e-3); tempos.push(c.duration * f / n); for (const [o, a, q] of repouso) { o.position.copy(a); o.quaternion.copy(q); } Tn.updateMatrixWorld(true);
          ac.time = tt; mx.update(0); Sn.updateMatrixWorld(true);
          poe(tH, bQuadril(sH, s('LeftUpperLeg'), s('RightUpperLeg'), s('Spine')).multiply(offH)); const h = W(sH), pw = new T.Vector3(h.x * ratio, pe + (h.y - peS) * ratio, h.z * ratio); tH.parent.worldToLocal(pw); tH.position.copy(pw); tH.updateWorldMatrix(false, true); pos.push(pw.x, pw.y, pw.z);
          for (const [a, a2, o, o2] of cadeia) { const B = t(a), v1 = W(s(o2)).sub(W(s(o))).normalize(), v2 = W(t(a2)).sub(W(B)).normalize(); poe(B, new T.Quaternion().setFromUnitVectors(v2, v1).multiply(Q(B))); }
          for (const d in maos) { const S = k => s(d + k + 'Proximal'); poe(t(d + 'Hand'), bMao(s(d + 'Hand'), S('Index'), S('Middle'), S('Little')).multiply(maos[d])); }
          nomes.forEach((o, i) => { const v = val[i], q = o.quaternion, k = v.length && q.x * v.at(-4) + q.y * v.at(-3) + q.z * v.at(-2) + q.w * v.at(-1) < 0 ? -1 : 1; v.push(q.x * k, q.y * k, q.z * k, q.w * k); });
        }
        out.push({ nome: c.name, tempos, pos, val });
      }
      return [out, nomes.map(o => o.name)];
    }, [origem, quais]);
  } finally { await b.close(); }
  const { Document, NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions'), { resample, meshopt, dedup } = req('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer'); await MeshoptEncoder.ready;
  const d = new Document(), buf = d.createBuffer(), cena = d.createScene(), nos = ossos.map(n => { const o = d.createNode(n); cena.addChild(o); return o; });
  for (const c of clipes) {
    const a = d.createAnimation(c.nome), T = d.createAccessor().setType('SCALAR').setArray(new Float32Array(c.tempos)).setBuffer(buf);
    const poe = (no, alvo, tipo, v) => { const s = d.createAnimationSampler().setInput(T).setOutput(d.createAccessor().setType(tipo).setArray(new Float32Array(v)).setBuffer(buf)); a.addSampler(s).addChannel(d.createAnimationChannel().setTargetNode(no).setTargetPath(alvo).setSampler(s)); };
    poe(nos[0], 'translation', 'VEC3', c.pos); c.val.forEach((v, i) => poe(nos[i], 'rotation', 'VEC4', v));
  }
  await d.transform(resample({ tolerance: 2e-4 }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }); await io.write(saida, d);
  console.log('ok', clipes.map(c => c.nome).join(' '));
})();
