/**
 * Mod 320 — Ruptura do Trono: EVENTO NO CÉU durante a carga + AVISO da segunda explosão no chão.
 * Só desenha o estado de vhazrael3d.js (o dano da segunda explosão é resolvido lá, pela frente `T.second`).
 *
 * Céu (raise → charge → slash, devolvido em ~1,6 s depois do impacto): uma casca distante (raio 560, atrás de tudo, sem
 * escrever profundidade) desenha sobre o céu real uma FISSURA carmim acima do bispo e escurece a abóbada ao redor.
 * Aviso: o anel no chão marca o raio REAL do dano desde o impacto até a frente passar.
 * Mod 459: os raios retos e a bola de fogo em cogumelo saíram; a explosão é a estrela de vhazrael-crepusculo3d.js.
 */
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.07+3.1)*.3+n3(p*4.3+7.7)*.15;}`;

/* anel de pressão / aviso: disco no chão com uv radial */
const RING_F = `uniform float time, r0, r1, alpha, warn; varying vec2 vUv;
void main(){ float r=length(vUv-.5)*2.; float edge=smoothstep(r0-.05,r0,r)*(1.-smoothstep(r1,r1+.04,r));
 float ticks=.5+.5*sin(atan(vUv.y-.5,vUv.x-.5)*9.+time*warn*7.);
 vec3 c=mix(vec3(1.,.55,.25),vec3(1.,.08,.12),warn); float a=edge*alpha*(warn>.5?(.55+.45*ticks):1.); if(a<.01) discard; gl_FragColor=vec4(c,a); }`;
const RING_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

/* céu: casca esférica BackSide, fissura e halos em volta da direção dir */
const SKY_V = `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; }`;
const SKY_F = `${NOISE} uniform float time, k, crackK; uniform vec3 dir, side; varying vec3 vW;
void main(){ vec3 d=normalize(vW); float c=dot(d,dir); if(c<.15) discard; vec3 up=normalize(cross(side,dir)); vec2 q=vec2(dot(d,side),dot(d,up))/max(c,.2);
 float r=length(q); float dark=k*.62*smoothstep(1.9,.2,r);
 float halo=0.; for(int i=0;i<3;i++){ float R=.16+float(i)*.17+.025*sin(time*1.7+float(i)*2.); halo+=exp(-pow((r-R)*60.,2.))*(1.-float(i)*.3); }
 float jag=(fb(vec3(q.x*6.,time*.4,1.))-.5)*.16+(fb(vec3(q.x*19.,2.,time*.2))-.5)*.05;
 float L=crackK*1.6, along=smoothstep(L,L*.6,abs(q.x)); float w=(.008+.045*(1.-abs(q.x)/max(L,.01)))*along;
 float rl=1.-smoothstep(.6,1.15,r); float fis=smoothstep(w,0.,abs(q.y-jag))*rl; float glow=smoothstep(w*8.,0.,abs(q.y-jag))*along*rl;
 vec3 col=vec3(.02,0.,.012)*dark; col+=vec3(.9,.03,.1)*halo*k*.55+vec3(1.,.92,.85)*fis*crackK+vec3(.85,.02,.08)*glow*crackK*.9;
 float edge=smoothstep(.22,.55,c); /* Mod 395: sem cunha pálida na borda da casca (a fissura esticava até o horizonte) */ float a=clamp(dark+halo*k*.45+fis*crackK+glow*crackK*.6,0.,1.)*edge; if(a<.01) discard; gl_FragColor=vec4(col*edge,a); }`;

export function createThroneSkyVFX(T, { root, ground }) {
  const geos = [], mats = [], uTime = { value: 0 }, A = new T.Vector3(), cam = new T.Vector3();
  const disc = new T.PlaneGeometry(2, 2); disc.rotateX(-Math.PI / 2); geos.push(disc);
  const ringMat = warn => { const m = new T.ShaderMaterial({ vertexShader: RING_V, fragmentShader: RING_F, uniforms: { time: uTime, r0: { value: .9 }, r1: { value: 1 }, alpha: { value: 0 }, warn: { value: warn } }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }); mats.push(m); return m; };
  const warnRing = new T.Mesh(disc, ringMat(1));
  warnRing.visible = false; warnRing.frustumCulled = false; warnRing.renderOrder = 4; root.add(warnRing);
  const skyG = new T.SphereGeometry(560, 48, 24); geos.push(skyG);
  const skyM = new T.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, uniforms: { time: uTime, k: { value: 0 }, crackK: { value: 0 }, dir: { value: new T.Vector3(0, 1, 0) }, side: { value: new T.Vector3(1, 0, 0) } }, side: T.BackSide, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  mats.push(skyM); const sky = new T.Mesh(skyG, skyM); sky.visible = false; sky.frustumCulled = false; sky.renderOrder = 2.5 /* por cima do véu de anoitecer */; root.add(sky);
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  let skyK = 0, stats = { sky: 0, second: 0, warn: 0 };

  function skyEvent(s, blade, boss, low) {
    const T0 = s.T, pre = s.phase === 'raise' ? smooth(s.age / T0.raise) * .55 : s.phase === 'charge' ? .55 + .45 * smooth((s.age - T0.raise) / (T0.charge - T0.raise)) : s.phase === 'slash' ? 1 : 0;
    const post = s.phase === 'wave' ? 1 : s.phase === 'impact' ? 1 - smooth(s.t / 1.6) : 0, target = Math.max(pre, post);
    skyK = target; if (skyK < .01) return;
    const bx = boss ? boss.x : s.x, bz = boss ? boss.z : s.z;
    A.set(bx - cam.x, 0, bz - cam.z); if (A.lengthSq() < 1) A.set(s.dx, 0, s.dz); A.normalize(); // a fissura abre ACIMA do bispo, no céu que a câmera vê
    const dir = skyM.uniforms.dir.value.set(A.x * .55, .83, A.z * .55).normalize(); skyM.uniforms.side.value.set(-A.z, 0, A.x).normalize();
    skyM.uniforms.k.value = skyK; skyM.uniforms.crackK.value = s.phase === 'raise' ? .25 * smooth(s.age / T0.raise) : Math.min(1, skyK * 1.05);
    sky.position.copy(cam); sky.visible = true; stats.sky = +skyK.toFixed(2);
  }

  function second(s, low) {
    const T0 = s.T, S2 = T0.second; if (!S2 || s.ix === undefined) return;
    const it = s.phase === 'impact' ? s.t : s.phase === 'fade' ? T0.impact + s.t : -1; if (it < 0) return;
    const cx = s.ix, cz = s.iz, cy = s.iy ?? ground(cx, cz), tb = it - T0.blast;
    // aviso: o anel vermelho no chão marca o raio REAL do dano desde o impacto até a frente passar
    if (tb < S2.grow + .05) { const k = smooth((it) / .18); warnRing.visible = true; warnRing.position.set(cx, cy + .07, cz); warnRing.scale.setScalar(S2.r); const u = warnRing.material.uniforms; u.r0.value = .965; u.r1.value = .99; u.alpha.value = .85 * k * (tb > 0 ? 1 - smooth(tb / S2.grow) : 1); stats.warn = 1; }
    if (tb >= 0) stats.second = 1; /* Mod 459: a explosão em si é a estrela que estoura em vhazrael-crepusculo3d.js, no mesmo ponto e com o mesmo raio */
  }

  return {
    begin(camera, time) { uTime.value = time; cam.copy(camera.position); sky.visible = warnRing.visible = false; stats = { sky: 0, second: 0, warn: 0 }; skyK = 0; },
    draw(s, blade, boss, low) { if (s.cancel) return; skyEvent(s, blade, boss, low); second(s, low); },
    get skyK() { return skyK; }, get stats() { return stats; },
    clear() { sky.visible = warnRing.visible = false; skyK = 0; },
    dispose() { for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); }
  };
}
