/**
 * Mod 507 — o desenho das provas da torre (regras em provas-torre.js; peças modeladas em TribunalKit.glb).
 * Tudo em coordenadas do salão: o grupo entra na arena da torre e sai junto com ela.
 */
import { PESOS, LUGAR_PESO, BALANCA, GRADE, centroDaLaje, TRANCAS, GOLPE, BANCO } from './provas-torre.js';

const suave = k => k * k * (3 - 2 * k), prende = (v, a, b) => Math.max(a, Math.min(b, v));
function tela(T, w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function sombra(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
/** Várias cópias de uma peça do kit em poucas chamadas de desenho. */
export function copiasDoKit(T, peca, lugares) {
  const g = new T.Group(), d = new T.Object3D(), M = new T.Matrix4(); peca.updateMatrixWorld(true); const inv = peca.matrixWorld.clone().invert();
  peca.traverse(m => { if (!m.isMesh) return; const im = new T.InstancedMesh(m.geometry, m.material, lugares.length), b = inv.clone().multiply(m.matrixWorld);
    lugares.forEach((p, i) => { d.position.set(p.x, p.y || 0, p.z); d.rotation.set(0, p.yaw || 0, 0); d.scale.setScalar(p.s || 1); d.updateMatrix(); im.setMatrixAt(i, M.multiplyMatrices(d.matrix, b)); }); im.receiveShadow = true; im.frustumCulled = false; g.add(im); });
  return g;
}
/** Estantes de contratos encostadas na parede; mais delas no arquivo (5º piso). */
export function criaEstantes(T, kit, n) {
  const L = [], quais = n === 5 ? [1, 2, 3, 5, 6, 7] : n % 2 ? [2, 6] : [1, 7]; for (const k of quais) for (const s of n === 5 ? [-1, 1] : [0]) { const a = k * Math.PI / 4, r = 12.72; L.push({ x: Math.sin(a) * r + Math.cos(a) * s * 1.42, z: Math.cos(a) * r - Math.sin(a) * s * 1.42, yaw: a + Math.PI, s: 1 }); }
  return copiasDoKit(T, kit.Estante, L);
}
function placa(T, texto, cor = '#ffe2a0', w = 128) { const t = tela(T, w, 128, (c, W) => { c.font = '700 92px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = 'rgba(8,6,18,.92)'; c.strokeText(texto, W / 2, 66); c.fillStyle = cor; c.fillText(texto, W / 2, 66); }); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(w / 128 * .8, .8, 1); return s; }
function limpa(g) { g.parent && g.parent.remove(g); g.traverse(o => { if (o.userData.minha) { o.geometry && o.geometry.dispose(); } if (o.isSprite || o.userData.minha) for (const m of [].concat(o.material)) { m.map && m.map.dispose(); m.dispose(); } }); }

/* ---------- 1 · a balança ---------- */
export function criaBalanca3D(T, kit, pai) {
  const g = new T.Group(); pai.add(g); const B = new T.Group(); B.position.set(BALANCA.x, 0, BALANCA.z); g.add(B); B.add(sombra(kit.Balanca.clone(true)));
  const tr = sombra(kit.Travessa.clone(true)); tr.position.y = 4.12; B.add(tr); const pr = [-1, 1].map(() => { const p = sombra(kit.Prato.clone(true)); B.add(p); return p; });
  // a culpa: o bloco escuro que já está no prato da esquerda
  const mudo = o => { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(.32, .2, .42); m.material.emissive && m.material.emissive.setRGB(.1, .02, .16); } }); return o; };
  const culpa = mudo(sombra(kit.Peso.clone(true))); culpa.scale.setScalar(.98); culpa.position.y = -1.98; pr[0].add(culpa); const nc = placa(T, '16', '#d8a8ff', 192); nc.position.y = -.62; pr[0].add(nc);
  const pesos = PESOS.map((v, i) => { const o = new T.Group(), k = .42 + v * .045, m = sombra(kit.Peso.clone(true)); m.scale.setScalar(k); o.add(m); const n = placa(T, String(v)); n.position.y = k + .55; n.scale.multiplyScalar(.9); o.add(n); o.userData = { k }; g.add(o); return { o, p: new T.Vector3(LUGAR_PESO[i][0], 0, LUGAR_PESO[i][1]) }; });
  let inc = -1, vel = 0; const v = new T.Vector3(), q = new T.Vector3();
  return { g, solta: () => limpa(g), prato: () => pr[1].getWorldPosition(v).add(q.set(0, -1.7, 0)),
    quadro(dt, L, mao) {
      const alvo = L.fim ? 0 : L.inclina; vel += ((alvo - inc) * 26 - vel * 3.4) * dt; inc += vel * dt; const a = -inc * .2; tr.rotation.z = a;
      pr.forEach((p, i) => { const s = i ? 1.98 : -1.98; p.position.set(s * Math.cos(a) + .1 * Math.sin(a), 4.12 + s * Math.sin(a) - .1, 0); p.rotation.z = -vel * .05; });
      pesos.forEach((w, i) => { const n = L.postos.indexOf(i); if (L.mao === i && mao) v.copy(mao); else if (n >= 0) { const an = n * 2.1 + .5; v.set(B.position.x + pr[1].position.x + Math.cos(an) * .34, pr[1].position.y - 1.97, B.position.z + Math.sin(an) * .34); } else v.set(LUGAR_PESO[i][0], 0, LUGAR_PESO[i][1]); w.p.lerp(v, 1 - Math.exp(-(L.mao === i ? 18 : 9) * dt)); w.o.position.copy(w.p); });
    } };
}

/* ---------- 2 · o chão que condena ---------- */
export function criaCaminho3D(T, kit, pai) {
  const g = new T.Group(); pai.add(g); const lug = []; for (let l = 0; l < GRADE.lin; l++) for (let c = 0; c < GRADE.col; c++) { const [x, z] = centroDaLaje(c, l); lug.push({ x, z, y: .05 }); } g.add(copiasDoKit(T, kit.Laje, lug));
  const runa = tela(T, 256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const q = c.createRadialGradient(128, 128, 10, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,.62)'); q.addColorStop(.7, 'rgba(255,255,255,.25)'); q.addColorStop(1, 'rgba(255,255,255,.5)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(10, 10, 236, 236); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 52); c.lineTo(128, 200); c.moveTo(66, 84); c.lineTo(190, 84); c.moveTo(94, 204); c.lineTo(162, 204); c.stroke(); for (const x of [66, 190]) { c.beginPath(); c.moveTo(x, 84); c.lineTo(x - 26, 138); c.lineTo(x + 26, 138); c.closePath(); c.stroke(); c.beginPath(); c.arc(x, 138, 26, 0, Math.PI); c.stroke(); } });
  const mat = new T.MeshBasicMaterial({ map: runa, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }), geo = new T.PlaneGeometry(1.86, 1.86).rotateX(-Math.PI / 2), im = new T.InstancedMesh(geo, mat, lug.length), d = new T.Object3D(), cor = new T.Color(); im.userData.minha = true; im.frustumCulled = false;
  lug.forEach((p, i) => { d.position.set(p.x, .12, p.z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, cor.setRGB(0, 0, 0)); }); g.add(im);
  // dos dois lados da grade o chão também condena
  const lado = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,k;varying vec3 p;void main(){float b=smoothstep(.2,.0,abs(abs(p.x)-5.4));float l=.5+.5*sin(p.z*3.+p.x*1.3+t*1.6);float r=smoothstep(12.6,11.4,length(p.xz));gl_FragColor=vec4(vec3(1.,.1,.16)*(b*.9+l*.1+.05)*r*k,1.);}' });
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(7.2, GRADE.lin * GRADE.lado, 1, 1).rotateX(-Math.PI / 2).translate(s * 8.9, .07, GRADE.z0 - GRADE.lin * GRADE.lado / 2), lado); m.userData.minha = true; g.add(m); }
  const brilho = new Float32Array(lug.length); let erro = 0, eu = -1, t = 0;
  return { g, solta: () => limpa(g), errou(c, l) { erro = 1; eu = c >= 0 && c < GRADE.col && l >= 0 && l < GRADE.lin ? l * GRADE.col + c : -1; },
    quadro(dt, L) { t += dt; erro = Math.max(0, erro - dt * .8); lado.uniforms.t.value = t; lado.uniforms.k.value += ((L.fim ? 0 : 1) - lado.uniforms.k.value) * Math.min(1, dt * 3); const on = new Set(), k = L.acesas; L.p.forEach(([c, l], i) => { if (L.fim || L.mostra > 0 ? L.fim || i < k : i <= L.i) on.add(l * GRADE.col + c); }); const dica = !L.fim && L.mostra <= 0 && L.erros >= 3 && L.p[L.i + 1], n = dica ? dica[1] * GRADE.col + dica[0] : -1;
      for (let i = 0; i < brilho.length; i++) { const a = on.has(i) ? 1 : i === n ? .22 + .12 * Math.sin(t * 4) : 0; brilho[i] += (a - brilho[i]) * Math.min(1, dt * (a > brilho[i] ? 14 : 5)); const b = brilho[i], e = i === eu ? erro : erro * .12; cor.setRGB(b * (L.fim ? .5 : .95) + e * 1.4, b * .78 + e * .08, b * (L.fim ? 1.2 : .34) + e * .16); im.setColorAt(i, cor); } im.instanceColor.needsUpdate = true; } };
}

/* ---------- 3 · as leis: a faixa no alto da tela. No salão a câmera gira e um letreiro no mundo some de vista. ---------- */
export function criaDecreto() {
  const e = document.createElement('div'); e.id = 'decreto'; e.setAttribute('aria-live', 'assertive'); e.innerHTML = '<b></b><span></span><i></i>'; document.body.appendChild(e); const [b, s, i] = e.children; let antes = '';
  return { solta() { e.remove(); }, bate() { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); },
    quadro(dt, L, _, cena) { const l = cena ? null : L.lei || L.vem, k = l ? l.id + (L.lei ? '!' : '?') : ''; if (k !== antes) { antes = k; e.classList.toggle('on', !!l); if (l) { b.textContent = l.nome; s.textContent = L.lei ? l.dica : 'Vai valer agora'; e.classList.toggle('vale', !!L.lei); this.bate(); } } if (l) i.style.transform = 'scaleX(' + prende(L.lei ? L.t / l.dura : 1 - L.t / 2.4, 0, 1).toFixed(3) + ')'; } };
}

/* ---------- 4 · o banco dos réus ---------- */
export function criaBanco3D(T, kit, pai) { const g = new T.Group(); pai.add(g); const b = sombra(kit.Banco.clone(true)); b.position.set(BANCO.x, 0, BANCO.z); b.rotation.y = Math.PI; g.add(b); return { g, solta: () => limpa(g), quadro() {} }; }

/* ---------- 6 · o martelo ---------- */
export function criaMartelo3D(T, kit, pai, { aoQuebrar = null } = {}) {
  const g = new T.Group(); pai.add(g); const M = sombra(kit.Martelo.clone(true)), eixo = new T.Group(); eixo.add(M); g.add(eixo); eixo.position.y = 9;
  const pil = TRANCAS.map(([x, z], i) => { const a = sombra(kit.Tranca.clone(true)), b = sombra(kit.Toco.clone(true)), yaw = Math.atan2(-x, -z); for (const o of [a, b]) { o.position.set(x, 0, z); o.rotation.y = yaw; g.add(o); } b.visible = false; return { a, b, t: -1 }; });
  const alvo = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: { value: 0 }, f: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k,t,f;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;float borda=smoothstep(.9,.94,r);float cheio=step(r,f)*.4;float som=.5*(1.-r*.6);float raia=step(.93,r)+step(.0,sin(atan(u.y,u.x)*24.+t*3.))*smoothstep(.78,.8,r)*smoothstep(.9,.88,r)*.7;vec3 c=mix(vec3(.02,.01,.04),vec3(1.,.16,.12),clamp(cheio+borda+raia,0.,1.));gl_FragColor=vec4(c,(som+cheio+borda*.6+raia*.6)*k);}' });
  const chao = new T.Mesh(new T.PlaneGeometry(2 * GOLPE.raio, 2 * GOLPE.raio).rotateX(-Math.PI / 2), alvo); chao.userData.minha = true; chao.position.y = .09; chao.renderOrder = 3; g.add(chao);
  const om = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k,t;varying vec2 u;varying vec3 p;void main(){float a=atan(p.z,p.x);float n=.6+.4*sin(a*18.+t*9.)*sin(a*7.-t*5.);float y=1.-u.y;gl_FragColor=vec4(vec3(1.,.62,.3)*y*y*n*k*1.6,1.);}' });
  const onda = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, .5, 0), om); onda.userData.minha = true; onda.visible = false; g.add(onda); let y = 9, gira = 0, some = 0;
  return { g, solta: () => limpa(g), quebra(i) { pil[i].t = 0; aoQuebrar && aoQuebrar(i); }, refaz() { for (const p of pil) { p.t = -1; p.a.visible = true; p.a.position.y = 0; p.a.rotation.z = 0; p.b.visible = false; } some = 0; },
    quadro(dt, L, H) {
      alvo.uniforms.t.value += dt; om.uniforms.t.value += dt; const q = L.fase === 'trava' ? 1 - prende(L.t / GOLPE.trava, 0, 1) : 0, Y = L.fase === 'segue' ? 8.6 : L.fase === 'trava' ? (q < .55 ? 8.6 + 1.1 * suave(q / .55) : 9.7 * (1 - ((q - .55) / .45) ** 2)) : L.t > GOLPE.sobe * .55 ? 0 : 8.6 * suave(1 - L.t / (GOLPE.sobe * .55));
      y = L.fase === 'segue' ? y + (Y - y) * Math.min(1, dt * 6) : Y; if (L.fase === 'segue') gira += (Math.atan2(H.x - L.x, H.z - L.z) * 0 + Math.sin(alvo.uniforms.t.value * .7) * .5 - gira) * Math.min(1, dt * 2); if (L.fim) some = Math.min(1, some + dt * .7);
      eixo.position.set(L.x, Math.max(.05, y) + some * 14, L.z); eixo.rotation.set(L.fase === 'segue' ? .1 : 0, Math.PI + gira, L.fase === 'segue' ? Math.sin(alvo.uniforms.t.value * 2) * .05 : 0); eixo.visible = some < 1;
      chao.position.x = L.x; chao.position.z = L.z; alvo.uniforms.k.value += ((L.fim || L.fase === 'sobe' ? 0 : 1) - alvo.uniforms.k.value) * Math.min(1, dt * 9); alvo.uniforms.f.value = L.fase === 'trava' ? q : 0;
      onda.visible = !!L.onda; if (L.onda) { onda.position.set(L.onda.x, .05, L.onda.z); onda.scale.set(L.onda.r, .75, L.onda.r); om.uniforms.k.value = 1 - (L.onda.r / GOLPE.onda) ** 3; }
      for (const p of pil) if (p.t >= 0 && p.t < 1) { p.t = Math.min(1, p.t + dt * 2.6); p.a.position.y = -3.6 * p.t; p.a.rotation.z = p.t * .16; if (p.t > .12) p.b.visible = true; if (p.t >= 1) p.a.visible = false; }
    } };
}
