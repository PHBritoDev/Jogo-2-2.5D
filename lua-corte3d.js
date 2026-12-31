/**
 * Mod 548 — a lua do golpe. A arma chega em poucas amostras e a fita sozinha sai com cara de pano; aqui cada golpe
 * abre um arco inteiro e limpo no plano real do corte (mão → ponta), como nos jogos de ação: fio branco fino na borda,
 * corpo na cor da arma riscado no sentido do golpe, pontas afiadas, brilho para fora e rasgo pela cauda.
 */
const RUIDO = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}';
export const LUA = { vao: 2.75, abre: .34, raioMin: 1.5, raioMax: 6.5, sobe: .09 };
export function criaLuas(T, pai, estilos, { vagas = 12 } = {}) {
  const N = 48, M = 8, uv = [], idx = [], pos = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { uv.push(i / N, j / M); pos.push(0, 0, 0); if (i < N && j < M) { const k = i * (M + 1) + j; idx.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation,
    uniforms: { k: { value: 0 }, vao: { value: 2.7 }, seed: { value: 0 }, garras: { value: 1 }, forca: { value: 1 }, uCore: { value: new T.Color() }, uBody: { value: new T.Color() }, uRim: { value: new T.Color() }, uAccent: { value: new T.Color() } },
    // plano local: x = onde o golpe começa, y = para onde gira, z = normal; leve cone para não sumir de lado
    vertexShader: 'uniform float vao;varying vec2 vUv;varying float vPerto;void main(){vUv=uv;float a=uv.x*vao,r=mix(.34,1.12,uv.y);vec3 p=vec3(cos(a)*r,sin(a)*r,(1.-r)*.1);vec4 mv=modelViewMatrix*vec4(p,1.);vPerto=smoothstep(.9,3.2,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader: `precision highp float;varying vec2 vUv;varying float vPerto;uniform float k,vao,seed,garras,forca;uniform vec3 uCore,uBody,uRim,uAccent;${RUIDO}
      void main(){float u=vUv.x,r=mix(.34,1.12,vUv.y),abre=smoothstep(0.,.26,k),cauda=smoothstep(.2,1.,k);
        float cabeca=abre*1.04;if(u>cabeca)discard;
        float uu=u/max(cabeca,.001),ponta=pow(max(0.,sin(3.14159*pow(uu,.7))),1.05);
        float larg=.7*ponta*(1.-.45*cauda),q=(r-(1.-larg))/max(larg,.001); // 0 = dentro, 1 = fio
        float n=vn(vec2(u*vao*2.2-k*3.+seed,r*15.+seed)),n2=vn(vec2(u*vao*5.-k*6.+seed*2.,r*36.)),fios=n*.68+n2*.32;
        float fora=r-1.,halo=fora>0.?exp(-fora*34.)*ponta:0.;
        float corpo=0.,fio=0.;
        if(q>=0.&&fora<=0.){
          if(garras>1.5){float g=q*garras,f=abs(fract(g)-.62),qual=floor(g)/garras;float e=.52*ponta*(.5+.5*qual);corpo=1.-smoothstep(e*.55,e,f);fio=1.-smoothstep(e*.12,e*.42,f);}
          else{corpo=pow(q,.95)*(.38+.62*smoothstep(.34,.6,fios));float lf=max(.05/max(larg,.1),fwidth(q)*1.5);fio=smoothstep(1.-lf*1.6,1.-lf*.5,q)+.7*smoothstep(.62,.78,fios)*pow(q,3.);}
        }
        float rasga=cauda*1.25-uu*.35;corpo*=smoothstep(rasga-.12,rasga+.1,fios*.75+.25*q);fio*=smoothstep(rasga-.2,rasga,fios*.6+.4);
        float some=1.-smoothstep(.62,1.,k);fio=clamp(fio,0.,1.)*smoothstep(.0,.45,ponta)*(1.-smoothstep(.45,.9,k));
        vec3 c=mix(uRim,uBody,smoothstep(.0,.5,corpo));c=mix(c,uAccent,smoothstep(.7,1.,corpo)*.5);
        float a=clamp(corpo*.9+fio,0.,1.)*some*vPerto;
        vec3 luz=(c*corpo*1.35+mix(uBody,uCore,.85)*fio*1.5+mix(uBody,uRim,.35)*halo*.95)*some*vPerto*forca;
        if(a+halo*some<.012)discard;gl_FragColor=vec4(luz,a*.9);}` });
  const V = Array.from({ length: vagas }, () => { const m = new T.Mesh(geo, mat.clone()); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 10; m.visible = false; pai.add(m); return { m, t: 1, vida: 1 }; });
  const olho = new T.Vector3(), meio = new T.Vector3(), W = new T.Vector3(); let temOlho = false;
  let cursor = 0; const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  /** centro, direção em que o golpe começa, para onde ele gira, raio (m) */
  function abre(centro, ini, gira, raio, { estilo = 'prota', ganho = 1, vao = LUA.vao, vida = .42 } = {}) {
    X.copy(ini).normalize(); Z.crossVectors(X, gira); if (Z.lengthSq() < 1e-6) return null; Z.normalize(); Y.crossVectors(Z, X);
    if (temOlho) { // de quina o arco vira um risco: deita o plano até mostrar a face para a câmera (truque comum em jogo de ação)
      meio.copy(X).multiplyScalar(Math.cos(vao / 2)).addScaledVector(Y, Math.sin(vao / 2)); W.copy(olho).sub(centro).normalize();
      const c = Z.dot(W), MIN = .62;
      if (Math.abs(c) < MIN) { const s = Math.sign(c) || 1; Z.addScaledVector(W, -c).normalize().multiplyScalar(Math.sqrt(1 - MIN * MIN)).addScaledVector(W, s * MIN).normalize();
        meio.addScaledVector(Z, -meio.dot(Z)).normalize(); Y.crossVectors(Z, meio); X.copy(meio).multiplyScalar(Math.cos(vao / 2)).addScaledVector(Y, -Math.sin(vao / 2)); Y.crossVectors(Z, X); } }
    const st = estilos[estilo] || estilos.prota, L = V[cursor++ % V.length], u = L.m.material.uniforms, R = Math.min(LUA.raioMax, Math.max(LUA.raioMin, raio));
    u.uCore.value.setHex(st.core); u.uBody.value.setHex(st.lua || st.body); u.uRim.value.setHex(st.rim); u.uAccent.value.setHex(st.accent); u.garras.value = st.rakes > 1.5 ? 3 : 1; u.vao.value = vao; u.forca.value = Math.min(1.15, .75 + ganho * .3); u.seed.value = Math.random() * 40; u.k.value = 0;
    L.m.matrix.makeBasis(X.multiplyScalar(R), Y.multiplyScalar(R), Z.multiplyScalar(R)).setPosition(centro); L.m.matrixWorldNeedsUpdate = true;
    L.t = 0; L.vida = vida; L.m.visible = true; return L;
  }
  return { abre, tick(dt, camera) { if (camera) { olho.setFromMatrixPosition(camera.matrixWorld); temOlho = true; } for (const L of V) { if (!L.m.visible) continue; L.t += dt; const k = L.t / L.vida; if (k >= 1) L.m.visible = false; else L.m.material.uniforms.k.value = k; } }, limpa() { for (const L of V) L.m.visible = false; }, vivas: () => V.filter(L => L.m.visible).length };
}
/** Acompanha a arma e diz quando o golpe já mostrou para onde vai: devolve o arco a abrir, ou null. */
export function criaLeitor(T) {
  const d = new T.Vector3(), e = new T.Vector3(), g = new T.Vector3(), c = new T.Vector3();
  return function le(s, base, tip, alcance) { // s: memória do golpe
    d.copy(tip).sub(base); const L = d.length() || 1; d.multiplyScalar(1 / L);
    if (!s.lua) s.lua = { pivo: new T.Vector3().copy(base).addScaledVector(d, -.35), d0: new T.Vector3().copy(d), ant: new T.Vector3().copy(d), ang: 0, prox: LUA.abre, n: 0 };
    const o = s.lua; if (o.zera) { o.pivo.copy(base).addScaledVector(d, -.35); o.d0.copy(d); o.ant.copy(d); o.ang = 0; o.prox = LUA.abre; o.zera = false; return null; }
    e.copy(tip).sub(o.pivo).normalize(); o.ang += Math.acos(Math.max(-1, Math.min(1, e.dot(o.ant)))); g.copy(e).sub(o.ant); o.ant.copy(e);
    if (o.ang < o.prox || g.lengthSq() < 1e-6) return null;
    o.prox = o.ang + 2.5; // giro completo abre outra lua adiante
    const R = tip.distanceTo(o.pivo) + alcance; c.copy(o.n++ ? base : o.pivo);
    g.addScaledVector(e, -g.dot(e)).normalize(); // começa um pouco atrás da arma: a lua já nasce aberta
    const ini = new T.Vector3().copy(e).multiplyScalar(Math.cos(.55)).addScaledVector(g, -Math.sin(.55));
    return { centro: c, ini, gira: g, raio: R };
  };
}
