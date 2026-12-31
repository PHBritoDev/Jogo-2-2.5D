import { buildAbyssAxe } from './vorgazhek-axe3d.js?v=mod331';
import { buildExecutionerScythe } from './zarkhael-scythe3d.js?v=mod528';
import { buildRosarySword, buildAbyssJawSword } from './veraxion-swords3d.js?v=mod333';
import { buildCrimsonKatana } from './crimson-katana3d.js';
import { buildThroneBlade } from './vhazrael-vfx3d.js';
import { combatPose, combatMove } from './combat-choreography3d.js';
import { bossLift } from './boss-choreography3d.js';
import { thronePose } from './vhazrael-choreo3d.js';
/**
 * MOD 245 — corpo do Enemy3 / mini-chefe do Ato III dentro do runtime da esquadra (enemy1-squad-runtime3d.js).
 *
 * Os GLBs não ganham clipes novos: Enemy3.glb tem Idle, Walking, Running, Attack, Triple_Combo_Attack,
 * Skill_03, Dead e um dash. Por cima deles há CAMADAS PROCEDURAIS (ossos apontados em espaço de mundo depois do mixer):
 * braço que acompanha a singularidade e a ergue acima da cabeça, arremesso com follow-through, braços abertos que
 * ordenam a barragem, mãos ao céu na tempestade e gesto de comando, transição de fúria, recuo leve/pesado e inclinação
 * no strafe. Os três combos da katana são AnimationClips nativos gerados no carregamento pelo mesmo assador de IK da
 * Mod 244 (combat-rig3d.js), com uma pose de katana própria — não são animações GLB novas.
 */
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Pose de mão/lâmina da katana para o assador nativo (guarda própria, saque baixo no Iaijutsu, guarda alta na Fúria). */
/* MOD 402: converte o tempo da magia (raise/charge/cut de THRONE) para as chaves da pose (1,65 / 4,45 / 5,15 s). */
function throneAgeToPose(t, T) { if (!T || !T.charge) return t; const m = (x, a, b, c, d) => c + (d - c) * Math.max(0, Math.min(1, (x - a) / Math.max(.01, b - a))); if (t < T.raise) return m(t, 0, T.raise, 0, 1.65); if (t < T.charge) return m(t, T.raise, T.charge, 1.65, 4.45); if (t < T.cut) return m(t, T.charge, T.cut, 4.45, 5.15); return 5.15 + (t - T.cut); }
export function katanaPose(m, t) {
  let i = m.hits.findIndex(h => t < h + .18); if (i < 0) i = m.hits.length - 1;
  const start = i ? m.hits[i - 1] + .12 : 0, end = i === m.hits.length - 1 ? m.duration : m.hits[i] + .18, hit = m.hits[i];
  const guard = m.iai ? [-.36, .96, .14] : m.heavy ? [-.1, 1.66, .02] : [-.26, 1.3, .36];
  const def = { ...combatMove('celeste'), pattern: m.patterns[i], duration: end - start, open: hit - start - .07, close: hit - start + .1, guard, spread: m.iai ? 1.28 : 1.12, lean: m.heavy ? .18 : .1 };
  const a = combatPose(def, Math.max(0, t - start));
  if (m.iai && t < m.open) { const k = smooth(t / (m.open * .55)) * (1 - smooth((t - m.open * .78) / (m.open * .22))); a.blade = a.blade.map((v, j) => v + ([-.45, -.4, -.8][j] - v) * k); } // lâmina para trás, junto ao quadril
  const len = Math.hypot(...a.blade) || 1; a.off = a.hand.map((v, j) => v - a.blade[j] / len * .36); a.offBlade = a.blade;
  if (m.iai && t < m.open * .92) { a.off = [.24, .98, .16]; a.offBlade = [.1, -.9, .3]; } // mão esquerda segura a "bainha" no quadril durante a carga
  a.air = bossLift(m, t) > .02; return a;
}
export const KATANA_SCALE = 1.05;
/** Arma do mini-chefe presa à mão: Katana Dragão Carmim (e3boss) e armas dos Bispos. Mod 389: o Demônio 4 luta com garras, cauda e bocas (sem a antiga Espada-Mandíbula). */
export function attachKatana(T, scene, b, kind = 'e3boss') {
  if (!b.hand) return;
  const vz = kind === 'vhazrael', vg = kind === 'vorgazhek', zk = kind === 'zarkhael', vx = kind === 'veraxion', w = vx ? buildRosarySword(T) : zk ? buildExecutionerScythe(T) : vg ? buildAbyssAxe(T) : vz ? buildThroneBlade(T) : buildCrimsonKatana(T), root = new T.Group(); root.add(w); w.scale.setScalar(vz || vg || zk || vx ? 1 : KATANA_SCALE);
  scene.add(root); if (w.userData.fx && !w.userData.fx.parent) scene.add(w.userData.fx); // fix 20/11: o comentário da missão 19/11 engolia estas chamadas (arma de TODOS os chefes com katana ficava fora da cena)
  b.weapon = w; b.weaponRoot = root; b.katana = true; b.wW = 0; b.kCast = 0; b.wDrop = 0;
  if (vx) { const w2 = buildAbyssJawSword(T), r2 = new T.Group(); r2.add(w2); scene.add(r2); b.weapon2 = w2; b.weaponRoot2 = r2; } // missão 20/11: segunda espada (mão esquerda)
}
/** Katana na mão: nos golpes nativos segue o osso (o assador alinhou +Y da mão com a lâmina); fora deles, guarda
    média apontando à frente/baixo e, ao conjurar, abaixada ao lado do corpo (troca espada ↔ magia). */
export function poseKatana(T, b, a, dt, time, low) {
  const root = b.weaponRoot, h = b.hand, w = b.weapon; if (!root || !h) return;
  const V = b._kv || (b._kv = { p: new T.Vector3(), d: new T.Vector3(), f: new T.Vector3(), x: new T.Vector3(), m: new T.Matrix4() });
  h.updateWorldMatrix(true, false); if (b.cabo) root.position.copy(b.cabo).applyMatrix4(h.matrixWorld); else h.getWorldPosition(root.position); // Mod 528: a arma sai da palma, não do pulso
  if (a.kind === 'vorgazhek') return poseAxe(T, b, a, dt, time, low, V);
  if (a.kind === 'zarkhael') return poseExecScythe(T, b, a, dt, time, low, V);
  if (a.kind === 'veraxion') return poseDualSwords(T, b, a, dt, time, low, V);
  const thr = a.alive && a.kind === 'vhazrael' && a.act && a.act.skill === 'throne' && a.act.type === 'cast' ? a.act : null;
  if (thr) { // Ruptura: lâmina orientada pela coreografia (gume no plano do golpe), presa à mão; cruza com a guarda ao terminar
    const P = thronePose(thr.t), fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fy, e = smooth((thr.dur - thr.t) / .35);
    V.d.set(fy * P.blade[0] + rx * P.blade[2], P.blade[1], fz * P.blade[0] + rz * P.blade[2]).normalize(); V.f.set(fy * .3 + rx * .12, -1, fz * .3 + rz * .12).normalize(); V.d.lerp(V.f, 1 - e).normalize();
    V.p.set(rx, 0, rz); V.x.crossVectors(V.p, V.d).normalize(); V.f.crossVectors(V.x, V.d).normalize(); V.m.makeBasis(V.x, V.d, V.f); root.quaternion.setFromRotationMatrix(V.m);
  } else if (a.alive && a.act && (a.act.move || a.act.type === 'leap' || (a.kind === 'vhazrael' && a.act.skill === 'orbital'))) { h.getWorldQuaternion(root.quaternion); if (b.grip) root.quaternion.multiply(b.grip); } // a lâmina segue o osso nos golpes (Mod 320: empunhadura calibrada do VHAZRAEL.glb)
  else {
    const cast = a.alive && a.act && (a.act.type === 'cast' || a.act.type === 'phase2'); b.kCast += ((cast ? 1 : 0) - b.kCast) * Math.min(1, dt * 6);
    const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fy, k = b.kCast;
    if (a.kind === 'vhazrael') { V.d.set(fy * .3 + rx * .12, -1, fz * .3 + rz * .12).normalize(); if (b.carryW > .001 && b.carryBlade) V.d.lerp(b.carryBlade, b.carryW).normalize(); } else V.d.set(fy * .82 + rx * .18, -.32, fz * .82 + rz * .18); V.d.lerp(V.p.set(-fy * .2 + rx * .3, -1, -fz * .2 + rz * .3), k).normalize();
    if (!a.alive) { b.wDrop = Math.min(1, b.wDrop + dt * 1.6); V.d.lerp(V.p.set(rx, -.05, rz), b.wDrop).normalize(); }
    V.f.set(fy, 0, fz); V.f.addScaledVector(V.d, -V.f.dot(V.d)).normalize(); V.x.crossVectors(V.d, V.f).normalize(); V.m.makeBasis(V.x, V.d, V.f); root.quaternion.setFromRotationMatrix(V.m);
    if (!a.alive) root.position.y = Math.max(a.y + .12, root.position.y - b.wDrop * 1.2);
  }
  root.visible = b.holder.visible; w.userData.updateFx(time, a.phase2 ? 1 : 0, low, root.visible);
}
/** Missão 20/11 — Machado do Abismo do VORGAZHEK: SEMPRE preso ao osso RightHand com a empunhadura calibrada (idle, marcha,
    dash, golpes, salto e morte — nunca flutua nem vira para longe da mão). Se a cabeça afundaria no piso (clipes que varrem
    baixo), gira em torno da mão só o necessário para ficar acima do chão. O brilho do núcleo/lâmina de energia segue
    act.glow (Ascensão da Maré Abissal). */
function poseAxe(T, b, a, dt, time, low, V) {
  const root = b.weaponRoot, w = b.weapon; if (!V.q) { V.q = new T.Quaternion(); V.h = new T.Vector3(); }
  b.hand.getWorldQuaternion(root.quaternion); if (b.grip) root.quaternion.multiply(b.grip);
  // marcha/corrida/dash: o punho dos clipes de locomoção deixaria a haste espetada para o lado — o machado vai "arrastado",
  // cabeça baixa atrás-à-direita, gume à frente (mistura suave com a empunhadura dos golpes)
  const act = a.act, sp = Math.hypot(a.vx || 0, a.vz || 0), carry = a.alive && (act ? act.type === 'dodge' || act.type === 'run' : sp > .6) ? 1 : 0;
  b.axeCarry = (b.axeCarry || 0) + (carry - (b.axeCarry || 0)) * Math.min(1, dt * (carry ? 10 : 7));
  if (b.axeCarry > .01) { const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = -fz, rz = fy; V.d.set(-.25 * fy + .45 * rx, -.85, -.25 * fz + .45 * rz).normalize(); V.f.set(fy, 0, fz); V.x.copy(V.f).addScaledVector(V.d, -V.f.dot(V.d)).normalize(); V.f.crossVectors(V.x, V.d); V.m.makeBasis(V.x, V.d, V.f); if (!V.q2) V.q2 = new T.Quaternion(); V.q2.setFromRotationMatrix(V.m); root.quaternion.slerp(V.q2, b.axeCarry); }
  const L = .78, ax = V.h.set(0, L, 0).applyQuaternion(root.quaternion), floor = (a.y || 0) + .12 - root.position.y;
  if (ax.y < floor) { const want = Math.asin(Math.max(-1, Math.min(1, floor / L))), cur = Math.asin(Math.max(-1, Math.min(1, ax.y / L))); V.d.set(-ax.z, 0, ax.x); if (V.d.lengthSq() < 1e-4) V.d.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); /* haste na vertical: gira pelo eixo lateral do corpo */ { V.q.setFromAxisAngle(V.d.normalize(), want - cur); root.quaternion.premultiply(V.q); } b.vgClear = (b.vgClear || 0) + 1; }
  const g = a.alive && a.act ? a.act.glow || 0 : 0; b.vgCharge = (b.vgCharge || 0) + (g - (b.vgCharge || 0)) * Math.min(1, dt * (g > (b.vgCharge || 0) ? 9 : 5)); w.userData.charge(b.vgCharge);
  root.visible = b.holder.visible; w.userData.updateFx(time, a.phase2 ? 1 : 0, low, root.visible);
}
/** Missão 20/11 — Duas espadas do VÉRAXION: A (Rosário Carmesim) no osso RightHand, B (Abismo Voraz) no LeftHand, mesma
    empunhadura medida (lâmina em +Z do punho). Ponta acima do piso; brilho das duas segue act.glow. No Arremesso Voraz a B
    SAI da mão: a raiz dela vai para a posição lógica da espada voadora (a.vxThrown), girando no próprio eixo; volta à mão
    quando o ato termina (nunca duas cópias). */
function clearFloor(T, V, root, a, L) { const ax = V.h.set(0, L, 0).applyQuaternion(root.quaternion), floor = (a.y || 0) + .08 - root.position.y;
  if (ax.y < floor) { const want = Math.asin(Math.max(-1, Math.min(1, floor / L))), cur = Math.asin(Math.max(-1, Math.min(1, ax.y / L))); V.d.set(-ax.z, 0, ax.x); if (V.d.lengthSq() < 1e-4) V.d.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); V.q.setFromAxisAngle(V.d.normalize(), want - cur); root.quaternion.premultiply(V.q); } }
function poseDualSwords(T, b, a, dt, time, low, V) {
  if (!V.q) { V.q = new T.Quaternion(); V.h = new T.Vector3(); }
  const g = a.alive && a.act ? a.act.glow || 0 : 0; b.vxCharge = (b.vxCharge || 0) + (g - (b.vxCharge || 0)) * Math.min(1, dt * 8);
  const R = b.weaponRoot; b.hand.getWorldQuaternion(R.quaternion); if (b.grip) R.quaternion.multiply(b.grip); clearFloor(T, V, R, a, 1.2);
  b.weapon.userData.charge(b.vxCharge); R.visible = b.holder.visible; b.weapon.userData.updateFx(time, a.phase2 ? 1 : 0, low, R.visible);
  const L = b.weaponRoot2, s = a.vxThrown; if (!L) return;
  if (s && s.alive) { L.position.set(s.x, s.y, s.z); V.d.set(s.dx, 0, s.dz); V.q.setFromAxisAngle(V.h.set(0, 1, 0), Math.atan2(s.dx, s.dz)); L.quaternion.setFromAxisAngle(V.h.set(1, 0, 0), Math.PI / 2).premultiply(V.q); L.rotateOnAxis(V.h.set(0, 0, 1), s.spin || 0); b.vxThrowVis = true; }
  else if (b.lhand) { b.lhand.updateWorldMatrix(true, false); if (b.cabo) L.position.set(-b.cabo.x, b.cabo.y, b.cabo.z).applyMatrix4(b.lhand.matrixWorld); else b.lhand.getWorldPosition(L.position); b.lhand.getWorldQuaternion(L.quaternion); if (b.grip) L.quaternion.multiply(b.grip); clearFloor(T, V, L, a, 1.1); b.vxThrowVis = false; }
  b.weapon2.userData.charge(b.vxCharge); L.visible = b.holder.visible && !(a.act && a.act.type === 'vxThrow' && a.act.phase === 'beat'); b.weapon2.userData.updateFx(time, a.phase2 ? 1 : 0, low, L.visible);
}
/** Missão 20/11 — Foice do Carrasco do ZAR'KHAEL: presa ao osso RightHand com a empunhadura medida; quando o clipe junta as
    duas mãos (< 0,36 m), a haste é girada para passar pela mão ESQUERDA (empunhadura a duas mãos real, sem IK no esqueleto);
    cabeça e ponta inferior nunca abaixo do piso; brilho das fendas segue act.glow (Espiral do Carrasco). */
function poseExecScythe(T, b, a, dt, time, low, V) {
  const root = b.weaponRoot, w = b.weapon; if (!V.q) { V.q = new T.Quaternion(); V.h = new T.Vector3(); } if (!V.l) { V.l = new T.Vector3(); V.y = new T.Vector3(); V.i = new T.Quaternion(); }
  b.hand.getWorldQuaternion(root.quaternion); if (b.grip) root.quaternion.multiply(b.grip);
  if (b.lhand && a.alive) { b.lhand.getWorldPosition(V.l); const d = V.l.distanceTo(root.position), k = d < .36 ? 1 : d < .5 ? (.5 - d) / .14 : 0; b.zkTwo = (b.zkTwo || 0) + (k - (b.zkTwo || 0)) * Math.min(1, dt * 12);
    if (b.zkTwo > .01 && d > .05) { V.y.set(0, 1, 0).applyQuaternion(root.quaternion); V.l.sub(root.position).normalize(); if (V.l.dot(V.y) > -.2) { V.q.setFromUnitVectors(V.y, V.l); V.q.slerp(V.i, 1 - b.zkTwo); root.quaternion.premultiply(V.q); } } }
  // parado: a foice em pé ao lado do corpo, cabeça acima do ombro e lâmina pendendo à frente (presença do Carrasco)
  const idle = a.alive && !a.act && Math.hypot(a.vx || 0, a.vz || 0) < .6 ? 1 : 0; b.zkIdle = (b.zkIdle || 0) + (idle - (b.zkIdle || 0)) * Math.min(1, dt * (idle ? 4 : 10));
  if (b.zkIdle > .01) { if (!V.q2) V.q2 = new T.Quaternion(); const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = -fz, rz = fy; V.d.set(.12 * fy + .22 * rx, .95, .12 * fz + .22 * rz).normalize(); V.f.set(fy, 0, fz); V.x.copy(V.f).addScaledVector(V.d, -V.f.dot(V.d)).normalize(); V.f.crossVectors(V.x, V.d); V.m.makeBasis(V.x, V.d, V.f); V.q2.setFromRotationMatrix(V.m); root.quaternion.slerp(V.q2, b.zkIdle * .9); }
  for (const L of [1.65, -.6]) { const ax = V.h.set(0, L, 0).applyQuaternion(root.quaternion), floor = (a.y || 0) + .1 - root.position.y;
    if (ax.y < floor) { const R = Math.abs(L), want = Math.asin(Math.max(-1, Math.min(1, floor / R))), cur = Math.asin(Math.max(-1, Math.min(1, ax.y / R))); V.d.set(-ax.z, 0, ax.x); if (V.d.lengthSq() < 1e-4) V.d.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); /* haste na vertical: gira pelo eixo lateral do corpo */ { V.q.setFromAxisAngle(V.d.normalize(), want - cur); root.quaternion.premultiply(V.q); } } }
  const g = a.alive && a.act ? a.act.glow || 0 : 0; b.zkCharge = (b.zkCharge || 0) + (g - (b.zkCharge || 0)) * Math.min(1, dt * 8); w.userData.charge(b.zkCharge);
  root.visible = b.holder.visible; w.userData.updateFx(time, a.phase2 ? 1 : 0, low, root.visible);
}
/**
 * Missão 19/11 — postura armada do VHAZRAEL fora dos golpes (a espada caída "de braço cansado" destruía a presença).
 *  • Marcha do Executor (alvo a ≥ 4,2 m): punho à frente-direita na altura do peito, lâmina em diagonal para cima e para
 *    FORA do ombro direito (longe do rosto, do peito e das asas), cabeça no herói.
 *  • Guarda de Predador (perto): punho à frente do peito, lâmina apontada ao herói em diagonal — pronta para cortar.
 *  • Dash: a guarda abaixa e a lâmina vem junto ao corpo, sem cruzar a malha. Golpes, conjuração, bloqueio, salto e
 *    cambaleio usam o próprio clipe (peso 0 aqui) e a transição é suave (sem estalo).
 * Só osso do braço direito e um pouco do peito; pernas e passos continuam do Walking/Running/strafe.
 */
export const VZ_CARRY = Object.freeze({
  march: { rua: [.1, -.8, .42], rla: [.72, .48, .2], blade: [-.12, .84, .55], chest: -.06 },
  guard: { rua: [.45, -.72, .3], rla: [.92, .2, -.12], blade: [.78, .5, -.05], chest: .1 },
  dash: { rua: [.05, -.9, .35], rla: [.6, -.35, .2], blade: [.55, -.15, .45], chest: .14 },
  near: 4.2, rate: 7 });
const CARRY_OFF = typeof location !== 'undefined' && new URLSearchParams(location.search).has('vzSemPostura'); // QA antes/depois: ?vzSemPostura=1 desliga a camada
export function poseCarry(T, b, a, squad, dt) {
  if (a.kind !== 'vhazrael' || CARRY_OFF) return;
  const R = b.arms || (b.arms = findArms(b.model)); if (!R) return;
  const act = a.act, free = a.alive && (!act || act.type === 'dodge' || act.type === 'hop' || act.type === 'move') && !(a.airY > .35);
  b.carryW = (b.carryW || 0) + ((free ? 1 : 0) - (b.carryW || 0)) * Math.min(1, dt * VZ_CARRY.rate); // Fade clears before the first active frame even at the fastest clip rate.
  if (act?.move) b.carryW *= Math.max(0,1-act.t / act.move.open);
  const w = b.carryW; if (w < .01) return;
  const t = squad && squad.targets ? squad.targets.find(x => x.id === a.targetId) || squad.targets[0] : null, d = t ? Math.hypot(t.x - a.x, t.z - a.z) : 99;
  const want = act && act.type === 'dodge' ? 1 : d < VZ_CARRY.near ? .5 : 0; b.carryMode = (b.carryMode ?? want) + (want - (b.carryMode ?? want)) * Math.min(1, dt * 5);
  const m = b.carryMode, A = VZ_CARRY.march, G = VZ_CARRY.guard, D2 = VZ_CARRY.dash, mix = (k) => m <= .5 ? A[k].map((v, i) => v + (G[k][i] - v) * (m / .5)) : G[k].map((v, i) => v + (D2[k][i] - v) * ((m - .5) / .5));
  /* direita REAL do personagem: de frente para +Z, a mão direita fica em −X → (−fz, +fy) */
  const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = -fz, rz = fy, V = b._cv || (b._cv = { d: new T.Vector3(), s: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), p: new T.Vector3() });
  const D = (v) => V.d.set(fy * v[0] + rx * v[2], v[1], fz * v[0] + rz * v[2]).normalize();
  const ch = m <= .5 ? A.chest + (G.chest - A.chest) * (m / .5) : G.chest + (D2.chest - G.chest) * ((m - .5) / .5); turn(R.chest, V.p.set(0, 1, 0), ch * w, V);
  aim(R.rua, R.rla, D(mix('rua')), w, V); aim(R.rla, R.rh, D(mix('rla')), w, V);
  const bl = mix('blade'); b.carryBlade = (b.carryBlade || new T.Vector3()).set(fy * bl[0] + rx * bl[2], bl[1], fz * bl[0] + rz * bl[2]).normalize();
}
/** Camada procedural de conjuração por cima do clipe Skill_03 (ou do Idle), em espaço de mundo. */
export function poseCaster(T, b, a, squad, dt) {
  const R = b.arms || (b.arms = findArms(b.model)); if (!R) return;
  const act = a.act; let want = null;
  if (a.alive && act && act.type === 'cast' && /^(singularity|barrage|nadir|sanctum|constellation|drill|cage|throne|thorns|bombard|orbital)$/.test(act.skill)) want = act;
  else if (a.alive && act && act.type === 'phase2') want = act;
  b.castW = (b.castW || 0) + ((want ? 1 : 0) - (b.castW || 0)) * Math.min(1, dt * (want ? 9 : 5)); const w = b.castW; if (w < .01) { b.lastCastSkill = null; return; }
  if (want) { b.lastCastSkill = want.type === 'phase2' ? 'phase2' : want.skill; b.lastSpell = want.spellId; b.lastT = want.t; }
  const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = fz, rz = -fy, V = b._av || (b._av = { d: new T.Vector3(), s: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), c: new T.Vector3(), p: new T.Vector3() });
  const D = (f, u, r) => V.d.set(fy * f + rx * r, u, fz * f + rz * r).normalize();
  const s = squad && b.lastSpell ? squad.spells.find(x => x.id === b.lastSpell) : null, sk = b.lastCastSkill;
  if (sk === 'throne') { // MOD 249: as duas mãos no cabo — erguer, sustentar o pilar, preparo, corte e follow-through
    const pt = throneAgeToPose(b.lastT, s && s.T), P = thronePose(pt), tr = Math.min(1, Math.max(0, (pt - 1) / 1.3)), sh = tr * (1 - Math.min(1, Math.max(0, (pt - 4.3) / .1))) * .035 * Math.sin(b.lastT * 47); // tremor da carga (dura a carga inteira)
    turn(R.chest, V.p.set(rx, 0, rz), P.lean * w, V);
    aim(R.rua, R.rla, D(P.rua[0], P.rua[1], P.rua[2]), w, V); aim(R.rla, R.rh, D(P.rla[0] + sh, P.rla[1], P.rla[2]), w, V);
    aim(R.lua, R.lla, D(P.lua[0], P.lua[1], P.lua[2]), w, V); aim(R.lla, R.lh, D(P.lla[0] - sh, P.lla[1], P.lla[2]), w, V); }
  else if (sk === 'thorns') { for (const [ua, la, sd] of [[R.rua, R.rla, 1], [R.lua, R.lla, -1]]) aim(ua, la, D(.75, -.6, .35 * sd), w, V); turn(R.chest, V.p.set(rx, 0, rz), .35 * w, V); }
  else if (sk === 'bombard') { aim(R.rua, R.rla, D(.35, .9, .25), w, V); aim(R.rla, R.rh, D(.3, .95, .1), w, V); aim(R.lua, R.lla, D(.7, .2, -.6), w * .8, V); turn(R.chest, V.p.set(rx, 0, rz), -.15 * w, V); } // MOD 254: comanda o emissor no alto
  else if (sk === 'orbital') { aim(R.rua, R.rla, D(.05, 1, .1), w, V); aim(R.rla, R.rh, D(0, 1, 0), w, V); aim(R.lua, R.lla, D(.3, .3, -1), w * .8, V); turn(R.chest, V.p.set(rx, 0, rz), -.25 * w, V); }
  else if (sk === 'sanctum' || sk === 'cage') { // Enemy4: mãos ao alto e golpe para o chão (marca/corrente cravando)
    const k = smooth(b.lastT / .5), down = b.lastT > .5; for (const [ua, la, sd] of [[R.rua, R.rla, 1], [R.lua, R.lla, -1]]) { aim(ua, la, down ? D(.7, -.7, .3 * sd) : D(.15, 1, .3 * sd), w * (down ? 1 : k), V); }
    turn(R.chest, V.p.set(rx, 0, rz), (down ? .3 : -.2) * w, V);
  } else if (sk === 'constellation') { for (const [ua, la, hd, sd] of [[R.rua, R.rla, R.rh, 1], [R.lua, R.lla, R.lh, -1]]) { aim(ua, la, D(.12, .45, 1 * sd), w, V); aim(la, hd, D(.1, .7, .7 * sd), w, V); } turn(R.chest, V.p.set(rx, 0, rz), -.22 * w, V); turn(R.head, V.p.set(rx, 0, rz), -.25 * w, V); } // braços abertos (referência)
  else if (sk === 'drill') { const kick = Math.sin(b.lastT * 25) * .06; aim(R.rua, R.rla, D(1, .08 + kick, .12), w, V); aim(R.rla, R.rh, D(1, .05, 0), w, V); aim(R.lua, R.lla, D(-.4, -.4, -.7), w * .8, V); turn(R.chest, V.p.set(rx, 0, rz), .12 * w, V); }
  else if (sk === 'singularity') {
    const ph = s ? s.phase : 'fly', k = s ? s.t : 0;
    if (ph === 'form') { aim(R.rua, R.rla, D(.8, .3, .25), w, V); aim(R.rla, R.rh, D(.9, .35, .05), w, V); aim(R.lua, R.lla, D(.5, .05, -.5), w * .7, V); }
    else if (ph === 'raise' || ph === 'throw') { // o braço acompanha a singularidade e a sustenta acima da cabeça
      R.rua.updateWorldMatrix(true, false); V.s.setFromMatrixPosition(R.rua.matrixWorld); V.c.set(s.x, s.y, s.z).sub(V.s).normalize();
      if (ph === 'throw') V.c.lerp(D(-.35, .85, .15), smooth(k / s.T.throw)).normalize(); aim(R.rua, R.rla, V.c, w, V); aim(R.rla, R.rh, V.c, w, V);
      turn(R.chest, V.p.set(rx, 0, rz), (ph === 'throw' ? -.22 : -.1) * w, V); aim(R.lua, R.lla, D(.6, .1, -.6), w * .7, V);
    } else { const f = smooth((b.lastT - (s ? s.T.form + s.T.raise + s.T.throw : 1.9)) / .25); // arremesso e follow-through
      aim(R.rua, R.rla, D(1, -.35 - .25 * f, .05), w, V); aim(R.rla, R.rh, D(1, -.5 * f, 0), w, V); turn(R.chest, V.p.set(rx, 0, rz), .28 * w, V); aim(R.lua, R.lla, D(-.3, -.6, -.6), w * .7, V); }
  } else if (sk === 'barrage') {
    const ph = s ? s.phase : 'close';
    if (ph === 'open') { for (const [ua, la, sd] of [[R.rua, R.rla, 1], [R.lua, R.lla, -1]]) { aim(ua, la, D(.25, .55, .85 * sd), w, V); } turn(R.chest, V.p.set(rx, 0, rz), -.18 * w, V); }
    else if (ph === 'volley') { const beat = Math.sin(b.lastT * 5) > 0; aim(R.rua, R.rla, beat ? D(1, .2, .12) : D(.3, .6, .8), w, V); aim(R.rla, R.rh, beat ? D(1, .1, 0) : D(.3, .7, .7), w, V); aim(R.lua, R.lla, beat ? D(.3, .6, -.8) : D(1, .2, -.12), w, V); }
    else { aim(R.rua, R.rla, D(.4, -.7, .3), w, V); aim(R.lua, R.lla, D(.4, -.7, -.3), w, V); }
  } else if (sk === 'nadir') {
    const ph = s ? s.phase : 'storm';
    if (ph === 'gather') { const k = 1 + .06 * Math.sin(b.lastT * 18); for (const [ua, la, hd, sd] of [[R.rua, R.rla, R.rh, 1], [R.lua, R.lla, R.lh, -1]]) { aim(ua, la, D(.12, 1, .28 * sd * k), w, V); aim(la, hd, D(.05, 1, .12 * sd), w, V); } turn(R.chest, V.p.set(rx, 0, rz), -.24 * w, V); turn(R.head, V.p.set(rx, 0, rz), -.35 * w, V); }
    else { aim(R.rua, R.rla, D(1, -.1, .12), w, V); aim(R.rla, R.rh, D(1, -.2, 0), w, V); aim(R.lua, R.lla, D(.2, .4, -.8), w * .8, V); turn(R.chest, V.p.set(rx, 0, rz), .15 * w, V); } // gesto de comando
  } else if (sk === 'phase2') { const k = Math.sin(Math.min(1, b.lastT / 1.15) * Math.PI); for (const [ua, la, sd] of [[R.rua, R.rla, 1], [R.lua, R.lla, -1]]) aim(ua, la, D(.2, .25, .95 * sd), w * k, V); turn(R.chest, V.p.set(rx, 0, rz), -.32 * w * k, V); turn(R.head, V.p.set(rx, 0, rz), -.4 * w * k, V); }
}
function findArms(model) {
  const r = {}; const map = { rua: ['RightUpperArm', 'mixamorigRightArm'], rla: ['RightLowerArm', 'mixamorigRightForeArm'], rh: ['RightHand', 'mixamorigRightHand'], lua: ['LeftUpperArm', 'mixamorigLeftArm'], lla: ['LeftLowerArm', 'mixamorigLeftForeArm'], lh: ['LeftHand', 'mixamorigLeftHand'], chest: ['Chest', 'mixamorigSpine2'], head: ['Head', 'mixamorigHead'] };
  model.traverse(o => { if (!o.isBone) return; for (const k in map) if (!r[k] && map[k].includes(o.name)) r[k] = o; }); // rigs humanoides e mixamo (Bispo1)
  return r.rua && r.rla && r.rh && r.lua && r.lla && r.lh && r.chest ? r : null;
}
function aim(b, child, dir, w, V) {
  if (!b || !child || w <= 0) return; b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
  V.p.setFromMatrixPosition(child.matrixWorld); const cur = V.s.setFromMatrixPosition(b.matrixWorld); cur.subVectors(V.p, cur); if (cur.lengthSq() < 1e-10) return; cur.normalize();
  V.q.setFromUnitVectors(cur, dir); V.q2.identity().slerp(V.q, Math.min(1, w)); b.getWorldQuaternion(V.q3); V.q2.multiply(V.q3); b.parent.getWorldQuaternion(V.q3).invert(); b.quaternion.copy(V.q3.multiply(V.q2)); b.updateMatrixWorld(true);
}
function turn(b, axis, ang, V) {
  if (!b || !ang) return; b.updateWorldMatrix(true, false); V.q.setFromAxisAngle(axis.normalize(), ang); b.getWorldQuaternion(V.q3); V.q.multiply(V.q3); b.parent.getWorldQuaternion(V.q3).invert(); b.quaternion.copy(V.q3.multiply(V.q)); b.updateMatrixWorld(true);
}
