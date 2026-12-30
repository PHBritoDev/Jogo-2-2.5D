/**
 * Mod 510 — a defesa de Eldória (Ato VII). Regras puras, sem three.js (tests/ato7-mod510.test.mjs).
 *
 * Pesquisa em docs/galaxia1/evolucao/pesquisa-ato7.md. Três partes, cada uma ensina a seguinte:
 *  1. RESGATE (sem luta): quatro casas em chamas. Abrir a porta, levar a família até a ferraria de pedra e sair da FAIXA que
 *     acende no chão antes de o Gaspar cuspir fogo nela. Fogo no herói = a família volta correndo para dentro.
 *  2. ONDAS na porta da ferraria: a mesma faixa queima os demônios também. Quem aprendeu a sair dela agora leva gente para ela.
 *  3. GUINCHOS no prado: três correntes do Coliseu. Com o dragão perto de um guincho, puxar a alavanca derruba ele no chão.
 */
export const RASANTE = Object.freeze({ intervalo: 7.5, marca: 1.9, meia: 24, larg: 2.4, veloc: 27, alt: 12, giro: 34, giroAlt: 21, atras: 8, dano: .12, danoFoe: .4 });
export const RESGATE = Object.freeze({ casas: ['B1', 'B2', 'B3', 'W2'], alcance: 3.2, abrir: 1, chegou: 5, longe: 26 });
export const PREMIO7 = Object.freeze({ resgate: 4000, onda: 1500 });

/** Quem vem em cada onda: tipo e de onde (coordenadas da vila, centro na praça). Todos os quatro demônios juntos. */
export const ONDAS7 = Object.freeze([
  { nome: 'PELA PRAÇA', foes: [['common', -14, 2], ['e2', -16, -2], ['common', -14, -6]], porta: 1, aviso: 'Eles vêm pela praça! Não deixe chegarem na ferraria.' },
  { nome: 'PELA PONTE', foes: [['e3', 9, 29], ['e2', 14, 30], ['e3', 6, 26]], porta: 1, aviso: 'Agora pela ponte! Leve eles para a faixa de fogo.' },
  { nome: 'OS QUATRO JUNTOS', foes: [['e4', -14, 0], ['e3', -12, -6], ['e2', 7, 28], ['common', 11, 30]], porta: 2, aviso: 'Vem um de cada tipo, dos dois lados! É a última onda.' }
].map(Object.freeze));
export const PORTA7 = Object.freeze({ vida: 100, golpe: 2 });

const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** Está dentro da faixa, entre s0 e s1 metros do começo dela? linha = [ax, az, bx, bz]. */
export function naFaixa(linha, x, z, s0 = 0, s1 = 1e9, larg = RASANTE.larg) {
  const [ax, az, bx, bz] = linha, L = dist(ax, az, bx, bz) || 1, dx = (bx - ax) / L, dz = (bz - az) / L, s = (x - ax) * dx + (z - az) * dz;
  return s >= Math.max(0, s0) && s <= Math.min(L, s1) && Math.abs((x - ax) * -dz + (z - az) * dx) <= larg;
}

/** O Gaspar no céu da vila: dá a volta, escolhe a faixa em cima do herói, avisa e cospe fogo nela de ponta a ponta. */
export function criaRasante(centro, { intervalo = RASANTE.intervalo, ang = 0 } = {}) {
  const R = RASANTE, s = { x: centro.x + Math.sin(ang) * R.giro, z: centro.z + Math.cos(ang) * R.giro, alt: R.giroAlt, yaw: 0, vx: 0, vz: 0, ang, modo: 'volta', t: 0, linha: null, k: 0, foco: null, passes: 0 };
  function vai(tx, tz, ta, vel, dt) {
    const dx = tx - s.x, dz = tz - s.z, d = Math.hypot(dx, dz) || 1, v = Math.min(vel, d * 2.2), k = Math.min(1, dt * 2.6);
    s.vx += (dx / d * v - s.vx) * k; s.vz += (dz / d * v - s.vz) * k; s.x += s.vx * dt; s.z += s.vz * dt; s.alt += (ta - s.alt) * Math.min(1, dt * 1.3);
    if (Math.hypot(s.vx, s.vz) > .8) { const q = Math.atan2(s.vx, s.vz); s.yaw += Math.atan2(Math.sin(q - s.yaw), Math.cos(q - s.yaw)) * Math.min(1, dt * 3.4); }
    return d;
  }
  /** alvo {x,z,vx,vz}; ataca = pode escolher faixa agora. Devolve eventos: marca, fogo, chama {s0,s1}, fim. */
  function step(dt, alvo, ataca = true) {
    const ev = []; s.t += dt;
    if (s.modo === 'volta') {
      s.ang += dt * .62; vai(centro.x + Math.sin(s.ang) * R.giro, centro.z + Math.cos(s.ang) * R.giro, R.giroAlt, 24, dt);
      if (!ataca) s.t = Math.min(s.t, intervalo - 2.2);
      else if (s.t >= intervalo) {
        // mira um pouco à frente de quem corre; quem para também está no caminho
        const px = alvo.x + lim(alvo.vx || 0, -7, 7) * .7, pz = alvo.z + lim(alvo.vz || 0, -7, 7) * .7, dx = px - s.x, dz = pz - s.z, d = Math.hypot(dx, dz) || 1;
        s.linha = [px - dx / d * R.meia, pz - dz / d * R.meia, px + dx / d * R.meia, pz + dz / d * R.meia]; s.modo = 'marca'; s.t = 0; s.k = 0; s.passes++; ev.push({ type: 'marca', linha: s.linha });
      }
    } else if (s.modo === 'marca') {
      const [ax, az, bx, bz] = s.linha, L = dist(ax, az, bx, bz), ux = (bx - ax) / L, uz = (bz - az) / L;
      s.k = Math.min(1, s.t / (R.marca * .6)); const d = vai(ax - ux * R.atras, az - uz * R.atras, R.alt, 30, dt);
      if (s.t >= R.marca && (d < 7 || s.t > R.marca + 1.6)) { s.modo = 'fogo'; s.t = 0; s.s = 0; s.de = [s.x, s.z]; ev.push({ type: 'fogo' }); }
    } else {
      const [ax, az, bx, bz] = s.linha, L = dist(ax, az, bx, bz), ux = (bx - ax) / L, uz = (bz - az) / L, s0 = s.s; s.s += R.veloc * dt;
      const k = Math.min(1, s.t / .35), qx = ax + ux * (s.s - R.atras), qz = az + uz * (s.s - R.atras);
      s.x += (qx - s.x) * k; s.z += (qz - s.z) * k; s.vx = ux * R.veloc; s.vz = uz * R.veloc; s.alt += (R.alt - 1.5 - s.alt) * Math.min(1, dt * 3); const q = Math.atan2(ux, uz); s.yaw += Math.atan2(Math.sin(q - s.yaw), Math.cos(q - s.yaw)) * Math.min(1, dt * 9);
      s.foco = [ax + ux * Math.min(L, s.s), az + uz * Math.min(L, s.s)]; ev.push({ type: 'chama', s0, s1: s.s });
      if (s.s >= L) { s.modo = 'volta'; s.t = 0; s.linha = null; s.foco = null; s.ang = Math.atan2(s.x - centro.x, s.z - centro.z); ev.push({ type: 'fim' }); }
    }
    return ev;
  }
  return { s, step };
}

/** As famílias: casa 'presa' → 'aberta' (seguindo o herói) → 'salva'. Uma família por vez. */
export function criaResgate(casas, abrigo, salvas = []) {
  const st = casas.map((c, i) => ({ ...c, i, estado: salvas[i] ? 'salva' : 'presa' })); let abrindo = -1, t = 0, tropecos = 0;
  const seguindo = () => st.find(c => c.estado === 'aberta') || null;
  return {
    casas: st, seguindo, get salvas() { return st.filter(c => c.estado === 'salva').length; }, get pronto() { return st.every(c => c.estado === 'salva'); }, get tropecos() { return tropecos; }, get abrindo() { return abrindo; },
    perto(x, z) { if (seguindo()) return -1; const c = st.find(k => k.estado === 'presa' && dist(k.x, k.z, x, z) < RESGATE.alcance); return c ? c.i : -1; },
    abre(i) { if (abrindo >= 0 || seguindo() || !st[i] || st[i].estado !== 'presa') return false; abrindo = i; t = 0; return true; },
    /** O fogo pegou o herói: quem ele levava corre de volta para casa. Devolve a casa, ou null. */
    pegou() { tropecos++; abrindo = -1; const c = seguindo(); if (c) c.estado = 'presa'; return c; },
    tick(dt, h) {
      if (abrindo >= 0) { const c = st[abrindo]; if (dist(c.x, c.z, h.x, h.z) > RESGATE.alcance + 1) { abrindo = -1; return null; } t += dt; if (t < RESGATE.abrir) return null; abrindo = -1; c.estado = 'aberta'; return { type: 'saiu', casa: c }; }
      const c = seguindo(); if (c && dist(abrigo.x, abrigo.z, h.x, h.z) < RESGATE.chegou) { c.estado = 'salva'; return { type: 'salvou', casa: c }; }
      return null;
    },
    /** Para onde ir agora: a ferraria se leva alguém, senão a casa presa mais perto. */
    alvo(h) { if (seguindo()) return abrigo; return st.filter(c => c.estado === 'presa').sort((a, b) => dist(a.x, a.z, h.x, h.z) - dist(b.x, b.z, h.x, h.z))[0] || abrigo; },
    salva() { return st.map(c => c.estado === 'salva' ? 1 : 0); }
  };
}
/** Perfeito = o fogo não pegou o herói nenhuma vez: metade a mais. */
export function premioResgate(tropecos) { return { moedas: Math.round(PREMIO7.resgate * (tropecos ? 1 : 1.5)), perfeito: !tropecos }; }

/* ---------- Os guinchos do prado ---------- */
export const GUINCHO = Object.freeze({ raio: 17, alcance: 3.4, puxa: 19, altMax: 10, derruba: 6.5, recarga: 26, donos: ['vero', 'zaira', 'socorro'] });
export function criaGuinchos(centro) {
  const G = GUINCHO, l = G.donos.map((dono, i) => { const a = Math.PI + (i - 1) * 2.05; return { i, dono, x: centro.x + Math.sin(a) * G.raio, z: centro.z + Math.cos(a) * G.raio, yaw: a + Math.PI, espera: 0, usos: 0 }; });
  return {
    lista: l,
    tick(dt) { const volta = []; for (const g of l) if (g.espera > 0) { g.espera = Math.max(0, g.espera - dt); if (!g.espera) volta.push(g); } return volta; },
    perto(x, z) { return l.find(g => dist(g.x, g.z, x, z) < G.alcance) || null; },
    /** '' = dá para puxar; senão, por que não. d = {x, z, alt, dead, act} */
    motivo(g, d) {
      if (g.espera > 0) return 'enrolando'; if (!d || d.dead || /^(downed|death|intro|core)/.test(d.act)) return 'agora-nao';
      return dist(g.x, g.z, d.x, d.z) > G.puxa ? 'longe' : d.alt > G.altMax ? 'alto' : '';
    },
    puxa(g, d) { if (this.motivo(g, d)) return false; g.espera = G.recarga; g.usos++; return true; }
  };
}
/** Pontos da corrente, do guincho ao peito do dragão, com a barriga que o peso faz. */
export function pontosCorrente(a, b, n, folga = 1) {
  const out = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * folga; out.push({ x: a.x + (b.x - a.x) * k, y, z: a.z + (b.z - a.z) * k }); } return out;
}
