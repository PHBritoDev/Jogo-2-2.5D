/**
 * Mod 389 — ULTIMATE DO PROTAGONISTA: OLHO DO ABISMO (buraco negro). Substitui o visual "Colapso de Luz Eterna".
 * Referência do criador: imagem de um buraco negro em forma de olho — núcleo violeta-escuro, anel de fótons lavanda,
 * disco de acreção elíptico (o "olho") com nebulosa violeta/azul e FILAMENTOS dourado-brancos como pálpebras flamejantes,
 * estrelas cintilando e névoa cósmica. Lido como fenômeno físico, não como olho literal.
 *
 * Mesma interface do efeito anterior ({root, update(s,camera,quality,hero), setWings, setWingLOD, ready, audit, clear}) e a
 * mesma linha do tempo/dano/controle (CelestialWhiteHole + CinematicLease): só a linguagem visual muda.
 *  • 0–3 s  subida; asas abertas com AURA celestial branca em camadas e penas caindo (cor das asas).
 *  • 3–10 s o buraco negro nasce ACIMA do herói (nunca cobre a silhueta), cresce, suga poeira/fragmentos em espiral, arcos.
 *  • 11 s   lançamento: viaja até o alvo; no toque ele COLAPSA (0,9 s) — disco, poeira e fragmentos puxados a um ponto —
 *           e então EXPANDE: cúpula preto→violeta com borda vermelha discreta, frente de choque no chão, raios, coluna,
 *           fragmentos e dissipação. Escala VISUAL colossal (anéis até ~140 m); o DANO continua no raio real do jogo.
 * Desempenho: 1 fita dinâmica (InstancedBuffer), 1 lote de partículas suaves, 1 InstancedMesh de fragmentos, 6 malhas.
 */
import { softParticles, ribbons, groundDecals, groundNormal, smooth, easeOut, hash } from './celestial-fxkit3d.js';
import { WHITE_HOLE } from './celestial-whitehole3d.js';
const TAU = Math.PI * 2;
export const BLACKHOLE = Object.freeze({ above: 6.2, collapse: .9, visualReach: 140, shellReach: 46, damageRadius: WHITE_HOLE.radius });

/* Disco de acreção do "olho": elipse (o mesh é achatado), nebulosa violeta/azul com cisalhamento diferencial e veios brancos. */
const DISK_V = 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const DISK_F = `varying vec2 v;uniform float time,k,crush;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(v),a=atan(v.y,v.x);
 float inner=smoothstep(.62,.80,r),outer=1.-smoothstep(1.35,2.9,r);
 float sw=a-time*(1.9/(.35+r))+2.6*log(r+.01);
 float neb=n2(vec2(sw*2.2,r*4.))*.55+n2(vec2(sw*5.,r*9.)+time*.2)*.45;
 float vein=pow(.5+.5*sin(sw*7.+r*18.+neb*4.),6.);
 float hot=exp(-6.*(r-.86)*(r-.86));
 vec3 c=mix(vec3(.10,.03,.30),vec3(.42,.20,.95),neb);c=mix(c,vec3(.25,.45,1.),smoothstep(.55,.9,neb)*.35);
 c+=vec3(.95,.88,1.)*vein*(.35+hot*.8)+vec3(1.,.86,.55)*hot*.9;
 float alpha=inner*outer*(.35+.65*neb)*(.55+.45*hot);
 gl_FragColor=vec4(c*k*(1.+crush*2.),alpha*k);}`;
/* Núcleo: esfera quase preta com borda violeta (fresnel) — o "vazio" tem volume, não é um buraco plano. */
const CORE_V = 'varying vec3 n,e;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const CORE_F = `varying vec3 n,e;uniform float time,k;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float f=1.-abs(dot(n,e));float rim=pow(f,3.2);vec2 sp=n.xy*14.+vec2(time*.15,0.);
 float st=step(.975,h(floor(sp)))*smoothstep(.4,0.,length(fract(sp)-.5));
 vec3 c=mix(vec3(.035,.01,.10),vec3(.22,.08,.52),smoothstep(.1,.9,f))+vec3(.75,.55,1.)*pow(f,9.)*1.6+vec3(.8,.75,1.)*st*(1.-f)*.7;
 gl_FragColor=vec4(c*k,1.);}`;
/* Névoa cósmica atrás do disco (billboard): nebulosa violeta/azul com estrelas — dá profundidade sem sprite chapado. */
const NEB_F = `varying vec2 v;uniform float time,k;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=v*vec2(1.,1.7);float r=length(p),a=atan(p.y,p.x);float fb=0.,amp=.5;vec2 q=vec2(a*1.6-time*.05,r*2.6);
 for(int i=0;i<4;i++){fb+=n2(q)*amp;q*=2.1;amp*=.5;}
 float m=exp(-r*r*1.4)*(.45+fb)*smoothstep(1.,.55,length(v));vec3 c=mix(vec3(.05,.02,.16),vec3(.38,.16,.70),fb)+vec3(.10,.20,.55)*smoothstep(.55,.85,fb);
 vec2 g=floor(v*38.);float st=step(.988,h(g))*smoothstep(.45,0.,length(fract(v*38.)-.5))*(.5+.5*sin(time*3.+h(g)*40.));
 float al=clamp(m*1.15,0.,.92)*k;gl_FragColor=vec4(c*1.6+vec3(.9,.88,1.)*st*1.5,al);}`;
/* Cúpula da expansão: preto profundo no centro, violeta, borda vermelha discreta, bandas que correm. */
const SHELL_F = `varying vec3 n,e;uniform float k,age;void main(){float f=1.-abs(dot(n,e));float rim=pow(f,2.4),band=.55+.45*sin(f*26.-age*10.);
 vec3 c=mix(vec3(.05,.0,.12),vec3(.55,.20,1.),pow(f,2.5));c=mix(c,vec3(.85,.10,.16),pow(f,7.)*.55);gl_FragColor=vec4(c,(.25+.75*rim)*band*k*.85);}`;

function ringGeo(T, radius, width, seg = 128) { const v = [], ix = []; for (let i = 0; i <= seg; i++) { const a = TAU * i / seg; for (const s of [-1, 1]) v.push(Math.cos(a) * (radius + width * s), Math.sin(a) * (radius + width * s), 0); if (i) { const j = i * 2; ix.push(j - 2, j - 1, j, j, j - 1, j + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); return g; }

export function createBlackHoleVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'OlhoDoAbismo'; root.visible = false; scene.add(root);
  const portal = new T.Group(), wings = new T.Group(); root.add(portal, wings);
  const add = (m, parent = portal) => { m.frustumCulled = false; parent.add(m); return m; };
  const U = { time: { value: 0 }, k: { value: 1 }, crush: { value: 0 } };
  const nebula = add(new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 v;void main(){v=position.xy/4.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NEB_F, transparent: true, depthWrite: false, blending: T.NormalBlending, toneMapped: false, fog: false })));
  nebula.renderOrder = 2;
  const disk = add(new T.Mesh(new T.RingGeometry(.62, 2.9, 160, 8), new T.ShaderMaterial({ uniforms: U, vertexShader: DISK_V, fragmentShader: DISK_F, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, fog: false })));
  disk.renderOrder = 4;
  const core = add(new T.Mesh(new T.SphereGeometry(.62, 40, 24), new T.ShaderMaterial({ uniforms: U, vertexShader: CORE_V, fragmentShader: CORE_F, toneMapped: false, fog: false })));
  core.renderOrder = 5;
  const lineMat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, fog: false });
  const photon = add(new T.Mesh(ringGeo(T, .70, .028), lineMat(0xd9c8ff, 1))), lens = add(new T.Mesh(ringGeo(T, .80, .016), lineMat(0x8f6dff, .7)));
  photon.renderOrder = lens.renderOrder = 6;
  const threads = ribbons(T, 900, { flow: 12 }), glow = softParticles(T, 260), marks = groundDecals(T, 6);
  root.add(threads.mesh, glow.mesh, marks.mesh);
  const shellU = { k: { value: 0 }, age: { value: 0 } };
  const shell = add(new T.Mesh(new T.SphereGeometry(1, 48, 28), new T.ShaderMaterial({ uniforms: shellU, vertexShader: CORE_V, fragmentShader: SHELL_F, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending, toneMapped: false, fog: false })), root);
  shell.visible = false;
  const pillarU = { age: { value: 0 }, k: { value: 0 } };
  const pillar = add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 40, 24, true), new T.ShaderMaterial({ uniforms: pillarU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending, toneMapped: false, fog: false,
    vertexShader: `varying vec2 v;uniform float age;void main(){v=uv;float h=uv.y,a=atan(position.z,position.x);float w=.25+.9*pow(h,1.6)+1.1*exp(-14.*h);w*=1.+.16*sin(a*6.+h*18.-age*8.);
      vec3 p=vec3(position.x*w,h,position.z*w);p.x+=h*h*.2*sin(h*7.-age*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 v;uniform float age,k;void main(){float a=v.x*6.2831853,h=v.y;float tw=a*5.-h*22.+age*8.+1.2*sin(a*3.+h*12.-age*5.);
      float core=pow(.5+.5*cos(tw),4.),fine=pow(.5+.5*cos(tw*3.+h*10.),8.);vec3 c=mix(vec3(.06,.01,.16),vec3(.80,.62,1.),core);c=mix(c,vec3(.95,.2,.28),fine*.35);
      float fade=1.-smoothstep(.5,1.,h);gl_FragColor=vec4(c,fade*(.55+core*.4)*k);}` })), root);
  pillar.visible = false;
  const shock = add(new T.Mesh(ringGeo(T, 1, .045, 160), lineMat(0xb89aff, 1)), root), shock2 = add(new T.Mesh(ringGeo(T, 1, .02, 160), lineMat(0xff5d7a, .8)), root);
  shock.visible = shock2.visible = false;
  const debris = new T.InstancedMesh(new T.TetrahedronGeometry(.13), new T.MeshStandardMaterial({ color: 0x3a2a44, roughness: .8, emissive: 0x2a0b45, emissiveIntensity: .6 }), 48); debris.frustumCulled = false; debris.count = 0; root.add(debris);
  const pose = new T.Object3D(), P = new T.Vector3(), Q = new T.Vector3(), C = new T.Vector3(), aim = new T.Vector3(), up = new T.Vector3(0, 1, 0), camRight = new T.Vector3(), camUp = new T.Vector3();
  const VIO = [.62, .40, 1, .9], LAV = [.92, .86, 1, .95], GOLD = [1, .86, .52, .95], DEEP = [.30, .08, .70, .6], RED = [.95, .18, .22, .55], NONE = [.4, .2, .8, 0];

  // ---- Asas (mesmo encaixe medido do efeito anterior: junção das asas nas costas, dobradiça/varredura no shader)
  let wingMesh = null, fullWing, lowWing; const hinge = { value: 0 }, sweep = { value: 0 }, aura = { value: 0 }, backScale = new T.Vector3();
  function setWings(obj) {
    obj.traverse(m => { if (m.isMesh) wingMesh = m; }); if (!wingMesh) return;
    fullWing = wingMesh.geometry; if (!fullWing.attributes.normal) fullWing.computeVertexNormals();
    wingMesh.material = wingMesh.material.clone(); wingMesh.frustumCulled = false; wingMesh.material.metalness = .1; wingMesh.material.roughness = .55;
    wingMesh.material.emissive.setHex(0xdfe8ff); wingMesh.material.emissiveIntensity = .35; wingMesh.material.emissiveMap = wingMesh.material.map;
    wingMesh.material.onBeforeCompile = sh => { sh.uniforms.hinge = hinge; sh.uniforms.sweep = sweep; sh.uniforms.aura = aura;
      sh.vertexShader = 'uniform float hinge,sweep;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float span=abs(position.x), side=sign(position.x); float bend=hinge+sin(sweep-span*3.)*.22*smoothstep(.04,.48,span);
        transformed.x=side*(span*cos(bend)+position.z*sin(bend)); transformed.z=position.z*cos(bend)-span*sin(bend);`);
      // aura celestial no próprio material: borda (fresnel) branca que respira com a carga
      sh.fragmentShader = 'uniform float aura;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2); totalEmissiveRadiance+=vec3(.92,.95,1.)*fr*aura*1.6; }`); };
    { const Pp = fullWing.attributes.position, n = Pp.count; let mn = 1e9, mx = -1e9; for (let i = 0; i < n; i++) { const x = Pp.getX(i); if (x < mn) mn = x; if (x > mx) mx = x; } const lim = (mx - mn) / 2 * .06; let cx = 0, cy = 0, cz = 0, k = 0;
      for (let i = 0; i < n; i++) { if (Math.abs(Pp.getX(i)) < lim) { cx += Pp.getX(i); cy += Pp.getY(i); cz += Pp.getZ(i); k++; } }
      if (k) { obj.updateMatrixWorld(true); const j = new T.Vector3(cx / k, cy / k, cz / k).applyMatrix4(wingMesh.matrixWorld); obj.position.sub(j); wings.userData.junction = j.toArray(); } }
    wings.add(obj); wings.name = 'AsasAnjo_leve'; wings.userData.asset = 'AsasAnjo_leve.glb';
  }
  /** Ponto em coordenadas do plano do disco (u ao longo do eixo maior, w ao longo do menor) → mundo. */
  const diskPt = (u, w, out) => { out.set(u, w, 0); disk.localToWorld(out); return out; };

  function update(s, camera, quality = 1, hero = null) {
    root.visible = s.active; if (!root.visible) return;
    const t = s.time, o = s.source, g = s.contact || s.target, low = quality === 0, land = smooth((t - 14.3) / 2.7);
    threads.begin(camera, t); glow.begin(); marks.begin();
    camRight.setFromMatrixColumn(camera.matrixWorld, 0); camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    // ---- asas + aura + penas
    const open = smooth(t / .85) * (1 - smooth((t - 14.6) / 2.2)), flap = Math.sin(t * 4.2) * (.06 + .5 * (1 - smooth((t - 2.3) / .9)));
    const charge = smooth((t - 3) / 7) * (1 - smooth((t - 11.2) / .6)), burst = s.contact ? Math.exp(-Math.max(0, t - s.contact.time - BLACKHOLE.collapse) * 2.2) * (t - s.contact.time > BLACKHOLE.collapse ? 1 : 0) : 0;
    wings.visible = !!hero && open > .015 && !!wingMesh;
    if (hero) {
      if (hero.back && wings.parent !== hero.back) { wings.removeFromParent(); wings.position.copy(hero.pos); wings.rotation.set(0, hero.yaw, 0); wings.scale.setScalar(1); wings.updateMatrixWorld(true); hero.back.attach(wings); }
      if (wingMesh) { wingMesh.geometry = quality < 2 && lowWing ? lowWing : fullWing; hero.back?.getWorldScale(backScale);
        wings.scale.setScalar(4.3 * (.28 + .72 * open) / Math.max(.001, backScale.x || 1)); hinge.value = (1 - open) * 1.15 + flap * .75; sweep.value = t * 4.2;
        aura.value = open * (.35 + .65 * charge + 1.2 * burst) * (.85 + .15 * Math.sin(t * 3.1)); wingMesh.material.emissiveIntensity = .3 + .5 * charge + .8 * burst; }
      const hy = hero.pos.y, cx = Math.cos(hero.yaw), sz = Math.sin(hero.yaw);
      // aura em camadas: fitas finas que sobem pelas bordas das asas e do corpo, movimento orgânico contínuo
      if (open > .1) for (let j = 0; j < (low ? 10 : 22); j++) { const side = j % 2 ? 1 : -1, ph = j * .73 + t * 1.3;
        for (let i = 0; i < 6; i++) { const strand = (k, out) => { const u = k / 6, span = side * (.25 + u * (1.4 + hash(j) * 1.1)) * open + .08 * Math.sin(ph + u * 4), dep = -.25 - u * .2 + .06 * Math.cos(ph * 1.3 + u * 5);
            out.set(hero.pos.x + cx * span + sz * dep, hy - .4 + u * (1.3 + hash(j + 3) * .8) + .1 * Math.sin(ph + u * 2), hero.pos.z - sz * span + cx * dep); };
          strand(i, P); strand(i + 1, Q); const a = (.18 + .5 * charge + burst) * open * (1 - i / 7); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .012, .016, [.95, .97, 1, a], [.85, .9, 1, a * .6]); } }
      if (open > .1) glow.add(hero.pos.x, hy + .1, hero.pos.z, 2.6 * open, 2.6 * open, .9, .94, 1, (.10 + .2 * charge + .5 * burst) * open, 0);
      // penas caindo: brancas como as asas, balanço e desaceleração (quantidade controlada)
      for (let i = 0; i < (low ? 10 : 26); i++) { const born = .7 + (i % 13) * .62 + Math.floor(i / 13) * .31, age = t - born; if (age < 0 || age > 3.4) continue; const side = i % 2 ? 1 : -1, fall = 1 - Math.exp(-age * .9);
        const x = hero.pos.x + side * cx * (.7 + hash(i) * 1.6) + Math.sin(age * 2.1 + i) * .35, z = hero.pos.z - side * sz * (.7 + hash(i) * 1.6) + Math.cos(age * 1.7 + i) * .3;
        glow.add(x, hy + .5 - fall * 3.2, z, .05, .22, .96, .96, 1, (1 - age / 3.4) * .85, 3, age * 2.3 + i, i); }
    }
    // ---- buraco negro: nasce ACIMA do herói, depois viaja pelo tiro
    const since = s.contact ? t - s.contact.time : -1, col = since >= 0 ? smooth(since / BLACKHOLE.collapse) : 0;
    const birth = smooth((t - 3) / 1.6), grow = smooth((t - 5) / 5), flight = s.shot ? smooth((t - 11) / .35) : 0;
    if (hero) C.set(hero.pos.x, hero.pos.y + BLACKHOLE.above + 1.2 * grow, hero.pos.z); else C.set(o.x, o.y + BLACKHOLE.above, o.z);
    if (s.shot) { P.set(s.shot.x, s.shot.y, s.shot.z); C.lerp(P, flight); }
    portal.position.copy(C); portal.visible = t >= 3 && col < 1;
    const radius = (.15 + .6 * birth + 1.25 * grow) * (1 - .5 * flight) * (1 - col);
    portal.scale.setScalar(Math.max(.001, radius)); portal.quaternion.copy(camera.quaternion);
    disk.rotation.set(0, 0, -.32 + .05 * Math.sin(t * .4)); disk.scale.set(1.25, .46, 1); // elipse do "olho"
    nebula.rotation.z = -.32; U.time.value = t; U.k.value = 1; U.crush.value = col; portal.updateMatrixWorld(true);
    if (portal.visible) {
      const rr = radius;
      // filamentos dourado-brancos: pálpebras flamejantes em AMÊNDOA (forma de olho da referência) + chamas soltas
      for (let lid = 0; lid < 2; lid++) { const sgn = lid ? -1 : 1;
        for (let j = 0; j < (low ? 3 : 5); j++) { const ph = t * (1.1 + j * .23) + lid * 2.1 + j;
          const wf = u => sgn * (1.0 + j * .12) * 2.15 * (1 - (u / 3.25) ** 2) * (.92 + .08 * Math.sin(ph + u * 2.6));
          for (let i = 0; i < 26; i++) { const u0 = -3.25 + i * .25, u1 = u0 + .25; diskPt(u0, wf(u0), P); diskPt(u1, wf(u1), Q);
            const mid = 1 - Math.abs(u0 + .125) / 3.4, a = (.95 - j * .14) * (1 - col), w = (j ? .05 : .15) * rr * (.35 + .65 * mid), cA = j === 2 ? [.55, .66, 1, a] : j ? [1, .82, .46, a] : [1, .96, .82, a];
            threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, w, w, cA, j === 2 ? [.45, .5, 1, a * .8] : j ? [1, .7, .35, a * .8] : [1, .9, .66, a]); } }
        for (let f = 0; f < (low ? 5 : 11); f++) { const u = -2.6 + f * .52, life = (t * .8 + hash(f + lid * 9)) % 1, w0 = sgn * 2.15 * (1 - (u / 3.25) ** 2);
          diskPt(u, w0, P); diskPt(u + .35 * Math.sin(f * 1.7 + t * 2), w0 + sgn * (.5 + life * 1.3), Q); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .07 * rr * (1 - life), .003, [1, .9, .6, (1 - life) * .9], NONE); } }
      // coroa de chamas douradas em volta do núcleo (o "anel de fogo" da íris na referência)
      for (let i = 0; i < (low ? 16 : 36); i++) { const a = i / (low ? 16 : 36) * TAU + .3 * Math.sin(t * .7 + i), len = .25 + .35 * (.5 + .5 * Math.sin(t * 2.3 + i * 1.9));
        P.set(Math.cos(a) * .66, Math.sin(a) * .66, .02); Q.set(Math.cos(a + .25) * (.66 + len), Math.sin(a + .25) * (.66 + len), .02); P.multiplyScalar(rr).applyQuaternion(portal.quaternion).add(C); Q.multiplyScalar(rr).applyQuaternion(portal.quaternion).add(C);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .06 * rr, .006 * rr, [1, .93, .7, .85 * (1 - col)], [1, .6, .3, 0]); }
      // sucção: poeira e luz espiralando para o núcleo (mais forte no colapso)
      const n = low ? 26 : 56;
      for (let i = 0; i < n; i++) { const sp = .6 + hash(i) * .9, ph = (t * sp * (1 + 3 * col) + hash(i * 3)) % 1, r0 = (6 - 5.2 * ph) * (1 + .25 * hash(i + 7)), a0 = i * 2.39996 + ph * (5 + 3 * hash(i));
        P.set(Math.cos(a0) * r0, Math.sin(a0) * r0 * .5, 0); Q.set(Math.cos(a0 + .22) * (r0 - .35), Math.sin(a0 + .22) * (r0 - .35) * .5, 0); disk.localToWorld(P); disk.localToWorld(Q);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .03 * rr * (1 - ph * .5), .012 * rr, i % 5 ? VIO : LAV, [.5, .3, 1, .2 * (1 - ph)]); }
      // arcos elétricos curtos e esparsos (sem ruído contínuo)
      if (t > 4.5) for (let i = 0; i < (low ? 2 : 4); i++) { const slot = Math.floor(t * 7) + i * 13; if (hash(slot) > .45) continue; const a = hash(slot + 1) * TAU, r1 = 1.1 + hash(slot + 2) * 1.8;
        let px = Math.cos(a) * r1, py = Math.sin(a) * r1 * .5; for (let k = 0; k < 5; k++) { const nx = px * .78 + (hash(slot + k * 3) - .5) * .5, ny = py * .78 + (hash(slot + k * 5) - .5) * .4;
          P.set(px, py, 0); Q.set(nx, ny, 0); disk.localToWorld(P); disk.localToWorld(Q); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .025 * rr, .02 * rr, LAV, VIO); px = nx; py = ny; } }
      // estrelas cintilando ao redor
      for (let i = 0; i < (low ? 14 : 34); i++) { const a = i * 2.4 + t * .05, r1 = 2 + hash(i) * 3; P.set(Math.cos(a) * r1, Math.sin(a) * r1 * .7, .1); disk.localToWorld(P); const tw = .5 + .5 * Math.sin(t * 3 + i * 1.7);
        glow.add(P.x, P.y, P.z, .14 * rr * tw + .02, .14 * rr * tw + .02, .9, .88, 1, .8 * tw * (1 - col), 0); }
      glow.add(C.x, C.y, C.z, 3.2 * rr, 1.8 * rr, .45, .25, .95, .10 * (1 - col) + .5 * col, 0); // halo do núcleo; no colapso vira um ponto compacto e brilhante
      // feixe que liga a mão ao fenômeno durante a carga (lançamento lê como gesto do herói)
      if (hero && t > 9.6 && t < 11.3) { const k = smooth((t - 9.6) / .8) * (1 - smooth((t - 11) / .3)); threads.seg(hero.hand.x, hero.hand.y, hero.hand.z, C.x, C.y - rr * .6, C.z, .05 * k, .2 * k, LAV, VIO); }
    }
    // ---- contato: COLAPSO (sucção do próprio fenômeno e do chão) → EXPANSÃO colossal
    aim.set(g.x, g.y, g.z); const gy = ground(g.x, g.z), nrm = groundNormal(ground, g.x, g.z, [0, 1, 0]);
    if (t >= 10 && since < 0) marks.add(g.x, gy, g.z, BLACKHOLE.damageRadius / .86, .55, .25, 1, .28 + .12 * Math.sin(t * 6), 0, .2, 8, nrm); // zona de perigo real (raio de dano)
    if (since >= 0 && since < BLACKHOLE.collapse) { const k = since / BLACKHOLE.collapse;
      for (let i = 0; i < (low ? 24 : 56); i++) { const a = i * 2.39996 + k * 4, r0 = (7 + hash(i) * 9) * (1 - k) ** 1.3, h = hash(i + 5) * 2.5 * (1 - k);
        P.set(g.x + Math.cos(a) * r0, gy + .2 + h, g.z + Math.sin(a) * r0); Q.set(g.x + Math.cos(a + .3) * r0 * .7, gy + .4 + h * .7, g.z + Math.sin(a + .3) * r0 * .7);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .14, .04, i % 3 ? VIO : LAV, LAV); }
      glow.add(g.x, gy + 1, g.z, .5 + 2.4 * (1 - k), .5 + 2.4 * (1 - k), .55, .3, 1, .7, 0); glow.add(g.x, gy + 1, g.z, .25 + .6 * k, .25 + .6 * k, 1, .95, 1, .6 + .4 * k, 0); /* ponto compacto que ganha brilho antes da expansão */ }
    const age = since - BLACKHOLE.collapse, R = BLACKHOLE.visualReach;
    shell.visible = shock.visible = shock2.visible = age >= 0 && age < 2.2; pillar.visible = false; debris.count = 0;
    if (age >= 0 && age < 2.2) { const k = age / 2.2, ex = easeOut(Math.min(1, age / .9)), fade = 1 - smooth((age - .7) / 1.5);
      shell.position.set(g.x, gy, g.z); shell.scale.set(BLACKHOLE.shellReach * ex, BLACKHOLE.shellReach * .62 * ex, BLACKHOLE.shellReach * ex); shellU.k.value = 1.2 * fade; shellU.age.value = age;
      for (const [m, mul, tilt] of [[shock, 1, 0], [shock2, .72, .06]]) { m.position.set(g.x, gy + .25, g.z); m.rotation.set(-Math.PI / 2 + tilt, 0, 0); m.scale.setScalar(.5 + R * mul * easeOut(Math.min(1, age / 1.6))); m.material.opacity = (m === shock ? .9 : .6) * (1 - k) ** 1.2; }
      // coluna vertical, raios e arcos na frente de choque
      for (let i = 0; i < (low ? 10 : 22); i++) { const a = i * 2.39996, el = .12 + hash(i + 9) * 1.3, reach = (8 + hash(i + 2) * 30) * ex; C.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
        threads.seg(g.x + C.x * reach * .2, gy + 1 + C.y * reach * .2, g.z + C.z * reach * .2, g.x + C.x * reach, gy + 1 + C.y * reach, g.z + C.z * reach, .35 * fade, .02, i % 4 ? VIO : (i % 8 ? LAV : RED), NONE); }
      pillar.visible = true; pillar.position.set(g.x, gy, g.z); pillar.scale.set(3.4 * ex * fade + .01, 34 * ex, 3.4 * ex * fade + .01); pillarU.age.value = age; pillarU.k.value = fade; // coluna vertical torcida
      glow.add(g.x, gy + 2, g.z, 10 * ex, 7 * ex, .55, .25, 1, .25 * fade, 0); glow.add(g.x, gy + 1, g.z, 4 * ex, 4 * ex, .1, .02, .2, .9 * fade, 0);
      marks.add(g.x, gy, g.z, BLACKHOLE.damageRadius * 1.6 * ex / .86, .45, .2, .95, .8 * fade, 0, k, 5, nrm);
      debris.count = low ? 18 : 48; for (let i = 0; i < debris.count; i++) { const a = i * 2.4, r0 = (2 + hash(i + 2) * 16) * ex; pose.position.set(g.x + Math.cos(a) * r0, gy + .1 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * (1 + hash(i) * 6), g.z + Math.sin(a) * r0);
        pose.rotation.set(k * 8 + i, a, k * 5); pose.scale.setScalar((1 - k) * (.6 + hash(i + 4))); pose.updateMatrix(); debris.setMatrixAt(i, pose.matrix); } debris.instanceMatrix.needsUpdate = true; }
    threads.end(); glow.end(); marks.end(t);
  }
  function clear() { root.visible = false; }
  return { root, update, setWings, clear, get ready() { return !!wingMesh; }, setWingLOD(obj) { obj.traverse(m => { if (m.isMesh) lowWing = m.geometry; }); },
    audit() { const jw = wings.parent ? wings.localToWorld(new T.Vector3()) : null; return { wingsVisible: wings.visible, junction: wings.userData.junction || null, wingsWorld: jw && jw.toArray(), portal: portal.visible ? portal.position.toArray() : null, scale: portal.scale.x, shell: shell.visible ? shell.scale.x : 0 }; } };
}
