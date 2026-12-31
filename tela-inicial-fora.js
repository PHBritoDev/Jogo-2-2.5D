/**
 * Mod 539 — a cena da tela inicial numa linha de trabalho separada (Web Worker + OffscreenCanvas).
 *
 * Medido: enquanto o mundo é montado por trás, a página para de 1 a 2 segundos por vez (relevo e plantas 2,0 s; gestos e imagens
 * 1,6 s). A cena era desenhada na mesma linha e congelava junto: "já na primeira tela do jogo tá meio lagado". Aqui fora ela
 * continua andando. Quem não aceita (navegador antigo) desenha na página, como antes.
 *
 * O mapa de nomes da página ("three") não vale dentro de um worker, então os nomes são trocados por endereços inteiros aqui.
 */
const NOMES = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"\n]+)\2/g;
/** Troca os nomes de um módulo pelos endereços que `acha` devolve; o que ele não conhece fica igual. */
export function trocaNomes(codigo, acha) { return codigo.replace(NOMES, (tudo, antes, aspa, nome) => { const u = acha(nome); return u ? antes + aspa + u + aspa : tudo; }); }
export const listaNomes = codigo => [...codigo.matchAll(NOMES)].map(m => m[3]);

const MAPA = () => { try { return JSON.parse(document.querySelector('script[type=importmap]').textContent).imports; } catch (_) { return {}; } };
const texto = async u => { const r = await fetch(u); if (!r.ok) throw Error(r.status + ' ' + u); return r.text(); };

/** Monta o módulo e os que ele pede como endereços `blob:`; `three` fica no endereço original (não importa ninguém). */
async function monta(url, mapa, feitos, lixo) {
  if (feitos.has(url)) return feitos.get(url);
  const p = (async () => {
    const codigo = await texto(url), novo = {};
    const inteiro = n => mapa[n] || (n.startsWith('three/addons/') ? mapa['three/addons/'] + n.slice(13) : /^\.{0,2}\//.test(n) ? new URL(n, url).href : null);
    for (const n of new Set(listaNomes(codigo))) { const u = inteiro(n); if (!u) continue; novo[n] = u === mapa.three ? u : await monta(u, mapa, feitos, lixo); }
    const b = URL.createObjectURL(new Blob([trocaNomes(codigo, n => novo[n])], { type: 'text/javascript' })); lixo.push(b); return b;
  })(); feitos.set(url, p); return p;
}
const TRABALHO = `self.HTMLImageElement ||= class {}; self.HTMLCanvasElement ||= class {};
self.Image ||= class { set src(_) { this.height = 1; queueMicrotask(() => this.onload?.()); } }; // o GLTFLoader só pergunta se o navegador abre webp; quem tem OffscreenCanvas abre
let cena = null; const antes = [];
onmessage = e => { if (cena) faz(e.data); else antes.push(e.data); };
const faz = ([o, ...v]) => { if (o === 'toca') postMessage(['toca', v[0], cena.toca(v[1], v[2])]); else cena[o]?.(...v); };
const diz = (o, v) => postMessage([o, v]);
self.addEventListener('unhandledrejection', e => diz('aviso', String(e.reason && e.reason.message || e.reason)));
(async () => { const p = await new Promise(ok => { onmessage = e => { if (e.data[0] === 'abre') { onmessage = f => { if (cena) faz(f.data); else antes.push(f.data); }; ok(e.data[1]); } }; });
  self.__nivelDeImagem = p.nivel; const { criaCena } = await import(p.modulo);
  cena = criaCena({ ...p, aoFalhar: err => diz('falhou', String(err && err.message)) }); for (const m of antes.splice(0)) faz(m);
  diz('pronta', await cena.promessa); })().catch(err => diz('falhou', String(err && err.message)));`;

export const podeFora = (g = globalThis) => typeof g.Worker === 'function' && typeof g.OffscreenCanvas === 'function' && typeof g.createImageBitmap === 'function' && 'transferControlToOffscreen' in (g.HTMLCanvasElement?.prototype || {});

/** Mesma conversa de `criaCena`, com o desenho do lado de fora. Rejeita antes de tocar na tela se algo não carregar. */
export async function criaCenaFora({ tela, save, leve, calmo, versao, nivel, aoFalhar = () => {} }) {
  const lixo = [], q = versao ? '?v=' + encodeURIComponent(versao) : '', base = new URL('./', import.meta.url).href;
  const modulo = await monta(new URL('./tela-inicial-cena3d.js' + q, base).href, MAPA(), new Map(), lixo), eu = URL.createObjectURL(new Blob([TRABALHO], { type: 'text/javascript' })); lixo.push(eu);
  const w = new Worker(eu, { type: 'module' }), medida = () => ({ w: tela.clientWidth || innerWidth, h: tela.clientHeight || innerHeight, dpr: devicePixelRatio || 1 });
  let fechada = false, n = 0; const esperas = new Map(), manda = (...v) => { if (!fechada) w.postMessage(v); };
  const promessa = new Promise(ok => {
    w.onmessage = ({ data: [o, v, x] }) => { if (o === 'toca') { esperas.get(v)?.(x); esperas.delete(v); } else if (o === 'pronta') { for (const u of lixo.splice(0)) URL.revokeObjectURL(u); ok(!!v); } else if (o === 'falhou') { aoFalhar(Error(v)); ok(false); } else console.warn('[tela inicial]', v); };
    w.onerror = e => { e.preventDefault?.(); aoFalhar(Error(e.message || 'worker')); ok(false); };
  });
  const fora = tela.transferControlToOffscreen(); w.postMessage(['abre', { tela: fora, save: { bishopsDefeated: save.bishopsDefeated, questStep: save.questStep, owned: [...save.owned || []], equippedSword: save.equippedSword }, leve, calmo, versao, nivel, base, medida: medida(), modulo }], [fora]);
  const mudou = () => manda('tamanho', medida()), some = () => manda('esconde', document.hidden); addEventListener('resize', mudou); document.addEventListener('visibilitychange', some);
  return { promessa, fora: true, olha: (x, y) => manda('olha', x, y), aproxima: k => manda('aproxima', k), toca: (x, y) => new Promise(ok => { if (fechada) return ok(null); esperas.set(++n, ok); manda('toca', n, x, y); }),
    fecha() { if (fechada) return; manda('fecha'); fechada = true; removeEventListener('resize', mudou); document.removeEventListener('visibilitychange', some); for (const f of esperas.values()) f(null); setTimeout(() => w.terminate(), 400); } };
}
