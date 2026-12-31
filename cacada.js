/**
 * Mod 551 (C8) — demônios a cavalo que perseguem o herói no galope. Só regras, sem Three (tests/cacada-mod551.test.mjs);
 * o desenho está em cacada3d.js e a ligação no mundo.
 *
 * Pedido do criador (30/12/2026): "demônios que perseguem rápido". Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md.
 *  - perseguidor que trapaceia estraga a caçada: a velocidade deles é fixa. No mato eles alcançam; na estrada batida o herói abre distância;
 *  - eles seguem o rastro do herói, então nunca atravessam árvore nem ficam presos onde ele passou;
 *  - um golpe de cada vez, sempre com aviso: o braço sobe, o jogador abre para o lado, freia, acelera ou salta;
 *  - ninguém é obrigado: dá para fugir, atropelar ou descer e lutar.
 */
const fz = Object.freeze, prende = (v, a, b) => Math.max(a, Math.min(b, v)), curto = a => Math.atan2(Math.sin(a), Math.cos(a));
export const CACADA = fz({
  de: 9, galope: 170, espera: 420, nasce: 27, longe: 15.4, perto: 17.2, escapa: 46, escapaT: 2.2, dura: 80, parado: 2.4,
  aviso: .85, golpe: .26, alcance: 3.3, recua: 1.5, pausa: 1.5, lanca: 5.5, lancaT: 1.15, lancaRaio: 2.5, dano: 40, danoLanca: 46, espada: .62, espadaAlcance: 4.6
});
/** Quem vem em cada ato: o demônio daquele ato e, do V em diante, todos juntos. */
export const QUEM = fz({ 2: ['e2', 'e2'], 3: ['e3', 'e3'], 4: ['e4', 'e3'], 5: ['e3', 'e2', 'e4'], 6: ['e4', 'e3', 'common'], 7: ['e3', 'e4', 'e2'] }), VIDA = fz({ 2: 640, 3: 900, 4: 1150, 5: 1400, 6: 1700, 7: 2000 });

/** Conta o galope em campo aberto e diz quando a caçada começa. */
export function criaGatilho(inicio = 60) {
  const g = { m: 0, falta: inicio, tick(dt, e) { if (g.falta > 0) g.falta -= dt; if (!e.pode) { g.m = 0; return false; } g.m = e.vel > 10 ? g.m + e.vel * dt : Math.max(0, g.m - dt * 25); if (g.falta > 0 || g.m < CACADA.galope) return false; g.m = 0; return true; }, descansa(k = 1) { g.falta = CACADA.espera * k; g.m = 0; } };
  return g;
}

/** lugares: [{ x, z, yaw }] onde cada um nasce, atrás do herói. */
export function criaCacada(lugares, { vida = 120, sorte = Math.random } = {}) {
  const C = { t: 0, fim: '', trilha: [], base: 0, pausa: 2.2, lanca: 3.5, longeT: 0, parado: 0,
    r: lugares.map((l, i) => ({ id: 'cac' + i, i, lado: i % 2 ? -1 : 1, x: l.x, z: l.z, yaw: l.yaw, vel: 13, vida, max: vida, vivo: true, fase: 'segue', t: 0, abre: 2.5, passo: 0, tonto: 0, preso: 0 })),
    vivos: () => C.r.filter(r => r.vivo),
    fere(id, n) { const r = C.r.find(q => q.id === id); if (!r || !r.vivo) return 0; r.vida -= n; if (r.vida <= 0) { r.vivo = false; r.fase = 'caiu'; r.t = 0; return 2; } return 1; },
    atordoa(id, s) { const r = C.r.find(q => q.id === id); if (r && r.vivo) { r.tonto = Math.max(r.tonto, s); r.fase = 'segue'; r.t = 0; } },
    empurra(id, x, z, livre) { const r = C.r.find(q => q.id === id); if (r && r.vivo && livre(r.x + x, r.z + z)) { r.x += x; r.z += z; } },
    /** H: { x, z, yaw, vel, ar }; livre(x, z): dá para o cavalo passar. Devolve o que aconteceu: [{ tipo, r, ... }]. */
    tick(dt, H, livre) {
      const ev = []; if (C.fim) return ev; C.t += dt; C.pausa -= dt; C.lanca -= dt; const T = C.trilha, u = T[T.length - 1];
      if (!u || Math.hypot(u.x - H.x, u.z - H.z) > 1.2) { T.push({ x: H.x, z: H.z }); if (T.length > 110) { T.shift(); C.base++; } }
      const s = Math.sin(H.yaw), c = Math.cos(H.yaw), V = C.vivos(); let perto = 1e9;
      for (const r of V) {
        r.t += dt; r.tonto = Math.max(0, r.tonto - dt); r.preso = Math.max(0, r.preso - dt); const dx = r.x - H.x, dz = r.z - H.z, d = Math.hypot(dx, dz), f = dx * s + dz * c, l = dx * c - dz * s; perto = Math.min(perto, d); r.d = d;
        /* a vaga: do lado do herói; quem já bateu abre e fica para trás */
        const recua = r.fase === 'recua', vaga = r.lado * (recua ? 5.4 : r.abre), tras = recua ? -4.5 : r.i > 1 ? -5 : -.1; let ax = H.x + c * vaga + s * tras, az = H.z - s * vaga + c * tras, quer;
        const noLado = d < 11 && !r.preso && livre(ax, az);
        if (noLado) { r.passo = C.base + T.length - 1; quer = H.vel + prende((tras - f) * 1.5, -6, 3.6); ax += s * 5; az += c * 5; }
        else { /* pelo rastro: o próximo ponto que ele ainda não passou */ let k = Math.max(0, r.passo - C.base); while (k < T.length - 1 && Math.hypot(T[k].x - r.x, T[k].z - r.z) < 3) k++; r.passo = k + C.base; const p = T[k] || H; ax = p.x; az = p.z; quer = d > 14 ? CACADA.longe : Math.max(H.vel + 1.5, 7); }
        quer = Math.min(quer, d > 14 ? CACADA.longe : CACADA.perto); if (r.tonto > 0) quer *= .3; r.vel += (quer - r.vel) * (1 - Math.exp(-3.2 * dt)); r.vel = Math.max(0, r.vel);
        const g = curto(Math.atan2(ax - r.x, az - r.z) - r.yaw); const vira = r.fase === 'avisa' && r.t > .12 ? .45 : 3.4; /* com o braço no alto ele já escolheu o rumo: quem abre para o lado escapa */ r.yaw = curto(r.yaw + prende(g * 5, -vira, vira) * dt); let vx = Math.sin(r.yaw) * r.vel, vz = Math.cos(r.yaw) * r.vel;
        if (noLado) { /* acerta a distância lateral devagar: quem abre de repente escapa */ const q = prende((vaga - l) * 1.6, -1, 1) * (r.fase === 'avisa' ? .3 : 3); vx += c * q; vz -= s * q; }
        const nx = r.x + vx * dt, nz = r.z + vz * dt; if (livre(nx, nz)) { r.x = nx; r.z = nz; } else { if (!r.preso) { /* bateu em algo: volta para o ponto do rastro mais perto dele */ let m = 1e9; for (let i = Math.max(0, T.length - 40); i < T.length; i++) { const D = Math.hypot(T[i].x - r.x, T[i].z - r.z); if (D < m) { m = D; r.passo = i + C.base; } } } r.preso = 1.2; const k = Math.max(0, Math.min(T.length - 1, r.passo - C.base)), p = T[k] || H, D = Math.hypot(p.x - r.x, p.z - r.z) || 1, q = Math.min(D, r.vel * .7 * dt); r.x += (p.x - r.x) / D * q; r.z += (p.z - r.z) / D * q; }
        if (r.fase === 'avisa' && (r.tonto > 0 || d > 9)) { r.fase = 'segue'; r.t = 0; }
        if (r.fase === 'avisa' && r.t >= CACADA.aviso) { r.fase = 'bate'; r.t = 0; const F = (r.x - H.x) * s + (r.z - H.z) * c, L = Math.abs((r.x - H.x) * c - (r.z - H.z) * s); ev.push({ tipo: 'golpe', r, acertou: !H.ar && L < CACADA.alcance && F > -2.2 && F < 2.4 }); }
        else if (r.fase === 'bate' && r.t >= CACADA.golpe) { r.fase = 'recua'; r.t = 0; }
        else if (r.fase === 'recua' && r.t >= CACADA.recua) { r.fase = 'segue'; r.t = 0; if (V.length < 2 && sorte() < .5) r.lado *= -1; }
        else if (r.fase === 'segue' && noLado && !r.tonto && C.pausa <= 0 && Math.abs(l - vaga) < .8 && Math.abs(f - tras) < 1.7 && r.i < 2 + (V.length < 2 ? 1 : 0)) { r.fase = 'avisa'; r.t = 0; C.pausa = CACADA.pausa + CACADA.aviso; ev.push({ tipo: 'avisa', r }); }
      }
      /* quem ficou para trás enquanto outro segue colado reaparece no rastro, fora da vista */
      for (const r of V) if (r.d > 42 && perto < 20 && T.length > 24) { const k = Math.max(0, T.length - 21), p = T[k], q = T[k + 1]; r.x = p.x; r.z = p.z; r.yaw = Math.atan2(q.x - p.x, q.z - p.z); r.vel = CACADA.longe; r.passo = C.base + k; r.fase = 'segue'; r.preso = 0; r.salto = true; }
      if (V.length && V.length < 3) V.forEach((r, i) => { if (r.i > 1 && !V.some(q => q !== r && q.lado === r.lado)) r.i = 1; });
      /* de longe ele joga a lança na frente do herói; quem vira ou freia escapa */
      if (C.lanca <= 0) { const r = V.find(q => q.d > 9 && q.d < 30 && q.fase === 'segue' && !q.tonto); if (r && H.vel > 6) { C.lanca = CACADA.lanca; ev.push({ tipo: 'lanca', r, x: H.x + s * H.vel * CACADA.lancaT * .94, z: H.z + c * H.vel * CACADA.lancaT * .94 }); } }
      C.parado = H.vel < 3 && perto < 13 ? C.parado + dt : 0; C.longeT = perto > CACADA.escapa ? C.longeT + dt : 0; C.perto = perto;
      if (!V.length) C.fim = 'venceu'; else if (C.parado > CACADA.parado) C.fim = 'desceu'; else if (C.longeT > CACADA.escapaT || C.t > CACADA.dura) C.fim = 'escapou'; return ev;
    } };
  return C;
}
