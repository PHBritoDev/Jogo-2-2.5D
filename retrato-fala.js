/**
 * Mod 530 (A12) — a foto de quem fala.
 * Quem tem nome na história usa o retrato pronto; morador é fotografado na hora, no lugar onde está, com a roupa e o cabelo dele.
 * Bilhete, placa e carta não têm rosto: levam o pergaminho.
 */
const R = 'assets/ui/rostos/', I = 'assets/ui/inimigos/';
const FIXOS = [[/anjo|aethraziel|vaelthar/i, R + 'anjo.webp'], [/^(mira|sandra)\b/i, R + 'mira.webp'], [/vhazrael$/i, I + 'vhazrael.webp'], [/vorgazhek$/i, I + 'vorgazhek.webp'],
  [/zar.?khael$/i, I + 'zarkhael.webp'], [/v[ée]raxion$/i, I + 'veraxion.webp'], [/gan[âa]ncia$/i, I + 'ganancia.webp'], [/^(cobrador|bandido|ladr[ãa]o)/i, I + 'cobrador.webp']];
const ESCRITO = /^(caderno|carta|bilhete|contrato|t[úu]mulo|t[áa]bua|postes?|placa|parede|nome no|marco|cartaz|ordem de|livro|mural|aviso|quadro)\b/i;
const limpo = s => String(s || '').trim();
/** @returns {{tipo:'heroi'|'foto'|'vivo'|'letra', src?:string}} */
export function quemFala(who, heroi = '') {
  const n = limpo(who); if (!n) return { tipo: 'letra' };
  if (n === limpo(heroi) || /^(voc[êe]|protagonista|heroi)$/i.test(n)) return { tipo: 'heroi' };
  if (ESCRITO.test(n)) return { tipo: 'foto', src: 'assets/ui/artes/pergaminho.webp' };
  const f = FIXOS.find(([re]) => re.test(n)); return f ? { tipo: 'foto', src: f[1] } : { tipo: 'vivo' };
}
/** Mod 570: quem tem nome na história. O rosto destes nunca é adivinhado por quem está mais perto. */
export const ELENCO = Object.freeze(['Gaspar', 'Lira', 'Leif', 'Vero', 'Zaira', 'Socorro', 'Edrik', 'Nyra', 'Fausto', 'Nico', 'Abel', 'Celeste', 'Joaquim', 'Mestra Chiyo']);
export const doElenco = nome => ELENCO.includes(limpo(nome));
/** Só fotografa quando há certeza de quem é: um único morador falando nesta conversa. */
export const moradorDaConversa = (paginas, heroi) => { const s = new Set(paginas.map(p => limpo(p.who)).filter(n => quemFala(n, heroi).tipo === 'vivo')); return s.size === 1 ? [...s][0] : ''; };

/** Tira a foto do rosto de alguém que já está na cena. `some` são objetos escondidos só durante o clique. */
export function criaFotografo(T, renderer, cena, lado = 176) {
  const fotos = new WeakMap(), cam = new T.PerspectiveCamera(26, 1, .05, 60), h = new T.Vector3(), topo = new T.Vector3(), q = new T.Quaternion(), f = new T.Vector3();
  function clica(pessoa, some = []) {
    if (fotos.has(pessoa)) return fotos.get(pessoa);
    let cab = null, fim = null, corpo = null; pessoa.updateWorldMatrix(true, true);
    pessoa.traverse(o => { if (o.isBone) { if (!cab && /head$/i.test(o.name)) cab = o; else if (!fim && /head(top)?_?end$/i.test(o.name)) fim = o; } else if (o.isSkinnedMesh && !corpo) corpo = o; });
    if (!cab || !corpo) return '';
    cab.getWorldPosition(h); if (fim) fim.getWorldPosition(topo); else topo.copy(h).y += .22;
    const alto = Math.max(.14, Math.min(.4, h.distanceTo(topo))), meio = h.clone().lerp(topo, .42);
    pessoa.getWorldQuaternion(q); f.set(0, 0, 1).applyQuaternion(q).setY(0).normalize();
    // cabeça baixa (quem trabalha no balcão): ergue o rosto só durante o clique
    cab.getWorldQuaternion(q); const r = new T.Vector3(0, 0, 1).applyQuaternion(q), de = cab.quaternion.clone(), baixo = r.y < -.3 || r.dot(f) < .5;
    if (baixo) { const vira = new T.Quaternion().setFromUnitVectors(r, f), pai = cab.parent.getWorldQuaternion(new T.Quaternion()).invert(); cab.quaternion.copy(pai.multiply(vira.multiply(q))); cab.updateWorldMatrix(false, true); topo.copy(h).y += alto; meio.copy(h).lerp(topo, .42); }
    const d = alto * 5.4; cam.position.copy(meio).addScaledVector(f, d).add(new T.Vector3(f.z, 0, -f.x).multiplyScalar(d * .22)); cam.position.y += alto * .25; cam.near = d * .76; cam.updateProjectionMatrix();
    cam.lookAt(meio.x, meio.y - alto * .12, meio.z); cam.updateMatrixWorld(true);
    const rt = new T.WebGLRenderTarget(lado, lado, { colorSpace: T.SRGBColorSpace, samples: 4 }), antes = renderer.getRenderTarget(), sombra = renderer.shadowMap.autoUpdate, vis = some.map(o => o.visible), px = new Uint8Array(lado * lado * 4);
    try {
      some.forEach(o => { o.visible = false; }); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cena, cam); renderer.readRenderTargetPixels(rt, 0, 0, lado, lado, px);
    } finally { some.forEach((o, i) => { o.visible = vis[i]; }); renderer.shadowMap.autoUpdate = sombra; renderer.setRenderTarget(antes); rt.dispose(); if (baixo) { cab.quaternion.copy(de); cab.updateWorldMatrix(false, true); } }
    const src = revela(px, lado); if (src) fotos.set(pessoa, src); return src;
  }
  return { clica };
}
/** De noite o rosto sairia preto: a foto é clareada até um ponto médio, sem estourar o que já é claro. */
export function ganhoDaFoto(px) {
  let s = 0, n = 0; const L = Math.sqrt(px.length / 4);
  for (let y = Math.floor(L * .3); y < L * .75; y += 3) for (let x = Math.floor(L * .3); x < L * .7; x += 3) { const i = (y * L + x) * 4; s += px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11; n++; }
  const m = n ? s / n : 0; return m < 4 ? 0 : Math.max(.85, Math.min(3.2, 108 / m));
}
function revela(px, L) {
  const g = ganhoDaFoto(px); if (!g) return '';
  const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d'), im = x.createImageData(L, L), D = im.data;
  for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { const a = ((L - 1 - i) * L + j) * 4, b = (i * L + j) * 4; for (let k = 0; k < 3; k++) { const v = px[a + k] * g; D[b + k] = v > 200 ? 200 + 55 * (1 - Math.exp(-(v - 200) / 55)) : v; } D[b + 3] = 255; }
  x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', .9);
}
