/**
 * MISSÃO 21/11 — corpo da GANÂNCIA no runtime da esquadra: armas nas mãos (osso + empunhadura medida), armas autônomas /
 * telecinéticas na posição LÓGICA (uma instância por arma — nunca na mão e no ar ao mesmo tempo), rastro real por arma,
 * asas da fase II batendo por ossos (procedural: nenhum clipe do GLB move as asas), fase III (chifres ×2, asas maiores,
 * par inferior GananciaAsas2.glb nas costas, garras nos dedos), olhos em vórtice presos ao crânio, gotas de sangue
 * com física até o chão, penas ocasionais e aura de contorno no próprio material.
 */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './imagens-leves3d.js'; // Mod 477: imagens no tamanho do aparelho, sem cópia na memória
import { buildGreedArsenal } from './greed-weapons3d.js?v=mod342';
import { GK_BONES, GK_WINGS } from './greed-boss3d.js?v=mod342';
import { createGreedVFX } from './greed-vfx3d.js?v=mod342';
import { EYE_SOCKETS, attachEyeGlow } from './eye-sockets3d.js?v=mod377';
import { vesteGanancia, OURO_DA_FORMA } from './ganancia-visual3d.js';
import { createEyeRite } from './greed-eye-rite3d.js?v=mod377';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const EYE_F = `uniform float uTime,uK;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);float sw=sin(4.*a+14.*r-uTime*2.2);
float iris=1.-smoothstep(.55,.95,r);vec3 c=mix(vec3(.5,0.,.02),vec3(1.,.12,.08),smoothstep(-.3,.8,sw))*iris+vec3(1.,.6,.5)*(1.-smoothstep(0.,.25,r))*.8;float pup=1.-smoothstep(.06,.12,length(vec2(p.x*2.6,p.y)));c*=1.-pup*.85;
float a2=iris*uK;if(a2<.02)discard;gl_FragColor=vec4(c*a2*1.6,a2);}`;

/** Chifre da fase III (unidades do modelo; +X = para fora no lado sd, +Y = cima, +Z = frente): tubo curvo que afina até a ponta. */
export function gkHornGeometry(T, sd = 1) { const pts = [[0, 0, 0], [.07, .08, -.01], [.16, .15, -.03], [.27, .19, -.05], [.36, .17, -.07], [.42, .1, -.07], [.44, .02, -.05]].map(([x, y, z]) => new T.Vector3(x * sd, y, z)), curve = new T.CatmullRomCurve3(pts), seg = 40, rs = 10, geo = new T.TubeGeometry(curve, seg, .036, rs, false), P = geo.attributes.position;
  for (let i = 0; i <= seg; i++) { const c = curve.getPointAt(i / seg), k = Math.pow(1 - i / seg, .8) * .94 + .06; for (let j = 0; j <= rs; j++) { const n = i * (rs + 1) + j; P.setXYZ(n, c.x + (P.getX(n) - c.x) * k, c.y + (P.getY(n) - c.y) * k, c.z + (P.getZ(n) - c.z) * k); } }
  geo.computeVertexNormals(); return geo; }
export function createGreedRuntime(T, scene, ctx = {}) {
  /* MOD 377: o Rito do Olho (greed-eye-rite3d.js) substitui a carga/pilar/estouro genéricos da transição II → III */
  const vfx = createGreedVFX(T, scene, { rite: true }), riteNew = () => createEyeRite(T, scene, { low: !!ctx.low }); let riteObj = null, riteActor = null, lastCam = null; const _rv = new T.Vector3();
  /* MOD 377: o rito nasce só quando um corpo da Ganância entra em cena (nunca no aquecimento global do mundo) */
  const ensureRite = () => riteObj || (riteObj = riteNew());
  const _v = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3();
  let wingsSrc = null, wingsLoading = false, time = 0; const grip = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
  const eyeGeo = new T.CircleGeometry(.016, 16), clawGeo = (() => { const g = new T.ConeGeometry(.018, 1, 5, 4); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + .35 * y * y); } g.computeVertexNormals(); return g; })();
  const clawMat = new T.MeshStandardMaterial({ color: 0x140808, metalness: .8, roughness: .3, emissive: 0x5a0808, emissiveIntensity: .8 });
  const hornMat = new T.MeshStandardMaterial({ color: 0x0b090a, metalness: .3, roughness: .3, emissive: 0x140205, emissiveIntensity: .6 }); // chifres III: queratina negra com veio rubro
  function loadWings() { if (wingsSrc || wingsLoading) return; wingsLoading = true; new GLTFLoader().load(GK_WINGS, g => { wingsSrc = g.scene; }, undefined, () => { wingsLoading = false; }); }
  function boneMap(model) { const m = {}; model.traverse(o => { if (o.isBone) m[o.name] = o; }); return m; }
  function bindAxis(bone, worldAxis) { bone.updateWorldMatrix(true, false); bone.getWorldQuaternion(_q); return worldAxis.clone().applyQuaternion(_q.clone().invert()).normalize(); }
  const FILL = { value: .6 }; // intensidade da luz própria do chefe (qualidade baixa reduz em pose())
  function aura(mats, color) { for (const m of mats) { if (!m.isMeshStandardMaterial || m.userData.gkAura) continue; m.userData.gkAura = { value: 0 }; const U = m.userData.gkAura, C = new T.Color(color);
      // 22/11 (Etapa 9): LUZ SÓ DO CHEFE — chave virtual em espaço de vista (de cima/esquerda da câmera) + preenchimento suave aplicados
      // como emissivo no próprio material: realça ouro, vermelho, joias e rosto na arena escura sem luz nova, sombra ou draw call extra.
      m.onBeforeCompile = sh => { sh.uniforms.gkRimK = U; sh.uniforms.gkRimC = { value: C }; sh.uniforms.gkFill = FILL; sh.fragmentShader = 'uniform float gkRimK;uniform vec3 gkRimC;uniform float gkFill;\n' + sh.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n totalEmissiveRadiance += gkRimC * pow(1.0 - saturate(dot(normal, geometryViewDir)), 3.0) * gkRimK;\n { vec3 gkL = normalize(vec3(-.45, .75, .5)); float gkD = max(dot(normal, gkL), 0.); vec3 gkH = normalize(gkL + geometryViewDir); totalEmissiveRadiance += gkFill * (diffuseColor.rgb * (.22 + .78 * gkD) + mix(vec3(.04), diffuseColor.rgb, metalnessFactor) * pow(max(dot(normal, gkH), 0.), 24.) * (1. - roughnessFactor) * 2.2); }'); };
      m.customProgramCacheKey = () => 'gkAura2'; m.needsUpdate = true; } }
  /* ---------- Mod 456: corpo no ar ----------
     O clipe dá uma pose parada. Em cima dela: pernas para trás com atraso entre si, peito aberto, cabeça olhando para a frente mesmo
     com o corpo deitado, tudo respondendo à batida das asas. O giro é no eixo lateral do CORPO, então serve para qualquer osso. */
  const _dir = new T.Vector3(), _pq = new T.Quaternion(), _gq = new T.Quaternion(), _nq = new T.Quaternion();
  function giraOsso(G, nome, ang) { const bn = G.bones[nome]; if (!bn) return; const S = (G.ar || (G.ar = {}))[nome] || (G.ar[nome] = { base: bn.quaternion.clone(), posto: new T.Quaternion(0, 0, 0, 0) });
    if (Math.abs(S.posto.dot(bn.quaternion)) < .9999999) S.base.copy(bn.quaternion); /* o mixer só escreve quando o valor muda: sem isto o giro se somaria ao do quadro anterior */
    bn.parent.getWorldQuaternion(_pq); _nq.copy(_pq).invert().multiply(_gq.setFromAxisAngle(_dir, ang)).multiply(_pq).multiply(S.base); bn.quaternion.copy(_nq); S.posto.copy(_nq); bn.updateMatrixWorld(true); }
  function poseNoAr(b, a, dt) { const G = b.gk, act = a.act, rito = a.gk && a.gk.rito, voa = a.alive && (rito || act && act.type === 'gkFly') && (a.airY || 0) > .3 && !a.gkDive && !(a.gkFlip > .05) && !/hang|wall|rup/i.test(!act || act.stage === 'toWall' ? '' : act.stage || '');
    G.ar01 = (G.ar01 || 0) + ((voa ? 1 : 0) - (G.ar01 || 0)) * Math.min(1, dt * (voa ? 6 : 12)); const f = G.ar01; if (f < .01) { if (G.arOn) { G.arOn = false; for (const n in G.ar) { const S = G.ar[n], bn = G.bones[n]; if (Math.abs(S.posto.dot(bn.quaternion)) >= .9999999) bn.quaternion.copy(S.base); S.posto.set(0, 0, 0, 0); } } return; }
    G.arOn = true; b.model.updateWorldMatrix(true, true); b.holder.getWorldQuaternion(G.holderQ || (G.holderQ = new T.Quaternion())); _dir.set(1, 0, 0).applyQuaternion(b.model.getWorldQuaternion(_gq)).normalize();
    const p = clamp((G.pitch || 0) / 1, -.4, 1.2), s = clamp(p, 0, 1), ph = G.flapPh || 0, on = l => Math.sin(ph - l);
    giraOsso(G, 'Spine', f * (-.1 * s + .05 * on(.2))); giraOsso(G, 'Chest', f * (-.16 * s - .04 * on(.5)));
    giraOsso(G, 'Neck', f * -.32 * p); giraOsso(G, 'Head', f * -.36 * p);
    giraOsso(G, 'LeftUpperLeg', f * (.1 + .42 * s + .1 * on(1.1))); giraOsso(G, 'RightUpperLeg', f * (-.16 + .62 * s + .1 * on(1.6)));
    giraOsso(G, 'LeftLowerLeg', f * (.12 + .2 * s + .1 * on(1.9))); giraOsso(G, 'RightLowerLeg', f * (.34 - .12 * s + .1 * on(2.4)));
    giraOsso(G, 'LeftFoot', f * (.35 + .25 * s)); giraOsso(G, 'RightFoot', f * (.3 + .3 * s));
    /* Mod 457 (Juízo da Usura): saudação com a lâmina diante do rosto e depois o braço erguido, sustentando a estrela */
    if (rito || G.ritoOn) { G.ritoOn = !!rito; const sa = rito ? rito.saudacao : 0, er = rito ? rito.ergue : 0, t = G.ritoT = (G.ritoT || 0) + dt, o = Math.sin(t * 1.7) * .05, w = f * Math.max(sa, er), m = er / Math.max(1e-3, sa + er), x = (p, q) => p + (q - p) * m;
      aponta(G, 'RightUpperArm', 'RightLowerArm', x(-.42, -.3), x(-.45, .95) + o, x(.75, .2), w); aponta(G, 'RightLowerArm', 'RightHand', x(.42, .02), x(.72, 1), x(.5, .1 + o), w);
      aponta(G, 'LeftUpperArm', 'LeftLowerArm', x(.75, .8), x(-.62, -.12 + o * 2), x(.1, -.05), w * .9); aponta(G, 'LeftLowerArm', 'LeftHand', x(.6, .62), x(-.35, .55 + o * 2), x(.6, .35), w * .9); } }
  /** Vira o osso para a direção (x = lado esquerdo do corpo, y = cima, z = frente), com peso. Mesma memória do giraOsso: nada se soma. */
  function aponta(G, nome, filho, x, y, z, w) { const bn = G.bones[nome], fi = G.bones[filho]; if (!bn || !fi) return; const S = (G.ar || (G.ar = {}))[nome] || (G.ar[nome] = { base: bn.quaternion.clone(), posto: new T.Quaternion(0, 0, 0, 0) });
    if (Math.abs(S.posto.dot(bn.quaternion)) < .9999999) S.base.copy(bn.quaternion); bn.quaternion.copy(S.base); bn.updateWorldMatrix(true, true);
    bn.getWorldPosition(_v); fi.getWorldPosition(_v2).sub(_v).normalize(); _z.set(0, 0, 1).applyQuaternion(G.holderQ); _x.set(1, 0, 0).applyQuaternion(G.holderQ); _v3.set(0, y, 0).addScaledVector(_x, x).addScaledVector(_z, z).normalize();
    _gq.setFromUnitVectors(_v2, _v3); _nq.identity().slerp(_gq, clamp(w, 0, 1)); bn.parent.getWorldQuaternion(_pq); _gq.copy(_pq).invert().multiply(_nq).multiply(_pq).multiply(S.base); bn.quaternion.copy(_gq); S.posto.copy(_gq); bn.updateMatrixWorld(true); }

  return {
    vfx,
    /** Prende o arsenal e os enfeites ao corpo novo (chamado uma vez por corpo). */
    attach(b, a) {
      ensureRite();
      const W = buildGreedArsenal(T), roots = {}; for (const k of 'ABCD') { const r = new T.Group(); r.add(W[k]); r.visible = false; scene.add(r); roots[k] = r; }
      const bones = boneMap(b.model), phase2 = a.kind === 'greedB', S = b.model.scale.x;
      const G = b.gk = { W, roots, bones, phase2, S, prevTip: {}, keyRev: {}, eyes: [], claws: [], wings: null, horn0: null, flap: 0, flapPh: 0, p3: 0, lower: null, drops: 0, feather: 0, vis: {} };
      // olhos: dois discos de vórtice presos ao osso da cabeça, à frente do rosto (medido a partir de headfront)
      const head = bones.Head, hf = bones.headfront; if (head && hf) { b.model.updateMatrixWorld(true); head.getWorldPosition(_v); hf.getWorldPosition(_v2); const fwd = _v3.subVectors(_v2, _v).setY(0).normalize(), right = _x.set(fwd.z, 0, -fwd.x);
        for (const s of [-1, 1]) { const mat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uK: { value: 1 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: EYE_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
          /* MOD 377: o vórtice nasce no SOQUETE medido do olho pintado (eye-sockets3d.js), filho do osso Head, na pele e com
             teste de profundidade — antes ficava ~3 cm à frente do rosto (headfront + frente), flutuando em close-up */
          const key = phase2 ? 'NewGanancia2' : 'NewGanancia1', e = attachEyeGlow(T, { head, headfront: hf, key, side: s, geometry: eyeGeo, material: mat });
          if (e) { e.scale.setScalar(EYE_SOCKETS[key].size * 1.15 / .032); G.eyes.push(e); } } G.mouth = { head, fwd: fwd.clone(), right: right.clone(), at: _v2.clone().addScaledVector(fwd, .03).add(_z.set(0, -.035, 0)) }; head.worldToLocal(G.mouth.at); }
      // 22/11 (Etapa 8): os chifres do GLB não têm osso próprio (pesam na cabeça) — escalar Bone_043/045 não mudava nada. Fase III ganha
      // CHIFRES NOVOS (~2× os originais) presos ao osso da cabeça, curvando para fora e para cima, que crescem na transformação.
      if (phase2 && head && hf) { b.model.updateMatrixWorld(true); head.getWorldPosition(_v); hf.getWorldPosition(_v2); const fwd = _v3.subVectors(_v2, _v).setY(0).normalize(), right = new T.Vector3(fwd.z, 0, -fwd.x), up = new T.Vector3(0, 1, 0), hs = head.getWorldScale(new T.Vector3()).x;
        G.bigHorns = [1, -1].map(sd => { const geo = gkHornGeometry(T, sd), m = new T.Mesh(geo, hornMat); m.frustumCulled = false; m.visible = false;
          const wp = _y.copy(_v).addScaledVector(right, sd * .085 * S).addScaledVector(up, .165 * S).addScaledVector(fwd, .02 * S); head.worldToLocal(m.position.copy(wp));
          const basis = new T.Matrix4().makeBasis(right, up, fwd), wq = new T.Quaternion().setFromRotationMatrix(basis), hq = head.getWorldQuaternion(new T.Quaternion()); m.quaternion.copy(hq.invert().multiply(wq)); m.userData.s = S / hs; m.scale.setScalar(1e-3); head.add(m); return m; }); }
      // garras demoníacas: 4 talões por mão presos às falanges distais (visíveis na fase III)
      for (const side of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Little']) { const bn = bones[side + f + 'Distal']; if (!bn) continue; const c = new T.Mesh(clawGeo, clawMat); c.scale.set(1 / S, .42 / S * (f === 'Middle' ? 1.15 : 1), 1 / S); bn.add(c); c.visible = false; G.claws.push(c); }
      if (phase2) { b.model.updateMatrixWorld(true); const mq = b.model.getWorldQuaternion(new T.Quaternion()).invert();
        /* MOD 390 — rig novo das asas (feito no Blender: tools/blender/ganancia-asas): por lado Root→Arm→Fore→{Hand, FrontA→FrontB, BackA→BackB}.
           Eixos no espaço do MODELO (não do mundo): independem do giro do corpo na hora da montagem. */
        const axM = (bn, v) => v.clone().applyQuaternion(mq.clone().multiply(bn.getWorldQuaternion(new T.Quaternion())).invert()).normalize();
        G.wings = [['R', 1], ['L', -1]].map(([sd, s]) => { const o = { s }; for (const n of GK_BONES.wingParts) { const bn = bones['Wing' + sd + '_' + n]; if (!bn) return null; o[n] = { bn, q0: bn.quaternion.clone(), z: axM(bn, new T.Vector3(0, 0, 1)), y: axM(bn, new T.Vector3(0, 1, 0)), s0: bn.scale.clone() }; } return o; }).filter(Boolean);
        if (!G.wings.length) G.wings = null;
        G.wingTips = ['WingR_Hand', 'WingR_FrontB', 'WingR_BackB', 'WingL_Hand', 'WingL_FrontB', 'WingL_BackB'].map(n => bones[n]).filter(Boolean);
        /* chicote: cada parte segue a batida com ATRASO d (penas primárias atrasam mais), K = quanto do atraso aparece */
        G.wingChain = [['Hand', 1, .55], ['FrontA', 1, .25], ['BackA', 1, .3], ['FrontB', 2, .5], ['BackB', 2, .5]].map(([n, d, K]) => ({ n, d, K }));
        G.horns = GK_BONES.horns.map(n => bones[n]).filter(Boolean).map(bn => ({ bn, s0: bn.scale.clone() }));
        loadWings(); }
      aura(b.mats, phase2 ? 0x8a1020 : 0x6a0a14); G.ouro = b.mats.map(m => vesteGanancia(T, m, OURO_DA_FORMA[phase2 ? 2 : 1])).filter(Boolean); // Mod 559
    },
    /** Pose por quadro (depois do mixer). */
    pose(b, a, dt, low, camera, slash) {
      const G = b.gk, g = a.gk; if (!G) return; poseNoAr(b, a, dt); G.tick = (G.tick || 0) + dt; const vis = b.holder.visible, phase = g?.phase || 1; if (G.ouro) for (const u of G.ouro) u.value += (OURO_DA_FORMA[phase] - u.value) * Math.min(1, dt * 1.2);
      const placeHand = (root, hand) => { hand.updateWorldMatrix(true, false); hand.getWorldPosition(root.position); hand.getWorldQuaternion(root.quaternion).multiply(grip);
        const L = 1.2, ax = _v.set(0, L, 0).applyQuaternion(root.quaternion), floor = (a.y || 0) + .1 - root.position.y; if (ax.y < floor) { const want = Math.asin(clamp(floor / L, -1, 1)), cur = Math.asin(clamp(ax.y / L, -1, 1)); _v2.set(-ax.z, 0, ax.x); if (_v2.lengthSq() < 1e-4) _v2.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)); _q.setFromAxisAngle(_v2.normalize(), want - cur); root.quaternion.premultiply(_q); } };
      const ents = g ? g.ents : [], held = { [g?.hands?.R]: 'R', [g?.hands?.L]: 'L' };
      for (const k of 'ABCD') { const r = G.roots[k], w = G.W[k]; let on = false, trail = false, tkey = null;
        if(G.ritualBlade===k){w.userData.updateFx(time,.85,low);continue;}
        if (a.alive && held[k] && !(a.act && a.act.type === 'gkPhase')) { placeHand(r, held[k] === 'R' ? b.hand : b.lhand); on = true; trail = !!(a.act && a.act.move) || (a.act && a.act.type === 'gkFly' && a.act.stage === 'dive'); }
        else { const e = ents.find(x => x.key === k && x.mode !== 'gone'); const sp = k === 'C' && g?.spear && (g.spear.alive || g.spear.dead < .5) ? g.spear : null;
          if (sp) { r.position.set(sp.x, sp.y, sp.z); _y.set(sp.dx, sp.dy, sp.dz).normalize(); _z.set(0, 1, 0).cross(_y).normalize(); if (_z.lengthSq() < .01) _z.set(1, 0, 0); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); r.quaternion.setFromRotationMatrix(_m); r.position.addScaledVector(_y, -.6); on = sp.alive; trail = sp.alive; }
          else if (e) { r.position.set(e.x, e.y, e.z); _y.set(...e.ax).normalize(); _z.set(...e.nrm); _z.addScaledVector(_y, -_z.dot(_y)); if (_z.lengthSq() < 1e-4) _z.set(1, 0, 0).addScaledVector(_y, -_y.x); _z.normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); r.quaternion.setFromRotationMatrix(_m);
            /* 22/11: a origem lógica JÁ é o punho (pivô do golpe) — sem deslocamento: o gume visto é o gume que dá dano */
            on = true; trail = !!(e.strike && e.strike.t > e.strike.w - .06 && e.strike.t < e.strike.w + e.strike.d + .12) || e.mode === 'outbound'; tkey = e.strike ? 'gkE' + k + ':' + e.strike.id : 'gkO' + k + ':' + e.id; vfx.weaponAura(k, r, e.mode, dt); } }
        r.visible = on && vis; if (r.visible !== G.vis[k]) { if (G.vis[k] !== undefined) vfx.flashWeapon(k, r.position, r.visible); G.vis[k] = r.visible; }
        w.userData.updateFx(time, (a.act && a.act.glow) || (phase >= 3 ? .35 : 0), low);
        if (trail && r.visible && slash) { r.updateMatrixWorld(true); const ud = w.userData; _v.copy(ud.tipA).applyMatrix4(w.matrixWorld); _v2.copy(ud.tipB).applyMatrix4(w.matrixWorld); const key = tkey || ('gk' + k + ':' + (a.act?.rev ?? '') + (a.anim?.rev ?? 0)); slash.sample(key, _v, _v2, { style: ud.style, gain: tkey ? 1 : .7, extend: tkey ? .7 : .45, inner: .15 }); } } /* 22/11: rastro por GOLPE da arma autônoma (não emenda golpes) */
      // asas (fase II/III): batida procedural pelos ossos-base nas costas, com fase/amplitude pelo modo de voo
      if (G.wings) { const wm = g?.wing || { mode: 'fold', k: 0 }, mode = wm.mode, D = Math.PI / 180, k = Math.min(1, dt * 4);
        /* MOD 390 — voo de verdade: batida lenta e pesada (asas grandes), descida mais rápida que a subida, punho/penas em chicote,
           varredura para a frente na descida, asas para trás no mergulho (bala), leque aberto no freio. Ângulos em graus no eixo frontal. */
        const P = mode === 'flap' ? [62, 34, 1.9, 0] : mode === 'hover' ? [72, 28, 2.5, 6] : mode === 'brake' ? [86, 8, 1.3, 24] : mode === 'dive' ? [14, 2, .6, -30]
          : phase >= 3 ? [40, 3, .3, 0] : [3, 2, .25, 0]; /* repouso: II recolhidas, III meio abertas (respirando) */
        G.wb = (G.wb ?? P[0]) + (P[0] - (G.wb ?? P[0])) * k; G.wa = (G.wa ?? P[1]) + (P[1] - (G.wa ?? P[1])) * k; G.wf = (G.wf ?? P[2]) + (P[2] - (G.wf ?? P[2])) * k; G.wsw = (G.wsw ?? 0) + (P[3] - (G.wsw ?? 0)) * k;
        G.flapPh += dt * G.wf * Math.PI * 2; G.flap = G.wb / 90; G.open = phase >= 3 && mode === 'fold' ? 1 : 0;
        const beat = Math.sin(G.flapPh + .45 * Math.sin(G.flapPh)), big = 1 + .25 * G.p3, bw = (lag) => Math.sin(lag + .45 * Math.sin(lag));
        for (const w of G.wings) { const s = w.s;
          w.Root.bn.quaternion.copy(w.Root.q0).multiply(_q.setFromAxisAngle(w.Root.z, s * (G.wb * .06 + G.wa * .08 * beat) * D)); w.Root.bn.scale.copy(w.Root.s0).multiplyScalar(big);
          w.Arm.bn.quaternion.copy(w.Arm.q0).multiply(_q.setFromAxisAngle(w.Arm.z, s * (G.wb * .14 + G.wa * .22 * Math.sin(G.flapPh - .35)) * D)).multiply(_q2.setFromAxisAngle(w.Arm.y, -s * (G.wsw + G.wa * .3 * Math.cos(G.flapPh)) * D));
          w.Fore.bn.quaternion.copy(w.Fore.q0).multiply(_q.setFromAxisAngle(w.Fore.z, s * (G.wb * .8 + G.wa * .7 * beat) * D));
          for (const c of G.wingChain) { const lag = G.flapPh - c.d * .6, part = w[c.n]; part.bn.quaternion.copy(part.q0).multiply(_q.setFromAxisAngle(part.z, s * (G.wa * c.K * (bw(lag) - beat) + (mode === 'brake' ? 6 * c.d : mode === 'dive' ? -4 * c.d : 0)) * D)); } }
        if (a.alive && (mode === 'flap' || mode === 'hover') && Math.random() < dt * (low ? .6 : 1.4) && G.wingTips?.length) { const tb = G.wingTips[(Math.random() * G.wingTips.length) | 0]; tb.getWorldPosition(_v); vfx.feather(_v, phase); } }
      // fase III: chifres ×2 e par inferior de asas nas costas
      if (phase >= 3 && G.p3 < 1) G.p3 = Math.min(1, G.p3 + dt / 1.2);
      if (G.bigHorns) for (const h of G.bigHorns) { const k = ease(G.p3); h.visible = phase >= 3 && vis && k > .01; h.scale.setScalar(Math.max(1e-3, h.userData.s * (.45 + .55 * k))); } // chifres ×2 visíveis (o osso original não move os chifres)
      for (const c of G.claws) c.visible = phase >= 3 && vis && a.alive;
      if (phase >= 3 && wingsSrc && !G.lower) { const sp = G.bones.Spine || G.bones.Chest; if (sp) { const L = wingsSrc.clone(true); L.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } }); sp.add(L);
          L.scale.setScalar(1.35 / G.S); L.position.set(0, .2 / G.S, -.3 / G.S); L.rotation.set(.5, 0, Math.PI); L.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.color && o.material.color.multiplyScalar(.42); if (o.material.emissive) { o.material.emissive.setHex(0x1a0306); o.material.emissiveIntensity = .6; } } }); /* 22/11 (Etapa 8, QA ganancia-fase3-qa.html): par inferior ATRÁS das costas baixas, em leque para fora/baixo, tom negro-rubro como o par de cima */ const bm = boneMap(L); G.lower = { L, chains: [['bone_1', 1], ['tripoHead_0', -1], ['bone_18', .6], ['bone_24', -.6]].map(([n, s]) => bm[n] && { bn: bm[n], q0: bm[n].quaternion.clone(), s }).filter(Boolean) }; vfx.burstAt(L.getWorldPosition(_v), 'wings'); } }
      if (G.lower) { G.lower.L.visible = vis; const k = Math.min(1, G.p3); for (const c of G.lower.chains) c.bn.quaternion.copy(c.q0).multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), c.s * (Math.sin(G.flapPh + .9) * .2 + 1.0) * k)); /* abertas em leque para os lados */ }
      // olhos (vórtice) e sangue nas comissuras
      for (const e of G.eyes) { e.material.uniforms.uTime.value = time; e.material.uniforms.uK.value = a.alive ? (phase >= 3 ? 1.3 : phase === 2 ? 1.1 : .9) : Math.max(0, e.material.uniforms.uK.value - dt); e.visible = vis; }
      if (G.mouth && a.alive && vis) { G.drops -= dt; if (G.drops <= 0) { G.drops = 1.6 + Math.random() * 2.6; const s = Math.random() < .5 ? -1 : 1; _v.copy(G.mouth.at); _v.x += s * .022 * (G.phase2 ? 1 : 1); G.mouth.head.localToWorld(_v); vfx.blood(_v, ctx.ground ? ctx.ground(_v.x, _v.z) : a.y); } }
      { const luz = a.alive && g?.rito ? 1 : 0; G.luzRito = (G.luzRito || 0) + (luz - (G.luzRito || 0)) * Math.min(1, dt * 4); FILL.value = .6 + 1.5 * G.luzRito; } /* Mod 457: na ultimate a luz própria sobe (sem criar luz nova na cena) */
      for (const m of b.mats) if (m.userData.gkAura) m.userData.gkAura.value = a.alive ? (phase >= 3 ? .5 : phase === 2 ? .38 : .28) + .08 * Math.sin(time * 2.4) : 0; /* 22/11: aura menor — a luz própria (FILL) revela ouro/vermelho/rosto em vez de lavar de vermelho */
      // pouso invertido no teto: o corpo gira 180° em torno do eixo lateral (pés no teto)
      // pouso invertido: o clipe Upside_Down_Rope_Hang_1 já pendura o corpo de cabeça para baixo; os PÉS ficam presos ao teto real
      if (b.modelY0 === undefined) b.modelY0 = b.model.position.y; const flip = ease(a.gkFlip || 0); let off = 0;
      if (flip > 0 && a.gkCeil !== undefined && G.bones.LeftFoot) { G.bones.LeftFoot.getWorldPosition(_v); G.bones.RightFoot?.getWorldPosition(_v2); const feet = Math.max(_v.y, _v2.y || -1e9); G.hangOff = (G.hangOff || 0) + (a.gkCeil - .05 - feet) * Math.min(1, dt * 8); off = G.hangOff * flip; } else G.hangOff = 0;
      { const hx = a.x - (G.px ?? a.x), hz = a.z - (G.pz ?? a.z), sp = dt > 0 ? Math.hypot(hx, hz) / dt : 0, yr = dt > 0 ? Math.atan2(Math.sin(a.yaw - (G.pyaw ?? a.yaw)), Math.cos(a.yaw - (G.pyaw ?? a.yaw))) / dt : 0; G.px = a.x; G.pz = a.z; G.pyaw = a.yaw;
        const wm = g?.wing?.mode, flying = a.alive && (a.airY || 0) > .35 && flip < .05 && !a.gkDive && (wm === 'flap' || wm === 'hover' || wm === 'brake'), k = Math.min(1, dt * 5);
        G.fSp = (G.fSp || 0) + (sp - (G.fSp || 0)) * k; G.fYr = (G.fYr || 0) + (yr - (G.fYr || 0)) * k;
        G.pitch = (G.pitch || 0) + ((flying ? (wm === 'brake' ? -.3 : wm === 'hover' ? .06 : .08 + Math.min(.92, G.fSp * .1)) : 0) - (G.pitch || 0)) * k;
        /* Mod 456: no mergulho o corpo aponta para a frente e, no fim, joga os pés para o chão */
        if (a.alive && a.act && a.act.type === 'gkFly' && a.act.stage === 'dive') { const u = clamp(a.act.st / .62, 0, 1), alvo = u < .68 ? 1.25 * ease(u / .3) : 1.25 - 1.5 * ease((u - .68) / .32); G.pitch += (alvo - G.pitch) * Math.min(1, dt * 13); }
        G.roll = (G.roll || 0) + ((flying ? Math.max(-.6, Math.min(.6, -G.fYr * .2)) : 0) - (G.roll || 0)) * k;
        off += flying && G.wings ? -Math.cos(G.flapPh + .5) * (wm === 'hover' ? .2 : .13) : 0; }
      b.model.position.y = b.modelY0 + off;
      // MOD 377 — Mergulho Balístico de Ruptura: o corpo alinha CABEÇA À FRENTE na trajetória (sem torto) e volta ereto no pouso
      { const dv = a.gkDive, want = dv ? Math.PI / 2 + Math.atan2(-dv.dy, Math.hypot(dv.dx, dv.dz) || 1e-3) * .85 : 0; G.tilt = (G.tilt || 0) + (want - (G.tilt || 0)) * Math.min(1, dt * (dv ? 16 : 6));
        /* Mod 456: valor inteiro a cada quadro (antes a inclinação era somada por cima da anterior e o corpo ia virando sozinho) e giro em torno do quadril */
        G.tiltOn = Math.abs(G.tilt) > 1e-3; const p = G.pitch || 0, q = (b.height || 2.2) * .56; b.model.rotation.x = G.tilt + p + (b.leanX || 0); b.model.rotation.z = G.roll || 0;
        b.model.position.y += q * (1 - Math.cos(p)); b.model.position.z = -q * Math.sin(p); }
      // MOD 377: nas batidas do olho/coroa o quadro é o rito (como na referência) — o corpo caído fica oculto e volta no pilar
      const hide = !!riteObj && riteObj.hideBody && riteActor === a.id; if (hide !== !!G.riteHid) { G.riteHid = hide; b.model.visible = !hide; }
    },
    event(type, d, bodies) { vfx.event(type, d, bodies); if (type === 'gkPhase' && d.stage === 'burst') { const B = bodies.get(d.actor.id); if (B && B.gk) B.gk.p3 = .001; }
      // Rito do Olho: começa na CARGA (câmera do lado onde o jogo está olhando) e segue os estágios do diretor
      if (type === 'gkCine' && d.stage === 'charge') { const a = d.actor; riteActor = a.id; const side = lastCam ? _rv.set(lastCam.position.x - a.x, 0, lastCam.position.z - a.z) : null; ensureRite().start({ x: a.x, y: a.y || 0, z: a.z, yaw: a.yaw }, side && side.lengthSq() > .01 ? side : null, { calm: !!ctx.calm?.() }); }
      if (type === 'gkCine' && d.stage === 'reveal' && riteObj) riteObj.stage('reveal');
      if (type === 'gkPhase' && riteActor === d.actor?.id && (d.stage === 'rise' || d.stage === 'burst' || d.stage === 'done') && riteObj) { riteObj.stage(d.stage); if (d.stage === 'done') riteActor = null; } },
    update(dt, quality, camera) { time += dt; vfx.update(dt, quality, camera); if (camera) lastCam = camera; if (riteObj && riteObj.active) { const B = riteActor != null && [...(ctx.actors?.() || [])].find(x => x.id === riteActor); if (ctx.actors && (!B || !B.alive)) { riteObj.stop(); riteActor = null; } else riteObj.update(dt, camera); } },
    /** Rito do Olho (transição II → III): câmera autoral por batida enquanto ativo. */
    get rite() { return riteObj; },
    /** Mod 449: com a Ganância caída, as armas caem no chão e somem com o corpo (antes ficavam paradas no ar). */
    fallen(b, a, dt) {
      const G = b.gk; if (!G) return; const gy = a.y - (a.airY || 0) + .1;
      if (!G.queda) { G.queda = {}; for (const k of 'ABCD') { const r = G.roots[k]; if (!r.visible) continue;
        const y = new T.Vector3(0, 1, 0).applyQuaternion(r.quaternion), h = new T.Vector3(y.x, 0, y.z); if (h.lengthSq() < .01) h.set(Math.sin(a.yaw || 0), 0, Math.cos(a.yaw || 0));
        G.queda[k] = { v: 0, q0: r.quaternion.clone(), q1: new T.Quaternion().setFromUnitVectors(y, h.normalize()).multiply(r.quaternion), y0: r.position.y }; } }
      for (const k of 'ABCD') { const r = G.roots[k], f = G.queda[k]; if (!f) { r.visible = false; continue; }
        f.v += 11 * dt; r.position.y = Math.max(gy, r.position.y - f.v * dt); const p = f.y0 - gy > .05 ? Math.min(1, (f.y0 - r.position.y) / (f.y0 - gy)) : 1; r.quaternion.copy(f.q0).slerp(f.q1, p); r.visible = b.holder.visible; }
    },
    detach(b) { const G = b.gk; if (!G) return; if (G.riteHid) { b.model.visible = true; G.riteHid = false; } for (const k of 'ABCD') { scene.remove(G.roots[k]); G.W[k].userData.dispose(); } for (const e of G.eyes) e.material.dispose(); b.gk = null; },
    clear() { vfx.clear(); if (riteObj) riteObj.stop(); riteActor = null; },
    stats() { return vfx.stats(); }
  };
}
