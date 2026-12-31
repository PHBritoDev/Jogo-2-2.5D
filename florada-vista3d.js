/**
 * Mod 549 (E1) — a Florada no tablado do dojo: a espada deitada num suporte de madeira laqueada, com pétalas que nascem da lâmina.
 * Durante o duelo o suporte fica vazio (ela está na mão da Mestra) e as pétalas caem pela sala inteira.
 */
const PET_V = `attribute vec4 aS;uniform float t,sala,tela;uniform vec3 area;varying float vA,vL;varying vec2 vR;
void main(){float v=.05+aS.w*.05,k=fract(aS.z+t*v*(1.+sala*.5));vec3 p=vec3((aS.x-.5)*area.x,area.y*(1.-k),(aS.y-.5)*area.z);
 p.x+=sin(t*(.7+aS.w)+aS.z*40.)*.28;p.z+=cos(t*(.5+aS.w*.8)+aS.x*30.)*.24;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
 gl_PointSize=min(40.,tela*(.075+.055*aS.w)/max(.3,-m.z));float g=t*(1.2+aS.w*2.)+aS.x*20.;vR=vec2(cos(g),sin(g));vL=.35+.65*abs(sin(t*(1.6+aS.w*2.)+aS.y*18.));vA=smoothstep(0.,.1,k)*smoothstep(1.,.86,k)*smoothstep(.5,1.6,-m.z);}`;
/* pétala de cerejeira: gota larga com o corte na ponta, dobrada conforme gira */
const PET_F = `precision highp float;varying float vA,vL;varying vec2 vR;void main(){vec2 q=gl_PointCoord*2.-1.;q=vec2(q.x*vR.x-q.y*vR.y,q.x*vR.y+q.y*vR.x);q.x/=max(.3,vL);
 float y=q.y*.5+.5,w=.62*sqrt(max(0.,y))*sqrt(max(0.,1.08-y))*1.25,corte=smoothstep(.0,.10,abs(q.x)*.9+(.93-y));float a=smoothstep(.06,-.04,abs(q.x)-w)*corte*step(y,1.);if(a<.03)discard;
 vec3 c=mix(vec3(.93,.38,.62),vec3(1.,.86,.93),smoothstep(.1,.8,y))*(.72+.4*vL);c+=.08*exp(-abs(q.x)*22.);gl_FragColor=vec4(c,a*vA*.92);}`;
export function createFlorada(T, scene, { loader, pos, chao }) {
  const raiz = new T.Group(); raiz.name = 'Florada'; raiz.position.set(pos.x, pos.y, pos.z); scene.add(raiz);
  /* suporte: dois pés recortados (perfil curvo com dois ganchos) e uma travessa */
  const s = new T.Shape(); s.moveTo(-.17, 0); s.quadraticCurveTo(-.15, .07, -.07, .08); s.quadraticCurveTo(-.05, .30, -.06, .50); s.quadraticCurveTo(-.07, .585, -.125, .60); s.lineTo(-.115, .645); s.quadraticCurveTo(-.03, .64, -.012, .565); s.quadraticCurveTo(.0, .535, .02, .565); s.quadraticCurveTo(.035, .66, .085, .70); s.lineTo(.115, .67); s.quadraticCurveTo(.06, .58, .055, .46); s.quadraticCurveTo(.05, .25, .07, .08); s.quadraticCurveTo(.15, .07, .17, 0); s.closePath();
  const pe = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 3, curveSegments: 10 }); pe.translate(0, 0, -.025); pe.rotateY(Math.PI / 2);
  const b = new T.Shape(); b.moveTo(-.52, .1); b.quadraticCurveTo(0, .16, .52, .1); b.lineTo(.52, .17); b.quadraticCurveTo(0, .23, -.52, .17); b.closePath();
  const barra = new T.ExtrudeGeometry(b, { depth: .035, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 14 }); barra.translate(0, 0, -.017);
  const laca = new T.MeshStandardMaterial({ color: 0x2a0d10, roughness: .28, metalness: .15, emissive: 0x1a0508, emissiveIntensity: .6 }), suporte = new T.Group();
  for (const x of [-.48, .48]) { const m = new T.Mesh(pe, laca); m.position.x = x; m.castShadow = true; suporte.add(m); } { const m = new T.Mesh(barra, laca); m.castShadow = true; suporte.add(m); } suporte.scale.setScalar(1.35); raiz.add(suporte);
  let arma = null, levada = false, sala = false;
  loader.load('./EspadaSakura.glb', g => { arma = new T.Group(); const m = g.scene; m.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material.emissiveMap) o.material.emissiveIntensity = 1.7; } }); m.position.y = -.95; arma.add(m); arma.scale.setScalar(1.12); arma.rotation.set(0, Math.PI, Math.PI / 2 - .02); arma.position.set(0, .885, 0); arma.visible = !levada; raiz.add(arma); }, undefined, () => {});
  const N = 260, S = new Float32Array(N * 4).map(() => Math.random()), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aS', new T.BufferAttribute(S, 4));
  const U = { t: { value: 0 }, sala: { value: 0 }, tela: { value: 900 }, area: { value: new T.Vector3(2.2, 1.7, 1.2) } }, pet = new T.Points(g, new T.ShaderMaterial({ uniforms: U, vertexShader: PET_V, fragmentShader: PET_F, transparent: true, depthWrite: false, toneMapped: false })); pet.frustumCulled = false; pet.renderOrder = 7; raiz.add(pet); g.setDrawRange(0, 26);
  return {
    raiz, get levada() { return levada; },
    some(v) { levada = !!v; if (arma) arma.visible = !levada; },
    duelo(on) { sala = !!on; },
    update(dt, { perto = true, altura = 900, baixo = false } = {}) {
      raiz.visible = perto; if (!perto) return; U.t.value += dt; U.tela.value = altura; U.sala.value = sala ? 1 : 0; const n = sala ? (baixo ? 110 : N) : levada ? 0 : 26; g.setDrawRange(0, n); pet.visible = n > 0;
      if (sala) { U.area.value.set(20, 5, 19); pet.position.set(-pos.x + chao.x, chao.y - pos.y, -pos.z + chao.z); } else { U.area.value.set(2.2, 1.5, 1.1); pet.position.set(0, 0, -.25); }
    },
    dispose() { scene.remove(raiz); g.dispose(); pet.material.dispose(); pe.dispose(); barra.dispose(); laca.dispose(); }
  };
}
