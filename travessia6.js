/**
 * Mod 509 — Ato VI · A TRAVESSIA (só regras, sem Three): o herói atravessa o deserto voando e o Verme da Areia vai atrás.
 *
 * Pesquisa em docs/galaxia1/evolucao/pesquisa-ato6.md. O que virou regra:
 *  - perseguição boa é tensa e legível: quem erra sabe por quê e volta perto; nada de decorar por sorte;
 *  - o caminho corre sempre na mesma direção da tela, com sinais no próprio lugar (poeira, sombra na areia, coluna de luz);
 *  - um golpe novo aparece sozinho, depois misturado.
 *
 * A regra da missão é uma só: a AREIA NAS ASAS. Ela sobe devagar, sobe mais perto do chão e a cada batida. As colunas de ar
 * quente limpam. Se encher, o herói cai e volta do último trecho.
 *
 * Tudo acontece no referencial da rota: s = metros percorridos, u = lado (+ direita), h = altura acima do chão. Os golpes
 * dependem só de s, então a mesma travessia se repete igual e dá para aprender com o erro.
 */
export const TRAV = Object.freeze({
  vel: 21, impulso: 9, quedaImpulso: .9, lado: 25, baixo: 2.2, alto: 27, vLado: 19, vAlto: 14, respLado: 5.5, respAlto: 4.6,
  passo: .009, rente: 5, renteAreia: .13, calor: -.55, arrancada: 40, arrancadaT: .36, arrancadaCd: 1.4, livre: .55,
  corpo: 6.2, boteR: 7.4, folga: 1.1, dano: Object.freeze({ verme: .36, pedra: .26, tornado: .22 }), invul: 1.3,
  moedas: 4000, xp: 220
});
const E = (tipo, s, o = {}) => Object.freeze({ tipo, s, ...o });
/** Trechos (a volta depois de cair) e tudo que há no caminho. Metros da rota; a rota mede uns 1.900 m. */
export const TRECHOS = Object.freeze([0, 560, 1130]);
export const EVENTOS = Object.freeze([
  // 1 · aprender: subir, descer, o ar quente e o primeiro bote
  E('quente', 95, { u: 0 }), E('arco', 150, { u: 0 }), E('bote', 235), E('quente', 300, { u: -12 }), E('agulha', 345, { u: 8 }), E('agulha', 360, { u: -17 }), E('bote', 425), E('tornado', 480, { u: 10, a: 7 }), E('quente', 525, { u: 9 }),
  // 2 · o salto por cima do caminho
  E('olha', 585, { ate: 655 }), E('salto', 735, { lado: 1, topo: 25 }), E('agulha', 800, { u: -9 }), E('agulha', 815, { u: 15 }), E('quente', 850, { u: 2 }), E('salto', 925, { lado: -1, topo: 4 }), E('bote', 995), E('tornado', 1040, { u: -8, a: 9 }), E('arco', 1090, { u: 6 }),
  // 3 · tudo junto, cada vez mais perto
  E('quente', 1165, { u: -4 }), E('bote', 1235), E('bote', 1290), E('salto', 1365, { lado: 1, topo: 25 }), E('tornado', 1415, { u: 0, a: 13 }), E('quente', 1455, { u: 12 }), E('salto', 1530, { lado: -1, topo: 4 }), E('arco', 1590, { u: -6 }),
  E('bote', 1650), E('bote', 1700), E('salto', 1775, { lado: 1, topo: 25 })
]);
const AVISO = Object.freeze({ bote: 48, salto: 56 });
export const avisoDe = e => AVISO[e.tipo] || 0;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };

/** Rota suave (Catmull-Rom) com comprimento medido. pts: [[x, z], …]. */
export function criaRota(pts, passo = 4) {
  const P = [], n = pts.length, at = i => pts[lim(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo));
    for (let k = i ? 1 : 0; k <= q; k++) { const t = k / q, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); P.push({ x: f(0), z: f(1), s: 0 }); } }
  for (let i = 1; i < P.length; i++) P[i].s = P[i - 1].s + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  const total = P[P.length - 1].s;
  const crua = s => { let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; if (P[m].s <= s) a = m; else b = m; } const p = P[a], q = P[b], k = (s - p.s) / (q.s - p.s || 1); return { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k }; };
  /** Ponto e rumo a s metros (fora das pontas segue reto). u = deslocamento para a direita de quem voa. */
  const em = (s, u = 0) => { const a = crua(s - 7), b = crua(s + 7), L = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / L, dz = (b.z - a.z) / L, p = crua(s); return { x: p.x - dz * u, z: p.z + dx * u, dx, dz, yaw: Math.atan2(dx, dz) }; };
  return { total, em };
}

/** Curva do salto no plano que cruza a rota: q em metros ao longo do arco, da saída (0) até a entrada na areia. */
const VAO = 78;
export function alturaDoSalto(e, x) { const k = x / (VAO / 2), fora = -13; return e.topo + (fora - e.topo) * k * k; }
/** Corpo do verme no salto quando o herói está em s: lista { u, h } da boca para a cauda. O mesmo desenho decide a batida. */
export function corpoDoSalto(e, s, comprido = 76, n = 30) {
  const t = (s - e.s) / TRAV.vel, boca = 86 + t * 62, L = []; if (t < -1.35) return L;
  const pts = []; let acc = 0, ax = -VAO / 2 - 40, ah = alturaDoSalto(e, -VAO / 2) - 60; // vem reto de baixo da areia
  const f = x => x < -VAO / 2 ? alturaDoSalto(e, -VAO / 2) + (x + VAO / 2) * 3.2 : x > VAO / 2 ? alturaDoSalto(e, VAO / 2) - (x - VAO / 2) * 3.2 : alturaDoSalto(e, x);
  for (let x = ax; x <= VAO / 2 + 40; x += 1) { const h = f(x); acc += pts.length ? Math.hypot(x - ax, h - ah) : 0; pts.push({ x, h, a: acc }); ax = x; ah = h; }
  const zero = pts.find(p => p.x >= -VAO / 2).a, ponto = a => { a = lim(a, 0, acc); let i = lim(Math.round(a / acc * (pts.length - 1)), 1, pts.length - 1); while (i > 1 && pts[i - 1].a > a) i--; while (i < pts.length - 1 && pts[i].a < a) i++; const p = pts[i - 1], q = pts[i], k = (a - p.a) / (q.a - p.a || 1); return { u: (p.x + (q.x - p.x) * k) * e.lado, h: p.h + (q.h - p.h) * k }; };
  for (let i = 0; i <= n; i++) L.push(ponto(zero + boca - i / n * comprido)); return L;
}
/** Bote de baixo: altura da boca quando o herói está em s (sobe reto, para no alto e volta para a areia). */
export function alturaDoBote(e, s) { const t = (s - e.s) / TRAV.vel; if (t < -.62) return -20; if (t < .12) return -8 + 40 * suave((t + .62) / .74); if (t < .75) return 32; return 32 - 60 * suave((t - .75) / .9); }

/** Uma travessia. `total` = comprimento da rota. */
export function criaTravessia({ total, desde = 0 } = {}) {
  const S = { s: desde, u: 0, h: 9, vu: 0, vh: 0, vel: TRAV.vel, areia: .1, imp: 0, arr: 0, arrLado: 1, cd: 0, inv: 0, t: 0, batidas: 0, quedas: 0, fim: false, caiu: false, trecho: 0, mira: {}, visto: new Set(), ev: [] };
  S.trecho = TRECHOS.reduce((k, v, i) => desde >= v ? i : k, 0);
  const bate = (tipo, e) => { if (S.inv > 0 || S.arr > 0) return false; S.inv = TRAV.invul; S.batidas++; S.areia += TRAV.dano[tipo]; S.ev.push({ t: 'bate', tipo, e }); return true; };
  /** Um quadro. e: { dt, x (−1 a 1, direita), y (−1 a 1, para cima), arranca }. Devolve os acontecimentos do quadro. */
  function passo({ dt, x = 0, y = 0, arranca = false }) {
    S.ev = []; if (S.fim || S.caiu) return S.ev; S.t += dt; const s0 = S.s;
    S.inv = Math.max(0, S.inv - dt); S.cd = Math.max(0, S.cd - dt); S.imp *= Math.exp(-TRAV.quedaImpulso * dt);
    if (Math.abs(x) > .2) S.arrLado = Math.sign(x);
    if (arranca && S.cd <= 0) { S.cd = TRAV.arrancadaCd; S.arr = TRAV.arrancadaT; S.ev.push({ t: 'arranca', lado: S.arrLado }); }
    if (S.arr > 0) { S.arr -= dt; S.vu = S.arrLado * TRAV.arrancada; } else S.vu += (x * TRAV.vLado - S.vu) * (1 - Math.exp(-TRAV.respLado * dt));
    S.vh += (y * TRAV.vAlto - S.vh) * (1 - Math.exp(-TRAV.respAlto * dt));
    S.u = lim(S.u + S.vu * dt, -TRAV.lado, TRAV.lado); if (Math.abs(S.u) >= TRAV.lado) S.vu = 0; S.h = lim(S.h + S.vh * dt, TRAV.baixo, TRAV.alto); if (S.h <= TRAV.baixo || S.h >= TRAV.alto) S.vh = 0;
    S.vel = TRAV.vel + S.imp * TRAV.impulso; S.s += S.vel * dt;
    S.areia += TRAV.passo * dt; if (S.h < TRAV.rente) S.areia += TRAV.renteAreia * dt * (1 - (S.h - TRAV.baixo) / (TRAV.rente - TRAV.baixo));
    for (let i = 0; i < EVENTOS.length; i++) { const e = EVENTOS[i], d = e.s - S.s; if (d > 70 || d < -60) continue;
      const cruza = s0 < e.s && S.s >= e.s;
      if (AVISO[e.tipo] && d <= AVISO[e.tipo] && d > 0 && !S.visto.has(i)) { S.visto.add(i); S.mira[i] = S.u; S.ev.push({ t: 'aviso', e, i }); }
      if (e.tipo === 'bote') { if (d > 24) S.mira[i] = lim(S.u, -TRAV.lado, TRAV.lado); // a mira trava pouco mais de um segundo antes
        if (d <= 13 && s0 < e.s - 13) S.ev.push({ t: 'rompe', e, i }); const H = alturaDoBote(e, S.s); if (Math.abs(d) < TRAV.corpo + .8 && Math.abs(S.u - S.mira[i]) < TRAV.boteR && S.h < H + 3) bate('verme', e); }
      else if (e.tipo === 'salto') { if (d <= 28 && s0 < e.s - 28) S.ev.push({ t: 'rompe', e, i }); if (Math.abs(d) < TRAV.corpo) for (const p of corpoDoSalto(e, S.s)) if (Math.hypot(p.u - S.u, p.h - S.h) < TRAV.corpo + TRAV.folga) { bate('verme', e); break; } }
      else if (e.tipo === 'quente') { if (Math.abs(d) < 7 && Math.abs(S.u - e.u) < 7.5 && !S.visto.has(i)) { S.visto.add(i); S.areia += TRAV.calor; S.imp = 1; S.ev.push({ t: 'quente', e }); } }
      else if (e.tipo === 'tornado') { if (Math.abs(d) < 3.4 && Math.abs(S.u - ondeTornado(e, S.s)) < 5.6) bate('tornado', e); }
      else if (e.tipo === 'agulha') { if (Math.abs(d) < 4.4 && Math.abs(S.u - e.u) < 5.4) { if (bate('pedra', e)) S.vu = (S.u >= e.u ? 1 : -1) * 16; } }
      else if (e.tipo === 'arco' && cruza) { const x0 = Math.abs(S.u - e.u); if (x0 < 9.5 && S.h < 19) { S.imp = 1; S.areia -= .12; S.ev.push({ t: 'arco', e }); } else if (x0 < 17.5 && S.h < 25 || x0 < 11 && S.h < 26) bate('pedra', e); }
    }
    S.areia = Math.max(0, S.areia);
    const tr = TRECHOS.reduce((k, v, i) => S.s >= v ? i : k, 0); if (tr > S.trecho) { S.trecho = tr; S.ev.push({ t: 'trecho', n: tr }); }
    if (S.areia >= 1) { S.caiu = true; S.quedas++; S.ev.push({ t: 'cai' }); }
    else if (S.s >= total) { S.s = total; S.fim = true; S.ev.push({ t: 'fim', perfeito: !S.batidas && !S.quedas }); }
    return S.ev;
  }
  /** Volta ao começo do trecho em que caiu, com as asas quase limpas. */
  function volta() { S.s = TRECHOS[S.trecho]; S.u = S.vu = S.vh = S.imp = S.arr = S.cd = 0; S.h = 10; S.areia = .1; S.inv = 1.5; S.caiu = false; S.mira = {}; for (const i of [...S.visto]) if (EVENTOS[i].s >= S.s) S.visto.delete(i); }
  return { S, passo, volta };
}
export function ondeTornado(e, s) { return e.u + Math.sin((e.s - s) * .055) * e.a; }
export function premioDaTravessia(perfeito) { const k = perfeito ? 1.5 : 1; return { moedas: Math.round(TRAV.moedas * k), xp: Math.round(TRAV.xp * k) }; }

/** Quem joga sozinho nos testes (e no piloto do QA): olha o que vem e desvia como um jogador comum. */
export function pilotoDaTravessia(T) {
  const S = T.S; let alvoU = 0, alvoH = 11, calor = null, arranca = false;
  EVENTOS.forEach((e, i) => { const d = e.s - S.s; if (d < -3 || d > 58) return;
    if (e.tipo === 'quente') calor = calor || e;
    else if (e.tipo === 'bote' && d < 23) { const m = S.mira[i] ?? S.u; alvoU = m + (m > 0 ? -12 : 12); }
    else if (e.tipo === 'salto') { alvoH = e.topo > 12 ? 8 : 20; alvoU = 0; }
    else if (e.tipo === 'agulha' && d < 40) { if (Math.abs(S.u - e.u) < 8) alvoU = e.u + (S.u >= e.u ? 10 : -10); else alvoU = S.u; }
    else if (e.tipo === 'tornado' && d < 34) { const q = ondeTornado(e, e.s); alvoU = q > 0 ? q - 12 : q + 12; }
    else if (e.tipo === 'arco') { alvoU = e.u; alvoH = 11; } });
  if (calor && calor.s - S.s < 45 && !EVENTOS.some(e => e.tipo !== 'quente' && Math.abs(e.s - S.s) < 24)) alvoU = calor.u;
  return { x: lim((alvoU - S.u) / 4, -1, 1), y: lim((alvoH - S.h) / 3, -1, 1), arranca };
}
