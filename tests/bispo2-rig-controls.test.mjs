import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const game=readFileSync(new URL('../mundo-3d-prototype.js',import.meta.url),'utf8');
const dimensions=readFileSync(new URL('../dimensions3d.js',import.meta.url),'utf8');

test('ADM e campanha carregam o mesmo rig atual de VORGAZHEK',()=>{
 assert.match(game,/bishop2:\{file:VG_FILE,height:1\.4,roles:VG_ROLES,inPlace:VG_IN_PLACE/);
 assert.match(game,/RIG_DEFS\.bishop2n=\{file:VG_FILE,height:1\.4,roles:VG_ROLES/);
 assert.match(dimensions,/portrait: 'Bispo2-ui\.webp', rig: 'bishop2n'/);
 assert.doesNotMatch(game,/Bispo2-lod\.glb/);
});

test('ataque do mouse ocorre somente na área de jogo e respeita bloqueios da cena',()=>{
 assert.match(game,/lookArea\.addEventListener\('pointerdown',e=>\{if\(e\.pointerType==='mouse'&&e\.button!==0\)return;[\s\S]{0,450}action\('attack'\)/);
 assert.match(game,/if\(playerHP<=0\|\|cineActive\|\|gamePaused\|\|dialogueOpen\|\|namePromptOpen\|\|awakeningActive\)return/);
 assert.match(game,/if\(e\.button===2\)\{e\.preventDefault\(\);action\('shield'\)/);
 assert.doesNotMatch(game,/e\.code==='KeyJ'/);
 assert.match(game,/e\.code==='KeyX'\)\{action\('attack'\)/);
});
