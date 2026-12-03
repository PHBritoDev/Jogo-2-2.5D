'use strict';
/** Mod 388 — QA real do painel ADM no jogo (PC, celular em pé, pequeno e paisagem): abas, estado dos botões liga/desliga,
 * mensagens das ações, painel contido na tela, sem scroll horizontal e sem erros de página.
 * Rodar: NODE_PATH=work/qa/node_modules node tools/visual-lab/adm-panel-qa.cjs
 * Servidor local na porta 4176, grava em work/evidence/adm-panel/. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4176',dir=path.resolve(process.env.VISUAL_OUTPUT||'work/evidence','adm-panel');
fs.mkdirSync(dir,{recursive:true});
async function main(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const data={screens:[],errors:[],checks:[]};
 try{
  for(const item of [{name:'pc',w:1440,h:900},{name:'mobile-small',w:360,h:800},{name:'mobile-portrait',w:393,h:852},{name:'mobile-landscape',w:852,h:393}]){
   const page=await browser.newPage({viewport:{width:item.w,height:item.h},deviceScaleFactor:1,isMobile:item.w<900,hasTouch:item.w<900});
   page.on('pageerror',e=>data.errors.push({screen:item.name,message:e.message}));
   await page.goto(root+'/mundo-3d-prototype.html?adm=1',{waitUntil:'domcontentloaded',timeout:60000});
   const toggle=page.locator('#adm-toggle');await toggle.waitFor({timeout:120000});
   await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true',item.name+' aberto');
   const panel=page.locator('#adm-content');assert.ok(await panel.isVisible(),item.name+' visível');
   const status=()=>page.locator('.adm-status').innerText();
   // Combate: liga/desliga com estado visível, Kill/Poderes respondem mesmo sem inimigos
   await page.locator('.adm-tab[data-tab="combate"]').click();
   const god=page.locator('#adm-god');await god.click();assert.equal(await god.getAttribute('aria-pressed'),'true',item.name+' Modo ADM ligado');
   assert.match(await status(),/Modo ADM ligado/);await god.click();assert.equal(await god.getAttribute('aria-pressed'),'false');
   const pause=page.locator('#adm-pause');await pause.click();assert.equal(await pause.getAttribute('aria-pressed'),'true');await pause.click();assert.equal(await pause.getAttribute('aria-pressed'),'false');
   await page.locator('#adm-kill').click();assert.match(await status(),/Nenhum inimigo|eliminado/);
   await page.locator('#adm-powers').click();assert.match(await status(),/inimigo|Poderes/);
   for(const k of ['d1','d2','d3','e4'])assert.ok(await page.locator('#adm-sum-'+k).isVisible(),item.name+' invocar '+k);
   const shot=async tab=>{await page.locator('.adm-tab[data-tab="'+tab+'"]').click();const b=await panel.boundingBox();
    const sc=await page.locator('.adm-scroll').evaluate(el=>({sw:el.scrollWidth,cw:el.clientWidth}));
    assert.ok(b&&b.x>=-1&&b.x+b.width<=item.w+1&&b.y>=-1&&b.y+b.height<=item.h+1,item.name+'/'+tab+' painel contido na tela');
    assert.ok(sc.sw<=sc.cw+2,item.name+'/'+tab+' sem scroll horizontal');
    const small=await page.locator('#adm-p-'+tab+' .adm-btn').evaluateAll(l=>l.filter(x=>{const r=x.getBoundingClientRect();return r.height<44||r.width<100;}).length);
    assert.equal(small,0,item.name+'/'+tab+' alvos de toque grandes');
    await page.screenshot({path:path.join(dir,item.name+'-'+tab+'.png'),timeout:60000});data.screens.push({name:item.name+'-'+tab,bounds:b});};
   await shot('combate');
   await shot('tp');for(const k of ['caverna1','caverna2','vale','cinzaria','invernalia'])assert.ok(await page.locator('#adm-tp-'+k).isVisible(),item.name+' TP '+k);
   await shot('dim');for(const k of ['bishop1','bishop2','bishop3','bishop4','greed'])assert.ok(await page.locator('#adm-dim-'+k).isVisible(),item.name+' dim '+k);
   await page.close();
  }
  assert.deepEqual(data.errors,[],'sem pageerrors');
  data.checks.push('4 resoluções × 3 abas: liga/desliga com estado, mensagens, painel contido, sem overflow, toque ≥ 44 px');
 }finally{fs.writeFileSync(path.join(dir,'resultado.json'),JSON.stringify(data,null,2));await browser.close();}
 console.log(JSON.stringify({screens:data.screens.map(x=>x.name),checks:data.checks,errors:data.errors}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
