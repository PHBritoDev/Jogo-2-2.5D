import {makeJudgmentSeal} from './vhazrael-judgment-vfx3d.js';
import {bakeCombatClips} from './combat-rig3d.js';
import {BOSS_MOVES,bossPose,bossTraceContact,traceWindows} from './boss-choreography3d.js';
import { Enemy1Squad } from './enemy1-squad3d.js';
import { createDarkPowersVFX } from './enemy1-dark-vfx3d.js';
import { buildWardenScythe } from './warden-scythe3d.js';
import { impactDirector } from './vfx-impact3d.js';
import { volumeTrail } from './vfx-trail3d.js';
import { createChaosVFX } from './enemy2-chaos-vfx3d.js';
import { buildInfernalScythe } from './infernal-scythe3d.js';
import { createSakugaImpacts } from './sakuga-impact3d.js';
import './enemy2-squad3d.js';
import { stormDim } from './enemy3-squad3d.js';
import './enemy4-squad3d.js';
import { MINI } from './miniboss3d.js';
import { createMiniLook } from './miniboss-look3d.js'; // Mod 445 (C5): mini-chefes com golpes próprios, salto, escudo e diretor
import './vhazrael3d.js?v=mod395-ref';
import { createVhazraelVFX } from './vhazrael-vfx3d.js?v=mod395-ref';
import { createEnemy4VFX } from './enemy4-vfx3d.js';
import { createGreedArcanaVFX } from './greed-arcana-vfx3d.js';
import { createDashStreaks, DASH_COLORS, FEATHER_COLORS } from './dash-streak3d.js'; // Mod 389: dash novo + penas dos Bispos
import { COBRADORES } from './cobradores3d.js'; // Mod 481
import { NEW_DASH } from './enemy1-squad3d.js'; // Mod 389: vórtice, selos e portais da Ganância
import { createD4Runtime } from './demonio4-runtime3d.js';
import { createAbyssVFX } from './enemy3-abyss-vfx3d.js';
import { calibrateGrip, nativeMoveClips, inPlaceClip } from './vhazrael-rig3d.js';
import { vgGrip, vgMoveClips } from './vorgazhek3d.js'; // mesma URL do mundo-3d-prototype (uma instância do módulo)
import { zkGrip } from './zarkhael-squad3d.js';
import { vxGrip, vxMoveClips } from './veraxion-squad3d.js';
import { createVeraxionVFX } from './veraxion-vfx3d.js?v=mod333';
import { createVeraxionBloomVFX } from './veraxion-bloom-vfx3d.js?v=mod336'; // 21/11: Florescer Abissal (arcos radiais 3D)
import { createGreedRuntime } from './greed-runtime3d.js?v=mod342'; // 21/11: Ganância (3 fases, 4 armas, voo, sóis, abismo)
import { createZarkhaelSpiralVFX } from './zarkhael-spiral-vfx3d.js?v=mod332';
import { createZarkhaelBeastVFX } from './zarkhael-beast-vfx3d.js?v=mod336'; // 21/11: Fera dos Mil Olhos + cúpula rasgada
import { createVorgazhekVFX } from './vorgazhek-vfx3d.js?v=mod331';
import { createCrescentVFX } from './vorgazhek-crescent-vfx3d.js'; // Mod 424: Crescente do Eclipse (poder do Bispo 2)
import { attachAfterimages, tickAfterimages, clearAfterimages, disposeAfterimages, afterimageStats } from './vhazrael-afterimage3d.js';
import { clawMask, clawHeatMaterial, clawHeat } from './demonio3-vfx3d.js';
import { spinAngle } from './demonio2-combat3d.js';
import { attachKatana, poseKatana, poseCaster, poseCarry, katanaPose, KATANA_SCALE } from './enemy3-runtime3d.js';
/**
 * MOD 237 — corpo visual da esquadra Enemy1: um clone do Enemy1 por ator, com mixer, materiais (lampejo de dano
 * individual) e estado de animação próprios. Altura normalizada pelo esqueleto deformado (protocolo de escala GLB) e
 * escala de todos os nós restaurada depois do mixer. Mod 244: o Guardião usa garras presas às mãos, olhos
 * em brasa e materiais mais escuros. A lógica (enemy1-squad3d.js) decide; aqui só se desenha e se anima.
 *
 * MOD 238: várias espécies na mesma esquadra — ctx.source(kind) devolve o rig de cada uma (Enemy1 ou Enemy2), a altura
 * é normalizada por espécie, o mini-chefe Enemy2 empunha a Foice do Vulcão Sepultado e o VFX do Enemy2 (enemy2-chaos-vfx3d)
 * desenha os poderes dele.
 *
 * MOD 245: Enemy3 (rig Enemy3) e mini-chefe do Ato III (rig Enemy4, perfil miniboss3) com a Katana Dragão Carmim, poses
 * procedurais de conjuração (enemy3-runtime3d) e o VFX abissal (enemy3-abyss-vfx3d); clipe Dead nativo na morte.
 *
 * ctx: { T, scene, ground(x,z), blocked(x,z), los(ax,az,bx,bz), source(kind) → {model, actions}, clone(model),
 *   measure(model) → Box3, heroHeight(), damageTarget(id,dmg,info), event(type,data), pose?(root,kind,dur,yawFn) }
 */
const ROLE_SPEED = { idle: .38, walk: 1, run: 1.08, attack: 1, attack2: 1, cast: 1, block: 1, dash: 1, jump: 1 };
/* MOD 289: o rig pode trazer as próprias velocidades (Demonio1: respiração de ~5 s, roll/salto mais longos) */
export function createEnemy1SquadRuntime(ctx) {
  const T = ctx.T, scene = ctx.scene;
  const vfx = createDarkPowersVFX(T, scene, { ground: ctx.ground }), chaos = createChaosVFX(T, scene, { ground: ctx.ground });
  const _sock = new T.Vector3(); // MOD 377: soquete real (mão) para a origem dos projéteis
  const BOSSES = { warden: 1, e2boss: 1, e3boss: 1, e4boss: 1, vhazrael: 1, vorgazhek: 1, zarkhael: 1, veraxion: 1, greedA: 1, greedB: 1 }, E3K = { e3: 1, e3boss: 1, e4: 1, e4boss: 1, vhazrael: 1, vorgazhek: 1, zarkhael: 1, veraxion: 1 }, vgfx = createVorgazhekVFX(T, scene), vgCres = createCrescentVFX(T, scene), zkfx = createZarkhaelSpiralVFX(T, scene), zbfx = createZarkhaelBeastVFX(T, scene), vbfx = createVeraxionBloomVFX(T, scene), gkRT = createGreedRuntime(T, scene, { ground: (x, z) => ctx.ground(x, z), actors: () => squad ? squad.actors : [], calm: () => !!ctx.calm?.() }), vxfx = createVeraxionVFX(T, scene), vzfx = createVhazraelVFX(T, scene, { ground: ctx.ground }), abyss = createAbyssVFX(T, scene, { ground: ctx.ground }), ruin = createEnemy4VFX(T, scene, { ground: ctx.ground }), arcana = createGreedArcanaVFX(T, scene, { ground: ctx.ground }), dashFx = createDashStreaks(T, scene), d4rt = createD4Runtime(T);
  // impacto sakuga do Enemy2: casca agressiva, anéis irregulares, rachaduras no terreno ao longo do golpe, placas e pedras
  const sak = createSakugaImpacts(T, scene, { ground: ctx.ground, capacity: 8 });
  // VFX Engine 2.0 (Mod 236): impactos autoritativos (pressão, fragmentos, fissuras, poeira) e rastro volumétrico da espiral
  const impacts = impactDirector(T, scene, ctx.ground, { capacity: 6 }), trails = [0, 1, 2].map(() => ({ trail: volumeTrail(T, scene, 'violet', { capacity: 32, life: .55, radius: .55 }), id: null }));
  const _tp = new T.Vector3();
  let vzSlashSerial = 0;
const _v = new T.Vector3(), _v2 = new T.Vector3(), _q = new T.Quaternion(), _m = new T.Matrix4(), _box = new T.Box3();
  let squad = null, bodies = new Map(), time = 0, orbit = null; const smooth01 = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; const measuredBy = new Map();
  function measureSource(src) {
    let measured = measuredBy.get(src.model); if (measured) return measured;
    const probe = ctx.clone(src.model); probe.position.set(0, 0, 0); probe.rotation.set(0, 0, 0); probe.scale.copy(src.model.scale); { const arma = probe.getObjectByName('EspadaCobrador'); if (arma) arma.removeFromParent(); } probe.updateMatrixWorld(true);
    const b = ctx.measure(probe); let top = null; probe.traverse(o => { if (top === null && o.isBone && /(HeadTop_End|HeadEnd|head_end)$/i.test(o.name)) top = o.getWorldPosition(new T.Vector3()).y; });
    // altura até o topo da cabeça (as asas do Enemy1 não contam)
    measured = { h: Math.max(.5, (top !== null && top > b.min.y + .3 ? top : b.max.y) - b.min.y), minY: b.min.y }; measuredBy.set(src.model, measured); return measured;
  }
  /** Altura-alvo (topo da cabeça) por classe: comum ≈ a do herói (1,72–1,95 m), Guardião 1,22× o comum, sem virar gigante. */
  function heightFor(kind) { const hero = Math.max(1.4, Math.min(2.1, ctx.heroHeight() || 1.8)); const c = Math.min(1.95, Math.max(1.72, hero * .97)); return COBRADORES[kind] ? c * COBRADORES[kind].altura : MINI[kind] ? c * MINI[kind].height : kind === 'e2' ? c * 1.03 : kind === 'e3' ? c * 1.1 : kind === 'e4' ? c * 1.05 : kind === 'vhazrael' ? c * 1.22 : kind === 'vorgazhek' ? c * 1.16 : kind === 'zarkhael' ? c * 1.2 : kind === 'veraxion' ? c * 1.2 : kind === 'greedA' ? c * 1.22 : kind === 'greedB' ? c * 1.36 : c; }
  const combatCache=new Map();
  const warmedKinds = new Map();
  const miniLook = createMiniLook(T);
  function makeBody(a) {
    const src = ctx.source(a.kind); if (!src || !src.model) return null;
    const m = measureSource(src), model = ctx.clone(src.model); model.visible = true; model.position.set(0, 0, 0); model.rotation.set(0, 0, 0);
    const k = heightFor(a.kind) / m.h; model.scale.copy(src.model.scale).multiplyScalar(k); model.position.y = -m.minY * k;
    const mats = [];
    model.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      o.material = [].concat(o.material).map(mt => { const c = mt.clone(); if (mt.userData.cobrador) { c.onBeforeCompile = mt.onBeforeCompile; c.customProgramCacheKey = mt.customProgramCacheKey; } /* Mod 481: a cópia do material perde o tingimento */ if (a.kind === 'veraxion' && c.emissive) { c.emissive.setHex(0x2a0a24); c.emissiveIntensity = .5; if (c.map && !c.emissiveMap) c.emissiveMap = c.map; } if (a.kind === 'zarkhael' && c.emissive) { c.emissive.setHex(0x2a0a3a); c.emissiveIntensity = .55; if (c.map && !c.emissiveMap) c.emissiveMap = c.map; } /* missão 20/11: silhueta legível na Dimensão III */ if (a.kind === 'vorgazhek' && c.emissive) { c.emissive.setHex(0x1c1650); c.emissiveIntensity = .7; if (c.map && !c.emissiveMap) c.emissiveMap = c.map; } /* missão 19/11: o corpo novo é escuro e a Dimensão II também — brilho próprio contido (índigo) para a silhueta ler */ if (a.kind === 'e2boss') { if (c.color) c.color.multiplyScalar(.62); if (c.emissive) { c.emissive.setHex(0x2a0a02); c.emissiveIntensity = .5; } } if (a.kind === 'warden') { if (c.color) c.color.multiplyScalar(.5); if (c.emissive) { c.emissive.setHex(0x2a0306); c.emissiveIntensity = .55; } } if (a.kind === 'e3boss') { if (c.color) c.color.multiplyScalar(.7); if (c.emissive) { c.emissive.setHex(0x2a0208); c.emissiveIntensity = .45; } } if (a.kind === 'e4boss') { if (c.color) c.color.multiplyScalar(.68); if (c.emissive) { c.emissive.setHex(0x22041e); c.emissiveIntensity = .5; } } mats.push(c); return c; });
      if (o.material.length === 1) o.material = o.material[0]; });
    if (a.kind === 'common') for (const mt of mats) demonAura(mt); // Mod 315: aura violeta (contorno elétrico, não mancha preta)
    for (const mt of mats) if (mt.emissive) { mt.userData.e0 = mt.emissive.getHex(); mt.userData.i0 = mt.emissiveIntensity || 0; }
    const holder = new T.Group(); holder.add(model); holder.position.set(a.x, a.y, a.z); holder.rotation.y = a.yaw; scene.add(holder);
    /* A3 (Mod 462): o 1º corpo de cada tipo espera seus shaders (cópias de material com aura/brilho próprios) compilarem em segundo plano;
       desenhado na hora, o bando aparecia com 150–300 ms de tela parada. No máximo 0,7 s invisível, na entrada da luta. */
    if (ctx.compile) { let w = warmedKinds.get(a.kind); if (!w) { w = new Promise(res => { queueMicrotask(() => { try { Promise.resolve(ctx.compile()).then(res, res); } catch (e) { res(); } }); setTimeout(res, 700); }); w.then(() => { w.done = true; }); warmedKinds.set(a.kind, w); }
      if (!w.done) { holder.visible = false; w.then(() => { if (!(b && b.dead > 0)) holder.visible = true; }); } } // todos os corpos do tipo esperam a mesma compilação
    const scales = []; model.traverse(o => scales.push([o, o.scale.clone()]));
    const mixer = new T.AnimationMixer(model), acts = {};
    for (const [role, act] of Object.entries(src.actions || {})) { const clip = act && act.getClip && act.getClip(); if (clip) acts[role] = mixer.clipAction(clip); }
    const b = { timeScales: src.timeScales || null, hasDeath: !!src.nativeDeath, /* só rigs que pedem (Demonio1); Enemy2 etc. mantêm a queda procedural */ height:heightFor(a.kind), holder, model, mixer, acts, mats, scales, cur: null, rev: -1, flash: 0, dead: 0, hand: null, lhand: null, head: null, weapon: null, fall: 0, k };
    model.traverse(o => { if (!b.hand && /^(mixamorig)?RightHand$/i.test(o.name)) b.hand = o; if (!b.lhand && /^(mixamorig)?LeftHand$/i.test(o.name)) b.lhand = o; if (!b.head && /^(mixamorig)?Head$/i.test(o.name)) b.head = o; });
    if (COBRADORES[a.kind]) { b.fio = { base: model.getObjectByName('fio-base'), ponta: model.getObjectByName('fio-ponta'), rastro: COBRADORES[a.kind].rastro }; const v = 1 + ((parseInt(String(a.id).slice(1), 10) * 37) % 7 - 3) * .012; holder.scale.set(COBRADORES[a.kind].largura * v, v, COBRADORES[a.kind].largura * v); }
    if(a.kind==='common')attachDemonClaws(b);
    if(a.kind==='e3')attachD3(b); // Demonio3: brasa nas pontas das garras + pontos reais do rastro
    if(a.kind==='e2')attachD2(b); // Demonio2: pontos reais das mãos para as faixas de caos
    if(a.kind==='e2boss')attachScythe(b,a.kind);
    if(a.kind==='e4'||a.kind==='e4boss')d4rt.attach(b,a);if(a.kind==='e4'||a.kind==='e4boss'){b.d4claw=[];for(const sd of ['R','L']){let h=null,tp=null;b.model.traverse(o=>{if(o.isBone&&o.name===sd+'_Hand')h=o;if(o.isBone&&o.name===sd+'_Mid3')tp=o;});if(h&&tp)b.d4claw.push({side:sd,base:h,tip:tp});}} // Mod 389: Demônio 4 — olhos, cauda que mira, pontos do corpo
    if(a.kind==='e3boss'||a.kind==='vhazrael'||a.kind==='vorgazhek'||a.kind==='zarkhael'||a.kind==='veraxion')attachKatana(T,scene,b,a.kind);
    if(BOSS_MOVES[a.kind]){
      if(a.kind==='warden')attachClaws(b);
      if(a.kind==='vorgazhek'){ // missão 19/11: corpo novo — golpes nativos do NewBispo2_Otimizado.glb, empunhadura calibrada pela pose de guarda e traço da lâmina do mesmo clipe
        const clipOf=r=>src.actions?.[r]?.getClip?.()||null;
        if(!combatCache.has('vorgazhek')){const grip=vgGrip(T); // missão 20/11: empunhadura medida do Machado (haste no punho) e traço das DUAS lâminas + haste
          const clips=vgMoveClips(T,model,ctx.clone,r=>{const c=clipOf(r);return c?inPlaceClip(c,{vertical:r==='dash'}):null;},BOSS_MOVES.vorgazhek,grip,b.weapon.userData.edges);clips.__grip=grip;combatCache.set('vorgazhek',clips);}
        attachAfterimages(T,scene,b,ctx.clone);for(const [i,g] of (b.after?.ghosts||[]).entries())g.mat.color.setHex([0x1a1250,0x2c1a78,0x0e1a46][i%3]); // rastro índigo (não carmesim)
        b.grip=combatCache.get('vorgazhek').__grip;const jc=clipOf('jump');if(jc)acts.jump=mixer.clipAction(inPlaceClip(jc,{vertical:true}));
      }
      if(a.kind==='greedA'||a.kind==='greedB'){ // missão 21/11: Ganância — 4 armas (pares por mão), traço das DUAS mãos medido no próprio clipe
        const clipOf=r=>src.actions?.[r]?.getClip?.()||null;gkRT.attach(b,a);
        if(!combatCache.has(a.kind)){const grip=vxGrip(T),E=[[[0,.25,0],[0,1.0,0]],[[0,1.0,0],[.75,1.25,0]],[[0,1.0,0],[0,1.5,0]]],clips=vxMoveClips(T,model,ctx.clone,r=>{const c=clipOf(r);return c?inPlaceClip(c,{vertical:r==='dash'}):null;},BOSS_MOVES[a.kind],grip,E,E) /* 22/11: os MESMOS objetos de golpe do motor (o loader carrega greed-boss3d com ?v=BUILD; o import fixo ?v=mod342 era OUTRA instância e o traço/aimR nunca chegava ao golpe usado) */;clips.__grip=grip;combatCache.set(a.kind,clips);}
        b.grip=combatCache.get(a.kind).__grip;attachAfterimages(T,scene,b,ctx.clone);for(const [i,g] of (b.after?.ghosts||[]).entries())g.mat.color.setHex([0x5a0810,0x2a0a40,0x6a4a10][i%3]);
      }
      if(a.kind==='veraxion'){ // missão 20/11: NewBispo4.glb — duas espadas (A direita, B esquerda), traço das DUAS lâminas (e do pé no chute) do mesmo clipe
        const clipOf=r=>src.actions?.[r]?.getClip?.()||null;
        if(!combatCache.has('veraxion')){const grip=vxGrip(T),clips=vxMoveClips(T,model,ctx.clone,r=>{const c=clipOf(r);return c?inPlaceClip(c,{vertical:r==='dash'||r==='vx_lunge'}):null;},BOSS_MOVES.veraxion,grip,b.weapon.userData.edges,b.weapon2.userData.edges);clips.__grip=grip;combatCache.set('veraxion',clips);}
        attachAfterimages(T,scene,b,ctx.clone);for(const [i,g] of (b.after?.ghosts||[]).entries())g.mat.color.setHex([0x6a1030,0x3a1260,0x5a0a28][i%3]); // pós-imagem dupla: rubi e violeta
        b.grip=combatCache.get('veraxion').__grip;const bc=clipOf('back');if(bc)acts.back=mixer.clipAction(inPlaceClip(bc));
      }
      if(a.kind==='zarkhael'){ // missão 20/11: NewBispo3.glb — golpes nativos, foice com empunhadura medida (duas mãos) e traço da lâmina do mesmo clipe
        const clipOf=r=>src.actions?.[r]?.getClip?.()||null;
        if(!combatCache.has('zarkhael')){const grip=zkGrip(T),clips=vgMoveClips(T,model,ctx.clone,r=>{const c=clipOf(r);return c?inPlaceClip(c,{vertical:r==='dash'}):null;},BOSS_MOVES.zarkhael,grip,b.weapon.userData.edges,b.weapon.userData.head.toArray());clips.__grip=grip;combatCache.set('zarkhael',clips);}
        attachAfterimages(T,scene,b,ctx.clone);for(const [i,g] of (b.after?.ghosts||[]).entries())g.mat.color.setHex([0x3a0a5a,0x5a1240,0x1e0636][i%3]); // rastro violeta-rubro
        b.grip=combatCache.get('zarkhael').__grip;
      }
      if(a.kind==='vhazrael'){ // Mod 320: VHAZRAEL.glb — golpes NATIVOS (clipes reais), empunhadura calibrada e traço da lâmina do mesmo clipe
        const clipOf=r=>src.actions?.[r]?.getClip?.()||null;
        if(!combatCache.has('vhazrael')){const grip=calibrateGrip(T,model,ctx.clone,clipOf('idle')),wt=b.weapon?[b.weapon.userData.tipA.toArray(),b.weapon.userData.tipB.toArray()]:undefined;
          const clips=nativeMoveClips(T,model,ctx.clone,r=>{const c=clipOf(r);return c?inPlaceClip(c,{vertical:r==='dash'}):null;},BOSS_MOVES.vhazrael,grip,wt);clips.__grip=grip;combatCache.set('vhazrael',clips);}
        attachAfterimages(T,scene,b,ctx.clone); // Mod 320: rastro do dash
        b.grip=combatCache.get('vhazrael').__grip;const jc=clipOf('jump');if(jc)acts.jump=mixer.clipAction(inPlaceClip(jc,{vertical:true})); // o salto sobe pela física (airY), não pelo clipe
      }
      if(!combatCache.has(a.kind)){
        const ws=a.kind==='e3boss'?KATANA_SCALE:a.kind==='vhazrael'?1:1.12,specs=a.kind==='warden'?['RightHand','LeftHand'].map(hand=>({hand,points:[[0,.08,0],[0,.53,0]]})):[{hand:'RightHand',points:[b.weapon.userData.tipA.toArray().map(x=>x*ws),b.weapon.userData.tipB.toArray().map(x=>x*ws)]}];
        combatCache.set(a.kind,bakeCombatClips(T,model,ctx.clone,acts.idle?.getClip(),BOSS_MOVES[a.kind],a.kind==='e3boss'||a.kind==='vhazrael'?katanaPose:bossPose,specs));
      }
      for(const [id,clip]of Object.entries(combatCache.get(a.kind)))if(id!=='__grip')acts[id]=mixer.clipAction(clip);
      const angle=a.kind==='warden'?1.9:a.kind==='e3boss'?2.3:a.kind==='e4boss'?2.5:a.kind==='vhazrael'||a.kind==='vorgazhek'||a.kind==='zarkhael'?2.4:3.3,reach=a.kind==='warden'?1.8:a.kind==='e3boss'?3:a.kind==='e4boss'?3.4:a.kind==='vhazrael'||a.kind==='vorgazhek'?3:a.kind==='zarkhael'?3.3:3.2;
      if(a.kind!=='zarkhael'&&a.kind!=='veraxion'&&a.kind!=='greedA'&&a.kind!=='greedB')b.tell=new T.Mesh(new T.RingGeometry(.3,reach,28,1,-Math.PI/2-angle/2,angle),new T.MeshBasicMaterial({color:a.kind==='warden'?0xe08aff:a.kind==='e3boss'?0xff2a40:a.kind==='e4boss'?0xc040ff:a.kind==='vhazrael'?0xff1a5a:a.kind==='vorgazhek'?0x5fe8ff:a.kind==='zarkhael'?0xc64dff:0xffa250,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}));if(b.tell){b.tell.rotation.x=-Math.PI/2;b.tell.position.y=.05;b.tell.visible=false;holder.add(b.tell);} /* missão 20/11: sem setor/cone no chão para ZAR'KHAEL e VÉRAXION — o aviso é a pose/brilho da arma; 22/11: idem Ganância (o setor amarelo era o aviso artificial do vídeo de 9 s) */
    }
    if (a.kind==='vhazrael') b.seal=makeJudgmentSeal(T,scene,a.T.leap.strike.r);
    miniLook.attach(b, a);
    play(b, 'idle', false, 1, 0);
    return b;
  }
  /* ---------- Mod 315: garras do Demônio1 (ancoradas nos ossos dos dedos, sem deformar mão/rig) e aura ---------- */
  const auraU = { value: 0 };
  function demonAura(m) {
    if (!m || !m.isMeshStandardMaterial || m.userData.aura314) return; m.userData.aura314 = true;
    m.onBeforeCompile = sh => { sh.uniforms.uAuraT = auraU;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAuraT;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.6);
            float fl = .75 + .25 * sin(uAuraT * 9.0 + vViewPosition.y * 14.0) * sin(uAuraT * 3.7 + vViewPosition.x * 9.0);
            totalEmissiveRadiance += vec3(.42, .12, 1.0) * fr * 1.05 * fl; }`); };
    m.customProgramCacheKey = () => 'demonio1-aura314'; m.needsUpdate = true;
  }
  let clawGeo = null;
  function talonGeometry() {
    if (clawGeo) return clawGeo;
    // garra curva afinando até a ponta, em +Y, curvando para +Z; cor de vértice: base escura → ponta violeta incandescente
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0, .2, .02), new T.Vector3(0, .36, .11)), g = new T.TubeGeometry(curve, 10, .028, 6, false), P = g.attributes.position, col = new Float32Array(P.count * 3);
    for (let n = 0; n <= 10; n++) { const c = curve.getPointAt(n / 10), k = n / 10; for (let j = 0; j <= 6; j++) { const i = n * 7 + j; _b.fromBufferAttribute(P, i).sub(c).multiplyScalar(Math.pow(1 - k, .8) * 1 + .04).add(c); P.setXYZ(i, _b.x, _b.y, _b.z); const e = Math.pow(k, 2.2); col[i * 3] = .07 + .55 * e; col[i * 3 + 1] = .03 + .16 * e; col[i * 3 + 2] = .12 + .95 * e; } }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); clawGeo = g; return g;
  }
  let fanGeo = null;
  function talonFan() {
    if (fanGeo) return fanGeo; const base = talonGeometry(), parts = [], m = new T.Matrix4(), e = new T.Euler();
    for (const [ox, rz, sc] of [[-.045, .22, 1.0], [0, 0, 1.18], [.045, -.22, 1.0]]) { const g = base.clone(); m.compose(new T.Vector3(ox, 0, 0), new T.Quaternion().setFromEuler(e.set(0, 0, rz)), new T.Vector3(sc, sc, sc)); g.applyMatrix4(m); parts.push(g.index ? g.toNonIndexed() : g); }
    const n = parts.reduce((k, g) => k + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    fanGeo = new T.BufferGeometry(); fanGeo.setAttribute('position', new T.BufferAttribute(pos, 3)); fanGeo.setAttribute('normal', new T.BufferAttribute(nor, 3)); fanGeo.setAttribute('color', new T.BufferAttribute(col, 3)); return fanGeo;
  }
  const talonMat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: .55, roughness: .28, emissive: 0x3a1078, emissiveIntensity: .55 });
  function attachDemonClaws(b) {
    b.dclaws = []; b.model.updateMatrixWorld(true);
    for (const side of ['Right', 'Left']) {
      let mid = null, end = null, thumb = null; b.model.traverse(o => { if (o.name === side + 'MiddleDistal') mid = o; if (o.name === side + 'MiddleDistalEnd') end = o; if (o.name === side + 'ThumbDistal') thumb = o; });
      if (!mid) continue;
      const ws = mid.getWorldScale(new T.Vector3()).x || 1, dir = (end ? end.position.clone() : new T.Vector3(0, 1, 0)).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
      const g = new T.Group(); g.quaternion.copy(q); g.scale.setScalar(1 / ws); mid.add(g);
      // três garras longas saindo da luva do dedo médio (leque lateral) — ~0,4 m no mundo, proporcional ao corpo de 1,85 m
      const fan = new T.Mesh(talonFan(), talonMat); fan.position.y = -.02; fan.castShadow = true; g.add(fan); // 1 draw por mão (3 garras fundidas)
      if (thumb) { const ts = thumb.getWorldScale(new T.Vector3()).x || 1, tg = new T.Group(); tg.scale.setScalar(1 / ts); const tm = new T.Mesh(talonGeometry(), talonMat); tm.scale.setScalar(.72); tm.castShadow = false; tg.add(tm); thumb.add(tg); }
      const tip = new T.Object3D(); tip.position.set(0, .44, .14); g.add(tip); const base = new T.Object3D(); base.position.set(0, -.1, 0); g.add(base);
      b.dclaws.push({ side: side[0], g, tip, base });
    }
    b.model.traverse(o => { if (o.name === 'RightFoot') b.rfoot = o; if (o.name === 'LeftFoot') b.lfoot = o; if (o.name === 'RightLeg') b.rleg = o; if (o.name === 'LeftLeg') b.lleg = o; });
  }
  const _ct = new T.Vector3(), _cb = new T.Vector3();
  /** Rasgos de garra: amostra a ponta e a base reais da garra (e a perna nos chutes) durante a janela do impacto. */
  function demonSlashes(b, a) {
    const act = a.act; if (!ctx.slash || !act || !act.nm || !b.dclaws) return;
    for (let n = 0; n < act.nm.hits.length; n++) { const h = act.nm.hits[n], dtw = act.t - h.t; if (dtw < -.13 || dtw > .08) continue;
      const key = a.id + ':' + (a.anim.rev) + ':' + n;
      if (h.hand === 'F') { const f = b.rfoot, l = b.rleg; if (f && l) { f.getWorldPosition(_ct); l.getWorldPosition(_cb); ctx.slash.sample(key + 'f', _cb, _ct, { style: 'demon', gain: .8, extend: .45, inner: .2 }); } continue; }
      for (const c of b.dclaws) { if (h.hand !== 'B' && h.hand !== c.side) continue; c.tip.getWorldPosition(_ct); c.base.getWorldPosition(_cb); ctx.slash.sample(key + c.side, _cb, _ct, { style: 'demon', gain: .9, extend: .55, inner: 0 }); } }
  }
  /** Mod 481 — Cobradores: o rastro nasce do fio real da espada; o golpe que fecha a sequência brilha na ponta antes de sair. */
  function cobradorSlashes(b, a) {
    const act = a.act, m = act && act.nm, f = b.fio; if (!ctx.slash || !m || !f || !f.ponta || !f.base) return;
    const n0 = m.hits[0].t; if (m.finisher && !act.brilhou && act.t > n0 - .3 && act.t < n0) { act.brilhou = true; f.ponta.getWorldPosition(_ct); for (let i = 0; i < 7; i++) { const g = i / 7 * Math.PI * 2; ctx.slash.spark(_ct, { x: Math.cos(g) * 1.6, y: .6 + Math.sin(g) * 1.6, z: Math.sin(g) * 1.6 }, f.rastro + 'F', .26, 1.5); } }
    for (let n = 0; n < m.hits.length; n++) { const h = m.hits[n], q = act.t - h.t; if (q < -.15 || q > .1) continue; const fim = !!m.finisher && n === m.hits.length - 1;
      f.ponta.getWorldPosition(_ct); f.base.getWorldPosition(_cb); ctx.slash.sample('cb:' + a.id + ':' + a.anim.rev + ':' + n, _cb, _ct, { style: f.rastro + (fim ? 'F' : ''), gain: fim ? 1.15 : .95, extend: fim ? .5 : .28, inner: 0 });
      if (m.chao && fim && q >= 0 && !act.bateu) { act.bateu = true; const x = a.x + Math.sin(a.yaw) * 1.5, z = a.z + Math.cos(a.yaw) * 1.5, y = ctx.ground(x, z); if (ctx.slash.splash) ctx.slash.impact({ x, y: y + .15, z }, { x: 0, y: 1, z: 0 }, { style: 'cobradorPF', power: .9 }); onEvent('cobradorChao', { actor: a, x, y, z }); } }
  }
  /** Demonio2: base/ponta presas às mãos (dedos médios quando existem) para as faixas de caos. */
  function attachD2(b) {
    b.d2pts = []; b.model.updateMatrixWorld(true);
    for (const [side, hand] of [['R', b.hand], ['L', b.lhand]]) { if (!hand) continue; let tipBone = null; hand.traverse(o => { if (!tipBone && /MiddleDistal$/.test(o.name)) tipBone = o; });
      const base = new T.Object3D(), tip = new T.Object3D(), ws = hand.getWorldScale(new T.Vector3()).x || 1; hand.add(base);
      if (tipBone) { const ts = tipBone.getWorldScale(new T.Vector3()).x || 1; tipBone.add(tip); tip.position.set(0, .14 / ts, 0); } else { hand.add(tip); tip.position.set(0, .32 / ws, 0); }
      b.d2pts.push({ side, base, tip }); }
  }
  /** Faixas das mãos nas janelas de dano; durante o giro a faixa vira o arco largo (lê o alcance de 360°). */
  function d2Slashes(b, a) {
    const act = a.act, m = act && act.nm; b.model.rotation.y = m && m.spin && a.alive ? spinAngle(m, act.t) : 0; // giro procedural sobre o clipe
    if (!ctx.slash || !m || !b.d2pts) return;
    for (let n = 0; n < m.hits.length; n++) { const h = m.hits[n], dtw = act.t - h.t; if (dtw < -.13 || dtw > .08) continue;
      const spinning = !!m.spin && act.t >= m.spin.from && act.t <= m.spin.to, heavy = !!h.heavy, key = 'd2:' + a.id + ':' + a.anim.rev + ':' + n;
      for (const p of b.d2pts) { if (h.hand !== 'B' && h.hand !== p.side) continue; p.tip.getWorldPosition(_ct); p.base.getWorldPosition(_cb);
        ctx.slash.sample(key + p.side, _cb, _ct, { style: spinning || heavy ? 'demonio2G' : 'demonio2', gain: heavy ? 1.1 : .9, extend: spinning ? .8 : .6, inner: 0 }); } }
  }
  /** Demonio3: máscara das garras (sem mover vértices) e pontos de base/ponta presos às mãos para o rastro. */
  function attachD3(b) {
    b.d3heat = { value: 0 }; b.model.updateMatrixWorld(true);
    b.model.traverse(o => { if (o.isSkinnedMesh && clawMask(T, o).ok) for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial) clawHeatMaterial(m, b.d3heat); });
    b.d3pts = [];
    for (const [side, hand] of [['R', b.hand], ['L', b.lhand]]) { if (!hand) continue; const ws = hand.getWorldScale(new T.Vector3()).x || 1, child = hand.children.find(c => c.isBone);
      const dir = (child ? child.position.clone() : new T.Vector3(0, 1, 0)).normalize(), g = new T.Group(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); g.scale.setScalar(1 / ws); hand.add(g);
      const base = new T.Object3D(), tip = new T.Object3D(); base.position.set(0, .06, 0); tip.position.set(0, .34, .03); g.add(base, tip); b.d3pts.push({ side, base, tip }); }
  }
  /** Rastros das garras nas janelas de dano; o finalizador da cadeia troca para a crescente larga. */
  function d3Slashes(b, a) {
    if (b.d3heat) b.d3heat.value += (clawHeat(a.act) - b.d3heat.value) * .5;
    const act = a.act; if (!ctx.slash || !act || !act.nm || !b.d3pts) return;
    for (let n = 0; n < act.nm.hits.length; n++) { const h = act.nm.hits[n], dtw = act.t - h.t; if (dtw < -.12 || dtw > .07) continue;
      const fin = act.nm.finisher && n === act.nm.hits.length - 1, key = 'd3:' + a.id + ':' + a.anim.rev + ':' + n;
      for (const p of b.d3pts) { if (h.hand !== 'B' && h.hand !== p.side) continue; p.tip.getWorldPosition(_ct); p.base.getWorldPosition(_cb);
        ctx.slash.sample(key + p.side, _cb, _ct, { style: fin ? 'demonio3F' : 'demonio3', gain: fin ? 1.05 : .85, extend: fin ? .75 : .55, inner: 0 }); } }
  }
  /** Mod 391 — Demonio4: sulcos de brasa da mão até a ponta do dedo médio (ossos reais) nas janelas de dano. */
  function d4Slashes(b, a) {
    const act = a.act, mv = act && act.nm; b.model.rotation.y = mv && mv.spin && a.alive ? spinAngle(mv, act.t) : 0; // Mod 444: Chicote da Cauda
    if (!ctx.slash || !mv || !b.d4claw.length) return;
    for (let n = 0; n < act.nm.hits.length; n++) { const h = act.nm.hits[n], dtw = act.t - h.t; if (dtw < -.13 || dtw > .08) continue;
      const fin = (act.nm.finisher && n === act.nm.hits.length - 1) || h.hand === 'B', key = 'd4:' + a.id + ':' + a.anim.rev + ':' + n;
      if (h.hand === 'T' && b.d4 && b.d4.tail[9]) { b.d4.tail[9].getWorldPosition(_ct); b.d4.tail[6].getWorldPosition(_cb); ctx.slash.sample(key + 'T', _cb, _ct, { style: 'demonio4F', gain: 1, extend: .7, inner: 0 }); continue; } // rastro sai da ponta da cauda
      for (const p of b.d4claw) { if (h.hand !== 'B' && h.hand !== p.side) continue; p.tip.getWorldPosition(_ct); p.base.getWorldPosition(_cb);
        ctx.slash.sample(key + p.side, _cb, _ct, { style: fin ? 'demonio4F' : 'demonio4', gain: fin ? 1.1 : .9, extend: fin ? 1.1 : .85, inner: 0 }); } }
  }
  function attachClaws(b){
    b.claws=[];for(const hand of [b.hand,b.lhand]){if(!hand)continue;const root=new T.Group(),mat=new T.MeshStandardMaterial({color:0x1c1023,emissive:0x722a8f,emissiveIntensity:.7,metalness:.65,roughness:.3});
      for(let i=-1;i<=1;i++){const curve=new T.QuadraticBezierCurve3(new T.Vector3(i*.09,.03,0),new T.Vector3(i*.12,.32,.06),new T.Vector3(i*.10,.53,-.03));const g=new T.TubeGeometry(curve,7,.025,4,false),pos=g.attributes.position;for(let n=0;n<=7;n++){curve.getPointAt(n/7,_a);for(let j=0;j<=4;j++){const k=n*5+j;_b.fromBufferAttribute(pos,k).sub(_a).multiplyScalar(1-n/7*.95).add(_a);pos.setXYZ(k,_b.x,_b.y,_b.z);}}g.computeVertexNormals();root.add(new T.Mesh(g,mat));}scene.add(root);b.claws.push({root,hand,mat});
    }
  }
  function poseClaws(b){for(const c of b.claws||[]){c.hand.getWorldPosition(c.root.position);c.hand.getWorldQuaternion(c.root.quaternion);c.root.visible=b.holder.visible;}}
  /** A foice segue a mão direita (posição no punho fechado). Em repouso, andando e conjurando fica em pé, levemente
      inclinada para a frente; no golpe passa a seguir a linha dos nós dos dedos, então o arco vem do braço de verdade. */
  function attachScythe(b, kind) {
    if (!b.hand) return; const h = b.hand;
    b.mid = h.children.find(c => /MiddleProximal/i.test(c.name)) || null; b.lit = h.children.find(c => /LittleProximal/i.test(c.name)) || null; b.thumb = h.children.find(c => /ThumbProximal/i.test(c.name)) || null;
    const w = kind === 'e2boss' ? buildInfernalScythe(T) : buildWardenScythe(T), root = new T.Group(); root.add(w); w.scale.setScalar(kind === 'e2boss' ? 1.12 : 1.04); scene.add(root);
    w.traverse(o => { if (o.isMesh) o.castShadow = true; }); b.weapon = w; b.weaponRoot = root; b.wW = 0; b.wDrop = 0;
  }
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _up = new T.Vector3(), _x = new T.Vector3(), _z = new T.Vector3();
  function poseScythe(b, a, dt) {
    const root = b.weaponRoot, h = b.hand; h.updateWorldMatrix(true, false);if(a.act?.move){h.getWorldPosition(root.position);h.getWorldQuaternion(root.quaternion);root.visible=b.holder.visible;return;}
    const hp = h.getWorldPosition(_a); let axis = null, grip = hp;
    if (b.mid && b.lit) { b.mid.updateWorldMatrix(false, false); b.lit.updateWorldMatrix(false, false); const mp = b.mid.getWorldPosition(_b), lp = b.lit.getWorldPosition(_c); axis = _up.copy(mp).sub(lp).normalize(); grip = _a.lerp(mp, .55);
      if (b.thumb) { b.thumb.updateWorldMatrix(false, false); const tp = b.thumb.getWorldPosition(_d); if (tp.sub(lp).dot(axis) < 0) axis.negate(); } }
    else if (b.mid && b.thumb) { // rig sem o dedo mínimo (Enemy2): linha dos nós = normal da palma × direção dos dedos, para o lado do polegar
      b.mid.updateWorldMatrix(false, false); b.thumb.updateWorldMatrix(false, false); const mp = b.mid.getWorldPosition(_b), fd = _c.copy(mp).sub(hp), td = b.thumb.getWorldPosition(_d).sub(hp);
      axis = _up.crossVectors(fd, td).cross(fd).normalize(); if (axis.dot(td) < 0) axis.negate(); grip = _x.copy(hp).lerp(mp, .55); hp.copy(grip); grip = hp; }
    const act = a.act, swing = a.alive && act && act.type === 'melee' && act.t > a.T.melee.windup * .35 && act.t < act.hits[act.hits.length - 1] + .22;
    b.wW += ((swing && axis ? 1 : 0) - b.wW) * Math.min(1, dt * (swing ? 14 : 6));
    const fy = Math.sin(a.yaw), fz = Math.cos(a.yaw), idle = _x.set(fy * .2, 1, fz * .2).normalize();
    const up = axis ? axis.lerp(idle, 1 - b.wW).normalize() : idle;
    if (!a.alive) { b.wDrop = Math.min(1, b.wDrop + dt * 1.6); up.lerp(_z.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)), b.wDrop).normalize(); }
    const right = _z.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); right.addScaledVector(up, -right.dot(up)).normalize();
    const fwd = _b.crossVectors(right, up).normalize(); _m.makeBasis(right, up, fwd); root.quaternion.setFromRotationMatrix(_m);
    root.position.copy(grip); if (!a.alive) root.position.y = Math.max(a.y + .12, root.position.y - b.wDrop * 1.2);
    root.visible = b.holder.visible;
  }
  function play(b, role, once, speed, fade = .14, from = 0) {
    const act = b.acts[role] || (role === 'hit' ? b.acts.block : null) || (role === 'attack2' ? b.acts.attack : null) || b.acts.idle; if (!act) return;
    const ts = ((b.timeScales && b.timeScales[role]) || ROLE_SPEED[role] || 1) * speed * (role === 'hit' && !(b.timeScales && b.timeScales.hit) ? 1.8 : 1);
    if (b.cur === act) { act.setEffectiveTimeScale(ts); if (!once) return; }
    if (b.cur && b.cur !== act) b.cur.fadeOut(fade);
    act.reset(); act.enabled = true; act.setEffectiveWeight(1); act.setEffectiveTimeScale(ts); act.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); act.clampWhenFinished = !!once;
    if (ts < 0) act.time = act.getClip().duration; else if (from > 0) act.time = Math.min(from, act.getClip().duration - .01); act.fadeIn(fade).play(); b.cur = act; // Mod 315: trecho do clipe (golpes de garra recortados)
  }
  const AIR_STYLE = { e2: 'demonio2G', e3: 'demonio3F', e4: 'demonio4F', bandit: 'cobradorF', banditR: 'cobradorRF', banditP: 'cobradorPF' }; // Mod 444: combo aéreo e apara na cor de cada demônio
  const POSE = { claws: 'slam', spiral: 'cast', judgment: 'channel', vortex: 'channel', trinity: 'slam', collapse: 'slam' };
  function onEvent(type, d) {
    if (type.startsWith('gk')) gkRT.event(type, d, bodies); // 21/11: Ganância — sóis, abismo, fases, armas
    if (type === 'gkBlade' && d.phase === 'hit' && d.result !== 'evaded' && ctx.slash && d.ent) { const e = d.ent, l = Math.hypot(d.x - e.wx, d.z - e.wz) || 1; // 22/11: corte da arma autônoma = impacto sakuga no estilo dela
      ctx.slash.impact({ x: d.x, y: d.y ?? 1.1, z: d.z }, { x: (d.x - e.wx) / l, y: 0, z: (d.z - e.wz) / l }, { style: { A: 'greedCosmic', B: 'greedBlood', C: 'greedSolar', D: 'greedHybrid' }[e.key] || 'greedCosmic', power: d.result === 'blocked' ? .35 : .65 }); }
    if (type === 'meleeHit' && d.result !== 'evaded' && d.actor && (d.actor.kind === 'greedA' || d.actor.kind === 'greedB') && ctx.slash) { const tg = squad && squad.targets.find(t => t.id === d.target), g = d.actor.gk, m = d.actor.act?.move, hand = m?.hands?.[Math.max(0, (d.n || 1) - 1)] || 'R', w = g && g.hands[hand]; if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: { A: 'greedCosmic', B: 'greedBlood', C: 'greedSolar', D: 'greedHybrid' }[w] || 'greedBlood', power: m?.hits.length > 2 ? .7 : .55 }); }
    if (type === 'cast' && ctx.pose && !E3K[d.actor.kind]) { const b = bodies.get(d.actor.id); if (b) ctx.pose(b.model, POSE[d.skill] || 'cast', d.skill === 'judgment' || d.skill === 'vortex' ? 1.5 : 1.1, () => d.actor.yaw); }
    if (type === 'counterCast' && ctx.pose) { const b = bodies.get(d.actor.id); if (b) ctx.pose(b.model, 'thrust', .7, () => d.actor.yaw); }
    if (type === 'burst' && d.spell && (d.spell.type === 'spiral' || d.why === 'clash')) { const s = d.spell; impacts.emit({ id: 'e1s' + s.id, time, point: { x: s.x, y: s.y, z: s.z }, size: (s.kind === 'warden' ? 2.3 : 1.7) * (s.type === 'counter' ? .7 : 1), preset: 'violet', kind: 'ball', dir: { x: s.dx, y: 0, z: s.dz } }); }
    if (type === 'vortexImpact') { const s = d.spell, boss = s.kind === 'e2boss'; sak.emit({ id: 'e2v' + s.id + '_' + d.n, time, point: { x: s.x, y: s.y, z: s.z }, dir: { x: s.dx, z: s.dz }, size: boss ? 3.1 : 2.1, palette: boss ? 'ember' : 'abyss', rocks: boss ? 14 : 9, furrow: d.why === 'ground' ? (boss ? 5 : 3.5) : 1.5 }); }
    if (type === 'collapse_wave') { const s = d.spell, boss = s.kind === 'e2boss'; sak.emit({ id: 'e2c' + s.id, time, point: { x: s.x, y: s.y + .4, z: s.z }, size: s.r * .85, palette: boss ? 'ember' : 'abyss', rocks: boss ? 15 : 11 }); }
    if (type === 'trinityEnd') for (const h of d.spell.storms) sak.emit({ id: 'e2t' + d.spell.id + '_' + h.i, time, point: { x: h.x, y: h.y + .6, z: h.z }, size: 1.3, palette: d.spell.kind === 'e2boss' ? 'ember' : 'abyss', rocks: 8 });
    // Enemy3: impactos sakuga só em colisões confirmadas pela lógica
    if (type === 'singularityDome') { const s = d.spell, boss = s.kind === 'e3boss'; sak.emit({ id: 'e3s' + s.id, time, point: { x: s.x, y: s.y + .5, z: s.z }, size: s.T.R * .8, palette: 'abyss', rocks: boss ? 15 : 11, furrow: 1.5 }); }
    if (type === 'nadirStrike' && d.bolt.heavy) { const b = d.bolt; sak.emit({ id: 'e3n' + d.spell.id + '_' + b.id, time, point: { x: b.x, y: b.y + .3, z: b.z }, size: b.r * .9, palette: 'crimson', rocks: 8 }); }
    if (type === 'swordStick' && d.spell.kind === 'e3boss' && d.sword.id % 4 === 0) { const w = d.sword; sak.emit({ id: 'e3b' + d.spell.id + '_' + w.id, time, point: { x: w.x, y: w.y + .2, z: w.z }, dir: { x: w.dx, z: w.dz }, size: .9, palette: 'crimson', rocks: 5, furrow: 1.2 }); }
    // Enemy4: impactos sakuga só em colisões confirmadas
    if (type === 'd4tailHit' && d.result !== 'evaded') { const s = d.spell; sak.emit({ id: 'e4t' + s.id + '_' + d.target, time, point: { x: d.x, y: s.y + 1, z: d.z }, dir: { x: s.dx, z: s.dz }, size: 1.2, palette: 'crimson', rocks: 6 }); }
    if (type === 'd4sweepHit' && d.result !== 'evaded') { const s = d.spell; sak.emit({ id: 'e4w' + s.id + '_' + d.target, time, point: { x: d.x, y: s.y + .7, z: d.z }, dir: { x: d.x - s.cx, z: d.z - s.cz }, size: 1.1, palette: 'crimson', rocks: 5 }); }
    if (type === 'd4bellyBlast') { const s = d.spell; sak.emit({ id: 'e4v' + s.id, time, point: { x: d.x, y: s.by + .4, z: d.z }, dir: { x: s.dx, z: s.dz }, size: s.T.blastR * .85, palette: 'abyss', rocks: 10, furrow: 2.2 }); }
    if (type === 'd4biteSnap') { const s = d.spell; sak.emit({ id: 'e4b' + s.id, time, point: { x: s.px, y: s.py + .4, z: s.pz }, dir: { x: s.px - s.hx, z: s.pz - s.hz }, size: s.T.R * (d.miss ? 1.1 : .8), palette: 'crimson', rocks: d.miss ? 14 : 8, furrow: d.miss ? 2.6 : 1.2 }); }
    if (type === 'd4ringsBlast') { const s = d.spell; sak.emit({ id: 'e4r' + s.id, time, point: { x: s.cx, y: s.cy + .5, z: s.cz }, size: s.R * .7, palette: 'celestial', rocks: 16, furrow: 1.5 }); }
    if (type === 'rift') { const s = d.spell, a = d.actor; abyss.dragon(s.x0 - s.dx * .6, s.y + .2, s.z0 - s.dz * .6, a.yaw, true); sak.emit({ id: 'e3r' + s.id, time, point: { x: s.x0, y: s.y + .3, z: s.z0 }, dir: { x: s.dx, z: s.dz }, size: 1.6, palette: 'crimson', rocks: 10, furrow: 5 }); }
    if (ctx.slash) { // Mod 315: impactos e ondas de garra do Demônio1
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor.kind === 'e2') { const tg = squad && squad.targets.find(t => t.id === d.target), mv = d.actor.act && d.actor.act.nm, big = mv && (mv.finisher || mv.spin); if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .15, z: Math.cos(d.actor.yaw) }, { style: big ? 'demonio2G' : 'demonio2', power: big ? .7 : .4 }); }
      if (type === 'meleeHit' && d.result !== 'evaded' && (d.actor.kind === 'e4' || d.actor.kind === 'e4boss') && ctx.slash) { const tg = squad && squad.targets.find(t => t.id === d.target), mv = d.actor.act && d.actor.act.nm, fin = mv && ((mv.finisher && d.n === mv.hits.length) || mv.hits[d.n - 1]?.hand === 'B'); if (tg) { ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: mv && mv.hits[d.n - 1]?.launch ? .8 : .1, z: Math.cos(d.actor.yaw) }, { style: fin ? 'demonio4F' : 'demonio4', power: fin ? .85 : .4 }); if (fin) sak.emit({ id: 'e4m' + d.actor.id + '_' + time.toFixed(2), time, point: { x: tg.x, y: (tg.y || 0) + .3, z: tg.z }, dir: { x: Math.sin(d.actor.yaw), z: Math.cos(d.actor.yaw) }, size: .9, palette: 'crimson', rocks: 5 }); } }
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor.kind === 'e3') { const tg = squad && squad.targets.find(t => t.id === d.target), mv = d.actor.act && d.actor.act.nm, fin = mv && mv.finisher && d.n === mv.hits.length; if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: fin ? 'demonio3F' : 'demonio3', power: fin ? .8 : .38 }); }
      if (type === 'meleeHit' && d.result !== 'evaded' && COBRADORES[d.actor.kind]) { const tg = squad && squad.targets.find(t => t.id === d.target), mv = d.actor.act && d.actor.act.nm, fim = !!(mv && mv.finisher); if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .58, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: COBRADORES[d.actor.kind].rastro + (fim ? 'F' : ''), power: fim ? .85 : .5 }); } // Mod 481
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor.kind === 'common') { const tg = squad && squad.targets.find(t => t.id === d.target); if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: 'demon', power: d.move === 'salto' ? .85 : .45 }); }
      if (type === 'clawWave') ctx.slash.wave(d.spell, { style: 'demon', gain: .95 });
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor.kind === 'vorgazhek') { const tg = squad && squad.targets.find(t => t.id === d.target), m = d.actor.act?.move; if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .15, z: Math.cos(d.actor.yaw) }, { style: 'vorgazhek', power: m?.heavy ? .9 : .5 }); }
      if (d && d.actor && d.actor.kind === 'veraxion') { const b = bodies.get(d.actor.id); // missão 20/11: VFX das duas técnicas e do aparo
        if (type === 'vxThrow' && d.phase === 'impact' && d.sword) vxfx.fracture(_v.set(d.sword.x, d.sword.y, d.sword.z), ctx.ground(d.sword.x, d.sword.z), d.end === 'hit');
        if (type === 'vxThrow' && d.phase === 'teleport') vxfx.teleport(d.from, d.to, ctx.ground(d.from.x, d.from.z), ctx.ground(d.to.x, d.to.z));
        if (type === 'vxBloom' && d.phase === 'release') { if (b && b.hand && b.lhand) { b.hand.getWorldPosition(_v); b.lhand.getWorldPosition(_v2); _v.add(_v2).multiplyScalar(.5); } else _v.set(d.actor.x, d.actor.y + 1.3, d.actor.z); vbfx.release(_v, ctx.ground(d.actor.x, d.actor.z)); }
        if (type === 'vxParry' && b && b.hand && b.lhand) { b.hand.getWorldPosition(_v); b.lhand.getWorldPosition(_v2); vxfx.parry(_v.add(_v2).multiplyScalar(.5)); }
        if (type === 'meleeHit' && d.result !== 'evaded' && ctx.slash) { const tg = squad && squad.targets.find(t => t.id === d.target), m = d.actor.act?.move, hand = m?.hands?.[Math.max(0, (d.n || 1) - 1)]; if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: hand === 'L' ? 'veraxionB' : 'veraxionA', power: m?.heavy ? .9 : .55 }); } }
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor && d.actor.kind === 'zarkhael' && ctx.slash) { const tg = squad && squad.targets.find(t => t.id === d.target); if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .1, z: Math.cos(d.actor.yaw) }, { style: 'zarkhael', power: d.move === 'espiral' ? 1 : d.actor.act?.move?.heavy ? .9 : .55 }); }
      if (type === 'leapStrike' && d.actor && d.actor.kind === 'vorgazhek') vgfx.land({ x: d.actor.x, y: d.actor.y, z: d.actor.z }, 3.4);
      if (type === 'vgRise' && d.actor) { const b = bodies.get(d.actor.id), w = b && b.weapon; if (d.phase === 'rise' || d.phase === 'lock') vgfx.mark({ x: d.mark.x, y: ctx.ground(d.mark.x, d.mark.z), z: d.mark.z }, d.phase === 'lock'); if (d.phase === 'land') vgfx.impact({ x: d.x, y: d.y, z: d.z }, d.yaw, d.landed); if (d.phase === 'prep' && w) b.vgPrep = 0; } // missão 20/11: Ascensão da Maré Abissal
      if (type === 'meleeHit' && d.result !== 'evaded' && d.actor.kind === 'vhazrael') { const tg = squad && squad.targets.find(t => t.id === d.target), m = d.actor.act?.move; if (tg) ctx.slash.impact({ x: tg.x, y: (tg.y || 0) + (tg.height || 1.8) * .55, z: tg.z }, { x: Math.sin(d.actor.yaw), y: .15, z: Math.cos(d.actor.yaw) }, { style: 'vhazrael', power: m?.heavy ? .95 : m && d.n === m.hits.length ? .75 : .5 }); }
      if (type === 'leapStrike') { const a = d.actor, ks = AIR_STYLE[a.kind]; ctx.slash.impact(d.mark || { x: a.x + Math.sin(a.yaw) * .8, y: a.y + .25, z: a.z + Math.cos(a.yaw) * .8 }, { x: 0, y: 1, z: 0 }, { style: ks || 'demon', power: ks ? .95 : .7 }); }
      if (type === 'jump' && (d.n === 2 || AIR_STYLE[d.actor.kind])) { const a = d.actor; ctx.slash.impact({ x: a.x, y: a.y + .1, z: a.z }, { x: 0, y: d.n === 2 ? -1 : 1, z: 0 }, { style: AIR_STYLE[a.kind] || 'demon', power: d.n === 2 ? .2 : .4 }); }
      if (type === 'blocked' && d.actor && !d.actor.T.boss) { const a = d.actor, f = { x: Math.sin(a.yaw), z: Math.cos(a.yaw) }, p = { x: a.x + f.x * .7, y: a.y + 1.25, z: a.z + f.z * .7 }, st = AIR_STYLE[a.kind] || 'demon'; ctx.slash.impact(p, { x: f.x, y: .35, z: f.z }, { style: st, power: .55 }); for (let i = 0; i < 9; i++) { const g = Math.random() * Math.PI * 2, v = 3 + Math.random() * 4; ctx.slash.spark(p, { x: Math.cos(g) * v + f.x * 2, y: 1 + Math.random() * 3, z: Math.sin(g) * v + f.z * 2 }, st, .28, 1.1); } } // Mod 444: apara das garras visível
    }
    if (type === 'judgmentBlast') { const s = d.spell; impacts.emit({ id: 'e1j' + s.id, time, point: { x: s.mx, y: s.my + .6, z: s.mz }, size: s.r * 1.05, preset: 'violet', kind: 'ball', dir: { x: 0, y: 1, z: 0 } }); }
    if (type === 'vgCrescent') vgCres.event(type, d); // Mod 424
    ctx.event(type, d);
  }
  function stop() {
    for (const b of bodies.values()) { ctx.ash?.cancel(b.holder); miniLook.dispose(b); disposeAfterimages(b); if (b.gk) gkRT.detach(b); b.mixer.stopAllAction();b.mixer.uncacheRoot(b.model);b.model.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose();});/* textura de ossos do clone */ for(const c of b.claws||[]){scene.remove(c.root);c.root.traverse(o=>o.geometry?.dispose());c.mat.dispose();}b.seal?.dispose();if(b.tell){b.tell.geometry.dispose();b.tell.material.dispose();} scene.remove(b.holder); for (const m of b.mats) m.dispose(); if (b.weapon) { b.weapon.userData.dispose(); scene.remove(b.weaponRoot); if (b.weapon.userData.fx) scene.remove(b.weapon.userData.fx); } if (b.weapon2) { b.weapon2.userData.dispose(); scene.remove(b.weaponRoot2); } if (b.proc) b.proc.dispose(); }
    if (squad && ctx.shields) for (const a of squad.actors) ctx.shields.release(a.id);
    bodies.clear(); if (squad) { squad.clear(); squad.spells.length = 0; } squad = null; vfx.clear(); chaos.clear(); abyss.clear(); ruin.clear(); arcana.clear(); dashFx.clear(); vzfx.clear(); vgfx.clear(); vgCres.clear(); zkfx.clear(); zbfx.clear(); vbfx.clear(); gkRT.clear(); vxfx.clear(); impacts.clear(); orbit = null; sak.clear(); for (const t of trails) { t.trail.clear(); t.id = null; } vfx.update(0, { position: _v.set(0, 0, 0) }, [], [], 1);
  }
  return {
    vfx,
    prewarm() { try { if (gkRT && gkRT.vfx && gkRT.vfx.prewarm) gkRT.vfx.prewarm(); } catch (e) { /* opcional */ } }, // MOD 391
    get squad() { return squad; },
    get active() { return !!squad && squad.actors.some(a => a.alive); },
    /** Escurecimento local pedido pela Tempestade de Nadir (0..1); o jogo aplica e restaura. */
    get dim() { return stormDim(squad); },
    /** Extinção Orbital em curso (fase, tempo, magia) — o jogo usa para câmera, cena orbital e bloqueio de controle. */
    get orbit() { return orbit; }, vhazraelVFX: vzfx, vorgazhekVFX: vgfx, zarkhaelVFX: zkfx, zarkhaelBeastVFX: zbfx, veraxionBloomVFX: vbfx, greedRT: gkRT, veraxionVFX: vxfx, vzAfter(id) { return afterimageStats(bodies.get(id)); }, bodyInfo(id) { const b = bodies.get(id); if (!b) return null; let meshes = 0, shown = 0; b.model.traverse(o => { if (o.isMesh) { meshes++; let v = true, p = o; while (p) { if (!p.visible) { v = false; break; } p = p.parent; } if (v && o.material && (o.material.opacity ?? 1) > .05) shown++; } }); const w = new b.model.position.constructor(); b.model.getWorldPosition(w); return { holder: b.holder.visible, model: b.model.visible, meshes, shown, wy: +w.y.toFixed(2), hy: +b.holder.position.y.toFixed(2), my: +b.model.position.y.toFixed(2), scale: +b.model.scale.x.toFixed(3), parent: !!b.holder.parent }; }, // QA (22/11): visibilidade real do corpo // Mod 320: QA do rastro do dash
    body(id) { return bodies.get(id) || null; },
    /** spots: [{x,z,yaw,kind,hp}] */
    start(spots, { seed = 237 } = {}) {
      stop(); squad = new Enemy1Squad({ seed, ground: ctx.ground, blocked: ctx.blocked, wallBlocked: ctx.wallBlocked || ctx.blocked, los: ctx.los, damageTarget: ctx.damageTarget, event: onEvent, meleeTrace:(a,act,t,lo,hi)=>bossTraceContact(combatCache.get(a.kind)?.[act.move.id]?.combatTrace,lo,hi,a,t,p=>ctx.blocked(p.x,p.z),act.fromPose) });
      squad.traceOf = (kind, id) => combatCache.get(kind)?.[id]?.combatTrace || null; // QA: traço da lâmina usado no contato
      squad.hitWindow = (a, m, n) => { if (m.win === undefined) { const tr = combatCache.get(a.kind)?.[m.id]?.combatTrace; if (!tr) return null; m.win = traceWindows(tr, m.hits); } return m.win?.[n] || null; }; // Mod 432 (B3)
      squad.ceilingAt = ctx.ceilingAt || null; squad.hangSpot = ctx.hangSpot || null; squad.wallSpot = ctx.wallSpot || null; squad.segClear = ctx.segClear || null; // MOD 377: colisão 3D real (voo/pouso/projéteis)
      squad.socketOf = (a, name) => { const b = bodies.get(a.id); if (!b) return null; const sk = b.sockets || (b.sockets = {}); let bn = sk[name]; if (bn === undefined) { bn = null; b.model.traverse(o => { if (!bn && o.isBone && o.name === name) bn = o; }); sk[name] = bn; } if (!bn) return null; bn.getWorldPosition(_sock); return { x: _sock.x, y: _sock.y, z: _sock.z }; }; squad.abyssAnchor = ctx.abyssAnchor ? ctx.abyssAnchor() : null; // 21/11: teto real (voo/pouso invertido) e boca do abismo (fase III)
      squad.spawn(spots); for (const a of squad.actors) { const b = makeBody(a); if (b) bodies.set(a.id, b); }
      return squad;
    },
    stop,
    /** Lampejo de dano e reação curta num ator específico. */
    flash(id) { const b = bodies.get(id); if (b) { b.flash = .16; b.jolt = .16; } }, // Mod 434 (C1): todo golpe que entra dá um tranco visível, mesmo sem cambalear (chefe, armadura, postura)
    handPos(id, out) { const b = bodies.get(id); if (!b) return null; const h = b.hand || b.model; h.getWorldPosition(out); return out; },
    update(dt, { targets = [], foreign = [], camera, quality = 1, paused = false } = {}) {
      if (!squad) return null; time += dt; auraU.value = time;
      squad.setTargets(targets); squad.setForeignSpells(foreign); squad.paused = paused; squad.update(dt);
      if (!squad) return null; // Mod 446: o último golpe pode encerrar o grupo no meio do passo (stop() dentro do evento)
      const charges = [];
      for (const a of squad.actors) {
        let b = bodies.get(a.id); if (!b && a.alive) { b = makeBody(a); if (b) bodies.set(a.id, b); } if (!b) continue; // lacaios invocados no meio da luta
        b.holder.position.set(a.x, a.y, a.z);
        let dy = a.yaw - b.holder.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); b.holder.rotation.y += dy * Math.min(1, dt * 18);
        if (NEW_DASH[a.kind] && a.alive) { // Mod 389: inclinação do corpo no dash novo / investida aérea, linha de luz e penas
          const ac = a.act, dashing = !!(ac && ac.type === 'dodge'), sy = Math.sin(a.yaw), cy = Math.cos(a.yaw); let px = 0, rz = 0;
          if (dashing) { const k = 1 - Math.min(1, ac.t / ac.dur), lz = (ac.dx || 0) * sy + (ac.dz || 0) * cy, lx = (ac.dx || 0) * cy - (ac.dz || 0) * sy; px = .34 * lz * (.35 + .65 * k); rz = -.26 * lx * (.35 + .65 * k); }
          else if (ac && ac.type === 'bpAir') { px = a.bpTilt || 0; rz = a.bpBank || 0; }
          b.leanX = (b.leanX || 0) + (px - (b.leanX || 0)) * Math.min(1, dt * 16); b.leanZ = (b.leanZ || 0) + (rz - (b.leanZ || 0)) * Math.min(1, dt * 16);
          if (Math.abs(b.leanX) > 1e-3 || Math.abs(b.leanZ) > 1e-3 || b.leaned) { b.model.rotation.x = b.leanX; b.model.rotation.z = b.leanZ; b.leaned = Math.abs(b.leanX) > 1e-3 || Math.abs(b.leanZ) > 1e-3; }
          dashFx.sample(a.id, a.x, a.y + (b.height || 1.8) * .52, a.z, DASH_COLORS[a.kind] || DASH_COLORS.hero, dashing || !!(ac && ac.type === 'bpAir' && ac.stage === 'pass'));
          const fc = FEATHER_COLORS[a.kind]; if (fc !== undefined && ac && ac.type === 'bpAir' && Math.random() < dt * (ac.stage === 'pass' ? 9 : 4) * (quality === 0 ? .5 : 1)) { const s = Math.random() < .5 ? 1 : -1, h = b.height || 1.8;
            dashFx.feather(a.x - sy * .25 + cy * .45 * s, a.y + h * .78, a.z - cy * .25 - sy * .45 * s, fc, -sy * 1.2, .3, -cy * 1.2); } }
        else if (b.leaned) { b.model.rotation.x = b.model.rotation.z = 0; b.leaned = false; }
        miniLook.tick(b, a, dt, time, a.y - (a.airY || 0), quality);
        if (!a.alive) {
          // rig sem clipe de morte: tomba para trás, fica no chão e afunda devagar. MOD 289: o Demonio1 tem 'Dead' real e usa o clipe.
          if (a.airY > 0) { const h = a.airY; a.airV = Math.min(0, a.airV || 0) - 17 * dt; a.airY = Math.max(0, h + a.airV * dt); a.y -= h - a.airY; b.holder.position.y = a.y; } /* Mod 457: quem morre no ar cai (antes o corpo ficava deitado no vazio) */
          if (b.flash > 0 && (b.flash -= dt) <= 0) for (const m of b.mats) if (m.emissive) { m.emissive.setHex(m.userData.e0); m.emissiveIntensity = m.userData.i0; } /* Mod 509: o lampejo do último golpe ficava preso e o corpo caído ficava todo rosa */
          b.dead += dt; if (ctx.holdFallen && b.dead > 2.1 && ctx.holdFallen(a)) b.dead = 2.1; /* Mod 447: o Bispo caído só vira cinza quando termina de falar */ const nativeDeath = (E3K[a.kind] || b.hasDeath) && b.acts.death;
          if (nativeDeath) { if (!b.deathPlayed) { b.deathPlayed = true; play(b, 'death', true, 1, .12); } b.mixer.update(b.dead < 3 ? dt : 0); for (const [o, s] of b.scales) o.scale.copy(s); b.model.rotation.z = 0; }
          else { if (b.cur && b.dead < .05) b.cur.fadeOut(.2); b.model.rotation.x = -Math.min(1, (b.dead / .75) ** 2) * Math.PI / 2 * .92; }
          if (a.shield && ctx.shields && b.dead < .1) { a.shield.end(squad.time, 'broken'); ctx.shields.sync(a.id, a.shield, a, b.height, squad.time, a.shield.spec?.skin || 'abismo', dt); } else if (a.shield && ctx.shields) ctx.shields.sync(a.id, a.shield, a, b.height, squad.time, a.shield.spec?.skin || 'abismo', dt);
          // Mod 327: com ctx.ash, depois do clipe de morte o corpo vira cinza (uma vez) em vez de afundar no chão
          if (ctx.ash && b.dead > 2.2 && !b.ashed) { b.ashed = true; miniLook.strip(b); ctx.ash.start(b.holder, BOSSES[a.kind] ? 'boss' : 'demon', { onDone: () => { b.ashDone = true; } }); }
          if (!ctx.ash && b.dead > 2.6) b.holder.position.y = a.y - (b.dead - 2.6) * .55;
          b.holder.visible = ctx.ash ? !b.ashDone && b.dead < 7 : b.dead < 4.4; if (b.dead < 1 && !nativeDeath) b.mixer.update(dt * .5); if (b.katana) poseKatana(T, b, a, dt, time, quality === 0); else if (b.weaponRoot) poseScythe(b, a, dt);poseClaws(b);if(b.gk)gkRT.fallen(b,a,dt);if(b.tell)b.tell.visible=false;b.seal?.update(a);continue;
        }
        if (a.act && a.act.type === 'gkPhase' && a.act.stage === 'vanish') { // Mod 430: a Ganância I vira cinza antes da II surgir
          if (!b.ashed) { b.ashed = true; if (ctx.ash) ctx.ash.start(b.holder, 'boss', { onDone: () => { b.ashDone = true; } }); else b.ashDone = true; }
          b.holder.visible = !b.ashDone; b.mixer.update(0); continue; }
        if (a.anim.rev !== b.rev) { b.rev = a.anim.rev; play(b, a.anim.role, a.anim.once && a.anim.role !== 'idle', a.anim.speed, .1, a.anim.from || 0); } // Idle sempre em loop: base estável para as camadas procedurais longas
        else if (!a.anim.once && b.cur) b.cur.setEffectiveTimeScale((ROLE_SPEED[a.anim.role] || 1) * a.anim.speed);
        if(a.act?.move&&b.cur){b.cur.time=a.act.t;if(a.kind==='vhazrael')b.cur.time=Math.min(b.cur.time,b.cur.getClip().duration);b.cur.paused=true;}else if(b.cur)b.cur.paused=false;
        b.mixer.update(dt);if(a.act?.move){b.cur.time=a.act.t;if(a.kind==='vhazrael')b.cur.time=Math.min(b.cur.time,b.cur.getClip().duration);b.mixer.update(0);b.holder.rotation.y=a.yaw;}
        for (const [o, s] of b.scales) o.scale.copy(s);
        if (b.flash > 0) b.flash -= dt; if (b.jolt > 0) b.jolt = Math.max(0, b.jolt - dt);
        const on = b.flash > 0, fury = !!BOSSES[a.kind] && a.phase2;
        for (const m of b.mats) if (m.emissive) { if (on) { m.emissive.setHex(a.kind === 'common' ? 0x7a52c8 : 0x9a2a3c); m.emissiveIntensity = a.kind === 'common' ? .55 : 1.2; } /* Mod 315: no Demônio1 o lampejo é violeta-claro curto (não pinta o corpo todo de magenta) */ else { m.emissive.setHex(fury ? MINI[a.kind] ? 0x2a0306 : 0x4a0508 : m.userData.e0); m.emissiveIntensity = fury ? (.9 + .3 * Math.sin(time * 6)) * (MINI[a.kind] ? .6 : 1) : m.userData.i0; } }
        // recuo da reação curta (sem clipe de dano no Enemy1)
        b.model.rotation.x = a.act && a.act.type === 'stagger' ? -Math.sin(Math.min(1, a.act.t / a.act.dur) * Math.PI) * (E3K[a.kind] && a.act.dur > .5 ? .42 : .22) : b.jolt > 0 ? -Math.sin((1 - b.jolt / .16) * Math.PI) * (BOSSES[a.kind] ? .06 : .12) : 0;
        if (a.flip) { const h2 = (b.height || 2.2) * .5, f = a.flip; b.model.rotation.x = f; b.model.position.set(0, h2 - h2 * Math.cos(f), -h2 * Math.sin(f)); b.flipped = true; } else if (b.flipped) { b.model.position.set(0, 0, 0); b.flipped = false; } // Mod 395: giro do salto do VHAZRAEL em torno do centro do corpo
        if (b.d4) d4rt.pose(b, a, dt, time, squad);
        if (E3K[a.kind] && !b.d4) { // Enemy3: camada de conjuração, inclinação no strafe e mão da singularidade
          poseCaster(T, b, a, squad, dt); poseCarry(T, b, a, squad, dt); // Missão 19/11: Marcha do Executor / Guarda de Predador (só VHAZRAEL) const lat = a.vx * Math.cos(a.yaw) - a.vz * Math.sin(a.yaw); b.model.rotation.z += (-lat * .05 - b.model.rotation.z) * Math.min(1, dt * 6);
          if (a.act && a.act.spellId && b.hand) { const s = squad.spells.find(x => x.id === a.act.spellId); if (s && s.type === 'singularity') { b.hand.getWorldPosition(_v); s.hand = s.hand || {}; s.hand.x = _v.x + Math.sin(a.yaw) * .18; s.hand.y = _v.y + .12; s.hand.z = _v.z + Math.cos(a.yaw) * .18; } }
        }
        if (b.gk) gkRT.pose(b, a, dt, quality === 0, camera, ctx.slash); // 21/11: Ganância (armas, asas, fase III)
        if (b.weapon) { b.weapon.userData.tick(time, fury ? 1 : 0, b.wW || 0); if (b.katana) poseKatana(T, b, a, dt, time, quality === 0); else poseScythe(b, a, dt); }
        if (b.after) tickAfterimages(b, a, dt, quality);
        if (a.kind === 'vorgazhek') { const dashing = !!(a.act && a.act.type === 'dodge'); if (dashing && !b.vgDash) b.vgDash = { x: a.x, y: a.y, z: a.z }; else if (!dashing && b.vgDash) { vgfx.dash(b.vgDash, { x: a.x, y: a.y, z: a.z }); b.vgDash = null; } }
        if (a.kind === 'veraxion' && a.vxThrown && a.vxThrown.alive) vxfx.swordTrail(a.vxThrown, dt);
        if (a.kind === 'veraxion') { if (a.act && a.act.type === 'vxUp' && !a.act.released && b.hand && b.lhand) { b.hand.getWorldPosition(_v); b.lhand.getWorldPosition(_v2); vbfx.charge(_v.add(_v2).multiplyScalar(.5), a.act.glow || 0); } else if (!a.act || a.act.type !== 'vxUp') vbfx.endCharge(); vbfx.sync(a.vxBloom); } // 21/11: carga entre as espadas + arcos // fumaça violeta atrás da espada voadora
        if (a.kind === 'zarkhael' && b.weapon && a.act && a.act.type === 'zkSpiral' && (a.act.phase === 'spin' || a.act.phase === 'out') && !a.act.released) { b.weapon.updateWorldMatrix(true, false); const W = b.weapon.userData; // missão 20/11: energia atraída para a foice a cada volta + riscos orbitais no arco real
          zkfx.charge(_v.copy(W.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(W.tip).applyMatrix4(b.weapon.matrixWorld), a.act.glow || 0, dt);
          if (ctx.slash) { a.act.vzKey = a.act.vzKey || ++vzSlashSerial; ctx.slash.sample('zks' + a.act.vzKey + ':' + (a.act.loop ?? 9), _v, _v2, { style: 'zarkhael', gain: .5 + (a.act.glow || 0) * .7, extend: .8, inner: .2 }); } }
        if (a.kind === 'vorgazhek' && b.weapon) { const W = b.weapon.userData, ac = a.act; // missão 20/11: carga do núcleo (Maré Abissal) e rastro longo da lâmina de energia no corte descendente
          if ((b.vgCharge || 0) > .05) { b.weapon.updateWorldMatrix(true, false); vgfx.charge(_v.copy(W.core).applyMatrix4(b.weapon.matrixWorld), b.vgCharge); }
          if (ac && ac.rise && typeof ac.cut === 'number' && ac.cut < .3 && ctx.slash) { ac.vzKey = ac.vzKey || ++vzSlashSerial; b.weapon.updateWorldMatrix(true, false); ctx.slash.sample('vgr' + ac.vzKey, _v.copy(W.tipB).applyMatrix4(b.weapon.matrixWorld), W.energyTip(_v2).applyMatrix4(b.weapon.matrixWorld), { style: 'vorgazhek', gain: 1.35, extend: 1, inner: .05 }); } }
        demonSlashes(b, a); if (b.fio) cobradorSlashes(b, a); if (a.kind === 'e3') d3Slashes(b, a); if (b.d4claw) d4Slashes(b, a); if (a.kind === 'e2') d2Slashes(b, a); if (a.shield && ctx.shields) ctx.shields.sync(a.id, a.shield, a, b.height, squad.time, a.shield.spec?.skin || 'abismo', dt);
        b.seal?.update(a);
        poseClaws(b);if(b.tell){b.tell.visible=!!a.act?.move&&a.act.phase==='windup';b.tell.position.y=.05-(a.y-ctx.ground(a.x,a.z));b.tell.material.opacity=.12+.18*(a.act?.t/(a.act?.move?.open||1));}
        const act = a.act;
        if (act && !act.released && (act.type === 'cast' || act.type === 'counter') && act.release > 0) {
          const hp = (b.hand || b.model).getWorldPosition(_v), lp = b.lhand ? b.lhand.getWorldPosition(_v2) : hp, k = Math.min(1, act.t / act.release);
          const tgt = targets.find(t => t.id === act.tid) || targets[0];
          charges.push({ skill: act.skill || 'counter', k, x: (hp.x + lp.x) / 2 + Math.sin(a.yaw) * .25, y: (hp.y + lp.y) / 2, z: (hp.z + lp.z) / 2 + Math.cos(a.yaw) * .25, dx: Math.sin(a.yaw), dz: Math.cos(a.yaw), gx: tgt ? tgt.x : a.x, gz: tgt ? tgt.z : a.z, kind: a.kind });
        }
        if(b.claws&&act?.move&&act.move.hits.some(h=>Math.abs(act.t-h)<.12)){for(const c of b.claws){c.root.updateMatrixWorld(true);vfx.scythe(_v.set(0,.08,0).applyMatrix4(c.root.matrixWorld),_v2.set(0,.53,0).applyMatrix4(c.root.matrixWorld));}}
        if (b.katana && act && act.move && act.t > act.move.open - .14 && act.t < act.move.close + .06) { b.weapon.updateWorldMatrix(true, false); if (a.kind !== 'vhazrael' && a.kind !== 'vorgazhek' && a.kind !== 'zarkhael' && a.kind !== 'veraxion') abyss.slash(_v.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld), a.phase2, a.kind === 'e4boss');
          if (a.kind === 'vorgazhek' && ctx.slash) { const hs = act.move.hits, n = hs.findIndex(h => Math.abs(act.t - h) < .2); // missão 19/11: crescente fina índigo/ciano no arco real da lâmina; arco elétrico só nos cortes 'arc', no quadro do contato
            if (n >= 0) { act.vzKey = act.vzKey || ++vzSlashSerial; const E = b.weapon.userData.edges, A = _v.fromArray(E[2][0]).applyMatrix4(b.weapon.matrixWorld), B = _v2.fromArray(E[2][1]).applyMatrix4(b.weapon.matrixWorld); ctx.slash.sample('vgb' + act.vzKey + ':' + n, A, B, { style: 'vorgazhek', gain: .55, extend: .35, inner: .4 }); // missão 20/11: rastro também no gume traseiro
              A.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld); B.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld); ctx.slash.sample('vg' + act.vzKey + ':' + n, A, B, { style: 'vorgazhek', gain: act.move.heavy ? 1.1 : .95, extend: .9, inner: .1 });
              if (act.move.arc && Math.abs(act.t - hs[n]) < .03 && act.vgArc !== n) { act.vgArc = n; vgfx.arc(A, B, act.move.heavy ? 1 : .8); } } }
          if (a.kind === 'veraxion' && ctx.slash && b.weapon2) { const hs = act.move.hits, n = hs.findIndex(h => Math.abs(act.t - h) < .2); // missão 20/11: rastro no arco efetivo de CADA ponta (A rubi-dourado, B violeta-negro); no golpe cruzado, as duas
            if (n >= 0 && !act.move.kick) { act.vzKey = act.vzKey || ++vzSlashSerial; const hd = act.move.hands[n], both = act.move.cross || act.move.spin; b.weapon2.updateWorldMatrix(true, false);
              if (hd === 'R' || both) ctx.slash.sample('vxa' + act.vzKey + ':' + n, _v.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld), { style: 'veraxionA', gain: act.move.heavy ? 1.1 : .95, extend: .85, inner: .12 });
              if (hd === 'L' || both) ctx.slash.sample('vxb' + act.vzKey + ':' + n, _v.copy(b.weapon2.userData.tipA).applyMatrix4(b.weapon2.matrixWorld), _v2.copy(b.weapon2.userData.tipB).applyMatrix4(b.weapon2.matrixWorld), { style: 'veraxionB', gain: act.move.heavy ? 1.1 : .95, extend: .85, inner: .12 }); } }
          if (a.kind === 'zarkhael' && ctx.slash) { const hs = act.move.hits, n = hs.findIndex(h => Math.abs(act.t - h) < .2); // missão 20/11: rastro violeta-rubro no gume REAL da foice
            if (n >= 0) { act.vzKey = act.vzKey || ++vzSlashSerial; ctx.slash.sample('zk' + act.vzKey + ':' + n, _v.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld), { style: 'zarkhael', gain: act.move.heavy ? 1.15 : .95, extend: .9, inner: .12 }); } }
          if (a.kind === 'vhazrael' && ctx.slash) { const hs = act.move.hits, n = hs.findIndex(h => Math.abs(act.t - h) < .2); // Mod 320: crescente carmesim que segue o arco VISÍVEL da lâmina, um rastro por golpe do combo
            if (n >= 0) { act.vzKey = act.vzKey || ++vzSlashSerial; const fin = n === hs.length - 1 && hs.length > 1, heavy = !!act.move.heavy; ctx.slash.sample('vz' + act.vzKey + ':' + n, _v.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld), { style: 'vhazrael', gain: heavy || fin ? 1.15 : .95, extend: heavy ? 1.05 : .75, inner: .12 }); } } }
        else if (b.weapon && act && act.type === 'melee' && (act.move?act.move.hits.some(h=>Math.abs(act.t-h)<.12):act.t > .3 && act.t < act.hits[act.hits.length - 1] + .18)) {
          b.weapon.updateWorldMatrix(true, false); vfx.scythe(_v.copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), _v2.copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld));
        }
      }
      for (const t of trails) { const s = t.id !== null && squad.spells.find(o => o.id === t.id); if (!s) t.id = null; }
      for (const s of squad.spells) if (s.type === 'spiral' && s.phase === 'fly' && !trails.some(t => t.id === s.id)) { const free = trails.find(t => t.id === null); if (free) { free.id = s.id; free.trail.clear(); } }
      for (const t of trails) { const s = t.id !== null && squad.spells.find(o => o.id === t.id); t.trail.update(time, s ? _tp.set(s.x, s.y, s.z) : _tp, !!(s && s.phase === 'fly'), quality); }
      impacts.update(time, quality); if (camera) sak.update(time, camera, quality);
      vgfx.update(dt, quality); if (camera) vgCres.update(dt, camera, squad.spells, quality, ctx.ground); zkfx.update(dt, quality); vxfx.update(dt, quality, camera);
      zbfx.update(dt, quality, camera); vbfx.update(dt, quality); gkRT.update(dt, quality, camera); for (const a of squad.actors) if (a.kind === 'zarkhael') zbfx.sync(a.zkBeast || null, a.alive, dt, camera); // 21/11: fera lê o estado lógico
      const info = camera ? vfx.update(dt, camera, squad.spells, charges, quality) : null;
      if (camera) chaos.update(dt, camera, squad.spells, charges, quality);
      if (camera) abyss.update(dt, camera, squad.spells, charges, quality, targets[0] || null);
      if (camera) { ruin.update(dt, camera, squad.spells, squad.actors, quality, d4rt.pts); arcana.update(dt, camera, squad.spells, quality); dashFx.update(dt, camera, quality, ctx.ground); } d4rt.pts.clear();
      if (camera) { const blades = {}, heads = {}; for (const a of squad.actors) { const b = bodies.get(a.id); if (a.kind === 'vhazrael' && b && b.weapon) { b.weapon.updateWorldMatrix(true, false); const p = new T.Vector3().copy(b.weapon.userData.tipA).applyMatrix4(b.weapon.matrixWorld), q = new T.Vector3().copy(b.weapon.userData.tipB).applyMatrix4(b.weapon.matrixWorld); blades[a.id] = { a: p, b: q }; }
          // MOD 253: âncora do rosto (osso Head do Bispo1) para o X de luz da Extinção Orbital — nunca flutua fora da cabeça
          if (a.kind === 'vhazrael' && b && b.model) { if (b.headBone === undefined) { b.headBone = null; b.model.traverse(o => { if (!b.headBone && o.isBone && /Head$/.test(o.name)) b.headBone = o; }); }
            if (b.headBone) { b.headBone.updateWorldMatrix(true, false); const hp = new T.Vector3().setFromMatrixPosition(b.headBone.matrixWorld), hu = new T.Vector3(0, 1, 0).applyQuaternion(b.headBone.getWorldQuaternion(new T.Quaternion())); heads[a.id] = { p: hp, up: hu, h: Math.max(.2, hp.y - a.y) }; } } }
        orbit = vzfx.update(dt, camera, squad.spells, squad.actors, quality, blades, targets[0] || null, heads); }
      return info;
    },
    dispose() { stop(); vfx.dispose(); chaos.dispose(); abyss.dispose(); ruin.dispose(); arcana.dispose(); dashFx.dispose(); vzfx.dispose(); impacts.dispose(); sak.dispose(); for (const t of trails) t.trail.dispose && t.trail.dispose(); }
  };
}
