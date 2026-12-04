import { softParticles, groundDecals, groundNormal, ribbons, smooth, easeOut, hash } from './celestial-fxkit3d.js';
/**
 * Mod 389 — VFX do DEMÔNIO 4 (enemy4-squad3d.js). Só desenha o estado da lógica; nada aqui decide dano.
 * Identidade: carne-carmim + magenta abissal + casca negra recortada (nada de esfera de fumaça genérica). O mini-chefe
 * tem a única técnica dourada. Todo efeito NASCE no ponto real do corpo (ponta da cauda, boca da barriga, boca da
 * cabeça), lido do esqueleto a cada quadro pelo demonio4-runtime3d.js (pts).
 *  • Cauda: brasa na ponta enquanto mira; faixa de chão com chevrons no travamento; rastro da ponta no golpe, anéis
 *    angulares de ar deslocado e faíscas; leque: anel de chão + arco do rastro.
 *  • Fauce do Ventre: luz interna pulsando, filetes sugados para a boca, faixa de mira; descarga = núcleo branco-magenta
 *    + casca negra em lâminas + espirais; impacto: clarão, cúpula que erode, estilhaços e marca no chão.
 *  • Mordida Colossal: mandíbulas espectrais (presas de osso com veio carmim) que crescem da boca até o ponto travado,
 *    abrem acima do herói, travam tremendo e fecham; erro = mordida no chão (estilhaços e marca).
 *  • Coroa de Anéis (mini-chefe): cinco anéis dourados com aro, faixa de runas e dentes, montados em coluna, girando em
 *    sentidos alternados e se fechando; energia desce pelo eixo; explosão = pilar dourado-carmim, cúpula e estilhaços.
 * Buffers fixos e instanciados (~15 chamadas); qualidade baixa só reduz contagens.
 */
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.5+n2(p*2.03+1.7)*.3+n2(p*4.1+3.1)*.2;}`;
const TONE = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>`;
const IV = `attribute vec4 aFx; varying vec2 vUv; varying vec4 vFx; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ vUv=uv; vFx=aFx; vP=position; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// marca circular: kind 0 carmim, 1 magenta, 2 carmim-escuro (mordida), 3 dourado (anéis). vFx: kind, progresso, alfa, semente
const MARK = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 p=vUv*2.-1.; float r=length(p), a=atan(p.y,p.x), k=vFx.y; if(r>.97) discard; float E=.87;
 vec3 col=vFx.x<.5?vec3(1.,.08,.12):vFx.x<1.5?vec3(1.,.15,.7):vFx.x<2.5?vec3(.9,.02,.06):vec3(1.,.72,.18);
 float ring=1.-smoothstep(.012,.03,abs(r-E)), fill=step(r,E*k)*(.16+.12*step(.5,fract(r*9.-time*3.))), rune=step(.6,h(vec2(floor((a+3.1416)*4.)+vFx.w,0.)))*step(abs(r-.72),.05)*step(.5,fract((a+3.1416)*12.732));
 vec3 c=mix(col,vec3(1.,.95,.9),k*k*.6); float A=(ring+fill+rune*.8+step(r,E)*.07)*vFx.z; if(A<.01) discard; gl_FragColor=vec4(c,clamp(A,0.,1.)); }`;
// faixa no chão (cauda/descarga): chevrons correndo para a ponta; vFx: progresso, alfa, kind (0 carmim, 1 magenta), largura relativa
const LANE = `uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ float x=abs(vUv.x*2.-1.), y=vUv.y; if(y>vFx.x) discard; float edge=1.-smoothstep(.02,.07,abs(x-.88)); float chev=step(.6,fract((y*7.-x*.9)-time*2.6))*step(x,.75)*.45;
 vec3 col=vFx.z<.5?vec3(1.,.07,.1):vec3(1.,.16,.72); float tip=smoothstep(vFx.x-.06,vFx.x,y); float A=(edge+chev+.08+tip*.4)*vFx.y; if(A<.01) discard; gl_FragColor=vec4(mix(col,vec3(1.,.9,.9),tip*.5),clamp(A,0.,1.)); }`;
const CORE = `varying vec2 vUv; varying vec4 vFx; varying vec3 vN; varying vec3 vV; void main(){ float f=abs(dot(normalize(vN),normalize(vV))); float a=pow(f,1.3)*vFx.x;
 vec3 c=vFx.y<.5?mix(vec3(1.,.1,.45),vec3(1.,.97,.95),pow(f,3.5)):mix(vec3(1.,.55,.08),vec3(1.,.98,.85),pow(f,3.)); gl_FragColor=vec4(c*a,a); }`;
// casca negra recortada em lâminas; vFx.y = progresso de erosão, vFx.z = 0 magenta / 1 dourado
const SHELL = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx; varying vec3 vN; varying vec3 vV;
void main(){ float s=n2(vec2(vUv.x*16.+vFx.w,vUv.y*6.-time*7.)); if(s<.4+vFx.y*.55) discard;
 float e=smoothstep(.4+vFx.y*.55,.47+vFx.y*.55,s)*(1.-smoothstep(.5+vFx.y*.5,.6+vFx.y*.5,s)); float f=1.-abs(dot(normalize(vN),normalize(vV)));
 vec3 hot=vFx.z<.5?vec3(1.,.06,.5):vec3(1.,.62,.1); vec3 c=mix(vec3(.006,0.,.004),hot,e*1.2+smoothstep(.6,1.,f)*.35); gl_FragColor=vec4(c,1.);${TONE}
}`;
const DOME = `${NOISE} uniform float time; varying vec4 vFx; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ float lat=clamp(vP.y,0.,1.), ang=atan(vP.z,vP.x); float er=fbm(vec2(ang*3.+vFx.w,lat*5.-time*.4)); if(er<vFx.y) discard;
 float f=1.-abs(dot(normalize(vN),normalize(vV))); float body=fbm(vec2(ang*2.4+time*.6+lat*1.8,lat*3.5-time+vFx.w));
 float ink=smoothstep(.8,.86,1.-abs(fbm(vec2(ang*3.2+lat*4.+vFx.w*2.,lat*1.4+time*.3)*vec2(1.2,5.4))*2.-1.));
 vec3 lo=vFx.z<.5?vec3(.5,.01,.1):vec3(.6,.25,.02), hi=vFx.z<.5?vec3(1.,.15,.45):vec3(1.,.78,.25);
 vec3 c=mix(lo,hi,smoothstep(.35,.62,body)); c=mix(c,vec3(1.,.94,.9),pow(1.-f,7.)*.9); c=mix(c,vec3(.016,0.,.01),ink); c+=hi*smoothstep(vFx.y+.07,vFx.y,er)*step(.01,vFx.y)*1.4;
 gl_FragColor=vec4(c,1.);${TONE}
}`;
// faixa de runas dos anéis (aditiva): glifos em células, varredura de brilho; vFx: alfa, carga, semente, -
const RUNES = `${NOISE} uniform float time; varying vec2 vUv; varying vec4 vFx;
void main(){ vec2 g=vec2(vUv.x*56.,vUv.y*2.); vec2 c=floor(g), f=fract(g)-.5; float s=h(c+vFx.z);
 float glyph=step(.5,h(c*1.7+floor(f*3.+1.5)+vFx.z))*step(max(abs(f.x),abs(f.y)),.36)*step(.35,s);
 float bar=step(abs(vUv.y-.5),.47)-step(abs(vUv.y-.5),.42); float sweep=smoothstep(.85,1.,fract(vUv.x*3.-time*.7+vFx.z));
 float A=(glyph*.85+bar*.6+sweep*.35)*vFx.x; if(A<.01) discard; vec3 col=mix(vec3(1.,.55,.08),vec3(1.,.95,.7),vFx.y*.6+sweep*.4); gl_FragColor=vec4(col*A,A); }`;

export function createEnemy4VFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'Demonio4VFX'; scene.add(root);
  const uTime = { value: 0 }, mats = [], geos = [];
  const fxAttr = (g, n) => { const a = new Float32Array(n * 4); g.setAttribute('aFx', new T.InstancedBufferAttribute(a, 4).setUsage(T.DynamicDrawUsage)); return a; };
  const mk = (geo, frag, n, o = {}) => { const fx = fxAttr(geo, n), mat = new T.ShaderMaterial({ vertexShader: IV, fragmentShader: frag, uniforms: { time: uTime }, transparent: !!o.t, depthWrite: !o.t, side: o.side ?? T.FrontSide,
    blending: o.add ? T.CustomBlending : T.NormalBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false, fog: false, polygonOffset: !!o.poly, polygonOffsetFactor: o.poly ? -2 : 0, polygonOffsetUnits: o.poly ? -2 : 0 });
    const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; if (o.order !== undefined) m.renderOrder = o.order; root.add(m); mats.push(mat); geos.push(geo); return { m, fx, n: 0, max: n }; };
  const markGeo = new T.PlaneGeometry(2, 2); markGeo.rotateX(-Math.PI / 2);
  const laneGeo = new T.PlaneGeometry(1, 1); laneGeo.translate(0, .5, 0); laneGeo.rotateX(-Math.PI / 2); // eixo do comprimento = -Z local → girado para a direção
  const cyl = (open = true, seg = 18) => { const g = new T.CylinderGeometry(1, 1, 1, seg, 1, open); g.translate(0, .5, 0); return g; };
  const marks = mk(markGeo, MARK, 24, { t: true, poly: true, order: 2 }), lanes = mk(laneGeo, LANE, 16, { t: true, poly: true, order: 2, side: T.DoubleSide });
  const cores = mk(cyl(), CORE, 24, { t: true, add: true, order: 6 }), shells = mk(cyl(), SHELL, 24, { side: T.DoubleSide });
  const domes = mk(new T.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), DOME, 12, { side: T.DoubleSide });
  const bands = mk(cyl(true, 48), RUNES, 12, { t: true, add: true, order: 5, side: T.DoubleSide });
  const shardGeo = new T.OctahedronGeometry(1, 0); shardGeo.scale(.42, 1.35, .42); geos.push(shardGeo);
  const blackMat = new T.MeshStandardMaterial({ color: 0x080104, roughness: .35, metalness: .35, emissive: 0x3a0412, emissiveIntensity: .8, flatShading: true }); mats.push(blackMat);
  const shards = new T.InstancedMesh(shardGeo, blackMat, 360); shards.frustumCulled = false; shards.count = 0; root.add(shards);
  // presa de osso: cone curvo (vértices empurrados para trás conforme a altura) com gradiente marfim → carmim na ponta
  const fangGeo = new T.ConeGeometry(.17, 1, 7, 6); fangGeo.translate(0, .5, 0); { const p = fangGeo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) - y * y * .28); const k = Math.pow(y, 2.2); c[i * 3] = .92 - .3 * k; c[i * 3 + 1] = .86 - .78 * k; c[i * 3 + 2] = .74 - .7 * k; } fangGeo.setAttribute('color', new T.BufferAttribute(c, 3)); fangGeo.computeVertexNormals(); } geos.push(fangGeo);
  const fangMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .05, emissive: 0x4a0410, emissiveIntensity: .55, flatShading: true, transparent: true, opacity: 1 }); mats.push(fangMat);
  const fangs = new T.InstancedMesh(fangGeo, fangMat, 72); fangs.frustumCulled = false; fangs.count = 0; root.add(fangs);
  // anéis dourados: aro (toro), dentes (prismas) e faixa de runas
  const torusGeo = new T.TorusGeometry(1, .035, 6, 64); torusGeo.rotateX(Math.PI / 2); geos.push(torusGeo);
  const goldMat = new T.MeshStandardMaterial({ color: 0xc89236, roughness: .28, metalness: .85, emissive: 0x9a5a08, emissiveIntensity: 1.1, flatShading: true }); mats.push(goldMat);
  const rims = new T.InstancedMesh(torusGeo, goldMat, 12); rims.frustumCulled = false; rims.count = 0; root.add(rims);
  const toothGeo = new T.ConeGeometry(.07, .34, 4); toothGeo.rotateZ(Math.PI / 2); geos.push(toothGeo); // aponta para -X (para dentro do anel)
  const teeth = new T.InstancedMesh(toothGeo, goldMat, 200); teeth.frustumCulled = false; teeth.count = 0; root.add(teeth);
  const glow = softParticles(T, 900), rib = ribbons(T, 700, { flow: 14 }), decals = groundDecals(T, 32); root.add(glow.mesh, rib.mesh, decals.mesh);
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), E = new T.Euler(), up = new T.Vector3(0, 1, 0), D = new T.Vector3(), nrm = [0, 1, 0];
  let time = 0, low = false, sn = 0, fn = 0, rn = 0, tn = 0;
  const RED = [1, .07, .12], MAG = [1, .16, .62], WHT = [1, .95, .92], GLD = [1, .72, .2], c4 = (c, a) => [c[0], c[1], c[2], a];
  const put = (B, x, y, z, sx, sy, sz, a, b, c, d, q) => { if (B.n >= B.max) return; P.set(x, y, z); S.set(sx, sy, sz); M.compose(P, q || Q.identity(), S); B.m.setMatrixAt(B.n, M); B.fx.set([a, b, c, d], B.n * 4); B.n++; };
  const mark = (x, z, r, kind, k, a, seed) => { groundNormal(ground, x, z, nrm); D.set(nrm[0], nrm[1], nrm[2]); Q.setFromUnitVectors(up, D); put(marks, x, ground(x, z) + .04, z, r * 1.15, 1, r * 1.15, kind, k, a, seed, Q); };
  const lane = (x, z, dx, dz, L, w, k, a, kind) => { E.set(0, Math.atan2(-dx, -dz), 0); Q.setFromEuler(E); put(lanes, x, ground(x, z) + .05, z, w * 2, 1, L, k, a, kind, 0, Q); };
  function shard(x, y, z, s, rx, ry, rz, sy) { if (sn >= 360 || s <= .005) return; P.set(x, y, z); Q.setFromEuler(E.set(rx, ry, rz)); S.set(s, sy || s, s); M.compose(P, Q, S); shards.setMatrixAt(sn++, M); }
  const _a = new T.Vector3(), _b = new T.Vector3(), _q = new T.Quaternion();
  function windRings(x, y, z, dx, dy, dz, r, a, col = RED) { // anéis ANGULARES de ar deslocado (pentágonos girando)
    if (low) return; D.set(dx, dy, dz).normalize(); _a.set(Math.abs(D.y) > .9 ? 1 : 0, Math.abs(D.y) > .9 ? 0 : 1, 0).cross(D).normalize(); _b.crossVectors(D, _a);
    for (let k = 0; k < 2; k++) { const rr = r * (1 + k * .5), off = (k - .5) * .5, sp = time * (9 - k * 3); for (let i = 0; i < 5; i++) { const a0 = i / 5 * 6.283 + sp, a1 = (i + .8) / 5 * 6.283 + sp, p0 = [Math.cos(a0) * rr, Math.sin(a0) * rr], p1 = [Math.cos(a1) * rr, Math.sin(a1) * rr];
      rib.seg(x + D.x * off + _a.x * p0[0] + _b.x * p0[1], y + D.y * off + _a.y * p0[0] + _b.y * p0[1], z + D.z * off + _a.z * p0[0] + _b.z * p0[1], x + D.x * off + _a.x * p1[0] + _b.x * p1[1], y + D.y * off + _a.y * p1[0] + _b.y * p1[1], z + D.z * off + _a.z * p1[0] + _b.z * p1[1], .03, .01, c4(k ? WHT : col, .8 * a), c4(col, .15 * a)); } }
  }
  /** ponto do corpo (ponta da cauda, boca da barriga, boca da cabeça) lido do esqueleto; sem corpo, aproximação pela altura */
  const PT = { x: 0, y: 0, z: 0 };
  function bodyPt(pts, a, key, fy, ff) { const p = pts && pts.get(a.id), q = p && p[key]; if (q) return q; PT.x = a.x + Math.sin(a.yaw) * ff; PT.y = a.y + a.T.height * fy; PT.z = a.z + Math.cos(a.yaw) * ff; return PT; }
  const hist = new Map(); // rastro da ponta da cauda por magia
  function trail(id, p, keep) { let h = hist.get(id); if (!h) hist.set(id, h = []); h.push([p.x, p.y, p.z, time]); while (h.length && (h.length > 18 || time - h[0][3] > keep)) h.shift(); return h; }

  /* ---------- Cauda ---------- */
  function drawTail(s, a, pts) {
    const T0 = s.T, tip = bodyPt(pts, a, 'tip', 1.2, -.3), fade = s.phase === 'fade' ? 1 - smooth(s.t / .4) : 1;
    const charge = Math.min(1, s.t / T0.lock);
    if (s.phase === 'wind' || s.phase === 'lock') { glow.add(tip.x, tip.y, tip.z, .25 + .3 * charge, .25 + .3 * charge, ...RED, .5 + .5 * charge, 0); glow.add(tip.x, tip.y, tip.z, .12, .12, ...WHT, .8 * charge, 2, time * 3);
      if (!low) for (let i = 0; i < 3; i++) { const u = (time * 2.4 + i / 3) % 1, an = i * 2.1 + time * 4; glow.add(tip.x + Math.cos(an) * .4 * (1 - u), tip.y + Math.sin(an * 1.3) * .3 * (1 - u), tip.z + Math.sin(an) * .4 * (1 - u), .03, .22, ...MAG, u * .8, 3, an); } }
    if (s.phase === 'lock' || (s.phase === 'wind' && s.t > T0.lock - .25)) { const k = s.phase === 'lock' ? 1 : (s.t - (T0.lock - .25)) / .25; lane(s.x0 + s.dx * .4, s.z0 + s.dz * .4, s.dx, s.dz, (s.len || T0.reach) - .4, T0.w, k, .85, 0); }
    if (s.phase === 'strike' || s.phase === 'recover' || s.phase === 'fade') {
      const h = trail('t' + s.id, tip, .22); for (let i = 1; i < h.length; i++) { const p0 = h[i - 1], p1 = h[i], u = i / h.length; rib.seg(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], .02 + .1 * (u - 1 / h.length), .02 + .1 * u, c4(RED, .5 * u * fade), c4(WHT, .9 * u * fade)); }
      if (s.phase === 'strike') { windRings(tip.x, tip.y, tip.z, s.dx, 0, s.dz, .45, 1); for (let i = 0; i < (low ? 2 : 5); i++) { const r = hash(i + time * 31); glow.add(tip.x + (r - .5) * .5, tip.y + (hash(i * 3 + time) - .5) * .4, tip.z + (hash(i * 7 - time) - .5) * .5, .03, .28, ...WHT, .9, 3, r * 6); } }
    } else hist.delete('t' + s.id);
  }
  function drawSweep(s, a, pts) {
    const T0 = s.T, tip = bodyPt(pts, a, 'tip', .7, -1.4);
    if (s.phase === 'wind') mark(s.cx, s.cz, T0.R, 0, Math.min(1, s.t / T0.spin[0]), Math.min(1, s.t * 6), 3);
    if (s.phase === 'spin' || s.phase === 'recover') { const fade = s.phase === 'recover' ? 1 - smooth(s.t / .45) : 1, h = trail('s' + s.id, tip, .3);
      for (let i = 1; i < h.length; i++) { const p0 = h[i - 1], p1 = h[i], u = i / h.length; rib.seg(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], .04 + .16 * u, .04 + .16 * u, c4(RED, .55 * u * fade), c4(WHT, .85 * u * fade)); }
      if (s.phase === 'spin') { const gy = ground(tip.x, tip.z); glow.add(tip.x, gy + .15, tip.z, .5, .2, .4, .1, .08, .45, 1, time); if (!low && hash(time * 13) > .5) shard(tip.x, gy + .1, tip.z, .06, time * 5, time * 3, 0, .18); }
    } else hist.delete('s' + s.id);
  }
  /* ---------- Fauce do Ventre ---------- */
  function drawBelly(s, a, pts) {
    const T0 = s.T, m = bodyPt(pts, a, 'belly', .58, .35), open = s.phase === 'wind' ? smooth(s.t / .5) : s.phase === 'fade' ? 1 - smooth(s.t / .7) : 1, charge = Math.min(1, s.t / T0.fire), boss = s.kind === 'e4boss';
    const pulse = .75 + .25 * Math.sin(time * (10 + charge * 18));
    if (open > .02) { glow.add(m.x, m.y, m.z, .32 * open * (.6 + charge), .26 * open * (.6 + charge), ...RED, .9 * open * pulse, 0); glow.add(m.x, m.y, m.z, .13 * open, .1 * open, ...WHT, open * charge * pulse, 0); }
    if (s.phase === 'wind' && !low) for (let i = 0; i < 10; i++) { const u = (time * 1.6 + i / 10) % 1, an = i * 2.39996, r = 1.6 * (1 - u) + .1, yy = Math.sin(an * 3) * .7 * (1 - u); // filetes sugados para dentro
      glow.add(m.x + Math.cos(an) * r, m.y + yy, m.z + Math.sin(an) * r, .025, .3 * (1 - u * .5), ...(i % 3 ? MAG : RED), u * charge * .9, 3, Math.atan2(-Math.sin(an), -Math.cos(an)) + 1.57); }
    if (s.phase === 'wind' && s.t > T0.track[0]) lane(s.x0, s.z0, s.dx, s.dz, T0.len * .35, T0.w * .5, .4, .25 * charge, 1);
    if (s.phase === 'lock') lane(s.x0, s.z0, s.dx, s.dz, s.len, T0.w, 1, .55 + .4 * Math.sin(time * 40), 1);
    if (s.phase === 'fire' || (s.phase === 'fade' && s.t < .25)) { const f = s.phase === 'fade' ? 1 - s.t / .25 : 1, L = Math.max(.2, s.front), w = T0.w * (boss ? 1.1 : 1);
      D.set(s.dx, 0, s.dz); _q.setFromUnitVectors(up, D); put(cores, m.x, m.y, m.z, w * .62 * f, L, w * .62 * f, 1.5 * f, 0, 0, 0, _q); put(cores, m.x, m.y, m.z, w * .3 * f, L, w * .3 * f, 1.6 * f, 0, 0, 0, _q); put(shells, m.x, m.y, m.z, w * (.9 + .1 * Math.sin(time * 50)), L, w * (.9 + .1 * Math.sin(time * 50)), 0, .32 + .68 * (1 - f), 0, s.id, _q);
      glow.add(m.x, m.y, m.z, .7 * f, .7 * f, ...WHT, f, 2, time * 2); glow.add(m.x, m.y, m.z, 1.1 * f, .8 * f, ...RED, .8 * f, 0);
      for (let k = 0; k < 2; k++) for (let i = 0; i < (low ? 6 : 14); i++) { const u0 = i / 14, u1 = (i + 1) / 14, a0 = u0 * 26 + time * 18 + k * 3.14, a1 = u1 * 26 + time * 18 + k * 3.14; _a.set(s.dz, 0, -s.dx);
        rib.seg(m.x + s.dx * L * u0 + _a.x * Math.cos(a0) * w * 1.25, m.y + Math.sin(a0) * w * 1.25, m.z + s.dz * L * u0 + _a.z * Math.cos(a0) * w * 1.25, m.x + s.dx * L * u1 + _a.x * Math.cos(a1) * w * 1.25, m.y + Math.sin(a1) * w * 1.25, m.z + s.dz * L * u1 + _a.z * Math.cos(a1) * w * 1.25, .03, .03, c4(k ? MAG : RED, .7 * f), c4(k ? MAG : RED, .7 * f)); }
      const ex = m.x + s.dx * L, ez = m.z + s.dz * L; glow.add(ex, m.y, ez, .6 * f, .6 * f, ...WHT, f, 2, time * 4); windRings(ex, m.y, ez, s.dx, 0, s.dz, w * 1.5, f, MAG); }
    if (s.boomed) { const k = Math.min(1, (s.bk || 0) / .9), R2 = T0.blastR * (k < .18 ? easeOut(k / .18) : 1), er = smooth((k - .4) / .6), gy = s.by;
      if (k > 0 && k < 1) { put(domes, s.bx, gy - .05, s.bz, R2, R2 * .8, R2, 0, er, 0, s.id); groundNormal(ground, s.bx, s.bz, nrm);
        decals.add(s.bx, gy, s.bz, R2 * 1.5, 1, .1, .3, (1 - k) * .9, 0, k, s.id, nrm); decals.add(s.bx, gy, s.bz, R2 * .9, .55, .02, .1, (1 - k) * .8, 1, 1, s.id + 3, nrm);
        if (k < .15) glow.add(s.bx, gy + .5, s.bz, R2 * 2.3, R2 * 2.3, ...WHT, 1 - k * 6, 2, time);
        for (let i = 0; i < (low ? 5 : 12); i++) { const an = i * 2.39996 + s.id, u = easeOut(Math.min(1, k * 1.5)); shard(s.bx + Math.cos(an) * u * R2 * 1.4, gy + Math.sin(Math.min(1, k * 1.5) * 3.14) * (.6 + hash(i) * .8), s.bz + Math.sin(an) * u * R2 * 1.4, .12 * (1 - k), an, k * 8, i); }
        if (!low) for (let i = 0; i < 8; i++) { const an = i * .785 + s.id, u = easeOut(k); glow.add(s.bx + Math.cos(an) * u * R2 * 1.6, gy + .3 + u * .6, s.bz + Math.sin(an) * u * R2 * 1.6, .05, .45, ...MAG, (1 - k), 3, -an + 1.57); } } }
    for (const b of s.side) { const x = b.x + b.dx * b.d, z = b.z + b.dz * b.d; if (!b.done) { glow.add(x, m.y, z, .4, .4, ...RED, .9, 0); glow.add(x, m.y, z, .18, .18, ...WHT, 1, 2, time * 5); rib.seg(x - b.dx * 1.4, m.y, z - b.dz * 1.4, x, m.y, z, .01, .2, c4(RED, 0), c4(MAG, .8)); } }
  }
  /* ---------- Mordida Colossal ---------- */
  function drawBite(s, a, pts) {
    const T0 = s.T, mo = bodyPt(pts, a, 'mouth', .86, .45), R = T0.R, gy = s.py, boss = s.kind === 'e4boss';
    const grow = s.phase === 'wind' ? smooth(s.t / T0.lock) : 1, snap = s.phase === 'snap' ? easeOut(Math.min(1, s.st / .07)) : s.phase === 'fade' ? 1 : 0, gone = s.phase === 'snap' ? smooth((s.st - .35) / .55) : s.phase === 'fade' ? 1 : 0;
    if (s.phase === 'lock' || (s.phase === 'wind' && s.t > T0.lock - .3)) mark(s.px, s.pz, R, 2, s.phase === 'lock' ? .6 + .4 * (s.t - T0.lock) / (T0.snap - T0.lock) : .3, .9, 7);
    if (gone >= 1) return;
    const dx = s.px - mo.x, dz = s.pz - mo.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, rx = uz, rz = -ux, trem = s.phase === 'lock' ? Math.sin(time * 70) * .04 : 0;
    const H = (boss ? 3.1 : 2.6) * grow, open = H * (1 - snap), sc = (boss ? 1.25 : 1) * (.25 + .75 * grow) * (1 - gone * .6), n = low ? 7 : 11;
    // mandíbulas em U ao redor do ponto travado, abertas para o demônio
    for (let jaw = 0; jaw < 2; jaw++) { const y = jaw ? gy + .05 : gy + .25 + open + trem;
      for (let i = 0; i < n && fn < 72; i++) { const u = i / (n - 1), ang = (u - .5) * Math.PI * 1.25, cx = s.px + (ux * Math.cos(ang) + rx * Math.sin(ang)) * R * .95 - ux * R * .15, cz = s.pz + (uz * Math.cos(ang) + rz * Math.sin(ang)) * R * .95 - uz * R * .15;
        const big = (1 - Math.abs(u - .5) * 1.1) * (i % 2 ? .78 : 1.08), L = (1.05 + .45 * big) * sc; P.set(cx, y, cz); // presas apontam para o centro e para a outra mandíbula
        D.set(s.px - cx, 0, s.pz - cz).normalize(); _a.set(0, jaw ? 1 : -1, 0).addScaledVector(D, .38).normalize(); Q.setFromUnitVectors(up, _a); S.set(sc * (.8 + .4 * big), L, sc * (.8 + .4 * big)); M.compose(P, Q, S); fangs.setMatrixAt(fn++, M); }
      // gengiva/osso espectral: arco de fita ligando as presas e a boca do demônio
      let px = 0, pyy = 0, pz = 0; for (let i = 0; i <= 12; i++) { const u = i / 12, ang = (u - .5) * Math.PI * 1.25, cx = s.px + (ux * Math.cos(ang) + rx * Math.sin(ang)) * R * .95 - ux * R * .15, cz = s.pz + (uz * Math.cos(ang) + rz * Math.sin(ang)) * R * .95 - uz * R * .15;
        if (i) rib.seg(px, pyy, pz, cx, y, cz, .12 * sc, .12 * sc, c4(RED, .5 * grow * (1 - gone)), c4(RED, .5 * grow * (1 - gone))); px = cx; pyy = y; pz = cz; }
      const sideL = [-1, 1]; for (const sd of sideL) { const ang = sd * Math.PI * .625, ex = s.px + (ux * Math.cos(ang) + rx * Math.sin(ang)) * R * .95 - ux * R * .15, ez = s.pz + (uz * Math.cos(ang) + rz * Math.sin(ang)) * R * .95 - uz * R * .15;
        const k = grow; rib.seg(mo.x, mo.y, mo.z, mo.x + (ex - mo.x) * k, mo.y + (y - mo.y) * k, mo.z + (ez - mo.z) * k, .05, .16 * sc, c4(MAG, .25 * (1 - gone)), c4(RED, .55 * (1 - gone))); } }
    if (s.phase === 'wind' && !low) for (let i = 0; i < 4; i++) { const u = (time * 2 + i / 4) % 1; glow.add(mo.x + (s.px - mo.x) * u, mo.y + (gy + 1.2 - mo.y) * u, mo.z + (s.pz - mo.z) * u, .05, .35, ...RED, (1 - u) * grow, 3, Math.atan2(ux, uz)); }
    if (s.phase === 'snap' && s.st < .6) { const k = s.st / .6; if (k < .25) glow.add(s.px, gy + .9, s.pz, R * 2.4 * (1 - k), R * 1.6 * (1 - k), ...WHT, 1 - k * 4, 2, time);
      groundNormal(ground, s.px, s.pz, nrm); decals.add(s.px, gy, s.pz, R * (s.miss ? 2 : 1.4), s.miss ? .5 : 1, .03, .08, (1 - k) * .9, 0, k, s.id, nrm);
      if (s.miss) for (let i = 0; i < (low ? 5 : 11); i++) { const an = i * 2.39996 + s.id, u = easeOut(k); shard(s.px + Math.cos(an) * u * R * 1.3, gy + Math.sin(Math.min(1, k * 1.4) * 3.14) * .9, s.pz + Math.sin(an) * u * R * 1.3, .14 * (1 - k), an, k * 7, i); } }
  }
  /* ---------- Coroa de Anéis Dourados (mini-chefe) ---------- */
  function drawRings(s, a, pts) {
    const T0 = s.T, gy = s.cy, blast = s.phase === 'blast' ? s.bt : s.phase === 'fade' ? 1.1 + s.t : -1, dead = blast < 0 ? 0 : smooth(blast / .35);
    if (s.phase === 'wind') mark(s.cx, s.cz, s.R, 3, Math.min(1, s.t / T0.blast), Math.min(1, s.t * 4), 11);
    const pre = Math.max(0, (s.t - (T0.blast - .7)) / .7) * (s.phase === 'wind' ? 1 : 0);
    for (let i = 0; i < T0.n; i++) { const st = smooth((s.k * T0.n - i) * 1.2), h = gy + .45 + i / (T0.n - 1) * T0.H * (1 - pre * .25), r = s.R * (1 - .1 * Math.abs(i - 2) / 2) * (.6 + .4 * st) * (1 + dead * 1.4), al = st * (1 - dead);
      if (al <= .01) continue; const spin = (i % 2 ? 1 : -1) * time * (1.2 + i * .25 + pre * 4), tilt = Math.sin(time * 1.3 + i) * .05 * (1 - pre);
      E.set(tilt, spin, -tilt * .6); Q.setFromEuler(E); P.set(s.cx, h + (1 - st) * 2.5, s.cz); S.set(r, Math.max(1, r * .55), r); M.compose(P, Q, S); if (rn < 12) rims.setMatrixAt(rn++, M);
      put(bands, s.cx, h - .17 + (1 - st) * 2.5, s.cz, r * 1.01, .34, r * 1.01, al, pre, i * 7.3, 0, Q);
      const nt = low ? 8 : 16; for (let j = 0; j < nt && tn < 200; j++) { const an = j / nt * 6.283 + spin; P.set(s.cx + Math.cos(an) * r, h + (1 - st) * 2.5, s.cz - Math.sin(an) * r); _q.setFromEuler(E.set(0, an, 0)); S.setScalar(st * (1 + .4 * pre)); M.compose(P, _q, S); teeth.setMatrixAt(tn++, M); }
      if (!low && al > .5) for (let j = 0; j < 3; j++) { const an = time * 3 + j * 2.09 + i; glow.add(s.cx + Math.cos(an) * r, h, s.cz - Math.sin(an) * r, .08, .08, ...GLD, .9 * al, 2, an); } }
    if (s.phase === 'wind' && s.k > .3) { const n = low ? 8 : 20; for (let i = 0; i < n; i++) { const u = (time * .9 + i / n) % 1, an = i * 2.39996 + time * 2, r = s.R * (1 - u) * .9, y = gy + .4 + (1 - u) * T0.H * .9; glow.add(s.cx + Math.cos(an) * r, y, s.cz + Math.sin(an) * r, .04, .3, ...GLD, u * .9, 3, an + 1.57); }
      if (pre > 0) { put(cores, s.cx, gy, s.cz, .18 + .5 * pre, T0.H + 1, .18 + .5 * pre, pre * 1.2, 1, 0, 0); glow.add(s.cx, gy + .3, s.cz, 1.4 * pre, .5 * pre, ...GLD, pre, 0); } }
    if (blast >= 0 && blast < 1.6) { const k = blast / 1.6, R2 = s.R * (k < .15 ? easeOut(k / .15) : 1), f = 1 - smooth((k - .35) / .65);
      put(cores, s.cx, gy, s.cz, R2 * .45 * f, (T0.H + 3) * easeOut(Math.min(1, k * 5)), R2 * .45 * f, 1.4 * f, 1, 0, 0); put(shells, s.cx, gy, s.cz, R2 * .36, (T0.H + 2.5) * easeOut(Math.min(1, k * 5)), R2 * .36, 0, .35 + .65 * (1 - f), 1, 17);
      put(domes, s.cx, gy - .05, s.cz, R2, R2 * .7, R2, 0, smooth((k - .3) / .7), 1, 23); groundNormal(ground, s.cx, s.cz, nrm);
      for (let i = 0; i < 3; i++) { const u = Math.min(1, k * 1.8 + i * .12); decals.add(s.cx, gy, s.cz, s.R * (1 + u * 1.6), 1, .62, .15, (1 - u) * .85, 0, u, 31 + i, nrm); } decals.add(s.cx, gy, s.cz, s.R * 1.05, .5, .2, .02, f * .8, 1, 1, 37, nrm);
      if (k < .12) glow.add(s.cx, gy + 1.5, s.cz, s.R * 2.6, s.R * 2.6, ...WHT, 1 - k * 8, 2, time);
      for (let i = 0; i < (low ? 8 : 18); i++) { const an = i * 2.39996, u = easeOut(Math.min(1, k * 1.4)); shard(s.cx + Math.cos(an) * u * s.R * 1.5, gy + .4 + hash(i) * T0.H * .7 * (1 - k), s.cz + Math.sin(an) * u * s.R * 1.5, .16 * f, an, k * 9, i, .3 * f); } }
  }
  const DRAW = { d4tail: drawTail, d4sweep: drawSweep, d4belly: drawBelly, d4bite: drawBite, d4rings: drawRings };
  return {
    root,
    update(dt, camera, spells, actors = [], quality = 1, pts = null) {
      time += dt; uTime.value = time; low = quality === 0; sn = fn = rn = tn = 0; for (const B of [marks, lanes, cores, shells, domes, bands]) B.n = 0;
      glow.begin(); rib.begin(camera, time); decals.begin();
      const byId = new Map(); for (const a of actors) byId.set(a.id, a);
      for (const s of spells) { const f = DRAW[s.type], a = byId.get(s.owner); if (f && a) f(s, a, pts); }
      for (const k of hist.keys()) if (!spells.some(s => k.slice(1) === String(s.id))) hist.delete(k);
      for (const B of [marks, lanes, cores, shells, domes, bands]) { B.m.count = B.n; B.m.instanceMatrix.needsUpdate = true; B.m.geometry.attributes.aFx.needsUpdate = true; }
      for (const [m, n] of [[shards, sn], [fangs, fn], [rims, rn], [teeth, tn]]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
      glow.end(); rib.end(); decals.end(time);
      return { marks: marks.n, lanes: lanes.n, beams: cores.n, fangs: fn, rings: rn, shards: sn };
    },
    clear() { for (const B of [marks, lanes, cores, shells, domes, bands]) B.m.count = 0; shards.count = fangs.count = rims.count = teeth.count = 0; hist.clear(); },
    dispose() { scene.remove(root); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); for (const B of [marks, lanes, cores, shells, domes, bands]) B.m.dispose(); shards.dispose(); fangs.dispose(); rims.dispose(); teeth.dispose(); glow.dispose(); rib.dispose(); decals.dispose(); }
  };
}
