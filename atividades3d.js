/**
 * Mod 506 (E7) — o que se vê nas três atividades da história: o leque de vista e o olho dos vigias (Ato I), as quedas de lava
 * com comporta e volante (Ato II), os objetos dos congelados (Ato III) e o quadro de cada uma. Regras: atividades.js.
 * As peças vêm de AtividadesKit.glb (tools/blender/m506_kit_atividades.py). Nenhuma luz nova: só malha e sombreador.
 */
const suave = (dt, k) => 1 - Math.exp(-k * dt), passo = (a, b, m) => a + Math.max(-m, Math.min(m, b - a));
const RUIDO = 'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }';
const NOMES = ['I', 'II', 'III'];

/** Separa as peças do GLB, cada uma num grupo limpo. */
export function abreKit(T, gltf) { const k = {}; for (const c of gltf.scene.children.slice()) { const g = new T.Group(); g.name = c.name; g.add(c); k[c.name] = g; } return k; }

/** Guarda a resposta de uma pergunta cara sobre o chão numa grade de `lado` metros. */
export function emGrade(f, lado = .5) { const m = new Map(); return (x, z) => { const i = Math.round(x / lado), j = Math.round(z / lado), k = i * 8192 + j; let v = m.get(k); if (v === undefined) m.set(k, v = f(i * lado, j * lado)); return v; }; }

/* ---------- Ato I ---------- */
/** O leque no chão. O desenho para onde a parede para: o que está pintado é o que o vigia vê. */
export function criaLeque(T, cena, { alcance, abre, livre, chao }) {
  const R = 36, A = 9, raio = new Float32Array(37), liso = new Float32Array(37), pos = new Float32Array((R + 1) * (A + 1) * 3), dado = new Float32Array((R + 1) * (A + 1) * 3), ix = [];
  for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aD', new T.BufferAttribute(dado, 3)); g.setIndex(ix);
  const u = { uK: { value: 0 }, uT: { value: Math.random() * 9 }, uA: { value: 0 }, uV: { value: 0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: u,
    vertexShader: 'attribute vec3 aD; varying vec3 vD; void main(){ vD=aD; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    // vD: x = ângulo -1..1, y = distância 0..1 do alcance, z = até onde este raio chega
    fragmentShader: 'varying vec3 vD; uniform float uK,uT,uA,uV; void main(){ float l=smoothstep(.93,.985,abs(vD.x)), fim=smoothstep(.05,.0,vD.z-vD.y)*step(.12,vD.y); float risco=smoothstep(.10,.0,abs(fract(vD.y*7.-uT*.9)-.5)-.02); float corpo=mix(.6,.2,vD.y); float cheio=smoothstep(uK+.015,uK-.015,vD.y)*step(.004,uK); vec3 calmo=vec3(1.,.34,.035), brabo=vec3(.9,.018,.008); vec3 c=mix(calmo,brabo,max(cheio,uV*.55)); float a=corpo*(.75+risco*.35)+l*.5*(1.-vD.y*.6)+fim*.42+cheio*.34; gl_FragColor=vec4(c*1.25,min(.82,a)*uA*smoothstep(0.,.06,vD.y));\n#include <colorspace_fragment>\n }' }));
  m.frustumCulled = false; m.renderOrder = 3; cena.add(m);
  return { m, /** v: { x, z, yaw } no lugar das regras; ox, oz, y0 = de lá para o mundo. */
    mede(v) { let p = 0; const y0 = chao(v.x, v.z); for (let i = 0; i <= R; i++) { const a = v.yaw + (i / R * 2 - 1) * abre, s = Math.sin(a), c = Math.cos(a); let L = alcance; for (let d = .6; d < alcance; d += .35) if (!livre(v.x + s * d, v.z + c * d)) { L = d - .2; break; } raio[i] = L; }
      // a borda acompanha a pedra sem dentes: nunca passa do que o raio alcança
      for (let i = 0; i <= R; i++) { let q = 0, w = 0; for (let k = -3; k <= 3; k++) { const o = raio[Math.max(0, Math.min(R, i + k))], h = 4 - Math.abs(k); q += Math.min(o, raio[i] + 1.2) * h; w += h; } liso[i] = Math.min(raio[i] + .3, q / w); }
      for (let i = 0; i <= R; i++) { const f = i / R * 2 - 1, a = v.yaw + f * abre, s = Math.sin(a), c = Math.cos(a), L = liso[i];
      for (let j = 0; j <= A; j++, p++) { const d = L * j / A, lx = Math.sin(f * abre) * d, lz = Math.cos(f * abre) * d; pos[p * 3] = lx; pos[p * 3 + 1] = chao(v.x + s * d, v.z + c * d) - y0 + .1; pos[p * 3 + 2] = lz; dado[p * 3] = f; dado[p * 3 + 1] = d / alcance; dado[p * 3 + 2] = L / alcance; } } g.attributes.position.needsUpdate = g.attributes.aD.needsUpdate = true; },
    quadro(dt, x, y, z, yaw, k, ve, on) { m.position.set(x, y, z); m.rotation.y = yaw; u.uT.value += dt; u.uK.value = k; u.uV.value += ((ve ? 1 : 0) - u.uV.value) * suave(dt, 9); u.uA.value += ((on ? 1 : 0) - u.uA.value) * suave(dt, 7); m.visible = u.uA.value > .02; },
    solta() { m.removeFromParent(); g.dispose(); m.material.dispose(); } };
}
/** O olho em cima da cabeça: enche de vermelho quando ele está vendo; vira um ponto de som quando ouviu barulho. */
export function criaOlho(T, cena) {
  const u = { uK: { value: 0 }, uA: { value: 0 }, uS: { value: 0 }, uT: { value: 0 } }, g = new T.PlaneGeometry(.95, .95);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vP; uniform float uK,uA,uS,uT; void main(){ vec2 p=vP*1.12; float d=max(length(p-vec2(0.,-.62)),length(p+vec2(0.,-.62)))-1.02; float dentro=smoothstep(.02,-.02,d), linha=smoothstep(.075,.03,abs(d+.02)); float iris=smoothstep(.27,.23,length(p)), pupila=smoothstep(.12,.08,length(p)); float cheio=smoothstep(.02,-.02,p.y-(uK*.92-.46)); vec3 c=mix(vec3(.05,.03,.03),vec3(1.,.13,.06),cheio*dentro); c=mix(c,vec3(1.,.93,.8),linha); c=mix(c,vec3(1.,.93,.8),iris*(1.-pupila)); float a=max(dentro*.86,linha); float r=length(p); float onda=smoothstep(.09,.03,abs(fract(r*1.6-uT*1.4)-.5)-.04)*smoothstep(1.,.5,r)*step(.18,r)+smoothstep(.17,.13,r); c=mix(c,vec3(1.,.78,.3),uS); a=mix(a,onda,uS); if(a<.01) discard; gl_FragColor=vec4(c,a*uA);\n#include <colorspace_fragment>\n }' }));
  m.renderOrder = 30; m.frustumCulled = false; cena.add(m);
  return { quadro(dt, x, y, z, cam, k, som) { const on = k > .01 || som; u.uK.value = k; u.uT.value += dt; u.uS.value = passo(u.uS.value, som && k < .02 ? 1 : 0, dt * 6); u.uA.value = passo(u.uA.value, on ? 1 : 0, dt * 5); m.visible = u.uA.value > .01; if (!m.visible) return; m.position.set(x, y, z); m.quaternion.copy(cam.quaternion); m.scale.setScalar(Math.max(1, m.position.distanceTo(cam.position) / 11) * (1 + k * .25)); }, solta() { m.removeFromParent(); g.dispose(); m.material.dispose(); } };
}

/* ---------- Ato II ---------- */
/** Uma queda de lava com a sua comporta. onde: { x, y, z, yaw } no mundo; chao(x, z) = altura no mundo. */
export function criaComporta(T, cena, kit, onde, meia, chao, numero, leve = false) {
  const raiz = new T.Group(); raiz.position.set(onde.x, onde.y - .35, onde.z); raiz.rotation.y = onde.yaw; cena.add(raiz);
  const arco = kit.Comporta.clone(true), grade = kit.Grade.clone(true); raiz.add(arco, grade); grade.position.set(0, 8.1, 1.02);
  const larg = Math.min(5.35, meia) * 2, NX = 22, NY = 16, g = new T.PlaneGeometry(1, 1, NX, NY), P = g.attributes.position, alto = 6.5, s = Math.sin(onde.yaw), c = Math.cos(onde.yaw), pe = [];
  for (let i = 0; i <= NX; i++) { const X = (i / NX - .5) * larg; pe.push(chao(onde.x + c * X + s * .5, onde.z - s * X + c * .5) - raiz.position.y); }
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const t = 1 - j / NY, X = (i / NX - .5) * larg, y = pe[i] - .05 + (alto - pe[i]) * t; P.setXYZ(j * (NX + 1) + i, X, y, .3 + .42 * Math.sqrt(1 - t) + .1 * Math.sin(i * 1.3) * (1 - t)); }
  // uTopo e uPe cortam a queda: ao fechar ela termina de cima para baixo; ao abrir, desce de novo
  const u = { uT: { value: numero * 7 }, uTopo: { value: 1 }, uPe: { value: 0 } };
  const lava = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float uT,uTopo,uPe;' + RUIDO + ' void main(){ float q=vU.x*' + larg.toFixed(1) + ', y=vU.y, f=y*4.6+uT*1.9-pow(1.-y,2.)*1.4; vec2 p=vec2(q*.95,f); p+=vec2(.63*sin(f*1.35+q*.9),.34*sin(q*1.2+f)); float campo=n(p)+.36*n(p*2.7+vec2(uT*.09,1.)), veia=1.-smoothstep(.015,.14,abs(campo-.66)), placa=smoothstep(.55,.76,campo), fio=n(vec2(q*2.7+.8*sin(f*.4),f*.28)), corre=smoothstep(.16,.78,fio); vec3 c=mix(vec3(1.,.36,.04),vec3(.40,.055,.014),placa); c+=corre*vec3(.40,.17,.03)*(1.-placa*.6)+veia*vec3(.6,.4,.1); c+=vec3(.5,.3,.07)*smoothstep(.14,0.,y); float rasgo=n(vec2(q*2.2,f*.6))*.09, a=smoothstep(uTopo+.01,uTopo-.05,y+rasgo*step(uTopo,.999))*smoothstep(uPe-.05,uPe+.02,y+rasgo*step(.001,uPe)); a*=smoothstep(0.,.02+.03*fio,min(vU.x,1.-vU.x)); if(a<.02) discard; gl_FragColor=vec4(c,a); }' }));
  lava.frustumCulled = false; raiz.add(lava);
  // a poça quente onde ela bate e o clarão em volta
  const pg = new T.PlaneGeometry(1, 1, NX, 4), PP = pg.attributes.position; for (let j = 0; j <= 4; j++) for (let i = 0; i <= NX; i++) { const X = (i / NX - .5) * (larg + 1.4), Z = .7 + (j / 4 - .5) * 3.6; PP.setXYZ(j * (NX + 1) + i, X, chao(onde.x + c * X + s * Z, onde.z - s * X + c * Z) - raiz.position.y + .07, Z); }
  const uq = { uT: u.uT, uA: { value: 1 } }, poca = new T.Mesh(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: uq, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float uT,uA;' + RUIDO + ' void main(){ vec2 p=vec2(vU.x*13.,(vU.y-.5)*4.); float d=abs(p.y)+n(vec2(p.x*1.4,p.y*1.6-uT*.5*sign(p.y)))*.95; float k=smoothstep(1.75,.35,d)*smoothstep(0.,.07,min(vU.x,1.-vU.x)); float crosta=smoothstep(.5,.75,n(p*2.3+uT*.25)); vec3 c=mix(vec3(1.,.46,.08),vec3(.45,.07,.016),crosta*smoothstep(.4,1.2,d)); gl_FragColor=vec4(c,k*uA); }' })); poca.renderOrder = 2; poca.frustumCulled = false; raiz.add(poca);
  const halo = new T.Mesh(new T.PlaneGeometry(larg + 7, 11), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: uq, vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vP; uniform float uA,uT; void main(){ float r=max(0.,1.-length(vP*vec2(1.,.98))); gl_FragColor=vec4(vec3(1.,.34,.07)*r*r*(.46+.04*sin(uT*5.)),uA); }' })); halo.position.set(0, 3.2, .2); halo.frustumCulled = false; raiz.add(halo);
  // fagulhas que saltam do pé da queda
  const N = leve ? 26 : 60, fp = new Float32Array(N * 3), fa = new Float32Array(N), V = []; for (let i = 0; i < N; i++) { fa[i] = 0; V.push([0, 0, 0]); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('aV', new T.BufferAttribute(fa, 1));
  const fag = new T.Points(fg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute float aV; uniform float uH; varying float vV; void main(){ vV=aV; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aV<=0.?0.:min(16.,uH*.075*(.4+aV)/max(.3,-m.z)); }', fragmentShader: 'varying float vV; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; gl_FragColor=vec4(mix(vec3(1.,.25,.04),vec3(1.,.86,.5),vV),(1.-r)*min(1.,vV*2.)); }' })); fag.frustumCulled = false; raiz.add(fag);
  const placa = criaPlaca(T, numero); placa.position.set(0, 7.02, 1.12); placa.scale.setScalar(1.7); raiz.add(placa);
  let fechada = false, k = 0, tremor = 0;
  return { raiz, lava, /** já = sem animação (ao entrar com a comporta fechada). */
    fecha(v, ja) { if (v !== fechada) tremor = ja ? 0 : .5; fechada = v; if (v) { u.uPe.value = 0; } else { u.uTopo.value = 1; if (!ja) u.uPe.value = 1; } if (ja) { k = v ? 1 : 0; u.uTopo.value = v ? 0 : 1; u.uPe.value = 0; } placa.acende(!v); },
    quadro(dt, altura) { k = passo(k, fechada ? 1 : 0, dt * 1.5); tremor = Math.max(0, tremor - dt); grade.position.y = 8.1 - 2.2 * (k * k * (3 - 2 * k)); grade.position.x = tremor > 0 ? Math.sin(tremor * 90) * .03 : 0; u.uT.value += dt;
      if (fechada) { if (k > .45) u.uTopo.value = Math.max(0, u.uTopo.value - dt * 1.35); } else if (k < .6) u.uPe.value = Math.max(0, u.uPe.value - dt * 1.5);
      const corre = fechada ? u.uTopo.value : 1 - u.uPe.value; lava.visible = corre > .01; uq.uA.value += ((corre > .1 ? 1 : 0) - uq.uA.value) * suave(dt, fechada ? 1.1 : 5); poca.visible = halo.visible = uq.uA.value > .02; const jorra = corre > .9; let vivo = false; fag.material.uniforms.uH.value = altura;
      for (let i = 0; i < N; i++) { const v = V[i]; if (fa[i] > 0) { fa[i] -= dt * 1.25; v[1] -= 7.5 * dt; fp[i * 3] += v[0] * dt; fp[i * 3 + 1] += v[1] * dt; fp[i * 3 + 2] += v[2] * dt; vivo = true; } else if (jorra && Math.random() < dt * 2.4) { const a = Math.random() * NX | 0; fp[i * 3] = (a / NX - .5) * larg; fp[i * 3 + 1] = pe[a] + .1; fp[i * 3 + 2] = .75; v[0] = (Math.random() - .5) * 2; v[1] = 2 + Math.random() * 3; v[2] = (Math.random() - .3) * 2.4; fa[i] = .6 + Math.random() * .4; vivo = true; } }
      fag.visible = vivo; if (vivo) { fg.attributes.position.needsUpdate = true; fg.attributes.aV.needsUpdate = true; } },
    solta() { raiz.removeFromParent(); for (const o of [lava, poca, halo, fag]) { o.geometry.dispose(); o.material.dispose(); } placa.solta(); } };
}
/** O número gravado a fogo: o mesmo desenho na comporta e no volante que manda nela. */
function criaPlaca(T, numero) {
  const u = { uK: { value: 1 } }, g = new T.PlaneGeometry(.62, .44), m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP=(uv-.5)*vec2(1.41,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vP; uniform float uK; float cx(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); } void main(){ float d=1.; for(int i=0;i<' + numero + ';i++){ float x=(float(i)-' + ((numero - 1) / 2).toFixed(1) + ')*.25; d=min(d,cx(vP-vec2(x,0.),vec2(.035,.22))); } d=min(d,min(cx(vP-vec2(0.,.25),vec2(' + (.12 + (numero - 1) * .125).toFixed(3) + ',.028)),cx(vP+vec2(0.,.25),vec2(' + (.12 + (numero - 1) * .125).toFixed(3) + ',.028)))); float t=smoothstep(.016,.0,d), b=exp(-max(d,0.)*17.)*.55; float placa=smoothstep(.0,-.02,cx(vP,vec2(.66,.45))); vec3 quente=vec3(1.,.55,.14), frio=vec3(.62,.72,.8); vec3 c=mix(vec3(.05,.04,.04),mix(frio,quente*1.5,uK),max(t,b*uK)); gl_FragColor=vec4(c,placa);\n#include <colorspace_fragment>\n }' }));
  m.acende = v => { u.uK.value = v ? 1 : 0; }; m.solta = () => { g.dispose(); m.material.dispose(); }; return m;
}
export function criaVolante(T, cena, kit, onde, numero) {
  const raiz = new T.Group(); raiz.position.set(onde.x, onde.y - .04, onde.z); raiz.rotation.y = onde.yaw; raiz.scale.setScalar(1.12); cena.add(raiz);
  const roda = kit.Volante.clone(true), eixo = new T.Group(); eixo.position.set(0, 1.31, .46); eixo.rotation.x = Math.PI / 2; eixo.add(roda); raiz.add(kit.Pedestal.clone(true), eixo); const placa = criaPlaca(T, numero); placa.position.set(0, .56, .5); placa.scale.setScalar(.95); raiz.add(placa);
  let alvo = 0, a = 0; return { raiz, gira(fecha) { alvo += fecha ? Math.PI * 2 : -Math.PI * 2; }, fecha(v) { placa.acende(!v); }, quadro(dt) { a += (alvo - a) * suave(dt, 3.4); roda.rotation.y = a; }, solta() { raiz.removeFromParent(); placa.solta(); } };
}

/* ---------- Ato III ---------- */
/** Põe na estátua o que ela carrega: bengala ou lampião na mão certa e a trouxa nas costas. */
export function vesteCongelado(T, holder, kit, c) {
  const osso = {}, nome = n => n.toLowerCase().replace('mixamorig', '').replace(':', '').replace('upperarm', 'arm').replace('lowerarm', 'forearm'); holder.updateMatrixWorld(true); holder.traverse(o => { if (o.isBone && !osso[nome(o.name)]) osso[nome(o.name)] = o; });
  const qh = holder.getWorldQuaternion(new T.Quaternion()), a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), r = new T.Quaternion(), p = new T.Quaternion();
  const mira = (de, ate, x, y, z) => { const f = osso[de], t = osso[ate]; if (!f || !t) return; f.updateWorldMatrix(true, true); const v = t.getWorldPosition(b).sub(f.getWorldPosition(a)).normalize(), w = new T.Vector3(x, y, z).normalize().applyQuaternion(qh); f.getWorldQuaternion(q).premultiply(r.setFromUnitVectors(v, w)); f.parent.getWorldQuaternion(p).invert(); f.quaternion.copy(p.multiply(q)); f.updateMatrixWorld(true); };
  const l = c.canhoto ? 1 : -1, L = c.canhoto ? 'left' : 'right', O = c.canhoto ? 'right' : 'left'; // de frente para +Z, a esquerda da pessoa é +X
  mira(L + 'arm', L + 'forearm', l * .34, -1, .3); mira(L + 'forearm', L + 'hand', l * .16, c.bengala ? -.42 : .1, 1); mira(O + 'arm', O + 'forearm', -l * .22, -1, .02); mira(O + 'forearm', O + 'hand', -l * .06, -1, .22); holder.updateMatrixWorld(true);
  const esc = holder.getWorldScale(new T.Vector3()).x || 1, poe = (nomePeca, mundo, k, ry = 0) => { const o = kit[nomePeca].clone(true); holder.worldToLocal(mundo); o.position.copy(mundo); o.scale.setScalar(k / esc); o.rotation.y = ry; holder.add(o); return o; };
  const mao = osso[L + 'hand']; if (mao) { const m = mao.getWorldPosition(new T.Vector3()), f = new T.Vector3(l * .02, 0, .09).applyQuaternion(qh); m.add(f); const alto = m.y - holder.getWorldPosition(b).y; if (c.bengala) poe('Bengala', m, Math.max(.8, alto / .93), Math.PI / 2 * l).name = 'peca-bengala'; else poe('Lampiao', m, 1.15).name = 'peca-lampiao'; }
  if (c.bagagem) { const e = osso.spine02 || osso.spine2 || osso.spine1 || osso.spine; if (e) { const m = e.getWorldPosition(new T.Vector3()); m.add(new T.Vector3(0, .12, -.13).applyQuaternion(qh)); poe('Trouxa', m, 1.05, Math.PI).name = 'peca-trouxa'; } }
}

/* ---------- O quadro ---------- */
/** Dentro da caixa de missão. Só mexe no DOM quando algo muda. */
export function createAtividadeHud(pai = document.body) {
  const el = document.createElement('div'); el.id = 'atividade-hud'; el.hidden = true; pai.appendChild(el); let antes = '';
  return { el, /** m: { tipo: 'barra', rotulo, k, perigo, conta } | { tipo: 'fichas', fichas: [{ t, s, on }], conta } | null */
    mostra(m) { const s = m ? JSON.stringify(m.tipo === 'barra' ? { ...m, k: Math.round(m.k * 40) } : m) : ''; if (s === antes) return; const troca = !antes || !m || antes.slice(0, 16) !== s.slice(0, 16); antes = s; el.hidden = !m; if (!m) return;
      if (m.tipo === 'barra') { if (troca) el.innerHTML = '<div class="ah-barra"><span></span><b><u></u></b></div><div class="ah-conta"></div>'; el.querySelector('.ah-barra span').textContent = m.rotulo; el.querySelector('u').style.transform = 'scaleX(' + Math.max(0, Math.min(1, m.k)).toFixed(3) + ')'; el.classList.toggle('perigo', !!m.perigo); }
      else { el.classList.remove('perigo'); el.innerHTML = '<div class="ah-fichas"></div><div class="ah-conta"></div>'; const f = el.firstChild; for (const c of m.fichas) { const d = document.createElement('div'); d.className = 'ah-ficha' + (c.on ? ' on' : ''); const b = document.createElement('b'), i = document.createElement('span'); b.textContent = c.t; i.textContent = c.s || ''; d.append(b, i); if (!c.s) i.remove(); f.appendChild(d); } }
      const n = el.querySelector('.ah-conta'); n.textContent = m.conta || ''; n.hidden = !m.conta; } };
}
export { NOMES as NUMEROS };
