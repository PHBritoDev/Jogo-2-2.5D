/**
 * Mod 453 (G21) — a tela do mapa.
 * Referência: os mapas de Genshin Impact e de Zelda. O que veio de lá: arrastar e dar zoom, uma lista de regiões, nomes que
 * só aparecem quando cabem (o zoom decide o que é importante), tocar num abrigo abre a ficha dele com o botão de viajar, e o
 * terreno inexplorado é uma folha em branco do mesmo mapa, não um buraco preto.
 * As regras (regiões, câmera, nomes sem sobreposição) são puras e testadas; o resto é desenho em canvas 2D.
 */
import { MAP_BOUNDS, FOG_CELLS, PEDRAS_DA_NARA } from './map3d.js';

/** Regiões na ordem da história. `cor` pinta o chão do mapa; `caixa` = [x0, z0, x1, z1] é o enquadramento da região. */
export const REGIOES = Object.freeze([
  { id: 'eldoria', ato: 'I', nome: 'Eldória', cor: [104, 132, 74], caixa: [-120, -270, 180, 60] },
  { id: 'vale', ato: 'II', nome: 'Vale e Cinzária', cor: [142, 122, 88], caixa: [-1660, -330, -180, 130] },
  { id: 'primavera', ato: 'III', nome: 'Estrada da Primavera', cor: [158, 118, 134], caixa: [-1840, -1760, -520, -780] },
  { id: 'inverno', ato: 'III', nome: 'Invernália', cor: [176, 194, 212], caixa: [-120, -2060, 1060, -190] },
  { id: 'cartas', ato: 'IV', nome: 'Estrada das Cartas', cor: [120, 128, 96], caixa: [-960, 64, 420, 960] },
  { id: 'via', ato: 'V', nome: 'Estrada do Coliseu', cor: [160, 138, 92], caixa: [-860, 925, 590, 1090] },
  { id: 'rio', ato: 'VI', nome: 'Rio Vendido', cor: [184, 158, 112], caixa: [620, 560, 1060, 1030] },
  { id: 'deserto', ato: 'VI', nome: 'Deserto do Guardador', cor: [208, 176, 118], caixa: [1060, 330, 3140, 900] }
]);

const distCaixa = (b, x, z) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]));
/** Região de um ponto: a que o contém (a menor, quando duas se cruzam) ou a mais perto. */
export function regiaoDe(x, z) {
  let melhor = REGIOES[0], nota = Infinity;
  for (const r of REGIOES) {
    const d = distCaixa(r.caixa, x, z), area = (r.caixa[2] - r.caixa[0]) * (r.caixa[3] - r.caixa[1]), n = d > 0 ? 1e7 + d : area;
    if (n < nota) { nota = n; melhor = r; }
  }
  return melhor;
}
/** Cor do chão num ponto: mistura suave das regiões vizinhas, sem linha de divisa. */
export function tintaDe(x, z) {
  let r = 0, g = 0, b = 0, soma = 0;
  for (const q of REGIOES) {
    const d = distCaixa(q.caixa, x, z) + 12, w = 1 / (d * d);
    r += q.cor[0] * w; g += q.cor[1] * w; b += q.cor[2] * w; soma += w;
  }
  return [r / soma, g / soma, b / soma];
}

export const ZOOM = Object.freeze({ min: .13, max: 5 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Câmera que enquadra uma caixa do mundo num retângulo de tela, com folga. */
export function enquadra(caixa, w, h, folga = .86) {
  const ppm = clamp(Math.min(w / (caixa[2] - caixa[0]), h / (caixa[3] - caixa[1])) * folga, ZOOM.min, ZOOM.max);
  return { x: (caixa[0] + caixa[2]) / 2, z: (caixa[1] + caixa[3]) / 2, ppm };
}
export function prendeCam(c) {
  return { ppm: c.ppm, x: clamp(c.x, MAP_BOUNDS.x0, MAP_BOUNDS.x0 + MAP_BOUNDS.size), z: clamp(c.z, MAP_BOUNDS.z0, MAP_BOUNDS.z0 + MAP_BOUNDS.size) };
}
/** Zoom que mantém parado o ponto do mundo debaixo do dedo ou do cursor. */
export function zoomEm(cam, fator, sx, sy, w, h) {
  const ppm = clamp(cam.ppm * fator, ZOOM.min, ZOOM.max), wx = cam.x + (sx - w / 2) / cam.ppm, wz = cam.z + (sy - h / 2) / cam.ppm;
  return prendeCam({ x: wx - (sx - w / 2) / ppm, z: wz - (sy - h / 2) / ppm, ppm });
}
/** Escolhe quais nomes cabem. Cada item: {x, y, w, h, peso, dono}; devolve os índices aceitos, sem nenhuma sobreposição. */
export function nomesQueCabem(itens, ocupados = []) {
  const caixa = o => [o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2], caixas = ocupados.map(o => [...caixa(o), o.dono]), aceitos = [];
  const ordem = itens.map((_, i) => i).sort((a, b) => itens[b].peso - itens[a].peso || a - b);
  for (const i of ordem) {
    const o = itens[i], c = caixa(o);
    if (caixas.some(q => (q[4] === undefined || q[4] !== o.dono) && c[0] < q[2] && c[2] > q[0] && c[1] < q[3] && c[3] > q[1])) continue;
    caixas.push([...c, undefined]); aceitos.push(i);
  }
  return aceitos;
}
/** Importância de cada tipo de lugar: com o mapa afastado só os maiores aparecem. */
export const PESO = Object.freeze({ portal: 5, village: 5, abrigo: 4, shop: 3, danger: 2, water: 2, clearing: 2, camp: 1, secret: 1 });
export function apareceNoZoom(tipo, ppm) { const p = PESO[tipo] || 1; return ppm > .62 || (ppm > .3 ? p >= 2 : p >= 4); }

export const TIPOS = Object.freeze({ shop: 'Loja', camp: 'Parada', village: 'Povoado', clearing: 'Paisagem', danger: 'Perigo', water: 'Água', secret: 'Segredo', portal: 'Portal', abrigo: 'Abrigo' });
const ICONES = {
  village: 'M4 12 12 5l8 7M6 11v8h12v-8M10 19v-5h4v5', portal: 'M12 3c5 3 6 7 6 10s-2 7-6 8c-4-1-6-5-6-8s1-7 6-10ZM12 8c2 2 2 7 0 9-2-2-2-7 0-9Z',
  danger: 'M5 5l14 14M19 5 5 19M4 15l5 5M20 15l-5 5', water: 'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0', clearing: 'M3 19 9 8l4 7 3-4 5 8Z',
  camp: 'M12 5 4 19h16ZM12 12l-3 7h6Z', secret: 'M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z', shop: 'M5 9h14l-1.2 11H6.2ZM9 9V7a3 3 0 0 1 6 0v2',
  abrigo: 'M12 3l7 9-7 9-7-9ZM12 8l3 4-3 4-3-4Z'
};
const CORES = { portal: '#d6a8ff', danger: '#ff9b84', abrigo: '#8fe3ff', water: '#9fd0ea', secret: '#ffe08a', village: '#ffe6a3', shop: '#ffd27a', camp: '#e8d4a8', clearing: '#cfe0a6' };

/**
 * Tela do mapa. `fonte` entrega o mundo: alturaEm, aguaEm, andavel, estradas [{pontos, largura}], lugares, abrigos, estado
 * (névoa), heroi(), objetivo(), podeViajar(), viajar(abrigo).
 */
export function createMapaUI(fonte) {
  const $ = id => document.getElementById(id), canvas = $('world-map-canvas'), g = canvas.getContext('2d', { alpha: false }), estado = fonte.estado;
  let cam = { x: 0, z: 0, ppm: 1 }, W = 1, H = 1, dpr = 1, aberto = false, sel = null, pedido = 0, pulso = 0, alvoCam = null, icones = null;
  const tela = (x, z) => [(x - cam.x) * cam.ppm + W / 2, (z - cam.z) * cam.ppm + H / 2], passoNevoa = MAP_BOUNDS.size / FOG_CELLS;
  const visto = (x, z) => {
    const i = Math.floor((x - MAP_BOUNDS.x0) / passoNevoa), j = Math.floor((z - MAP_BOUNDS.z0) / passoNevoa);
    return i >= 0 && j >= 0 && i < FOG_CELLS && j < FOG_CELLS && !!estado.cells[j * FOG_CELLS + i];
  };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---- terreno: ladrilhos calculados aos poucos (10 ms por quadro; o mundo está parado atrás do mapa) e só onde o herói já andou ---- */
  const N = 48, ladrilhos = new Map();
  const temVisto = (x, z, s) => {
    const i0 = Math.max(0, Math.floor((x - MAP_BOUNDS.x0) / passoNevoa) - 1), j0 = Math.max(0, Math.floor((z - MAP_BOUNDS.z0) / passoNevoa) - 1), n = Math.ceil(s / passoNevoa) + 2;
    for (let j = j0; j < Math.min(FOG_CELLS, j0 + n); j++) for (let i = i0; i < Math.min(FOG_CELLS, i0 + n); i++) if (estado.cells[j * FOG_CELLS + i]) return true;
    return false;
  };
  function pintaLinha(t) {
    const p = t.s / N, j = t.linha, z = t.z + (j + .5) * p, passo = p > 8 ? 24 : p > 3 ? 12 : 6, altura = zz => { const L = new Float32Array(N + 1); for (let i = 0; i <= N; i++) L[i] = fonte.alturaEm(t.x + (i - .5) * p, zz); return L; };
    if (!t.ant) t.ant = altura(z - p);
    const cur = altura(z), D = t.im.data;
    for (let i = 0; i < N; i++) {
      const x = t.x + (i + .5) * p, h = cur[i + 1], dx = (h - cur[i]) / p, dz = (h - t.ant[i + 1]) / p, k = (j * N + i) * 4, agua = fonte.aguaEm(x, z);
      let c;
      if (agua > 0) { const f = clamp(agua / 2.2, 0, 1); c = [74 - 38 * f, 118 - 46 * f, 136 - 36 * f]; }
      else {
        const serra = clamp(Math.hypot(dx, dz) * .9 - .25, 0, 1) * .7, alto = clamp((h - 26) / 70, 0, 1) * .55, curva = Math.floor(h / passo);
        let luz = clamp(1 - (dx * .62 + dz * .78) * .85, .52, 1.42); // sol de noroeste, como nos mapas impressos
        if (!fonte.andavel(x, z)) luz *= .78;
        if (curva !== Math.floor(cur[i] / passo) || curva !== Math.floor(t.ant[i + 1] / passo)) luz *= .82; // curva de nível
        c = tintaDe(x, z).map((v, q) => { v += ([118, 106, 98][q] - v) * serra; return (v + ([196, 190, 184][q] - v) * alto) * luz; });
      }
      D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255;
    }
    t.ant = cur; t.linha++;
    if (t.linha === N) { t.c = mk(N, N); t.c.getContext('2d').putImageData(t.im, 0, 0); t.im = t.ant = null; t.pronto = true; }
  }
  const nivelDe = ppm => clamp(Math.ceil(Math.log2(MAP_BOUNDS.size * ppm / N / 1.6)), 2, 8);
  function pedeLadrilhos(nv) {
    const s = MAP_BOUNDS.size / 2 ** nv, lim = 2 ** nv - 1, out = [], mw = W / 2 / cam.ppm, mh = H / 2 / cam.ppm;
    const i0 = Math.max(0, Math.floor((cam.x - mw - MAP_BOUNDS.x0) / s)), i1 = Math.min(lim, Math.floor((cam.x + mw - MAP_BOUNDS.x0) / s)), j0 = Math.max(0, Math.floor((cam.z - mh - MAP_BOUNDS.z0) / s)), j1 = Math.min(lim, Math.floor((cam.z + mh - MAP_BOUNDS.z0) / s));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const id = nv + ':' + i + ':' + j; let t = ladrilhos.get(id);
      if (!t) { t = { x: MAP_BOUNDS.x0 + i * s, z: MAP_BOUNDS.z0 + j * s, s, linha: 0, im: null, pronto: false, vazio: false }; ladrilhos.set(id, t); }
      if (!t.pronto && !t.im && !t.vazio) { if (temVisto(t.x, t.z, s)) t.im = new ImageData(N, N); else t.vazio = true; }
      out.push(t);
    }
    return out;
  }
  const perto = t => Math.hypot(t.x + t.s / 2 - cam.x, t.z + t.s / 2 - cam.z);
  function trabalha(lista) {
    const fila = lista.filter(t => t.im).sort((a, b) => perto(a) - perto(b)), fim = performance.now() + 10;
    for (const t of fila) while (t.im) { pintaLinha(t); if (performance.now() > fim) return; }
  }

  /* ---- névoa: uma máscara do tamanho da grade, refeita só quando o herói vê terreno novo ---- */
  const nevoa = mk(FOG_CELLS, FOG_CELLS); let nevoaVelha = true, folha = null;
  function fazNevoa() {
    nevoaVelha = false; const cru = mk(FOG_CELLS, FOG_CELLS), c = cru.getContext('2d'), im = c.createImageData(FOG_CELLS, FOG_CELLS), n = nevoa.getContext('2d');
    for (let i = 0; i < estado.cells.length; i++) im.data[i * 4 + 3] = estado.cells[i] ? 0 : 255;
    c.putImageData(im, 0, 0); n.clearRect(0, 0, FOG_CELLS, FOG_CELLS); n.filter = 'blur(1.3px)'; n.drawImage(cru, 0, 0); n.filter = 'none';
    for (const t of ladrilhos.values()) t.vazio = false;
  }
  const papel = mk(256, 256); { // folha em branco: pergaminho com fibras e uma malha fina (Mod 480; antes era quase preta)
    const c = papel.getContext('2d'); c.fillStyle = '#dcc294'; c.fillRect(0, 0, 256, 256); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) { c.fillStyle = r() < .5 ? '#e3cca1' : '#d3b685'; c.fillRect(r() * 256, r() * 256, 1 + r() * 14, 1); }
    c.strokeStyle = '#c4a370'; for (let i = 0; i < 256; i += 64) { c.beginPath(); c.moveTo(i + .5, 0); c.lineTo(i + .5, 256); c.moveTo(0, i + .5); c.lineTo(256, i + .5); c.stroke(); }
  }

  /* ---- desenho ---- */
  function medalha(x, y, r, tipo, aceso, marcado) {
    const cor = CORES[tipo] || '#ffe6a3'; icones ||= Object.fromEntries(Object.entries(ICONES).map(([k, d]) => [k, new Path2D(d)]));
    g.save(); g.translate(x, y); g.globalAlpha = aceso ? 1 : .62;
    if (marcado) { g.strokeStyle = '#fff6d8'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 5 + Math.sin(pulso * 4), 0, 7); g.stroke(); }
    g.beginPath(); if (tipo === 'abrigo') { g.moveTo(0, -r * 1.2); g.lineTo(r * 1.2, 0); g.lineTo(0, r * 1.2); g.lineTo(-r * 1.2, 0); g.closePath(); } else g.arc(0, 0, r, 0, 7);
    g.fillStyle = tipo === 'abrigo' && aceso ? '#103248' : '#15131c'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = cor; g.stroke();
    const k = r / 17; g.scale(k, k); g.translate(-12, -12); g.lineWidth = 2; g.lineJoin = g.lineCap = 'round'; g.stroke(icones[tipo] || icones.camp); g.restore();
  }
  function texto(s, x, y, tam, cor, serif = false, espaco = 0) {
    g.font = '700 ' + tam + 'px ' + (serif ? '"Palatino Linotype",Georgia,serif' : '"Segoe UI",system-ui,sans-serif'); g.letterSpacing = espaco + 'px';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#0b0a10cc'; g.strokeText(s, x, y); g.fillStyle = cor; g.fillText(s, x, y); g.letterSpacing = '0px';
  }
  function marcas() {
    const L = [];
    for (const p of fonte.lugares) if (estado.pois.has(p.id)) L.push({ id: p.id, tipo: p.kind, nome: p.name, x: p.x, z: p.z, aceso: true });
    for (const w of fonte.abrigos) if (PEDRAS_DA_NARA.includes(w.id) && estado.waystones.has(w.id)) L.push({ id: w.id, tipo: 'abrigo', nome: w.name, x: w.x, z: w.z, aceso: true });
    return [...(fonte.extras?.() || []), ...L];
  }
  function desenhaHeroi(p) {
    const [x, y] = tela(p.x, p.z), luz = g.createRadialGradient(0, 0, 4, 0, 0, 46); luz.addColorStop(0, '#ffffff66'); luz.addColorStop(1, '#ffffff00');
    g.save(); g.translate(x, y); g.rotate(-p.yaw + Math.PI); g.fillStyle = luz; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 46, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = '#1a1408'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 9); g.lineTo(0, 4.5); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  function desenhaObjetivo(o) {
    let [x, y] = tela(o.x, o.z); const fora = x < 22 || y < 22 || x > W - 22 || y > H - 22, k = 8 + Math.sin(pulso * 3.2) * 1.2; x = clamp(x, 22, W - 22); y = clamp(y, 22, H - 22);
    g.save(); g.translate(x, y); g.shadowColor = '#ffcf4a'; g.shadowBlur = 12; g.fillStyle = '#ffd65a'; g.strokeStyle = '#3a2606'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -k * 1.3); g.lineTo(k, 0); g.lineTo(0, k * 1.3); g.lineTo(-k, 0); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke(); g.fillStyle = '#3a2606'; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.fill();
    if (fora) { g.strokeStyle = '#ffd65a88'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.stroke(); } g.restore();
  }
  function desenha() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#dcc294'; g.fillRect(0, 0, W, H); if (nevoaVelha) fazNevoa();
    const nv = nivelDe(cam.ppm), lista = pedeLadrilhos(nv), grosso = nv > 3 ? pedeLadrilhos(nv - 2) : []; trabalha(grosso.some(t => t.im) ? grosso : lista); g.imageSmoothingEnabled = true;
    const poe = t => { if (t.pronto) { const [x, y] = tela(t.x, t.z); g.drawImage(t.c, x, y, t.s * cam.ppm + .6, t.s * cam.ppm + .6); } };
    grosso.forEach(poe); // o desenho grosso chega primeiro e segura o lugar enquanto o fino não fica pronto
    lista.forEach(poe);
    g.lineCap = g.lineJoin = 'round';
    for (const passe of [0, 1]) for (const e of fonte.estradas) {
      const l = Math.max(1.7, e.largura * cam.ppm * .9); g.lineWidth = passe ? l : l + 2; g.strokeStyle = passe ? '#e6cf9c' : '#3a2c1ccc';
      g.beginPath(); e.pontos.forEach((p, i) => { const [x, y] = tela(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    }
    { // folha em branco por cima do que ainda não foi visto
      const cw = Math.ceil(W), ch = Math.ceil(H); if (!folha || folha.width !== cw || folha.height !== ch) folha = mk(cw, ch);
      const f = folha.getContext('2d'), [x, y] = tela(MAP_BOUNDS.x0, MAP_BOUNDS.z0), s = MAP_BOUNDS.size * cam.ppm, pt = f.createPattern(papel, 'repeat');
      f.globalCompositeOperation = 'source-over'; f.fillRect(0, 0, cw, ch); f.clearRect(x + 4, y + 4, s - 8, s - 8); f.drawImage(nevoa, x, y, s, s); /* fora da grade também é folha em branco */ f.globalCompositeOperation = 'source-in';
      pt.setTransform(new DOMMatrix([1, 0, 0, 1, x % 256, y % 256])); f.fillStyle = pt; f.fillRect(0, 0, cw, ch); g.drawImage(folha, 0, 0);
    }
    const M = marcas(), r = clamp(8 + cam.ppm * 4, 9, 13), ocup = [], mostra = [];
    const vis = M.filter(m => { [m.sx, m.sy] = tela(m.x, m.z); return (m.id === sel || apareceNoZoom(m.tipo, cam.ppm)) && m.sx > -20 && m.sy > -20 && m.sx < W + 20 && m.sy < H + 20; }).sort((a, b) => (b.id === sel) - (a.id === sel) || (PESO[b.tipo] || 1) - (PESO[a.tipo] || 1));
    for (const m of vis) if (m.id === sel || !mostra.some(o => Math.hypot(o.sx - m.sx, o.sy - m.sy) < r * 1.5)) { mostra.push(m); ocup.push({ x: m.sx, y: m.sy, w: r * 2.2, h: r * 2.2, dono: m.id }); }
    const regioes = []; if (cam.ppm < .5) for (const q of REGIOES) { // nome da região: no meio dos lugares dela, no primeiro vão livre acima ou abaixo
      const L = M.filter(m => regiaoDe(m.x, m.z) === q); if (!L.length) continue;
      const [x, y0] = tela(L.reduce((a, m) => a + m.x, 0) / L.length, L.reduce((a, m) => a + m.z, 0) / L.length), s = { x, w: q.nome.length * 13 + 8, h: 22, peso: 1 };
      for (const dy of [-30, 30, -54, 54, -78, 78, -110, 110, -150, 150]) { s.y = y0 + dy; if (nomesQueCabem([s], ocup).length) { ocup.push(s); regioes.push([q.nome.toUpperCase(), x, s.y]); break; } }
    }
    g.font = '700 12px "Segoe UI",system-ui,sans-serif';
    const nomes = mostra.map(m => ({ x: m.sx, y: m.sy + r + 10, w: g.measureText(m.nome).width + 8, h: 15, peso: (m.id === sel ? 99 : 0) + (PESO[m.tipo] || 1), dono: m.id })), cabe = new Set(cam.ppm > .24 || sel ? nomesQueCabem(nomes, ocup) : []);
    for (const m of [...mostra].reverse()) medalha(m.sx, m.sy, r, m.tipo, m.aceso, m.id === sel);
    mostra.forEach((m, i) => { if (cabe.has(i)) texto(m.nome, nomes[i].x, nomes[i].y, 12, m.aceso ? '#fff3d2' : '#c9bfa4'); }); ui.visiveis = mostra;
    for (const [s, x, y] of regioes) texto(s, x, y, clamp(11 + cam.ppm * 18, 12, 18), '#f7e7bb', true, 3);
    const o = fonte.objetivo(), p = fonte.heroi(); if (o) desenhaObjetivo(o); if (p) desenhaHeroi(p);
  }
  function quadro(t) {
    pedido = 0; if (!aberto) return; pulso = t / 1000;
    if (alvoCam) {
      const k = .2, d = Math.abs(Math.log(alvoCam.ppm / cam.ppm)) + Math.hypot(alvoCam.x - cam.x, alvoCam.z - cam.z) * cam.ppm / 400;
      if (d < .004) { cam = alvoCam; alvoCam = null; } else cam = { x: cam.x + (alvoCam.x - cam.x) * k, z: cam.z + (alvoCam.z - cam.z) * k, ppm: cam.ppm * (alvoCam.ppm / cam.ppm) ** k };
    }
    desenha(); pedido = requestAnimationFrame(quadro);
  }

  /* ---- painel ao lado ---- */
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const botao = (cls, txt, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let regAtual = null;
  function listaRegioes() {
    const box = $('map-regioes'), p = fonte.heroi(), aqui = p && regiaoDe(p.x, p.z); box.textContent = '';
    for (const r of REGIOES) {
      const todos = fonte.lugares.filter(q => regiaoDe(q.x, q.z) === r && (!q.secret || estado.pois.has(q.id))), vistos = todos.filter(q => estado.pois.has(q.id)).length, conhecida = vistos > 0 || aqui === r;
      const b = botao('map-regiao' + (r === regAtual ? ' ativa' : ''), undefined, () => vaiRegiao(r)); b.disabled = !conhecida;
      b.append(el('i', '', r.ato), el('b', '', conhecida ? r.nome : 'Ainda não explorada'), el('small', '', conhecida ? vistos + '/' + todos.length : '')); box.append(b);
    }
  }
  function vaiRegiao(r) { regAtual = r; sel = null; alvoCam = enquadra(r.caixa, W, H); listaRegioes(); ficha(); }
  function ficha() {
    const box = $('world-map-travel'), M = marcas(), m = sel && M.find(q => q.id === sel), c = fonte.podeViajar(); box.textContent = '';
    if (m) {
      const p = fonte.heroi(), d = p ? Math.round(Math.hypot(p.x - m.x, p.z - m.z)) : 0;
      box.append(el('span', 'map-tipo', TIPOS[m.tipo] || 'Lugar'), el('h3', '', m.nome), el('p', 'map-note', regiaoDe(m.x, m.z).nome + (d > 12 ? ' · a ' + (d < 1000 ? d + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km') + ' daqui' : ' · você está aqui')));
      const b = botao('map-viajar', m.botao || 'VIAJAR PARA CÁ', () => fonte.viajar({ id: m.id, name: m.nome, x: m.x, z: m.z })); b.disabled = !c.ok; box.append(b); if (!c.ok) box.append(el('p', 'map-note', c.reason));
      return;
    }
    const perto = (a, b) => { const p = fonte.heroi() || { x: 0, z: 0 }; return Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z); };
    const reg = M.filter(q => !regAtual || regiaoDe(q.x, q.z) === regAtual).filter(q => !q.botao).sort(perto); box.append(el('span', 'map-tipo', 'Lugares que você conhece'));
    for (const q of M) if (q.botao) { const b = botao('map-viajar map-volta', q.botao, () => fonte.viajar({ id: q.id, name: q.nome, x: q.x, z: q.z })); b.disabled = !c.ok; box.prepend(el('h3', '', q.nome), b); }
    if (!reg.length) box.append(el('p', 'map-note', 'Você ainda não conhece nenhum lugar daqui. Chegue perto de um e ele aparece no mapa.'));
    for (const q of reg) box.append(botao('map-abrigo', q.nome, () => escolhe(q.id)));
  }
  function escolhe(id) { sel = id; const m = marcas().find(q => q.id === id); if (m) alvoCam = { x: m.x, z: m.z, ppm: Math.max(cam.ppm, .8) }; ficha(); }

  /* ---- dedo, mouse e roda ---- */
  const dedos = new Map(); let andou = 0;
  canvas.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.offsetX, e.offsetY]); andou = 0; alvoCam = null; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) return; const n = [e.offsetX, e.offsetY];
    if (dedos.size === 1) { cam = prendeCam({ ppm: cam.ppm, x: cam.x - (n[0] - a[0]) / cam.ppm, z: cam.z - (n[1] - a[1]) / cam.ppm }); andou += Math.abs(n[0] - a[0]) + Math.abs(n[1] - a[1]); }
    else { const o = [...dedos].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(n[0] - o[0], n[1] - o[1]); if (d0 > 4) cam = zoomEm(cam, d1 / d0, (n[0] + o[0]) / 2, (n[1] + o[1]) / 2, W, H); andou = 99; }
    dedos.set(e.pointerId, n);
  });
  const solta = e => {
    if (!dedos.delete(e.pointerId) || dedos.size || e.type !== 'pointerup' || andou > 8) return;
    const m = ui.visiveis.map(q => ({ q, d: Math.hypot(q.sx - e.offsetX, q.sy - e.offsetY) })).sort((a, b) => a.d - b.d)[0];
    if (m && m.d < 24) escolhe(m.q.id); else if (sel) { sel = null; ficha(); }
  };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
  canvas.addEventListener('wheel', e => { e.preventDefault(); alvoCam = null; cam = zoomEm(cam, Math.exp(-e.deltaY * .0014), e.offsetX, e.offsetY, W, H); }, { passive: false });
  const meio = f => { alvoCam = null; cam = zoomEm(cam, f, W / 2, H / 2, W, H); }, vaiPara = p => { if (p) alvoCam = { x: p.x, z: p.z, ppm: 1.4 }; };
  $('map-loja')?.addEventListener('click', () => fonte.loja?.());
  $('map-mais').addEventListener('click', () => meio(1.5)); $('map-menos').addEventListener('click', () => meio(1 / 1.5));
  $('map-eu').addEventListener('click', () => vaiPara(fonte.heroi())); $('map-objetivo').addEventListener('click', () => vaiPara(fonte.objetivo()));
  function mede() { const r = canvas.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height); dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  addEventListener('resize', () => { if (aberto) mede(); });

  const ui = {
    visiveis: [], mudou() { nevoaVelha = true; }, atualizaFicha: ficha, escolhe, vaiRegiao, get cam() { return cam; }, set cam(c) { cam = c; alvoCam = null; },
    abre() {
      const p = fonte.heroi() || { x: 0, z: 0 }; aberto = true; sel = null; alvoCam = null; mede(); regAtual = regiaoDe(p.x, p.z); cam = { x: p.x, z: p.z, ppm: clamp(W / 700, .6, 1.3) };
      $('map-objetivo').hidden = !fonte.objetivo(); listaRegioes(); ficha(); if (!pedido) pedido = requestAnimationFrame(quadro);
    },
    fecha() { aberto = false; dedos.clear(); if (pedido) cancelAnimationFrame(pedido); pedido = 0; }
  };
  return ui;
}
