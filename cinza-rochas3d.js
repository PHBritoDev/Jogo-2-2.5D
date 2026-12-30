/**
 * Mod 542 — pedra e crosta das terras de cinza.
 * Antes: o afloramento do vulcão era um icosaedro de 80 faces, quase preto, esticado até 18 m (de perto, um triângulo preto
 * furando a encosta); a crosta de Cinzária era riscada com traços retos; os restos de parede eram caixas.
 * Agora: rocha com degraus de camada, fendas e cinza assentada em cima; crosta em placas (Voronoi: a rachadura é a divisa
 * entre as duas células mais próximas, e só parte delas ainda está quente); parede quebrada com topo irregular e fiadas.
 */
const TAU = Math.PI * 2, fr = v => v - Math.floor(v), h2 = (a, b, s) => fr(Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453);
const h3 = (a, b, c) => fr(Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453), sv = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const passo = (a, b, v) => sv(Math.min(1, Math.max(0, (v - a) / (b - a))));
function ruido(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sv(x - i), v = sv(y - j), w = sv(z - k), l = (c) => mix(mix(h3(i, j, c), h3(i + 1, j, c), u), mix(h3(i, j + 1, c), h3(i + 1, j + 1, c), u), v); return mix(l(k), l(k + 1), w); }

/** Forma da rocha na direção (x, y, z) unitária: quanto ela sai do centro. */
export function raioDaRocha(x, y, z) {
  const grande = ruido(x * 1.3 + 7, y * 1.3 + 3, z * 1.3 + 5), medio = ruido(x * 3.1 + 11, y * 3.1, z * 3.1 + 2);
  const camada = fr(y * 3.2 + grande * 1.4), degrau = passo(.0, .22, camada) * (1 - passo(.8, 1, camada)); // o estrato duro sobra, o mole recua
  const fenda = Math.abs(ruido(x * 2.3 + 20, y * .7, z * 2.3 + 9) - .5) * 2; // fendas de pé
  return .62 + .5 * grande + .16 * medio + .045 * degrau - .1 * (1 - passo(.0, .2, fenda));
}
export function afloramentoGeo(T, detalhe = 7) {
  const g = new T.IcosahedronGeometry(1, detalhe), p = g.attributes.position, n = p.count, N = new Float32Array(n * 3), C = new Float32Array(n * 3), e = .035;
  const ponto = (x, y, z) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const r = raioDaRocha(x, y, z); return [x * r, y * r * .82, z * r]; };
  for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); // normal pela forma: sem faceta de triângulo
    let tx = -z, ty = 0, tz = x; const lt = Math.hypot(tx, tz); if (lt < .02) { tx = 1; tz = 0; } else { tx /= lt; tz /= lt; }
    const bx = y * tz - z * ty, by = z * tx - x * tz, bz = x * ty - y * tx, o = ponto(x, y, z), a = ponto(x + tx * e, y + ty * e, z + tz * e), b = ponto(x + bx * e, y + by * e, z + bz * e);
    const ax = a[0] - o[0], ay = a[1] - o[1], az = a[2] - o[2], cx = b[0] - o[0], cy = b[1] - o[1], cz = b[2] - o[2]; let nx = ay * cz - az * cy, ny = az * cx - ax * cz, nz = ax * cy - ay * cx; const l = (nx * x + ny * y + nz * z < 0 ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
    N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz; p.setXYZ(i, o[0], o[1], o[2]);
    const r = raioDaRocha(x, y, z), faixa = .8 + .2 * Math.sin(y * 19 + ruido(x * 2, y * 2, z * 2) * 5), funda = passo(.62, .95, r), cinza = passo(.55, .85, ny) * passo(.3, .6, ruido(x * 4, y * 4, z * 4)); // cinza só em cima
    const v = (.5 + .5 * funda) * faixa; C[i * 3] = mix(.17 * v, .19, cinza * .75); C[i * 3 + 1] = mix(.145 * v, .165, cinza * .75); C[i * 3 + 2] = mix(.125 * v, .145, cinza * .75); }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}

/** Placas da crosta em (u, v) de 0 a 1, repetindo sem emenda: { d: distância até a rachadura, id: sorteio da placa, calor } */
export function placaDaCrosta(u, v, n = 7) {
  const wu = u * n + .22 * Math.sin(v * TAU * 3) + .1 * Math.sin(u * TAU * 7 + v * TAU * 5), wv = v * n + .22 * Math.sin(u * TAU * 2 + 1), ci = Math.floor(wu), cj = Math.floor(wv); let d1 = 9, d2 = 9, id = 0, id2 = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = ((ci + i) % n + n) % n, b = ((cj + j) % n + n) % n, x = ci + i + .12 + .76 * h2(a, b, 1) - wu, y = cj + j + .12 + .76 * h2(a, b, 2) - wv, d = Math.hypot(x, y), q = h2(a, b, 3); if (d < d1) { d2 = d1; id2 = id; d1 = d; id = q; } else if (d < d2) { d2 = d; id2 = q; } }
  return { d: d2 - d1, id, calor: passo(.5, .78, (id + id2) / 2 + .16 * Math.sin(u * TAU + 2) * Math.cos(v * TAU)) }; // só parte das divisas segue quente
}
export function crostaTexturas(T, lado = 384, repete = 4) {
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = lado; return c; }, a = cv(), b = cv(), ga = a.getContext('2d'), gb = b.getContext('2d'), A = ga.createImageData(lado, lado), B = gb.createImageData(lado, lado);
  for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) { const k = (j * lado + i) * 4, P = placaDaCrosta(i / lado, j / lado), grao = h2(i, j, 5), borda = passo(.02, .16, P.d), larg = .035 + .05 * P.calor;
    const luz = (58 + 34 * P.id + 16 * grao) * (.35 + .65 * borda) + 14 * (borda - passo(.16, .34, P.d)); A.data[k] = luz * 1.04; A.data[k + 1] = luz * .96; A.data[k + 2] = luz * .9; A.data[k + 3] = 255;
    const miolo = P.calor * (1 - passo(0, larg, P.d)), halo = P.calor * .22 * (1 - passo(0, .26, P.d)); B.data[k] = 255 * Math.min(1, miolo + halo); B.data[k + 1] = 255 * Math.min(1, miolo * miolo * .55 + halo * .22); B.data[k + 2] = 255 * miolo ** 4 * .14; B.data[k + 3] = 255; }
  ga.putImageData(A, 0, 0); gb.putImageData(B, 0, 0);
  return [a, b].map(c => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repete, repete); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; });
}

/** Resto de parede: base larga de entulho, topo quebrado em fiadas. Largura w, altura h, em volta da origem (base em −h/2). */
export function tocoDeParede(T, w, h, semente = 1) {
  const nx = Math.max(6, Math.round(w * 4)), ny = 5, g = new T.BoxGeometry(w, h, .42, nx, ny, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = y / h + .5, c = Math.floor((x / w + .5) * nx * .5), corte = .42 + .58 * h2(c, semente, 7), ponta = 1 - .55 * passo(.7, 1, Math.abs(x / w) * 2), alto = Math.min(t, corte * ponta), l = h2(Math.round(x * 40), Math.round(y * 40) + Math.round(z * 40) * 13, semente) - .5;
    p.setXYZ(i, x + l * .07, (alto - .5) * h + l * .05 * t, z * (1 + .9 * (1 - passo(0, .3, t))) + l * .09); }
  g.computeVertexNormals(); return g;
}
