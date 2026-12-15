// Mod 426 — Sandra/Mira: o modelo que o criador fez no Meshy (tarefa 01a1c87d), montado por tools/glb/bake-sandra-meshy.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const file=readFileSync(new URL('./Sandra-meshy.glb',import.meta.url));
const jsonLength=file.readUInt32LE(12);
const doc=JSON.parse(file.subarray(20,20+jsonLength));
const bin=file.subarray(28+jsonLength);
const components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
function data(index){
 const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],n=components[a.type];
 const sizes={5120:1,5121:1,5123:2,5125:4,5126:4},size=sizes[a.componentType];
 const read={5120:'readInt8',5121:'readUInt8',5123:'readUInt16LE',5125:'readUInt32LE',5126:'readFloatLE'}[a.componentType];
 assert.ok(read,`tipo de accessor suportado: ${a.componentType}`);
 return Array.from({length:a.count},(_,i)=>Array.from({length:n},(_,k)=>bin[read]((v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||size*n)+k*size)));
}
const prim=doc.meshes[0].primitives[0];
const src=readFileSync(new URL('./mundo-3d-prototype.js',import.meta.url),'utf8');
test('Sandra: GLB autocontido, leve para celular (< 5 MB) e com texturas JPEG',()=>{
 assert.equal(file.readUInt32LE(0),0x46546c67);assert.equal(file.readUInt32LE(4),2);assert.equal(file.readUInt32LE(8),file.length);
 assert.ok(file.length<5*1024*1024,`${file.length} bytes`);assert.ok(doc.buffers.every(b=>!b.uri));
 assert.equal(doc.images.length,3);assert.ok(doc.images.every(i=>i.mimeType==='image/jpeg'&&Number.isInteger(i.bufferView)));
});
test('Sandra: malha com pesos normalizados e peso de balanço (_SWAY) para cabelo e roupa',()=>{
 const positions=data(prim.attributes.POSITION),weights=data(prim.attributes.WEIGHTS_0),joints=data(prim.attributes.JOINTS_0),sway=data(prim.attributes._SWAY);
 assert.equal(positions.length,weights.length);assert.equal(sway.length,positions.length);
 let loose=0;for(let i=0;i<positions.length;i++){assert.ok(positions[i].every(n=>Number.isFinite(n)&&Math.abs(n)<3));assert.equal(weights[i].reduce((a,b)=>a+b,0),255);assert.ok(joints[i].every(j=>j<doc.skins[0].joints.length));if(sway[i][0]*sway[i][1]>255*64)loose++;}
 // cabelo comprido, saia e mangas: boa parte da malha balança; corpo, rosto e pernas ficam presos
 assert.ok(loose>positions.length*.25&&loose<positions.length*.8,`${loose}/${positions.length}`);
});
test('Sandra: esqueleto humanoide e todos os clipes da campanha',()=>{
 const bones=doc.skins[0].joints.map(j=>doc.nodes[j].name);
 for(const b of ['Hips','Spine','Chest','UpperChest','Neck','Head','LeftUpperArm','LeftLowerArm','LeftHand','RightUpperArm','RightLowerArm','RightHand','LeftUpperLeg','LeftLowerLeg','LeftFoot','LeftToes','RightUpperLeg','RightLowerLeg','RightFoot','RightToes'])assert.ok(bones.includes(b),b);
 const names=doc.animations.map(a=>a.name);
 for(const n of ['idle','walk','run','attack','combo','cast','dodge','dead','hit'])assert.ok(names.includes(n),n);
 for(const a of doc.animations)assert.ok(a.channels.length>=20,a.name);
});
test('Sandra: o jogo usa só o modelo novo (Misteriosa e Sandra-rig removidos)',()=>{
 assert.match(src,/RIG_DEFS\.rival=\{file:'\.\/Sandra-meshy\.glb\?v=mod426'/);
 assert.match(src,/prepareSandraMeshy\(model\)/);assert.match(src,/onFoeClone/);
 assert.doesNotMatch(src,/Misteriosa-rig|Sandra-rig|addSandraClue|sandra-materials/);
 for(const f of ['./Misteriosa-rig.glb','./Sandra-rig.glb','./sandra-materials.js','./sandra-test.html'])assert.ok(!existsSync(new URL(f,import.meta.url)),f);
 assert.doesNotMatch(readFileSync(new URL('./galaxies-cinematic-models.js',import.meta.url),'utf8'),/Misteriosa-rig/);
});
