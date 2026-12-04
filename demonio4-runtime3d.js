import { D4_TAIL_BONES } from './demonio4-rig3d.js';
/**
 * Mod 389 — camada procedural do Demônio 4 por cima do mixer (roda depois de mixer.update):
 *  • Três olhos independentes: cada um tem estado (alvo, permanência, sacada com velocidade angular limitada, limites
 *    anatômicos ±34° / ±26°) e pisca no próprio ritmo (às vezes duas vezes). Em combate dois olhos travam no herói e o
 *    terceiro vigia o entorno; fora de combate cada um escolhe sozinho (herói, chão, lados). Nada gira a cada quadro.
 *  • Cauda: durante a mira do Açoite a raiz gira (eixo vertical) para perseguir o alvo, com mola limitada.
 *  • Virar: torção do tronco/cabeça proporcional à velocidade de giro e contrapeso na cauda (sem clipe de "turn" duro).
 *  • Pontos do corpo (ponta da cauda, boca da barriga, boca da cabeça) para o VFX nascer no lugar certo.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createD4Runtime(T) {
  const pts = new Map(), _v = new T.Vector3(), _w = new T.Vector3(), _q = new T.Quaternion(), _p = new T.Quaternion(), _r = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), _e = new T.Euler();
  let seedN = 1; const rnd = () => { seedN = (seedN * 16807) % 2147483647; return (seedN - 1) / 2147483646; };
  function attach(b, a) {
    const m = b.model, g = n => m.getObjectByName(n); if (!g('Tail01')) return null;
    const eyes = [0, 1, 2].map(i => { const e = g('D4Eye' + i); return e && { e, ball: e.getObjectByName('D4Ball'), lid: e.getObjectByName('D4Lid'), yaw: 0, pitch: 0, ty: 0, tp: 0, mode: 'player', dwell: .4 + rnd() * 1.5, blinkIn: 1 + rnd() * 4, blink: -1, dbl: false, wx: 0, wz: 0 }; }).filter(Boolean);
    b.d4 = { tail: D4_TAIL_BONES.map(g), head: g('Head'), spine: g('Spine01'), jaw: g('D4Jaw'), belly: g('D4BellyUp'), eyes, aim: 0, twist: 0, yaw0: a.yaw, pts: { tip: { x: 0, y: 0, z: 0 }, belly: { x: 0, y: 0, z: 0 }, mouth: { x: 0, y: 0, z: 0 } } };
    return b.d4;
  }
  /** gira o osso em torno do eixo vertical do MUNDO (sem torcer o eixo próprio) */
  function yawBone(bone, ang) { if (!bone || !ang) return; bone.parent.getWorldQuaternion(_p); _r.setFromAxisAngle(Y, ang); _q.copy(_p).invert().multiply(_r).multiply(_p); bone.quaternion.premultiply(_q); }
  function pickMode(eye, i, combat, rand) {
    if (combat) return i === 1 && rand < .55 ? (rand < .25 ? 'ground' : 'roam') : 'player';
    return rand < .45 ? 'player' : rand < .62 ? 'ground' : rand < .8 ? 'roam' : (i === 0 ? 'left' : i === 2 ? 'right' : 'roam');
  }
  function pose(b, a, dt, time, squad) {
    const D = b.d4; if (!D) return; const t = squad && squad.targets && squad.targets.find(x => x.alive), combat = !!(a.act && (a.act.type === 'cast' || a.act.type === 'melee')) || (t && Math.hypot(t.x - a.x, t.z - a.z) < 7);
    // virar: torção proporcional ao giro (suavizada, limitada)
    const yr = clamp(wrap(a.yaw - D.yaw0) / Math.max(dt, 1e-3), -6, 6); D.yaw0 = a.yaw; D.twist += (clamp(yr * .07, -.32, .32) - D.twist) * Math.min(1, dt * 7);
    yawBone(D.spine, D.twist * .55); yawBone(D.head, D.twist * .45); yawBone(D.tail[1], -D.twist * .9);
    // cauda persegue o alvo durante a mira do Açoite
    let want = 0; const sp = a.act && a.act.spellId && squad.spells.find(s => s.id === a.act.spellId);
    if (sp && sp.type === 'd4tail' && sp.phase === 'wind' && t) want = clamp(wrap(Math.atan2(t.x - a.x, t.z - a.z) - a.yaw), -.55, .55);
    D.aim += clamp(want - D.aim, -2.2 * dt, 2.2 * dt); yawBone(D.tail[0], D.aim * .6); yawBone(D.tail[2], D.aim * .4);
    // olhos
    b.model.updateMatrixWorld(true);
    for (let i = 0; i < D.eyes.length; i++) { const E = D.eyes[i];
      E.dwell -= dt; if (E.dwell <= 0) { E.mode = !a.alive ? 'ground' : pickMode(E, i, combat, rnd()); E.dwell = (combat ? .5 : .9) + rnd() * (combat ? 1.1 : 2.2); const an = a.yaw + (rnd() - .5) * 2.4; E.wx = a.x + Math.sin(an) * (3 + rnd() * 5); E.wz = a.z + Math.cos(an) * (3 + rnd() * 5); }
      E.e.getWorldPosition(_v); let tx, ty, tz;
      if (E.mode === 'player' && t) { tx = t.x; ty = (t.y || 0) + (t.height || 1.8) * .85; tz = t.z; }
      else if (E.mode === 'ground') { tx = a.x + Math.sin(a.yaw) * 2.2; ty = a.y; tz = a.z + Math.cos(a.yaw) * 2.2; }
      else if (E.mode === 'left' || E.mode === 'right') { const s = E.mode === 'left' ? 1 : -1; tx = a.x + Math.sin(a.yaw + s * 1.1) * 5; ty = _v.y; tz = a.z + Math.cos(a.yaw + s * 1.1) * 5; }
      else { tx = E.wx; ty = _v.y - .4; tz = E.wz; }
      _w.set(tx - _v.x, ty - _v.y, tz - _v.z).normalize(); E.e.getWorldQuaternion(_q); _w.applyQuaternion(_q.invert());
      E.ty = clamp(Math.atan2(_w.x, _w.z), -.6, .6); E.tp = clamp(Math.asin(clamp(_w.y, -1, 1)), -.45, .45);
      const ey = E.ty - E.yaw, ep = E.tp - E.pitch, dist = Math.hypot(ey, ep), sp2 = Math.min(dist, (dist > .2 ? 11 : 4) * dt); // sacada rápida, ajuste fino lento
      if (dist > 1e-4) { E.yaw += ey / dist * sp2; E.pitch += ep / dist * sp2; }
      E.ball.rotation.set(-E.pitch, E.yaw, 0);
      // piscar fora de sincronia (às vezes duplo); morto = fecha devagar
      if (!a.alive) { E.lid.rotation.x += (1.45 - E.lid.rotation.x) * Math.min(1, dt * 2); continue; }
      if (E.blink < 0) { E.blinkIn -= dt; if (E.blinkIn <= 0) { E.blink = 0; E.blinkIn = 1.6 + rnd() * 4.5; E.dbl = rnd() < .18; } }
      let k = 0; if (E.blink >= 0) { E.blink += dt; const u = E.blink / .16; k = u < .45 ? u / .45 : u < .6 ? 1 : 1 - (u - .6) / .4; if (u >= 1) { if (E.dbl) { E.dbl = false; E.blink = 0; } else E.blink = -1; k = 0; } }
      E.lid.rotation.x = -1.65 + 3.1 * clamp(k, 0, 1);
    }
    // pontos do corpo para o VFX
    const P = D.pts, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), h = b.height || 2;
    if (D.tail[9]) { D.tail[9].getWorldPosition(_v); P.tip.x = _v.x; P.tip.y = _v.y; P.tip.z = _v.z; }
    if (D.belly) { D.belly.getWorldPosition(_v); P.belly.x = _v.x + fx * h * .05; P.belly.y = _v.y; P.belly.z = _v.z + fz * h * .05; }
    if (D.jaw) { D.jaw.getWorldPosition(_v); P.mouth.x = _v.x + fx * h * .07; P.mouth.y = _v.y - h * .02; P.mouth.z = _v.z + fz * h * .07; }
    pts.set(a.id, P);
  }
  return { attach, pose, pts };
}
