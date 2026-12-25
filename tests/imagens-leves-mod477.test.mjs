import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { register } from 'node:module';
const raiz = new URL('../', import.meta.url), le = f => readFileSync(new URL(f, raiz), 'utf8');
const src = le('imagens-leves3d.js').replace(/^import \{ GLTFLoader \}.*$/m, 'class GLTFLoader { load() {} parse() {} }').replace(/^import \{ Texture \}.*$/m, 'class Texture {}');
const M = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
const imagem = (arq, i) => { const b = readFileSync(new URL(arq, raiz)), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), v = j.bufferViews[j.images[i].bufferView], o = 28 + n + (v.byteOffset || 0); return { j, u8: new Uint8Array(b.subarray(o, o + v.byteLength)) }; };

test('lê o tamanho de jpg, png e webp pelo cabeçalho, nos modelos de verdade', () => {
  assert.deepEqual(M.medida(imagem('Dragao-4k.glb', 0).u8), [4096, 4096]);
  assert.deepEqual(M.medida(imagem('ArvoreFloresta01.glb', 0).u8), [2048, 2048]);
  assert.deepEqual(M.medida(imagem('CasaEldoria01.glb', 0).u8), [2048, 2048]);
  assert.equal(M.medida(new Uint8Array(40)), null);
});
test('separa cor de relevo/brilho, também quando a imagem é webp', () => {
  for (const f of ['CasaEldoria01.glb', 'Demonio3.glb', 'Coelhinho.glb']) { const c = M.imagensDeCor(imagem(f, 0).j); assert.ok(c.size >= 1 && c.size < 3, f + ' ' + c.size); assert.ok(![...c].includes(undefined), f); }
});
test('só diminui, por metades, e nunca passa do teto', () => {
  assert.deepEqual(M.reduz(2048, 2048, 1024), { w: 1024, h: 1024, n: 1 }); assert.deepEqual(M.reduz(512, 1638, 1024), { w: 256, h: 819, n: 1 }); assert.deepEqual(M.reduz(256, 256, 1024), { w: 256, h: 256, n: 0 });
  for (const n of Object.values(M.TETOS)) for (const t of Object.values(n)) assert.ok(t[0] >= t[1]);
});
test('nível do aparelho: celular e PC sem placa usam o leve; placa dedicada mantém a cor cheia', () => {
  const n = M.nivelDeImagem; assert.equal(n({ toque: true, placa: 'Adreno 750' }), 'leve'); assert.equal(n({ memoria: 4, placa: 'NVIDIA GeForce GTX 970' }), 'leve'); assert.equal(n({ placa: 'Intel(R) UHD Graphics 620' }), 'leve');
  assert.equal(n({ placa: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 970)' }), 'cheia'); assert.equal(n({ ajuste: 'low', placa: 'RTX 4090' }), 'leve'); assert.equal(n({ ajuste: 'max', placa: 'RTX 4090' }), 'maxima'); assert.equal(n({ ajuste: 'max', toque: true }), 'cheia');
});
test('faxina só tira o que passa do limite e está fora de cena há tempo, o mais antigo primeiro', () => {
  const x = (visto, mb) => ({ visto, mb }), a = x(0, 20), b = x(10000, 20), c = x(195000, 20);
  assert.deepEqual(M.escolheSaida([c, b, a], 100, 200000, 90), []); assert.deepEqual(M.escolheSaida([c, b, a], 45, 200000, 90), [a]); assert.deepEqual(M.escolheSaida([c, b, a], 0, 200000, 90), [a, b]);
});
test('todo módulo que carrega modelo passa pelo carregador leve', () => {
  for (const f of readdirSync(raiz).filter(f => /\.js$/.test(f) && f !== 'imagens-leves3d.js')) { const s = le(f); if (/^import *\{ *GLTFLoader/m.test(s)) assert.match(s, /imagens-leves3d\.js/, f); }
});
test('textura assada: o limite de distância acompanha a imagem reduzida', async () => {
  const B = await import('../eldoria-baked-texture.js'), T = { ShaderChunk: { map_fragment: 'texture2D( map, vMapUv )', normal_fragment_maps: 'texture2D( normalMap, vNormalMapUv )' } };
  const m = r => { const x = { userData: {}, map: { userData: { reduzida: r } }, normalMap: { userData: {} }, customProgramCacheKey: () => 'k' }; B.clampBakedMaterial(T, x, 3.5); const s = { uniforms: {}, fragmentShader: '#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>' }; x.onBeforeCompile(s, { capabilities: { isWebGL2: true } }); return [s.fragmentShader, x.customProgramCacheKey()]; };
  const [a, ka] = m(1), [b, kb] = m(0); assert.match(a, /bakedLodCorte\( map, vMapUv, 1\.0 \)/); assert.match(a, /bakedLod\( normalMap/); assert.doesNotMatch(b, /bakedLodCorte\( map/); assert.notEqual(ka, kb);
});
