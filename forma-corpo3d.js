/**
 * Mod 563 (H1) — o corpo da forma final. O modelo novo (FormaFinal.glb, feito em tools/blender/m563_forma_final.py) entra nos MESMOS ossos do
 * herói: golpe, corrida, espada na mão e câmera continuam os de sempre. Capa, saia e corrente têm ossos próprios, movidos aqui por física:
 * cada osso quer voltar para a pose, mas tem inércia, peso, vento e não atravessa perna nem tronco (a conta é a das molas do VRM).
 */
export const CORPO = Object.freeze({ arquivo: './FormaFinal.glb?v=mod563', passo: 1 / 60 });
/** Quanto cada tecido volta para a pose, perde velocidade e pesa. A ponta é sempre mais solta que a raiz. */
export const TECIDO = Object.freeze({ Capa_: { mola: 1.15, freio: .13, peso: 1.5, raio: .035, abre: .55 }, Saia_: { mola: 2.1, freio: .2, peso: 1.7, raio: .03, abre: .5 } });
/** Partes do corpo que o pano não atravessa: do osso, até o osso, raio (metros, no tamanho do modelo). */
export const BARREIRAS = Object.freeze([['Hips', 'Chest', .135], ['Chest', 'Neck', .14], ['LeftUpperLeg', 'LeftLowerLeg', .095], ['RightUpperLeg', 'RightLowerLeg', .095], ['LeftLowerLeg', 'LeftFoot', .085], ['RightLowerLeg', 'RightFoot', .085]]);

/** Empurra o ponto para fora da cápsula a-b. Devolve verdadeiro se encostou. Só números, para o teste rodar sem tela. */
export function foraDaCapsula(p, a, b, raio) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / L));
  const cx = a.x + dx * t, cy = a.y + dy * t, cz = a.z + dz * t; let x = p.x - cx, y = p.y - cy, z = p.z - cz; const d = Math.hypot(x, y, z); if (d >= raio) return false; if (d < 1e-5) { x = 0; y = 0; z = -1; } else { x /= d; y /= d; z /= d; }
  p.x = cx + x * raio; p.y = cy + y * raio; p.z = cz + z * raio; return true;
}

export function criaPano(THREE, ossos) {
  const cad = {}; for (const b of Object.values(ossos)) { const m = /^(Capa_|Saia_)(\d)_(\d|fim)$/.exec(b.name); if (m) ((cad[m[1]] = cad[m[1]] || [])[+m[2]] = cad[m[1]][+m[2]] || [])[m[3] === 'fim' ? 99 : +m[3]] = b; }
  const J = []; for (const pre of Object.keys(cad)) cad[pre].forEach((c, col) => { const L = c.filter(Boolean); for (let j = 0; j < L.length - 1; j++) { const o = L[j], eixo = L[j + 1].position.clone(); J.push({ o, pre, col, j, n: L.length - 1, T: TECIDO[pre], eixo: eixo.clone().normalize(), comp: eixo.length(), rep: o.quaternion.clone(), ponta: new THREE.Vector3(), antes: new THREE.Vector3(), novo: false }); } });
  J.sort((a, b) => a.j - b.j || (a.pre < b.pre ? -1 : a.pre > b.pre ? 1 : 0) || a.col - b.col); // nível por nível, para as colunas vizinhas se puxarem
  const viz = J.map((q, i) => { const k = J.findIndex(w => w.pre === q.pre && w.j === q.j && w.col === q.col + 1); return k < 0 ? null : { k, d: 0 }; });
  const raizes = [...new Set(J.filter(q => !q.j).map(q => q.o.parent))], bar = BARREIRAS.map(([a, b, r]) => ({ a: ossos[a], b: ossos[b], r, A: new THREE.Vector3(), B: new THREE.Vector3() })).filter(q => q.a && q.b);
  const v = new THREE.Vector3(), h = new THREE.Vector3(), d = new THREE.Vector3(), alvo = new THREE.Vector3(), Q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), qr = new THREE.Quaternion(), esc = new THREE.Vector3(), ult = new THREE.Vector3(1e9, 0, 0); let sobra = 0, t = 0;
  const mundo = o => { o.updateMatrix(); o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); };
  function solta() { for (const q of J) { q.o.quaternion.copy(q.rep); mundo(q.o); q.ponta.copy(q.eixo).multiplyScalar(q.comp).applyMatrix4(q.o.matrixWorld); q.antes.copy(q.ponta); } J.forEach((q, i) => { if (viz[i]) viz[i].d = q.ponta.distanceTo(J[viz[i].k].ponta); }); }
  function passo(dt, E) {
    t += dt; const vento = E.vento || 0, rajada = E.rajada || 0;
    for (let i = 0; i < J.length; i++) {
      const q = J[i], solto = (q.j + 1) / q.n, T = q.T; q.o.quaternion.copy(q.rep); mundo(q.o); h.setFromMatrixPosition(q.o.matrixWorld); q.o.matrixWorld.decompose(v, q0, esc); const L = q.comp * esc.x; q.L = L;
      alvo.copy(q.eixo).applyQuaternion(q0); d.copy(q.ponta).sub(q.antes).multiplyScalar(1 - T.freio); const lim = L * .9; if (d.length() > lim) d.setLength(lim);
      v.copy(q.ponta).add(d).addScaledVector(alvo, dt * T.mola * (1.25 - .7 * solto) * (E.dureza || 1)); v.y -= dt * dt * 9.8 * T.peso * .5 + dt * .06 * T.peso * solto;
      if (vento || rajada) { const f = (vento * (.6 + .4 * Math.sin(t * 2.3 + q.col * .9 + q.j)) + rajada) * dt * solto; v.x += (E.dir ? E.dir.x : 0) * f; v.z += (E.dir ? E.dir.z : 0) * f; v.y += rajada * dt * .8 * solto + vento * dt * .12 * Math.sin(t * 3.7 + q.col * 1.7); }
      // nunca mais que `abre` radianos do lugar por osso: o pano voa, mas não vira do avesso
      d.copy(v).sub(h).normalize(); const an = d.angleTo(alvo), mx = T.abre * (1 + .5 * solto) * (1 + rajada * .12); if (an > mx) { d.lerp(alvo, 1 - mx / an).normalize(); } v.copy(h).addScaledVector(d, L);
      for (const b of bar) if (foraDaCapsula(v, b.A, b.B, (b.r + T.raio) * esc.x)) { d.copy(v).sub(h).normalize(); v.copy(h).addScaledVector(d, L); }
      if (E.chao !== undefined && v.y < E.chao + .02) v.y = E.chao + .02;
      q.antes.copy(q.ponta); q.ponta.copy(v); q.h = q.h || new THREE.Vector3(); q.h.copy(h); q.q0 = q.q0 || new THREE.Quaternion(); q.q0.copy(q0); q.alvo = q.alvo || new THREE.Vector3(); q.alvo.copy(alvo); (q.lugar = q.lugar || new THREE.Vector3()).copy(h).addScaledVector(alvo, L);
      const w = viz[i], fim = !viz[i]; if (w || fim) { /* a coluna da esquerda já andou: puxa as duas se passaram da largura do pano */ const e = i > 0 && viz[i - 1] && viz[i - 1].k === i ? J[i - 1] : null; if (e) { const g = viz[i - 1].d * 1.35; d.copy(q.ponta).sub(e.ponta); const s = d.length(); if (s > g && g > 0) q.ponta.addScaledVector(d, -(s - g) / s * .5); else if (s < g * .6 && s > 1e-4) { /* e abre quando embolou: capa é pano largo, não corda */ d.copy(q.lugar).sub(e.lugar).normalize(); q.ponta.addScaledVector(d, (g * .6 - s) * .5); } } }
      d.copy(q.ponta).sub(h).normalize(); q.ponta.copy(h).addScaledVector(d, L); qr.setFromUnitVectors(alvo, d); Q.copy(qr).multiply(q0); q.o.parent.matrixWorld.decompose(v, q0, esc); q.o.quaternion.copy(q0.invert().multiply(Q)); mundo(q.o);
    }
  }
  return {
    juntas: J, solta,
    /** E: { vento, dir:{x,z}, rajada, dureza, chao }. Chamar depois da animação do corpo e antes de desenhar. */
    tick(dt, E = {}) {
      for (const r of raizes) r.updateWorldMatrix(true, false); for (const b of bar) { b.a.updateWorldMatrix(true, false); b.b.updateWorldMatrix(true, false); b.A.setFromMatrixPosition(b.a.matrixWorld); b.B.setFromMatrixPosition(b.b.matrixWorld); }
      v.setFromMatrixPosition(raizes[0].matrixWorld); if (v.distanceTo(ult) > 1.6) { solta(); sobra = 0; } ult.copy(v);
      sobra = Math.min(sobra + dt, CORPO.passo * 4); let n = 0; while (sobra >= CORPO.passo) { passo(CORPO.passo, E); sobra -= CORPO.passo; n++; } if (!n) for (const q of J) mundo(q.o);
      return n;
    }
  };
}

/** Em que parte do corpo cada ponto está: 0 pele, 1 calça e bota, 2 capa, 3 saia, 4 armadura. A cena da transformação usa para montar uma de cada vez. */
function marcaPartes(THREE, g, nomes) {
  const p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, A = new Float32Array(p.count), pega = ['getX', 'getY', 'getZ', 'getW'];
  for (let i = 0; i < p.count; i++) { const S = {}; for (let k = 0; k < 4; k++) { const n = nomes[si[pega[k]](i)] || '', w = sw[pega[k]](i), f = /^Capa_/.test(n) ? 'c' : /^Saia_/.test(n) ? 's' : /LowerArm|Hand/.test(n) ? 'a' : /Leg|Foot/.test(n) ? 'l' : 'o'; S[f] = (S[f] || 0) + w; }
    const x = Math.abs(p.getX(i)), y = p.getY(i); A[i] = S.c > .04 || y > 1.47 && Math.hypot(p.getX(i), p.getZ(i)) > .105 ? 2 : S.s > .04 ? 3 : S.a > .5 || x > .11 && y > 1.34 ? 4 : S.l > .4 || y < 1.05 ? 1 : 0; }
  g.setAttribute('aParte', new THREE.BufferAttribute(A, 1));
}

/**
 * Material do corpo novo. uMostra 0 → 1 monta o corpo: a pele nasce do peito para fora, depois a calça, o pano, e por último a armadura,
 * que cresce do ombro até a ponta dos dedos. Os veios vermelhos da pintura acendem e pulsam.
 */
const GLSL_RUIDO = `float cfh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cfn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cfh(i),cfh(i+vec3(1,0,0)),f.x),mix(cfh(i+vec3(0,1,0)),cfh(i+vec3(1,1,0)),f.x),f.y),mix(mix(cfh(i+vec3(0,0,1)),cfh(i+vec3(1,0,1)),f.x),mix(cfh(i+vec3(0,1,1)),cfh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function vesteCorpo(THREE, m, U) {
  m.side = THREE.DoubleSide; m.metalness = Math.min(1, m.metalness); m.envMapIntensity = .8;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float aParte;uniform float uMostra;varying vec3 vRep;varying float vParte,vNasce;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vRep=position;vParte=aParte;float de=aParte<.5?0.:aParte<1.5?.16:aParte<2.5?.34:aParte<3.5?.3:.56;vNasce=clamp((uMostra-de)/(aParte>3.5?.36:aParte>1.5?.28:.42),0.,1.);
`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRep;varying float vParte,vNasce;uniform float uMostra,uVeia,uOlho,uFT;uniform vec3 uCorF;
${GLSL_RUIDO}`).replace('#include <map_fragment>', `#include <map_fragment>
float cBrasa=0.;if(uMostra<1.){vec3 c0=vParte<.5?vec3(0.,1.25,.1):vParte<1.5?vec3(0.,1.,0.):vParte<2.5?vec3(0.,1.5,-.1):vParte<3.5?vec3(0.,1.,0.):vec3(sign(vRep.x)*.2,1.3,0.);
float dd=length((vRep-c0)*vec3(1.,vParte>1.5&&vParte<3.5?1.:.8,1.));float corte=vNasce*(vParte<.5?.75:1.5)-dd-(cfn(vRep*16.)-.5)*.16;if(vParte>3.5)corte=vNasce*1.5-length(vRep-vec3(sign(vRep.x)*.17,1.37,0.))*1.15-cfn(vRep*22.)*.34;if(corte<0.)discard;cBrasa=smoothstep(.09,0.,corte);}
float cVer=smoothstep(.02,.10,diffuseColor.r-max(diffuseColor.g,diffuseColor.b)*2.1)*step(vParte,1.5);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float pulso=.55+.45*sin(uFT*2.4-length(vRep-vec3(0.,1.25,.1))*9.);totalEmissiveRadiance+=uCorF*cVer*uVeia*(.8+1.5*pulso);
float olho=cVer*smoothstep(.05,.02,abs(vRep.y-1.565))*step(.03,vRep.z);totalEmissiveRadiance+=(uCorF*1.5+vec3(.3,.07,.03))*olho*uOlho;
float beira=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.4);totalEmissiveRadiance+=uCorF*beira*(vParte>1.5&&vParte<3.5?0.:.14)*uVeia;totalEmissiveRadiance+=(uCorF*2.4+vec3(1.,.55,.25))*cBrasa*cBrasa;}`);
  };
  m.customProgramCacheKey = () => 'forma-corpo563'; m.needsUpdate = true; return m;
}

/** Troca o corpo: `modelo` = o herói com a malha animada dentro; `gltf` = FormaFinal.glb já lido. Devolve o controle, ou null se faltar osso. */
export function trocaCorpo(THREE, modelo, gltf) {
  let velha = null, nova = null; modelo.traverse(o => { if (o.isSkinnedMesh && !o.userData.formaFinal && (!velha || o.geometry.attributes.position.count > velha.geometry.attributes.position.count)) velha = o; }); gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (o.isSkinnedMesh) nova = o; }); if (!velha || !nova) return null;
  const meus = {}; velha.skeleton.bones.forEach(b => { meus[b.name] = b; }); const inv = {}; velha.skeleton.bones.forEach((b, i) => { inv[b.name] = velha.skeleton.boneInverses[i]; });
  const bones = [], invs = [], S = nova.skeleton, criados = [];
  for (let i = 0; i < S.bones.length; i++) { // pais vêm antes dos filhos na lista do Blender
    const n = S.bones[i].name; if (meus[n] && inv[n]) { bones.push(meus[n]); invs.push(inv[n].clone()); continue; }
    const pai = S.bones[i].parent && S.bones[i].parent.name, P = meus[pai]; if (!P) return null; const b = new THREE.Bone(); b.name = n; const M = inv[pai].clone().multiply(S.boneInverses[i].clone().invert()); M.decompose(b.position, b.quaternion, b.scale); P.add(b); meus[n] = b; inv[n] = S.boneInverses[i].clone(); bones.push(b); invs.push(inv[n]); criados.push(b);
  }
  const U = { uMostra: { value: 1 }, uVeia: { value: 1 }, uOlho: { value: 1 }, uFT: { value: 0 }, uCorF: { value: new THREE.Color(0xff2a1c) } };
  marcaPartes(THREE, nova.geometry, S.bones.map(b => b.name)); const m = new THREE.SkinnedMesh(nova.geometry, vesteCorpo(THREE, nova.material, U)); m.name = 'forma-final-corpo'; m.userData.formaFinal = m.userData.semForma = true; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  m.position.copy(velha.position); m.quaternion.copy(velha.quaternion); m.scale.copy(velha.scale); velha.parent.add(m); m.bind(new THREE.Skeleton(bones, invs), velha.bindMatrix); const pano = criaPano(THREE, meus);
  return { malha: m, velha, U, pano, /** true = só o corpo novo aparece */ so(k) { velha.visible = !k; m.visible = true; }, /** cena: os dois corpos ao mesmo tempo, um se desfazendo e o outro nascendo */ junto(k) { m.visible = k > 0; velha.visible = k < 1; U.uMostra.value = k; }, esconde() { velha.visible = true; m.visible = false; },
    tick(dt, E) { U.uFT.value += dt; if (m.visible) pano.tick(dt, E); }, desfaz() { velha.visible = true; m.removeFromParent(); for (const b of criados) b.removeFromParent(); } };
}
