/**
 * Mod 475 — a cena da tela inicial: o herói na escadaria, a espada fincada ao lado e os quatro Bispos no céu à espera dele.
 * Tudo que tem volume vem de modelos que o jogo já tem (nada de malha feita em código); o fundo é a mesma pintura do menu das
 * galáxias, então passar daqui para lá parece andar para a frente, não trocar de tela.
 *
 * Muda com quem joga: Bispo vencido some do céu, a espada é a que está equipada, as asas aparecem depois de conquistadas e,
 * com a Ganância derrotada, o lado vermelho amanhece.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './imagens-leves3d.js'; // Mod 477: imagens no tamanho do aparelho, sem cópia na memória
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Mod 539: a cena também roda fora da página (tela-inicial-fora.js), onde não há `document` nem `Image`. */
const FORA = typeof document === 'undefined';
export const ESPADAS = Object.freeze({ prota: './EspadaProta.glb', aurora: './EspadaCaveira.glb', vigilia: './EspadaGotica.glb', quantum: './EspadaDragao.glb', celeste: './EspadaSol.glb' });
/** Mod 539: os quatro ficam parados no ar, na pose em que o corpo está inteiro (`pose` = ponto do passo). Antes davam passos no vazio: a túnica do ZAR’KHAEL
 * rasgava até aparecer a perna e a asa do VÉRAXION dobrava por cima da cabeça. Quem mexe agora é o vento, na barra da roupa e na ponta das asas. */
export const BISPOS = Object.freeze([
  { nome: 'VHAZRAEL', glb: './assets/loading/bispo1-silhueta.glb', x: -7.9, y: 5.5, z: -31, h: 9.2, cor: '#a7a0c4', pose: 0 },
  { nome: 'VORGAZHEK', glb: './assets/loading/bispo2-silhueta.glb', x: -3.6, y: 6.0, z: -39, h: 8.8, cor: '#cfa492', pose: .25 },
  { nome: 'ZAR’KHAEL', glb: './assets/loading/bispo3-silhueta.glb', x: 3.6, y: 6.0, z: -39, h: 8.8, cor: '#a9bccb', pose: .25 },
  { nome: 'VÉRAXION', glb: './assets/loading/bispo4-silhueta.glb', x: 7.9, y: 5.5, z: -31, h: 9.2, cor: '#cdb98f', pose: .5 }
]);
/** O que a cena mostra para este save. */
export function retrato(p = {}) {
  const b = Math.max(0, Math.min(4, Number(p.bishopsDefeated) || 0)), etapa = Number(p.questStep) || 0, tem = new Set(p.owned || []);
  return { vencidos: b, conhecidos: Math.min(4, b + ([7, 13, 19, 23][b] <= etapa ? 1 : 0)), espada: ESPADAS[p.equippedSword] ? p.equippedSword : 'prota', asas: tem.has('asas'), amanhece: etapa >= 30 };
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
const vulto = cor => { const m = new THREE.MeshStandardMaterial({ color: '#0b0910', roughness: .9, metalness: .1, side: THREE.DoubleSide, transparent: true }), u = { uCor: { value: new THREE.Color(cor) }, uBorda: { value: .6 }, uBase: { value: new THREE.Vector2(0, 1) }, uNevoa: { value: new THREE.Color('#3b3843') }, uT: { value: 0 }, uEixo: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vMundo;uniform float uT,uEixo;uniform vec2 uBase;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vMundo=(modelMatrix*vec4(transformed,1.)).xyz;float dx=vMundo.x-uEixo,barra=1.-smoothstep(uBase.x,uBase.y,vMundo.y),ponta=smoothstep(1.3,3.6,abs(dx));barra*=barra;
    vMundo.x+=(sin(uT*1.1+vMundo.y*.9)+.5*sin(uT*2.3+vMundo.y*1.7+dx))*.2*barra;vMundo.z+=sin(uT*1.4+dx*1.3)*.3*barra;vMundo.y+=sin(uT*.8+uEixo)*.24*ponta;
    mvPosition=viewMatrix*vec4(vMundo,1.);gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = 'varying vec3 vMundo;uniform vec3 uCor,uNevoa;uniform float uBorda;uniform vec2 uBase;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float bd=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.4),alt=smoothstep(uBase.x,uBase.y,vMundo.y);
    outgoingLight=mix(uNevoa,vec3(dot(outgoingLight,vec3(.33)))*.5,.22+.42*alt)+uCor*bd*uBorda*(.1+.7*alt);diffuseColor.a*=smoothstep(0.,.55,alt);
    #include <opaque_fragment>`); };
  m.userData.u = u; return m; };
function pontoDeLuz(dentro = 'rgba(255,255,255,1)', meio = 'rgba(255,255,255,.35)') { const c = FORA ? new OffscreenCanvas(64, 64) : document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, dentro); r.addColorStop(.35, meio); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

export function criaCena({ tela, save = {}, leve = false, calmo = false, versao = '', base = '', medida = null, aoFalhar = () => {} } = {}) {
  const R = retrato(save), q = u => (base ? new URL(u, base).href : u) + (versao ? (u.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(versao) : '');
  const gl = new THREE.WebGLRenderer({ canvas: tela, antialias: !leve, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.localClippingEnabled = true;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 120), L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const lixo = [];
  const uF = { mapa: { value: null }, olho: { value: new THREE.Vector2() }, lado: { value: 0 }, t: { value: 0 }, raio: { value: 0 }, alvorada: { value: R.amanhece ? 1 : 0 }, entra: { value: 0 } };
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: FUNDO_V, fragmentShader: FUNDO_F, uniforms: uF, depthWrite: false, toneMapped: false })); fundo.position.set(0, 0, -60); fundo.renderOrder = -10; cam.add(fundo); cena.add(cam);
  cena.add(new THREE.HemisphereLight('#9fb0d8', '#241417', .9)); const anjo = new THREE.DirectionalLight('#dfe7ff', 2.9), ira = new THREE.DirectionalLight(R.amanhece ? '#ffd49a' : '#ff7a55', 1.7), frente = new THREE.DirectionalLight('#ffd9ae', .5); anjo.position.set(-6, 6, -5); ira.position.set(6, 4, -5); frente.position.set(1, 3, 6); cena.add(anjo, ira, frente);
  const heroi = new THREE.Group(); cena.add(heroi); let mix = null, asas = null, costas = null, vivo = true, t = 0, ant = 0, raio = 0, proxRaio = 3.5, recuo = 0, alvoRecuo = 0, quadro = 0, pronto = false, entrada = 0; const olho = new THREE.Vector2(), mira = new THREE.Vector2(), bispos = []; let escondida = false;
  const sombra = new THREE.Sprite(new THREE.SpriteMaterial({ map: pontoDeLuz('rgba(0,0,0,.95)', 'rgba(0,0,0,.6)'), transparent: true, depthWrite: false, color: '#000' })); sombra.scale.set(2.1, .34, 1); sombra.position.set(.1, .02, 0); sombra.renderOrder = -1; cena.add(sombra);
  // brasas do lado vermelho e poeira de luz do lado do anjo
  const N = leve ? 70 : 150, P = new Float32Array(N * 3), C = new Float32Array(N * 3), S = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), .3 + Math.random()]), gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(P, 3)); gp.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const po = new THREE.Points(gp, new THREE.PointsMaterial({ size: .075, map: pontoDeLuz(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); po.frustumCulled = false; cena.add(po); const empurra = { x: 0, y: 0, f: 0 };
  function anda(dt) { for (let i = 0; i < N; i++) { const s = S[i], v = s[3], y = (s[1] + t * .028 * v) % 1, x = (s[0] - .5) * 11 + Math.sin(t * .5 * v + i) * .35, z = -6 + s[2] * 7.5, d = Math.hypot(x - empurra.x, y * 5.5 - empurra.y), e = empurra.f * Math.exp(-d * d * .6);
      P[i * 3] = x + (x - empurra.x) * e; P[i * 3 + 1] = y * 5.5 + (y * 5.5 - empurra.y) * e; P[i * 3 + 2] = z; const k = suave((x + 3) / 6), b = Math.sin(y * Math.PI) * (.55 + .45 * Math.sin(t * 2.2 * v + i * 7)); C[i * 3] = b * (.62 + .38 * k); C[i * 3 + 1] = b * (.7 - .36 * k); C[i * 3 + 2] = b * (.95 - .83 * k); }
    gp.attributes.position.needsUpdate = gp.attributes.color.needsUpdate = true; empurra.f *= Math.exp(-dt * 2.4); }
  const mede = (o, alto) => { o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true), k = alto / Math.max(.001, b.max.y - b.min.y); o.scale.multiplyScalar(k); o.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o, true); o.position.y -= c.min.y; o.position.x -= (c.min.x + c.max.x) / 2; o.position.z -= (c.min.z + c.max.z) / 2; return o; };
  const carrega = u => L.loadAsync(q(u)).then(g => { if (!vivo) throw Error('fechada'); return g; });
  async function poeHeroi() {
    const g = await carrega('./Prota_otimizado_2K.glb'), m = g.scene; m.traverse(o => { if (o.isMesh) o.frustumCulled = false; if (o.isBone && /^UpperChest$/.test(o.name)) costas = o; });
    mix = new THREE.AnimationMixer(m); const c = g.animations.find(a => a.name === 'Combat_Stance'); if (c) { mix.clipAction(c).play(); mix.update(.3); } mede(m, 1.78); m.rotation.y = 0; const casca = new THREE.Group(); casca.add(m); casca.rotation.y = Math.PI + .32; heroi.add(casca); return casca;
  }
  async function poeEspada() { const g = await carrega(ESPADAS[R.espada]), e = g.scene, c = new THREE.Group(); e.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); e.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(e, true), z = b.getSize(new THREE.Vector3()); if (z.x > z.y && z.x > z.z) e.rotation.z = Math.PI / 2; else if (z.z > z.y) e.rotation.x = Math.PI / 2; mede(e, 1.42);
    // fincada: a guarda (parte mais larga) fica em cima
    const larg = [0, 0]; const v = new THREE.Vector3(); e.updateMatrixWorld(true); e.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = v.y > .71 ? 1 : 0; larg[k] = Math.max(larg[k], Math.abs(v.x) + Math.abs(v.z)); } }); if (larg[0] > larg[1]) { const w = new THREE.Group(); w.add(e); w.rotation.z = Math.PI; w.position.y = 1.42; c.add(w); } else c.add(e);
    const corte = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.05); e.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { m.clippingPlanes = [corte]; m.envMapIntensity = 1; } });
    const pz = R.asas ? .55 : -.5, px = R.asas ? 1.12 : 1.02; c.position.set(px, -.2, pz); c.rotation.set(.04, .55, -.07); heroi.add(c); const s = sombra.clone(); s.scale.set(.5, .1, 1); s.position.set(px, .045, pz); cena.add(s); }
  async function poeAsas() { if (!R.asas || !costas) return; const { createAsasJuizo, TINTAS } = await import('./asas-juizo3d.js'), g = await carrega('./AsasHeroi.glb'), grupo = new THREE.Group(); cena.add(grupo); asas = createAsasJuizo(THREE, grupo, TINTAS.voo); asas.poe(g.scene); grupo.position.set(-.02, 1.1, .04); grupo.rotation.y = Math.PI + .32; grupo.updateMatrixWorld(true); costas.attach(grupo); const e = costas.getWorldScale(new THREE.Vector3()); grupo.scale.setScalar(1.36 / e.x); grupo.visible = true; }
  async function poeBispo(B, i) { const g = await carrega(B.glb), m = g.scene, mat = vulto(B.cor); m.traverse(o => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } }); const mx = new THREE.AnimationMixer(m), c = g.animations.find(a => a.name === 'Walking') || g.animations[0]; if (c) { mx.clipAction(c).play(); mx.update(c.duration * B.pose); }
    mede(m, B.h); const casca = new THREE.Group(); casca.add(m); casca.position.set(B.x, B.y - B.h / 2, B.z); casca.rotation.y = Math.atan2(-B.x, 30) * .9; mat.userData.u.uBase.value.set(B.y - B.h * .52, B.y + B.h * .2); mat.opacity = 0; mat.userData.u.uEixo.value = B.x; cena.add(casca);
    bispos.push({ i, B, casca, mat, brilho: 0, visto: 0, nasce: .5 + i * .35 }); }
  const mede2 = () => { const w = medida?.w || tela.clientWidth || innerWidth, h = medida?.h || tela.clientHeight || innerHeight; gl.setPixelRatio(Math.min(medida?.dpr || globalThis.devicePixelRatio || 1, leve ? 1.25 : 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; cam.updateProjectionMatrix(); const alt = 2 * 60 * Math.tan(cam.fov * Math.PI / 360), larg = alt * cam.aspect, ar = 1672 / 941, k = 1.09; if (larg / alt > ar) fundo.scale.set(larg * k, larg / ar * k, 1); else fundo.scale.set(alt * ar * k, alt * k, 1); };
  function desenha(agora) {
    if (!vivo) return; quadro = requestAnimationFrame(desenha); if (FORA ? escondida : document.hidden) { ant = agora; return; } const dt = Math.min(.05, (agora - ant) / 1000 || .016); ant = agora; t += dt; uF.t.value = calmo ? 0 : t; entrada = Math.min(1, entrada + dt / 1.6); uF.entra.value = suave(entrada);
    olho.lerp(mira, 1 - Math.exp(-dt * 3.2)); uF.olho.value.copy(olho); recuo += (alvoRecuo - recuo) * (1 - Math.exp(-dt * 2.6));
    const ret = cam.aspect < 1, resp = calmo ? 0 : Math.sin(t * .42) * .03; cam.position.set(olho.x * .34 + (ret ? 0 : recuo * .55), 1.46 + olho.y * .12 + resp, (ret ? 6.3 : 5.5) - recuo * 1.15); cam.lookAt((ret ? .1 : recuo * .95) + olho.x * .05, ret ? 2.95 : 1.72, -8); uF.lado.value = ret ? 0 : recuo * .8;
    if (!calmo) { proxRaio -= dt; if (proxRaio <= 0) { raio = .5 + Math.random() * .3; proxRaio = 7 + Math.random() * 9; } } raio *= Math.exp(-dt * 3.4); uF.raio.value = raio;
    mix?.update(dt);
    for (const b of bispos) { b.mat.userData.u.uT.value = calmo ? 0 : t; b.visto = Math.min(1, b.visto + dt / 1.8 * (t > b.nasce ? 1 : 0)); b.brilho *= Math.exp(-dt * 1.5); b.mat.opacity = b.visto * .96; b.mat.userData.u.uBorda.value = .34 + .1 * Math.sin(t * .8 + b.i * 1.7) + raio * 1.3 + b.brilho * 2.6; if (!calmo) b.casca.position.y = b.B.y - b.B.h / 2 + Math.sin(t * .5 + b.i * 1.9) * .09; }
    asas?.posa({ abre: .3, bate: calmo ? 0 : .05, t, dt, luz: .12, brilho: raio * .5 }); anda(calmo ? 0 : dt); gl.render(cena, cam);
  }
  const falta = e => { if (vivo) console.warn('[tela inicial] peça que faltou:', e && e.message); };
  const promessa = (async () => { const pintura = './assets/ui/menu/cinematic/environment.webp', tx = (FORA ? fetch(new URL(pintura, base)).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', colorSpaceConversion: 'none' })).then(b => { const x = new THREE.Texture(b); x.flipY = false; x.needsUpdate = true; return x; }) : new THREE.TextureLoader().loadAsync(pintura)).then(x => { x.colorSpace = THREE.SRGBColorSpace; x.minFilter = THREE.LinearFilter; uF.mapa.value = x; });
    await Promise.all([tx, poeHeroi()]); if (!vivo) return false; mede2(); try { await gl.compileAsync?.(cena, cam); } catch (_) {} pronto = true; quadro = requestAnimationFrame(desenha);
    poeEspada().catch(falta); poeAsas().catch(falta); for (let i = R.vencidos; i < 4; i++) await poeBispo(BISPOS[i], i).catch(falta); return true; })().catch(e => { if (vivo) aoFalhar(e); return false; });
  addEventListener('resize', mede2); const raioDe = new THREE.Raycaster();
  return {
    retrato: R, promessa, get pronto() { return pronto; }, get bispos() { return bispos.length; }, cena, cam, gl,
    olha(x, y) { mira.set(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); },
    /** Só fora da página: a janela mudou de tamanho; a aba foi para o fundo. */
    tamanho(m) { medida = m; mede2(); }, esconde(s) { escondida = !!s; },
    /** 0 = plano aberto; 1 = perto do herói, que abre lugar para o painel. */
    aproxima(k) { alvoRecuo = k; },
    /** Toque no céu: as brasas fogem do dedo e o Bispo tocado acende. Devolve o nome dele, ou '???' se ainda não foi encontrado. */
    toca(x, y) { raioDe.setFromCamera(new THREE.Vector2(x, y), cam); const d = raioDe.ray.direction, o = raioDe.ray.origin, k = (-2 - o.z) / d.z; empurra.x = o.x + d.x * k; empurra.y = o.y + d.y * k; empurra.f = 1.1; if (!calmo) raio = Math.max(raio, .22);
      let b = null, m = .16; for (const c of bispos) { const v = new THREE.Vector3(c.B.x, c.B.y, c.B.z).project(cam), e = Math.hypot((v.x - x) * cam.aspect, v.y - y); if (e < m * 1.6 && (!b || e < b.e)) b = { c, e }; } if (!b) return null; b.c.brilho = 1; return b.c.i < R.conhecidos ? b.c.B.nome : '???'; },
    fecha() { vivo = false; cancelAnimationFrame(quadro); removeEventListener('resize', mede2); cena.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose?.(); } }); uF.mapa.value?.dispose(); gl.dispose(); gl.forceContextLoss(); }
  };
}
