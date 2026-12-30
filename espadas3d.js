/**
 * Mod 467 — os quatro modelos das espadas da loja, esculpidos das referências do criador (tools/espadas/), e a aura viva em volta
 * de cada lâmina. A aura segue o contorno REAL da arma (mapa de distância em espadas-contorno.png), por isso a chama nasce do fio
 * e não de um brilho redondo. Quatro auras diferentes: fogo rubro, véu de sangue, tinta com runas e raios de sol.
 */
/* grip = altura do meio do cabo no modelo; escala no mundo; fio/ponta em coordenadas do modelo; col = coluna no atlas */
export const ESPADAS = Object.freeze({
  aurora: { arquivo: './EspadaCaveira.glb', col: 0, tipo: 0, grip: .35, escala: .74, base: [0, .70, 0], ponta: [0, 1.985, 0], brilho: 1.5 },
  vigilia: { arquivo: './EspadaGotica.glb', col: 1, tipo: 1, grip: .28, escala: .68, base: [0, .78, 0], ponta: [0, 1.985, 0], brilho: 1.6 },
  quantum: { arquivo: './EspadaDragao.glb', col: 2, tipo: 2, grip: .29, escala: .69, base: [0, .90, 0], ponta: [.075, 1.985, 0], brilho: 1.7 },
  celeste: { arquivo: './EspadaSol.glb', col: 3, tipo: 3, grip: .30, escala: .72, base: [0, .74, 0], ponta: [0, 1.985, 0], brilho: 1.25 },
  /* Mod 549: a Florada da Mestra Chiyo. Tem o próprio mapa de contorno (tools/espadas/contorno.mjs). */
  sakura: { arquivo: './EspadaSakura.glb', mapa: './sakura-contorno.png', col: 0, tipo: 4, grip: .27, escala: .76, base: [0, .60, 0], ponta: [0, 1.985, 0], brilho: 1.1 },
});
const RUIDO = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}float fbm(vec2 p){return vn(p)*.55+vn(p*2.03+7.)*.3+vn(p*4.1+3.)*.15;}';
let atlas = null;
export function atlasEspadas(T) {
  if (!atlas) { atlas = new T.TextureLoader().load('./espadas-contorno.png'); atlas.colorSpace = T.NoColorSpace; atlas.minFilter = T.LinearFilter; atlas.generateMipmaps = false; }
  return atlas;
}

const mapas = new Map();
const contorno = (T, E) => { if (!E.mapa) return atlasEspadas(T); if (!mapas.has(E.mapa)) { const t = new T.TextureLoader().load(E.mapa); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; mapas.set(E.mapa, t); } return mapas.get(E.mapa); };

const AURA = [
  /* fogo rubro: línguas que sobem pelo fio, miolo claro e fumaça preta na borda */
  `vec2 o=vec2((fbm(vec2(p.x*7.,p.y*3.-t*2.2))-.5)*.10,-.05*fbm(vec2(p.x*9.,p.y*4.-t*3.)));d=dist(p+o*(.6+forca));
   float n=fbm(vec2(p.x*9.,p.y*4.2-t*3.1)),alt=(14.+46.*forca)*(.35+n*1.1)*mix(.35,1.,lam);float h=(1.-clamp(-d/alt,0.,1.))*step(d,14.);float f=smoothstep(.12,.75,h*(.55+n*.8));
   c=mix(vec3(.10,.0,.01),vec3(.95,.05,.02),smoothstep(.1,.55,f));c=mix(c,vec3(1.,.42,.10),smoothstep(.55,.85,f));c=mix(c,vec3(1.,.9,.7),smoothstep(.88,1.,f)*forca);a=f*(.42+.5*forca);c*=a;a*=.85;`,
  /* véu de sangue: fiapos finos que escorrem para baixo e um pulso prateado que percorre o fio */
  `float n=fbm(vec2(p.x*15.,p.y*2.6+t*.9)),faixa=exp(-pow(d/(5.+9.*forca),2.));float pulso=exp(-pow((fract(p.y*.42-t*.55)-.5)*9.,2.));
   float gota=smoothstep(.62,.8,n)*smoothstep(-(18.+34.*forca),-1.,d)*step(d,6.);c=vec3(.55,.0,.05)*gota*(.5+forca)+mix(vec3(.8,.03,.08),vec3(1.,.86,.88),pulso)*faixa*(.18+pulso*.75+forca*.45)*lam;a=gota*.55+faixa*.25*lam;`,
  /* tinta e runas: fumaça preta rente ao fio e traços carmim que acendem em fila até a ponta */
  `float n=fbm(vec2(p.x*11.-t*.5,p.y*5.-t*1.5));float tinta=smoothstep(.45,.72,n)*smoothstep(-(16.+38.*forca),-1.,d)*step(d,5.);float fio=exp(-pow((d-1.)/3.2,2.));
   float fase=fract(p.y*.8-t*.7),corre=smoothstep(.0,.25,fase)*(1.-smoothstep(.25,.6,fase));c=vec3(1.,.04,.09)*fio*(.14+corre*.9+forca*.9)*lam+vec3(1.,.8,.84)*fio*forca*corre*.8;a=tinta*(.55+.35*forca)*lam+fio*.3*lam;`,
  /* raios de sol: halo curto e agulhas de luz perpendiculares à lâmina, mais a coroa na guarda */
  `float fora=step(d,2.),halo=exp(d/(9.+16.*forca))*fora;float corre=pow(.5+.5*sin(p.y*7.-t*5.),6.);float ag=pow(vn(vec2(p.y*30.,floor(t*2.)*.0+1.)),5.)*exp(d/(9.+40.*forca))*fora*forca;
   vec2 g=p-vec2(0.,.655);float r=length(g),an=atan(g.y,g.x);float coroa=pow(abs(cos(an*4.+t*.5)),26.)*exp(-r*(9.-3.*forca))*step(d,4.);float vivo=.75+.25*sin(t*2.3+p.y*4.);
   c=vec3(1.,.70,.22)*halo*(.34+forca*.5)*vivo+vec3(1.,.86,.5)*(ag*1.6+halo*corre*.45*lam+coroa*(.8+forca));a=halo*.10;`,
  /* sakura: luz rosa rente ao fio que respira e pétalas que se soltam dele e caem devagar */
  `float fio=exp(-pow(d/(3.6+7.*forca),2.)),sopro=.6+.4*sin(t*1.7-p.y*3.2);vec2 g=vec2(p.x*9.,p.y*7.+t*.55),id=floor(g);float h=h1(id+3.),g2=t*(.7+h)+h*30.;vec2 q=fract(g)-.5-vec2(h-.5,h1(id+9.)-.5)*.5;q=vec2(q.x*cos(g2)+q.y*sin(g2),-q.x*sin(g2)+q.y*cos(g2));
   float pt=smoothstep(.20,.13,length(q*vec2(1.7,1.))+.05*smoothstep(.1,.0,abs(q.x))*step(.08,q.y))*step(.62-.3*forca,h)*smoothstep(-(16.+26.*forca),-2.,d)*step(d,4.);
   c=mix(vec3(1.,.30,.58),vec3(1.,.90,.95),fio*fio)*fio*(.26+.55*forca)*sopro*lam+mix(vec3(1.,.50,.72),vec3(1.,.88,.93),h)*pt*.85;a=pt*.8+fio*.14*lam;`,
];
/** Plano que gira em torno do eixo da lâmina para a câmera (visto de lado, encolhe junto com o perfil da arma). */
function auraMaterial(T, E) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { mapa: { value: contorno(T, E) }, t: { value: 0 }, forca: { value: 0 } },
    vertexShader: `varying vec2 q;varying float perto;void main(){vec3 eixo=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);vec3 lado=normalize(cross(eixo,normalize(c.xyz)));
      vec3 mx=(modelViewMatrix*vec4(1.,0.,0.,0.)).xyz;float esc=length(mx),d=dot(lado,mx/esc);q=vec2(position.x*(d<0.?-1.:1.),position.y);c.xyz+=lado*position.x*esc*mix(.42,1.,abs(d));perto=smoothstep(.25,.9,-c.z);gl_Position=projectionMatrix*c;}`,
    fragmentShader: `precision highp float;varying vec2 q;varying float perto;uniform sampler2D mapa;uniform float t,forca;${RUIDO}
      float dist(vec2 p){float x=clamp((p.x/.64+.5)*80.,1.,79.);return texture2D(mapa,vec2((${(E.col * 80).toFixed(1)}+x)/${E.mapa ? '80.' : '448.'},(p.y+.024)/2.048)).r*255.-128.;}
      void main(){vec2 p=q;float d=dist(p),lam=smoothstep(.45,.75,p.y);vec3 c=vec3(0.);float a=0.;${AURA[E.tipo]}
      float borda=smoothstep(.32,.24,abs(p.x))*smoothstep(0.,.08,p.y)*smoothstep(2.02,1.96,p.y);c*=borda*perto;a*=borda*perto;if(max(a,max(c.r,c.g))<.012)discard;gl_FragColor=vec4(c,clamp(a,0.,1.));}`,
  });
}

/**
 * Carrega uma espada e devolve o grupo no MESMO quadro da espada branca (cabo em y=.63, ponta para −Y, escala .62 por fora),
 * com userData.blade (fio real para o dano e o rastro) e userData.aura (material para animar).
 */
const prontas = new Map();
export function carregarEspada(T, loader, id) {
  const E = ESPADAS[id];
  if (!E) return Promise.reject(new Error('espada desconhecida: ' + id));
  if (prontas.has(id)) return prontas.get(id);
  const p = new Promise((ok, erro) => loader.load(E.arquivo, g => {
    const k = E.escala / .62, raiz = new T.Group(); raiz.name = 'Espada467_' + id;
    const arma = g.scene;
    arma.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      if (o.material) { o.material.envMapIntensity = 1.2; if (o.material.emissiveMap) o.material.emissiveIntensity = E.brilho; }
    });
    const mat = auraMaterial(T, E), geo = new T.PlaneGeometry(.64, 2.024, 1, 12); geo.translate(0, 1.012, 0);
    const aura = new T.Mesh(geo, mat); aura.name = 'Aura467'; aura.frustumCulled = false; aura.renderOrder = 9; aura.castShadow = false; arma.add(aura);
    const pivo = new T.Group(); pivo.position.set(0, .63, 0); pivo.rotation.z = Math.PI; pivo.scale.setScalar(k);
    arma.position.set(0, -E.grip, 0); pivo.add(arma); raiz.add(pivo);
    const no = v => { const o = new T.Vector3(...v); o.y -= E.grip; return o.multiplyScalar(k).applyEuler(pivo.rotation).add(pivo.position).toArray(); };
    raiz.userData.blade = { base: no(E.base), tip: no(E.ponta) }; raiz.userData.aura = mat;
    ok(raiz);
  }, undefined, erro));
  prontas.set(id, p); p.catch(() => prontas.delete(id));
  return p;
}
