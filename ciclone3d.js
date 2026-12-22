/**
 * Mod 468 (E5) — Ciclone no alto da torre, a partir da referência do criador: nuvens em espiral, escuras na borda,
 * que se fecham num olho branco. Substitui os três discos de textura do Mod 394.
 *
 *  TETO    superfície de revolução em grade polar: a borda desce, o olho sobe e vira um túnel de luz.
 *  FARRAPOS segunda camada, mais baixa e mais rápida: dá profundidade quando a câmera se mexe.
 *  FUNIL   véu que desce do teto e gira em volta da coroa da torre.
 *  FIAPOS  nuvem rasgada e cisco em órbita (instâncias).
 *  RAIO    descarga com galhos e espessura; a nuvem acende por dentro no ponto de onde ela sai.
 *
 * Giro diferencial (o centro gira mais rápido) com duas fases cruzadas, a mesma ideia dos mapas de fluxo: sem isso a
 * espiral se enrola até virar riscos. Ruído vem de uma textura pequena que se repete, não de fbm por pixel: cabe no celular.
 */

const LADO = 128;
let ruidoTex = null;
/** Ruído de valor em 4 oitavas que se repete nas bordas. R e G independentes. */
export function dadosRuido(lado = LADO, semente = 7) {
  let s = semente; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, out = new Uint8Array(lado * lado * 4), canais = [0, 1].map(() => [4, 8, 16, 32].map(n => ({ n, v: Float32Array.from({ length: n * n }, rnd) })));
  const amostra = (o, u, v) => { const x = u * o.n, y = v * o.n, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), q = (p, r) => o.v[(r % o.n) * o.n + (p % o.n)];
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) { const k = (y * lado + x) * 4;
    canais.forEach((oit, c) => { let t = 0, p = .5; for (const o of oit) { t += amostra(o, x / lado, y / lado) * p; p *= .5; } out[k + c] = Math.max(0, Math.min(255, (t / .9375 - .5) * 1.7 * 255 + 127)) | 0; }); out[k + 3] = 255; }
  return out;
}
export function ruidoCiclone(T) {
  if (ruidoTex) return ruidoTex;
  const t = ruidoTex = new T.DataTexture(dadosRuido(), LADO, LADO, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const COMUM = `
precision highp float;
uniform sampler2D mapa; uniform float t, forca, clarao, giro; uniform vec2 raio;
varying vec3 vP; varying float vR, vA; /* vA vem do vértice: atan no pixel deixa uma costura onde a volta fecha */
const float TAU=6.2831853;
/* nuvem esticada ao longo do vento: x = volta (se repete), y = braço da espiral */
vec2 nuvem(float an,float lr,float torcao){
  float e=an/TAU+lr*.62+torcao;
  float w=texture2D(mapa,vec2(e*2.,lr*.9+.13)).g-.5;
  float a=texture2D(mapa,vec2(e*2.+w*.22,lr*1.15+w*.30)).r;
  float b=texture2D(mapa,vec2(e*5.+.37+w*.4,lr*3.4+w*.6)).g;
  float c=texture2D(mapa,vec2(e*11.+.71,lr*8.+a)).r;
  return vec2(a*.56+b*.29+c*.15,b*.6+c*.4);
}
vec2 fluxo(float an,float r){
  float lr=log(r+2.),w=giro*pow(12./max(r,9.),.85);
  float f0=fract(t*.05),f1=fract(t*.05+.5),k=abs(f0*2.-1.);
  vec2 n0=nuvem(an,lr,-w*(f0-.5)*20.),n1=nuvem(an+2.1,lr,-w*(f1-.5)*20.);
  return mix(n0,n1,k);
}`;

/** Perfil do teto: raio → altura (m acima do centro). Fora: desce até a borda; dentro: sobe para o túnel do olho. */
export function alturaTeto(r) { return 11 * Math.exp(-Math.pow(r / 17, 1.8)) - 17 * Math.pow(r / 150, 1.7) + 3.2 * Math.exp(-Math.pow((r - 38) / 20, 2)); }

/** Ciclone sobre a torre. update(t, dt, humor) devolve true no instante de um raio (mesmo contrato do vórtice antigo). */
export function createTowerCyclone(T, { x, z, y, raioMax = 150, baixo = false, longe = false }) {
  const root = new T.Group(); root.name = 'ciclone-torre'; root.position.set(x, y, z);
  const mapa = ruidoCiclone(T), comuns = { t: { value: 0 }, forca: { value: 0 }, clarao: { value: 0 }, mapa: { value: mapa }, raio: { value: new T.Vector2(1, 0) } };
  const mat = (frag, { giro }) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: true,
    blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    uniforms: { ...comuns, giro: { value: giro } },
    vertexShader: 'attribute float ang;varying vec3 vP;varying float vR,vA;void main(){vP=position;vR=length(position.xz);vA=ang;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: COMUM + frag + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });

  /* grade polar com anéis mais juntos perto do olho */
  function disco(r0, r1, aneis, lados, altura) {
    const p = new Float32Array((aneis + 1) * (lados + 1) * 3), an = new Float32Array((aneis + 1) * (lados + 1)), ix = [];
    for (let i = 0; i <= aneis; i++) { const r = r0 + (r1 - r0) * Math.pow(i / aneis, 1.7); for (let j = 0; j <= lados; j++) { const a = j / lados * Math.PI * 2, k = (i * (lados + 1) + j) * 3; an[k / 3] = a; p[k] = Math.cos(a) * r; p[k + 1] = altura(r, a); p[k + 2] = Math.sin(a) * r;
      if (i < aneis && j < lados) { const q = i * (lados + 1) + j; ix.push(q, q + 1, q + lados + 1, q + 1, q + lados + 2, q + lados + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ang', new T.BufferAttribute(an, 1)); g.setIndex(ix); return g;
  }
  const lados = baixo ? 48 : 80;
  const teto = new T.Mesh(disco(.02, raioMax, baixo ? 22 : 34, lados, alturaTeto), mat(`
void main(){
  float an=vA,r=vR,lr=log(r+2.);vec2 n=fluxo(an,r);
  float braco=.5+.5*cos(an*2.+lr*7.8-t*giro*.35+(n.x-.5)*3.2);
  float corpo=smoothstep(.22,.80,n.x*.78+braco*.30);
  float olho=exp(-pow(r/11.5,1.6)),halo=exp(-pow(r/31.,1.2));
  /* luz que vem do olho e raspa as cristas das nuvens */
  float crista=pow(clamp(n.y*1.25-.12+braco*.18,0.,1.),2.4)*corpo;
  vec3 c=mix(vec3(.006,.008,.014),vec3(.060,.078,.112),corpo);
  c+=vec3(.50,.60,.80)*crista*(.07+.95*halo)+vec3(.20,.26,.38)*halo*corpo*.55;
  c+=vec3(.90,.95,1.)*(olho*(1.1+.7*n.x)+pow(halo,3.)*.30*n.x);
  float dz=length(vP.xz-raio);c+=vec3(.62,.72,1.)*clarao*exp(-dz*dz/900.)*(.35+corpo*1.4);
  float borda=1.-smoothstep(.52,1.,r/${raioMax.toFixed(1)}+(n.x-.5)*.55-braco*.10);
  float a=clamp(borda*mix(.72,1.,corpo)+olho,0.,1.)*forca;
  gl_FragColor=vec4(c*a,a);`, { giro: .55 })); teto.renderOrder = 2; root.add(teto);

  const farrapos = new T.Mesh(disco(11, raioMax * .62, baixo ? 14 : 22, lados, (r, a) => alturaTeto(r) - 7.5 - 2.2 * Math.sin(a * 2 + r * .06)), mat(`
void main(){
  float an=vA+.9,r=vR,lr=log(r+2.);vec2 n=fluxo(an,r*.8+4.);
  float braco=.5+.5*cos(an*3.+lr*7.2-t*giro*.4+(n.x-.5)*4.);
  float d=smoothstep(.56,.86,n.x*.72+braco*.36);
  float halo=exp(-pow(r/40.,1.4)),mask=smoothstep(11.,24.,r)*(1.-smoothstep(.55,1.,r/${(raioMax * .62).toFixed(1)}+(n.y-.5)*.4));
  vec3 c=mix(vec3(.02,.026,.04),vec3(.46,.55,.74),clamp(halo*1.0*n.y+pow(n.y,4.)*.22,0.,1.));
  float dz=length(vP.xz-raio);c+=vec3(.7,.8,1.)*clarao*exp(-dz*dz/500.);
  float a=d*mask*.72*forca;gl_FragColor=vec4(c*a,a);`, { giro: .95 })); farrapos.renderOrder = 3; root.add(farrapos);

  /* funil em volta da coroa: abre em cima e afina na direção da torre */
  const FN = { topo: 4, base: -30 };
  const gf = (() => { const aneis = baixo ? 10 : 18, p = [], an = [], ix = []; for (let i = 0; i <= aneis; i++) { const k = i / aneis, h = FN.topo + (FN.base - FN.topo) * k, r = 15.5 + 27 * Math.pow(1 - k, 2.6); for (let j = 0; j <= lados; j++) { const a = j / lados * Math.PI * 2; an.push(a); p.push(Math.cos(a) * r, h, Math.sin(a) * r); if (i < aneis && j < lados) { const q = i * (lados + 1) + j; ix.push(q, q + 1, q + lados + 1, q + 1, q + lados + 2, q + lados + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('ang', new T.Float32BufferAttribute(an, 1)); g.setIndex(ix); return g; })();
  const funil = new T.Mesh(gf, mat(`
void main(){
  float an=vA,h=(vP.y-(${FN.base.toFixed(1)}))/${(FN.topo - FN.base).toFixed(1)};
  float e=an/TAU+h*.55-t*giro*.10;
  float w=texture2D(mapa,vec2(e*2.,h*.7-t*.02)).g-.5;
  float a0=texture2D(mapa,vec2(e*3.+w*.2,h*1.3+w*.5+t*.015)).r,b=texture2D(mapa,vec2(e*8.+.4,h*4.6+w-t*.03)).g;
  float d=smoothstep(.46,.86,a0*.66+b*.40);
  float m=smoothstep(0.,.45,h+(a0-.5)*.35)*(1.-smoothstep(.86,1.,h));
  vec3 c=mix(vec3(.03,.038,.055),vec3(.34,.42,.58),clamp(pow(b,2.)*(.25+h*1.1),0.,1.));
  c+=vec3(.7,.8,1.)*clarao*.5;float a=d*m*.62*forca;gl_FragColor=vec4(c*a,a);`, { giro: 1.6 })); funil.renderOrder = 4; root.add(funil);

  /* fiapos em órbita */
  const NF = baixo ? 60 : 150, fio = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(1, 1); fio.index = pl.index; fio.setAttribute('position', pl.attributes.position); fio.setAttribute('uv', pl.attributes.uv);
  const o = new Float32Array(NF * 4), q = new Float32Array(NF * 2); for (let i = 0; i < NF; i++) { const r = 17 + Math.pow(Math.random(), 1.6) * 52; o.set([Math.random() * 6.283, r, -26 + Math.random() * 30 + r * .12, Math.random()], i * 4); q.set([1.6 + Math.random() * 5.5, .10 + Math.random() * .34], i * 2); }
  fio.setAttribute('orb', new T.InstancedBufferAttribute(o, 4)); fio.setAttribute('tam', new T.InstancedBufferAttribute(q, 2)); fio.instanceCount = NF;
  const fiapos = new T.Mesh(fio, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...comuns },
    vertexShader: `attribute vec4 orb;attribute vec2 tam;uniform float t;varying vec2 q;varying float s;void main(){q=uv*2.-1.;s=orb.w;float a=orb.x-t*7.5/orb.y*(.8+.4*orb.w);float h=orb.z+sin(t*.4+orb.w*40.)*1.4;
      float b=a+position.x*tam.x/orb.y;vec3 p=vec3(cos(b)*orb.y,h+position.y*tam.y+position.x*tam.x*.10,sin(b)*orb.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: 'precision highp float;uniform float forca,clarao;varying vec2 q;varying float s;void main(){float a=pow(max(0.,1.-q.x*q.x),1.5)*(1.-smoothstep(.1,1.,abs(q.y)))*forca*(.18+.42*s);vec3 c=mix(vec3(.05,.06,.09),vec3(.72,.80,.94),s*s)+clarao*.4;gl_FragColor=vec4(c*a,a);\n#include <colorspace_fragment>\n}' }));
  fiapos.frustumCulled = false; fiapos.renderOrder = 5; root.add(fiapos);

  /* raio: tronco + galhos em fitas viradas para a câmera */
  const SEG = 22, GAL = 4, SG = 8, TOT = SEG + GAL * SG, bp = new Float32Array(TOT * 2 * 3), bs = new Float32Array(TOT * 2), bi = [];
  const liga = (i0, n) => { for (let i = 0; i < n - 1; i++) { const k = (i0 + i) * 2; bi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }; liga(0, SEG); for (let g = 0; g < GAL; g++) liga(SEG + g * SG, SG);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('lado', new T.BufferAttribute(bs, 1)); bg.setIndex(bi);
  const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'attribute float lado;varying float l;void main(){l=lado;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float k;varying float l;void main(){float d=abs(l);gl_FragColor=vec4(vec3(.45,.60,1.)*exp(-d*d*5.)*.7+vec3(1.)*smoothstep(.30,.08,d),1.)*k;}' });
  const raio = new T.Mesh(bg, bm); raio.frustumCulled = false; raio.renderOrder = 6; raio.visible = false; root.add(raio);
  const luz = new T.PointLight(0xc8d6ff, 0, 240, 1.3); luz.position.y = -10; if (!longe) root.add(luz); /* o do horizonte não acende o vale: seria uma luz a mais em cada material */
  const fita = (i0, pts, larg) => { for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], P = pts[i]; let nx = b[2] - a[2], nz = -(b[0] - a[0]); const vert = Math.abs(b[1] - a[1]), n = Math.hypot(nx, nz) || 1; if (n < vert * .2) { nx = -P[2]; nz = P[0]; }
    const m = Math.hypot(nx, nz) || 1, w = larg * (1 - i / pts.length * .75); for (const s of [0, 1]) { const k = (i0 + i) * 2 + s, q = s ? 1 : -1; bp[k * 3] = P[0] + nx / m * w * q; bp[k * 3 + 1] = P[1]; bp[k * 3 + 2] = P[2] + nz / m * w * q; bs[k] = q; } } };
  let prox = 3, idade = 9;
  function descarga() {
    const a = Math.random() * 6.283, r = 26 + Math.random() * 40, tronco = [], A = [Math.cos(a) * r, alturaTeto(r) - 2, Math.sin(a) * r], naTorre = Math.random() < .55, f = Math.random() * 6.283, B = naTorre ? [Math.cos(a) * 5, -13, Math.sin(a) * 5] : [Math.cos(f) * (r + 30), -58, Math.sin(f) * (r + 30)];
    for (let i = 0; i < SEG; i++) { const k = i / (SEG - 1), j = Math.sin(k * Math.PI) * 5.5; tronco.push([A[0] + (B[0] - A[0]) * k + (Math.random() - .5) * j, A[1] + (B[1] - A[1]) * k + (Math.random() - .5) * 1.6, A[2] + (B[2] - A[2]) * k + (Math.random() - .5) * j]); }
    fita(0, tronco, 1.05);
    for (let g = 0; g < GAL; g++) { let P = tronco[3 + (Math.random() * (SEG - 8) | 0)].slice(); const d = [(Math.random() - .5) * 5, -1 - Math.random() * 1.6, (Math.random() - .5) * 5], pts = []; for (let i = 0; i < SG; i++) { pts.push(P.slice()); P = [P[0] + d[0] + (Math.random() - .5) * 2.4, P[1] + d[1], P[2] + d[2] + (Math.random() - .5) * 2.4]; } fita(SEG + g * SG, pts, .26); }
    bg.attributes.position.needsUpdate = bg.attributes.lado.needsUpdate = true; comuns.raio.value.set(A[0], A[2]); luz.position.set(A[0] * .6, -8, A[2] * .6); idade = 0;
  }
  let tempo = 0;
  function update(t, dt, humor = 1) {
    root.visible = humor > .01; if (!root.visible) { luz.intensity = 0; return false; }
    tempo += dt; comuns.t.value = t ?? tempo; /* o mesmo relógio no de perto e no do horizonte: a troca não se vê */ comuns.forca.value += (Math.min(1, .45 + humor * .75) - comuns.forca.value) * Math.min(1, dt * 2);
    idade += dt; let caiu = false; if ((prox -= dt * (.4 + humor)) <= 0) { descarga(); caiu = true; prox = 3.2 + Math.random() * 6; }
    /* clarão que falha duas vezes e some, como raio de verdade */
    const f = idade < .07 ? 1 : idade < .12 ? .25 : idade < .20 ? .9 : idade < .62 ? .55 * (1 - (idade - .2) / .42) : 0;
    raio.visible = f > .02; bm.uniforms.k.value = f * 1.3; comuns.clarao.value = f * .85; luz.intensity = f * 10 * Math.min(1, humor + .2);
    return caiu;
  }
  return { root, update, descarga, aquece(renderer, camera) { const v = raio.visible; raio.visible = true; renderer.compile(root, camera); raio.visible = v; } };
}
