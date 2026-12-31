import { atlasEspadas } from './espadas3d.js';
/**
 * Mod 467 — efeitos próprios das quatro espadas. Nada é o mesmo desenho com outra cor:
 *  aurora (caveira) → faixa grossa de fogo que sobe depois do corte; caveira em chamas no impacto; chão rachado em brasa.
 *  vigilia (gótica) → corte com o contorno recortado de asa de morcego, nervuras prateadas; bando de morcegos sai do ferimento.
 *  quantum (dragão) → risco finíssimo que fica parado no ar com runas e só depois se abre em preto e branco (o eco); dois dragões.
 *  celeste (sol)    → faixa larga de luz gravada com raios, borda em dentes de sol; disco solar no impacto e coroa no alto.
 *  sakura (Mestra)  → fita de seda rosa que se desfaz em pétalas; flor de cinco pétalas no impacto e no chão; as pétalas cortam de novo.
 * Tudo com reservas fixas: 6 rastros, 18 estampas, 6 marcas no chão, 320 partículas calculadas na placa.
 */
const TIPO = Object.freeze({ aurora: 0, vigilia: 1, quantum: 2, celeste: 3, sakura: 4 });
/* vida do rastro (s), onde começa na lâmina (0 = guarda) e quanto passa da ponta (m) */
const VIDA = [.5, .34, .5, .6, .72], DENTRO = [.12, .3, .1, .22, .16], FORA = [.62, .5, .34, .7, .6];
const RUIDO = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}float fbm(vec2 p){return vn(p)*.55+vn(p*2.03+7.)*.3+vn(p*4.1+3.)*.15;}';
const PRE = T => ({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
const FIM = 'if(max(a,max(c.r,c.b))<.012)discard;gl_FragColor=vec4(c,clamp(a,0.,1.));';

/* ---------- rastros ---------- c = luz (soma), a = cobertura (escurece o fundo): legível no claro e no escuro */
const RASTRO = [
  /* fogo: miolo quente perto da ponta, línguas que comem a faixa de dentro para fora, fumaça preta */
  `float n=fbm(vec2(s*1.7+semente,v*2.6-idade*2.4)),m=fbm(vec2(s*4.6-idade*1.5,v*5.+semente));float corpo=smoothstep(0.,.3,v)*(1.-smoothstep(.8+.18*m,1.,v));
   float vivo=smoothstep(idade*1.15,idade*1.15+.28,n*.72+m*.28+.22*v);float calor=corpo*vivo*(1.15-idade*.9);float miolo=exp(-pow((v-.66)*5.2,2.))*(1.-smoothstep(0.,.42,idade))*frente;
   c=mix(vec3(.16,.0,.01),vec3(.93,.035,.02),smoothstep(.12,.5,calor*(.55+n)));c=mix(c,vec3(1.,.36,.05),smoothstep(.55,.95,calor*(.5+m)));c=c*calor*1.25+vec3(1.,.86,.62)*miolo*1.5;
   float fumo=corpo*smoothstep(.25,.6,n)*smoothstep(.1,.45,idade)*(1.-idade);a=max(calor*.72,fumo*.62)+miolo*.6;`,
  /* asa de morcego: a borda de fora é recortada entre as nervuras; membrana vinho translúcida; fio prateado */
  `float passo=.46,f=fract(s/passo),recorte=1.-.34*(1.-pow(abs(f*2.-1.),1.7));float w=v/recorte;if(w>1.)discard;float n=fbm(vec2(s*5.+semente,w*6.));
   float some=smoothstep(idade*1.2-.05,idade*1.2+.16,w*.8+n*.3);float nerv=exp(-pow(min(f,1.-f)*passo*26.,2.))*smoothstep(.05,.5,w);float veia=smoothstep(.055,.0,abs(fract(s*3.1+w*1.3+n*.35)-.5))*w*.5;
   float fio=exp(-pow((w-.955)*30.,2.)),luz=exp(-pow((w-.8)*11.,2.))*(1.-smoothstep(0.,.3,idade))*frente;
   c=vec3(.30,.0,.035)*(.35+.65*n)*w+vec3(.72,.05,.09)*(nerv+veia)+vec3(1.,.80,.82)*(fio*.95+nerv*.35)+vec3(1.,.93,.94)*luz*1.3;c*=some;a=(.18+.62*w)*some*.82;`,
  /* risco parado: linha fina e preta com miolo branco; runas acendem atrás; no fim a linha se parte em duas bordas */
  `float abre=smoothstep(.52,.8,idade),y=v-.80;float fim=smoothstep(0.,.10,u)*(1.-smoothstep(.93,1.,u));float larg=.012+.030*fim;float ab=abre*.13;
   float l1=exp(-pow((y-ab)/larg,2.)),l2=exp(-pow((y+ab)/larg,2.));float sombra=exp(-pow(y/(.085+ab*1.1),2.))*fim;float novo=1.-smoothstep(0.,.22,idade);
   float cel=.21;vec2 g=vec2(fract(s/cel),(v-.30)/.30);float id=floor(s/cel)+semente*3.;float acesa=smoothstep(.06,.14,idade)*(1.-smoothstep(.42,.62,idade));float runa=0.;
   if(g.y>0.&&g.y<1.){vec2 q=g-.5;for(int i=0;i<3;i++){float j=float(i),r=h1(vec2(id,j));float an=floor(r*4.)*.7854+.3927*j;vec2 o=vec2(h1(vec2(id,j+5.))-.5,h1(vec2(id,j+9.))-.5)*.36;vec2 p=q-o;p=vec2(p.x*cos(an)+p.y*sin(an),-p.x*sin(an)+p.y*cos(an));runa=max(runa,smoothstep(.065,.02,abs(p.y))*smoothstep(.30,.24,abs(p.x)));}}
   float r=runa*acesa*step(.35,h1(vec2(id,2.)));
   c=vec3(1.)*l1*(1.4-idade*.7)*fim+mix(vec3(1.),vec3(1.,.03,.10),.85*abre)*l2*(1.-idade)*fim+vec3(1.,.03,.10)*(r*.95+exp(-pow(y/.055,2.))*.55*fim*(1.-abre))+vec3(1.,.9,.92)*novo*exp(-pow(y/.05,2.))*frente;
   a=max(sombra*(.92-.55*idade),r*.6);float cai=1.-smoothstep(.82,1.,idade);c*=cai;a*=cai;`,
  /* luz gravada: seda dourada de borda lisa, linhas concêntricas de disco solar e agulhas de luz de tamanhos diferentes que passam da borda */
  `float w=v/.74;float corpo=pow(clamp(w,0.,1.),2.2)*(1.-smoothstep(.985,1.0,w));float id=floor(s/.17),h=h1(vec2(id,semente)),x=abs(fract(s/.17)-.5)*2.;float alcance=.80+.20*h*smoothstep(0.,.3,idade+.1);
   float agulha=smoothstep(.34*(1.-smoothstep(.45,alcance,v)),.0,x)*smoothstep(.22,.7,v)*step(v,alcance)*(.35+.65*h);float aro=exp(-pow((w-.985)*52.,2.))*1.25+exp(-pow((w-.80)*70.,2.))*.6+exp(-pow((w-.74)*90.,2.))*.4;
   float seda=.72+.28*sin(w*26.+fbm(vec2(s*1.4,w*2.)+semente)*7.);float cai=1.-smoothstep(.2,1.,idade+(1.-min(w,1.))*.45);float quente=exp(-pow((w-.88)*7.,2.))*(1.-smoothstep(0.,.45,idade))*frente;
   c=mix(vec3(.85,.30,.02),vec3(1.,.66,.18),w)*corpo*seda*.85+vec3(1.,.82,.42)*(agulha*.7+aro*.75)+vec3(1.,.96,.84)*quente*1.2;c*=cai;a=(corpo*.45+agulha*.22+aro*.3+quente*.4)*cai;`,
  /* seda: faixa rosa com dobras; depois do corte ela se parte em pétalas inteiras, que giram e somem uma a uma */
  `float n=fbm(vec2(s*1.3+semente,v*3.)),dobra=.7+.3*sin(v*16.+n*9.+s*1.2);float corpo=pow(v,1.6)*(1.-smoothstep(.965,1.,v)),inteira=1.-smoothstep(.10,.42,idade+(1.-v)*.12),fio=exp(-pow((v-.95)*30.,2.))*(1.-smoothstep(.3,.75,idade));
   float fila=floor(v*3.4+semente);vec2 g=vec2(s/(.30+.10*h1(vec2(fila,2.)))+h1(vec2(fila,7.))*9.,v*3.4+semente),id=vec2(floor(g.x),fila);float h=h1(id),h2=h1(id+17.),an=h*6.28+idade*(3.+h2*5.);vec2 q=fract(g)-.5-(vec2(h,h2)-.5)*.46;q*=1.15+.7*h1(id+5.);q=vec2(q.x*cos(an)+q.y*sin(an),-q.x*sin(an)+q.y*cos(an));float larga=.30*smoothstep(-.42,.05,q.y)*(1.-smoothstep(.10,.44,q.y)),corte=smoothstep(.05,.0,abs(q.x))*smoothstep(.20,.36,q.y);
   float pt=smoothstep(larga,larga-.07,abs(q.x))*step(-.42,q.y)*(1.-corte)*smoothstep(.10,.30,idade)*(1.-smoothstep(.45+h*.4,.62+h*.4,idade))*step(.38,h2)*smoothstep(.10,.3,v);
   vec3 rosa=mix(vec3(.86,.12,.42),vec3(1.,.56,.76),v);c=rosa*corpo*dobra*inteira*1.05+vec3(1.,.93,.96)*fio*1.25+mix(vec3(1.,.42,.66),vec3(1.,.86,.92),h)*pt*1.05+vec3(1.,.95,.97)*exp(-pow((v-.86)*8.,2.))*frente*inteira*.9;a=corpo*inteira*.55+pt*.85+fio*.4;`,
];
/* como a faixa se move depois de nascer: fogo sobe, asa abre e cai, risco não sai do lugar, luz se expande */
const MOVE = [
  'p.y+=pow(idade,1.5)*(.18+.55*h1(vec2(floor(aInfo.y*3.),3.)))*aInfo.z;p+=aDir*idade*.10*aInfo.z;',
  'p+=aDir*idade*.16*aInfo.z;p.y-=idade*.05;',
  '',
  'p+=aDir*idade*.26*(.4+.6*aInfo.z);',
  'p+=aDir*idade*.20*aInfo.z;p.y+=(sin(aInfo.y*5.+idade*4.)*.10-idade*.16)*idade*aInfo.z;',
];

/* ---------- estampas (figuras viradas para a câmera) ---------- k = 0→1 na vida; p = −1..1 */
const ESTAMPA = {
  /* caveira em chamas: aparece inteira, cresce e queima de baixo para cima */
  caveira: `vec2 q=p*1.32;q.x+=(fbm(vec2(q.y*3.-k*5.,semente))-.5)*.12*k;vec2 uv=q*.5+.5;float n=fbm(p*3.+vec2(semente,-k*4.));float dentro=0.,lum=0.;
   if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 m=texture2D(mapa,vec2((321.+uv.x*126.)/448.,(129.+uv.y*126.)/256.));dentro=m.g;lum=m.r;}
   float come=smoothstep(k*1.5-.45,k*1.5-.2,n*.6+uv.y*.55);float r=length(p*vec2(1.,.85)+vec2(0.,.12));float coroa=smoothstep(1.,.35,r+(.55-n)*.9)*smoothstep(-1.,.4,p.y+.9)*(1.-k);
   c=vec3(1.,.13,.02)*coroa*1.1+vec3(1.,.55,.12)*pow(coroa,3.);a=coroa*.7;float olho=(1.-smoothstep(.02,.22,lum));float veio=exp(-pow((fbm(uv*9.+semente)-.5)*16.,2.));vec3 osso=vec3(.035,.012,.014)+vec3(.42,.045,.03)*pow(lum,1.6)+vec3(1.,.28,.04)*veio*(.35+.65*lum)*(1.-olho)*.9+mix(vec3(.02,.0,.0),vec3(1.,.46,.10),smoothstep(.30,.62,fbm(vec2(uv.x*13.,uv.y*9.-k*7.)+semente)))*olho*1.15;
   float queima=smoothstep(.45,.0,abs(come-.5))*dentro;c=mix(c,osso*(1.25-k*.4),dentro*come)+vec3(1.,.45,.08)*queima*.8;a=mix(a,.95,dentro*come);float fim=1.-smoothstep(.72,1.,k);c*=fim;a*=fim;`,
  /* golpe de asa: leque recortado, prateado na borda */
  asa: `float an=atan(p.x,p.y+.55),r=length(p-vec2(0.,-.55));float ab=.25+1.05*(1.-pow(1.-k,3.));float u=an/ab;float f=fract(abs(u)*3.),ra=1.28-.26*(1.-pow(abs(f*2.-1.),1.6))-.18*abs(u);float w=r/ra;float n=fbm(vec2(an*5.,r*5.)+semente);
   float d=step(abs(u),1.)*step(w,1.)*smoothstep(k*1.25-.25,k*1.25,w*.8+n*.25);float nerv=exp(-pow(min(f,1.-f)*18.,2.))*w;float fio=exp(-pow((w-.95)*24.,2.));c=(vec3(.42,.0,.05)*w*n+vec3(1.,.72,.75)*(fio+nerv*.7))*d;a=d*(.25+.6*w);`,
  /* disco de oito raios que gira, com aro gravado */
  sol: `float r=length(p),an=atan(p.y,p.x)+k*1.1+semente;float ab=1.-pow(1.-k,3.);float R=.18+.42*ab;float r8=pow(abs(cos(an*4.)),mix(3.,9.,smoothstep(R,1.,r)));float raio=r8*smoothstep(1.,R*.9,r)*step(R*.8,r);float r16=pow(abs(cos(an*8.)),20.)*smoothstep(.85,R,r)*step(R,r)*.6;
   float aro=exp(-pow((r-R)*34.,2.))+exp(-pow((r-R*.78)*42.,2.))*.7;float disco=1.-smoothstep(0.,R*.75,r);disco*=disco*(1.-k);c=vec3(1.,.70,.22)*(raio+r16)+vec3(1.,.9,.6)*aro+mix(vec3(1.,.52,.08),vec3(1.,.95,.74),disco)*disco*1.7;float fim=1.-smoothstep(.45,1.,k);c*=fim;a=(raio*.4+aro*.3+disco*.12)*fim;`,
  /* pilar de sol: coluna que nasce estreita, abre e some de baixo para cima */
  pilar: `float ab=1.-pow(1.-min(1.,k*2.2),3.),w=.05+.30*ab;float x=abs(p.x)/w;float n=fbm(vec2(p.x*9.+semente,p.y*2.-k*3.));float col=exp(-x*x*1.6)*(.75+.5*n),nuc=exp(-x*x*14.);float alto=smoothstep(-1.,-.86,p.y)*smoothstep(1.,.1,p.y);float fim=1.-smoothstep(.35,1.,k+(1.-p.y)*.12);
   c=(vec3(1.,.62,.16)*col*.8+vec3(1.,.95,.8)*nuc)*alto*fim;a=(col*.3+nuc*.4)*alto*fim;`,
  /* corte do vazio: linha preta com miolo branco que se abre em duas metades, uma branca e uma preta */
  vazio: `float cs=cos(giro),sn=sin(giro);p=vec2(p.x*cs+p.y*sn,-p.x*sn+p.y*cs);float ab=smoothstep(0.,.30,k),fim=1.-smoothstep(.45,1.,k);float fina=pow(max(0.,1.-abs(p.x)),.6);float n=h1(vec2(floor(p.x*17.+semente),step(0.,p.y)));float n2=abs(fract(p.x*17.+semente)-.5)*2.;float borda=.155*ab*fina*fim*(.35+.95*n*(1.-n2*.75));
   float cima=step(0.,p.y)*smoothstep(borda,borda-.03,p.y),baixo=step(p.y,0.)*smoothstep(borda,borda-.03,-p.y);float linha=exp(-pow(p.y/(.012+.02*fina),2.))*fina;float aro=exp(-pow((abs(p.y)-borda)*40.,2.))*fina*fim;
   c=vec3(1.)*cima*.95+vec3(1.,.03,.10)*aro*.8+vec3(1.)*linha*(1.4-k);a=max(max(cima,baixo*.96),max(linha,aro*.5));a*=min(1.,fim+linha*(1.-k)*.5);c*=fim;`,
  /* flor de cerejeira: cinco pétalas com a ponta partida que abrem girando; miolo aceso e estames */
  flor: `float ab=1.-pow(1.-k,3.),an=atan(p.x,p.y)+giro+(1.-ab)*1.6+semente,r=length(p),st=6.2832/5.,u=(fract(an/st)-.5)*2.;float R=(.30+.58*ab)*(.62+.38*pow(cos(u*1.25),1.4))-.12*ab*exp(-pow(u*7.,2.));float w=r/R,n=fbm(vec2(an*3.,r*4.)+semente);
   float pet=smoothstep(1.,.94,w)*smoothstep(1.02,.86,abs(u)+.12*(1.-w)),veia=exp(-pow(sin(u*9.)*3.4,2.))*w*.35,borda=exp(-pow((w-.95)*22.,2.));float some=smoothstep(k*1.5-.62,k*1.5-.36,1.-w*.7+n*.25);
   float miolo=exp(-r*r*46.),est=pow(max(0.,cos(an*7.5)),18.)*smoothstep(.30,.10,r)*smoothstep(.04,.08,r);c=(mix(vec3(.96,.24,.52),vec3(1.,.80,.89),w)*(.7+.3*n+veia)+vec3(1.,.95,.97)*borda*.7)*pet*some+(vec3(1.,.9,.7)*miolo+vec3(1.,.82,.5)*est)*(1.-k);a=pet*some*.85+miolo*.5*(1.-k);`,
};
/* ---------- marcas no chão ---------- */
const CHAO = [
  /* brasa: rachaduras radiais com miolo derretido */
  `float n=fbm(p*4.+semente);float gr=abs(fract(an*1.432+n*.35)-.5);float rac=smoothstep(.10*(1.-r),.0,gr-.012)*smoothstep(.05,.2,r)*smoothstep(1.,.55,r+n*.2);float anel=exp(-pow((r-(1.-pow(1.-k,3.))*.92)*16.,2.))*(1.-k);float quente=1.-smoothstep(.15,.9,k);
   c=mix(vec3(.5,.02,.0),vec3(1.,.55,.12),quente)*rac*(.35+quente)+vec3(1.,.18,.03)*anel*n*1.6;a=rac*.85*(1.-smoothstep(.7,1.,k))+smoothstep(.75,.1,r)*n*.55*(1.-k)+anel*.4;c*=1.-smoothstep(.7,1.,k);`,
  /* sombra de asas abertas que se dissolve */
  `vec2 q=p*(1.25+.8*k),uv=q*.5+.5;float m=0.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)m=texture2D(mapa,vec2((321.+uv.x*126.)/448.,(1.+uv.y*126.)/256.)).g;float n=fbm(p*5.+semente);float anel=exp(-pow((r-(1.-pow(1.-k,2.5))*.95)*22.,2.))*(1.-k);
   c=vec3(.75,.05,.1)*anel*1.2+vec3(.5,.0,.05)*m*n*(1.-k);a=m*.75*(1.-smoothstep(.5,1.,k))+anel*.35;`,
  /* preto e branco girando em volta um do outro */
  `float g=an+k*5.+r*3.2;float lado=smoothstep(-.12,.12,sin(g));float n=fbm(vec2(g*2.,r*6.)+semente);float disco=smoothstep(1.,.86,r+n*.12)*smoothstep(k*1.05-.1,k*1.05+.1,r+n*.15);float div=exp(-pow(sin(g)*9.*r,2.))*disco;float aro=exp(-pow((r-.9)*30.,2.));
   c=vec3(1.)*lado*disco*.8+vec3(1.,.03,.1)*(div+aro*(1.-k))*.9;a=disco*(.8-.2*lado);float f=1.-smoothstep(.55,1.,k);c*=f;a*=f;`,
  /* roda do sol gravada no chão */
  `float ab=1.-pow(1.-k,3.);float R=.9*ab+.001;float r8=pow(abs(cos(an*4.)),8.)*smoothstep(R,R*.35,r)*step(R*.3,r);float r16=pow(abs(cos(an*8.+.39)),26.)*smoothstep(R,R*.55,r)*step(R*.55,r);float aro=exp(-pow((r-R)*40.,2.))+exp(-pow((r-R*.55)*46.,2.))*.8+exp(-pow((r-R*.30)*50.,2.))*.8;
   float f=1.-smoothstep(.5,1.,k);c=(vec3(1.,.66,.18)*(r8*.8+r16*.7)+vec3(1.,.86,.5)*aro)*f;a=(r8*.35+aro*.3)*f;`,
  /* flor de cinco pétalas desenhada no chão, com um anel de vento */
  `float ab=1.-pow(1.-k,3.),st=6.2832/5.,g=an+semente+(1.-ab)*1.2,u=(fract(g/st)-.5)*2.;float R=ab*.86*(.60+.40*pow(cos(u*1.25),1.4))-.10*ab*exp(-pow(u*7.,2.))+.001,w=r/R,n=fbm(p*5.+semente);float pet=smoothstep(1.,.93,w)*smoothstep(1.02,.86,abs(u)+.12*(1.-w)),borda=exp(-pow((w-.95)*20.,2.));float anel=exp(-pow((r-ab*.95)*(26.+n*10.),2.))*(1.-k),f=1.-smoothstep(.45,1.,k+n*.15);
   c=(mix(vec3(.80,.10,.36),vec3(1.,.55,.74),w)*pet*(.45+.35*n)+vec3(1.,.88,.93)*borda*.85*step(abs(u),1.))*f+vec3(1.,.62,.80)*anel;a=pet*f*.55+borda*f*.3+anel*.35;`,
];

export function createEspadasVFX(T, scene, { rastros = 6, seg = 168, estampas = 18, marcas = 6, parts = 320, chao = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'EspadasVFX467'; scene.add(root);
  const mapa = atlasEspadas(T), v3 = () => new T.Vector3();
  let tempo = 0, quality = 'high';

  /* ---- rastros ---- */
  const matRastro = i => new T.ShaderMaterial({
    ...PRE(T), uniforms: { t: { value: 0 }, vida: { value: VIDA[i] }, semente: { value: 0 }, total: { value: 1 }, ganho: { value: 1 } },
    vertexShader: `attribute vec3 aDir,aInfo;uniform float t,vida,total;varying float nasc,s,v,u,perto;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float idade=clamp((t-aInfo.x)/vida,0.,1.);nasc=aInfo.x;s=aInfo.y;v=aInfo.z;u=aInfo.y/max(total,.001);vec3 p=position;${MOVE[i]}vec4 mv=modelViewMatrix*vec4(p,1.);perto=smoothstep(.55,1.9,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `precision highp float;varying float nasc,s,v,u,perto;uniform float t,vida,semente,ganho,total;${RUIDO}
      void main(){float idade=(t-nasc)/vida;if(idade>=1.)discard;float frente=smoothstep(total-1.7,total,s),cauda=smoothstep(0.,.32,s);vec3 c=vec3(0.);float a=0.;${RASTRO[i]}
      c*=cauda*perto*ganho;a=a*cauda*perto*min(1.,ganho);${FIM}}`,
  });
  const criaRastro = () => {
    const N = seg * 2, g = new T.BufferGeometry(), a = { position: new Float32Array(N * 3), aDir: new Float32Array(N * 3), aInfo: new Float32Array(N * 3) }, ix = [];
    for (let i = 0; i < seg - 1; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    for (const k in a) g.setAttribute(k, new T.BufferAttribute(a[k], 3).setUsage(T.DynamicDrawUsage));
    g.setIndex(ix); g.setDrawRange(0, 0);
    const mats = RASTRO.map((_, i) => matRastro(i)), m = new T.Mesh(g, mats[0]); m.frustumCulled = false; m.renderOrder = 10; m.visible = false; root.add(m);
    return { m, g, a, mats, n: 0, key: null, tipo: 0, ult: -9, s: 0, h: [], up: null, escala: 1 };
  };
  const pool = Array.from({ length: rastros }, criaRastro), porChave = new Map(); let cur = 0;
  const A = v3(), B = v3(), D = v3(), E = v3();
  const curva = (p0, p1, p2, p3, u, o) => {
    const u2 = u * u, u3 = u2 * u;
    for (const k of ['x', 'y', 'z']) o[k] = .5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u3);
    return o;
  };
  function poe(r, base, dir, len, nasc) {
    if (r.n === seg) { for (const k in r.a) r.a[k].copyWithin(0, 6); r.n--; }
    const o = r.n * 6; A.copy(base).addScaledVector(dir, len * DENTRO[r.tipo]); B.copy(base).addScaledVector(dir, len + FORA[r.tipo] * r.escala);
    if (r.up) r.s += Math.min(1, r.up.distanceTo(B)); (r.up = r.up || v3()).copy(B);
    r.a.position.set([A.x, A.y, A.z, B.x, B.y, B.z], o); r.a.aDir.set([dir.x, dir.y, dir.z, dir.x, dir.y, dir.z], o); r.a.aInfo.set([nasc, r.s, 0, nasc, r.s, 1], o); r.n++;
  }
  /** Amostra da lâmina real (120 Hz); entre duas amostras a curva é refeita em 4 passos para o arco sair redondo. */
  function lamina(chave, sword, base, tip, { ganho = 1, escala = 1 } = {}) {
    let r = porChave.get(chave);
    if (!r) {
      r = pool[cur++ % pool.length]; if (r.key !== null) porChave.delete(r.key);
      Object.assign(r, { key: chave, tipo: TIPO[sword] ?? 0, n: 0, s: 0, h: [], up: null, escala }); r.g.setDrawRange(0, 0);
      r.m.material = r.mats[r.tipo]; const U = r.m.material.uniforms; U.semente.value = Math.random() * 20; U.ganho.value = ganho; r.m.visible = true; porChave.set(chave, r);
    }
    const H = r.h, u = H[H.length - 1]; if (u && Math.hypot(u.t.x - tip.x, u.t.y - tip.y, u.t.z - tip.z) < .02) return;
    H.push({ b: v3().copy(base), t: v3().copy(tip), n: tempo }); r.ult = tempo; if (H.length > 4) H.shift();
    const m = H.length; if (m < 3) return;
    const p0 = H[Math.max(0, m - 4)], p1 = H[m - 3], p2 = H[m - 2], p3 = H[m - 1], sub = quality === 'low' ? 2 : 4, L0 = p1.b.distanceTo(p1.t), L1 = p2.b.distanceTo(p2.t);
    for (let k = 1; k <= sub; k++) { const x = k / sub; curva(p0.b, p1.b, p2.b, p3.b, x, D); curva(p0.t, p1.t, p2.t, p3.t, x, E); E.sub(D).normalize(); poe(r, D, E, L0 + (L1 - L0) * x, p1.n + (p2.n - p1.n) * x); }
    r.m.material.uniforms.total.value = Math.max(.05, r.s);
    for (const k in r.a) r.g.attributes[k].needsUpdate = true;
    r.g.setDrawRange(0, Math.max(0, r.n - 1) * 6);
    if (quality !== 'low' && Math.random() < [.7, .16, .1, .5, .55][r.tipo]) faisca(r.tipo, tip, E);
  }

  /* ---- estampas ---- */
  const plano = new T.PlaneGeometry(2, 2), nomes = Object.keys(ESTAMPA);
  const matEst = n => new T.ShaderMaterial({
    ...PRE(T), depthTest: false, uniforms: { k: { value: 0 }, semente: { value: 0 }, giro: { value: 0 }, mapa: { value: mapa } },
    vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec2 vP;uniform float k,semente,giro;uniform sampler2D mapa;${RUIDO}void main(){vec2 p=vP;vec3 c=vec3(0.);float a=0.;${ESTAMPA[n]}${FIM}}`,
  });
  const ests = Array.from({ length: estampas }, (_, i) => {
    const nome = nomes[i % nomes.length], m = new T.Mesh(plano, matEst(nome)); m.visible = false; m.frustumCulled = false; m.renderOrder = 13; root.add(m);
    return { m, nome, idade: 9, vida: 1, tam: 1, gira: 0 };
  });
  function estampa(nome, p, { tam = 1, vida = .4, giro = 0, gira = 0 } = {}) {
    let e = null; for (const x of ests) if (x.nome === nome && (!e || x.idade / x.vida > e.idade / e.vida)) e = x;
    if (!e) return;
    e.m.position.set(p.x, p.y, p.z); Object.assign(e, { tam, vida, gira, idade: 0 });
    const u = e.m.material.uniforms; u.semente.value = Math.random() * 9; u.giro.value = giro; u.k.value = 0; e.m.visible = true;
  }

  /* ---- marcas no chão ---- */
  const disco = new T.CircleGeometry(1, 40); disco.rotateX(-Math.PI / 2);
  const matChao = i => new T.ShaderMaterial({
    ...PRE(T), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { k: { value: 0 }, semente: { value: 0 }, mapa: { value: mapa } },
    vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec2 vP;uniform float k,semente;uniform sampler2D mapa;${RUIDO}void main(){vec2 p=vP;float r=length(p),an=atan(p.y,p.x);if(r>1.)discard;vec3 c=vec3(0.);float a=0.;${CHAO[i]}${FIM}}`,
  });
  const chs = Array.from({ length: marcas }, () => { const mats = CHAO.map((_, i) => matChao(i)), m = new T.Mesh(disco, mats[0]); m.visible = false; m.renderOrder = 6; root.add(m); return { m, mats, idade: 9, vida: 1 }; });
  let curC = 0;
  function marca(sword, x, z, raio = 2, vida = .9, yaw = 0) {
    const c = chs[curC++ % chs.length], y = chao(x, z);
    c.m.material = c.mats[TIPO[sword]]; c.m.position.set(x, (Number.isFinite(y) ? y : 0) + .05, z); c.m.rotation.y = yaw; c.m.scale.set(raio, 1, raio);
    c.idade = 0; c.vida = vida; c.m.material.uniforms.semente.value = Math.random() * 9; c.m.material.uniforms.k.value = 0; c.m.visible = true;
  }

  /* ---- partículas (contas na placa; só o nascimento é enviado) ---- tipo 0 brasa · 1 morcego · 2 estilhaço · 3 pó de luz · 4 gota · 5 pétala */
  const quad = new T.PlaneGeometry(1, 1), pg = new T.InstancedBufferGeometry(); pg.index = quad.index; pg.setAttribute('position', quad.attributes.position); pg.setAttribute('uv', quad.attributes.uv);
  const P = { aP: new Float32Array(parts * 3), aV: new Float32Array(parts * 3), aK: new Float32Array(parts * 4) };
  for (let i = 0; i < parts; i++) { P.aK[i * 4] = -99; P.aK[i * 4 + 1] = .1; }
  for (const [k, n] of [['aP', 3], ['aV', 3], ['aK', 4]]) pg.setAttribute(k, new T.InstancedBufferAttribute(P[k], n).setUsage(T.DynamicDrawUsage));
  pg.instanceCount = parts;
  const pm = new T.ShaderMaterial({
    ...PRE(T), uniforms: { t: { value: 0 }, mapa: { value: mapa } },
    vertexShader: `attribute vec3 aP,aV;attribute vec4 aK;uniform float t;varying vec2 q;varying float k,tipo,sem;
      void main(){k=(t-aK.x)/aK.y;tipo=aK.w;sem=fract(aK.x*37.13+aP.x*3.1+aV.x*7.7);q=uv;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      float s=k*aK.y;vec3 p=aP;float freio=tipo<.5?2.2:tipo<1.5?.9:tipo<2.5?2.6:tipo<3.5?1.8:tipo<4.5?.4:1.7;p+=aV*(1.-exp(-freio*s))/freio;
      if(tipo<.5)p.y+=s*s*.9;else if(tipo<1.5){p+=vec3(sin(s*7.+sem*20.),cos(s*5.+sem*11.)*.6,cos(s*6.+sem*31.))*.22*s;p.y+=s*.7;}else if(tipo<2.5)p.y-=s*s*3.;else if(tipo<3.5)p.y+=s*.35;else if(tipo<4.5)p.y-=s*s*5.;else{p+=vec3(sin(s*3.1+sem*20.),0.,cos(s*2.7+sem*31.))*.30*s;p.y-=s*(.35+.3*sem);}
      vec4 c=viewMatrix*vec4(p,1.);vec3 w=(viewMatrix*vec4(aV+vec3(0.,tipo>3.5?-9.*s:0.,0.),0.)).xyz;vec2 d=length(w.xy)>.01?normalize(w.xy):vec2(0.,1.);vec2 l=vec2(-d.y,d.x);vec2 z=position.xy*aK.z;
      if(tipo<.5)c.xy+=l*z.x*.35*(1.-k)+d*z.y*(1.-k*.5);else if(tipo<1.5){float bate=sin(t*26.+sem*40.);z.y*=.35+.65*abs(bate);z.x*=.82+.18*bate;c.xy+=z*(1.-k*.35);}
      else if(tipo<2.5){float g=sem*6.+s*9.;c.xy+=vec2(z.x*cos(g)-z.y*sin(g),z.x*sin(g)+z.y*cos(g))*(1.-k*.6);}else if(tipo<3.5)c.xy+=z*(.6+.4*sin(t*18.+sem*30.))*(1.-k);else if(tipo<4.5)c.xy+=l*z.x*.3+d*z.y*.9;else{float g=sem*6.28+s*(2.+sem*4.);z.x*=.35+.65*abs(cos(s*(4.+sem*5.)+sem*9.));c.xy+=vec2(z.x*cos(g)-z.y*sin(g),z.x*sin(g)+z.y*cos(g));}gl_Position=projectionMatrix*c;}`,
    fragmentShader: `precision highp float;varying vec2 q;varying float k,tipo,sem;uniform sampler2D mapa;void main(){vec2 p=q*2.-1.;vec3 c;float a;
      if(tipo<.5){float f=(1.-p.x*p.x)*(1.-p.y*p.y);c=mix(vec3(1.,.75,.35),vec3(.9,.05,.02),smoothstep(0.,.6,k))*f*(1.-k)*1.6;a=f*.35*(1.-k);}
      else if(tipo<1.5){float m=texture2D(mapa,vec2((321.+q.x*126.)/448.,(1.+q.y*126.)/256.)).g;a=m*(1.-smoothstep(.6,1.,k))*.95;c=vec3(.16,.0,.03)*a+vec3(.8,.08,.14)*m*(1.-smoothstep(.0,.35,k))*.8;}
      else if(tipo<2.5){float e=abs(p.x)*1.7+abs(p.y+.25*p.x*(sem-.5))*1.05,m=step(e,.92),b=step(.5,fract(sem*7.));a=m*(1.-smoothstep(.55,1.,k));c=vec3(mix(.02,1.,b))*a+vec3(1.,.03,.1)*m*(1.-b)*smoothstep(.55,.9,e)*(1.-k);}
      else if(tipo<3.5){float e=max(exp(-abs(p.x)*16.)*exp(-abs(p.y)*2.6),exp(-abs(p.y)*16.)*exp(-abs(p.x)*2.6))+exp(-dot(p,p)*16.);e*=1.-smoothstep(.7,1.,max(abs(p.x),abs(p.y)));c=vec3(1.,.80,.40)*e*(1.-k)*1.5;a=e*.2*(1.-k);}
      else if(tipo>4.5){float y=p.y,L=.62*smoothstep(-1.,.1,y)*(1.-smoothstep(.2,1.02,y));float m=smoothstep(L,L-.12,abs(p.x))*step(-.98,y)*(1.-smoothstep(.10,.0,abs(p.x))*smoothstep(.45,.75,y));a=m*(1.-smoothstep(.65,1.,k))*.95;c=mix(vec3(.98,.34,.60),vec3(1.,.86,.92),clamp(.5+.5*y+.25*(sem-.5),0.,1.))*a;}
      else{a=smoothstep(1.,.55,length(p))*.92*(1.-k*k);c=vec3(.52,.0,.04)*a+vec3(1.,.5,.5)*pow(max(0.,1.-length(p-vec2(-.25,.3))*2.4),2.)*.5*(1.-k);}
      ${FIM}}`,
  });
  const pMesh = new T.Mesh(pg, pm); pMesh.frustumCulled = false; pMesh.renderOrder = 12; pMesh.visible = false; root.add(pMesh);
  let pc = 0, sujo = false, ate = -1;
  function part(tipo, x, y, z, vx, vy, vz, tam, vida, atraso = 0) {
    const i = pc++ % parts; P.aP.set([x, y, z], i * 3); P.aV.set([vx, vy, vz], i * 3); P.aK.set([tempo + atraso, vida, tam, tipo], i * 4); sujo = true; ate = Math.max(ate, tempo + atraso + vida);
  }
  const R = (a, b) => a + Math.random() * (b - a);
  function faisca(tipo, p, d) { part([0, 4, 2, 3, 5][tipo], p.x, p.y, p.z, d.x * 1.6 + R(-1, 1), d.y * 1.6 + R(-.4, 1), d.z * 1.6 + R(-1, 1), [.14, .07, .06, .16, .13][tipo], tipo === 4 ? R(.7, 1.3) : R(.3, .65)); }
  function rajada(tipo, p, n, v, tam, vida, dir = null, k = .5) {
    if (quality === 'low') n = Math.ceil(n * .45); else if (quality === 'medium') n = Math.ceil(n * .75);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, e = R(-.35, 1), s = v * R(.45, 1.1), h = Math.sqrt(Math.max(0, 1 - e * e * .6));
      part(tipo, p.x, p.y, p.z, Math.cos(a) * h * s + (dir ? dir.x * v * k : 0), e * s, Math.sin(a) * h * s + (dir ? dir.z * v * k : 0), tam * R(.6, 1.3), vida * R(.7, 1.3));
    }
  }

  /* ---- ondas de fogo do rito da caveira: crescente de labareda com cauda, segue o volume de dano ---- */
  const og = new T.BufferGeometry(), op = [], ou = [], oi = [], ON = 40, OM = 6;
  for (let i = 0; i <= ON; i++) for (let j = 0; j <= OM; j++) {
    const u = i / ON, v = j / OM, an = -1.35 + 2.7 * u, tp = Math.pow(Math.sin(Math.PI * u), .55), r = 1 - (1 - v) * .5 * tp;
    op.push(Math.sin(an) * r, (Math.cos(an) - .45) * r, -(1 - v) * 1.35 * tp); ou.push(u, v);
    if (i < ON && j < OM) { const k = i * (OM + 1) + j; oi.push(k, k + 1, k + OM + 1, k + 1, k + OM + 2, k + OM + 1); }
  }
  og.setAttribute('position', new T.Float32BufferAttribute(op, 3)); og.setAttribute('uv', new T.Float32BufferAttribute(ou, 2)); og.setIndex(oi);
  const matOnda = () => new T.ShaderMaterial({
    ...PRE(T), uniforms: { t: { value: 0 }, forca: { value: 1 }, semente: { value: 0 } },
    vertexShader: 'varying vec2 q;varying float perto;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);perto=smoothstep(.6,2.2,-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader: `precision highp float;varying vec2 q;varying float perto;uniform float t,forca,semente;${RUIDO}void main(){float v=q.y,pt=smoothstep(0.,.18,q.x)*smoothstep(1.,.82,q.x);float n=fbm(vec2(q.x*9.+semente,v*3.+t*5.)),m=fbm(vec2(q.x*22.,v*6.+t*8.));
      float lingua=smoothstep(.95-v*.95,1.25-v*.95,n+.35*m+.18);float f=lingua*pt,fio=exp(-pow((v-.93)*16.,2.))*pt;vec3 c=mix(vec3(.18,.0,.01),vec3(.95,.05,.02),smoothstep(.1,.6,f*(.5+n)));c=mix(c,vec3(1.,.42,.07),smoothstep(.6,1.05,f*(.4+v)));c=c*f*1.2+vec3(1.,.88,.66)*fio*1.4;float a=max(f*.78,fio*.6);c*=forca*perto;a*=forca*perto;${FIM}}`,
  });
  const ondas = Array.from({ length: 5 }, () => { const m = new T.Mesh(og, matOnda()); m.visible = false; m.frustumCulled = false; m.renderOrder = 10; root.add(m); return { m, w: null, fim: 0, cruz: false }; });
  function onda(w) {
    const o = ondas.find(x => !x.m.visible) || ondas[0]; o.w = w; o.fim = 0; o.m.visible = true; o.m.material.uniforms.semente.value = Math.random() * 9; o.m.material.uniforms.forca.value = 1;
  }
  function fimDaOnda(w) { for (const o of ondas) if (o.w === w) { o.w = null; o.fim = .22; rajada(0, o.m.position, 10, 3, .16, .5); } }

  /* ---- os dois dragões: o relevo esculpido se dobra em espiral em volta do ponto ---- */
  let dragoes = null;
  const DV = `uniform float k,lado,raio,tam;uniform vec3 centro;varying vec3 vN,vV;varying vec2 vU;varying float vy;
    void main(){vU=uv;vy=position.y;float s=position.y/1.7,th=lado*3.14159+k*7.5+s*2.05,ab=raio*(1.-.62*smoothstep(.55,.92,k)),h=(-.2+k*2.6+s*1.15-1.1*smoothstep(.62,.95,k))*tam;
    vec3 cN=vec3(cos(th),0.,sin(th)),tg=normalize(vec3(-sin(th),.42,cos(th))),bi=normalize(cross(cN,tg));vec3 p=centro+cN*(ab+position.z*1.6*tam)+vec3(0.,h,0.)-bi*position.x*1.7*tam;
    vN=normalize(cN*normal.z+tg*normal.y-bi*normal.x);vV=cameraPosition-p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const DF = `precision highp float;uniform float t,k,lado,tam;varying vec3 vN,vV;varying vec2 vU;varying float vy;uniform sampler2D cor;${RUIDO}
    void main(){float n=fbm(vU*vec2(9.,22.)+t*.4),nasce=smoothstep(0.,.18,k-vy*.05),morre=smoothstep(.80,1.,k);if(n<morre*1.05||n>nasce*1.3)discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
    float f=pow(1.-abs(dot(N,normalize(vV))),2.2),l=.45+.55*max(0.,dot(N,normalize(vec3(.4,.9,.3)))),tex=texture2D(cor,vU).r;
    vec3 branco=vec3(.93,.95,1.)*(.35+.75*tex)*l+vec3(1.)*f*.6,preto=vec3(.03,.025,.035)*(.6+tex)*l*2.+vec3(1.,.03,.10)*f*(1.25+(tam-1.)*.9),c=mix(branco,preto,lado);
    float br=smoothstep(morre*1.05+.12,morre*1.05,n)*step(.01,morre);c=mix(c,mix(vec3(1.),vec3(1.,.05,.12),lado)*1.6,br);gl_FragColor=vec4(c,1.);}`;
  /** Prepara as malhas (chamado quando a espada do dragão é equipada). */
  function preparaDragoes(loader) {
    if (dragoes) return; dragoes = { idade: 9, vida: 1, m: [] };
    loader.load('./DragaoDeAco.glb', g => {
      let malha = null; g.scene.traverse(o => { if (o.isMesh && !malha) malha = o; }); if (!malha) return;
      for (const lado of [0, 1]) {
        const mat = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: true, toneMapped: false, uniforms: { t: { value: 0 }, k: { value: 0 }, lado: { value: lado }, raio: { value: 1.7 }, tam: { value: 1 }, centro: { value: v3() }, cor: { value: malha.material.map } }, vertexShader: DV, fragmentShader: DF });
        const m = new T.Mesh(malha.geometry, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; root.add(m); dragoes.m.push(m);
      }
    }, undefined, () => { dragoes = null; });
  }
  function soltaDragoes(p, { raio = 1.7, vida = 1.15, tam = 1 } = {}) {
    if (!dragoes?.m.length) return false; dragoes.idade = 0; dragoes.vida = vida;
    for (const m of dragoes.m) { m.material.uniforms.centro.value.set(p.x, p.y, p.z); m.material.uniforms.raio.value = raio; m.material.uniforms.tam.value = tam; m.material.uniforms.k.value = 0; m.visible = true; }
    return true;
  }

  /* ---- vocabulário por espada ---- */
  let giroEco = 0;
  const FX = {
    aurora(p, dir, f) { rajada(0, p, 12 + 22 * f, 3 + 4 * f, .2 + .1 * f, .55, dir, .5); if (f > .45) estampa('caveira', { x: p.x, y: p.y + .35, z: p.z }, { tam: .5 + .8 * f, vida: .4 + .28 * f }); if (f > .8) marca('aurora', p.x, p.z, 2.7, 1.5); },
    vigilia(p, dir, f) { estampa('asa', p, { tam: .6 + .7 * f, vida: .28 + .12 * f, gira: R(-2.6, 2.6) }); rajada(4, p, 5 + 8 * f, 3.4, .075, .5, dir, .7); rajada(1, p, Math.round(2 + 9 * f), 2.6 + 2 * f, .34 + .16 * f, .95, dir, .4); if (f > .8) marca('vigilia', p.x, p.z, 2.5, 1); },
    quantum(p, dir, f) { giroEco += 2.1; estampa('vazio', p, { tam: .8 + .5 * f, vida: .22, giro: giroEco }); },
    celeste(p, dir, f) { estampa('sol', p, { tam: .65 + 1.0 * f, vida: .38 + .22 * f }); rajada(3, p, 8 + 16 * f, 2.6 + 2.4 * f, .2, .75, dir, .3); if (f > .8) marca('celeste', p.x, p.z, 3, 1.1); },
    sakura(p, dir, f) { estampa('flor', p, { tam: .55 + .85 * f, vida: .42 + .22 * f, giro: R(0, 1.2) }); rajada(5, p, 7 + 18 * f, 2.6 + 2.6 * f, .15 + .05 * f, 1.25, dir, .5); if (f > .8) marca('sakura', p.x, p.z, 2.8, 1.2); },
  };
  /** Contato da lâmina. f = força 0..1 (finalizador = 1). */
  const batidas = []; // fim de cada impacto desenhado: é o que o laboratório visual confere
  function impacto(sword, p, dir, f = .4) { if (!FX[sword]) return; FX[sword](p, dir, f); batidas.push(tempo + .4); if (batidas.length > 24) batidas.shift(); }
  /** Morcegos que saem girando em volta do ponto (habilidade da Asa da Noite). */
  function bando(p, n, r = 4) {
    const q = Math.round(n * (quality === 'low' ? .45 : quality === 'medium' ? .75 : 1));
    for (let i = 0; i < q; i++) { const a = Math.random() * 6.283, d = R(1.2, r), v = R(5, 10); part(1, p.x + Math.cos(a) * d, p.y + R(-.7, 2.2), p.z + Math.sin(a) * d, -Math.sin(a) * v + Math.cos(a) * v * .35, R(.2, 3.4), Math.cos(a) * v + Math.sin(a) * v * .35, R(.4, .95), R(.7, 1.35), R(0, .12)); }
  }
  /** Pétalas que rodam em volta do ponto (habilidade da Florada). */
  function petalas(p, n, r = 4, v = 6) {
    const q = Math.round(n * (quality === 'low' ? .45 : quality === 'medium' ? .75 : 1));
    for (let i = 0; i < q; i++) { const a = Math.random() * 6.283, d = R(.4, r), w = R(.5, 1) * v; part(5, p.x + Math.cos(a) * d, p.y + R(-.5, 2.6), p.z + Math.sin(a) * d, -Math.sin(a) * w + Math.cos(a) * w * .5, R(.3, 3), Math.cos(a) * w + Math.sin(a) * w * .5, R(.14, .30), R(1, 2), R(0, .15)); }
  }
  /** Lascas pretas e brancas do ar que se quebra (Presa do Dragão). */
  const estilhacos = (p, n) => rajada(2, p, n, 13, .55, 1.15);
  /** Eco da espada do dragão: o corte antigo se abre e o alvo é atingido de novo. */
  function eco(p, f = .4, sword = 'quantum') {
    if (sword === 'sakura') { estampa('flor', p, { tam: 1 + 1.1 * f, vida: .55 + .2 * f, giro: R(0, 1.2) }); rajada(5, p, 12 + 26 * f, 4 + 3 * f, .19, 1.4); if (f > .8) marca('sakura', p.x, p.z, 3, 1.3); return; }
    estampa('vazio', p, { tam: 1.15 + 1.1 * f, vida: .42 + .2 * f, giro: giroEco + R(-.3, .3) }); rajada(2, p, 8 + 18 * f, 3.6 + 4 * f, .13 + .06 * f, .6); if (f > .8) marca('quantum', p.x, p.z, 2.6, 1); }

  const camP = new T.Vector3(), camQ = new T.Quaternion(), rz = new T.Quaternion(), eixoZ = new T.Vector3(0, 0, 1);
  function update(dt, camera, level = 'high') {
    tempo += dt; quality = level; camera.getWorldQuaternion(camQ); camera.getWorldPosition(camP);
    for (const r of pool) {
      if (!r.m.visible) continue; r.m.material.uniforms.t.value = tempo;
      if (tempo - r.ult > VIDA[r.tipo] + .05) { r.m.visible = false; if (r.key !== null) porChave.delete(r.key); r.key = null; r.n = 0; r.g.setDrawRange(0, 0); }
    }
    for (const e of ests) {
      if (!e.m.visible) continue; e.idade += dt; if (e.idade >= e.vida) { e.m.visible = false; continue; }
      const k = e.idade / e.vida; e.m.quaternion.copy(camQ); if (e.gira) e.m.quaternion.multiply(rz.setFromAxisAngle(eixoZ, e.gira));
      const perto = Math.min(1, Math.max(.42, camP.distanceTo(e.m.position) / 3.4)); /* 1ª pessoa: não tapar a tela */ e.m.scale.setScalar(perto * e.tam * (.72 + .28 * (1 - Math.pow(1 - k, 3)))); e.m.material.uniforms.k.value = k;
    }
    for (const o of ondas) {
      if (!o.m.visible) continue; const U = o.m.material.uniforms; U.t.value = tempo;
      if (o.w) { const w = o.w; o.m.position.set(w.p.x, w.p.y, w.p.z); o.m.rotation.set(0, w.yaw, 0); o.m.rotateZ(-w.roll); o.m.scale.setScalar(Math.max(.2, w.radius)); if (quality !== 'low' && Math.random() < .6) part(0, w.p.x + R(-.6, .6), w.p.y + R(-.6, .6), w.p.z + R(-.6, .6), R(-1, 1), R(0, 2), R(-1, 1), .15, .5); }
      else { o.fim -= dt; U.forca.value = Math.max(0, o.fim / .22); if (o.fim <= 0) o.m.visible = false; }
    }
    for (const c of chs) { if (!c.m.visible) continue; c.idade += dt; if (c.idade >= c.vida) { c.m.visible = false; continue; } c.m.material.uniforms.k.value = c.idade / c.vida; }
    pm.uniforms.t.value = tempo; pMesh.visible = tempo < ate;
    if (sujo) { sujo = false; for (const k of ['aP', 'aV', 'aK']) pg.attributes[k].needsUpdate = true; }
    if (dragoes?.m.length && dragoes.idade < dragoes.vida) { dragoes.idade += dt; const k = Math.min(1, dragoes.idade / dragoes.vida); for (const m of dragoes.m) { m.visible = k < 1; m.material.uniforms.k.value = k; m.material.uniforms.t.value = tempo; } }
  }
  function clear() {
    for (const r of pool) { r.m.visible = false; r.key = null; r.n = 0; r.g.setDrawRange(0, 0); } porChave.clear();
    for (const e of ests) { e.idade = 9; e.vida = 1; e.m.visible = false; } for (const c of chs) c.m.visible = false; for (const o of ondas) { o.w = null; o.m.visible = false; } ate = -1; pMesh.visible = false;
    if (dragoes) { dragoes.idade = 9; dragoes.vida = 1; for (const m of dragoes.m) m.visible = false; }
  }
  /** Compila os programas antes do primeiro golpe (sem travada no meio da luta). */
  let quente = false;
  function aquece(renderer, camera) {
    if (quente) return; quente = true;
    const g = new T.Group(); for (const m of [...pool[0].mats, ...chs[0].mats, ...ests.slice(0, nomes.length).map(e => e.m.material)]) g.add(new T.Mesh(plano, m)); g.add(new T.Mesh(pg, pm)); g.add(new T.Mesh(og, ondas[0].m.material));
    try { renderer.compile(g, camera, scene); } catch (e) { console.warn('aquecer espadas', e); }
  }
  const stats = () => ({ rastros: pool.filter(r => r.m.visible).length, estampas: ests.filter(e => e.m.visible).length, ondas: ondas.filter(o => o.m.visible).length, marcas: chs.filter(c => c.m.visible).length, particulas: pMesh.visible, impactos: batidas.filter(f => f > tempo).length, dragoes: !!dragoes?.m.some(m => m.visible) });
  return { root, lamina, impacto, eco, bando, petalas, estilhacos, onda, fimDaOnda, estampa, marca, rajada, part, soltaDragoes, preparaDragoes, update, clear, aquece, stats };
}
