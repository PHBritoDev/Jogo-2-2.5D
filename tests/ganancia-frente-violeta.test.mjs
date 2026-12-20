import assert from 'node:assert/strict';
import test from 'node:test';
import {createCorona} from '../greed-ultimate-corona3d.js';
import {measureRefuge} from '../greed-ultimate-atomic3d.js';

const three = process.env.COMBAT_THREE_DIR;
let T;
try { T = await import(three ? three+'/build/three.module.js' : 'three'); } catch {}
test('Mod 457 — a frente vista é a frente do dano, o refúgio recorta tudo e nada sobra no fim', {skip:!T && 'three ausente'},()=>{
 const scene=new T.Scene(),arena=measureRefuge(30,(x,z)=>Math.hypot(x,z)<=30,96,{x:14,z:-8}),centro={x:100,y:3,z:50};
 const c=createCorona(T,scene,arena,'low',centro),estrela=new T.Vector3(0,9,0),passo=(phase,progress,front,t)=>c.update({phase,progress,front},t,estrela);
 passo('charge',.5,0,1);assert.ok(c.audit().visivel&&c.audit().nova.casulo,'a estrela cresce no alto');assert.ok(c.audit().fios>0,'fios de energia');
 passo('detonate',.01,.4,1.1);assert.equal(c.audit().nova.ativas,1,'uma supernova');assert.equal(c.audit().nova.casulo,false);
 passo('detonate',.9,41.4,2);assert.equal(c.audit().frente,41.4);assert.equal(c.audit().nova.ativas,1,'não repete a explosão');
 const mascaras=[];scene.traverse(o=>{const u=o.material?.uniforms;if(u?.edge&&u?.normal)mascaras.push(u);});
 assert.equal(mascaras.length,2);assert.equal(mascaras[0].normal,mascaras[1].normal,'chão e parede usam a mesma linha do refúgio');assert.equal(mascaras[0].edge.value,arena.edge);
 passo('aftermath',.5,0,3);assert.equal(c.audit().fios,0);
 passo('idle',0,0,4);assert.equal(c.audit().visivel,false);assert.equal(c.audit().nova.ativas,0,'interrupção apaga a explosão');
 c.dispose();assert.equal(scene.children.length,0);
});
