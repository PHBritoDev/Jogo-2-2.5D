/** Mod 463 — limite visível das arenas. Antes o círculo de luta acabava no meio do cenário sem nada na frente
 * (a "parede invisível"). O véu só aparece quando o herói chega perto do limite: some no resto da luta e não tem luz própria.
 * line = lista de pontos locais [x,z]; sem line, vira o círculo de raio `radius`. */
export const VEIL = Object.freeze({ near: 8, height: 6.5 });
export function veilLine(radius, limit) {
  if (limit) return [[-limit.x - 2.5, limit.z0 - .6], [limit.x + 2.5, limit.z0 - .6]]; // salão: as paredes já fecham os lados e a entrada
  const R = radius + .6, n = 96; return Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * Math.PI * 2) * R, Math.cos(i / n * Math.PI * 2) * R]);
}
/** Limite retangular (salão) ou circular; mesma conta para o andar e para o véu. */
export function arenaWalk(radius, limit) {
  return limit ? (x, z) => Math.abs(x) <= limit.x && z >= limit.z0 && z <= limit.z1 : (x, z) => Math.hypot(x, z) <= radius;
}
export function createArenaVeil(THREE, group, { radius, limit = null, color = '#ffffff' }) {
  const line = veilLine(radius, limit), pos = [], uv = [], idx = []; let s = 0;
  line.forEach(([x, z], i) => {
    if (i) s += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    pos.push(x, 0, z, x, VEIL.height, z); uv.push(s, 0, s, VEIL.height);
    if (i) { const a = i * 2 - 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const uniforms = { uTime: { value: 0 }, uHero: { value: new THREE.Vector3(0, 0, 0) }, uColor: { value: new THREE.Color(color) }, uNear: { value: VEIL.near } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    vertexShader: 'varying vec3 vP;varying vec2 vS;void main(){vP=position;vS=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;uniform float uNear;uniform vec3 uHero;uniform vec3 uColor;varying vec3 vP;varying vec2 vS;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 float d=distance(vP,uHero+vec3(0.,1.2,0.)),k=1.-smoothstep(1.5,uNear,d);
 if(k<.004)discard;
 // Veios que sobem devagar, quebrados por ruído: tecido rasgado do lugar, não grade de energia.
 vec2 q=vec2(vS.x*.55,vS.y*.42-uTime*.16);float w=n(q*1.6)*1.4+n(q*4.1+7.)*.5;
 float vein=pow(1.-abs(sin(vS.x*.8+w*3.4)),9.)+.55*pow(1.-abs(sin(vS.y*1.1-uTime*.25+w*4.2)),12.);
 float mist=n(q*2.3+vec2(uTime*.05,0.))*.16,base=exp(-vS.y*2.6)*.7;
 float up=1.-smoothstep(${(VEIL.height * .35).toFixed(2)},${VEIL.height.toFixed(2)},vS.y);
 float a=(vein*.85+mist+base)*k*up;gl_FragColor=vec4(uColor*a,a);
}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'arena-veil'; mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; mesh.raycast = () => {}; group.add(mesh);
  /** distância do herói (local) ao limite */
  const gap = (x, z) => limit ? z - limit.z0 : radius - Math.hypot(x, z);
  return { mesh, gap,
    update(t, player) {
      if (!player) { mesh.visible = false; return; }
      const x = player.x - group.position.x, y = player.y - group.position.y, z = player.z - group.position.z;
      mesh.visible = gap(x, z) < VEIL.near; uniforms.uHero.value.set(x, y, z); uniforms.uTime.value = t;
    },
    dispose() { group.remove(mesh); geo.dispose(); mat.dispose(); } };
}
