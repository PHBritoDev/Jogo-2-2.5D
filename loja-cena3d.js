/**
 * Mod 470 (R4 / N6) — O RELICÁRIO por dentro (balcão, varal de páginas, vitrine) e por fora (a capela na mata).
 *
 * Assinatura visual: o VARAL. A Mira rouba páginas do livro da Ganância e pendura em cordas vermelhas até devolver ao dono;
 * a cada compra uma página se solta, queima por cima do balcão e sobe como luz. Lanternas de vidro colorido (carmim, âmbar,
 * verde-mar, violeta) dão as cores. Tudo procedural e instanciado: nenhum modelo novo e nenhuma luz nova (luz nova obrigaria
 * todos os materiais do jogo a recompilar).
 */
const TAU = Math.PI * 2;
const sorte = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const tela = (T, w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };

/* ---------- Texturas ---------- */
/** Atlas 2x2 de páginas: linhas de letra corrida, um número grande e o lacre de cera. */
function texPaginas(T) {
  return tela(T, 512, 640, (g, w, h) => {
    const r = sorte(77);
    for (let q = 0; q < 4; q++) {
      const x0 = q % 2 * w / 2, y0 = (q >> 1) * h / 2, W = w / 2, H = h / 2;
      const gr = g.createLinearGradient(x0, y0, x0 + W, y0 + H); gr.addColorStop(0, '#f3e6c4'); gr.addColorStop(1, '#d9c08c'); g.fillStyle = gr; g.fillRect(x0, y0, W, H);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,80,30,${r() * .07})`; g.beginPath(); g.arc(x0 + r() * W, y0 + r() * H, 4 + r() * 22, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(90,50,20,.45)'; g.lineWidth = 3; g.strokeRect(x0 + 9, y0 + 9, W - 18, H - 18);
      g.strokeStyle = '#3b2010'; g.lineWidth = 3.4; g.beginPath(); g.arc(x0 + 44, y0 + 46, 17, .4, 5.6); g.moveTo(x0 + 44, y0 + 22); g.lineTo(x0 + 44, y0 + 72); g.stroke();
      g.lineWidth = 1.7; g.strokeStyle = 'rgba(50,26,12,.85)';
      for (let l = 0; l < 13; l++) { const y = y0 + 36 + l * 17 + (l > 2 ? 14 : 0), xi = x0 + (l < 3 ? 78 : 26), xf = x0 + W - 26 - r() * 46; g.beginPath(); g.moveTo(xi, y); for (let x = xi; x < xf; x += 4.2) g.lineTo(x, y + (r() - .5) * 6.5 * (r() < .12 ? 0 : 1)); g.stroke(); }
      g.fillStyle = '#a3121e'; g.beginPath(); const cx = x0 + W - 56, cy = y0 + H - 46; for (let a = 0; a < 20; a++) { const R = 23 + (a % 2 ? 2 : -2) + r() * 3; g.lineTo(cx + Math.cos(a / 20 * TAU) * R, cy + Math.sin(a / 20 * TAU) * R); } g.fill();
      g.fillStyle = '#d23a3a'; g.beginPath(); g.arc(cx, cy, 14, 0, TAU); g.fill(); g.strokeStyle = '#6d0a12'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 6, cy + 7); g.lineTo(cx, cy - 8); g.lineTo(cx + 6, cy + 7); g.stroke();
    }
  });
}
/** Vidro de lanterna: mosaico de losangos com chumbo escuro (em cinza; a cor vem da instância). */
const texMosaico = T => tela(T, 256, 128, (g, w, h) => {
  const r = sorte(9); g.fillStyle = '#120a08'; g.fillRect(0, 0, w, h); const n = 16, s = w / n;
  for (let j = -1; j < 9; j++) for (let i = -1; i < n + 1; i++) { const cx = (i + (j % 2 ? .5 : 0)) * s + s / 2, cy = j * s, v = 120 + r() * 135 | 0; g.fillStyle = r() < .16 ? '#fff6dc' : `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(cx, cy - s * .92); g.lineTo(cx + s * .44, cy); g.lineTo(cx, cy + s * .92); g.lineTo(cx - s * .44, cy); g.fill(); }
});
/** Pano bordado: carmim com barra de ouro, losangos e franja. */
const texPano = T => tela(T, 512, 512, (g, w, h) => {
  const r = sorte(21); g.fillStyle = '#7d1420'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,120,110'},${.03 + r() * .06})`; g.fillRect(0, y, w, 1.6); }
  const ouro = '#d9a848'; g.strokeStyle = ouro; g.lineWidth = 7; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 2.5; g.strokeRect(38, 38, w - 76, h - 76);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = 76 + i * 45, y = 76 + j * 45, d = (i + j) % 2; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.lineWidth = 2; g.strokeStyle = d ? '#e8bf6a' : '#1f6d78'; g.strokeRect(-11, -11, 22, 22); g.fillStyle = d ? '#1c5a68' : '#d9a848'; g.fillRect(-4.5, -4.5, 9, 9); g.restore(); }
});
export const PECAS = { get brilhos() { return brilhos; }, get inst() { return inst; }, texPedra: (T, rep) => texPedra(T, rep), texPano: T => texPano(T), texMosaico: T => texMosaico(T), get VIDROS() { return VIDROS; } };
const texTapete = T => tela(T, 1024, 640, (g, w, h) => {
  const r = sorte(33), faixa = (m, c) => { g.fillStyle = c; g.fillRect(m, m, w - m * 2, h - m * 2); };
  faixa(0, '#2a0d14'); faixa(16, '#c08a34'); faixa(24, '#6d1220'); faixa(76, '#d9a848'); faixa(82, '#123c4a'); faixa(120, '#8c1a28');
  const losango = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.fill(); };
  for (let i = 0; i < 24; i++) for (const y of [50, h - 50]) { const x = 54 + i * (w - 108) / 23; losango(x, y, 15, 19, i % 2 ? '#e2b85c' : '#1f6d78'); losango(x, y, 6, 8, '#3a0a12'); }
  for (let i = 0; i < 13; i++) for (const x of [50, w - 50]) { const y = 84 + i * (h - 168) / 12; losango(x, y, 19, 15, i % 2 ? '#e2b85c' : '#1f6d78'); losango(x, y, 8, 6, '#3a0a12'); }
  for (const [a, b, c] of [[330, 180, '#d9a848'], [312, 168, '#0f3340'], [240, 128, '#d9a848'], [226, 118, '#6d1220'], [130, 70, '#e2b85c'], [112, 58, '#1f6d78'], [46, 26, '#f4dc98']]) losango(w / 2, h / 2, a, b, c);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},${r() * .1})`; g.fillRect(r() * w, r() * h, 2, 1); }
});
const texPedra = (T, rep) => tela(T, 512, 512, (g, w, h) => {
  const r = sorte(5); g.fillStyle = '#4c4a44'; g.fillRect(0, 0, w, h); const H = 64;
  for (let j = 0; j < 8; j++) { let x = -(j % 2) * 50; while (x < w) { const L = 78 + r() * 62, v = 96 + r() * 44 | 0; g.fillStyle = `rgb(${v + 10},${v + 5},${v - 8})`; g.beginPath(); g.roundRect(x + 2, j * H + 2, L - 4, H - 4, 7); g.fill(); g.fillStyle = 'rgba(255,240,210,.14)'; g.fillRect(x + 6, j * H + 4, L - 12, 4); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 6, j * H + H - 9, L - 12, 5); x += L; } }
  for (let i = 0; i < 1500; i++) { const y = r() * h; g.fillStyle = r() < .5 ? `rgba(70,96,40,${r() * .3 * (y / h)})` : `rgba(0,0,0,${r() * .16})`; g.beginPath(); g.arc(r() * w, y, 1 + r() * 7, 0, TAU); g.fill(); }
}, rep);
const texMadeira = (T, cor = [96, 58, 34]) => tela(T, 256, 256, (g, w, h) => {
  const r = sorte(14); g.fillStyle = `rgb(${cor})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 230; i++) { const y = r() * h; g.strokeStyle = r() < .6 ? `rgba(20,8,2,${.05 + r() * .22})` : `rgba(255,190,120,${r() * .12})`; g.lineWidth = .6 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + r() * 9 - 4, w * .6, y + r() * 9 - 4, w, y); g.stroke(); }
  for (let x = 0; x < 4; x++) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, x * 64, w, 2); }
}, [1, 1]);

/* ---------- Peças ---------- */
const obj = {}; // rascunho de matriz por instância de THREE
function inst(T, geo, mat, itens, sombra) {
  const m = new T.InstancedMesh(geo, mat, itens.length), d = obj.d || (obj.d = new T.Object3D());
  itens.forEach((o, i) => { d.position.set(o.x || 0, o.y || 0, o.z || 0); d.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); d.scale.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (o.c !== undefined) m.setColorAt(i, new T.Color(o.c)); });
  m.instanceMatrix.needsUpdate = true; m.castShadow = !!sombra; m.receiveShadow = !!sombra; m.computeBoundingSphere(); return m;
}
/** Páginas presas por cima: a borda de baixo balança; `uBranco` apaga a tinta (depois que o livro da Ganância se fecha). */
function matPagina(T, mapa) {
  const u = { uT: { value: 0 }, uBranco: { value: 0 } };
  const m = new T.MeshStandardMaterial({ map: mapa, roughness: .92, side: T.DoubleSide, emissive: 0xffd9a0, emissiveMap: mapa, emissiveIntensity: .1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_INSTANCING\nvec2 qp=vec2(mod(float(gl_InstanceID),2.),mod(floor(float(gl_InstanceID)*.5),2.));vMapUv=(vMapUv+qp)*.5;vEmissiveMapUv=vMapUv;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3].x*2.7+instanceMatrix[3].z*1.9;float so=clamp(-position.y,0.,1.);transformed.z+=(sin(uT*1.5+fz)*.10+sin(uT*3.7+fz*2.+position.x*5.)*.035)*so*so;transformed.x+=sin(uT*1.1+fz*1.3)*.03*so;\n#endif');
    s.fragmentShader = 'uniform float uBranco;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.72,.56),uBranco);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,emissive*.7,uBranco);');
  };
  m.customProgramCacheKey = () => 'pagina-470'; m.userData.u = u; return m;
}
const geoPagina = T => { const g = new T.PlaneGeometry(.8, 1, 3, 6); g.translate(0, -.5, 0); return g; };
/** Corda em catenária entre dois pontos + os pontos onde cada página fica presa. */
function corda(a, b, folga, n) { const p = []; for (let i = 0; i <= n; i++) { const k = i / n; p.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - folga * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]); } return p; }
/** Cortina de veludo com dobras; `abre` 0..1 junta o pano de um lado. */
function geoCortina(T, w, h, dobras, fundo, abre = 0, lado = 1) {
  const g = new T.PlaneGeometry(w, h, dobras * 6, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i); const k = (y + h / 2) / h, c = Math.pow(Math.max(0, Math.sin(Math.min(1, (1 - k) * 1.5) * Math.PI / 2)), 1.4) * abre * (1 - .45 * Math.max(0, (.34 - k) / .34));
    const u = x / w + .5, alvo = lado > 0 ? u * (1 - c * .72) : 1 - (1 - u) * (1 - c * .72); const X = (alvo - .5) * w;
    p.setXYZ(i, X, y, Math.sin(u * dobras * TAU) * fundo * (.55 + .45 * (1 - k)) + Math.sin(u * dobras * TAU * .37 + 1.3) * fundo * .5);
  }
  g.computeVertexNormals(); return g;
}
/** Chamas, halos e faíscas num único draw: cada ponto tem cor, tamanho e fase. */
function brilhos(T, lista) {
  const n = lista.length, pos = new Float32Array(n * 3), cor = new Float32Array(n * 3), dado = new Float32Array(n * 3), c = new T.Color();
  lista.forEach((b, i) => { pos.set([b.x, b.y, b.z], i * 3); c.set(b.c); cor.set([c.r, c.g, c.b], i * 3); dado.set([b.t, b.f ? 1 : 0, i * 2.399], i * 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('cor', new T.BufferAttribute(cor, 3)); g.setAttribute('dado', new T.BufferAttribute(dado, 3));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: { uT: { value: 0 }, uEsc: { value: 720 }, uF: { value: 1 } },
    vertexShader: 'attribute vec3 cor,dado;uniform float uT,uEsc;varying vec3 vC;varying float vF,vP;void main(){vC=cor;vF=dado.y;vP=dado.z;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(dado.x*uEsc*projectionMatrix[1][1]*.5/max(.1,-v.z),420.);}',
    fragmentShader: 'uniform float uT,uF;varying vec3 vC;varying float vF,vP;void main(){vec2 p=gl_PointCoord*2.-1.;float a;vec3 c=vC;float pisca=.86+.09*sin(uT*7.+vP)+.05*sin(uT*17.3+vP*3.);' +
      'if(vF>.5){p.y=-p.y;p.x+=sin(uT*5.+vP+p.y*2.)*.13*(p.y+1.);float w=.30*(1.-smoothstep(-.7,.95,p.y))*smoothstep(-.95,-.45,p.y)+.02;float d=abs(p.x)/w;a=(1.-smoothstep(.45,1.1,d))*smoothstep(.95,.3,p.y)*smoothstep(-.95,-.7,p.y);c=mix(vec3(1.,.42,.08),vec3(1.,.93,.7),a);a+=.16*exp(-dot(p,p)*3.2);}' +
      'else{float r=length(p);a=(exp(-r*r*5.)-.0067)*(1.-smoothstep(.8,1.,r));}a*=pisca*uF;if(a<.004)discard;gl_FragColor=vec4(c*a,1.);}'
  });
  const P = new T.Points(g, m); P.frustumCulled = false; P.renderOrder = 6; return P;
}

/* ================= POR DENTRO ================= */
export const BALCAO = Object.freeze({ z: 11.9, quem: Object.freeze([.42, .30, 12.82]), vitrine: Object.freeze([-.72, 1.66, 11.95]), camera: Object.freeze([-.42, 1.72, 9.0]), alvo: Object.freeze([-.12, 1.50, 12.6]), luz: Object.freeze([-1.3, 2.7, 10.4]) });
const VIDROS = [0xff4a3a, 0xffa02e, 0x2fd0c0, 0x9a62ff, 0xffc85a, 0xff5a8c, 0x4aa8ff];

export function criaBalcao(T, { leve = false } = {}) {
  const g = new T.Group(); g.name = 'Balcao470'; const r = sorte(470);
  const S = o => new T.MeshStandardMaterial(o), M = (geo, m, x, y, z, ry = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const mad = texMadeira(T), escuro = S({ map: mad, color: 0xb08a72, roughness: .72 }), claro = S({ map: mad, color: 0xffdcb4, roughness: .55 }), latao = S({ color: 0xd9a548, roughness: .3, metalness: .85, emissive: 0x4a2a06, emissiveIntensity: .55 });
  const veludo = S({ color: 0x8c1422, roughness: .85, side: T.DoubleSide, emissive: 0x3a0408, emissiveIntensity: .7 }), anil = S({ color: 0x1b4a63, roughness: .85, side: T.DoubleSide, emissive: 0x04141e, emissiveIntensity: .8 });
  const Z = BALCAO.z, caixa = (w, h, d) => new T.BoxGeometry(w, h, d);
  // chão de tábua, tapete e fundo
  const chao = M(new T.PlaneGeometry(9.4, 8.2), S({ map: (() => { const t = mad.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); t.needsUpdate = true; return t; })(), color: 0x9a7a62, roughness: .8 }), 0, .016, 12.6); chao.rotation.x = -Math.PI / 2;
  const tapete = M(new T.PlaneGeometry(5.6, 3.2), S({ map: texTapete(T), roughness: .95 }), -.2, .03, 9.7); tapete.rotation.x = -Math.PI / 2;
  M(caixa(9.6, 5.6, .3), escuro, 0, 2.8, 15.75);
  // estante: três corpos, prateleiras e o que está guardado nelas
  const tab = []; for (const x of [-4.1, -1.4, 1.4, 4.1]) tab.push({ x, y: 1.9, z: 15.3, sx: .14, sy: 3.8, sz: .7 }); for (const y of [.12, .95, 1.75, 2.55, 3.35, 3.85]) tab.push({ x: 0, y, z: 15.3, sx: 8.34, sy: .08, sz: .72 });
  g.add(inst(T, caixa(1, 1, 1), escuro, tab));
  const livros = [], rolos = [], potes = [], tampas = [], LC = [0x7a1f26, 0x1d4c5e, 0x6b4a1c, 0x38522c, 0x4b2a5e, 0xa37a34, 0x23324f];
  for (const y0 of [.99, 1.79, 2.59, 3.39]) for (const [a, b] of [[-3.95, -1.55], [-1.25, 1.25], [1.55, 3.95]]) {
    let x = a + .05; while (x < b - .12) {
      const q = r(); if (q < .66) { const n = 2 + (r() * 6 | 0); for (let i = 0; i < n && x < b - .1; i++) { const w = .05 + r() * .06, h = .3 + r() * .24; livros.push({ x: x + w / 2, y: y0 + h / 2, z: 15.12 + r() * .06, sx: w, sy: h, sz: .34, rz: r() < .1 ? .16 : 0, c: new T.Color(LC[r() * LC.length | 0]).multiplyScalar(.62) }); x += w + .006; } x += .06; }
      else if (q < .82) { for (let k = 0; k < 3; k++) rolos.push({ x: x + .09 + (k % 2) * .13 - (k > 1 ? .06 : 0), y: y0 + .06 + (k > 1 ? .11 : 0), z: 15.08, rx: Math.PI / 2, c: 0xe2cd9a }); x += .36; }
      else { const c = VIDROS[r() * VIDROS.length | 0]; potes.push({ x: x + .13, y: y0 + .15, z: 15.06, s: .11 + r() * .03, c }); tampas.push({ x: x + .13, y: y0 + .3, z: 15.06 }); x += .32; }
    }
  }
  g.add(inst(T, caixa(1, 1, 1), S({ roughness: .75 }), livros), inst(T, new T.CylinderGeometry(.055, .055, .42, 8), S({ roughness: .9 }), rolos));
  g.add(inst(T, new T.SphereGeometry(1, 12, 9), new T.MeshBasicMaterial({ toneMapped: false }), potes.map(p => ({ ...p, c: new T.Color(p.c).multiplyScalar(.4) }))), inst(T, new T.CylinderGeometry(.05, .06, .07, 8), latao, tampas));
  M(caixa(1.5, .3, .95), escuro, BALCAO.quem[0], .15, BALCAO.quem[2] + .1); // degrau atrás do balcão
  // rosácea de vidro atrás de quem atende: recorta o rosto contra a luz
  const uv = { uT: { value: 0 } }; { const d = M(new T.CircleGeometry(.98, 64), new T.ShaderMaterial({ toneMapped: false, uniforms: uv, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT;varying vec2 v;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){float r=length(v),an=(atan(v.y,v.x)+3.14159)/6.28318;float an2=r<.38?6.:r<.7?12.:24.,q=an*an2+(r<.7?0.:.5),id=floor(q)+an2*3.,f=fract(q),L=(.018/r)*an2/6.;float l=smoothstep(0.,L+.02,f)*smoothstep(1.,1.-L-.02,f)*smoothstep(.0,.02,abs(r-.38))*smoothstep(.0,.02,abs(r-.7));float k=h(id);vec3 c=k<.34?vec3(1.,.50,.12):k<.6?vec3(1.,.74,.30):k<.82?vec3(.10,.55,.52):vec3(.85,.14,.12);c*=.62+.25*h(id+3.)+.07*sin(uT*1.1+id);c=mix(c,vec3(1.,.86,.55),exp(-r*r*5.)*.55);gl_FragColor=vec4(c*mix(.05,.95,l)*(1.-.35*r),1.);}' }), .42, 2.12, 14.9, Math.PI); M(new T.TorusGeometry(1.01, .06, 8, 64), latao, .42, 2.12, 14.88); void d; }
  // moldura: dois postes entalhados, viga e sanefa de veludo; cortinas abertas dos lados
  for (const x of [-3.35, 3.35]) { M(new T.CylinderGeometry(.15, .19, 3.7, 10), claro, x, 1.85, Z + .25); for (const y of [.32, 1.3, 2.5, 3.5]) M(new T.TorusGeometry(.19, .035, 6, 18), latao, x, y, Z + .25).rotation.x = Math.PI / 2; }
  M(caixa(7.4, .26, .34), claro, 0, 3.76, Z + .25); M(caixa(7.5, .05, .38), latao, 0, 3.61, Z + .25);
  for (const [x, l] of [[-2.55, 1], [2.55, -1]]) { const c = M(geoCortina(T, 1.75, 3.5, leve ? 5 : 7, .075, 1, l), veludo, x, 1.86, Z + .42); c.rotation.y = 0; M(new T.TorusGeometry(.17, .03, 6, 16), latao, x - l * .55, 1.35, Z + .42).rotation.x = Math.PI / 2.2; }
  for (const [x, m] of [[-2.2, veludo], [0, anil], [2.2, veludo]]) { const s = new T.PlaneGeometry(2.3, .62, 26, 4), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + .31) / .62, u = p.getX(i) / 1.15; p.setY(i, p.getY(i) - (1 - k) * .42 * (1 - u * u) + .1); p.setZ(i, Math.sin(k * 9 + u * u * 3) * .045 * (1 - u * u) + .06); } s.computeVertexNormals(); M(s, m, x, 3.36, Z + .05); }
  // balcão: painéis com sol de latão, tampo claro e a toalha bordada caindo na frente
  M(caixa(5.2, .96, .82), escuro, 0, .48, Z); M(caixa(5.5, .09, 1.02), claro, 0, 1.0, Z); M(caixa(5.4, .1, .92), claro, 0, .06, Z); M(caixa(5.52, .03, 1.04), latao, 0, .945, Z);
  const raios = []; for (const x of [-2.0, 2.0]) { M(new T.TorusGeometry(.2, .025, 6, 24), latao, x, .5, Z - .43); M(new T.CircleGeometry(.09, 18), latao, x, .5, Z - .425, Math.PI); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; raios.push({ x: x + Math.cos(a) * .29, y: .5 + Math.sin(a) * .29, z: Z - .425, rz: a, sx: i % 2 ? .13 : .09, sy: .018, sz: .02 }); } }
  g.add(inst(T, caixa(1, 1, 1), latao, raios));
  const pano = texPano(T), toalha = S({ map: pano, roughness: .9, side: T.DoubleSide }); { const c = M(new T.PlaneGeometry(1.7, 1.02, 1, 1), toalha, -.35, 1.05, Z); c.rotation.x = -Math.PI / 2; const f = M(new T.PlaneGeometry(1.7, .62, 24, 4), toalha, -.35, .735, Z - .525, Math.PI), p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 13) * .016 * (1 - (p.getY(i) + .31) / .62)); f.geometry.computeVertexNormals(); }
  // em cima do balcão: balança, livro aberto, moedas, tinteiro, velas, xícara e o pote de mel
  const bx = 1.55; M(new T.CylinderGeometry(.13, .17, .05, 16), latao, bx, 1.07, Z + .1); M(new T.CylinderGeometry(.018, .026, .62, 8), latao, bx, 1.38, Z + .1); const braco = new T.Group(); braco.position.set(bx, 1.68, Z + .1); g.add(braco);
  { const h = new T.Mesh(caixa(.62, .022, .022), latao); braco.add(h); for (const l of [-1, 1]) { const f = new T.Mesh(new T.ConeGeometry(.115, .25, 4, 1, true), new T.MeshBasicMaterial({ color: 0x8a6424, wireframe: true })); f.position.set(l * .3, -.14, 0); const p = new T.Mesh(new T.SphereGeometry(.12, 14, 6, 0, TAU, Math.PI / 2, Math.PI / 2), latao); p.scale.y = .4; p.position.set(l * .3, -.25, 0); braco.add(f, p); } }
  const moedas = []; for (const [x, z, n] of [[1.2, -.2, 9], [1.31, -.28, 5], [1.42, -.2, 7], [1.27, -.1, 3], [1.93, -.18, 6]]) for (let i = 0; i < n; i++) moedas.push({ x: x + (r() - .5) * .014, y: 1.053 + i * .015, z: Z + z + (r() - .5) * .014 }); for (let i = 0; i < 9; i++) moedas.push({ x: 1.1 + r() * .95, y: 1.052, z: Z - .08 - r() * .3 });
  g.add(inst(T, new T.CylinderGeometry(.045, .045, .013, 14), S({ color: 0xffc64a, metalness: .85, roughness: .25, emissive: 0x7a4a06, emissiveIntensity: .8 }), moedas));
  const papel = texPaginas(T), folha = S({ map: papel, roughness: .95 }); for (const l of [-1, 1]) { const f = M(new T.PlaneGeometry(.3, .4, 6, 1), folha, .62 + l * .15, 1.075, Z + .02), p = f.geometry.attributes.position; f.rotation.set(-Math.PI / 2, 0, Math.PI); for (let i = 0; i < p.count; i++) p.setZ(i, .035 * Math.sin((p.getX(i) / .3 + .5) * Math.PI)); f.geometry.computeVertexNormals(); }
  M(caixa(.66, .025, .44), veludo, .62, 1.056, Z + .02);
  const cera = S({ color: 0xf2e2c0, roughness: .6, emissive: 0xb06a28, emissiveIntensity: .5 }), velas = [[-2.25, .1, .26], [-2.1, -.08, .17], [-2.38, -.1, .12], [2.3, .12, .22], [2.44, -.06, .13]];
  g.add(inst(T, new T.CylinderGeometry(.045, .052, 1, 10), cera, velas.map(v => ({ x: v[0], y: 1.045 + v[2] / 2, z: Z + v[1], sy: v[2] }))));
  const mel = new T.Group(); mel.position.set(1.02, 1.045, Z + .24); g.add(mel); { const p = new T.Mesh(new T.CylinderGeometry(.085, .075, .17, 14), S({ color: 0xffa21e, roughness: .15, emissive: 0xc05a00, emissiveIntensity: .75 })); p.position.y = .085; const t = new T.Mesh(new T.CylinderGeometry(.095, .095, .03, 14), veludo); t.position.y = .185; mel.add(p, t); }
  // a capa vermelha no gancho e a vela dela (só quando a Mira não volta mais)
  const saudade = new T.Group(); g.add(saudade); { const c = new T.Mesh(geoCortina(T, .8, 1.35, 4, .05, .8, 1), veludo); c.position.set(1.86, 1.72, Z + 1.55); c.rotation.y = Math.PI; const k = new T.Mesh(new T.TorusGeometry(.06, .015, 6, 14), latao); k.position.set(1.86, 2.44, Z + 1.5); saudade.add(c, k); }

  // lanternas de mosaico, correntes, halos e chamas
  const lant = [], corr = [], bri = [], VX = leve ? 7 : 11;
  for (let i = 0; i < VX; i++) { const x = -3.6 + 7.2 * (i + .5) / VX + (r() - .5) * .25, z = Z + (i % 2 ? .9 : -.55) + (r() - .5) * .5, y = 2.72 + r() * .55 + (Math.abs(x) < 1.1 ? .25 : 0), s = (i % 2 ? .15 : .105) + r() * .05, c = VIDROS[(i * 3 + 1) % VIDROS.length]; lant.push({ x, y, z, sx: s, sy: s * 1.25, sz: s, c: new T.Color(c).multiplyScalar(1.15) }); corr.push({ x, y: (y + 5.2) / 2, z, sy: 5.2 - y - s }); bri.push({ x, y, z, c: new T.Color(c).multiplyScalar(.34), t: s * 8 }); }
  g.add(inst(T, new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ map: texMosaico(T), toneMapped: false }), lant), inst(T, new T.CylinderGeometry(.008, .008, 1, 4), new T.MeshBasicMaterial({ color: 0x3a2814 }), corr), inst(T, new T.ConeGeometry(.13, .1, 8), latao, lant.map(l => ({ x: l.x, y: l.y + l.sy + .02, z: l.z, s: l.sx / .16 }))));
  bri.push({ x: .42, y: 2.1, z: 14.6, c: 0x4a2408, t: 4.2 });
  for (const v of velas) { bri.push({ x: v[0], y: 1.045 + v[2] + .07, z: Z + v[1], c: 0xffb060, t: .3, f: 1 }); bri.push({ x: v[0], y: 1.2 + v[2], z: Z + v[1], c: 0x5a2c0c, t: 1.5 }); }
  for (const p of potes) if (r() < .7) bri.push({ x: p.x, y: p.y, z: p.z - .1, c: new T.Color(p.c).multiplyScalar(.2), t: .55 });
  const bp = brilhos(T, bri); g.add(bp);
  // o varal: cordas vermelhas e páginas
  const cordas = [[[-3.5, 3.5, Z + 1.0], [3.5, 3.35, Z + 1.2], .22], [[-3.4, 3.1, Z + 1.9], [3.4, 3.2, Z + 1.7], .2], [[-4.3, 4.0, Z - 1.3], [4.3, 3.9, Z - .9], .26], [[-4.5, 3.3, Z + 2.4], [4.5, 3.4, Z + 2.5], .16]], pag = [], fio = [];
  cordas.forEach(([a, b, f], q) => { const n = leve ? 9 : 14, P = corda(a, b, f, n); for (let i = 0; i < n; i++) { const [x0, y0, z0] = P[i], [x1, y1, z1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0, z1 - z0); fio.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rz: Math.atan2(y1 - y0, x1 - x0), ry: -Math.atan2(z1 - z0, x1 - x0), sx: L, sy: .014, sz: .014 }); if (i && !(q === 0 && Math.abs(x0) < .75) && r() < .9) { const s = .36 + r() * .14; pag.push({ x: x0, y: y0 - .01, z: z0, s, ry: Math.PI + (r() - .5) * .7, rz: (r() - .5) * .12 }); } } });
  for (let i = pag.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [pag[i], pag[j]] = [pag[j], pag[i]]; }
  const mp = matPagina(T, papel), paginas = inst(T, geoPagina(T), mp, pag); paginas.frustumCulled = false; g.add(paginas, inst(T, caixa(1, 1, 1), new T.MeshBasicMaterial({ color: 0xa01826 }), fio));

  /* --- a página que volta para casa --- */
  const uq = { uT: { value: 0 }, uQ: { value: 0 }, uMap: { value: papel }, uB: mp.userData.u.uBranco };
  const solta = new T.Mesh(new T.PlaneGeometry(.42, .54, 10, 12), new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false, uniforms: uq,
    vertexShader: 'uniform float uT;varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=sin(uv.y*4.+uT*6.)*.03+sin(uv.x*3.+uT*4.)*.02;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform float uT,uQ,uB;uniform sampler2D uMap;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
      'void main(){float b=v.y*.85+n(v*7.)*.32+n(v*19.)*.1-uQ*1.45;if(b<0.)discard;vec3 c=mix(texture2D(uMap,v*.5).rgb,vec3(.86,.78,.62),uB);float e=exp(-b*16.),cz=exp(-b*6.);c=mix(c,vec3(.10,.04,.02),cz*.9)+vec3(1.,.38,.08)*e*2.2+vec3(1.,.85,.5)*exp(-b*46.)*1.8;gl_FragColor=vec4(c,1.);}'
  })); solta.visible = false; solta.renderOrder = 7; g.add(solta);
  const NF = leve ? 70 : 140, fp = new Float32Array(NF * 3), fd = new Float32Array(NF * 4), fg = new T.BufferGeometry(); for (let i = 0; i < NF; i++) { fd.set([r() * TAU, r(), r(), r()], i * 4); } fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('d', new T.BufferAttribute(fd, 4));
  const uf = { uK: { value: 0 }, uEsc: { value: 720 }, uC: { value: new T.Color(0xffc060) }, uModo: { value: 0 } };
  const fagulhas = new T.Points(fg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: uf,
    vertexShader: 'attribute vec4 d;uniform float uK,uEsc,uModo;varying float a;void main(){float l=clamp((uK-d.z*.45)/(.35+d.w*.35),0.,1.);vec3 p;if(uModo<.5){float R=.05+.22*d.y+l*.35;p=vec3(cos(d.x+l*3.)*R,(d.w-.5)*.5+l*(1.1+d.y*1.3),sin(d.x+l*3.)*R);}else{float R=.1+l*(.45+d.y*.5);p=vec3(cos(d.x)*R,(d.w-.5)*1.1*l+(d.y-.5)*.3,sin(d.x)*R*.6);}a=(1.-l)*step(.001,l);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=(.014+.03*d.w)*uEsc*projectionMatrix[1][1]*.5/max(.1,-v.z);}',
    fragmentShader: 'uniform vec3 uC;varying float a;void main(){float r=length(gl_PointCoord*2.-1.);float k=exp(-r*r*4.)*a;if(k<.01)discard;gl_FragColor=vec4(mix(uC,vec3(1.),exp(-r*r*14.)*.7)*k*1.6,1.);}'
  })); fagulhas.frustumCulled = false; fagulhas.visible = false; fagulhas.renderOrder = 8; g.add(fagulhas);
  const alma = brilhos(T, [{ x: 0, y: 0, z: 0, c: 0xffd890, t: .7 }, { x: 0, y: 0, z: 0, c: 0xffffff, t: .22 }]); alma.visible = false; g.add(alma);

  /* --- vitrine: o item escolhido gira em cima da toalha --- */
  const V = BALCAO.vitrine, vit = new T.Group(); vit.position.set(...V); g.add(vit);
  const anelU = { uT: { value: 0 }, uC: { value: new T.Color(0xffc463) }, uK: { value: 0 } };
  const anel = new T.Mesh(new T.PlaneGeometry(1.15, 1.15), new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: anelU, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uT,uK;uniform vec3 uC;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x);float l=exp(-pow((r-.78)*40.,2.))+.7*exp(-pow((r-.62)*55.,2.))*step(.0,sin(a*3.+uT*.8));float m=exp(-pow((r-.70)*22.,2.))*step(.55,fract((a/6.28318+uT*.03)*16.))*.8;float e=exp(-r*r*3.)*.28*(1.-smoothstep(.8,1.,r));gl_FragColor=vec4(uC*(l+m+e)*uK,1.);}'
  })); anel.rotation.x = -Math.PI / 2; anel.position.set(V[0], 1.062, V[2]); g.add(anel);
  const emblema = new T.Group(), discoMat = new T.MeshBasicMaterial({ transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false }), disco = new T.Mesh(new T.CircleGeometry(.4, 40), discoMat);
  const aroM = new T.MeshBasicMaterial({ color: 0xffc463, toneMapped: false }), aros = [.45, .52].map((R, i) => { const a = new T.Mesh(new T.TorusGeometry(R, i ? .006 : .012, 6, 60, i ? 4.6 : TAU), aroM); emblema.add(a); return a; }); emblema.add(disco); emblema.visible = false; emblema.scale.setScalar(.8); vit.add(emblema);
  let atual = null, prox = null, fase = 1, tag = '';
  const texIcones = new Map();

  const st = { t: 0, compra: -1, brinde: -1, balanco: 0, total: pag.length };
  const api = {
    grupo: g, total: pag.length,
    /** quem: id de quem atende; branco 0/1: tinta apagada; visiveis: páginas no varal. */
    estado({ quem, branco, visiveis, saudade: sd, mel: comMel = true }) { mp.userData.u.uBranco.value = branco ? .82 : 0; paginas.count = Math.max(4, Math.min(pag.length, visiveis | 0)); saudade.visible = !!sd; mel.visible = comMel; api.quem = quem; },
    /** Mostra uma arma (Object3D já clonado) ou um poder (svg do ícone). A troca encolhe o antigo e cresce o novo. */
    mostra(id, { modelo = null, svg = '', cor = 0xffc463 } = {}) {
      if (id === tag) return false; tag = id; prox = { modelo, svg, cor, id }; fase = Math.min(fase, 0) || 0; if (!atual) fase = 0; st.trocando = true; return true;
    },
    pagina() { st.compra = 0; solta.visible = true; uq.uQ.value = 0; },
    faisca(cor) { uf.uC.value.set(cor); uf.uModo.value = 1; fagulhas.position.set(...V); fagulhas.visible = true; st.brinde = 0; },
    vitrineVisivel(v) { vit.visible = anel.visible = v; },
    tick(dt, altura = 720) {
      st.t += dt; const t = st.t; mp.userData.u.uT.value = uv.uT.value = t; bp.material.uniforms.uT.value = t; bp.material.uniforms.uEsc.value = alma.material.uniforms.uEsc.value = uf.uEsc.value = altura; anelU.uT.value = t;
      st.balanco *= Math.exp(-dt * 1.1); braco.rotation.z = Math.sin(t * .7) * .03 + Math.sin(t * 5.2) * st.balanco;
      // vitrine
      if (st.trocando) { fase += dt / .16; vit.scale.setScalar(Math.max(.001, 1 - fase)); if (fase >= 1) { if (atual && atual.modelo) vit.remove(atual.modelo); atual = prox; st.trocando = false; fase = 0; st.cresce = 0; emblema.visible = !!atual.svg; if (atual.modelo) vit.add(atual.modelo); else if (atual.svg) poeIcone(atual); aroM.color.set(atual.cor); anelU.uC.value.set(atual.cor); api.faisca(atual.cor); } }
      else if (st.cresce !== undefined && st.cresce < 1) { st.cresce = Math.min(1, st.cresce + dt / .42); const k = st.cresce, e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); vit.scale.setScalar(Math.max(.001, e)); }
      vit.position.y = V[1] + Math.sin(t * 1.3) * .025; anelU.uK.value += ((atual ? .85 : 0) - anelU.uK.value) * Math.min(1, dt * 5);
      if (atual) { if (atual.modelo) atual.modelo.rotation.y = Math.sin(t * .55) * 1.05; /* vai e volta: nunca fica muito tempo de perfil, onde a lâmina some */ else { emblema.rotation.y = Math.PI + Math.sin(t * .6) * .42; aros[1].rotation.z = t * .8; } }
      // página: sai da corda, para na frente de quem atende, queima e sobe
      if (st.compra >= 0) {
        const k = st.compra += dt, s = x => x * x * (3 - 2 * x), v = Math.min(1, k / .95), e = s(v), B = BALCAO.quem;
        solta.position.set(B[0] + 1.5 * (1 - e) - .34 * Math.sin(v * Math.PI), 3.0 - 1.18 * e + .22 * Math.sin(v * Math.PI), Z + 1.0 - .92 * e); solta.rotation.set(.1 * Math.sin(k * 3), Math.PI + (1 - e) * 2.4, (1 - e) * .8 + Math.sin(k * 2.2) * .07); uq.uT.value = k;
        const q = Math.max(0, (k - 1.15) / 1.5); uq.uQ.value = Math.min(1, q); if (q > 0 && !fagulhas.userData.p) { fagulhas.userData.p = 1; st.brinde = -1; uf.uC.value.set(0xff9a3a); uf.uModo.value = 0; fagulhas.position.copy(solta.position); fagulhas.visible = true; }
        if (q > 0) { uf.uK.value = Math.min(1.3, q * .95); const a = Math.max(0, q - .35) / 1.1; alma.visible = a > 0; alma.position.set(solta.position.x + Math.sin(a * 5) * .16, solta.position.y + a * a * 3.4, solta.position.z); alma.material.uniforms.uT.value = t; alma.material.uniforms.uF.value = Math.min(1, a * 5) * (1 - s(Math.min(1, Math.max(0, a - .55) / .45))); }
        if (k > 3.6) { st.compra = -1; solta.visible = fagulhas.visible = alma.visible = false; fagulhas.userData.p = 0; }
      }
      if (st.brinde >= 0) { st.brinde += dt * 1.25; uf.uK.value = st.brinde; if (st.brinde > 1.25) { st.brinde = -1; if (st.compra < 0) fagulhas.visible = false; } }
    },
    pesa() { st.balanco = .16; },
    report: () => ({ tag, trocando: !!st.trocando, compra: st.compra, paginas: paginas.count, total: pag.length, quem: api.quem, emblema: emblema.visible, modelo: !!(atual && atual.modelo) })
  };
  function poeIcone(a) {
    let tx = texIcones.get(a.id);
    if (!tx) { const c = document.createElement('canvas'); c.width = c.height = 320; tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; texIcones.set(a.id, tx); const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 320, 320); tx.needsUpdate = true; }; im.src = a.img || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }
    discoMat.map = tx; discoMat.needsUpdate = true;
  }
  return api;
}

/* ================= POR FORA ================= */
/** Capela meio enterrada na mata: fachada de pedra, cortina acesa por dentro, toldo, varal entre postes e espadas fincadas. +Z = frente. */
export function criaEntrada(T, { leve = false, altura = () => 0 } = {}) {
  const g = new T.Group(); g.name = 'Relicario470'; const r = sorte(91), S = o => new T.MeshStandardMaterial(o);
  const pedra = S({ map: texPedra(T, [.42, .42]), roughness: .95 }), madeira = S({ map: texMadeira(T, [88, 56, 36]), roughness: .9 }), latao = S({ color: 0xd9a548, metalness: .8, roughness: .35, emissive: 0x4a2a06, emissiveIntensity: .5 });
  const veludo = S({ color: 0x9c1626, roughness: .88, side: T.DoubleSide, emissive: 0x2a0306, emissiveIntensity: .8 });
  const M = (geo, m, x, y, z, ry = 0, som = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = som && !leve; o.receiveShadow = true; g.add(o); return o; };
  // fachada com arco ogival recortado
  const F = new T.Shape(); F.moveTo(-3.1, -.6); F.lineTo(-3.1, 3.0); F.lineTo(-2.5, 3.45); F.lineTo(-1.7, 4.3); F.lineTo(0, 5.7); F.lineTo(1.7, 4.3); F.lineTo(2.5, 3.45); F.lineTo(3.1, 3.0); F.lineTo(3.1, -.6);
  const ogiva = (s, w, h, y0) => { s.moveTo(-w, y0); s.lineTo(-w, y0 + h * .52); s.quadraticCurveTo(-w * .92, y0 + h * .86, 0, y0 + h); s.quadraticCurveTo(w * .92, y0 + h * .86, w, y0 + h * .52); s.lineTo(w, y0); s.lineTo(-w, y0); return s; };
  F.holes.push(ogiva(new T.Path(), 1.05, 2.95, -.02)); { const o = new T.Path(); o.absarc(0, 4.05, .52, 0, TAU, true); F.holes.push(o); }
  M(new T.ExtrudeGeometry(F, { depth: 1.1, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 2, curveSegments: 14 }), pedra, 0, 0, 1.2);
  // nave: o corpo da capela some para dentro do morro, com telhado de laje coberto de musgo
  { const N = new T.Shape(); N.moveTo(-2.75, -.6); N.lineTo(-2.75, 2.75); N.lineTo(0, 5.25); N.lineTo(2.75, 2.75); N.lineTo(2.75, -.6); M(new T.ExtrudeGeometry(N, { depth: 4.3, bevelEnabled: false }), pedra, 0, 0, -3.15);
    const musgo = S({ map: texPedra(T, [.8, .8]), color: 0x6f8a4e, roughness: 1 }), L = Math.hypot(3.15, 2.86); for (const l of [-1, 1]) { const t = M(new T.BoxGeometry(L, .2, 4.4), musgo, l * 1.52, 4.0, -1.05); t.rotation.z = -l * Math.atan2(2.86, 3.15); } M(new T.BoxGeometry(.4, .24, 4.4), S({ color: 0x8a8068, roughness: .9 }), 0, 5.42, -1.05); }
  M(new T.PlaneGeometry(2.7, 3.4), new T.MeshBasicMaterial({ color: 0x12040a }), 0, 1.5, 1.22, 0, false);
  // moldura do arco, degraus, contrafortes
  const mold = ogiva(new T.Shape(), 1.28, 3.24, -.02); mold.holes.push(ogiva(new T.Path(), 1.03, 2.93, -.02)); M(new T.ExtrudeGeometry(mold, { depth: .26, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 14 }), S({ color: 0xa89a7e, roughness: .9 }), 0, 0, 2.2);
  for (const [w, y, z] of [[3.0, .03, 3.35], [2.7, .12, 2.95]]) M(new T.BoxGeometry(w, .2, .8), pedra, 0, y, z);
  for (const x of [-3.0, 3.0]) { M(new T.BoxGeometry(.8, 3.5, 1.6), pedra, x, 1.3, 1.9); const c = M(new T.ConeGeometry(.62, .9, 4), pedra, x, 3.45, 1.9, Math.PI / 4); c.scale.z = 1.3; }
  // cortina acesa: a luz de dentro vaza pelas dobras
  const ut = { uT: { value: 0 }, uNoite: { value: 0 } };
  M(geoCortina(T, 2.5, 3.0, 8, .06), new T.ShaderMaterial({ toneMapped: false, uniforms: ut, side: T.DoubleSide, vertexShader: 'varying vec2 v;varying vec3 n;void main(){v=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT,uNoite;varying vec2 v;varying vec3 n;void main(){float d=abs(normalize(n).x),f=exp(-pow((v.x-.5)*30.,2.))*smoothstep(1.,.7,v.y),b=.5+.5*sin(v.x*44.);float l=.55+.12*sin(uT*2.1)+.06*sin(uT*7.3);vec3 c=mix(vec3(.62,.05,.07),vec3(.22,.01,.03),d);c*=.45+.75*pow(1.-v.y,.7)*l*(.7+uNoite*.5);c+=vec3(1.,.55,.16)*f*l*1.4;float br=exp(-pow((v.y-.07)*60.,2.))+exp(-pow((v.y-.1)*110.,2.));c+=vec3(.85,.55,.16)*br*.7;gl_FragColor=vec4(c,1.);}' }), 0, 1.42, 1.85, 0, false);
  // olho de vitral
  M(new T.CircleGeometry(.54, 40), new T.ShaderMaterial({ toneMapped: false, uniforms: ut, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT;varying vec2 v;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){float r=length(v),a=(atan(v.y,v.x)+3.14159)/6.28318*8.,id=floor(a)+(r<.45?0.:9.),f=fract(a);float l=smoothstep(0.,.09,f)*smoothstep(1.,.91,f)*smoothstep(0.,.05,abs(r-.45));float k=h(id+2.);vec3 c=k<.3?vec3(.95,.12,.14):k<.55?vec3(1.,.62,.16):k<.8?vec3(.12,.72,.68):vec3(.45,.24,.95);if(r<.16)c=vec3(1.,.9,.6);gl_FragColor=vec4(c*l*(.8+.15*sin(uT*1.4+id)),1.);}' }), 0, 4.05, 2.1, 0, false);
  { const a = M(new T.TorusGeometry(.56, .06, 8, 36), latao, 0, 4.05, 2.34); a.castShadow = false; }
  // toldo de pano sobre dois postes
  { const w = 5.4, d = 2.7, t = new T.PlaneGeometry(w, d, 24, 10), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = (p.getY(i) + d / 2) / d, u = x / w * 2; p.setXYZ(i, x, 2.62 + k * .72 - Math.sin(k * Math.PI) * .2 - (1 - Math.abs(u)) * (1 - k) * .16 + Math.cos(u * 9) * .03 * (1 - k), 2.45 + (1 - k) * d); } t.computeVertexNormals(); M(t, veludo, 0, .35, 0);
    const b = new T.PlaneGeometry(w, .42, 60, 2), q = b.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), u = x / w * 2, k = (q.getY(i) + .21) / .42; q.setXYZ(i, x, 2.62 - (1 - Math.abs(u)) * .16 + Math.cos(u * 9) * .03 - (1 - k) * (.26 + .14 * Math.abs(Math.sin(x * 3.5))), 5.16); } b.computeVertexNormals(); M(b, S({ color: 0xd9a548, roughness: .7, side: T.DoubleSide, emissive: 0x3a1c04 }), 0, .35, 0); }
  // postes, varal, lanternas
  const postes = [[-2.7, 5.1, 3.1], [2.7, 5.1, 3.1], [-6.2, 6.6, 3.4], [6.2, 6.4, 3.4]], tr = [];
  for (const [x, z, h] of postes) tr.push({ x, y: h / 2 - .2 + altura(x, z), z, sy: h + .4, ry: r() * 6, rz: (r() - .5) * .05 });
  g.add(inst(T, new T.CylinderGeometry(.075, .1, 1, 8), madeira, tr, !leve));
  const topo = i => [postes[i][0], postes[i][2] - .15 + altura(postes[i][0], postes[i][1]), postes[i][1]], linhas = [[topo(2), topo(0), .3], [topo(1), topo(3), .3], [topo(2), [-3.0, 3.6, 2.6], .35], [topo(3), [3.0, 3.6, 2.6], .35]], pag = [], fio = [], lant = [], bri = [];
  linhas.forEach(([a, b, f], q) => { const n = 7, P = corda(a, b, f, n); for (let i = 0; i < n; i++) { const [x0, y0, z0] = P[i], [x1, y1, z1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0); fio.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, ry, rz: Math.asin((y1 - y0) / L), sx: L, sy: .016, sz: .016 }); if (!i) continue; if (i === 3) { const c = VIDROS[(q * 2 + 1) % VIDROS.length]; lant.push({ x: x0, y: y0 - .32, z: z0, sx: .17, sy: .22, sz: .17, c: new T.Color(c).multiplyScalar(1.1) }); bri.push({ x: x0, y: y0 - .32, z: z0, c: new T.Color(c).multiplyScalar(.3), t: 1.5 }); } else pag.push({ x: x0, y: y0, z: z0, s: .5 + r() * .12, ry: ry + (r() - .5) * .5 }); } });
  for (const x of [-1.75, 1.75]) { lant.push({ x, y: 2.35, z: 3.7, sx: .19, sy: .25, sz: .19, c: new T.Color(0xffa84a).multiplyScalar(1.1) }); bri.push({ x, y: 2.35, z: 3.7, c: 0x6a3410, t: 1.9 }); }
  const mp = matPagina(T, texPaginas(T)); g.add(inst(T, geoPagina(T), mp, pag), inst(T, new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0x8c1622 }), fio), inst(T, new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ map: texMosaico(T), toneMapped: false }), lant));
  const bp = brilhos(T, bri); g.add(bp);
  // espadas fincadas de quem não voltou, e bugigangas na porta
  const E = []; for (const [x, z] of [[-4.3, 3.4], [-4.9, 4.4], [-3.9, 5.0], [4.2, 3.6], [5.0, 4.3], [4.4, 5.2], [-5.5, 2.6], [5.6, 2.7]]) E.push({ x, z, y: altura(x, z), rz: (r() - .5) * .34, rx: (r() - .5) * .34, ry: r() * 6 });
  const peca = (geo, m, dy) => { const o = new T.Object3D(), f = new T.InstancedMesh(geo, m, E.length), q = new T.Matrix4().makeTranslation(0, dy, 0); E.forEach((e, i) => { o.position.set(e.x, e.y, e.z); o.rotation.set(e.rx, e.ry, e.rz); o.updateMatrix(); f.setMatrixAt(i, o.matrix.clone().multiply(q)); }); f.castShadow = !leve; g.add(f); };
  const aco = S({ color: 0x9aa2ad, roughness: .4, metalness: .75 }); peca(new T.BoxGeometry(.09, 1.25, .025), aco, .52); peca(new T.BoxGeometry(.42, .06, .07), latao, 1.15); peca(new T.CylinderGeometry(.03, .035, .32, 6), madeira, 1.33);
  for (const [x, z, s, a] of [[-2.35, 3.9, .62, .3], [-2.95, 3.55, .5, .9], [2.5, 3.85, .55, -.4]]) M(new T.BoxGeometry(s, s, s), madeira, x, s / 2 - .04 + altura(x, z), z, a);
  return {
    grupo: g, postes,
    colisores: [{ x: 0, z: .4, hx: 3.4, hz: 2.35, h: 4.6 }, ...postes.map(p => ({ x: p[0], z: p[1], r: .16, h: 3 })), { x: -2.6, z: 3.75, r: .55, h: 1 }, { x: 2.5, z: 3.85, r: .42, h: 1 }],
    branco(v) { mp.userData.u.uBranco.value = v ? .82 : 0; },
    tick(dt, noite, h) { ut.uT.value += dt; ut.uNoite.value = noite; mp.userData.u.uT.value = ut.uT.value; bp.material.uniforms.uT.value = ut.uT.value; bp.material.uniforms.uEsc.value = h; bp.material.uniforms.uF.value = .35 + noite * .75; }
  };
}
