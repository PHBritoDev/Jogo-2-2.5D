/**
 * MOD 262 — ULTIMATE de VORGAZHEK (Bispo 2): O JUÍZO DA ESPADA CÓSMICA.
 *
 * Quatro fases num ÚNICO relógio de tempo real (as durações e a saída do congelamento não dependem do timeScale):
 *  1. boss_aura 3,3 s — câmera baixa 3/4 de frente para o bispo, com dolly-in; atrás e acima dele cresce UMA presença
 *     gigante feita só de energia e luz (refino Mod 262): campo rubro com raias negras de pressão convergindo e, por
 *     espaço negativo, dois rasgos brancos inclinados no alto e uma fenda curva enorme embaixo — olhos e sorriso
 *     sugeridos, nunca modelados. Línguas vermelhas sobem do corpo. Microtremor de pressão só no fim.
 *  2. circle_build 4,4 s — corte limpo para trás do herói, que olha para cima; três círculos mágicos HORIZONTAIS em
 *     pilha (raios 15 / 7,5 / 3,75 m = 1 : 0,5 : 0,25, a 15 / 23 / 30 m do chão) se DESENHAM: traços, glifos, polígonos
 *     e estrelas aparecem aos poucos, girando em sentidos alternados. No fim a ponta da espada desponta no C1.
 *  3. sword_emerge_and_fall 4,0 s — a MESMA espada cósmica da mão, ampliada 7×, ponta para baixo, atravessa o C1 por
 *     recorte real (o que está acima do plano não existe) e desce até o PONTO FIXO no chão, acelerando. O controle volta
 *     ao jogador aos 1,3 s, com o anel de perigo no chão: dá para sair correndo ou com dash.
 *  4. impact_and_return 3,2 s — a explosão NASCE do ponto de contato em estágios (refino Mod 262):
 *     CONTATO 0–0,12 s (ponta crava, congelamento de 0,11 s em tempo real, tranco, fissura pequena e faísca);
 *     COMPRESSÃO 0,12–0,55 s (fissuras luminosas crescem, núcleo pequeno e nítido no chão, linhas convergem, placas vibram);
 *     FORMAÇÃO 0,55–1,05 s (o núcleo sobe e abre, a casca do domo ganha espessura, primeiro halo, rochas começam a subir);
 *     DETONAÇÃO 1,05–1,8 s (anéis 1→2→3, domo, feixe, rochas radiais, onda de choque, luz e tremor secundário);
 *     CAUDA 1,8–3,2 s (vento, resíduo, decaimento e o branco nascendo do núcleo que devolve a arena limpa).
 */
import { createPoderAbissal, COMETA } from './poder-abissal3d.js';
export const COSMIC_ULT_BUILD = '265-cosmic-judgment-refino';
export const COSMIC_ULT = {
  phases: [['boss_aura', 3.3], ['circle_build', 4.4], ['sword_emerge_and_fall', 4.0], ['impact_and_return', 4.2]],
  circles: [{ r: 15, h: 15, spin: .14, from: .2, to: 3.2 }, { r: 7.5, h: 23, spin: -.24, from: .9, to: 3.8 }, { r: 3.75, h: 30, spin: .38, from: 1.5, to: 4.2 }],
  swordScale: 7, swordTip: 1.43, swordTotal: 1.95, embed: 1.4, impactR: 10, /* Mod 429: alcance maior (pedido do criador; antes 6,5) */ dmg: 40, release: 1.3, freeze: .11, slowMo: .45,
  whiteAt: 3.3, whiteIn: .2, whiteHold: .08, whiteOut: .6, edge: 6, stages: { contact: .12, compress: .55, form: 1.05, deton: 1.8 }, rings: [1.05, 1.2, 1.38], wind: 1.4
};
const clamp01 = x => Math.max(0, Math.min(1, x)), sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
/** Ruído 1D suave (valor com interpolação suave) — nunca jitter aleatório por quadro. */
export function smoothNoise(t, seed = 0) { const i = Math.floor(t), f = t - i, h = n => { const s = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; }
/** Tremor por trauma: offset = A·τ²·ruído(t·freq) + tranco direcional amortecido; roll pequeno. */
export function shakeAt(trauma, t, kickT = 99, o = {}) {
  const A = o.amp ?? .36, R = o.roll ?? .04, f = o.freq ?? 8, k = trauma * trauma;
  const kick = kickT < 0 ? 0 : Math.exp(-kickT / .1) * Math.cos(kickT * 22) * (o.kick ?? .55);
  return { x: A * k * smoothNoise(t * f, 1), y: A * k * smoothNoise(t * f, 2) - kick * .55, z: A * k * smoothNoise(t * f, 3), back: kick, roll: R * k * smoothNoise(t * f * .8, 4) + kick * .03 };
}
/** Altura da ponta da espada gigante na fase 3 (k = 0..1): começa no C1 devagar e acelera até cravar no chão. */
export function swordTipY(k, c1y, groundY, embed = COSMIC_ULT.embed) { const e = .32 * k + .68 * k * k * k; return c1y - (c1y - groundY + embed) * e; }

export function createCosmicUlt(opts = {}) {
  const U = { ...COSMIC_ULT, ...(opts.U || {}) }, ground = opts.ground || (() => 0), dmg = opts.dmg || U.dmg;
  const st = { phase: 'idle', pi: -1, t: 0, pt: 0, rt: 0, P: null, circles: [], tipY: 0, freeze: 0, trauma: 0, kickT: 99, hits: 0, done: false, aborted: false, impactAt: -1, white: 0, flash: 0, fovAdd: 0, lock: false, telegraph: 0, impacted: false };
  const api = {
    U, st, get done() { return st.done; }, get lockPlayer() { return st.lock; },
    /** hero/boss {x,z}; arena {x,z,r}. O ponto de impacto fica fixo daqui em diante (no chão, dentro da arena). */
    start(hero, boss, arena) {
      let px = hero.x, pz = hero.z; if (arena) { const dx = px - arena.x, dz = pz - arena.z, d = Math.hypot(dx, dz), lim = arena.r - U.edge; if (d > lim) { px = arena.x + dx / d * lim; pz = arena.z + dz / d * lim; } }
      const gy = ground(px, pz); Object.assign(st, { phase: U.phases[0][0], pi: 0, t: 0, pt: 0, rt: 0, P: { x: px, y: gy, z: pz }, boss: { x: boss.x, z: boss.z }, circles: U.circles.map(c => ({ ...c, y: gy + c.h, k: 0 })), tipY: gy + U.circles[0].h, freeze: 0, trauma: 0, kickT: 99, hits: 0, done: false, aborted: false, impactAt: -1, white: 0, flash: 0, fovAdd: 0, lock: true, telegraph: 0, impacted: false, detonated: false, windDone: false, whiteDone: false, ring1: false, ring2: false, ring3: false, stage: '' });
      return api;
    },
    abort() { if (st.done || st.phase === 'idle') return; st.aborted = true; st.done = true; st.lock = false; st.white = 0; st.flash = 0; st.trauma = 0; st.fovAdd = 0; st.phase = 'aborted'; },
    /** rdt = tempo REAL do quadro. hero {x,y,z,iframes}. Eventos: phase, circle, release, impact{hit}, hit, detonate, ring, wind, white, end. */
    step(rdt, hero) {
      const ev = []; if (st.done || st.phase === 'idle') return ev; st.rt += rdt;
      let dt = rdt; if (st.freeze > 0) { st.freeze -= rdt; dt = rdt * .06; } // congelamento de impacto: medido no relógio real, nunca prende
      st.t += dt; st.pt += dt; if (st.t === dt) ev.push({ type: 'phase', n: 1, name: st.phase });
      st.kickT += rdt; st.trauma = Math.max(0, st.trauma - rdt / 1.0);
      const [, dur] = U.phases[st.pi];
      if (st.pi === 0) { st.trauma = Math.max(st.trauma, .16 * sm((st.pt - 2.6) / .7)); }
      if (st.pi === 1) { for (const c of st.circles) { const k = clamp01((st.pt - c.from) / (c.to - c.from)); if (k >= 1 && c.k < 1) ev.push({ type: 'circle', r: c.r }); c.k = k; } }
      if (st.pi === 2) { const k = clamp01(st.pt / dur); st.tipY = swordTipY(k, st.circles[0].y, st.P.y); st.telegraph = sm(st.pt / .35); st.trauma = Math.max(st.trauma, .05 + .2 * k * k);
        if (st.lock && st.pt >= U.release) { st.lock = false; ev.push({ type: 'release' }); } }
      if (st.pi === 3) { const p = st.pt;
        const D0 = U.stages.form; st.stage = p < U.stages.contact ? 'contact' : p < U.stages.compress ? 'compress' : p < D0 ? 'form' : p < U.stages.deton ? 'deton' : 'tail';
        st.fovAdd = p < .06 ? -2.5 * p / .06 : p < D0 ? -2.5 * Math.max(0, 1 - (p - .06) / .4) : p < D0 + .06 ? -7 * (p - D0) / .06 : -7 * Math.max(0, 1 - (p - D0 - .06) / .7);
        st.flash = p < .12 ? .3 * (1 - p / .12) : p >= D0 && p < D0 + .14 ? .55 * (1 - (p - D0) / .14) : 0; // clarão pequeno no toque, o maior só na detonação
        if (p >= D0 && !st.detonated) { st.detonated = true; st.trauma = Math.min(1, st.trauma + .85); st.kickT = 0; ev.push({ type: 'detonate', x: st.P.x, y: st.P.y, z: st.P.z }); }
        if (p >= U.wind && !st.windDone) { st.windDone = true; ev.push({ type: 'wind' }); }
        const w0 = U.whiteAt, w1 = w0 + U.whiteIn, w2 = w1 + U.whiteHold, w3 = w2 + U.whiteOut; st.white = p < w0 ? 0 : p < w1 ? sm((p - w0) / U.whiteIn) : p < w2 ? 1 : 1 - sm((p - w2) / U.whiteOut);
        if (p >= w1 && !st.whiteDone) { st.whiteDone = true; ev.push({ type: 'white' }); } // VFX some por trás do branco
        for (let i = 1; i <= 3; i++) if (p >= U.rings[i - 1] && !st['ring' + i]) { st['ring' + i] = true; st.trauma = Math.min(1, st.trauma + .12); ev.push({ type: 'ring', n: i }); } }
      if (st.pt >= dur) {
        if (st.pi === 2 && !st.impacted) { // contato: explosão SEMPRE no ponto fixo do chão; dano só dentro do raio legível
          st.impacted = true; st.tipY = st.P.y - U.embed; const d = Math.hypot(hero.x - st.P.x, hero.z - st.P.z), hit = !hero.iframes && d <= U.impactR + .35;
          st.freeze = U.freeze; st.trauma = .7; st.kickT = 0; st.impactAt = st.t; ev.push({ type: 'impact', x: st.P.x, y: st.P.y, z: st.P.z, hit, dist: d }); if (hit) { st.hits = 1; ev.push({ type: 'hit', dmg }); }
        }
        st.pi++; st.pt = 0;
        if (st.pi >= U.phases.length) { st.done = true; st.phase = 'done'; st.lock = false; st.white = 0; st.fovAdd = 0; st.trauma = 0; ev.push({ type: 'end', hits: st.hits }); }
        else { st.phase = U.phases[st.pi][0]; ev.push({ type: 'phase', n: st.pi + 1, name: st.phase }); }
      }
      return ev;
    },
    /** Plano de câmera (cinematografia) — {w, pos, look, fov}; w=0 devolve a câmera de jogo. ctx: {boss:{x,y,z,yaw}, hero:{x,y,z}, camYaw}. */
    camera(ctx) {
      const B = ctx.boss, H = ctx.hero, P = st.P, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), rx = -fz, rz = fx, out = { w: 0, pos: [0, 0, 0], look: [0, 0, 0], fov: 0 };
      if (st.done || st.pi < 0) return out; const p = st.pt;
      if (st.pi === 0) { const k = sm(p / 3.3), d = 11.5 - 2.6 * k; out.w = sm(p / .3); out.pos = [B.x + fx * d + rx * 3.4, B.y + .75 + .2 * k, B.z + fz * d + rz * 3.4]; out.look = [B.x + rx * .4, B.y + 2.6 + 3.4 * k, B.z + rz * .4]; out.fov = 16; } /* baixa, 3/4 frontal, dolly-in: bispo legível e criaturas por cima */
      else if (st.pi === 1) { const hx = B.x - H.x, hz = B.z - H.z, hl = Math.hypot(hx, hz) || 1, ux = hx / hl, uz = hz / hl, lx = -uz, lz = ux, up = sm((p - .35) / 1.3);
        out.w = 1; out.pos = [H.x - ux * 6.5 + lx * 1.6, H.y + .7, H.z - uz * 6.5 + lz * 1.6]; /* atrás do herói, baixo: ele fica embaixo do quadro, olhando os selos */
        const tx = P.x + ux * 9, tz = P.z + uz * 9; out.look = [H.x + ux * 2 + (tx - H.x - ux * 2) * up, H.y + 1.8 + (P.y + 15 - H.y - 1.8) * up, H.z + uz * 2 + (tz - H.z - uz * 2) * up]; out.fov = 10 + 20 * up; }
      else if (st.pi === 2) { const hx = B.x - P.x, hz = B.z - P.z, hl = Math.hypot(hx, hz) || 1, sx = -hz / hl, sz = hx / hl; out.w = p < U.release ? 1 : 1 - sm((p - U.release) / .5);
        out.pos = [P.x + sx * 21 - hx / hl * 4, P.y + 2.6, P.z + sz * 21 - hz / hl * 4]; out.look = [P.x, Math.max(P.y + 6, st.tipY + 3), P.z]; out.fov = 14; }
      else if (st.pi === 3) { /* plano aberto de fora da explosão (nunca de dentro); troca de volta para a câmera de jogo por baixo do branco */
        const hx = B.x - P.x, hz = B.z - P.z, hl = Math.hypot(hx, hz) || 1, ux = hx / hl, uz = hz / hl, pk = U.whiteAt + U.whiteIn; out.w = p < pk ? sm(p / .12) : 0;
        /* Mod 515: a câmera é empurrada para trás e olha para cima junto com a coluna que sobe */ const rec = sm((p - U.stages.form) / 1.1), dd = 25 + 24 * rec; out.pos = [P.x - ux * dd + uz * 6, P.y + 8.5 - 3.5 * rec, P.z - uz * dd - ux * 6]; out.look = [P.x, P.y + 5 + 11 * rec, P.z]; out.fov = 12 + 6 * rec; }
      return out;
    }
  };
  return api;
}

/* ============================== VFX ============================== */
const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}`;
/* Círculo mágico procedural (referência 4): contorno arco-íris, anéis com microglifos, heptágono, hexagrama, pentagrama,
   triângulos e escrita; tudo se DESENHA (reveal) por ângulo e por camada; núcleo branco-dourado. */
const CIRCLE_V = `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const CIRCLE_F = `${NOISE} uniform float time,reveal,charge,alpha,seed; varying vec2 vU;
vec3 hue(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
float poly(vec2 p,float n,float k,float R,float rot,float prog){ float d=1e3; for(int i=0;i<9;i++){ if(float(i)>=n) break; float a0=rot+6.2832*float(i)*k/n, a1=rot+6.2832*float(i+1)*k/n; float vis=step(float(i)/n,prog); if(vis<.5) continue; vec2 A=R*vec2(cos(a0),sin(a0)), B2=R*vec2(cos(a1),sin(a1)); float part=clamp(prog*n-float(i),0.,1.); d=min(d,seg(p,A,mix(A,B2,part))); } return d; }
float ring(float r,float R,float w){ return abs(r-R)-w; }
void main(){ vec2 p=vU; float r=length(p); if(r>1.02) discard; float a=atan(p.y,p.x), an=fract(a/6.2832+.5);
 float px=fwidth(r)*1.2+.0015, line=0.; vec3 col=vec3(0.); float rv=reveal;
 #define ADD(d,c,k) { float L=(1.-smoothstep(0.,px,d))*(k); line=max(line,L); col=max(col,(c)*L); }
 float sweep=step(an,clamp(rv*1.25,0.,1.)); // varredura angular
 // contorno arco-íris (vermelho→amarelo→verde→ciano→azul→roxo)
 ADD(ring(r,.985,.012), hue(an+seed)*1.4, sweep)
 ADD(ring(r,.935,.004), hue(an+seed+.1)*1.2, step(an,clamp(rv*1.25-.08,0.,1.)))
 // banda de microglifos entre .94 e .975
 float cells=96., ci=floor(an*cells), cf=fract(an*cells), gh=h1(vec2(ci,seed*9.)), gr=(r-.94)/.035;
 if(gr>0.&&gr<1.&&ci/cells<rv*1.2-.15){ float g=0.; if(gh<.33) g=step(abs(cf-.5),.08)*step(.15,gr)*step(gr,.85); else if(gh<.66) g=step(abs(gr-.5-(cf-.5)*.8),.1)*step(.2,cf)*step(cf,.8); else g=max(step(abs(cf-.5),.07),step(abs(gr-.5),.09))*step(.25,cf)*step(cf,.75); ADD(1.-g-.5, mix(vec3(1.,.95,.75),hue(an+seed+.3),.55)*1.3, g) }
 ADD(ring(r,.84,.0035), vec3(1.,.9,.6)*1.2, step(an,clamp(rv*1.4-.2,0.,1.)))
 // ticks e cruzes entre .84 e .9
 float tk=floor(an*48.), tf=fract(an*48.); if(r>.85&&r<.9&&tk/48.<rv*1.3-.25){ float cross=max(step(abs(tf-.5),.06)*step(abs(r-.875),.02),step(abs(r-.875),.004)*step(abs(tf-.5),.25)); ADD(.5-cross, hue(an*2.+seed+.5)*1.2, cross) }
 float pr=clamp((rv-.2)/.45,0.,1.), pr2=clamp((rv-.35)/.45,0.,1.), pr3=clamp((rv-.5)/.45,0.,1.);
 ADD(poly(p,7.,1.,.84,1.5708,pr)-.004, hue(.7+seed)*1.3, 1.)            // heptágono
 ADD(poly(p,7.,3.,.84,1.5708,pr2)-.003, hue(.1+seed)*1.2, 1.)           // estrela {7/3}
 ADD(ring(r,.55,.004), vec3(.9,.95,1.)*1.2, step(an,clamp(rv*1.6-.45,0.,1.)))
 ADD(poly(p,3.,1.,.55,1.5708,pr2)-.004, hue(.33+seed)*1.3, 1.)          // triângulo
 ADD(poly(p,3.,1.,.55,-1.5708,pr2)-.004, hue(.55+seed)*1.3, 1.)         // triângulo invertido (hexagrama)
 ADD(poly(p,5.,2.,.32,1.5708,pr3)-.004, vec3(1.,.85,.45)*1.5, 1.)       // pentagrama
 ADD(ring(r,.32,.003), hue(an+seed+.6)*1.2, step(an,clamp(rv*1.8-.7,0.,1.)))
 // inscrições na faixa .58–.8 (letras falsas)
 float wc=floor(an*40.), wf=fract(an*40.); float wr=(r-.62)/.14; if(wr>0.&&wr<1.&&wc/40.<rv*1.4-.4){ float hh=h1(vec2(wc,seed)); float s=step(abs(wf-.3-.4*hh),.05)+step(abs(wr-.5-.3*(hh-.5)),.06)*step(abs(wf-.5),.3); ADD(.5-min(1.,s), hue(an+.2+seed)*1.1, min(1.,s)*.85) }
 // núcleo branco-dourado firme
 float core=exp(-r*r*90.)*smoothstep(.55,1.,rv), halo=exp(-r*7.)*.25*smoothstep(.6,1.,rv);
 col+=vec3(1.,.93,.7)*(core*2.+halo*(1.+charge)); line=max(line,core+halo*.6);
 col*=1.+charge*.8+.15*sin(time*6.+r*20.)*charge; float al=clamp(line,0.,1.)*alpha; if(al<.01) discard; gl_FragColor=vec4(col*al,al); }`;
/* Fitas de energia (aura da fase 1) — uv=(ao longo, através), aK=(tipo, alfa, semente, brilho) */
const PRES_V = `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const PRES_F = `${NOISE} uniform float time,k,layer,aspect; varying vec2 vU;
float seg(vec2 p,vec2 a,vec2 b,out float h){ vec2 pa=p-a,ba=b-a; h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
float slash(vec2 p,vec2 a,vec2 b,float W,float rev){ float h; float d=seg(p,a,b,h); float w=W*pow(sin(3.1416*clamp(h,0.,1.)),.55)*(.75+.5*h); return (h>rev)?1.:d-w; }
void main(){ vec2 p=vec2(vU.x*aspect,vU.y); vec2 F=vec2(0.,-.5); vec2 q=p-F; float r=length(q), ang=atan(q.y,q.x);
 vec2 wp=p+.035*vec2(n2(p*3.+vec2(0.,time*.6)),n2(p*3.+vec2(5.,-time*.5)))-.0175; /* distorção suave */
 float grow=smoothstep(0.,1.,k);
 // campo rubro: oval alto com bordas estriadas pelas próprias raias (sem borda de placa)
 float rr=length((p-vec2(0.,.05))*vec2(.78/aspect*1.3,.92)); float sn=n2(vec2(ang*16.,r*1.5-time*1.2)); float edge=.25+.85*grow+.18*(sn-.5);
 float field=1.-smoothstep(edge-.32,edge,rr); if(layer>.5) field*=.0;
 float flow=n2(vec2(ang*38.,r*4.-time*2.6)), flow2=n2(vec2(ang*90.,r*9.-time*4.));
 vec3 col=mix(vec3(.14,.0,.008),vec3(.72,.03,.035),clamp(.35+.65*(1.-rr)+.25*flow,0.,1.)); col=mix(col,col*.55,smoothstep(.55,.85,flow2)*.6);
 // raias negras longas convergindo ao foco, esticando com a carga
 float N=layer>.5?70.:120., id=floor((ang/6.2832+.5)*N), lf=fract((ang/6.2832+.5)*N), hsh=h1(vec2(id,layer*7.)), r0=.18+.5*hsh, len=(.35+.9*h1(vec2(id,3.)))*grow;
 float wline=(.08+.18*h1(vec2(id,9.)))*(1.-r*.25); float line=(1.-smoothstep(wline*.5,wline,abs(lf-.5)))*step(.35,hsh)*smoothstep(r0,r0+.08,r)*(1.-smoothstep(r0+len-.1,r0+len,r+.06*sin(time*3.+id)));
 // espaço negativo: dois rasgos inclinados e a fenda curva (sorriso) — revelados pela energia
 float eyeRev=smoothstep(.32,.72,k), grinRev=smoothstep(.48,.95,k);
 float dE=min(slash(wp,vec2(-.13,.3),vec2(-.66,.86),.07,eyeRev),slash(wp,vec2(.13,.3),vec2(.66,.86),.07,eyeRev));
 float gx=wp.x/.98, gR=max(grinRev,.001), cx=clamp(gx,-gR,gR), gyc=.02-.34*(1.-cx*cx), gt=.13*pow(max(0.,1.-cx*cx/(gR*gR)),.75), dG=grinRev<.01?1.:length(vec2((gx-cx)*.98,wp.y-gyc))-gt*(.6+.4*grinRev); /* Mod 518: o sorriso abre afinando nas pontas; antes o corte reto virava um bloco branco */
 dG+=(n2(vec2(wp.x*22.,time*2.))-.5)*.02*grinRev; dE+=(n2(vec2(wp.y*30.,time*2.5))-.5)*.012;
 float dW=min(dE,dG); float white=(1.-smoothstep(0.,.012,dW))*step(layer,.5), halo=exp(-max(dW,0.)*14.)*step(layer,.5)*max(eyeRev,grinRev);
 col=mix(col,vec3(1.,.66,.62),halo*.75); col=mix(col,vec3(1.,.95,.94),white);
 col=mix(col,vec3(.008,0.,.002),line*(1.-white)*.95);
 float a=layer>.5?line*.85*grow:max(field*(.95),white); a=max(a,line*field); a*=smoothstep(-1.,-.72,vU.y)*smoothstep(1.,.85,vU.y)*smoothstep(1.,.86,abs(vU.x)); if(a<.01) discard; /* sem borda de placa */
 gl_FragColor=vec4(col,a); }`;
const FIRE_V = `varying vec3 vN; varying vec3 vW; varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const TELE_F = `uniform float time,k; varying vec3 vN; varying vec3 vW; varying vec2 vU; varying vec3 vP; void main(){ vec2 p=vU*2.-1.; float r=length(p); if(r>1.) discard;
 float edge=1.-smoothstep(0.,.035,abs(r-.965)), inner=step(r,.96)*(.12+.1*sin(time*8.)), tick=step(.7,fract(atan(p.y,p.x)*6.+time*.8))*step(.85,r)*step(r,.93)*.6, cross=(1.-smoothstep(0.,.02,abs(p.x)*step(r,.4)+.02))*0.;
 float a=(edge+inner+tick)*k; vec3 c=mix(vec3(1.,.15,.05),vec3(1.,.85,.3),edge); gl_FragColor=vec4(c*a,a); }`;

/**
 * VFX da ultimate. A presença rubra e os três círculos são as artes pedidas pelo criador e continuam iguais.
 * Mod 459 — o resto foi refeito: cometas e labaredas no corpo (eram tubos), luz caindo entre os selos (eram cilindros),
 * rastro na espada gigante e uma estrela que estoura no contato (eram meia bola, caixas, anéis e espinhos).
 */
export function createCosmicUltVFX(T, scene, { makeSword } = {}) {
  const root = new T.Group(); root.name = 'VorgazhekCosmicUlt'; root.visible = false; scene.add(root); const geos = [], mats = [], uTime = { value: 0 }, cam = new T.Vector3(), N = 20, pts = new Float32Array(N * 3);
  const K = createPoderAbissal(T, root, { feixes: 8, cortes: 0, trincas: 3, claroes: 8, pontos: 900, lascas: 44, chamas: 760, faixas: 10, segs: 18, novas: 4, brasa: 0x1c0c33 }), { al } = K;
  const mat = o => { const m = new T.ShaderMaterial({ toneMapped: false, fog: false, ...o, uniforms: { time: uTime, ...(o.uniforms || {}) } }); mats.push(m); return m; };
  const mesh = (g, m, ro = 0) => { geos.push(g); const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = ro; root.add(x); return x; };
  /* fase 1: a presença (dois planos em profundidade, virados para a câmera cinematográfica só em yaw) */
  const presU = [0, 1].map(l => ({ k: { value: 0 }, layer: { value: l }, aspect: { value: 1.2 } }));
  const pres = presU.map((u, l) => mesh(new T.PlaneGeometry(2, 2), mat({ vertexShader: PRES_V, fragmentShader: PRES_F, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u }), l ? 2 : 1));
  /* fase 2: círculos */
  const circG = new T.PlaneGeometry(2, 2); circG.rotateX(-Math.PI / 2); const circles = [0, 1, 2].map(i => { const u = { reveal: { value: 0 }, charge: { value: 0 }, alpha: { value: 0 }, seed: { value: i * .17 } }; const m = mesh(circG.clone(), mat({ vertexShader: CIRCLE_V, fragmentShader: CIRCLE_F, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u, extensions: { derivatives: true } }), 5); m.userData.u = u; return m; });
  /* fase 3: espada gigante (o MESMO modelo da mão), telegráfico */
  let giant = null; function ensureGiant() { if (!giant && makeSword) { giant = makeSword(); giant.scale.setScalar(COSMIC_ULT.swordScale); if (giant.userData.flameScale) giant.userData.flameScale.value = .6; /* chamas negras da mesma espada, proporcionais à gigante */ for (const m of giant.userData.mats) if (m.isMeshStandardMaterial) { m.emissive.setHex(m.color.getHex() > 0x500000 ? 0x4a3a7a : 0x2a1450); m.emissiveIntensity = .5; } /* gigante: o metal brilha com a luz do selo para ler no céu escuro */ giant.rotation.x = Math.PI; giant.visible = false; root.add(giant); } return giant; }
  const teleU = { k: { value: 0 } }, tele = mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat({ vertexShader: FIRE_V, fragmentShader: TELE_F, transparent: true, depthWrite: false, uniforms: teleU }), 3);
  let time = 0, marca = {}, conta = 0; const vezes = (porSeg, low) => { conta += porSeg * K.passo * (low ? .45 : 1); const n = Math.min(14, conta | 0); conta -= n; return n; };
  function limpa() { marca = {}; K.clear(); }
  return {
    root,
    /** monta a espada gigante antes da luta, para os shaders dela entrarem no aquecimento da dimensão */
    prepara() { ensureGiant(); },
    /** ctx: {camera, boss:{x,y,z,yaw}, low, swordTime} */
    update(ult, ctx, rdt) {
      const st = ult && ult.st, low = !!ctx.low, ligada = !!(st && !st.done && st.P); time += rdt; uTime.value = time; cam.copy(ctx.camera.position); if (!ligada && root.visible) limpa(); root.visible = ligada; if (!ligada) { if (giant) giant.visible = false; return; }
      if (marca.st !== st || st.pi < marca.pi) { limpa(); marca.st = st; } marca.pi = st.pi; K.comeca(ctx.camera, Math.min(.05, rdt), low);
      const B = ctx.boss, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), Pp = st.P, pi = st.pi, p = st.pt, U = COSMIC_ULT;
      // ---- fase 1: a presença (some no corte para a fase 2, sem resíduo no céu) ----
      const g1 = pi === 0 ? sm(p / 3.1) : 0;
      { const dx = B.x - cam.x, dz = B.z - cam.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl, yaw = Math.atan2(-ux, -uz);
        const L = [[19, 18.5, 36, 33], [8, 11.5, 26, 22]]; pres.forEach((m, l) => { m.visible = g1 > .01; if (!m.visible) return; const [d, h, w, hh] = L[l]; m.position.set(B.x + ux * d, B.y + h, B.z + uz * d); m.rotation.set(0, yaw, 0); m.scale.set(w, hh, 1); presU[l].k.value = g1; presU[l].aspect.value = w / hh; }); }
      if (g1 > .01) { const n = low ? 5 : 9; /* cometas que sobem em espiral e labaredas saindo do corpo */
        for (let f = 0; f < n; f++) { const s = f % 2 ? 1 : -1, cab = (time * (.5 + .05 * (f % 3)) + f / n) % 1.4, H = 4 + 6 * g1 * (.6 + .05 * f); for (let j = 0; j < N; j++) { const u = Math.max(0, Math.min(1, cab - j / (N - 1) * .4)), a = f * 2.4 + s * (u * 4.6 + time * .6), r = .5 + (1 + 2.6 * g1) * Math.sin(Math.PI * (.12 + .6 * u)); pts[j * 3] = B.x + Math.cos(a) * r - fx * u * 2; pts[j * 3 + 1] = B.y + .1 + u * H; pts[j * 3 + 2] = B.z + Math.sin(a) * r - fz * u * 2; }
          K.faixas.poe(pts, N, .1 + .2 * g1, g1 * sm(cab * 5) * (1 - sm((cab - 1.05) / .35)), f % 4 === 1 ? 'vazio' : 'carmim', f * .31, COMETA); }
        for (let c = vezes(34 * g1, low); c > 0; c--) { const a = al() * 6.283, r = .4 + 1.3 * al(); if (al() < .5) K.chamas.solta(B.x + Math.cos(a) * r, B.y + .1, B.z + Math.sin(a) * r, { vx: -fx * 1.5, vz: -fz * 1.5, vy: 2 + 4 * al() * g1, vida: .7 + .5 * al(), de: .3, ate: 1 + .7 * g1, cor: 'carmim', sobe: 3.5, estica: 1.8, chao: B.y }); else K.fagulhas.sobe(B.x + Math.cos(a) * r * 4, B.y + .1, B.z + Math.sin(a) * r * 4, 1 + 2 * al(), 1.6, .1); }
        K.trinca(B.x, B.y, B.z, 2 + 4 * g1, 2 + 4 * g1, { forca: g1, calor: .5 + .5 * g1, sem: .4, abre: g1 }); K.clarao(B.x + fx * .3, B.y + 1.5, B.z + fz * .3, 1 + 1.6 * g1, .55 * g1, 'carmim', .2); }
      // ---- círculos (fase 2 e 3; somem no impacto) ----
      const cAlpha = pi === 1 ? sm(p / .25) : pi === 2 ? 1 : pi === 3 ? Math.max(0, 1 - p / .35) : 0;
      st.circles.forEach((c, i) => { const m = circles[i], u = m.userData.u; m.visible = cAlpha > .01; m.position.set(Pp.x, c.y, Pp.z); m.scale.setScalar(c.r); m.rotation.y = time * c.spin; u.reveal.value = pi === 1 ? c.k : 1; u.alpha.value = cAlpha; u.charge.value = pi === 1 ? sm((p - 2.5) / 1.9) : pi === 2 ? 1 : 1; });
      const C = st.circles, desce = pi === 2 ? 1 : pi === 1 ? sm((p - 3) / 1.2) : pi === 3 ? Math.max(0, 1 - p / .3) : 0;
      if (desce > .01) { /* luz que desce de um selo para o outro e alimenta a espada */
        for (let i = 0; i < 2; i++) { const a = C[i + 1], b = C[i], l = b.r * .13; K.feixe(Pp.x, a.y, Pp.z, Pp.x, b.y, Pp.z, l * .7, l, { forca: .75 * desce, cor: 'vazio', sem: i * .4, rasgo: .15, vel: 1.6, duro: .25, pa: .05, pb: .08 }); }
        for (let c = vezes(46 * desce, low); c > 0; c--) { const i = al() < .5 ? 1 : 0, a = al() * 6.283, r = C[i + 1].r * (.5 + .9 * al()); K.fagulhas.puxa(Pp.x + Math.cos(a) * r, C[i + 1].y, Pp.z + Math.sin(a) * r, Pp.x, C[0].y + .5, Pp.z, .9 + .5 * al(), .22, al() < .35 ? 'ouro' : 'vazio'); } }
      // ---- espada gigante: atravessa o C1 com recorte real; rastro; telegráfico ----
      const G = ensureGiant(), c1y = C[0].y;
      if (G) { const show = pi === 1 ? p > 3.7 : pi === 2 || (pi === 3 && p < U.stages.form); G.visible = show; /* some dentro da estrela, na detonação */ if (show) { const tip = pi === 1 ? c1y + .25 - .9 * sm((p - 3.7) / .7) : st.tipY; G.position.set(Pp.x, tip + U.swordTip * U.swordScale, Pp.z); G.rotation.y = time * .05; G.userData.clipY.value = c1y; G.userData.glow.value = 1.4 + (pi === 2 ? p * .4 : 0); G.userData.tick(time); } }
      const crossing = pi === 2 ? (st.tipY < c1y ? 1 : 0) * Math.max(0, 1 - Math.max(0, (p - 3.4)) / .6) : pi === 1 ? sm((p - 3.6) / .8) : 0; if (crossing > .01) K.clarao(Pp.x, c1y, Pp.z, 4.5, .8 * crossing, 'ouro', .3, .72);
      if (pi === 2) { const vel = sm((p - 1) / 3), topo = Math.min(c1y, st.tipY + 13); if (topo - st.tipY > 1) K.feixe(Pp.x, st.tipY + .4, Pp.z, Pp.x, topo, Pp.z, 1.1 + .8 * vel, 2.6, { forca: .5 + .3 * vel, cor: 'vazio', rasgo: .3, vel: 2.6, duro: 0, pa: .04, pb: .5 });
        K.clarao(Pp.x, st.tipY + .6, Pp.z, 2 + 1.4 * vel, .8, 'vazio', .6); for (let c = vezes(50 * vel, low); c > 0; c--) { const a = al() * 6.283; K.chamas.solta(Pp.x + Math.cos(a) * 1.1, st.tipY + 2 + 5 * al(), Pp.z + Math.sin(a) * 1.1, { vx: Math.cos(a) * 1.5, vz: Math.sin(a) * 1.5, vy: 3, vida: .6, de: .6, ate: 1.9, cor: 'vazio', sobe: 2, estica: 2 }); } }
      tele.visible = st.telegraph > .01 && pi === 2; tele.position.set(Pp.x, Pp.y + .06, Pp.z); tele.scale.setScalar(U.impactR); teleU.k.value = st.telegraph; if (tele.visible) K.trinca(Pp.x, Pp.y, Pp.z, U.impactR * .8, U.impactR * .8, { forca: .8 * st.telegraph, calor: .3 + .7 * st.telegraph, cor: 'ouro', sem: .7, abre: .3 + .7 * st.telegraph });
      // ---- fase 4: a explosão NASCE do contato — contato → compressão → formação → detonação → cauda (até o branco) ----
      const coberto = pi === 3 && p >= U.whiteAt + U.whiteIn * .9; if (coberto && !marca.limpo) { marca.limpo = true; K.clear(); } /* a câmera volta para dentro da explosão por baixo do branco: nada dela pode sobrar */
      if (pi === 3 && !coberto) { const S = U.stages, y = Pp.y, k = sm((p - S.contact) / (S.form - S.contact)), dt0 = p - S.form, det = 1 - Math.pow(1 - Math.max(0, Math.min(1, dt0 / .4)), 3), frio = 1 - sm((p - S.deton) / 1.3);
        if (!marca.toca) { marca.toca = true; K.faiscas(Pp.x, y + .4, Pp.z, low ? 16 : 40, 12, 'ouro', .16); K.quebra(Pp.x, y + .2, Pp.z, low ? 5 : 12, 6, .35); K.estouro(Pp.x, y + .2, Pp.z, low ? 6 : 14, 8, { cor: 'vazio', de: .5, ate: 1.6, vida: .6, alto: .3, chao: y }); }
        K.trinca(Pp.x, y, Pp.z, 2.5 + 5 * k + 4.5 * det, 2.5 + 5 * k + 4.5 * det, { forca: frio, calor: .6 + .6 * k * frio, cor: dt0 < 0 ? 'ouro' : 'carmim', sem: .7, abre: .45 + .55 * k });
        if (p >= S.contact && dt0 < 0) { /* compressão: a luz de toda a volta corre para o ponto */
          for (let c = vezes(150 + 150 * k, low); c > 0; c--) { const a = al() * 6.283, r = 6 + 9 * al(); K.fagulhas.puxa(Pp.x + Math.cos(a) * r, y + .1 + 5 * al() * al(), Pp.z + Math.sin(a) * r, Pp.x, y + 1.2 + k, Pp.z, .32 + .2 * al(), .22, al() < .4 ? 'ouro' : 'vazio'); } K.clarao(Pp.x, y + .8 + k, Pp.z, 1.4 + 2.2 * k + .2 * Math.sin(time * 40), .95, 'ouro', .3); }
        if (dt0 >= 0 && !marca.estoura) { marca.estoura = true; K.nova.explode({ x: Pp.x, y: y + 3.4, z: Pp.z, gy: y, raio: U.impactR * 1.9, paleta: 'juizo', dura: 2.4, pronta: true }); K.estouro(Pp.x, y + .6, Pp.z, low ? 20 : 48, 26, { de: 1.1, ate: 3.4, vida: 1, alto: .22, chao: y }); K.estouro(Pp.x, y + .8, Pp.z, low ? 8 : 20, 11, { cor: 'ouro', de: 1, ate: 3, vida: 1.1, alto: 1.5, chao: y }); K.faiscas(Pp.x, y + 2, Pp.z, low ? 40 : 110, 27, 'ouro', .26, .9); K.quebra(Pp.x, y + .3, Pp.z, low ? 12 : 30, 13, .6); }
        /* Mod 515: a explosão cresce em três tempos — estoura no chão, sobe numa segunda bola maior no alto e uma parede de fogo corre pela arena */
        if (dt0 >= .3 && !marca.alto) { marca.alto = true; K.nova.explode({ x: Pp.x, y: y + 13, z: Pp.z, gy: y - 40, raio: 11, paleta: 'eclipse', dura: 2.4, pronta: true }); K.faiscas(Pp.x, y + 14, Pp.z, low ? 40 : 120, 34, 'carmim', .34, 1.2); }
        if (dt0 >= .5 && !marca.topo) { marca.topo = true; K.nova.explode({ x: Pp.x, y: y + 27, z: Pp.z, gy: y - 60, raio: 27, paleta: 'eclipse', dura: 2.4, pronta: true }); }
        if (dt0 >= .1 && dt0 < 1.3) { const w = (dt0 - .1) / 1.2, r = 6 + 24 * (1 - (1 - w) * (1 - w)); for (let c = vezes(760 * (1 - w * .5), low); c > 0; c--) { const a = al() * 6.283; K.chamas.solta(Pp.x + Math.cos(a) * r, y + .2, Pp.z + Math.sin(a) * r, { vx: Math.cos(a) * 9, vz: Math.sin(a) * 9, vy: 3 + 5 * al(), vida: .4 + .3 * al(), de: 1.4, ate: 4.6, cor: al() < .4 ? 'ouro' : 'carmim', sobe: 3, estica: 1.8, chao: y }); } }
        if (dt0 >= 0 && dt0 < 1.9) { const v = 1 - sm(dt0 / 1.9); K.feixe(Pp.x, y, Pp.z, Pp.x, y + 110 * det, Pp.z, 8 * v + .2, 11 * v + .2, { forca: .7 * v, cor: 'vazio', rasgo: .2 + .7 * (1 - v), vel: 2, duro: 0, pa: .01, pb: .25 }); K.feixe(Pp.x, y, Pp.z, Pp.x, y + 110 * det, Pp.z, 3.4 * v + .1, 4 * v + .1, { forca: v, cor: 'ouro', rasgo: .8 * (1 - v), vel: 2.8, duro: .3, pa: .01, pb: .2 }); } }
      K.termina();
    },
    clear() { limpa(); root.visible = false; if (giant) giant.visible = false; },
    dispose() { K.dispose(); scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); if (giant) giant.userData.dispose(); }
  };
}
