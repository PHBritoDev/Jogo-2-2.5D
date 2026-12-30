/**
 * Mod 459 — peças de desenho dos poderes dos Bispos 1 e 2 (itens G1 e G2 da FILA: "genérico, feito de fumaça, sem animação").
 *
 * Nenhuma peça aqui é um sólido pronto (cúpula, tubo, octaedro): tudo é luz rasgada por ruído, com miolo quente e borda fria.
 *  • feixes    — colunas e raios de luz entre dois pontos, com filetes correndo ao longo do comprimento;
 *  • laminas   — cortes: superfície entre dois arcos, gume aceso de um lado e rasgo do outro;
 *  • funis     — redemoinhos (duas paredes rasgadas girando em velocidades diferentes);
 *  • rasgos    — portais: um corte no ar que se abre e mostra o vazio;
 *  • trincas   — chão rachado em brasa, redondo ou comprido;
 *  • claroes   — luz macia virada para a câmera;
 *  • fagulhas  — pontos de luz animados na placa de vídeo: caem, sobem devagar ou são puxados para um alvo;
 *  • pedras    — lascas irregulares do chão, com gravidade e um quique.
 * O que chega perto da câmera fica transparente, para nenhum golpe tapar o herói. Cada peça é um lote só de desenho,
 * sem luz nova e sem criar objeto por quadro.
 */
import { createChamas, createFaixas, ruidoFogo, RAMPA, ORDEM, premult, cores } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
/** Largura de um cometa: cabeça fina, corpo cheio e cauda que some. */
export const COMETA = w => Math.min(1, .12 + w * 8) * Math.pow(1 - w, 1.15);
const PARTES = ['fagulhas', 'chamas', 'lascas', 'faixas', 'nova', 'veu'], NC = ORDEM.length * 4, cor = nome => Math.max(0, ORDEM.indexOf(nome));
const CAB = `uniform sampler2D uN;uniform float uT;uniform vec3 uC[${NC}];${RAMPA}
vec3 tom(float h,float k){int i=int(k+.5)*4;return rampa(clamp(h,0.,1.),uC[i],uC[i+1],uC[i+2],uC[i+3]);}`;
const PERTO = 'float perto(vec3 p){return smoothstep(.7,3.6,distance(p,cameraPosition));}';

/** Lote redesenhado a cada quadro: comeca(), poe([valores na ordem dos atributos]), termina(). */
function lote(T, pai, { nome, geo, vs, fs, max, n, ordem, chao = false }) {
  const g = new T.InstancedBufferGeometry(), at = [], u = { uN: { value: ruidoFogo(T) }, uT: { value: 0 }, uC: cores(T) }; g.index = geo.index; g.setAttribute('position', geo.attributes.position); if (geo.attributes.uv) g.setAttribute('uv', geo.attributes.uv);
  for (let i = 0; i < n; i++) { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('a' + i, a); at.push(a); }
  const decl = Array.from({ length: n }, (_, i) => 'attribute vec4 a' + i + ';').join('');
  const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: decl + 'uniform float uT;' + PERTO + vs, fragmentShader: CAB + fs, ...premult(T), ...(chao ? { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 } : {}) });
  const mesh = new T.Mesh(g, mat); mesh.name = nome; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = ordem; pai.add(mesh); let q = 0;
  return { mesh, get n() { return q; }, comeca(t) { q = 0; u.uT.value = t; },
    poe(...v) { if (q >= max) return false; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) at[i].array[q * 4 + j] = v[i * 4 + j] || 0; q++; return true; },
    termina() { g.instanceCount = q; mesh.visible = q > 0; if (q) for (const a of at) a.needsUpdate = true; },
    clear() { q = 0; mesh.visible = false; }, dispose() { pai.remove(mesh); g.dispose(); geo.dispose(); mat.dispose(); } };
}

/* ---- feixes: a0 = início+largura, a1 = fim+largura, a2 = força, cor, semente, rasgo, a3 = ponta do início, ponta do fim, velocidade, dureza ---- */
const FE_V = `varying vec2 vU;varying vec4 vC,vD;varying float vM,vP;
void main(){float y=position.y+.5;vec3 d=a1.xyz-a0.xyz;float L=length(d);d/=max(L,1e-4);vec3 p=mix(a0.xyz,a1.xyz,y),s=cross(d,normalize(cameraPosition-p));s/=max(length(s),1e-3);
 p+=s*position.x*2.*mix(a0.w,a1.w,y);vU=vec2(position.x*2.,y);vC=a2;vD=a3;vM=y*L;vP=perto(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FE_F = `varying vec2 vU;varying vec4 vC,vD;varying float vM,vP;
void main(){float y=vU.y,v=vD.z,n=texture2D(uN,vec2(vU.x*.2+vC.z*3.,vM*.035-uT*v)).r,m=texture2D(uN,vec2(vU.x*.5-vC.z*5.,vM*.085-uT*v*1.9)).g,f=texture2D(uN,vec2(vU.x*.8+vC.z,vM*.018-uT*v*.8)).g;
 float r=abs(vU.x+(n-.5)*.3),corpo=smoothstep(1.,.12,r+(m-.5)*.8+vC.w*(.5+n)),fio=pow(1.-abs(2.*f-1.),6.)*smoothstep(1.,.25,r+vC.w),miolo=exp(-r*r*mix(16.,85.,vD.w))*(1.-vC.w);
 float pt=smoothstep(0.,vD.x+.001,y+(m-.6)*vD.x*.8)*smoothstep(0.,vD.y+.001,1.-y+(n-.6)*vD.y*.8),a=clamp(corpo*(.2+.55*n)+fio*.55+miolo,0.,1.)*pt*vC.x*vP*smoothstep(1.,.8,abs(vU.x));
 if(a<.006)discard;gl_FragColor=vec4(tom(corpo*.4*(.5+n)+fio*.35+miolo*1.1,vC.y)*a*1.2,a*.8);}`;

/* ---- laminas: geometria dinâmica, dentro→fora; D = através, ao longo, força, modo (0 rastro, 1 crescente, 2 anel em toda a volta, sem emenda); K = cor, semente, rasgo ---- */
const LA_V = `attribute vec4 aD;attribute vec3 aK;varying vec4 vD;varying vec3 vK;varying float vP;${PERTO}void main(){vD=aD;vK=aK;vP=perto(position);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const LA_F = `varying vec4 vD;varying vec3 vK;varying float vP;
void main(){float u=vD.x,v=vD.y;if(vD.w>1.5){float n=texture2D(uN,vec2(v*1.25+vK.y,u*.42-uT*.75)).r,f=texture2D(uN,vec2(v*.75-vK.y+uT*.12,u*.8-uT*1.2)).g,m=texture2D(uN,vec2(v*3.,u*.6-uT*1.7)).g;
  float de=.5-.62*u+(n-.5)*1.25+(f-.5)*.8-vK.z*1.1,fio=pow(1.-abs(2.*m-1.),5.),pe=exp(-u*u*60.)*smoothstep(.22,.62,n*.6+f*.5),a=(smoothstep(0.,.3,de)*(.45+.55*smoothstep(1.,.3,u))+pe*.8*(1.-vK.z))*smoothstep(1.,.86,u)*vD.z*vP;if(a<.008)discard;
  gl_FragColor=vec4(tom(de*.75+fio*.4*(1.-u)+pe*.9*(1.-vK.z),vK.x)*a*1.2,a*.7);return;}
 float au=abs(v*2.-1.),s=mix(v*.8+uT*.0,au*.7,vD.w),n=texture2D(uN,vec2(s*.5-uT*1.1+vK.y,u*.55)).r,f=texture2D(uN,vec2(s*.3-uT*1.6-vK.y,u*1.7+vK.y)).g;
 float fim=mix(v,smoothstep(.5,1.,au),vD.w),gume=smoothstep(.8,.96,u)*smoothstep(1.,.975,u),de=u*1.05-.12-fim*1.1+(n-.5)*.85+(f-.5)*.5-vK.z*1.5,a=smoothstep(0.,.42,de)*smoothstep(0.,.1,u);
 a=max(a,gume*smoothstep(1.,.72,fim+vK.z*.9))*vD.z*vP;if(a<.008)discard;float fio=pow(1.-abs(2.*f-1.),5.);
 gl_FragColor=vec4(tom(de*.42+fio*.32*u+gume*1.1*(1.-fim),vK.x)*a*1.2,a*.6);}`;
function laminas(T, pai, { max = 4, segs = 30 } = {}) {
  const por = segs + 1, nv = max * por * 2, g = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(nv * k), k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }, P = at('position', 3), D = at('aD', 4), K = at('aK', 3), ix = [];
  for (let f = 0; f < max; f++) for (let s = 0; s < segs; s++) { const a = (f * por + s) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
  const u = { uN: { value: ruidoFogo(T) }, uT: { value: 0 }, uC: cores(T) }, mat = new T.ShaderMaterial({ uniforms: u, vertexShader: LA_V, fragmentShader: CAB + LA_F, ...premult(T) }), mesh = new T.Mesh(g, mat); mesh.name = 'Cortes'; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 13; pai.add(mesh); let q = 0;
  return { mesh, segs, get n() { return q; }, comeca(t) { q = 0; u.uT.value = t; },
    /** ponto(w, saida[6]) devolve a borda de dentro (0..2) e a de fora (3..5) para w de 0 a 1 */
    poe(ponto, { forca = 1, cor: c = 'carmim', sem = 0, rasgo = 0, crescente = false, anel = -1 } = {}) { if (q >= max || forca < .01) return; const o = laminas.o || (laminas.o = new Float32Array(6));
      for (let s = 0; s < por; s++) { const w = s / segs; ponto(w, o); const i = (q * por + s) * 2; for (let e = 0; e < 2; e++) { const j = i + e; P.array[j * 3] = o[e * 3]; P.array[j * 3 + 1] = o[e * 3 + 1]; P.array[j * 3 + 2] = o[e * 3 + 2]; D.array[j * 4] = e; D.array[j * 4 + 1] = anel < 0 ? w : anel + w; D.array[j * 4 + 2] = forca; D.array[j * 4 + 3] = anel < 0 ? (crescente ? 1 : 0) : 2; K.array[j * 3] = cor(c); K.array[j * 3 + 1] = sem; K.array[j * 3 + 2] = rasgo; } } q++; },
    termina() { g.setDrawRange(0, q * segs * 6); mesh.visible = q > 0; if (q) P.needsUpdate = D.needsUpdate = K.needsUpdate = true; }, clear() { q = 0; mesh.visible = false; }, dispose() { pai.remove(mesh); g.dispose(); mat.dispose(); } };
}

/* ---- funis: a0 = base+raio, a1 = altura, formação, giro, dentro, a2 = cor, semente, desfaz ---- */
const FU_V = `varying vec2 vU;varying vec4 vC;varying float vB,vP,vK,vG;
void main(){float y=uv.y,t=uT+a2.y*9.,r=a0.w*(.14+.09*sin(y*8.-t*5.)*y+.92*pow(y,1.35))*(1.-.3*a1.w)*(.55+.45*a1.y),a=uv.x*6.2831853;
 vec3 p=vec3(cos(a)*r+sin(t*2.3+y*3.8)*.42*y*a0.w,y*a1.x*(.3+.7*a1.y),sin(a)*r+cos(t*1.9+y*3.3)*.42*y*a0.w);vec3 w=p+a0.xyz;vec3 n=normalize(vec3(cos(a),-.35,sin(a)));vB=abs(dot(n,normalize(cameraPosition-w)));vU=uv;vC=a2;vK=a1.y;vG=a1.z;vP=perto(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vU.x+=a2.y;vC.w=a1.w;}`;
const FU_F = `varying vec2 vU;varying vec4 vC;varying float vB,vP,vK,vG;
void main(){float u=vU.x*vG,y=vU.y,n=texture2D(uN,vec2(u+y*1.1-uT*.9,y*.9-uT*.22)).r,m=texture2D(uN,vec2(u*2.+y*2.3-uT*1.5,y*2.-uT*.5)).g,f=texture2D(uN,vec2(u+y*1.5-uT*1.25,y*.5)).g;
 float de=n*.7+m*.45,topo=smoothstep(1.-vC.z*1.25,1.12-vC.z*1.25,y+(m-.5)*.3),sobe=smoothstep(vK*1.15,vK*1.15-.2,y+(n-.5)*.25),co=.5+.36*smoothstep(.6,1.,y)+.25*smoothstep(.07,0.,y)-.14*vC.w;
 float a=smoothstep(co,co+.13,de)*(.06+.94*smoothstep(.04,.62,vB))*sobe*(1.-topo)*vP;if(a<.01)discard;float fio=pow(1.-abs(2.*f-1.),9.);
 gl_FragColor=vec4(tom((de-co)*.55+fio*.66*(1.-.45*y)+.5*smoothstep(.2,0.,y)-.1*vC.w,vC.x)*a*1.1,a*.92);}`;

/* ---- rasgos no ar: a0 = centro+abertura, a1 = normal+semente, a2 = tamanho, cor, força ---- */
const RA_V = `varying vec2 vU;varying vec4 vC;varying float vA,vS,vP;varying vec2 vE;
void main(){vec3 n=normalize(a1.xyz),x=normalize(cross(vec3(0.,1.,.001),n)),y=cross(n,x);float ro=(a1.w-.5)*.9,c=cos(ro),s=sin(ro);vec2 q=position.xy*2.;vec2 k=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
 vec3 w=a0.xyz+(x*k.x+y*k.y)*a2.x;vU=q;vA=a0.w;vS=a1.w;vC=a2;vP=perto(w);vec3 e=normalize(cameraPosition-w);vE=vec2(dot(e,x),dot(e,y));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const RA_F = `varying vec2 vU;varying vec4 vC;varying float vA,vS,vP;varying vec2 vE;
void main(){float ang=atan(vU.y,vU.x),n=texture2D(uN,vec2(ang*.16+vS*3.,vS*5.-uT*.18)).r,m=texture2D(uN,vec2(ang*.48-vS*2.,uT*.4+vS)).g;
 vec2 R=vec2(.5*vA*vA+.015,.2+.5*vA);float b=length(vU/R)+((n-.5)*.5+(m-.5)*.28)*(.5+.5*vA),fora=b-1.;
 float borda=exp(-abs(fora)*13.)*(.65+.7*m),labareda=smoothstep(.62,0.,fora)*step(0.,fora)*smoothstep(.42,.75,texture2D(uN,vec2(ang*.32+vS,b*.35-uT*.75)).r),den=smoothstep(.03,-.06,fora);
 vec2 q=vU-vE*.55;float g=atan(q.y,q.x),l=length(q),neb=texture2D(uN,vec2(g*.159*2.+l*.7-uT*.16,l*.6-uT*.22+vS)).r,est=pow(texture2D(uN,q*1.9+vS*7.).g,14.)*3.;
 float h=den*(smoothstep(.48,.9,neb+l*.28)*.5+est*.4);h=max(h,max(borda*1.15,labareda*.52));float a=max(den*.97,max(borda,labareda*.7))*vC.z*vP*smoothstep(0.,.06,vA)*smoothstep(1.,.86,max(abs(vU.x),abs(vU.y)));if(a<.01)discard;
 gl_FragColor=vec4(tom(h,vC.y)*a*(1.+borda*.5),a*mix(.5,.97,den));}`;

/* ---- trincas: a0 = centro+giro, a1 = meia largura, meio comprimento, força, calor, a2 = cor, semente, comprida?, abertura ---- */
const TR_V = `varying vec2 vU,vQ;varying vec4 vC;varying vec2 vF;void main(){vec2 p=position.xy*2.,q=p*a1.xy;float c=cos(a0.w),s=sin(a0.w);vU=p;vQ=q+a2.y*17.;vC=a2;vF=a1.zw;
 gl_Position=projectionMatrix*viewMatrix*vec4(a0.x+q.x*c+q.y*s,a0.y,a0.z-q.x*s+q.y*c,1.);}`;
const TR_F = `varying vec2 vU,vQ;varying vec4 vC;varying vec2 vF;
void main(){float n=texture2D(uN,vQ*.045).r,m=texture2D(uN,vQ*.1+n*.12).g,k=texture2D(uN,vQ*.22-n*.1).r;
 float r=mix(length(vU),max(abs(vU.x)*(1.+.25*abs(vU.y)),smoothstep(.75,1.,abs(vU.y))),vC.z),ab=mix(vC.w,1.,vC.z),masc=smoothstep(ab,ab*.35,r+(n-.5)*.7);if(vC.z>.5)masc*=step(vU.y*.5+.5,vC.w);
 float v1=pow(1.-abs(2.*m-1.),11.),v2=pow(1.-abs(2.*k-1.),9.)*.6,veia=clamp((v1+v2)*masc*1.5,0.,1.)+pow(max(0.,1.-r),3.)*.35*vF.y*masc,a=clamp(masc*.5+veia,0.,1.)*vF.x*smoothstep(1.,.9,r);if(a<.01)discard;
 gl_FragColor=vec4(tom(veia*vF.y,vC.x)*a*(.35+veia*.95),a*.8);}`;

/* ---- clarões: a0 = centro+tamanho, a1 = força, cor, semente, achatado ---- */
const CL_V = `varying vec2 vU;varying vec4 vC;varying float vP;void main(){vec4 m=viewMatrix*vec4(a0.xyz,1.);m.xy+=position.xy*2.*a0.w*vec2(1.,1.-a1.w);vU=position.xy*2.;vC=a1;vP=smoothstep(.2,1.6,-m.z/max(a0.w,.5));gl_Position=projectionMatrix*m;}`;
const CL_F = `varying vec2 vU;varying vec4 vC;varying float vP;void main(){float r=length(vU);if(r>1.)discard;float g=atan(vU.y,vU.x),n=texture2D(uN,vec2(g*.318+vC.z,r*.25-uT*.35)).r;r*=1.+(n-.5)*.5;float a=(exp(-r*r*7.)*.8+exp(-r*r*45.))*smoothstep(1.,.6,r)*vC.x*vP;if(a<.004)discard;gl_FragColor=vec4(tom(.34+exp(-r*r*26.)*.9,vC.y)*a,a*.3);}`;

/* ---- fagulhas: a0 = nascimento+hora, a1 = velocidade ou alvo+vida, a2 = tamanho, cor, modo, semente ---- */
const FA_V = `varying vec2 vU;varying vec3 vC;
vec3 onde(float e){float k=clamp(e/a1.w,0.,1.);if(a2.z<.5){float f=(1.-exp(-1.5*e))/1.5;return a0.xyz+a1.xyz*f-vec3(0.,4.6*e*e,0.);}
 if(a2.z>1.5)return a0.xyz+vec3(sin(e*1.7+a2.w*40.)*.22,a1.y*e,cos(e*1.4+a2.w*70.)*.22);
 float q=k*k*k;vec3 o=a0.xyz+vec3(0.,e*.55,0.)-a1.xyz,r=o*(1.-q);float g=(a2.w>.5?1.:-1.)*2.6*k*k,c=cos(g),s=sin(g);return a1.xyz+vec3(r.x*c-r.z*s,r.y,r.x*s+r.z*c);}
void main(){float e=uT-a0.w,k=e/a1.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 w=onde(e),b=onde(max(0.,e-.04));vec4 m=viewMatrix*vec4(w,1.),o=viewMatrix*vec4(b,1.);vec2 d=m.xy-o.xy;float l=length(d);d=l>1e-4?d/l:vec2(0.,1.);
 float z=a2.x*(a2.z>1.5?1.:1.-.6*k);vec2 q=position.xy*vec2(z,z+min(l*1.3,1.1));m.xy+=vec2(d.y,-d.x)*q.x+d*(q.y-l*.5);vU=position.xy*2.;vC=vec3(a2.y,smoothstep(0.,.12,k)*smoothstep(1.,a2.z>.5&&a2.z<1.5?.94:.5,k)*smoothstep(1.,4.5,-m.z),a2.w);gl_Position=projectionMatrix*m;}`;
const FA_F = `varying vec2 vU;varying vec3 vC;void main(){float r=length(vU);if(r>1.)discard;float a=pow(1.-r,1.6)*vC.y;gl_FragColor=vec4(tom(.42+.75*pow(1.-r,2.5),vC.x)*a*1.5,a*.6);}`;
function fagulhas(T, pai, { max = 500 } = {}) {
  const L = lote(T, pai, { nome: 'Fagulhas', geo: new T.PlaneGeometry(1, 1), vs: FA_V, fs: FA_F, max, n: 3, ordem: 15 }), g = L.mesh.geometry, A = [0, 1, 2].map(i => g.attributes['a' + i]); for (let i = 0; i < max; i++) { A[0].array[i * 4 + 3] = -1e6; A[1].array[i * 4 + 3] = 1; } g.instanceCount = max;
  let i = 0, t = 0, fim = -1, sujo = false, sem = .37; const u = L.mesh.material.uniforms;
  const solta = (x, y, z, a, b, c, vida, tam, nome, modo) => { const o = i * 4; i = (i + 1) % max; sem = (sem + .61803) % 1; A[0].array.set([x, y, z, t], o); A[1].array.set([a, b, c, vida], o); A[2].array.set([tam, cor(nome), modo, sem], o); fim = Math.max(fim, t + vida); sujo = true; };
  return { mesh: L.mesh,
    cai(x, y, z, vx, vy, vz, vida = .8, tam = .09, nome = 'carmim') { solta(x, y, z, vx, vy, vz, vida, tam, nome, 0); },
    puxa(x, y, z, ax, ay, az, vida = 1.4, tam = .1, nome = 'carmim') { solta(x, y, z, ax, ay, az, vida, tam, nome, 1); },
    sobe(x, y, z, vel = .7, vida = 2, tam = .08, nome = 'carmim') { solta(x, y, z, 0, vel, 0, vida, tam, nome, 2); },
    update(dt) { t += dt; u.uT.value = t; L.mesh.visible = t < fim; if (sujo) { for (const a of A) a.needsUpdate = true; sujo = false; } },
    clear() { for (let k = 0; k < max; k++) A[0].array[k * 4 + 3] = -1e6; A[0].needsUpdate = true; fim = -1; L.mesh.visible = false; }, dispose: L.dispose };
}

/** Lasca irregular (nunca um sólido regular): uma esfera tosca amassada por ruído, achatada e com as faces duras. */
export function lascaGeo(T) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, h = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) { const x = +p.getX(i).toFixed(3), y = +p.getY(i).toFixed(3), z = +p.getZ(i).toFixed(3), k = .55 + .75 * h(x, y, z); p.setXYZ(i, x * k * .62, y * k * .95, z * k * .46); } g.computeVertexNormals(); return g;
}
function pedras(T, pai, { max = 26, brasa = 0x5a0c12 } = {}) {
  const g = lascaGeo(T), m = new T.MeshStandardMaterial({ color: 0x17120f, roughness: .92, emissive: brasa, emissiveIntensity: .55, flatShading: true }), I = new T.InstancedMesh(g, m, max); I.name = 'Lascas'; I.frustumCulled = false; I.count = 0; I.visible = false; pai.add(I);
  const L = Array.from({ length: max }, () => ({ v: 0 })), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(); let i = 0;
  return { mesh: I, solta(x, y, z, vx, vy, vz, tam = .2, vida = 1.8) { const o = L[i]; i = (i + 1) % max; Object.assign(o, { x, y, z, vx, vy, vz, tam, vida, v: vida, chao: y, g: i * 1.7 }); },
    update(dt) { let n = 0; for (const o of L) { if (o.v <= 0) continue; o.v -= dt; o.vy -= 15 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < o.chao && o.vy < 0) { o.y = o.chao; o.vy *= -.3; o.vx *= .45; o.vz *= .45; } o.g += dt * (2 + Math.abs(o.vx) + Math.abs(o.vz)) * .7;
        S.setScalar(o.tam * Math.min(1, o.v * 2.5)); M.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.g, o.g * .7, o.tam * 9)), S); I.setMatrixAt(n++, M); } I.count = n; I.visible = n > 0; if (n) I.instanceMatrix.needsUpdate = true; },
    clear() { for (const o of L) o.v = 0; I.count = 0; I.visible = false; }, dispose() { pai.remove(I); g.dispose(); m.dispose(); I.dispose(); } };
}

/** Véu de anoitecer: escurece o cenário atrás dos efeitos (mais no céu do que no chão), para a luz aparecer mesmo de dia. */
export function criaVeu(T, pai) {
  const g = new T.PlaneGeometry(2, 2), u = { uK: { value: 0 }, uA: { value: new T.Color(.05, .006, .035) }, uB: { value: new T.Color(.09, .015, .05) } }, m = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform float uK;uniform vec3 uA,uB;varying vec2 vU;void main(){float y=smoothstep(.3,.62,vU.y);gl_FragColor=vec4(mix(uB,uA,y),uK*mix(.6,.9,y));}', transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
  const mesh = new T.Mesh(g, m); mesh.name = 'VeuDeAnoitecer'; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 2; pai.add(mesh);
  return { poe(k) { u.uK.value = k; mesh.visible = k > .004; }, clear() { mesh.visible = false; }, dispose() { pai.remove(mesh); g.dispose(); m.dispose(); } };
}

/** O conjunto de um poder. `max` diz quanto de cada peça; peça com 0 não é criada. */
export function createPoderAbissal(T, pai, { feixes = 8, cortes = 2, segsCorte = 30, funis = 0, rasgos = 0, trincas = 4, claroes = 8, pontos = 420, lascas = 24, chamas = 420, faixas = 6, segs = 22, novas = 2, veu = false, brasa } = {}) {
  let t = 0, leve = false, sorte = .37; const q = () => new T.PlaneGeometry(1, 1), K = { fagulhas: fagulhas(T, pai, { max: pontos }), chamas: createChamas(T, pai, { max: chamas }) };
  const rede = new T.PlaneGeometry(1, 1, 1, 14), tubo = () => new T.CylinderGeometry(1, 1, 1, 40, 18, true);
  const im = {}; if (feixes) im.feixes = lote(T, pai, { nome: 'Feixes', geo: rede, vs: FE_V, fs: FE_F, max: feixes, n: 4, ordem: 12 }); if (funis) im.funis = lote(T, pai, { nome: 'Redemoinhos', geo: tubo(), vs: FU_V, fs: FU_F, max: funis, n: 3, ordem: 8 });
  if (rasgos) im.rasgos = lote(T, pai, { nome: 'RasgosNoAr', geo: q(), vs: RA_V, fs: RA_F, max: rasgos, n: 3, ordem: 7 }); if (trincas) im.trincas = lote(T, pai, { nome: 'Trincas', geo: q(), vs: TR_V, fs: TR_F, max: trincas, n: 3, ordem: 3, chao: true });
  if (claroes) im.claroes = lote(T, pai, { nome: 'Claroes', geo: q(), vs: CL_V, fs: CL_F, max: claroes, n: 2, ordem: 14 }); if (cortes) im.cortes = laminas(T, pai, { max: cortes, segs: segsCorte });
  if (lascas) K.lascas = pedras(T, pai, { max: lascas, brasa }); if (faixas) K.faixas = createFaixas(T, pai, { faixas, segs }); if (novas) K.nova = createSupernova(T, pai, { vagas: novas, leve: () => leve });
  if (veu) K.veu = criaVeu(T, pai);
  const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  return { ...K, ...im, al, get t() { return t; }, get leve() { return leve; }, get passo() { return K.dt || 0; },
    comeca(camera, dt, baixa = false) { t += dt; leve = baixa; for (const k in im) im[k].comeca(t); if (K.faixas) K.faixas.comeca(camera, t); K.camera = camera; K.dt = dt; },
    termina() { for (const k in im) im[k].termina(); if (K.faixas) K.faixas.termina(); K.fagulhas.update(K.dt); K.chamas.update(K.dt); if (K.lascas) K.lascas.update(K.dt); if (K.nova) K.nova.update(K.dt, K.camera, typeof innerHeight === 'number' ? innerHeight : 720); },
    feixe(ax, ay, az, bx, by, bz, la, lb, { forca = 1, cor: c = 'carmim', sem = 0, rasgo = 0, pa = .04, pb = .2, vel = 1, duro = .4 } = {}) { if (forca > .01) im.feixes.poe(ax, ay, az, la, bx, by, bz, lb, forca, cor(c), sem, rasgo, pa, pb, vel, duro); },
    funil(x, y, z, raio, altura, forma, { cor: c = 'carmim', sem = 0, desfaz = 0 } = {}) { im.funis.poe(x, y, z, raio * .7, altura * .94, forma, 3, 1, cor(c), sem, desfaz); im.funis.poe(x, y, z, raio, altura, forma, 2, 0, cor(c), sem, desfaz); },
    rasgo(x, y, z, nx, ny, nz, tam, abre, { cor: c = 'vazio', sem = 0, forca = 1 } = {}) { if (abre > .01) im.rasgos.poe(x, y, z, abre, nx, ny, nz, sem, tam, cor(c), forca); },
    trinca(x, y, z, larg, comp, { giro = 0, forca = 1, calor = 1, cor: c = 'carmim', sem = 0, comprida = false, abre = 1 } = {}) { if (forca > .01) im.trincas.poe(x, y + .05, z, giro, larg, comp, forca, calor, cor(c), sem, comprida ? 1 : 0, abre); },
    clarao(x, y, z, tam, forca = 1, c = 'carmim', sem = 0, achata = 0) { if (forca > .01) im.claroes.poe(x, y, z, tam, forca, cor(c), sem, achata); },
    /** labaredas jogadas para fora de um ponto */
    estouro(x, y, z, n, vel, { cor: c = 'carmim', de = .4, ate = 1.2, vida = .7, sobe = 2, chao = y - .2, alto = .6 } = {}) { for (let i = 0; i < n; i++) { const g = al() * 6.283, s = vel * (.45 + .75 * al()); K.chamas.solta(x, y, z, { vx: Math.cos(g) * s, vz: Math.sin(g) * s, vy: s * alto * al(), vida: vida * (.6 + .7 * al()), de, ate, cor: c, sobe, estica: 1.4, chao }); } },
    faiscas(x, y, z, n, vel, c = 'carmim', tam = .09, alto = .8) { for (let i = 0; i < n; i++) { const g = al() * 6.283, s = vel * (.4 + .9 * al()); K.fagulhas.cai(x, y, z, Math.cos(g) * s, s * alto * (.3 + al()), Math.sin(g) * s, .5 + .7 * al(), tam, c); } },
    quebra(x, y, z, n, vel, tam = .2) { if (K.lascas) for (let i = 0; i < n; i++) { const g = al() * 6.283, s = vel * (.4 + .8 * al()); K.lascas.solta(x + Math.cos(g) * .4, y, z + Math.sin(g) * .4, Math.cos(g) * s, vel * (.6 + .9 * al()), Math.sin(g) * s, tam * (.5 + al()), 1.1 + al()); } },
    clear() { for (const k in im) im[k].clear(); for (const k of PARTES) if (K[k]) K[k].clear(); },
    dispose() { for (const k in im) im[k].dispose(); for (const k of PARTES) if (K[k]) K[k].dispose(); } };
}
