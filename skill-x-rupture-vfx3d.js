import { XRUP } from './skill-x-rupture3d.js';
import { createChamas, ruidoFogo, RAMPA, FOGOS, premult } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
/**
 * Mod 468 — Ruptura em X refeita. O X era um par de peças grossas com riscos pretos; agora são dois cortes de espada no ar:
 * fio branco e reto de um lado, fogo carmim rasgado do outro. Três cópias atrasadas dão corpo e velocidade.
 *  cast: os cortes se abrem um depois do outro. travel: voa rente ao chão e deixa um sulco de fogo.
 *  impact: os cortes crescem no alvo e o ponto do cruzamento estoura. wall: igual, menor. fade: some em farrapos.
 * Só desenha: tempo, colisão e dano continuam em skill-x-rupture3d.js.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, abre = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const V = 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const F = `uniform sampler2D uN;uniform float uT,uK,uRasga,uSem;uniform vec2 uG;uniform vec3 c0,c1,c2,c3;varying vec2 p;${RAMPA}
/* um corte: x corre pelo fio, y atravessa. y>0 = lado do fio */
vec2 corte(vec2 q,float g,float s){float x=q.x,ax=abs(x);if(ax>1.||g<=0.)return vec2(0.);float perfil=pow(1.-ax*ax,.8),y=q.y-.13*(1.-x*x)+.065;
 float w=.030+.105*perfil,n=texture2D(uN,vec2(x*.55+s,y*.8-uT*1.1)).r,m=texture2D(uN,vec2(x*1.4-s,y*1.7-uT*2.3)).g;
 float fio=smoothstep(.022*perfil+.004,0.,y-w*.18),cauda=1.-max(0.,-y+w*.18)/(w*(1.5+2.6*n)),de=min(fio,cauda)+(n-.5)*.85*clamp(-y/w,0.,1.)+(m-.5)*.45*clamp(-y/w,0.,1.)-uRasga*(.35+n);
 float a=smoothstep(.10,.38,de)*smoothstep(1.,.88,ax)*smoothstep(g,g-.12,ax),h=exp(-pow((y-w*.02)/(w*.34),2.))*(.6+.4*perfil)+de*.34;return vec2(a,clamp(h,0.,1.)*a);}
void main(){vec2 a=vec2(p.x+p.y,p.y-p.x)*.70710678,b=vec2(p.x-p.y,p.y+p.x)*.70710678;vec2 A=corte(a,uG.x,uSem),B=corte(b,uG.y,uSem+.43);
 float al=max(A.x,B.x),h=max(A.y,B.y),r=length(p),no=exp(-r*r*70.)*min(uG.x,uG.y);h=min(1.,h+no);al=max(al,no);if(al<.01)discard;
 gl_FragColor=vec4(rampa(h,c0,c1,c2,c3)*al*uK*1.12,al*uK*.86);}`;

export function createXRuptureVFX(T, scene, { ground = () => 0 } = {}) {
  const root = new T.Group(); root.name = 'RupturaEmX'; root.visible = false; scene.add(root); let leve = false;
  const chamas = createChamas(T, root, { max: 420 }), nova = createSupernova(T, root, { vagas: 1, leve: () => leve }), geo = new T.PlaneGeometry(2.1, 2.1), N = ruidoFogo(T);
  const faz = (sem, ordem) => { const u = { uN: { value: N }, uT: { value: 0 }, uK: { value: 1 }, uRasga: { value: 0 }, uSem: { value: sem }, uG: { value: new T.Vector2(0, 0) } }; FOGOS.carmim.forEach((c, i) => { u['c' + i] = { value: new T.Vector3(...c) }; }); const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, ...premult(T) })); m.renderOrder = ordem; m.visible = false; m.frustumCulled = false; root.add(m); return { m, u }; };
  const X = [faz(.1, 14), faz(.37, 13), faz(.71, 12)], golpe = faz(.55, 15), NH = 24, hist = Array.from({ length: NH }, () => ({ x: 0, y: 0, z: 0, t: -9 })), v = new T.Vector3(), q = new T.Vector3();
  let hi = 0, t0 = 0, fim = 0, ultima = 'idle', conta = 0, bateu = false, sulco = 0, sorte = .61; const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  function limpa() { chamas.clear(); nova.clear(); for (const o of [...X, golpe]) o.m.visible = false; for (const h of hist) h.t = -9; t0 = 0; bateu = false; ultima = 'idle'; sulco = 0; }
  /* de frente para onde voa, mas nunca fica de lado para a câmera: um corte visto de perfil vira um risco */
  function orienta(m, s, camera) { const ex = camera.position.x - m.position.x, ez = camera.position.z - m.position.z, el = Math.hypot(ex, ez) || 1, lado = Math.sign(ex * -s.dir.x + ez * -s.dir.z) || 1; m.lookAt(m.position.x - s.dir.x * .62 * lado + ex / el * .5, m.position.y, m.position.z - s.dir.z * .62 * lado + ez / el * .5); }

  function update(s, camera, quality = 1) {
    if (!s.active && fim <= 0) { if (root.visible) { root.visible = false; limpa(); } return; } leve = quality === 0; root.visible = true;
    const t = s.active ? s.time : t0 + 1 / 60; if (t < t0) limpa(); const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; if (s.active) fim = 1; else fim -= dt;
    const { phase, age: A } = s; ultima = phase; const qt = leve ? .5 : 1; conta += dt * 60 * qt; let k = conta | 0; conta -= k; k = Math.min(3, k);
    const voa = phase === 'travel' || phase === 'impact'; if (dt > 0) { hi = (hi + 1) % NH; Object.assign(hist[hi], { x: s.p.x, y: s.p.y, z: s.p.z, t }); }
    const some = phase === 'fade' ? suave(A / XRUP.fade) : phase === 'wall' ? suave(A / .3) : 0, mostra = s.active && (phase === 'cast' || voa || phase === 'fade' || phase === 'wall');
    X.forEach((o, i) => { const h = hist[(hi - i * 2 + NH * 2) % NH], ok = mostra && !(leve && i === 2) && h.t > 0; o.m.visible = ok; if (!ok) return; const P = i && voa ? h : s.p; o.m.position.set(P.x, P.y, P.z); orienta(o.m, s, camera);
      const g1 = phase === 'cast' ? abre((A - .10 - i * .05) / .24) : 1, g2 = phase === 'cast' ? abre((A - .30 - i * .05) / .24) : 1; o.m.scale.setScalar(XRUP.halfSize * (1.12 + some * .5) * (1 - i * .07)); o.u.uT.value = t; o.u.uSem.value = [.1, .37, .71][i]; o.u.uG.value.set(g1 * 1.1, g2 * 1.1); o.u.uRasga.value = i * .20 + some * 1.1; o.u.uK.value = (i ? .62 - i * .16 : 1) * (1 - some * .35); });
    if (phase === 'cast') { const u = A / XRUP.cast; for (let i = 0; i < k * 2; i++) { const g = al() * 6.283, r = 2.3 * (1 - u * .5); chamas.solta(s.p.x + s.dir.z * Math.cos(g) * r, s.p.y + Math.sin(g) * r * .8, s.p.z - s.dir.x * Math.cos(g) * r, { cor: 'carmim', vx: -s.dir.z * Math.cos(g) * r * 4, vy: -Math.sin(g) * r * 3, vz: s.dir.x * Math.cos(g) * r * 4, vida: .3, de: .1, ate: .3, sobe: 0, estica: 2.6 }); } }
    /* pontas soltam brasa e o chão abre um sulco de fogo */
    if (voa) { for (let i = 0; i < k * 3; i++) { const e = i % 4, sx = e < 2 ? 1 : -1, sy = e % 2 ? 1 : -1, r = XRUP.halfSize * (.25 + .8 * al()) * .707; chamas.solta(s.p.x + s.dir.z * sx * r, s.p.y + sy * r, s.p.z - s.dir.x * sx * r, { cor: 'carmim', vx: -s.dir.x * 3, vz: -s.dir.z * 3, vy: 0, vida: .25 + al() * .25, de: .34, ate: .12, sobe: 2, estica: 1.7 }); }
      sulco += dt * XRUP.speed; while (sulco > .55) { sulco -= .55; const g = ground(s.p.x, s.p.z); if (s.p.y - g < 2.6) for (const lado of [-1, 1]) chamas.solta(s.p.x + s.dir.z * lado * (.9 + al() * .4), g + .12, s.p.z - s.dir.x * lado * (.9 + al() * .4), { cor: 'carmim', vy: 1.6, vx: s.dir.z * lado * 1.5, vz: -s.dir.x * lado * 1.5, vida: .55 + al() * .5, de: .5, ate: 1.15, sobe: 2.6, estica: 1.5, chao: g }); } }
    /* contato */
    const idade = s.hitAtTime < 0 ? -1 : t - s.hitAtTime, forte = phase === 'wall' ? .7 : 1; golpe.m.visible = idade >= 0 && idade < .55;
    if (golpe.m.visible) { const P = s.at, u = idade / .55; golpe.m.position.set(P.x, P.y, P.z); orienta(golpe.m, s, camera); golpe.m.scale.setScalar((2.2 + 2.3 * abre(u * 2.2)) * forte); golpe.u.uT.value = t; golpe.u.uG.value.set(1.1, 1.1); golpe.u.uRasga.value = u * 1.15; golpe.u.uK.value = 1 - u * .5; }
    if (idade >= 0 && !bateu) { bateu = true; const P = s.at, g = ground(P.x, P.z); nova.explode({ x: P.x, y: Math.max(P.y, g + 1), z: P.z, gy: g, raio: 6 * forte, paleta: 'eclipse', energia: 'skill_x_rupture', dura: 1.2, pronta: true });
      for (let i = 0; i < 44 * qt * forte; i++) { const a = Math.PI / 4 + (i % 4) * Math.PI / 2 + (al() - .5) * .3, f = 5 + al() * 11; v.set(s.dir.z * Math.cos(a), Math.sin(a), -s.dir.x * Math.cos(a)).multiplyScalar(f); q.set(s.dir.x, 0, s.dir.z).multiplyScalar(al() * 5); chamas.solta(P.x, P.y, P.z, { cor: 'carmim', vx: v.x + q.x, vy: v.y + 1, vz: v.z + q.z, vida: .4 + al() * .5, de: .7, ate: .25, sobe: -3, estica: 2.2, chao: g }); } }
    if (s.hitAtTime < 0) bateu = false;
    chamas.update(dt); nova.update(dt, camera, typeof innerHeight === 'number' ? innerHeight : 720);
  }
  return { root, update, stats: () => ({ x: X[0].m.visible, golpe: golpe.m.visible, nova: nova.stats() }), clear() { root.visible = false; fim = 0; limpa(); },
    dispose() { scene.remove(root); chamas.dispose(); nova.dispose(); geo.dispose(); for (const o of [...X, golpe]) o.m.material.dispose(); } };
}
