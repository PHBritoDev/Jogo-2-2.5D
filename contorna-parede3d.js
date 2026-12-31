/**
 * Mod 573 — inimigo dá a volta na parede (lógica pura, testável em Node).
 *
 * Antes cada um só olhava 1 m à frente e tentava desviar uns graus: diante de uma casa ou cerca comprida ficava correndo no
 * lugar para sempre. Agora, quando a reta até o alvo está fechada, ele procura o caminho a pé (A* numa malha de meio metro) e
 * segue as quinas; com a reta livre, volta a ir direto. Quem mesmo assim não sai do lugar pede outro caminho.
 */
export const ROTA = Object.freeze({ passo: .5, nos: 2600, confere: .3, refaz: 1.6, alvoAndou: 2.2, preso: .7, folga: .3 });
const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

/** Dá para andar em linha reta de A até B? Para `antes` metros antes do fim (o corpo do alvo). */
export function retaLivre(blocked, ax, az, bx, bz, antes = 0) {
  const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), fim = l - antes; if (fim <= 0) return true;
  const ux = dx / l, uz = dz / l; for (let d = .25; d < fim; d += .25) if (blocked(ax + ux * d, az + uz * d)) return false;
  return true;
}

/** Caminho de A até B como lista de quinas [{x,z}…]; sem passagem, leva ao ponto alcançável mais perto de B. null = nem isso ajuda. */
export function achaRota(blocked, ax, az, bx, bz, { passo = ROTA.passo, nos = ROTA.nos, chega = .9 } = {}) {
  const fechado = new Map(), livre = (i, j) => { const k = i * 100003 + j; let v = fechado.get(k); if (v === undefined) fechado.set(k, v = !blocked(ax + i * passo, az + j * passo)); return v; };
  const gi = (bx - ax) / passo, gj = (bz - az) / passo, h = (i, j) => { const x = Math.abs(i - gi), z = Math.abs(j - gj); return Math.max(x, z) + .414 * Math.min(x, z); };
  const no = new Map(), pilha = [], sobe = n => { let i = pilha.push(n) - 1; while (i) { const p = i - 1 >> 1; if (pilha[p].f <= n.f) break; pilha[i] = pilha[p]; i = p; } pilha[i] = n; };
  const tira = () => { const t = pilha[0], n = pilha.pop(); if (pilha.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= pilha.length) break; if (c + 1 < pilha.length && pilha[c + 1].f < pilha[c].f) c++; if (pilha[c].f >= n.f) break; pilha[i] = pilha[c]; i = c; } pilha[i] = n; } return t; };
  const ini = { i: 0, j: 0, g: 0, f: h(0, 0), p: null, ok: false }; no.set(0, ini); sobe(ini); let melhor = ini, mh = ini.f, feitos = 0, fim = null;
  while (pilha.length && feitos < nos) {
    const n = tira(); if (n.ok) continue; n.ok = true; feitos++; const d = h(n.i, n.j); if (d < mh) { mh = d; melhor = n; }
    if (d * passo <= chega) { fim = n; break; }
    for (const [a, b, c] of VIZ) {
      const i = n.i + a, j = n.j + b; if (!livre(i, j) || (a && b && (!livre(n.i + a, n.j) || !livre(n.i, n.j + b))) || blocked(ax + (n.i + a / 2) * passo, az + (n.j + b / 2) * passo)) continue; // a do meio pega cerca fina
      const k = i * 100003 + j, rente = !livre(i + 1, j) || !livre(i - 1, j) || !livre(i, j + 1) || !livre(i, j - 1), g = n.g + c + (rente ? .7 : 0), v = no.get(k);
      if (v && (v.ok || v.g <= g)) continue; const novo = { i, j, g, f: g + h(i, j), p: n, ok: false }; no.set(k, novo); sobe(novo);
    }
  }
  const chegou = !!fim; fim ||= melhor; if (fim === ini) return null;
  const P = []; for (let n = fim; n; n = n.p) P.push({ x: ax + n.i * passo, z: az + n.j * passo }); P.reverse();
  // corda esticada: só ficam as quinas
  const R = []; let de = 0; while (de < P.length - 1) { let ate = de + 1; for (let k = Math.min(P.length - 1, de + 40); k > ate; k--) if (retaLivre(blocked, P[de].x, P[de].z, P[k].x, P[k].z)) { ate = k; break; } R.push(P[ate]); de = ate; }
  R.chegou = chegou; return R;
}

/**
 * Direção a seguir agora até (gx,gz). `a.rota` guarda o estado do ator; `vez.livre` limita a uma busca por passo do mundo.
 * Devolve null com a reta livre (segue o comportamento normal) ou { x, z, sai } com a direção pela volta.
 */
export function guia(a, gx, gz, antes, dt, blocked, vez, anda) {
  const r = a.rota ||= { t: 0, idade: 9, L: null, i: 0, gx: 0, gz: 0, px: a.x, pz: a.z, parado: 0, fecha: false };
  r.idade += dt; r.parado = anda ? r.parado + dt : 0; if (Math.hypot(a.x - r.px, a.z - r.pz) > .45) { r.px = a.x; r.pz = a.z; r.parado = 0; }
  const preso = r.parado > ROTA.preso;
  if ((r.t -= dt) <= 0) { r.t = ROTA.confere; r.fecha = !retaLivre(blocked, a.x, a.z, gx, gz, antes); if (!r.fecha && !preso) r.L = null; }
  if (!r.fecha && !preso && !r.L) return null;
  if ((!r.L || preso || r.idade > ROTA.refaz && r.i >= r.L.length || r.idade > .6 && Math.hypot(gx - r.gx, gz - r.gz) > ROTA.alvoAndou) && r.idade > .4 && vez.livre > 0) {
    vez.livre--; r.L = achaRota(blocked, a.x, a.z, gx, gz, { chega: Math.max(.9, Math.min(1.6, antes)) }); r.i = 0; r.idade = 0; r.gx = gx; r.gz = gz; r.parado = 0;
  }
  if (!r.L) return null;
  while (r.i < r.L.length && Math.hypot(r.L[r.i].x - a.x, r.L[r.i].z - a.z) < ROTA.folga) r.i++;
  if (r.i >= r.L.length) { if (!r.fecha) r.L = null; return null; }
  const q = r.L[r.i], dx = q.x - a.x, dz = q.z - a.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, px: q.x, pz: q.z, d };
}

/** Quem está dentro de um sólido: ponto livre mais perto (até 4 m), guardado até sair. */
export function foraDaParede(a, blocked) {
  let s = a.saida; if (!s || blocked(s.x, s.z) || Math.hypot(s.x - a.x, s.z - a.z) > 4.5) { s = null;
    for (let r = .3; r <= 4 && !s; r += .3) for (let i = 0, n = Math.ceil(r * 10); i < n; i++) { const g = i / n * Math.PI * 2, x = a.x + Math.sin(g) * r, z = a.z + Math.cos(g) * r; if (!blocked(x, z) && !blocked(x + Math.sin(g) * .3, z + Math.cos(g) * .3)) { s = { x: x + Math.sin(g) * .2, z: z + Math.cos(g) * .2 }; break; } } a.saida = s; }
  return s && { x: s.x, z: s.z, d: Math.hypot(s.x - a.x, s.z - a.z) };
}
