/**
 * Mod 526 — duas cenas do Ato I que estavam mortas:
 *  - criaMassacre: os demônios abrem o chão embaixo dos mineiros, erguem os dois no ar e eles viram cinza (o poder é o mesmo
 *    Colapso do Demônio 2 na luta, para o jogador já conhecer o golpe que vem);
 *  - criaHorda: a horda bate de verdade no muro de luz: cada demônio avança, golpeia e é jogado para trás, e o Aethraziel devolve.
 */
export const MASSACRE = Object.freeze({ fissure: .85, gather: 1.7, erupt: .7, implode: .2, wave: .55, fade: .8, waveH: .45, sobe: 1.15, cinza: 1.05, fim: 5 });
/** Fase do poder no instante t: [fase, tempo dentro dela]. Pura. */
export function faseDoMassacre(t) { for (const f of ['fissure', 'gather', 'erupt', 'implode', 'wave', 'fade']) { if (t < MASSACRE[f]) return [f, t]; t -= MASSACRE[f]; } return ['fim', t]; }

/** vitimas: Object3D no chão. deps: { chaos, chao(x,z), desfaz(v, aoFim), camera(), som(id) } */
export function criaMassacre(vitimas, { chaos, chao, desfaz, camera, som = () => {} }) {
  const V = vitimas.map((h, i) => ({ h, x: h.position.x, z: h.position.z, y: chao(h.position.x, h.position.z), h0: h.position.y, r: h.rotation.y, foi: false, atraso: i * .18 }));
  const S = V.map((v, i) => ({ id: 40 + i * 7, type: 'collapse', kind: i ? 'e2' : 'e2boss', T: { ...MASSACRE }, x: v.x, z: v.z, y: v.y, r: 1.7, t: 0, phase: 'fissure', front: 0, col: 0 })), ouviu = new Set();
  return {
    tick(t, dt, qualidade = 1) {
      S.forEach((s, i) => { const [f, k] = faseDoMassacre(Math.max(0, t - V[i].atraso)); s.phase = f; s.t = k;
        s.col = f === 'erupt' ? Math.min(1, k / .2) : f === 'implode' ? 1 - k / MASSACRE.implode : 0; s.front = f === 'wave' ? .6 + k / MASSACRE.wave * 2.6 : 3.2;
        if (!i && !ouviu.has(f)) { ouviu.add(f); som(f); } });
      for (const v of V) { const u = t - v.atraso, sobe = Math.max(0, Math.min(1, (u - .55) / .9)), k = sobe * sobe * (3 - 2 * sobe);
        v.h.position.y = v.h0 + k * MASSACRE.sobe; v.h.rotation.x = -k * .42; v.h.rotation.z = u > .3 ? Math.sin(u * 23) * .035 * (1 - k * .4) : 0;
        if (u > MASSACRE.cinza && !v.foi) { v.foi = true; desfaz(v.h, () => { v.h.visible = false; }); } }
      chaos.update(dt, camera(), S.filter(s => s.phase !== 'fim'), [], qualidade); return t < MASSACRE.fim;
    },
    fim() { for (const v of V) { v.h.visible = false; v.h.rotation.x = v.h.rotation.z = 0; v.h.position.y = v.h0; } chaos.dispose(); }
  };
}

/**
 * foes: clones de makeFoeClone ({ holder, mixer, lookAt }); muro: { x, z, r }; deps: { golpe(foe) → ação já tocando, bate(x, y, z, forte), anjo(forte) }.
 * O demônio só bate quem está na frente; os de trás empurram. Nenhum atravessa a luz.
 */
export function criaHorda(foes, muro, alvo, { golpe = () => {}, bate = () => {}, anjo = () => {}, acaso = Math.random } = {}) {
  const dir = Math.atan2(alvo.x - muro.x, alvo.z - muro.z), n = foes.length, frente = Math.min(5, n);
  const L = foes.map((c, i) => { const f = i < frente, k = f ? (i - (frente - 1) / 2) / frente : ((i - frente) % 6 - 2.5) / 6, a = dir + k * 1.75, r = f ? muro.r - 1.25 : muro.r - 3 - .8 * Math.floor((i - frente) / 6);
    return { c, f, a, r, x: muro.x + Math.sin(a) * r, z: muro.z + Math.cos(a) * r, t: -(.3 + acaso() * 1.4), empurra: 0, bateu: false }; });
  let repele = 2.6;
  for (const p of L) { p.c.holder.position.x = p.x; p.c.holder.position.z = p.z; p.c.approach = null; p.c.lookAt = alvo; }
  return {
    lugares: L,
    tick(dt) {
      repele -= dt; const forte = repele <= 0; if (forte) { repele = 3.4; anjo(true); }
      for (const p of L) {
        if (forte && p.f) { p.empurra = 1.3; p.t = -(.7 + acaso() * .8); }
        p.empurra = Math.max(0, p.empurra - dt * 2.2); p.t += dt; let av = 0;
        if (p.f && p.t >= 0) { if (p.t - dt < 0) { golpe(p.c); p.bateu = false; } const u = p.t / .9; av = u < .42 ? u / .42 : Math.max(0, 1 - (u - .42) / .58);
          if (u >= .42 && !p.bateu) { p.bateu = true; bate(muro.x + Math.sin(p.a) * muro.r, 1.2 + acaso() * .7, muro.z + Math.cos(p.a) * muro.r, p.a - dir); }
          if (u >= 1) p.t = -(.35 + acaso() * 1.1); }
        const r = Math.min(muro.r - .55, p.r + av * .7 - p.empurra + (p.f ? 0 : Math.sin((repele + p.a) * 5) * .08));
        p.c.holder.position.x = muro.x + Math.sin(p.a) * r; p.c.holder.position.z = muro.z + Math.cos(p.a) * r;
      }
    }
  };
}
