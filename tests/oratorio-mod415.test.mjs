import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HILL_MINER,ORATORY,ORATORY_FOES,ORATORY_TRIGGER,ORATORY_KEY,minerVisible,loadOratoryCleared,saveOratoryCleared} from '../hill-oratory3d.js';
import {SIDE_QUESTS} from '../sidequests3d.js';

const src=readFileSync(new URL('../mundo-3d-prototype.js',import.meta.url),'utf8');

test('mineiro aparece só depois da mina (passo 4, sub 1)',()=>{
  assert.equal(minerVisible(3,5),false);
  assert.equal(minerVisible(4,0),false);
  assert.equal(minerVisible(4,1),true);
  assert.equal(minerVisible(6,0),true);
});

test('oratório fica nas colinas entre a mina e o esgoto, com os cobradores perto do nicho',()=>{
  assert.ok(Math.hypot(ORATORY.x-HILL_MINER.x,ORATORY.z-HILL_MINER.z)>25);
  for(const [x,z] of ORATORY_FOES)assert.ok(Math.hypot(x-ORATORY.x,z-ORATORY.z)<ORATORY_TRIGGER);
});

test('oratório limpo persiste',()=>{
  const m=new Map();const ls={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};
  assert.equal(loadOratoryCleared(ls),false);saveOratoryCleared(ls);
  assert.equal(m.has(ORATORY_KEY),true);assert.equal(loadOratoryCleared(ls),true);
});

test('missão do santo pede o item do oratório ao mineiro',()=>{
  const q=SIDE_QUESTS.find(q=>q.id==='santo');
  assert.ok(q);assert.equal(q.giver,'MINEIRO');assert.equal(q.minStep,4);assert.deepEqual([q.goal.item,q.goal.count],['santo',1]);
});

test('luta do oratório não reabre a fala nem recomeça depois de limpa',()=>{
  assert.match(src,/showDialogue\(ORATORY_BARK,\(\)=>\{if\(oratoryCleared\)return;oratoryFight=performance\.now\(\);startPack/);
  assert.match(src,/performance\.now\(\)-oratoryFight>8000&&Math\.hypot\(ORATORY\.x-player\.position\.x,ORATORY\.z-player\.position\.z\)>ORATORY_TRIGGER\+20\)oratoryFight=0/);
  assert.match(src,/if\(hillMinerNear\(\)&&trySideQuestTalk\(HILL_MINER\.giver\)\)return;/);
});
