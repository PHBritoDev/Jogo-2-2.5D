/**
 * Mod 475/544 — a cena da tela inicial: o herói de costas, espada na mão, e a Ganância no ar na frente dele, em guarda.
 * Tudo que tem volume vem de modelos que o jogo já tem (nada de malha feita em código); o fundo é a mesma pintura do menu das
 * galáxias, então passar daqui para lá parece andar para a frente, não trocar de tela.
 *
 * Ninguém golpeia: os dois respiram e ela plana. A espada é a que está equipada, as asas do herói aparecem depois de
 * conquistadas e, no fim da história, o lado vermelho amanhece.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './imagens-leves3d.js'; // Mod 477: imagens no tamanho do aparelho, sem cópia na memória
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { montaGuarda, asasDaGanancia } from './guarda-chefes3d.js';
import { dressEyes } from './loading-kit3d.js';
import { buildCosmicScythe, buildBloodScythe } from './greed-weapons3d.js';

/** Mod 539: a cena também roda fora da página (tela-inicial-fora.js), onde não há `document` nem `Image`. */
const FORA = typeof document === 'undefined';
export const ESPADAS = Object.freeze({ prota: './EspadaProta.glb', aurora: './EspadaCaveira.glb', vigilia: './EspadaGotica.glb', quantum: './EspadaDragao.glb', sakura: './EspadaSakura.glb', celeste: './EspadaSol.glb' });
/** Mod 569: ela é uma gigante que sai da névoa atrás do pátio, com as pernas dentro da nuvem. Pequena e solta no ar, parecia um boneco pendurado. */
const ALTO_ESPADA = 1.26;
export const GANANCIA = Object.freeze({ glb: './assets/entrada/ganancia.glb', deitado: [2.55, -2.5, -8.2], empe: [0, -1.45, -9.2], h: 7.4 });
/** O que a cena mostra para este save. */
export function retrato(p = {}) {
  const etapa = Number(p.questStep) || 0, tem = new Set(p.owned || []);
  return { espada: ESPADAS[p.equippedSword] ? p.equippedSword : 'prota', asas: tem.has('asas'), amanhece: etapa >= 35 };
}
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const FUNDO_V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/* a pintura ganha profundidade: o que está perto (degraus, arcos dos lados) anda mais que o fundo; névoa, velas e brasas vivem */
const FUNDO_F = `varying vec2 vUv;uniform sampler2D mapa;uniform vec2 olho;uniform float lado,t,raio,alvorada,entra;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nn(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
float vela(vec2 u,vec2 c,float s){vec2 d=(u-c)*vec2(1.78,1.);return exp(-dot(d,d)*s)*(.72+.28*sin(t*9.+c.x*90.)*sin(t*5.3+c.x*31.));}
void main(){vec2 u=vUv;float perto=max(smoothstep(.34,0.,u.y),smoothstep(.24,.5,abs(u.x-.5))*.75);
u+=olho*mix(.003,.014,perto);u.x+=lado*mix(.02,.05,perto);vec3 c=texture2D(mapa,u).rgb;
float ceu=smoothstep(.34,.62,u.y)*(1.-smoothstep(.3,.46,abs(u.x-.5))*.8);
float nuv=nn(u*vec2(3.2,5.)+vec2(t*.012,-t*.004));c*=mix(1.,.78+.5*nuv,ceu);
c+=raio*ceu*(.35+.65*nuv)*vec3(.62,.66,.86);
float mist=nn(u*vec2(4.,9.)+vec2(-t*.03,t*.006))*smoothstep(.12,.3,u.y)*smoothstep(.56,.3,u.y);c=mix(c,vec3(.36,.34,.39),mist*.34);
float verm=smoothstep(.62,.95,u.x)*smoothstep(.5,.8,u.y);c+=verm*vec3(.32,.03,.01)*(.5+.5*sin(t*.7))*.34*(1.-alvorada);
c=mix(c,c*vec3(1.16,1.05,.86)+vec3(.05,.03,0.),alvorada*smoothstep(.2,.9,u.y));
c+=vec3(1.,.5,.16)*(vela(u,vec2(.065,.19),260.)+vela(u,vec2(.957,.115),300.))*.3;
c*=mix(.7,1.,smoothstep(.75,.2,length((u-.5)*vec2(.9,1.))));gl_FragColor=vec4(c*entra,1.);
#include <colorspace_fragment>
}`;
const NEVOA_F = `varying vec2 u;uniform float t,k,n;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=u*vec2(4.5,2.6)+vec2(t*.05*(n>1.5?-1.:1.)+n*7.,-t*.015);float r=s(p)*.55+s(p*2.2+4.)*.3+s(p*4.6+9.)*.15;
float a=smoothstep(.86,.22,u.y+(r-.5)*.95)*smoothstep(0.,.22,u.y)*smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);
vec3 c=mix(vec3(.075,.075,.10),vec3(.30,.28,.32),r*r*1.5)+vec3(.12,.02,0.)*smoothstep(.3,.9,u.x)*r;gl_FragColor=vec4(c,a*(.45+.5*r)*k);
#include <colorspace_fragment>
}`;
function pontoDeLuz(dentro = 'rgba(255,255,255,1)', meio = 'rgba(255,255,255,.35)') { const c = FORA ? new OffscreenCanvas(64, 64) : document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, dentro); r.addColorStop(.35, meio); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

export function criaCena({ tela, save = {}, leve = false, calmo = false, versao = '', base = '', medida = null, aoFalhar = () => {} } = {}) {
  const R = retrato(save), q = u => (base ? new URL(u, base).href : u) + (versao ? (u.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(versao) : '');
  const gl = new THREE.WebGLRenderer({ canvas: tela, antialias: !leve, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.localClippingEnabled = true;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 120), L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const lixo = [];
  const uF = { mapa: { value: null }, olho: { value: new THREE.Vector2() }, lado: { value: 0 }, t: { value: 0 }, raio: { value: 0 }, alvorada: { value: R.amanhece ? 1 : 0 }, entra: { value: 0 } };
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: FUNDO_V, fragmentShader: FUNDO_F, uniforms: uF, depthWrite: false, toneMapped: false })); fundo.position.set(0, 0, -60); fundo.renderOrder = -10; cam.add(fundo); cena.add(cam);
  cena.add(new THREE.HemisphereLight('#9fb0d8', '#241417', .9)); const anjo = new THREE.DirectionalLight('#dfe7ff', 2.9), ira = new THREE.DirectionalLight(R.amanhece ? '#ffd49a' : '#ff7a55', 1.7), frente = new THREE.DirectionalLight('#ffd9ae', .5); anjo.position.set(-6, 6, -5); ira.position.set(6, 4, -5); frente.position.set(1, 3, 6); cena.add(anjo, ira, frente);
  const heroi = new THREE.Group(); cena.add(heroi); let mix = null, asas = null, costas = null, vivo = true, t = 0, ant = 0, raio = 0, brilho = 0, ganancia = null, proxRaio = 3.5, recuo = 0, alvoRecuo = 0, quadro = 0, pronto = false, entrada = 0; const bota = [], pe = new THREE.Vector3(), olho = new THREE.Vector2(), mira = new THREE.Vector2(), guardas = []; let escondida = false;
  const sombra = new THREE.Sprite(new THREE.SpriteMaterial({ map: pontoDeLuz('rgba(0,0,0,.95)', 'rgba(0,0,0,.6)'), transparent: true, depthWrite: false, color: '#000' })); sombra.scale.set(2.1, .34, 1); sombra.position.set(.1, .02, 0); sombra.renderOrder = -1; cena.add(sombra);
  // Mod 569: sombra de contato em cada bota (sem ela o herói parecia boiar) e a névoa que engole as pernas da Ganância
  const pes = [0, 1].map(() => { const s = new THREE.Sprite(sombra.material.clone()); s.scale.set(.62, .15, 1); s.renderOrder = -1; cena.add(s); return s; });
  const uN = { t: uF.t, k: { value: 0 } }, nevoa = [[-1.1, 11, 4.6, 1], [.9, 9, 3.4, 2]].map(([z, w, h, n]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NEVOA_F, uniforms: { ...uN, n: { value: n } }, transparent: true, depthWrite: false, toneMapped: false })); m.userData.z = z; m.renderOrder = 5; m.visible = false; cena.add(m); return m; });
  // brasas do lado vermelho e poeira de luz do lado do anjo
  const N = leve ? 70 : 150, P = new Float32Array(N * 3), C = new Float32Array(N * 3), S = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), .3 + Math.random()]), gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(P, 3)); gp.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const po = new THREE.Points(gp, new THREE.PointsMaterial({ size: .075, map: pontoDeLuz(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); po.frustumCulled = false; cena.add(po); const empurra = { x: 0, y: 0, f: 0 };
  function anda(dt) { for (let i = 0; i < N; i++) { const s = S[i], v = s[3], y = (s[1] + t * .028 * v) % 1, x = (s[0] - .5) * 11 + Math.sin(t * .5 * v + i) * .35, z = -6 + s[2] * 7.5, d = Math.hypot(x - empurra.x, y * 5.5 - empurra.y), e = empurra.f * Math.exp(-d * d * .6);
      P[i * 3] = x + (x - empurra.x) * e; P[i * 3 + 1] = y * 5.5 + (y * 5.5 - empurra.y) * e; P[i * 3 + 2] = z; const k = suave((x + 3) / 6), b = Math.sin(y * Math.PI) * (.55 + .45 * Math.sin(t * 2.2 * v + i * 7)); C[i * 3] = b * (.62 + .38 * k); C[i * 3 + 1] = b * (.7 - .36 * k); C[i * 3 + 2] = b * (.95 - .83 * k); }
    gp.attributes.position.needsUpdate = gp.attributes.color.needsUpdate = true; empurra.f *= Math.exp(-dt * 2.4); }
  const mede = (o, alto) => { o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true), k = alto / Math.max(.001, b.max.y - b.min.y); o.scale.multiplyScalar(k); o.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o, true); o.position.y -= c.min.y; o.position.x -= (c.min.x + c.max.x) / 2; o.position.z -= (c.min.z + c.max.z) / 2; return o; };
  const carrega = u => L.loadAsync(q(u)).then(g => { if (!vivo) throw Error('fechada'); return g; });
  async function poeHeroi() {
    const g = await carrega('./Prota_otimizado_2K.glb'), m = g.scene; m.traverse(o => { if (o.isMesh) o.frustumCulled = false; if (o.isBone && /^UpperChest$/.test(o.name)) costas = o; if (o.isBone && /^(Left|Right)Foot$/.test(o.name)) bota.push(o); });
    const [e] = await Promise.all([poeEspada().catch(falta)]); mede(m, 1.78); const casca = new THREE.Group(); casca.add(m); casca.rotation.y = Math.PI; heroi.add(casca); mix = respira(corpo(g, m, 1.78), 'heroi', [e || null]); return casca;
  }
  async function poeEspada() { const g = await carrega(ESPADAS[R.espada]), e = g.scene, c = new THREE.Group(); e.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); e.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(e, true), z = b.getSize(new THREE.Vector3()); if (z.x > z.y && z.x > z.z) e.rotation.z = Math.PI / 2; else if (z.z > z.y) e.rotation.x = Math.PI / 2; mede(e, ALTO_ESPADA);
    // ponta para baixo e guarda (parte mais larga) para cima; o cabo é o meio do que sobra acima da guarda
    const v = new THREE.Vector3(), faixa = new Float32Array(48); e.updateMatrixWorld(true); e.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = Math.max(0, Math.min(47, Math.floor(v.y / ALTO_ESPADA * 48))); faixa[k] = Math.max(faixa[k], Math.hypot(v.x, v.z)); } });
    let g0 = 0; faixa.forEach((x, k) => { if (x > faixa[g0]) g0 = k; }); const vira = g0 < 24, guarda = (vira ? 47 - g0 : g0) / 48 * ALTO_ESPADA, w = new THREE.Group(), punho = new THREE.Group(); w.add(e); if (vira) { w.rotation.z = Math.PI; w.position.y = ALTO_ESPADA; } const eixo = new THREE.Group(); eixo.add(w); eixo.position.y = -(guarda + (ALTO_ESPADA - guarda) * .46); punho.add(eixo); cena.add(punho); return punho; }
  async function poeAsas() { if (!R.asas || !costas) return; const { createAsasJuizo, TINTAS } = await import('./asas-juizo3d.js'), g = await carrega('./AsasHeroi.glb'), grupo = new THREE.Group(); cena.add(grupo); asas = createAsasJuizo(THREE, grupo, TINTAS.voo); asas.poe(g.scene); grupo.position.set(heroi.position.x - .02, 1.1, .04); grupo.rotation.y = heroi.rotation.y + Math.PI; grupo.updateMatrixWorld(true); costas.attach(grupo); const e = costas.getWorldScale(new THREE.Vector3()); grupo.scale.setScalar(1.36 / e.x); grupo.visible = true; }
  const corpo = (g, model, H) => { const bones = {}; model.traverse(o => { if (o.isBone && !bones[o.name]) bones[o.name] = o; if (o.isMesh) o.frustumCulled = false; }); return { model, bones, H, clips: Object.fromEntries(g.animations.map(c => [c.name, c])) }; };
  /** Uma pose só, arma no punho e o peito respirando (guarda-chefes3d.js). */
  function respira(a, quem, armas) { const g = montaGuarda(THREE, a, quem, armas), mx = new THREE.AnimationMixer(a.model); mx.clipAction(g.clipe).play(); mx.update(quem === 'heroi' ? 0 : 1.4); g.prende(); guardas.push(g); return mx; }
  /** Mod 569: abaixo do pátio o corpo dela se desfaz na névoa (nada de pé pendurado na frente da escada). */
  const some = x => { x.transparent = true; x.depthWrite = true; x.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <project_vertex>', '#include <project_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <opaque_fragment>', 'diffuseColor.a*=smoothstep(-1.05,.75,vMundo.y+sin(vMundo.x*3.)*.16+sin(vMundo.x*7.3+1.)*.08);if(diffuseColor.a<.01)discard;\n#include <opaque_fragment>'); }; x.customProgramCacheKey = () => 'ganancia-some'; };
  async function poeGanancia() {
    const g = await carrega(GANANCIA.glb), m = g.scene, G = GANANCIA; m.traverse(o => { if (o.isMesh) for (const x of [].concat(o.material)) { x.envMapIntensity = 1; x.metalness = Math.min(x.metalness ?? 0, .55); some(x); } });
    const casca = new THREE.Group(); mede(m, G.h); casca.add(m); casca.position.fromArray(G.deitado); cena.add(casca); const a = { ...corpo(g, m, G.h), def: { id: 'ganancia', file: 'ganancia2-silhueta.glb', x: 0 }, eyes: [] }, bate = asasDaGanancia(THREE, a.bones, m);
    const foices = [buildCosmicScythe(THREE), buildBloodScythe(THREE)]
      .map((w, i) => { const r = new THREE.Group(), b = new THREE.Box3().setFromObject(w); if (w.userData.fx) w.userData.fx.visible = false; w.scale.setScalar(G.h * .8 / (b.max.y - b.min.y)); if (i) w.scale.x *= -1; // espelhada: a caveira olha para nós e a lâmina fica para dentro
        w.traverse(o => { const x = o.material; if (x?.fragmentShader && !x.userData.manso) { x.userData.manso = 1; x.fragmentShader = x.fragmentShader.replace(/gl_FragColor=vec4\((.+?),1\.\);\}\s*$/, (_, c) => `gl_FragColor=vec4((${c})*${c === 'c' ? '.3' : '.55'},1.);}`); x.needsUpdate = true; } else if (x?.isMeshBasicMaterial) x.color.multiplyScalar(.6); }); // no jogo elas brilham; aqui pertencem à noite
        w.traverse(o => { o.frustumCulled = false; }); r.add(w); cena.add(r); return r; });
    dressEyes(THREE, a, x => x, fundo.geometry); const mx = respira(a, 'ganancia2', foices), luz = new THREE.PointLight('#ff6a3c', 26, 9, 1.7), lua = new THREE.PointLight('#a9b6ff', 14, 9, 1.7), rosto = new THREE.PointLight('#ffe2c4', 15, 8, 1.6);
    luz.position.set(1.9, 2.6, -1.4); lua.position.set(-2.1, 2.2, -1.2); rosto.position.set(.3, 1.7, 2.6); casca.add(luz, lua, rosto); ganancia = { casca, mx, bate, olhos: a.eyes, luz, visto: 0 };
  }
  const mede2 = () => { const w = medida?.w || tela.clientWidth || innerWidth, h = medida?.h || tela.clientHeight || innerHeight; gl.setPixelRatio(Math.min(medida?.dpr || globalThis.devicePixelRatio || 1, leve ? 1.25 : 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; cam.updateProjectionMatrix(); const alt = 2 * 60 * Math.tan(cam.fov * Math.PI / 360), larg = alt * cam.aspect, ar = 1672 / 941, k = 1.09; if (larg / alt > ar) fundo.scale.set(larg * k, larg / ar * k, 1); else fundo.scale.set(alt * ar * k, alt * k, 1); };
  function desenha(agora) {
    if (!vivo) return; quadro = requestAnimationFrame(desenha); if (FORA ? escondida : document.hidden) { ant = agora; return; } const dt = Math.min(.05, (agora - ant) / 1000 || .016); ant = agora; t += dt; uF.t.value = calmo ? 0 : t; entrada = Math.min(1, entrada + dt / 1.6); uF.entra.value = suave(entrada);
    olho.lerp(mira, 1 - Math.exp(-dt * 3.2)); uF.olho.value.copy(olho); recuo += (alvoRecuo - recuo) * (1 - Math.exp(-dt * 2.6));
    const ret = cam.aspect < 1, resp = calmo ? 0 : Math.sin(t * .42) * .03; cam.position.set(olho.x * .34 + (ret ? 0 : recuo * .55), 1.46 + olho.y * .12 + resp, (ret ? 6.3 : 5.5) - recuo * 1.15); cam.lookAt((ret ? .1 : recuo * .95) + olho.x * .05, ret ? 2.95 : 1.72, -8); uF.lado.value = ret ? 0 : recuo * .8;
    if (!calmo) { proxRaio -= dt; if (proxRaio <= 0) { raio = .5 + Math.random() * .3; proxRaio = 7 + Math.random() * 9; } } raio *= Math.exp(-dt * 3.4); uF.raio.value = raio;
    heroi.position.x = ret ? 0 : -.42; heroi.rotation.y = ret ? .1 : -.3; sombra.position.x = heroi.position.x + .1; bota.forEach((o, i) => { o.getWorldPosition(pe); pes[i].position.set(pe.x, .03, pe.z + .05); });
    const v = calmo ? 0 : dt; mix?.update(v); brilho *= Math.exp(-dt * 1.5);
    if (ganancia) { const G = ganancia, p = ret ? GANANCIA.empe : GANANCIA.deitado, tt = calmo ? 0 : t; G.visto = Math.min(1, G.visto + dt / 1.4); const k = suave(G.visto); G.casca.position.set(p[0] - (ret ? 0 : recuo * .55) + Math.sin(tt * .37) * .07, p[1] - (ret ? recuo * .75 : 0) + Math.sin(tt * .9) * .09 + (1 - k) * .5, p[2] - (1 - k) * 2.4); G.casca.rotation.set(0, -p[0] * .2, Math.sin(tt * .37 + 1.2) * .018);
      for (const n of nevoa) { n.visible = true; n.position.set(G.casca.position.x * (1 + n.userData.z * .03), (n.geometry.parameters.height / 2 - 1.35), p[2] + n.userData.z + 1.5); } uN.k.value = k; G.mx.update(v); G.bate(tt * 2.6, .26); G.luz.intensity = (26 + raio * 30 + brilho * 50) * k; for (const o of G.olhos) { o.material.uniforms.uT.value = t; o.material.uniforms.uPulse.value = brilho * 2; } }
    cena.updateMatrixWorld(true); for (const g of guardas) g.prende();
    asas?.posa({ abre: .3, bate: calmo ? 0 : .05, t, dt, luz: .12, brilho: raio * .5 }); anda(calmo ? 0 : dt); gl.render(cena, cam);
  }
  const falta = e => { if (vivo) console.warn('[tela inicial] peça que faltou:', e && e.message); };
  const promessa = (async () => { const pintura = './assets/ui/menu/cinematic/environment.webp', tx = (FORA ? fetch(new URL(pintura, base)).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', colorSpaceConversion: 'none' })).then(b => { const x = new THREE.Texture(b); x.flipY = false; x.needsUpdate = true; return x; }) : new THREE.TextureLoader().loadAsync(pintura)).then(x => { x.colorSpace = THREE.SRGBColorSpace; x.minFilter = THREE.LinearFilter; uF.mapa.value = x; });
    await Promise.all([tx, poeHeroi()]); if (!vivo) return false; mede2(); try { await gl.compileAsync?.(cena, cam); } catch (_) {} pronto = true; quadro = requestAnimationFrame(desenha);
    poeAsas().catch(falta); await poeGanancia().catch(falta); return true; })().catch(e => { if (vivo) aoFalhar(e); return false; });
  addEventListener('resize', mede2); const raioDe = new THREE.Raycaster();
  return {
    retrato: R, promessa, get pronto() { return pronto; }, get ganancia() { return !!ganancia; }, cena, cam, gl,
    olha(x, y) { mira.set(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); },
    /** Só fora da página: a janela mudou de tamanho; a aba foi para o fundo. */
    tamanho(m) { medida = m; mede2(); }, esconde(s) { escondida = !!s; },
    /** 0 = plano aberto; 1 = perto do herói, que abre lugar para o painel. */
    aproxima(k) { alvoRecuo = k; },
    /** Toque no céu: as brasas fogem do dedo e os olhos da Ganância acendem se foi nela. Devolve o nome. */
    toca(x, y) { raioDe.setFromCamera(new THREE.Vector2(x, y), cam); const d = raioDe.ray.direction, o = raioDe.ray.origin, k = (-2 - o.z) / d.z; empurra.x = o.x + d.x * k; empurra.y = o.y + d.y * k; empurra.f = 1.1; if (!calmo) raio = Math.max(raio, .22);
      if (!ganancia) return null; const v = ganancia.casca.position.clone(); v.y += GANANCIA.h * .55; v.project(cam); if (Math.hypot((v.x - x) * cam.aspect, v.y - y) > .42) return null; brilho = 1; return 'GANÂNCIA'; },
    fecha() { vivo = false; cancelAnimationFrame(quadro); removeEventListener('resize', mede2); cena.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose?.(); } }); uF.mapa.value?.dispose(); gl.dispose(); gl.forceContextLoss(); }
  };
}
