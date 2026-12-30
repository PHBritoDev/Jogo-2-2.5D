/**
 * Mod 505 (E6) — o que se vê nas missões dos cavalos. Os bichos são o Cavalo.glb do criador e a página é a do próprio jogo;
 * aqui ficam só os efeitos: pegadas, neve no vento, faixa de aviso no chão, brilho dos cascos e o quadro da missão.
 * Regras: missoes-cavalo.js.
 */
import { criaCavalo } from './cavalo3d.js';
const curto = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Um cavalo do mundo, fora da mão do jogador. chao(x, z) = altura do terreno. */
export function criaAnimal(T, gltf, clona, cena, { pelagem, sombra = true, chao, aoPisar = null, pecas = null, peca = 0, cor = null }) {
  const cav = criaCavalo(T, gltf, clona, { sombra, aoPisar }), a = { cav, x: 0, z: 0, yaw: 0, vel: 0, empina: 0, cabeca: 0, some: 1, alvo: null, pressa: 0, y: null };
  cena.add(cav.raiz); cav.pinta(pelagem); if (pecas) { cav.equipa(pecas); cav.evolui(peca, true); if (cor) cav.raiz.traverse(o => { if (/^(Peitoral|Manta|Correia|Garupa|Testeira)$/.test(o.name)) o.material = cor; }); } cav.aparece(1); let vis = 1, emp = 0, cab = 0;
  a.poe = (x, z, yaw) => { a.x = x; a.z = z; a.yaw = yaw; a.vel = 0; a.alvo = null; a.y = null; };
  /** Corre até um ponto e para. */
  a.vai = (x, z, v) => { a.alvo = { x, z }; a.pressa = v; };
  a.olha = (x, z, dt, k = 3) => { a.yaw += curto(Math.atan2(x - a.x, z - a.z) - a.yaw) * (1 - Math.exp(-k * dt)); };
  a.quadro = (dt, luz) => {
    if (a.alvo) { const dx = a.alvo.x - a.x, dz = a.alvo.z - a.z, d = Math.hypot(dx, dz); if (d < .7) { a.alvo = null; a.vel = 0; } else { a.vel += (Math.min(a.pressa, 1.5 + d * 1.6) - a.vel) * (1 - Math.exp(-3 * dt)); a.yaw += curto(Math.atan2(dx, dz) - a.yaw) * (1 - Math.exp(-6 * dt)); const q = Math.min(d, a.vel * dt); a.x += dx / d * q; a.z += dz / d * q; } }
    const h = chao(a.x, a.z); a.y = a.y === null ? h : a.y + (h - a.y) * (1 - Math.exp(-14 * dt)); emp += (a.empina - emp) * (1 - Math.exp(-9 * dt)); cab += (a.cabeca - cab) * (1 - Math.exp(-7 * dt)); cav.est.empina = emp; cav.est.cabeca = cab;
    if (vis !== a.some) { vis += Math.max(-dt * 2, Math.min(dt * 2, a.some - vis)); cav.aparece(Math.max(0, vis)); } if (vis <= .01) return;
    const s = Math.sin(a.yaw) * .95, c = Math.cos(a.yaw) * .95; cav.clareia(luz); cav.raiz.position.set(a.x, a.y, a.z); cav.raiz.rotation.y = a.yaw; cav.quadro({ dt, vel: a.vel, curva: 0, ar: 0, sobe: 0, inclinacao: Math.max(-.42, Math.min(.42, Math.atan2(chao(a.x - s, a.z - c) - chao(a.x + s, a.z + c), 1.9))) });
  };
  a.solta = () => { cav.solta(); cav.raiz.removeFromParent(); };
  return a;
}

const pontoFs = 'varying float vA; varying vec3 vC; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard; float n=max(0.,1.-r*r); gl_FragColor=vec4(vC*(n*n*1.6+pow(max(0.,1.-r*2.4),2.)*1.4),vA*n*n); }';
/** Brilhos do cavalo em uso: faísca, cristal, ouro (luz somada) ou sombra (escurece). */
export function criaBrilhos(T, cena, max = 90) {
  const faz = soma => { const pos = new Float32Array(max * 3), dado = new Float32Array(max * 2), cor = new Float32Array(max * 3), vel = new Float32Array(max * 4), g = new T.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['aD', dado, 2], ['aC', cor, 3]]) g.setAttribute(n, new T.BufferAttribute(a, i).setUsage(T.DynamicDrawUsage));
    const pts = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: soma ? T.AdditiveBlending : T.NormalBlending, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute vec2 aD; attribute vec3 aC; uniform float uH; varying float vA; varying vec3 vC; void main(){ vC=aC; vA=smoothstep(0.,.35,aD.x); vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aD.x<=0.?0.:min(90.,uH*aD.y/max(.1,-m.z)); }', fragmentShader: pontoFs })); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 5; cena.add(pts); return { pts, pos, dado, cor, vel, g, n: 0, vivo: false }; };
  const S = [faz(true), faz(false)];
  return { solta(p, tipo, forca = 1) { const E = EFEITOS[tipo]; if (!E) return; const c = S[E.escuro ? 1 : 0]; for (let i = 0; i < E.n; i++) { const k = c.n++ % max, r = Math.random; c.pos.set([p.x + (r() - .5) * E.abre, p.y + E.alto * r(), p.z + (r() - .5) * E.abre], k * 3); c.vel.set([(r() - .5) * E.vai, E.sobe * (.4 + r() * .6) * forca, (r() - .5) * E.vai, E.cai], k * 4); c.dado.set([1, E.tam * (.6 + r() * .8)], k * 2); c.cor.set(E.cor[(r() * E.cor.length) | 0], k * 3); } c.vivo = true; },
    quadro(dt, altura) { for (const c of S) { if (!c.vivo) { c.pts.visible = false; continue; } let v = false; c.pts.material.uniforms.uH.value = altura; for (let k = 0; k < max; k++) { if (c.dado[k * 2] <= 0) continue; v = true; c.dado[k * 2] -= dt * (c === S[1] ? 1.1 : 1.7); c.vel[k * 4 + 1] -= c.vel[k * 4 + 3] * dt; for (let a = 0; a < 3; a++) c.pos[k * 3 + a] += c.vel[k * 4 + a] * dt; } c.vivo = v; c.pts.visible = v; for (const n of ['position', 'aD', 'aC']) c.g.attributes[n].needsUpdate = true; } } };
}
export const EFEITOS = {
  baio: { n: 2, abre: .5, alto: .3, vai: 1, sobe: 1, cai: .5, tam: .1, cor: [[1, .78, .36], [.9, .6, .22]] },
  alazao: { n: 4, abre: .15, alto: .08, vai: 4.2, sobe: 3.2, cai: 9, tam: .075, cor: [[1, .62, .2], [1, .88, .5]] },
  tordilho: { n: 3, abre: .6, alto: .35, vai: .8, sobe: .9, cai: 1.2, tam: .12, cor: [[.5, .8, 1], [.85, .95, 1]] },
  palomino: { n: 3, abre: .5, alto: 1.7, vai: .7, sobe: .6, cai: -.2, tam: .11, cor: [[1, .9, .62], [1, .76, .34]] },
  preto: { n: 3, abre: .7, alto: .6, vai: .7, sobe: .8, cai: 0, tam: .85, escuro: true, cor: [[.03, .02, .06], [.07, .04, .12]] },
  rubi: { n: 4, abre: .3, alto: .5, vai: 2.2, sobe: 2.4, cai: 2, tam: .09, cor: [[1, .16, .06], [1, .5, .2]] },
  fantasma: { n: 4, abre: .7, alto: 1.2, vai: .7, sobe: .7, cai: .5, tam: .1, cor: [[.8, .92, 1], [1, 1, 1]] },
  meianoite: { n: 4, abre: .6, alto: 1.4, vai: .8, sobe: .5, cai: 0, tam: .1, cor: [[.45, .5, 1], [.85, .85, 1]] }
};

/** Pegadas de casco: ferradura desenhada no plano, meio enterrada. `some` 0..1 apaga na rajada. */
export function criaPegadas(T, cena, pontos, chao) {
  const g = new T.PlaneGeometry(.36, .42).rotateX(-Math.PI / 2), uSome = { value: 0 }, uPe = { value: new T.Vector3() };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uSome, uPe }, vertexShader: 'varying vec2 vU; varying float vD; uniform vec3 uPe; void main(){ vU=uv*2.-1.; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vD=distance(w.xz,uPe.xz); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'varying vec2 vU; varying float vD; uniform float uSome; void main(){ vec2 p=vec2(vU.x*1.05,vU.y*.95); float r=length(p), a=smoothstep(.98,.8,r), v=smoothstep(.28,.42,length(vec2(p.x*1.15,(p.y+.5)*.62))-.02); float casco=a*mix(.55,1.,v); float luz=smoothstep(.8,.98,r)*smoothstep(1.12,1.,r)*step(0.,p.y); vec3 c=mix(vec3(.15,.2,.32),vec3(1.),luz); float o=max(casco*.72,luz*.6)*(1.-uSome)*smoothstep(21.,12.,vD); if(o<.01) discard; gl_FragColor=vec4(c,o); }' });
  const im = new T.InstancedMesh(g, m, pontos.length * 4), d = new T.Object3D(), n = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(); im.frustumCulled = false; im.renderOrder = 2; let k = 0;
  pontos.forEach((p, i) => { const f = pontos[Math.min(i + 1, pontos.length - 1)], b = f === p ? pontos[i - 1] : p, L = Math.hypot(f.x - b.x, f.z - b.z) || 1, dx = (f.x - b.x) / L, dz = (f.z - b.z) / L, yaw = Math.atan2(dx, dz);
    for (const [l, fr] of [[.24, .9], [-.24, 1.25], [.22, -.5], [-.22, -.15]]) { const x = p.x + dz * l + dx * fr, z = p.z - dx * l + dz * fr, y = chao(x, z); n.set(chao(x - .3, z) - chao(x + .3, z), .6, chao(x, z - .3) - chao(x, z + .3)).normalize(); d.position.set(x, y + .035, z); d.quaternion.setFromUnitVectors(up, n).multiply(q.setFromAxisAngle(up, yaw + Math.PI)); d.updateMatrix(); im.setMatrixAt(k++, d.matrix); } });
  im.instanceMatrix.needsUpdate = true; cena.add(im);
  return { quadro(dt, some, p) { uPe.value.copy(p); uSome.value += (some - uSome.value) * (1 - Math.exp(-(some > uSome.value ? 5 : 1.6) * dt)); }, solta() { im.removeFromParent(); g.dispose(); m.dispose(); im.dispose(); } };
}

/** Neve deitada pelo vento em volta da câmera. */
export function criaNevasca(T, cena, leve = false) {
  const N = leve ? 420 : 900, base = new Float32Array(N * 6), ponta = new Float32Array(N * 2), g = new T.BufferGeometry(); for (let i = 0; i < N; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); base.set([x, y, z, x, y, z], i * 6); ponta[i * 2 + 1] = 1; } g.setAttribute('position', new T.BufferAttribute(base, 3)); g.setAttribute('aP', new T.BufferAttribute(ponta, 1));
  const u = { uT: { value: 0 }, uC: { value: new T.Vector3() }, uF: { value: 0 }, uV: { value: new T.Vector2(1, 0) } };
  const l = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'attribute float aP; uniform float uT,uF; uniform vec3 uC; uniform vec2 uV; varying float vA; void main(){ vec3 S=vec3(30.,14.,30.); vec3 v=vec3(uV.x*15.,-3.4,uV.y*15.); vec3 q=position*S+v*uT*(.7+position.y*.6); vec3 o=uC-S*.5; q=o+mod(q-o,S); q-=normalize(v)*aP*(.35+.4*uF); float d=distance(q,uC); vA=(1.-aP*.8)*smoothstep(15.,6.,d)*smoothstep(.6,2.,d); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }', fragmentShader: 'varying float vA; uniform float uF; void main(){ gl_FragColor=vec4(.96,.98,1.,vA*uF*.85); }' })); l.frustumCulled = false; l.visible = false; l.renderOrder = 7; cena.add(l);
  // cortinas de neve: cascas em volta da câmera, cada uma mais fechada, com manchas que correm no vento
  const casca = new T.SphereGeometry(1, 28, 14), cor = { value: new T.Color(.8, .84, .9) }, raios = leve ? [13, 19, 27, 38] : [11, 14.5, 18.5, 23, 29, 38], veus = raios.map((r, i) => { const fim = i === raios.length - 1, m = new T.Mesh(casca, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: { uT: u.uT, uF: u.uF, uC: cor, uA: { value: fim ? 1 : leve ? .42 : .32 }, uN: { value: fim ? .06 : .7 }, uS: { value: i * 3.7 } }, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; uniform float uT,uF,uA,uN,uS; uniform vec3 uC; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ vec3 d=normalize(vP); vec2 q=vec2(d.x*2.4-d.z*1.3+uT*.55,d.y*4.+uT*.12)+uS; float s=n(q)*.6+n(q*2.7+uT*.4)*.4; gl_FragColor=vec4(uC*(.95+s*.1),uF*uA*mix(1.,smoothstep(.12,.85,s),uN));\n#include <colorspace_fragment>\n }' })); m.scale.setScalar(r); m.frustumCulled = false; m.visible = false; m.renderOrder = 20 - i; cena.add(m); return m; });
  return { quadro(dt, forca, cam, vx, vz, c) { u.uF.value = forca; l.visible = forca > .02; for (const m of veus) { m.visible = l.visible; m.position.copy(cam); } if (c) cor.value.copy(c); if (!l.visible) return; u.uT.value += dt; u.uC.value.copy(cam); u.uV.value.set(vx, vz); }, solta() { l.removeFromParent(); g.dispose(); l.material.dispose(); for (const m of veus) { m.removeFromParent(); m.material.dispose(); } casca.dispose(); } };
}

/** Faixa no chão que mostra por onde ele vai passar. */
export function criaFaixa(T, cena, chao, comp, larg) {
  const n = 22, g = new T.PlaneGeometry(1, 1, 2, n), P = g.attributes.position, u = { uK: { value: 0 }, uT: { value: 0 }, uA: { value: 0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uK,uT,uA; void main(){ float x=abs(vU.x*2.-1.), y=1.-vU.y; float borda=smoothstep(.8,.94,x)*smoothstep(1.,.97,x); float seta=smoothstep(.1,.02,abs(fract(y*5.-uT*1.6-x*.35)-.5)-.09)*smoothstep(.9,.6,x); float cheio=step(y,uK)*.3; float a=(borda*.9+seta*.42+cheio)*smoothstep(1.,.86,y)*uA; vec3 c=mix(vec3(1.,.72,.3),vec3(1.,.24,.12),uK); if(a<.01) discard; gl_FragColor=vec4(c,a); }' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; cena.add(m);
  return { poe(x, z, yaw) { const s = Math.sin(yaw), c = Math.cos(yaw); for (let i = 0; i <= n; i++) for (let j = 0; j < 3; j++) { const f = i / n * comp, l = (j - 1) * larg, X = x + s * f + c * l, Z = z + c * f - s * l; P.setXYZ(i * 3 + j, X, chao(X, Z) + .09, Z); } P.needsUpdate = true; },
    quadro(dt, on, k) { u.uA.value += ((on ? 1 : 0) - u.uA.value) * (1 - Math.exp(-12 * dt)); u.uK.value = k; u.uT.value += dt; m.visible = u.uA.value > .02; }, solta() { m.removeFromParent(); g.dispose(); m.material.dispose(); } };
}

/** Quadro da missão, dentro da caixa de missão: nome, medidor e contagem. Só mexe no DOM quando algo muda. */
export function createCavaloHud(pai = document.body) {
  const el = document.createElement('div'); el.id = 'cavalo-hud'; el.hidden = true; el.innerHTML = '<div class="ch-premio"><img alt=""><span></span></div><div class="ch-barra"><span></span><b><u></u></b></div><div class="ch-conta"></div>'; pai.appendChild(el);
  const q = s => el.querySelector(s), img = q('img'), nome = q('.ch-premio span'), rot = q('.ch-barra span'), barra = q('u'), conta = q('.ch-conta'); let antes = '';
  return { el, /** m: { id, nome, rotulo, k (0..1), perigo, conta } ou null */
    mostra(m) { const s = m ? [m.id, m.titulo, m.rotulo, Math.round(m.k * 50), m.perigo ? 1 : 0, m.conta].join('|') : ''; if (s === antes) return; antes = s; el.hidden = !m; if (!m) return; const src = './assets/ui/cavalos/' + m.id + '.webp'; if (!img.src.endsWith(src.slice(1))) img.src = src; nome.textContent = m.titulo || 'Prêmio: cavalo ' + m.nome; rot.textContent = m.rotulo; barra.style.transform = 'scaleX(' + Math.max(0, Math.min(1, m.k)).toFixed(3) + ')'; el.classList.toggle('perigo', !!m.perigo); conta.textContent = m.conta || ''; conta.hidden = !m.conta; } };
}
