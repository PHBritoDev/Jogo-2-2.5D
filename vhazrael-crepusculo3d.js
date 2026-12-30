import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
/**
 * Mod 459 — LÂMINA DO CREPÚSCULO ABISSAL refeita (desenho da Ruptura do Trono; o dano continua em vhazrael3d.js).
 *
 * Pedido do criador: o golpe inspirado no da Saber estava "genérico, feito de fumaça, pouco fluido e sem animação boa".
 * O que faz aquele golpe funcionar é a história contada pela luz, e é isso que está aqui, com a cor do Vhazrael:
 *   1. o chão acorda  — pontos de luz sobem devagar de toda a arena e uma rachadura em brasa aponta para o herói;
 *   2. a espada bebe  — a luz é puxada em espiral para a lâmina, cometas sobem pelo corpo e a lâmina cresce em três
 *                       arrancos (cada um com tranco no chão), até virar uma coluna que chega ao céu;
 *   3. a coluna cai   — o golpe É a coluna tombando para a frente, com o rastro dela rasgando o ar;
 *   4. a onda corre   — crista alta de luz pelo chão, labaredas e lascas saltando dos dois lados, cicatriz que esfria;
 *   5. o ponto cede   — estrela que estoura no contato e, depois de sugar a luz de volta, a segunda explosão (a do dano).
 * Antes havia asas paradas, cúpulas, anéis, cristais e um pilar por cima de tudo: saíram.
 */
export const CREPUSCULO_BUILD = '459-a-luz-que-cai';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, sai = x => 1 - (1 - clamp(x, 0, 1)) ** 3;

/** Tamanho da lâmina de luz em cada momento da carga (k 0..1). Pura: os testes leem daqui. */
export const ARRANCOS = Object.freeze([.16, .46, .78]);
export function laminaDeLuz(k) { const [a, b, c] = ARRANCOS, e = (x, d) => sai((k - x) / d); return { comp: .35 + 2.2 * e(a, .12) + 6.5 * e(b, .14) + 34 * e(c, .2), larg: .16 + .12 * e(a, .12) + .2 * e(b, .14) + .62 * e(c, .2), arranco: ARRANCOS.filter(x => k >= x).length }; }

/** Direção da coluna na queda (w 0..1): em pé → aberta para o lado → deitada para a frente. O desvio lateral faz a queda ser vista por quem está de frente. */
export function quedaDaLuz(w, dx, dz) { const a = clamp(w, 0, 1) * 1.5, l = .85 * Math.sin(Math.PI * clamp(w, 0, 1) ** .85), x = dx * Math.sin(a) + dz * l, y = Math.cos(a), z = dz * Math.sin(a) - dx * l, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; }

export function createRuptureVFX(T, kit) {
  const { ground } = kit, root = new T.Group(); root.name = 'LaminaDoCrepusculo'; kit.root.add(root); const K = createPoderAbissal(T, root, { feixes: 14, cortes: 4, segsCorte: 34, trincas: 8, claroes: 8, pontos: 760, lascas: 60, chamas: 760, faixas: 6, segs: 22, novas: 7, veu: true });
  let low = false, tint = 0, noite = 0, quer = 0, time = 0, st = null; const N = 24, pts = Array.from({ length: 6 }, () => new Float32Array(N * 3)), { al } = K, dir = { x: 0, y: 1, z: 0 };
  const quantos = (nome, porSeg) => { st[nome] = (st[nome] || 0) + porSeg * K.passo * (low ? .45 : 1); const n = Math.min(12, st[nome] | 0); st[nome] -= n; return n; };

  /** luz chegando: pontos que sobem da arena, pontos puxados para a lâmina e cometas subindo em volta do corpo */
  function chegada(boss, gy, tx, ty, tz, k) {
    for (let i = quantos('campo', 34 + 90 * k); i > 0; i--) { const g = al() * 6.283, r = 2 + 11 * Math.sqrt(al()), x = boss.x + Math.cos(g) * r, z = boss.z + Math.sin(g) * r; K.fagulhas.sobe(x, ground(x, z) + .05, z, .5 + 1.1 * al() * (1 + k), 1.5 + al() * 1.4, .07 + .08 * al(), al() < .22 ? 'vazio' : 'carmim'); }
    for (let i = quantos('puxa', 26 + 120 * k); i > 0; i--) { const g = al() * 6.283, r = 4 + 6.5 * al(), x = boss.x + Math.cos(g) * r, z = boss.z + Math.sin(g) * r; K.fagulhas.puxa(x, ground(x, z) + .1 + 2.4 * al(), z, tx, ty, tz, .9 + .7 * al(), .1 + .08 * al(), al() < .25 ? 'vazio' : 'carmim'); }
    const n = low ? 3 : 6, f0 = time * (.5 + .22 * k);
    for (let f = 0; f < n; f++) { const s = f % 2 ? 1 : -1, p = pts[f], cab = (f0 + f / n) % 1.35;
      for (let j = 0; j < N; j++) { const u = clamp(cab - j / (N - 1) * .4, 0, 1), e = u * u, a = f * 2.1 + s * (u * 7.2 + time * .5), r = (3.4 + f * .28) * Math.pow(1 - u, .8) + .12; p[j * 3] = lerp(boss.x, tx, e) + Math.cos(a) * r; p[j * 3 + 1] = lerp(gy + .15, ty, Math.pow(u, 1.25)); p[j * 3 + 2] = lerp(boss.z, tz, e) + Math.sin(a) * r; }
      K.faixas.poe(p, N, .12 + .16 * k, sm(k * 4) * sm(cab * 6) * (1 - sm((cab - 1.05) / .3)), f % 3 === 2 ? 'vazio' : 'carmim', f * .37, COMETA); }
  }
  /** a lâmina de luz: miolo branco, corpo carmim e um véu violeta largo e rasgado */
  function coluna(x, y, z, dx, dy, dz, comp, larg, forca, rasgo = 0, sem = .2) {
    const bx = x + dx * comp, by = y + dy * comp, bz = z + dz * comp;
    K.feixe(x, y, z, bx, by, bz, larg * 2.5, larg * 2.1, { forca: .62 * forca, cor: 'vazio', sem: sem + .4, rasgo: .3 + .5 * rasgo, vel: 1.5, duro: 0, pa: .06, pb: .4 });
    K.feixe(x, y, z, bx, by, bz, larg * 1.15, larg * .8, { forca, sem, rasgo, vel: 2.1, duro: .35, pa: .015, pb: .3 });
  }

  function carga(s, blade, boss) {
    const T0 = s.T, k = clamp((s.age - T0.raise * .4) / (T0.charge - T0.raise * .4), 0, 1), gy = ground(boss.x, boss.z), L = laminaDeLuz(k), hx = blade.a.x, hy = blade.a.y, hz = blade.a.z, tx = blade.b.x, ty = blade.b.y, tz = blade.b.z, bl = Math.hypot(tx - hx, ty - hy, tz - hz) || 1, pulso = .5 + .5 * Math.sin(time * (7 + 12 * k));
    const reto = sm((k - .4) / .4); dir.x = (tx - hx) / bl * (1 - reto); dir.y = lerp((ty - hy) / bl, 1, reto); dir.z = (tz - hz) / bl * (1 - reto); const dl = Math.hypot(dir.x, dir.y, dir.z) || 1;
    chegada(boss, gy, tx, ty + .3, tz, k);
    coluna(lerp(hx, tx, .12), lerp(hy, ty, .12), lerp(hz, tz, .12), dir.x / dl, dir.y / dl, dir.z / dl, bl * .88 + L.comp, L.larg * (1 + .1 * pulso), .55 + .45 * sm(k * 5));
    K.clarao(tx, ty, tz, 1 + 2.2 * k, .35 + .4 * k, 'carmim', s.id * .3);
    if (L.arranco > st.arranco) { st.arranco = L.arranco; st.tranco = 0; const q = L.arranco; K.estouro(boss.x, gy + .15, boss.z, (low ? 8 : 18) + 4 * q, 5 + 2.4 * q, { de: .3, ate: .8 + .25 * q, vida: .55, sobe: 1.4, alto: .25, chao: gy }); K.faiscas(tx, ty, tz, low ? 12 : 30, 5 + 2 * q, 'carmim', .1); K.quebra(boss.x, gy + .1, boss.z, low ? 3 : 4 + 2 * q, 2.6 + q, .12 + .04 * q); }
    st.tranco += K.passo; const bate = Math.exp(-st.tranco * 4.5);
    if (st.arranco) K.clarao(tx, ty, tz, 5 + 2 * st.arranco, .6 * bate, 'carmim', .7);
    K.trinca(boss.x, gy, boss.z, 3 + 2.6 * k, 3 + 2.6 * k, { forca: sm(k * 5), calor: .45 + .35 * k + .6 * bate, sem: s.id * .13 % 1, abre: .35 + .65 * sm(k * 1.4) });
    for (let i = quantos('lingua', 14 * k); i > 0; i--) { const g = al() * 6.283, r = .5 + al() * .9; K.chamas.solta(boss.x + Math.cos(g) * r, gy + .1, boss.z + Math.sin(g) * r, { vy: 1.5 + 2.5 * al(), vida: .6 + .4 * al(), de: .22, ate: .65, cor: al() < .3 ? 'vazio' : 'carmim', sobe: 3.5, estica: 1.7, chao: gy }); }
    if (s.aimX !== undefined && s.phase !== 'slash') { /* aviso: a rachadura caminha do bispo até o herói conforme a carga cresce */
      const ax = s.aimX - boss.x, az = s.aimZ - boss.z, l = Math.hypot(ax, az) || 1, v = sm((k - .12) / .8); K.trinca(boss.x + ax * .5, gy, boss.z + az * .5, .7 + .5 * k, l * .5, { giro: Math.atan2(ax, az), forca: .75 * sm(k * 6), calor: .35 + .5 * k, sem: .31, comprida: true, abre: v }); K.trinca(s.aimX, ground(s.aimX, s.aimZ), s.aimZ, 1.9, 1.9, { forca: sm((k - .6) / .3) * (.6 + .4 * pulso), calor: .5 + .5 * k, sem: .62 }); }
  }

  /** a coluna tomba para a frente; o leque atrás dela é o ar que ela rasgou */
  function queda(s, blade, boss) {
    const T0 = s.T, u = clamp((s.age - T0.charge) / (T0.cut - T0.charge), 0, 1), e = u * u * (2.2 - 1.2 * u), A = 1.5, gy = ground(boss.x, boss.z), hx = blade.a.x, hy = Math.max(gy + 1.1, blade.a.y), hz = blade.a.z, comp = lerp(43, Math.max(9, s.len + 1.5), sm(u)), raio = Math.min(comp, 19);
    const ang = e * A, cai = a => quedaDaLuz(a / A, s.dx, s.dz);
    for (const [d, r] of low ? [[0, 0]] : [[.2, .75], [.09, .4], [0, 0]]) { const a = Math.max(0, ang - d * sm(u * 3)), c = cai(a); if (d && a <= .01) continue; coluna(hx, hy, hz, c[0], c[1], c[2], comp, .95, d ? .5 : 1, r, .2 + d); }
    K.cortes.poe((w, o) => { const a = ang * (1 - w), c = cai(a); for (let i = 0; i < 2; i++) { const r = i ? raio : raio * .22; o[i * 3] = hx + c[0] * r; o[i * 3 + 1] = Math.max(gy + .15, hy + c[1] * r); o[i * 3 + 2] = hz + c[2] * r; } }, { forca: .85 * sm(u * 4), sem: s.id * .21, rasgo: .15 });
    const c = cai(ang); for (let i = quantos('queda', 150); i > 0; i--) { const r = 1 + raio * al(); K.fagulhas.cai(hx + c[0] * r, hy + c[1] * r, hz + c[2] * r, (al() - .5) * 6 - s.dx * 4, 1 + 4 * al(), (al() - .5) * 6 - s.dz * 4, .7, .1); }
  }

  /** a onda no chão até o ponto de contato */
  function onda(s) {
    const it = s.phase === 'wave' ? 0 : s.phase === 'fade' ? 9 : s.t || 0, L = s.front ?? s.len, gy = ground(s.x, s.z), yaw = Math.atan2(s.dx, s.dz), anda = sai(it / .13), vida = 1 - sm((it - .12) / .55), frio = 1 - sm((it - .5) / 2.6), alto = 8.5 * anda * (1 - .45 * sm(it / .6));
    if (!st.onda) { st.onda = true; const n = low ? 9 : 22; for (let i = 0; i < n; i++) { const d = L * (i + al()) / n, lado = al() < .5 ? 1 : -1, x = s.x + s.dx * d, z = s.z + s.dz * d, y = ground(x, z), v = 2 + 5 * al();
        K.chamas.solta(x, y + .2, z, { vx: s.dz * lado * v + s.dx * 4, vz: -s.dx * lado * v + s.dz * 4, vy: 1 + 4 * al(), vida: .55 + .6 * al(), de: .45, ate: 1.5 + al(), cor: al() < .3 ? 'vazio' : 'carmim', sobe: 2.2, estica: 1.5, chao: y }); if (i % 2) K.quebra(x, y + .1, z, 1, 4.5, .2); }
      for (let i = 0; i < n * 3; i++) { const d = L * al(), lado = al() < .5 ? 1 : -1, v = 4 + 9 * al(); K.fagulhas.cai(s.x + s.dx * d, gy + .8, s.z + s.dz * d, s.dz * lado * v, 2 + 6 * al(), -s.dx * lado * v, .6 + .6 * al(), .1, i % 4 ? 'carmim' : 'vazio'); } }
    if (vida > .01) { const f = L * anda, bx = s.x + s.dx * f, bz = s.z + s.dz * f, by = ground(bx, bz) + 1.15, r = 1 - vida;
      K.feixe(s.x, gy + 1.15, s.z, bx, by, bz, 2.2, 4.6, { forca: .7 * vida, cor: 'vazio', rasgo: .25 + .7 * r, vel: -2.4, duro: 0, pa: .1, pb: .08, sem: .6 });
      K.feixe(s.x, gy + 1.15, s.z, bx, by, bz, 1.1, 2.5, { forca: vida, rasgo: r, vel: -3, duro: .2, pa: .05, pb: .05, sem: .1 });
      for (const lado of [1, -1]) K.cortes.poe((w, o) => { /* duas asas de luz abrindo em V: a onda tem corpo mesmo vista de frente */ const d = f * (1 - w), x = s.x + s.dx * d, z = s.z + s.dz * d, y = ground(x, z), h = alto * (.35 + .65 * (1 - w) ** 1.5), ab = h * (.4 + .35 * (1 - vida)) * lado; o[0] = x; o[1] = y - .1; o[2] = z; o[3] = x - s.dx * h * .35 + s.dz * ab; o[4] = y + h; o[5] = z - s.dz * h * .35 - s.dx * ab; }, { forca: .9 * vida, rasgo: .1 + .8 * r, sem: s.id * .17 + lado * .23 });
      K.clarao(bx, by, bz, 4.2, .6 * vida, 'carmim', .4); }
    /* Mod 516: o chão estoura em fila atrás da luz, do bispo até o alvo */
    const furos = low ? 2 : 4; for (; (st.furo || 0) < furos && it > .1 + .085 * (st.furo || 0); st.furo = (st.furo || 0) + 1) { const d = L * ((st.furo || 0) + .8) / (furos + .9), x = s.x + s.dx * d, z = s.z + s.dz * d, y = ground(x, z); K.nova.explode({ x, y: y + 1.3, z, gy: y, raio: 2.5 + .35 * (st.furo || 0), paleta: 'abismo', dura: 1.05, pronta: true }); K.quebra(x, y + .1, z, low ? 2 : 6, 7, .3); K.faiscas(x, y + 1, z, low ? 8 : 20, 10, 'carmim', .12); }
    if (frio > .01) K.trinca(s.x + s.dx * L * .5, gy, s.z + s.dz * L * .5, 1.5, L * .5 + .6, { giro: yaw, forca: frio, calor: .1 + 1.1 * frio * frio, sem: .31, comprida: true, abre: Math.max(anda, .01) });
  }

  /** contato e segunda explosão, sempre no mesmo ponto */
  function impacto(s) {
    const it = s.phase === 'fade' ? s.T.impact + s.t : s.t || 0, x = s.ix, z = s.iz, y = s.iy ?? ground(x, z), tb = it - s.T.blast, R = s.T.second ? s.T.second.r : 4.8;
    if (!st.contato) { st.contato = true; K.nova.explode({ x, y: y + 1.2, z, gy: y, raio: 3.8, paleta: 'abismo', dura: .95, pronta: true }); K.faiscas(x, y + 1, z, low ? 18 : 44, 11, 'carmim', .11); K.quebra(x, y + .1, z, low ? 4 : 10, 6, .24); }
    if (tb > -.42 && tb < 0) { for (let i = quantos('volta', 190); i > 0; i--) { const g = al() * 6.283, r = 3 + 4 * al(); K.fagulhas.puxa(x + Math.cos(g) * r, y + .1 + 2.5 * al(), z + Math.sin(g) * r, x, y + 1.3, z, .3 + .12 * al(), .13); } K.clarao(x, y + 1.3, z, 3.4 * (1 + tb / .55), .9, 'carmim', .2); }
    if (tb >= 0 && !st.estoura) { st.estoura = true; K.nova.explode({ x, y: y + 1.9, z, gy: y, raio: R * 1.25, paleta: 'abismo', dura: 2.1, pronta: true }); K.nova.explode({ x, y: y + R * 2.7, z, gy: y - 20, raio: R * 1.4, paleta: 'eclipse', dura: 1.7, pronta: true }); /* Mod 516: a bola que sobe é maior que a do chão (a do chão continua do tamanho do dano) */ K.estouro(x, y + .3, z, low ? 14 : 34, 13, { de: .6, ate: 1.9, vida: .8, alto: .3, chao: y }); K.estouro(x, y + .5, z, low ? 5 : 12, 5, { cor: 'vazio', de: .6, ate: 1.8, vida: 1, alto: 1.6, chao: y }); K.faiscas(x, y + 1.4, z, low ? 24 : 70, 15, 'carmim', .12, 1); K.quebra(x, y + .1, z, low ? 6 : 16, 8.5, .32); }
    if (tb >= 0 && tb < 1.3) { const v = 1 - sm(tb / 1.3); coluna(x, y, z, 0, 1, 0, 80 * sai(tb / .2), 2.6 * v + .1, v, 1 - v, .5); }
    if (tb >= 0 && tb < .5) { const r = R * (.4 + .75 * sai(tb / .42)); for (let i = quantos('muro', 420); i > 0; i--) { const g = al() * 6.283; K.chamas.solta(x + Math.cos(g) * r, y + .1, z + Math.sin(g) * r, { vx: Math.cos(g) * 3, vz: Math.sin(g) * 3, vy: 3 + 5 * al(), vida: .45 + .35 * al(), de: .7, ate: 2.2, cor: al() < .3 ? 'vazio' : 'carmim', sobe: 3, estica: 1.9, chao: y }); } }
    const frio = 1 - sm((it - 1.4) / 3); if (frio > .01) K.trinca(x, y, z, 3 + 3.6 * sai(tb / .3), 3 + 3.6 * sai(tb / .3), { giro: s.id, forca: frio, calor: .1 + 1.1 * frio * frio, sem: .77, abre: .5 + .5 * sai(it / .2) });
  }

  return {
    get camHint() { return null; }, get tint() { return tint; },
    get referenceStats() { return { feixes: K.feixes.n, cortes: K.cortes.n, trincas: K.trincas.n, novas: K.nova.stats().ativas, arranco: st ? st.arranco : 0 }; },
    begin(camera, t, q) { const dt = clamp(t - time, 0, .05); time = t; low = q === 0; tint = 0; quer = 0; K.comeca(camera, dt, low); },
    draw(s, blade, boss) {
      if (s.cancel) return; if (!st || st.id !== s.id) st = { id: s.id, arranco: 0, tranco: 9 }; tint = Math.max(tint, Math.min(1, (s.dim || 0) / .75));
      const corte = s.phase === 'slash', it = s.phase === 'impact' ? s.t : 9; quer = Math.max(quer, s.phase === 'raise' || s.phase === 'charge' ? .9 * sm(s.age / 2.4) : corte || s.phase === 'wave' ? 1 : 1 - sm((it - .9) / 1.3)); /* o dia escurece para a luz aparecer */ if ((s.phase === 'raise' || s.phase === 'charge') && blade && boss) carga(s, blade, boss); else if (corte && blade && boss) queda(s, blade, boss);
      if (s.phase === 'wave' || s.phase === 'impact' || s.phase === 'fade') { onda(s); if (s.ix !== undefined && s.phase !== 'wave') impacto(s); }
    },
    end() { noite += clamp(quer - noite, -K.passo * 1.6, K.passo * 2.2); K.veu.poe(noite); K.termina(); }, clear() { tint = 0; noite = 0; st = null; K.clear(); }, dispose() { K.dispose(); kit.root.remove(root); }
  };
}
