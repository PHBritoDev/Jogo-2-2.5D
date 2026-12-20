/**
 * Mod 395 — RELICÁRIO DAS LÂMINAS CAÍDAS: o interior 3D da Loja Central e a arena de demonstração (TESTAR).
 *
 * Direção de arte (nada de vitrine genérica): um santuário gótico subterrâneo onde os heróis que vieram antes deixaram
 * as espadas cravadas num anel de pedra. O herói fica num estrado de basalto com runas de ouro; atrás, uma rosácea de
 * vitral (carmesim / ouro / anil) derrama feixes de luz sobre ele; uma Sentinela de obsidiana com núcleo carmesim é o
 * alvo de treino. Brasas douradas sobem devagar — luz, nunca fumaça. Tudo procedural, poucos draws (instâncias).
 */
const TAU = Math.PI * 2;

function stainedGlass(T) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: [
      'uniform float uTime;varying vec2 vUv;',
      'float h(float n){return fract(sin(n*127.1)*43758.5453);}',
      'void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;',
      // pétalas: 12 setores, 3 anéis; chumbo escuro entre os vidros
      'float sec=floor((a+3.14159)/6.28318*12.),ring=r<.32?0.:r<.68?1.:2.;float id=sec+ring*12.;',
      'float fa=fract((a+3.14159)/6.28318*12.),lead=smoothstep(.0,.06,fa)*smoothstep(1.,.94,fa);',
      'lead*=smoothstep(.0,.025,abs(r-.32))*smoothstep(.0,.025,abs(r-.68))*smoothstep(1.,.96,r);',
      'float k=h(id),v=h(id+7.);vec3 c=k<.4?vec3(.52,.04,.09):k<.72?vec3(.78,.5,.16):vec3(.1,.14,.48);c*=.7+.5*v*(1.-r*.5);',
      'if(r<.12)c=vec3(1.,.93,.7);',
      'float flick=.85+.15*sin(uTime*1.3+id*1.7);',
      'vec3 col=c*(1.15*flick)*lead+vec3(1.,.85,.55)*pow(1.-r,4.)*.55;',
      'gl_FragColor=vec4(col,(.25+.75*lead)*smoothstep(1.,.97,r));}'
    ].join('\n')
  });
}

function rayMaterial(T, color) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new T.Color(color) } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uTime;uniform vec3 uColor;varying vec2 vUv;void main(){float e=smoothstep(0.,.35,vUv.x)*smoothstep(1.,.65,vUv.x);' +
      'float d=pow(vUv.y,1.4);float s=.75+.25*sin(vUv.x*23.+uTime*.7)*sin(vUv.x*7.-uTime*.4);gl_FragColor=vec4(uColor*e*d*s*.22,1.);}'
  });
}

/** Desenha o relicário no grupo (coordenadas locais; o grupo já está no centro da dimensão). */
export function buildReliquary(THREE, g, spec, ctx) {
  const T = THREE;
  // chão e estrado
  const floor = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshStandardMaterial({ color: 0x15111a, roughness: .9, metalness: .05 }));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const dais = new T.Mesh(new T.CylinderGeometry(7.6, 8.1, .5, 48), new T.MeshStandardMaterial({ color: 0x221c26, roughness: .7, metalness: .15 }));
  dais.position.y = -.25; g.add(dais); // topo em y = 0 (o chão da dimensão)
  floor.position.y = -.02; dais.position.y = -.24; // topo do estrado rente ao chão físico da dimensão
  const gold = new T.MeshBasicMaterial({ color: 0xffc463, toneMapped: false, transparent: true, opacity: .9 });
  for (const [a, b] of [[6.75, 7.05], [3.2, 3.32], [1.05, 1.12]]) { const r = new T.Mesh(new T.RingGeometry(a, b, 96), gold); r.rotation.x = -Math.PI / 2; r.position.y = .012; g.add(r); }
  // raios de runa entre os anéis
  const spokeGeo = new T.PlaneGeometry(.05, 3.4); const spokes = new T.InstancedMesh(spokeGeo, gold, 24); const m4 = new T.Matrix4(), q = new T.Quaternion(), s1 = new T.Vector3(1, 1, 1);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; q.setFromEuler(new T.Euler(-Math.PI / 2, 0, a + Math.PI / 2)); /* plano ao longo do raio */ m4.compose(new T.Vector3(Math.cos(a) * 5.1, .011, -Math.sin(a) * 5.1), q, new T.Vector3(1, i % 2 ? .55 : 1, 1)); spokes.setMatrixAt(i, m4); }
  g.add(spokes);
  // anel das lâminas caídas: 20 espadas cravadas
  const N = 20, steel = new T.MeshStandardMaterial({ color: 0x9aa2ad, roughness: .32, metalness: .9 }), brass = new T.MeshStandardMaterial({ color: 0x8a6a2a, roughness: .45, metalness: .8 });
  const blades = new T.InstancedMesh(new T.BoxGeometry(.13, 2.6, .035), steel, N), guards = new T.InstancedMesh(new T.BoxGeometry(.62, .09, .1), brass, N), grips = new T.InstancedMesh(new T.CylinderGeometry(.045, .05, .55, 6), brass, N);
  const rnd = (i, k) => { const x = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < N; i++) {
    if (i === 15) { const z0 = new T.Matrix4().makeScale(0, 0, 0); blades.setMatrixAt(i, z0); guards.setMatrixAt(i, z0); grips.setMatrixAt(i, z0); continue; } // abertura na frente (a câmera passa por ali)
    const a = i / N * TAU, r = 15 + (rnd(i, 1) - .5) * 1.4, tilt = (rnd(i, 2) - .5) * .42, lean = (rnd(i, 3) - .5) * .42;
    const base = new T.Object3D(); base.position.set(Math.cos(a) * r, -.4, Math.sin(a) * r); base.rotation.set(lean, -a + Math.PI / 2 + (rnd(i, 4) - .5) * .8, tilt); base.updateMatrix();
    const at = (y, mesh) => { const o = new T.Object3D(); o.position.y = y; o.updateMatrix(); mesh.setMatrixAt(i, base.matrix.clone().multiply(o.matrix)); };
    at(1.3, blades); at(2.62, guards); at(2.92, grips);
  }
  g.add(blades, guards, grips);
  // pilares góticos com capitel de ouro
  const pillarMat = new T.MeshStandardMaterial({ color: 0x2a2430, roughness: .85 }), capMat = new T.MeshStandardMaterial({ color: 0xb08a3e, roughness: .4, metalness: .7, emissive: 0x2a1a00 });
  const pillars = new T.InstancedMesh(new T.CylinderGeometry(.85, 1.05, 18, 10), pillarMat, 8), caps = new T.InstancedMesh(new T.BoxGeometry(2.4, .5, 2.4), capMat, 8);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; if (i === 5 || i === 6) { pillars.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); caps.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); continue; }
    pillars.setMatrixAt(i, new T.Matrix4().makeTranslation(Math.cos(a) * 21, 8.5, Math.sin(a) * 21)); caps.setMatrixAt(i, new T.Matrix4().makeTranslation(Math.cos(a) * 21, 15.2, Math.sin(a) * 21)); }
  g.add(pillars, caps);
  // muralha escura com a rosácea ao fundo (norte, -z)
  const wall = new T.Mesh(new T.CylinderGeometry(25, 25, 26, 48, 1, true, Math.PI * .1, Math.PI * .8), new T.MeshStandardMaterial({ color: 0x120e16, roughness: .95, side: T.BackSide }));
  wall.position.y = 11; wall.rotation.y = Math.PI * .5; g.add(wall);
  const glassMat = stainedGlass(T), rose = new T.Mesh(new T.CircleGeometry(5, 64), glassMat); rose.position.set(0, 14, -24.2); g.add(rose);
  const frame = new T.Mesh(new T.RingGeometry(4.9, 5.5, 64), capMat); frame.position.set(0, 14, -24.1); g.add(frame);
  // feixes da rosácea até o estrado
  const rays = [];
  for (const [x, c, w] of [[-1.6, 0xffb062, 4.2], [1.4, 0xff4a6a, 3.2], [0, 0xffe6b0, 5.4]]) {
    const m = rayMaterial(T, c); const p = new T.Mesh(new T.PlaneGeometry(w, 27), m);
    p.position.set(x, 7, -11); p.lookAt(x * .4, 0, 0); p.rotateX(Math.PI / 2 - .48); g.add(p); rays.push(m);
  }
  // Sentinela de obsidiana (alvo): base, corpo, cabeça, núcleo carmesim que pulsa ao ser atingida
  const obs = new T.MeshStandardMaterial({ color: 0x0e0c12, roughness: .25, metalness: .6 });
  const sent = new T.Group(); sent.position.set(0, 0, -2);
  const sb = new T.Mesh(new T.CylinderGeometry(.9, 1.1, .4, 8), obs); sb.position.y = .2;
  const body = new T.Mesh(new T.CapsuleGeometry(.5, 1.3, 4, 10), obs); body.position.y = 1.4; body.scale.set(1, 1, .7);
  const head = new T.Mesh(new T.IcosahedronGeometry(.34, 0), obs); head.position.y = 2.55;
  const coreMat = new T.MeshBasicMaterial({ color: 0xff2a4a, toneMapped: false }), core = new T.Mesh(new T.OctahedronGeometry(.2), coreMat); core.position.set(0, 1.55, .3);
  const shoulder = new T.Mesh(new T.BoxGeometry(1.7, .22, .5), obs); shoulder.position.y = 2.05;
  sent.add(sb, body, head, core, shoulder); g.add(sent);
  let hitK = 0; ctx.refs.reliquary = { sentinel: sent, hit() { hitK = 1; } };
  // brasas que sobem (luz, não fumaça)
  const M = 220, pos = new Float32Array(M * 3);
  for (let i = 0; i < M; i++) { const a = rnd(i, 7) * TAU, r = 2 + rnd(i, 8) * 20; pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = rnd(i, 9) * 14; pos[i * 3 + 2] = Math.sin(a) * r; }
  const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const embers = new T.Points(eg, new T.PointsMaterial({ color: 0xffc26a, size: .07, transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  embers.frustumCulled = false; g.add(embers);
  ctx.tick.push((t, dt) => {
    glassMat.uniforms.uTime.value = t; for (const m of rays) m.uniforms.uTime.value = t;
    const a = eg.attributes.position; for (let i = 0; i < M; i++) { let y = a.array[i * 3 + 1] + dt * (.25 + rnd(i, 5) * .35); if (y > 14) y = 0; a.array[i * 3 + 1] = y; a.array[i * 3] += Math.sin(t * .6 + i) * dt * .05; } a.needsUpdate = true;
    hitK = Math.max(0, hitK - dt * 3); const k = .6 + .4 * Math.sin(t * 3) + hitK * 2.2; coreMat.color.setRGB(Math.min(1, .62 * k), .03 * k, .07 * k); core.scale.setScalar(1 + hitK * .6);
    sent.rotation.z = Math.sin(t * 40) * .02 * hitK;
  });
  return { bg: 0x07050b, fog: 0x140d18, fogNear: 22, fogFar: 70, hemi: [0xffe8c8, 0x2a1a30, 1.5], sun: [0xffd9a0, 1.1], light: [0xffcf8a, 5, 34, [0, 6, 7]], exposure: 1.2, lightFollow: false };
}
