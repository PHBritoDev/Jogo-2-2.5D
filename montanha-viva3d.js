/**
 * Mod 461 (B12) — grama e rocha das montanhas.
 *
 * As encostas eram só cor de vértice (uma amostra a cada 2–5 m) com um chiado por cima: de perto, plástico verde; de longe,
 * manchas cinza. Aqui a mesma malha ganha, por pixel:
 *  - grama em duas escalas (tufos de perto, manchas de sol e sombra de longe), sem repetição visível;
 *  - rocha nas partes íngremes, projetada de lado (triplanar), com camadas, fendas e musgo onde a chuva para;
 *  - a divisa entre as duas recortada pela própria textura, como grama que escorre pela pedra.
 * O relevo, a colisão e as cores regionais (lama, neve, trilha) continuam vindo do jogo.
 *
 * Custo: 1 textura de 512² compartilhada (assets/montanha-viva.webp). A rocha só é lida onde a encosta é íngreme.
 */
let pecas = null;
/** R = rocha, G = grama, B = manchas largas. Feita por tools/textura-montanha.cjs. */
function texturas(THREE, low) {
  if (pecas) return pecas;
  const px = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); px.needsUpdate = true; // até a imagem chegar: cinza neutro
  pecas = { mapa: { value: px } };
  new THREE.TextureLoader().load('./assets/montanha-viva.webp', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = low ? 2 : 8; t.name = 'montanha-viva'; pecas.mapa.value = t; }, undefined, () => {});
  return pecas;
}

const COR = `
  vec3 mvN = normalize(vMvN); float mvI = 1. - clamp(mvN.y, 0., 1.);
  float mvD = length(vViewPosition), mvPerto = 1. - smoothstep(26., 90., mvD);
  vec4 mvA = texture2D(uMvMapa, vMvP.xz * .0093), mvB = texture2D(uMvMapa, vMvP.zx * .031 + .37);
  float mvMancha = mvA.b * .62 + mvB.b * .38;
  float mvR = 0., mvAlt = 0., mvAltPedra = 0.;
  // --- grama ---
  float mvG1 = texture2D(uMvMapa, vMvP.xz * .19).g, mvG2 = texture2D(uMvMapa, vMvP.zx * .057 + .19).g;
  float mvFio = mix(mvG2, mvG1, .35 + .4 * mvPerto);
  float mvVerde = smoothstep(.0, .05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
  vec3 mvGrama = diffuseColor.rgb * (.5 + 1.02 * mvFio) * (.7 + .64 * mvMancha);
  mvGrama = mix(mvGrama, mvGrama * vec3(1.34, 1.14, .62), smoothstep(.5, .72, mvMancha) * .5 * mvVerde);   // capim dourado de sol
  mvGrama = mix(mvGrama, mvGrama * vec3(.66, .9, .86), smoothstep(.46, .28, mvMancha) * .55 * mvVerde);    // baixio úmido
  mvAlt = mvFio * .05;
  // --- rocha ---
  float mvLim = mvI + (mvMancha - .5) * .2 + (mvFio - .45) * .05;
  // Mod 530: a escala da pedra pula de 3 em 3 com a distância: a variação da posição é medida aqui fora, senão a nitidez erra no pulo.
  vec3 mvDx = dFdx(vMvP), mvDy = dFdy(vMvP);
  if (mvLim > .2) {
    vec2 xx = mvDx.zy * vec2(1., .82), xy = mvDy.zy * vec2(1., .82), zx = mvDx.xy * vec2(1., .82), zy = mvDy.xy * vec2(1., .82);
    // a escala acompanha a distância (passos de 3×): perto há lascas, longe há contrafortes, e a repetição nunca aparece
    float nv = clamp(log(max(mvD, 1.) / 22.) / 1.0986, 0., 2.999), n0 = floor(nv), k = smoothstep(.3, .9, nv - n0);
    vec2 w = pow(abs(mvN.xz) + .02, vec2(4.)); w /= w.x + w.y;
    vec2 qx = vMvP.zy * vec2(1., .82), qz = vMvP.xy * vec2(1., .82); qx += (mvB.b - .5) * 5.; qz += (mvB.b - .5) * 5.;
    float e0 = .105 * pow(3., -n0), e1 = e0 / 3.;
    float r = mix(textureGrad(uMvMapa, qx * e0 + n0 * .21, xx * e0, xy * e0).r * w.x + textureGrad(uMvMapa, qz * e0 + .37 + n0 * .21, zx * e0, zy * e0).r * w.y,
      textureGrad(uMvMapa, qx * e1 + (n0 + 1.) * .21, xx * e1, xy * e1).r * w.x + textureGrad(uMvMapa, qz * e1 + .37 + (n0 + 1.) * .21, zx * e1, zy * e1).r * w.y, k);
    float gr = w.x > w.y ? textureGrad(uMvMapa, vMvP.zy * .0047 + .11, mvDx.zy * .0047, mvDy.zy * .0047).r : textureGrad(uMvMapa, vMvP.xy * .0047 + .11, mvDx.xy * .0047, mvDy.xy * .0047).r;
    r = clamp(r * .72 + gr * .42 - .06, 0., 1.);
    mvR = smoothstep(.255, .345, mvLim + (r - .5) * .1);
    vec3 pedra = mix(vec3(.026, .027, .033), vec3(.115, .11, .104), smoothstep(.16, .46, r));
    pedra = mix(pedra, vec3(.27, .252, .222), smoothstep(.44, .76, r));
    pedra *= mix(vec3(.9, .96, 1.08), vec3(1.12, 1.02, .86), mvMancha);
    float musgo = smoothstep(.44, .62, texture2D(uMvMapa, vMvP.xz * .047 + .61).b * .6 + mvA.b * .4 + (mvN.y - .55) * .5) * smoothstep(.2, .45, r);
    pedra = mix(pedra, vec3(.052, .085, .026) * (.5 + r * 1.6), musgo * .85 * uMvMusgo);
    pedra = mix(pedra, diffuseColor.rgb * (.42 + 1.35 * r), uMvPropria);                                        // região com cor de pedra própria (cinza, vulcão)
    float claro = smoothstep(.42, .6, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)));            // neve pintada pelo relevo
    pedra = mix(pedra, diffuseColor.rgb, claro * smoothstep(.62, .4, mvI));
    mvGrama *= mix(1., .62, smoothstep(0., .5, mvR) * (1. - mvR));                                              // sombra na divisa
    mvAltPedra = (r - .35) * .045 / mix(e0, e1, k);   // pedra maior, sulco mais fundo: a luz desenha os contrafortes de longe
    diffuseColor.rgb = mix(mvGrama, pedra, mvR);
  } else diffuseColor.rgb = mvGrama;
`;
const RELEVO = `
  if (mvD < 480.) { // sulcos da pedra e tufos pegam luz
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); 
    // Mod 530: mistura a INCLINAÇÃO da grama com a da pedra. Misturando a altura, a divisa entre as duas virava um degrau de 1 m
    // ao longe, que pegava sol e desenhava uma linha clara pontilhada na serra.
    float mvK = mvR * mvR, hx = mix(dFdx(mvAlt), dFdx(mvAltPedra), mvK), hy = mix(dFdy(mvAlt), dFdy(mvAltPedra), mvK);
    vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
    vec3 g = sign(det) * (hx * r1 + hy * r2);
    normal = normalize(abs(det) * normal - g * (1. - smoothstep(240., 480., mvD)));
  }
`;
/** Veste um MeshStandardMaterial de terreno (malha no mundo, sem instâncias). `musgo` 0..1; `corPropria` 1 = a pedra usa a cor pintada no relevo. */
export function vestirMontanha(THREE, material, { low = false, musgo = 1, corPropria = 0 } = {}) {
  const u = texturas(THREE, low), prev = material.onBeforeCompile, chave = material.customProgramCacheKey(), uMusgo = { value: musgo }, uPropria = { value: corPropria };
  material.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uMvMapa = u.mapa; sh.uniforms.uMvMusgo = uMusgo; sh.uniforms.uMvPropria = uPropria;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMvP; varying vec3 vMvN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMvP = (modelMatrix * vec4(transformed, 1.)).xyz; vMvN = mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMvMapa; uniform float uMvMusgo, uMvPropria; varying vec3 vMvP; varying vec3 vMvN;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + COR);
    if (!low) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELEVO);
  };
  material.customProgramCacheKey = () => chave + '|montanha461' + (low ? 'l' : '');
  material.needsUpdate = true; return material;
}
