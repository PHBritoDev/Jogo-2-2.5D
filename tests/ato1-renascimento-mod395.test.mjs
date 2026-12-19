// Mod 395 — Ato I reescrito: falas curtas, a Pessoa Misteriosa (Sandra) aliada no Guardião, continuidade com o Ato IV.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as A from '../act1-flow.js';

const scenes = ['vendorScene', 'forestFirstScene', 'forestSecondScene', 'cageScene', 'faintScene', 'massacreScene', 'feedingScene', 'holeScene', 'wardenIntroScene', 'wardenDefeatScene', 'vhazraelIntroScene', 'vhazraelDefeatScene', 'afterVhazraelScene'];
test('falas curtas e naturais (nenhuma passa de 2 linhas de legenda)', () => {
  for (const k of scenes) for (const s of A[k]()) if (s.type === 'say') assert.ok(s.text.length <= 125, `${k}: ${s.text}`);
});
test('a mulher misteriosa atravessa o ato: presença na floresta, aliada no Guardião, pergunta no final', () => {
  const t = k => JSON.stringify(A[k]());
  assert.match(t('faintScene'), /capa vermelha/); assert.match(t('wardenDefeatScene'), /mulher de vermelho/); assert.match(t('afterVhazraelScene'), /Mira/);
  assert.match(A.ACT1_ALLY.leave, /Meu nome é Mira\./, 'Mod 407: ela diz o nome ao sair (BIBLIA.md)');
  assert.ok(!/Sandra/.test(scenes.map(t).join('')) && !/Sandra/.test(A.ACT1_ALLY.name + A.ACT1_ALLY.enter + A.ACT1_ALLY.leave), 'o nome só aparece no Ato VI');
  let dmg = 0; for (let h = 1; h <= Math.floor(60 / A.ACT1_ALLY.every); h++) dmg += A.act1AllyDamage(1000, h);
  assert.ok(dmg > 0 && dmg <= 300, `ajuda sem roubar a luta (${dmg}/1000)`);
  const act4 = fs.readFileSync(new URL('../act4-flow.js', import.meta.url), 'utf8');
  assert.match(act4, /saiu da escada/); // Mod 422: a Mira agora acompanha os Atos II e III; no IV o herói lembra da escada de Invernália
});
test('integração: aliada entra após a apresentação do Guardião e sai quando ele cai', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(w, /packNext\(\);setTimeout\(startAct1Ally,4200\)/); assert.match(w, /function wardenDown\(\)\{\n stopAct1Ally\(\)/); assert.match(w, /A porta do Bispo está aberta\.';vzTalk\.line\.show\(ACT1_ALLY\.name,ACT1_ALLY\.leave/, 'a despedida vem depois da cena, sem cobrir a fala');
  assert.match(w, /function updateAct1\(dt,now\)\{updateAct1Ally\(dt\);/);
});

test('moradores de Eldória nunca nascem no chão da dimensão (y −2000) se o GLB chegar durante o prólogo', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(w, /function eldoriaGroundAt\(x,z\)\{return terrain3D\.height\(x,z\);\}/);
  assert.match(w, /createMeshyNpcFactory\(\{THREE,GLTFLoader,cloneSkinned,groundHeightAt:eldoriaGroundAt\}\)/);
  assert.match(w, /waypoints,ground:eldoriaGroundAt,blocked/);
  assert.match(w, /villageTorchSites,\{ground:eldoriaGroundAt\}/);
});

test('Anjo-Guia celeste (Mod 396: modelo novo por decisão do criador): gemas azuis acendem e contorno tênue', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(w, /guideModel=imported;guideCelestialLook\(imported\);/);
  assert.match(w, /AnjoGuia396\.glb\?v=mod396-anjo2/, 'modelo novo do Mod 396');
  assert.match(w, /guideGlowTime\.value\+=dt;/);
});

test('relevo: musgo sem octógonos (decalque macio) e serras distantes com rocha e neve', async () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(!/mossGeo=new THREE\.SphereGeometry\(1,8,5\)/.test(w));
  assert.match(w, /mossGeo=new THREE\.PlaneGeometry\(2\.3,2\.3\)\.rotateX\(-Math\.PI\/2\)/);
  const r = fs.readFileSync(new URL('../eldoria-far-ridges3d.js', import.meta.url), 'utf8');
  assert.match(r, /segments = 360/); assert.match(r, /float snow = /); assert.match(r, /attribute float aArc/);
});

test('moradores homens vestidos (túnica, calça, cinto e botas) sem trocar o modelo', () => {
  const s = fs.readFileSync(new URL('../eldoria-meshy-npcs.js', import.meta.url), 'utf8');
  assert.match(s, /if\(sex==='man'&&!V\)dressVillager\(src,/ /* Mod 440: variações já vêm vestidas na textura */);
  assert.match(s, /vRest = position;/, 'regiões pela pose de repouso: a roupa não escorrega com a animação');
  assert.match(s, /float boots = /); assert.match(s, /float tunic = /);
});

test('combate aéreo: toda espada faz 3 cortes no ar e só então a descida; pousar zera a contagem', () => {
  const w = fs.readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(!/verticalVelocity<-\.6\?'plunge'/.test(w), 'atacar depois do ápice não mergulha mais direto');
  assert.match(w, /const mode=!grounded\?\(prota302\.airAttacks>=3\?'plunge':'air'\)/);
  assert.match(w, /airMode:\(\)=>prota302\.airAttacks>=3\?'plunge':'air'/);
  assert.match(w, /if\(!e\.def\?\.drive&&e\.mode==='air'\)prota302\.airAttacks\+\+;/);
  assert.match(w, /worldAudio\.land\(\);prota302\.airAttacks=0;/);
});

test('Mod 396 — história do Ato I: motivo pessoal, VHAZRAEL presente antes da luta, mistério do Anjo e consequências', async () => {
  const A = await import('../act1-flow.js');
  const all = [A.vendorScene(), A.forestFirstScene(), A.cageScene(), A.faintScene(), A.holeScene(), A.vhazraelIntroScene(), A.afterVhazraelScene()].flat();
  const t = all.filter(s => s.type === 'say').map(s => s.text).join('\n');
  // Mod 407: história "O Pão" (BIBLIA.md)
  for (const re of [/Garantia: Lira/, /O Bispo vai querer ver isso/, /cobro agora/, /Repassada ao oeste/, /por que eu voltei/, /comprei cada colheita/, /comecei a anotar/, /chegamos tarde/, /partia o último pão/])
    assert.match(t, re);
  assert.ok(!/Claro que seria nos esgotos/.test(t), 'sem piada logo depois da tragédia');
  assert.ok(A.cageScene().some(s => s.who === A.SPEAKERS.vhazrael), 'a voz do VHAZRAEL sai das crianças');
  for (const s of all) if (s.type === 'say') assert.ok(s.text.length <= 125, 'cabe em duas linhas da legenda: ' + s.text);
});
