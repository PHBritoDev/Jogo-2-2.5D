/**
 * Mod 524 — a cabeça da Mira em luta. Só regras: nenhum desenho aqui (os efeitos moram em mira-sangue3d.js).
 * Ela escolhe o alvo, chega com investida ou salto, emenda sequências com as duas espadas, sai de cada golpe que vem,
 * decide qual poder de sangue usar pela posição dos inimigos e guarda o ultimate para quando há gente junta.
 * Ela apanha de verdade: sem vida, sai da luta por alguns segundos, se recupera e volta.
 */
const fz = Object.freeze;
export const MIRA = fz({ vida: 420, corre: 6.6, raio: .4, alcance: 2.1, volta: 4.2, cura: .6, energia: 100 });
/** Golpes: `clip` do corpo, `v` velocidade, `h` instantes do corte no clipe original (medidos na ponta da espada), `fim` do ato. */
export const GOLPES = fz({
  danca: fz({ clip: 'combo', v: 1.3, h: [.77, 1.03, 1.53, 2.23], fim: 2.65, dano: .055 }),
  giro: fz({ clip: 'Weapon_Combo', v: 1.45, h: [.67, 1.27, 1.5, 2.15], fim: 2.75, dano: .055 }),
  queda: fz({ clip: 'Weapon_Combo_1', v: 1.45, h: [.53, .75, 1.6, 2.47], fim: 3, dano: .06 }),
  cruz: fz({ clip: 'attack', v: 1.25, de: .3, h: [1.1], fim: 1.9, dano: .15, area: 2.6 })
});
export const SALTO = fz({ clip: '_360_Power_Spin_Jump', v: 1.35, de: .45, sai: .85, chega: 1.95, fim: 2.5, h: [1.17, 1.47], dano: .05, queda: .12, area: 2.8, cd: 6.5 });
/** Os três poderes e o ultimate. `solta` é o instante em que o poder sai; `dano` é parte da vida cheia do demônio. */
export const PODERES = fz({
  laminas: fz({ nome: 'LÂMINAS DE SANGUE', clip: 'attack', v: 1.35, de: .3, solta: .6, fim: 1.25, cd: 7, dano: .2, alcance: 15, meia: 1.7, vel: 21 }),
  espinhos: fz({ nome: 'ESPINHOS DE SANGUE', clip: 'cast', v: 1.4, solta: .62, fim: 1.45, cd: 10, dano: .24, raio: 5.2 }),
  correntes: fz({ nome: 'CORRENTES DE SANGUE', clip: 'cast', v: 1.1, solta: .5, puxa: .75, fim: 1.45, cd: 12, dano: .1, alcance: 12, max: 4 }),
  lua: fz({ nome: 'LUA DE SANGUE', clip: 'cast', v: .75, sobe: .9, chuva: 1.1, laminas: 20, cada: .1, desce: 3.35, fim: 4.1, dano: .05, final: .3, raio: 7, altura: 3.4 })
});
/** No chefe ela só ajuda: cada acerto vale uma fração mínima e nunca é o golpe que mata. */
export const NO_CHEFE = .028;
export function danoDaMira(foe, parte) { const n = Math.max(1, Math.round(foe.max * parte * (foe.boss ? NO_CHEFE : 1))); return foe.boss ? Math.min(n, Math.max(0, foe.hp - 1)) : n; }

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function criaMira(x, z, { vida = MIRA.vida, semente = 7 } = {}) {
  let s = semente >>> 0; const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  return { x, z, ar: 0, yaw: 0, hp: vida, max: vida, ato: null, alvo: null, energia: 35, anda: 0, vx: 0, vz: 0, cd: { laminas: 3, espinhos: 5, correntes: 4, salto: 1.5, dash: 0, esquiva: 0 }, ultimo: '', acertos: 0, fora: 0, rand };
}
const intocavel = M => !!(M.fora > 0 || M.ato && (M.ato.tipo === 'esquiva' || M.ato.tipo === 'dash' || M.ato.tipo === 'lua' || M.ato.tipo === 'salto' && M.ar > .5));
export function podeApanhar(M) { return !intocavel(M); }
export function fereMira(M, n) {
  if (intocavel(M)) return false; M.hp = Math.max(0, M.hp - n);
  if (!M.hp) { M.fora = MIRA.volta; M.ato = null; M.ar = 0; return 'caiu'; }
  return 'acertou';
}
/** Demônio antes do chefe; de perto antes de longe; quem já apanhou antes de quem está inteiro; e ela não se afasta do herói. */
export function escolheAlvo(M, foes, heroi = null) {
  let b = null, n = Infinity;
  for (const f of foes) { const v = D(M, f) + (f.boss ? 40 : 0) + f.hp / f.max * 2.5 + (heroi ? D(f, heroi) * .4 : 0) - (f.id === M.alvo ? 1.6 : 0); if (v < n) { n = v; b = f; } }
  return b;
}
/** Quantos inimigos cabem num círculo em volta de `c`. */
export const juntos = (foes, c, r) => foes.filter(f => D(f, c) <= r + (f.raio || .4)).length;
function naLinha(M, foes, a, P) { const ux = Math.sin(a), uz = Math.cos(a); return foes.filter(f => { const dx = f.x - M.x, dz = f.z - M.z, l = dx * ux + dz * uz; return l > 0 && l < P.alcance && Math.abs(dx * uz - dz * ux) < P.meia; }).length; }
export function escolhePoder(M, foes, alvo, heroi = null) {
  const dem = foes.filter(f => !f.boss), d = D(M, alvo), P = PODERES;
  if (M.energia >= MIRA.energia && (juntos(foes, alvo, P.lua.raio) >= 2 || !dem.length)) return 'lua';
  if (!(M.cd.espinhos > 0) && d < 7 && (juntos(foes, alvo, 3.6) >= 2 || alvo.boss)) return 'espinhos';
  if (!(M.cd.correntes > 0) && dem.filter(f => D(M, f) < P.correntes.alcance).length >= 2 && (juntos(dem, alvo, 2) < dem.length || heroi && juntos(dem, heroi, 3.5) && D(M, heroi) > 4)) // junta quem está espalhado e tira de cima do herói
    return 'correntes';
  if (!(M.cd.laminas > 0) && d < 13 && (d > 4.5 || naLinha(M, foes, Math.atan2(alvo.x - M.x, alvo.z - M.z), P.laminas) >= 2)) return 'laminas';
  return null;
}
function anda(M, W, dx, dz) { if (W.livre(M.x + dx, M.z)) M.x += dx; if (W.livre(M.x, M.z + dz)) M.z += dz; }
function comeca(M, W, tipo, extra = {}) { M.ato = { tipo, t: 0, n: 0, ...extra }; W.ev(tipo, M.ato); }
function esquiva(M, W, dx, dz) { const l = Math.hypot(dx, dz) || 1; M.cd.esquiva = 1.1; comeca(M, W, 'esquiva', { dx: dx / l, dz: dz / l, dur: .42 }); }
/** W: { foes, zonas, livre(x,z), golpe(foe, parte, info), puxa(foe, x, z, k), ev(tipo, dado) } */
export function passoMira(M, W, dt) {
  for (const k in M.cd) if (M.cd[k] > 0) M.cd[k] -= dt;
  const x0 = M.x, z0 = M.z; pensa(M, W, dt); M.vx = (M.x - x0) / dt; M.vz = (M.z - z0) / dt;
}
function acerta(M, W, f, parte, info) { if (W.golpe(f, parte, info) > 0) { M.acertos++; if (!M.ato || M.ato.tipo !== 'lua') M.energia = Math.min(MIRA.energia, M.energia + (f.boss ? 2 : 3)); } }
function pensa(M, W, dt) {
  const foes = W.foes, a = M.ato; let alvo = foes.find(f => f.id === M.alvo);
  if (M.fora > 0) { // sem vida: recua de quem está perto, respira e volta
    const p = escolheAlvo(M, foes); M.fora -= dt; M.anda = 0; if (p && D(M, p) < 7 && M.fora > MIRA.volta - 1.6) { const d = D(M, p) || 1; anda(M, W, (M.x - p.x) / d * MIRA.corre * dt, (M.z - p.z) / d * MIRA.corre * dt); M.anda = 2; }
    if (M.fora <= 0) { M.fora = 0; M.hp = Math.round(M.max * MIRA.cura); W.ev('voltou'); } return;
  }
  if (!foes.length) { M.anda = 0; if (!a || a.tipo !== 'lua') { M.ato = null; M.ar = 0; return; } }
  // perigo: sai do círculo marcado ou do golpe que vai bater nela; no meio da sequência, só depois do segundo corte
  const solto = !a || a.tipo === 'golpe' && (a.n >= 2 || a.t < .15);
  if (solto && !(M.cd.esquiva > 0)) {
    const z = W.zonas.find(q => Math.hypot(M.x - q.x, M.z - q.z) < q.r + .5 && q.until < .7); if (z) return esquiva(M, W, M.x - z.x || .01, M.z - z.z);
    const g = foes.find(f => f.bate > 0 && f.bate < .26 && D(M, f) < f.alcance + .9); if (g) { const lado = M.rand() < .5 ? 1 : -1, dx = M.x - g.x, dz = M.z - g.z; return esquiva(M, W, dx * .5 - dz * lado, dz * .5 + dx * lado); }
  }
  if (a) return passoDoAto(M, W, a, alvo, dt);
  alvo = escolheAlvo(M, foes, W.heroi); M.alvo = alvo.id; const dx = alvo.x - M.x, dz = alvo.z - M.z, d = Math.hypot(dx, dz) || 1; M.yaw = Math.atan2(dx, dz); M.anda = 0;
  const p = PODERES[M.pede] ? M.pede : escolhePoder(M, foes, alvo, W.heroi); M.pede = null; if (p) { if (p === 'lua') M.energia = 0; else M.cd[p] = PODERES[p].cd; return comeca(M, W, p, { x: alvo.x, z: alvo.z, feridos: new Set() }); }
  if (!(M.cd.salto > 0) && d < 8 && (d > 3.2 || juntos(foes, alvo, 3) >= 2)) { M.cd.salto = SALTO.cd; return comeca(M, W, 'salto', { x0: M.x, z0: M.z }); }
  if (d > 4.6 && !(M.cd.dash > 0)) { M.cd.dash = 1.5; return comeca(M, W, 'dash', { dx: dx / d, dz: dz / d, dur: Math.min(.32, (d - 1.7) / 19) }); }
  const perto = MIRA.alcance + (alvo.raio || .4) - .5; if (d > perto) { const s = Math.min(d - perto + .05, MIRA.corre * dt); anda(M, W, dx / d * s, dz / d * s); M.anda = 2; return; }
  const op = ['danca', 'giro', 'queda', 'cruz'].filter(k => k !== M.ultimo && (k !== 'cruz' || M.ultimo)); M.ultimo = op[Math.floor(M.rand() * op.length)]; comeca(M, W, 'golpe', { g: M.ultimo });
}
function gruda(M, W, alvo, dt, v = 4.5) { if (!alvo) return; const dx = alvo.x - M.x, dz = alvo.z - M.z, d = Math.hypot(dx, dz) || 1, y = Math.atan2(dx, dz); let g = y - M.yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); M.yaw += g * Math.min(1, dt * 9); const s = Math.min(Math.max(0, d - 1.35 - (alvo.raio || .4)), v * dt); if (s > 0) anda(M, W, dx / d * s, dz / d * s); }
const noArco = (M, f, r) => { const dx = f.x - M.x, dz = f.z - M.z, d = Math.hypot(dx, dz) || 1; return d < r + (f.raio || .4) && (d < 1.2 || (dx * Math.sin(M.yaw) + dz * Math.cos(M.yaw)) / d > .1); };
function passoDoAto(M, W, a, alvo, dt) {
  a.t += dt; const fim = () => { M.ato = null; M.ar = 0; };
  if (a.tipo === 'esquiva' || a.tipo === 'dash') { const v = a.tipo === 'dash' ? 19 : 10 * (1 - a.t / a.dur * .6); anda(M, W, a.dx * v * dt, a.dz * v * dt); if (a.t >= a.dur) fim(); return; }
  if (a.tipo === 'golpe') {
    const G = GOLPES[a.g], tc = (G.de || 0) + a.t * G.v; if (a.n < G.h.length) gruda(M, W, alvo, dt);
    while (a.n < G.h.length && tc >= G.h[a.n]) { a.n++; const forte = a.n === G.h.length; W.ev('corte', { g: a.g, n: a.n, forte }); for (const f of W.foes) if (G.area ? D(M, f) < G.area + (f.raio || .4) : noArco(M, f, MIRA.alcance + .5)) acerta(M, W, f, G.dano * (forte && !G.area ? 1.6 : 1), { forte, de: 'espada' }); }
    if (tc >= G.fim || !alvo && a.n > 0 && tc > G.h[a.n - 1] + .3) fim(); return;
  }
  if (a.tipo === 'salto') {
    const S = SALTO, tc = S.de + a.t * S.v, k = Math.max(0, Math.min(1, (tc - S.sai) / (S.chega - S.sai))); if (tc < S.sai) { gruda(M, W, alvo, dt, 0); a.x0 = M.x; a.z0 = M.z; }
    else if (k < 1) { if (alvo) { const d = D({ x: a.x0, z: a.z0 }, alvo) || 1, q = Math.max(0, d - 1.1) / d; a.tx = a.x0 + (alvo.x - a.x0) * q; a.tz = a.z0 + (alvo.z - a.z0) * q; } if (a.tx !== undefined) { const nx = a.x0 + (a.tx - a.x0) * k, nz = a.z0 + (a.tz - a.z0) * k; if (W.livre(nx, nz)) { M.x = nx; M.z = nz; } } M.ar = Math.sin(k * Math.PI) * 1.5; }
    else M.ar = 0;
    while (a.n < S.h.length && tc >= S.h[a.n]) { a.n++; W.ev('corte', { g: 'salto', n: a.n }); for (const f of W.foes) if (D(M, f) < MIRA.alcance + .6) acerta(M, W, f, S.dano, { de: 'espada' }); }
    if (k >= 1 && !a.caiu) { a.caiu = true; W.ev('pouso', a); for (const f of W.foes) if (D(M, f) < S.area + (f.raio || .4)) acerta(M, W, f, S.queda, { forte: true, de: 'espada', empurra: 1 }); }
    if (tc >= S.fim) fim(); return;
  }
  const P = PODERES[a.tipo];
  if (a.tipo === 'laminas') {
    if (a.t < P.solta) gruda(M, W, alvo, dt, 0);
    else { if (!a.solto) { a.solto = true; a.ox = M.x; a.oz = M.z; a.yaw = M.yaw; W.ev('laminas-sai', a); }
      const l = (a.t - P.solta) * P.vel, ux = Math.sin(a.yaw), uz = Math.cos(a.yaw); for (const f of W.foes) { const dx = f.x - a.ox, dz = f.z - a.oz, q = dx * ux + dz * uz; if (!a.feridos.has(f.id) && q > -.5 && q < Math.min(l, P.alcance) && Math.abs(dx * uz - dz * ux) < P.meia + (f.raio || .4)) { a.feridos.add(f.id); acerta(M, W, f, P.dano, { forte: true, de: 'laminas', empurra: .6 }); } } }
  } else if (a.tipo === 'espinhos') {
    if (a.t < P.solta) { if (alvo) { a.x = alvo.x; a.z = alvo.z; M.yaw = Math.atan2(a.x - M.x, a.z - M.z); } }
    else { if (!a.solto) { a.solto = true; W.ev('espinhos-sai', a); } const r = Math.min(P.raio, (a.t - P.solta) * 15); for (const f of W.foes) if (!a.feridos.has(f.id) && D(f, a) < r + (f.raio || .4)) { a.feridos.add(f.id); acerta(M, W, f, P.dano, { forte: true, de: 'espinhos', levanta: 1 }); } }
  } else if (a.tipo === 'correntes') {
    if (!a.presos && a.t >= P.solta) { a.presos = W.foes.filter(f => !f.boss && D(M, f) < P.alcance).sort((p, q) => D(M, p) - D(M, q)).slice(0, P.max).map(f => f.id); W.ev('correntes-sai', a); }
    if (a.presos && a.t < P.solta + P.puxa) { const px = M.x + Math.sin(M.yaw) * 1.9, pz = M.z + Math.cos(M.yaw) * 1.9; a.presos.forEach((id, i) => { const f = W.foes.find(q => q.id === id); if (f) W.puxa(f, px + Math.cos(M.yaw) * (i - (a.presos.length - 1) / 2) * .8, pz - Math.sin(M.yaw) * (i - (a.presos.length - 1) / 2) * .8, Math.min(1, dt * 7)); }); }
    else if (a.presos && !a.puxou) { a.puxou = true; W.ev('correntes-fim', a); for (const id of a.presos) { const f = W.foes.find(q => q.id === id); if (f) acerta(M, W, f, P.dano, { forte: true, de: 'correntes' }); } M.ato = null; return comeca(M, W, 'golpe', { g: M.ultimo = 'cruz' }); }
  } else if (a.tipo === 'lua') {
    M.ar = P.altura * (a.t < P.sobe ? 1 - (1 - a.t / P.sobe) ** 3 : a.t < P.desce ? 1 : Math.max(0, 1 - ((a.t - P.desce) / .22) ** 2)); if (alvo && a.t < P.desce) { a.x = alvo.x; a.z = alvo.z; M.yaw = Math.atan2(a.x - M.x, a.z - M.z); }
    while (a.n < P.laminas && a.t >= P.chuva + a.n * P.cada) { const v = W.foes; a.n++; if (!v.length) break; const f = v[a.n % v.length]; W.ev('lua-lamina', { x: f.x, z: f.z, id: f.id }); acerta(M, W, f, P.dano, { de: 'lua' }); }
    if (a.t >= P.desce) { const k = Math.min(1, dt * 14), d = D(M, a) || 1; if (d > 1.4) { const nx = M.x + (a.x - M.x) * k, nz = M.z + (a.z - M.z) * k; if (W.livre(nx, nz)) { M.x = nx; M.z = nz; } } }
    if (a.t >= P.desce + .22 && !a.caiu) { a.caiu = true; W.ev('lua-fim', a); for (const f of W.foes) if (D(M, f) < P.raio) acerta(M, W, f, P.final, { forte: true, de: 'lua', empurra: 1.2, levanta: 1 }); }
  }
  if (a.t >= P.fim) fim();
}

/** O Guardião chama demônios: um grupo quando a Mira chega e outro a cada terço de vida que ele perde. */
export const CHAMADOS = fz([fz({ vida: 1, n: 3 }), fz({ vida: .66, n: 3 }), fz({ vida: .33, n: 4 })]);
export function chamadoDoGuardiao(feitos, vida, vivos) { const c = CHAMADOS[feitos]; return c && vida <= c.vida ? Math.max(0, Math.min(c.n, 5 - vivos)) : 0; }
