/**
 * MOD 377 — RITO DO OLHO: transição II → III da Ganância no estilo do vídeo de referência do criador (olho.mp4, 23,9 s,
 * decomposto quadro a quadro em docs/combate/MOD377-OLHOS-E-COMBATE.md). Mesma ordem de batidas da referência:
 *   1 fenda    — um risco vermelho fino e incandescente se abre no escuro (com o lampejo invertido de mangá da referência)
 *   2 sigilo   — o olho-sigilo (íris carmesim, pupila em fenda, espinhos negros) com halo vermelho
 *   3 pontos   — pontos de luz vermelha desenham um cubo em perspectiva em volta do olho
 *   4 jaula    — a jaula poliédrica branca (barras grossas com traço duplo "desenhado") se forma
 *   5 mangá    — quadro invertido: jaula e olho em nanquim sobre branco, linhas de velocidade
 *   6 neon     — a jaula fica vermelha, barras de neon multicoloridas piscam (glitch cromático), fundo vermelho/azul
 *   7 lasers   — jaula branca + raios vermelhos radiais e círculos finos
 *   8 túnel    — pentágonos vermelhos/brancos em espiral; a câmera atravessa o túnel até o olho
 *   9 coroa    — quadro de mangá: a coroa negra de espinhos nasce em volta do corpo caído
 *  10 pilar    — pilar de energia vermelha sobe do corpo, anéis, ondas de choque, chão em grade vermelha (levante)
 *  11 erupção  — erupção maciça de cristais vermelhos (estouro; a forma III nasce)
 *  12 feixe    — feixe branco final com linhas de velocidade e riscos vermelhos; abre para a revelação
 * Nada de fumaça: só formas com estrutura (planos com shader, barras, anéis, cristais). Sem sangue.
 * O rito NÃO mexe em HP, fases ou hitboxes: só acompanha os estágios do diretor (greed-boss3d.js) e devolve uma câmera
 * autoral por batida (`cam`), que o jogo aplica enquanto o rito está ativo.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, out3 = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

/** Durações dos estágios do diretor II → III que o rito ocupa (charge = olho; rise = pilar; burst = erupção; reveal = feixe). */
export const RITE = Object.freeze({ charge: 8.6, rise: 1.83, burst: 1.0, reveal: 1.1 });
const T_RISE = RITE.charge, T_BURST = T_RISE + RITE.rise, T_REVEAL = T_BURST + RITE.burst, T_END = T_REVEAL + RITE.reveal;
/** Batidas [nome, início, fim] em segundos desde o início da carga — espelham a ordem da referência. */
export const RITE_BEATS = Object.freeze([
  ['fenda', 0, .9], ['sigilo', .9, 2.3], ['pontos', 2.3, 3.3], ['jaula', 3.3, 4.3], ['manga', 4.3, 4.75], ['neon', 4.75, 5.95],
  ['lasers', 5.95, 6.9], ['tunel', 6.9, 8.1], ['coroa', 8.1, T_RISE], ['pilar', T_RISE, T_BURST], ['erupcao', T_BURST, T_REVEAL], ['feixe', T_REVEAL, T_END]
]);
export const RITE_LENGTH = T_END;
export function riteBeat(t) { for (const [n, a, b] of RITE_BEATS) if (t < b) return { name: n, k: clamp((t - a) / (b - a), 0, 1), i: RITE_BEATS.findIndex(x => x[0] === n) }; return { name: 'fim', k: 1, i: RITE_BEATS.length }; }
/** Instante do rito em que cada estágio do diretor começa (sincronia por evento). */
export const RITE_STAGE_AT = Object.freeze({ charge: 0, rise: T_RISE, burst: T_BURST, reveal: T_REVEAL, done: T_END });

const VEIL_V = `uniform float uZ;varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,uZ,1.);}`;
const VEIL_F = `uniform float uT,uAsp,uBlack,uRed,uWhite,uInk,uLines,uHz;varying vec2 vP;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){vec2 p=vec2(vP.x*uAsp,vP.y);float r=length(p),a=atan(p.y,p.x);
 float id=floor((a+3.14159)/6.28318*220.),fl=floor(uT*14.);float sl=step(.66,h(id+fl*.37))*smoothstep(.32+.3*h(id*3.1+fl),1.3,r)*(.6+.4*h(id*7.7));
 vec3 c=vec3(0.);float al=0.;
 c=mix(c,vec3(0.),uBlack);al=max(al,uBlack);
 vec3 rg=mix(vec3(.42,.0,.03),vec3(.03,.04,.16),smoothstep(.25,1.5,abs(p.x)))*(1.-.35*smoothstep(.2,1.,vP.y));c=mix(c,rg,uRed);al=max(al,uRed);
 c=mix(c,vec3(1.),uWhite);al=max(al,uWhite);
 c=mix(c,vec3(.3),sl*uInk);
 c=mix(c,vec3(1.,.86,.9),sl*uLines);al=max(al,sl*uLines);
 float hz=0.;for(int i=0;i<4;i++){float fi=float(i);float y=-.42+.27*fi+.04*sin(uT*1.7+fi*2.);hz+=smoothstep(.007,.0,abs(vP.y-y-vP.x*.06*(fi-1.5)))*(.5+.5*h(fi+3.));}
 c+=vec3(1.,.08,.16)*hz*uHz;al=max(al,hz*uHz);
 gl_FragColor=vec4(c,al);}`;
const EYE_V = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const EYE_F = `uniform float uT,uOpen,uK,uInk,uSpike;varying vec2 vUv;
float h(float n){return fract(sin(n*91.7)*43758.5453);}
void main(){vec2 p=(vUv-.5)*vec2(4.,2.);float w=1.25,xx=clamp(p.x/w,-1.,1.),lid=max(.012,.5*uOpen)*(1.-xx*xx);
 float inside=step(abs(p.x),w)*smoothstep(lid+.012,lid-.012,abs(p.y));
 float rim=step(abs(p.x),w+.03)*exp(-abs(abs(p.y)-lid)*70.)*step(.06,uOpen);
 float ir=length(p),irR=.44*smoothstep(.08,.55,uOpen)+.001,iris=smoothstep(irR,irR-.02,ir)*inside;
 float ang=atan(p.y,p.x),stri=.62+.38*sin(ang*36.+h(floor(ang*5.))*6.)*sin(ir*42.-uT*3.);
 vec3 irisC=mix(vec3(1.,.6,.32),vec3(.8,.0,.03),smoothstep(.0,irR,ir))*stri;
 float ring=exp(-abs(ir-irR*.7)*95.)+exp(-abs(ir-irR)*75.);
 float pupil=smoothstep(1.,.82,length(vec2(p.x/.07,p.y/.33)))*iris;
 vec3 col=vec3(.25,.0,.02)*inside;col=mix(col,irisC*1.7,iris);col+=vec3(1.,.35,.25)*ring*iris*.9;col=mix(col,vec3(0.),pupil);col+=vec3(1.,.42,.48)*rim*1.7;
 float slit=exp(-abs(p.y)*55.)*(1.-smoothstep(.55,1.45,abs(p.x)))*(1.-smoothstep(.12,.45,uOpen));
 float slitG=exp(-abs(p.y)*8.)*(1.-smoothstep(.3,1.9,abs(p.x)))*(1.-smoothstep(.15,.6,uOpen));
 col+=vec3(1.,.78,.82)*slit*2.4+vec3(1.,.05,.14)*slitG*.9;
 vec2 e=p/vec2(w,.6);float er=length(e),ea=atan(e.y,e.x),N=18.,u=(ea+3.14159)/6.28318*N,si=floor(u),sf=fract(u)-.5;
 float L=(.22+.95*h(si+3.))*uSpike*(abs(sin(ea))>.3?1.:.45),tri=max(0.,1.-abs(sf)*2./(.32+.4*h(si)));
 float spike=step(1.,er)*step(er,1.+L*tri*tri)*step(.001,uSpike);
 col=mix(col,vec3(0.),spike);
 vec3 ink=mix(vec3(.04),vec3(.5),clamp(ring*iris*.9+iris*.25-pupil,0.,1.));col=mix(col,ink,uInk*clamp(inside+rim+spike,0.,1.));
 float al=clamp(inside+rim+slit+slitG*.8+spike,0.,1.)*uK;gl_FragColor=vec4(col,al);}`;
const HALO_F = `uniform float uK,uT;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);
 float g=exp(-r*2.4)*.8+exp(-r*8.)*1.1+exp(-abs(p.y)*26.)*exp(-abs(p.x)*1.4)*.7;gl_FragColor=vec4(vec3(1.,.05,.12)*g*uK*(.92+.08*sin(uT*9.)),1.);}`;
const RAYS_F = `uniform float uK,uT;varying vec2 vUv;float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x),u=(a+3.14159)/6.28318*44.,id=floor(u),f=abs(fract(u)-.5);
 float on=step(.45,h(id)),len=.35+.6*h(id+9.),th=.04+.05*h(id+4.);float ray=on*smoothstep(th,.0,f)*smoothstep(.1,.18,r)*smoothstep(len+.05,len-.1,r);
 float circ=exp(-abs(r-.62)*160.)*.7+exp(-abs(r-.9)*220.)*.5;gl_FragColor=vec4(vec3(1.,.06,.14)*(ray*1.4+circ)*uK,1.);}`;
const PILLAR_V = `varying vec2 vUv;varying float vF;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=1.-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`;
const PILLAR_F = `uniform float uT,uK,uW;varying vec2 vUv;varying float vF;float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float id=floor(vUv.x*42.),s=h(id),fl=fract(vUv.y*2.6-uT*(2.2+s*1.6)+s);float st=smoothstep(.0,.12,fl)*smoothstep(.7,.15,fl);
 float top=pow(1.-vUv.y,.65),body=.35+.65*st;vec3 red=vec3(1.,.04,.12),hot=vec3(1.,.82,.86);
 vec3 c=mix(red,hot,clamp(st*.55+uW,0.,1.))*(body*.8+pow(vF,2.)*1.1)*top;gl_FragColor=vec4(c*uK,1.);}`;
const GRID_F = `uniform float uK,uT;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*30.;float r=length(p);
 vec2 g=abs(fract(p*.75)-.5);float line=smoothstep(.47,.5,max(g.x,g.y));float wave=exp(-abs(r-uT*7.)*1.2);
 vec3 c=vec3(1.,.05,.12)*(line*(.55+wave)*exp(-r*.1)+exp(-r*.3)*.55);gl_FragColor=vec4(c*uK,1.);}`;

export function createEyeRite(T, scene, opts = {}) {
  const low = !!opts.low, root = new T.Group(); root.name = 'greed-eye-rite'; root.visible = false; scene.add(root);
  const geos = [], mats = [], G = g => (geos.push(g), g), M = m => (mats.push(m), m);
  const add = { transparent: true, depthWrite: false, toneMapped: false }, ADD = { ...add, blending: T.AdditiveBlending };
  const sh = (f, u, extra = {}, v = EYE_V) => M(new T.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: f, ...extra }));
  const plane = G(new T.PlaneGeometry(1, 1));
  // véu de tela (backdrop em profundidade escolhida: fica ATRÁS do rito e À FRENTE da arena)
  const VU = { uZ: { value: .99 }, uT: { value: 0 }, uAsp: { value: 1.7 }, uBlack: { value: 0 }, uRed: { value: 0 }, uWhite: { value: 0 }, uInk: { value: 0 }, uLines: { value: 0 }, uHz: { value: 0 } };
  const veil = new T.Mesh(G(new T.PlaneGeometry(2, 2)), sh(VEIL_F, VU, { transparent: true, depthWrite: false, depthTest: true, toneMapped: false }, VEIL_V)); veil.frustumCulled = false; veil.renderOrder = -5; root.add(veil);
  // o olho (grupo que sempre encara a câmera) + halo + raios
  const eyeG = new T.Group(); root.add(eyeG);
  const EU = { uT: { value: 0 }, uOpen: { value: 0 }, uK: { value: 0 }, uInk: { value: 0 }, uSpike: { value: 0 } };
  const eye = new T.Mesh(plane, sh(EYE_F, EU, { ...add, side: T.DoubleSide })); eye.scale.set(2.6, 1.3, 1); eye.renderOrder = 8; eyeG.add(eye);
  const HU = { uK: { value: 0 }, uT: { value: 0 } }, halo = new T.Mesh(plane, sh(HALO_F, HU, ADD)); halo.scale.setScalar(4.2); halo.position.z = -.05; halo.renderOrder = 6; eyeG.add(halo);
  const RU = { uK: { value: 0 }, uT: { value: 0 } }, rays = new T.Mesh(plane, sh(RAYS_F, RU, ADD)); rays.scale.setScalar(15); rays.position.z = -.3; rays.renderOrder = 5; eyeG.add(rays);
  // pontos que desenham o cubo
  const cubePts = []; { const s = 1.3, C = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) C.push([x * s, y * s, z * s]); for (const c of C) cubePts.push(c);
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const a = C[i], b = C[j], d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); if (Math.abs(d - 2 * s) > 1e-6) continue; for (const k of [.2, .4, .6, .8]) cubePts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]); } }
  const cubeG = new T.Group(); root.add(cubeG);
  const dots = new T.InstancedMesh(G(new T.SphereGeometry(.055, 8, 6)), M(new T.MeshBasicMaterial({ color: 0xff2a3a, ...ADD })), cubePts.length); dots.frustumCulled = false; cubeG.add(dots);
  const dotGlow = new T.InstancedMesh(G(new T.SphereGeometry(.11, 12, 8)), M(new T.MeshBasicMaterial({ color: 0xff0820, ...ADD, opacity: .22 })), cubePts.length); dotGlow.frustumCulled = false; cubeG.add(dotGlow);
  // jaulas poliédricas (dodecaedro + icosaedro) com traço duplo "desenhado" e barras de neon
  const edgesOf = (geo, r) => { const e = new T.EdgesGeometry(geo), p = e.attributes.position.array, out = []; for (let i = 0; i < p.length; i += 6) out.push([new T.Vector3(p[i], p[i + 1], p[i + 2]).multiplyScalar(r), new T.Vector3(p[i + 3], p[i + 4], p[i + 5]).multiplyScalar(r)]); e.dispose(); geo.dispose(); return out; };
  const EDGES = [...edgesOf(new T.DodecahedronGeometry(1, 0), 1.75).map(e => [...e, 0]), ...edgesOf(new T.IcosahedronGeometry(1, 0), 2.35).map(e => [...e, 1])];
  const cageG = new T.Group(); root.add(cageG); const box = G(new T.BoxGeometry(1, 1, 1));
  const cageMat = M(new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), sketchMat = M(new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: .75 }));
  const bars = new T.InstancedMesh(box, cageMat, EDGES.length), sketch = new T.InstancedMesh(box, sketchMat, EDGES.length); bars.frustumCulled = sketch.frustumCulled = false; cageG.add(bars, sketch);
  const jit = EDGES.map((e, i) => [new T.Vector3(Math.sin(i * 12.9) * .06, Math.cos(i * 7.3) * .06, Math.sin(i * 3.1) * .06), new T.Vector3(Math.cos(i * 5.7) * .07, Math.sin(i * 9.1) * .07, Math.cos(i * 2.3) * .07)]);
  const NEON = low ? 26 : 48, neonCols = [0x22e5ff, 0x2a6bff, 0x39ff6a, 0xfff02a, 0xff2ad4, 0xff5a1a], neon = new T.InstancedMesh(box, M(new T.MeshBasicMaterial({ toneMapped: false })), NEON); neon.frustumCulled = false; cageG.add(neon);
  const neonSpec = []; for (let i = 0; i < NEON; i++) { neonSpec.push({ e: (i * 7) % EDGES.length, t: .15 + ((i * .618) % 1) * .7, len: .28 + ((i * .37) % 1) * .35, ph: i * 1.7 }); neon.setColorAt(i, new T.Color(neonCols[i % neonCols.length])); }
  // túnel de pentágonos
  const tunnel = new T.Group(); root.add(tunnel); const RINGS = low ? 7 : 11, rings = [];
  for (let i = 0; i < RINGS; i++) { const m = new T.Mesh(G(new T.RingGeometry(1, i % 2 ? 1.13 : 1.18, 5, 1)), M(new T.MeshBasicMaterial({ color: i % 2 ? 0xffe2e6 : 0xff1430, ...add, side: T.DoubleSide, opacity: 1 }))); m.renderOrder = 7; tunnel.add(m); rings.push(m); }
  // coroa de espinhos negros em volta do corpo
  const crownG = new T.Group(); root.add(crownG); const SP = 30, cone = G(new T.ConeGeometry(.17, 1, 5)); cone.translate(0, .5, 0);
  const spikes = new T.InstancedMesh(cone, M(new T.MeshBasicMaterial({ color: 0x050405, depthTest: false, transparent: true, depthWrite: false })), SP), ghost = new T.InstancedMesh(cone, M(new T.MeshBasicMaterial({ color: 0x8a8a8a, transparent: true, opacity: .55, depthTest: false, depthWrite: false })), SP);
  spikes.frustumCulled = ghost.frustumCulled = false; spikes.renderOrder = 11; ghost.renderOrder = 10; crownG.add(ghost, spikes); // quadro de mangá: nanquim por cima do branco (sem teste de profundidade) + sombra cinza deslocada
  const crownSpec = []; for (let i = 0; i < SP; i++) { const inner = i >= 22, a = inner ? (i - 22) / 8 * Math.PI * 2 + .2 : i / 22 * Math.PI * 2, R = inner ? .85 : 1.55; crownSpec.push({ a, R, h: (inner ? .7 : 1.0) + ((i * .618) % 1) * (inner ? .9 : 1.5), tilt: inner ? .08 : .2 + ((i * .41) % 1) * .18, d: ((i * .29) % 1) * .35 }); }
  const orb = new T.Mesh(G(new T.SphereGeometry(.13, 12, 10)), M(new T.MeshBasicMaterial({ color: 0x050405, depthTest: false, transparent: true, depthWrite: false }))); orb.renderOrder = 11; crownG.add(orb);
  // pilar, núcleo, anéis, chão em grade, ondas de choque, fitas em espiral, feixe branco
  const pillarG = new T.Group(); root.add(pillarG); const cyl = G(new T.CylinderGeometry(1, 1, 1, 36, 1, true)); cyl.translate(0, .5, 0);
  const PU = { uT: { value: 0 }, uK: { value: 0 }, uW: { value: 0 } }, CU = { uT: { value: 0 }, uK: { value: 0 }, uW: { value: .6 } }, BU = { uT: { value: 0 }, uK: { value: 0 }, uW: { value: 1 } };
  const pillar = new T.Mesh(cyl, sh(PILLAR_F, PU, { ...ADD, side: T.DoubleSide }, PILLAR_V)), core = new T.Mesh(cyl, sh(PILLAR_F, CU, { ...ADD, side: T.DoubleSide }, PILLAR_V)), beam = new T.Mesh(cyl, sh(PILLAR_F, BU, { ...ADD, side: T.DoubleSide }, PILLAR_V));
  pillarG.add(pillar, core); root.add(beam);
  const torus = G(new T.TorusGeometry(1, .04, 6, 56)), tori = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(torus, M(new T.MeshBasicMaterial({ color: 0xff3a50, ...ADD }))); m.rotation.x = Math.PI / 2; pillarG.add(m); tori.push(m); }
  const GU = { uK: { value: 0 }, uT: { value: 0 } }, grid = new T.Mesh(plane, sh(GRID_F, GU, { ...ADD, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); grid.rotation.x = -Math.PI / 2; grid.scale.setScalar(30); root.add(grid);
  const ringGeo = G(new T.RingGeometry(.92, 1, 72)), waves = []; for (let i = 0; i < 3; i++) { const m = new T.Mesh(ringGeo, M(new T.MeshBasicMaterial({ color: 0xff2238, ...ADD, side: T.DoubleSide }))); m.rotation.x = -Math.PI / 2; root.add(m); waves.push({ m, t: 9 }); }
  const helix = (ph) => { const pts = []; for (let i = 0; i <= 64; i++) { const u = i / 64, a = ph + u * Math.PI * 5; pts.push(new T.Vector3(Math.cos(a) * (1.25 + u * .5), u * 9, Math.sin(a) * (1.25 + u * .5))); } return new T.CatmullRomCurve3(pts); };
  const ribbons = [0, 2.1, 4.2].map(ph => { const m = new T.Mesh(G(new T.TubeGeometry(helix(ph), 96, .045, 5)), M(new T.MeshBasicMaterial({ color: 0xff1a30, ...ADD }))); pillarG.add(m); return m; });
  // erupção: cristais vermelhos voando + línguas cristalinas pelo chão
  const SHN = low ? 30 : 72, crystal = G(new T.OctahedronGeometry(1, 0)), shards = new T.InstancedMesh(crystal, M(new T.MeshBasicMaterial({ toneMapped: false })), SHN); shards.frustumCulled = false; root.add(shards);
  const SH = []; for (let i = 0; i < SHN; i++) { SH.push({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), s: 0, age: 9, life: 1 }); shards.setColorAt(i, new T.Color().setRGB(1, (i % 5) * .006, .01 + (i % 3) * .012)); }
  const TN = low ? 10 : 18, tongues = new T.InstancedMesh(cone, M(new T.MeshBasicMaterial({ color: 0xff1a34, toneMapped: false })), TN); tongues.frustumCulled = false; root.add(tongues);
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _v = new T.Vector3(), _s = new T.Vector3(), _u = new T.Vector3(), _w = new T.Vector3(), UP = new T.Vector3(0, 1, 0), _e = new T.Euler();
  const hide = () => { for (const o of [veil, eyeG, cubeG, cageG, tunnel, crownG, pillarG, beam, grid, shards, tongues]) o.visible = false; for (const w of waves) w.m.visible = false; };
  hide();

  let st = null; // { t, B (chão), E (olho), u (lado da câmera), s (lateral), shake, fired }
  const camOut = { from: new T.Vector3(), to: new T.Vector3(), fov: 45, beat: '', k: 0 };
  function placeBars(k, lenK) { for (let i = 0; i < EDGES.length; i++) { const [a, b, outer] = EDGES[i], g = clamp(lenK * 2.3 - (i % 10) * .06 - outer * .25, 0, 1); _v.subVectors(b, a); const L = _v.length() * g; _q.setFromUnitVectors(UP, _u.copy(_v).normalize());
      _w.copy(a).addScaledVector(_u, L / 2); const th = (outer ? .055 : .085) * k; _m.compose(_w, _q, _s.set(th, Math.max(1e-4, L), th)); bars.setMatrixAt(i, _m);
      const [ja, jb] = jit[i]; _v.subVectors(_w.copy(b).add(jb), _s.copy(a).add(ja)); const L2 = _v.length() * g; _q.setFromUnitVectors(UP, _u.copy(_v).normalize()); _w.copy(a).add(ja).addScaledVector(_u, L2 / 2); _m.compose(_w, _q, _s.set(th * .45, Math.max(1e-4, L2), th * .45)); sketch.setMatrixAt(i, _m); }
    bars.instanceMatrix.needsUpdate = sketch.instanceMatrix.needsUpdate = true; }
  function placeNeon(on, time) { for (let i = 0; i < NEON; i++) { const n = neonSpec[i], [a, b] = EDGES[n.e], flick = on * (Math.sin(time * 23 + n.ph * 3.1) > -.35 ? 1 : 0); _v.subVectors(b, a); _u.copy(_v).normalize(); _q.setFromUnitVectors(UP, _u);
      _w.copy(a).addScaledVector(_v, n.t + .04 * Math.sin(time * 5 + n.ph)); _w.addScaledVector(_s.set(Math.sin(n.ph), Math.cos(n.ph * 1.3), Math.sin(n.ph * .7)).normalize(), .09); _m.compose(_w, _q, _s.set(.05 * flick, n.len * flick + 1e-4, .05 * flick)); neon.setMatrixAt(i, _m); }
    neon.instanceMatrix.needsUpdate = true; }
  function burst() { const B = st.B; for (let i = 0; i < SHN; i++) { const q = SH[i], a = i / SHN * Math.PI * 2 * 3.7 + Math.sin(i) * .4, up = .35 + ((i * .618) % 1) * 1.1, sp = 6 + ((i * .37) % 1) * 9;
      q.p.set(B.x + Math.cos(a) * .5, B.y + .3 + ((i * .21) % 1) * 1.4, B.z + Math.sin(a) * .5); q.v.set(Math.cos(a), up, Math.sin(a)).normalize().multiplyScalar(sp); q.r.set(i, i * 2, i * 3); q.w.set(4 + i % 5, 3 + i % 3, 5 - i % 4); q.s = .2 + ((i * .53) % 1) * .45; q.age = 0; q.life = 1.4 + ((i * .77) % 1) * .9; } }
  function wave(i) { const w = waves[i]; w.t = 0; w.m.visible = true; }

  function camFor(t) { const { E, B, u, s } = st, b = riteBeat(t), k = b.k, P = (o, d, az, h) => o.clone().addScaledVector(_v.copy(u).multiplyScalar(Math.cos(az)).addScaledVector(s, Math.sin(az)), d).add(_s.set(0, h, 0));
    let from, to = E.clone(), fov = 40; const Bh = (y) => B.clone().add(_s.set(0, y, 0));
    switch (b.name) {
      case 'fenda': from = P(E, 3.4 - .4 * k, 0, 0); fov = 38; break;
      case 'sigilo': from = P(E, 4.4 - .6 * ease(k), .05 * k, .05); fov = 36; break;
      case 'pontos': from = P(E, 5.2, .1 + .35 * k, .25); fov = 42; break;
      case 'jaula': from = P(E, 4.9 - .3 * k, .45 - .6 * k, .5 - .4 * k); fov = 46; break;
      case 'neon': from = P(E, 5.1, -.15 - .3 * k, -.55); fov = 48; break;
      case 'manga': from = P(E, 4.5, .6, .25); fov = 44; break;
      case 'lasers': from = P(E, 3.6 - .4 * k, -.3 + .2 * k, 0); fov = 52; break;
      case 'tunel': from = P(E, 8.2 - 6.4 * ease(k), .05 * Math.sin(k * 6), .15 * (1 - k)); fov = 46 + 12 * k; break;
      case 'coroa': from = P(B, 8.6, .15, 2.4); to = Bh(1.25); fov = 40; break;
      case 'pilar': from = P(B, 7.8, .3, .7); to = Bh(2.4 + 2.2 * ease(k)); fov = 50; break;
      case 'erupcao': from = P(B, 11 + 2 * out3(k), .15, 1.6); to = Bh(2.4); fov = 54; break;
      default: from = P(B, 7.6 - k, .05, 1.6); to = Bh(2.6); fov = 48;
    }
    const amp = st.calm ? 0 : b.name === 'erupcao' ? .16 * (1 - k) : b.name === 'pilar' ? .05 : b.name === 'manga' || b.name === 'coroa' ? .03 : 0;
    if (amp) from.add(_s.set(Math.sin(t * 61) * amp, Math.sin(t * 47 + 1) * amp, Math.sin(t * 53 + 2) * amp));
    camOut.from.copy(from); camOut.to.copy(to); camOut.fov = fov; camOut.beat = b.name; camOut.k = k; return camOut; }

  return {
    root,
    get active() { return !!st; },
    get t() { return st ? st.t : 0; },
    get beat() { return st ? riteBeat(st.t).name : null; },
    /** Nas batidas do olho e da coroa o corpo caído fica oculto (o quadro é o olho/coroa, como na referência). */
    get hideBody() { return !!st && riteBeat(st.t).i <= 8; },
    /** Câmera autoral da batida atual (null fora do rito). */
    get cam() { return st && st.t < T_END ? camOut : null; },
    /** anchor: {x, y (chão), z, yaw}; side: vetor {x,z} do chefe para o lado da câmera (normalmente o herói). */
    start(anchor, side, o = {}) { const B = new T.Vector3(anchor.x, anchor.y, anchor.z), u = new T.Vector3(side ? side.x : Math.sin(anchor.yaw || 0), 0, side ? side.z : Math.cos(anchor.yaw || 0)); if (u.lengthSq() < 1e-6) u.set(0, 0, 1); u.normalize();
      st = { t: 0, B, E: B.clone().addScaledVector(u, 1.2).add(new T.Vector3(0, 2.7, 0)), u, s: new T.Vector3(-u.z, 0, u.x), calm: !!o.calm, fired: {} }; root.visible = true; for (const q of SH) q.age = 9; for (const w of waves) w.t = 9; },
    /** Sincroniza com o estágio do diretor (rise/burst/reveal/done). Nunca volta no tempo. */
    stage(name) { if (!st) return; const at = RITE_STAGE_AT[name]; if (at != null && at > st.t) st.t = at; if (name === 'done') this.stop(); },
    stop() { st = null; root.visible = false; hide(); },
    update(dt, camera) {
      if (!st) return null; st.t += dt; const t = st.t, time = t, b = riteBeat(t), k = b.k, n = b.name; if (t >= T_END) { this.stop(); return null; }
      hide(); root.visible = true; const cam = camFor(t);
      // véu: profundidade logo atrás do olho (ou do corpo nas batidas de chão)
      if (camera) { const target = b.i <= 7 ? st.E : st.B, d = b.name === 'coroa' ? camera.near * 3 : Math.max(camera.near * 2, cam.from.distanceTo(target) + (b.i <= 7 ? 1.9 : 3.2)), n0 = camera.near, f0 = camera.far; VU.uZ.value = clamp(((f0 + n0) * d - 2 * f0 * n0) / ((f0 - n0) * d), -1, .9999); VU.uAsp.value = camera.aspect || 1.7; }
      VU.uT.value = time; for (const key of ['uBlack', 'uRed', 'uWhite', 'uInk', 'uLines', 'uHz']) VU[key].value = 0; veil.visible = true;
      // olho
      eyeG.position.copy(st.E); eyeG.quaternion.copy(camera ? camera.quaternion : eyeG.quaternion); EU.uT.value = HU.uT.value = RU.uT.value = time;
      EU.uInk.value = 0; RU.uK.value = 0; let eyeOn = b.i <= 7;
      if (n === 'fenda') { const inv = k > .62 && k < .8 ? 1 : 0; VU.uBlack.value = .93 * ease(k / .25) * (1 - inv); VU.uWhite.value = inv; VU.uInk.value = inv; EU.uInk.value = inv; EU.uOpen.value = 0; EU.uK.value = ease(k / .35); EU.uSpike.value = 0; HU.uK.value = .35 * ease(k / .5) * (1 - inv); eye.scale.set(2.6 * (.4 + .6 * out3(k / .6)), 1.3, 1); }
      else { eye.scale.set(2.6, 1.3, 1); EU.uK.value = 1; }
      if (n === 'sigilo') { VU.uBlack.value = .93; EU.uOpen.value = out3(k / .45); EU.uSpike.value = ease((k - .3) / .5); HU.uK.value = .55 + .25 * ease(k); }
      if (n === 'pontos') { VU.uBlack.value = .93 - .2 * k; EU.uOpen.value = 1; EU.uSpike.value = 1; HU.uK.value = .8; cubeG.visible = true; }
      if (n === 'jaula') { VU.uBlack.value = .7; VU.uRed.value = .25 * k; EU.uOpen.value = 1; EU.uSpike.value = 1; HU.uK.value = .7; cageG.visible = true; cageMat.color.setRGB(1, 1, 1); sketchMat.color.setRGB(1, .9, .92); placeBars(1, k); placeNeon(0, time); }
      if (n === 'neon') { VU.uRed.value = .92; EU.uOpen.value = 1; EU.uSpike.value = 1; HU.uK.value = .95; RU.uK.value = .25; cageG.visible = true; cageMat.color.setRGB(.95, .03, .08); sketchMat.color.setRGB(.25, 0, .02); placeBars(1.25, 1); placeNeon(1, time); }
      if (n === 'manga') { VU.uWhite.value = 1; VU.uInk.value = 1; EU.uOpen.value = 1; EU.uSpike.value = 1; EU.uInk.value = 1; HU.uK.value = 0; cageG.visible = true; cageMat.color.setRGB(.02, .02, .02); sketchMat.color.setRGB(.15, .15, .15); placeBars(1.15, 1); placeNeon(0, time); cageG.scale.setScalar(.78); }
      if (n === 'lasers') { VU.uBlack.value = .9; VU.uRed.value = .35; EU.uOpen.value = 1; EU.uSpike.value = 1; HU.uK.value = 1; RU.uK.value = .9 + .6 * Math.sin(k * Math.PI); cageG.visible = true; cageMat.color.setRGB(1, .96, .97); sketchMat.color.setRGB(1, .2, .3); placeBars(1.2, 1); placeNeon(0, time); }
      if (n === 'tunel') { const fl = k > .38 && k < .46 ? 1 : 0; VU.uBlack.value = .88 * (1 - fl); VU.uRed.value = .2; VU.uWhite.value = .7 * fl; EU.uOpen.value = 1; EU.uSpike.value = 1; HU.uK.value = .9; tunnel.visible = true; const dir = st.u; tunnel.position.copy(st.E); tunnel.quaternion.setFromUnitVectors(_v.set(0, 0, 1), dir);
        for (let i = 0; i < RINGS; i++) { const r = rings[i], z = ((i / RINGS + k * .55) % 1) * 6.4, sc = .3 + z * .17; r.position.set(0, 0, z); r.scale.setScalar(sc); r.rotation.z = time * (i % 2 ? 1.6 : -1.1) + i * .7 + z * .35; r.material.opacity = clamp(z / .6, 0, 1); } }
      eyeG.visible = eyeOn;
      if (cubeG.visible) { cubeG.position.copy(st.E); cubeG.rotation.set(.45 + time * .25, time * .5 + .6, .15); for (let i = 0; i < cubePts.length; i++) { const on = clamp(k * 1.35 * cubePts.length - i, 0, 1), dr = 1 + .08 * Math.sin(time * 3 + i);
          _m.compose(_v.fromArray(cubePts[i]).multiplyScalar(dr), _q.identity(), _s.setScalar(Math.max(1e-4, on))); dots.setMatrixAt(i, _m); dotGlow.setMatrixAt(i, _m); } dots.instanceMatrix.needsUpdate = dotGlow.instanceMatrix.needsUpdate = true; }
      if (n !== 'manga') cageG.scale.setScalar(1);
      if (cageG.visible) { cageG.position.copy(st.E); cageG.rotation.set(.35 + time * .32, time * .45, .2 + time * .12); }
      // coroa
      if (n === 'coroa') { VU.uWhite.value = 1; VU.uInk.value = 1; crownG.visible = true; crownG.position.copy(st.B); for (let i = 0; i < SP; i++) { const c = crownSpec[i], g = out3((k - c.d) / .5);
          _e.set(0, -c.a, -c.tilt); _q.setFromEuler(_e); _m.compose(_v.set(Math.cos(c.a) * c.R, 0, Math.sin(c.a) * c.R), _q, _s.set(1, Math.max(1e-4, c.h * g), 1)); spikes.setMatrixAt(i, _m);
          _m.compose(_v.set(Math.cos(c.a) * c.R * 1.08 + .18, -.05, Math.sin(c.a) * c.R * 1.08 + .1), _q, _s.set(1.25, Math.max(1e-4, c.h * g * 1.12), 1.25)); ghost.setMatrixAt(i, _m); } spikes.instanceMatrix.needsUpdate = ghost.instanceMatrix.needsUpdate = true; orb.position.set(0, 2.1 + .1 * Math.sin(time * 4), 0); orb.scale.setScalar(ease(k / .4)); }
      // pilar (levante) → erupção (estouro) → feixe (revelação)
      if (b.i >= 9) { veil.visible = n === 'feixe'; grid.visible = true; grid.position.set(st.B.x, st.B.y + .03, st.B.z); GU.uT.value = t - T_RISE; GU.uK.value = n === 'feixe' ? 1 - ease(k) : 1; }
      if (n === 'pilar' || n === 'erupcao') { pillarG.visible = true; pillarG.position.copy(st.B); PU.uT.value = CU.uT.value = time; const rise = n === 'pilar' ? out3(k / .45) : 1, fade = n === 'erupcao' ? 1 - ease((k - .5) / .5) * .6 : 1;
        pillar.scale.set(1.4 + .12 * Math.sin(time * 18), 16 * rise, 1.4); core.scale.set(.55, 16 * rise, .55); PU.uK.value = 1.05 * fade; CU.uK.value = 1.5 * fade;
        tori.forEach((m, i) => { const q = ((time * .55 + i / tori.length) % 1); m.position.y = q * 9 * rise; m.scale.setScalar(1.3 + q * 1.8 + .2 * Math.sin(time * 5 + i)); m.material.opacity = (1 - q) * fade; });
        ribbons.forEach((m, i) => { m.rotation.y = time * (1.6 + i * .3) + i; m.scale.set(1, rise, 1); m.material.opacity = .9 * fade; });
        if (!st.fired.w0) { st.fired.w0 = 1; wave(0); } if (n === 'pilar' && k > .55 && !st.fired.w1) { st.fired.w1 = 1; wave(1); } }
      if (n === 'erupcao') { if (!st.fired.burst) { st.fired.burst = 1; burst(); wave(2); } tongues.visible = true; for (let i = 0; i < TN; i++) { const a = i / TN * Math.PI * 2 + .3 * Math.sin(i * 3), g = Math.sin(clamp(k * 1.25 - (i % 4) * .05, 0, 1) * Math.PI), L = (1.6 + (i % 5) * .5) * g;
          _e.set(0, -a, -1.2 + (i % 3) * .12); _q.setFromEuler(_e); _m.compose(_v.set(st.B.x + Math.cos(a) * .6, st.B.y, st.B.z + Math.sin(a) * .6), _q, _s.set(1.4 * g + 1e-4, Math.max(1e-4, L), 1.4 * g + 1e-4)); tongues.setMatrixAt(i, _m); } tongues.instanceMatrix.needsUpdate = true; }
      if (n === 'feixe') { VU.uLines.value = .85 * (1 - ease(k)); VU.uHz.value = 1 - ease((k - .4) / .6); beam.visible = true; beam.position.copy(st.B); BU.uT.value = time; const g = out3(k / .2) * (1 - ease((k - .55) / .45)); beam.scale.set(1.5 * g + 1e-3, 18, 1.5 * g + 1e-3); BU.uK.value = 1.2 * g; }
      for (let i = 0; i < waves.length; i++) { const w = waves[i]; w.t += dt; if (w.t > 1.3) continue; w.m.visible = true; w.m.position.set(st.B.x, st.B.y + .05, st.B.z); w.m.scale.setScalar(.5 + out3(w.t / 1.1) * (8 + i * 3)); w.m.material.opacity = 1 - ease((w.t - .2) / 1.1); }
      let live = 0; for (let i = 0; i < SHN; i++) { const q = SH[i]; if (q.age >= q.life) { _m.makeScale(0, 0, 0); shards.setMatrixAt(i, _m); continue; } live++; q.age += dt; q.v.y -= 9 * dt; q.v.multiplyScalar(Math.exp(-.6 * dt)); q.p.addScaledVector(q.v, dt);
        if (q.p.y < st.B.y + .05) { q.p.y = st.B.y + .05; q.v.multiplyScalar(.3); q.v.y = Math.abs(q.v.y) * .3; } q.r.x += q.w.x * dt; q.r.y += q.w.y * dt; q.r.z += q.w.z * dt; _q.setFromEuler(q.r); const u = q.age / q.life, sc = q.s * (u < .08 ? u / .08 : 1 - ease((u - .65) / .35)) * (camera && q.p.distanceTo(camera.position) < 2.2 ? 0 : 1); /* nada colado na lente */ _m.compose(q.p, _q, _s.set(sc * .45, sc * 1.7, sc * .45)); shards.setMatrixAt(i, _m); }
      shards.visible = live > 0; shards.instanceMatrix.needsUpdate = true;
      return cam;
    },
    stats() { return st ? { t: +st.t.toFixed(2), beat: riteBeat(st.t).name, shards: SH.filter(q => q.age < q.life).length, veil: veil.visible, eye: eyeG.visible } : null; },
    dispose() { this.stop(); scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); for (const m of [dots, dotGlow, bars, sketch, neon, spikes, shards, tongues]) m.dispose?.(); }
  };
}
