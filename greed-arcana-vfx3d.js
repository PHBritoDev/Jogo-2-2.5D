import { softParticles, groundDecals, groundNormal, ribbons, lightningBolt, smooth, easeOut, hash } from './celestial-fxkit3d.js';
/**
 * Mod 389 — VFX da ARCANA DA GANÂNCIA (greed-arcana3d.js). Só desenha o estado da lógica; nada aqui decide dano.
 * Paleta da Ganância: violeta-abissal + magenta, ouro nos glifos, carmim discreto e preto profundo.
 *  • Vórtice da Usura (ref. 1000370010, linguagem própria): nuvem em duas camadas com braços espirais (rotação diferente
 *    por camada) e olho brilhante; anéis de runas empilhados que surgem de cima para baixo e giram em sentidos alternados;
 *    marca no chão enchendo (onde vai cair). Ativo: coluna com núcleo duplo, casca rasgada girando, hélices de energia,
 *    laços que descem pelo eixo, detritos e poeira sugados em espiral para dentro e para cima. Fim: a coluna recolhe para
 *    a nuvem e a nuvem se desfaz.
 *  • Selos do Juízo: formação VERTICAL em cinco camadas com profundidade (aro de marcas, faixa de runas, arcos
 *    segmentados, estrela de 7 pontas e olho), cada uma com escala/sentido/velocidade próprios; durante a carga os giros
 *    desaceleram até ALINHAR e travar; dois satélites no leque. Faixa no chão mostra origem/direção/área; feixe com
 *    núcleo, casca rasgada e anéis de ar; selos interrompidos estilhaçam.
 *  • Portais do Vazio: disco galáctico (braços espirais, centro negro, aro violeta, carmim discreto, estrelas) que abre
 *    como fenda e se estabiliza, sempre virado para o disparo; projétil = descarga comprimida (núcleo branco-violeta em
 *    fita + franja carmim + faíscas); impacto curto → COLAPSO (marca fechando, partículas, poeira e estilhaços sugados
 *    para o centro, núcleo escuro encolhendo) → SEGUNDA explosão vertical (~10 m: núcleo, frente de expansão, casca
 *    rasgada, raios, estilhaços, onda no chão e dissipação).
 * Buffers fixos e instanciados (~14 chamadas no total); qualidade baixa só reduz contagens.
 */
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.5+n2(p*2.03+1.7)*.3+n2(p*4.1+3.1)*.2;}`;
const TONE = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>`;
const IV = `attribute vec4 aFx; varying vec2 vUv; varying vec4 vFx; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vUv=uv; vFx=aFx; vP=position; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// nuvem do vórtice (disco): braços em espiral logarítmica, olho brilhante, veios escuros. vFx: alfa, carga, camada, semente
const CLOUD = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 p=vUv*2.-1.; float r=length(p); if(r>1.) discard; float a=atan(p.y,p.x), L=vFx.z;
 float sw=a+2.4/(r+.22)-time*(1.1+L*.9)+vFx.w; float n=fbm(vec2(sw*1.5,r*4.5-time*.35)+vFx.w); float arm=.5+.5*sin(sw*3.+n*5.);
 float dens=smoothstep(.3,.85,n*.75+arm*.42)*smoothstep(1.,.5,r)*smoothstep(.06,.26,r);
 float eye=exp(-pow((r-.17)/.05,2.))*(.6+.4*vFx.y); float ink=smoothstep(.8,.88,1.-abs(n*2.-1.));
 vec3 c=mix(vec3(.1,.02,.16),vec3(.62,.42,.95),smoothstep(.4,.8,n+arm*.2)); c=mix(c,vec3(1.,.93,1.),pow(smoothstep(.62,.95,n*.6+arm*.5),3.)*(.5+.5*vFx.y)); c=mix(c,vec3(.02,0.,.03),ink*.7); c+=vec3(1.,.6,1.)*eye*1.6;
 c+=vec3(.9,.1,.3)*smoothstep(.75,1.,arm)*smoothstep(.5,.9,r)*.25; float A=clamp(dens*.92+eye,0.,1.)*vFx.x; if(A<.01) discard; gl_FragColor=vec4(c,A);${TONE}
}`;
// anel horizontal de runas (coroa plana). vFx: alfa, carga, semente, estilo
const RUNE = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 p=vUv*2.-1.; float r=length(p); if(r>1.||r<.62) discard; float a=atan(p.y,p.x)/6.2832+.5;
 float band=(r-.62)/.38; vec2 g=vec2(a*48.,band*2.); vec2 c=floor(g), f=fract(g)-.5; float s=h(c+vFx.z);
 float glyph=step(.5,h(c*1.7+floor(f*3.+1.5)+vFx.z))*step(max(abs(f.x),abs(f.y)),.34)*step(.3,s)*step(abs(band-.5),.42);
 float edge=smoothstep(.06,0.,abs(band-.04))+smoothstep(.06,0.,abs(band-.96)); float tick=step(.86,fract(a*96.))*step(band,.22)+step(.86,fract(a*96.+.5))*step(.78,band);
 float sweep=smoothstep(.8,1.,fract(a*2.-time*.5+vFx.z)); float A=(glyph*.9+edge*.8+tick*.5+sweep*.25)*vFx.x; if(A<.01) discard;
 vec3 col=mix(vec3(.75,.35,1.),vec3(1.,.8,.4),glyph*.6*vFx.w); col=mix(col,vec3(1.,.97,1.),vFx.y*.35+sweep*.3); gl_FragColor=vec4(col*A,A); }`;
// selo vertical em camadas. vFx: tipo (0 aro de marcas, 1 runas, 2 arcos, 3 estrela, 4 olho), carga, alfa, semente
const SEAL = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
float ln(float d,float w){return smoothstep(w,0.,abs(d));}
void main(){ vec2 p=vUv*2.-1.; float r=length(p); if(r>1.) discard; float a=atan(p.y,p.x), A=0., k=vFx.y, T=vFx.x; vec3 gold=vec3(1.,.74,.28), mag=vec3(1.,.2,.62), wht=vec3(1.,.96,.9); vec3 col=gold;
 if(T<.5){ A=ln(r-.97,.012)+ln(r-.9,.008)+step(.9,r)*step(r,.97)*step(.7,fract(a/6.2832*72.))*.9+ln(r-.84,.006)*.6; float big=step(.94,fract(a/6.2832*12.))*step(.8,r); A+=big; }
 else if(T<1.5){ float band=(r-.7)/.28; vec2 g=vec2((a/6.2832+.5)*40.,band*1.); vec2 c=floor(g),f=fract(g)-.5; float gl=step(.45,h(c*2.3+floor(f*4.+2.)+vFx.w))*step(max(abs(f.x),abs(f.y*.5)),.36)*step(0.,band)*step(band,1.);
   A=gl*.95+ln(r-.7,.01)+ln(r-.98,.01); col=mix(mag,gold,.35); }
 else if(T<2.5){ float seg=fract((a/6.2832+.5)*6.); A=(ln(r-.9,.03)*step(.08,seg)*step(seg,.78)+ln(r-.78,.012)*step(seg,.5))*1.1; float spoke=ln(fract((a/6.2832+.5)*6.+.5)-.5,.012)*step(.55,r)*step(r,.9); A+=spoke*.8; col=mag; }
 else if(T<3.5){ float n=7.; float an=mod(a+3.1416/n,6.2832/n)-3.1416/n; float poly=r*cos(an); float star=0.; for(int i=0;i<7;i++){ float t=float(i)*6.2832/n; vec2 d=vec2(cos(t),sin(t)); float s=abs(dot(p,vec2(-d.y,d.x))); star=max(star,ln(s-.34,.012)*step(r,.98)); }
   A=star+ln(poly-.96,.014)+ln(r-.55,.01)*.6; col=mix(gold,wht,.25); }
 else { float pu=.08+.12*k; A=exp(-pow(r/pu,2.))*1.6+ln(r-.3,.02)*.9+ln(r-.5,.012)*.5; float slit=exp(-pow(p.x/(.04+.05*k),2.))*step(abs(p.y),.42); A+=slit; col=mix(mag,wht,exp(-r*6.)); }
 float pulse=.75+.25*sin(time*(6.+k*20.)+vFx.w); A*=vFx.z*(.55+.45*k)*pulse; if(A<.01) discard; col=mix(col,wht,k*k*.45); gl_FragColor=vec4(col*A,A); }`;
// portal: disco galáctico. vFx: abertura, alfa, semente, pulso
const PORTAL = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 p=vUv*2.-1.; float r=length(p); if(r>1.) discard; float a=atan(p.y,p.x);
 float sw=a+3.2*log(r+.08)-time*1.6+vFx.z; float n=fbm(vec2(sw*1.4,r*5.-time*.6)+vFx.z); float arm=pow(.5+.5*sin(sw*2.+n*4.),3.);
 float disk=smoothstep(1.,.62,r)*smoothstep(.1,.32,r); float hole=smoothstep(.3,.12,r);
 vec3 c=mix(vec3(.08,.0,.16),vec3(.55,.18,.95),arm*disk*(.6+.4*n)); c+=vec3(.75,.05,.18)*smoothstep(.55,.85,n)*disk*.35;
 float rim=exp(-pow((r-.9)/.05,2.)); c+=vec3(.85,.45,1.)*rim*(1.+vFx.w); float st=step(.985,h(floor(p*42.)+floor(time*3.)))*disk; c+=vec3(1.)*st*.8;
 c=mix(c,vec3(0.),hole*.96); c+=vec3(1.,.55,1.)*exp(-pow((r-.31)/.025,2.))*.9;
 float A=clamp(disk*.95+hole+rim,0.,1.)*vFx.y; if(A<.01) discard; gl_FragColor=vec4(c,A);${TONE}
}`;
// marca no chão. vFx: tipo (0 violeta enchendo, 1 colapso fechando, 2 dourado/carmim), progresso, alfa, semente
const MARK = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 p=vUv*2.-1.; float r=length(p), a=atan(p.y,p.x), k=vFx.y; if(r>.98) discard; vec3 col=vFx.x<.5?vec3(.75,.3,1.):vFx.x<1.5?vec3(1.,.2,.7):vec3(1.,.4,.25);
 float ring=smoothstep(.03,.0,abs(r-.92)); float fill=vFx.x<.5?step(r,.92*k)*(.12+.12*step(.5,fract(r*8.-time*2.5))):0.; float close=vFx.x>.5&&vFx.x<1.5?smoothstep(.04,0.,abs(r-.92*(1.-k)))*1.2+step(r,.92)*.08*k:0.;
 float rune=step(.6,h(vec2(floor((a+3.1416)*5.)+vFx.w,0.)))*step(abs(r-.78),.045)*step(.5,fract((a+3.1416)*10.)); float spokes=vFx.x>.5&&vFx.x<1.5?smoothstep(.02,0.,abs(fract((a+3.1416)/6.2832*9.+time*.2)-.5)-.47)*step(r,.92)*.3*k:0.;
 float A=(ring+fill+close+rune*.7+spokes)*vFx.z; if(A<.01) discard; gl_FragColor=vec4(mix(col,vec3(1.),k*.4)*A,A); }`;
const CORE = `varying vec4 vFx; varying vec3 vN; varying vec3 vV; void main(){ float f=abs(dot(normalize(vN),normalize(vV))); float a=pow(f,1.4)*vFx.x;
 vec3 c=vFx.y<.5?mix(vec3(.65,.25,1.),vec3(1.,.97,1.),pow(f,3.)):mix(vec3(1.,.5,.15),vec3(1.,.97,.86),pow(f,3.)); gl_FragColor=vec4(c*a,a); }`;
// casca rasgada (coluna/feixe/pilar). vFx.y erosão, vFx.z 0 violeta / 1 dourado, vFx.w semente
const SHELL = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx; varying vec3 vN; varying vec3 vV;
void main(){ float s=n2(vec2(vUv.x*26.+vFx.w+vUv.y*4.,vUv.y*2.2-time*5.))*.7+n2(vec2(vUv.x*60.,vUv.y*9.-time*9.))*.3; float th=.5+vFx.y*.45; if(s<th) discard;
 float e=smoothstep(th,th+.05,s)*(1.-smoothstep(th+.08,th+.2,s)); float f=1.-abs(dot(normalize(vN),normalize(vV)));
 vec3 hot=vFx.z<.5?vec3(.85,.35,1.):vec3(1.,.66,.2); vec3 c=mix(vec3(.012,0.,.02),hot,e*1.25+smoothstep(.6,1.,f)*.3); gl_FragColor=vec4(c,1.);${TONE}
}`;

export function createGreedArcanaVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'GreedArcanaVFX'; scene.add(root);
  const uTime = { value: 0 }, mats = [], geos = [];
  const fxAttr = (g, n) => { const a = new Float32Array(n * 4); g.setAttribute('aFx', new T.InstancedBufferAttribute(a, 4).setUsage(T.DynamicDrawUsage)); return a; };
  const mk = (geo, frag, n, o = {}) => { const fx = fxAttr(geo, n), mat = new T.ShaderMaterial({ vertexShader: IV, fragmentShader: frag, uniforms: { time: uTime }, transparent: !!o.t, depthWrite: !o.t, side: o.side ?? T.FrontSide,
    blending: o.add ? T.CustomBlending : T.NormalBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false, fog: false, polygonOffset: !!o.poly, polygonOffsetFactor: o.poly ? -2 : 0, polygonOffsetUnits: o.poly ? -2 : 0 });
    const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; if (o.order !== undefined) m.renderOrder = o.order; root.add(m); mats.push(mat); geos.push(geo); return { m, fx, n: 0, max: n }; };
  const flat = () => { const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); return g; };
  const cyl = (seg = 20) => { const g = new T.CylinderGeometry(1, 1, 1, seg, 1, true); g.translate(0, .5, 0); return g; };
  const clouds = mk(flat(), CLOUD, 8, { t: true, side: T.DoubleSide, order: 7 }), runes = mk(flat(), RUNE, 16, { t: true, add: true, side: T.DoubleSide, order: 8 });
  const seals = mk(new T.PlaneGeometry(2, 2), SEAL, 40, { t: true, add: true, side: T.DoubleSide, order: 8 }), portals = mk(new T.CircleGeometry(1, 40), PORTAL, 12, { t: true, side: T.DoubleSide, order: 7 });
  const marks = mk(flat(), MARK, 24, { t: true, add: true, poly: true, order: 2 }), cores = mk(cyl(), CORE, 40, { t: true, add: true, order: 6 }), shells = mk(cyl(28), SHELL, 20, { side: T.DoubleSide });
  const shardGeo = new T.OctahedronGeometry(1, 0); shardGeo.scale(.4, 1.3, .4); geos.push(shardGeo);
  const shardMat = new T.MeshStandardMaterial({ color: 0x0b0512, roughness: .3, metalness: .4, emissive: 0x4a0a6a, emissiveIntensity: .9, flatShading: true }); mats.push(shardMat);
  const shards = new T.InstancedMesh(shardGeo, shardMat, 260); shards.frustumCulled = false; shards.count = 0; root.add(shards);
  const glow = softParticles(T, 1400), dust = softParticles(T, 260, { additive: false }), rib = ribbons(T, 1100, { flow: 16 }), decals = groundDecals(T, 40); root.add(glow.mesh, dust.mesh, rib.mesh, decals.mesh);
  const M = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), E = new T.Euler(), up = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), D = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), nrm = [0, 1, 0];
  let time = 0, low = false, sn = 0;
  const VIO = [.72, .38, 1], MAG = [1, .2, .7], WHT = [1, .96, 1], CRI = [.95, .08, .2], GLD = [1, .72, .28], c4 = (c, a) => [c[0], c[1], c[2], a];
  const put = (B, x, y, z, sx, sy, sz, a, b, c, d, q) => { if (B.n >= B.max) return; P.set(x, y, z); S.set(sx, sy, sz); M.compose(P, q || Q.identity(), S); B.m.setMatrixAt(B.n, M); B.fx.set([a, b, c, d], B.n * 4); B.n++; };
  const mark = (x, z, r, kind, k, a, seed) => { groundNormal(ground, x, z, nrm); D.set(nrm[0], nrm[1], nrm[2]); Q2.setFromUnitVectors(up, D); put(marks, x, ground(x, z) + .05, z, r * 1.08, 1, r * 1.08, kind, k, a, seed, Q2); };
  function shard(x, y, z, s, rx, ry, rz, sy) { if (sn >= 260 || s <= .005) return; P.set(x, y, z); Q2.setFromEuler(E.set(rx, ry, rz)); S.set(s, sy || s, s); M.compose(P, Q2, S); shards.setMatrixAt(sn++, M); }
  function ringLoop(x, y, z, r, a, col, w = .03, n = 18) { for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283; rib.seg(x + Math.cos(a0) * r, y, z + Math.sin(a0) * r, x + Math.cos(a1) * r, y, z + Math.sin(a1) * r, w, w, c4(col, a), c4(col, a)); } }
  const BOLT = Array.from({ length: 40 }, () => [0, 0, 0, 0, 0, 0, 0]);

  /* ---------- Vórtice da Usura ---------- */
  function drawVortex(s) {
    const TT = s.T, cx = s.cx, cz = s.cz, gy = ground(cx, cz), top = gy + (s.H || TT.H), sc = TT.R / 2.5;
    const form = s.phase === 'form' ? s.k : 1, f = s.phase === 'fade' ? 1 - smooth(s.t / TT.fade) : 1, grow = easeOut(form), charge = s.phase === 'form' ? s.k : 1;
    Q.setFromAxisAngle(up, time * .35); put(clouds, cx, top, cz, 8.4 * (.35 + .65 * grow) * (1 + (1 - f) * .25), 1, 8.4 * (.35 + .65 * grow) * (1 + (1 - f) * .25), .95 * f * Math.min(1, form * 2), charge, 0, 1.3, Q);
    Q.setFromAxisAngle(up, -time * .6); put(clouds, cx, top - .45, cz, 5.2 * (.4 + .6 * grow), 1, 5.2 * (.4 + .6 * grow), .9 * f * Math.min(1, form * 2), charge, 1, 4.1, Q);
    glow.add(cx, top - .6, cz, 1.6 * grow, .9 * grow, ...VIO, .5 * f * charge, 0); // brilho do olho por baixo
    const RR = [[1.15, 2.7, .3], [2.1, 2.1, -.55], [3.15, 1.6, .85], [4.3, 1.2, -1.25]]; // [descida, raio, giro]
    for (let i = 0; i < RR.length; i++) { const [dy, r, sp] = RR[i], on = smooth((form - i * .18) / .25) * f; if (on <= .01) continue; Q.setFromAxisAngle(up, time * sp + i);
      put(runes, cx, top - dy * (s.phase === 'active' ? 1 + .05 * Math.sin(time * 3 + i) : 1), cz, r * sc * (.7 + .3 * on), 1, r * sc * (.7 + .3 * on), .85 * on, charge, i * 3.7, i % 2, Q); }
    if (s.phase === 'form') { mark(cx, cz, TT.R, 0, form, .55 + .35 * Math.sin(time * (8 + form * 14)) * form, 2); decals.add(cx, gy, cz, TT.R * 1.1, ...VIO, .25 * form, 2, form, 1); }
    // sucção: poeira/brasas em espiral para dentro e para cima (forma: só a borda; ativo: tudo)
    const nP = low ? 22 : 56, sk = s.phase === 'form' ? form * .5 : f;
    for (let i = 0; i < nP; i++) { const u = (time * (.45 + hash(i) * .25) + hash(i * 3.1)) % 1, rr = TT.pullR * .8 * (1 - u) + .25, an = hash(i * 7.7) * 6.283 + u * 7 + time * .8, y = gy + .15 + Math.pow(u, 3) * ((s.H || TT.H) * .55) * (s.phase === 'active' ? 1 : .15);
      const px = cx + Math.cos(an) * rr * (1 - Math.pow(u, 3) * .6), pz = cz + Math.sin(an) * rr * (1 - Math.pow(u, 3) * .6);
      if (i % 3 === 0) dust.add(px, y + .2, pz, .35 + .3 * (1 - u), .3 + .25 * (1 - u), .16, .12, .2, .35 * sk * (1 - u * .5), 1, an, i);
      else glow.add(px, y, pz, .03, .2 + .25 * u, ...(i % 2 ? VIO : MAG), .75 * sk * u, 3, an + 1.57); }
    if (s.phase !== 'form') { // coluna
      const drop = s.phase === 'active' ? smooth(s.drop) : 1, ret = s.phase === 'fade' ? smooth(s.t / (TT.fade * .7)) : 0, bot = gy + (top - .6 - gy) * (1 - drop) + (top - .6 - gy) * ret, L = Math.max(.05, top - .6 - bot);
      put(cores, cx, bot, cz, TT.R * .42, L, TT.R * .42, 1.2 * f, 0, 0, 0); put(cores, cx, bot, cz, TT.R * .18, L, TT.R * .18, 1.6 * f, 0, 0, 0);
      Q.setFromAxisAngle(up, time * 2.6); put(shells, cx, bot, cz, TT.R * .62, L, TT.R * .62, 0, .25 + .55 * (1 - f), 0, 1.7, Q);
      for (let k = 0; k < 3; k++) { const n = low ? 10 : 22; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a0 = u0 * 9 + time * 5 + k * 2.09, a1 = u1 * 9 + time * 5 + k * 2.09, r0 = TT.R * (.55 + .25 * u0), r1 = TT.R * (.55 + .25 * u1);
        rib.seg(cx + Math.cos(a0) * r0, bot + L * u0, cz + Math.sin(a0) * r0, cx + Math.cos(a1) * r1, bot + L * u1, cz + Math.sin(a1) * r1, .045, .045, c4(k ? VIO : WHT, .7 * f), c4(k === 2 ? MAG : VIO, .7 * f)); } }
      if (!low) for (let j = 0; j < 4; j++) { const u = (time * .7 + j / 4) % 1; ringLoop(cx, bot + L * (1 - u), cz, TT.R * (.75 - .25 * u) * (.8 + .2 * Math.sin(time * 9 + j)), .7 * f * Math.sin(u * 3.14), j % 2 ? VIO : WHT, .04); }
      if (drop >= .99 && s.phase === 'active') { decals.add(cx, gy, cz, TT.R * 1.25, ...VIO, .7 * f, 2, 1, 3); decals.add(cx, gy, cz, TT.R * (1 + .3 * Math.sin(time * 6)), ...MAG, .35, 0, (time * 1.4) % 1, 4); mark(cx, cz, TT.R, 1, 0, .5 * f, 5);
        glow.add(cx, gy + .3, cz, TT.R * 1.4, TT.R * .5, ...VIO, .5 * f, 0);
        for (let i = 0; i < (low ? 5 : 12); i++) { const u = (time * .9 + hash(i * 5.3)) % 1, an = hash(i) * 6.283 + time * 3 + u * 5, rr = TT.R * 1.3 * (1 - u * .7); shard(cx + Math.cos(an) * rr, gy + .2 + u * u * 4, cz + Math.sin(an) * rr, .07 + hash(i * 2) * .09, time * 4 + i, time * 3, i); } }
      if (s.phase === 'active' && s.t < .35) { const k = s.t / .35; glow.add(cx, gy + .4, cz, 3.2 * easeOut(k), 1.2, ...WHT, 1 - k, 0); decals.add(cx, gy, cz, TT.R * (1 + 2.2 * easeOut(k)), ...WHT, .8 * (1 - k), 0, k, 6); } }
  }

  /* ---------- Selos do Juízo ---------- */
  const LAY = [[0, 3, 0, .32], [1, 2.45, -.16, -.55], [2, 1.95, -.32, .85], [3, 1.4, -.48, -1.3], [4, .66, -.6, 0]];
  function sealStack(ox, oy, oz, dx, dy, dz, scale, k, a, seed, lockT, alignK) {
    D.set(dx, dy, dz).normalize(); Q.setFromUnitVectors(Z, D);
    for (let i = 0; i < LAY.length; i++) { const [ty, r, off, sp] = LAY[i], on = smooth((k * 1.6 - i * .18) / .4); if (on <= .01) continue;
      const ang = seed * (i + 1) + sp * time * (1 - .9 * alignK) + (alignK > .99 ? 0 : 0); Q2.setFromAxisAngle(Z, ang); Q2.premultiply(Q);
      put(seals, ox + D.x * off * scale, oy + D.y * off * scale, oz + D.z * off * scale, r * scale * (.6 + .4 * on), r * scale * (.6 + .4 * on), 1, ty, Math.max(k, lockT), a * on, seed + i, Q2); }
  }
  function drawSeals(s) {
    const TT = s.T, f = s.phase === 'fade' ? 1 - smooth(s.t / TT.fade) : 1, k = s.phase === 'form' ? s.k : 1, lockT = s.phase === 'lock' ? Math.min(1, s.t / .3) : s.phase === 'form' ? 0 : 1;
    if (s.broken) { const u = s.t / TT.fade; for (let i = 0; i < (low ? 14 : 30); i++) { const an = hash(i) * 6.283, v = 3 + hash(i * 3) * 4; shard(s.ox + Math.cos(an) * (.4 + v * u), s.oy + Math.sin(an) * (.4 + v * u) - 4 * u * u, s.oz + hash(i * 7) * (.5 + v * u * .3), .1 * (1 - u), time * 6 + i, i, time * 4); }
      glow.add(s.ox, s.oy, s.oz, 2.4 * (1 - u), 2.4 * (1 - u), ...MAG, .8 * (1 - u), 0); return; }
    const ax = s.dx, ay = s.dy, az = s.dz; sealStack(s.ox, s.oy, s.oz, ax, ay, az, .8, k, f, 1.7, lockT, s.phase === 'form' ? k * k : 1);
    _a.set(az, 0, -ax).normalize(); // satélites no leque
    for (const sg of [-1, 1]) { const sx = s.ox + _a.x * 2.7 * sg - ax * .4, sz = s.oz + _a.z * 2.7 * sg - az * .4, sy = s.oy - .3 + Math.sin(time * 2 + sg) * .12;
      const c = Math.cos(TT.fan * sg), n = Math.sin(TT.fan * sg), ddx = ax * c + az * n, ddz = -ax * n + az * c; sealStack(sx, sy, sz, ddx, 0, ddz, .34, smooth((k - .35) / .65), f, 3 + sg, lockT, k); }
    if (s.phase === 'form' && !low) for (let i = 0; i < 16; i++) { const u = (time * 1.3 + i / 16) % 1, an = i * 2.39996 + time, rr = 4.2 * (1 - u) + .2; // energia puxada para o centro do selo
      glow.add(s.ox + _a.x * Math.cos(an) * rr - ax * (1 - u) * .8, s.oy + Math.sin(an) * rr, s.oz + _a.z * Math.cos(an) * rr - az * (1 - u) * .8, .03, .25, ...(i % 2 ? GLD : MAG), u * k * .9, 3, an + 1.57); }
    glow.add(s.ox, s.oy, s.oz, 1.1 * k, 1.1 * k, ...MAG, .55 * k * f, 0); glow.add(s.ox, s.oy, s.oz, .45 * k, .45 * k, ...WHT, k * f * (.6 + .4 * Math.sin(time * 30)), 2, time);
    const gx = s.ox, gz = s.oz; if (s.phase === 'form' && s.k > .35 || s.phase === 'lock') { const pk = s.phase === 'lock' ? 1 : (s.k - .35) / .65, L = s.len * pk, pulse = s.phase === 'lock' ? .55 + .45 * Math.sin(time * 38) : .35;
      for (let u = 0; u < L; u += 1.2) { const x = gx + ax * u, z = gz + az * u; decals.add(x, ground(x, z), z, TT.w * 1.15, ...CRI, pulse * .55, 1, pk, u); }
      if (s.phase === 'lock') for (const q of [-1, 1]) { const c = Math.cos(TT.fan * q), n = Math.sin(TT.fan * q), ddx = ax * c + az * n, ddz = -ax * n + az * c; for (let u = 2; u < s.len * .9; u += 1.6) { const x = gx + ddx * u, z = gz + ddz * u; decals.add(x, ground(x, z), z, TT.satW * 1.3, ...MAG, .3, 1, 1, u); } } }
    if (s.phase === 'fire' || (s.phase === 'fade' && s.t < .3)) { const ff = s.phase === 'fade' ? 1 - s.t / .3 : 1, wv = TT.w * (1 + .08 * Math.sin(time * 60));
      const beam = (dx, dz, L, w, gold) => { D.set(dx, ay, dz).normalize(); Q.setFromUnitVectors(up, D); put(cores, s.ox, s.oy, s.oz, w * .75 * ff, L, w * .75 * ff, 1.4 * ff, gold, 0, 0, Q); put(cores, s.ox, s.oy, s.oz, w * .35 * ff, L, w * .35 * ff, 1.8 * ff, gold, 0, 0, Q);
        const ex = s.ox + D.x * L, ey = s.oy + D.y * L, ez = s.oz + D.z * L; glow.add(ex, ey, ez, w * 2.5 * ff, w * 2.5 * ff, ...WHT, ff, 2, time * 4); glow.add(ex, ey, ez, w * 4 * ff, w * 3 * ff, ...(gold ? GLD : MAG), .7 * ff, 0); return D; };
      const Dm = beam(ax, az, s.len, wv, 1); put(shells, s.ox, s.oy, s.oz, wv * 1.15, s.len, wv * 1.15, 0, .3 + .65 * (1 - ff), 1, 2.2, Q.setFromUnitVectors(up, Dm));
      for (let i = 0; i < 3 && !low; i++) { const u = ((time * 2.2 + i / 3) % 1) * s.len; _b.set(s.ox + ax * u, s.oy + ay * u, s.oz + az * u); for (let j = 0; j < 12; j++) { const a0 = j / 12 * 6.283, a1 = (j + 1) / 12 * 6.283, r = wv * 1.8; _a.set(az, 0, -ax);
        rib.seg(_b.x + _a.x * Math.cos(a0) * r, _b.y + Math.sin(a0) * r, _b.z + _a.z * Math.cos(a0) * r, _b.x + _a.x * Math.cos(a1) * r, _b.y + Math.sin(a1) * r, _b.z + _a.z * Math.cos(a1) * r, .035, .035, c4(GLD, .7 * ff), c4(WHT, .7 * ff)); } }
      if (s.satFired) for (const q of s.sat) beam(q.dx, q.dz, q.len, TT.satW, 0);
      for (let u = 0; u < s.len; u += 1.4) { const x = s.ox + ax * u, z = s.oz + az * u; decals.add(x, ground(x, z), z, TT.w * 1.6, ...GLD, .6 * ff, 2, 1, u); } }
    if (s.ex !== undefined && TT.blastR) sealImpact(s, TT);
  }
  /** MOD 391 — Selos do Juízo com PESO: clarão + onda de choque + coluna curta + lascas no ponto onde o feixe toca, brasa e
   *  cratera enquanto o feixe queima, e no fim a faixa inteira detona em cadeia (do selo para o alvo) com a explosão final. */
  function sealImpact(s, TT) {
    const et = s.phase === 'fire' ? s.t : TT.fire + s.t, ex = s.ex, ey = s.ey, ez = s.ez, seed = s.id * 13.7, live = s.phase === 'fire' ? 1 : 1 - smooth(s.t / TT.fade);
    if (et < 1) { const k = et, e = easeOut(Math.min(1, et / .3));
      if (et < .16) glow.add(ex, ey + 1.3, ez, 8 * (1 - et / .16) + 2, 8 * (1 - et / .16) + 2, ...WHT, 1 - et / .16, 0);
      glow.add(ex, ey + .9, ez, 3.8 * e, 3 * e, ...GLD, .95 * (1 - k), 0); glow.add(ex, ey + .5, ez, 5.5 * e, 1.6 * e, ...MAG, .6 * (1 - k), 0);
      decals.add(ex, ey, ez, TT.blastR * (.5 + 2.2 * e), ...GLD, .95 * (1 - k), 0, k, seed); decals.add(ex, ey, ez, TT.blastR * (.4 + 1.3 * e), ...WHT, .7 * (1 - k), 0, k, seed + 1);
      put(cores, ex, ey, ez, .7 * (1 - k), 10 * e, .7 * (1 - k), 1.7 * (1 - k), 1, 0, 0);
      if (!low && et < .55) for (let j = 0; j < 4; j++) { const m = lightningBolt(seed + j * 5 + Math.floor(et * 20), ex, ey + .2, ez, ex + Math.cos(j * 1.6 + seed) * 3.2, ey + 2 + hash(j + seed) * 3, ez + Math.sin(j * 1.6 + seed) * 3.2, BOLT, { depth: 2, jag: .35, branches: .35 });
        for (let i = 0; i < m; i++) { const g = BOLT[i]; rib.seg(g[0], g[1], g[2], g[3], g[4], g[5], .045 * g[6], .045 * g[6], c4(WHT, .9 * (1 - et / .55)), c4(GLD, .8 * (1 - et / .55))); } }
      for (let i = 0; i < (low ? 8 : 20); i++) { const an = hash(seed + i * 1.9) * 6.283, v = 3 + hash(seed + i) * 6, vy = 5 + hash(i * 3 + seed) * 8, tt = et * 1.2, y = ey + .3 + vy * tt - 9 * tt * tt; if (y < ey) continue; shard(ex + Math.cos(an) * v * tt, y, ez + Math.sin(an) * v * tt, .12 * (1 - k * .6), time * 7 + i, i, time * 5); }
      for (let i = 0; i < (low ? 5 : 12); i++) { const an = i / 12 * 6.283 + seed, r = TT.blastR * (.4 + 1.6 * e); dust.add(ex + Math.cos(an) * r, ey + .35 + hash(i + seed) * .5, ez + Math.sin(an) * r, 1.2 + k * 1.4, .9 + k, .12, .07, .1, .5 * (1 - k), 1, an, i); } }
    decals.add(ex, ey, ez, TT.blastR * 1.15, ...CRI, .75 * live, 1, 1, seed + 2); // cratera em brasa
    if (s.phase === 'fire') { for (let i = 0; i < (low ? 5 : 12); i++) { const u = (time * 1.7 + hash(seed + i)) % 1, an = hash(i * 7 + seed) * 6.283 + u * 2, r = .3 + u * 1.6;
        glow.add(ex + Math.cos(an) * r, ey + .2 + u * 3.4, ez + Math.sin(an) * r, .035, .3 * (1 - u) + .05, ...(i % 3 ? GLD : WHT), (1 - u) * .9, 3, an); }
      if (!low) for (let i = 0; i < 4; i++) { const u = (time * .6 + i / 4) % 1; dust.add(ex + (hash(i + seed) - .5) * 1.2, ey + .5 + u * 3, ez + (hash(i * 3 + seed) - .5) * 1.2, .9 + u * 1.6, .8 + u * 1.4, .1, .06, .09, .35 * (1 - u), 1, u * 6, i); }
      glow.add(ex, ey + .6, ez, 1.8, 1.8, ...GLD, .7 + .2 * Math.sin(time * 40), 0); }
    if (s.chainAt) { const d0 = et - (TT.fire - TT.det);
      for (let ci = 0; ci <= s.chainAt.length; ci++) { const fin = ci === s.chainAt.length, c = fin ? { x: ex, y: ey, z: ez, d: .3 } : s.chainAt[ci], lt = d0 - c.d, L = fin ? 1.5 : 1.1; if (lt < 0 || lt > L) continue;
        const k = lt / L, e = easeOut(Math.min(1, lt / .22)), S = fin ? 1.7 : 1, sd = seed + ci * 31;
        if (lt < .1) glow.add(c.x, c.y + 1, c.z, 3.2 * S, 3.2 * S, ...WHT, 1 - lt / .1, 0);
        glow.add(c.x, c.y + .7 * S, c.z, 2.3 * S * e, 2.8 * S * e, ...(fin ? GLD : MAG), 1 - k, 0); glow.add(c.x, c.y + .4, c.z, 3.4 * S * e, 1 * S, ...CRI, .55 * (1 - k), 0);
        decals.add(c.x, c.y, c.z, TT.chainR * S * (.8 + 1.6 * e), ...GLD, .9 * (1 - k), 0, k, sd); put(cores, c.x, c.y, c.z, .4 * S * (1 - k), 5 * S * e, .4 * S * (1 - k), 1.6 * (1 - k), 1, 0, 0);
        for (let i = 0; i < (low ? 4 : (fin ? 16 : 8)); i++) { const an = hash(sd + i * 1.3) * 6.283, v = 2 + hash(sd + i) * 4 * S, vy = 4 + hash(i * 5 + sd) * 6 * S, tt = lt * 1.15, y = c.y + .2 + vy * tt - 9 * tt * tt; if (y < c.y) continue; shard(c.x + Math.cos(an) * v * tt, y, c.z + Math.sin(an) * v * tt, .09 * S * (1 - k * .5), time * 6 + i, i, time * 4); }
        for (let i = 0; i < (low ? 2 : (fin ? 8 : 4)); i++) { const an = i / 8 * 6.283 + sd; dust.add(c.x + Math.cos(an) * 1.2 * S * e, c.y + .4 + k * 1.6, c.z + Math.sin(an) * 1.2 * S * e, (1 + k * 1.5) * S, (.9 + k) * S, .11, .06, .09, .5 * (1 - k), 1, an, i); } } }
  }

  /* ---------- Portais do Vazio ---------- */
  function drawPortals(s) {
    const TT = s.T;
    for (const p of s.portals) { if (p.state === 'gone' || p.open <= .005) continue; const o = p.open, ek = easeOut(o), wob = 1 + .04 * Math.sin(time * 7 + p.seed);
      D.set(p.nx, p.ny, p.nz); if (D.lengthSq() < .01) D.set(0, -1, 0); D.normalize(); Q.setFromUnitVectors(Z, D); Q2.setFromAxisAngle(Z, time * .4 + p.seed); Q2.premultiply(Q);
      const R = 1.25 * (s.rare ? .85 : 1), fired = s.shots.some(q => q.p === p.i && q.t < .08) ? 1 : 0;
      put(portals, p.x, p.y, p.z, R * Math.pow(o, .4) * wob, R * ek * wob, 1, o, Math.min(1, o * 1.4), p.seed, fired, Q2);
      glow.add(p.x - D.x * .3, p.y - D.y * .3, p.z - D.z * .3, R * 2.2 * ek, R * 2.2 * ek, ...VIO, .35 * o, 0); glow.add(p.x, p.y, p.z, R * .5, R * .5, ...WHT, .25 * o + fired * .8, 2, time);
      if (p.state === 'opening' && !low) for (let i = 0; i < 6; i++) { const an = i / 6 * 6.283 + time * 2; _a.set(Math.cos(an), Math.sin(an), 0).applyQuaternion(Q); glow.add(p.x + _a.x * R * 1.3 * (1 - o), p.y + _a.y * R * 1.3 * (1 - o), p.z + _a.z * R * 1.3 * (1 - o), .04, .28, ...MAG, .8 * (1 - o), 3, an); }
      if (!low) for (let i = 0; i < 3; i++) { const an = time * 1.8 + i * 2.09 + p.seed; _a.set(Math.cos(an) * R * 1.05, Math.sin(an) * R * 1.05, 0).applyQuaternion(Q); glow.add(p.x + _a.x, p.y + _a.y, p.z + _a.z, .08, .08, ...WHT, .7 * o, 2, an); } }
    for (const q of s.shots) { const sp = Math.hypot(q.vx, q.vy, q.vz) || 1, tl = Math.min(1.6, q.t * sp), ux = q.vx / sp, uy = q.vy / sp, uz = q.vz / sp, bx = q.x - ux * tl, by = q.y - uy * tl, bz = q.z - uz * tl;
      rib.seg(bx, by, bz, q.x, q.y, q.z, .02, .13, c4(CRI, .0), c4(CRI, .55)); rib.seg(q.x - ux * tl * .6, q.y - uy * tl * .6, q.z - uz * tl * .6, q.x, q.y, q.z, .01, .07, c4(VIO, .2), c4(WHT, 1));
      glow.add(q.x, q.y, q.z, .42, .42, ...VIO, .9, 0); glow.add(q.x, q.y, q.z, .16, .16, ...WHT, 1, 2, time * 9 + q.id);
      if (!low) { const r = hash(q.id + Math.floor(time * 30)); glow.add(q.x - ux * .5 + (r - .5) * .3, q.y - uy * .5 + (hash(r * 9) - .5) * .3, q.z - uz * .5, .025, .14, ...MAG, .8, 3, r * 6); } }
    for (const b of s.booms) { const gy = b.y, seed = b.id;
      if (b.state === 'small' || (b.state === 'collapse' && b.t < .35)) { const k = Math.min(1, b.t / (b.state === 'small' ? .6 : .35)); glow.add(b.x, gy + .4, b.z, 1.8 * easeOut(k), 1.4 * easeOut(k), ...WHT, 1 - k, 0); glow.add(b.x, gy + .3, b.z, 2.6 * easeOut(k), 1.2, ...VIO, .8 * (1 - k), 0);
        decals.add(b.x, gy, b.z, TT.r1 * (1 + 1.4 * easeOut(k)), ...VIO, .9 * (1 - k), 0, k, seed);
        for (let i = 0; i < (low ? 4 : 9); i++) { const an = hash(seed + i) * 6.283, v = 2.5 + hash(seed * 3 + i) * 3; glow.add(b.x + Math.cos(an) * v * k, gy + .2 + (1.6 * k - 2.2 * k * k), b.z + Math.sin(an) * v * k, .025, .18, ...(i % 2 ? MAG : WHT), 1 - k, 3, an); } }
      if (b.state === 'collapse') { const k = Math.min(1, b.t / TT.collapse), ck = smooth((b.t - .25) / (TT.collapse - .25)); mark(b.x, b.z, TT.r2, 1, k, .75 + .25 * Math.sin(time * (8 + 26 * k)), seed);
        const n = low ? 12 : 30; for (let i = 0; i < n; i++) { const u = (hash(seed * 1.3 + i) + time * (.5 + .6 * ck)) % 1, an = hash(seed + i * 7) * 6.283 + u * 4, rr = (2.9 * (1 - u) + .15) * (1 - .3 * ck), y = gy + .25 + hash(i) * 1.4 * (1 - u);
          if (i % 4 === 0) dust.add(b.x + Math.cos(an) * rr, y + .2, b.z + Math.sin(an) * rr, .3, .25, .12, .07, .16, .45 * (1 - u * .4) * ck, 1, an, i);
          else glow.add(b.x + Math.cos(an) * rr, y, b.z + Math.sin(an) * rr, .025, .22 * (1 - u) + .06, ...(i % 3 ? VIO : CRI), .9 * u * ck, 3, an + 1.57); }
        for (let i = 0; i < (low ? 3 : 7); i++) { const u = (hash(seed + i * 3) + time * .7) % 1, an = hash(seed * 5 + i) * 6.283 + u * 3, rr = 2.4 * (1 - u); shard(b.x + Math.cos(an) * rr, gy + .15 + u * .8, b.z + Math.sin(an) * rr, .06 + .05 * (1 - u), time * 5 + i, i, time * 3); }
        const core = .25 + .55 * (1 - ck) + .15 * Math.sin(time * 40) * ck; glow.add(b.x, gy + .6, b.z, core * 1.6, core * 1.6, ...MAG, .55 + .4 * ck, 0); glow.add(b.x, gy + .6, b.z, core * .6, core * .6, ...WHT, .4 + .6 * ck, 2, time * 2); }
      if (b.state === 'pillar') { const t = b.t, rise = easeOut(t / .14), H = TT.H2 * rise, fade = 1 - smooth((t - .45) / 1.05), er = smooth((t - .25) / 1.1), w = TT.r2;
        put(cores, b.x, gy, b.z, w * .38 * (1 - er * .7), H, w * .38 * (1 - er * .7), 1.5 * fade, 0, 0, 0); put(cores, b.x, gy, b.z, w * .16, H * (1 - er * .4), w * .16, 1.8 * fade, 0, 0, 0);
        Q.setFromAxisAngle(up, time * 3 + seed); put(shells, b.x, gy, b.z, w * (.42 + .3 * easeOut(t / .5)), H * (.9 + .1 * er), w * (.42 + .3 * easeOut(t / .5)), 0, .38 + .6 * er, 0, seed, Q);
        decals.add(b.x, gy, b.z, w * (1.2 + 3 * easeOut(t / .7)), ...VIO, .9 * (1 - smooth(t / .9)), 0, t / .9, seed); decals.add(b.x, gy, b.z, w * 1.4, ...MAG, .6 * fade, 1, 1, seed + 1);
        glow.add(b.x, gy + H, b.z, w * 2 * rise, w * 1.4 * rise, ...VIO, .8 * fade, 0); glow.add(b.x, gy + H * .5, b.z, w * 1.5, H * .5, ...MAG, .35 * fade, 0); if (t < .12) glow.add(b.x, gy + 1, b.z, 6, 6, ...WHT, 1 - t / .12, 0);
        if (!low && t < .7) for (let j = 0; j < 3; j++) { const m = lightningBolt(seed * 7 + j + Math.floor(t * 18), b.x, gy + .3, b.z, b.x + Math.cos(j * 2.1 + seed) * w * 2.2, gy + H * (.45 + .35 * hash(j + seed)), b.z + Math.sin(j * 2.1 + seed) * w * 2.2, BOLT, { depth: 2, jag: .3, branches: .3 });
          for (let i = 0; i < m; i++) { const g = BOLT[i]; rib.seg(g[0], g[1], g[2], g[3], g[4], g[5], .05 * g[6], .05 * g[6], c4(WHT, .9 * (1 - t / .7)), c4(VIO, .8 * (1 - t / .7))); } }
        for (let i = 0; i < (low ? 6 : 14); i++) { const an = hash(seed + i * 1.7) * 6.283, v = 3 + hash(seed + i) * 5, vy = 6 + hash(i * 3 + seed) * 7, tt = Math.min(t, 1.3), y = gy + .3 + vy * tt - 6 * tt * tt; if (y < gy) continue; shard(b.x + Math.cos(an) * v * tt, y, b.z + Math.sin(an) * v * tt, .1 * (1 - t / 1.5), time * 7 + i, i, time * 5); }
        for (let i = 0; i < (low ? 5 : 12); i++) { const u = hash(seed + i * 9), y = gy + u * H * (.5 + t * .5); dust.add(b.x + (hash(i + seed * 2) - .5) * w * 2.4 * (1 + t), y, b.z + (hash(i * 4 + seed) - .5) * w * 2.4 * (1 + t), 1.1 + t * 1.2, 1 + t, .1, .05, .14, .4 * smooth((t - .25) / .3) * (1 - smooth((t - .9) / .6)), 1, u * 6, i); } } }
  }

  return {
    update(dt, camera, spells, quality = 1) {
      time += dt; uTime.value = time; low = quality === 0; sn = 0; for (const B of [clouds, runes, seals, portals, marks, cores, shells]) B.n = 0;
      glow.begin(); dust.begin(); rib.begin(camera, time); decals.begin();
      if (spells) for (const s of spells) { if (s.type === 'gkVortex') drawVortex(s); else if (s.type === 'gkSeals') drawSeals(s); else if (s.type === 'gkPortals') drawPortals(s); }
      for (const B of [clouds, runes, seals, portals, marks, cores, shells]) { B.m.count = B.n; if (B.n) { B.m.instanceMatrix.needsUpdate = true; B.m.geometry.attributes.aFx.needsUpdate = true; } }
      shards.count = sn; shards.instanceMatrix.needsUpdate = true; glow.end(); dust.end(); rib.end(); decals.end(time);
    },
    stats() { return { clouds: clouds.n, runes: runes.n, seals: seals.n, portals: portals.n, marks: marks.n, cores: cores.n, shells: shells.n, shards: sn, glow: glow.count, dust: dust.count, rib: rib.used }; },
    clear() { for (const B of [clouds, runes, seals, portals, marks, cores, shells]) { B.n = 0; B.m.count = 0; } shards.count = 0; glow.begin(); glow.end(); dust.begin(); dust.end(); decals.begin(); decals.end(time); },
    dispose() { scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); glow.dispose(); dust.dispose(); rib.dispose(); decals.dispose(); }
  };
}
