/**
 * Mod 389 — ULTIMATE DO PROTAGONISTA: OLHO DO ABISMO (buraco negro). Substitui o visual "Colapso de Luz Eterna".
 * Referência do criador: imagem de um buraco negro em forma de olho — núcleo violeta-escuro, anel de fótons lavanda,
 * disco de acreção elíptico (o "olho") com nebulosa violeta/azul e FILAMENTOS dourado-brancos como pálpebras flamejantes,
 * estrelas cintilando e névoa cósmica. Lido como fenômeno físico, não como olho literal.
 *
 * Mesma interface do efeito anterior ({root, update(s,camera,quality,hero), setWings, ready, audit, clear}) e a
 * mesma linha do tempo/dano/controle (CelestialWhiteHole + CinematicLease): só a linguagem visual muda.
 *  • 0–3 s  subida; asas abertas com AURA celestial branca em camadas e penas caindo (cor das asas).
 *  • 3–10 s o buraco negro nasce ACIMA do herói (nunca cobre a silhueta), cresce, suga poeira/fragmentos em espiral, arcos.
 *  • 11 s   lançamento (Mod 457): recua, acelera e CRESCE no caminho, com o disco deitado na direção do voo e a matéria ficando
 *           para trás; chega inteiro ao alvo, desaba num ponto (0,55 s) e vira SUPERNOVA em volume (supernova3d.js). Saíram a
 *           cúpula, a coluna, os anéis de choque e os raios retos. O DANO continua no raio real do jogo.
 *  Asas (Mod 457): as mesmas da Ganância, com penas e ossos de verdade, em branco com ponta preta (asas-juizo3d.js).
 * Desempenho: 1 fita dinâmica (InstancedBuffer), 1 lote de partículas suaves, 1 InstancedMesh de fragmentos, 6 malhas.
 */
import { softParticles, ribbons, groundDecals, groundNormal, smooth, easeOut, hash } from './celestial-fxkit3d.js';
import { WHITE_HOLE } from './celestial-whitehole3d.js';
import { createSupernova } from './supernova3d.js';
import { createAsasJuizo } from './asas-juizo3d.js';
const TAU = Math.PI * 2;
export const BLACKHOLE = Object.freeze({ above: 6.2, collapse: WHITE_HOLE.compression, boom: 26, damageRadius: WHITE_HOLE.radius });

/* Disco de acreção do "olho": elipse (o mesh é achatado), nebulosa violeta/azul com cisalhamento diferencial e veios brancos. */
const DISK_V = 'varying vec2 v;varying float wy;void main(){v=position.xy;wy=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const DISK_F = `varying vec2 v;varying float wy;uniform float time,k,crush,chao;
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
 gl_FragColor=vec4(c*k*(1.+crush*2.),alpha*k*smoothstep(chao+.1,chao+1.4,wy));}`;
/* Núcleo: esfera quase preta com borda violeta (fresnel) — o "vazio" tem volume, não é um buraco plano. */
const CORE_V = 'varying vec3 n,e;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const CORE_F = `varying vec3 n,e;uniform float time,k;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float f=1.-abs(dot(n,e));float rim=pow(f,3.2);vec2 sp=n.xy*14.+vec2(time*.15,0.);
 float st=step(.975,h(floor(sp)))*smoothstep(.4,0.,length(fract(sp)-.5));
 vec3 c=mix(vec3(.035,.01,.10),vec3(.22,.08,.52),smoothstep(.1,.9,f))+vec3(.75,.55,1.)*pow(f,9.)*1.6+vec3(.8,.75,1.)*st*(1.-f)*.7;
 gl_FragColor=vec4(c*k,1.);}`;
/* Névoa cósmica atrás do disco (billboard): nebulosa violeta/azul com estrelas — dá profundidade sem sprite chapado. */
const NEB_F = `varying vec2 v;varying float wy;uniform float time,k,chao;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=v*vec2(1.,1.7);float r=length(p),a=atan(p.y,p.x);float fb=0.,amp=.5;vec2 q=vec2(a*1.6-time*.05,r*2.6);
 for(int i=0;i<4;i++){fb+=n2(q)*amp;q*=2.1;amp*=.5;}
 float m=exp(-r*r*1.4)*(.45+fb)*smoothstep(1.,.55,length(v));vec3 c=mix(vec3(.05,.02,.16),vec3(.38,.16,.70),fb)+vec3(.10,.20,.55)*smoothstep(.55,.85,fb);
 vec2 g=floor(v*38.);float st=step(.988,h(g))*smoothstep(.45,0.,length(fract(v*38.)-.5))*(.5+.5*sin(time*3.+h(g)*40.));
 float al=clamp(m*1.15,0.,.92)*k*smoothstep(chao+.1,chao+2.6,wy);gl_FragColor=vec4(c*1.6+vec3(.9,.88,1.)*st*1.5,al);}`;
function ringGeo(T, radius, width, seg = 128) { const v = [], ix = []; for (let i = 0; i <= seg; i++) { const a = TAU * i / seg; for (const s of [-1, 1]) v.push(Math.cos(a) * (radius + width * s), Math.sin(a) * (radius + width * s), 0); if (i) { const j = i * 2; ix.push(j - 2, j - 1, j, j, j - 1, j + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); return g; }

export function createBlackHoleVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'OlhoDoAbismo'; root.visible = false; scene.add(root);
  const portal = new T.Group(), wings = new T.Group(); root.add(portal, wings);
  const add = (m, parent = portal) => { m.frustumCulled = false; parent.add(m); return m; };
  const U = { time: { value: 0 }, k: { value: 1 }, crush: { value: 0 }, chao: { value: -1e4 } };
  const nebula = add(new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 v;varying float wy;void main(){v=position.xy/4.5;wy=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NEB_F, transparent: true, depthWrite: false, blending: T.NormalBlending, toneMapped: false, fog: false })));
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
  const nova = createSupernova(T, root, { vagas: 1, leve: () => qual === 0 }); let qual = 1, estourou = false, antes = 0, voando = false; const rumo = new T.Vector3(0, 0, 1), giro = new T.Quaternion(), plano = new T.Quaternion(), eixoZ = new T.Vector3(0, 0, 1), alvoRabo = new T.Vector3(), ultimo = new T.Vector3(), origem = new T.Vector3(), alvo = new T.Vector3(), caminho = (v, out) => { v = Math.max(0, v); out.copy(origem).lerp(alvo, Math.max(0, v ** 2.1) - .10 * Math.sin(Math.PI * Math.min(1, v / .3))); out.y += Math.sin(Math.PI * Math.min(1, v)) * 1.4; return out; };
  const debris = new T.InstancedMesh(new T.TetrahedronGeometry(.13), new T.MeshStandardMaterial({ color: 0x3a2a44, roughness: .8, emissive: 0x2a0b45, emissiveIntensity: .6 }), 48); debris.frustumCulled = false; debris.count = 0; root.add(debris);
  const pose = new T.Object3D(), P = new T.Vector3(), Q = new T.Vector3(), C = new T.Vector3(), aim = new T.Vector3(), up = new T.Vector3(0, 1, 0), camRight = new T.Vector3(), camUp = new T.Vector3();
  const VIO = [.62, .40, 1, .9], LAV = [.92, .86, 1, .95], GOLD = [1, .86, .52, .95], DEEP = [.30, .08, .70, .6], NONE = [.4, .2, .8, 0];

  const asas = createAsasJuizo(T, wings);
  /** Ponto em coordenadas do plano do disco (u ao longo do eixo maior, w ao longo do menor) → mundo. */
  const diskPt = (u, w, out) => { out.set(u, w, 0); disk.localToWorld(out); return out; };

  function update(s, camera, quality = 1, hero = null) {
    root.visible = s.active; if (!root.visible) return;
    const t = s.time, o = s.source, g = s.contact || s.target, low = quality === 0, land = smooth((t - 14.3) / 2.7);
    threads.begin(camera, t); glow.begin(); marks.begin();
    camRight.setFromMatrixColumn(camera.matrixWorld, 0); camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    // ---- asas + aura + penas
    const open = smooth((t - .25) / 1) * (1 - smooth((t - 14.6) / 2.2));
    const charge = smooth((t - 3) / 7) * (1 - smooth((t - 11.2) / .6)), burst = s.contact ? Math.exp(-Math.max(0, t - s.contact.time - BLACKHOLE.collapse) * 2.2) * (t - s.contact.time > BLACKHOLE.collapse ? 1 : 0) : 0;
    asas.update(hero, { open, t, dt: Math.max(0, Math.min(.05, t - antes)), charge, burst, throwing: smooth((t - 10) / .9) * (1 - smooth((t - 11.1) / .7)), dive: land });
    if (hero) {
      const hy = hero.pos.y, cx = Math.cos(hero.yaw), sz = Math.sin(hero.yaw);
      if (open > .1) glow.add(hero.pos.x, hy + .1, hero.pos.z, 2.6 * open, 2.6 * open, .9, .94, 1, (.10 + .2 * charge + .5 * burst) * open, 0);
      // penas caindo: brancas como as asas, balanço e desaceleração (quantidade controlada)
      for (let i = 0; i < (low ? 10 : 26); i++) { const born = .7 + (i % 13) * .62 + Math.floor(i / 13) * .31, age = t - born; if (age < 0 || age > 3.4) continue; const side = i % 2 ? 1 : -1, fall = 1 - Math.exp(-age * .9);
        const x = hero.pos.x + side * cx * (.7 + hash(i) * 1.6) + Math.sin(age * 2.1 + i) * .35, z = hero.pos.z - side * sz * (.7 + hash(i) * 1.6) + Math.cos(age * 1.7 + i) * .3;
        glow.add(x, hy + .5 - fall * 3.2, z, .05, .22, .96, .96, 1, (1 - age / 3.4) * .85, 3, age * 2.3 + i, i); }
    }
    // ---- buraco negro: nasce ACIMA do herói, depois viaja pelo tiro
    const since = s.contact ? t - s.contact.time : -1, col = since >= 0 ? smooth(since / BLACKHOLE.collapse) : 0;
    /* Mod 512: o Juízo ficou mais que o dobro. Em lugar com teto (porte .3) ele cresce menos para não atravessar a sala. */ const porte = hero?.porte ?? 1, birth = smooth((t - 3) / 1.6), grow = smooth((t - 5) / 5), since0 = s.contact ? s.contact.time : 12.35, voo = s.shot ? Math.min(1, Math.max(0, (t - 11) / Math.max(.2, since0 - 11))) : 0;
    /* arremesso com peso: recua um pouco, dispara e chega junto com o tiro de verdade */
    if (hero) C.set(hero.pos.x, hero.pos.y + BLACKHOLE.above + (1.2 + 7.4 * porte) * grow, hero.pos.z); else C.set(o.x, o.y + BLACKHOLE.above, o.z);
    if (s.shot) { if (since < 0 || !voando) origem.copy(C); voando = true; alvo.set(g.x, g.y, g.z); /* bateu antes (parede): completa o resto sem pular */ if (s.contact) C.copy(ultimo).lerp(alvo, smooth(since / .12)); else ultimo.copy(caminho(voo, C)); rumo.copy(alvo).sub(origem); if (rumo.lengthSq() > .01) rumo.normalize(); } else voando = false;
    portal.position.copy(C); portal.visible = t >= 3 && col < 1;
    const radius = (.15 + .6 * birth + (1.25 + 3.1 * porte) * grow) * (1 + .45 * smooth(voo)) * (1 - col) ** 1.6 * (1 + (s.shot ? .05 * Math.sin(t * 31) * smooth(voo) : 0)); /* cresce no caminho (antes encolhia pela metade) */
    portal.scale.setScalar(Math.max(.001, radius)); portal.quaternion.copy(camera.quaternion); if (voo > 0) { /* o disco deita na direção do voo */ plano.setFromUnitVectors(eixoZ, Q.copy(rumo).multiplyScalar(-1)); giro.copy(camera.quaternion).slerp(plano, .45 * smooth(voo)); portal.quaternion.copy(giro); }
    disk.rotation.set(0, 0, -.32 + .05 * Math.sin(t * .4) - 1.5 * smooth(voo)); disk.scale.set(1.25, .46, 1); // elipse do "olho"
    nebula.rotation.z = -.32; U.time.value = t; U.k.value = 1; U.crush.value = col; U.chao.value = voo > 0 ? ground(C.x, C.z) : -1e4; portal.updateMatrixWorld(true);
    if (portal.visible) {
      const rr = radius;
      /* rastro: matéria arrancada do disco, ficando para trás em espiral */
      if (voo > .05 && since < .2) { const N = low ? 12 : 22, some = since < 0 ? 1 : 1 - since / .2; for (let j = 0; j < (low ? 6 : 14); j++) { const ouro = j % 4 === 0, raio = rr * (.95 + hash(j) * 1.5), a0 = j * 2.4 + t * 7; for (let i = 0; i <= N; i++) { const k = i / N, r = raio * (1 - k * .8), a = a0 - i * .16; caminho(voo - .02 - k * .34 * Math.min(1, voo * 2), alvoRabo); Q.set(Math.cos(a) * r, Math.sin(a) * r * .62, 0).applyQuaternion(portal.quaternion).add(alvoRabo);
        if (i) { const al = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k) * .75 * some, w = (ouro ? .035 : .07) * rr * (1 - k * .7); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, w, w, ouro ? [1, .84, .52, al] : [.5, .26, 1, al], ouro ? [1, .7, .35, al * .92] : [.42, .2, .98, al * .92], j + k * .5, j + (k + 1 / N) * .5); } P.copy(Q); } } }
      // filamentos dourado-brancos: pálpebras flamejantes em AMÊNDOA (forma de olho da referência) + chamas soltas
      for (let lid = 0; lid < 2; lid++) { const sgn = lid ? -1 : 1;
        for (let j = 0; j < (low ? 3 : 5); j++) { const ph = t * (1.1 + j * .23) + lid * 2.1 + j;
          const wf = u => sgn * (1.0 + j * .12) * 2.15 * (1 - (u / 3.25) ** 2) * (.92 + .08 * Math.sin(ph + u * 2.6));
          for (let i = 0; i < 26; i++) { const u0 = -3.25 + i * .25, u1 = u0 + .25; diskPt(u0, wf(u0), P); diskPt(u1, wf(u1), Q);
            const mid = 1 - Math.abs(u0 + .125) / 3.4, a = (.95 - j * .14) * (1 - col), w = (j ? .05 : .15) * rr * (.35 + .65 * mid), cA = j === 2 ? [.55, .66, 1, a] : j ? [1, .82, .46, a] : [1, .96, .82, a];
            threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, w, w, cA, j === 2 ? [.45, .5, 1, a * .8] : j ? [1, .7, .35, a * .8] : [1, .9, .66, a], u0 * .12 + j * .3, u1 * .12 + j * .3); } }
        for (let f = 0; f < (low ? 5 : 11); f++) { const u = -2.6 + f * .52, life = (t * .8 + hash(f + lid * 9)) % 1, w0 = sgn * 2.15 * (1 - (u / 3.25) ** 2);
          diskPt(u, w0, P); diskPt(u + .35 * Math.sin(f * 1.7 + t * 2), w0 + sgn * (.5 + life * 1.3), Q); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .07 * rr * (1 - life), .003, [1, .9, .6, (1 - life) * .9], NONE, 0, .1); } }
      // coroa de chamas douradas em volta do núcleo (o "anel de fogo" da íris na referência)
      for (let i = 0; i < (low ? 16 : 36); i++) { const a = i / (low ? 16 : 36) * TAU + .3 * Math.sin(t * .7 + i), len = .25 + .35 * (.5 + .5 * Math.sin(t * 2.3 + i * 1.9));
        P.set(Math.cos(a) * .66, Math.sin(a) * .66, .02); Q.set(Math.cos(a + .25) * (.66 + len), Math.sin(a + .25) * (.66 + len), .02); P.multiplyScalar(rr).applyQuaternion(portal.quaternion).add(C); Q.multiplyScalar(rr).applyQuaternion(portal.quaternion).add(C);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .06 * rr, .006 * rr, [1, .93, .7, .85 * (1 - col)], [1, .6, .3, 0], 0, .1); }
      // sucção: poeira e luz espiralando para o núcleo (mais forte no colapso)
      const n = low ? 26 : 56;
      for (let i = 0; i < n; i++) { const sp = .6 + hash(i) * .9, ph = (t * sp * (1 + 3 * col) + hash(i * 3)) % 1, r0 = (6 - 5.2 * ph) * (1 + .25 * hash(i + 7)), a0 = i * 2.39996 + ph * (5 + 3 * hash(i));
        P.set(Math.cos(a0) * r0, Math.sin(a0) * r0 * .5, 0); Q.set(Math.cos(a0 + .22) * (r0 - .35), Math.sin(a0 + .22) * (r0 - .35) * .5, 0); disk.localToWorld(P); disk.localToWorld(Q);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .03 * rr * (1 - ph * .5), .012 * rr, i % 5 ? VIO : LAV, [.5, .3, 1, .2 * (1 - ph)], 0, .1); }
      // arcos elétricos curtos e esparsos (sem ruído contínuo)
      if (t > 4.5) for (let i = 0; i < (low ? 2 : 4); i++) { const slot = Math.floor(t * 7) + i * 13; if (hash(slot) > .45) continue; const a = hash(slot + 1) * TAU, r1 = 1.1 + hash(slot + 2) * 1.8;
        let px = Math.cos(a) * r1, py = Math.sin(a) * r1 * .5; for (let k = 0; k < 5; k++) { const nx = px * .78 + (hash(slot + k * 3) - .5) * .5, ny = py * .78 + (hash(slot + k * 5) - .5) * .4;
          P.set(px, py, 0); Q.set(nx, ny, 0); disk.localToWorld(P); disk.localToWorld(Q); threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .025 * rr, .02 * rr, LAV, VIO); px = nx; py = ny; } }
      // estrelas cintilando ao redor
      for (let i = 0; i < (low ? 14 : 34); i++) { const a = i * 2.4 + t * .05, r1 = 2 + hash(i) * 3; P.set(Math.cos(a) * r1, Math.sin(a) * r1 * .7, .1); disk.localToWorld(P); const tw = .5 + .5 * Math.sin(t * 3 + i * 1.7);
        glow.add(P.x, P.y, P.z, .14 * rr * tw + .02, .14 * rr * tw + .02, .9, .88, 1, .8 * tw * (1 - col), 0); }
      glow.add(C.x, C.y, C.z, 3.2 * rr, 1.8 * rr, .45, .25, .95, .10 * (1 - col) + .5 * col, 0); if (col > 0) { glow.add(C.x, C.y, C.z, .5 + 1.3 * col, .5 + 1.3 * col, 1, .95, 1, col, 0); glow.add(C.x, C.y, C.z, 1 + 7 * col ** 3, .25 + .3 * col, .8, .6, 1, .8 * col ** 2, 0); } // halo do núcleo; no colapso vira um ponto compacto e brilhante
      // feixe que liga a mão ao fenômeno durante a carga (lançamento lê como gesto do herói)
      if (hero && t > 9.6 && t < 11.3) { const k = smooth((t - 9.6) / .8) * (1 - smooth((t - 11) / .3)); threads.seg(hero.hand.x, hero.hand.y, hero.hand.z, C.x, C.y - rr * .6, C.z, .05 * k, .2 * k, LAV, VIO, 0, .5); }
    }
    // ---- contato: COLAPSO (sucção do próprio fenômeno e do chão) → EXPANSÃO colossal
    aim.set(g.x, g.y, g.z); const gy = ground(g.x, g.z), nrm = groundNormal(ground, g.x, g.z, [0, 1, 0]);
    if (t >= 10 && since < 0) marks.add(g.x, gy, g.z, BLACKHOLE.damageRadius / .86, .55, .25, 1, .28 + .12 * Math.sin(t * 6), 0, .2, 8, nrm); // zona de perigo real (raio de dano)
    if (since >= 0 && since < BLACKHOLE.collapse) { const k = since / BLACKHOLE.collapse;
      for (let i = 0; i < (low ? 24 : 56); i++) { const a = i * 2.39996 + k * 4, r0 = (9 + hash(i) * 15) * (1 - k) ** 1.3, h = hash(i + 5) * 2.5 * (1 - k);
        P.set(g.x + Math.cos(a) * r0, gy + .2 + h, g.z + Math.sin(a) * r0); Q.set(g.x + Math.cos(a + .3) * r0 * .7, gy + .4 + h * .7, g.z + Math.sin(a + .3) * r0 * .7);
        threads.seg(P.x, P.y, P.z, Q.x, Q.y, Q.z, .10, .02, i % 3 ? VIO : LAV, LAV, 0, .1); }
      glow.add(g.x, gy + 1, g.z, .5 + 2.4 * (1 - k), .5 + 2.4 * (1 - k), .55, .3, 1, .7, 0); glow.add(g.x, gy + 1.6, g.z, 1.2 + 2.6 * k, 1.2 + 2.6 * k, 1, .95, 1, .6 + .4 * k, 0); glow.add(g.x, gy + 1.6, g.z, 2 + 15 * k ** 3, .5 + .6 * k, .8, .6, 1, .9 * k * k, 0); /* ponto compacto que ganha brilho antes da expansão */ }
    const age = since - BLACKHOLE.collapse; debris.count = 0; qual = quality;
    if (age >= 0 && !estourou) { estourou = true; nova.explode({ x: g.x, y: Math.max(g.y, gy + 1.6), z: g.z, gy, raio: 14 + (BLACKHOLE.boom - 14) * porte, paleta: 'juizo', energia: 'ultimate', dura: 3, pronta: true }); } if (since < 0) estourou = false;
    nova.update(Math.max(0, Math.min(.05, t - antes)), camera, typeof innerHeight === 'number' ? innerHeight : 720); antes = t;
    if (age >= 0 && age < 2.2) { const k = age / 2.2, ex = easeOut(Math.min(1, age / .9)), fade = 1 - smooth((age - .7) / 1.5);
      marks.add(g.x, gy, g.z, BLACKHOLE.damageRadius * 1.6 * ex / .86, .45, .2, .95, .8 * fade, 0, k, 5, nrm);
      debris.count = low ? 18 : 48; for (let i = 0; i < debris.count; i++) { const a = i * 2.4, r0 = (2 + hash(i + 2) * 26) * ex; pose.position.set(g.x + Math.cos(a) * r0, gy + .1 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * (1 + hash(i) * 6), g.z + Math.sin(a) * r0);
        pose.rotation.set(k * 8 + i, a, k * 5); pose.scale.setScalar((1 - k) * (.6 + hash(i + 4))); pose.updateMatrix(); debris.setMatrixAt(i, pose.matrix); } debris.instanceMatrix.needsUpdate = true; }
    threads.end(); glow.end(); marks.end(t);
  }
  function clear() { root.visible = false; nova.clear(); estourou = false; antes = 0; asas.esconde(); }
  return { root, update, setWings: obj => asas.poe(obj), clear, get ready() { return asas.pronta; },
    audit() { const jw = wings.parent ? wings.localToWorld(new T.Vector3()) : null; return { wingsVisible: wings.visible, wingsWorld: jw && jw.toArray(), portal: portal.visible ? portal.position.toArray() : null, scale: portal.scale.x, nova: nova.stats().ativas }; } };
}
