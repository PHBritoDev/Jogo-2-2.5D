/**
 * Mod 571 — no celular, modelo pesado troca a lista de triângulos por uma simplificada (tools/glb/malhas-leves.mjs).
 * A lua tinha 82 mil triângulos e cada tocha 10 mil; na tela do celular a versão leve é igual. Os pontos, a pele e a pintura
 * são os do próprio modelo: só muda quais triângulos são desenhados. Sem o arquivo leve, fica o modelo inteiro.
 */
const PASTA = './assets/leves/'; let lista = null; const guardadas = new Map();
export const chaveDaMalha = g => g?.index && g.attributes?.position && !g.morphAttributes?.position ? g.attributes.position.count + '_' + g.index.count : '';
const pegaLista = () => (lista ||= fetch(PASTA + 'lista.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
const pega = k => { if (!guardadas.has(k)) guardadas.set(k, fetch(PASTA + k + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => parseInt(k) < 65536 ? new Uint16Array(b) : new Uint32Array(b)).catch(() => null)); return guardadas.get(k); };
export async function alivia(T, cena) {
  const L = await pegaLista(), feitas = new Set(), espera = [];
  cena.traverse(o => { const g = o.isMesh && o.geometry; if (!g || feitas.has(g)) return; feitas.add(g); const k = chaveDaMalha(g); if (!L[k]) return;
    espera.push(pega(k).then(a => { if (a && a.length === L[k]) g.setIndex(new T.BufferAttribute(a, 1)); })); });
  await Promise.all(espera); return espera.length;
}
/** Todo GLTFLoader do jogo passa por aqui antes de entregar o modelo. */
export function malhasLeves(T, GLTFLoader) {
  const P = GLTFLoader.prototype; if (P.__leves571) return; P.__leves571 = true; const antes = P.parse;
  P.parse = function (dados, caminho, ok, erro) { return antes.call(this, dados, caminho, g => { const segue = () => ok && ok(g); g?.scene ? Promise.race([alivia(T, g.scene), new Promise(r => setTimeout(r, 4000))]).then(segue, segue) : segue(); }, erro); };
}
