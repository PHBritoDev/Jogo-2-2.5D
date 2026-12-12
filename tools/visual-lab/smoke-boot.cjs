'use strict';
/* CI enxuto (12/12/2026) — fumaça de boot que roda em TODA PR.
   Abre o jogo integrado no Chromium (SwiftShader, celular 844x390), espera o combate ficar pronto e falha
   só com erro real: exceção de página, erro de shader/WebGL, asset 4xx/5xx ou o jogo não ficar pronto.
   Os QAs pesados (visuais, desempenho, A/B) rodam por caminho, manualmente ou no QA diário. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const base=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4180',out=path.resolve(process.env.VISUAL_OUTPUT||'visual-lab-results','smoke-boot');
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist']});
  const r={ok:false,errors:[],assets:[],seconds:0};const t0=Date.now();
  try{
    const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();
    p.on('pageerror',e=>r.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|INVALID|compile|is not defined|TypeError|ReferenceError|SyntaxError/i.test(m.text()))r.errors.push(m.text());});
    p.on('response',x=>{if(x.status()>=400&&!/favicon/.test(x.url()))r.assets.push(x.status()+' '+x.url());});
    await p.goto(base+'/mundo-3d-prototype.html?testeEnemy1=1&debug3d=1&fullCombatQA=1',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForFunction(()=>window.SevenSinsDebug3D&&SevenSinsDebug3D.riteState&&SevenSinsDebug3D.riteState().ready,null,{timeout:240000});
    await p.waitForTimeout(4000);
    r.seconds=Math.round((Date.now()-t0)/1000);
    await p.screenshot({path:path.join(out,'boot.png'),timeout:60000});
    r.ok=!r.errors.length&&!r.assets.length;
  }catch(e){r.errors.push(String(e&&e.message||e));}
  finally{await b.close();}
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(r,null,2));
  console.log('SMOKE_BOOT',JSON.stringify(r));
  process.exit(r.ok?0:1);
})();
