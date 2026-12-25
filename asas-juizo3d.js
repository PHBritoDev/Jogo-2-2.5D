/**
 * Mod 457 (G13) — asas do herói no Juízo. Pedido do criador: "essas asas não estão combinando com meu corpo [...] reaproveitar
 * outras asas, outros modelos 3D que já existem em meu jogo". São as asas da Ganância (tools/asas-heroi.mjs tira só elas do
 * modelo), com penas em camadas e 8 ossos por lado, pintadas com as cores da roupa dele: branco do capuz, preto da armadura nas
 * pontas. Quando ele carrega o buraco negro, a luz roxa e dourada corre da raiz para a ponta das penas.
 *
 * Mod 469 (R3): as mesmas penas viram as asas da alma (cena do céu), as do Anjo-Guia e as do voo. Muda só a tinta (TINTAS) e o
 * movimento: `update` é o Juízo, `posa` é o resto (repouso dobrado, batida, planeio, mergulho e curva). `some` queima a asa pena
 * por pena, da ponta para a raiz, sem transparência.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, GRAU = Math.PI / 180;
const PARTES = ['Root', 'Arm', 'Fore', 'Hand', 'FrontA', 'FrontB', 'BackA', 'BackB'];
/* atraso e peso de cada parte na batida: a ponta chega depois da raiz */
const CADEIA = [['Hand', .5, .5], ['FrontA', .8, .3], ['BackA', .8, .35], ['FrontB', 1.3, .6], ['BackB', 1.3, .6]];

export const TINTAS = Object.freeze({
  voo: { claro: [.4, .365, .35, 1, .975, .93], escuro: [.012, .011, .018, .12, .1, .125], luz: [1, .84, .62, 1, .56, .34], corte: .58 },
  heroi: { claro: [.2, .18, .19, .95, .91, .84], escuro: [.012, .011, .018, .11, .095, .13], luz: [1, .78, .5, .5, .22, 1], corte: .56 },
  /* no céu, antes de serem tiradas: inteiras e claras, sem o queimado das pontas */
  alma: { claro: [.42, .37, .33, .98, .95, .9], escuro: [.5, .38, .2, 1, .88, .6], luz: [1, .84, .5, 1, .95, .8], corte: .62 },
  /* Anjo-Guia: marfim com a ponta no ouro da armadura dele e a luz azul das gemas */
  anjo: { claro: [.3, .25, .22, .93, .88, .8], escuro: [.17, .09, .02, .72, .47, .16], luz: [1, .8, .45, .45, .72, 1], corte: .5 }
});

export function createAsasJuizo(T, grupo, tinta = TINTAS.heroi) {
  const cor = (a, i) => ({ value: new T.Vector3(a[i], a[i + 1], a[i + 2]) });
  const u = { uCarga: { value: 0 }, uTempo: { value: 0 }, uBrilho: { value: 0 }, uSome: { value: 0 }, uCorte: { value: tinta.corte }, uClaroA: cor(tinta.claro, 0), uClaroB: cor(tinta.claro, 3), uEscA: cor(tinta.escuro, 0), uEscB: cor(tinta.escuro, 3), uLuzA: cor(tinta.luz, 0), uLuzB: cor(tinta.luz, 3) }, q = new T.Quaternion(), q2 = new T.Quaternion(), escala = new T.Vector3(); let lados = null, fase = 0, aberta = 0, voo = 0, curvaS = 0, mergS = 0, forca = 0, pede = 0;
  grupo.name = 'AsasHeroi'; grupo.visible = false;
  function poe(obj) {
    let malha = null; const osso = {}; obj.traverse(o => { if (o.isSkinnedMesh) malha = o; if (o.isBone) osso[o.name] = o; }); if (!malha || !osso.WingR_Root || !osso.WingL_Root) return;
    malha.frustumCulled = false; malha.castShadow = false;
    /* quanto cada vértice é ponta de pena: medido na pose recolhida, em que as pontas ficam embaixo */
    const P = malha.geometry.attributes.position, a = new Float32Array(P.count); let alto = -1e9, baixo = 1e9; for (let i = 0; i < P.count; i++) { const y = P.getY(i); alto = Math.max(alto, y); baixo = Math.min(baixo, y); } for (let i = 0; i < P.count; i++) a[i] = (alto - P.getY(i)) / (alto - baixo);
    malha.geometry.setAttribute('aPonta', new T.BufferAttribute(a, 1));
    const m = malha.material = malha.material.clone(); m.side = T.DoubleSide; m.metalness = 0; m.roughness = .7;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = 'attribute float aPonta;varying float vPonta;varying vec3 vRepouso;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPonta=aPonta;vRepouso=position;');
      s.fragmentShader = `uniform float uCarga,uTempo,uBrilho,uSome,uCorte;uniform vec3 uClaroA,uClaroB,uEscA,uEscB,uLuzA,uLuzB;varying float vPonta;varying vec3 vRepouso;
      float asaH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float asaN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(asaH(i),asaH(i+vec3(1,0,0)),f.x),mix(asaH(i+vec3(0,1,0)),asaH(i+vec3(1,1,0)),f.x),f.y),mix(mix(asaH(i+vec3(0,0,1)),asaH(i+vec3(1,0,1)),f.x),mix(asaH(i+vec3(0,1,1)),asaH(i+vec3(1,1,1)),f.x),f.y),f.z);}
      ` + s.fragmentShader
        .replace('#include <map_fragment>', `float asaB=1.;if(uSome>.001){asaB=(1.-vPonta)*.62+asaN(vRepouso*46.)*.26+asaN(vRepouso*150.)*.12-uSome*1.12;if(asaB<0.)discard;}
        #include <map_fragment>
        float pl=clamp(dot(diffuseColor.rgb,vec3(.333))*7.,0.,1.),pt=smoothstep(uCorte,uCorte+.37,vPonta+pl*.12);
        vec3 claro=mix(uClaroA,uClaroB,smoothstep(.1,.8,pl)),escuro=mix(uEscA,uEscB,pl);
        diffuseColor.rgb=mix(claro,escuro,pt);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6),on=fract(uTempo*.42-vPonta*.9),ond=smoothstep(0.,.18,on)*smoothstep(.55,.18,on);
         totalEmissiveRadiance+=diffuseColor.rgb*(.22+.2*uBrilho)+mix(uLuzA,uLuzB,smoothstep(.15,.7,vPonta))*(uCarga*(.1+ond*(.25+.75*pl))*.85+fr*(.03+.3*uCarga+.6*uBrilho)*(1.-.55*pt));
         if(uSome>.001){float bo=smoothstep(.075,0.,asaB);totalEmissiveRadiance+=mix(uLuzA*1.1,vec3(1.,.97,.9)*2.2,bo*bo)*bo;}}`); };
    m.customProgramCacheKey = () => 'asas-juizo-469';
    lados = [['R', 1], ['L', -1]].map(([n, s]) => { const o = { s }; for (const p of PARTES) { const b = osso['Wing' + n + '_' + p]; o[p] = { b, q0: b.quaternion.clone(), z: null, y: null, x: null }; } return o; });
    obj.updateMatrixWorld(true); const base = obj.getWorldQuaternion(new T.Quaternion()).invert(), eixo = (b, v) => v.applyQuaternion(base.clone().multiply(b.getWorldQuaternion(new T.Quaternion())).invert()).normalize();
    for (const o of lados) for (const p of PARTES) { o[p].z = eixo(o[p].b, new T.Vector3(0, 0, 1)); o[p].y = eixo(o[p].b, new T.Vector3(0, 1, 0)); o[p].x = eixo(o[p].b, new T.Vector3(1, 0, 0)); }
    grupo.clear(); grupo.add(obj); grupo.userData.asset = 'AsasHeroi.glb';
  }
  function update(heroi, { open = 0, t = 0, dt = 0, charge = 0, burst = 0, throwing = 0, dive = 0 }) {
    grupo.visible = !!heroi && !!lados && open > .015; if (!grupo.visible) return;
    if (heroi.back && grupo.parent !== heroi.back) { grupo.removeFromParent(); grupo.position.copy(heroi.pos); grupo.rotation.set(0, heroi.yaw, 0); grupo.scale.setScalar(1); grupo.updateMatrixWorld(true); heroi.back.attach(grupo); }
    heroi.back?.getWorldScale(escala); const tam = 1.62 * (heroi.scale || .56) / .56; grupo.scale.setScalar(tam * (.35 + .65 * suave(open * 2)) / Math.max(.001, escala.x || 1));
    /* sobe batendo forte, depois paira devagar; no arremesso as asas vão para trás e voltam de uma vez */
    const subida = 1 - suave((t - 2.6) / 1.2), k = 1 - Math.exp(-dt * 7); aberta += (open - aberta) * (dt ? k : 1); voo += (throwing - voo) * k;
    fase += dt * Math.PI * 2 * (.42 + 1.05 * subida + .5 * dive); const amp = (9 + 24 * subida + 12 * dive) * aberta, bate = x => Math.sin(x + .45 * Math.sin(x)), b0 = bate(fase), w = -4 + 84 * aberta - 14 * voo;
    for (const o of lados) { const s = o.s, gira = (p, eixo, g) => q.setFromAxisAngle(o[p][eixo], s * g * GRAU);
      o.Root.b.quaternion.copy(o.Root.q0).multiply(gira('Root', 'z', w * .08 + amp * .1 * b0));
      o.Arm.b.quaternion.copy(o.Arm.q0).multiply(gira('Arm', 'z', w * .16 + amp * .26 * Math.sin(fase - .35))).multiply(q2.setFromAxisAngle(o.Arm.y, s * (26 * voo - amp * .3 * Math.cos(fase)) * GRAU));
      o.Fore.b.quaternion.copy(o.Fore.q0).multiply(gira('Fore', 'z', w * .78 + amp * .7 * b0));
      for (const [p, d, f] of CADEIA) o[p].b.quaternion.copy(o[p].q0).multiply(gira(p, 'z', amp * f * (bate(fase - d) - b0) + 5 * d * aberta)); }
    u.uCarga.value = charge; u.uTempo.value = t; u.uBrilho.value = burst;
  }
  const q3 = new T.Quaternion(), TORCE = { Arm: 14, Fore: 26, Hand: 10, FrontA: 4, FrontB: 4, BackA: 4, BackB: 4 };
  /**
   * Mod 469 — movimento fora do Juízo. abre 0 (dobrada nas costas) a 1 (toda aberta); bate 0..1 (força da batida contínua);
   * mergulho recolhe as asas para trás; curva -1..1 (inclina uma asa contra a outra); plano 0..1
   * abre o arco da asa, que em pé abraça o corpo e deitado viraria uma concha para baixo. `bater()` dá uma batida forte só.
   */
  function posa({ dt = 0, t = 0, abre = 0, bate = 0, ritmo = 1, mergulho = 0, curva = 0, some = 0, luz = 0, brilho = 0, plano = 0 }) {
    if (!lados) return; const k = r => 1 - Math.exp(-dt * r); u.uSome.value = some; u.uTempo.value = t; u.uCarga.value = luz; u.uBrilho.value = brilho;
    aberta += (abre - aberta) * k(6); mergS += (mergulho - mergS) * k(5); curvaS += (curva - curvaS) * k(4); pede = Math.max(bate, pede - dt * 1.5); forca += (pede - forca) * k(pede > forca ? 16 : 9);
    /* a batida desce rápido e com a asa inteira; sobe devagar e dobrada no cotovelo e no pulso */
    fase += dt * Math.PI * 2 * ritmo * (forca > .02 ? .55 + .95 * forca : .16); const onda = d => { const x = fase - d; return Math.sin(x + .55 * Math.sin(x)); }, subindo = Math.max(0, Math.cos(fase - .2)) * forca;
    const ar = aberta * (1 - .5 * mergS), golpe = aberta * (4 + 34 * forca), w = -4 + 78 * ar - 22 * subindo * aberta, arco = 9 * aberta + 6 * mergS;
    for (const o of lados) { const s = o.s, gz = (p, g) => q.setFromAxisAngle(o[p].z, s * g * GRAU), gy = (p, g) => q2.setFromAxisAngle(o[p].y, s * g * GRAU), lado = curvaS * s * 11 * aberta,
        /* z abre no plano das costas; x leva a asa para trás (+) ou para a frente; y torce em volta do comprimento dela */
        poe = (p, z, x, y = 0) => o[p].b.quaternion.copy(o[p].q0).multiply(gz(p, z)).multiply(q3.setFromAxisAngle(o[p].x, x * GRAU)).multiply(gy(p, y + (TORCE[p] || 0) * plano * aberta));
      poe('Root', w * .1, 0, arco * .3 + golpe * .28 * onda(0) + lado * .5); poe('Arm', w * .2 - 10 * mergS, 0, arco * .4 + golpe * .5 * onda(.22) + lado * .5 + 20 * mergS); poe('Fore', w * .72, golpe * .4 * onda(.5));
      for (const [p, d, f] of CADEIA) poe(p, (5 * d - 16 * subindo * f) * aberta + Math.sin(t * (1.7 + d) + d * 5 + s) * .7, golpe * .55 * f * onda(.6 + d * .8) + Math.sin(t * 7.3 + d * 9) * mergS * 1.2); }
  }
  return { poe, posa, update, bater(f = 1) { /* começa com a asa atrás e desce */ pede = Math.max(pede, f); fase = 1.35; }, get forca() { return forca; }, get fase() { return fase; }, osso(nome) { for (const o of lados || []) for (const p of PARTES) if (o[p].b.name === nome) return o[p].b; return null; },
    descarta() { grupo.removeFromParent(); grupo.traverse(o => { if (o.isMesh) o.material.dispose(); }); lados = null; }, esconde() { grupo.visible = false; aberta = 0; fase = 0; voo = 0; }, get pronta() { return !!lados; } };
}
