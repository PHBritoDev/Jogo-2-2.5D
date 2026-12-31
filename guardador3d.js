/**
 * MOD 452 (E6) — O Guardador, o lugar final do deserto, refeito.
 *
 * Pedido do criador (20/12/2026): as estátuas e os objetos dali estavam feios, genéricos e desorganizados; queria uma
 * estátua aterrorizante e sinistra feita no Meshy, e a abertura do portal tomando conta da tela, como no Shadow Fight.
 *
 * Ideias:
 *  - A Ganância é cuidado que não aceita soltar. A estátua é gente agarrada: dezenas de braços puxam o manto para dentro,
 *    a boca do capuz é forrada de mãos, a coroa é de dedos e as costelas são uma gaiola. Nas mãos, a esfera: um olho que
 *    segue quem chega.
 *  - "Todo papel assinado neste mundo desce pra baixo dele": os contratos ficam presos na areia em volta do pedestal.
 *  - Quem não pagou ficou de joelhos. Duas fileiras de devedores de pedra formam a avenida até a esfera; o caminho organiza
 *    o lugar e aponta para onde o jogador tem de ir.
 *  - A Boca da Raiz são duas mãos que abrem o chão. O portal do fim não tem moldura: é um rasgo de luz.
 *
 * Modelos do Meshy (80 créditos): GuardadorEstatua.glb, BocaDaRaiz.glb, DevedorDePedra.glb.
 */
export const GUARDADOR = Object.freeze({ escala: 16.5, meia: .952, bocaEscala: 5.6, bocaEnterra: 1.7, devedorAltura: 2.7, avenida: 9.4, papeis: 420 });

function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Lugares dos devedores ajoelhados: duas fileiras até a esfera e um meio círculo atrás do herói. Todos olham para a estátua. */
export function devedoresSpots(sites, low = false) {
  const R = rng(452), o = sites.offer, s = sites.statue, out = [];
  const put = (x, z, k = 1) => out.push({ x, z, yaw: Math.atan2(s.x - x, s.z - z) + (R() - .5) * .22, k: k * (.86 + R() * .3), inclina: (R() - .5) * .12, enterra: R() * .22 });
  const n = low ? 6 : 8;
  for (let i = 0; i < n; i++) for (const l of [-1, 1]) put(o.x + l * (GUARDADOR.avenida + i * .22 + (R() - .5) * .5), o.z - 3 - i * 4.6 + (R() - .5) * .8);
  for (let i = 0; i < (low ? 6 : 10); i++) { const a = (i + .5) / (low ? 6 : 10) * 2 - 1; put(s.x + Math.sign(a) * (15 + Math.abs(a) * 7), s.z - 9 + Math.abs(a) * 22, 1.05); }
  /* Mod 555: o portão da Ganância sobe no meio da avenida (portao-ganancia3d.js, 28 m à frente da chegada). */
  return out.filter(p => Math.hypot(p.x - sites.sandraStop.x, p.z - sites.sandraStop.z) > 3.2 && !(Math.abs(p.z - o.z + 28) < 4.5 && Math.abs(p.x - o.x) < 16));
}

const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/** Garganta escura: anéis de dedos que descem, borda de ouro queimado. Serve para a Boca da Raiz e para o vórtice do ritual. */
export function gargantaMaterial(THREE, { borda = 0xffb040, fundo = 0x2a0a38 } = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, abre: { value: 1 }, borda: { value: new THREE.Color(borda) }, fundo: { value: new THREE.Color(fundo) } },
    vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform float t,abre;uniform vec3 borda,fundo;${RUIDO}
void main(){vec2 w=vec2(fbm(q*1.7+t*.11),fbm(q*1.7-t*.13+5.))-.5;vec2 g=q+w*.34;float r=length(g),a=atan(g.y,g.x);
 float dente=fbm(vec2(a*2.1+3.,t*.18))*.22+pow(abs(sin(a*4.5+w.x*3.)),6.)*.10;float lim=abre*(1.02-dente);float m=smoothstep(lim,lim-.05,length(q)+dente*.15);if(m<.01)discard;
 float torce=a+log(r+.06)*1.9+t*.45;float f1=fbm(vec2(torce*1.6,r*3.2+t*.7)),f2=fbm(vec2(torce*3.1+9.,r*5.-t*.9));
 float braco=smoothstep(.46,.62,f1)*smoothstep(.1,.5,r);vec3 c=fundo*(.2+1.3*f2)*smoothstep(.05,.8,r);c*=1.-braco*.8;
 c+=borda*pow(smoothstep(.45,.75,f2),2.)*smoothstep(.25,.95,r/lim)*.8;
 float b=smoothstep(lim-.2,lim-.02,r);c+=borda*b*b*(.35+1.1*f2);
 gl_FragColor=vec4(c,m);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}

/** A esfera é um olho: vidro negro, íris de linhas finas (páginas) e uma fenda de ouro. Local +z é a pupila. */
function olhoMaterial(THREE) {
  return new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, aberto: { value: .25 }, luz: { value: .35 } },
    vertexShader: 'varying vec3 p;varying vec3 nv;varying vec3 vv;void main(){p=normalize(position);nv=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vv=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 p;varying vec3 nv;varying vec3 vv;uniform float t,aberto,luz;${RUIDO}
void main(){float f=pow(1.-max(dot(nv,vv),0.),2.6);float ang=acos(clamp(p.z,-1.,1.)),a=atan(p.y,p.x);
 vec3 ouro=vec3(1.,.62,.18);vec3 c=vec3(.012,.01,.014)+vec3(.35,.3,.36)*f*.5;
 float iris=smoothstep(.82,.74,ang)*smoothstep(.1,.3,ang);float fios=.35+.65*fbm(vec2(a*14.,ang*5.-t*.12));float pag=.6+.4*sin(ang*70.+fbm(vec2(a*3.,t*.2))*5.);
 c+=ouro*iris*fios*pag*(.18+luz);
 float fenda=smoothstep(.03+aberto*.2,.0,abs(p.x)-max(0.,(.62-abs(p.y))*.26*aberto))*step(0.,p.z)*smoothstep(.72,.6,abs(p.y));
 c=mix(c,vec3(0.),fenda*.96);c+=ouro*smoothstep(.07,.0,abs(abs(p.x)-max(0.,(.64-abs(p.y))*.28*aberto)-.015))*step(0.,p.z)*smoothstep(.74,.6,abs(p.y))*(.5+luz*1.4);
 vec3 l=normalize(vec3(-.4,.75,.5));c+=vec3(.9,.85,.75)*pow(max(dot(reflect(-l,nv),vv),0.),60.)*.6;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}

/** Coluna de areia do ritual (no lugar dos cones listrados): poeira que sobe torcendo, sem borda dura. */
export function areiaMaterial(THREE) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: `varying vec2 u;varying float fr;uniform float t;void main(){u=uv;vec3 p=position;p.x+=sin(uv.y*5.+t*1.3)*1.5*uv.y;p.z+=cos(uv.y*4.+t*1.1)*1.5*uv.y;vec4 m=modelViewMatrix*vec4(p,1.);fr=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec2 u;varying float fr;uniform float t;${RUIDO}
void main(){float a=u.x*6.28318;vec2 c=vec2(cos(a),sin(a));float n=fbm(vec2(c.x*2.+u.y*3.-t*.6,c.y*2.+u.y*7.-t*1.9));float al=smoothstep(.34,.78,n)*smoothstep(0.,.1,u.y)*smoothstep(1.,.45,u.y)*smoothstep(.05,.7,fr)*.75;gl_FragColor=vec4(mix(vec3(.16,.12,.10),vec3(.62,.46,.30),n),al);
 #include <colorspace_fragment>
}` });
}

/** Rasgo de luz (o portal do fim): uma fenda alta no ar, com luz que escorre pela areia. */
function rasgoDeLuz(THREE, glow) {
  const g = new THREE.Group(); g.name = 'rasgo-de-luz';
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, abre: { value: 0 } },
    vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform float t,abre;${RUIDO}
void main(){float y=q.y,w=abre*(.30*(1.-y*y)+.02)*(.85+.3*fbm(vec2(y*3.,t*.35)));float x=abs(q.x+(fbm(vec2(y*2.2,t*.16))-.5)*.16);
 float n=smoothstep(w,w*.35,x),halo=exp(-max(0.,x-w)*7.)*.5*smoothstep(1.,.6,abs(y));float fio=.75+.25*fbm(vec2(q.x*16.,y*3.-t*.7));
 vec3 c=mix(vec3(1.,.82,.5),vec3(1.,.98,.92),n)*(n*fio+halo*abre);gl_FragColor=vec4(c,clamp(n+halo*abre,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 20), mat); m.position.y = 9.6; m.rotation.y = Math.PI / 2; g.add(m);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshBasicMaterial({ map: glow.material.map, color: 0xffe2a8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = .35; g.add(chao);
  g.userData.abrir = (k, t) => { mat.uniforms.abre.value = k; mat.uniforms.t.value = t; chao.material.opacity = k * .55; };
  return g;
}

/** Os braços escuros que tomam a tela quando o portal abre. Plano preso à câmera, desenhado por cima de tudo. */
function tomaTela(THREE) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 }, sai: { value: 0 }, c: { value: new THREE.Vector2() }, asp: { value: 1.7 } },
    vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 q;uniform float t,k,sai,asp;uniform vec2 c;${RUIDO}
void main(){vec2 p=(q-c)*vec2(asp,1.);float r=length(p),a=atan(p.y,p.x);
 float gomo=abs(fract(a/6.28318*11.+fbm(vec2(r*1.6,3.))*.5)-.5)*2.;float junta=.88+.12*sin(r*13.+floor(a/6.28318*11.)*2.1);
 float braco=smoothstep(.16,.30,gomo*junta+k*.55-.12)*smoothstep(k*3.4,k*3.4-.5,r);float tudo=smoothstep(.62,.95,k);
 float esc=max(braco*smoothstep(.0,.15,k),tudo);
 float ol=sai*3.2*(.86+.22*fbm(vec2(a*3.,t*.9)));float dentro=smoothstep(ol,ol-.1,r)*step(.001,sai);
 vec3 ouro=vec3(1.,.6,.16);vec3 col=ouro*.05*fbm(p*5.-t);
 col+=ouro*smoothstep(.2,.0,abs(gomo*junta-.22))*.35*(1.-tudo)*smoothstep(1.6,.1,r);
 float aro=smoothstep(.22,.0,abs(r-ol))*step(.001,sai)*(1.-sai*.75);col+=ouro*aro*(1.2+fbm(vec2(a*8.,t*2.))*1.4);
 float olho=tudo*(1.-smoothstep(.0,.25,sai));float palp=.66*pow(max(0.,1.-pow(abs(p.x)/1.25,2.)),.8)*olho*(.9+.22*fbm(vec2(p.x*5.,2.)));
 float den=smoothstep(.0,.05,palp-abs(p.y));float ri=length(p);float pag=.45+.55*sin(ri*95.+fbm(vec2(a*4.,t*.3))*7.);float ir=smoothstep(.56,.50,ri)*smoothstep(.10,.2,ri);
 float fen=smoothstep(.02,.0,abs(p.x)-.10*olho*sqrt(max(0.,1.-pow(abs(p.y)/.46,2.))));
 col+=den*(ouro*ir*pag*(.35+.65*fbm(vec2(a*12.,ri*6.-t*.5)))*1.1+ouro*.03);col*=1.-fen*den*.97;col+=ouro*den*smoothstep(.035,.0,abs(abs(p.x)-.115*olho*sqrt(max(0.,1.-pow(abs(p.y)/.48,2.)))))*step(abs(p.y),.47)*.9;
 col+=ouro*smoothstep(.05,.0,abs(abs(p.y)-palp))*.4*olho*smoothstep(1.25,1.05,abs(p.x));
 gl_FragColor=vec4(col,max(esc*(1.-dentro),aro*.9));}` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; m.renderOrder = 9999; m.visible = false; m.name = 'portal-toma-tela';
  return m;
}

/**
 * Monta o lugar. load(url) devolve uma promessa com o gltf; glowSprite é o brilho do jogo.
 * Devolve { root, boca, portal, vortice, orb, update, ritual(on), tomar(camera), tomando, solidos }.
 */
export function createGuardador(THREE, { sites, groundAt, load, glowSprite, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'guardador'; const R = rng(4521), st = sites.statue, gy = groundAt(st.x, st.z);
  const E = GUARDADOR.escala, orb = new THREE.Vector3(sites.orb.x, gy + sites.orb.y, sites.orb.z), solidos = [];
  const estado = { ritual: 0, alvo: 0, t: 0, tela: -1, abrePortal: 0 };
  const pedra = (m, clara = 1) => { const mat = m.material; if (!mat) return; mat.metalness = 0; mat.roughness = .95; mat.envMapIntensity = .4; if (mat.map) { mat.emissive = new THREE.Color(0x8c7a66); mat.emissiveMap = mat.map; mat.emissiveIntensity = .34 * clara; mat.color.setRGB(clara, clara * .93, clara * .82); } m.castShadow = true; m.receiveShadow = true; };

  /* A estátua e o olho. */
  const estatua = new THREE.Group(); estatua.name = 'guardador-estatua'; estatua.position.set(st.x, gy - .5, st.z); estatua.rotation.y = st.yaw; root.add(estatua);
  const p1 = load('./GuardadorEstatua.glb?v=mod452').then(g => { const o = g.scene; o.scale.setScalar(E); o.position.y = GUARDADOR.meia * E; o.traverse(m => { if (m.isMesh) pedra(m, 2.7); }); estatua.add(o); });
  const olho = new THREE.Mesh(new THREE.SphereGeometry(2.25, low ? 32 : 56, low ? 20 : 36), olhoMaterial(THREE)); olho.position.copy(orb); olho.name = 'olho-do-guardador'; root.add(olho);
  const brilho = glowSprite(0xffa838, .16, 11); brilho.position.copy(orb); root.add(brilho);
  const capuz = glowSprite(0xff7a20, 0, 7); capuz.position.set(st.x, gy + E * (.52 + GUARDADOR.meia), st.z - E * .17); root.add(capuz);

  /* Devedores de pedra: um modelo só, instanciado. */
  const spots = devedoresSpots(sites, low);
  const p2 = load('./DevedorDePedra.glb?v=mod452').then(g => { let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse(m => { if (m.isMesh && !src) src = m; }); if (!src) return; pedra(src);
    const geo = src.geometry.clone().applyMatrix4(src.matrixWorld), im = new THREE.InstancedMesh(geo, src.material, spots.length), d = new THREE.Object3D(), k0 = GUARDADOR.devedorAltura / .954;
    spots.forEach((s, i) => { const k = k0 * s.k; d.position.set(s.x, groundAt(s.x, s.z) + .477 * k - s.enterra - .12, s.z); d.rotation.set(s.inclina + .06, s.yaw, s.inclina * .6, 'YXZ'); d.scale.setScalar(k); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const c = .68 + R() * .3; im.setColorAt(i, new THREE.Color(c, c * .95, c * .87)); });
    im.castShadow = !low; im.receiveShadow = true; im.name = 'devedores-de-pedra'; im.computeBoundingSphere(); root.add(im); });
  for (const s of spots) solidos.push({ x: s.x, z: s.z, r: .75, h: 2.4 });

  /* Contratos presos na areia e nos degraus. */
  { const N = low ? 180 : GUARDADOR.papeis, c = document.createElement('canvas'); c.width = 64; c.height = 88; const x = c.getContext('2d'); x.fillStyle = '#d9c79c'; x.fillRect(0, 0, 64, 88); x.fillStyle = 'rgba(40,26,14,.75)'; for (let i = 0; i < 11; i++) x.fillRect(8, 10 + i * 5.4, 30 + R() * 18, 1.5); x.fillStyle = '#7a1512'; x.beginPath(); x.arc(46, 75, 6, 0, 7); x.fill();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.25, .35), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 1 }), N), d = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const perto = i < N * .72, a = perto ? Math.PI + (R() - .5) * 3.6 : R() * 6.283, r = perto ? 12.6 + Math.pow(R(), 1.8) * 9 : 14 + R() * 12, px = st.x + Math.sin(a) * r, pz = st.z + Math.cos(a) * r; d.position.set(px, groundAt(px, pz) + .04 + R() * .1, pz); d.rotation.set(-Math.PI / 2 + (R() - .5) * (R() < .25 ? 2.2 : .5), (R() - .5) * .5, R() * 6.283); d.scale.setScalar(.8 + R() * .7); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    im.receiveShadow = true; im.name = 'contratos-na-areia'; im.computeBoundingSphere(); root.add(im); }

  /* A Boca da Raiz. */
  const my = sites.mystery, boca = new THREE.Group(); boca.name = 'boca-da-raiz'; boca.position.set(my.x, groundAt(my.x, my.z), my.z); boca.rotation.y = Math.atan2(sites.offer.x - my.x, sites.offer.z - my.z); root.add(boca);
  const B = GUARDADOR.bocaEscala, by = .951 * B - GUARDADOR.bocaEnterra;
  const p3 = load('./BocaDaRaiz.glb?v=mod452').then(g => { const o = g.scene; o.scale.setScalar(B); o.position.y = by; o.traverse(m => { if (m.isMesh) pedra(m, 1.7); }); boca.add(o); });
  const garganta = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gargantaMaterial(THREE)); garganta.scale.set(.36 * B, .68 * B, 1); garganta.position.y = by - .04 * B; garganta.name = 'garganta-da-raiz'; boca.add(garganta);
  const bb = glowSprite(0xff9a30, .3, 9); bb.position.set(0, by - .2 * B, .6); boca.add(bb);
  /* o fiapo vermelho da capa da Mira, preso num dedo (a fala do herói aponta para ele) */
  const fiapo = new THREE.Mesh(new THREE.PlaneGeometry(.16, 1.1, 1, 8), new THREE.MeshStandardMaterial({ color: 0xb01822, side: THREE.DoubleSide, roughness: .9, emissive: 0x500810, emissiveIntensity: .7 })); fiapo.position.set(-.36 * B, 1.9, .46 * B * .5); boca.add(fiapo); const fp = fiapo.geometry.attributes.position, f0 = fp.array.slice();
  for (const l of [-1, 1]) { const c = Math.cos(boca.rotation.y), s = Math.sin(boca.rotation.y); solidos.push({ x: my.x + l * .62 * B * c, z: my.z - l * .62 * B * s, r: 1.5, h: 9 }); }

  /* O portal do fim e o vórtice do ritual. */
  const an = sites.angels, portal = rasgoDeLuz(THREE, brilho); portal.position.set(an.x, groundAt(an.x, an.z), an.z); portal.visible = false; root.add(portal);
  const vortice = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gargantaMaterial(THREE, { borda: 0xff7a20, fundo: 0x3a0808 })); vortice.scale.set(5.2, 7.6, 1); vortice.position.set(st.x, groundAt(sites.offer.x, sites.offer.z) + 6.2, sites.offer.z + 5.5); vortice.rotation.y = Math.PI; vortice.visible = false; vortice.name = 'vortice-do-ritual'; root.add(vortice);
  const tela = tomaTela(THREE); root.add(tela);

  const alvo = new THREE.Vector3(), q0 = new THREE.Quaternion(), mat4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3();
  return { root, boca, portal, vortice, orb, solidos, estado, pronto: Promise.all([p1, p2, p3]),
    ritual(on) { estado.alvo = on ? 1 : 0; },
    /** Toma a tela: braços fecham (1,9 s), o olho encara no escuro e o rasgo abre para a cena. Dura 4,4 s. */
    tomar() { estado.tela = 0; tela.visible = true; },
    get tomando() { return estado.tela >= 0; },
    update(dt, t, { hero, camera }) {
      estado.t = t; estado.ritual += (estado.alvo - estado.ritual) * Math.min(1, dt * 1.4); const k = estado.ritual;
      const d = Math.hypot(hero.x - orb.x, hero.z - orb.z), perto = Math.max(0, Math.min(1, (70 - d) / 45)); root.visible = d < 620; if (!root.visible) return;
      alvo.set(hero.x, hero.y + 1.4, hero.z); mat4.lookAt(alvo, orb, up); q0.setFromRotationMatrix(mat4); olho.quaternion.slerp(q0, Math.min(1, dt * 1.6));
      const u = olho.material.uniforms, pisca = Math.sin(t * .43) > .985 ? 0 : 1; u.t.value = t; u.aberto.value += ((.12 + perto * .55 + k * .5) * pisca - u.aberto.value) * Math.min(1, dt * 5); u.luz.value = .3 + perto * .3 + k * .9;
      brilho.material.opacity = .14 + perto * .1 + k * .45 + Math.sin(t * 1.7) * .03; capuz.material.opacity = k * (.5 + Math.sin(t * 7) * .12);
      garganta.material.uniforms.t.value = t; vortice.material.uniforms.t.value = t * 1.5; bb.material.opacity = .24 + Math.sin(t * 2.1) * .07;
      for (let i = 0; i < fp.count; i++) { const y = .55 - f0[i * 3 + 1]; fp.array[i * 3 + 2] = Math.sin(t * 3.4 - y * 3.2) * .13 * y; fp.array[i * 3] = f0[i * 3] + Math.sin(t * 2.3 - y * 2) * .07 * y; } fp.needsUpdate = true;
      if (portal.visible) { estado.abrePortal = Math.min(1, estado.abrePortal + dt * .4); portal.userData.abrir(estado.abrePortal * estado.abrePortal * (3 - 2 * estado.abrePortal), t); } else estado.abrePortal = 0;
      if (estado.tela >= 0) { estado.tela += dt; const s = estado.tela, v = tela.material.uniforms, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
        pv.copy(orb).project(camera); const dentro = pv.z < 1 && Math.abs(pv.x) < .9 && Math.abs(pv.y) < .9; v.c.value.set(dentro ? pv.x * (1 - ss(1, 1.9, s)) : 0, dentro ? pv.y * (1 - ss(1, 1.9, s)) : 0); v.asp.value = camera.aspect; v.t.value = t; v.k.value = ss(0, 1.9, s); v.sai.value = ss(3, 4.4, s) ** 1.6;
        if (s > 4.4) { estado.tela = -1; tela.visible = false; } }
    } };
}
