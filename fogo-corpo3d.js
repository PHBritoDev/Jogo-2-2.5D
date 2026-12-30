/**
 * Mod 529 — o corpo em chamas. Pisar na lava tirava vida, mas nada pegava fogo: agora labaredas agarram nas pernas e sobem pelas costas enquanto
 * a queimadura dura, e as fagulhas ficam para trás quando ele corre. Um desenho só (instâncias), sem luz nova na cena para não recompilar materiais.
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-mundo-mod529.md
 */
export const LABAREDAS = Object.freeze([ // lado, altura do pé da chama, frente, tamanho
  [-.16, .02, .05, .62], [.17, .0, -.04, .66], [-.2, .42, -.1, .74], [.2, .5, .02, .68], [0, .78, -.17, .92], [-.24, 1.02, .02, .58], [.24, 1.06, -.05, .56], [.02, 1.3, -.12, .6]
].map(a => Object.freeze(a)));
const FAG = 18;
export function criaFogoNoCorpo(T, cena) {
  const n = LABAREDAS.length, geo = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1.5); q.translate(0, .62, 0);
  geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv); geo.instanceCount = n + FAG;
  const pe = new Float32Array((n + FAG) * 3), dado = new Float32Array((n + FAG) * 3); // dado: tamanho, semente, tipo (0 chama, 1 fagulha)
  const aP = new T.InstancedBufferAttribute(pe, 3), aD = new T.InstancedBufferAttribute(dado, 3); aP.setUsage(T.DynamicDrawUsage); aD.setUsage(T.DynamicDrawUsage); geo.setAttribute('aP', aP); geo.setAttribute('aD', aD);
  const u = { uT: { value: 0 }, uF: { value: 0 }, uV: { value: new T.Vector2() } };
  const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide,
    vertexShader: `attribute vec3 aP,aD;uniform float uF;uniform vec2 uV;varying vec2 vU;varying vec3 vD;
void main(){vU=uv;vD=aD;vec4 c=viewMatrix*vec4(aP,1.);vec3 arrasto=(viewMatrix*vec4(-uV.x,0.,-uV.y,0.)).xyz;float s=aD.x*(aD.z<.5?.55+.45*uF:1.);c.xy+=position.xy*vec2(s*.8,s);c.xyz+=arrasto*uv.y*uv.y*.09*step(aD.z,.5);c.z+=.22;gl_Position=projectionMatrix*c;}`,
    fragmentShader: `uniform float uT,uF;varying vec2 vU;varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.6+n(p*2.1+7.)*.28+n(p*4.3+3.)*.12;}
void main(){vec2 p=vU;vec3 c;float a;
 if(vD.z>.5){float r=length((p-.5)*vec2(1.,1.5));a=smoothstep(.5,.05,r);c=mix(vec3(1.,.3,.05),vec3(1.,.86,.5),a);}
 else{float x=(p.x-.5)*2.;x+=(fb(vec2(p.x*2.6+vD.y,p.y*2.2-uT*1.9))-.5)*(.35+p.y*1.1);float k=fb(vec2(x*2.6+vD.y*3.,p.y*2.8-uT*2.8));
  a=smoothstep(.72,.08,abs(x)*(1.+p.y*1.5))*smoothstep(.95,.1,p.y+(.5-k)*.95)*smoothstep(0.,.2,p.y);c=mix(vec3(.95,.16,.02),vec3(1.,.8,.34),smoothstep(.3,.9,a*k*2.1));}
 gl_FragColor=vec4(c*a*uF*.78,1.);
#include <colorspace_fragment>
}` });
  const m = new T.Mesh(geo, mat); m.name = 'fogo-no-corpo'; m.frustumCulled = false; m.renderOrder = 5; m.visible = false; cena.add(m);
  const fag = Array.from({ length: FAG }, () => ({ v: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 })); let prox = 0, i0 = 0, forca = 0;
  return { malha: m, get forca() { return forca; },
    /** aceso: queimando agora. p: pés do herói; yaw; vx/vz: velocidade; alto: quanto a labareda sobe (montado = 1.3). */
    quadro(dt, aceso, p, yaw, vx = 0, vz = 0, alto = 0) {
      forca += ((aceso ? 1 : 0) - forca) * (1 - Math.exp(-(aceso ? 9 : 3.2) * dt)); if (!aceso && forca < .02) { forca = 0; m.visible = false; for (const f of fag) f.v = 0; return; }
      m.visible = true; u.uT.value += dt; u.uF.value = forca; u.uV.value.set(vx, vz); const s = Math.sin(yaw), c = Math.cos(yaw);
      LABAREDAS.forEach(([l, y, f, t], i) => { pe[i * 3] = p.x + c * l + s * f; pe[i * 3 + 1] = p.y + y + alto; pe[i * 3 + 2] = p.z - s * l + c * f; dado[i * 3] = t; dado[i * 3 + 1] = i * 1.73; dado[i * 3 + 2] = 0; });
      if (aceso && (prox -= dt) <= 0) { prox = .045; const f = fag[i0++ % FAG], a = Math.random() * 6.283; f.v = 1; f.x = p.x + Math.cos(a) * .25; f.y = p.y + alto + .3 + Math.random() * 1.1; f.z = p.z + Math.sin(a) * .25; f.vx = Math.cos(a) * .5 + vx * .25; f.vy = 1.3 + Math.random() * 1.4; f.vz = Math.sin(a) * .5 + vz * .25; }
      fag.forEach((f, k) => { const i = n + k; if (f.v > 0) { f.v = Math.max(0, f.v - dt * 1.25); f.vx *= 1 - 1.6 * dt; f.vz *= 1 - 1.6 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; } pe[i * 3] = f.x; pe[i * 3 + 1] = f.y; pe[i * 3 + 2] = f.z; dado[i * 3] = .085 * f.v; dado[i * 3 + 1] = k; dado[i * 3 + 2] = 1; });
      aP.needsUpdate = aD.needsUpdate = true;
    } };
}
