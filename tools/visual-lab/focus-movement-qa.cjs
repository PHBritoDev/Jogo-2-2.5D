'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=path.resolve('visual-lab-results/focus-movement');fs.mkdirSync(dir,{recursive:true});
 const report={pass:false,phase:'launch',warnings:[],errors:[]};
 let browser,page,held=false,failed;
 const frameHero=async state=>page.evaluate(({p})=>{
  const d=SevenSinsDebug3D,from=[p[0]+1.1,p[1]+4.8,p[2]+4.6],to=[p[0],p[1]+.95,p[2]];
  // Use the same camera override API as the combat visual lab. The previous
  // camFix angle placed the QA camera outside the bridge rail and hid the hero.
  d.fly(from,to);d.render();
  return {method:'fly',from,to,cam:d.heroState().cam};
 },{p:state.p});
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  page=await browser.newPage({viewport:{width:1280,height:720}});
  page.on('pageerror',e=>report.errors.push('pageerror: '+e.message));
  report.phase='loading';
  await page.goto('http://127.0.0.1:4173/mundo-3d-prototype.html?debug3d=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>window.SevenSinsDebug3D?.combatStep&&document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:120000});
  report.phase='movement';
  report.start=await page.evaluate(()=>{const d=SevenSinsDebug3D,lane=d.motionLane();if(!lane)throw Error('no flat QA lane found');d.freeRoam();d.motionQA({x:lane.x,z:lane.z,enemyDistance:0});d.combatStep(.35,{fps:30,draw:false});return {...d.heroState(),qaLane:{x:lane.x,y:lane.y,z:lane.z}}});
  await page.keyboard.down('w');held=true;
  report.forward=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.5,{fps:30,draw:false});return d.heroState()});
  report.frameMoving=await frameHero(report.forward);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  report.phase='blur';
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  report.after=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.7,{fps:30,draw:false});return d.heroState()});
  report.frameAfterBlur=await frameHero(report.after);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  report.phase='visibilitychange';
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  report.last=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.3,{fps:30,draw:false});return d.heroState()});
  // Exercise the real page's keyboard binding while pointer lock switches A -> B.
  // A stale KeyW must not continue moving the hero without a new keydown.
  report.phase='pointerlock-switch';
  await page.keyboard.up('w');held=false;
  await page.evaluate(()=>{
    const canvas=document.querySelector('#scene');
    if(!canvas)throw Error('scene canvas absent');
    const other=document.createElement('canvas');
    other.id='a1-qa-second-lock-target';
    document.body.append(other);
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>window.__a1LockTarget});
    window.__a1LockTarget=canvas;
    document.dispatchEvent(new Event('pointerlockchange'));
  });
  await page.keyboard.down('w');held=true;
  report.lockBefore=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.4,{fps:30,draw:false});return d.heroState()});
  report.lockDuplicate=await page.evaluate(()=>{
    // Reproduce a duplicate keydown (repeat=false) arriving after the target
    // changes but before pointerlockchange; it must not rebind the held KeyW.
    window.__a1LockTarget=document.querySelector('#a1-qa-second-lock-target');
    const duplicate=new KeyboardEvent('keydown',{key:'w',code:'KeyW',bubbles:true,repeat:false});
    window.dispatchEvent(duplicate);
    document.dispatchEvent(new Event('pointerlockchange'));
    return {repeat:duplicate.repeat,isTrusted:duplicate.isTrusted};
  });
  report.lockAfter=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.8,{fps:30,draw:false});return d.heroState()});
  // The first simulation step includes normal deceleration from the last W frame.
  // Distinguish this short stopping distance from continued movement after release.
  report.lockDrift=Math.hypot(report.lockAfter.p[0]-report.lockBefore.p[0],report.lockAfter.p[2]-report.lockBefore.p[2]);
  report.lockSettled=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.5,{fps:30,draw:false});return d.heroState()});
  report.lockResidualDrift=Math.hypot(report.lockSettled.p[0]-report.lockAfter.p[0],report.lockSettled.p[2]-report.lockAfter.p[2]);
  const firstLockPass=report.lockDuplicate.repeat===false&&report.lockAfter.speed<.08&&report.lockSettled.speed<.08&&report.lockResidualDrift<.06;
  // Also test the reverse event order: pointerlockchange first, stale keydown second.
  await page.keyboard.up('w');held=false;
  await page.evaluate(()=>{window.__a1LockTarget=document.querySelector('#scene');document.dispatchEvent(new Event('pointerlockchange'))});
  await page.keyboard.down('w');held=true;
  report.lateLockBefore=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.4,{fps:30,draw:false});return d.heroState()});
  report.lateLockDuplicate=await page.evaluate(()=>{
    window.__a1LockTarget=document.querySelector('#a1-qa-second-lock-target');
    document.dispatchEvent(new Event('pointerlockchange'));
    const duplicate=new KeyboardEvent('keydown',{key:'w',code:'KeyW',bubbles:true,repeat:false});
    window.dispatchEvent(duplicate);
    return {repeat:duplicate.repeat,isTrusted:duplicate.isTrusted};
  });
  report.lateLockAfter=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.8,{fps:30,draw:false});return d.heroState()});
  report.lateLockSettled=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.5,{fps:30,draw:false});return d.heroState()});
  report.lateLockDrift=Math.hypot(report.lateLockSettled.p[0]-report.lateLockAfter.p[0],report.lateLockSettled.p[2]-report.lateLockAfter.p[2]);
  await page.keyboard.up('w');held=false;
  await page.keyboard.down('w');held=true;
  report.lateFresh=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.5,{fps:30,draw:false});return d.heroState()});
  report.lateFreshMotion=Math.hypot(report.lateFresh.p[0]-report.lateLockSettled.p[0],report.lateFresh.p[2]-report.lateLockSettled.p[2]);
  await page.keyboard.up('w');held=false;
  report.lateFreshStop=await page.evaluate(()=>{const d=SevenSinsDebug3D;d.combatStep(.5,{fps:30,draw:false});return d.heroState()});
  report.lateLockPass=report.lateLockDuplicate.repeat===false&&report.lateLockAfter.speed<.08&&report.lateLockSettled.speed<.08&&report.lateLockDrift<.06&&report.lateFreshMotion>.2&&report.lateFresh.speed>.08&&report.lateFreshStop.speed<.08;
  report.lockPass=firstLockPass&&report.lateLockPass;
  report.frameAfterPointerLock=await frameHero(report.lateFreshStop);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.evaluate(()=>SevenSinsDebug3D.fly(null));
  await page.keyboard.up('w');held=false;
  await page.evaluate(()=>{window.__a1LockTarget=null;document.dispatchEvent(new Event('pointerlockchange'));document.querySelector('#a1-qa-second-lock-target')?.remove()});
  report.drift=Math.hypot(report.last.p[0]-report.after.p[0],report.last.p[2]-report.after.p[2]);
  report.motion=Math.hypot(report.forward.p[0]-report.start.p[0],report.forward.p[2]-report.start.p[2]);
  report.inputPass=report.motion>.2&&report.after.speed<.08&&report.last.speed<.08&&report.drift<.06;
  report.pass=report.inputPass&&report.lockPass;
  report.phase='complete';
  if(!report.inputPass)throw Error('Movimento fantasma: tecla persistente ou estado não validado');
  if(!report.lockPass)throw Error('Pointer lock A->B manteve movimento após keydown duplicado');
 }catch(e){
  failed=e;report.errors.push('test: '+e.message);
 }finally{
  if(held&&page){try{await page.keyboard.up('w')}catch(e){report.errors.push('key release: '+e.message)}}
  if(browser){try{await browser.close()}catch(e){report.errors.push('browser close: '+e.message)}}
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));
 }
 if(failed)throw failed;
})().catch(e=>{console.error(e);process.exitCode=1});
