import { createChamas, createFaixas, ruidoFogo } from './chamas3d.js';
import { createSupernova } from './supernova3d.js';
import { softParticles } from './celestial-fxkit3d.js';
import { STARFALL } from './celestial-starfall3d.js';
/**
 * Mod 458 (G15) — Chuva de Estrelas, refeita. Pedido do criador: "ele está muito genérico, muito simples, sem graça [...]
 * coloque mais impacto nelas".
 *  • O selo de runas saiu: o herói abre um rasgo no céu e o que aparece dentro é a noite, com nebulosa e estrelas.
 *  • Cada estrela brilha lá dentro antes de cair e desce como cometa, com cauda de fogo azul rasgada.
 *  • A chuva cresce a cada salva. A última estrela de cada uma é um cometa dourado que explode; a derradeira é a maior.
 *  • O chão responde: labaredas azuis, lascas de cristal que quicam e, nas pesadas, uma supernova em volume.
 * Só desenha: o dano e os 90 instantes de queda continuam em celestial-starfall3d.js.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Tamanho da estrela i: a chuva engrossa do começo ao fim. Pura (os testes usam). */
export const tamanhoEstrela = i => .8 + .65 * i / (STARFALL.count - 1);
const RASGO_V = 'varying vec2 v;varying vec3 vP;void main(){v=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}';
const RASGO_F = `uniform sampler2D uN;uniform float uT,uA,uPulso;varying vec2 v;varying vec3 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float astros(vec2 p,float g,float lim){vec2 i=floor(p*g),f=fract(p*g)-.5;float s=h(i);vec2 o=vec2(h(i+3.1),h(i+7.7))*.6-.3;float d=length(f-o);return step(lim,s)*smoothstep(.13,0.,d)*(.55+.45*sin(uT*(2.+5.*s)+s*40.));}
void main(){float r=length(v);if(r>1.||uA<.01)discard;float an=atan(v.y,v.x);vec2 gi=mat2(cos(uT*.08),sin(uT*.08),-sin(uT*.08),cos(uT*.08))*v;
 float n=texture2D(uN,gi*.42+uT*.012).r,m=texture2D(uN,gi*1.1-uT*.03).g,bo=r+(n-.5)*.46+(m-.5)*.16,ab=.8*uA,de=smoothstep(ab,ab-.05,bo);
 float fio=exp(-pow((bo-ab)/.035,2.)),halo=exp(-max(0.,bo-ab)*11.)*(1.-de)*smoothstep(1.,.8,r);
 vec2 pr=gi+normalize(vP).xz*.35;float nb=texture2D(uN,pr*.36+vec2(uT*.006,0.)).r,nc=texture2D(uN,pr*.8+nb*.25).g;
 vec3 noite=mix(vec3(.006,.01,.05),vec3(.05,.09,.42),smoothstep(.35,.8,nb))+vec3(.34,.16,.5)*pow(nc,3.)*.8+vec3(.1,.45,.75)*pow(nb,4.)*.7;
 noite+=vec3(.85,.93,1.)*(astros(pr,9.,.62)*1.3+astros(pr+4.,19.,.7)*.8)+vec3(1.,.8,.45)*astros(pr+9.,6.,.82)*1.6;
 vec3 borda=mix(vec3(.3,.62,1.),vec3(1.,.93,.78),fio)*(fio*1.5+halo*.55*(.6+uPulso));float a=de*.96;gl_FragColor=vec4(noite*(1.+uPulso*.5)*de+borda*uA,clamp(a+fio*.5,0.,1.)*smoothstep(0.,.15,uA));}`;

export function createStarfallVFX(T, scene, { ground = () => 0 } = {}) {
  const group = new T.Group(); group.name = 'ChuvaEstrelas'; group.visible = false; scene.add(group); let leve = false;
  const chamas = createChamas(T, group, { max: 520 }), faixas = createFaixas(T, group, { faixas: 22, segs: 12 }), nova = createSupernova(T, group, { vagas: 2, leve: () => leve }), brilho = softParticles(T, 420); group.add(brilho.mesh);
  const cometa = nova.criaEstrela('solar', 3);
  const gr = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mr = new T.ShaderMaterial({ uniforms: { uN: { value: ruidoFogo(T) }, uT: { value: 0 }, uA: { value: 0 }, uPulso: { value: 0 } }, vertexShader: RASGO_V, fragmentShader: RASGO_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation });
  const rasgo = new T.Mesh(gr, mr); rasgo.renderOrder = 7; rasgo.frustumCulled = false; rasgo.visible = false; group.add(rasgo);
  /* lascas de cristal: caem, quicam e somem */
  const NL = 120, gl = new T.OctahedronGeometry(.09, 0); gl.scale(.55, 2.2, .55); const ml = new T.MeshBasicMaterial({ color: 0xbfe2ff, toneMapped: false, fog: false }), lascas = new T.InstancedMesh(gl, ml, NL); lascas.frustumCulled = false; lascas.count = 0; group.add(lascas);
  const L = Array.from({ length: NL }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, g: 0, k: 0 })); let il = 0; const D = new T.Object3D(), N = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0);
  const fases = new Array(STARFALL.count).fill('waiting'), P = new Float32Array(30); let t0 = 0, fim = 0, pulso = 0, sorte = .41; const al = () => (sorte = (sorte * 9301 + .49297) % 1);
  const queda = (s, u, o) => { P[o] = s.from.x + (s.aim.x - s.from.x) * u; P[o + 1] = s.from.y + (s.aim.y - s.from.y) * u * u; P[o + 2] = s.from.z + (s.aim.z - s.from.z) * u; };
  function bate(s) { const g = tamanhoEstrela(s.i), { x, z } = s.p, gy = ground(x, z), y = s.air ? s.p.y : gy + .12, q = leve ? .5 : 1, ult = s.i === STARFALL.count - 1;
    if (s.heavy) { nova.explode({ x, y: y + .9, z, gy, raio: ult ? 8.4 : 2.1 + g, paleta: 'astro', energia: ult ? 'magic2' : 'estrela', dura: ult ? 2.3 : 1.15, pronta: true }); pulso = 1; }
    const n = (s.heavy ? ult ? 40 : 20 : 6) * q; for (let i = 0; i < n; i++) { const a = al() * 6.283, v = (s.heavy ? 4 : 2.2) * g * (.5 + al()) * (ult ? 1.8 : 1); chamas.solta(x + Math.cos(a) * .2, y + .1, z + Math.sin(a) * .2, { vx: Math.cos(a) * v * 1.5, vz: Math.sin(a) * v * 1.5, vy: v * (.5 + al() * 1.6), vida: (s.heavy ? .55 : .38) + al() * .4, de: .34 * g, ate: (s.heavy ? 1.5 : 1) * g, sobe: 2.4, estica: 1.6, cor: s.heavy && i % 2 ? 'ouro' : 'astro', chao: s.air ? -1e5 : gy }); }
    for (let i = 0; i < (s.heavy ? 9 : 2) * q; i++) { const l = L[il]; il = (il + 1) % NL; const a = al() * 6.283, v = 2 + al() * (s.heavy ? 7 : 4); Object.assign(l, { t: 0, x, y: y + .2, z, vx: Math.cos(a) * v, vy: 4 + al() * 5, vz: Math.sin(a) * v, s: g * (.7 + al() * .8), g: al() * 6, k: 1 }); } }

  function update(state, camera, low = false) {
    if (!state.active && fim <= 0) { group.visible = false; return; } leve = low; group.visible = true;
    const t = state.active ? state.time : t0 + 1 / 60; if (t < t0) { fases.fill('waiting'); t0 = 0; chamas.clear(); nova.clear(); cometa.some(); for (const l of L) l.t = 9; } const dt = Math.min(.05, Math.max(0, t - t0)); t0 = t; if (state.active) fim = 1.8; else fim -= dt;
    const c = state.center, abre = suave((t - 1.35) / .55) * (1 - suave((t - 9.35) / .6)); pulso = Math.max(0, pulso - dt * 2.2);
    rasgo.visible = abre > .01; rasgo.position.set(c.x, c.y + 1.3, c.z); { const dx = camera.position.x - c.x, dz = camera.position.z - c.z, l = Math.hypot(dx, dz) || 1; N.set(dx / l * .86, -.51, dz / l * .86); rasgo.quaternion.setFromUnitVectors(CIMA, N); } rasgo.scale.setScalar(6.6); mr.uniforms.uT.value = t; mr.uniforms.uA.value = abre * (1 + .03 * Math.sin(t * 3)); mr.uniforms.uPulso.value = pulso;
    faixas.comeca(camera, t); brilho.begin();
    /* a estrela que sobe da mão e fura o céu */
    if (t < 1.6) { const l = state.launch, s = state.source, k = suave(t / .65) * (1 - suave((t - 1.42) / .15)), f = .8 + .2 * Math.sin(t * 40); brilho.add(l.x, l.y, l.z, 1.8 * k * f, 1.8 * k * f, .45, .75, 1, k, 0); brilho.add(l.x, l.y, l.z, 3 * k, 3 * k, 1, .95, .85, .8 * k, 2, t * .7);
      if (t < .7) for (let i = 0; i < (leve ? 1 : 2); i++) { const a = al() * 6.283, r = .7 + al() * .6, h = (al() - .5) * 1.2; chamas.solta(l.x + Math.cos(a) * r, l.y + h, l.z + Math.sin(a) * r, { vx: -Math.cos(a) * r * 3, vy: -h * 3, vz: -Math.sin(a) * r * 3, vida: .36, de: .1, ate: .22, sobe: 0, estica: 2.2, cor: 'astro' }); }
      else { const n = 8; for (let j = 0; j < n; j++) { const u = Math.max(0, 1 - j / (n - 1) * .9); P[j * 3] = s.x + Math.sin(u * 9 - t * 12) * .12; P[j * 3 + 1] = s.y + (l.y - s.y) * u; P[j * 3 + 2] = s.z + Math.cos(u * 9 - t * 12) * .12; } faixas.poe(P, n, .5, k, 'astro', .3); } }
    let pesada = null; for (const s of state.stars) { const ant = fases[s.i]; fases[s.i] = s.phase; const g = tamanhoEstrela(s.i);
      if (s.phase === 'waiting' && state.active) { const e = s.born - t; if (e < .42 && e > 0) { const a = s.i * 2.399963 - t * .16, R = s.heavy ? .6 : STARFALL.sigil * (.45 + .5 * ((s.i * 7) % 10) / 10), z = Math.sin(a) * R, k = suave(1 - e / .42); brilho.add(c.x + Math.cos(a) * R, c.y - Math.sin(.38) * z - .1, c.z + Math.cos(.38) * z, (s.heavy ? 4 : 1.7) * k * g, (s.heavy ? 4 : 1.7) * k * g, s.heavy ? 1 : .7, .88, s.heavy ? .55 : 1, k, 2, s.i); } }
      if (s.phase === 'flight') { const u = Math.min(1, Math.max(0, (t - s.born) / STARFALL.flight)), n = 10, ult = s.i === STARFALL.count - 1; for (let j = 0; j < n; j++) queda(s, Math.max(0, u - j * .052), j * 3);
        faixas.poe(P, n, (s.heavy ? ult ? 1.5 : .85 : .3) * g, 1, s.heavy ? 'ouro' : 'astro', s.i * .137); const w = (s.heavy ? ult ? 5 : 3 : 1.25) * g; brilho.add(s.p.x, s.p.y, s.p.z, w, w, s.heavy ? 1 : .55, .84, s.heavy ? .5 : 1, .95, 0); brilho.add(s.p.x, s.p.y, s.p.z, w * 1.5, w * 1.5, 1, 1, 1, .7, 2, s.i + t);
        if (s.heavy) pesada = s; else if (!leve && al() > .5) chamas.solta(s.p.x, s.p.y, s.p.z, { vida: .32, de: .3 * g, ate: .08, sobe: .5, cor: 'astro', estica: 1.5 }); }
      if (s.phase === 'impact' && ant === 'flight' && t - s.impactAt < .2) bate(s); }
    if (pesada) { const s = pesada, ult = s.i === STARFALL.count - 1, dx = s.aim.x - s.from.x, dy = (s.aim.y - s.from.y) * 2, dz = s.aim.z - s.from.z, l = Math.hypot(dx, dy, dz) || 1; cometa.poe(s.p.x, s.p.y, s.p.z, ult ? 1.5 : .72, 1); cometa.cauda(dx / l, dy / l, dz / l, ult ? 9 : 5); for (let i = 0; i < (leve ? 1 : 3); i++) chamas.solta(s.p.x + (al() - .5) * .6, s.p.y + al() * .8, s.p.z + (al() - .5) * .6, { vida: .5, de: ult ? 1.3 : .7, ate: .2, sobe: .6, cor: 'ouro', estica: 1.5 }); } else cometa.some();
    /* lascas */
    let nl = 0; for (const l of L) { if (l.t > 1.3) continue; l.t += dt; l.vy -= 15 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt; const gy = ground(l.x, l.z) + .05; if (l.y < gy) { l.y = gy; l.vy = Math.abs(l.vy) * .36; l.vx *= .6; l.vz *= .6; l.k *= .5; } l.g += dt * 14 * l.k; D.position.set(l.x, l.y, l.z); D.rotation.set(l.g, l.g * .7, l.g * .4); D.scale.setScalar(l.s * (1 - suave((l.t - .8) / .5))); D.updateMatrix(); lascas.setMatrixAt(nl++, D.matrix); } lascas.count = nl; lascas.instanceMatrix.needsUpdate = true;
    faixas.termina(); brilho.end(); chamas.update(dt); nova.update(dt, camera, typeof innerHeight === 'number' ? innerHeight : 720);
  }
  return { group, update, clear() { group.visible = false; fim = 0; t0 = 0; fases.fill('waiting'); chamas.clear(); faixas.clear(); nova.clear(); cometa.some(); for (const l of L) l.t = 9; },
    dispose() { scene.remove(group); chamas.dispose(); faixas.dispose(); nova.dispose(); brilho.dispose(); for (const x of [gr, mr, gl, ml]) x.dispose(); lascas.dispose(); } };
}
