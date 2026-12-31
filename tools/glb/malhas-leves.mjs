/**
 * Mod 571 — malhas leves para o celular. Lê os GLB do jogo e grava só a LISTA DE TRIÂNGULOS de uma versão simplificada
 * (os pontos continuam os do próprio modelo), em assets/leves/. Uma casa de 28 mil triângulos vira ~7 mil com ~20 KB.
 * Uso: node tools/glb/malhas-leves.mjs        (ferramentas em Projetos/_ferramentas-jogo)
 */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execSync } from 'node:child_process';
const F = process.env.FERRAMENTAS || path.resolve('..', '_ferramentas-jogo'), pega = async (p, a) => { for (const x of a) try { return await import(pathToFileURL(path.join(F, 'node_modules', p, x)).href); } catch (_) {} throw Error('falta ' + p); };
const { NodeIO } = await pega('@gltf-transform/core', ['dist/index.modern.js', 'dist/index.js']), { ALL_EXTENSIONS } = await pega('@gltf-transform/extensions', ['dist/index.modern.js', 'dist/index.js']), { MeshoptSimplifier: S, MeshoptDecoder, MeshoptEncoder } = await pega('meshoptimizer', ['index.js']);
await S.ready; await MeshoptDecoder.ready; await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
/** O herói e quem aparece de perto na tela inicial ficam inteiros. */
const INTEIROS = /Prota|assets\/entrada|assets\/loading|AsasHeroi|Espada|Terreno|^Npc.glb|AsasAnjo_leve|assets\/ui\/menu/i, MIN = 9000, SAI = 'assets/leves'; fs.mkdirSync(SAI, { recursive: true });
const lista = {}, linhas = [], arquivos = execSync('git -c core.quotepath=off ls-files "*.glb"', { encoding: 'utf8' }).split('\n').filter(f => f && !/^(work|tools)\//.test(f) && !INTEIROS.test(f));
for (const f of arquivos) { let d; try { d = await io.read(f); } catch (e) { linhas.push(f + ' PULOU ' + e.message.slice(0, 60)); continue; } const pele = new Set(d.getRoot().listNodes().filter(n => n.getSkin()).map(n => n.getMesh()));
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const I = p.getIndices(), P = p.getAttribute('POSITION'); if (!I || !P || p.getMode() !== 4 || p.listTargets().length) continue; const n = I.getCount() / 3; if (n < MIN) continue; const chave = P.getCount() + '_' + I.getCount(); if (lista[chave]) continue;
    const pos = new Float32Array(P.getCount() * 3); for (let i = 0, e = []; i < P.getCount(); i++) { P.getElement(i, e); pos.set(e, i * 3); } const idx = new Uint32Array(I.getArray()), viva = pele.has(m), alvo = f === 'Lua.glb' ? 9000 : Math.floor(Math.max(viva ? 9000 : 3000, n * (viva ? .5 : .25))) * 3; if (alvo > idx.length * .8) continue;
    const U = p.getAttribute('TEXCOORD_0'), uv = new Float32Array(P.getCount() * 2); if (U) for (let i = 0, e = []; i < U.getCount(); i++) { U.getElement(i, e); uv.set(e.slice(0, 2), i * 2); }
    const [r, erro] = S.simplifyWithAttributes(idx, pos, 3, uv, 2, [.6, .6], null, alvo, viva ? .008 : .01, []); if (r.length > idx.length * .66) { linhas.push(`${f} ${n} -> não cede`); continue; }
    const A = P.getCount() < 65536 ? new Uint16Array(r) : new Uint32Array(r), nome = chave + '.bin'; fs.writeFileSync(path.join(SAI, nome), Buffer.from(A.buffer, A.byteOffset, A.byteLength)); lista[chave] = r.length; linhas.push(`${f} ${m.getName()} ${n | 0} -> ${r.length / 3} erro ${erro.toFixed(4)}`); } }
fs.writeFileSync(path.join(SAI, 'lista.json'), JSON.stringify(lista)); console.log(linhas.join('\n')); console.log(Object.keys(lista).length, 'malhas,', (Object.entries(lista).reduce((s, [k, n]) => s + n * (parseInt(k) < 65536 ? 2 : 4), 0) / 1048576).toFixed(2), 'MB');
