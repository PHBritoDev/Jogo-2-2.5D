/**
 * Mod 567 — o que se vê das marcas da espada: o eco do golpe, as espadas de luz e o corte que voa. Regras em marcas.js.
 * O eco usa a trilha real do último golpe e as espadas são a que está na mão: nada aqui é enfeite de prateleira.
 */
const RUIDO = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}';
export function criaMarcas3D(THREE, scene, { slash, lamina, alvo, chao }) {
  const vivos = [], V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), CIMA = new THREE.Vector3(0, 1, 0);
  let grava = null, ultima = null;
  const luz = cor => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(cor) }, uF: { value: 1 } }, transparent: true, depthWrite: true, fog: false,
    vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 uC;uniform float uF;varying vec3 vN;varying vec3 vV;void main(){float r=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.4);vec3 c=mix(uC*.7,vec3(1.,.96,.86),r*.6);gl_FragColor=vec4(c*(.8+r*1.1)*uF,min(1.,uF));\n#include <colorspace_fragment>\n}' });
  /** Cópia da espada da mão, só com a luz dela. A geometria é emprestada; só o material é nosso. */
  function espectro(cor) {
    const L = lamina(); if (!L || !L.raiz) return null; const mat = luz(cor), g = new THREE.Group(), c = new THREE.Group(); L.raiz.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(L.raiz.matrixWorld).invert();
    L.raiz.traverse(o => { if (!o.isMesh || o.name === 'Aura467' || o.visible === false) return; const m = new THREE.Mesh(o.geometry, mat); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(inv, o.matrixWorld); m.frustumCulled = false; c.add(m); });
    if (!c.children.length) { mat.dispose(); return null; }
    /* deita a lâmina no eixo Y, ponta para cima, com o meio na origem */
    const a = L.base.clone(), b = L.ponta.clone(), d = b.clone().sub(a).normalize(); c.position.copy(a).add(b).multiplyScalar(-.5); const gira = new THREE.Group(); gira.quaternion.setFromUnitVectors(d, CIMA); gira.add(c); L.raiz.getWorldScale(W); gira.scale.copy(W); g.add(gira);
    g.userData.solta = () => { scene.remove(g); mat.dispose(); }; g.userData.mat = mat; scene.add(g); return g;
  }
  return {
    /** Cada amostra do último golpe passa por aqui enquanto ele corta. */
    amostra(serial, base, ponta, t) { if (!grava || grava.s !== serial) grava = { s: serial, t0: t, L: [] }; if (grava.L.length < 60) grava.L.push([t - grava.t0, base.x, base.y, base.z, ponta.x, ponta.y, ponta.z]); ultima = grava; },
    /** Repete a trilha do último golpe, um passo à frente. */
    eco(estilo, yaw, aoBater) {
      const R = ultima; if (!R) return false; const dx = Math.sin(yaw) * .55, dz = Math.cos(yaw) * .55, key = 'eco' + R.s; let i = 0, bateu = false;
      vivos.push({ t: -.24, tick(t) { while (i < R.L.length && R.L[i][0] <= t) { const p = R.L[i++]; slash.sample(key, { x: p[1] + dx, y: p[2] + .12, z: p[3] + dz }, { x: p[4] + dx, y: p[5] + .12, z: p[6] + dz }, { style: estilo, gain: 1.05, extend: 1.75 }); } if (!bateu && t > .05) { bateu = true; aoBater(); } return i < R.L.length || !bateu; } }); return true;
    },
    /** As espadas sobem atrás do herói em leque, miram e caem uma por uma. bate(n, ponto) em cada acerto. */
    irmas(n, cor, heroi, yaw, bate) {
      let ok = 0; for (let k = 0; k < n; k++) { const g = espectro(cor); if (!g) return false; ok++; const u = n === 1 ? 0 : k / (n - 1) * 2 - 1, de = new THREE.Vector3(), foi = new THREE.Vector3(); let saiu = false, fim = null;
        vivos.push({ t: -k * .05, solta: g.userData.solta, tick(t, dt) {
          if (t < 0) { g.visible = false; return true; } g.visible = true; const H = heroi(), parte = .42 + k * .11;
          if (t < parte) { const s = Math.min(1, t / .26), e = 1 - Math.pow(1 - s, 3), r = 1.05 + Math.abs(u) * .35, lx = Math.cos(yaw) * u * r - Math.sin(yaw) * .55, lz = -Math.sin(yaw) * u * r - Math.cos(yaw) * .55; g.position.set(H.x + lx * e, H.y + .9 + (1.35 - Math.abs(u) * .45) * e, H.z + lz * e); g.quaternion.setFromAxisAngle(V.set(Math.sin(yaw), 0, Math.cos(yaw)), -u * .5 * e); g.scale.setScalar(.35 + .65 * e); g.userData.mat.uniforms.uF.value = .5 + e * .7;
            const A = alvo(); if (A && s >= 1) { V.set(A.x, A.y + A.h * .55, A.z).sub(g.position).normalize(); Q.setFromUnitVectors(CIMA, V); g.quaternion.slerp(Q, Math.min(1, (t - .26) / Math.max(.01, parte - .26))); } return true; }
          if (!saiu) { saiu = true; de.copy(g.position); const A = alvo(); if (!A) { fim = de.clone().add(V.set(Math.sin(yaw) * 9, -.6, Math.cos(yaw) * 9)); } else fim = new THREE.Vector3(A.x + u * .3, A.y + A.h * (.45 + .12 * (k % 3)), A.z); foi.copy(fim).sub(de).normalize(); g.quaternion.setFromUnitVectors(CIMA, foi); }
          const q = Math.min(1, (t - parte) / Math.max(.09, de.distanceTo(fim) / 46)); g.position.lerpVectors(de, fim, q);  g.scale.set(.85, 1 + 1.1 * q, .85); g.userData.mat.uniforms.uF.value = 1.15;
          if (q < 1) return true; bate(k, fim, foi); return false; } }); }
      return ok > 0;
    },
    /** O corte largo que sai do último golpe e atravessa quem estiver na frente. passou(x, z) a cada quadro. */
    horizonte(cor, de, yaw, longe, passou) {
      const N = 40, pos = [], uv = [], ix = []; for (let i = 0; i <= N; i++) { const a = (i / N - .5) * 2.35, r = 2.5, esp = 1.05 * Math.pow(Math.cos(a / 2.35 * Math.PI), .7); for (const s of [0, 1]) { pos.push(Math.sin(a) * (r - s * esp), 0, Math.cos(a) * (r - s * esp) - 1.6); uv.push(i / N, s); } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix);
      const u = { uC: { value: new THREE.Color(cor) }, uT: { value: 0 }, uF: { value: 1 } }, mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 uC;uniform float uT,uF;varying vec2 vUv;' + RUIDO + 'void main(){float n=vn(vec2(vUv.x*26.,vUv.y*3.-uT*11.)),fio=smoothstep(.2,.0,vUv.y),corpo=pow(1.-vUv.y,1.5)*smoothstep(.12,.7,n+.45-vUv.y*.7);float a=clamp(fio+corpo*.85,0.,1.)*smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x)*uF;vec3 c=mix(uC,vec3(1.,.98,.9),fio*.9+corpo*.15);gl_FragColor=vec4(c*a,a*.8);\n#include <colorspace_fragment>\n}' });
      const g = new THREE.Group(), a = new THREE.Mesh(ge, mat), b = new THREE.Mesh(ge, mat); a.frustumCulled = b.frustumCulled = false; a.renderOrder = b.renderOrder = 11; b.rotation.z = .16; b.scale.setScalar(.8); g.add(a, b); g.rotation.set(-.62, yaw, -.3, 'YXZ'); scene.add(g); const sx = Math.sin(yaw), sz = Math.cos(yaw); let d = 0, y = de.y;
      vivos.push({ t: 0, solta() { scene.remove(g); ge.dispose(); mat.dispose(); }, tick(t, dt) { d = Math.min(longe, d + 25 * dt); const x = de.x + sx * d, z = de.z + sz * d; y += (chao(x, z) + 1 - y) * Math.min(1, dt * 9); g.position.set(x, y, z); g.scale.setScalar(.95 + .6 * Math.min(1, d / 6)); u.uT.value = t; u.uF.value = Math.min(1, (longe - d) / 3); const segue = passou(x, z); return segue !== false && d < longe; } });
    },
    tick(dt) { for (let i = vivos.length - 1; i >= 0; i--) { const f = vivos[i]; f.t += dt; if (f.tick(f.t, dt) === false) { f.solta && f.solta(); vivos.splice(i, 1); } } },
    limpa() { for (const f of vivos.splice(0)) f.solta && f.solta(); }, get vivos() { return vivos.length; }
  };
}
