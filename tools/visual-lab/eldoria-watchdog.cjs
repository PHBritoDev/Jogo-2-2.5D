'use strict';
/**
 * Vigia diário do mapa (Mod 416). Antes: 10 fotos fixas de lugares antigos (tochas e caverna já
 * removidas), sempre "sucesso", ninguém olhava. Agora: percorre TODOS os pontos do mapa e abrigos
 * de map3d.js (a lista que o jogo usa), de dia, e só falha — com foto do lugar — quando acha um
 * problema objetivo:
 *  - erro de JavaScript ou GLB/JS que não carregou (HTTP >= 400);
 *  - herói nascendo dentro de colisão num abrigo (viagem rápida) ou no despertar (collisionAt);
 *  - herói caindo abaixo do chão ou câmera inválida;
 *  - tela quase toda preta/branca de dia;
 *  - custo de render acima do teto do celular (chamadas de desenho / triângulos).
 * Pontos sem problema não geram foto. Relatório: visual-lab-results/eldoria-watchdog/report.json.
 */
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),sharp=require('sharp');
const {analyzePixels}=require('./agent-policy.cjs');
const root=path.resolve(__dirname,'../..');
const out=path.resolve(root,'visual-lab-results/eldoria-watchdog');
fs.mkdirSync(out,{recursive:true});
const BUDGET={calls:+process.env.WATCHDOG_MAX_CALLS||650,tris:+process.env.WATCHDOG_MAX_TRIS||1600000};
const report={date:new Date().toISOString(),commit:process.env.GITHUB_SHA||'local',renderer:'Chromium SwiftShader, gráfico baixo, NÃO é Android físico',budget:BUDGET,status:'incomplete',problems:[],spots:[],errors:[]};
(async()=>{
 let browser;
 try{
  const {MAP_POIS,WAYSTONES}=await import(pathToFileURL(path.join(root,'map3d.js')).href);
  const spots=[...MAP_POIS.filter(p=>!p.secret),...WAYSTONES].filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z));
  browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:852,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  let pageErrors=[];
  page.on('pageerror',e=>pageErrors.push(String(e.message||e).slice(0,400)));
  page.on('response',r=>{if(r.status()>=400&&/\.(glb|js|mjs)(?:[?#]|$)/.test(r.url()))pageErrors.push('HTTP '+r.status()+' '+r.url().slice(0,160));});
  await page.addInitScript(()=>{try{localStorage.setItem('seven-sins-3d-graphics','low');}catch(e){}});
  await page.goto((process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173')+'/mundo-3d-prototype.html?debug3d=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>typeof window.SevenSinsDebug3D?.teleport==='function',null,{timeout:180000});
  await page.evaluate(()=>{const a=window.SevenSinsDebug3D;a.freeRoam();a.setHour&&a.setHour(11);});
  await page.waitForTimeout(4000);
  for(const s of spots){
   pageErrors=[];
   await page.evaluate(({x,z})=>{const a=window.SevenSinsDebug3D;a.teleport(x,z);a.view&&a.view(0,.12,5.5);},s);
   await page.waitForTimeout(2200);
   const st=await page.evaluate(({x,z})=>{const a=window.SevenSinsDebug3D,w=a.state(),blocked=!!a.collisionAt(x,z),cam=a.snapCam?a.snapCam():null,ground=a.ctx().terrainHeightAt(w.x,w.z);return{blocked,y:w.y,ground,cam,calls:w.calls,tris:w.triangles,quest:w.quest};},s);
   const png=await page.screenshot({animations:'disabled',timeout:60000});
   const raw=await sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true});
   const px=analyzePixels(raw.data,raw.info.width,raw.info.height,null);
   const flags=[];
   if(pageErrors.length)flags.push('erro_js:'+pageErrors[0]);
   // abrigos (sem kind) e o despertar são onde o herói aparece; os outros pontos marcam prédio, lago etc.
   if(st.blocked&&(!s.kind||s.id==='inicio'))flags.push('heroi_nasce_dentro_de_colisao');
   if(!(st.y>st.ground-1.2))flags.push('heroi_abaixo_do_chao');
   if(st.cam&&!st.cam.every(Number.isFinite))flags.push('camera_invalida');
   if(px.darkFraction>.97&&px.contrast<.03)flags.push('tela_preta_de_dia');
   if(px.brightFraction>.85)flags.push('tela_branca');
   if(st.calls>BUDGET.calls)flags.push('chamadas_de_desenho:'+st.calls);
   if(st.tris>BUDGET.tris)flags.push('triangulos:'+st.tris);
   const row={id:s.id,name:s.name,x:s.x,z:s.z,calls:st.calls,tris:st.tris,flags};
   if(flags.length){row.image=s.id+'.png';fs.writeFileSync(path.join(out,row.image),png);report.problems.push(row);}
   report.spots.push(row);
   console.log((flags.length?'PROBLEMA ':'ok ')+s.id+' calls='+st.calls+' tris='+st.tris+(flags.length?' '+flags.join(' | '):''));
  }
  report.status=report.problems.length?'problems':'clean';
  if(report.problems.length)process.exitCode=1;
 }catch(e){report.status='failed';report.errors.push(String(e.stack||e).slice(0,1700));process.exitCode=1;}
 finally{
  if(browser)await browser.close().catch(()=>{});
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  const md=['## Vigia do mapa — '+report.status,'',report.renderer,'','| ponto | chamadas | triângulos | problema |','|---|---|---|---|',...report.spots.map(r=>'| '+r.name+' | '+r.calls+' | '+r.tris+' | '+(r.flags.join('; ')||'—')+' |'),...report.errors.map(e=>'\n```\n'+e+'\n```')].join('\n');
  fs.writeFileSync(path.join(out,'resumo.md'),md);
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md+'\n');
 }
})();
