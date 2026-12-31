'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=path.resolve('visual-lab-results/dash-key');fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:1365,height:768}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173')+'/mundo-3d-prototype.html?debug3d=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>document.getElementById('loading')?.classList.contains('hidden')&&window.SevenSinsDebug3D?.combat315,null,{timeout:120000});
  const before=await page.evaluate(()=>{
   const D=window.SevenSinsDebug3D;D.freeRoam();D.combatStep(2,{fps:30,draw:false});
   return {content:getComputedStyle(document.querySelector('#dash .btn-label'),'::after').content,left:D.combat315().mob.dashLeft};
  });
  // Lê a recarga na hora da tecla: em máquina lenta ela já baixou quando o teste pergunta de fora (0,34 contra 0,35).
  await page.evaluate(()=>{window.__dashPico=0;const le=()=>{window.__dashPico=Math.max(window.__dashPico,window.SevenSinsDebug3D.combat315().mob.dashLeft);};window.addEventListener('keydown',()=>{le();queueMicrotask(le);const fim=performance.now()+1500,q=()=>{le();if(performance.now()<fim)requestAnimationFrame(q);};requestAnimationFrame(q);});});
  // Mod 427: o botão mostra Q, que faz a esquiva; o SHIFT continua valendo. As duas teclas são apertadas de verdade.
  const aperta=async tecla=>{await page.waitForFunction(()=>window.SevenSinsDebug3D.combat315().mob.dashLeft<.03,null,{timeout:30000});await page.evaluate(()=>{window.__dashPico=0;});await page.keyboard.press(tecla);await page.waitForFunction(()=>window.__dashPico>.35,null,{timeout:15000}).catch(()=>{});return page.evaluate(()=>window.__dashPico);};
  const q=await aperta('q'),shift=await aperta('Shift');
  const ok=before.content.replace(/"/g,'')==='Q'&&before.left<.03&&q>.35&&shift>.35;
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({ok,before,q,shift,errors},null,2));
  if(!ok)throw Error('O botão da esquiva não corresponde às teclas: '+JSON.stringify({before,q,shift}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
