import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
const css=readFileSync(new URL('./hud3d.css',import.meta.url),'utf8');
const game=readFileSync(new URL('./mundo-3d-prototype.js',import.meta.url),'utf8');
test('atalho visível do DASH corresponde à tecla realmente programada',()=>{
 // MOD 391: Shift = esquiva (padrão de ação em 3ª pessoa; segurar continua correndo); F segue funcionando
 assert.match(game,/if\(e\.code==='ShiftLeft'\|\|e\.code==='ShiftRight'\)\{action\('dash'\)/);
 // Mod 508: no PC a esquiva não tem botão na tela; no toque o botão não mostra tecla
 const ordem=readFileSync(new URL('./hud-ordem.css',import.meta.url),'utf8');
 assert.match(ordem,/body\.hud-teclado #actions :is\(#jump,#dash,#run\)\{display:none!important\}/);
 assert.doesNotMatch(css,/ · SHIFT/);
});
