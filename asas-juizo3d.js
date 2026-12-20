/**
 * Mod 457 (G13) — asas do herói no Juízo. Pedido do criador: "essas asas não estão combinando com meu corpo [...] reaproveitar
 * outras asas, outros modelos 3D que já existem em meu jogo". São as asas da Ganância (tools/asas-heroi.mjs tira só elas do
 * modelo), com penas em camadas e 8 ossos por lado, pintadas com as cores da roupa dele: branco do capuz, preto da armadura nas
 * pontas. Quando ele carrega o buraco negro, a luz roxa e dourada corre da raiz para a ponta das penas.
 */
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, GRAU = Math.PI / 180;
const PARTES = ['Root', 'Arm', 'Fore', 'Hand', 'FrontA', 'FrontB', 'BackA', 'BackB'];
/* atraso e peso de cada parte na batida: a ponta chega depois da raiz */
const CADEIA = [['Hand', .5, .5], ['FrontA', .8, .3], ['BackA', .8, .35], ['FrontB', 1.3, .6], ['BackB', 1.3, .6]];

export function createAsasJuizo(T, grupo) {
  const u = { uCarga: { value: 0 }, uTempo: { value: 0 }, uBrilho: { value: 0 } }, q = new T.Quaternion(), q2 = new T.Quaternion(), escala = new T.Vector3(); let lados = null, fase = 0, aberta = 0, voo = 0;
  grupo.name = 'AsasHeroi'; grupo.visible = false;
  function poe(obj) {
    let malha = null; const osso = {}; obj.traverse(o => { if (o.isSkinnedMesh) malha = o; if (o.isBone) osso[o.name] = o; }); if (!malha || !osso.WingR_Root || !osso.WingL_Root) return;
    malha.frustumCulled = false; malha.castShadow = false;
    /* quanto cada vértice é ponta de pena: medido na pose recolhida, em que as pontas ficam embaixo */
    const P = malha.geometry.attributes.position, a = new Float32Array(P.count); let alto = -1e9, baixo = 1e9; for (let i = 0; i < P.count; i++) { const y = P.getY(i); alto = Math.max(alto, y); baixo = Math.min(baixo, y); } for (let i = 0; i < P.count; i++) a[i] = (alto - P.getY(i)) / (alto - baixo);
    malha.geometry.setAttribute('aPonta', new T.BufferAttribute(a, 1));
    const m = malha.material = malha.material.clone(); m.side = T.DoubleSide; m.metalness = 0; m.roughness = .7;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = 'attribute float aPonta;varying float vPonta;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPonta=aPonta;');
      s.fragmentShader = 'uniform float uCarga,uTempo,uBrilho;varying float vPonta;\n' + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        float pl=clamp(dot(diffuseColor.rgb,vec3(.333))*7.,0.,1.),pt=smoothstep(.56,.93,vPonta+pl*.12);
        vec3 claro=mix(vec3(.2,.18,.19),vec3(.95,.91,.84),smoothstep(.1,.8,pl)),escuro=mix(vec3(.012,.011,.018),vec3(.11,.095,.13),pl);
        diffuseColor.rgb=mix(claro,escuro,pt);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6),on=fract(uTempo*.42-vPonta*.9),ond=smoothstep(0.,.18,on)*smoothstep(.55,.18,on);
         totalEmissiveRadiance+=diffuseColor.rgb*(.22+.2*uBrilho)+mix(vec3(1.,.78,.5),vec3(.5,.22,1.),smoothstep(.15,.7,vPonta))*(uCarga*(.1+ond*(.25+.75*pl))*.85+fr*(.03+.3*uCarga+.6*uBrilho)*(1.-.55*pt));}`); };
    m.customProgramCacheKey = () => 'asas-juizo-457';
    lados = [['R', 1], ['L', -1]].map(([n, s]) => { const o = { s }; for (const p of PARTES) { const b = osso['Wing' + n + '_' + p]; o[p] = { b, q0: b.quaternion.clone(), z: null, y: null }; } return o; });
    obj.updateMatrixWorld(true); const base = obj.getWorldQuaternion(new T.Quaternion()).invert(), eixo = (b, v) => v.applyQuaternion(base.clone().multiply(b.getWorldQuaternion(new T.Quaternion())).invert()).normalize();
    for (const o of lados) for (const p of PARTES) { o[p].z = eixo(o[p].b, new T.Vector3(0, 0, 1)); o[p].y = eixo(o[p].b, new T.Vector3(0, 1, 0)); }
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
  return { poe, update, esconde() { grupo.visible = false; aberta = 0; fase = 0; voo = 0; }, get pronta() { return !!lados; } };
}
