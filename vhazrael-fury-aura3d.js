/**
 * Mod 395 — aura da FÚRIA do VHAZRAEL (abaixo de 50 % de vida).
 * Uma casca que acompanha o corpo de verdade: as malhas com pele (SkinnedMesh) do bispo são redesenhadas com o MESMO
 * esqueleto, levemente infladas pela normal, num material aditivo de borda (fresnel) com energia que sobe pelo corpo.
 * Reage às animações porque deforma junto com os ossos. Sem fumaça, sem partículas, sem luz dinâmica: 1 draw por malha.
 */
const NOISE = 'float ah(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' +
  'float an(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z);}';

export function createFuryAura(T, bodyRoot, { low = false } = {}) {
  const uTime = { value: 0 }, uK = { value: 0 }, made = [], mats = [];
  const skinned = []; bodyRoot.traverse(o => { if (o.isSkinnedMesh && o.visible !== false) skinned.push(o); });
  for (const src of skinned) {
    src.updateWorldMatrix(true, false);
    const s = new T.Vector3(); src.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), s);
    const uInflate = { value: (low ? .035 : .05) / Math.max(1e-4, (s.x + s.y + s.z) / 3) }, uScale = { value: 1 / Math.max(1e-4, (s.x + s.y + s.z) / 3) };
    const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, side: T.FrontSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uTime, uK, uInflate, uScale });
      sh.vertexShader = 'uniform float uInflate;\nvarying vec3 vAN;varying vec3 vAV;varying vec3 vAP;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uInflate;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAN = normalize(normalMatrix * objectNormal); vAV = -mvPosition.xyz; vAP = position;');
      sh.fragmentShader = 'uniform float uTime,uK,uScale;varying vec3 vAN;varying vec3 vAV;varying vec3 vAP;\n' + NOISE + '\n' + sh.fragmentShader
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', [
          'vec3 n=normalize(vAN),v=normalize(vAV);float fr=pow(1.-abs(dot(n,v)),2.4);',
          'vec3 q=vAP/uScale*3.2;float up=an(q+vec3(0.,-uTime*2.6,uTime*.4))*.62+an(q*2.3+vec3(0.,-uTime*4.1,0.))*.38;',
          'float band=smoothstep(.42,.78,up);',
          'vec3 col=mix(vec3(.55,.03,.12),vec3(.62,.2,1.),an(q*.7+uTime*.3))*1.6+vec3(1.,.82,.7)*pow(fr,5.)*1.4;',
          'float a=uK*(fr*.85+band*fr*1.1+band*.1);',
          'vec4 diffuseColor = vec4(col*a, a);'].join('\n'));
    };
    // three r160: uma malha com pele usa o esqueleto do original; a casca dobra junto com as animações
    const aura = new T.SkinnedMesh(src.geometry, m); aura.bind(src.skeleton, src.bindMatrix); aura.bindMode = src.bindMode;
    aura.frustumCulled = false; aura.renderOrder = 6; aura.visible = false; aura.name = 'vhazrael-aura-furia';
    src.parent.add(aura); aura.position.copy(src.position); aura.quaternion.copy(src.quaternion); aura.scale.copy(src.scale);
    made.push(aura); mats.push(m);
  }
  let k = 0;
  return {
    get count() { return made.length; },
    /** on: fúria ativa; pulse: 0..1 extra no golpe/dash (a aura reage ao movimento) */
    update(dt, on, pulse = 0) {
      uTime.value += dt; k += ((on ? 1 : 0) - k) * Math.min(1, dt * 3); uK.value = k * (.85 + .35 * pulse + .08 * Math.sin(uTime.value * 7));
      for (const a of made) a.visible = k > .02 && !!a.parent;
    },
    dispose() { for (const a of made) a.parent?.remove(a); for (const m of mats) m.dispose(); made.length = 0; }
  };
}
