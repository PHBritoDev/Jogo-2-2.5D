/**
 * Capim do Vale do Entardecer — malha e resposta ao sol baixo.
 * Três lâminas cruzadas, não indexadas (a mesma ordem usada por jornada-world3d.js).
 * As normais são as da face: um sol rente ao horizonte acende a lâmina que o encara
 * e deixa a de perfil mais escura. Normais achatadas em +Y fariam todas receberem
 * só a componente vertical do sol (quase zero no fim da tarde).
 */

export function journeyGrassPositions() {
  const p = [];
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI / 3, cx = Math.cos(a) * 0.5, sz = Math.sin(a) * 0.5;
    p.push(-cx, 0, -sz, cx, 0, sz, cx, 1, sz, -cx, 0, -sz, cx, 1, sz, -cx, 1, -sz);
  }
  return p;
}

export function journeyGrassUVs() {
  const u = [];
  for (let k = 0; k < 3; k++) u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  return u;
}

export function journeyGrassNormals(positions = journeyGrassPositions()) {
  const n = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 9) {
    const ax = positions[i], ay = positions[i + 1], az = positions[i + 2];
    const bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5];
    const cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];
    let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
    let ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    let nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    for (let v = 0; v < 3; v++) {
      n[i + v * 3] = nx;
      n[i + v * 3 + 1] = ny;
      n[i + v * 3 + 2] = nz;
    }
  }
  return n;
}

/** Cartão fino, duas faces: |N·L|. */
export function doubleSidedLambert(nx, ny, nz, lx, ly, lz) {
  return Math.abs(nx * lx + ny * ly + nz * lz);
}

/**
 * min/max de |N·L| entre os triângulos, para uma direção de luz já normalizada.
 * Sol no zênite ≈ uniforme; sol baixo precisa de contraste entre lâminas.
 */
export function grassSunSpread(light) {
  const n = journeyGrassNormals();
  let min = Infinity, max = 0;
  for (let i = 0; i < n.length; i += 9) {
    const r = doubleSidedLambert(n[i], n[i + 1], n[i + 2], light[0], light[1], light[2]);
    if (r < min) min = r;
    if (r > max) max = r;
  }
  return { min, max, spread: max - min };
}

/** Mesma fórmula do update da jornada: dia quase sem brilho falso, noite ainda legível. */
export function journeyGrassLift(night = 0) {
  const n = Math.max(0, Math.min(1, night));
  return 0.07 + 0.06 * n;
}

/** Mod 504: clareira de cena. O capim baixa em volta de (x, z) para não tapar quem está sendo filmado. */
// O mundo carrega este arquivo com ?v= e o vale sem: são duas cópias do módulo, então o valor precisa ser um só na página.
export const clareiraCapim = globalThis.__clareiraCapim ||= { value: [0, 0, 0, 0] }; // x, z, raio, força
export function abreCapim(sh) {
  sh.uniforms.uClareira = clareiraCapim;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uClareira;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(uClareira.w>0.){vec4 cBase=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);transformed*=mix(1.,smoothstep(uClareira.z*.72,uClareira.z,distance(cBase.xz,uClareira.xy))*.86+.14,uClareira.w);}\n#endif');
}
