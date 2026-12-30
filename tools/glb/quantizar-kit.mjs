// Encolhe um kit de peças (junta vértices iguais e quantiza). Uso: node tools/glb/quantizar-kit.mjs entrada.glb saida.glb
import path from 'path';
import { createRequire } from 'module'; 
const F = path.resolve(process.env.FERRAMENTAS || '../_ferramentas-jogo', 'node_modules/@gltf-transform') + '/';
const { NodeIO } = createRequire(F)(F + 'core');
const X = createRequire(F)(F + 'extensions'), Fn = createRequire(F)(F + 'functions');
const [a, b] = process.argv.slice(2); const io = new NodeIO().registerExtensions(X.ALL_EXTENSIONS); const d = await io.read(a);
await d.transform(Fn.weld({}), Fn.prune({ keepAttributes: false }), Fn.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8 })); await io.write(b, d);
