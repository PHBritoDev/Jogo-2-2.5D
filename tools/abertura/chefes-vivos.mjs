/**
 * Mod 484 — a tela de entrada: os quatro Bispos no campo e a Ganância no ar, todos vivos, numa volta que não tem emenda.
 *
 * Mod 544: cada um fica parado na guarda, com a arma presa no punho fechado, e só respira. Nenhum golpe no ar. Tudo que é
 * corpo, câmera e relâmpago é função pura do segundo da volta (dá um número inteiro de ciclos em VOLTA segundos), então o
 * último quadro encosta no primeiro. Brasa, névoa e nuvem não têm volta: exporta.mjs dissolve o fim no começo.
 */
import { montaGuarda } from '../../guarda-chefes3d.js';
export const VOLTA = 32;
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const volta = (t, n, fase = 0) => Math.sin(TAU * (t * n / VOLTA + fase));

/** Monta a cena sobre o campo da abertura. `api` vem de loading-battle3d.js. */
export async function criaChefesVivos(api) {
  const { T, B, byId, wings, stage, cam, state, espadas, hash } = api;
  const G1 = byId.ganancia, G2 = B.g2;
  const LUGAR = { bispo1: [-3.25, .3, .12], bispo2: [-1.2, .1, .05], bispo3: [1.25, .1, -.05], bispo4: [3.3, .3, -.12] };
  // fôlegos por volta e em que ponto cada um está: ninguém respira junto com o vizinho
  const CICLOS = { bispo1: 7, bispo2: 6, bispo3: 7, bispo4: 8 }, FASE = { bispo1: .1, bispo2: .35, bispo3: .6, bispo4: .85 }, guardas = {};
  const RAIOS = [[8, .7], [16, 1], [28, .8]];
  // brasas acesas subindo do campo: cada uma dá um número inteiro de subidas por volta, então também emendam
  const NB = 150, bp = new Float32Array(NB * 3), bs = new Float32Array(NB * 3); for (let i = 0; i < NB; i++) { bp.set([hash(i) * 20 - 10, 0, 4.4 - hash(i + 200) * 17], i * 3); bs.set([hash(i + 400), 3 + Math.floor(hash(i + 600) * 4), .5 + hash(i + 800)], i * 3); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('aS', new T.BufferAttribute(bs, 3));
  const brasas = new T.Points(bg, new T.ShaderMaterial({ uniforms: { uV: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    vertexShader: 'attribute vec3 aS; uniform float uV; varying float vA; varying float vQ; void main(){ float k=fract(aS.x+uV*aS.y); vec3 p=position; p.y=k*(3.4+aS.z*2.6); float w=6.28318*uV*aS.y; p.x+=sin(w+aS.x*40.)*.35+k*1.1; p.z+=cos(w*2.+aS.x*20.)*.2; vA=smoothstep(0.,.08,k)*pow(1.-k,1.3)*(.7+.3*sin(6.28318*uV*floor(60.+aS.x*50.)+aS.x*9.)); vQ=k; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(aS.z*66./-m.z,2.,26.); }',
    fragmentShader: 'varying float vA; varying float vQ; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; vec3 c=mix(vec3(1.,.72,.32),vec3(1.,.2,.04),vQ); gl_FragColor=vec4(c*(pow(1.-r,2.)*2.4+smoothstep(.35,0.,r)),vA); }' }));
  brasas.frustumCulled = false; api.field.add(brasas);
  // luz só para a Ganância, que fica longe da luz do chão
  const foco = new T.PointLight(0xffc49a, 46, 7.5, 1.6); foco.position.set(1.6, 4.9, .2); api.field.add(foco);
  const atos = {}, porNome = a => ({ ...a, clips: Object.fromEntries(a.gltf.animations.map(c => [c.name, c])) });
  function poe() {
    G1.holder.visible = false; for (const e of espadas) e.m.visible = true;
    for (const id in LUGAR) { const [x, z, yaw] = LUGAR[id], a = stage(id, x, z, yaw, null), w = a.weapons.map(k => k.root);
      const g = guardas[id] = montaGuarda(T, porNome(a), id, id === 'bispo4' ? espadas.map(e => e.m) : [w[0], w[0]]), ac = atos[id] = a.mixer.clipAction(g.clipe); ac.reset().play(); a.weapons = []; /* daqui em diante quem segura a arma é a guarda */ }
    G2.holder.visible = true; G2.holder.position.set(0, 2.88, -2.9); G2.holder.scale.setScalar(1.12); G2.holder.rotation.set(0, 0, 0); G2.model.rotation.set(0, 0, 0); G2.mixer.stopAllAction(); const foices = G1.weapons.map(w => w.root); for (const w of foices) w.visible = true; G1.weapons = [];
    guardas.g = montaGuarda(T, porNome(G2), 'ganancia2', foices); atos.g = G2.mixer.clipAction(guardas.g.clipe); atos.g.reset().play();
  }
  const respira = (ac, u, ciclos, fase, mixer) => { ac.paused = true; ac.time = ((u * ciclos / VOLTA + fase) % 1) * ac.getClip().duration; mixer.update(0); };
  /** Um quadro da volta: `t` em segundos (pode começar antes do zero, para o preparo). */
  function quadro(t, dt) {
    const u = ((t % VOLTA) + VOLTA) % VOLTA;
    for (const id in LUGAR) { respira(atos[id], u, CICLOS[id], FASE[id], byId[id].mixer); byId[id].holder.updateMatrixWorld(true); guardas[id].prende(); }
    const flut = volta(u, 8); G2.holder.position.y = 2.88 + flut * .16 + volta(u, 3) * .06; G2.holder.position.x = volta(u, 2) * .12; G2.model.rotation.z = volta(u, 2, .25) * .025;
    G2.flapPh = TAU * u * 32 / VOLTA; wings(G2, 0, 'calmo'); G2.blob.position.y = -G2.holder.position.y + .012; respira(atos.g, u, 6, .2, G2.mixer); wings(G2, 0, 'calmo'); G2.holder.updateMatrixWorld(true); guardas.g.prende(); for (const e of G2.eyes) e.material.uniforms.uT.value = state.real;
    // relâmpago atrás das nuvens, na batida da música; brasas subindo do chão
    let raio = 0; for (const [em, k] of RAIOS) { const x = u - em; if (x >= 0 && x < 1.4) raio = Math.max(raio, k * (Math.exp(-x * 5) * .7 + (x > .16 ? Math.exp(-(x - .16) * 3.2) : 0))); } state.flash = raio; api.contra.intensity = 2.6 + raio * 5;
    brasas.material.uniforms.uV.value = u / VOLTA;
    cam.pos.set(volta(u, 1) * .55, .72 + volta(u, 1, .25) * .08, 7.2 - volta(u, 1, .3) * .3); cam.look.set(volta(u, 1) * .12, 2.36, -1); cam.fov = 45;
  }
  return { poe, quadro, atos };
}
