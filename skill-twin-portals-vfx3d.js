import { PORTALS } from './skill-twin-portals3d.js';
import { createChamas, createFaixas } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
import { createVortice } from './vortice3d.js';
/**
 * Mod 468 — Portais da Perseguição refeitos. Saíram os cones atrás dos aros, as pedras em volta e a energia com riscos pretos.
 *  • Cada portal é um vórtice com fundo (vortice3d.js): carmim à esquerda, violeta à direita, girando em sentidos opostos.
 *  • De dentro dele sai um jato de fogo com duas fitas enroladas; os dois se encontram no alvo e as cores se misturam.
 *  • Na pressão o fogo se fecha em volta do alvo; no fim ele estoura em duas ondas, uma de cada cor.
 * Só desenha: tempo, colisão e dano continuam em skill-twin-portals3d.js.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const COR = ['carmim', 'vazio'], NP = 14;

export function createTwinPortalsVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'PortaisPerseguicao'; root.visible = false; scene.add(root); let leve = false;
  const chamas = createChamas(T, root, { max: 520 }), faixas = createFaixas(T, root, { faixas: 8, segs: 18 }), nova = createSupernova(T, root, { vagas: 2, leve: () => leve });
  const bocas = COR.map((cor, i) => createVortice(T, root, { cor, giro: i ? -1 : 1 })), pts = new Float32Array(NP * 3), d = new T.Vector3(), l = new T.Vector3(), c = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  let t0 = 0, fim = 0, ultima = 'idle', conta = 0, segunda = -1, bateu = [false, false], sorte = .37; const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  function limpa() { chamas.clear(); faixas.clear(); nova.clear(); for (const b of bocas) b.some(); t0 = 0; ultima = 'idle'; segunda = -1; bateu = [false, false]; }
  function estoura(p, g, n, forca, tam, cor) { for (let i = 0; i < n; i++) { const w = al() * 6.283, v = forca * (.35 + al() * .75); chamas.solta(p.x, Math.max(g + .3, p.y - .4), p.z, { cor, vx: Math.cos(w) * v, vz: Math.sin(w) * v, vy: forca * (.2 + al() * .6), vida: .45 + al() * .6, de: tam * .35, ate: tam, sobe: .5, estica: 1.6, chao: g }); } }

  function update(s, camera, quality = 1) {
    if (!s.active && fim <= 0) { if (root.visible) { root.visible = false; limpa(); } return; } leve = quality === 0; root.visible = true;
    const t = s.active ? s.time : t0 + 1 / 60; if (t < t0) limpa(); const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; if (s.active) fim = 1.1; else fim -= dt;
    const { phase, age: A, center: C } = s, muda = phase !== ultima; ultima = phase; const qt = leve ? .5 : 1; conta += dt * 60 * qt; let k = conta | 0; conta -= k; k = Math.min(3, k);
    const abre = !s.active ? 0 : phase === 'open' ? suave(A / PORTALS.open) * (1 + .12 * Math.sin(Math.min(1, A / PORTALS.open) * Math.PI)) : phase === 'close' ? 1 - suave(A / PORTALS.close) : 1;
    faixas.comeca(camera, t);
    for (let i = 0; i < 2; i++) {
      const f = s.flows[i], P = s.portals[i], cor = COR[i], M = bocas[i].mesh; bocas[i].set(t + i * 7, abre, Math.min(1, abre * 1.4)); if (!s.active) continue;
      M.position.set(P.x, P.y, P.z); M.scale.setScalar(.98); const ex = camera.position.x - P.x, ez = camera.position.z - P.z, el = Math.hypot(ex, ez) || 1; M.lookAt(P.x - s.f.x * .6 + ex / el * .55, P.y, P.z - s.f.z * .6 + ez / el * .55);
      /* fogo que escapa da boca */
      if (abre > .2) for (let q = 0; q < k; q++) { const g = al() * 6.283, r = .96 * abre; d.set(Math.cos(g) * r, Math.sin(g) * r, 0).applyQuaternion(M.quaternion); l.set(-Math.sin(g), Math.cos(g), .3).applyQuaternion(M.quaternion).multiplyScalar(i ? -2.6 : 2.6); chamas.solta(P.x + d.x, P.y + d.y, P.z + d.z, { cor, vx: l.x, vy: l.y, vz: l.z, vida: .35 + al() * .35, de: .16, ate: .42, sobe: 1.5, estica: 1.8 }); }
      const voa = f.phase === 'flight', segura = f.phase === 'contact' && (phase === 'fire' || phase === 'pressure' || phase === 'compress'), vivo = voa || segura, forca = phase === 'compress' ? 1 - suave(A / PORTALS.compress) : 1;
      if (vivo) {
        const pulso = phase === 'pressure' ? 1 + .22 * Math.max(0, Math.sin(A * 15.7)) : 1; d.set(f.direction.x, f.direction.y, f.direction.z); l.crossVectors(Y, d).normalize(); c.crossVectors(d, l); const L = Math.hypot(f.p.x - P.x, f.p.y - P.y, f.p.z - P.z);
        /* o jato: miolo grosso e duas fitas enroladas, da boca até a ponta */
        const trilha = (raio, volta, sem, larg, fr) => { for (let j = 0; j < NP; j++) { const u = j / (NP - 1), dist = L * u, a = volta * dist * 1.25 - t * 11 * (i ? -1 : 1) + sem, r = raio * Math.sin(Math.min(1, u * 1.15) * Math.PI) + (raio ? .05 : 0), o = j * 3; pts[o] = P.x + d.x * dist + (l.x * Math.cos(a) + c.x * Math.sin(a)) * r; pts[o + 1] = P.y + d.y * dist + (l.y * Math.cos(a) + c.y * Math.sin(a)) * r; pts[o + 2] = P.z + d.z * dist + (l.z * Math.cos(a) + c.z * Math.sin(a)) * r; }
          faixas.poe(pts, NP, larg, fr * forca, cor, sem * .13 + i * .4, w => (.55 + .45 * Math.sin((1 - w) * 1.57)) * Math.min(1, .12 + w * 7)); };
        if (L > .3) { trilha(0, 0, .3, .62 * pulso, 1); trilha(.12, 1, 2, .34 * pulso, 1); if (!leve) { trilha(.62, 1, 0, .2, .95); trilha(.62, 1, 3.14, .2, .95); } }
        for (let q = 0; q < k * 3; q++) { const w = al() * 6.283, v = segura ? 3 + al() * 4 : 1.2; chamas.solta(f.p.x, f.p.y + (al() - .5) * .5, f.p.z, { cor, vx: (l.x * Math.cos(w) + c.x * Math.sin(w)) * v - d.x * 2, vy: Math.sin(w) * v, vz: (l.z * Math.cos(w) + c.z * Math.sin(w)) * v - d.z * 2, vida: .28 + al() * .3, de: .38 * pulso, ate: .85 * pulso, sobe: 1.5, estica: 1.35 }); }
      }
      if (f.phase === 'contact' && !bateu[i]) { bateu[i] = true; estoura(f.at, ground(f.at.x, f.at.z), 14 * qt, 7, .9, cor); }
      if (f.phase === 'wall' && !bateu[i]) { bateu[i] = true; estoura(f.at, ground(f.at.x, f.at.z), 10 * qt, 5, .8, cor); }
      if (f.phase === 'waiting') bateu[i] = false;
    }
    faixas.termina();
    /* os dois fogos giram em volta do alvo e se fecham */
    if (phase === 'pressure' || phase === 'compress') { const g = ground(C.x, C.z), u = phase === 'pressure' ? .55 * A / PORTALS.pressure : .55 + .45 * A / PORTALS.compress; nova.casulo.poe(C.x, C.y, C.z, g, 2.5 - .5 * u, 'usura'); nova.casulo.nivel(u, t);
      for (let q = 0; q < k * 2; q++) { const w = t * 8 + q * 3.14 + al() * .5, r = 2.5 - 1.5 * u; chamas.solta(C.x + Math.cos(w) * r, C.y - .7 + al() * 1.6, C.z + Math.sin(w) * r, { cor: COR[q % 2], vx: -Math.sin(w) * 6 - Math.cos(w) * 3, vz: Math.cos(w) * 6 - Math.sin(w) * 3, vy: .6, vida: .34, de: .35, ate: .75, sobe: .5, estica: 2 }); } }
    if (phase === 'burst' && muda) { const g = ground(C.x, C.z); nova.casulo.solta(); nova.explode({ x: C.x, y: Math.max(C.y, g + 1.2), z: C.z, gy: g, raio: 6.6, paleta: 'eclipse', energia: 'skill_twin_portals', dura: 1.5, pronta: true }); estoura(C, g, 34 * qt, 11, 1.6, 'carmim'); segunda = .13; }
    if (phase === 'close' && muda) nova.casulo.solta();
    if (segunda >= 0 && (segunda -= dt) < 0) { const g = ground(C.x, C.z); nova.explode({ x: C.x, y: Math.max(C.y, g + 1.8), z: C.z, gy: g, raio: 8, paleta: 'usura', energia: 'skill_twin_portals', dura: 1.6, pronta: true }); estoura(C, g, 30 * qt, 13, 1.5, 'vazio'); }
    chamas.update(dt); nova.update(dt, camera, typeof innerHeight === 'number' ? innerHeight : 720);
  }
  return { root, update, stats: () => ({ bocas: bocas.filter(b => b.mesh.visible).length, nova: nova.stats() }),
    clear() { root.visible = false; fim = 0; limpa(); },
    dispose() { scene.remove(root); chamas.dispose(); faixas.dispose(); nova.dispose(); for (const b of bocas) b.dispose(); } };
}
