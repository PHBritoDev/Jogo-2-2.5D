import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { iconSvg } from '../shop-icons3d.js';
const raiz = new URL('../', import.meta.url), le = f => readFileSync(new URL(f, raiz), 'utf8');

test('as seis artes existem, são leves e estão em uso', () => {
  const uso = le('menus-vivos.css') + le('loja.css') + le('mundo-3d-prototype.js') + ['casaco', 'pergaminho', 'conquista'].map(n => iconSvg('arte_' + n)).join('');
  let soma = 0; for (const n of ['fundo', 'casaco', 'pergaminho', 'conquista', 'desconhecido', 'selada']) {
    soma += statSync(new URL('assets/ui/artes/' + n + '.webp', raiz)).size; assert.ok(uso.includes('assets/ui/artes/' + n + '.webp'), n);
  }
  assert.ok(soma < 500000, 'as artes pesam ' + soma);
});
test('criatura não registrada mostra o livro fechado, sem entregar quem é', () => assert.match(le('mundo-3d-prototype.js'), /v\.known\?e\.img:'assets\/ui\/artes\/desconhecido\.webp'/));
