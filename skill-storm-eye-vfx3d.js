import { STORM } from './skill-storm-eye3d.js';
import { ruidoCiclone } from './ciclone3d.js';
import { premult } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
/**
 * Mod 468 — Olho da Tempestade (desenho). É o ciclone da torre em tamanho de luta: nuvem escura em espiral, olho branco, raio.
 *  FUNIL    duas cascas que giram em velocidades diferentes; a silhueta é rasgada pelo ruído (nunca um cone liso de lado).
 *  TETO e CHÃO  espiral de nuvem em cima e de poeira embaixo, o chão acompanha o relevo.
 *  CISCO    fiapos de nuvem, folhas e pedras em órbita, puxados de fora para dentro.
 *  RAIO     cai do teto no centro, com galhos; o clarão acende a nuvem por dentro.
 * Nenhuma luz nova, nada é criado por quadro.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const ALTO = 11;
const CAB = 'precision highp float;uniform sampler2D mapa;uniform float t,k,clarao,aperta;const float TAU=6.2831853;float N(vec2 p){return textureLod(mapa,p,.5).r;}float M(vec2 p){return textureLod(mapa,p,0.).g;}\n';
const FUNIL_V = `uniform float t,aperta;attribute float ang;varying float h,an;varying vec3 vN,vE;
void main(){h=uv.y;an=ang;vec3 p=position;float s=sin(h*5.-t*3.1)*.22*h+sin(h*9.+t*2.3)*.08;p.x+=s;p.z+=cos(h*4.-t*2.6)*.20*h;p.xz*=mix(1.,.62,aperta*(1.-h*.5));
 vec4 w=modelMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*normal);vE=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FUNIL_F = CAB + `uniform float giro,claro;varying float h,an;varying vec3 vN,vE;
void main(){float e=an/TAU+h*.75-t*giro;float w=M(vec2(e*1.,h*.6-t*.25))-.5;
 float a=N(vec2(e*2.+w*.25,h*1.1-t*.35+w*.3)),b=M(vec2(e*5.+.3,h*2.6-t*.8+w)),c=N(vec2(e*9.+.7,h*5.-t*1.1));
 float d=a*.55+b*.32+c*.18,f=abs(dot(normalize(vN),normalize(vE)));
 /* a borda some no ruído: sem isso o funil vira um cone recortado */
 float al=smoothstep(.40,.66,d+(f-.5)*.42)*smoothstep(0.,.10,h+(a-.5)*.12)*(1.-smoothstep(.80,1.,h+(b-.5)*.25));
 float crista=pow(clamp(b*.75+c*.55-.28,0.,1.),2.2);
 vec3 cor=mix(vec3(.015,.05,.17),vec3(.10,.38,.86),smoothstep(.35,.75,d));cor+=vec3(.55,.86,1.)*crista*(1.35+claro*1.4)+vec3(.7,.82,1.)*claro*pow(1.-h,3.)*.8+vec3(.75,.84,1.)*clarao*(.35+d);
 al*=k*(.80-.25*claro);if(al<.01)discard;gl_FragColor=vec4(cor*al,al);}`;
const DISCO_V = 'attribute float ang;varying vec3 vP;varying float an;void main(){vP=position;an=ang;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const DISCO_F = CAB + `uniform float R,chao;varying vec3 vP;varying float an;
void main(){float r=length(vP.xz)/R,l=log(r+.09);float g=t*mix(.16,.30,chao);
 float n=N(vec2(an/TAU*2.+l*.7+g*.6,l*.7+g)),m=M(vec2(an/TAU*6.+l*1.6+g*1.7,l*2.1+g*2.2)),braco=.5+.5*cos(an*3.+l*7.+t*mix(3.,5.5,chao)+(n-.5)*4.);
 float d=n*.55+m*.25+braco*.34,olho=exp(-r*r*mix(26.,40.,chao)),al=smoothstep(.42,.80,d)*smoothstep(1.,.62,r+(n-.5)*.5);
 vec3 nuvem=mix(vec3(.01,.025,.09),vec3(.16,.42,.88),smoothstep(.45,.95,d)),po=mix(vec3(.02,.06,.18),vec3(.30,.68,1.),smoothstep(.45,1.,d));
 vec3 c=mix(nuvem,po,chao)+vec3(.88,.94,1.)*(olho*1.1+pow(m,3.)*.45*exp(-r*2.2))+vec3(.7,.8,1.)*clarao*exp(-r*2.4)*1.1;
 al=clamp(al*mix(.92,.62,chao)+olho,0.,1.)*k;if(al<.01)discard;gl_FragColor=vec4(c*al,al);}`;

export function createStormEyeVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'OlhoDaTempestade'; root.visible = false; scene.add(root); let leve = false;
  const com = { mapa: { value: ruidoCiclone(T) }, t: { value: 0 }, k: { value: 0 }, clarao: { value: 0 }, aperta: { value: 0 } }, geos = [], mats = [];
  const mat = (u, v, f, extra = {}) => { const m = new T.ShaderMaterial({ uniforms: { ...com, ...u }, vertexShader: v, fragmentShader: f, ...premult(T), ...extra }); mats.push(m); return m; };
  const malha = (g, m, o) => { geos.push(g); const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; root.add(x); return x; };
  /* perfil do funil: fino no chão, abre em cima */
  const casca = (r0, r1) => { const LA = 40, AN = 20, p = [], uv = [], an = [], ix = []; for (let i = 0; i <= AN; i++) { const h = i / AN, r = r0 + (r1 - r0) * Math.pow(h, 1.9) + .25 * Math.exp(-h * 14); for (let j = 0; j <= LA; j++) { const a = j / LA * Math.PI * 2; p.push(Math.cos(a) * r, h * ALTO, Math.sin(a) * r); uv.push(j / LA, h); an.push(a); if (i < AN && j < LA) { const q = i * (LA + 1) + j; ix.push(q, q + LA + 1, q + 1, q + 1, q + LA + 1, q + LA + 2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('ang', new T.Float32BufferAttribute(an, 1)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const disco = (R, an, forma) => { const LA = 44, p = [], a_ = [], ix = []; for (let i = 0; i <= an; i++) for (let j = 0; j <= LA; j++) { const a = j / LA * Math.PI * 2, r = .02 + (R - .02) * Math.pow(i / an, 1.35); p.push(Math.cos(a) * r, forma(r), Math.sin(a) * r); a_.push(a); if (i < an && j < LA) { const q = i * (LA + 1) + j; ix.push(q, q + 1, q + LA + 1, q + 1, q + LA + 2, q + LA + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('ang', new T.Float32BufferAttribute(a_, 1)); g.setIndex(ix); return g; };
  const RT = 6.6, RC = STORM.raioPuxao;
  const fora = malha(casca(.75, 4.3), mat({ giro: { value: .62 }, claro: { value: 0 } }, FUNIL_V, FUNIL_F), 9), dentro = malha(casca(.34, 2.3), mat({ giro: { value: 1.25 }, claro: { value: .55 } }, FUNIL_V, FUNIL_F), 8);
  const teto = malha(disco(RT, 12, r => 1.1 * Math.exp(-r * r / 3) - .035 * r * r), mat({ R: { value: RT }, chao: { value: 0 } }, DISCO_V, DISCO_F), 10); teto.position.y = ALTO - .2;
  const piso = malha(disco(RC, 14, () => 0), mat({ R: { value: RC }, chao: { value: 1 } }, DISCO_V, DISCO_F, { polygonOffset: true, polygonOffsetFactor: -3 }), 7);
  /* cisco: x = ângulo, y = fase, z = altura, w = tipo (0 fiapo, 1 folha, 2 pedra) */
  const NC = 110, gi = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(1, 1), ob = new Float32Array(NC * 4); gi.index = pl.index; gi.setAttribute('position', pl.attributes.position); for (let i = 0; i < NC; i++) ob.set([i * 2.39996, (i * .61803) % 1, Math.pow((i * .7549) % 1, .8), i % 5 < 2 ? 0 : i % 5 < 4 ? 1 : 2], i * 4); gi.setAttribute('ob', new T.InstancedBufferAttribute(ob, 4)); gi.instanceCount = NC;
  const cisco = malha(gi, mat({}, `uniform float t,k,aperta;attribute vec4 ob;varying vec2 q;varying vec4 o;varying float vis;
void main(){q=position.xy*2.;o=ob;float f=fract(ob.y+t*(.42+.25*fract(ob.x*7.))),h=ob.w<.5?ob.z:ob.z*.75*smoothstep(.15,1.,f),R=mix(${RC.toFixed(1)},.55+3.*h*h,smoothstep(0.,.8,f))*mix(1.,.6,aperta),a=ob.x-t*3.-7./(R+.8);vis=smoothstep(0.,.15,f)*smoothstep(1.,.82,f)*k;
 vec3 c=vec3(cos(a)*R,h*${(ALTO * .92).toFixed(2)}+.15,sin(a)*R),tg=vec3(sin(a),.10,-cos(a));vec2 tam=ob.w<.5?vec2(1.5+1.3*fract(ob.x*3.),.09+.12*fract(ob.x*5.)):ob.w<1.5?vec2(.17,.10):vec2(.13);
 vec3 p;if(ob.w<.5)p=c+tg*position.x*tam.x+vec3(0.,position.y*tam.y,0.);else{float g=t*(6.+4.*fract(ob.x*11.))+ob.x*9.;vec2 r=vec2(position.x*cos(g)-position.y*sin(g),position.x*sin(g)+position.y*cos(g))*tam;vec4 m=viewMatrix*modelMatrix*vec4(c,1.);m.xy+=r;gl_Position=projectionMatrix*m;return;}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    'precision highp float;uniform float clarao;varying vec2 q;varying vec4 o;varying float vis;void main(){float a;vec3 c;if(o.w<.5){a=pow(max(0.,1.-q.x*q.x),1.4)*(1.-smoothstep(.1,1.,abs(q.y)))*.55;c=mix(vec3(.35,.42,.55),vec3(.95,.98,1.),fract(o.x*3.));}else if(o.w<1.5){float w=(1.-q.x*q.x)*.8;a=smoothstep(w,w-.25,abs(q.y));c=mix(vec3(.12,.17,.05),vec3(.36,.30,.09),fract(o.x*7.))*(.7+.5*step(0.,q.y));}else{a=smoothstep(.9,.75,abs(q.x)+abs(q.y)*.7);c=vec3(.10,.10,.12)+.16*step(.0,q.y-q.x*.4);}a*=vis;if(a<.02)discard;gl_FragColor=vec4((c+clarao*.5)*a,a);}'), 11);
  /* raio: tronco e galhos em fita, refeito uma vez por queda */
  const SEG = 16, GAL = 4, SG = 6, TOT = SEG + GAL * SG, bp = new Float32Array(TOT * 6), bl = new Float32Array(TOT * 2), bi = []; const liga = (o, n) => { for (let i = 0; i < n - 1; i++) { const q = (o + i) * 2; bi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }; liga(0, SEG); for (let g = 0; g < GAL; g++) liga(SEG + g * SG, SG);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('lado', new T.BufferAttribute(bl, 1)); bg.setIndex(bi); const uk = { fk: { value: 0 } };
  const raio = malha(bg, mat(uk, 'attribute float lado;varying float l;void main(){l=lado;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'uniform float fk;varying float l;void main(){float d=abs(l),n=smoothstep(.34,.12,d);vec3 c=vec3(.40,.58,1.)*exp(-d*d*4.5)*.9+vec3(1.)*n;gl_FragColor=vec4(c*fk,n*fk*.9);}'), 16); raio.visible = false;
  const nova = createSupernova(T, scene, { vagas: 1, leve: () => leve }), dir = new T.Vector3(); let sorte = .23; const al = () => (sorte = (sorte * 9301 + .49297) % 1), d1 = () => al() - .5;
  function cai(camera) { dir.set(camera.position.z - root.position.z, 0, root.position.x - camera.position.x).normalize(); const fita = (o, L, w) => L.forEach((P, i) => { const e = w * (1 - i / L.length * .45); for (const s of [0, 1]) { const q = (o + i) * 2 + s, z = s ? 1 : -1; bp[q * 3] = P[0] + dir.x * e * z; bp[q * 3 + 1] = P[1]; bp[q * 3 + 2] = P[2] + dir.z * e * z; bl[q] = z; } });
    const tr = Array.from({ length: SEG }, (_, i) => { const u = i / (SEG - 1), j = Math.sin(u * Math.PI) * 1.5; return [d1() * j, (ALTO + 1.5) * (1 - u), d1() * j]; }); fita(0, tr, .42); for (let g = 0; g < GAL; g++) { let P = tr[2 + (al() * (SEG - 7) | 0)].slice(); const v = [d1() * 1.5, -.35 - al() * .4, d1() * 1.5], L = []; for (let i = 0; i < SG; i++) { L.push(P.slice()); P = [P[0] + v[0] + d1() * .5, P[1] + v[1], P[2] + v[2] + d1() * .5]; } fita(SEG + g * SG, L, .13); }
    bg.attributes.position.needsUpdate = bg.attributes.lado.needsUpdate = true; }
  let t0 = 0, fim = 0, ultima = 'idle', idade = 9, assentado = false;
  /* o chão da espiral segue o relevo: mede uma vez, quando o ciclone nasce */
  function assenta(x, y, z) { root.position.set(x, y, z); const P = piso.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, Math.max(-2, Math.min(2.5, ground(x + P.getX(i) * root.scale.x, z + P.getZ(i) * root.scale.z) - y)) + .10); P.needsUpdate = true; assentado = true; }
  function limpa() { nova.clear(); raio.visible = false; t0 = 0; idade = 9; ultima = 'idle'; assentado = false; com.k.value = com.clarao.value = 0; }

  function update(s, camera, quality = 1) {
    if (!s.active && fim <= 0) { if (root.visible) { root.visible = false; limpa(); } return; } leve = quality === 0; root.visible = true; if (s.active) root.scale.set(s.kPuxao || 1, 1, s.kPuxao || 1);
    const t = s.active ? s.time : t0 + 1 / 60; if (t < t0) limpa(); const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; if (s.active) fim = .8; else fim -= dt; if (!assentado) assenta(s.at.x, s.at.y, s.at.z);
    const { phase, age: A } = s, muda = phase !== ultima; ultima = phase; idade += dt;
    com.t.value += dt * (phase === 'aperta' ? 2.2 : 1.25); com.aperta.value += ((phase === 'aperta' ? 1 : 0) - com.aperta.value) * (1 - Math.exp(-dt * 9)); gi.instanceCount = leve ? 50 : NC;
    const nasce = phase === 'nasce' ? suave(A / STORM.nasce) : 1, some = phase === 'raio' ? .25 * suave(A / STORM.raio) : phase === 'some' ? .25 + .75 * suave(A / STORM.some) : s.active ? 0 : 1; com.k.value = nasce * (1 - some);
    const sobe = phase === 'nasce' ? .15 + .85 * suave(A / STORM.nasce) : 1, abre = phase === 'raio' || phase === 'some' ? 1 + .55 * suave((phase === 'some' ? STORM.raio + A : A) / 1.2) : 1; for (const f of [fora, dentro]) f.scale.set(abre * (.5 + .5 * nasce), sobe, abre * (.5 + .5 * nasce)); teto.scale.setScalar((.35 + .65 * nasce) * (1 - .22 * com.aperta.value) * abre); piso.scale.set(.4 + .6 * nasce, 1, .4 + .6 * nasce); teto.material.uniforms.chao.value = 0;
    if (phase === 'raio' && muda) { cai(camera); idade = 0; const g = s.at.y; nova.explode({ x: s.at.x, y: g + 1.3, z: s.at.z, gy: g, raio: 7, paleta: 'tormenta', energia: 'skill_storm_eye', dura: 1.4, pronta: true }); nova.poeira(s.at.x, g, s.at.z, 7); }
    const f = idade < .07 ? 1 : idade < .11 ? .3 : idade < .2 ? .95 : idade < .5 ? .6 * (1 - (idade - .2) / .3) : 0; raio.visible = f > .02; uk.fk.value = f; const pisca = phase === 'puxa' ? Math.pow(Math.max(0, Math.sin(A * 13.96)), 14) * .35 : phase === 'aperta' ? .5 * suave(A / STORM.aperta) : 0; com.clarao.value = Math.max(f, pisca);
    nova.update(dt, camera, typeof innerHeight === 'number' ? innerHeight : 720);
  }
  return { root, update, stats: () => ({ visivel: root.visible, k: com.k.value, raio: raio.visible, nova: nova.stats() }), clear() { root.visible = false; fim = 0; limpa(); },
    dispose() { scene.remove(root); nova.dispose(); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); pl.dispose(); } };
}
