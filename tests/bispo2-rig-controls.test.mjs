import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const game=readFileSync(new URL('../mundo-3d-prototype.js',import.meta.url),'utf8');
const dimensions=readFileSync(new URL('../dimensions3d.js',import.meta.url),'utf8');
const rig=readFileSync(new URL('../vorgazhek3d.js',import.meta.url),'utf8');

test('ADM e campanha carregam o mesmo modelo, animações e espada do Bispo 2',()=>{
 assert.match(game,/RIG_DEFS\.bishop2n=\{file:VG_FILE,height:1\.4,roles:VG_ROLES/);
 assert.doesNotMatch(game,/bishop2:\{file:VG_FILE/);
 assert.match(game,/RIG_ATUAL=Object\.freeze\(\{bishop2:'bishop2n'/);
 assert.match(game,/if\(rigLoads\[canonicalName\]\)\{rigLoads\[name\]=rigLoads\[canonicalName\]\.then/);
 assert.match(game,/if\(canonicalName==='bishop2n'\)attachCosmicSword\(model\)/);
 assert.match(dimensions,/portrait: 'Vorgazhek-vs\.webp', rig: 'bishop2n'/);
 assert.match(rig,/VG_FILE = '\.\/NewBispo2_Otimizado\.glb\?v=mod400-bispo2'/);
 assert.doesNotMatch(game,/Bispo2-lod\.glb/);
 assert.equal(existsSync(new URL('../Bispo2-lod.glb',import.meta.url)),false);
 assert.equal(existsSync(new URL('../EspadaBispo2.glb',import.meta.url)),false);
});

test('clique esquerdo ataca uma vez no jogo, sem propagação ou clique involuntário na interface',()=>{
 assert.match(game,/lookArea\.addEventListener\('pointerdown',e=>\{[\s\S]{0,180}target\.closest\('button,a,input,select,textarea/);
 assert.match(game,/menuGate\|\|gamePaused\|\|cineActive\|\|dialogueOpen\|\|namePromptOpen\|\|awakeningActive\)return;[\s\S]{0,420}if\(combatStepNow\(\)\)action\('attack'\);else cliqueCalmo=/);/* Mod 572: na luta, golpe no aperto; fora dela, segurar só gira a câmera e o clique curto golpeia */
 assert.doesNotMatch(game,/if\(start&&e\.pointerType==='mouse'.{0,180}action\('attack'\)/);
 assert.match(game,/if\(e\.button===2\)\{e\.preventDefault\(\);action\('shield'\)/);
 assert.doesNotMatch(game,/e\.code==='KeyJ'/);
 assert.match(game,/e\.code==='KeyX'\)\{action\('attack'\)/);
 assert.match(game,/e\.code==='Space'\)\{e\.preventDefault\(\);action\('jump'\)/);
 assert.match(game,/e\.code==='ShiftLeft'\|\|e\.code==='ShiftRight'/);
 // MOD 427: Q = dash (pedido do criador), habilidade no 3 (Mod 546; R, B, V e 4 também); Tab troca alvo, E/F interagem
 assert.match(game,/if\(e\.code==='KeyQ'\)\{action\('dash'\)/);
 assert.match(game,/'KeyV','Digit3'[^{]*\{usaHabilidade\(\)/);
 assert.match(game,/if\(e\.code==='Tab'&&!e\.repeat\)/);
 assert.match(game,/if\(e\.code==='KeyE'\|\|e\.code==='KeyF'\|\|e\.key==='Enter'\)tryInteract\(\)/);
});
