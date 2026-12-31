/**
 * Mod 549 — a marca de perigo no chão. Antes eram dois círculos vermelhos lisos; agora é energia de verdade:
 * a borda ferve, o chão racha por dentro e uma frente de energia anda do centro até a borda. Quando ela encosta, o golpe cai.
 * A leitura continua a mesma de Genshin/FFXIV: a borda diz ONDE, a frente diz QUANDO. Acompanha o relevo do chão.
 */
const VERT = `varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FRAG = `
varying vec2 q;uniform float t,k,some,R,semente;uniform vec3 cor;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float veia(vec2 p){float a=9.,b=9.;vec2 i=floor(p),f=fract(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h(i+g),h(i+g+7.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){
 float r=length(q),a=atan(q.y,q.x),px=1./max(R,.5);vec2 m=q*R;
 float chama=n(vec2(a*5.+semente,r*3.-t*2.2))*.6+n(vec2(a*11.-t,r*7.-t*4.))*.4;
 float borda=.93+(chama-.5)*.07;
 if(r>1.)discard;
 float fio=smoothstep(px*.16,0.,abs(r-borda)),bafo=smoothstep(.5,0.,(borda-r)*R*.75)*step(r,borda)*(.35+.65*chama);
 float fora=smoothstep(1.,borda,r)*step(borda,r)*chama;
 float v=veia(m*1.15+semente),racha=smoothstep(.09,.0,v)*smoothstep(borda,.1,r);
 float frente=k*borda,onda=smoothstep(px*.5,0.,abs(r-frente+(chama-.5)*.05))*step(.03,k),dentro=smoothstep(frente,frente-.25,r);
 float quente=racha*(.25+1.1*dentro);
 vec3 claro=mix(cor,vec3(1.),.5);
 vec3 c=cor*(bafo*1.35+fora*.8+dentro*.16)+mix(cor,claro,dentro)*quente+claro*(fio*1.15+onda*.9);
 float A=clamp(bafo*.6+fora*.5+fio+onda*.85+quente*.8+dentro*.14+.1,0.,1.);
 float pulsa=1.+.35*smoothstep(.72,1.,k)*sin(t*26.);
 float rasga=smoothstep(some*1.25-.15,some*1.25,n(m*2.2+semente)+.02);
 gl_FragColor=vec4(c*pulsa*1.25*(1.+some*1.5),A*mix(1.,rasga,step(.001,some)));
 #include <colorspace_fragment>
}`;
/** chao(x,z) = altura do piso. Devolve { malha, poe(k 0..1, some 0..1, t), solta() }. */
export function criaMarcaPerigo(T, { x = 0, z = 0, raio = 2.4, cor = 0xff3a2a, chao = () => 0, alto = .07 } = {}) {
  const lados = raio > 4 ? 26 : 16, g = new T.PlaneGeometry(raio * 2, raio * 2, lados, lados).rotateX(-Math.PI / 2), P = g.attributes.position, y0 = chao(x, z);
  const molda = (cx, cz) => { const c = chao(cx, cz); for (let i = 0; i < P.count; i++) { const h = chao(cx + P.getX(i), cz + P.getZ(i)); P.setY(i, Math.abs(h - c) < 1.6 ? h - c : 0); } P.needsUpdate = true; return c; };
  molda(x, z);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { t: { value: 0 }, k: { value: 0 }, some: { value: 0 }, R: { value: raio }, semente: { value: (x * 7.3 + z * 3.1) % 40 }, cor: { value: new T.Color(cor) } } });
  const malha = new T.Mesh(g, m); malha.name = 'MarcaPerigo'; malha.position.set(x, y0 + alto, z); malha.renderOrder = 4; malha.frustumCulled = false; const u = m.uniforms;
  return { malha, cor: u.cor.value, poe(k, some, t) { u.k.value = k; u.some.value = some; u.t.value = t; }, vai(nx, nz) { malha.position.set(nx, molda(nx, nz) + alto, nz); }, solta() { malha.removeFromParent(); g.dispose(); m.dispose(); } };
}
