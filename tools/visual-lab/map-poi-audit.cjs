'use strict';
const { chromium }=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const output=path.resolve('visual-lab-results/map-pois');fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 const results=[];
 try{
  // MAP_VIEW=desktop|mobile confere só uma tela (o CI roda as duas ao mesmo tempo); sem ela, as duas em sequência
  const telas=[['desktop',{width:1365,height:768}],['mobile',{width:844,height:390}]].filter(([n])=>!process.env.MAP_VIEW||n===process.env.MAP_VIEW);
  if(!telas.length)throw Error('MAP_VIEW desconhecida: '+process.env.MAP_VIEW);
  for(const [name,viewport] of telas){
   const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:name==='mobile',hasTouch:name==='mobile'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    // A returning campaign can open the map. The prologue intentionally captures input.
    localStorage.setItem('seven-sins-3d-graphics','low');
    localStorage.setItem('sevenSins3DCampaignV6',JSON.stringify({version:6,act1Rev:2,
     questStep:15,act1Sub:0,playerName:'Lia',awakeningSeen:true,actCardSeen:true,
     wardenDefeated:true,bishopsDefeated:2,vhazraelRewardClaimed:true,vorgazhekRewardClaimed:true}));
   });
   await page.goto('http://127.0.0.1:4173/mundo-3d-prototype.html?debug3d=1',{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:120000});
   const actual=await page.evaluate(async()=>{
    const mod=await import('./map3d.js');const state=mod.createMapState();
    const coliseu=mod.MAP_POIS.find(p=>p.name==='Coliseu da Ascensão');
    const arena=mod.MAP_POIS.find(p=>p.name==='Arena do Vale');
    const before=mod.discoverPois(state,coliseu.x,coliseu.z).map(p=>p.id);
    const after=mod.discoverPois(state,arena.x,arena.z).map(p=>p.id);
    const restored=mod.createMapState(mod.serializeMapState(state));
    mod.revealAround(state,coliseu.x,coliseu.z,45);
    mod.revealAround(state,arena.x,arena.z,30);
    const saved=JSON.stringify(mod.serializeMapState(state));
    localStorage.setItem(mod.MAP_STORE_KEY,saved);
    return {storeKey:mod.MAP_STORE_KEY,coliseu,arena,before,after,restored:[...restored.pois],saved,unique:new Set(mod.MAP_POIS.map(p=>p.id)).size===mod.MAP_POIS.length};
   });
   const saved=actual.saved;delete actual.saved;
   await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:actual.storeKey,value:saved});
   await page.reload({waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:120000});
   const button=page.getByRole('button',{name:'Abrir mapa (M)',exact:true});
   // sem placa de vídeo o clique espera de 10 a 22 s pelos primeiros quadros mesmo num PC bom; aqui se confere o mapa, não o FPS
   if(name==='mobile')await button.tap({timeout:90000});else await button.click({timeout:90000});
   await page.locator('#world-map').waitFor({state:'visible',timeout:60000});
   await page.screenshot({path:path.join(output,'map-'+name+'.png'),timeout:90000});
   const ok=actual.unique&&actual.coliseu.id!==actual.arena.id&&actual.before.includes(actual.coliseu.id)&&actual.after.includes(actual.arena.id)&&actual.restored.includes(actual.coliseu.id)&&actual.restored.includes(actual.arena.id);
   results.push({name,ok,actual,errors});
   await page.close();
  }
 }finally{await browser.close();}
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(results,null,2));
 if(results.some(r=>!r.ok||r.errors.length)){console.error(JSON.stringify(results,null,2));process.exitCode=1;}else console.log('Dois locais independentes no mapa: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
