// Mod 440 — redireciona clipes do Meshy (rig humanoide de 28 ossos) para os esqueletos dos NPCs do jogo (66 ossos, mesmos
// nomes, outras rotações de repouso). Método por espaço do MUNDO: para cada osso, delta = mundo_animado · mundo_repouso⁻¹ na
// fonte; no alvo, mundo = delta · mundo_repouso_alvo; local = mundo_pai⁻¹ · mundo. O quadril leva o deslocamento proporcional à
// altura do quadril. Dedos e pontas sem par ficam em repouso.
// Uso: NODE_PATH=<ferramentas>/node_modules node tools/npc/redirecionar-clipes.mjs <alvo.glb> <saida.glb> <clipe1.glb[:Nome]> …
//      --tirar=<regex> remove clipes antigos do alvo cujo nome casar.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { NodeIO } = require('@gltf-transform/core');
const T = await import(pathToFileURL(require.resolve('three')).href);
const { Quaternion: Q, Vector3: V, Matrix4: M } = T;

const args = process.argv.slice(2), tirar = args.find(a => a.startsWith('--tirar='))?.slice(8), pos = args.filter(a => !a.startsWith('--'));
const [alvoF, saidaF, ...clipes] = pos;
const io = new NodeIO();

const parentOf = n => n.listParents().find(p => p.propertyType === 'Node') || null;
function chain(n) { const c = []; for (let p = n; p; p = parentOf(p)) c.unshift(p); return c; }
const restLocal = n => new M().compose(new V(...n.getTranslation()), new Q(...n.getRotation()), new V(...n.getScale()));

function sampler(ch) {
  const s = ch.getSampler(), tin = s.getInput().getArray(), out = s.getOutput().getArray(), k = out.length / tin.length;
  return t => { let i = 0; while (i < tin.length - 1 && tin[i + 1] < t) i++; const j = Math.min(i + 1, tin.length - 1), u = j === i ? 0 : Math.min(1, Math.max(0, (t - tin[i]) / (tin[j] - tin[i])));
    if (k === 4) { const a = new Q().fromArray(out, i * 4), b = new Q().fromArray(out, j * 4); return a.slerp(b, u); }
    return new V().fromArray(out, i * 3).lerp(new V().fromArray(out, j * 3), u); };
}

const alvo = await io.read(alvoF), AR = alvo.getRoot(), skinA = AR.listSkins()[0], jointsA = skinA.listJoints(), byNameA = new Map(jointsA.map(n => [n.getName(), n]));
if (tirar) for (const a of AR.listAnimations()) if (new RegExp(tirar, 'i').test(a.getName())) a.dispose();
// mundo de repouso do alvo (todas as ancestrais)
const worldRest = (n, cache) => { if (cache.has(n)) return cache.get(n); const p = parentOf(n), m = p ? worldRest(p, cache).clone().multiply(restLocal(n)) : restLocal(n); cache.set(n, m); return m; };
const restA = new Map(); for (const j of jointsA) worldRest(j, restA);
const hipsA = byNameA.get('Hips'), footA = byNameA.get('LeftFoot');
const buf = AR.listBuffers()[0];

for (const spec of clipes) {
  const [file, nome] = spec.split(':');
  const src = await io.read(file), SR = src.getRoot(), jointsS = SR.listSkins()[0].listJoints(), byNameS = new Map(jointsS.map(n => [n.getName(), n]));
  const anim = SR.listAnimations()[0], chans = anim.listChannels(), rot = new Map(), tra = new Map();
  for (const c of chans) { const n = c.getTargetNode(); if (c.getTargetPath() === 'rotation') rot.set(n, sampler(c)); else if (c.getTargetPath() === 'translation') tra.set(n, sampler(c)); }
  const times = Array.from(chans.find(c => c.getTargetPath() === 'rotation').getSampler().getInput().getArray());
  const restS = new Map(); for (const j of jointsS) worldRest(j, restS);
  const hipsS = byNameS.get('Hips'), footS = byNameS.get('LeftFoot');
  const hS = new V().setFromMatrixPosition(restS.get(hipsS)).y - new V().setFromMatrixPosition(restS.get(footS)).y;
  const hA = new V().setFromMatrixPosition(restA.get(hipsA)).y - new V().setFromMatrixPosition(restA.get(footA)).y, ratio = hA / hS;
  const pares = jointsA.filter(j => byNameS.has(j.getName()) && !/End$|headfront/i.test(j.getName()));
  const outR = new Map(pares.map(j => [j, []])), outT = [];
  // correção de repouso: gira a direção do osso do alvo (cabeça→filho) para a direção do mesmo osso na fonte
  const FILHO = { Spine: 'Chest', Chest: 'UpperChest', UpperChest: 'Neck', Neck: 'Head', LeftShoulder: 'LeftUpperArm', LeftUpperArm: 'LeftLowerArm', LeftLowerArm: 'LeftHand',
    RightShoulder: 'RightUpperArm', RightUpperArm: 'RightLowerArm', RightLowerArm: 'RightHand', LeftUpperLeg: 'LeftLowerLeg', LeftLowerLeg: 'LeftFoot', LeftFoot: 'LeftToes',
    RightUpperLeg: 'RightLowerLeg', RightLowerLeg: 'RightFoot', RightFoot: 'RightToes' };
  const pW = (m) => new V().setFromMatrixPosition(m), corr = new Map();
  for (const j of pares) { const c = FILHO[j.getName()], cA = c && byNameA.get(c), cS = c && byNameS.get(c);
    if (!cA || !cS) { corr.set(j, new Q()); continue; }
    const dA = pW(restA.get(cA)).sub(pW(restA.get(j))).normalize(), dS = pW(restS.get(cS)).sub(pW(restS.get(byNameS.get(j.getName())))).normalize();
    corr.set(j, new Q().setFromUnitVectors(dA, dS)); }
  const qTmp = new Q(), vTmp = new V(), sTmp = new V();
  for (const t of times) {
    // mundo animado da fonte
    const wS = new Map();
    const wsOf = n => { if (wS.has(n)) return wS.get(n); const p = parentOf(n);
      const lt = tra.has(n) ? tra.get(n)(t) : new V(...n.getTranslation()), lr = rot.has(n) ? rot.get(n)(t) : new Q(...n.getRotation());
      const m = new M().compose(lt, lr, new V(...n.getScale())); const w = p ? wsOf(p).clone().multiply(m) : m; wS.set(n, w); return w; };
    // alvo, de cima para baixo
    const wA = new Map();
    const waOf = n => { if (wA.has(n)) return wA.get(n); const p = parentOf(n), pw = p ? waOf(p) : new M();
      let m;
      if (outR.has(n)) {
        const s = byNameS.get(n.getName());
        const dq = new Q().setFromRotationMatrix(wsOf(s)).multiply(new Q().setFromRotationMatrix(restS.get(s)).invert());
        const wq = dq.multiply(corr.get(n)).multiply(new Q().setFromRotationMatrix(restA.get(n)));
        const pq = new Q(); pw.decompose(vTmp, pq, sTmp);
        const lq = pq.clone().invert().multiply(wq).normalize();
        let lt = new V(...n.getTranslation());
        if (n === hipsA) { const dS = new V().setFromMatrixPosition(wsOf(s)).sub(new V().setFromMatrixPosition(restS.get(s))).multiplyScalar(ratio);
          const wp = new V().setFromMatrixPosition(restA.get(n)).add(dS); lt = wp.applyMatrix4(pw.clone().invert()); outT.push(lt.x, lt.y, lt.z); }
        const arr = outR.get(n); if (arr.length >= 4) { const a = arr.length - 4; if (arr[a] * lq.x + arr[a + 1] * lq.y + arr[a + 2] * lq.z + arr[a + 3] * lq.w < 0) lq.set(-lq.x, -lq.y, -lq.z, -lq.w); }
        arr.push(lq.x, lq.y, lq.z, lq.w);
        m = new M().compose(lt, lq, new V(...n.getScale()));
      } else m = restLocal(n);
      const w = pw.clone().multiply(m); wA.set(n, w); return w; };
    for (const j of jointsA) waOf(j);
  }
  const name = nome || anim.getName(), A = alvo.createAnimation(name);
  const input = alvo.createAccessor().setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buf);
  for (const [j, arr] of outR) { const o = alvo.createAccessor().setType('VEC4').setArray(new Float32Array(arr)).setBuffer(buf);
    const sm = alvo.createAnimationSampler().setInput(input).setOutput(o).setInterpolation('LINEAR'); A.addSampler(sm).addChannel(alvo.createAnimationChannel().setTargetNode(j).setTargetPath('rotation').setSampler(sm)); }
  const ot = alvo.createAccessor().setType('VEC3').setArray(new Float32Array(outT)).setBuffer(buf);
  const st = alvo.createAnimationSampler().setInput(input).setOutput(ot).setInterpolation('LINEAR'); A.addSampler(st).addChannel(alvo.createAnimationChannel().setTargetNode(hipsA).setTargetPath('translation').setSampler(st));
  console.log('clipe', name, times.length, 'quadros', (times.at(-1)).toFixed(2) + 's', pares.length, 'ossos · razão do quadril', ratio.toFixed(3));
}
await io.write(saidaF, alvo);
console.log('gravado', saidaF);
