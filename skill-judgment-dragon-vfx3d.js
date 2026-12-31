import { createChamas, vesteFogo } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
import { dragonPose } from './dragao-rig3d.js';
import { DRAGON } from './skill-judgment-dragon3d.js';
/**
 * Mod 458 (G17) — Dragão do Julgamento com o dragão 3D do jogo. Pedido do criador: "substitua esse dragão genérico [...] por
 * esse dragão 3D real pegando fogo". É o Dragao.glb do Gaspar (32 ossos, pose procedural), com as escamas viradas em carvão,
 * fissuras de lava e labaredas presas ao corpo inteiro (chamas3d.js).
 *  • Nasce do círculo de fogo em volta do herói, sobe em espiral batendo as asas, ruge e cospe uma estrela de fogo.
 *  • Mergulha, abocanha, e a energia se fecha em volta do alvo antes de explodir em supernova; ele se desfaz em brasa.
 * Só desenha: dano, colisão e tempos continuam em skill-judgment-dragon3d.js.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export function createDragonVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'DragaoJulgamento'; root.visible = false; scene.add(root); let leve = false, rig = null, fogo = null;
  const chamas = createChamas(T, root, { max: 640 }), nova = createSupernova(T, root, { vagas: 2, leve: () => leve }), bola = nova.criaEstrela('solar', 1);
  const pos = new T.Vector3(), ant = new T.Vector3(), vel = new T.Vector3(), dir = new T.Vector3(0, 0, 1), a = new T.Vector3(), b = new T.Vector3(), boca = new T.Vector3(), alvo = new T.Vector3(), q = new T.Quaternion(), qr = new T.Quaternion(), m4 = new T.Matrix4(), O = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  let t0 = 0, fim = 0, ultima = 'idle', rola = 0, bate = 0, conta = 0, bolaAntes = false, novo = true, sorte = .29; const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  function setDragao(r) { if (rig) return; rig = r; rig.root.name = 'DragaoDeFogo'; root.add(rig.root); rig.root.visible = false; fogo = vesteFogo(T, rig.mesh, { onda: 5.5, brasa: .62, pele: .035, ganho: 3 }); }

  function update(s, camera, quality = 1) {
    if (!s.active && fim <= 0) { root.visible = false; ultima = 'idle'; return; } leve = quality === 0; root.visible = true;
    const t = s.active ? s.time : t0 + 1 / 60; if (t < t0) { chamas.clear(); nova.clear(); novo = true; bolaAntes = false; ultima = 'idle'; t0 = 0; } const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; if (s.active) fim = 1.2; else fim -= dt;
    const { phase, age: A, head, at } = s, muda = phase !== ultima; ultima = phase; const qt = leve ? .5 : 1; conta += dt * 60 * qt; let k = conta | 0; conta -= k; k = Math.min(3, k);
    /* chamado: o fogo corre em volta do herói e sobe */
    if (phase === 'channel') { const o = s.source, u = A / DRAGON.channel, gy = ground(o.x, o.z); for (let i = 0; i < k * 3; i++) { const g = t * 5.5 + i * 2.09 + al() * .7, r = 3.1 - 1.3 * u; chamas.solta(o.x + Math.cos(g) * r, gy + .12, o.z + Math.sin(g) * r, { vx: -Math.sin(g) * 2, vz: Math.cos(g) * 2, vy: 2 + 5 * u * al(), vida: .5 + al() * .4, de: .3, ate: .55 + .5 * u, sobe: 4, estica: 1.7, chao: gy }); } }
    if (phase === 'form' && muda) { const o = s.source, gy = ground(o.x, o.z); for (let i = 0; i < 40 * qt; i++) { const g = al() * 6.283, v = 3 + al() * 6; chamas.solta(o.x + Math.cos(g) * 1.6, gy + .2, o.z + Math.sin(g) * 1.6, { vx: Math.cos(g) * v, vz: Math.sin(g) * v, vy: 5 + al() * 9, vida: .7 + al() * .5, de: .5, ate: 1.5, estica: 1.6, chao: gy }); } }
    const voa = s.active && phase !== 'channel' && phase !== 'idle'; pos.set(head.x, head.y, head.z); if (novo) { ant.copy(pos); if (voa) novo = false; } if (dt > 0) { vel.subVectors(pos, ant).divideScalar(dt); ant.copy(pos); }
    const some = phase === 'explode' ? suave(A / .75) : 0, forma = (phase === 'form' ? suave(A / 1.1) : 1) * (1 - some), E = s.scale * 2.35 * (phase === 'form' ? .45 + .55 * suave(A / 1.4) : 1);
    if (rig) rig.root.visible = voa && forma > .01;
    if (voa && rig && forma > .01) {
      const antes = Math.atan2(dir.x, dir.z); alvo.set(s.dir.x, s.dir.y, s.dir.z).normalize(); if (phase === 'form') alvo.y *= .55; dir.lerp(alvo.normalize(), 1 - Math.exp(-dt * 9)).normalize(); const g1 = Math.atan2(dir.x, dir.z), vira = Math.atan2(Math.sin(g1 - antes), Math.cos(g1 - antes)) / Math.max(dt, .004); rola += (Math.max(-.7, Math.min(.7, -vira * .22)) - rola) * (1 - Math.exp(-dt * 5));
      const desce = phase === 'advance' ? suave(A / .5) * (1 - suave((A - 1.15) / .5)) : 0, soar = phase === 'soar', cospe = phase === 'fire', morde = phase === 'engulf' ? Math.min(1, A / DRAGON.engulf) : phase === 'compress' ? 1 : 0;
      bate += dt * (phase === 'form' ? 1.75 : desce > .4 ? .5 : phase === 'explode' ? 1.6 : 1.15);
      dragonPose(rig.bones, { t, flap: bate, flapAmp: 1.15 * (1 - desce * .6), glide: desce * .8, tuck: 1 - .5 * (phase === 'engulf' ? 1 : 0), grab: Math.max(desce * .5, phase === 'engulf' || phase === 'compress' ? .9 : 0), roar: soar ? Math.sin(Math.min(1, A / DRAGON.soar) * Math.PI * .8) : 0, breath: soar ? -suave(A / .5) : cospe ? 1 - suave((A - .25) / .5) : 0, biteU: phase === 'advance' ? .45 * s.mouth : phase === 'engulf' ? (morde < .53 ? .45 : .45 + (morde - .53) * .55) : 0, lookPitch: 0, bank: rola });
      const R = rig.root; R.scale.setScalar(E); m4.lookAt(dir, O, Y); q.setFromRotationMatrix(m4); R.quaternion.copy(q).multiply(qr.setFromAxisAngle(Z, rola)); R.position.set(0, 0, 0); R.updateMatrixWorld(true); rig.bones.head.getWorldPosition(a); R.position.copy(pos).sub(a); R.updateMatrixWorld(true); rig.bones.jaw.localToWorld(boca.set(0, -.012, .15));
      const u = fogo.u; u.uT.value = t; u.uForma.value = forma; u.uBrilho.value = 1.15 + .5 * (soar || cospe ? 1 : 0) + some; u.uTras.value.copy(vel).multiplyScalar(-.035).clampLength(0, 1.1); u.uTras.value.y += .55; if (fogo.pele) fogo.pele.visible = !leve;
      /* labaredas nas costas, nas asas e na cauda */
      const M = rig.mesh, nv = M.geometry.attributes.position.count; for (let i = 0; i < k * 6; i++) { M.getVertexPosition((al() * nv) | 0, b).applyMatrix4(M.matrixWorld); const r = al(); chamas.solta(b.x, b.y, b.z, { vx: vel.x * .7, vy: vel.y * .7, vz: vel.z * .7, vida: .3 + r * .3, de: .075 * E * (.6 + r * .5), ate: .03 * E, sobe: 4.5, estica: 1.6 }); }
      /* rente ao chão, o caminho pega fogo */
      if (phase === 'advance' || phase === 'engulf') { const g = ground(head.x, head.z); if (head.y - g < 6) for (let i = 0; i < k * 2; i++) chamas.solta(head.x + (al() - .5) * 3, g + .15, head.z + (al() - .5) * 3, { vy: 1.5, vida: .9 + al() * .8, de: .6, ate: 1.5, sobe: 3.5, estica: 1.45, chao: g }); }
      /* a estrela de fogo se junta na boca */
      if (soar) { const c = suave(A / DRAGON.soar); bola.poe(boca.x, boca.y, boca.z, .25 + .8 * c, 1); for (let i = 0; i < k; i++) { const g = al() * 6.283, h = (al() - .5) * 3; chamas.solta(boca.x + Math.cos(g) * 2, boca.y + h, boca.z + Math.sin(g) * 2, { vx: -Math.cos(g) * 5, vy: -h * 2.4, vz: -Math.sin(g) * 5, vida: .36, de: .2, ate: .45, sobe: 0, estica: 2.2 }); } }
    }
    const B = s.ball; if (B.active) { const f = suave((B.travel || 0) / 4); a.set(B.p.x, B.p.y, B.p.z); if (rig && f < 1) a.lerp(boca, 1 - f); bola.poe(a.x, a.y, a.z, 1.15 + .08 * Math.sin(t * 30), 1); bola.cauda(B.direction.x, B.direction.y, B.direction.z, 6.5); for (let i = 0; i < k * 2; i++) chamas.solta(a.x + (al() - .5) * .9, a.y + (al() - .5) * .9, a.z + (al() - .5) * .9, { vx: B.direction.x * 3, vy: B.direction.y * 3, vz: B.direction.z * 3, vida: .45 + al() * .4, de: 1, ate: .25, sobe: 1.4, estica: 1.5 }); } else if (phase !== 'soar') bola.some();
    if (bolaAntes && !B.active && B.impactTime >= 0) { const g = ground(B.at.x, B.at.z); nova.explode({ x: B.at.x, y: Math.max(B.at.y, g + 1), z: B.at.z, gy: g, raio: 5.4, paleta: 'solar', energia: 'magic3', dura: 1.6, pronta: true }); explode(B.at, g, 26 * qt, 8, 1.3); } bolaAntes = B.active;
    /* mordida: o fogo se fecha em volta do alvo e estoura */
    if (phase === 'compress') { const g = ground(at.x, at.z), u = A / DRAGON.compress; nova.casulo.poe(at.x, at.y, at.z, g, 3.4, 'solar'); nova.casulo.nivel(u, t); for (let i = 0; i < k * 3; i++) { const w = al() * 6.283, r = 4.5 - 2 * u, h = al() * 3; chamas.solta(at.x + Math.cos(w) * r, at.y - .8 + h, at.z + Math.sin(w) * r, { vx: -Math.cos(w) * r * 2.6, vy: (1 - h) * 1.5, vz: -Math.sin(w) * r * 2.6, vida: .42, de: .4, ate: .8, sobe: 0, estica: 2, chao: g }); } }
    if (phase === 'explode' && muda) { const g = ground(at.x, at.z); nova.casulo.solta(); nova.explode({ x: at.x, y: Math.max(at.y, g + 1.4), z: at.z, gy: g, raio: 9, paleta: 'solar', energia: 'skill_judgment_dragon', dura: 1.9, pronta: true }); explode(at, g, 60 * qt, 13, 2.1); }
    if (phase === 'explode' && A < 1.5) { const g = ground(at.x, at.z), f = 1 - A / 1.5; for (let i = 0; i < k * 2; i++) { const w = al() * 6.283, r = Math.sqrt(al()) * 4.2; chamas.solta(at.x + Math.cos(w) * r, g + .1, at.z + Math.sin(w) * r, { vy: 1.5, vida: .6 + al() * .6, de: .6 * f + .15, ate: 1.5 * f + .3, sobe: 4, estica: 1.45, chao: g }); } }
    chamas.update(dt); nova.update(dt, camera, typeof innerHeight === 'number' ? innerHeight : 720);
  }
  function explode(p, g, n, forca, tam) { for (let i = 0; i < n; i++) { const w = al() * 6.283, v = forca * (.3 + al() * .8); chamas.solta(p.x, Math.max(g + .3, p.y - .6), p.z, { vx: Math.cos(w) * v, vz: Math.sin(w) * v, vy: forca * .25 + al() * forca * .7, vida: .6 + al() * .9, de: tam * .4, ate: tam, sobe: 1, estica: 1.5, chao: g }); } }
  return { root, update, setDragao, get dragao() { return rig; }, stats: () => ({ dragao: !!rig, visivel: !!rig && rig.root.visible, nova: nova.stats() }),
    clear() { root.visible = false; fim = 0; t0 = 0; novo = true; bolaAntes = false; chamas.clear(); nova.clear(); bola.some(); if (rig) rig.root.visible = false; },
    dispose() { scene.remove(root); chamas.dispose(); nova.dispose(); fogo?.dispose(); } };
}
