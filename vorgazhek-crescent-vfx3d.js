/**
 * MOD 424 — VFX do CRESCENTE DO ECLIPSE (VORGAZHEK). Só desenha o estado de vorgazhek-crescent3d.js.
 *
 * Direção de arte (nada de fumaça nem esfera brilhante): uma LÂMINA de vazio em forma de lua crescente, com leitura de
 * anime de alta qualidade — gume externo branco-incandescente fino e nítido (o "núcleo" que corta), corpo índigo → ciano
 * com veios que escoam do centro para as pontas, contorno de tinta escuro por fora (silhueta forte sobre qualquer fundo),
 * pontas que afinam até sumir. Atrás dela: 3 ecos da própria lâmina (tempo deslocado — a identidade do Bispo 2) e um
 * risco fino no chão que esfria do branco ao índigo. Faíscas-estilhaço saem das pontas. No impacto: dois cortes em X
 * que se abrem, anel de pressão rasteiro e estilhaços — curto e contido.
 * Orçamento: 6 chamadas de desenho (corpo, tinta, ecos, risco, faíscas, impactos), tudo instanciado, zero alocação por
 * quadro, sem luzes dinâmicas; qualidade baixa reduz ecos/faíscas.
 */
const MAX = 8, GHOSTS = 3, SPARKS = 96, SCARS = 8, HITS = 4;

/** lâmina-crescente: u ao longo do arco (−1..1), v através da largura (0 dentro → 1 gume); +Z = frente, X = lateral */
function crescentGeometry(T, seg = 40, rows = 6) {
  const pos = [], uv = [], idx = [], R = 1.5, span = 2.6;
  for (let i = 0; i <= seg; i++) {
    const u = i / seg * 2 - 1, phi = u * span * .5, w = .52 * Math.pow(Math.max(0, 1 - u * u), .8), bulge = .12 * (1 - u * u);
    for (let j = 0; j <= rows; j++) {
      const v = j / rows, r = R - w * .78 + v * w; // o gume (v=1) é o raio externo
      pos.push(Math.sin(phi) * r, (v - .5) * .05 * (1 - u * u), Math.cos(phi) * r - R + bulge); uv.push(u, v);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, b = a + rows + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const VERT = `attribute vec4 aK; varying vec2 vUv; varying vec4 vK; void main(){ vUv=uv; vK=aK; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }`;
/* corpo: gume branco nítido, corpo índigo→ciano com veios escoando para as pontas, pontas dissolvem; aK = (alpha, seed, eco, dissolve) */
const BODY_F = `precision highp float; ${NOISE} uniform float uTime; varying vec2 vUv; varying vec4 vK;
void main(){ float u=vUv.x, v=vUv.y, au=abs(u);
 float s1=n2(vec2(au*4.-uTime*7.-vK.y, v*16.)), s2=n2(vec2(au*9.-uTime*12.+vK.y, v*34.)), flow=s1*.6+s2*.4; // veios ALONGADOS no arco (nada de manchas)
 float tip=1.-smoothstep(.55,1.,au+(flow-.5)*.18); float diss=step(vK.w, n2(vec2(u*9.+vK.y,v*5.))*.95+.02);
 float edge=smoothstep(.84,.95,v)*(1.-smoothstep(.985,1.,v)), core=smoothstep(.92,.975,v)*(1.-smoothstep(.975,.995,v)), inner=smoothstep(.0,.55,v);
 vec3 indigo=vec3(.12,.04,.42), violet=vec3(.36,.14,.95), cyan=vec3(.36,.95,1.), white=vec3(1.,.99,1.);
 vec3 c=mix(indigo, violet, smoothstep(.1,.55,v)); c=mix(c, cyan, smoothstep(.55,.88,v)*(.5+.5*flow)); c=mix(c, white, edge); c+=white*core*2.2;
 c+=cyan*smoothstep(.66,.74,flow)*smoothstep(.25,.8,v)*(1.-edge)*.9;
 float a=inner*tip*diss*((.5+.6*flow)*smoothstep(.04,.75,v)+edge*1.4)*vK.x; if(a<.02) discard; float ghost=vK.z;
 c=mix(c, mix(indigo,violet,.5)*1.4+cyan*edge*.4, ghost*.6); gl_FragColor=vec4(c*1.55, clamp(a*(1.-ghost*.4),0.,1.)); }`;
/* contorno de tinta: a mesma lâmina, mais larga e escura, desenhada antes (silhueta legível em céu claro ou escuro) */
const INK_F = `precision highp float; ${NOISE} uniform float uTime; varying vec2 vUv; varying vec4 vK;
void main(){ float au=abs(vUv.x); float tip=1.-smoothstep(.55,.97,au); float band=smoothstep(0.,.12,vUv.y)*(1.-smoothstep(.985,1.,vUv.y));
 float diss=step(vK.w, n2(vec2(vUv.x*9.+vK.y,vUv.y*5.))*.95+.02); float a=band*tip*diss*vK.x*.88; if(a<.03) discard; gl_FragColor=vec4(vec3(.02,.015,.07),a); }`;
/* risco no chão: linha fina incandescente que esfria (branco → ciano → índigo) e se parte em segmentos */
const SCAR_V = `attribute vec4 aK; varying vec2 vUv; varying vec4 vK; void main(){ vUv=uv; vK=aK; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }`;
const SCAR_F = `precision highp float; ${NOISE} varying vec2 vUv; varying vec4 vK;
void main(){ float y=abs(vUv.y-.5)*2., age=vK.x; float brk=.55+.45*step(.18, n2(vec2(vUv.x*vK.z*.7+vK.y, 1.))); float core=exp(-y*y*90.), glow=exp(-y*y*9.);
 float ends=smoothstep(0.,.06,vUv.x)*(1.-smoothstep(.94,1.,vUv.x)); vec3 hot=mix(vec3(1.,.98,1.), vec3(.34,.92,1.), smoothstep(0.,.35,age)); vec3 cold=vec3(.2,.08,.6);
 vec3 c=mix(hot, cold, smoothstep(.3,1.,age)); float a=(core*1.4+glow*.35)*ends*brk*(1.-age)*(1.-age); if(a<.01) discard; gl_FragColor=vec4(c*(1.3-age), min(1.,a)); }`;
/* faíscas-estilhaço: losangos finos alongados na velocidade */
const SPARK_F = `precision highp float; varying vec2 vUv; varying vec4 vK; void main(){ float y=abs(vUv.y-.5)*2., x=vUv.x; float a=(1.-y)*(1.-y)*smoothstep(0.,.3,x)*vK.x; if(a<.02) discard;
 gl_FragColor=vec4(mix(vec3(.34,.92,1.),vec3(1.),1.-y)*1.4, a); }`;
/* impacto: dois cortes em X que se abrem + anel rasteiro (mesma malha plana, máscaras diferentes por aK.z) */
const HIT_F = `precision highp float; ${NOISE} varying vec2 vUv; varying vec4 vK;
void main(){ vec2 p=vUv*2.-1.; float k=vK.x, a=0.; vec3 c;
 if(vK.z<.5){ float y=abs(p.y), x=abs(p.x); a=exp(-y*y*900./(1.+k*1.5))*(1.-smoothstep(.15+.85*k,.2+.85*k,x))*(1.-k); c=mix(vec3(.34,.92,1.),vec3(1.),exp(-y*y*900.)); }
 else { float r=length(p), ring=exp(-pow((r-(.25+.7*k))*9./(1.+k),2.)); a=ring*(1.-k)*(1.-k)*step(.3,n2(vec2(atan(p.y,p.x)*4.+vK.y,1.))); c=mix(vec3(1.),vec3(.2,.1,.65),k); }
 if(a<.01) discard; gl_FragColor=vec4(c*1.5, min(1.,a)); }`;

export function createCrescentVFX(T, scene) {
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647; /* reprodutível, reprodutível (PRNG local) */
  const root = new T.Group(); root.name = 'VorgazhekCrescentVFX'; scene.add(root);
  const uTime = { value: 0 }, geo = crescentGeometry(T);
  const mat = (frag, add, order, extra = {}) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: { uTime }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: add ? T.AdditiveBlending : T.NormalBlending, ...extra });
  const inst = (g, m, n, order) => { const attr = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); attr.setUsage(T.DynamicDrawUsage); g = g.clone(); g.setAttribute('aK', attr);
    const o = new T.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; o.renderOrder = order; root.add(o); return { o, attr, n: 0, cap: n }; };
  const ink = inst(geo, mat(INK_F, false), MAX, 7), body = inst(geo, mat(BODY_F, true), MAX, 9), ghosts = inst(geo, mat(BODY_F, true), MAX * GHOSTS, 8);
  const plane = new T.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const scars = inst(plane, new T.ShaderMaterial({ vertexShader: SCAR_V, fragmentShader: SCAR_F, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide }), SCARS, 6);
  const sparkGeo = new T.PlaneGeometry(1, 1); sparkGeo.translate(.5, 0, 0);
  const sparks = inst(sparkGeo, mat(SPARK_F, true), SPARKS, 10);
  const hitPlane = new T.PlaneGeometry(1, 1);
  const hits = inst(hitPlane, mat(HIT_F, true), HITS * 3, 11);
  const M = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), E = new T.Euler(), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(), AX = new T.Vector3(1, 0, 0), AZ = new T.Vector3(0, 0, 1), QR = new T.Quaternion();
  const put = (I, p, q, s, k) => { if (I.n >= I.cap) return; M.compose(p, q, s); I.o.setMatrixAt(I.n, M); I.attr.array.set(k, I.n * 4); I.n++; };
  const hist = new Map(), scarList = [], sparkList = Array.from({ length: SPARKS }, () => ({ life: 0 })), hitList = [];
  let time = 0, low = false, sparkC = 0;

  function emitSpark(x, y, z, vx, vy, vz) { const p = sparkList[sparkC++ % SPARKS]; Object.assign(p, { x, y, z, vx, vy, vz, life: .32 + rnd() * .18, age: 0 }); }
  function impact(x, y, z, dir) { hitList.push({ x, y, z, yaw: Math.atan2(dir.x, dir.z), age: 0, life: .42, seed: rnd() * 9 }); if (hitList.length > HITS) hitList.shift();
    for (let i = 0; i < (low ? 8 : 18); i++) { const a = rnd() * 6.283, s = 5 + rnd() * 7; emitSpark(x, y, z, Math.cos(a) * s, 1 + rnd() * 4, Math.sin(a) * s); } }
  function bladeQuat(s, out) { fwd.set(s.dx, 0, s.dz); Q.setFromUnitVectors(AZ, fwd.normalize()); Q2.setFromAxisAngle(AZ, s.tilt); return out.copy(Q).multiply(Q2); }

  return {
    root,
    /** eventos da lógica: impacto/parede viram o X de impacto; nascimento abre o risco no chão */
    event(type, d) {
      if (type !== 'vgCrescent' || !d || !d.spell) return; const s = d.spell;
      if (d.phase === 'hit' || d.phase === 'wall') impact(d.x ?? s.x, d.y ?? s.y, d.z ?? s.z, { x: s.dx, z: s.dz });
      if (d.phase === 'release' || d.phase === 'fly') { scarList.push({ id: s.id, x0: s.x, z0: s.z, y: s.y - s.T.lift, x1: s.x, z1: s.z, age: 0, live: true, seed: rnd() * 9 }); if (scarList.length > SCARS) scarList.shift(); }
    },
    update(dt, camera, spells, quality, ground) {
      time += dt; uTime.value = time; low = quality === 0;
      ink.n = body.n = ghosts.n = scars.n = sparks.n = hits.n = 0;
      const seen = new Set();
      for (const s of spells) {
        if (s.type !== 'vgCrescent' || s.phase === 'wait') continue; seen.add(s.id);
        let h = hist.get(s.id); if (!h) { h = { pts: [], t: 0 }; hist.set(s.id, h); }
        const k = s.phase === 'fly' ? Math.min(1, s.t / .06) : s.phase === 'fade' ? 1 - s.t / s.T.fade : s.phase === 'burst' ? Math.max(0, 1 - s.t / .12) : 1;
        const diss = s.phase === 'fade' ? s.t / s.T.fade : s.phase === 'burst' ? Math.min(1, s.t / .12) : 0;
        if (s.phase === 'fly') { h.t += dt; if (h.t > .028) { h.t = 0; h.pts.unshift({ x: s.x, y: s.y, z: s.z }); if (h.pts.length > GHOSTS * 2) h.pts.pop(); } }
        bladeQuat(s, Q); P.set(s.x, s.y, s.z); const grow = .85 + .15 * Math.min(1, s.t / .15);
        if (k > 0) { put(ink, P, Q, S.set(1.06 * grow, 1, 1.06 * grow), [k, s.seed, 0, diss]); put(body, P, Q, S.set(grow, 1, grow), [k, s.seed, 0, diss]); }
        const ng = low ? 1 : GHOSTS;
        for (let g = 0; g < ng && g * 2 + 1 < h.pts.length; g++) { const q = h.pts[g * 2 + 1]; P.set(q.x, q.y, q.z); const kk = k * (1 - (g + 1) / (ng + 1)) * .8; put(ghosts, P, Q, S.set(grow * (1 - .07 * (g + 1)), 1, grow * (1 - .07 * (g + 1))), [kk, s.seed + g, 1, diss]); }
        // risco no chão segue a lâmina
        const sc = scarList.find(x => x.id === s.id); if (sc && s.phase === 'fly') { sc.x1 = s.x; sc.z1 = s.z; }
        // faíscas das pontas
        if (s.phase === 'fly' && rnd() < (low ? .3 : .75)) { const side = rnd() < .5 ? 1 : -1, px = -s.dz, pz = s.dx, c = Math.cos(s.tilt), sn = Math.sin(s.tilt);
          emitSpark(s.x + px * side * 1.25 * c - s.dx * .5, s.y + side * 1.25 * sn, s.z + pz * side * 1.25 * c - s.dz * .5, -s.dx * 4 + px * side * 2, 1.5 + rnd() * 2, -s.dz * 4 + pz * side * 2); }
      }
      for (const id of hist.keys()) if (!seen.has(id)) hist.delete(id);
      for (const sc of scarList) { if (!seen.has(sc.id)) sc.live = false; if (!sc.live) sc.age += dt / .9; }
      for (let i = scarList.length - 1; i >= 0; i--) { const sc = scarList[i]; if (sc.age >= 1) { scarList.splice(i, 1); continue; }
        const dx = sc.x1 - sc.x0, dz = sc.z1 - sc.z0, L = Math.hypot(dx, dz); if (L < .3) continue; const gy = ground ? ground((sc.x0 + sc.x1) / 2, (sc.z0 + sc.z1) / 2) : sc.y;
        P.set((sc.x0 + sc.x1) / 2, gy + .05, (sc.z0 + sc.z1) / 2); Q.setFromAxisAngle(up, Math.atan2(dx, dz) + Math.PI / 2); put(scars, P, Q, S.set(L, 1, .5), [sc.age, sc.seed, L, 0]); }
      // faíscas: vida curta, gravidade, alongadas na velocidade (vira para a câmera pelo eixo da velocidade)
      for (const p of sparkList) { if (p.life <= 0) continue; p.age += dt; if (p.age >= p.life) { p.life = 0; continue; } p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const sp = Math.hypot(p.vx, p.vy, p.vz) || 1; fwd.set(p.vx / sp, p.vy / sp, p.vz / sp); Q.setFromUnitVectors(AX, fwd);
        P.set(p.x, p.y, p.z); const kk = 1 - p.age / p.life; put(sparks, P, Q, S.set(.12 + sp * .03, .045, 1), [kk, 0, 0, 0]); }
      // impactos: 2 cortes em X (de frente para a câmera) + anel rasteiro
      for (let i = hitList.length - 1; i >= 0; i--) { const h = hitList[i]; h.age += dt; const k = h.age / h.life; if (k >= 1) { hitList.splice(i, 1); continue; }
        P.set(h.x, h.y, h.z); if (camera) { Q2.copy(camera.quaternion); } else Q2.identity();
        for (const r of [.78, -.78]) { Q.copy(Q2).multiply(QR.setFromAxisAngle(AZ, r)); put(hits, P, Q, S.set(3.2, 3.2, 1), [k, h.seed, 0, 0]); }
        const gy = ground ? ground(h.x, h.z) : h.y - 1; P.set(h.x, gy + .07, h.z); E.set(-Math.PI / 2, 0, 0); Q.setFromEuler(E); put(hits, P, Q, S.set(4.4, 4.4, 1), [k, h.seed, 1, 0]); }
      for (const I of [ink, body, ghosts, scars, sparks, hits]) { I.o.count = I.n; I.o.instanceMatrix.needsUpdate = true; I.attr.needsUpdate = true; }
    },
    stats() { return { blades: body.n, ghosts: ghosts.n, scars: scars.n, sparks: sparks.n, hits: hits.n, draws: [ink, body, ghosts, scars, sparks, hits].filter(I => I.n > 0).length }; },
    clear() { hist.clear(); scarList.length = 0; hitList.length = 0; for (const p of sparkList) p.life = 0; for (const I of [ink, body, ghosts, scars, sparks, hits]) { I.n = 0; I.o.count = 0; } },
    dispose() { this.clear(); root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(root); geo.dispose(); }
  };
}
