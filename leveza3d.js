/**
 * Mod 571 — o jogo leve no celular. Três gastos que o motor fazia em todo quadro sem mudar nada na tela:
 *
 * 1) innerWidth/innerHeight obrigam o navegador a refazer estilo e layout da página inteira a cada leitura (umas dez por
 *    quadro). A medida só muda quando a janela muda: fica guardada e é relida no "resize".
 * 2) O three refaz a posição de TODA peça do mundo por quadro, mesmo das casas paradas e do que está escondido. Aqui só é
 *    refeito o que mexeu (ou cujo pai mexeu); o escondido é revisto de vez em quando.
 * 3) As peças em série dos poderes (faíscas, cacos, penas) subiam para a placa e eram desenhadas a zero o tempo todo, com
 *    nenhum poder em uso. Vazias, elas ficam fora do desenho.
 */
const PEDIU = Symbol('api'), SUJO = Symbol('sujo'), VIVOS = Symbol('vivos'), CAMADA = Symbol('camada'), DONO = Symbol('dono'), MOTIVO = Symbol('motivo'), FOTO = Symbol('foto');

/** Tira a peça do desenho (e do envio à placa) sem mexer no `visible`, que é dos efeitos. Dois motivos: 1 série a zero, 2 contagem zero ou lista ainda em branco. */
const BRANCA = new WeakMap(), zerado = a => { for (let i = 0; i < a.length; i++) if (a[i] !== 0) return false; return true; };
/** Mod 574: rastro de chefe que nunca lutou é uma lista toda em zeros — 15 delas (22 mil triângulos) iam para a placa em todo quadro. */
export function emBranco(g) { let b = BRANCA.get(g), p = g.attributes.position; if (!p) return false; if (b && (!b.sim || b.v === p.version && b.a === p)) return b.sim; b = { sim: p.usage !== 35044 && zerado(p.array), v: p.version, a: p }; BRANCA.set(g, b); return b.sim; }
function fora(m, bit, sim) { const antes = m[MOTIVO] | 0, d = sim ? antes | bit : antes & ~bit; if (d === antes) return; m[MOTIVO] = d; if (!antes) { m[CAMADA] = m.layers.mask; m.layers.mask = 0; } else if (!d) m.layers.mask = m[CAMADA]; }

export function guardaMedidas(win = window) {
  if (win.__medidasGuardadas) return false; const L = {};
  for (const k of ['innerWidth', 'innerHeight']) { const d = Object.getOwnPropertyDescriptor(win, k) || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(win), k); if (!d?.get || d.configurable === false) return false; L[k] = { le: () => d.get.call(win), v: 0 }; }
  const rele = () => { for (const k in L) L[k].v = L[k].le(); }; rele();
  for (const t of ['resize', 'orientationchange', 'pageshow']) win.addEventListener(t, rele, { capture: true });
  win.visualViewport?.addEventListener('resize', rele); win.document?.addEventListener('fullscreenchange', rele, true);
  for (const k in L) Object.defineProperty(win, k, { configurable: true, enumerable: true, get: () => L[k].v, set(v) { L[k].v = v; } });
  return win.__medidasGuardadas = true;
}

/**
 * Mod 574 — a interface parada não é repintada. Escrever num botão o texto que ele já tem troca o nó de texto, e o navegador
 * refaz layout e pintura em alta resolução. Eram quatro textos por quadro: medido, a repintura custava à placa mais do que o
 * mundo 3D. Escrever o que já está escrito passa a não fazer nada. `sempre(el)` mantém o aviso que precisa repetir.
 */
const SEMPRE = Symbol('sempre'); export const sempre = el => { if (el) el[SEMPRE] = true; return el; };
export function telaQuieta(win = window) {
  if (win.__telaQuieta) return false; const N = win.Node.prototype, E = win.Element.prototype, d = Object.getOwnPropertyDescriptor(N, 'textContent'), poe = E.setAttribute;
  Object.defineProperty(N, 'textContent', { ...d, set(v) {
    if (this.nodeType === 1 && !this[SEMPRE]) { const f = this.firstChild, s = v === null || v === undefined ? '' : String(v); if (f ? f.nodeType === 3 && f === this.lastChild && f.data === s && s !== '' : s === '') return; }
    d.set.call(this, v); } });
  E.setAttribute = function (k, v) { if (/^(aria-|data-|title$)/.test(k) && this.getAttribute(k) === String(v)) return; return poe.call(this, k, v); };
  return win.__telaQuieta = true;
}

/** Peças em série: escrever "zero" onde já é zero não conta como mudança; série inteira a zero sai do desenho. */
export function seriesVazias(T) {
  const P = T.InstancedMesh.prototype, B = T.BufferAttribute.prototype; if (P[PEDIU]) return; P[PEDIU] = true;
  const poe = P.setMatrixAt, sobe = Object.getOwnPropertyDescriptor(B, 'needsUpdate').set;
  const nada = (a, o) => a[o] === 0 && a[o + 1] === 0 && a[o + 2] === 0 && a[o + 4] === 0 && a[o + 5] === 0 && a[o + 6] === 0 && a[o + 8] === 0 && a[o + 9] === 0 && a[o + 10] === 0;
  P.setMatrixAt = function (i, m) {
    const at = this.instanceMatrix, a = at.array, o = i * 16; at[DONO] = this; at[PEDIU] = true;
    if (nada(m.elements, 0) && nada(a, o)) return; at[SUJO] = true; poe.call(this, i, m);
  };
  const vazia = a => { for (let o = 0; o < a.length; o += 16) if (!nada(a, o)) return false; return true; };
  Object.defineProperty(B, 'needsUpdate', { configurable: true, set(v) {
    if (v !== true) return; const m = this[DONO];
    if (m) { const soApi = this[PEDIU], mudou = this[SUJO]; this[PEDIU] = this[SUJO] = false; if (soApi && !mudou && m[VIVOS] !== undefined) return;
      const some = vazia(this.array); fora(m, 1, some); m[VIVOS] = !some; }
    sobe.call(this, v);
  } });
}

/**
 * 4) Luz: cada ponto da tela fazia a conta inteira de todas as tochas, mesmo das que não o alcançam, e a conta de reflexo do
 *    ambiente, que o jogo não usa. `leve` (celular) troca o brilho direto pela fórmula dos jogos de celular (Unity URP Mobile).
 */
export function luzBarata(T, { leve = false } = {}) {
  const S = T.ShaderChunk, troca = (k, a, b) => { if (!S[k].includes(a)) return false; S[k] = S[k].replace(a, b); return true; }, feito = [];
  const RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  feito.push(troca('lights_fragment_begin', RE, 'if ( directLight.visible ) { ' + RE + ' }')); // o primeiro é o laço das tochas
  feito.push(troca('lights_fragment_end', '#if defined( RE_IndirectSpecular )', '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )'));
  if (leve) feito.push(troca('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `{
		vec3 meio = normalize( directLight.direction + geometryViewDir ); float nh = saturate( dot( geometryNormal, meio ) ), lh = saturate( dot( directLight.direction, meio ) ), a = material.roughness * material.roughness, a2 = a * a, d = nh * nh * ( a2 - 1.0 ) + 1.00001;
		reflectedLight.directSpecular += irradiance * material.specularColor * ( RECIPROCAL_PI * a2 / ( d * d * max( 0.1, lh * lh ) * ( a * 4.0 + 2.0 ) ) );
	}`));
  return feito;
}

/**
 * Mod 574 — ordem de desenho. O motor desenhava o sólido na ordem dos materiais: chão e serras primeiro, tudo por cima depois,
 * e a placa pintava o mesmo ponto várias vezes. Agora vai do perto para o longe, em faixas de distância (dentro da faixa segue
 * por material, para não trocar de material à toa), e o chão por último. A imagem final é a mesma.
 */
const CHAO = Symbol('chao');
export const ordemPerto = chao => {
  const eChao = o => o[CHAO] ??= chao.test(o.name) ? 1 : 0, faixa = z => 31 - Math.clz32(1 / (1.000001 - z));
  return (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || eChao(a.object) - eChao(b.object) || faixa(a.z) - faixa(b.z) || a.material.id - b.material.id || a.z - b.z || a.id - b.id;
};

/** Troca a varredura de posições da cena: só refaz o que mudou. `cada` = de quantos em quantos quadros o escondido é revisto. */
export function soOQueMexeu(T, cena, { cada = 24 } = {}) {
  const O = T.Object3D.prototype, inteira = O.updateMatrixWorld, matriz = O.updateMatrix, pele = T.SkinnedMesh.prototype.updateMatrixWorld; let quadro = 0;
  const mudou = (f, o) => { const p = o.position, q = o.quaternion, s = o.scale; return f.a !== p.x || f.b !== p.y || f.c !== p.z || f.x !== q._x || f.y !== q._y || f.z !== q._z || f.w !== q._w || f.i !== s.x || f.j !== s.y || f.k !== s.z; };
  // quem pede a matriz por fora com outra pose (pose de prova, foto, mira) desfaz a anotação: o próximo quadro refaz
  if (!O[FOTO]) { Object.defineProperty(O, FOTO, { value: null, writable: true, enumerable: false }); O.updateMatrix = function () { const f = this[FOTO]; if (f && mudou(f, this)) f.pai = undefined; return matriz.call(this); }; }
  const anda = (o, forca) => {
    if (o.isMesh && !o.frustumCulled) fora(o, 2, o.count === 0 || o.geometry.drawRange.count === 0 || !o.isInstancedMesh && emBranco(o.geometry)); // rastro e faísca sem uso: eram ~100 listas enviadas por quadro à toa
    if (o.matrixAutoUpdate) {
      const p = o.position, q = o.quaternion, s = o.scale; let f = o[FOTO];
      if (!f) { f = { pai: undefined, a: 0, b: 0, c: 0, x: 0, y: 0, z: 0, w: 0, i: 0, j: 0, k: 0 }; o[FOTO] = f; }
      if (f.pai !== o.parent || mudou(f, o)) {
        o.matrix.compose(p, q, s); f.pai = o.parent; f.a = p.x; f.b = p.y; f.c = p.z; f.x = q._x; f.y = q._y; f.z = q._z; f.w = q._w; f.i = s.x; f.j = s.y; f.k = s.z; forca = true;
      }
    }
    if (forca || (o.matrixWorldNeedsUpdate && !o.matrixAutoUpdate)) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; forca = true;
      if (o.isSkinnedMesh) { if (o.bindMode === 'attached') o.bindMatrixInverse.copy(o.matrixWorld).invert(); else if (o.bindMode === 'detached') o.bindMatrixInverse.copy(o.bindMatrix).invert(); } }
    const L = o.children; for (let i = 0, n = L.length; i < n; i++) { const c = L[i]; if (!c || (c.matrixWorldAutoUpdate !== true && !forca)) continue;
      if (c.visible === false && c[FOTO] && (quadro + c.id) % cada) { if (forca) c[FOTO].pai = undefined; continue; }
      if (c.updateMatrixWorld === inteira || c.updateMatrixWorld === pele) anda(c, forca); else c.updateMatrixWorld(forca); }
  };
  cena.updateMatrixWorld = function (forca) { if (forca === true) return inteira.call(this, true); quadro++; anda(this, false); };
}
