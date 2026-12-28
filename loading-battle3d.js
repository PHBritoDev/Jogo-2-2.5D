/**
 * MOD 375 — CAMPO DA ÚLTIMA GUERRA: a segunda parte da abertura (depois da marcha).
 *
 * Revelação (céu vermelho, lua pálida atrás de nuvens, névoa baixa, bandeiras rasgadas, árvores mortas, armas fincadas e a
 * espada monumental no horizonte) → três confrontos de Bispos, cada um com a SUA identidade original de VFX → a Ganância
 * no ar → os quatro Bispos juntos com a Ganância acima e o título formado por partículas.
 *
 *  1. VHAZRAEL cercado por seis: superioridade (giro do machado, combo) e o fim pelo próprio SELO DO JUÍZO (vhazrael-judgment-vfx3d.js).
 *  2. VORGAZHEK sob pressão: o JUÍZO DA ESPADA CÓSMICA original (vorgazhek-ultimate3d.js + vorgazhek-cosmic-sword3d.js),
 *     com a própria gramática de câmera da ultimate, comprimida no tempo.
 *  3. ZAR'KHAEL em combate circular, uma pausa intencional e OS SEIS SELOS originais (zarkhael-six-seals-*.js); termina sereno.
 *  4. GANÂNCIA agressiva no chão; a fase II (asas por ossos, como em greed-boss3d.js) sobe a uma altura moderada, inimigos
 *     saltam, câmera lenta de UM tempo, e a ultimate revista em batidas curtas — preparação, concentração, liberação,
 *     consequência — com a COROA original da Ganância (greed-ultimate-corona3d.js). Homenagem à intenção de um poder
 *     absoluto contido; nada de enquadramento, falas, música ou efeitos de outra obra.
 *  5. Os quatro Bispos no chão, a Ganância acima; "A Batalha Contra os 7 Pecados Capitais" nasce de partículas e respira.
 *
 * Sem violência gráfica: derrotas viram brasas/sombra (dissolve) ou caem inteiras. NPCs: um pool fixo de 10 clones da
 * silhueta adulta (variações de altura, recorte em 3 famílias, adereços, líderes maiores); reforços entram nos cortes ou
 * de dentro da névoa. Tudo pré-compilado antes do primeiro quadro da batalha; nenhuma alocação por quadro nos laços.
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TROOPS, buildGear, gearMaterial, gearMesh, loadout } from './loading-gear3d.js';

/* MOD 377: cinco confrontos em ONDAS (loading-waves3d.js). Mod 484 (U5): a luta virou FILME (tools/abertura) — menos
   soldados, lutas mais curtas e rápidas (RITMO) e as ultimates originais aceleradas (ULT) para não sobrar tela vazia.
   `seed` é a tomada escolhida entre 1.500 de cada luta: a que tem mais investidas, saltos e contra-ataques, sem golpe no vazio. */
export const SEGMENTS = [
  { id: 'revelacao', from: 0, to: 3 },
  { id: 'vhazrael', from: 3, to: 14.4, boss: 'bispo1', seed: 888, fight: 8.4, arena: [-6, -6] },
  { id: 'vorgazhek', from: 14.4, to: 29.9, boss: 'bispo2', seed: 1126, fight: 7, arena: [6, -12] },
  { id: 'zarkhael', from: 29.9, to: 46.3, boss: 'bispo3', seed: 1107, fight: 8, arena: [-4, -24] },
  { id: 'veraxion', from: 46.3, to: 56.9, boss: 'bispo4', seed: 12, fight: 8, arena: [5, -30] },
  { id: 'ganancia', from: 56.9, to: 73.9, boss: 'ganancia', seed: 697, fight: 9.4, arena: [0, -6] },
  { id: 'final', from: 73.9, to: 81.5 }
];
export const BATTLE_LEN = 81.5;
/** Mod 484 — cada luta tem o seu céu, a sua névoa e a sua luz: ninguém luta mais no mesmo vermelho do começo ao fim. */
export const TONS = {
  revelacao: { sky: [.34, .06, .05], glow: [1, .34, .13], key: 0xd9e2ff, nevoa: [.34, .07, .045] },
  vhazrael: { sky: [.17, .045, .15], glow: [1, .2, .28], key: 0xffe6d2, nevoa: [.24, .05, .14] },
  vorgazhek: { sky: [.03, .12, .16], glow: [.2, .72, .8], key: 0xffe2c0, nevoa: [.04, .17, .2] },
  zarkhael: { sky: [.13, .085, .19], glow: [1, .46, .2], key: 0xe4e0ff, nevoa: [.2, .12, .17] },
  veraxion: { sky: [.045, .07, .19], glow: [.42, .56, 1], key: 0xffe8cc, nevoa: [.08, .12, .28] },
  ganancia: { sky: [.2, .11, .035], glow: [1, .66, .2], key: 0xe2e8ff, nevoa: [.26, .15, .04] },
  final: { sky: [.27, .05, .055], glow: [1, .32, .13], key: 0xffeedd, nevoa: [.3, .06, .05] }
};
/** Velocidade da luta e das ultimates longas (Espada Cósmica 14,9 s, Seis Selos 15,5 s) em relação à duração do jogo. */
export const RITMO = 1.2, ULT = { cosmic: 1.65, seals: 1.95 };
/** Pool fixo de NPCs: o maior teto simultâneo (5) + margem para quem ainda se desfaz. */
export const NPC_BUDGET = 10;
export const TITLE = 'A Batalha Contra\nos 7 Pecados Capitais', TITLE_P = 'A Batalha\nContra os 7\nPecados Capitais';
// instantes de golpe (s do clipe) medidos no QA da abertura; o arco nasce no instante e acerta quem está no alcance
const HITS = { Triple_Combo_Attack: [1.1, 2.25, 3.3], Axe_Spin_Attack: [1.0, 1.45], Double_Blade_Spin: [1.3, 2.4, 3.6], Weapon_Combo: [1.15, 1.95, 3.0], Double_Combo_Attack: [1.0, 1.7], Attack: [1.2] };
const C1 = [-6, -6], C2 = [6, -12], C3 = [-4, -24], C4 = [0, -6], C5 = [5, -30];
const AURAS = [0x8a2a26, 0x56647a, 0x857236]; // três famílias de recorte, baixa intensidade

export async function createBattle(ctx) {
  const { T, scene, camera, renderer, keep, url, base, loader, low, reduced, state, byId, kit, FX, explosions, smears, loadActor, play, updateWeapons, placeMoon, skyU, groundU } = ctx;
  const { clamp, lerp, smooth, hash, silhouetteMaterial } = kit;
  const imp = f => import(url(f)); // mesmo token de build da abertura: nunca um módulo de VFX vindo de cache antigo
  const B = { ready: false, t: 0, seg: '', fired: new Set(), npcs: [], g2: null, trauma: 0, qaCam: null, portrait: false, title: null, telemetry: { maxNpcs: 0 } };
  const field = new T.Group(); field.visible = false; scene.add(field);
  const _v = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3(), _q = new T.Quaternion(), _m = new T.Matrix4(), _s = new T.Vector3(), _e = new T.Euler(), _c = new T.Color();

  /* ================= cenário ================= */
  const envMat = keep(silhouetteMaterial(T, 0x8a6a50, [0, 1], .22, { color: 0x060404 }));
  const mono = (() => { // espada monumental: lâmina afilada com nervura, guarda, punho e pomo — uma única malha
    const blade = new T.BoxGeometry(1, 1, 1, 2, 10, 1), p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5, tap = 1 - Math.pow(y, 1.5) * .94; p.setXYZ(i, p.getX(i) * 1.7 * tap, -y * 21, p.getZ(i) * .34 * tap * (Math.abs(p.getX(i)) < .01 ? 1.6 : 1)); }
    blade.computeVertexNormals();
    const guard = new T.BoxGeometry(6.4, .75, 1, 6, 1, 1), gp = guard.attributes.position; for (let i = 0; i < gp.count; i++) gp.setY(i, gp.getY(i) - Math.pow(Math.abs(gp.getX(i)) / 3.2, 2) * .55); guard.computeVertexNormals();
    const grip = new T.CylinderGeometry(.3, .34, 3.6, 8).translate(0, 2.15, 0), pom = new T.SphereGeometry(.62, 10, 8).translate(0, 4.3, 0);
    const g = keep(mergeGeometries([blade.toNonIndexed(), guard.toNonIndexed(), grip.toNonIndexed(), pom.toNonIndexed()])); [blade, guard, grip, pom].forEach(x => x.dispose());
    const m = new T.Mesh(g, envMat); m.position.set(-9, 17.5, -78); m.rotation.set(.05, .3, -.1); m.frustumCulled = false; field.add(m); return m; })();
  const mound = new T.Mesh(keep(new T.IcosahedronGeometry(1, 2).scale(9, 2.2, 6)), envMat); mound.position.set(-9, -.6, -78); field.add(mound);
  /* armas fincadas, escudos partidos, elmos, ossos discretos e montes: InstancedMesh (geometria estática compartilhada) */
  function scatter(geo, n, place) { const im = new T.InstancedMesh(keep(geo), envMat, n); im.frustumCulled = false; const o = new T.Object3D(); for (let i = 0; i < n; i++) { place(o, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } field.add(im); return im; }
  const clearOf = (x, z, r = 4.2) => [C1, C2, C3, C4, C5, [0, 3]].every(([cx, cz]) => Math.hypot(x - cx, z - cz) > r);
  const ORBIT = 16; // MOD 377: a câmera da luta orbita até ~15 m — árvores e montes ficam fora desse raio (nada atravessa a lente)
  const spot = (i, rMin, rMax, seed, clr = 4.2) => { for (let k = 0; k < 40; k++) { const a = hash(i * 7.1 + seed + k) * 6.283, r = rMin + hash(i * 3.3 + seed * 2 + k) * (rMax - rMin), x = Math.cos(a) * r * 1.4, z = -14 + Math.sin(a) * r; if (clearOf(x, z, clr)) return [x, z]; } return [rMax * 1.6 + 20, -14 - rMax - 20]; };
  const swordGeo = (() => { const bl = new T.BoxGeometry(.11, 1.25, .025, 1, 4, 1), p = bl.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .625; p.setX(i, p.getX(i) * (1 - Math.pow(y / 1.25, 3) * .9)); } bl.translate(0, .625, 0);
    const gd = new T.BoxGeometry(.46, .05, .07).translate(0, 1.27, 0), gr = new T.CylinderGeometry(.022, .026, .3, 6).translate(0, 1.45, 0); const g = mergeGeometries([bl.toNonIndexed(), gd.toNonIndexed(), gr.toNonIndexed()]); [bl, gd, gr].forEach(x => x.dispose()); g.rotateX(Math.PI); g.translate(0, 1.6, 0); return g; })();
  scatter(swordGeo, low ? 22 : 36, (o, i) => { const [x, z] = spot(i, 3, 36, 1, 9.5); o.position.set(x, -.25 - hash(i) * .35, z); o.rotation.set((hash(i + 3) - .5) * .5, hash(i + 5) * 6.28, (hash(i + 9) - .5) * .5); o.scale.setScalar(.85 + hash(i + 11) * .5); });
  scatter(new T.CylinderGeometry(.42, .42, .06, 14, 1, false, 0, Math.PI * 1.3), low ? 8 : 14, (o, i) => { const [x, z] = spot(i, 2.5, 22, 2); o.position.set(x, .08, z); o.rotation.set((hash(i + 1) - .5) * 1.1 + .2, hash(i + 2) * 6.28, (hash(i + 4) - .5) * .9); o.scale.setScalar(.8 + hash(i + 6) * .5); });
  scatter(new T.SphereGeometry(.19, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), low ? 6 : 10, (o, i) => { const [x, z] = spot(i, 2.5, 20, 3); o.position.set(x, .02, z); o.rotation.set(hash(i + 7) * 2.6, hash(i + 8) * 6.28, hash(i + 2) * 1.2); });
  scatter(new T.CapsuleGeometry(.025, .42, 2, 5), low ? 5 : 8, (o, i) => { const [x, z] = spot(i, 3, 18, 4); o.position.set(x, .03, z); o.rotation.set(Math.PI / 2, 0, hash(i + 3) * 6.28); });
  scatter(new T.IcosahedronGeometry(1, 1), 12, (o, i) => { const [x, z] = spot(i, 9, 40, 5, ORBIT + 5); o.position.set(x, -.35, z - 6); o.scale.set(2 + hash(i) * 3, .35 + hash(i + 1) * .7, 1.5 + hash(i + 2) * 2.5); o.rotation.y = hash(i + 4) * 6.28; });
  /* árvores mortas: uma geometria de galhos recursiva, instanciada */
  const treeGeo = (() => { const parts = []; const rec = (p, dir, len, r, depth) => { const c = new T.CylinderGeometry(r * .62, r, len, 5, 1); c.translate(0, len / 2, 0); _q.setFromUnitVectors(_v.set(0, 1, 0), dir); c.applyQuaternion(_q); c.translate(p.x, p.y, p.z); parts.push(c.toNonIndexed()); c.dispose();
      if (depth <= 0) return; const end = p.clone().addScaledVector(dir, len); const n = depth > 2 ? 2 : 3; for (let i = 0; i < n; i++) { const d = dir.clone().applyAxisAngle(_v2.set(1, 0, 0), (hash(depth * 9 + i) - .5) * 1.5).applyAxisAngle(_v3.set(0, 1, 0), i * 2.4 + depth).normalize(); d.y = Math.max(.15, d.y); d.normalize(); rec(end, d, len * (.62 + hash(i + depth) * .15), r * .6, depth - 1); } };
    rec(new T.Vector3(), new T.Vector3(.05, 1, 0).normalize(), 2.6, .2, 4); const g = mergeGeometries(parts); parts.forEach(x => x.dispose()); return g; })();
  scatter(treeGeo, 6, (o, i) => { const [x, z] = spot(i, 10, 40, 6, ORBIT + 4); o.position.set(x, 0, z - 4); o.rotation.set((hash(i) - .5) * .2, hash(i + 1) * 6.28, (hash(i + 2) - .5) * .25); o.scale.setScalar(1.1 + hash(i + 3) * .9); });
  /* bandeiras rasgadas: mastro + pano com onda no vértice (instanciado) */
  const FLAG_V = `attribute float aSeed; uniform float uT; varying vec2 vUv; varying float vS; void main(){ vUv=uv; vS=aSeed; vec3 p=position; float k=uv.x;
    p.z+=sin(k*5.-uT*2.2+aSeed*9.)*.22*k+sin(k*11.-uT*3.7+aSeed*4.)*.06*k; p.y-=k*k*.35+sin(uT*1.3+aSeed*7.)*.08*k; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.); }`;
  const FLAG_F = `${kit.NOISE} uniform vec3 uCol; varying vec2 vUv; varying float vS; void main(){ vec2 p=vUv; float n=fbm(p*vec2(6.,4.)+vS*13.);
    float edge=p.x+(n-.5)*.55+.18*fbm(p*vec2(2.,9.)+vS); if(edge>.92) discard; if(fbm(p*9.+vS*5.)>.66&&p.x>.25) discard;
    float fold=.6+.4*sin(p.x*14.+n*5.); vec3 c=uCol*fold*(.55+.45*p.y); gl_FragColor=vec4(c,1.); }`;
  const flagU = { uT: { value: 0 }, uCol: { value: new T.Color(0x1d0507) } }, NF = 7, flagGeo = keep(new T.PlaneGeometry(2.7, 1.5, 18, 6).translate(1.35, -.75, 0)); const fs = new Float32Array(NF); for (let i = 0; i < NF; i++) fs[i] = hash(i * 5.3);
  flagGeo.setAttribute('aSeed', new T.InstancedBufferAttribute(fs, 1));
  const flags = new T.InstancedMesh(flagGeo, keep(new T.ShaderMaterial({ uniforms: flagU, vertexShader: FLAG_V, fragmentShader: FLAG_F, side: T.DoubleSide })), NF); flags.frustumCulled = false; field.add(flags);
  const poles = new T.InstancedMesh(keep(new T.CylinderGeometry(.045, .06, 5.4, 5).translate(0, 2.7, 0)), envMat, NF); poles.frustumCulled = false; field.add(poles);
  { const o = new T.Object3D(); const spots = [[-17, -1], [15.5, -2], [-18, -14], [25, -14], [-16, -34], [17, -36], [-5, -42]]; spots.forEach(([x, z], i) => { const tilt = (hash(i) - .5) * .4;
      o.position.set(x, 0, z); o.rotation.set(0, hash(i + 2) * 1.2 - .6, tilt); o.scale.setScalar(1); o.updateMatrix(); poles.setMatrixAt(i, o.matrix);
      o.position.set(x - Math.sin(tilt) * 5.1, Math.cos(tilt) * 5.1, z); o.rotation.set(0, hash(i + 2) * 1.2 - .6 + .4, tilt); o.updateMatrix(); flags.setMatrixAt(i, o.matrix); }); }
  /* névoa vermelha baixa e distante (atrás dos combates; nunca cobre os personagens) */
  const MIST_F = `${kit.NOISE} uniform float uT,uSeed,uA; uniform vec3 uCor; varying vec2 vUv; void main(){ vec2 p=vUv*2.-1.; float n=fbm(vec2(p.x*2.2+uT*.03+uSeed,p.y*1.6));
    float a=smoothstep(1.,.2,abs(p.y)+(n-.5)*.6)*smoothstep(1.,.6,abs(p.x))*uA*(.55+.45*n); if(a<.01) discard; gl_FragColor=vec4(uCor*(.6+.5*n),a); }`;
  const nevoaU = { value: new T.Vector3(.38, .05, .035) };
  const mists = [[-14, 2.2, -34, 46, 6], [16, 2.6, -44, 52, 7], [0, 1.6, -26, 40, 4.5], [-4, 3.4, -58, 70, 9]].map(([x, y, z, w, h], i) => { const m = new T.Mesh(ctx.curtains[0].geometry, keep(new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uSeed: { value: i * 3.7 }, uA: { value: .5 }, uCor: nevoaU },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.); mv.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); gl_Position=projectionMatrix*mv; }', fragmentShader: MIST_F, transparent: true, depthWrite: false, fog: false })));
    m.position.set(x, y, z); m.scale.set(w, h, 1); m.renderOrder = -2; m.frustumCulled = false; field.add(m); return m; });

  /* ================= NPCs: pool fixo ================= */
  const npcFile = 'npc-adulto-silhueta.glb';
  const gripQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
  /* Mod 438 (C6): soldados COM TEXTURA (rosto e roupa do morador Meshy do jogo, cor da tropa) e equipamento modelado
     (loading-gear3d.js). Se o GLB texturizado falhar, a silhueta antiga segue como reserva. */
  const GEAR = buildGear(T, mergeGeometries); for (const p of [GEAR.sword, ...GEAR.spears, ...GEAR.shields, ...GEAR.belts, GEAR.helms.nasal, GEAR.helms.kettle, GEAR.helms.coif, GEAR.pauldron]) { if (p.metal) keep(p.metal); if (p.organic) keep(p.organic); }
  const _a = new T.Vector3(), _b = new T.Vector3(), _f = new T.Vector3(), _u = new T.Vector3(), _r = new T.Vector3(), _bm = new T.Matrix4();
  /** Encaixa a peça pelo mundo (posição, eixos Y/Z e escala no pose de repouso) e prende ao osso mantendo o encaixe. */
  function fit(bone, obj, pos, up, fwd, scale) { _r.crossVectors(up, fwd).normalize(); _f.crossVectors(_r, up).normalize(); _bm.makeBasis(_r, up, _f); obj.quaternion.setFromRotationMatrix(_bm); obj.position.copy(pos); if (scale.isVector3) obj.scale.copy(scale); else obj.scale.setScalar(scale); obj.updateMatrix(); bone.attach(obj); }
  function dress(a, i, leader) {
    const L = loadout(i, leader, hash, low), troop = TROOPS[L.troop], mats = { metal: keep(gearMaterial(T, { metal: true, dis: a.mat.userData.dis, hit: a.mat.userData.hit })), organic: keep(gearMaterial(T, { dis: a.mat.userData.dis, hit: a.mat.userData.hit })) };
    if (a.mat.userData.cloth) a.mat.userData.cloth.value.setHex(troop.cloth);
    a.model.updateMatrixWorld(true); const b = a.bones, gear = [];
    const hand = b.RightHand; let prop = null;
    if (hand) { prop = gearMesh(T, L.weapon === 'spear' ? GEAR.spears[L.troop] : GEAR.sword, mats); prop.quaternion.copy(gripQ); const hs = hand.getWorldScale(_v).x; prop.scale.setScalar(1 / hs); prop.position.set(0, .06 / hs, 0); hand.add(prop); }
    if (L.belt && b.Hips && b.LeftUpperLeg && b.RightUpperLeg) { b.LeftUpperLeg.getWorldPosition(_a); b.RightUpperLeg.getWorldPosition(_b); const hw = _a.distanceTo(_b); b.Hips.getWorldPosition(_v3); _r.subVectors(_b, _a).setY(0).normalize();
      const fw = new T.Vector3().crossVectors(_r, new T.Vector3(0, 1, 0)).normalize(); if (b.headfront && b.Head) { b.headfront.getWorldPosition(_f); b.Head.getWorldPosition(_u); if (_f.sub(_u).dot(fw) < 0) fw.negate(); }
      const bt = gearMesh(T, GEAR.belts[L.troop], mats); fit(b.Hips, bt, _v3.clone().addScaledVector(new T.Vector3(0, 1, 0), hw * .55), new T.Vector3(0, 1, 0), fw, new T.Vector3(hw * 1.02, hw * .9, hw * .78)); gear.push(bt); }
    if (L.head !== 'bare' && b.Head && b.HeadEnd) { b.Head.getWorldPosition(_a); b.HeadEnd.getWorldPosition(_b); const h = _a.distanceTo(_b); _u.subVectors(_b, _a).normalize();
      if (b.headfront) b.headfront.getWorldPosition(_f).sub(_a); else _f.set(Math.sin(a.holder.rotation.y), 0, Math.cos(a.holder.rotation.y)); _f.addScaledVector(_u, -_f.dot(_u)).normalize();
      const helm = gearMesh(T, GEAR.helms[L.head], mats); fit(b.Head, helm, _v.copy(_a).addScaledVector(_u, h * .5).addScaledVector(_f, -h * .04), _u.clone(), _f.clone(), h * .5); gear.push(helm); }
    if (L.shield && b.LeftLowerArm && b.LeftHand) { b.LeftLowerArm.getWorldPosition(_a); b.LeftHand.getWorldPosition(_b); _u.subVectors(_b, _a).normalize(); (b.UpperChest || b.Chest).getWorldPosition(_v3);
      _f.subVectors(_a, _v3).setY(0); _f.addScaledVector(_u, -_f.dot(_u)).normalize(); const sh = gearMesh(T, GEAR.shields[L.troop], mats);
      fit(b.LeftLowerArm, sh, _v.lerpVectors(_a, _b, .5).addScaledVector(_f, .055), _u.clone(), _f.clone(), 1); gear.push(sh); }
    if (L.pauldrons) for (const side of ['Left', 'Right']) { const up = b[side + 'UpperArm']; if (!up) continue; up.getWorldPosition(_a); (b.UpperChest || b.Chest).getWorldPosition(_v3); _r.subVectors(_a, _v3).setY(0).normalize();
      const pd = gearMesh(T, GEAR.pauldron, mats); const o = new T.Vector3(0, 1, 0); fit(up, pd, _v.copy(_a).addScaledVector(o, .03), o, _f.set(0, 0, 0).crossVectors(o, _r).multiplyScalar(side === 'Left' ? 1 : -1).normalize(), 1);
      if (side === 'Right') pd.scale.x *= -1; gear.push(pd); }
    return { prop, gear, L };
  }
  async function loadNpcs() {
    if (ctx.filme) return loadGuerreiros();
    let file = 'npc-guerreiro.glb', textured = true;
    let first = await loadActor({ id: 'npc0', file, h: 1.84, rim: AURAS[0], rimK: .3, rimDir: [1, .4] }, { npc: true, dissolve: true, textured }).catch(() => null);
    if (!first && !state.disposed) { file = npcFile; textured = false; first = await loadActor({ id: 'npc0', file, h: 1.84, rim: AURAS[0], rimK: .3, rimDir: [1, .4] }, { npc: true, dissolve: true }); } if (!first) return;
    for (let i = 0; i < NPC_BUDGET; i++) {
      const leader = i % 5 === 4, def = { id: 'npc' + i, file, h: leader ? 2.08 : 1.66 + hash(i * 3.7) * .26, rim: AURAS[i % 3], rimK: leader ? .42 : .26 + hash(i) * .1, rimDir: [i % 2 ? 1 : -1, .4] };
      if (i && i % 2 === 0) await new Promise(r => (globalThis.requestAnimationFrame || setTimeout)(r)); // MOD 377: lotes de 2 clones por quadro — a marcha segue fluida
      const a = i === 0 ? first : await loadActor(def, { npc: true, dissolve: true, src: first.gltf, clone: true, mill: false, textured }); if (!a) return; if (i === 0) { a.mat.userData.rim.value.setHex(def.rim); }
      a.holder.visible = false; a.mode = 'battle';
      const { prop, L } = dress(a, i, leader), kind = L.weapon;
      B.npcs.push({ a, i, leader, kind, prop, troop: L.troop, shield: L.shield, on: false, st: 'idle', t: 0, tgt: new T.Vector3(), speed: 0, face: null, dis: -1, kb: new T.Vector3(), leap: null, yaw: 0, hp: 1, vst: '', gen: -1 });
    }
  }
  /* Mod 484 — no filme, quem enfrenta os Pecados é uma ordem de armadura e capa: o corpo de armadura que o jogo já tem
     (Protagonista.glb), as espadas do jogo e os golpes, rolamentos e saltos do herói levados para esse esqueleto
     (tools/abertura/soldado-clipes.glb, feito por tools/cobradores/clipes-armadura.cjs). */
  const TINTA = [0xf4ecdc, 0x7fa3dd, 0xe0a24e], OSSO = { Spine1: 'Chest', Spine2: 'UpperChest', LeftArm: 'LeftUpperArm', RightArm: 'RightUpperArm', LeftForeArm: 'LeftLowerArm', RightForeArm: 'RightLowerArm', LeftUpLeg: 'LeftUpperLeg', RightUpLeg: 'RightUpperLeg', LeftLeg: 'LeftLowerLeg', RightLeg: 'RightLowerLeg', LeftToeBase: 'LeftToes', RightToeBase: 'RightToes' };
  async function loadGuerreiros() {
    const [corpo, golpes, gotica, dragao, cob] = await Promise.all([loader.loadAsync(url('Protagonista.glb')), loader.loadAsync(url('tools/abertura/soldado-clipes.glb')), loader.loadAsync(url('EspadaGotica.glb')), loader.loadAsync(url('EspadaDragao.glb')), imp('./cobradores3d.js')]);
    const nome = n => { const k = n.replace(/^mixamorig:?/, ''); return OSSO[k] || k; };
    corpo.scene.traverse(o => { if (o.isBone) o.name = nome(o.name); });
    const kip = corpo.animations.find(c => c.name === 'Kip Up'); corpo.animations = [...golpes.animations, kip].filter(Boolean);
    for (const c of corpo.animations) for (const t of c.tracks) { const i = t.name.lastIndexOf('.'); t.name = nome(t.name.slice(0, i)) + t.name.slice(i); }
    for (let i = 0; i < NPC_BUDGET; i++) { const leader = i % 5 === 4;
      const a = await loadActor({ id: 'npc' + i, file: 'guerreiro', h: leader ? 2.02 : 1.78 + hash(i * 3.7) * .12, rim: TINTA[i % 3], rimK: .5, rimDir: [i % 2 ? 1 : -1, .4] }, { npc: true, dissolve: true, src: corpo, clone: true, mill: false, textured: true }); if (!a) return;
      a.mat.color.setHex(TINTA[i % 3]); a.mat.userData.clothK.value = 0; a.holder.visible = false; a.mode = 'battle'; a.y0 = a.model.position.y;
      const e = i % 2 ? [dragao.scene, { cabo: .29, lamina: [.92, 1.97], tam: .62, aco: [1.5, 1.6, 1.8], brilho: .5 }] : [gotica.scene, { cabo: .28, lamina: [.8, 1.97], tam: .62, aco: [1.6, 1.55, 1.5], brilho: .5 }];
      const g = cob.armaCobrador(T, a.model, e[0], e[1]), fio = g && [g.getObjectByName('fio-base'), g.getObjectByName('fio-ponta')];
      B.npcs.push({ a, i, leader, kind: 'sword', prop: g, fio, troop: i % 3, on: false, st: 'idle', t: 0, tgt: new T.Vector3(), speed: 0, face: null, dis: -1, kb: new T.Vector3(), leap: null, yaw: 0, hp: 1, vst: '', gen: -1 }); }
  }
  /** Os golpes do herói andam sozinhos: prende o quadril em cima da posição da luta (no salto, também a altura). */
  function prende(v, st) { const a = v.a, h = a.bones.Hips; if (!v.fio || !h) return; a.model.position.set(0, a.y0, 0); a.holder.updateMatrixWorld(true); h.getWorldPosition(_v); a.holder.worldToLocal(_v); a.model.position.x = -_v.x; a.model.position.z = -_v.z; if (st === 'airborne') a.model.position.y += .56 * a.H - _v.y; a.holder.updateMatrixWorld(true); }
  /** Clipe de cada estado no filme: [nome, começo, velocidade]; o começo faz o corte cair no instante em que a luta conta o golpe. */
  const GOLPES = [['Weapon_Combo', .62, 1], ['Triple_Combo_Attack', .55, 1], ['Weapon_Combo_1', .62, 1], ['Skill_03', .1, 1]];
  function clipeGuerreiro(n, i) { const k = n.gen * 7 + i * 3;
    switch (n.st) {
      case 'approach': case 'chase': return ['Running', 0, 1.15]; case 'circle': return ['Walking', 0, .9];
      case 'attack': return GOLPES[k % 4]; case 'combo': return GOLPES[k % 3]; case 'defend': return ['Combat_Stance', .2, .6];
      case 'evade': return k % 2 ? ['Roll_Dodge_1', .15, 1.9] : ['Quick_Step_and_Spin_Dodge', .1, 1.7]; case 'airborne': return n.intercept ? ['_360_Power_Spin_Jump', .75, 1.5] : ['Jump_Over_Obstacle_2', .1, .85];
      case 'down': return ['Dead', .55, 1.5]; case 'arise': return ['Kip Up', .1, 1.1]; case 'defeated': return ['Dead', .5, 1.3]; default: return ['_01a1b3e6_e46e_7367_9007_2e104dc2e6b7', .1, 1.7]; } }
  const npcFree = () => B.npcs.find(n => !n.on);
  function spawn(x, z, yaw, anim = 'Alert', from = Math.random() * 2) { if (ctx.filme && anim === 'Alert') anim = 'Combat_Stance';
    const n = npcFree(); if (!n) return null; const a = n.a; n.on = true; n.st = 'idle'; n.t = 0; n.dis = -1; n.leap = null; n.kb.set(0, 0, 0); n.face = null; n.hp = 1;
    a.holder.visible = true; a.holder.position.set(x, 0, z); a.holder.rotation.set(0, yaw, 0); n.yaw = yaw; a.mat.userData.dis.value = 0; a.mixer.stopAllAction(); a.act = null;
    const act = play(a, anim, { fade: 0, loop: anim !== 'falling_down', from }); return n;
  }
  function moveTo(n, x, z, run = false) { if (!n || !n.on || n.dis >= 0) return; n.st = 'move'; n.tgt.set(x, 0, z); n.speed = run ? 3.1 : 1.15; play(n.a, run ? 'Running' : 'Walking', { fade: .2, loop: true }); const c = n.a.clips[run ? 'Running' : 'Walking'], nat = (c.userData && c.userData.natural || 0) * n.a.unit; n.a.act.timeScale = nat > .05 ? clamp(n.speed / nat, .6, 1.6) : 1; } // passada casada com o deslocamento
  function attackAnim(n, from = .3) { if (!n || !n.on || n.dis >= 0) return; n.st = 'attack'; play(n.a, 'Triple_Combo_Attack', { fade: .15, loop: true, from }); }
  function leapAt(n, x, y, z, dur = 1.1) { if (!n || !n.on || n.dis >= 0) return; const p = n.a.holder.position; n.st = 'leap'; n.leap = { from: p.clone(), to: new T.Vector3(x, y, z), t: 0, dur }; const a = play(n.a, 'Regular_Jump', { fade: .1, from: .35 }); if (a) a.timeScale = 1.1; }
  /** Derrota sem sangue: tranco para trás, queda inteira e o corpo se desfaz em brasas pela borda. */
  function strike(n, fx, fz, power = 1) {
    if (!n || !n.on || n.dis >= 0) return; const p = n.a.holder.position; n.dis = 0; n.st = 'hit'; _v.set(p.x - fx, 0, p.z - fz).normalize(); n.kb.copy(_v).multiplyScalar(2.6 * power);
    n.face = Math.atan2(-_v.x, -_v.z); play(n.a, 'falling_down', { fade: .08, from: .5 }); ember(p.x, 1.1, p.z, 10);
  }
  function npcUpdate(n, dt) {
    const a = n.a, p = a.holder.position; n.t += dt;
    if (n.st === 'move') { _v.subVectors(n.tgt, p); const d = _v.length(); if (d < .08) { n.st = 'idle'; play(a, 'Alert', { fade: .3, loop: true }); } else { _v.multiplyScalar(1 / d); p.addScaledVector(_v, Math.min(d, n.speed * dt)); n.face = Math.atan2(_v.x, _v.z); } }
    if (n.st === 'leap' && n.leap) { const L = n.leap; L.t += dt; const k = clamp(L.t / L.dur, 0, 1); p.lerpVectors(L.from, L.to, k); p.y = L.from.y + (L.to.y - L.from.y) * k + Math.sin(Math.PI * Math.min(1, k * 1.15)) * 1.6; n.face = Math.atan2(L.to.x - L.from.x, L.to.z - L.from.z); }
    if (n.dis >= 0) { n.dis += dt; p.addScaledVector(n.kb, dt); n.kb.multiplyScalar(Math.max(0, 1 - dt * 3.2)); if (p.y > 0) p.y = Math.max(0, p.y - dt * 3.5); a.mat.userData.dis.value = smooth((n.dis - .18) / .95);
      if (n.dis > .3 && n.dis < 1.05 && Math.random() < dt * 14) ember(p.x + (Math.random() - .5) * .5, .3 + Math.random() * 1.3, p.z + (Math.random() - .5) * .5, 1);
      if (n.dis > 1.25) { n.on = false; a.holder.visible = false; a.mixer.stopAllAction(); a.act = null; } }
    if (n.face != null) { let d = n.face - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 8); a.holder.rotation.y = n.yaw; }
    a.mixer.update(dt); prende(n, '');
  }
  /* brasas/cinzas das derrotas (um Points fixo) */
  const EN = 140, eP = new Float32Array(EN * 3), eA = new Float32Array(EN), eV = new Float32Array(EN * 3), eG = keep(new T.BufferGeometry()); let eNext = 0;
  eG.setAttribute('position', new T.BufferAttribute(eP, 3).setUsage(T.DynamicDrawUsage)); eG.setAttribute('aA', new T.BufferAttribute(eA, 1).setUsage(T.DynamicDrawUsage));
  const emberPts = new T.Points(eG, keep(new T.ShaderMaterial({ uniforms: { uPix: { value: 1 } }, transparent: true, depthWrite: false, toneMapped: false, // MOD 377: poeira ESCURA (dissolução rápida), não brasas aditivas
    vertexShader: 'attribute float aA; uniform float uPix; varying float vA; void main(){ vA=aA; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPix*9./-mv.z*(.5+aA); }',
    fragmentShader: 'varying float vA; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.||vA<.01) discard; vec3 c=mix(vec3(.05,.035,.04),vec3(.55,.12,.08),smoothstep(.75,1.,vA)); gl_FragColor=vec4(c,(1.-r)*vA*.85); }' })));
  emberPts.frustumCulled = false; field.add(emberPts);
  function ember(x, y, z, n) { for (let i = 0; i < n; i++) { const k = eNext++ % EN; eP[k * 3] = x + (Math.random() - .5) * .4; eP[k * 3 + 1] = y + (Math.random() - .5) * .6; eP[k * 3 + 2] = z + (Math.random() - .5) * .4; eV[k * 3] = (Math.random() - .5) * .6; eV[k * 3 + 1] = .6 + Math.random() * 1.2; eV[k * 3 + 2] = (Math.random() - .5) * .6; eA[k] = 1; } }
  function emberUpdate(dt) { for (let k = 0; k < EN; k++) { if (eA[k] <= 0) continue; eP[k * 3] += eV[k * 3] * dt + Math.sin(B.t * 3 + k) * .2 * dt; eP[k * 3 + 1] += eV[k * 3 + 1] * dt; eP[k * 3 + 2] += eV[k * 3 + 2] * dt; eA[k] = Math.max(0, eA[k] - dt * .55); } eG.attributes.position.needsUpdate = true; eG.attributes.aA.needsUpdate = true; }

  /* ================= VFX originais dos Bispos ================= */
  const [judgeM, cosmicM, swordM, sealsM, sealsVfxM, coronaM, wavesM, slashM] = await Promise.all([imp('./vhazrael-judgment-vfx3d.js'), imp('./vorgazhek-ultimate3d.js'), imp('./vorgazhek-cosmic-sword3d.js'), imp('./zarkhael-six-seals-ultimate3d.js'), imp('./zarkhael-six-seals-vfx3d.js'), imp('./greed-ultimate-corona3d.js'), imp('./loading-waves3d.js'), imp('./slash-vfx3d.js')]);
  const judge = judgeM.makeJudgmentSeal(T, field, 4.2), judgeActor = { alive: true, x: 0, y: 0, z: 0, act: null };
  // MOD 377: Espada Cósmica na duração NATIVA do jogo (14,9 s: aura → círculos → espada → impacto); só a tela branca cheia fica de fora
  const COSMIC_U = { ...cosmicM.COSMIC_ULT, whiteAt: 99 };
  const cosmicVfx = cosmicM.createCosmicUltVFX(T, field, { makeSword: () => swordM.buildCosmicSword(T, { clip: true }) }); let cosmic = null;
  const SEALS_U = sealsM.ZARK_ULT; // MOD 377: Seis Selos com tempos e alturas NATIVOS (15,5 s)
  const sealsVfx = sealsVfxM.createSixSealsVFX(T, field); let seals = null;
  // Coroa da Ganância: arena sem zona segura (a borda fica no limite), origem sob o próprio Pecado
  const CR = 13, corArena = { radius: 26, edge: 26, raioVisual: 12.5, origin: { x: 0, z: 0 } /* Mod 457: local à arena (com o centro de novo aqui, a coroa nascia 12 m atrás dela) */, normal: { x: 0, z: 1 }, walkable: () => true, safe: () => false, reach: CR + 2 };
  const corona = coronaM.createCorona(T, field, corArena, low ? 'low' : 'medium', { x: C4[0], y: 0, z: C4[1] }); const corS = { phase: 'idle', progress: 0, front: 0 }, corAnchor = new T.Vector3();

  /* ================= Ganância, fase II (asas por ossos) ================= */
  async function loadG2() {
    const g = await loader.loadAsync(url(ctx.filme ? 'NewGanancia2.glb' : 'assets/loading/ganancia2-silhueta.glb')); if (state.disposed) return;
    for (const c of g.animations) c.tracks = c.tracks.filter(t => !/^Bone_0(4[89]|5[0-9]|8[0-9]|9[0-2]|3[01])\./.test(t.name)); // asas 100 % procedurais (como gkSynthB)
    const ar = g.animations.find(c => c.name === 'Arise'); if (ar) g.animations.push(T.AnimationUtils.subclip(ar, 'GK_cast', 40, 55, 30));
    const G = byId.ganancia, def = { ...G.def, file: 'ganancia2-silhueta.glb' }; // mesmo id: mesmos olhos e recorte
    const a = await loadActor(def, { src: g, clone: false, mill: true, like: G }); if (!a) return; a.holder.visible = false; a.mode = 'battle';
    const bn = a.bones, up = bn.UpperChest, bR = bn.Bone_059, bL = bn.Bone_057; a.model.updateMatrixWorld(true);
    if (up && bR && bR.parent !== up) up.attach(bR); if (bR && bn.Bone_050 && bn.Bone_050.parent !== bR) bR.attach(bn.Bone_050); if (bL && bn.Bone_053 && bn.Bone_053.parent !== bL) bL.attach(bn.Bone_053);
    const bind = (bone, w) => { bone.updateWorldMatrix(true, false); return w.clone().applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert()).normalize(); };
    a.wings = [bR, bL].map((bone, i) => bone && { bn: bone, q0: bone.quaternion.clone(), ax: bind(bone, new T.Vector3(0, 0, 1)), up: bind(bone, new T.Vector3(0, 1, 0)), s: i ? -1 : 1 }).filter(Boolean);
    a.flapPh = 0; a.airY = 0; a.hips0 = bn.Hips ? bn.Hips.quaternion.clone() : null; B.g2 = a; // MOD 377: quadril de repouso (voo com o tronco alinhado)
  }
  function wings(a, dt, mode) { const f = mode === 'flap' ? 2.1 : mode === 'hover' ? 2.7 : .6, amp = mode === 'flap' ? .55 : mode === 'hover' ? .42 : mode === 'calmo' ? .34 : .05; a.flapPh += dt * f * Math.PI * 2;
    const beat = Math.sin(a.flapPh) * amp, spread = mode === 'fold' ? .2 : .1; for (const w of a.wings) w.bn.quaternion.copy(w.q0).multiply(_q.setFromAxisAngle(w.ax, w.s * (beat + spread * .6 + .35))).multiply(_q2.setFromAxisAngle(w.up, -w.s * (spread * .5 + Math.cos(a.flapPh) * amp * .25))); }
  const _q2 = new T.Quaternion();

  /* ================= legibilidade (MOD 377): a luta precisa ser VISTA ================= */
  // luz-chave quente pela frente/alto + céu/chão claros só no campo; corpos em cinza-escuro (não preto) para a luz revelar
  // volume e pose; recorte mais forte; névoa rala. A marcha continua em silhueta pura — aqui é combate e precisa leitura.
  const keyL = new T.DirectionalLight(0xffe2cc, 1.25); keyL.position.set(6, 14, 16); const skyL = new T.HemisphereLight(0xd08a78, 0x3a2420, .95); field.add(keyL, skyL);
  // Mod 484 — filme: sombra de verdade embaixo de cada um (a luz-chave segue o quadro) e contraluz de fogo que separa o corpo do fundo
  const contra = new T.DirectionalLight(0xff5a24, ctx.filme ? 2.6 : 0); contra.position.set(-8, 6, -20); if (ctx.filme) field.add(contra);
  if (ctx.filme) { keyL.intensity = 2.6; skyL.intensity = 1.35; keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); const c = keyL.shadow.camera; c.left = c.bottom = -11; c.right = c.top = 11; c.near = 1; c.far = 60; keyL.shadow.bias = -.0006; keyL.shadow.normalBias = .03; field.add(keyL.target);
    const chao = new T.Mesh(keep(new T.PlaneGeometry(80, 80).rotateX(-Math.PI / 2)), keep(new T.ShadowMaterial({ opacity: .62, color: 0x120404 }))); chao.position.y = .008; chao.receiveShadow = true; chao.renderOrder = -1; field.add(chao); B.chao = chao; }
  function luzNoQuadro() { if (!ctx.filme) return; keyL.target.position.set(cam.look.x, 0, cam.look.z); const L = Math.hypot(cam.pos.x - cam.look.x, cam.pos.z - cam.look.z) || 1, dx = (cam.pos.x - cam.look.x) / L, dz = (cam.pos.z - cam.look.z) / L; /* luz de estúdio: chave a 45° da lente, contraluz sempre atrás de quem luta */
    keyL.position.set(cam.look.x + (dx * .7 - dz * .75) * 15, 14, cam.look.z + (dz * .7 + dx * .75) * 15); contra.position.set(cam.look.x - dx * 17 + dz * 6, 8, cam.look.z - dz * 17 - dx * 6); B.chao.position.x = cam.look.x; B.chao.position.z = cam.look.z; }
  const lifted = new Map();
  function readable(on) { const mats = new Set(); for (const id of ['ganancia', 'bispo1', 'bispo2', 'bispo3', 'bispo4']) { const a = byId[id]; if (a) { mats.add(a.mat); for (const w of a.weapons) { if (w.mat) mats.add(w.mat); if (ctx.filme && w.real) w.real(on); } } }
    if (B.g2) mats.add(B.g2.mat); for (const n of B.npcs) if (!n.a.mat.map) mats.add(n.a.mat); // Mod 438: soldado texturizado mantém a cor da textura (só o recorte sobe)
    for (const n of B.npcs) if (n.a.mat.map) n.a.mat.userData.rimK.value = on ? .38 : .26;
    const fam = new Map(B.npcs.map(n => [n.a.mat, [0x40302c, 0x2c3440, 0x40382a][n.i % 3]])); // NPCs: três famílias com tom próprio (couro, aço, bronze)
    for (const m of mats) { if (!m || !m.color) continue; if (m.map && !fam.has(m)) { m.color.setHex(on ? 0xffffff : 0x030304); if (m.userData.rimK) { if (!lifted.has(m)) lifted.set(m, [0, m.userData.rimK.value]); m.userData.rimK.value = on ? 1.1 : lifted.get(m)[1]; } continue; } if (on) { if (!lifted.has(m)) lifted.set(m, [m.color.getHex(), m.userData.rimK ? m.userData.rimK.value : 0]); m.color.setHex(fam.get(m) ?? 0x4a3c40); if (m.userData.rimK) m.userData.rimK.value = Math.max(.6, lifted.get(m)[1] * 2.2); }
      else if (lifted.has(m)) { const [c, k] = lifted.get(m); m.color.setHex(c); if (m.userData.rimK) m.userData.rimK.value = k; } }
    if (!on) lifted.clear(); groundU.uLift.value = on ? 1 : 0; renderer.toneMappingExposure = on ? 1.3 : 1.08; }

  /* ================= controle dos antagonistas ================= */
  const ids = ['ganancia', 'bispo1', 'bispo2', 'bispo3', 'bispo4'];
  function stage(id, x, z, yaw, clip, opts = {}) { const a = byId[id]; if (!a) return null; a.mode = 'battle'; a.holder.visible = true; a.holder.position.set(x, opts.y || 0, z); a.holder.rotation.set(0, yaw, 0); a.model.rotation.x = 0;
    for (const w of a.weapons) { w.boneWant = 1; if (opts.snap !== false) w.bone = 1; w.root.visible = true; } a.mixer.stopAllAction(); a.act = null;
    if (clip) { const act = play(a, clip, { fade: 0, loop: !!opts.loop, from: opts.from || 0 }); if (act && opts.speed != null) act.timeScale = opts.speed; } return a; }
  function hide(id) { const a = byId[id]; if (!a) return; a.holder.visible = false; for (const w of a.weapons) w.root.visible = false; }

  /* ================= ondas (MOD 377): IA em loading-waves3d.js, VFX ORIGINAIS do jogo (slash-vfx3d.js) ================= */
  // rastros/impactos do combate real: cada chefe com o seu estilo; NPCs pelo tipo de arma (espada, lança, mãos)
  const slash = slashM.createSlashVFX(T, field, { slashes: low ? 8 : 12, sparks: low ? 140 : 220, stars: 8, waves: 2 });
  const NPC_STYLE = { sword: 'prota', spear: 'dash' }; // Mod 438: aço humano (rastro claro), não o vermelho dos demônios
  const NCLIP = { approach: 'Running', chase: 'Running', circle: 'Walking', attack: 'Triple_Combo_Attack', combo: 'Triple_Combo_Attack', defend: 'Alert', evade: 'Running', airborne: 'Regular_Jump', recover: 'Alert', down: 'falling_down', arise: 'Arise', defeated: 'falling_down' };
  /* Mod 438: no salto o chefe gira a arma no ar (o golpe aéreo sai no ápice) */
  const AIR_CLIP = { bispo1: ['Axe_Spin_Attack', .3], bispo2: ['Double_Blade_Spin', 1.0], bispo3: ['Axe_Spin_Attack', .3], bispo4: ['Idle_14', .3], ganancia: ['Weapon_Combo', .45] };
  let fight = null, fseg = null; const bv = { st: '', mrev: 0, hs: 0, slowT: 0 }, dir = { mode: 'geo', t: 0, ang: .6, until: 0, snap: true };
  // VÉRAXION: as duas espadas das sentenças (telecinéticas) — a mesma silhueta das espadas do campo, maiores
  const vxSwords = [0, 1].map(i => { const m = new T.Mesh(swordGeo, envMat); m.scale.setScalar(1.35); m.visible = false; m.frustumCulled = false; field.add(m); return { m, p: new T.Vector3(), from: new T.Vector3(), to: new T.Vector3(), tip: new T.Vector3(), base: new T.Vector3() }; });
  if (ctx.filme) { const g = await loader.loadAsync(url('EspadaVeraxion.glb')); g.scene.traverse(o => { if (!o.isMesh) return; const geo = keep(o.geometry.clone().translate(0, .747, 0)), m = keep(o.material.clone()); m.emissiveIntensity = .28; m.metalness = .35; m.roughness = .32; m.color.setHex(0x8a2430); for (const s of vxSwords) { s.m.geometry = geo; s.m.material = m; s.m.scale.setScalar(1.75); s.m.castShadow = true; s.real = true; } }); }
  const fioVx = s => s.m.localToWorld(s.base.set(0, s.real ? .7 : -1.1, 0));
  function startFight(seg) {
    const [cx, cz] = seg.arena; fight = wavesM.createWaveFight({ boss: seg.boss, seed: seg.seed, arena: { x: cx, z: cz, r: seg.boss === 'ganancia' ? 10 : 9 } }); fseg = seg; if (ctx.filme) for (let i = 0; i < 80; i++) fight.step(1 / 60); // a tropa já entra em cena perto, sem quadro vazio
    for (const n of B.npcs) { n.on = false; n.a.holder.visible = false; n.vst = ''; n.gen = -1; n.a.mixer.stopAllAction(); n.a.act = null; }
    const a = stage(seg.boss, ctx.filme ? fight.B.x : cx, ctx.filme ? fight.B.z : cz, 0, seg.boss === 'bispo4' ? 'Idle_14' : 'Walking', { loop: true, speed: .4 }); if (!ctx.filme) { fight.B.x = cx; fight.B.z = cz; } bv.st = ''; bv.mrev++;
    dir.mode = 'alto'; dir.t = 0; dir.until = 0; dir.ang = .6 + seg.from * .37; dir.snap = true; for (const s of vxSwords) s.m.visible = seg.boss === 'bispo4'; return a;
  }
  function stopFight() { if (!fight) return; fight = null; fseg = null; for (const n of B.npcs) { n.a.holder.visible = false; n.vst = ''; n.gen = -1; } for (const s of vxSwords) s.m.visible = false; }
  const weaponOf = (a, moveId) => { if (!a.weapons.length) return null; if (a.def.id === 'ganancia') return a.weapons[moveId === 'foices' ? 1 : 0]; return a.weapons[0]; };
  function bladeOf(w, base, tip) { w.w.updateWorldMatrix(true, true); w.w.localToWorld(tip.copy(w.tip)); w.w.localToWorld(base.copy(w.tip).multiplyScalar(.38)); }
  function syncBoss(dt) {
    const F = fight.B, S = fight.S, a = byId[F.id]; if (!a) return; const p = a.holder.position;
    p.x += (F.x - p.x) * Math.min(1, dt * 16); p.z += (F.z - p.z) * Math.min(1, dt * 16); p.y = F.y; let dy = F.yaw - a.holder.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.holder.rotation.y += dy * Math.min(1, dt * 12);
    if (F.st !== bv.st) { const prev = bv.st; bv.st = F.st;
      if (F.st !== 'attack' && F.st !== 'combo' && F.st !== 'airborne') { const idle = a.clips.Walking ? 'Walking' : 'Idle_14', c = F.id === 'bispo4' && F.st !== 'approach' ? 'Idle_14' : idle;
        if (!(F.st === 'recover' && (prev === 'attack' || prev === 'combo'))) { const act = play(a, c, { fade: .22, loop: true, from: .2 }); if (act) act.timeScale = F.st === 'approach' ? 1.5 : F.st === 'circle' ? .5 : F.st === 'chase' || F.st === 'evade' ? .0 : .3; } } }
    bv.flinch = Math.max(0, (bv.flinch || 0) - dt * 5);
    a.model.rotation.x += ((F.st === 'chase' || F.st === 'evade' ? .2 : F.st === 'defend' ? -.1 : F.air ? .14 : 0) - .16 * bv.flinch - a.model.rotation.x) * Math.min(1, dt * 14); // inclinação do dash/guarda/salto
    if ((F.st === 'chase' || F.st === 'evade') && a.bones.Chest) { a.bones.Chest.getWorldPosition(_v); slash.sample('dash' + F.id + bv.mrev + F.st, _v2.copy(_v).setY(_v.y - (ctx.filme ? .07 : .55)), _v3.copy(_v).setY(_v.y + (ctx.filme ? .07 : .35)), { style: 'dash', gain: ctx.filme ? .45 : .8, extend: .2 }); } else if (bv.st !== 'chase') bv.mrev += 0;
    // rastro do golpe REAL: base e ponta da arma do chefe na janela de cada golpe
    const m = F.move; if (m) m.hits.forEach((h, j) => { if (F.mt < h.t - .24 || F.mt > h.t + .05) return; const key = F.id + ':' + bv.mrev + ':' + j, style = j % 2 && S.slash2 ? S.slash2 : S.slash;
      if (h.remote) vxStrike(F, h, j, key, style); else { const w = weaponOf(a, m.id); if (w) { bladeOf(w, _v, _v2); slash.sample(key, _v, _v2, { style, gain: h.fin ? 1.15 : .85, extend: .55 }); } } });
    if (F.id === 'bispo4') vxIdle(F, dt);
  }
  // espadas de VÉRAXION: orbitam o ombro; numa sentença uma delas parte até o alvo no instante do golpe e volta
  function vxIdle(F, dt) { const a = byId.bispo4; vxSwords.forEach((s, i) => { if (s.busy) return; const ang = state.real * 1.4 + i * Math.PI; s.p.set(F.x + Math.sin(ang) * .95, 1.75 + Math.sin(state.real * 2 + i) * .12 + F.y, F.z + Math.cos(ang) * .95); s.m.position.lerp(s.p, Math.min(1, dt * 8)); s.m.rotation.set(Math.PI, ang, .2); }); }
  function vxStrike(F, h, j, key, style) { const s = vxSwords[j % 2], k = clamp((F.mt - (h.t - .24)) / .29, 0, 1); s.busy = k < 1;
    const tgt = F.target >= 0 ? fight.N[F.target] : null; if (h.arc > 6) { const ang = state.real * 9 + j * 2.1, r = h.reach * (.5 + .5 * k); s.m.position.set(F.x + Math.sin(ang) * r, 1.1, F.z + Math.cos(ang) * r); s.m.rotation.set(Math.PI / 2, ang + Math.PI / 2, 0); }
    else { const tx = tgt ? tgt.x : F.x + Math.sin(F.yaw) * h.reach, tz = tgt ? tgt.z : F.z + Math.cos(F.yaw) * h.reach; s.m.position.set(lerp(F.x, tx, k), lerp(1.9, 1.15, k), lerp(F.z, tz, k)); s.m.lookAt(tx, 1.1, tz); s.m.rotateX(Math.PI / 2); }
    s.m.updateMatrixWorld(true); s.m.localToWorld(s.tip.set(0, 0, 0)); fioVx(s); slash.sample(key, s.base, s.tip, { style, gain: .9, extend: .5 }); }
  function syncNpcs(dt) {
    let live = 0; for (let i = 0; i < B.npcs.length; i++) { const v = B.npcs[i], n = fight.N[i], a = v.a; if (!n || !n.on) { if (a.holder.visible) { a.holder.visible = false; a.mixer.stopAllAction(); a.act = null; } v.vst = ''; continue; }
      if (v.gen !== n.gen) { v.gen = n.gen; v.vst = ''; a.holder.visible = true; a.mat.userData.dis.value = 0; v.yaw = n.yaw; }
      if (ctx.filme) a.holder.visible = true;
      a.holder.position.set(n.x, n.y, n.z); let d = n.yaw - v.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); v.yaw += d * Math.min(1, dt * 10); a.holder.rotation.y = v.yaw;
      if (n.st !== v.vst) { v.vst = n.st; const gz = v.fio && clipeGuerreiro(n, i), c = gz ? gz[0] : NCLIP[n.st], one = /attack|combo|defeated|airborne|down|arise/.test(n.st) || (gz && /evade|recover/.test(n.st));
        const act = play(a, c, { fade: n.st === 'defeated' || n.st === 'down' ? .08 : .14, loop: !one, from: gz ? gz[1] : n.st === 'attack' || n.st === 'combo' ? .55 : n.st === 'defeated' || n.st === 'down' ? .5 : n.st === 'airborne' ? .3 : n.st === 'arise' ? .2 : hash(i + n.gen) * 1.5 });
        if (act) act.timeScale = gz ? gz[2] : n.st === 'circle' ? .7 : n.st === 'evade' ? 1.7 : n.st === 'defend' ? .2 : n.st === 'combo' ? 1.35 : n.st === 'recover' ? .5 : n.st === 'down' ? 1.25 : n.st === 'arise' ? Math.max(1, (a.clips.Arise ? a.clips.Arise.duration - .2 : 1) / 1.05) : 1; }
      // Mod 438: reação legível ao golpe — clarão curto no corpo e no equipamento, tranco para trás com torção
      v.flash = Math.max(0, (v.flash || 0) - dt * 9); v.jolt = Math.max(0, (v.jolt || 0) - dt * 4.5); if (a.mat.userData.hit) a.mat.userData.hit.value = v.flash;
      if (n.st === 'defeated') a.mat.userData.dis.value = smooth((n.dis - .12) / .8); else live++;
      a.model.rotation.x = (n.st === 'defend' ? -.12 : 0) - .42 * v.jolt * v.jolt; a.model.rotation.z = .22 * v.jolt * v.jolt * (i % 2 ? 1 : -1);
      if ((n.st === 'attack' || n.st === 'combo')) { const hitAt = .55 + (n.hitN || 0) * .5; if (n.t > hitAt - .2 && n.t < hitAt + .05) { const key = 'n' + i + ':' + n.gen + ':' + (n.hitN || 0);
          if (v.fio) { v.prop.updateWorldMatrix(true, true); v.fio[0].getWorldPosition(_v); v.fio[1].getWorldPosition(_v2); } else if (v.prop) { v.prop.updateWorldMatrix(true, false); v.prop.localToWorld(_v.set(0, v.kind === 'spear' ? .9 : .25, 0)); v.prop.localToWorld(_v2.set(0, v.kind === 'spear' ? 1.75 : .97, 0)); } else if (a.bones.RightHand && a.bones.RightLowerArm) { a.bones.RightLowerArm.getWorldPosition(_v); a.bones.RightHand.getWorldPosition(_v2); _v2.addScaledVector(_v3.subVectors(_v2, _v).normalize(), .25); }
          slash.sample(key, _v, _v2, { style: v.fio ? 'cobradorR' : NPC_STYLE[v.kind] || 'prota', gain: v.fio ? .6 : .26, extend: v.fio ? .15 : .08 }); } } // Mod 438: rastro fino do aço do soldado — o rastro grande fica com o chefe
      const far = low && camera.position.distanceTo(a.holder.position) > 14; if (!far || (state.frames + i) % 2 === 0) a.mixer.update(far ? dt * 2 : dt); prende(v, n.st); } // qualidade baixa: menos atualização de esqueleto ao longe, MESMO número de combatentes
    B.active = live; B.telemetry.maxNpcs = Math.max(B.telemetry.maxNpcs, live);
  }
  function onEvents(evs) { const F = fight.B, S = fight.S;
    if (ctx.filme && state.eventos) for (const e of evs) state.eventos.push([fight.id || F.id, e.type, e.kind || '', e.blocked ? 1 : 0]); // Mod 484: a gravação anota cada golpe para o som bater com a imagem
    for (const e of evs) { if (e.type === 'hit') { const vn = B.npcs[e.n]; if (vn) { vn.flash = e.blocked ? .45 : 1; vn.jolt = e.blocked ? .45 : e.kind === 'fin' ? 1 : .8; } _v.set(e.x, e.y, e.z); slash.impact(_v, _v2.set(e.x - F.x, 0, e.z - F.z).normalize(), { style: e.blocked ? 'prota' : S.slash, power: e.kind === 'fin' ? .95 : e.blocked ? .25 : .55 }); if (e.kind === 'fin') { bv.hs = Math.max(bv.hs, .07); if (fight.N[e.n].hp <= 0) bv.slowT = Math.max(bv.slowT, .22); B.trauma = Math.max(B.trauma, reduced ? .1 : .3); } }
      else if (e.type === 'defeat') { const n = fight.N[e.n]; ember(n.x, 1.0, n.z, low ? 8 : 14); }
      else if (e.type === 'bossHurt') { const a = byId[F.id], vn = B.npcs[e.n]; if (a) { (a.bones.Chest || a.bones.Spine || a.bones.Hips).getWorldPosition(_v); slash.impact(_v, _v2.set(F.x - fight.N[e.n].x, 0, F.z - fight.N[e.n].z).normalize(), { style: NPC_STYLE[vn ? vn.kind : 'sword'] || 'prota', power: .38 }); bv.flinch = 1; } } // o golpe do soldado ENTRA: faísca no chefe e ele se abala
      else if (e.type === 'knockdown') { const n = fight.N[e.n]; ember(n.x, .4, n.z, low ? 4 : 8); B.trauma = Math.max(B.trauma, reduced ? .05 : .14); }
      else if (e.type === 'npcCounter') { const vn = B.npcs[e.n]; if (vn) vn.flash = .5; }
      else if (e.type === 'parry') { const a = byId[F.id]; (a.bones.Chest || a.bones.Hips).getWorldPosition(_v); slash.impact(_v, _v2.set(0, 0, 1), { style: 'prota', power: .4 }); B.trauma = Math.max(B.trauma, .2); }
      else if (e.type === 'counter') { dir.mode = 'close'; dir.until = fight.F.t + 1.3; dir.snap = true; bv.slowT = .28; }
      else if (e.type === 'jump' && e.who === 'boss') { dir.mode = 'ar'; dir.until = fight.F.t + 1.6; dir.snap = true; const a = byId[F.id], ac = AIR_CLIP[F.id]; if (a && ac) { const act = play(a, ac[0], { fade: .1, from: ac[1] }); if (act) act.timeScale = 1.25; bv.st = 'airborne'; bv.mrev++; } }
      else if (e.type === 'airStrike') { const a = byId[F.id]; if (a) { (a.bones.Hips || a.bones.Chest).getWorldPosition(_v); slash.impact(_v, _v2.set(0, -1, 0), { style: S.slash, power: .8 }); } }
      else if (e.type === 'land') { B.trauma = Math.max(B.trauma, reduced ? .15 : .5); ember(e.x, .2, e.z, low ? 6 : 12); }
      else if (e.type === 'dash' && e.kind === 'attack' && dir.mode !== 'ar' && dir.t > .7) { dir.mode = 'dash'; dir.until = fight.F.t + 1.2; dir.t = 0; dir.snap = true; bv.mrev++; }
      else if (e.type === 'airClash') { const n = fight.N[e.n]; slash.impact(_v.set(n.x, n.y + 1.2, n.z), _v2.set(0, 1, 0), { style: S.slash, power: .5 }); }
      else if (e.type === 'bossMove') { const a = byId[F.id]; bv.mrev++; if (!a.clips[e.clip]) { const act = play(a, 'Idle_14', { fade: .15, loop: true, from: .3 }); if (act) act.timeScale = 1.6; } else { const act = play(a, e.clip, { fade: .12, from: e.from }); if (act) act.timeScale = 1; } } }
  }
  /** Mod 484 — câmera de luta: PERTO e de LADO para a linha chefe→alvo (os dois inteiros no quadro), corte a cada ~2 s ou no
   *  golpe que pede (dash, salto, contra-ataque). A cada corte mede os ângulos possíveis e fica com o que mostra o rosto do
   *  chefe sem soldado na frente da lente. */
  const PLANO = { lado: [3.5, 1.45, 40], baixo: [3.2, .45, 46], ombro: [4.1, 1.95, 38], alto: [4.3, 2.5, 42], close: [2.5, 1.5, 38], ar: [4.6, .7, 48], dash: [5.0, 1.0, 44] };
  const ORDEM = { lado: 'baixo', baixo: 'ombro', ombro: 'alto', alto: 'lado', close: 'lado', ar: 'baixo', dash: 'lado' };
  const alvoDe = F => { if (F.target >= 0 && fight.N[F.target].on) return fight.N[F.target]; let m = null, md = 99; for (const n of fight.N) if (n.on) { const d = Math.hypot(n.x - F.x, n.z - F.z); if (d < md) { md = d; m = n; } } return m; };
  function corta(F, tg, R) { const eixo = tg ? Math.atan2(tg.x - F.x, tg.z - F.z) : F.yaw; let best = dir.ang, bs = -1e9;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a); let s = 1.5 * Math.abs(Math.sin(a - eixo)) + .7 * Math.cos(a - F.yaw) + .25 * Math.cos(a) /* contraluz do céu atrás */ + .5 * Math.min(1, Math.abs(Math.atan2(Math.sin(a - dir.ang), Math.cos(a - dir.ang))));
      for (const n of fight.N) { if (!n.on || n === tg) continue; const dx = n.x - F.x, dz = n.z - F.z, k = dx * sx + dz * sz; if (k > .4 && k < R + .8 && Math.abs(dx * sz - dz * sx) < .75 + .1 * k) s -= 1.6; }
      if (s > bs) { bs = s; best = a; } } dir.ang = best; }
  function fightCam(dt) { const F = fight.B; dir.t += dt;
    if (dir.until && fight.F.t > dir.until) { dir.until = 0; dir.mode = ORDEM[dir.mode] || 'lado'; dir.t = 0; dir.snap = true; }
    if (!dir.until && dir.t > 2.1) { dir.t = 0; dir.mode = ORDEM[dir.mode] || 'lado'; dir.snap = true; }
    if (dir.t > .7 && fight.N.some(n => { if (!n.on || n === alvoDe(F)) return false; const dx = n.x - cam.pos.x, dz = n.z - cam.pos.z, ex = cam.look.x - cam.pos.x, ez = cam.look.z - cam.pos.z, L = Math.hypot(ex, ez) || 1, k = (dx * ex + dz * ez) / L; return Math.hypot(dx, dz) < 1.7 || (k > 0 && k < L * .75 && Math.abs(dx * ez - dz * ex) / L < .45); })) { dir.t = 0; dir.until = 0; dir.mode = ORDEM[dir.mode] || 'lado'; dir.snap = true; } // alguém tapou a lente: corta
    const [r0, h0, fov] = PLANO[dir.mode] || PLANO.lado, tg = alvoDe(F), sep = tg ? Math.min(4, Math.hypot(tg.x - F.x, tg.z - F.z)) : 0, R = (r0 + sep * .55) * F_(1, 1.25);
    if (dir.snap) corta(F, tg, R); else dir.ang += dt * .13;
    const mx = tg ? lerp(F.x, tg.x, .32 * Math.min(1, 3 / Math.max(1, sep))) : F.x, mz = tg ? lerp(F.z, tg.z, .32 * Math.min(1, 3 / Math.max(1, sep))) : F.z;
    _v.set(mx + Math.sin(dir.ang) * R, h0 + F.y * .25, mz + Math.cos(dir.ang) * R); _v2.set(mx, 1.2 + F.y * .62, mz);
    if (dir.snap) { cam.pos.copy(_v); cam.look.copy(_v2); dir.snap = false; } else { cam.pos.lerp(_v, 1 - Math.exp(-dt * 4.5)); cam.look.lerp(_v2, 1 - Math.exp(-dt * 9)); }
    cam.fov = F_(fov, fov + 14); }
  function runFight(dt) { if (!fight) return 1; let k = 1; if (bv.hs > 0) { bv.hs -= dt; k = .1; } else if (bv.slowT > 0) { bv.slowT -= dt; k = .35; } const fdt = dt * k * RITMO; bv.k = k * RITMO;
    onEvents(fight.step(fdt)); syncBoss(fdt); syncNpcs(fdt); return k; }

  /* ================= câmera ================= */
  const cam = { pos: new T.Vector3(), look: new T.Vector3(), fov: 40 };
  const P = () => B.portrait, F = (land, port) => (B.portrait ? port : land), F_ = F;
  function shot(px, py, pz, lx, ly, lz, fov) { cam.pos.set(px, py, pz); cam.look.set(lx, ly, lz); cam.fov = fov; }
  function lerpShot(k, a, b) { k = smooth(k); cam.pos.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); cam.look.set(lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k)); cam.fov = lerp(a[6], b[6], k); }
  const once = (key, t, bt, fn) => { if (bt >= t && !B.fired.has(key)) { B.fired.add(key); fn(); } };

  /* ================= linha do tempo ================= */
  function begin() {
    B.t = 0; B.fired.clear(); B.trauma = 0; field.visible = true; groundU.uRoad.value = 0; groundU.uScroll.value = 0; skyU.uCloud.value = 1; stopFight(); slash.clear && slash.clear();
    tom('revelacao'); scene.fog.density = .0055; if (ctx.lights) ctx.lights('battle'); readable(true);
    for (const n of B.npcs) { n.on = false; n.a.holder.visible = false; } if (B.g2) B.g2.holder.visible = false;
    // revelação: os cinco de costas, encarando o campo; a horda parada lá longe
    const xs = F([0, -2.3, -4.5, 2.3, 4.5], [0, -1.5, -2.9, 1.5, 2.9]); ids.forEach((id, i) => stage(id, xs[i], 4.2 + Math.abs(xs[i]) * .18, Math.PI, id === 'bispo4' ? 'Idle_14' : 'Walking', { loop: true, speed: 0, from: .2 + i * .1 }));
    for (let i = 0; i < 8; i++) spawn(-9 + i * 2.6 + hash(i) * .8, -16 - hash(i + 3) * 5, 0, 'Alert');
    cosmic = null; seals = null; corS.phase = 'idle'; judgeActor.act = null; judge.update(judgeActor); cosmicVfx.clear(); sealsVfx.clear(); corona.update(corS, 0, corAnchor);
    if (B.titles) for (const k in B.titles) { B.titles[k].object.visible = false; B.titles[k].set(0, 0, 0); } if (B.titles) B.title = B.portrait ? B.titles.P : B.titles.L;
  }
  function end() { field.visible = false; stopFight(); readable(false); for (const n of B.npcs) { n.on = false; n.a.holder.visible = false; } if (B.g2) B.g2.holder.visible = false; cosmicVfx.clear(); sealsVfx.clear(); corS.phase = 'idle'; corona.update(corS, 0, corAnchor); judgeActor.act = null; judge.update(judgeActor); if (B.titles) for (const k in B.titles) B.titles[k].object.visible = false;
    const G = byId.ganancia; if (G) for (const w of G.weapons) w.hand = G.bones[w.side + 'Hand']; for (const id of ids) { const a = byId[id]; if (a) { a.holder.visible = true; a.holder.position.y = 0; a.model.rotation.x = 0; for (const w of a.weapons) w.root.visible = true; } } }
  function tom(id) { const c = TONS[id] || TONS.revelacao; skyU.uSky.value.set(...c.sky); skyU.uGlow.value.set(...c.glow); nevoaU.value.set(...c.nevoa); keyL.color.setHex(c.key); contra.color.setRGB(...c.glow); scene.fog.color.setRGB(c.sky[0] * .55 + c.glow[0] * .06, c.sky[1] * .55 + c.glow[1] * .06, c.sky[2] * .55 + c.glow[2] * .06); }
  const segOf = id => SEGMENTS.find(s => s.id === id);
  /** Abre o confronto: esconde o anterior, monta a arena da onda. */
  function enter(seg, bt) { once('in:' + seg.id, seg.from, bt, () => { tom(seg.id); for (const id of ids) if (id !== seg.boss) hide(id); judgeActor.act = null; judge.update(judgeActor); cosmicVfx.clear(); cosmic = null; sealsVfx.clear(); seals = null; corS.phase = 'idle'; corona.update(corS, 0, corAnchor); if (B.g2) B.g2.holder.visible = false;
      for (const n of B.npcs) if (n.on) { n.on = false; n.a.holder.visible = false; } startFight(seg); }); }
  /** Fim da onda → a ultimate original assume: reforços param, o chefe sai da IA. */
  function toUlt(seg, bt) { once('ult:' + seg.id, seg.from + seg.fight, bt, () => { if (!fight) return; fight.stopReinforcements(); fight.hold(true); dir.mode = 'lado'; dir.until = 0; }); }

  function update(bt, dt, rdt) {
    B.t = bt; let slow = 1; const seg = !ctx.vivos && SEGMENTS.find(s => bt >= s.from && bt < s.to) || SEGMENTS[SEGMENTS.length - 1]; B.seg = seg.id;
    flagU.uT.value += dt; for (const m of mists) m.material.uniforms.uT.value = state.real;
    if (B.vivos) placeMoon(0, 48, -170, 60); else placeMoon(F(-16, -10), F(31, 36), -170, F(26, 21));
    if (seg.boss) { enter(seg, bt); toUlt(seg, bt); }
    const ft = seg.boss ? bt - seg.from : 0, inFight = !!(seg.boss && fight && ft < seg.fight);
    if (fight && fseg === seg) { runFight(dt); if (inFight) fightCam(dt); } // Mod 484: a pausa do golpe já freia a luta aqui dentro; frear também o relógio da cena esticava 0,07 s para 0,7 s (a luta parecia travar)
    /* ---- 0. revelação ---- */
    if (seg.id === 'revelacao') { const k = bt / 3.2; lerpShot(k, [0, 1.25, 10.5, 0, 1.6, -20, F(38, 54)], [0, 2.4, 13.2, -1, 3.2, -30, F(36, 52)]); }
    /* ---- 1. VHAZRAEL: a onda e o SELO DO JUÍZO ---- */
    if (seg.id === 'vhazrael' && !inFight && fight) { const t = ft - seg.fight, cx = fight.B.x, cz = fight.B.z;
      once('s1u', seg.from + seg.fight, bt, () => { const a = byId.bispo1, act = play(a, 'mage_soell_cast_7', { fade: .25, from: .2 }); if (act) act.timeScale = .95; judgeActor.x = cx; judgeActor.y = 0; judgeActor.z = cz; judgeActor.act = { mark: { x: cx, y: 0, z: cz }, phase: 'cast', t: 0, landAt: 0, fizzle: false }; });
      if (judgeActor.act) { const A = judgeActor.act; A.t += dt; if (A.phase === 'cast' && t >= 1.6) { A.phase = 'land'; A.landAt = A.t; fight.special(cx, cz, 13); B.trauma = Math.max(B.trauma, reduced ? .2 : .65); bv.hs = .08; }
        if (A.phase === 'land' && A.t - A.landAt > 1.2) judgeActor.act = null; judge.update(judgeActor); }
      if (t < 1.6) lerpShot(t / 1.6, [cx - 3.4, .8, cz + 4.2, cx, 1.6, cz, F(46, 62)], [cx - 2.6, .7, cz + 3.4, cx, 1.9, cz, F(42, 58)]); // preparação: baixo e perto
      else lerpShot((t - 1.6) / 2.4, [cx + 4.6, 4.2, cz + 7, cx, .6, cz, F(46, 62)], [cx + 5.6, 5.4, cz + 8.4, cx, .4, cz, F(48, 64)]); } // consequência: alto sobre o selo
    /* ---- 2. VORGAZHEK: a onda e o JUÍZO DA ESPADA CÓSMICA (duração nativa) ---- */
    if (seg.id === 'vorgazhek' && !inFight && fight) { const cx = fight.B.x, cz = fight.B.z, px = cx, pz = cz + 7.5;
      once('s2u', seg.from + seg.fight, bt, () => { const a = byId.bispo2, act = play(a, 'Attack', { fade: .25, from: 0 }); if (act) act.timeScale = .35; cosmic = cosmicM.createCosmicUlt({ U: COSMIC_U, ground: () => 0 }).start({ x: px, z: pz }, { x: cx, z: cz }, { x: cx, z: cz + 3, r: 40 }); });
      if (cosmic && !cosmic.done) { for (const ev of cosmic.step(dt * ULT.cosmic, { x: px, y: 0, z: pz, iframes: true })) {
          if (ev.type === 'impact') { B.trauma = Math.max(B.trauma, reduced ? .2 : .7); bv.hs = .1; fight.special(px, pz, 9); }
          if (ev.type === 'detonate') { fight.special(cx, cz, 30); state.flash = Math.max(state.flash, reduced ? .15 : .35); } }
        cosmicVfx.update(cosmic, { camera, boss: { x: cx, y: 0, z: cz, yaw: byId.bispo2.holder.rotation.y }, low }, dt * ULT.cosmic); }
      if (cosmic && cosmic.st.pi === 0) { const k = smooth(cosmic.st.pt / COSMIC_U.phases[0][1]); shot(cx + 2.6 - k * .6, .55, cz + 6.2 - k * 1.4, cx, 2.4 + 2.6 * k, cz, F(50, 66)); }
      else if (cosmic) { const c = cosmic.camera({ boss: { x: cx, y: 0, z: cz, yaw: 0 }, hero: { x: px, y: 0, z: pz }, camYaw: 0 }); if (c.w > 0) shot(c.pos[0], c.pos[1], c.pos[2], c.look[0], c.look[1], c.look[2], clamp(F(56, 70) + c.fov + (cosmic.st.fovAdd || 0), 30, 100)); else shot(px - 18, 7, pz + 18, px, 3, pz, F(40, 56)); } }
    /* ---- 3. ZAR'KHAEL: a onda circular e OS SEIS SELOS (duração e alturas nativas) ---- */
    if (seg.id === 'zarkhael' && !inFight && fight) { const cx = fight.B.x, cz = fight.B.z, t = ft - seg.fight;
      once('s3u', seg.from + seg.fight, bt, () => { const a = play(byId.bispo3, 'Skill_03', { fade: .2, from: 0 }); if (a) a.timeScale = .8; seals = sealsM.createZarkhaelSixSeals({ U: SEALS_U }).start({ x: cx, y: 0, z: cz, yaw: byId.bispo3.holder.rotation.y }, { x: cx, z: cz, y: 0, r: 11 }); });
      if (seals && !seals.done) { for (const ev of seals.step(dt * ULT.seals, null)) if (ev.type === 'burst') { fight.special(cx, cz, 30); B.trauma = Math.max(B.trauma, reduced ? .2 : .6); bv.hs = .08; }
        sealsVfx.update(seals, { boss: { x: cx, y: 0, z: cz, yaw: byId.bispo3.holder.rotation.y }, camera, low, ground: () => 0 }, dt * ULT.seals); }
      if (seals && !seals.done) { const st = seals.st, k = st.pi === 0 ? 0 : st.pi === 1 ? smooth(st.pt / SEALS_U.seals) : 1, h = SEALS_U.heights[5] * k;
        if (st.pi === 0) lerpShot(st.pt / SEALS_U.aura, [cx + 2.2, .9, cz + 3.2, cx, 1.7, cz, F(40, 56)], [cx + 1.8, .9, cz + 2.7, cx, 1.8, cz, F(38, 54)]); // a aura: perto, baixo
        else if (st.pi === 1) shot(cx + 3.4 + k * 5, .8 + k * .5, cz + 4.6 + k * 7.5, cx, 1.8 + h * .42, cz, F(46 + 14 * k, 66 + 10 * k)); // sobe com a pilha de selos (alturas nativas)
        else lerpShot(st.pt / SEALS_U.explosions, [cx + 9.5, 1.5, cz + 14, cx, 5.2, cz, F(56, 74)], [cx + 11.5, 1.9, cz + 17, cx, 6.2, cz, F(58, 76)]); } // a erupção: alto e aberto
      else lerpShot(clamp((t - SEALS_U.total / ULT.seals) / 1, 0, 1), [cx + 2.6, .8, cz + 3.4, cx, 1.6, cz, F(40, 56)], [cx + 2.3, .8, cz + 3.0, cx, 1.65, cz, F(40, 56)]); }
    /* ---- 4. VÉRAXION: a onda das sentenças e a SENTENÇA FINAL (as espadas abrem em leque e varrem o campo) ---- */
    if (seg.id === 'veraxion' && !inFight && fight) { const cx = fight.B.x, cz = fight.B.z, t = ft - seg.fight, F2 = fight.B;
      const k = clamp(t / 1.5, 0, 1), r = 1 + 8 * smooth((t - 1.5) / .9); vxSwords.forEach((s, i) => { s.busy = true; const ang = state.real * (t < 1.5 ? 1.4 : 7) + i * Math.PI; s.m.position.set(cx + Math.sin(ang) * (t < 1.5 ? .95 + k * .5 : r), t < 1.5 ? 1.75 + k * 1.6 : 1.2, cz + Math.cos(ang) * (t < 1.5 ? .95 + k * .5 : r)); s.m.rotation.set(t < 1.5 ? Math.PI : Math.PI / 2, ang + Math.PI / 2, 0);
        if (t >= 1.5 && t < 2.5) { s.m.updateMatrixWorld(true); s.m.localToWorld(s.tip.set(0, 0, 0)); fioVx(s); slash.sample('vxF' + i, s.base, s.tip, { style: i ? 'veraxionB' : 'veraxionA', gain: 1.1, extend: .6 }); } });
      once('s4k', seg.from + seg.fight + 2.1, bt, () => { fight.special(cx, cz, 30); B.trauma = Math.max(B.trauma, reduced ? .15 : .5); bv.hs = .08; });
      if (t < 1.5) lerpShot(t / 1.5, [cx + 2.4, .7, cz + 3.6, cx, 1.9, cz, F(42, 58)], [cx + 2, .7, cz + 3.1, cx, 2.6, cz, F(40, 56)]); else lerpShot((t - 1.5) / 2.5, [cx + 5.6, 2.9, cz + 7.4, cx, 1.1, cz, F(46, 62)], [cx + 6.4, 3.4, cz + 8.6, cx, 1, cz, F(46, 62)]); }
    /* ---- 5. GANÂNCIA: a maior onda, a fase II no ar (corpo alinhado) e a COROA ---- */
    if (seg.id === 'ganancia' && !inFight && fight) { const t = ft - seg.fight, cx = fight.B.x, cz = fight.B.z, G = byId.ganancia, G2 = B.g2;
      once('s5a', seg.from + seg.fight, bt, () => { if (!G2) return; hide('ganancia'); G2.holder.visible = true; G2.holder.position.set(cx, 0, cz); G2.holder.rotation.set(0, ctx.filme ? 0 : G.holder.rotation.y, 0); G2.model.rotation.set(0, 0, 0); G2.mixer.stopAllAction(); G2.act = null;
        play(G2, 'GK_cast', { fade: 0, loop: true }); if (G2.act) { G2.act.setLoop(T.LoopPingPong, Infinity); G2.act.timeScale = .6; } for (const w of G.weapons) { w.hand = G2.bones[w.side + 'Hand']; w.root.visible = true; w.boneWant = 1; w.bone = 1; } G2.airY = 0; });
      once('s5b', seg.from + seg.fight + 2.3, bt, () => { fight.jumpAll(); corS.phase = 'charge'; corS.progress = 0; });
      once('s5c', seg.from + seg.fight + 4.2, bt, () => { corS.phase = 'detonate'; corS.progress = 0; corS.front = 0; B.trauma = reduced ? .2 : .8; state.flash = Math.max(state.flash, reduced ? .15 : .4); fight.special(cx, cz, 30); bv.hs = .1; });
      if (G2 && G2.holder.visible) { const want = t < .6 ? 0 : t < 2.3 ? 4.2 * smooth((t - .6) / 1.7) : 4.2 + Math.sin(bt * 1.6) * .12; G2.airY = want; G2.holder.position.y = want; wings(G2, dt, t < 2.3 ? 'flap' : 'hover');
        // voo com o corpo ALINHADO: tronco na vertical (o clipe de conjuração em pingue-pongue não inclina o quadril), leve inclinação só na subida
        G2.model.rotation.x = -.08 * smooth((t - .6) / .6) * (1 - smooth((t - 2.3) / .6)); G2.blob.position.y = -want / G2.holder.scale.y + .012; G2.blob.scale.setScalar(Math.max(.2, 1 - want * .15) * G2.H / 2.1);
        G2.mixer.update(dt); if (G2.bones.Hips && G2.hips0) G2.bones.Hips.quaternion.copy(G2.hips0); G2.model.updateMatrixWorld(true); updateWeapons(G, dt); for (const e of G2.eyes) e.material.uniforms.uT.value = state.real; G2.bones.UpperChest.getWorldPosition(corAnchor); corArena.origin.x = corAnchor.x - C4[0]; corArena.origin.z = corAnchor.z - C4[1]; corAnchor.set(0, corAnchor.y + 2.4, 0); }
      if (t >= 2.4 && t < 3.6 && !reduced) slow = Math.min(slow, .25); // câmera lenta: UM tempo, na concentração (inimigos suspensos no salto)
      if (corS.phase !== 'idle') { const dur = corS.phase === 'charge' ? 1.9 : corS.phase === 'detonate' ? 1.15 : 2.6; corS.progress = Math.min(1, corS.progress + dt / dur); corS.front = corS.phase === 'detonate' ? CR * smooth(corS.progress) + 1 : 0; corona.update(corS, state.real, corAnchor); if (corS.progress >= 1) { corS.phase = corS.phase === 'charge' ? 'detonate' : corS.phase === 'detonate' ? 'aftermath' : 'idle'; corS.progress = 0; } }
      if (t < 2.3) lerpShot(t / 2.3, [cx - 2.4, .6, cz + 4.4, cx, 1.8, cz, F(48, 64)], [cx - 3.2, .5, cz + 6.2, cx, 4.4, cz, F(48, 64)]); // a subida: baixo, olhando para cima
      else if (t < 4.2) lerpShot((t - 2.3) / 1.9, [cx - 2.2, .8, cz + 6.4, cx, 5.0, cz, F(48, 64)], [cx - 1.9, .7, cz + 6.0, cx, 5.2, cz, F(46, 62)]); // concentração
      else if (t < 5.6) lerpShot((t - 4.2) / 1.4, [cx + 11, 2.2, cz + 15, cx, 3.2, cz, F(40, 56)], [cx + 12, 2.6, cz + 16.5, cx, 3.6, cz, F(42, 58)]); // liberação: aberto (escala)
      else lerpShot((t - 5.6) / 3.4, [cx - 3, 1.4, cz + 7, cx, 4.6, cz, F(38, 54)], [cx - 1.6, 1.8, cz + 5.4, cx, 4.9, cz, F(36, 52)]); } // consequência
    /* ---- 6. os quatro Bispos e a Ganância acima; o título nasce ---- */
    if (B.vivos) { once('vivos', -1e9, bt, () => { tom('final'); stopFight(); for (const n of B.npcs) if (n.on) { n.on = false; n.a.holder.visible = false; } B.vivos.poe(); }); B.vivos.quadro(bt, dt); }
    else if (seg.id === 'final') { const t = bt - seg.from, G2 = B.g2, G = byId.ganancia;
      once('s6', seg.from, bt, () => { tom('final'); stopFight(); corS.phase = 'idle'; corona.update(corS, state.real, corAnchor); for (const n of B.npcs) if (n.on) { n.on = false; n.a.holder.visible = false; }
        const xs = F([-3.4, -1.15, 1.15, 3.4], [-1.9, -.65, .65, 1.9]), zs = [.3, 0, 0, .3];
        stage('bispo1', xs[0], zs[0], .12, 'Axe_Spin_Attack', { speed: 0, from: .05 }); stage('bispo2', xs[1], zs[1], .05, 'Attack', { speed: 0, from: .15 }); stage('bispo3', xs[2], zs[2], -.05, 'Weapon_Combo', { speed: 0, from: .05 }); stage('bispo4', xs[3], zs[3], -.12, 'Idle_14', { loop: true, speed: .5 });
        if (G2) { G2.holder.visible = true; G2.holder.position.set(0, F(2.6, 3.7), -4.5); G2.holder.rotation.set(0, 0, 0); G2.model.rotation.set(0, 0, 0); for (const w of G.weapons) { w.hand = G2.bones[w.side + 'Hand']; w.root.visible = true; } } else stage('ganancia', 0, -1.4, 0, 'Idle_14', { loop: true, speed: .5 });
        if (B.title && !ctx.filme) { B.title.object.visible = true; layoutTitle(); } });
      if (G2 && G2.holder.visible) { G2.holder.position.y = F(2.6, 3.7) + Math.sin(bt * 1.4) * .1; wings(G2, dt, 'hover'); G2.blob.position.y = -G2.holder.position.y + .012; G2.mixer.update(dt); if (G2.bones.Hips && G2.hips0) G2.bones.Hips.quaternion.copy(G2.hips0); G2.model.updateMatrixWorld(true); updateWeapons(G, dt); for (const e of G2.eyes) e.material.uniforms.uT.value = state.real; }
      lerpShot(t / 8, [0, .65, F(8.8, 9.8), 0, F(2.55, 3.3), -1, F(46, 62)], [0, .65, F(7.3, 9.0), 0, F(2.45, 3.4), -1, F(46, 62)]); // sobra céu em cima para o título
      if (B.title && !ctx.filme) B.title.set(smooth((t - 1.2) / 2.8), smooth((t - 3.6) / 1.4), state.real, renderer.getPixelRatio());
    }
    // antagonistas em cena: animação, olhos e armas
    for (const id of ids) { const a = byId[id]; if (!a || a.mode !== 'battle' || !a.holder.visible) continue; a.mixer.update(dt * (fight && fseg && fseg.boss === id && inFight ? bv.k : 1)); a.model.updateMatrixWorld(true); for (const e of a.eyes) e.material.uniforms.uT.value = state.real; updateWeapons(a, dt); }
    if (!fight) { let active = 0; for (const n of B.npcs) if (n.on) { npcUpdate(n, dt); active++; } B.active = active; }
    slash.update(dt * (inFight ? Math.max(.3, Math.min(1, bv.k || 1)) : 1), camera, low ? 'low' : 'high'); emberUpdate(dt); emberPts.material.uniforms.uPix.value = renderer.getPixelRatio();
    luzNoQuadro();
    // câmera final (QA pode fixar), tremor curto
    B.trauma = Math.max(0, B.trauma - rdt * 1.4); const tr = reduced ? 0 : B.trauma * B.trauma;
    if (B.qaCam) { camera.position.set(...B.qaCam[0]); camera.lookAt(...B.qaCam[1]); if (B.qaCam[2]) camera.fov = B.qaCam[2]; }
    else { camera.position.copy(cam.pos).add(_v.set(Math.sin(state.real * 37) * .12 * tr, Math.sin(state.real * 41 + 1) * .09 * tr, 0)); camera.lookAt(cam.look); camera.fov = cam.fov; }
    if (ctx.filme) for (const n of B.npcs) if (n.a.holder.visible && Math.hypot(n.a.holder.position.x - camera.position.x, n.a.holder.position.z - camera.position.z) < (inFight ? 1.25 : 2.6)) n.a.holder.visible = false;
    camera.updateProjectionMatrix();
    return { slow, done: !B.vivos && bt >= BATTLE_LEN };
  }

  /* título por partículas, preso à câmera; largura cabe na tela em retrato e paisagem */
  function layoutTitle() { if (!B.titles) return; const on = B.title && B.title.object.visible; B.titles.L.object.visible = B.titles.P.object.visible = false; B.title = B.portrait ? B.titles.P : B.titles.L; B.title.object.visible = !!on; const d = 6, vh = 2 * d * Math.tan(camera.fov * Math.PI / 360), vw = vh * camera.aspect, w = Math.min(vw * .86, vh * 1.3);
    B.title.object.scale.setScalar(w); B.title.object.position.set(0, vh * F(.355, .31), -d); }

  /* ================= montagem: NPCs, fase II, título e pré-compilação ================= */
  await Promise.all([loadNpcs(), loadG2().catch(e => ctx.log('fase II indisponível: ' + e.message))]);
  if (state.disposed) return null;
  const titleL = FX.createTitle(T, camera, TITLE, { width: 1, low, keep }), titleP = FX.createTitle(T, camera, TITLE_P, { width: 1, low, keep, lines: 3 }); titleL.object.visible = titleP.object.visible = false;
  B.titles = { L: titleL, P: titleP }; B.title = B.portrait ? titleP : titleL;
  // pré-compila TUDO o que a batalha usa (cenário, NPCs, VFX originais, título) antes do primeiro quadro dela: força a
  // visibilidade só dentro da chamada síncrona (o compileAsync recolhe os materiais na hora) e desfaz em seguida
  const roots = [field, ...B.npcs.map(n => n.a.holder), B.g2 && B.g2.holder, titleL.object, titleP.object].filter(Boolean), saved = [];
  for (const r of roots) r.traverse(o => saved.push([o, o.visible])); const force = () => { for (const [o] of saved) o.visible = true; }, restore = () => { for (const [o, v] of saved) o.visible = v; };
  force(); let p = null; try { p = renderer.compileAsync ? renderer.compileAsync(scene, camera) : (renderer.compile(scene, camera), null); } catch (e) { p = null; } restore();
  if (p) await p.catch(() => {});
  // primeiro uso (buffers e uniformes) fatiado: um grupo por quadro, desenhado em 1 px
  for (const r of roots) { if (state.disposed) return null; await new Promise(res => requestAnimationFrame(res)); const sv = []; r.traverse(o => { sv.push([o, o.visible]); o.visible = true; });
    try { const sc = renderer.getScissorTest(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); renderer.setScissorTest(sc); } catch (_) {} for (const [o, v] of sv) o.visible = v; }
  if (ctx.vivos) B.vivos = await ctx.vivos({ T, B, byId, loader, url, wings, stage, updateWeapons, cam, state, field, keep, skyU, slash, hash, espadas: vxSwords, contra });
  B.ready = true;
  return { get ready() { return B.ready; }, B, field, begin, end, update, layout(portrait) { B.portrait = portrait; layoutTitle(); },
    stats() { return { seg: B.seg, t: +B.t.toFixed(2), npcsActive: B.active || 0, npcsMax: B.telemetry.maxNpcs, fight: fight ? fight.stats() : null, cap: fight ? fight.cap : null, slash: slash.stats ? slash.stats() : null, npcPool: B.npcs.length, g2: !!B.g2, embers: EN, titlePoints: B.title ? B.title.count : 0 }; },
    dispose() { try { judge.dispose(); } catch (_) {} try { cosmicVfx.dispose(); } catch (_) {} try { sealsVfx.dispose(); } catch (_) {} try { corona.dispose(); } catch (_) {} for (const n of B.npcs) { n.a.mixer.stopAllAction(); n.a.mixer.uncacheRoot(n.a.model); } if (B.g2) { B.g2.mixer.stopAllAction(); } } };
}
