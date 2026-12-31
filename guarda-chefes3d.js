/**
 * Mod 544 — a guarda de cada chefe nas telas de abertura: uma pose só, arma presa no punho fechado e o corpo respirando.
 * Nenhum golpe, nenhum passo. Referência: tela de Elden Ring e Shadow Fight, em que o inimigo parado já mete medo.
 */
import { PALMA, fechaMao, fechaDedos, temDedos, encaixe, naMao, poeBraco } from './empunhadura3d.js';
import { twoBoneIK } from './loading-kit3d.js';
import { respiraDe } from './parado-calmo3d.js';

/** clipe e segundo que dão as pernas e o tronco; `mao` = uma entrada por mão que segura arma (medidas em frações da altura). */
export const GUARDA = Object.freeze({
  bispo1: { palma: 'vhazrael', clipe: 'Attack', em: 0, forca: 1.6, mao: [{ lado: 'Right', raio: .024, pega: -.13 }] },
  bispo2: { palma: 'vorgazhek', clipe: 'Attack', em: 0, forca: 1.5, tamanho: 1.3, mao: [
    { lado: 'Right', raio: .036, pega: -.35, onde: [.2, -.02, .2], ponta: [-.95, .62, .1], gume: [-.6, -.7, .1], dobra: [1, -.5, -.6] },
    { lado: 'Left', raio: .036, pega: .08, junto: true, dobra: [-1, -.8, .1] }] },
  bispo3: { palma: 'zarkhael', clipe: 'Charged_Upward_Slash', em: 0, forca: 1.6, mao: [
    { lado: 'Right', raio: .045, pega: .42, onde: [.32, .06, .14], ponta: [.35, .95, -.05], gume: [-.95, .3, .1], giro: 120, dobra: [.8, -1, -.4] }] },
  bispo4: { palma: 'veraxion', clipe: 'Weapon_Combo', em: 0, forca: 1.6, tamanho: 1.5, mao: [
    { lado: 'Right', raio: .03, pega: .87, invertida: true, giro: 180, onde: [.3, .02, .14], ponta: [-.55, .75, -.35], gume: [1, .7, .1], dobra: [1, -.2, -.6] },
    { lado: 'Left', raio: .03, pega: .87, invertida: true, giro: 180, onde: [-.3, .02, .14], ponta: [.36, .85, -.35], gume: [-1, .5, .1], dobra: [-1, -.2, -.6] }] },
  /* Mod 569: a Ganância fica na pose em que foi esculpida (braços abertos, palmas à mostra): levantar o braço rasgava a manga.
     Cada mão fecha na haste pelos ossos dos dedos; as duas foices sobem em V atrás das asas. */
  ganancia2: { palma: 'ganancia2', forca: 1.7, mao: [{ lado: 'Right', raio: .0125, dedos: { fundo: -.4 }, pega: 0, giro: 180 }, { lado: 'Left', raio: .0125, dedos: { fundo: -.4 }, pega: 0, giro: 0 }] },
  // o herói da tela inicial, visto de costas: em pé, peso nos dois pés, espada baixa do lado de fora
  heroi: { palma: 'heroi', clipe: '_01a1b3e4_6f0c_705b_82f5_e9447d85cbef', em: .05, forca: 1.5, mao: [{ lado: 'Right', raio: .0085, dedos: { fundo: 1, dedao: 1.6 }, pega: 0, invertida: true, giro: 180, onde: [.21, -.02, .05], ponta: [-.34, .9, -.16], gume: [1, .4, .1], dobra: [.9, -.3, -.7] }] }
});
/** As asas da Ganância (fase II) não têm clipe próprio: ficam presas ao peito e batem devagar enquanto ela plana. */
export function asasDaGanancia(T, bones, modelo) {
  modelo.updateMatrixWorld(true); const pai = bones.UpperChest, D = bones.Bone_059, E = bones.Bone_057; if (!pai || !D || !E) return () => {};
  for (const [filho, dono] of [[D, pai], [bones.Bone_050, D], [bones.Bone_053, E]]) if (filho && filho.parent !== dono) dono.attach(filho); modelo.updateMatrixWorld(true);
  const local = (b, v) => v.applyQuaternion(b.getWorldQuaternion(new T.Quaternion()).invert()).normalize(), base = modelo.getWorldQuaternion(new T.Quaternion());
  const L = [D, E].map((b, i) => ({ b, q: b.quaternion.clone(), frente: local(b, new T.Vector3(0, 0, 1).applyQuaternion(base)), cima: local(b, new T.Vector3(0, 1, 0)), s: i ? -1 : 1 })), a = new T.Quaternion(), c = new T.Quaternion();
  return (fase, forca = .34) => { for (const w of L) w.b.quaternion.copy(w.q).multiply(a.setFromAxisAngle(w.frente, w.s * (Math.sin(fase) * forca + .41))).multiply(c.setFromAxisAngle(w.cima, -w.s * (.05 + Math.cos(fase) * forca * .25))); };
}
/**
 * Monta a guarda. `a` = { model, bones, clips (por nome), H (altura no mundo) } já na escala final; `armas` = um Object3D por mão
 * (repetido ou null quando as duas mãos seguram a mesma arma). Devolve { clipe, prende() }: chame prende() depois de cada quadro.
 */
export function montaGuarda(T, a, quem, armas, guarda = GUARDA[quem]) {
  const b = a.bones, fonte = guarda.clipe && a.clips[guarda.clipe], tam = guarda.tamanho || 1, dedos = guarda.mao.map(m => temDedos(b, m.lado)), punhos = guarda.mao.map((m, i) => dedos[i] ? null : fechaMao(T, a.model, b[m.lado + 'Hand'], PALMA[guarda.palma][m.lado], { raio: m.raio }));
  const solta = Object.values(b).filter(o => /(Thumb|Index|Middle|Ring|Little)/.test(o.name)).map(o => [o, o.quaternion.clone()]);
  const mix = new T.AnimationMixer(a.model);
  if (fonte) { const ac = mix.clipAction(fonte); ac.play(); mix.setTime(guarda.em || 0); } a.model.updateMatrixWorld(true);
  const pose = new Map(); a.model.traverse(o => { if (o.isBone) pose.set(o, [o.position.clone(), o.quaternion.clone()]); }); mix.stopAllAction(); mix.uncacheRoot(a.model); for (const [o, [p, q]] of pose) { o.position.copy(p); o.quaternion.copy(q); } a.model.updateMatrixWorld(true);
  // Mod 569: mão com ossos nos dedos fecha por eles (raio em fração da altura); a malha não é tocada
  for (const [o, q] of solta) o.quaternion.copy(q); a.model.updateMatrixWorld(true); guarda.mao.forEach((m, i) => { if (dedos[i]) punhos[i] = fechaDedos(T, a.model, b, m.lado, { raio: m.raio * a.H, ...m.dedos }); }); const giros = guarda.mao.map((m, i) => encaixe(T, punhos[i], m));
  const R = new T.Vector3(-1, 0, 0).applyQuaternion(a.model.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(), U = new T.Vector3(0, 1, 0), F = new T.Vector3().crossVectors(U, R), mundo = v => new T.Vector3().addScaledVector(R, v[0]).addScaledVector(U, v[1]).addScaledVector(F, v[2]);
  for (const p of guarda.pes || []) { const pe = b[p.lado + 'Foot'], alvo = b.Hips.getWorldPosition(new T.Vector3()).add(mundo(p.onde).multiplyScalar(a.H)); if (!pe) continue;
    twoBoneIK(T, b[p.lado + 'UpperLeg'], b[p.lado + 'LowerLeg'], pe, alvo, mundo(p.joelho).normalize()); a.model.updateMatrixWorld(true);
    const q = pe.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromAxisAngle(R, -(p.bico || 0) * Math.PI / 180)); pe.quaternion.copy(pe.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); }
  a.model.updateMatrixWorld(true);
  let antes = null; guarda.mao.forEach((m, i) => { let o = m; if (m.junto) { const d = new T.Vector3(...antes.ponta).normalize().multiplyScalar((m.pega - antes.pega) * tam / a.H); o = { ...m, ponta: antes.ponta, gume: antes.gume, onde: antes.onde.map((v, k) => v + d.getComponent(k)) }; } else antes = m;
    if (o.onde) poeBraco(T, twoBoneIK, a, m.lado, punhos[i], giros[i], o); });
  const trilhas = []; a.model.traverse(o => { if (o.isBone) { trilhas.push(new T.QuaternionKeyframeTrack(o.name + '.quaternion', [0], o.quaternion.toArray()), new T.VectorKeyframeTrack(o.name + '.position', [0], o.position.toArray())); } });
  const clipe = respiraDe(T, a.model, new T.AnimationClip('guarda', 1, trilhas), { nome: 'guarda-' + quem, forca: guarda.forca || 1 });
  const q = new T.Quaternion(), v = new T.Vector3(); armas.forEach((w, i) => { if (w && guarda.mao[i] && !guarda.mao[i].junto) w.scale.setScalar(tam); });
  return { clipe, punhos, prende() { guarda.mao.forEach((m, i) => { if (!m.junto && armas[i]) naMao(T, armas[i], punhos[i], giros[i], m.pega * tam, q, v); }); } };
}
