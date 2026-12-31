/**
 * Mod 552 (C9) — cavalos raros: missões secundárias muito difíceis. Só regras, sem Three (tests/cavalos-raros-mod552.test.mjs).
 *
 * Pedido do criador (30/12/2026): "a missão do cavalo solto está fácil demais; cavalos raros em missões secundárias muito difíceis".
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-pedido-3112.md. Do Red Dead Redemption 2 vem a doma: quanto mais raro, mais difícil; o
 * cavalo joga o corpo para um lado e o cavaleiro puxa para o outro; quem cai recomeça.
 * Três partes: achar (ele só aparece no lugar dele), perseguir (ele corre mais que o seu até cansar) e domar (não cair).
 */
const fz = Object.freeze, prende = (v, a, b) => Math.max(a, Math.min(b, v)), curto = a => Math.atan2(Math.sin(a), Math.cos(a));
export const RAROS = fz([
  { id: 'rubi', raro: true, ato: 2, de: 11, x: -420, z: -78, raio: 170, folego: 30, corre: 14.9, doma: 17, aperto: .95, caca: false, nome: 'O cavalo vermelho', bonus: 'Sangue quente', efeito: 'A Investida e a espada montada causam 20% mais dano.', como: 'Vale do Entardecer, a partir do vulcão: ele pasta perto da estrada. Vá a cavalo.' },
  { id: 'fantasma', raro: true, ato: 3, de: 17, x: 716, z: -1936, raio: 170, folego: 36, corre: 15.4, doma: 21, aperto: 1.03, caca: true, nome: 'O cavalo da neve', bonus: 'Vento norte', efeito: 'O galope fica 8% mais rápido.', como: 'Invernália, nos campos de neve a leste: ele corre do vento. Vá a cavalo.' },
  { id: 'meianoite', raro: true, ato: 6, de: 27, x: 2023, z: 700, raio: 190, folego: 42, corre: 16, doma: 25, aperto: 1.1, caca: true, nome: 'O cavalo da noite', bonus: 'Couro de estrela', efeito: 'O cavalo tem 35% mais vida.', como: 'No deserto do Ato VI, no meio das dunas: ninguém montou nele e ficou. Vá a cavalo.' }
].map(fz));
export const raroDe = id => RAROS.find(r => r.id === id);
export const leRaros = raw => { const s = new Set(Array.isArray(raw) ? raw : []); return RAROS.filter(r => s.has(r.id)).map(r => r.id); };
export const PERTO = 62, ESPERA = 150;

/** A corrida: foge do herói, vira de repente e cansa só com alguém perto dele. */
export const FUGA_RARO = fz({ nota: 24, pega: 4.4, some: 74, someT: 3, cansado: 9.6 });
export function criaCorrida(R, x, z, sorte = Math.random) {
  const L = { x, z, yaw: sorte() * 6.28, vel: 0, folego: 1, fase: 'pasta', t: 0, torce: 0, troca: 2, longeT: 0, quedas: 0, tregua: 0,
    /** H: { x, z, montado }; livre(x, z). Devolve 'viu', 'cansou', 'pegou', 'sumiu' ou ''. */
    tick(dt, H, livre) {
      L.t += dt; const dx = L.x - H.x, dz = L.z - H.z, d = Math.hypot(dx, dz); L.d = d;
      if (L.fase === 'pasta') { L.vel *= Math.exp(-3 * dt); if (d < FUGA_RARO.nota) { L.fase = 'corre'; L.t = 0; return 'viu'; } return ''; }
      if (L.fase !== 'corre') return ''; let ev = '';
      /* quem caiu tem tempo de chamar o cavalo: ele para a uns 28 m e espera olhando */
      if (L.tregua > 0) { L.tregua -= dt; if (H.montado && d < 19) L.tregua = 0; else if (d > 28) { L.vel *= Math.exp(-3 * dt); L.yaw = curto(L.yaw + prende(curto(Math.atan2(-dx, -dz) - L.yaw) * 3, -2, 2) * dt); return ''; } }
      /* a até 16 m cansa inteiro; a 40 m não cansa mais; longe ele descansa */
      const antes = L.folego, k = prende((40 - d) / 24, 0, 1); L.folego = prende(L.folego + (d > 48 ? dt / R.folego * .5 : -k * dt / R.folego), 0, 1); if (antes > 0 && L.folego <= 0) ev = 'cansou';
      if ((L.troca -= dt) <= 0) { L.troca = 1.9 + sorte() * 2.1; L.torce = (sorte() < .5 ? -1 : 1) * (.35 + sorte() * .75); }
      const foge = Math.atan2(dx, dz), casa = Math.hypot(L.x - R.x, L.z - R.z), volta = Math.atan2(R.x - L.x, R.z - L.z), kc = prende((casa - R.raio * .7) / (R.raio * .3), 0, 1); let quer = foge + L.torce; quer += curto(volta - quer) * kc * .85;
      let melhor = quer, nota = -9; for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const a = quer + o; let q = 0; for (const D of [3, 6, 10, 15]) { if (!livre(L.x + Math.sin(a) * D, L.z + Math.cos(a) * D)) break; q++; } const n = q * 1.2 - Math.abs(o) * .9 - Math.abs(curto(a - L.yaw)) * .25; if (n > nota) { nota = n; melhor = a; } }
      const alvo = (FUGA_RARO.cansado + (R.corre - FUGA_RARO.cansado) * Math.min(1, L.folego * 1.6 + (L.folego > 0 ? .25 : 0))) * (L.folego <= 0 ? .82 : 1); L.vel += (alvo - L.vel) * (1 - Math.exp(-2.4 * dt)); L.yaw = curto(L.yaw + prende(curto(melhor - L.yaw) * 4, -2.4, 2.4) * dt);
      for (const o of [0, .5, -.5, 1.1, -1.1, 1.9, -1.9, 3]) { const a = L.yaw + o, nx = L.x + Math.sin(a) * L.vel * dt, nz = L.z + Math.cos(a) * L.vel * dt; if (livre(nx, nz)) { L.x = nx; L.z = nz; if (o) L.yaw = curto(a); break; } }
      L.longeT = d > FUGA_RARO.some ? L.longeT + dt : 0; if (L.longeT > FUGA_RARO.someT) { L.fase = 'sumiu'; return 'sumiu'; }
      if (L.folego <= 0 && d < FUGA_RARO.pega && H.montado) { L.fase = 'pego'; return 'pegou'; } return ev;
    },
    /** O herói caiu na doma: ele foge de novo, com parte do fôlego. */
    escapa(x, z, yaw) { L.x = x; L.z = z; L.yaw = yaw; L.vel = 13; L.folego = .5; L.fase = 'corre'; L.quedas++; L.longeT = 0; L.tregua = 25; } };
  return L;
}

/** A doma: eq de -1 a 1. O cavalo puxa para um lado; o jogador segura para o outro. Chegar na ponta derruba. */
export const DOMA = fz({ aviso: .42, puxa: 1.25, segura: 2.05, cai: .9 });
export function criaDoma(dura, aperto = 1, sorte = Math.random) {
  const L = { eq: 0, v: 0, t: 0, dura, lado: 0, prox: sorte() < .5 ? -1 : 1, falta: 1.2, coice: 0, fim: '', trocas: 0,
    /** dir: -1 (esquerda) a 1 (direita). Devolve 'troca', 'caiu', 'manso' ou ''. */
    tick(dt, dir) {
      if (L.fim) return ''; L.t += dt; L.falta -= dt; L.coice = Math.max(0, L.coice - dt * 1.5); const k = L.t / L.dura; let ev = '';
      if (L.falta <= 0) { L.lado = L.prox; L.trocas++; L.falta = (1.55 - .65 * k) / aperto * (.8 + sorte() * .5); L.prox = sorte() < .72 ? -L.lado : L.lado; L.coice = 1; L.v += L.lado * .5 * aperto; ev = 'troca'; }
      const forca = L.lado * DOMA.puxa * aperto * (.75 + .5 * k); L.v += (forca + prende(dir, -1, 1) * DOMA.segura + L.eq * 1.1) * dt; L.v *= Math.exp(-1.7 * dt); L.eq += L.v * dt;
      if (Math.abs(L.eq) >= 1) { L.fim = 'caiu'; return 'caiu'; } if (L.t >= L.dura) { L.fim = 'manso'; return 'manso'; } return ev;
    } };
  return L;
}
