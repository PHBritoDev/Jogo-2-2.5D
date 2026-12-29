import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Enemy1Squad, E1 } from './enemy1-squad3d.js';

const src = fs.readFileSync(new URL('./mundo-3d-prototype.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('./mundo-3d-prototype.html', import.meta.url), 'utf8');

test('encontros Enemy1 viram esquadra simultânea; outros tipos seguem o pacote antigo', () => {
  assert.match(src, /squad:\(rigName==='enemy1'\|\|rigName==='demonio2'\)&&!SQUAD_LEGACY/);
  assert.match(src, /if\(pack&&pack\.squad\)\{if\(!squadOn\)startSquadPack\(\);return;\}/);
  assert.match(src, /if\(pack\.squad\)return true;/, 'packHandleDefeat não fecha o encontro por inimigo');
  assert.match(src, /function finishSquad\(\)[\s\S]{0,900}const done=P&&P\.onDone;pack=null;packFinishing=true;/, 'onDone só depois de todos caírem');
  assert.match(src, /P\.index\+\+;if\(P\.onEach\)P\.onEach\(P\.index\)/, 'onEach por inimigo derrotado');
  for (const rig of ['demonio3', 'enemy4', 'bandit']) assert.match(src, new RegExp(`startPack\\(\\{rig:'${rig}'`));
});

test('o inimigo legado vira procurador do foco: IA e kit antigos desligados, dano repassado', () => {
  assert.match(src, /function updateEnemyAI\(dt\)\{\n if\(squadOn\)return;/);
  assert.match(src, /function updateFoeKit\(dt\)\{\n if\(swordTraining\|\|squadOn\)return;/);
  assert.match(src, /const lost=squadProxy\.hp-enemyHP;/);
  assert.match(src, /function advanceAfterEnemyDefeat\(\)\{if\(squadOn\|\|performance\.now\(\)<squadSwallowUntil\)return;/);
  assert.match(src, /updateSquadCombat\(dt,now\);updateKitHold\(dt\);admBossPowersTick\(dt\);if\(!admFreezeNearby\)updateEnemy1Lab\(dt\);if\(!admFreezeNearby\)updateEnemyAI\(dt\);/);
});

test('golpe, projéteis e magias em área alcançam os outros atores; colisão com o herói', () => {
  assert.match(src, /onEnemyDamaged\(dmg,crit\);if\(squadOn\)squadCleave\(dmg\);/);
  assert.match(src, /if\(squadOn&&!p\.hit&&squadProjectileHit\(p\)\)p\.life=0;/);
  assert.match(src, /function squadAreaRadius\(\)/);
  assert.match(src, /if\(squadBlocks\(x,z\)\)return true;/);
});

test('MIRAR alterna entre inimigos; laboratório isolado do progresso', () => {
  assert.match(src, /if\(squadOn&&lockOnActive&&squadCycleFocus\(\)\)return;/);
  assert.ok(src.includes("ENEMY2_LAB=new URLSearchParams(location.search).has('testeEnemy2'),ENEMY3_LAB=") && src.includes('isolatedSwordStorage(window.localStorage,testAllSkills||ENEMY1_LAB||ENEMY2_LAB||ENEMY3_LAB||ENEMY4_LAB||VHAZRAEL_LAB)'));
  for (const b of ["B('1'", "B('2'", "B('4'", "B('GUARDIÃO'", "B('+ ALIADO'", "B('CLASH'"]) assert.ok(src.includes(b), b);
});

test('Mod visível e cache atualizado: marcador, loader, BUILD e index na mesma versão publicada', () => {
  const info=fs.readFileSync(new URL('./build-info.js',import.meta.url),'utf8');
  const version=Number(info.match(/export const MOD = (\d+);/)[1]);
  const build=info.match(/export const BUILD = '([^']+)';/)[1];
  assert.ok(version>=238,'versão não regride abaixo da Mod 238');
  assert.ok(build.startsWith('mod'+version+'-'),'build e mod correspondem');
  assert.match(html,/meta\.syncBuildMarker\(marker\)/);
  assert.match(html,/import\('\.\/mod181-loader\.js\?v='/);
  const loader=fs.readFileSync(new URL('./mod181-loader.js',import.meta.url),'utf8');
  const index=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
  assert.match(loader,/searchParams\.get\('v'\)/);
  assert.match(index,/nav\.worldURL\(params,meta\.BUILD\)/);
  assert.match(src,/syncBuildMarker\(document\.getElementById\('marker'\)\)/);
});

test('Mod 238: Enemy2 do Ato II em esquadra, mini-chefe com foice, ultimate genérico desligado na esquadra', () => {
  assert.match(src, /P\.rig==='demonio2'\?\(P\.profile==='miniboss2'\?'e2boss':'e2'\)/);
  assert.match(src, /source:k=>rigSource\((?:ehCobrador\(k\)\?k:)?k==='e2'\|\|k==='e2boss'\?'demonio2':k==='e3'\|\|k==='e3boss'\?'demonio3':k==='e4'\|\|k==='e4boss'\?'enemy4':k==='vhazrael'\?'bishop1':(?:k==='vorgazhek'\?'bishop2n':)?(?:k==='zarkhael'\?'bishop3n':)?(?:k==='veraxion'\?'bishop4n':)?(?:k==='greedA'\?'greed1n':k==='greedB'\?'greed2n':)?'enemy1'\)/);
  const ultStart=src.indexOf('function updateBossUltimates(dt,now){');
  const ultEnd=src.indexOf('\n}',ultStart);
  const ult=src.slice(ultStart,ultEnd);
  assert.match(ult,/tickTransientFx\(dt\);/);
  assert.match(ult,/const squadZarkUlt=bossUlt\.kind==='zarkhael6'&&!!zarkUlt&&isZarkhaelProfile\(encounterProfile\);/);
  assert.match(ult,/if\(squadOn&&!squadZarkUlt&&!kitSquadBishop\(\)\)\{if\(bossUlt\.kind\)endBossUlt\(\);return;\}/); // Mod 424: só os Bispos 2–4 (ultimates autorais) passam
  assert.match(src, /air:Math\.max\(0,player\.position\.y-terrainHeightAt/, 'salto sobre a onda do Colapso');
  for (const k of ["case 'surgir-tres':startPack({rig:'demonio2'", "case 'surgir-cinco':startPack({rig:'demonio2'", "case 'surgir-mini-chefe':startPack({rig:'demonio2',profile:'miniboss2'"]) assert.ok(src.includes(k), k);
  const rt = fs.readFileSync(new URL('./enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.match(rt, /kind === 'e2boss' \? buildInfernalScythe\(T\)/);
});

test('Guardião é bem mais resistente que o comum, sem virar esponja; comum na faixa 150–220', () => {
  assert.ok(E1.common.hp >= 150 && E1.common.hp <= 220);
  assert.ok(E1.warden.hp > E1.common.hp * 2 && E1.warden.hp < E1.common.hp * 3.5);
  const sq = new Enemy1Squad({ seed: 1 }); const [c, w] = sq.spawn([{ x: 0, z: 0 }, { x: 5, z: 0, kind: 'warden' }]);
  assert.ok(w.T.claws.hands > c.T.claws.hands && w.T.claws.r > c.T.claws.r && w.T.spiral.dmg > c.T.spiral.dmg && w.T.judgment.r > c.T.judgment.r, 'poderes derivados mais fortes');
  assert.ok(w.T.counter.chance > c.T.counter.chance, 'contra-magia mais competente no mini-chefe');
});

test('Mod 245/246/389: mini-chefe 3 no Demonio3.glb e Demônio 4/mini-chefe 4 no Demonio4.glb, em esquadra; líder do Ato IV também (Mod 445)', () => {
  assert.ok(src.includes("function e3SquadPack(rig,profile){return !SQUAD_LEGACY&&rig==='demonio3'&&(profile==='demon3'||profile==='miniboss3');}"));
  assert.ok(src.includes("function e4SquadPack(rig,profile){return !SQUAD_LEGACY&&rig==='enemy4'&&(profile==='demon4'||profile==='miniboss4'||profile==='leader4');}"));
  assert.ok(/const kind=P\.rig==='bishop1'\?'vhazrael':(?:P\.rig==='bishop2n'\?'vorgazhek':)?(?:P\.rig==='bishop3n'\?'zarkhael':)?(?:P\.rig==='bishop4n'\?'veraxion':)?(?:P\.rig==='greed1n'\?'greedA':)?P\.rig==='demonio2'\?/.test(src) && src.includes("P.rig==='enemy4'?(P.profile==='miniboss4'||P.profile==='leader4'?'e4boss':'e4'):P.rig==='demonio3'?(P.profile==='miniboss3'?'e3boss':'e3')"));
  assert.ok(src.includes('startPack({rig:k0.rig,profile:k0.perfil,mistura:W.foes'), 'Mod 500: o Capataz vem na última onda da estalagem');
  for (const k of ["startPack({rig:'demonio3',profile:'demon3'", "startPack({rig:'enemy4',profile:'miniboss4'", "startPack({rig:'enemy4',profile:'demon4'", "startPack({rig:'enemy4',profile:'leader4'"]) assert.ok(src.includes(k), k);
  assert.ok(!src.includes("startPack({rig:'enemy4',profile:'miniboss3'") && !src.includes("startPack({rig:'demonio3',profile:'miniboss4'"), 'mini-chefe usa o mesmo GLB do comum');
  assert.ok(src.includes("updateDayNight(dt);applySquadDim();"));
  assert.ok(src.includes("ENEMY4_LAB=new URLSearchParams(location.search).has('testeEnemy4')"));
  const rt = fs.readFileSync(new URL('./enemy1-squad-runtime3d.js', import.meta.url), 'utf8');
  assert.match(rt, /if\(a\.kind==='e3boss'\|\|a\.kind==='vhazrael'(?:\|\|a\.kind==='vorgazhek')?(?:\|\|a\.kind==='zarkhael')?(?:\|\|a\.kind==='veraxion')?\)attachKatana\(T,scene,b,a\.kind\);/); assert.match(rt, /a\.kind==='e3boss'\|\|a\.kind==='vhazrael'\?katanaPose:bossPose/);
  assert.match(rt, /if\(a\.kind==='e4'\|\|a\.kind==='e4boss'\)d4rt\.attach\(b,a\);/, 'Demônio 4: camada procedural (olhos, cauda, pontos do corpo)');
  assert.ok(src.includes("enemy4:{file:'./Demonio4.glb?v=mod389'") && !fs.existsSync(new URL('./Enemy4.glb', import.meta.url)) && !fs.existsSync(new URL('./jaw-sword3d.js', import.meta.url)), 'modelo antigo e Espada-Mandíbula removidos sem órfãos');
});

test('Mod 247: VHAZRAEL na esquadra dentro da dimensão, sem as moedas antigas, Extinção Orbital com controle devolvido; nenhum nome antigo', () => {
  assert.ok(src.includes("if(b.key==='bishop1'&&!SQUAD_LEGACY){pack={squad:true,dim:true,rig:'bishop1'"));
  assert.ok(!/ vhazrael:\{cd:8,run\(\)/.test(src), 'ataque de moedas removido do kit jogável');
  assert.ok(src.includes('function vzUpdateLock()') && /if\(vzCinematic\(\)\)\{vzCamRestore\(\);return;\}[\s\S]{0,240}renderer\.render\(scene,camera\);[\s\S]{0,160}vzCamRestore\(\);/.test(src));
  // Mod 320 (briefing §8): o meteoro não arranca mais i-frames/dash do herói; só o pós-acerto do CORPO não anula a explosão (dano separado)
  assert.ok(!src.includes("if(info.kind==='orbital'){playerInvulnerableUntil=0;dashRemaining=0;}"), 'regra antiga (sem ponto seguro) removida');
  assert.ok(src.includes("if(info.kind==='orbitalBlast'&&vzMeteorIframe&&playerInvulnerableUntil===vzMeteorIframe)playerInvulnerableUntil=0;"));
  for (const f of fs.readdirSync(new URL('./', import.meta.url))) { if (!/\.(m?js|html|md|json|css|txt)$/.test(f) || /^CLAUDE-/.test(f)) continue; const t = fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'); assert.ok(!/val[eé]rio/i.test(t), 'nome antigo em ' + f); }
});
