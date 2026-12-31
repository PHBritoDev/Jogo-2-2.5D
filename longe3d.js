/**
 * Mod 576 — detalhe na medida da tela. Uma moradora a 50 metros ocupa um dedo da tela e era desenhada com 13 mil triângulos;
 * a placa calculava todos. Cada modelo tem duas listas mais simples (tools/glb/malhas-longe.mjs) com o erro medido: quanto a
 * superfície sai do lugar. A lista só entra quando esse erro, na distância e na resolução daquele quadro, dá menos de um
 * ponto da tela — vale igual para celular, PC fraco e PC forte, e de perto volta sempre o modelo inteiro.
 * As versões dividem os mesmos pontos, pele e pintura na placa; só os triângulos mudam.
 */
const PASTA = './assets/longe/', FICHA = new WeakMap(), PONTO = 1, FOLGA = 1.3; let lista = null; const guardadas = new Map();
const chave = g => g?.index && g.attributes?.position && !g.morphAttributes?.position ? g.attributes.position.count + '_' + g.index.count : '';
const pegaLista = () => (lista ||= fetch(PASTA + 'lista.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
const pega = k => { if (!guardadas.has(k)) guardadas.set(k, fetch(PASTA + k + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => parseInt(k) < 65536 ? new Uint16Array(b) : new Uint32Array(b)).catch(() => null)); return guardadas.get(k); };

/** Qual lista cabe: -1 = modelo inteiro. `px` = pontos de tela que o diâmetro da peça ocupa; `agora` = a que está em uso. */
export function nivelPara(niveis, px, tris, agora = -1) {
  let n = -1; for (let i = 0; i < niveis.length; i++) { const [q, erro] = niveis[i]; if (q >= tris * .8) continue; if (erro * px * (i > agora ? FOLGA : 1) < PONTO) n = i; } return n;
}
export async function anota(raiz) {
  const L = await pegaLista(); raiz.traverse(o => { const g = o.isMesh && o.geometry; if (!g || FICHA.has(g) || g.groups.length > 1) return; const k = chave(g); if (L[k]) FICHA.set(g, { base: g, k, niveis: L[k], geos: [], pediu: false, pronto: false }); });
}
function monta(T, f, dados) {
  const solta = T.BufferGeometry.prototype.dispose, b = f.base; let o = 0;
  f.geos = f.niveis.map(([q]) => { const g = new T.BufferGeometry(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(new T.BufferAttribute(dados.subarray(o, o += q), 1)); g.boundingBox = b.boundingBox; g.boundingSphere = b.boundingSphere; g.userData = b.userData; g.name = b.name; FICHA.set(g, f); return g; });
  // quem descarta a peça descarta a família toda; os pontos são divididos, então saem antes para a placa não ficar com lixo
  const tudo = () => { for (const g of f.geos) { const a = g.attributes; g.attributes = {}; solta.call(g); g.attributes = a; } solta.call(b); }; for (const g of [b, ...f.geos]) g.dispose = tudo; f.pronto = true;
}
export function detalheNaMedida(T, { cada = 12 } = {}) {
  const c = new T.Vector3(), E = new T.Sphere(); let n = 0, ligado = true; const conta = { trocas: 0, longe: 0, poupados: 0 };
  const olha = (o, camera, h) => {
    if (o.visible === false) return;
    if (o.isMesh && o.layers.mask & 1) { let f = FICHA.get(o.geometry); if (f && !o.isInstancedMesh && !Array.isArray(o.material)) {
      const e = o.isSkinnedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : (f.base.boundingSphere || (f.base.computeBoundingSphere(), f.base.boundingSphere)); E.copy(e).applyMatrix4(o.matrixWorld);
      const d = Math.max(camera.near, c.copy(E.center).distanceTo(camera.position) - E.radius), px = 2 * E.radius / d * h, usa = f.geos.indexOf(o.geometry), alvo = ligado && Number.isFinite(px) ? nivelPara(f.niveis, px, f.base.index.count, usa) : -1;
      if (alvo >= 0 && !f.pediu) { f.pediu = true; pega(f.k).then(a => a && a.length === f.niveis.reduce((s, q) => s + q[0], 0) && monta(T, f, a)); }
      if (alvo !== usa && (alvo < 0 || f.pronto)) { o.geometry = alvo < 0 ? f.base : f.geos[alvo]; conta.trocas++; } if (o.geometry !== f.base) { conta.longe++; conta.poupados += (f.base.index.count - o.geometry.index.count) / 3; } } }
    const L = o.children; for (let i = 0; i < L.length; i++) olha(L[i], camera, h);
  };
  return { instala(GLTFLoader) { const P = GLTFLoader.prototype; if (P.__longe576) return; P.__longe576 = true; const antes = P.parse; P.parse = function (d, p, ok, erro) { return antes.call(this, d, p, g => { const segue = () => ok && ok(g); g?.scene ? Promise.race([anota(g.scene), new Promise(r => setTimeout(r, 3000))]).then(segue, segue) : segue(); }, erro); }; },
    quadro(cena, camera, renderer, ja = false) { if (!ja && n++ % cada) return; conta.longe = conta.poupados = 0; olha(cena, camera, renderer.domElement.height * camera.projectionMatrix.elements[5] / 2); },
    liga(v) { ligado = v; n = 0; }, estado: () => ({ ...conta }) };
}
