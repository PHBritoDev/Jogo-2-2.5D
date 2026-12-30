/**
 * Mod 508 — construção que desaba em blocos. Antes a torre (Ato IV) e o Coliseu (Ato V) afundavam inteiros no chão.
 * O modelo é refeito uma vez com cada triângulo sabendo a que bloco pertence; na placa de vídeo cada bloco solta na sua hora
 * (de baixo para cima perde o apoio, de cima cai depois), gira e para no chão. O que fica é a ruína.
 * Mod 530: o pedaço de parede não tem espessura; caído, parecia um monte de papel preto. Agora, na hora de soltar, cada bloco vira uma pedra
 * grossa com a cor do lugar de onde saiu, e a fileira de baixo fica de pé, quebrada. A pedra grande fica no meio e a pequena na beira.
 * Referência: fratura por células com tempo próprio e gravidade no vertex shader (GPU Gems 3, cap. 5 e 18; "voronoi shatter" de Houdini).
 */
const FINO = /^(OuroVelho|Contrato|Bronze|Couro|Madeira|Ferro)/;
export function criaDesabamento(T, obj, { bloco = 2.6, chao = .5, espalha = 5, monte = 1.1, corredor = null, morro = 0, semente = 508 } = {}) {
  obj.updateMatrixWorld(true); const inv = new T.Matrix4().copy(obj.matrixWorld).invert(), porMat = new Map(), M = new T.Matrix4(), MI = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), n = new T.Vector3(), inteiros = [];
  const pedra = []; obj.traverse(o => { if (o.isMesh && !o.isInstancedMesh) pedra.push(o.material); });
  const h = (a, b, c) => { let x = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791 ^ semente, 1597334677); x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  let topo = 1, raio = bloco; const lado = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, meio = (a, b) => a.map((x, i) => (x + b[i]) / 2), corta = (bloco * 1.25) ** 2;
  /** Triângulo maior que um bloco é cortado ao meio: parede inteira de uma face só também quebra. */
  function poe(L, [A, B, C], nivel) { const ab = lado(A, B), bc = lado(B, C), ca = lado(C, A), m = Math.max(ab, bc, ca);
    if (m > corta && nivel < 9) { if (m === ab) { const M = meio(A, B); poe(L, [A, M, C], nivel + 1); poe(L, [M, B, C], nivel + 1); } else if (m === bc) { const M = meio(B, C); poe(L, [A, B, M], nivel + 1); poe(L, [A, M, C], nivel + 1); } else { const M = meio(C, A); poe(L, [A, B, M], nivel + 1); poe(L, [M, B, C], nivel + 1); } return; }
    const a = Math.floor((A[0] + B[0] + C[0]) / 3 / bloco), b = Math.floor((A[1] + B[1] + C[1]) / 3 / bloco), c = Math.floor((A[2] + B[2] + C[2]) / 3 / bloco), s = h(a, b, c); topo = Math.max(topo, A[1], B[1], C[1]);
    for (const q of [A, B, C]) { L.p.push(q[0], q[1], q[2]); L.n.push(q[3], q[4], q[5]); L.u.push(q[6], q[7]); L.c.push(q[8], q[9], q[10]); L.b.push((a + .5) * bloco, (b + .5) * bloco, (c + .5) * bloco, s); } const k = a + ',' + b + ',' + c; if (!L.d.has(k)) { L.d.set(k, [(a + .5) * bloco, (b + .5) * bloco, (c + .5) * bloco, s, (A[6] + B[6] + C[6]) / 3, (A[7] + B[7] + C[7]) / 3, A[8], A[9], A[10]]); raio = Math.max(raio, Math.hypot(a * bloco, c * bloco)); } }
  obj.traverse(o => { if (!o.isMesh || !o.visible) return; inteiros.push(o); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, mat = o.isInstancedMesh ? pedra[0] || o.material : Array.isArray(o.material) ? o.material[0] : o.material;
    let L = porMat.get(mat); if (!L) porMat.set(mat, L = { p: [], n: [], u: [], c: [], b: [], d: new Map(), du: 0, dp: 0 });
    M.multiplyMatrices(inv, o.matrixWorld); for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) { MI.copy(M); if (o.isInstancedMesh) { const im = new T.Matrix4(); o.getMatrixAt(k, im); MI.multiply(im); } N.getNormalMatrix(MI);
      for (let i = 0; i + 2 < P.count; i += 3) { const tri = [0, 1, 2].map(j => { v.fromBufferAttribute(P, i + j).applyMatrix4(MI); n.fromBufferAttribute(Q, i + j).applyMatrix3(N).normalize(); return [v.x, v.y, v.z, n.x, n.y, n.z, U ? U.getX(i + j) : 0, U ? U.getY(i + j) : 0, C ? C.getX(i + j) : 1, C ? C.getY(i + j) : 1, C ? C.getZ(i + j) : 1]; }); L.du += Math.hypot(tri[1][6] - tri[0][6], tri[1][7] - tri[0][7]); L.dp += Math.hypot(tri[1][0] - tri[0][0], tri[1][1] - tri[0][1], tri[1][2] - tri[0][2]); poe(L, tri, 0); } } });
  const g = new T.Group(), uT = { value: 0 }, novos = [], f = x => Number(x).toFixed(3); g.visible = false; g.position.copy(obj.position); g.quaternion.copy(obj.quaternion); g.scale.copy(obj.scale);
  const DECL = 'attribute vec4 aBloco;uniform float uCai;mat3 dbR(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}\n';
  const CONTA = `float dbS=aBloco.w,dbB=fract(dbS*57.3),dbY=max(0.,aBloco.y-${f(chao)});float dbResto=dbB*${f(monte)}*(1.+${f(morro)}*exp(-dot(aBloco.xz,aBloco.xz)/${f((raio * .55) ** 2)}))${corredor ? `-4.*step(abs(aBloco.z),${f(corredor.meia)})*step(${f(corredor.de)},abs(aBloco.x))` : ''};float dbQ=max(.01,aBloco.y-dbResto);
float dbT0=dbS*.7+.9*(1.-exp(-dbY*.06))+.55*fract(dbS*13.7);float dbTT=max(0.,uCai-dbT0);float dbD=min(dbQ,7.*dbTT*dbTT);float dbPe=step(aBloco.y,${f(chao + bloco * (morro ? 2.9 : 2.3))})*step(${f(raio * .55)},length(aBloco.xz))${corredor ? `*(1.-step(abs(aBloco.z),${f(corredor.meia + bloco)}))` : ''};float dbK=step(.01,dbY)*(1.-dbPe)*dbD/dbQ;vec2 dbF=normalize(aBloco.xz+vec2(.01));vec3 dbE=normalize(vec3(dbF.y,.25*(dbB-.5),-dbF.x));mat3 dbM=dbR(dbE,dbK*(dbS-.35)*4.6);`;
  // o que fica de pé termina em degraus de pedra arrancada, e não em pontas de triângulo
  const alto = chao + bloco * (morro ? 1.5 : .9), QUEBRA = `if(dbV.w>.5){vec2 q=floor(dbV.xz/.8);float a=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453),l=sin(dbV.x*.31+dbV.z*.17)*.5+sin(dbV.z*.43-dbV.x*.23)*.5;if(floor(dbV.y/.42)*.42>${f(alto)}+l*${f(bloco * .75)}+(a-.5)*1.1)discard;}`;
  const brilha = m => m.transparent || m.isMeshBasicMaterial || m.emissive && m.emissiveIntensity * Math.max(m.emissive.r, m.emissive.g, m.emissive.b) > .3;
  for (const [mat, L] of porMat) { const geo = new T.BufferGeometry(), conta = brilha(mat) && !FINO.test(mat.name) ? CONTA.replace('(1.-dbPe)', '1.') : CONTA; for (const [k, a, s] of [['position', L.p, 3], ['normal', L.n, 3], ['uv', L.u, 2], ['color', L.c, 3], ['aBloco', L.b, 4]]) geo.setAttribute(k, new T.Float32BufferAttribute(a, s));
    const m = mat.clone(), antes = mat.onBeforeCompile, chave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; m.side = T.DoubleSide; m.onBeforeCompile = (s, r) => { antes && antes.call(mat, s, r); s.uniforms.uCai = uT;
      s.vertexShader = DECL + s.vertexShader.replace('#include <beginnormal_vertex>', conta + '\n#include <beginnormal_vertex>\nobjectNormal=dbM*objectNormal;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed=aBloco.xyz+dbM*(transformed-aBloco.xyz)${FINO.test(mat.name) ? '' : '*(1.-smoothstep(0.,.02,dbK))'};transformed.y-=dbK*dbQ;transformed.xz+=dbF*dbK*(dbS-.25)*${f(espalha)};dbV=vec4(position,dbPe*step(.02,uCai));`);
      s.vertexShader = 'varying vec4 dbV;\n' + s.vertexShader; s.fragmentShader = 'varying vec4 dbV;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
${QUEBRA}`); };
    m.customProgramCacheKey = () => 'desaba538' + brilha(mat) + FINO.test(mat.name) + chave + bloco + espalha + monte + (corredor ? 'c' : ''); const e = new T.Mesh(geo, m); e.frustumCulled = false; e.receiveShadow = true; g.add(e); novos.push(e); }
  // as pedras: uma por bloco, com a mesma conta de queda
  const lasca = pedraQuebrada(T, h), pedras = [];
  for (const [mat, L] of porMat) {
    if (!L.d.size || brilha(mat) || FINO.test(mat.name)) continue; // vidro e luz só apagam; ouro, papel e madeira caem como são
    const lista = [...L.d.values()].flatMap(d => [d, ...[1, 2].map(k => { const s = h(Math.round(d[0] * 7) + k, Math.round(d[1] * 5), Math.round(d[2] * 3)); return [d[0] + (s - .5) * bloco * 1.6, d[1], d[2] + (h(k, Math.round(d[0]), Math.round(d[2])) - .5) * bloco * 1.6, s, ...d.slice(4), 1]; })]), geo = new T.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color']) geo.setAttribute(k, lasca.getAttribute(k)); geo.instanceCount = lista.length;
    geo.setAttribute('aBloco', new T.InstancedBufferAttribute(new Float32Array(lista.flatMap(d => d.slice(0, 4))), 4)); geo.setAttribute('aFoto', new T.InstancedBufferAttribute(new Float32Array(lista.flatMap(d => d.slice(4, 6))), 2)); geo.setAttribute('aCor', new T.InstancedBufferAttribute(new Float32Array(lista.flatMap(d => d.slice(6, 9))), 3)); geo.setAttribute('aLasca', new T.InstancedBufferAttribute(new Float32Array(lista.map(d => d[9] || 0)), 1));
    const m = mat.clone(), antes = mat.onBeforeCompile, chave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; m.vertexColors = true; m.side = T.FrontSide;
    m.onBeforeCompile = (s, r) => { antes && antes.call(mat, s, r); s.uniforms.uCai = uT; const GIRO = 'mat3 dbG=dbM*dbR(normalize(vec3(fract(dbS*31.7)-.5,fract(dbS*91.3)-.5,fract(dbS*17.1)-.5)+.001),dbS*37.);';
      s.vertexShader = 'attribute vec2 aFoto;attribute vec3 aCor;attribute float aLasca;' + DECL + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv=aFoto+(vMapUv-.5)*${f(L.dp ? L.du / L.dp * bloco * .8 : .05)};\n#endif\n`).replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=aCor;')
        .replace('#include <beginnormal_vertex>', CONTA + GIRO + '\n#include <beginnormal_vertex>\nobjectNormal=dbG*objectNormal;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat dbL=length(aBloco.xz)/${f(raio)},dbZ=${f(bloco)}*(.34+.62*dbB*dbB+.2*(1.-clamp(dbL,0.,1.)))*smoothstep(0.,.02,dbK);\nvec3 dbJ=vec3(.8+.75*fract(dbS*71.3),.5+.5*fract(dbS*43.9),.7+.6*fract(dbS*29.7));dbZ*=mix(1.,.16+.22*dbB,aLasca);\ntransformed=aBloco.xyz+dbG*(transformed*dbJ*dbZ);transformed.y-=dbK*dbQ;transformed.xz+=dbF*dbK*(dbS-.25+aLasca*.3*fract(dbS*7.7))*${f(espalha)};transformed.y-=aLasca*dbK*dbResto*step(.5,dbL)*.9;`); };
    m.customProgramCacheKey = () => 'pedra530' + chave + bloco + espalha + monte + morro + raio + (corredor ? 'c' : ''); const e = new T.Mesh(geo, m); e.frustumCulled = false; e.castShadow = e.receiveShadow = true; e.name = 'pedras-da-ruina'; g.add(e); pedras.push(e); novos.push(e); }
  return { g, topo, raio, pedras, tempo: 1.7 + Math.sqrt(topo / 7) + .6, get t() { return uT.value; },
    /** Troca o modelo inteiro pelos blocos e começa a cair. pronto = true mostra a ruína já no chão. */
    cai(pronto = false) { uT.value = pronto ? 99 : 0; g.visible = true; for (const o of inteiros) o.visible = false; }, passo(dt) { uT.value += dt; return uT.value < this.tempo; },
    solta() { for (const e of novos) { e.geometry.dispose(); e.material.dispose(); } g.removeFromParent(); for (const o of inteiros) o.visible = true; } };
}
/** Pedra lascada: caixa com os cantos comidos e as faces tortas, cada face com a sua luz. */
function pedraQuebrada(T, h) {
  const b = new T.BoxGeometry(1, 1, 1, 2, 2, 2).toNonIndexed(), p = b.attributes.position, c = new Float32Array(p.count * 3), v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = [v.x, v.y, v.z].map(x => Math.round(x * 2)), canto = Math.abs(k[0]) + Math.abs(k[1]) + Math.abs(k[2]);
    v.multiplyScalar(canto === 3 ? .9 : canto === 2 ? .98 : 1.02); v.x += (h(k[0], k[1], k[2]) - .5) * .3; v.y += (h(k[2], k[0], k[1]) - .5) * .3; v.z += (h(k[1], k[2], k[0]) - .5) * .3; p.setXYZ(i, v.x, v.y, v.z); }
  b.computeVertexNormals(); for (let i = 0; i < p.count; i += 3) { const l = .72 + .34 * h(i, 7, 3); for (let j = 0; j < 9; j++) c[i * 3 + j] = l; }
  b.setAttribute('color', new T.BufferAttribute(c, 3)); return b;
}
