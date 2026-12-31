/**
 * Mod 510 — o que aparece na defesa de Eldória (Ato VII): fogo e fumaça nas casas, os três guinchos com a corrente que
 * derruba o dragão e a fenda verde da Inveja no céu. Regras em cerco7.js; peças modeladas em GuinchoKit.glb.
 * Nenhuma luz nova: mudar o número de luzes recompila todo shader no meio da luta.
 */
import { buildBraseiros } from './coliseu-vida3d.js';
import { pontosCorrente } from './cerco7.js';

const RUIDO = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}';

/** Fogo e fumaça de uma casa. casa = {x, z, y, tam, dx, dz} (dx, dz = para onde a porta olha). */
export function criaFogoCasas(T, casas, { leve = false } = {}) {
  const root = new T.Group(), time = { value: 0 }; root.name = 'fogo-ato7'; const lista = [];
  casas.forEach((c, n) => {
    const r = c.tam * .3, px = c.dz, pz = -c.dx, pt = (l, f, y, s = 0) => ({ x: px * l * r + c.dx * f * r, y, z: pz * l * r + c.dz * f * r, s });
    // telhado de ponta a ponta, as duas janelas e o canto da porta
    const P = [pt(-.9, .1, c.tam * .47), pt(-.35, -.3, c.tam * .62), pt(.25, .25, c.tam * .6), pt(.85, -.1, c.tam * .46), pt(.05, .7, c.tam * .4), pt(-.8, 1.22, c.tam * .12), pt(.85, 1.22, c.tam * .14)];
    const g = buildBraseiros(T, leve ? P.slice(0, 5) : P, time); g.children[0].visible = false; g.children[1].visible = false; { const m = g.children[2].material; m.vertexShader = m.vertexShader.replace('position.x*2.5', 'position.x*(3.2+1.6*fract(aP.w*3.7))').replace('uv.y*2.7', 'uv.y*(3.4+2.2*fract(aP.w*5.3))'); } g.position.set(c.x, c.y, c.z); root.add(g);
    const q = leve ? 7 : 12, a = new Float32Array(q * 4); for (let i = 0; i < q; i++) { const k = P[i % 4]; a.set([k.x, k.y + 1, k.z, (i + n * .37) / q], i * 4); }
    const pl = new T.PlaneGeometry(1, 1), fg = new T.InstancedBufferGeometry(); fg.index = pl.index; fg.setAttribute('position', pl.attributes.position); fg.setAttribute('uv', pl.attributes.uv); fg.setAttribute('aP', new T.InstancedBufferAttribute(a, 4));
    const k = { value: 1 }, f = new T.Mesh(fg, new T.ShaderMaterial({ uniforms: { t: time, k }, transparent: true, depthWrite: false, fog: false,
      vertexShader: `uniform float t;attribute vec4 aP;varying vec2 q;varying float u,s;void main(){q=uv*2.-1.;s=aP.w*17.;u=fract(aP.w+t*.085);vec3 c=(modelMatrix*vec4(aP.xyz,1.)).xyz+vec3(u*u*8.+sin(t*.6+s)*.6,u*21.,u*4.);vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*(3.+u*11.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform float t,k;varying vec2 q;varying float u,s;${RUIDO}
void main(){float r=length(q);float n=fb(q*1.7+vec2(s,s*.6-t*.35));float a=smoothstep(1.,.15,r+n*.55-.12)*smoothstep(0.,.12,u)*(1.-u)*.86*k;if(a<.01)discard;vec3 c=mix(vec3(.62,.27,.1),vec3(.25,.215,.2),smoothstep(0.,.3,u+n*.14));gl_FragColor=vec4(c*(.75+.5*n),a);
#include <colorspace_fragment>
}` })); f.frustumCulled = false; f.renderOrder = 5; f.position.set(c.x, c.y, c.z); root.add(f);
    lista.push({ g, f, k, alvo: 1, forca: 1 });
  });
  return {
    root, tick(dt, t) { time.value = t; for (const l of lista) { l.forca += (l.alvo - l.forca) * Math.min(1, dt * .8); l.k.value = l.forca; l.g.scale.y = Math.max(.02, l.forca); l.g.visible = l.f.visible = l.forca > .04; } },
    /** 1 = queima, 0 = apagado; o valor no meio é casa já esvaziada, com fogo baixo. */
    forca(i, v) { if (lista[i]) lista[i].alvo = v; },
    dispose() { root.parent && root.parent.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  };
}

/** Os três guinchos: a corrente sai do tambor, crava no peito do dragão e segura enquanto ele está no chão. */
export function criaGuinchos3D(T, lista, kit, chao, { leve = false } = {}) {
  const root = new T.Group(); root.name = 'guinchos-ato7'; const N = leve ? 44 : 72, m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Vector3(1, 1, 1), d = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const itens = lista.map(g => {
    const o = kit.Guincho.clone(true); o.position.set(g.x, chao(g.x, g.z), g.z); o.rotation.y = g.yaw; o.traverse(x => { if (x.isMesh) { x.castShadow = !leve; x.receiveShadow = true; } }); root.add(o);
    const s = new T.Sprite(new T.SpriteMaterial({ map: sinal(T), transparent: true, depthTest: false, fog: false, toneMapped: false })); s.position.set(g.x, o.position.y + 3.1, g.z); s.scale.setScalar(1.05); s.renderOrder = 20; root.add(s);
    return { g, o, s };
  });
  let fonte = null; kit.Elo.updateMatrixWorld(true); kit.Elo.traverse(x => { if (x.isMesh && !fonte) fonte = x; });
  const elos = new T.InstancedMesh(fonte.geometry, fonte.material, N); elos.frustumCulled = false; elos.visible = false; elos.castShadow = !leve; root.add(elos);
  const arpao = kit.Arpao.clone(true); arpao.visible = false; arpao.scale.setScalar(1.5); root.add(arpao);
  let puxa = null;
  return {
    root, solidos: lista.map(g => ({ x: g.x, z: g.z, r: 1.35 })),
    lanca(g, dura) { puxa = { g, t: 0, dura }; elos.visible = arpao.visible = true; },
    solta() { puxa = null; elos.visible = arpao.visible = false; },
    get presa() { return puxa; },
    /** peito = Vector3 do dragão; livre(g) diz se o guincho pode ser usado agora. */
    tick(dt, t, peito, livre) {
      for (const i of itens) { i.s.visible = !!livre; if (livre) { const k = livre(i.g); i.s.material.color.setHex(k === 2 ? 0xffc04a : k ? 0xf3ead6 : 0x6d6a66); i.s.material.opacity = k === 2 ? .8 + .2 * Math.sin(t * 9) : k ? .8 : .4; i.s.scale.setScalar(k === 2 ? 1.35 + .1 * Math.sin(t * 9) : 1.05); } }
      if (!puxa) return; puxa.t += dt; if (puxa.t > puxa.dura || !peito) return this.solta();
      const it = itens.find(i => i.g === puxa.g), a = { x: puxa.g.x, y: it.o.position.y + 1.2, z: puxa.g.z }, voa = Math.min(1, puxa.t / .22), b = { x: a.x + (peito.x - a.x) * voa, y: a.y + (peito.y - a.y) * voa, z: a.z + (peito.z - a.z) * voa };
      const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), P = pontosCorrente(a, b, N, voa < 1 ? .1 : Math.max(.15, L * .035 * (1 + .35 * Math.sin(puxa.t * 15) * Math.exp(-puxa.t * 1.4))));
      const esc = L / N / .24;
      for (let i = 0; i < N; i++) { const p = P[i], n = P[Math.min(N - 1, i + 1)], o = P[Math.max(0, i - 1)]; d.set(n.x - o.x, n.y - o.y, n.z - o.z).normalize(); q.setFromUnitVectors(up, d); q2.setFromAxisAngle(up, i % 2 ? Math.PI / 2 : 0); q.multiply(q2); e.set(1.15, Math.max(.6, Math.min(2.2, esc)), 1.15); m4.compose(v.set(p.x, p.y, p.z), q, e); elos.setMatrixAt(i, m4); }
      elos.instanceMatrix.needsUpdate = true; arpao.position.set(b.x, b.y, b.z); arpao.lookAt(b.x + d.x, b.y + d.y, b.z + d.z);
      it.o.rotation.z = Math.sin(puxa.t * 34) * .02 * Math.max(0, 1 - puxa.t);
    },
    dispose() { root.parent && root.parent.remove(root); elos.dispose(); }
  };
}
/** Desenho de um gancho com corrente, para achar o guincho de longe. */
let _sinal = null;
function sinal(T) {
  if (_sinal) return _sinal; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round';
  const risco = (cor, w) => { x.strokeStyle = cor; x.lineWidth = w; x.beginPath(); x.moveTo(48, 34); x.lineTo(48, 58); x.arc(36, 58, 12, 0, Math.PI * .95); x.stroke(); x.beginPath(); x.ellipse(48, 22, 7, 11, 0, 0, 7); x.stroke(); };
  risco('rgba(12,10,8,.85)', 15); risco('#fff', 7); return _sinal = new T.CanvasTexture(c);
}

/** A fenda no céu: um rasgo verde com rostos lisos, sem olhos nem boca, olhando para baixo. */
export function criaFenda(T) {
  const u = { t: { value: 0 }, k: { value: 0 } }, m = new T.Mesh(new T.PlaneGeometry(150, 84), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false,
    vertexShader: 'varying vec2 q;void main(){q=(uv-.5)*vec2(3.6,2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,k;varying vec2 q;${RUIDO}
float rosto(vec2 p){p.x*=1.+.22*smoothstep(-.1,.6,-p.y);return length(p*vec2(1.28,.92));}
void main(){float larg=(.6*k)*pow(max(0.,1.-pow(abs(q.x)/(.25+1.45*k),1.7)),.8);float b=(fb(vec2(q.x*2.6,t*.12))-.5)*.34+(n2(vec2(q.x*13.,3.))-.5)*.11;float y=q.y-b*k;float d=larg-abs(y);
if(d<-.22)discard;float dentro=smoothstep(0.,.035,d);
vec3 c=mix(vec3(.005,.05,.045),vec3(.03,.22,.15),fb(q*1.6+vec2(t*.03,-t*.05)));c+=vec3(.05,.4,.24)*pow(fb(q*vec2(2.,3.)-vec2(t*.05,0.)),3.)*1.5;
for(int i=0;i<3;i++){float f=float(i),e=3.6-f*.95;vec2 g=q*e+vec2(t*(.035+.02*f)+f*3.1,f*1.7+sin(t*.3+f)*.05);vec2 id=floor(g);vec2 l=fract(g)-.5;l+=(vec2(h2(id+f),h2(id+9.+f))-.5)*.3;float r=rosto(l);float viva=step(.34,h2(id*1.7+f*5.));
float face=smoothstep(.31,.285,r)*viva;float luz=.38+.62*smoothstep(.26,-.24,l.y*.55+l.x*.8);float cav=smoothstep(.09,.0,length((l-vec2(-.085,.035))*vec2(1.,1.5)))+smoothstep(.09,.0,length((l-vec2(.085,.035))*vec2(1.,1.5)))+.8*smoothstep(.06,.0,length((l+vec2(0.,.12))*vec2(.6,1.8)));
vec3 pele=mix(vec3(.08,.2,.16),vec3(.68,.86,.74),luz)*(1.-.4*cav)*(.32+.3*f);c=mix(c,pele,face);c+=vec3(.1,.7,.42)*smoothstep(.36,.29,r)*(1.-face)*viva*.22;}
c*=dentro;float beira=smoothstep(.06,.0,abs(d));float halo=smoothstep(-.22,0.,d)*(1.-dentro);c+=vec3(.42,1.,.62)*beira*(1.1+.5*n2(vec2(q.x*20.,t*3.)))+vec3(.08,.5,.3)*halo*.7;
gl_FragColor=vec4(c,max(dentro,max(beira,halo*halo*.7))*smoothstep(0.,.12,k));
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 2; m.name = 'fenda-inveja';
  return { m, u, tick(dt, alvo = 1) { u.t.value += dt; u.k.value += (alvo - u.k.value) * Math.min(1, dt * .9); }, dispose() { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } };
}
