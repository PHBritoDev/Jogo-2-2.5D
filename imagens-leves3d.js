/**
 * Mod 477 — imagens dos modelos no tamanho que o aparelho aguenta, sem cópia sobrando na memória.
 *
 * Medido na primeira aldeia (PC, 1280×720): 1.087 MB de texturas na placa e MAIS 1.037 MB das mesmas imagens abertas na
 * memória comum. O arquivo é pequeno (webp/jpg), mas cada 2048² aberta ocupa 16 MB, mais 5 MB dos níveis de distância.
 *
 * O que muda, num lugar só (todo GLTFLoader do jogo passa por aqui):
 *  1. A imagem já abre no tamanho certo: cor maior, relevo/brilho menores; coisa miúda menor que casa e personagem.
 *  2. Depois que a placa recebe a imagem, a cópia aberta é fechada (`ImageBitmap.close()`, que o manual do three.js manda a
 *     aplicação chamar). No lugar fica a imagem comprimida: se a placa pedir de novo (troca de ajuste, outra tela), ela reabre.
 *  3. O arquivo inteiro do modelo não fica guardado depois de montado, e o que saiu de cena há tempo sai da placa quando ela
 *     passa do limite do aparelho (`faxina`); se voltar a aparecer, reabre sozinho.
 *  4. Poucas imagens abrem ao mesmo tempo, para não haver pico no carregamento.
 * Os arquivos dos modelos não mudam.
 */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Texture } from 'three';

/** Lado máximo da imagem: [cor, relevo e brilho]. */
export const TETOS = {
  leve: { grande: [1024, 512], miudo: [512, 256] },
  cheia: { grande: [2048, 1024], miudo: [1024, 512] },
  maxima: { grande: [4096, 2048], miudo: [2048, 1024] },
};
/** Coisas que na tela nunca passam de um pedaço pequeno: bichos, armas na mão, arreio, objetos de cena. */
export const MIUDOS = /^(Coelhinho|Grilo|Passaro|ArreiosCavalo|Espada|Tocha|Cristal|Jaula|Barraca|Poco|Grama|GuardadorEstatua|TronoCeleste|FiguraDeLuz|Cavalo|Carro)/i;

/** Decide o nível do aparelho. `sinais` é injetável para teste. */
export function nivelDeImagem({ ajuste = 'auto', toque = false, memoria = 8, placa = '', largura = 1280, caiu = false } = {}) {
  if (caiu) return ajuste === 'max' && !toque ? 'cheia' : 'leve'; // Mod 479: o aparelho já ficou sem memória uma vez
  if (ajuste === 'max') return toque || memoria <= 4 ? 'cheia' : 'maxima';
  if (ajuste === 'low' || toque || memoria <= 4 || largura < 700) return 'leve';
  const forte = /RTX|GTX|Quadro|Radeon\s*(RX|Pro)|Arc\s*A|Apple\s*M\d/i.test(placa) && !/SwiftShader|llvmpipe|Basic Render/i.test(placa);
  return forte ? 'cheia' : 'leve';
}
function lePlaca() {
  try {
    const gl = document.createElement('canvas').getContext('webgl'), ext = gl.getExtension('WEBGL_debug_renderer_info');
    const n = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); gl.getExtension('WEBGL_lose_context')?.loseContext(); return n;
  } catch { return ''; }
}
let nivel = null;
export function nivelAtual() {
  if (nivel) return nivel; if (TETOS[globalThis.__nivelDeImagem]) return nivel = globalThis.__nivelDeImagem; // fora da página (worker) quem abriu já decidiu
  let ajuste = 'auto', pedido = '', caiu = false; try { ajuste = localStorage.getItem('seven-sins-3d-graphics') || 'auto'; pedido = new URLSearchParams(location.search).get('imagens') || ''; caiu = !!localStorage.getItem('seven-sins-caiu'); } catch { }
  return nivel = TETOS[pedido] ? pedido : nivelDeImagem({ ajuste, caiu, toque: matchMedia('(pointer: coarse)').matches, memoria: navigator.deviceMemory || 8, largura: innerWidth, placa: lePlaca() });
}

/** Lê largura e altura no cabeçalho do arquivo (png, jpg, webp), sem abrir a imagem. */
export function medida(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), txt = (a, b) => String.fromCharCode(...u8.subarray(a, b));
  if (u8.length < 30) return null;
  if (u8[0] === 0x89) return [v.getUint32(16), v.getUint32(20)];
  if (txt(0, 4) === 'RIFF') {
    const t = txt(12, 16), u24 = o => u8[o] | u8[o + 1] << 8 | u8[o + 2] << 16;
    if (t === 'VP8X') return [1 + u24(24), 1 + u24(27)];
    if (t === 'VP8L') { const n = v.getUint32(21, true); return [(n & 16383) + 1, (n >>> 14 & 16383) + 1]; }
    if (t === 'VP8 ') return [v.getUint16(26, true) & 16383, v.getUint16(28, true) & 16383];
    return null;
  }
  if (u8[0] === 0xff) for (let i = 2; i + 9 < u8.length;) {
    if (u8[i] !== 0xff) return null; const m = u8[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [v.getUint16(i + 7), v.getUint16(i + 5)];
    i += 2 + v.getUint16(i + 2);
  }
  return null;
}

/** Quais imagens são de cor (base/emissão). As outras são relevo, brilho e sombra. */
export function imagensDeCor(json) {
  const s = new Set(), fonte = r => { const t = r && json.textures?.[r.index]; if (t) s.add(t.extensions?.EXT_texture_webp?.source ?? t.extensions?.EXT_texture_avif?.source ?? t.source); };
  for (const m of json.materials || []) { fonte(m.pbrMetallicRoughness?.baseColorTexture); fonte(m.emissiveTexture); for (const e of Object.values(m.extensions || {})) for (const [k, r] of Object.entries(e || {})) if (/color|diffuse/i.test(k) && r?.index !== undefined) fonte(r); }
  return s;
}
/** Tamanho final: só diminui, sempre por potência de 2 (mantém a proporção e os níveis de distância alinhados). */
export function reduz(w, h, teto) { let n = 0; while (Math.max(w, h) / 2 ** n > teto) n++; return { w: Math.max(1, Math.round(w / 2 ** n)), h: Math.max(1, Math.round(h / 2 ** n)), n }; }

/* O jogo pode abrir este módulo por dois endereços (com e sem ?v=): as contas e a lista são uma só, na janela. */
const comum = globalThis.__imagensLeves ||= { guarda: new Set(), contas: { imagens: 0, reduzidas: 0, fechadas: 0, soltas: 0, reabertas: 0, naPlacaMB: 0 } };
export const contas = comum.contas;
let abrindo = 0; const espera = [];
const vez = async f => { const max = nivelAtual() === 'leve' ? 3 : 6; if (abrindo >= max) await new Promise(r => espera.push(r)); abrindo++; try { return await f(); } finally { abrindo--; espera.shift()?.(); } };

function comImg(blob) {
  if (typeof document === 'undefined') return Promise.reject(new Error('sem página')); // no worker a cópia aberta fica
  return new Promise((ok, erro) => { const url = URL.createObjectURL(blob), im = new Image(); im.onload = () => { URL.revokeObjectURL(url); ok(im); }; im.onerror = () => { URL.revokeObjectURL(url); erro(new Error('imagem inválida')); }; im.src = url; });
}
async function abre(blob, r, usaBitmap) {
  if (usaBitmap) return createImageBitmap(blob, Object.assign({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, r.n ? { resizeWidth: r.w, resizeHeight: r.h, resizeQuality: 'high' } : {}));
  const im = await comImg(blob); if (!r.n) return im; // Safari: o three.js não usa ImageBitmap lá
  const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, r.w, r.h); return c;
}
/** Texturas já na placa e com a cópia comprimida: as únicas que a faxina pode soltar. */
const guarda = comum.guarda; // { ref, r, visto } — referência fraca: não segura na memória o que o jogo já largou
const anota = (t, r) => { const g = { ref: new WeakRef(t), r, visto: performance.now(), mb: 0 }; guarda.add(g); const fim = () => { guarda.delete(g); t.removeEventListener('dispose', fim); }; t.addEventListener('dispose', fim); };
/** Quando a placa recebe a imagem, troca a cópia aberta pela comprimida e fecha a aberta. */
function soltaDepois(tex, blob) {
  tex.onUpdate = () => {
    tex.onUpdate = null; const src = tex.source, aberta = src.data; if (!aberta || aberta instanceof HTMLImageElement || src.__soltando) return; src.__soltando = true;
    comImg(blob).then(im => { if (src.data !== aberta) return; src.data = im; if (aberta.close) aberta.close(); else aberta.width = aberta.height = 0; contas.fechadas++; anota(tex, tex.userData.reduzida || 0); }, () => { }); // se não der, a cópia fica como estava
  };
}

/** Limite de imagens de modelos na placa, em MB, e quanto tempo (s) fora de cena até poder sair. */
export const LIMITE = { leve: 260, cheia: 700, maxima: 1600, fora: 90, porVez: 4 };
const pesoMB = (t, r) => { const im = t.image; return im ? im.width * im.height / 4 ** r * 16 / 3 / 1048576 : 0; };
export function usadas(cenas) {
  const s = new Set(); for (const c of cenas) c?.traverseVisible(o => { for (const m of o.material ? [].concat(o.material) : []) for (const k in m) { const v = m[k]; if (v?.isTexture) s.add(v); } }); return s;
}
/** Escolhe o que sai: só passando do limite, só o que está fora de cena há `fora` segundos, o mais antigo primeiro. */
export function escolheSaida(itens, limite, agora, fora = LIMITE.fora) {
  let total = itens.reduce((a, x) => a + x.mb, 0); const sai = [];
  for (const x of [...itens].sort((a, b) => a.visto - b.visto)) { if (total <= limite) break; if (agora - x.visto < fora * 1000) break; sai.push(x); total -= x.mb; }
  return sai;
}
async function menor(im, r) {
  const w = Math.max(1, Math.round(im.width / 2 ** r)), h = Math.max(1, Math.round(im.height / 2 ** r)), c = document.createElement('canvas'); c.width = w; c.height = h;
  try { const b = await createImageBitmap(im, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); c.getContext('2d').drawImage(b, 0, 0); b.close(); const blob = await new Promise(ok => c.toBlob(ok, 'image/webp', .95)); return blob && await comImg(blob); } catch { return null; } finally { c.width = c.height = 0; }
}
/** Chamar de tempos em tempos com as cenas vivas. Devolve quantas texturas saíram.
 * Uma limpeza por vez e poucas imagens em cada: num aparelho lento cada imagem leva ~0,5 s e, sem isto, as chamadas se empilhavam
 * refazendo o mesmo trabalho (medido: 12 imagens viravam 48). */
export async function faxina(cenas, limite = LIMITE[nivelAtual()], agora = performance.now(), fora = LIMITE.fora) {
  if (comum.limpando) return 0; comum.limpando = true;
  try { return await limpa(cenas, limite, agora, fora); } finally { comum.limpando = false; }
}
async function limpa(cenas, limite, agora, fora) {
  let total = 0; for (const g of guarda) { const t = g.ref.deref(); if (!t) guarda.delete(g); else total += g.mb = pesoMB(t, g.r); }
  contas.naPlacaMB = Math.round(total); if (total < limite * .8) return 0;
  const emUso = usadas(cenas); for (const g of guarda) if (emUso.has(g.ref.deref())) g.visto = agora;
  const sai = escolheSaida([...guarda], limite, agora, fora).slice(0, LIMITE.porVez);
  for (const g of sai) {
    const t = g.ref.deref(), im = t?.image; if (!t || !guarda.has(g) || !(im instanceof HTMLImageElement)) continue;
    if (g.r) { // guarda já no tamanho reduzido: ao voltar, abre rápido e ocupa o mesmo que antes
      const novo = await menor(im, g.r); if (!novo || t.image !== im || !guarda.has(g)) continue; t.source.data = novo;
    }
    t.dispose(); contas.soltas++; t.onUpdate = () => { t.onUpdate = null; contas.reabertas++; anota(t, 0); };
  }
  return sai.length;
}

function leve(parser) {
  const orig = parser.loadImageSource, arq = parser.options.arquivoLeve || '', { grande, miudo } = TETOS[nivelAtual()], teto = MIUDOS.test(arq) ? miudo : grande;
  let cor = null; const feitas = {};
  parser.loadImageSource = function (i, loader) {
    const def = this.json.images[i]; if (def.bufferView === undefined || !/png|jpe?g|webp/i.test(def.mimeType || '')) return orig.call(this, i, loader);
    if (feitas[i]) return feitas[i].then(t => { const c = t.tex.clone(); soltaDepois(c, t.blob); return c; });
    const p = feitas[i] = this.getDependency('bufferView', def.bufferView).then(buf => vez(async () => {
      const blob = new Blob([buf], { type: def.mimeType }), m = medida(new Uint8Array(buf)); cor ||= imagensDeCor(this.json);
      const r = m ? reduz(m[0], m[1], teto[cor.has(i) ? 0 : 1]) : { n: 0 };
      const tex = new Texture(await abre(blob, r, loader.isImageBitmapLoader === true)); tex.needsUpdate = true; tex.userData.mimeType = def.mimeType; if (r.n) tex.userData.reduzida = r.n;
      contas.imagens++; if (r.n) contas.reduzidas++; soltaDepois(tex, blob); return { tex, blob };
    }));
    return p.then(t => t.tex);
  };
  /* terminado o modelo, larga o arquivo inteiro (a geometria já tem a sua cópia; ninguém no jogo usa o parser depois) */
  parser.soltaArquivo = () => { for (const k in feitas) delete feitas[k]; const bin = parser.extensions?.KHR_binary_glTF; if (bin) bin.body = null; parser.cache.removeAll(); };
  return { name: 'MOD477_imagens_leves' };
}

const P = GLTFLoader.prototype;
if (!P.imagensLeves) {
  P.imagensLeves = true; const load = P.load, parse = P.parse;
  P.load = function (url, ...r) { const eu = Object.create(this); eu.arquivoLeve = decodeURIComponent(String(url).split(/[?#]/)[0].split('/').pop()); return load.call(eu, url, ...r); };
  P.parse = function (data, caminho, pronto, erro) { const eu = Object.create(this), nome = this.arquivoLeve; eu.pluginCallbacks = [...this.pluginCallbacks, parser => { parser.options.arquivoLeve = nome; return leve(parser); }];
    return parse.call(eu, data, caminho, g => { try { pronto(g); } finally { g.parser?.soltaArquivo?.(); } }, erro); };
}
comum.faxina = faxina; comum.nivelAtual = nivelAtual;
