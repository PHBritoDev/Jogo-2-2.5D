/**
 * Mod 488 — as cinco habilidades de espada refeitas em escala de "ultimate".
 *
 * Pedido do criador: "refaça todas as skills de espadas… efeitos de VFX grandes e exagerados". Cada uma tem uma ideia só dela,
 * e a peça principal é sempre a ESPADA DE VERDADE do jogo em tamanho gigante, nunca um sólido desenhado em código:
 *  prota    → os dezesseis cortes ficam parados no céu; quando o herói para, todos abrem e a espada do Chamado cai do alto.
 *  aurora   → cada dívida cobrada faz uma espada de caveira em brasa sair do chão em volta do alvo; a quarta explode todas.
 *  vigilia  → lua de sangue, redemoinho e bando; no fim cinco garras rasgam a tela e duas espadas góticas se cruzam.
 *  quantum  → o mundo perde a cor; quatro rasgos se abrem no ar e deles saem lâminas; os dois dragões fecham o golpe.
 *  celeste  → doze espadas do sol formam uma coroa; o sol pequeno cresce no alto, cai no centro e a coroa responde.
 *  sakura   → cinco espadas da Mestra caem em volta do alvo e formam uma flor de lâminas; no golpe final a flor de energia se abre.
 *
 * Ordem de leitura de todo golpe: preparação (o cenário escurece) → golpe (clarão curto) → força (coluna, onda, pedras) → sumiço.
 * Tudo sai de reservas fixas do poder-abissal3d.js; nenhuma luz nova. No gráfico baixo há menos peças, a ideia continua igual.
 */
import { CORES } from './energia3d.js';
import { createPoderAbissal } from './poder-abissal3d.js';
import { ruidoFogo, RAMPA, FOGOS } from './chamas3d.js';

const F_SAKURA = 1.72, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const solta = k => 1 - (1 - k) ** 3, cai = k => k * k * k, vai = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t));
/** Quanto cada cena dura na tela (s). O golpe do herói termina antes; o resto é a energia se desfazendo. */
export const CENAS = Object.freeze({ prota: 3.1, aurora: 4.6, vigilia: 2.9, quantum: 3.1, celeste: 3.3, sakura: 3.4 });
/** Quanto a câmera recua e sobe em cada cena (m) e quanto abre (graus): o herói continua sempre no quadro. */
export const OLHAR = Object.freeze({ prota: [5.5, 2.3, 7], aurora: [4.6, 1.9, 6], vigilia: [4.4, 1.7, 6], quantum: [4.6, 1.5, 6], celeste: [5.6, 2.2, 7], sakura: [5.2, 2.4, 7] });
/** Instante do golpe final de cada uma, o mesmo da simulação (sword-rites3d.js). Na caveira ele depende da distância. */
export const FINAL = Object.freeze({ prota: 1.60, vigilia: 1.32, quantum: 1.80, celeste: 1.22, sakura: 1.72 });
/** Onde as quatro espadas da dívida nascem em volta do alvo. */
export const canto = (n, yaw, r = 2.7) => { const a = yaw + Math.PI / 4 + n * Math.PI / 2; return { x: Math.sin(a) * r, z: Math.cos(a) * r }; };

/* ---------- espadas gigantes: o modelo real, em lote ---------- */
const GI_V = `attribute vec4 aG;varying vec2 vU;varying vec3 vN,vE;varying float vY;varying vec4 vG;
void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vE=cameraPosition-w.xyz;vU=uv;vY=position.y;vG=aG;gl_Position=projectionMatrix*viewMatrix*w;}`;
const GI_F = `uniform sampler2D uMap,uN;uniform float uT;uniform vec3 uCor;uniform vec3 c0,c1,c2,c3;varying vec2 vU;varying vec3 vN,vE;varying float vY;varying vec4 vG;${RAMPA}
void main(){float d=length(vE);if(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>smoothstep(1.6,3.2,d))discard;vec2 q=vec2(vU.x*1.7+vG.z,vY*2.6-uT*.55);float n=texture2D(uN,q*.6).r,m=texture2D(uN,q*1.4+n*.15).g;
 float some=n*.6+m*.4-(vG.x*1.5-.25);if(some>0.)discard;float bord=smoothstep(-.16,0.,some)*step(vG.x,.99);
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 t=texture2D(uMap,vU).rgb*uCor;float fr=pow(1.-abs(dot(N,normalize(vE))),2.4),l=.35+.65*max(0.,dot(N,normalize(vec3(.35,.85,.4))));
 float veia=pow(1.-abs(2.*n-1.),7.)*(.4+m),fio=smoothstep(.2,1.,vY);vec3 c=t*l*(.55+.5*vG.y)+rampa(clamp(.3+fr*.5+veia*.5,0.,1.),c0,c1,c2,c3)*(fr*1.25+veia*.95*fio+.12)*vG.y+mix(c2,c1,.45+.4*fio)*.34*vG.y+mix(c1,c0,.5)*bord*1.8;
 gl_FragColor=vec4(c,1.);}`;
function criaGigantes(T, root, max) {
  const tipos = new Map(), M = new T.Matrix4(), Y = new T.Vector3(), Q = new T.Quaternion(), G = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), O = new T.Vector3(), S = new T.Vector3(), uT = { value: 0 }, olho = new T.Vector3(), X = new T.Vector3(), Z = new T.Vector3(), branco = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); branco.needsUpdate = true;
  /** Copia a malha da arma deitada no próprio eixo: cabo em 0, ponta em 1. */
  function prepara(id, objeto, { cor = 'astro', invertida = false } = {}) {
    if (tipos.has(id) || !objeto) return false;
    objeto.updateMatrixWorld(true); const inv = new T.Matrix4().copy(objeto.matrixWorld).invert(), partes = [], caixa = new T.Box3(), v = new T.Vector3(), nm = new T.Matrix3();
    objeto.traverse(o => {
      if (!o.isMesh || o.name === 'Aura467' || o.material?.transparent || !o.geometry?.attributes.normal) return;
      const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), a = o.geometry.attributes, n = a.position.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), uv = new Float32Array(n * 2); nm.getNormalMatrix(m); const s = invertida ? -1 : 1;
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m); v.x *= s; v.y *= s; v.toArray(p, i * 3); caixa.expandByPoint(v); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); v.x *= s; v.y *= s; v.toArray(q, i * 3); if (a.uv) { uv[i * 2] = a.uv.getX(i); uv[i * 2 + 1] = a.uv.getY(i); } }
      partes.push({ p, q, uv, ix: o.geometry.index, mapa: (Array.isArray(o.material) ? o.material[0] : o.material)?.map || null, tinta: (Array.isArray(o.material) ? o.material[0] : o.material)?.color?.clone() || new T.Color(1, 1, 1) });
    });
    if (!partes.length) return false;
    const alt = caixa.max.y - caixa.min.y || 1, cx = (caixa.max.x + caixa.min.x) / 2, cz = (caixa.max.z + caixa.min.z) / 2, aG = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage), c = FOGOS[cor];
    const malhas = partes.map(k => {
      for (let i = 0; i < k.p.length; i += 3) { k.p[i] = (k.p[i] - cx) / alt; k.p[i + 1] = (k.p[i + 1] - caixa.min.y) / alt; k.p[i + 2] = (k.p[i + 2] - cz) / alt; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(k.p, 3)); g.setAttribute('normal', new T.BufferAttribute(k.q, 3)); g.setAttribute('uv', new T.BufferAttribute(k.uv, 2)); if (k.ix) g.setIndex(k.ix.clone()); g.setAttribute('aG', aG);
      const mapa = k.mapa || branco, mat = new T.ShaderMaterial({ vertexShader: GI_V, fragmentShader: GI_F, side: T.DoubleSide, transparent: true, depthWrite: true, /* na fila dos transparentes o véu de anoitecer passa antes: a espada não escurece com o cenário */ toneMapped: false, fog: false, uniforms: { uMap: { value: mapa }, uCor: { value: k.tinta }, uN: { value: ruidoFogo(T) }, uT, c0: { value: new T.Vector3(...c[0]) }, c1: { value: new T.Vector3(...c[1]) }, c2: { value: new T.Vector3(...c[2]) }, c3: { value: new T.Vector3(...c[3]) } } });
      const I = new T.InstancedMesh(g, mat, max); I.name = 'EspadaGigante_' + id; I.frustumCulled = false; I.count = 0; I.visible = false; I.renderOrder = 4; root.add(I); return I;
    });
    tipos.set(id, { malhas, aG, n: 0 }); return true;
  }
  return {
    prepara, tem: id => tipos.has(id), malhas: () => [...tipos.values()].flatMap(k => k.malhas),
    comeca(t, camera) { uT.value = t; if (camera) camera.getWorldPosition(olho); for (const k of tipos.values()) k.n = 0; },
    /** ponta = onde está a ponta; (dx,dy,dz) = para onde a ponta aponta; forma 0→1 materializa. */
    poe(id, px, py, pz, dx, dy, dz, comp, forma = 1, brilho = 1, giro = null) {
      const k = tipos.get(id); if (!k || k.n >= max || forma < .02) return;
      Y.set(dx, dy, dz).normalize(); O.set(px, py, pz).addScaledVector(Y, -comp * .5); forma *= ss(3.2, 7, O.distanceTo(olho)); if (forma < .02) return; Q.setFromUnitVectors(UP, Y); O.set(px, py, pz).addScaledVector(Y, -comp); if (giro == null) { X.set(1, 0, 0).applyQuaternion(Q); Z.set(0, 0, 1).applyQuaternion(Q); S.copy(olho).sub(O); giro = Math.atan2(S.dot(X), S.dot(Z)); } /* sem giro pedido, a face larga olha para a câmera */ Q.multiply(G.setFromAxisAngle(UP, giro)); M.compose(O, Q, S.setScalar(comp));
      for (const m of k.malhas) m.setMatrixAt(k.n, M); k.aG.setXYZW(k.n, forma, brilho, (k.n * .37) % 1, 0); k.n++;
    },
    termina() { for (const k of tipos.values()) { for (const m of k.malhas) { m.count = k.n; m.visible = k.n > 0; if (k.n) m.instanceMatrix.needsUpdate = true; } if (k.n) k.aG.needsUpdate = true; } },
    clear() { for (const k of tipos.values()) for (const m of k.malhas) { m.count = 0; m.visible = false; } },
    dispose() { for (const k of tipos.values()) for (const m of k.malhas) { root.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); } branco.dispose(); },
  };
}

/* ---------- lua de sangue ---------- */
const LUA_F = `uniform sampler2D uN;uniform float uK,uT;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float R=.62,n=texture2D(uN,vU*.2+.3).r,m=texture2D(uN,vU*.42+.1).g;
 float disco=smoothstep(R,R-.018,r),esf=sqrt(max(0.,1.-r*r/(R*R))),cr=smoothstep(.42,.62,n)*.5+smoothstep(.5,.75,m)*.28,l=.35+.65*esf;vec3 c=mix(vec3(.95,.12,.09),vec3(.32,.01,.03),cr)*l*disco;c+=vec3(1.,.55,.42)*exp(-pow((r-R+.012)*60.,2.))*.9;
 float halo=(1.-disco)*exp(-(r-R)*8.)*smoothstep(1.,.8,r);float nu=smoothstep(.45,.8,texture2D(uN,vec2(vU.x*.5+uT*.03,vU.y*1.9)).r)*disco*.55;c=c*(1.-nu)+vec3(.85,.06,.08)*halo*.7;float a=(disco+halo*.35)*uK;gl_FragColor=vec4(c*uK,a);}`;
function criaLua(T, root) {
  const g = new T.PlaneGeometry(2, 2), u = { uN: { value: ruidoFogo(T) }, uK: { value: 0 }, uT: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vU;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: LUA_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const o = new T.Mesh(g, m); o.name = 'LuaDeSangue'; o.frustumCulled = false; o.visible = false; o.renderOrder = 3; root.add(o); const d = new T.Vector3();
  return { mesh: o, poe(camera, h, k, t) { o.visible = k > .01; if (!o.visible) return; camera.getWorldDirection(d); d.y = 0; d.normalize(); o.position.set(h.x + d.x * 30, h.y + 7.5 + 2.5 * k, h.z + d.z * 30); o.quaternion.copy(camera.quaternion); o.scale.setScalar(13); u.uK.value = k; u.uT.value = t; }, some() { o.visible = false; }, dispose() { root.remove(o); g.dispose(); m.dispose(); } };
}

/** Arco entre dois eixos: borda de fora no raio R, mais grosso no meio. */
const arco = (c, U, V, R, esp, a0, a1) => (w, o) => { const a = a0 + (a1 - a0) * w, k = Math.cos(a), s = Math.sin(a), r = R - esp * Math.pow(Math.sin(Math.PI * clamp(w, .001, .999)), .6); for (let i = 0; i < 3; i++) { const d = U[i] * k + V[i] * s, b = i === 0 ? c.x : i === 1 ? c.y : c.z; o[i] = b + d * r; o[i + 3] = b + d * R; } };
const aneis = (c, y, r0, r1, p0, p1) => (w, o) => { const a = (p0 + (p1 - p0) * w) * TAU, k = Math.cos(a), s = Math.sin(a); o[0] = c.x + k * r0; o[1] = y + .12; o[2] = c.z + s * r0; o[3] = c.x + k * r1; o[4] = y + .12 + (r1 - r0) * .16; o[5] = c.z + s * r1; };

/**
 * api: chao(x,z), heroi() → posição viva, quadro(ms) quadro de impacto, treme(k), som(nome,ganho), estampa(nome,p,opções),
 *      dragoes(p,opções), bando(p,n,raio) morcegos, estilhacos(p,n).
 */
export function createRitosEspadas(T, scene, api = {}) {
  const root = new T.Group(); root.name = 'RitosEspadas488'; scene.add(root);
  const chao = (x, z) => { const y = api.chao?.(x, z); return Number.isFinite(y) ? y : 0; }, diz = (n, ...a) => api[n]?.(...a);
  const P = createPoderAbissal(T, root, { feixes: 48, cortes: 18, segsCorte: 34, funis: 4, rasgos: 5, trincas: 8, claroes: 14, pontos: 900, lascas: 44, chamas: 900, faixas: 0, novas: 2, veu: true, brasa: 0x3a2410 });
  const gig = criaGigantes(T, root, 14), lua = criaLua(T, root), cam = { recua: 0, alto: 0, fov: 0 };
  let cena = null, baixo = false, relogio = 0;
  const qtd = n => baixo ? Math.ceil(n * .45) : n;

  /* ---- peças repetidas ---- */
  function impacto(p, g, { cor, nova, raio, treme = .16, quadro = 80, pedras = 26, chamas = 34 }) {
    P.nova.explode({ x: p.x, y: g + 1.6, z: p.z, gy: g, raio, paleta: nova || 'abismo', energia: 'rito', cor: CORES[cor] ? cor : 'gelo', dura: 1.55 }); P.quebra(p.x, g + .1, p.z, qtd(pedras), raio * .85, .34);
    P.faiscas(p.x, g + 1, p.z, qtd(130), raio * 1.5, cor, .15, 1); P.estouro(p.x, g + .4, p.z, qtd(chamas), raio * .95, { cor, de: .8, ate: 2.6, vida: .85, sobe: 2.4, chao: g });
    diz('quadro', quadro); diz('treme', treme); diz('som', 'boom', 1); diz('som', 'heavy', .8);
  }
  /** Onda de choque rente ao chão: três pedaços de anel, para o ruído não mostrar emenda. */
  function choque(p, g, k, raio, cor, esp = 2.6) { if (k <= 0 || k >= 1) return; const r1 = raio * solta(k), r0 = Math.max(.05, r1 - esp * (1 - k * .5)); for (let i = 0; i < 3; i++) P.cortes.poe(aneis(p, g, r0, r1, i / 3, (i + 1) / 3), { forca: (1 - k) * 1.1, cor, sem: .2, rasgo: k * .6, anel: i / 3 }); }
  function coluna(p, g, k, alto, larg, cor, sem = .3) { if (k <= 0 || k >= 1) return; const l = larg * (.35 + .65 * solta(Math.min(1, k * 5))) * (1 - .55 * k); P.feixe(p.x, g - .3, p.z, p.x, g + alto, p.z, l, l * 1.5, { forca: 1.25 * (1 - ss(.45, 1, k)), cor, sem, rasgo: k * .7, pa: .01, pb: .55, vel: 2.2, duro: .5 }); P.feixe(p.x, g - .3, p.z, p.x, g + alto * .8, p.z, l * .34, l * .3, { forca: 1.3 * (1 - ss(.3, .8, k)), cor, sem: sem + .4, pa: .01, pb: .5, vel: 3, duro: 1 }); }
  const junta = (p, g, cor, r) => { if (Math.random() < .75) for (let i = 0; i < (baixo ? 1 : 3); i++) { const a = Math.random() * TAU, d = r * (.6 + Math.random() * .6); P.fagulhas.puxa(p.x + Math.cos(a) * d, g + .2 + Math.random() * 3.4, p.z + Math.sin(a) * d, p.x, g + 1.2, p.z, .3 + Math.random() * .25, .13, cor); } };

  /* ---- as cinco cenas: cada uma é uma função do tempo ---- */
  const CENA = {
    prota(c, t) {
      const A = c.a, g = c.g, F = FINAL.prota, d = t - F; P.veu.poe(.62 * vai(t, .04, .32, F + .15, F + .9)); if (t < .32) junta(c.h, c.hg, 'ouro', 4.5);
      /* a passagem: um risco de luz atravessa a arena inteira */
      const k = (t - .32) / .8; if (k > 0 && k < 1) { const L = 5 + 13 * solta(Math.min(1, k * 4)), x = Math.sin(c.yaw), z = Math.cos(c.yaw), y = g + 1.15; P.feixe(c.h.x - x * 3, y, c.h.z - z * 3, c.h.x + x * L, y, c.h.z + z * L, .05, .62 * (1 - k), { forca: 1.2 * (1 - k), cor: 'ouro', sem: .1, vel: 4, duro: .9 }); P.feixe(c.h.x - x * 2, y, c.h.z - z * 2, c.h.x + x * L, y, c.h.z + z * L, .3, 1.5 * (1 - k * .6), { forca: .5 * (1 - k), cor: 'astro', sem: .6, rasgo: .35, vel: 3 }); }
      /* dezesseis cortes suspensos; no fim todos se abrem ao mesmo tempo */
      for (const l of c.linhas) { const e = t - l.t; if (e < 0 || d > .5) continue; const cr = solta(Math.min(1, e / .07)), novo = Math.exp(-e * 16), abre = d > 0 ? Math.exp(-d * 5) : 0, w = .045 + .16 * novo + .42 * abre * (d > 0 ? 1 : 0); P.feixe(A.x + l.ox - l.x * l.r * cr, g + l.oy - l.y * l.r * cr, A.z + l.oz - l.z * l.r * cr, A.x + l.ox + l.x * l.r * cr, g + l.oy + l.y * l.r * cr, A.z + l.oz + l.z * l.r * cr, w, w, { forca: d > 0 ? 1.3 * (1 - ss(.05, .5, d)) : .75 + novo, cor: l.n % 3 ? 'astro' : 'ouro', sem: l.n * .13, pa: .3, pb: .3, vel: 2, duro: 1 }); }
      P.clarao(A.x, g + 1.5, A.z, 1.2 + 2.4 * ss(.6, F, t), .55 * vai(t, .6, 1.5, F, F + .2), 'astro', .2);
      /* a espada do Chamado cai do céu */
      const q = clamp((t - 1.24) / (F - 1.24), 0, 1), y = d < 0 ? g + 4.6 + 12 * (1 - ss(.85, 1.3, t)) - 5.4 * cai(q) : g - .8; gig.poe('prota', A.x, y, A.z, .04, -1, .02, 9.5, d < 0 ? ss(.85, 1.2, t) : 1 - ss(.85, 1.45, d), 1.2 + 1.3 * Math.exp(-Math.abs(d) * 4));
      if (d < 0 && q > 0) P.feixe(A.x, y + 1, A.z, A.x, y + 30, A.z, .5, 1.7, { forca: q, cor: 'astro', sem: .8, pb: .6, vel: 5 }); if (q > 0 && d < 0) P.trinca(A.x, g, A.z, 6 * q, 6 * q, { forca: q * .8, cor: 'astro', sem: .3, abre: 1 });
      coluna(A, g, d / 1.1, 46, 3.1, 'astro'); choque(A, g, d / .7, 13, 'astro', 3.4); choque(A, g, (d - .12) / .75, 9, 'ouro', 2); if (d > 0) P.trinca(A.x, g, A.z, 9.5, 9.5, { forca: 1 - ss(.7, 1.5, d), calor: 1 - ss(.1, 1.3, d), cor: 'astro', sem: .3, abre: solta(Math.min(1, d / .16)) });
    },
    aurora(c, t) {
      P.veu.poe(.5 * vai(t, 0, .4, c.fim + .2, c.fim + 1)); if (t < 1.6) junta(api.heroi?.() || c.h, c.hg, 'fogo', 3.5);
      for (const w of c.ondas) {
        const e = t - w.t, v = w.w, morta = w.fim != null ? t - w.fim : 0, f = 1 - ss(0, .28, morta); if (!w.fim && v.done) w.fim = t; if (f > 0) {
          const s = Math.sin(v.yaw), k = Math.cos(v.yaw), cr = Math.cos(v.roll), sr = Math.sin(v.roll), U = [k * cr, sr, -s * cr], V = [s, 0, k], R = v.radius * 2.5, m = { x: v.p.x - s * R * .55, y: v.p.y + .35, z: v.p.z - k * R * .55 };
          P.cortes.poe(arco(m, U, V, R, R * .85, -.12, Math.PI + .12), { forca: 1.2 * f, cor: 'fogo', sem: v.n * .21, crescente: true }); P.cortes.poe(arco(m, U, V, R * 1.16, R * .3, .15, Math.PI - .15), { forca: .8 * f, cor: 'carmim', sem: v.n * .31 + .1, crescente: true });
          if (morta <= 0) for (let i = 0; i < (baixo ? 1 : 3); i++) { const o = (Math.random() - .5) * 2 * v.radius * 1.3; P.chamas.solta(v.p.x + k * o, chao(v.p.x, v.p.z) + .35, v.p.z - s * o, { vx: -s * 1.5, vz: -k * 1.5, vy: 1, vida: .55, de: .5, ate: 1.5, chao: chao(v.p.x, v.p.z), cor: 'fogo', sobe: 3.2, estica: 1.5 }); } }
        /* o chão fica rachado por onde a onda passou */
        const L = v.travel / 2, apaga = 1 - ss(1, 1.9, e); if (L > .3 && apaga > 0 && v.n % 2 === 1) { const s = Math.sin(v.yaw), k = Math.cos(v.yaw), mx = v.origin.x + s * L, mz = v.origin.z + k * L; P.trinca(mx, chao(mx, mz), mz, 1.7, L, { giro: v.yaw, forca: apaga, calor: 1 - ss(.4, 1.8, e), cor: 'fogo', sem: v.n * .2, comprida: true }); }
      }
      const boca = t - c.fim;
      for (const b of c.laminas) { const e = t - b.t; if (e < 0) continue; const s = solta(Math.min(1, e / .2)), fora = boca > 0 ? 1 - ss(.02, .4, boca) : 1, x = c.a.x + b.x, z = c.a.z + b.z, l = b.n === 3 ? 12 : 9.5, px = x - b.x * .5 * s, pz = z - b.z * .5 * s; gig.poe('aurora', px, c.g - 1 + (l * .92) * s, pz, -b.x * .22, 2.7, -b.z * .22, l, fora, 1.5 + 1.6 * Math.exp(-e * 5) + (boca > -.25 ? 1.2 : 0)); coluna({ x, z }, c.g, e / .75, 13, 1.35, 'fogo', b.n * .17); if (fora > 0) P.trinca(x, c.g, z, 2.6, 2.6, { forca: fora, cor: 'fogo', sem: b.n * .3, abre: s }); }
      if (boca > 0) { coluna(c.a, c.g, boca / 1.3, 34, 4.2, 'fogo'); choque(c.a, c.g, boca / .8, 14, 'fogo', 4); P.trinca(c.a.x, c.g, c.a.z, 10, 10, { forca: 1 - ss(.9, 1.7, boca), calor: 1 - ss(.2, 1.5, boca), cor: 'fogo', sem: .7, abre: solta(Math.min(1, boca / .2)) }); }
    },
    vigilia(c, t, camera) {
      const H = api.heroi?.() || c.h, g = c.hg, F = FINAL.vigilia, d = t - F, s = Math.sin(c.yaw), k = Math.cos(c.yaw); P.veu.poe(.78 * vai(t, .02, .3, F + .5, F + 1.3)); lua.poe(camera, { x: H.x, y: g, z: H.z }, vai(t, .05, .45, F + .7, F + 1.35), t);
      if (t < F) for (let i = 0; i < (baixo ? 1 : 2); i++) { const a = Math.random() * TAU; P.chamas.solta(H.x + Math.cos(a) * 4.6, g + .4, H.z + Math.sin(a) * 4.6, { vx: -Math.sin(a) * 7, vz: Math.cos(a) * 7, vy: 1.5, vida: .6, de: .5, ate: 1.5, cor: 'carmim', sobe: 3, estica: 1.6, chao: g }); }
      for (const b of c.batidas) { const e = (t - b.t) / .42; if (e < 0 || e >= 1) continue; const a = b.n * 2.4 + e * 2.6, i = (b.n % 2 ? .5 : -.42), U = [Math.cos(a), i * Math.cos(a), Math.sin(a)], V = [-Math.sin(a), -i * Math.sin(a), Math.cos(a)], p = { x: H.x, y: g + 1.5, z: H.z }; for (let j = 0; j < 2; j++) P.cortes.poe(arco(p, U, V, 5.2 + e * 1.8, 3.6 * (1 - e * .5), j * Math.PI, j * Math.PI + 2.5), { forca: 1.25 * (1 - e * e), cor: 'carmim', sem: b.n * .19 + j * .4, rasgo: e * .55 }); }
      if (d > 0) { const p = { x: H.x + s * 2.4, z: H.z + k * 2.4 };
        /* cinco garras, uma ao lado da outra, de cima para baixo */
        const y0 = camera ? Math.atan2(camera.position.x - p.x, camera.position.z - p.z) : c.yaw + Math.PI, rx = Math.cos(y0), rz = -Math.sin(y0), fx = Math.sin(y0), fz = Math.cos(y0);
        for (let i = 0; i < 5; i++) { const e = (d - i * .03) / .95; if (e < 0 || e >= 1) continue; const o = (i - 2) * 2.1, r = solta(Math.min(1, e * 8)), R = 13 - Math.abs(i - 2) * 1.3, ca = .62, sa = .78, m = { x: p.x + rx * ca * (o - R) + fx * .8, y: g + 2.9 - sa * (o - R), z: p.z + rz * ca * (o - R) + fz * .8 }; P.cortes.poe(arco(m, [rx * ca, -sa, rz * ca], [rx * sa, ca, rz * sa], R, 1.5 * (1 - e * .45), .52 - 1.04 * r, .52), { forca: 1.4 * (1 - ss(.4, 1, e)), cor: i === 2 ? 'fogo' : 'carmim', sem: i * .23, rasgo: ss(.35, 1, e) * .8, crescente: true }); }
        const e = solta(Math.min(1, d / .13)), f = 1 - ss(.7, 1.3, d); for (const l of [-1, 1]) { const q = 14 * (1 - e); gig.poe('vigilia', p.x + k * l * (-1.4 + q) + s * 1.2, g - .8 + q, p.z - s * l * (-1.4 + q) + k * 1.2, -k * l * .55, -1, s * l * .55, 9.5, f, 1.7 + 1.3 * Math.exp(-d * 4)); }
        coluna(p, g, d / 1, 30, 2.6, 'carmim'); choque(p, g, d / .75, 13, 'carmim', 3.2); P.trinca(p.x, g, p.z, 9, 9, { forca: 1 - ss(.7, 1.4, d), calor: 1 - ss(.1, 1.2, d), cor: 'carmim', sem: .5, abre: solta(Math.min(1, d / .16)) }); }
    },
    quantum(c, t, camera) {
      const A = c.a, g = c.g, F = FINAL.quantum, d = t - F; P.veu.poe(.86 * vai(t, .1, .5, F + .35, F + 1.05)); if (t < .5) junta(c.h, c.hg, 'prata', 4);
      /* o corte: uma linha que divide a tela e fica no ar */
      const e0 = t - .62; if (e0 > -.02 && d < .45) { const x = Math.cos(c.yaw), z = -Math.sin(c.yaw), L = 21 * solta(clamp(e0 / .08, 0, 1)), w = .05 + .34 * Math.exp(-Math.max(0, e0) * 11) + (d > 0 ? .7 * Math.exp(-d * 6) : 0), o = .55; P.feixe(A.x - x * L, g + 1.4 - L * o * .2, A.z - z * L, A.x + x * L, g + 1.4 + L * o * .2, A.z + z * L, w, w, { forca: d > 0 ? 1.3 * (1 - ss(.1, .45, d)) : .95, cor: 'prata', sem: .2, pa: .28, pb: .28, vel: 2, duro: 1 }); }
      /* quatro rasgos no ar; de cada um sai uma lâmina que atravessa o alvo */
      for (const r of c.rasgos) { const e = t - r.t; if (e < -.22) continue; const ab = vai(e, -.22, .02, d > 0 ? 9 : 9, 10) * (1 - ss(F - r.t + .05, F - r.t + .45, e)), nx = A.x - r.x, ny = g + 1.4 - r.y, nz = A.z - r.z, L = Math.hypot(nx, ny, nz) || 1; P.rasgo(r.x, r.y, r.z, nx / L, ny / L, nz / L, 3.6, ab, { cor: 'prata', sem: r.n * .24, forca: 1.1 });
        const q = solta(clamp(e / .1, 0, 1)), f = (e > 0 ? 1 : 0) * (1 - ss(F - r.t, F - r.t + .4, e)); if (f > 0) { const l = 9, s = L * .35 + (L * .65 + 1.6) * q; gig.poe('quantum', r.x + nx / L * s, r.y + ny / L * s, r.z + nz / L * s, nx, ny, nz, l, f, 1.6 + 1.8 * Math.exp(-e * 8)); const k = Math.exp(-e * 6); P.feixe(r.x, r.y, r.z, A.x + nx * 1.2, g + 1.4 + ny * 1.2, A.z + nz * 1.2, .3 * k, .9 * k, { forca: k * 1.2, cor: r.n % 2 ? 'carmim' : 'prata', sem: r.n * .3, vel: 4, duro: .9 }); } }
      if (d > 0) { const Rr = camera ? Math.atan2(camera.position.x - A.x, camera.position.z - A.z) : c.yaw, x = Math.cos(Rr), z = -Math.sin(Rr), w = 1.5 * Math.exp(-d * 3); for (const l of [-1, 1]) P.feixe(A.x - x * 15, g + 1.8 - 9 * l, A.z - z * 15, A.x + x * 15, g + 1.8 + 9 * l, A.z + z * 15, w, w, { forca: 1.35 * (1 - ss(.3, .95, d)), cor: l > 0 ? 'prata' : 'carmim', sem: .5 + l * .2, pa: .25, pb: .25, vel: 3, duro: .95 });
        coluna(A, g, d / 1.1, 40, 3, 'prata'); choque(A, g, d / .75, 14, 'prata', 3.6); choque(A, g, (d - .1) / .7, 9.5, 'carmim', 1.8); P.trinca(A.x, g, A.z, 9.5, 9.5, { forca: 1 - ss(.7, 1.4, d), calor: 1 - ss(.1, 1.2, d), cor: 'prata', sem: .1, abre: solta(Math.min(1, d / .16)) }); }
    },
    celeste(c, t) {
      const H = c.h, g = c.hg, F = FINAL.celeste, d = t - F, N = baixo ? 8 : 12, p = { x: H.x, z: H.z }; P.veu.poe(.55 * vai(t, .02, .35, F, F + .8)); if (t < 1) junta(H, g + 6, 'ouro', 6);
      /* o sol pequeno cresce no alto e cai */
      const q = clamp((t - 1.0) / (F - 1.0), 0, 1), y = g + 7.6 - 6.4 * cai(q), R = .8 + 2.9 * ss(.05, .95, t);
      if (d < 0) { P.nova.casulo.poe(H.x, y, H.z, g, R, 'solar'); P.nova.casulo.nivel(.35 + .65 * ss(.05, 1, t), t); P.clarao(H.x, y, H.z, R * 2.5, .8 * ss(.1, .9, t), 'ouro', .3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .7, l = R * (1.5 + .9 * (i % 2)) * ss(.2, .8, t); P.feixe(H.x + Math.cos(a) * R * .7, y, H.z + Math.sin(a) * R * .7, H.x + Math.cos(a) * (R + l), y + .3 * l * (i % 2), H.z + Math.sin(a) * (R + l), .34, .04, { forca: .8 * (1 - q), cor: 'ouro', sem: i * .12, pb: .5, vel: 2, duro: .6 }); } P.feixe(H.x, g, H.z, H.x, y, H.z, 1.6 + q, R * .8, { forca: .35 + .5 * q, cor: 'ouro', sem: .7, rasgo: .3, pa: .1, pb: .3, vel: -1.5 }); }
      else if (P.nova.casulo.ativo) P.nova.casulo.solta();
      /* coroa de espadas: nascem uma a uma, descem juntas e respondem ao sol */
      for (let i = 0; i < N; i++) { const a = i / N * TAU + .5 * Math.min(t, F), n = ss(.08 + i * .055, .28 + i * .055, t), des = cai(clamp((t - 1.04) / (F - 1.04), 0, 1)), x = H.x + Math.cos(a) * 7.4, z = H.z + Math.sin(a) * 7.4, gy = chao(x, z), al = (3.6 + .5 * Math.sin(t * 3 + i)) * (1 - des) - .9 * des, f = n * (1 - ss(1.05 + i * .02, 1.6 + i * .02, d)); gig.poe('celeste', x, gy + al, z, Math.cos(a) * -.12, -1, Math.sin(a) * -.12, 5.8, f, .62 + .7 * Math.exp(-Math.abs(d) * 4));
        if (n > 0 && n < 1) P.clarao(x, gy + al + 2.5, z, 1.6, 1 - n, 'ouro', i * .1); for (const b of c.batidas) if (b.n >= 3 && i % 2 === b.n % 2) coluna({ x, z }, gy, (t - b.t) / .8, 16, 1.25, 'ouro', i * .1); }
      if (d > 0) { coluna(p, g, d / 1.35, 55, 4.4, 'ouro'); choque(p, g, d / .8, 16, 'ouro', 4.4); choque(p, g, (d - .24) / .8, 12, 'fogo', 2.4); choque(p, g, (d - .48) / .8, 14, 'ouro', 2.2); P.trinca(p.x, g, p.z, 11, 11, { forca: 1 - ss(.9, 1.7, d), calor: 1 - ss(.2, 1.5, d), cor: 'ouro', sem: .4, abre: solta(Math.min(1, d / .16)) }); }
    },
  };

  /** Uma metade de pétala: da nervura do meio até a borda. ab 0 = botão fechado (em pé), 1 = aberta (deitada). */
  const petala = (c, a, L, larg, ab, lado) => (w, o) => {
    const s = clamp(w, .001, .999), sobe = 1.35 - 1.02 * ab, curva = sobe - .55 * ab * s, d = L * s, h = d * Math.cos(curva), y = d * Math.sin(curva), m = larg * Math.pow(Math.sin(Math.PI * Math.pow(s, .8)), .75) * lado, x = Math.cos(a), z = Math.sin(a);
    o[0] = c.x + x * h; o[1] = c.y + y; o[2] = c.z + z * h; o[3] = c.x + x * h - z * m; o[4] = c.y + y + Math.abs(m) * .22; o[5] = c.z + z * h + x * m;
  };
  CENA.sakura = (c, t) => {
    const A = c.a, g = c.g, F = FINAL.sakura, d = t - F, V = c.yaw + .3; P.veu.poe(.6 * vai(t, .02, .35, F + .2, F + 1)); if (t < .5) junta(c.h, c.hg, 'flor', 4.5);
    P.clarao(A.x, g + 1.2, A.z, 1 + 2.2 * ss(.4, F, t), .5 * vai(t, .4, 1.4, F, F + .2), 'flor', .2);
    /* cinco lâminas caem uma a uma, inclinadas para fora: de cima é uma flor */
    for (const b of c.laminas) { const e = t - b.t; if (e < -.2) continue; const q = cai(clamp(1 + e / .2, 0, 1)), x = Math.cos(V + b.n * TAU / 5), z = Math.sin(V + b.n * TAU / 5), r = 1.5, alto = 15 * (1 - q), ix = x * .62, iz = z * .62, f = ss(-.2, -.08, e) * (d > 0 ? 1 - ss(.03, .4, d) : 1);
      gig.poe('sakura', A.x + x * r + ix * alto, g - .55 + alto, A.z + z * r + iz * alto, -ix, -1, -iz, 7.6, f, 1.15 + 1.5 * Math.exp(-Math.max(0, e) * 6) + (d > -.2 ? .8 : 0)); if (e < 0) P.feixe(A.x + x * r + ix * alto, g + alto, A.z + z * r + iz * alto, A.x + x * r + ix * (alto + 14), g + alto + 14, A.z + z * r + iz * (alto + 14), .3, .9, { forca: q, cor: 'flor', sem: b.n * .2, pb: .6, vel: 5 });
      if (e >= 0 && d < .4) P.trinca(A.x + x * r, g, A.z + z * r, 2.4, 2.4, { forca: d > 0 ? 1 - ss(0, .4, d) : 1, cor: 'flor', sem: b.n * .3, abre: solta(Math.min(1, e / .15)) });
      const k = e / .5; if (k > 0 && k < 1) { const a = V + b.n * 2.4, L = 3 + 5 * solta(Math.min(1, k * 4)); P.feixe(A.x - Math.cos(a) * L, g + 1.4 - L * .3, A.z - Math.sin(a) * L, A.x + Math.cos(a) * L, g + 1.4 + L * .3, A.z + Math.sin(a) * L, .5 * (1 - k), .5 * (1 - k), { forca: 1.2 * (1 - k), cor: 'flor', sem: b.n * .17, pa: .28, pb: .28, vel: 3, duro: .9 }); } }
    /* a flor de energia: nasce fechada em volta das lâminas e se abre inteira no golpe final */
    const nasce = ss(F - .42, F - .04, t), ab = d < 0 ? 0 : solta(Math.min(1, d / .42)), f = nasce * (1 - ss(.75, 1.45, d)); if (f > .01) for (let i = 0; i < 5; i++) for (const l of [-1, 1]) { P.cortes.poe(petala({ x: A.x, y: g + .25, z: A.z }, V + (i + .5) * TAU / 5 + Math.max(0, d) * .22, 5.2 * nasce + 4.6 * ab, 1.5 * nasce + 1.9 * ab, ab, l), { forca: (d < 0 ? .75 : 1.15) * f, cor: 'flor', sem: i * .21 + l * .07, rasgo: ss(.45, 1.4, d) * .85, crescente: true }); }
    if (d > 0) { coluna(A, g, d / 1.2, 44, 2.6, 'flor'); choque(A, g, d / .8, 14, 'flor', 3.4); choque(A, g, (d - .14) / .8, 10, 'prata', 1.6); P.trinca(A.x, g, A.z, 9.5, 9.5, { forca: 1 - ss(.7, 1.5, d), calor: 1 - ss(.1, 1.3, d), cor: 'flor', sem: .4, abre: solta(Math.min(1, d / .16)) }); }
  };

  function quando(t, f) { cena.fila.push({ t, f }); cena.fila.sort((a, b) => a.t - b.t); }
  /** Começa a cena. heroi e alvo = {x,y,z}; alvo pode faltar. */
  function comeca(espada, { heroi, alvo = null, yaw = 0 } = {}) {
    if (!CENA[espada] || !heroi) return false; const s = Math.sin(yaw), k = Math.cos(yaw), a = alvo ? { x: alvo.x, y: alvo.y, z: alvo.z } : { x: heroi.x + s * 7, y: heroi.y, z: heroi.z + k * 7 };
    clear(false); cena = { espada, t: 0, dura: CENAS[espada], yaw, h: { x: heroi.x, y: heroi.y, z: heroi.z }, a, g: chao(a.x, a.z), hg: Number.isFinite(heroi.y) ? heroi.y : chao(heroi.x, heroi.z), linhas: [], ondas: [], laminas: [], batidas: [], rasgos: [], fila: [], fim: 99 };
    const c = cena; if (alvo?.pe != null) c.g = alvo.pe; diz('som', 'gravity', .7);
    if (espada === 'prota') { quando(.32, () => { diz('som', 'launch', .9); }); quando(.85, () => diz('som', 'gravity', .8)); quando(1.3, () => diz('som', 'launch', 1)); quando(FINAL.prota, () => impacto(c.a, c.g, { cor: 'astro', raio: 9, quadro: 90, treme: .2, chamas: 46 })); }
    if (espada === 'vigilia') quando(FINAL.vigilia, () => { const H = api.heroi?.() || c.h; impacto({ x: H.x + s * 2.4, z: H.z + k * 2.4 }, c.hg, { cor: 'carmim', raio: 8, treme: .18, chamas: 56 }); diz('estampa', 'asa', { x: H.x + s * 2, y: c.hg + 3.4, z: H.z + k * 2 }, { tam: 7.5, vida: .75 }); });
    if (espada === 'quantum') {
      quando(.62, () => { diz('quadro', 60); diz('som', 'blade', 1); diz('dragoes', { x: c.a.x, y: c.g, z: c.a.z }, { raio: 4.8, tam: 3.3, vida: 1.5 }); });
      [.95, 1.13, 1.31, 1.49].forEach((t, n) => { const l = yaw + Math.PI + [-.95, .95, -2.1, 2.1][n]; c.rasgos.push({ t, n, x: c.a.x + Math.sin(l) * 5.6, y: c.g + 3.4 + (n % 2) * 1.3, z: c.a.z + Math.cos(l) * 5.6 }); quando(t, () => { diz('som', 'blade', .7); diz('treme', .04); P.faiscas(c.a.x, c.g + 1.4, c.a.z, qtd(26), 8, 'prata', .13, .7); }); });
      quando(FINAL.quantum, () => { impacto(c.a, c.g, { cor: 'prata', raio: 9, quadro: 100, treme: .2, pedras: 34, chamas: 20 }); diz('estilhacos', { x: c.a.x, y: c.g + 1.8, z: c.a.z }, 90); for (const g of [.8, 2.3]) diz('estampa', 'vazio', { x: c.a.x, y: c.g + 1.8, z: c.a.z }, { tam: 7, vida: .6, giro: g }); });
    }
    if (espada === 'celeste') { quando(1.0, () => diz('som', 'launch', .9)); quando(FINAL.celeste, () => { impacto(c.h, c.hg, { cor: 'ouro', nova: 'solar', raio: 9.5, treme: .22, quadro: 70, chamas: 44 }); diz('estampa', 'sol', { x: c.h.x, y: c.hg + 2.5, z: c.h.z }, { tam: 7, vida: .9 }); }); }
    if (espada === 'sakura') {
      [.50, .70, .90, 1.10, 1.30].forEach((t, n) => { c.laminas.push({ n, t }); quando(t, () => { const a = yaw + .3 + n * TAU / 5, x = c.a.x + Math.cos(a) * 1.5, z = c.a.z + Math.sin(a) * 1.5; diz('som', 'blade', .8); diz('som', 'heavy', .5); diz('treme', .06); P.quebra(x, c.g, z, qtd(7), 4, .22); P.faiscas(x, c.g + .6, z, qtd(22), 7, 'flor', .12, .8); diz('petalas', { x: c.a.x, y: c.g + 1, z: c.a.z }, 22, 3.4, 5); }); });
      quando(F_SAKURA - .3, () => diz('som', 'launch', .9));
      quando(F_SAKURA, () => { impacto(c.a, c.g, { cor: 'flor', raio: 8.5, quadro: 90, treme: .2, chamas: 30, pedras: 26 }); diz('estampa', 'flor', { x: c.a.x, y: c.g + 2.6, z: c.a.z }, { tam: 6, vida: .8 }); diz('petalas', { x: c.a.x, y: c.g + 1.4, z: c.a.z }, 120, 5, 11); });
    }
    return true;
  }
  /** Corte n da Passagem do Julgamento (0 a 15): vira uma linha enorme parada no ar. */
  function corte(n) { const c = cena; if (c?.espada !== 'prota' || c.linhas.length >= 16) return; const a = n * 2.399 + .4, f = Math.sin(n * 4.7) * .55, x = Math.cos(c.yaw), z = -Math.sin(c.yaw), h = Math.cos(a), o = 1.9 * Math.sin(n * 3.3 + 1); c.linhas.push({ t: c.t, n, x: x * h + Math.sin(c.yaw) * f, y: Math.sin(a) * .9, z: z * h + Math.cos(c.yaw) * f, r: 6 + 3.6 * Math.abs(Math.sin(n * 1.9)), ox: x * o, oz: z * o, oy: 2 + 1.5 * Math.cos(n * 2.7) }); }
  /** Onda n das Quatro Dívidas: além da onda, uma espada sai do chão quando ela chega ao alvo. */
  function onda(w) {
    const c = cena; if (c?.espada !== 'aurora') return; c.ondas.push({ w, t: c.t, fim: null }); const d = Math.min(12, Math.hypot(c.a.x - w.p.x, c.a.z - w.p.z)), t = c.t + d / w.speed, o = canto(w.n, c.yaw, 3.6); c.laminas.push({ n: w.n, t, x: o.x, z: o.z });
    diz('som', 'launch', .6); diz('treme', .04); quando(t, () => { diz('som', 'heavy', .7); diz('treme', .07); P.quebra(c.a.x + o.x, c.g, c.a.z + o.z, qtd(9), 5, .26); P.estouro(c.a.x + o.x, c.g + .2, c.a.z + o.z, qtd(12), 3.4, { cor: 'fogo', de: .6, ate: 1.8, sobe: 3.4, chao: c.g }); });
    if (w.n === 3) { c.fim = t + .42; c.dura = Math.min(CENAS.aurora, c.fim + 1.9); quando(c.fim, () => { impacto(c.a, c.g, { cor: 'fogo', nova: 'solar', raio: 6.8, treme: .24, quadro: 90, chamas: 60, pedras: 40 }); diz('estampa', 'caveira', { x: c.a.x, y: c.g + 6.4, z: c.a.z }, { tam: 5.4, vida: 1.6 }); }); }
  }
  function ondaFim(w) { const o = cena?.ondas.find(x => x.w === w); if (o && o.fim == null) o.fim = cena.t; }
  function batida(n) { const c = cena; if (!c) return; c.batidas.push({ n, t: c.t }); if (c.espada === 'vigilia') { const H = api.heroi?.() || c.h; diz('bando', { x: H.x, y: c.hg + 1, z: H.z }, n >= 5 ? 90 : 26, n >= 5 ? 6 : 4.4); if (n < 5) { diz('som', 'blade', .55); diz('treme', .035); P.faiscas(H.x, c.hg + 1.2, H.z, qtd(18), 9, 'carmim', .12, .5); } } else if (c.espada === 'celeste' && n >= 3) { diz('som', 'heavy', .6); diz('treme', .08); } }

  function update(dt, camera, nivel = 'high') {
    if (!(dt > 0)) dt = 0; baixo = nivel === 'low'; relogio += dt; P.comeca(camera, dt, baixo); gig.comeca(relogio, camera); P.veu.clear(); lua.some();
    const c = cena; if (c) {
      c.t += dt; while (c.fila.length && c.fila[0].t <= c.t) c.fila.shift().f();
      if (c.t >= c.dura) { P.nova.casulo.solta(); cena = null; } else CENA[c.espada](c, c.t, camera);
    }
    P.termina(); gig.termina(); const k = c && cena ? vai(c.t, 0, .35, c.dura - 1.3, c.dura - .35) : 0, m = 1 - Math.exp(-6 * dt), o = OLHAR[c?.espada] || [0, 0, 0]; cam.recua += (o[0] * k - cam.recua) * m; cam.alto += (o[1] * k - cam.alto) * m; cam.fov += (o[2] * k - cam.fov) * m;
  }
  /** Interrompido (o herói foi atingido, trocou de espada): a cena acaba; o que já voava termina de cair. */
  function cancela() { if (!cena) return; cena = null; P.nova.casulo.solta(); }
  function clear(tudo = true) { cena = null; if (tudo) { P.clear(); cam.recua = cam.alto = cam.fov = 0; } P.nova.casulo.solta(); gig.clear(); lua.some(); P.veu.clear(); }
  let quente = 0;
  /** Compila tudo antes do primeiro uso, para não travar no meio da luta. */
  function aquece(renderer, camera) {
    const n = 1 + gig.malhas().length; if (quente === n) return; quente = n; const v = []; root.traverse(o => { if (o.isMesh || o.isPoints) { v.push([o, o.visible]); o.visible = true; } });
    try { renderer.compile(root, camera, scene); } catch (e) { console.warn('aquecer ritos', e); } for (const [o, x] of v) o.visible = x;
  }
  return { root, camera: cam, preparaEspada: gig.prepara, temEspada: gig.tem, comeca, corte, onda, ondaFim, batida, cancela, clear, update, aquece, stats: () => ({ cena: cena?.espada || null, t: cena?.t || 0, feixes: P.feixes.n, cortes: P.cortes.n, gigantes: gig.malhas().reduce((a, m) => Math.max(a, m.count), 0) }), dispose() { P.dispose(); gig.dispose(); lua.dispose(); scene.remove(root); } };
}
