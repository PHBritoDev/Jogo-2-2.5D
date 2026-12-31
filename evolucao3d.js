/**
 * Mod 501 (E2) — o que se vê da evolução: o fragmento que sai do demônio e volta para o herói, a cena do Despertar,
 * os efeitos dos dons, o quadro da missão e a escolha do dom. As regras ficam em evolucao.js.
 * O fragmento é um modelo do Blender (FragmentoLuz.glb, tools/blender/m501_fragmento_luz.py): três lascas da mesma joia.
 */
import { criaAura } from './coliseu-vida3d.js';
const N_FITA = 26;
const RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
const suave = k => k * k * (3 - 2 * k), prende = (v, a, b) => v < a ? a : v > b ? b : v;

/** cena: scene · chao(x,z) → y · camera · brilho(cor,opacidade,tamanho) → sprite · ponto: textura redonda · carrega(arquivo, ok) */
export function createEvolucaoVFX(THREE, scene, { camera, chao, brilho, ponto = null, leve = false, carrega }) {
  const vivos = [], V = new THREE.Vector3(), W = new THREE.Vector3(), L = new THREE.Vector3(), brancoDe = c => new THREE.Color(c).lerp(new THREE.Color(0xffffff), .55);
  let lascas = null, pedido = false, marca = null;
  const pede = () => { if (pedido) return; pedido = true; carrega('./FragmentoLuz.glb?v=mod501', g => { lascas = {}; for (const c of g.scene.children) lascas[c.name] = c; }); };
  const some = o => { scene.remove(o); o.traverse(m => { if (m.geometry && !m.userData.doModelo) m.geometry.dispose(); if (m.material && !m.userData.doModelo) for (const x of [].concat(m.material)) x.dispose(); }); };
  const poe = f => { vivos.push(f); return f; };

  /** A pedra toma a cor do ato; o engaste segue dourado. */
  const tintas = new Map(); const tinta = (m, cor) => { const k = m.uuid + cor; if (!tintas.has(k)) { const q = m.clone(), c = new THREE.Color(cor); if (m.name === 'Luz') { q.color.copy(c).lerp(new THREE.Color(0xffffff), .12).multiplyScalar(.72); q.emissive.copy(c); q.emissiveIntensity = .3; q.roughness = .16; q.metalness = .25; } else if (m.name === 'Miolo') { q.emissive.copy(c).lerp(new THREE.Color(0xffffff), .5); q.emissiveIntensity = 1.1; } q.flatShading = m.name === 'Luz'; tintas.set(k, q); } return tintas.get(k); };
  /** Uma lasca solta (n = 1 a 3) com o brilho dela. centro: a peça gira em volta do próprio meio. */
  function lasca(n, cor, centro = true) {
    const g = new THREE.Group(), m = lascas && lascas['F' + n];
    if (m) { const c = m.clone(); c.traverse(o => { o.userData.doModelo = true; if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(x => tinta(x, cor)) : tinta(o.material, cor); }); if (centro) { const b = new THREE.Box3().setFromObject(c).getCenter(V); c.position.sub(b); } const p = new THREE.Group(); p.add(c); g.add(p); g.userData.peca = p; }
    const s = brilho(cor, .5, 1.5); g.add(s); g.userData.brilho = s; return g;
  }
  /** Fita de luz que segue um ponto: grossa na frente, some atrás. */
  function fita(cor, larga = .16) {
    const pos = new Float32Array(N_FITA * 6), k = new Float32Array(N_FITA * 4), ix = [], P = []; for (let i = 0; i < N_FITA; i++) { k[i * 4] = k[i * 4 + 2] = i / (N_FITA - 1); k[i * 4 + 3] = 1; if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.BufferAttribute(k, 2)); ge.setIndex(ix);
    const u = { uC: { value: new THREE.Color(cor) }, uF: { value: 1 }, uT: { value: Math.random() * 9 } };
    const m = new THREE.Mesh(ge, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 uC;uniform float uF,uT;varying vec2 vUv;${RUIDO}
void main(){float b=abs(vUv.y-.5)*2.,n=fb(vec2(vUv.x*5.-uT*2.2,vUv.y*2.6));float a=smoothstep(1.,.05,b+(n-.5)*.9)*pow(1.-vUv.x,1.5);float miolo=smoothstep(.42,0.,b)*pow(1.-vUv.x,2.4);vec3 c=mix(uC,vec3(1.),miolo*.85);gl_FragColor=vec4(c*(a*.8+miolo*.9)*uF,1.);
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
    return { m, u, passo(p, dt) {
      u.uT.value += dt; P.unshift(p.clone()); if (P.length > N_FITA) P.pop(); camera.getWorldPosition(W);
      for (let i = 0; i < N_FITA; i++) { const a = P[Math.min(i, P.length - 1)], q = P[Math.min(i + 1, P.length - 1)], z = P[Math.max(0, Math.min(i, P.length - 1) - 1)]; V.copy(z).sub(q); L.copy(W).sub(a); V.cross(L); if (V.lengthSq() < 1e-9) V.set(0, 1, 0); V.normalize().multiplyScalar(larga * (1 - i / N_FITA * .75)); pos.set([a.x + V.x, a.y + V.y, a.z + V.z, a.x - V.x, a.y - V.y, a.z - V.z], i * 6); }
      ge.attributes.position.needsUpdate = true;
    } };
  }
  /** Clarão de luz de frente para a câmera: raios irregulares que abrem e se desfazem. */
  function clarao(p, cor, tam = 5, dura = .7) {
    const u = { uC: { value: new THREE.Color(cor) }, uK: { value: 0 }, uS: { value: Math.random() * 40 }, uG: { value: chao(p.x, p.z) } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, vertexShader: 'varying vec2 vUv;varying float vY;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform vec3 uC;uniform float uK,uS,uG;varying vec2 vUv;varying float vY;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);float raio=pow(fb(vec2(a*3.2+uS,uK*1.4)),2.2)*2.6+pow(vn(vec2(a*9.+uS,uK*2.)),5.)*1.6;float ab=.18+.82*sqrt(uK);
float luz=smoothstep(ab*(.35+raio*.6),0.,r)*(1.-uK);float n=fb(p*4.+uS);float frente=smoothstep(.16,0.,abs(r-ab*.82+(n-.5)*.22))*smoothstep(.25,.7,n)*(1.-uK);float nucleo=smoothstep(.3*(1.-uK),0.,r)*(1.-uK)*1.6;
vec3 c=uC*(luz*.75+frente*.8)+vec3(1.)*(nucleo*.8+luz*luz*.25);gl_FragColor=vec4(c*smoothstep(1.,.8,r)*smoothstep(uG,uG+1.1,vY),1.);/* some antes do chão: sem linha reta onde a luz encosta */
#include <colorspace_fragment>
}` })); m.position.copy(p); m.renderOrder = 7; scene.add(m);
    return poe({ t: 0, tick(t) { const k = t / dura; if (k >= 1) { some(m); return false; } u.uK.value = k; m.quaternion.copy(camera.quaternion); } });
  }
  /** Onda que corre rente ao chão e levanta uma parede baixa de luz partida. arco (em radianos) deixa só a frente. */
  function onda(x, z, raio, cor, { dura = .55, yaw = 0, arco = Math.PI * 2, alto = 1.1 } = {}) {
    const S = 56, vs = [], uv = [], ix = []; for (let i = 0; i <= S; i++) { const a = yaw - arco / 2 + arco * i / S; for (let j = 0; j < 4; j++) { vs.push(Math.sin(a), j, Math.cos(a)); uv.push(i / S * arco * 3, j / 3); } if (i) for (let j = 0; j < 3; j++) { const q = (i - 1) * 4 + j; ix.push(q, q + 1, q + 4, q + 4, q + 1, q + 5); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix);
    const u = { uC: { value: new THREE.Color(cor) }, uK: { value: 0 }, uR: { value: raio }, uA: { value: alto }, uB: { value: arco < 6 ? arco * 3 : 0 }, uS: { value: Math.random() * 30 } };
    const m = new THREE.Mesh(ge, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `uniform float uK,uR,uA,uS;varying vec2 vUv;${RUIDO}
void main(){vUv=uv;float j=position.y/3.;float r=uR*(.12+.88*(1.-pow(1.-uK,2.6)));float alt=uA*(.35+1.3*fb(vec2(uv.x*2.+uS,uK*3.)))*sin(min(1.,uK*2.4+.2)*1.5708)*(1.-uK*.6);vec3 p=vec3(position.x*(r-(1.-j)*r*.16-j*j*.35),j*alt+.05,position.z*(r-(1.-j)*r*.16-j*j*.35));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 uC;uniform float uK,uB,uS;varying vec2 vUv;${RUIDO}
void main(){float n=fb(vec2(vUv.x*2.2+uS,vUv.y*2.4-uK*3.5)),y=vUv.y;float veio=smoothstep(.3,.72,vn(vec2(vUv.x*7.+uS,vUv.y*1.2-uK*4.)));float a=smoothstep(1.,.1,y+(n-.45)*1.5)*smoothstep(0.,.3,y+(n-.5)*.35)*(.25+.9*veio);float fio=smoothstep(.1,0.,abs(n-.5))*(1.-y);if(uB>0.)a*=smoothstep(0.,.9,min(vUv.x,uB-vUv.x));a*=1.-uK*uK;gl_FragColor=vec4(mix(uC,vec3(1.),fio*.6)*a*.85,1.);
#include <colorspace_fragment>
}` })); m.position.set(x, chao(x, z), z); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
    return poe({ t: 0, tick(t) { const k = t / dura; if (k >= 1) { some(m); return false; } u.uK.value = k; } });
  }
  /** Raio que desce quebrado, com dois galhos, e acende o chão. */
  function raio(x, z, cor) {
    const y0 = chao(x, z), g = new THREE.Group(), u = { uC: { value: new THREE.Color(cor) }, uF: { value: 1 } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uC;uniform float uF;varying vec2 vUv;void main(){float b=abs(vUv.y-.5)*2.;float a=pow(1.-b,2.);gl_FragColor=vec4((uC*a*1.3+vec3(1.)*smoothstep(.3,0.,b)*1.4)*uF,1.);\n#include <colorspace_fragment>\n}' });
    camera.getWorldPosition(W); L.set(W.z - z, 0, x - W.x).normalize();
    const risco = (ax, ay, bx, by, w, n) => { const vs = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const k = i / n, d = i && i < n ? (Math.random() - .5) * 1.5 * w * 4 : 0, px = ax + (bx - ax) * k + d, py = ay + (by - ay) * k, q = w * (1 - k * .35); vs.push(x + L.x * (px - q), y0 + py, z + L.z * (px - q), x + L.x * (px + q), y0 + py, z + L.z * (px + q)); uv.push(k, 0, k, 1); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); const m = new THREE.Mesh(ge, mat); m.frustumCulled = false; m.renderOrder = 7; g.add(m); };
    risco(1.2, 15, 0, 0, .3, 13); risco(.7, 9, 2.6, 4.2, .13, 7); risco(.4, 6.4, -2.1, 2.6, .11, 6); scene.add(g); clarao(V.set(x, y0 + 1, z).clone(), cor, 6, .4); onda(x, z, 3, cor, { dura: .4, alto: .7 });
    return poe({ t: 0, tick(t) { if (t > .34) { some(g); return false; } u.uF.value = (t < .06 ? 1.4 : 1 - t / .34) * (Math.floor(t * 40) % 3 === 1 ? .45 : 1); } });
  }
  /** Fogo no chão, por onde o dash passou. */
  function brasa(x, z, dura, tom) {
    const y = chao(x, z), u = { uK: { value: 0 }, uT: { value: Math.random() * 20 }, uA: { value: new THREE.Vector3(...(tom === 'raio' ? [.1, .2, 1] : tom === 'ouro' ? [1, .5, .08] : [1, .24, .03])) }, uB: { value: new THREE.Vector3(...(tom === 'raio' ? [.62, .82, 1] : tom === 'ouro' ? [1, .95, .62] : [1, .82, .35])) } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}',
      fragmentShader: `uniform float uK,uT;uniform vec3 uA,uB;varying vec2 vUv;${RUIDO}
void main(){vec2 p=vUv;float x=(p.x-.5)*2.;x+=(fb(vec2(p.x*3.,p.y*2.5-uT*1.8))-.5)*(.3+p.y);float n=fb(vec2(x*3.,p.y*3.-uT*2.6));float a=smoothstep(.75,.1,abs(x)*(1.+p.y*1.3))*smoothstep(.92,.1,p.y+(.5-n)*.9)*smoothstep(0.,.34,p.y+(fb(vec2(p.x*5.,uT*.9))-.5)*.3-abs(x)*.12);a*=1.-uK*uK;vec3 c=mix(uA,uB,smoothstep(.35,.95,a*n*2.));gl_FragColor=vec4(c*a*1.5,1.);
#include <colorspace_fragment>
}` })); m.position.set(x, y + 1.02, z); m.renderOrder = 4; scene.add(m);
    return poe({ t: 0, tick(t, dt) { if (t >= dura) { some(m); return false; } u.uT.value += dt; u.uK.value = t / dura; } });
  }
  return {
    pede, clarao, onda, raio, brasa, get pronto() { return !!lascas; },
    /** A lasca que o dono carrega acima da cabeça. onde() → {x,y,z} ou null quando ele cai. */
    marca(n, cor, onde) {
      pede(); this.solta(); let g = null; const fi = fita(cor, .07), p = new THREE.Vector3();
      marca = poe({ t: 0, fim: false, tick(t, dt) { if (this.fim) { if (g) some(g); some(fi.m); if (marca === this) marca = null; return false; } const o = onde(); if (!g && lascas) { g = lasca(n, cor); g.scale.setScalar(.42); scene.add(g); } if (!o) { fi.m.visible = false; if (g) g.visible = false; return; } p.set(o.x + Math.cos(t * 1.7) * .34, o.y + .5 + Math.sin(t * 2.3) * .1, o.z + Math.sin(t * 1.7) * .34); if (g) { g.visible = true; g.position.copy(p); if (g.userData.peca) g.userData.peca.rotation.set(.2, t * 1.6, .15); g.userData.brilho.material.opacity = .42 + .16 * Math.sin(t * 4); } fi.m.visible = true; fi.passo(p, dt); } });
    },
    solta() { if (marca) marca.fim = true; },
    /** Sai do corpo do demônio, para no ar e volta para o peito do herói. */
    volta(de, n, cor, alvo, chegou) {
      pede(); const a = de.clone(), alto = a.clone().setY(a.y + 1.5), p = a.clone(), fi = fita(cor, .15), lado = Math.random() < .5 ? -1 : 1; let g = null, b0 = null; clarao(a.clone().setY(a.y + .3), cor, 3.4, .55);
      return poe({ t: 0, voa: true, tick(t, dt) {
        if (!g && lascas) { g = lasca(n, cor); scene.add(g); } const H = alvo();
        if (t < 1.25) { const k = suave(Math.min(1, t / .8)); p.lerpVectors(a, alto, k); p.y += Math.sin(t * 3) * .05; } else { if (!b0) b0 = p.clone(); const k = Math.min(1, (t - 1.25) / .75), e = k * k * k; p.lerpVectors(b0, H, e); L.copy(H).sub(b0); p.x += L.z * .28 * lado * Math.sin(k * Math.PI) * (1 - e); p.z -= L.x * .28 * lado * Math.sin(k * Math.PI) * (1 - e); p.y += Math.sin(k * Math.PI) * 1.1 * (1 - e); if (k >= 1) { if (g) some(g); some(fi.m); clarao(H, cor, 4.6, .6); chegou && chegou(); return false; } }
        if (g) { g.position.copy(p); const s = t < 1.25 ? .3 + .55 * Math.min(1, t / .6) : .85 - .5 * Math.min(1, (t - 1.25) / .75); g.scale.setScalar(s); if (g.userData.peca) g.userData.peca.rotation.set(.3 * Math.sin(t * 2), t * (t < 1.25 ? 3 : 12), .2); } fi.passo(p, dt);
      } });
    },
    /** Despertar: as três lascas giram em volta do herói, se encaixam na frente do peito e viram luz. dura ~4 s; aoAcender no encaixe. */
    desperta(cor, alvo, aoAcender) {
      pede(); const G = [1, 2, 3].map(n => ({ n, g: null, fi: fita(cor, .13), p: new THREE.Vector3() })), aura = criaAura(THREE, { cor, forca: 0, pontoMap: ponto, leve }); let acendeu = false, joia = null; scene.add(aura.group);
      return poe({ t: 0, tick(t, dt) {
        const H = alvo(); aura.group.position.set(H.x, H.y - 1.25, H.z); aura.tick(dt);
        if (t < 2.6) { const k = suave(Math.min(1, t / 2.3)), r = 2.1 * (1 - k) + .0; aura.forca(k * .3); for (const f of G) { if (!f.g && lascas) { f.g = lasca(f.n, cor); scene.add(f.g); } const a = f.n * 2.094 + t * (1.6 + 3.4 * k); f.p.set(H.x + Math.sin(a) * r, H.y - 1 + 1.75 * k + Math.sin(a * .5) * .3 * (1 - k), H.z + Math.cos(a) * r); f.fi.passo(f.p, dt); if (f.g) { f.g.position.copy(f.p); f.g.scale.setScalar(.7 - .2 * k); if (f.g.userData.peca) f.g.userData.peca.rotation.y = -a * 1.4; } } return; }
        if (!joia) { for (const f of G) { if (f.g) some(f.g); f.fi.u.uF.value = .7; } joia = new THREE.Group(); for (const n of [1, 2, 3]) if (lascas) { const l = lasca(n, cor, false); l.userData.brilho.visible = false; joia.add(l); } const s = brilho(cor, .8, 2.6); joia.add(s); joia.userData.s = s; scene.add(joia); clarao(V.set(H.x, H.y + .75, H.z).clone(), cor, 4, .4); }
        for (const f of G) f.fi.passo(f.p.set(H.x, H.y + .75, H.z), dt);
        if (t < 3.3) { const k = (t - 2.6) / .7; joia.position.set(H.x, H.y + .75 - .75 * suave(Math.max(0, k * 2 - 1)), H.z); joia.scale.setScalar(.55 * (1 + .12 * Math.sin(k * 9)) * (1 - .8 * Math.max(0, k * 2 - 1))); joia.rotation.y = t * 5; aura.forca(.3 + k * .3); return; }
        if (!acendeu) { acendeu = true; joia.visible = false; for (const f of G) f.fi.m.visible = false; clarao(H.clone(), cor, 11, 1.1); clarao(H.clone(), 0xffffff, 6, .5); onda(H.x, H.z, 9, cor, { dura: 1.1, alto: 2.4 }); setTimeout(() => onda(H.x, H.z, 6, brancoDe(cor), { dura: .8, alto: 1.4 }), 170); aoAcender && aoAcender(); }
        const q = t - 3.3; aura.group.scale.setScalar(1 + .35 * Math.exp(-q * 1.5)); aura.forca(Math.max(0, q < .3 ? 1 : 1 - (q - .3) / 6)); if (q > 6.4) { some(aura.group); some(joia); for (const f of G) some(f.fi.m); return false; }
      } });
    },
    /** Mod 557: os quatro fragmentos dos Bispos giram em volta do herói e entram nele, um por um. entrou(i) em cada encaixe. */
    quatro(cores, alvo, entrou) {
      pede(); const ENTRA = [3.5, 4.3, 5.1, 5.9], G = cores.map((cor, i) => ({ cor, i, g: null, fi: fita(cor, .08), p: new THREE.Vector3(), de: null, foi: false }));
      return poe({ t: 0, fim: false, tick(t, dt) {
        const H = alvo(); let resta = 0;
        for (const f of G) {
          if (f.foi) continue; resta++; if (!f.g && lascas) { f.g = lasca(f.i % 3 + 1, f.cor); f.g.userData.brilho.scale.multiplyScalar(.75); scene.add(f.g); }
          const nasce = suave(Math.min(1, t / 1.1)), a = f.i * Math.PI / 2 + t * (.9 + t * .16), r = 1.75 - .35 * suave(Math.min(1, t / 3.4)); f.p.set(H.x + Math.sin(a) * r, H.y - .9 + nasce * (.95 + .22 * Math.sin(t * 1.8 + f.i * 1.6)), H.z + Math.cos(a) * r);
          const k = (t - ENTRA[f.i]) / .34; if (k > 0) { if (!f.de) f.de = f.p.clone(); f.p.lerpVectors(f.de, H, Math.min(1, k * k)); }
          f.fi.passo(f.p, dt); if (f.g) { f.g.position.copy(f.p); f.g.scale.setScalar(.36 * nasce * (1 - .5 * prende(k, 0, 1))); if (f.g.userData.peca) f.g.userData.peca.rotation.set(.25, t * (1.4 + 9 * prende(k, 0, 1)), .15); }
          if (k >= 1 || this.fim) { f.foi = true; if (f.g) some(f.g); some(f.fi.m); if (!this.fim) { clarao(H.clone(), f.cor, 3.6, .5); entrou && entrou(f.i); } }
        }
        return resta ? undefined : false;
      } });
    },
    tick(dt) { for (let i = vivos.length - 1; i >= 0; i--) { const f = vivos[i]; f.t += dt; if (f.tick(f.t, dt) === false) vivos.splice(i, 1); } },
    get quantos() { return vivos.length; },
    get voando() { return vivos.some(f => f.voa); }
  };
}

/* ------------------------------------------------------------------ ícones dos dons */
const hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
/** Mod 546 (A6): cada dom e cada caminho de magia tem a sua pintura em assets/ui/dons. */
/** Caminho de poder de Bispo tem id 'poder-tipo' e usa a pintura do tipo (Mod 565). */
export const imagemDoDom = id => './assets/ui/dons/' + String(id).replace(/^\w+-/, 'tipo-') + '.webp';
export const iconeDoDom = (id, cor) => '<img class="dom-ico" alt="" src="' + imagemDoDom(id) + '" style="--d:' + (typeof cor === 'number' ? hex(cor) : cor) + '">';

/* ------------------------------------------------------------------ tela */
export function createEvolucaoHud(doc = document) {
  const quadro = doc.getElementById('frag-count'), p = doc.createElement('section'); p.id = 'dom-escolha'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Escolha um dom'); doc.body.append(p); let chave = '', aberto = null;
  const tecla = e => { if (!aberto) return; const n = '123'.indexOf(e.key); if (n >= 0 && e.key) { e.preventDefault(); e.stopImmediatePropagation(); pega(n); } }; addEventListener('keydown', tecla, true);
  function pega(n) { const a = aberto; if (!a || !a.ato.dons[n] || performance.now() < a.vale) return; aberto = null; p.classList.add('foi'); p.querySelectorAll('.dom')[n].classList.add('sim'); setTimeout(() => { p.hidden = true; p.classList.remove('foi', 'in'); a.ok(a.ato.dons[n].id); }, 420); }
  return {
    /** q: { tem, de, dono, lugar } ou null */
    quadro(q) { if (!quadro) return; const k = q ? q.tem + q.dono : ''; if (k === chave) return; chave = k; quadro.hidden = !q; if (q) { quadro.innerHTML = '<span>' + [0, 1, 2].map(i => '<i' + (i < q.tem ? ' class="on"' : '') + '></i>').join('') + '</span><b></b>'; quadro.querySelector('b').textContent = 'Fragmento da luz: ' + q.dono + ', ' + q.lugar; } },
    /** Mod 503: a mesma tela serve para o caminho da magia (dois cartões, título próprio). */
    escolhe(ato, ganhos, ok, titulo = 'Escolha um dom') {
      p.style.setProperty('--d', hex(ato.cor)); p.innerHTML = '<div class="dom-caixa"><p class="dom-k"></p><h2></h2><p class="dom-g"></p><div class="dom-linha"></div><p class="dom-n">Você pode trocar depois, no inventário.</p></div>';
      p.setAttribute('aria-label', titulo); p.querySelector('h2').textContent = titulo; p.querySelector('.dom-k').textContent = ato.nome; p.querySelector('.dom-g').textContent = ganhos; const L = p.querySelector('.dom-linha'); L.classList.toggle('dois', ato.dons.length === 2);
      ato.dons.forEach((d, i) => { const b = doc.createElement('button'); b.type = 'button'; b.className = 'dom'; b.innerHTML = iconeDoDom(d.id, ato.cor) + '<strong></strong><span></span><kbd>' + (i + 1) + '</kbd>'; b.querySelector('strong').textContent = d.nome; b.querySelector('span').textContent = d.texto; b.addEventListener('click', () => pega(i)); L.append(b); });
      aberto = { ato, ok, vale: performance.now() + 450 }; p.hidden = false; void p.offsetWidth; p.classList.add('in'); L.firstChild.focus({ preventScroll: true });
    },
    get aberto() { return !!aberto; }
  };
}
