/**
 * Mod 563 (H3) — a evolução do herói. Os quatro fragmentos viram correntes, uma de cada Bispo, e tentam prender quem os juntou: punhos e
 * tornozelos. Ele cai de joelho, arrebenta uma por vez, e de cada corrente quebrada sai uma parte do corpo novo. A última ele enrola na mão e
 * arranca do chão; os elos que sobram são a corrente que ele leva na cintura. O corpo se mexe pelo clipe FF_Evolucao (Blender) e tudo aqui
 * segue o relógio dele, então golpe, som, corrente e câmera batem no mesmo quadro.
 */
export const CENA = Object.freeze({ dura: 13.4, arquivo: './FormaFinal-golpes.glb?v=mod563',
  /** cada corrente: osso preso, de onde sai (lado, frente, em metros), quando agarra, quando quebra e quanto do corpo novo já saiu depois */
  correntes: Object.freeze([
    { osso: 'LeftHand', x: 3.3, z: .5, cor: 0xff4a3a, pega: .5, quebra: 3.05, corpo: .3 },
    { osso: 'RightHand', x: -3.3, z: .2, cor: 0xff9a3c, pega: .58, quebra: 4.0, corpo: .5 },
    { osso: 'RightFoot', x: -1.6, z: -3.1, cor: 0xa07cff, pega: .68, quebra: 5.12, corpo: .74 },
    { osso: 'RightLowerArm', x: 2.7, z: 3, cor: 0x58b4ff, pega: 9.95, quebra: 10.84, corpo: 1 }]) });

const RUIDO = `float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+vec2(1,1)),f.x),f.y);}`;
/** Onde o corpo novo está no segundo t: cresce de uma corrente quebrada até a outra, rápido no estalo e devagar depois. */
export function corpoEm(t) { let v = 0; for (const c of CENA.correntes) { const k = Math.max(0, t - c.quebra); if (!k) break; v += (c.corpo - v) * (1 - Math.exp(-k * 2.6)); } return t >= CENA.dura - .6 ? 1 : v; }
/** Câmera lenta curta em cada estalo: o relógio do clipe quase para por um instante. */
export function ritmo(t) { for (const c of CENA.correntes) { const d = t - c.quebra; if (d >= 0 && d < .045) return .22; } return 1; }

/** Racha no chão, por onde a corrente sai: veios de luz abrindo do centro e uma beira de pedra levantada. */
function criaRacha(THREE, cor) {
  const u = { uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(cor) }, uS: { value: Math.random() * 40 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 vP;void main(){vP=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uK,uT,uS;uniform vec3 uC;varying vec2 vP;${RUIDO}
void main(){float r=length(vP),a=atan(vP.y,vP.x);float raio=0.;for(int i=0;i<7;i++){float f=float(i),b=f*.8976+ch(vec2(f,uS))*.6-3.1416;float d=abs(mod(a-b+(cn(vec2(r*7.+f*5.,uS))-.5)*.75+3.1416,6.2832)-3.1416)*r;float fim=(.45+.5*ch(vec2(f+3.,uS)))*uK;raio=max(raio,smoothstep(.055*(1.-r/fim),0.,d)*step(r,fim));}
float boca=smoothstep(.17*uK,.05,r+(cn(vP*9.+uS)-.5)*.12);float fogo=.75+.25*sin(uT*7.+r*12.);float sombra=smoothstep(.6*uK,0.,r)*.55;vec3 c=uC*(raio*1.7+boca*2.2)*fogo+vec3(1.,.75,.5)*boca*boca*.8;gl_FragColor=vec4(c,clamp(raio+boca+sombra,0.,1.)*min(1.,uK*3.));
#include <colorspace_fragment>
}` })); m.renderOrder = 2; m.visible = false; return { m, u };
}

/**
 * o: { scene, elo (malha de um elo forjado), osso(nome) → Vector3 no mundo, chao(x,z), pe: {x,z}, yaw, leve }
 * avisa(tipo, i, ponto): 'pega' | 'quebra' para som, tremor e onda.
 */
export function criaCenaEvolucao(THREE, { scene, elo, osso, chao, pe, yaw, leve = false, avisa = () => {} }) {
  const G = new THREE.Group(); G.name = 'forma-cena'; scene.add(G); elo.geometry.computeBoundingBox(); const cx = elo.geometry.boundingBox, tam = cx.getSize(new THREE.Vector3()), eixo = tam.x >= tam.y && tam.x >= tam.z ? 0 : tam.y >= tam.z ? 1 : 2, comp = [tam.x, tam.y, tam.z][eixo], centro = cx.getCenter(new THREE.Vector3());
  const geo = elo.geometry.clone(); geo.translate(-centro.x, -centro.y, -centro.z); if (eixo === 0) geo.rotateZ(Math.PI / 2); else if (eixo === 2) geo.rotateX(Math.PI / 2); const ELO = .17; geo.scale(ELO / comp, ELO / comp, ELO / comp); // o elo fica em pé (Y) com 17 cm
  const N = 46, VOLTA = 9, c = Math.cos(yaw), s = Math.sin(yaw), UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), QT = new THREE.Quaternion(), P = new THREE.Vector3(), D = new THREE.Vector3(), E = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3();
  const L = CENA.correntes.map((k, i) => {
    const u = { uC: { value: new THREE.Color(k.cor) }, uK: { value: .8 }, uT: { value: 0 }, uFim: { value: 0 } }, mt = (Array.isArray(elo.material) ? elo.material[0] : elo.material).clone(); mt.color.multiplyScalar(.45); mt.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vI;varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=float(gl_InstanceID);vL=position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vI;varying vec3 vL;uniform vec3 uC;uniform float uK,uT,uFim;${RUIDO}`).replace('#include <map_fragment>', '#include <map_fragment>\nfloat some=cn(vL.xy*34.+vI*3.7)+cn(vL.zy*30.+vI)*.4-uFim*1.5;if(some<0.&&uFim>.001)discard;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float o=pow(.5+.5*sin(vI*.55+uT*11.),4.);totalEmissiveRadiance+=uC*(uK*(.03+.95*o));float bb=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);totalEmissiveRadiance+=uC*bb*uK*.3;if(uFim>.001)totalEmissiveRadiance+=(uC*2.+vec3(.9,.5,.25))*smoothstep(.22,0.,some);}'); };
    mt.customProgramCacheKey = () => 'forma-elo'; const im = new THREE.InstancedMesh(geo, mt, N); im.frustumCulled = false; im.castShadow = !leve; im.count = 0; G.add(im);
    const ax = pe.x + c * k.x + s * k.z, az = pe.z - s * k.x + c * k.z, base = new THREE.Vector3(ax, chao(ax, az) - .12, az), ra = criaRacha(THREE, k.cor); ra.m.position.set(ax, chao(ax, az) + .03, az); G.add(ra.m);
    return { k, i, u, im, base, ra, estado: 0, solto: null };
  });
  const poe = (im, n, p, d, gira, esc = 1) => { Q.setFromUnitVectors(UP, d); QT.setFromAxisAngle(UP, gira); Q.multiply(QT); im.setMatrixAt(n, M.compose(p, Q, E.set(esc, esc, esc))); };
  function presa(q, t, alvo) {
    const nasce = Math.min(1, (t - (q.k.pega - .3)) / .3), e = 1 - (1 - nasce) * (1 - nasce); P.copy(q.base); const total = P.distanceTo(alvo), passo = ELO * .74, n = Math.min(N - VOLTA, Math.ceil(total * e / passo)), puxa = Math.max(0, 1 - (q.k.quebra - t) / .5), folga = (1 - e) * .9 + .16 * (1 - puxa) * Math.exp(-(t - q.k.pega) * 2) + .05 * (1 - puxa);
    X.subVectors(alvo, q.base).normalize(); Z.crossVectors(X, UP).normalize(); const pt = f => { const o = Math.sin(f * Math.PI); return D.lerpVectors(q.base, alvo, f).addScaledVector(UP, (nasce < 1 ? o * 1.1 * (1 - e) : -o * folga * total * .35)).addScaledVector(Z, Math.sin(f * 14 - t * 32) * (.16 * (1 - e) + .012 * puxa) * o); };
    const ant = new THREE.Vector3(), agora = new THREE.Vector3(); let k = 0; ant.copy(pt(0)); for (let j = 0; j < n; j++) { const f = Math.min(1, (j + 1) * passo / total); agora.copy(pt(f)); D.subVectors(agora, ant); if (D.lengthSq() < 1e-8) break; const d = D.clone().normalize(); P.addVectors(ant, agora).multiplyScalar(.5); poe(q.im, k++, P, d, j % 2 ? Math.PI / 2 : 0); ant.copy(agora); }
    if (nasce >= 1) for (let j = 0; j < VOLTA; j++) { const a = j / VOLTA * Math.PI * 2 + q.i, r = .115 - .02 * Math.min(1, (t - q.k.pega) * 4); const nx = Math.cos(a), nz = Math.sin(a); P.copy(alvo).addScaledVector(Z, nx * r).addScaledVector(UP, nz * r).addScaledVector(X, (j % 2 - .5) * .03); D.copy(Z).multiplyScalar(-nz).addScaledVector(UP, nx).normalize(); poe(q.im, k++, P, D.clone(), j % 2 ? Math.PI / 2 : 0, .66); }
    q.im.count = k; q.im.instanceMatrix.needsUpdate = true; q.u.uK.value = .55 + puxa * 1.6;
  }
  function quebra(q, alvo) {
    q.solto = []; const p = new THREE.Vector3(), r = new THREE.Quaternion(), e = new THREE.Vector3(); for (let j = 0; j < q.im.count; j++) { q.im.getMatrixAt(j, M); M.decompose(p, r, e); const v = p.clone().sub(alvo), d = v.length(); v.normalize().multiplyScalar(1.2 + 4.6 * Math.exp(-d * .8) * (.5 + Math.random())); v.x += (Math.random() - .5) * 2.4; v.z += (Math.random() - .5) * 2.4; v.y += 1 + Math.random() * 3.2; q.solto.push({ p: p.clone(), q: r.clone(), e: e.x, v, w: new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), g: 6 + Math.random() * 13, y: chao(p.x, p.z) }); } q.t0 = 0;
  }
  function solta(q, dt) {
    q.t0 += dt; const R = QT; for (let j = 0; j < q.solto.length; j++) { const o = q.solto[j]; o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < o.y + .05 && o.v.y < 0) { o.p.y = o.y + .05; o.v.y *= -.34; o.v.x *= .6; o.v.z *= .6; o.g *= .55; } o.q.premultiply(R.setFromAxisAngle(o.w, o.g * dt)); q.im.setMatrixAt(j, M.compose(o.p, o.q, E.set(o.e, o.e, o.e))); }
    q.im.instanceMatrix.needsUpdate = true; q.u.uK.value = Math.max(.15, 2.2 - q.t0 * 2.4); q.u.uFim.value = Math.max(0, (q.t0 - .8) / 1.5); if (q.t0 > 2.4) { q.estado = 3; q.im.visible = false; }
  }
  const alvo = new THREE.Vector3();
  return {
    grupo: G,
    /** t: segundo do clipe; dt: tempo de tela (os elos soltos caem no tempo normal). */
    tick(t, dt) {
      for (const q of L) {
        q.u.uT.value += dt; q.ra.u.uT.value += dt; const saiu = t - (q.k.pega - .42); q.ra.m.visible = saiu > 0 && q.ra.u.uK.value >= 0; if (saiu > 0) { const some = t > q.k.quebra ? Math.max(0, 1 - (t - q.k.quebra) / 1.6) : 1; q.ra.u.uK.value = Math.min(1, saiu / .22) * some; if (!some) q.ra.m.visible = false; }
        if (q.estado === 3 || t < q.k.pega - .3) continue; osso(q.k.osso, alvo);
        if (!q.estado && t >= q.k.pega) { q.estado = 1; avisa('pega', q.i, alvo.clone()); }
        if (q.estado < 2 && t >= q.k.quebra) { if (q.solto === null) { if (!q.im.count) presa(q, q.k.quebra - .01, alvo); quebra(q, alvo); } q.estado = 2; avisa('quebra', q.i, alvo.clone()); }
        if (q.estado < 2) presa(q, t, alvo); else solta(q, dt);
      }
    },
    desfaz() { G.removeFromParent(); geo.dispose(); for (const q of L) { q.im.material.dispose(); q.im.dispose(); q.ra.m.geometry.dispose(); q.ra.m.material.dispose(); } }
  };
}
