/**
 * Mod 547 (G3) — o estouro de energia dos poderes do herói.
 *
 * Pedido do criador: energia bem grande, impacto de onda de energia muito forte e explosão bonita, nada genérico.
 * O estouro antigo era uma bola de névoa. Este tem forma: um clarão que fecha e abre, um corpo de energia com borda nítida
 * (três tons, com filamentos, que se rasga em vez de desbotar), uma casca que passa por cima dele, uma parede de choque que
 * corre pelo chão, o chão rachado e quente, uma coluna que sobe, lanças de luz, faíscas e pedras.
 * Cada poder tem cor, desenho no chão e temperamento próprios (ESTOUROS). Só visual: quem dá dano é a regra de cada poder.
 * Tudo sai de um conjunto fixo de peças (nada é criado durante a luta). Referências: docs/galaxia1/evolucao/pesquisa-pedido-3112.md.
 */
export const CORES = Object.freeze({
  ouro: [[.42, .15, .01], [1, .6, .1], [1, .9, .52]], violeta: [[.15, .02, .42], [.56, .2, 1], [.9, .74, 1]], fogo: [[.4, .03, .01], [1, .33, .04], [1, .8, .3]],
  carmim: [[.33, 0, .05], [1, .06, .2], [1, .72, .74]], azul: [[.01, .1, .4], [.16, .6, 1], [.68, .94, 1]], abismo: [[.05, .01, .16], [.5, .3, 1], [.88, .82, 1]], gelo: [[.05, .2, .36], [.5, .86, 1], [.86, .97, 1]], flor: [[.36, .02, .16], [1, .36, .62], [1, .86, .92]]
});
/** pontas: braços do desenho no chão · gira: quanto a energia torce · coluna: força do raio que sobe · bravo: quão irregular é o corpo. */
export const ESTOUROS = Object.freeze({
  // cinco lâminas viram uma estrela de cinco pontas
  magic: { cor: 'ouro', pontas: 5, fio: 1, gira: 0, coluna: .8, bravo: .15, corpo: .72, lanca: 1.5 },
  magic2: { cor: 'violeta', cor2: 'azul', pontas: 8, fio: .8, gira: .25, coluna: .9, bravo: .3 }, estrela: { cor: 'violeta', cor2: 'azul', pontas: 4, fio: 1, gira: 0, coluna: .5, bravo: .2, corpo: .6, lanca: 1.4 },
  // fogo de verdade: corpo grande e bravo, quase sem coluna
  magic3: { cor: 'fogo', cor2: 'ouro', pontas: 3, fio: .35, gira: .5, coluna: .25, bravo: 1, corpo: 1.2, lanca: .7 },
  // corte: nada de coluna, o X fica aberto no chão e as lanças vão longe
  skill_x_rupture: { cor: 'carmim', pontas: 4, fio: 1, gira: 0, coluna: 0, bravo: .7, corpo: .62, lanca: 2.1, vira: Math.PI / 4 },
  // as duas energias dos portais giram uma na outra
  skill_twin_portals: { cor: 'violeta', cor2: 'carmim', pontas: 2, fio: .5, gira: 1.6, coluna: .7, bravo: .45, corpo: 1.1 },
  skill_judgment_dragon: { cor: 'ouro', cor2: 'fogo', pontas: 6, fio: .5, gira: .8, coluna: .55, bravo: 1, corpo: 1.3, lanca: 1.2 },
  // quase tudo na coluna: é um raio do tamanho de uma torre
  skill_storm_eye: { cor: 'azul', cor2: 'gelo', pontas: 7, fio: .7, gira: 1.2, coluna: 1.9, bravo: .3, corpo: .4, lanca: 1.2, raios: 1 },
  rito: { cor: 'ouro', pontas: 6, fio: .9, gira: .2, coluna: .5, bravo: .45, corpo: .85, lanca: 1.5 },
  // centro preto: a luz fica só na borda
  ultimate: { cor: 'abismo', cor2: 'violeta', pontas: 12, fio: .6, gira: .6, coluna: .6, bravo: .5, corpo: 1.25, lanca: 1.3, escuro: 1 }
});
const VIDA = 2.7, N_CHAO = [56, 12], N_MURO = 72, LANCAS = 26, FAISCAS = 46, PEDRAS = 16;
const sai = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4), passo = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const acaso = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const RUIDO = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cume(vec3 p){return 1.-abs(n3(p)*2.-1.);}
float perto(vec3 p){return mix(.1,1.,smoothstep(R*.12,R*.75,distance(p,cameraPosition)));}
vec3 duas(vec3 a,vec3 b,float k){return mix(a,b,smoothstep(.42,.58,k));}`;
const CAB = 'uniform float t,vida,semente,R,pontas,fio,gira,vira,bravo,lanca,escuro,eletrico;uniform vec3 deep,bodyA,body2,hot;' + RUIDO;

export function criaEnergia(T, pai, { chao = () => 0, vagas = 6 } = {}) {
  const raiz = new T.Group(); raiz.name = 'Energia547'; pai.add(raiz);
  // ---------- peças que todos os estouros dividem
  const G = { corpo: new T.IcosahedronGeometry(1, 30), casca: new T.SphereGeometry(1, 40, 26), coluna: new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0), quadro: new T.PlaneGeometry(2, 2), pedra: new T.DodecahedronGeometry(1, 0) };
  { // lanças e faíscas: um quadro por raio, com a direção no próprio vértice
    const pos = [], dir = [], dado = [], idx = []; let v = 0;
    for (let i = 0; i < LANCAS + FAISCAS; i++) { const lanca = i < LANCAS, a = i * 2.39996, e = lanca ? -.12 + acaso(i) * 1.15 : .15 + acaso(i) * 1.1, c = Math.cos(e);
      for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y, 0); dir.push(Math.cos(a) * c, Math.sin(e), Math.sin(a) * c); dado.push(lanca ? 0 : 1, acaso(i + 40), acaso(i + 90)); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
    const g = G.raios = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('dir', new T.Float32BufferAttribute(dir, 3)); g.setAttribute('dado', new T.Float32BufferAttribute(dado, 3)); g.setIndex(idx);
  }
  const material = (vertexShader, fragmentShader, u, extra = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: CAB + vertexShader, fragmentShader: CAB + fragmentShader, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, ...extra });
  // cor somada + um pouco de sombra embaixo: a energia aparece também de dia, contra o céu claro
  const FIM = 'gl_FragColor=vec4(c*a,a*cobre);if(a<.004)discard;';

  function vaga(n) {
    const g = new T.Group(); g.visible = false; raiz.add(g);
    const U = { t: { value: 0 }, vida: { value: 0 }, semente: { value: n * 7.3 }, R: { value: 5 }, pontas: { value: 5 }, fio: { value: 1 }, gira: { value: 0 }, vira: { value: 0 }, bravo: { value: .5 }, lanca: { value: 1 }, escuro: { value: 0 }, eletrico: { value: 0 }, deep: { value: new T.Color() }, bodyA: { value: new T.Color() }, body2: { value: new T.Color() }, hot: { value: new T.Color() } };
    const uni = o => ({ ...U, ...o }), poe = (geo, mat, ordem) => { const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = ordem; g.add(m); return m; };
    // corpo: superfície que ferve; a borda é nítida e ele se rasga
    const uc = { raio: { value: 1 }, rasga: { value: 0 } };
    const corpo = poe(G.corpo, material(`uniform float raio;varying vec3 N0,V,P,P0;void main(){vec3 d=normalize(position),q=d*2.1+vec3(0.,-t*1.6,semente);float s=gira*t*2.5;q.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*q.xz;
 float k=cume(q)*.6+n3(q*2.3+t*2.)*.4,ponta=pow(cume(d*2.3+vec3(semente,-t*.8,0.)),4.)*bravo;float r=raio*(.76+.3*k*(.5+bravo*.6)+ponta*.5);P=d;vec4 m=modelMatrix*vec4(d*r,1.);P0=m.xyz;N0=normalize(mat3(modelMatrix)*d);V=normalize(cameraPosition-m.xyz);gl_Position=projectionMatrix*viewMatrix*m;}`,
      `uniform float rasga;varying vec3 N0,V,P,P0;void main(){vec3 q=P*2.6+vec3(0.,-t*2.2,semente);float s=gira*t*2.5;q.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*q.xz;
 q+=(vec3(n3(q*1.7+t),n3(q*1.7+7.),n3(q*1.7-t))-.5)*1.1;float f=cume(q)*.42+cume(q*2.6+3.)*.33+cume(q*6.1-t)*.25,borda=1.-abs(dot(normalize(N0),normalize(V)));float corte=f-rasga*1.05;if(corte<0.)discard;
 vec3 body=duas(bodyA,body2,.5+.5*sin(atan(P.z,P.x)+P.y*2.5+gira*t*9.));
 float fio2=pow(cume(q*3.3+vec3(0.,t*2.,semente)),12.);float quente=fio2*.9+smoothstep(.7,.9,f)*(1.-borda*.6)+(1.-smoothstep(0.,.4,rasga))*(1.-smoothstep(.1,.55,borda))*.4;float linha=1.-smoothstep(0.,.07,corte);
 vec3 c=mix(deep,body,smoothstep(.4,.68,f));c=mix(c,hot,clamp(quente,0.,1.));c=mix(c,hot*1.15,linha*step(.02,rasga));c+=body*pow(borda,3.)*.3;c=mix(c,vec3(.012,.004,.03)+c*smoothstep(.55,.95,borda)+hot*pow(max(0.,f-.45),3.)*3.,escuro*(1.-smoothstep(.5,1.,rasga)));
 float a=mix(.96,.8,borda)*perto(P0),cobre=1.;${FIM}}`, uni(uc), { depthWrite: true }), 32);
    // casca: a pele de pressão, fina, com relâmpagos correndo
    const us = { raio: { value: 1 }, forca: { value: 0 } };
    const casca = poe(G.casca, material(`uniform float raio;varying vec3 N0,V,P,P0;void main(){P=normalize(position);vec4 m=modelMatrix*vec4(P*raio,1.);P0=m.xyz;N0=normalize(mat3(modelMatrix)*P);V=normalize(cameraPosition-m.xyz);gl_Position=projectionMatrix*viewMatrix*m;}`,
      `uniform float forca;varying vec3 N0,V,P,P0;void main(){float b=1.-abs(dot(normalize(N0),normalize(V))),r=pow(cume(P*3.4+vec3(semente,t*1.2,0.)),16.)+pow(cume(P*6.+vec3(0.,semente,t*2.)),18.)*.6;
 vec3 body=duas(bodyA,body2,.5+.5*sin(atan(P.z,P.x)-t*6.));float a=(pow(b,4.)*.85+r*(.3+b)*.9)*forca,cobre=.75;vec3 c=mix(body,hot,clamp(r+pow(b,9.),0.,1.));a*=perto(P0);${FIM}}`, uni(us), { side: T.FrontSide }), 34);
    // parede de choque: corre rente ao chão, alta e rasgada em cima
    const gm = new T.BufferGeometry(); { const p = [], u = [], ix = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= N_MURO; i++) { p.push(0, 0, 0); u.push(i / N_MURO, j); } for (let i = 0; i < N_MURO; i++) ix.push(i, i + 1, i + N_MURO + 2, i, i + N_MURO + 2, i + N_MURO + 1); gm.setAttribute('position', new T.Float32BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); gm.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); gm.setIndex(ix); }
    const um = { forca: { value: 0 } };
    const muro = poe(gm, material(`varying vec2 w;varying vec3 M;void main(){w=uv;vec4 m=modelMatrix*vec4(position,1.);M=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
      `uniform float forca;varying vec2 w;void main(){float an=w.x*6.2832;vec3 q=vec3(cos(an)*5.,w.y*1.5-t*3.2,sin(an)*5.+semente);float s=cume(q)*.6+n3(q*vec3(3.,.7,3.))*.4;
 float alto=.42+.5*s,co=1.-smoothstep(alto-.22,alto,w.y);float base=pow(1.-w.y,3.);float fios=smoothstep(.55,.9,cume(vec3(cos(an)*16.,w.y*.8-t*4.,sin(an)*16.)));
 vec3 body=duas(bodyA,body2,.5+.5*sin(an*2.+gira*t*8.));vec3 c=mix(body,hot,clamp(base*.9+fios*co*.45,0.,1.));c=mix(c,deep,smoothstep(.45,.95,w.y)*.5);float a=co*(.32+base*.75+fios*.4)*forca,cobre=.55;${FIM}}`, uni(um)), 33);
    // chão: rachaduras no desenho do poder, quentes e depois frias
    const gc = new T.BufferGeometry(); { const [A, B] = N_CHAO, p = [], u = [], ix = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, r = j / B; p.push(0, 0, 0); u.push(Math.cos(a) * r, Math.sin(a) * r); } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } gc.setAttribute('position', new T.Float32BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); gc.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); gc.setIndex(ix); }
    const ug = { abre: { value: 0 }, calor: { value: 0 }, onda: { value: 0 } };
    const solo = poe(gc, material(`varying vec2 w;void main(){w=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      `uniform float abre,calor,onda;varying vec2 w;
 vec2 cel(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(h3(vec3(i+g,semente)),h3(vec3(i+g,semente+9.)));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
 void main(){float r=length(w);if(r>1.)discard;float an=atan(w.y,w.x)+vira+gira*r*2.6;float br=pow(abs(cos(an*pontas*.5)),mix(3.,26.,fio));
 vec2 v=cel(w*R*.62+semente);float racha=(1.-smoothstep(.02,.085+.05*(1.-r),v.y))*step(r,abre)*(1.-smoothstep(.55,1.,r));
 float brilho=br*(1.-smoothstep(abre*.92,abre,r))*smoothstep(1.,.25,r)*(.6+.4*n3(vec3(w*9.,t*2.)));float serrilha=br*(1.-r)*step(r,abre);
 float anel=exp(-pow((r-onda)*16.,2.))*(1.-onda);float fundo=(1.-smoothstep(.1,.85*abre+.01,r));
 float luz=(racha*1.25+brilho*1.9+serrilha*.7+fundo*.22)*calor+anel*1.5;vec3 body=duas(bodyA,body2,.5+.5*sin(atan(w.y,w.x)+gira*r*5.+t*3.*gira));vec3 c=mix(deep*1.4,body,clamp(luz*1.3,0.,1.));c=mix(c,hot,clamp(luz*calor-.75,0.,1.)+anel*.6);
 float queima=fundo*.5*smoothstep(0.,.3,t)*(1.-smoothstep(1.9,2.7,t));c=mix(vec3(.02,.014,.02),c,clamp(luz*2.,0.,1.));float a=clamp(max(luz,queima),0.,1.),cobre=.8;${FIM}}`, uni(ug), { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 30);
    // coluna: o raio que sobe, com fios em espiral
    const uo = { forca: { value: 0 }, larg: { value: 1 }, alt: { value: 10 } };
    const coluna = poe(G.coluna, material(`uniform float larg,alt;varying vec2 w;varying vec3 N0,V,P0;void main(){w=uv;float ab=larg*(1.+pow(1.-uv.y,6.)*1.6+.12*sin(uv.y*22.-t*30.));vec4 m=modelMatrix*vec4(position.x*ab,position.y*alt,position.z*ab,1.);P0=m.xyz;N0=normalize(vec3(position.x,0.,position.z));V=normalize(cameraPosition-m.xyz);gl_Position=projectionMatrix*viewMatrix*m;}`,
      `uniform float forca;varying vec2 w;varying vec3 N0,V,P0;void main(){float b=abs(dot(normalize(N0),normalize(vec3(V.x,0.,V.z)))),an=w.x*6.2832+w.y*(3.+gira*5.)-t*9.;float f=cume(vec3(cos(an)*2.4,w.y*7.-t*14.,sin(an)*2.4+semente));
 float nuc=pow(b,7.),fi=smoothstep(.62,.95,f);vec3 body=duas(bodyA,body2,.5+.5*sin(an+w.y*9.));
 float zz=0.;if(eletrico>.5){float q=floor(t*26.);for(int i=0;i<3;i++){float z=float(i)*2.1+h3(vec3(q,float(i),1.))*6.,d=abs(sin(.5*(w.x*6.2832-z-1.6*(n3(vec3(w.y*9.,q,float(i)*5.))-.5)-.7*(n3(vec3(w.y*34.,q,float(i)*9.))-.5))));zz+=smoothstep(.05,.0,d);}}
 vec3 c=mix(body,hot,clamp(nuc*1.1+fi*.55+zz,0.,1.));float a=(nuc*.8+fi*.62*smoothstep(0.,.35,b)+b*.2+zz)*forca*(1.-smoothstep(.35,1.,w.y))*smoothstep(0.,.01,w.y+.01)*perto(P0),cobre=.9;${FIM}}`, uni(uo), { side: T.FrontSide }), 31);
    // lanças de luz e faíscas
    const ur = { fase: { value: 0 } };
    const raios = poe(G.raios, material(`attribute vec3 dir,dado;varying vec2 w;varying float k,tipo;void main(){tipo=dado.x;w=position.xy;float v=dado.y,L=0.;vec3 d=normalize(dir),p;float larg;
 if(tipo<.5){float n=clamp(t/(.16+.12*dado.z),0.,1.);float e=1.-pow(1.-n,3.);k=(1.-smoothstep(.45,1.,n*(.7+.3*v)))*step(t,.32);float ini=R*(.15+.55*e),com=R*(.55+1.05*v)*(1.-n*.55)*lanca;p=d*(ini+com*position.y);larg=min(R,9.)*.045*(1.-position.y*.9)*(1.-n*.6);}
 else{float vel=R*(1.1+2.6*v),tt=max(0.,t-.03);float ar=1.-exp(-3.2*tt);vec3 c0=d*vel*ar*.5+vec3(0.,1.4*v*tt-2.6*tt*tt,0.);vec3 dv=d*vel*exp(-3.2*tt)*1.6+vec3(0.,1.4*v-5.2*tt,0.);k=(1.-smoothstep(.5+.7*dado.z,.75+.8*dado.z,t))*step(.03,t);L=clamp(length(dv)*.05,.12,1.6);p=c0+normalize(dv+1e-4)*L*(position.y-.5);d=normalize(dv+1e-4);larg=(.035+.05*dado.z)*k;}
 vec4 m=modelMatrix*vec4(p,1.);vec3 lado=normalize(cross(d,cameraPosition-m.xyz)+1e-5);m.xyz+=lado*position.x*larg;gl_Position=projectionMatrix*viewMatrix*m;}`,
      `varying vec2 w;varying float k,tipo;void main(){float b=1.-abs(w.x);float nuc=pow(b,2.);vec3 c=mix(bodyA,hot,nuc);float a=b*k*(tipo<.5?(1.-w.y)*.9:1.),cobre=.8;${FIM}}`, uni(ur)), 35);
    // clarão: fecha e abre, com quatro pontas longas
    const uh = { tam: { value: 1 }, forca: { value: 0 } };
    const clarao = poe(G.quadro, material(`uniform float tam;varying vec2 w;void main(){w=position.xy;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*tam;m.z+=tam*.25;gl_Position=projectionMatrix*m;}`,
      `uniform float forca;varying vec2 w;void main(){float r=length(w),h=exp(-r*r*7.)-.0009,e=max(0.,1.-abs(w.x)*2.2)*exp(-abs(w.y)*46.)+max(0.,1.-abs(w.y)*3.)*exp(-abs(w.x)*60.)*.7;vec3 c=mix(bodyA,hot,clamp(h*1.2+e,0.,1.));float a=max(0.,(h*.5+e)*forca*(1.-smoothstep(.8,1.,r))),cobre=.8;${FIM}}`, uni(uh), { depthTest: false }), 36);
    // pedras arrancadas, com a luz do estouro na face de dentro
    const pedras = new T.InstancedMesh(G.pedra, new T.ShaderMaterial({ uniforms: { body: U.bodyA, calor: ug.calor }, vertexShader: 'varying vec3 n;varying vec3 l;void main(){mat4 im=modelMatrix*instanceMatrix;n=normalize(mat3(im)*normal);l=normalize(vec3(instanceMatrix[3].x,instanceMatrix[3].y,instanceMatrix[3].z)+1e-4);gl_Position=projectionMatrix*viewMatrix*im*vec4(position,1.);}', fragmentShader: 'uniform vec3 body;uniform float calor;varying vec3 n,l;void main(){float k=max(0.,dot(normalize(n),-l));gl_FragColor=vec4(vec3(.11,.095,.09)*(.6+.6*max(0.,n.y))+body*k*(.2+calor),1.);}', toneMapped: false }), PEDRAS); pedras.frustumCulled = false; g.add(pedras);
    return { g, U, uc, us, um, ug, uo, uh, corpo, casca, muro, solo, coluna, raios, clarao, pedras, gm, gc, t: 99, dados: [], alturas: new Float32Array(N_MURO + 1), pele: 1, carga: 0 };
  }
  const L = Array.from({ length: vagas }, (_, i) => vaga(i)), O = new T.Object3D(); let conta = 0;

  function comeca(x, z, o) {
    const E = ESTOUROS[o.tipo] || ESTOUROS.magic, cor = CORES[o.cor || E.cor] || CORES[E.cor], v = L.find(q => q.t >= VIDA) || L.reduce((a, b) => b.t * a.R > a.t * b.R ? b : a), y0 = Number.isFinite(o.base) ? o.base : chao(x, z), U = v.U; conta++;
    v.longe = 1e3; v.x = x; v.z = z; v.y = Number.isFinite(o.y) ? o.y : y0 + 1; v.R = o.raio || 5; v.t = -(o.carga || 0); v.carga = o.carga || 0; v.noChao = v.y - y0 < v.R * .9; v.sobe = E.coluna * (o.coluna ?? 1); v.pele = (E.corpo ?? 1) * (o.corpo ?? 1);
    U.R.value = v.R; U.pontas.value = E.pontas; U.fio.value = E.fio; U.gira.value = E.gira; U.vira.value = (E.vira || 0) + (o.vira || 0); U.bravo.value = E.bravo; U.semente.value = (conta * 3.71) % 29; U.deep.value.setRGB(...cor[0]); U.bodyA.value.setRGB(...cor[1]); U.body2.value.setRGB(...(CORES[o.cor ? o.cor2 : E.cor2] || cor)[1]); U.lanca.value = E.lanca ?? 1; U.escuro.value = E.escuro || 0; U.eletrico.value = E.raios || 0; U.hot.value.setRGB(...cor[2]);
    v.g.position.set(x, v.y, z); v.g.visible = true;
    // o chão é lido uma vez só
    const p = v.gc.attributes.position, w = v.gc.attributes.uv, RC = v.R * 1.55; if (v.noChao) { for (let i = 0; i < p.count; i++) { const a = w.getX(i) * RC, b = w.getY(i) * RC; let h = chao(x + a, z + b); if (Math.abs(h - y0) > v.R * .5) h = y0; p.setXYZ(i, a, h - v.y + .07, b); } p.needsUpdate = true;
      for (let i = 0; i <= N_MURO; i++) { const a = i / N_MURO * Math.PI * 2, h = chao(x + Math.cos(a) * v.R * 1.3, z + Math.sin(a) * v.R * 1.3); v.alturas[i] = Math.abs(h - y0) > v.R * .5 ? 0 : h - y0; } }
    v.base = y0 - v.y; v.dados.length = 0; for (let i = 0; i < PEDRAS; i++) { const a = acaso(i + conta) * 6.283, q = .35 + acaso(i * 3 + conta) * .9; v.dados.push({ a, vr: v.R * q * 1.1, vy: 4 + acaso(i * 7 + conta) * 7 * Math.min(1.5, v.R / 5), s: Math.min(.2, v.R * (.012 + .024 * acaso(i * 5 + conta))), g: acaso(i) * 9 }); }
    return v;
  }
  function quadro(v, q) {
    const t = v.t, R = v.R, U = v.U; U.t.value = Math.max(0, t);
    if (t < 0) { // junta a energia antes de soltar
      const k = 1 + t / v.carga; v.corpo.visible = true; v.uc.raio.value = R * (.05 + .13 * k * k); v.uc.rasga.value = 0; v.casca.visible = true; v.us.raio.value = R * (1.05 - .85 * passo(0, 1, k)); v.us.forca.value = k * .9; v.clarao.visible = true; v.uh.tam.value = R * (.5 + k * .5); v.uh.forca.value = .35 + k * .5; v.muro.visible = v.solo.visible = v.coluna.visible = v.raios.visible = v.pedras.visible = false; U.t.value = (t + v.carga) * 1.5; return; }
    v.corpo.visible = t < .82 && v.pele > 0; v.uc.raio.value = Math.min(R * .66 * v.pele, v.longe * .43) * (sai(t / .26) + t * .12); v.uc.rasga.value = passo(.07, .78, t);
    v.casca.visible = t < .55; v.us.raio.value = R * (.25 + .95 * sai(t / .42)); v.us.forca.value = 1 - passo(.1, .55, t);
    v.clarao.visible = t < .34; v.uh.tam.value = Math.min(R, v.longe * .6) * (t < .05 ? 2.6 - t * 14 : 1.9 + t * 3); v.uh.forca.value = (t < .05 ? 1 : 1 - passo(.05, .26, t)) * Math.min(1, 9 / R);
    v.coluna.visible = v.sobe > 0 && t < .75; if (v.coluna.visible) { v.uo.alt.value = R * 4.2 * sai(t / .14); v.uo.larg.value = Math.min(R, v.longe * .8) * .3 * v.sobe * (t < .1 ? .3 + t * 7 : 1 - passo(.1, .72, t) * .93); v.uo.forca.value = 1 - passo(.42, .75, t); v.coluna.position.y = v.noChao ? v.base : 0; }
    v.raios.visible = t < 1.7;
    v.solo.visible = v.noChao; v.muro.visible = v.noChao && t < .85; v.pedras.visible = v.noChao && t < 1.5 && q > 0;
    if (v.noChao) { v.ug.abre.value = sai(t / .2); v.ug.calor.value = t < .12 ? 1.5 : 1.5 * Math.pow(Math.max(0, 1 - (t - .12) / 2.3), 1.7); v.ug.onda.value = sai(t / .7); }
    if (v.muro.visible) { const k = sai(t / .8), r = R * (.2 + 1.3 * k), h = R * .58 * (1 - k * .5) * sai(t / .08), p = v.gm.attributes.position, c = r / (R * 1.3); for (let i = 0; i <= N_MURO; i++) { const a = i / N_MURO * Math.PI * 2, y = v.base + v.alturas[i] * Math.min(1, c) + .02, co = Math.cos(a), se = Math.sin(a); p.setXYZ(i, co * r, y, se * r); p.setXYZ(i + N_MURO + 1, co * r * 1.1, y + h, se * r * 1.1); } p.needsUpdate = true; v.um.forca.value = 1 - passo(.3, .85, t); }
    if (v.pedras.visible) { v.dados.forEach((d, i) => { const ar = 1 - Math.exp(-2 * t), y = Math.max(0, d.vy * t - 9 * t * t); O.position.set(Math.cos(d.a) * d.vr * ar, v.base + y + .05, Math.sin(d.a) * d.vr * ar); O.rotation.set(d.g + t * 7, d.g * 2 + t * 5, 0); O.scale.setScalar(d.s * (1 - passo(1.1, 1.5, t))); O.updateMatrix(); v.pedras.setMatrixAt(i, O.matrix); }); v.pedras.instanceMatrix.needsUpdate = true; }
  }
  return { raiz,
    /** Solta o estouro. o: { tipo, raio, y, carga (segundos juntando antes), cor, vira, corpo (0 tira a bola), coluna } */
    estoura(x, z, o = {}) { if (!Number.isFinite(x) || !Number.isFinite(z)) return; quadro(comeca(x, z, o), 1); },
    tick(dt, q = 1, camera = null) { for (const v of L) { if (v.t >= VIDA) continue; v.t += dt * (v.R > 12 ? .62 : 1); /* a bola nunca engole a câmera: quem joga continua vendo a luta */ if (camera) v.longe = Math.max(2.5, Math.hypot(camera.position.x - v.x, camera.position.y - v.y, camera.position.z - v.z)); if (v.t >= VIDA) { v.g.visible = false; continue; } quadro(v, q); } },
    get vivos() { return L.filter(v => v.t < VIDA).length; },
    limpa() { for (const v of L) { v.t = 99; v.g.visible = false; } },
    /** Mostra uma vaga inteira para o jogo compilar os desenhos no carregamento; limpa() esconde de novo. */
    aquece() { L[0].g.visible = true; for (const o of L[0].g.children) o.visible = true; }
  };
}
