/**
 * Mod 555 — o Portão da Ganância (pedido do criador: cena no clima do portão das sombras do Shadow Fight). Uma porta dupla de pedra
 * negra e ouro, de 24 m, que sobe da areia. Quatro trancas, uma por Bispo, seguram as folhas com correntes; elas estouram em ordem,
 * o olho dela racha no meio e as folhas abrem para um poço de luz que puxa a areia para dentro.
 * Só desenho: quem comanda é a cena (act6-flow.js). `s`: sobe 0-1, selo[4] 1-0, abre 0-1, puxa 0-1. A frente é +z.
 */
import { chapa, junta, arco, caixa, RUIDO } from './portal-bispo2-3d.js';
export const PORTAO = Object.freeze({ vao: 5.2, reto: 9.6, altura: 24, fundo: 2.6, recuo: 28, cores: Object.freeze([0xff3b2e, 0xff8a24, 0x9a5cff, 0x3fa8ff]) });
const TAU = Math.PI * 2, sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Altura do vão no afastamento |x| (arco ogival). */
export const tetoDoVao = x => PORTAO.reto + Math.sqrt(Math.max(0, (PORTAO.vao * 1.5) ** 2 - (Math.abs(x) + PORTAO.vao * .5) ** 2));
/** Quanto cada folha gira, em radianos: começa pesada e solta no fim. */
export const giroDaFolha = k => ss(0, 1, k) * (.35 + .65 * k) * 1.68;
/** Uma folha da porta: contorno ogival, moldura, travessas e nervuras, com o canto da dobradiça na origem. */
function folha(THREE, l) {
  const V = PORTAO.vao, k = sorte(l > 0 ? 91 : 53), S = new THREE.Shape(), pts = []; for (let i = 0; i <= 14; i++) { const x = V * i / 14; pts.push([x, tetoDoVao(x) - .12]); }
  const X = x => l * (x - V); S.moveTo(X(.03), .1); for (const [x, y] of pts) S.lineTo(X(Math.max(.03, x)), y); S.lineTo(X(V - .06), .1); S.closePath();
  const g0 = new THREE.ExtrudeGeometry(S, { depth: .9, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 1 }); g0.translate(0, 0, -.45); if (l < 0) g0.scale(1, 1, 1);
  const P = [[g0, [.3, .28, .3]]], O = [], bloco = (w, h, d, x, y, z, rz, t) => P.push([caixa(THREE, w, h, d, X(x), y, z, rz * l), t]);
  for (const y of [1.1, 4.1, 7.2, 10.4]) { bloco(V - .5, .52, 1.5, V / 2, y, .05, 0, [.52, .47, .44]); for (let i = 0; i < 6; i++) { const c = new THREE.CylinderGeometry(.13, .17, .22, 8); c.rotateX(Math.PI / 2); c.translate(X(.6 + i * .8), y, .88); O.push([c, [1, .8, .5]]); } }
  for (let i = 0; i < 5; i++) { const x = .55 + i * .98, h = tetoDoVao(x) - 1.4; bloco(.3, h, 1.18, x, h / 2 + .7, .02, 0, [.38 + k() * .1, .34, .35]); }
  /* placas quebradas em cima, como osso empilhado */ for (let i = 0; i < 16; i++) { const x = .5 + k() * (V - 1), y = 11.4 + k() * (tetoDoVao(x) - 12.6); if (y > 11) bloco(.7 + k() * .6, .5 + k() * .7, 1.25 + k() * .3, x, y, .05, (k() - .5) * .7, [.36 + k() * .16, .33, .34]); }
  /* metade do olho dela em relevo de ouro */ for (const [r0, r1, z] of [[2.15, 2.5, .86], [1.55, 1.68, .82]]) { const a = arco(THREE, r0, r1, l > 0 ? -Math.PI / 2 : Math.PI / 2, l > 0 ? Math.PI / 2 : Math.PI * 1.5, .28, 0, .03); a.scale(1, .62, 1); a.translate(X(0), 8.8, z); O.push([a, [1, .82, .5]]); }
  for (let i = 0; i < 7; i++) { const a = -1.25 + i * .417, c = Math.cos(a), s = Math.sin(a); const q = caixa(THREE, .16, 1.1, .2, X(0) + l * c * 3.3, 8.8 + s * 2.35, .9, l * (a - Math.PI / 2)); O.push([q, [1, .8, .48]]); }
  return [P, O];
}
/** O batente: blocos gastos dos dois lados, aduelas no arco e chifres que fecham por cima. */
function batente(THREE) {
  const V = PORTAO.vao, k = sorte(417), P = [], O = [], cinza = v => [v * 1.02, v * .94, v * .95];
  for (const l of [-1, 1]) {
    for (let y = 0; y < 10.2;) { const h = .9 + k() * 1.1; P.push([caixa(THREE, 2.5 + k() * .5, h - .04, 3.4 + k() * .7, l * (V + 1.4 + k() * .15), y + h / 2, 0, (k() - .5) * .03), cinza(.4 + k() * .22)]); P.push([caixa(THREE, 1.7 + k() * .8, h * .9, 2.3 + k() * .8, l * (V + 3.2 + k() * .4), y + h / 2 - .1, -.3, (k() - .5) * .08), cinza(.28 + k() * .18)]); y += h; }
    for (let i = 0; i < 4; i++) P.push([caixa(THREE, 1.5, 3.6 - i * .5, 2, l * (V + 5 + i * 1.15), 1.6 - i * .3, -.2, -l * (.18 + i * .12)), cinza(.26 + k() * .16)]); // escoras tombadas
    P.push([caixa(THREE, 3.3, .8, 4.6, l * (V + 1.6), .35, 0, 0), cinza(.55)], [caixa(THREE, 3.1, .7, 4.3, l * (V + 1.5), 10.1, 0, 0), cinza(.6)]);
    /* aduelas da ogiva */ const cx = -l * V * .5, R = V * 1.5; for (let i = 0; i < 9; i++) { const a0 = i * .1374, w = .1374 - .012, d = 2.9 + k() * .6, r1 = R + 1.9 + k() * .7, g = arco(THREE, R + .05, r1, l > 0 ? a0 : Math.PI - a0 - w, l > 0 ? a0 + w : Math.PI - a0, d, 0, .07); g.translate(cx, PORTAO.reto, 0); if (i < 9) P.push([g, cinza(.42 + k() * .22)]); }
    /* chifre: três segmentos afinando que sobem e fecham sobre a porta */ let x = l * (V + 2.6), y = 10.6, a = Math.PI / 2 - l * .5; for (let i = 0; i < 9; i++) { const L = 1.75 - i * .06, w = 1.75 * (1 - i / 9.6), nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L; P.push([caixa(THREE, w, L * 1.16, w * 1.15, (x + nx) / 2, (y + ny) / 2, -.1, a - Math.PI / 2), cinza(.3 + (i % 2) * .12)]); x = nx; y = ny; a += l * .175; }
    for (let i = 0; i < 6; i++) O.push([caixa(THREE, .34, 1, .2, l * (V + 1.35), 1.6 + i * 1.5, 2.02, 0), [1, .8, .5]]);
  }
  /* fecho da ogiva: bloco em cunha e três pontas */ const ty = tetoDoVao(0); P.push([caixa(THREE, 2.1, 3.5, 3.9, 0, ty + 1.5, 0, 0), cinza(.62)], [caixa(THREE, 1.3, 4.6, 2.6, 0, ty + 3.4, -.2, 0), cinza(.44)], [caixa(THREE, .7, 5, 1.6, 0, ty + 5, -.3, 0), cinza(.34)]); for (const l of [-1, 1]) P.push([caixa(THREE, .7, 4, 1.8, l * 1.5, ty + 2.6, -.2, -l * .3), cinza(.38)]); O.push([caixa(THREE, .5, 2, .3, 0, ty + 1.5, 2, 0), [1, .82, .5]]);
  for (let i = 0; i < 4; i++) P.push([caixa(THREE, 13 - i * 1.4, .34, 7.4 - i * 1.3, 0, .12 + i * .16 - .3, .6 - i * .1, 0), cinza(.42 + i * .05)]);
  return [P, O];
}
const POCO = `uniform float uT,uK;varying vec2 vUv;varying vec3 vP;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;p.y+=.12;float r=length(p*vec2(1.,.8)),a=atan(p.y,p.x);vec3 c=vec3(.015,.004,.008);
for(int i=0;i<4;i++){float f=float(i);vec2 q=p+vP.xy*(.05+f*.035);float R=length(q*vec2(1.,.8)),A=atan(q.y,q.x),l=log(R+.06);vec2 d=vec2(cos(A+l*(1.7+f*.35)+uT*(.5-f*.08)),sin(A+l*(1.7+f*.35)+uT*(.5-f*.08)));
float n=fb(d*(2.3+f*1.4)+vec2(l*2.-uT*.55,f*7.));float fio=pow(n,2.6+f*.5)*smoothstep(.04,.34,R);c+=mix(vec3(1.,.22,.05),vec3(1.,.72,.22),f*.33)*fio*(1.5-f*.22);}
c=pow(c,vec3(1.9))*vec3(.95,.7,.55);float nucleo=exp(-r*r*30.);c+=vec3(1.,.86,.55)*nucleo*1.5;c*=1.-smoothstep(.0,.045,.05-abs(p.x)*1.4-abs(p.y)*.16)*step(abs(p.y),.32)*.96;
gl_FragColor=vec4(c*uK,1.);
#include <colorspace_fragment>
}`;
export function criaPortaoGanancia(THREE, { low = false } = {}) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.name = 'portao-ganancia-mod555'; g.add(corpo); const V = PORTAO.vao;
  const placa = chapa(THREE), pedra = new THREE.MeshStandardMaterial({ map: placa, emissiveMap: placa, vertexColors: true, roughness: .8, metalness: .06, emissive: 0x9a7a6a, emissiveIntensity: .34 }), ouro = new THREE.MeshStandardMaterial({ color: 0xe8b45a, vertexColors: true, roughness: .34, metalness: .75, emissive: 0x6a3c0a, emissiveIntensity: .5 });
  const poe = (pai, [P, O]) => { for (const [L, mat] of [[P, pedra], [O, ouro]]) if (L.length) { const m = new THREE.Mesh(junta(THREE, L), mat); m.castShadow = !low; m.receiveShadow = true; pai.add(m); } };
  poe(corpo, batente(THREE)); const folhas = [-1, 1].map(l => { const h = new THREE.Group(); h.position.set(l * V, .1, 1.1); poe(h, folha(THREE, l)); corpo.add(h); return h; });
  /* O poço, com o contorno do vão, e a fresta de luz no meio enquanto a porta está fechada. */
  const S = new THREE.Shape(); S.moveTo(-V, 0); for (let i = -14; i <= 14; i++) S.lineTo(V * i / 14, tetoDoVao(V * i / 14)); S.lineTo(V, 0); S.closePath(); const pg = new THREE.ShapeGeometry(S, 12), pp = pg.attributes.position, uv = pg.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / (V * 2) + .5, pp.getY(i) / 14.6);
  const u = { uT: { value: 0 }, uK: { value: 0 } }, poco = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 m=modelViewMatrix*vec4(position,1.);vP=normalize(m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: POCO })); poco.position.z = -1.15; corpo.add(poco);
  const soma = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false };
  const fresta = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 17), new THREE.ShaderMaterial({ ...soma, uniforms: u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,uK;varying vec2 vUv;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;float w=n(vec2(p.y*6.,uT*.9));float l=exp(-abs(p.x)*(60.-w*26.))*1.5+exp(-abs(p.x)*7.)*.3*w;gl_FragColor=vec4(vec3(1.,.58,.2)*l*smoothstep(1.,.75,abs(p.y))*uK,1.);
#include <colorspace_fragment>
}` })); fresta.position.set(0, 8, 2.12); corpo.add(fresta);
  /* Trancas: placa redonda da cor do Bispo, com aro de metal e duas correntes até o batente. */
  const elo = new THREE.TorusGeometry(.3, .085, 6, 12); elo.scale(1, 1.55, 1); const metal = new THREE.MeshStandardMaterial({ color: 0x4a4652, roughness: .4, metalness: .8, emissive: 0x120c14 });
  const selos = PORTAO.cores.map((cor, i) => { const y = [14.1, 11.5, 5.9, 3.1][i], h = new THREE.Group(); h.position.set(0, y, 2.55); corpo.add(h); const C = new THREE.Color(cor), R = 1.02;
    const partes = []; for (let q = 0; q < 8; q++) { const m = new THREE.Mesh(arco(THREE, .3, R, q / 8 * TAU + .03, (q + 1) / 8 * TAU - .03, .34, 0, .04), new THREE.MeshStandardMaterial({ color: 0x1c1820, roughness: .45, metalness: .6, emissive: C, emissiveIntensity: .2 })); h.add(m); partes.push({ m, a: (q + .5) / 8 * TAU, gira: (q % 2 ? 1 : -1) * (2 + q * .4) }); }
    const aro = new THREE.Mesh(arco(THREE, R + .06, R + .3, 0, TAU - .001, .5, 0, .05), metal); h.add(aro); const luz = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.ShaderMaterial({ ...soma, uniforms: { uC: { value: C }, uF: { value: .2 }, uT: u.uT }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uC;uniform float uF,uT;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float ris=smoothstep(.55,.9,sin(a*6.+uT*.4))*smoothstep(.36,.3,r)*smoothstep(.12,.16,r);float l=exp(-r*r*5.)*.32+exp(-pow((r-.375)*30.,2.))*1.5+ris*1.6+smoothstep(.1,.07,r)*2.2;gl_FragColor=vec4(uC*l*uF*smoothstep(1.,.6,r),1.);
#include <colorspace_fragment>
}` })); luz.position.z = .3; h.add(luz);
    const n = 24, elos = new THREE.InstancedMesh(elo, metal, n), d = new THREE.Object3D(), base = []; for (let q = 0; q < n; q++) { const l = q % 2 ? 1 : -1, t = Math.floor(q / 2), x = l * (R + .5 + t * .43), yy = Math.sin(t / 11 * Math.PI) * -.5 + t * .05; base.push([x, yy, l, t]); d.position.set(x, yy, -.05); d.rotation.set(t % 2 ? Math.PI / 2 : 0, 0, Math.PI / 2 + l * .05); d.updateMatrix(); elos.setMatrixAt(q, d.matrix); } elos.castShadow = !low; elos.frustumCulled = false; h.add(elos);
    return { h, partes, aro, luz, elos, base, d, y, q: -1 }; });
  /* Areia e brasa sugadas para o poço. */
  const N = low ? 130 : 300, k = sorte(88), at = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) at[i] = k(); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); bg.setAttribute('aS', new THREE.BufferAttribute(at, 4));
  const pu = { ...u, uP: { value: 0 } }, grao = new THREE.Points(bg, new THREE.ShaderMaterial({ uniforms: pu, transparent: true, depthWrite: false, fog: false, vertexShader: `attribute vec4 aS;uniform float uT,uP;varying float vA,vB;void main(){float v=fract(aS.x+uT*(.22+.3*aS.y));float a=aS.z*6.2832+v*2.4;float r=(1.-v)*(4.+13.*aS.w)+.4;vec3 p=vec3(cos(a)*r,7.+sin(a)*r*.62-(1.-v)*3.,(1.-v)*(6.+20.*aS.y)-1.);p.y=max(p.y,.2);vB=step(.7,aS.w);vA=smoothstep(0.,.15,v)*smoothstep(1.,.85,v)*uP;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,(60.+90.*aS.y)/max(1.,-m.z)*(1.+vB*.4));gl_Position=projectionMatrix*m;}`, fragmentShader: `varying float vA,vB;void main(){float d=length(gl_PointCoord-.5);float s=smoothstep(.5,.1,d);gl_FragColor=vec4(mix(vec3(.78,.6,.4),vec3(1.7,.75,.25),vB),s*vA*.75);
#include <colorspace_fragment>
}` })); grao.frustumCulled = false; g.add(grao);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(17, 24), new THREE.ShaderMaterial({ ...soma, uniforms: pu, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,uP;varying vec2 vUv;${RUIDO} void main(){float y=vUv.y,x=(vUv.x-.5)*2.;float w=.38+(1.-y)*.55;float l=smoothstep(w,w*.35,abs(x))*pow(y,1.8)*(.7+.5*fb(vec2(x*4.,y*5.+uT*.6)));gl_FragColor=vec4(vec3(1.,.42,.12)*l*uP*.62,1.);
#include <colorspace_fragment>
}` })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, .3, 13); g.add(chao);
  const luz = new THREE.PointLight(0xff8a3a, 0, 46, 1.5); luz.position.set(0, 7, 4); g.add(luz);
  const s = { sobe: 0, subindo: false, selo: [0, 0, 0, 0], quebra: [-1, -1, -1, -1], abre: 0, abrindo: false, t: 0 };
  const api = { grupo: g, s, sobe() { s.subindo = true; g.visible = true; }, quebra(i) { if (s.quebra[i] < 0) s.quebra[i] = 0; }, abre() { s.abrindo = true; for (let i = 0; i < 4; i++) if (s.quebra[i] < 0) s.quebra[i] = 9; },
    pronto() { s.sobe = 1; s.subindo = s.abrindo = true; s.abre = 1; s.quebra.fill(9); g.visible = true; },
    /** dt em segundos. Devolve quanto o chão treme agora (0 a 1). */
    tique(dt, t) { if (!g.visible) return 0; s.t = t; let treme = 0; if (s.subindo && s.sobe < 1) { s.sobe = Math.min(1, s.sobe + dt / 4.2); treme = .5 * (1 - s.sobe * .5); } if (s.abrindo && s.abre < 1) { s.abre = Math.min(1, s.abre + dt / 4.4); treme = Math.max(treme, .35 * (1 - s.abre)); }
      const e = 1 - (1 - s.sobe) ** 2.2; corpo.position.set(Math.sin(t * 47) * treme * .05, (e - 1) * (PORTAO.altura + 2), 0); folhas[0].rotation.y = -giroDaFolha(s.abre); folhas[1].rotation.y = giroDaFolha(s.abre);
      let quebradas = 0; selos.forEach((q, i) => { if (s.quebra[i] >= 0) { s.quebra[i] += dt; quebradas++; } const v = s.quebra[i]; if (v > 2.6) { q.h.visible = false; return; } if (v < 0) { q.luz.material.uniforms.uF.value = .2 + Math.sin(t * 2.2 + i) * .06; return; }
        const est = Math.max(0, v - .35); q.luz.material.uniforms.uF.value = v < .35 ? .3 + v * 9 : 3.2 * Math.exp(-est * 3.4); q.luz.scale.setScalar(1 + est * 1.8); if (v < .35) { q.h.position.x = Math.sin(t * 90) * .05; return; } treme = Math.max(treme, .45 * Math.exp(-est * 4));
        for (const p of q.partes) { const r = est * (3.2 + Math.abs(p.gira) * .5); p.m.position.set(Math.cos(p.a) * r, Math.sin(p.a) * r - 4.9 * est * est, est * 3.2); p.m.rotation.set(p.gira * est, p.gira * est * .7, 0); p.m.material.emissiveIntensity = .45 + 2 * Math.exp(-est * 2); } q.aro.position.set(0, -4.9 * est * est, est * 1.6); q.aro.rotation.x = est * 2.4;
        q.base.forEach(([x, y, l, n], j) => { const at = Math.max(0, est - (11 - n) * .012); q.d.position.set(x + l * at * (1.6 + n * .16), Math.max(.2 - q.y, y - 4.9 * at * at + at * 1.1), -.05 + at * (1.2 + (j * 37 % 10) * .16)); q.d.rotation.set((n % 2 ? Math.PI / 2 : 0) + at * (3 + j % 5), at * (j % 7 - 3), Math.PI / 2); q.d.updateMatrix(); q.elos.setMatrixAt(j, q.d.matrix); }); q.elos.instanceMatrix.needsUpdate = true; });
      const luzK = s.sobe >= 1 ? .16 + quebradas * .12 + s.abre * .5 : 0; u.uT.value = t; u.uK.value += ((s.abre > .02 ? 1.05 : luzK) - u.uK.value) * Math.min(1, dt * 3); fresta.material.uniforms.uK.value = u.uK.value; fresta.visible = s.abre < .25; pu.uP.value += (ss(.15, .8, s.abre) - pu.uP.value) * Math.min(1, dt * 2.5); luz.intensity = pu.uP.value * (46 + Math.sin(t * 7) * 5); return treme; },
    dispose() { g.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); o.material.map?.dispose?.(); o.material.dispose(); } }); g.removeFromParent(); } };
  g.visible = false; return api;
}
