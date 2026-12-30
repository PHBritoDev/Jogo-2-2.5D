/**
 * Mod 491 — nos poderes que vêm do céu (estrelas, fênix, dragão) a câmera olha para cima. Com parede atrás, ou com dois
 * poderes juntos, ela subia tanto que o herói saía por baixo da tela. Aqui a mira sobe só até onde o herói ainda aparece.
 */
export const HEROI_NO_QUADRO = .8; // fração da metade de baixo da tela onde ficam os joelhos do herói, no máximo
export function miraComHeroi(miraY, cam, mira, heroi, fov) {
  const dh = Math.hypot(heroi.x - cam.x, heroi.z - cam.z), dm = Math.hypot(mira.x - cam.x, mira.z - cam.z);
  if (dh < .5 || dm < .5) return miraY;
  const meia = Math.atan(Math.tan(fov * Math.PI / 360) * HEROI_NO_QUADRO), alvo = Math.min(1.4, Math.atan2(heroi.y + .4 - cam.y, dh) + meia);
  return Math.min(miraY, cam.y + Math.tan(alvo) * dm);
}
/**
 * Mod 508 — última trava do quadro (a "zona dura" dos enquadradores de câmera): depois de poder, chefe e parede mexerem na
 * câmera, se o peito do herói passou da borda, a câmera gira só o que falta para ele voltar. Dentro da borda não muda nada.
 */
export const BORDA = Object.freeze({ lado: .82, cima: .8, baixo: .8 });
/** Mesma conta do quadro para um ponto dado no espaço da câmera (x direita, y cima, z para trás). */
export const dentroDoQuadro = (v, fov, aspecto) => { if (v.z > -.05) return false; const t = Math.tan(fov * Math.PI / 360) * -v.z, x = v.x / (t * aspecto), y = v.y / t; return Math.abs(x) <= BORDA.lado && y <= BORDA.cima && y >= -BORDA.baixo; };
export function criaQuadro(THREE) {
  const m = new THREE.Matrix4(), alvoQ = new THREE.Quaternion(), ini = new THREE.Quaternion(), inv = new THREE.Quaternion(), v = new THREE.Vector3();
  const cabe = (q, cam, p) => dentroDoQuadro(v.copy(p).sub(cam.position).applyQuaternion(inv.copy(q).invert()), cam.fov, cam.aspect);
  /** Devolve quanto girou (0 = não precisou). */
  return (cam, peito) => {
    if (cabe(cam.quaternion, cam, peito) || cam.position.distanceTo(peito) < .6) return 0;
    ini.copy(cam.quaternion); alvoQ.setFromRotationMatrix(m.lookAt(cam.position, peito, cam.up));
    let a = 0, b = 1; const q = cam.quaternion; for (let i = 0; i < 9; i++) { const k = (a + b) / 2; if (cabe(q.copy(ini).slerp(alvoQ, k), cam, peito)) b = k; else a = k; }
    q.copy(ini).slerp(alvoQ, b); return b;
  };
}
