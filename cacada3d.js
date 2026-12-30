/**
 * Mod 551 (C8) — corpo dos demônios a cavalo (regras em cacada.js): cavalo preto com fogo vermelho, demônio sentado na sela,
 * braço que sobe no aviso e desce num corte de energia.
 */
import { criaAnimal } from './missoes-cavalo3d.js';
import { createSeatPose } from './seated-pose3d.js';
const PELO = Object.freeze({ id: 'cacada', pelo: '#141017', crina: '#2a0710', meias: [0, 0, 0, 0] });

/** ctx: { gltf, arreios, clona, cena, chao, sombra, corpo(i) → { holder, model, mixer }, soltaCorpo, cinza(holder, fim), corte(id, base, ponta), aoPisar } */
export function criaCacada3D(T, C, ctx) {
  const F = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), M = new T.Vector3(); let t = 0;
  const L = C.r.map((r, i) => { const g = ctx.corpo(i); if (!g) return null; const a = criaAnimal(T, ctx.gltf, ctx.clona, ctx.cena, { pelagem: PELO, sombra: ctx.sombra, chao: ctx.chao, aoPisar: ctx.aoPisar }); a.cav.ev.cor = 'sangue'; if (ctx.arreios) { a.cav.equipa(ctx.arreios); a.cav.evolui(4, true); } a.poe(r.x, r.z, r.yaw);
    return { r, a, g, pose: createSeatPose(T, g.model || g.holder, { reins: true, legSpread: .62 }), k: 0, caiu: false, some: 0 }; }).filter(Boolean);
  return {
    L, get t() { return t; },
    quadro(dt, luz) {
      t += dt; for (const o of L) { const r = o.r, a = o.a;
        if (r.vivo) { if (r.salto) { r.salto = false; a.y = null; } a.x = r.x; a.z = r.z; a.yaw = r.yaw; a.vel = r.vel; a.cabeca = r.tonto > 0 ? .8 : 0; a.empina = r.tonto > .7 ? .4 : 0; }
        else { if (!o.caiu) { o.caiu = true; const p = o.g; ctx.cinza(p.holder, () => { p.holder.visible = false; }); } /* sem dono, o cavalo segue reto e some */ o.some += dt; a.vel = Math.max(0, 12 - o.some * 5); a.x += Math.sin(a.yaw) * a.vel * dt; a.z += Math.cos(a.yaw) * a.vel * dt; if (o.some > .7) a.some = 0; }
        a.quadro(dt, luz); if (a.y === null) continue; const h = o.g.holder, s = Math.sin(a.yaw), c = Math.cos(a.yaw); if (o.caiu) continue;
        h.position.set(a.x - s * .46, a.y, a.z - c * .46); h.rotation.y = a.yaw; o.g.mixer.update(dt); F.set(s, 0, c);
        /* o braço do lado do herói: sobe no aviso, atravessa no golpe */
        const alvo = r.fase === 'avisa' ? Math.min(1, r.t / .32) : r.fase === 'bate' ? 1 : 0; o.k += (alvo - o.k) * (1 - Math.exp(-14 * dt)); const varre = r.fase === 'bate' ? Math.min(1, r.t / .2) : r.fase === 'recua' ? Math.max(0, 1 - r.t * 2.2) : 0;
        o.pose.apply({ forward: F, lean: -.12, t: t + r.i, golpe: Math.max(o.k, varre), varre, lado: r.lado > 0 ? -1 : 1 }); h.position.y = a.y + a.cav.est.assentoY + .2 - o.pose.hipHeight(h);
        if (r.fase === 'bate' || r.fase === 'recua' && r.t < .05) { const u = varre, e = -r.lado, ang = 2.3 - 2.5 * u; /* gira de trás para a frente, no lado do herói */ M.set(a.x, a.y + 2.15 - .6 * u, a.z); F.set(s * Math.cos(ang) + c * e * Math.sin(ang), 0, c * Math.cos(ang) - s * e * Math.sin(ang)); A.copy(M).addScaledVector(F, .7); B.copy(M).addScaledVector(F, 2.2); ctx.corte(r.id + ':' + (r.golpes = (r.golpes || 0) + (r.fase === 'bate' && r.t <= dt ? 1 : 0)), A, B); }
      }
    },
    /** Onde cada vivo está, para virar luta a pé: os cavalos vão embora. */
    solta(corre = false) { for (const o of L) { ctx.soltaCorpo(o.g); if (!corre) o.a.solta(); } },
    foge(dt, luz) { let vivo = false; for (const o of L) { o.some += dt; const a = o.a; a.vel = Math.min(13, a.vel + 9 * dt); a.yaw += .5 * dt * (o.r.lado || 1); a.x += Math.sin(a.yaw) * a.vel * dt; a.z += Math.cos(a.yaw) * a.vel * dt; if (o.some > 1.1) a.some = 0; a.quadro(dt, luz); if (o.some < 2) vivo = true; } if (!vivo) for (const o of L) o.a.solta(); return vivo; }
  };
}
