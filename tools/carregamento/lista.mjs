/** Mod 494 — grava abertura-lista.js: os módulos do jogo que o mundo importa ao abrir, para pedir todos juntos em vez de
 *  descobrir um pelo outro. Entrou módulo novo? `node tools/carregamento/lista.mjs`. Lista velha não quebra o jogo: o que
 *  faltar continua sendo descoberto lendo os arquivos, só que mais devagar. */
import fs from 'node:fs';
import { warmModuleGraph } from '../../module-warm.js';
const RAIZ = new URL('../../', import.meta.url), CASA = 'https://jogo.local/';
export const MARCA = '@BUILD@';
export async function modulos() {
  const lista = new Set(), le = async u => {
    const nome = u.startsWith(CASA) ? u.slice(CASA.length) : '', f = nome && new URL(nome.split('?')[0], RAIZ), ha = f && fs.existsSync(f);
    if (ha) lista.add(nome); // Three.js vem de outro endereço: o próprio mundo já o pede na primeira leva
    return { ok: !nome || ha, status: !nome || ha ? 200 : 404, text: async () => ha ? fs.readFileSync(f, 'utf8') : '' };
  };
  // mesma troca de endereço que o mod181-loader.js faz nos imports do mundo
  const mundo = fs.readFileSync(new URL('mundo-3d-prototype.js', RAIZ), 'utf8').replace(/\b(from\s+|import\s+)(['"])\.\/([a-z0-9-]+\.js)(?:\?[^'"]*)?\2/gi, (_, p, q, f) => p + q + CASA + f + '?v=' + MARCA + q);
  const w = await warmModuleGraph(mundo, CASA + 'mundo-3d-prototype.js?v=' + MARCA, { importMap: {}, fetchFn: le, tries: 1 });
  return { lista: [...lista].sort(), falhas: w.failures.map(f => f.url) };
}
if (process.argv[1] && /[\\/]lista\.mjs$/.test(process.argv[1])) {
  const { lista, falhas } = await modulos(); if (falhas.length) console.warn('não achei:', falhas);
  fs.writeFileSync(new URL('abertura-lista.js', RAIZ), '/** Gerado por tools/carregamento/lista.mjs (Mod 494). Não edite à mão. */\nexport const MARCA = \'' + MARCA + '\';\nexport const MODULOS = [\n' + lista.map(x => "'" + x + "'").join(',\n') + '\n];\n');
  console.log(lista.length, 'módulos');
}
