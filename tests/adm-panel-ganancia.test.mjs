// Mod 388 — painel ADM reorganizado: Combate (Modo ADM, Pausa, Kill, Poderes, invocar Demônio 1/2/3/4), Teleporte
// (Caverna Ato 1/2, Vale, Cinzária, Invernália) e Dimensões (Bispos 1–4 e Ganância). Nada grava save nem muda a história.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADM_RANGE, ADM_POWER_KITS, ADM_SUMMONS, ADM_TELEPORTS, actorHasPowers, toggleActorPowers, togglePowersInRange } from '../adm-tools3d.js';
const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../adm-panel3d.js', import.meta.url), 'utf8');
const flow = readFileSync(new URL('../game-flow.js', import.meta.url), 'utf8');

test('painel ADM é condicional (?adm=1), único, separado do HUD e funciona sem ?debug3d', () => {
  assert.match(world, /if\(new URLSearchParams\(location\.search\)\.get\('adm'\)==='1'\)\{\n const mountAdm/);
  assert.match(ui, /if \(document\.getElementById\('adm-panel'\)\) return null/);
  assert.ok(!/SevenSinsDebug3D/.test(world.slice(world.indexOf('/** Painel ADM (Mod 388'), world.indexOf("if(new URLSearchParams(location.search).get('adm')==='1')"))), 'as ações não dependem da API de QA');
  assert.match(world, /function dimTestPanel\(\)\{[\s\S]*?get\('adm'\)==='1'\)return;/);
});

test('organização: 3 abas, só as ferramentas pedidas, alvos de toque grandes e folha inferior no celular em pé', () => {
  assert.match(ui, /ADM_TABS = Object\.freeze\(\[\['combate', '⚔ Combate'\], \['tp', '🧭 Teleporte'\], \['dim', '🌀 Dimensões'\]\]\)/);
  for (const t of ['Modo ADM', 'Pausa', 'Kill', 'Poderes', "'Demônio 1'", "'Demônio 2'", "'Demônio 3'", "['e4', 'Demônio 4']", 'Caverna Ato 1', 'Caverna Ato 2', 'Vale do Entardecer', 'Cidade do Vulcão', 'Cidade do Ato 3', 'I · VHAZRAEL', 'II · VORGAZHEK', 'III · ZAR’KHAEL', 'IV · VÉRAXION', 'V · GANÂNCIA'])
    assert.ok(ui.includes(t), t);
  for (const gone of ['ULTIMATE', 'Próxima fase', 'Mergulho', 'Quatro sóis', 'Relatório de carregamento', 'Laboratório', 'Rever abertura']) assert.ok(!ui.includes(gone), 'removido: ' + gone);
  assert.match(ui, /\.adm-btn\{width:100%!important;min-height:48px/); assert.match(ui, /\.adm-tab\{width:100%!important;min-height:44px/);
  assert.match(ui, /@media\(max-width:700px\) and \(orientation:portrait\)\{\s*#adm-panel\{left:0;right:0;top:auto;bottom:0/);
  assert.match(ui, /\.adm-btn\.toggle\[aria-pressed="true"\]/, 'liga/desliga mostram o estado no botão');
  assert.match(ui, /#cine:not\(\[hidden\]\) ~ #adm-panel\{visibility:hidden\}/, 'não cobre a abertura cinematográfica');
});

test('teleportes: saem de interiores, não mexem em progresso e recusam combate da história', () => {
  assert.deepEqual(Object.keys(ADM_TELEPORTS), ['caverna1', 'caverna2', 'vale', 'cinzaria', 'ato3', 'invernalia']);
  const f = world.slice(world.indexOf('function admTeleport(key){'), world.indexOf('function admSummon(k){'));
  assert.match(f, /if\(pack&&!pack\.lab\)return 'Termine/);
  assert.match(f, /enterSewer\(CELEIRO\.checkpoints\.entrance\)/); assert.match(f, /enterVolcano\(\)/); assert.match(f, /journeyTeleport\(key\)/); assert.match(f, /buildAct3World\(\);admPlace\(SC\.plaza\.x/);
  assert.ok(!/questStep\s*=|save3DProgress|act1Sub\s*=/.test(f), 'sem alterar etapa/save');
  assert.match(world, /function admLeaveInteriors\(\)\{\n if\(inSewer\)leaveSewer\(\);if\(inVolcano\)leaveVolcano\(\);if\(act3Void\)leaveAct3Void\(/);
});

test('invocar: Demônio 1/2/3/4 como encontro de laboratório (sem contar vitória na história)', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(ADM_SUMMONS).map(([k, v]) => [k, v.rig])), { d1: 'enemy1', d2: 'demonio2', d3: 'demonio3', e4: 'enemy4' });
  const f = world.slice(world.indexOf('function admSummon(k){'), world.indexOf('function admKill(){'));
  assert.match(f, /pack=\{lab:true,adm:true,squad:true/); assert.match(f, /startSquadPack\(\)/); assert.ok(!/questStep\s*=|save3DProgress/.test(f));
  assert.match(world, /if\(!P\.lab&&!P\.dim\)registerEnemyDefeat\([^;]*P\.profile,a\)/, 'pack de laboratório não registra vitória');
  assert.match(world, /if\(P&&P\.lab\)\{pack=null;enemy\.visible=false;enemyAlive=true;/, 'fim do encontro limpo');
});

test('pausa e Modo ADM alternam; vida infinita bloqueia dano, lava e completa a vida', () => {
  assert.match(world, /onPause:\(\)=>\{admFreezeNearby=!admFreezeNearby;/);
  assert.match(world, /onGod:\(\)=>\{admGod=!admGod;/);
  assert.match(world, /if\(whiteLease\.locked\)return false;\n if\(admGod\)return false;/);
  assert.match(world, /else if\(!admGod\)\{playerHP-=LAVA_RULES\.burnTick;/);
  assert.match(world, /if\(admGod&&playerHP>0&&playerHP<playerMaxHP\)playerHP=playerMaxHP;updatePlayerHud\(\);/);
  assert.match(world, /admFreezeNearby\?0:dt/); assert.match(world, /if\(!admFreezeNearby\)updateEnemyAI\(dt\)/);
});

test('Poderes: alterna por inimigo no alcance, restaura o kit original e ignora quem não tem poderes alternáveis', () => {
  assert.equal(ADM_RANGE, 15);
  const off = { kind: 'e2', alive: true, x: 0, z: 0, T: { kit: [], radius: .5, vortex: {} } };
  assert.equal(actorHasPowers(off), false); assert.equal(toggleActorPowers(off), 'on'); assert.deepEqual(off.T.kit, ADM_POWER_KITS.e2.kit); assert.ok(off.T.vortex, 'tuning preservado');
  assert.equal(toggleActorPowers(off), 'off'); assert.deepEqual(off.T.kit, []);
  const shared = { kit: undefined }, d1 = { kind: 'common', alive: true, x: 0, z: 0, T: shared };
  assert.equal(toggleActorPowers(d1), 'off'); assert.equal(shared.kit, undefined, 'nunca muda o tuning compartilhado da espécie');
  assert.equal(toggleActorPowers(d1), 'on'); assert.equal(d1.T, shared, 'volta exatamente ao original');
  const bishop = { kind: 'vorgazhek', alive: true, x: 0, z: 0, T: { kit: [] } };
  const far = { kind: 'e3', alive: true, x: 40, z: 0, T: { kit: [] } };
  assert.deepEqual(togglePowersInRange([bishop, far, { kind: 'e4', alive: true, x: 3, z: 0, T: { kit: [] } }], 0, 0), { on: 1, off: 0, skip: 1 });
  assert.deepEqual(far.T.kit, [], 'fora do alcance não muda');
  assert.match(world, /onPowers:admPowers/); assert.match(world, /togglePowersInRange\(squadSq\(\)\.actors\.filter\(a=>!ADM_BOSS_KINDS\.has\(a\.kind\)\),P\.x,P\.z,ADM_RANGE\)/);
  assert.match(world, /const ADM_BOSS_KINDS=new Set\(\['vorgazhek','zarkhael','veraxion','greedA','greedB'\]\)/, 'Bispos 2–4 e Ganância: poderes próprios (técnicas e ultimates) ligados pelo ADM');
  assert.match(world, /if\(gkForceTech\(s,a,t,n\)\)return true/); assert.match(world, /zkStartSpiral\(s,a,t\)/); assert.match(world, /vxStartThrow\(s,a,t\)/); assert.match(world, /updateSquadCombat\(dt,now\);updateKitHold\(dt\);admBossPowersTick\(dt\);/);
});

test('abertura cinematográfica: toca toda vez que se entra no jogo', () => {
  assert.match(flow, /get openingSeen\(\) \{ return false; \}/, 'Mod 388: a abertura toca toda vez');
});
