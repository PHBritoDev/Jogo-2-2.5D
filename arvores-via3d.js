/**
 * Mod 533 — as árvores da Via (Ato V): pinheiro-manso, cipreste e oliveira. Antes eram bolas e cones lisos.
 * Folhagem de jogo de anime: placas com desenho de folha recortado e a luz tirada de uma bola invisível em volta de cada tufo,
 * por isso a copa fica macia e com volume em vez de um monte de papel. O vento mexe só a ponta dos ramos.
 * Um material para as três; o desenho de cada folha fica num canto da mesma imagem.
 */
const TAU = Math.PI * 2;
function sorteio(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const TIPOS = Object.freeze({ umbrella: 0, cypress: 1, olive: 2, moita: 2, pinheiro: 3, acacia: 4, palmeira: 5, palmeiraSeca: 5 }), CANTOS = 6;

/** Junta tronco (tubos) e placas de folha. aF: x = é folha, y = quanto o vento mexe, z = sorteio do tufo. */
function criaMalha() {
  const P = [], N = [], U = [], C = [], F = [], I = [];
  const v = (p, n, u, c, f) => { P.push(...p); N.push(...n); U.push(...u); C.push(...c); F.push(...f); return P.length / 3 - 1; };
  return {
    tubo(pts, raios, lados, cor) { // tronco e galho: anéis ao longo dos pontos, com a casca marcada na cor
      const base = P.length / 3; pts.forEach((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1; d.forEach((q, i) => { d[i] = q / L; });
        const s = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], l = Math.hypot(...e); e.forEach((q, i) => { e[i] = q / l; }); const g = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
        for (let j = 0; j <= lados; j++) { const t = j / lados * TAU, c = Math.cos(t), z = Math.sin(t), n = [e[0] * c + g[0] * z, e[1] * c + g[1] * z, e[2] * c + g[2] * z], r = raios[k] * (1 + .12 * Math.sin(t * 3 + k * 1.7)), q = .78 + .3 * Math.abs(Math.sin(j * 2.1 + k)); v([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, [j, p[1]], cor.map(x => x * q), [0, 0, 0]); } });
      for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < lados; j++) { const a = base + k * (lados + 1) + j, b = a + lados + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    },
    /** Uma placa em `p`, olhando para `d`, com a luz de uma bola de centro `c`. `luz` 0 (miolo e baixo) a 1 (alto). */
    placa(p, d, larg, alt, giro, canto, c, cor, vento, semente) {
      const L = Math.hypot(...d) || 1, w = d.map(q => q / L), s = Math.abs(w[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let e = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]]; const l = Math.hypot(...e); e = e.map(q => q / l); const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]], co = Math.cos(giro), si = Math.sin(giro), ids = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = (a * co - b * si) * larg / 2, y = (a * si + b * co) * alt / 2, q = [0, 1, 2].map(i => p[i] + e[i] * x + g[i] * y), n = [0, 1, 2].map(i => q[i] - c[i]), m = Math.hypot(...n) || 1; ids.push(v(q, n.map(t => t / m), [(canto + .5 + a * .485) / CANTOS, .5 + b * .49], cor, [1, vento, semente])); }
      I.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    },
    /** Um ramo inteiro deitado: sai de `a`, termina em `b`, com a nervura da folha ao longo dele e as abas caídas. */
    ramo(a, b, larg, canto, c, cor, vento, semente, aba = .3, de = 0, ate = 1) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[2]) || 1, e = [-d[2] / h, 0, d[0] / h], ids = [];
      for (const [t, l] of [[0, -1], [0, 0], [0, 1], [.55, -1], [.55, 0], [.55, 1], [1, -1], [1, 0], [1, 1]]) { const w = l * larg / 2, sobe = .1 * h * Math.sin(t * Math.PI), q = [a[0] + d[0] * t + e[0] * w, a[1] + d[1] * t + sobe - Math.abs(w) * aba, a[2] + d[2] * t + e[2] * w], n = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], m = Math.hypot(...n) || 1, k = .55 + .5 * t; ids.push(v(q, n.map(x => x / m), [(canto + .5 + l * .485) / CANTOS, (.01 + (de + (ate - de) * t) * .98)], cor.map(x => x * k), [1, vento * t, semente])); }
      for (const [p, q] of [[0, 1], [1, 2], [3, 4], [4, 5]]) I.push(ids[p], ids[q], ids[p + 3], ids[p + 3], ids[q], ids[q + 3]);
    },
    fecha(T) { const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', C, 3); f('aF', F, 3); g.setIndex(I); return g; }
  };
}
const mistura = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);

/** `leve`: menos placas, um pouco maiores. */
export function geoArvore(T, tipo, leve = false) {
  const R = sorteio(tipo.length * 977 + 5), M = criaMalha(), k = leve ? .55 : 1, gordo = leve ? 1.28 : 1;
  /** Tufo achatado: placas na casca de um elipsoide, mais escuras embaixo. */
  const tufo = (c, r, n, tam, canto, baixo, alto, vento) => { n = Math.round(n * k); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + R(), q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], f = .72 + .3 * R(), p = [c[0] + d[0] * r[0] * f, c[1] + d[1] * r[1] * f, c[2] + d[2] * r[2] * f];
    const luz = Math.max(0, Math.min(1, .5 + .5 * y + .25 * (f - .85))); M.placa(p, [d[0] + (R() - .5) * .7, d[1] * .7 + .25 + (R() - .5) * .5, d[2] + (R() - .5) * .7], tam * gordo * (.85 + R() * .4), tam * gordo * (.85 + R() * .4), R() * TAU, canto, [c[0], c[1] - r[1] * .6, c[2]], mistura(baixo, alto, luz).map(q => q * (.9 + R() * .2)), vento * (.6 + .4 * R()), i % 5 / 5); } };
  if (tipo === 'umbrella') { // pinheiro-manso: tronco limpo, galhos subindo de 30° a 60° e o guarda-sol largo e raso
    const casca = [.42, .27, .18], topo = [.35, 4.7, .1]; M.tubo([[0, -.4, 0], [.04, .5, 0], [.16, 2.2, .06], [.3, 3.8, .1], topo], [.44, .31, .26, .22, .17], leve ? 5 : 8, casca);
    const n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + .3 * R(), L = i % 2 ? 2.5 : 1.9, h = 5.75 + .3 * R(), p = [topo[0] + Math.cos(a) * L, h, topo[2] + Math.sin(a) * L], m = [topo[0] + Math.cos(a) * L * .45, 5.15, topo[2] + Math.sin(a) * L * .45];
      M.tubo([[.3 + Math.cos(a) * .05, 4.1 + .5 * R(), .1], m, p], [.11, .07, .03], leve ? 3 : 5, casca); tufo([p[0], p[1] + .3, p[2]], [1.35, .55, 1.35], 26, 1.02, 0, [.05, .10, .05], [.25, .38, .13], .5); }
    tufo([topo[0], 6.35, topo[2]], [1.7, .62, 1.7], 34, 1.08, 0, [.05, .10, .05], [.29, .43, .15], .4);
  } else if (tipo === 'cypress') { // cipreste: coluna estreita, ramos colados que sobem
    M.tubo([[0, -.3, 0], [0, .5, 0], [.02, 1.6, 0], [0, 6.8, 0]], [.24, .17, .13, .02], leve ? 4 : 7, [.30, .22, .16]);
    const n = Math.round(150 * k); for (let i = 0; i < n; i++) { const t = (i + R()) / n, y = .55 + t * 7.1, r = .8 * Math.pow(Math.sin(Math.min(1, t * 1.02 + .1) * Math.PI * .5 + .12 * (1 - t)), .8) * Math.pow(1 - t, .62) + .1, a = i * 2.39996, d = [Math.cos(a), .15, Math.sin(a)], f = .8 + .28 * R();
      M.placa([d[0] * r * f, y, d[2] * r * f], [d[0] + (R() - .5) * .5, .3, d[2] + (R() - .5) * .5], .62 * gordo * (1 - .35 * t), 1.15 * gordo * (1 - .3 * t), (R() - .5) * .35, 1, [0, y - .5, 0], mistura([.035, .075, .045], [.13, .22, .10], Math.min(1, .25 + .6 * t + .3 * R())), .1 + .5 * t, i % 5 / 5); }
  } else if (tipo === 'pinheiro') { // abeto da serra: andares de ramos caídos, mais claros na ponta; por dentro, um miolo escuro
    M.tubo([[0, -.5, 0], [0, .4, 0], [.03, 2.6, 0], [0, 7.2, 0]], [.34, .22, .17, .02], leve ? 4 : 7, [.30, .21, .15]);
    const andares = leve ? 8 : 12; for (let j = 0; j < andares; j++) { const t = j / (andares - 1), y = 1.25 + 5.7 * Math.pow(t, .92), L = 2.05 * Math.pow(1 - t, .8) + .32, n = Math.max(3, Math.round((leve ? 5 : 8) * (1 - .55 * t))), giro = j * 1.37;
      for (let i = 0; i < n; i++) { const a = giro + i / n * TAU + (R() - .5) * .3, q = .88 + .24 * R(), c = Math.cos(a), s = Math.sin(a), cai = .42 - .2 * t, tom = mistura([.045, .095, .06], [.17, .29, .14], Math.min(1, .2 + .5 * t + .35 * R())); M.ramo([c * .06, y, s * .06], [c * L * q, y - L * cai * q, s * L * q], L * 1.12 + .2, 3, [0, y - 1.1, 0], tom, .1 + .35 * t, i % 5 / 5); } }
    for (const a of [.4, 1.97]) M.placa([0, 7.0, 0], [Math.cos(a), .05, Math.sin(a)], .62, 1.25, -Math.PI / 4 * 0, 1, [0, 6, 0], [.16, .27, .13], .4, .2);
  } else if (tipo === 'acacia') { // acácia-guarda-chuva: tronco torto que abre em galhos altos e uma copa larga, rasa e rala
    const casca = [.27, .21, .16]; M.tubo([[0, -.5, 0], [.05, .5, .02], [.22, 1.7, .08], [.1, 2.9, .02]], [.78, .5, .4, .36], leve ? 6 : 10, casca);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3 * R(), L = 3.4 + .8 * (i % 2) + .4 * R(), h = 5.7 + .35 * (i % 3), c = Math.cos(a), s = Math.sin(a), p = [.1 + c * L, h, s * L], m = [.1 + c * L * .42, 4.35 + .3 * R(), s * L * .42]; M.tubo([[.1 + c * .1, 2.6, s * .1], [.1 + c * L * .16, 3.5, s * L * .16], m, p], [.24, .19, .14, .05], leve ? 4 : 6, casca);
      for (const w of [-.55, .5]) { const q = [.1 + Math.cos(a + w) * L * .92, h + .25 * R(), Math.sin(a + w) * L * .92]; M.tubo([m, q], [.09, .03], 4, casca); tufo([q[0], q[1] + .18, q[2]], [1.35, .3, 1.35], 24, 1.12, 4, [.09, .12, .05], [.38, .42, .17], .35); }
      tufo([p[0], p[1] + .25, p[2]], [1.6, .34, 1.6], 30, 1.15, 4, [.09, .12, .05], [.42, .46, .18], .35); }
    tufo([.1, 6.35, 0], [2.3, .4, 2.3], 46, 1.2, 4, [.09, .12, .05], [.44, .47, .19], .3);
  } else if (tipo === 'palmeira' || tipo === 'palmeiraSeca') { // tamareira: estipe com as marcas das folhas velhas; na seca, só saia de folha morta
    const seca = tipo === 'palmeiraSeca', casca = [.40, .30, .20], pts = [], rs = []; for (let k = 0; k <= 9; k++) { const q = k / 9; pts.push([.55 * q * q, -.4 + 6.4 * q, .08 * Math.sin(q * 4)]); rs.push(.3 - .1 * q + (k % 2 ? .035 : 0)); } M.tubo(pts, rs, leve ? 5 : 8, casca);
    const topo = [.55, 6, .03], n = seca ? 9 : leve ? 11 : 16; for (let i = 0; i < n; i++) { const a = i * 2.39996, c = Math.cos(a), s = Math.sin(a), alto = seca ? -.25 : 1.15 - 1.5 * (i / n), L = seca ? 1.9 : 2.9; const m = [topo[0] + c * L * .55, topo[1] + alto * .85 + .15, topo[2] + s * L * .55], p = [topo[0] + c * L * (seca ? .62 : 1), topo[1] + alto - (seca ? 2.1 : .85), topo[2] + s * L * (seca ? .62 : 1)], tom = seca ? mistura([.26, .19, .10], [.55, .43, .24], R()) : mistura([.10, .16, .05], [.36, .44, .15], Math.min(1, .35 + .45 * (alto + .4) + .2 * R())); M.ramo(topo, m, .75, 5, [topo[0], topo[1] - 1.2, topo[2]], tom, .25, i % 5 / 5, .55, 0, .5); M.ramo(m, p, .75, 5, [topo[0], topo[1] - 1.2, topo[2]], tom, .5, i % 5 / 5, .55, .5, 1); }
    if (seca) for (let i = 0; i < 5; i++) { const a = i * 1.26; M.placa([topo[0] + Math.cos(a) * .25, 5.3, topo[2] + Math.sin(a) * .25], [Math.cos(a), .1, Math.sin(a)], .6, 1.7, Math.PI, 5, [topo[0], 5, topo[2]], [.42, .32, .18], .15, .3); }
  } else if (tipo === 'moita') { // alecrim e giesta secos na beira da estrada
    tufo([0, .3, 0], [.62, .36, .55], 26, .5, 2, [.13, .13, .07], [.40, .42, .22], .9); tufo([.45, .2, .3], [.4, .26, .4], 12, .42, 2, [.13, .12, .07], [.46, .43, .2], .9);
  } else { // oliveira: tronco grosso e torcido que abre em três, copa prateada em nuvens
    const casca = [.38, .34, .29]; M.tubo([[0, -.3, 0], [.1, .35, .03], [-.05, .8, .1], [.06, 1.15, .02]], [.46, .33, .27, .24], leve ? 5 : 8, casca);
    for (const [i, a] of [[0, .3], [1, 2.3], [2, 4.4]]) { const L = 1.05 + .2 * i, p = [Math.cos(a) * L, 2.25 + .2 * (i % 2), Math.sin(a) * L]; M.tubo([[.05, 1, .03], [Math.cos(a) * .5, 1.6, Math.sin(a) * .5 + .08], p], [.18, .11, .05], leve ? 4 : 6, casca); tufo([p[0], p[1] + .28, p[2]], [.98, .7, .98], 34, .78, 2, [.12, .15, .09], [.34, .41, .25], .7); }
    tufo([.1, 3.0, 0], [1.0, .68, 1.0], 34, .78, 2, [.13, .16, .10], [.39, .46, .29], .7);
  }
  return M.fecha(T);
}

/** Desenho das folhas: três cantos lado a lado (agulhas em leque, escamas de cipreste, ramo de oliveira). */
export function desenhaFolhas(x, S) {
  const R = sorteio(533); x.clearRect(0, 0, S * CANTOS, S); x.lineCap = 'round';
  const tom = () => { const q = 175 + Math.floor(R() * 80); return `rgb(${q},${q},${q})`; };
  for (let i = 0; i < 26; i++) { const a = R() * TAU, r = S * .22 * Math.sqrt(R()), cx = S / 2 + Math.cos(a) * r, cy = S / 2 + Math.sin(a) * r; for (let j = 0; j < 26; j++) { const b = j / 26 * TAU + R() * .2, L = S * (.13 + .11 * R()); x.strokeStyle = tom(); x.lineWidth = S * .013; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(b) * L, cy + Math.sin(b) * L); x.stroke(); } }
  for (let i = 0; i < 90; i++) { const t = i / 90, w = S * .3 * Math.sin(Math.PI * Math.min(1, .12 + t * .86)), y = S * (.95 - t * .82), o = S * 1.5 + (R() - .5) * 2 * w; x.strokeStyle = tom(); for (let j = 0; j < 5; j++) { x.lineWidth = S * (.034 - j * .005); x.beginPath(); x.moveTo(o, y); x.lineTo(o + (R() - .5) * S * .12, y - S * (.05 + .05 * R())); x.stroke(); } }
  for (let g = 0; g < 9; g++) { const a = g / 9 * TAU + R() * .4, L = S * (.3 + .1 * R()), cx = S * 2.5, cy = S / 2; x.strokeStyle = 'rgb(120,120,120)'; x.lineWidth = S * .012; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke();
    for (let j = 1; j <= 7; j++) for (const s of [-1, 1]) { const q = j / 7, px = cx + Math.cos(a) * L * q, py = cy + Math.sin(a) * L * q; x.save(); x.translate(px, py); x.rotate(a + s * (.75 - .25 * q)); x.fillStyle = tom(); x.beginPath(); x.ellipse(S * .055, 0, S * .062, S * .019, 0, 0, TAU); x.fill(); x.restore(); } }
  /* ramo de abeto (a base fica em v = 0): nervura e raminhos cheios de agulhas, apontando para a ponta */
  { const o = S * 3.5, f = q => S * (.02 + .96 * q); x.strokeStyle = 'rgb(120,105,90)'; x.lineWidth = S * .022; x.beginPath(); x.moveTo(o, f(0)); x.lineTo(o, f(.95)); x.stroke();
    for (let j = 0; j < 15; j++) for (const s of [-1, 1]) { const q = .03 + j / 15 * .9, L = S * .47 * Math.pow(Math.sin(Math.PI * Math.min(1, .2 + q * .76)), .7) * (.82 + .2 * R()), a = s * (1.02 - .35 * q), cx = Math.sin(a), cy = Math.cos(a); for (let k = 0; k < 15; k++) { const u = k / 14, px = o + cx * L * u, py = f(q) + cy * L * u * .62, ag = S * (.062 - .026 * u); for (const w of [-1, 1]) { x.strokeStyle = tom(); x.lineWidth = S * .011; const b = Math.atan2(cy * .62, cx) + w * .72; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * ag, Math.min(S * .995, py + Math.sin(b) * ag)); x.stroke(); } } } }
  /* acácia: raminhos de folhinha miúda, espalhados num tufo ralo */
  for (let g = 0; g < 34; g++) { const a0 = R() * TAU, r = S * .33 * Math.sqrt(R()), cx = S * 4.5 + Math.cos(a0) * r, cy = S / 2 + Math.sin(a0) * r, a = R() * TAU, L = S * .13; for (let j = 0; j < 8; j++) for (const s of [-1, 1]) { const q = j / 8; x.save(); x.translate(cx + Math.cos(a) * L * q, cy + Math.sin(a) * L * q); x.rotate(a + s * 1.15); x.fillStyle = tom(); x.beginPath(); x.ellipse(S * .02, 0, S * .024, S * .0085, 0, 0, TAU); x.fill(); x.restore(); } }
  /* folha de palmeira: nervura e tiras compridas */
  { const o = S * 5.5, f = q => S * (.01 + .97 * q); x.strokeStyle = 'rgb(205,200,190)'; x.lineWidth = S * .024; x.beginPath(); x.moveTo(o, f(0)); x.lineTo(o, f(1)); x.stroke(); for (let j = 0; j < 34; j++) for (const s of [-1, 1]) { const q = .08 + j / 34 * .9, L = S * .47 * Math.pow(Math.sin(Math.PI * (.14 + q * .8)), .6) * (.85 + .2 * R()); x.strokeStyle = tom(); x.lineWidth = S * .017; x.beginPath(); x.moveTo(o, f(q)); x.quadraticCurveTo(o + s * L * .6, f(q) + S * .03, o + s * L, Math.min(S * .995, f(q) + S * (.10 + .05 * R()))); x.stroke(); } }
}
/** Material das três árvores. `time`: { value } em segundos (o vento). */
export function materialArvore(T, time) {
  const S = 256, c = document.createElement('canvas'); c.width = S * CANTOS; c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); desenhaFolhas(x, S);
  // a cor em volta do recorte recebe cinza claro: sem isso a borda da folha escurece de longe
  const im = x.getImageData(0, 0, S * CANTOS, S), q = im.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3] < 40) q[i] = q[i + 1] = q[i + 2] = 205; const map = new T.DataTexture(new Uint8Array(q.buffer), S * CANTOS, S); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide, map, alphaTest: .4 }); m.name = 'arvores-da-via';
  const vento = `#include <begin_vertex>
#ifdef USE_INSTANCING
float fA=instanceMatrix[3].x*.31+instanceMatrix[3].z*.27;
#else
float fA=0.;
#endif
vF=aF.x;transformed.xz+=aF.y*(.045*sin(uT*1.3+fA+position.y*.6)+.025*sin(uT*3.1+aF.z*21.+fA))*vec2(1.,.6)*position.y*.4;transformed.y+=aF.y*.03*sin(uT*2.3+aF.z*31.);`;
  m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'attribute vec3 aF;uniform float uT;varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', vento);
    s.fragmentShader = 'varying float vF;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vF>.5){vec4 fo=texture2D(map,vMapUv);float px=fwidth(vMapUv.y)*256.;diffuseColor.a=fo.a*(1.+clamp(px-1.,0.,4.)*.35);diffuseColor.rgb*=.55+.6*fo.r;}')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>', '#if NUM_DIR_LIGHTS>0\nif(vF>.5){float tr=pow(clamp(dot(normalize(vViewPosition),-directionalLights[0].direction)*.5+.5,0.,1.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.1,1.2,.45)*tr*.32;}\n#endif\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'arvore-via533'; return m;
}
/** Espalha as árvores em pedaços do mapa: o pedaço que a câmera não vê não é desenhado. */
export function plantaArvores(T, raiz, listas, { altura, giro, cor, time, leve = false, lado = 220, nome = 'via-' }) {
  const m = materialArvore(T, time), sombra = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.map, alphaTest: .4, side: T.DoubleSide }), d = new T.Object3D(), c = new T.Color(), feitas = [];
  sombra.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 aF;varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF.x;'); s.fragmentShader = 'varying float vF;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vF>.5)diffuseColor.a=texture2D(map,vMapUv).a;'); };
  for (const [tipo, L] of Object.entries(listas)) { const g = geoArvore(T, tipo, leve), partes = new Map(); for (const t of L) { const k = Math.floor(t.x / lado) + ',' + Math.floor(t.z / lado); if (!partes.has(k)) partes.set(k, []); partes.get(k).push(t); }
    for (const P of partes.values()) { const im = new T.InstancedMesh(g, m, P.length); im.customDepthMaterial = sombra; P.forEach((t, i) => { d.position.set(t.x, altura(t.x, t.z) - .1, t.z); d.rotation.set(0, giro(t), 0); d.scale.set(t.s, t.s * (.92 + .16 * (giro(t) % 1)), t.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, cor(t, c)); }); im.castShadow = !leve; im.receiveShadow = true; im.name = nome + tipo; im.computeBoundingSphere(); raiz.add(im); feitas.push(im); } }
  return feitas;
}
