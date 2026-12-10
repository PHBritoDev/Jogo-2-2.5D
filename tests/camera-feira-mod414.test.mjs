import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');

test('Mod 414: conversa do Téo usa a câmera de banca com o herói na frente do balcão', () => {
  assert.ok(src.includes("if(label==='PERGUNTAR · TÉO'){stallMark(1);"), 'herói vai para a frente da banca');
  assert.equal((src.match(/two:true,side:1,stall:1/g) || []).length, 2, 'recusa e conversa usam a banca 1');
  assert.ok(/function stallCam\(i,dt\)/.test(src) && src.includes('stallCam(storyScene.stall,dt)'), 'câmera de banca ligada às falas');
  assert.ok(/function stallMark\(i\)[^\n]*if\(blockedAt\(x,z\)\)return;/.test(src), 'só move o herói para ponto livre');
});

test('Mod 414: câmeras das cenas da vila desviam de lona/postes e reindexam a cada cena', () => {
  assert.ok(/function storyStoryGuard|function storyClearCam\(st,/.test(src));
  assert.ok(src.includes('villageMeshIndex=null; // Mod 414'), 'reindexa obstáculos no início de cada cena');
  assert.ok(src.includes('const c=storyClearCam(cineDirector.step,px,py,pz,lx,ly,lz)'), 'storyCam consulta a câmera livre');
});

test('Mod 414: a mata segue noite depois de recarregar nos passos 2 e 3', () => {
  assert.ok(src.includes('act1Night=questStep===2||questStep===3'));
});
