/**
 * Portal do VORGAZHEK (Mod 519), feito pela foto do criador: anel de máquina escura em placas gastas,
 * letreiro de luz azul que gira, quatro travas, turbilhão azul e violeta com miolo escuro, fumaça e brasas na borda.
 * Medidas em unidades do portal (o mundo reduz para .42). `tique(t, k)`: k = abertura do turbilhão, 0 a 1.
 */
export const PORTAL2 = Object.freeze({ cy: 10.2, boca: 6.35, fora: 10.4 });
const TAU = Math.PI * 2;
const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3+11.)*.08;}`;
const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const TURBILHAO = `uniform float uT,uK;varying vec2 vUv;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);
float lr=log(r+.05);float g=a+lr*2.5+uT*.55; vec2 d=vec2(cos(g),sin(g));
float seda=fb(d*2.6+vec2(lr*1.5+uT*.32,-lr));float fio=fb(d*7.5+vec2(lr*2.6+uT*.5,lr*.8));
float braco=pow(.5+.5*cos(g*2.+(seda-.5)*3.2),1.7);
float luz=smoothstep(.13,.27,r)*exp(-pow(max(r-.3,0.)*2.7,1.35));
vec3 fundo=mix(vec3(.025,.03,.16),vec3(.05,.02,.13),r),azul=vec3(.07,.23,1.),ciano=vec3(.42,.86,1.),roxo=vec3(.52,.16,.95);
vec3 c=fundo+azul*pow(seda,1.6)*1.25*(1.-r*.45);
c+=roxo*pow(fio,2.4)*2.3*smoothstep(.38,.85,r)*(.35+braco);
c+=mix(azul,ciano,luz)*braco*luz*(1.1+1.5*fio);c+=vec3(.85,.97,1.)*pow(braco,2.6)*luz*luz*(.5+1.3*fio);
c*=smoothstep(.02,.2,r+(seda-.5)*.07);
vec2 q=p*24.;float e=step(.985,h(floor(q)))*smoothstep(.32,.0,length(fract(q)-.5));c+=e*vec3(.7,.85,1.)*smoothstep(.45,.8,r)*(.5+.5*sin(uT*2.+h(floor(q)+3.)*40.));
c+=azul*smoothstep(.86,1.,r)*.7;c=pow(c,vec3(1.75))*.82;float ab=smoothstep(0.,.12,uK*1.15-r);c+=ciano*exp(-pow((r-uK*1.12)*12.,2.))*step(uK,.99)*2.;
gl_FragColor=vec4(c,ab);
#include <colorspace_fragment>
}`;
// Fumaça de luz, fiapos e raios em volta do anel (plano maior, atrás e na frente).
const FUMACA = `uniform float uT,uK,uRaio;varying vec2 vUv;${RUIDO}
void main(){vec2 p=(vUv-.5)*2.;p*=1.62;float r=length(p),a=atan(p.y,p.x);vec2 d=p/max(r,.001);
float w=fb(d*2.1+vec2(r*1.4-uT*.16,uT*.1)),v=fb(d*5.+vec2(uT*.22,r*2.4-uT*.3));
float faixa=smoothstep(.9,1.02,r)*exp(-max(r-1.,0.)*5.2);float fum=faixa*smoothstep(.45,.85,w)*(.4+v);
float raio=uRaio*pow(n(vec2(a*7.+uT*.05,2.)),4.)*exp(-max(r-1.,0.)*3.)*smoothstep(.85,1.05,r)*.9;
float o=r-1.06-(w-.5)*.42;float fio=exp(-o*o*5200.)*smoothstep(.5,.75,v);
vec3 c=mix(vec3(.2,.32,1.),vec3(.62,.3,1.),n(d*1.7+4.));float s=(fum*1.15+raio+fio*.55)*uK*smoothstep(1.62,1.25,r);
gl_FragColor=vec4(c*s,1.);
#include <colorspace_fragment>
}`;
// Letreiro: barras de luz e escrita miúda correndo no canal do anel.
const LETREIRO = `uniform float uT,uK;varying vec2 vP;${RUIDO}
void main(){float r=length(vP),a=atan(vP.y,vP.x)/6.2831853+.5;float b=(r-7.35)/1.15;if(b<0.||b>1.)discard;
float s=a*24.,id=floor(s),f=fract(s);float barra=step(.42,h(vec2(id,3.)))*smoothstep(.06,.1,f)*smoothstep(.94,.9,f)*smoothstep(.10,.04,abs(b-.72));
vec2 q=vec2(a*230.,b*9.);vec2 iq=floor(q),fq=fract(q);float pal=step(.5,h(vec2(floor(iq.x/9.),7.)));
float letra=step(.42,h(floor(vec2(fq.x*3.,(b-.2)*22.))+iq.x*13.))*step(.15,fq.x)*step(fq.x,.8)*step(.2,b)*step(b,.42)*pal;
float onda=.55+.45*sin(a*18.85-uT*1.7);float falha=step(.06,h(vec2(id,floor(uT*3.))));
vec3 c=vec3(.16,.5,1.)*barra*2.2*(.6+.4*onda)+vec3(.45,.75,1.)*letra*1.1*onda;
c+=vec3(.1,.28,.9)*exp(-abs(b-.72)*9.)*.35*step(.42,h(vec2(id,3.)));float k=max(c.r,max(c.g,c.b))*falha;if(k<.02)discard;
gl_FragColor=vec4(c*falha*uK,1.);
#include <colorspace_fragment>
}`;

/** Chapa de metal gasta: base com manchas, frisos, parafusos, arranhões e bordas raspadas. */
export function chapa(THREE) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), k = sorte(77);
  c.fillStyle = '#6d7080'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { const x = k() * S, y = k() * S, r = 10 + k() * 60, g = c.createRadialGradient(x, y, 0, x, y, r), m = k() < .55 ? '20,20,30' : '150,145,150'; g.addColorStop(0, `rgba(${m},${.05 + k() * .16})`); g.addColorStop(1, `rgba(${m},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 34; i++) { const x = Math.floor(k() * 8) * 64, y = Math.floor(k() * 8) * 64, w = 64 * (1 + Math.floor(k() * 2)), h = 32 * (1 + Math.floor(k() * 3)); c.strokeStyle = 'rgba(12,12,20,.75)'; c.lineWidth = 3; c.strokeRect(x + 4, y + 4, w - 8, h - 8); c.strokeStyle = 'rgba(205,205,220,.28)'; c.lineWidth = 1; c.strokeRect(x + 6, y + 6, w - 8, h - 8); for (const [a, b] of [[10, 10], [w - 12, 10], [10, h - 12], [w - 12, h - 12]]) { c.fillStyle = 'rgba(15,15,22,.8)'; c.beginPath(); c.arc(x + a, y + b, 2.6, 0, TAU); c.fill(); } }
  for (let i = 0; i < 420; i++) { const x = k() * S, y = k() * S, l = 4 + k() * 34, a = k() * TAU; c.strokeStyle = k() < .6 ? `rgba(215,212,220,${.06 + k() * .2})` : `rgba(8,8,14,${.15 + k() * .3})`; c.lineWidth = .6 + k(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** Junta peças num só desenho, com um tom por peça e a chapa projetada pela face. */
export function junta(THREE, pecas) {
  const P = [], N = [], U = [], C = [];
  for (const [g0, tom] of pecas) {
    const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); const p = g.attributes.position.array, m = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], ax = Math.abs(m[i]), ay = Math.abs(m[i + 1]), az = Math.abs(m[i + 2]);
      P.push(x, y, z); N.push(m[i], m[i + 1], m[i + 2]); U.push(...(az > .6 ? [x / 6, y / 6] : ay > ax ? [x / 6, z / 6] : [z / 6, y / 6])); C.push(tom[0], tom[1], tom[2]); }
    g0.dispose(); if (g !== g0) g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}

/** Arco de placa: do raio r0 ao r1, do ângulo a0 ao a1, com quina chanfrada. */
export function arco(THREE, r0, r1, a0, a1, fundo, z, bis = .09) {
  const s = new THREE.Shape(), q = Math.max(2, Math.ceil((a1 - a0) / .07));
  for (let i = 0; i <= q; i++) { const a = a0 + (a1 - a0) * i / q; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r1, Math.sin(a) * r1); }
  for (let i = q; i >= 0; i--) { const a = a0 + (a1 - a0) * i / q; s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
  s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: fundo, bevelEnabled: true, bevelThickness: bis, bevelSize: bis, bevelSegments: 1, steps: 1 }); g.translate(0, 0, z - fundo / 2); return g;
}
export const caixa = (THREE, w, h, d, x, y, z, rz = 0) => { const s = new THREE.Shape(), a = w / 2, b = h / 2, c = Math.min(a, b) * .28; s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.lineTo(a, -b + c); s.lineTo(a, b - c); s.lineTo(a - c, b); s.lineTo(-a + c, b); s.lineTo(-a, b - c); s.lineTo(-a, -b + c); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -d / 2); g.rotateZ(rz); g.translate(x, y, z); return g; };

export function criaPortalBispo2(THREE) {
  const g = new THREE.Group(), anel = new THREE.Group(), k = sorte(31), { cy, boca, fora } = PORTAL2; g.name = 'portal-bispo2-mod519'; anel.position.y = cy; g.add(anel);
  const metal = new THREE.MeshStandardMaterial({ map: chapa(THREE), vertexColors: true, roughness: .5, metalness: .35, emissive: 0x1a1d30, emissiveIntensity: .7 });
  const cinza = (v, az = 1.12) => { const q = Math.min(1.5, v * 2.3); return [q, q, q * az]; };
  // Corpo fixo: aro da boca, leito escuro do letreiro, coroa de placas quebradas por fora.
  const fixo = [], gira = [];
  for (let i = 0; i < 24; i++) fixo.push([arco(THREE, boca, 6.85, i / 24 * TAU + .008, (i + 1) / 24 * TAU - .008, 2, 0, .06), cinza(.5 + k() * .2)]);
  fixo.push([arco(THREE, 6.8, 9.1, 0, TAU / 2, 1.1, -.25, .02), cinza(.17)], [arco(THREE, 6.8, 9.1, TAU / 2, TAU, 1.1, -.25, .02), cinza(.17)]);
  for (let a = .02; a < TAU - .05;) { const w = Math.min(.1 + k() * .26, TAU - .01 - a), h = fora - .75 + k() * 1.15, d = 1.7 + k() * 1.1; fixo.push([arco(THREE, 8.72 + k() * .12, h, a, a + w - .014, d, 0, .08), cinza(.36 + k() * .34, 1.06 + k() * .12)]); if (k() < .5) fixo.push([arco(THREE, 9 + k() * .3, h - .3, a + w * .2, a + w * .7, d + .5, 0, .05), cinza(.28 + k() * .2)]); a += w; }
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; if (i % 4 === 3 || i % 4 === 0) { /* perto das travas fica limpo */ } fixo.push([caixa(THREE, .34, 1.5, 1.5, Math.cos(a) * 8.1, Math.sin(a) * 8.1, .1, a - Math.PI / 2), cinza(.42 + k() * .15)]); }
  // Anel de dentes que gira devagar entre a boca e o letreiro.
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; gira.push([arco(THREE, 6.86, 7.22 + (i % 3 ? 0 : .12), a + .012, a + TAU / 36 - .02, 1.5, .1, .04), cinza(i % 3 ? .4 : .62)]); }
  // Quatro travas em cima, embaixo e dos lados, cada uma com a sua janela de luz.
  const janela = new THREE.MeshBasicMaterial({ color: 0x58b8ff, toneMapped: false }), luzes = [];
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4, c = Math.cos(a), s = Math.sin(a), rz = a - Math.PI / 2;
    fixo.push([caixa(THREE, 2.5, 3.1, 2.9, c * 8.5, s * 8.5, 0, rz), cinza(.4)], [caixa(THREE, 1.7, 1.1, 3.5, c * 9.75, s * 9.75, 0, rz), cinza(.62)], [caixa(THREE, 1.35, .5, 3.4, c * 7.25, s * 7.25, 0, rz), cinza(.66)]);
    for (const l of [-1, 1]) fixo.push([caixa(THREE, .32, 2.7, 3.3, c * 8.5 - s * l * 1.05, s * 8.5 + c * l * 1.05, 0, rz), cinza(.55)]);
    for (const z of [1.53, -1.53]) luzes.push([caixa(THREE, 1.15, .42, .06, c * 8.42, s * 8.42, z, rz), [1, 1, 1]], [caixa(THREE, .5, .16, .06, c * 9, s * 9, z, rz), [1, 1, 1]]); }
  const corpo = new THREE.Mesh(junta(THREE, fixo), metal), dentes = new THREE.Mesh(junta(THREE, gira), metal), jan = new THREE.Mesh(junta(THREE, luzes), janela); anel.add(corpo, dentes, jan);
  // Base: dois degraus redondos gastos, escoras e a passarela com trilhos de luz.
  const chao = [], trilho = [];
  for (const [r, y, h] of [[8.6, 0, .28], [6.9, .28, .3]]) for (let i = 0; i < 20; i++) { const p = arco(THREE, 1, r, i / 20 * TAU + .006, (i + 1) / 20 * TAU - .006, h, 0, .04); p.rotateX(-Math.PI / 2); p.scale(1, 1, .72); p.translate(0, y + h / 2, 0); chao.push([p, cinza(.34 + k() * .2)]); }
  for (const l of [-1, 1]) { chao.push([caixa(THREE, 1.5, 5.4, 2.6, l * 5.3, 2.2, -.4, l * .55), cinza(.42)], [caixa(THREE, .7, 6.6, 1.6, l * 7.6, 3, -.9, l * .32), cinza(.3)], [caixa(THREE, 2.4, 1.1, 3.6, l * 4.2, .9, -.2, 0), cinza(.5)]);
    for (let i = 0; i < 7; i++) { const c = caixa(THREE, .7, .5 + k() * .5, 1.6, l * 3.1, .2, 6.6 + i * 1.75); chao.push([c, cinza(.34 + k() * .16)]); }
    for (const [x, w] of [[2.35, .14], [1.05, .07]]) { const t = new THREE.BoxGeometry(w, .05, 12); t.translate(l * x, .2, 11.9); trilho.push([t, [1, 1, 1]]); } }
  for (let i = 0; i < 9; i++) { const p = new THREE.BoxGeometry(5.3, .16, 1.24); p.translate(0, .08, 6.4 + i * 1.36); chao.push([p, cinza(.3 + k() * .14)]); }
  const base = new THREE.Mesh(junta(THREE, chao), metal), tri = new THREE.Mesh(junta(THREE, trilho), new THREE.MeshBasicMaterial({ color: 0x3c86ff, toneMapped: false })); g.add(base, tri);
  // Luz viva.
  const u = { uT: { value: 0 }, uK: { value: 0 } }, soma = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false };
  const vort = new THREE.Mesh(new THREE.CircleGeometry(boca + .12, 64), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: TURBILHAO, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); vort.renderOrder = 2; anel.add(vort);
  const letras = new THREE.ShaderMaterial({ uniforms: u, ...soma, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: LETREIRO }), lg = new THREE.RingGeometry(7.3, 8.6, 72, 1), letreiro = new THREE.Mesh(lg, letras), costas = new THREE.Mesh(lg, letras); letreiro.position.z = .4; costas.position.z = -.9; costas.rotation.y = Math.PI; anel.add(letreiro, costas);
  for (const [z, raio, o] of [[-1.7, 1, 1], [1.9, 0, 3]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(fora * 3.24, fora * 3.24), new THREE.ShaderMaterial({ uniforms: { ...u, uRaio: { value: raio } }, vertexShader: VERT, fragmentShader: FUMACA, ...soma })); f.position.z = z; f.renderOrder = o; anel.add(f); }
  // Clarão do turbilhão no chão.
  const poca = new THREE.Mesh(new THREE.PlaneGeometry(15, 17), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: `uniform float uT,uK;varying vec2 vUv;${RUIDO} void main(){vec2 p=vec2((vUv.x-.5)*2.,vUv.y);float d=length(vec2(p.x,(1.-p.y)*1.05));float w=.7+.5*fb(vec2(p.x*3.+uT*.2,p.y*4.-uT*.3));gl_FragColor=vec4(vec3(.1,.24,.85)*pow(max(0.,1.-d),1.7)*w*uK,1.);}`, ...soma })); poca.rotation.x = -Math.PI / 2; poca.position.set(0, .64, 8.4); poca.renderOrder = 1; g.add(poca);
  // Brasas e poeira de luz: nascem na borda e saem girando.
  const Q = 150, at = new Float32Array(Q * 4), pos = new Float32Array(Q * 3); for (let i = 0; i < Q * 4; i++) at[i] = k();
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('aS', new THREE.BufferAttribute(at, 4));
  const bu = { ...u, uE: { value: 400 } }, brasas = new THREE.Points(bg, new THREE.ShaderMaterial({ uniforms: bu, ...soma, vertexShader: `attribute vec4 aS;uniform float uT,uE;varying vec3 vC;varying float vA;void main(){float v=fract(aS.x+uT*(.05+.09*aS.y));float a=aS.z*6.2832+v*(.5+aS.w)+uT*.05;float r=8.4+v*(3.+5.5*aS.w);vec3 p=vec3(cos(a)*r,sin(a)*r+v*v*2.4,(aS.y-.5)*5.);vC=aS.w>.5?vec3(1.,.42,.16):vec3(.5,.7,1.);vA=smoothstep(0.,.08,v)*(1.-v)*(.55+.45*sin(uT*9.+aS.x*50.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((.05+.09*aS.y)*uE/-m.z,1.,9.);}`, fragmentShader: 'uniform float uK;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.05,d)*vA*1.7*uK,1.);}' })); brasas.frustumCulled = false; brasas.renderOrder = 4; anel.add(brasas);
  return { grupo: g, altura: cy + fora, raio: fora, tique(t, abre = 1, escala = 400) { u.uT.value = t; u.uK.value = abre; bu.uE.value = escala; dentes.rotation.z = -t * .12; letreiro.rotation.z = t * .035; costas.rotation.z = t * .035; const p = .75 + .25 * Math.sin(t * 2.2); janela.color.setRGB(.25 * p, .62 * p, 1.25 * p); } };
}
