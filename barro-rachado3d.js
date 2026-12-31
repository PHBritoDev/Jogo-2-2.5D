/** Mod 562 — o barro rachado do rio seco (Ato VI). A rachadura era pintada nos cantos de uma malha de cinco metros: virava mancha lisa.
 *  Agora cada placa de barro é desenhada no chão: fenda escura, borda seca mais clara, cor própria e um leve relevo. Some com a distância. */
export const GLSL_BARRO = `
vec2 bH(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 bPlaca(vec2 p){vec2 i=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float md=8.,id=0.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.12+.76*bH(i+g),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=bH(i+g+7.).x;}}
md=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),o=.12+.76*bH(i+g),r=g+o-f;if(dot(mr-r,mr-r)>.0001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
return vec3(md,id,sqrt(dot(mr,mr)));}`;
/** `origem` = onde o rio começa; ali ainda é capim, e o barro vai abrindo com a distância. `x1` = onde a areia do deserto toma conta. */
export function rachaBarro(mat, { origem, x1 }) {
  const antes = mat.onBeforeCompile, chave = mat.customProgramCacheKey ? mat.customProgramCacheKey.call(mat) : '';
  mat.onBeforeCompile = (sh, r) => {
    antes?.call(mat, sh, r); if (!sh.vertexShader.includes('vDW')) return;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPlano;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvPlano=objectNormal.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPlano;' + GLSL_BARRO).replace('#include <color_fragment>', `#include <color_fragment>
float bK=smoothstep(.93,.985,vPlano)*smoothstep(50.,210.,distance(vDW.xz,vec2(${origem.x.toFixed(1)},${origem.z.toFixed(1)})))*(1.-smoothstep(${(x1 - 70).toFixed(1)},${(x1 - 15).toFixed(1)},vDW.x))*(1.-smoothstep(34.,70.,length(vViewPosition)));
if(bK>.01){vec2 bp=vDW.xz*1.1+.2*sin(vDW.zx*1.7);vec3 G=bPlaca(bp),F=bPlaca(bp*2.7+3.);float aa=fwidth(bp.x)+fwidth(bp.y);
float fen=1.-smoothstep(.015,.05+aa*.6,G.x),fin=(1.-smoothstep(.01,.05+aa*1.6,F.x))*.6*step(.42,G.y),bor=smoothstep(.05,.1,G.x)*(1.-smoothstep(.1,.24,G.x));
vec3 bc=diffuseColor.rgb*(.86+.26*G.y)*(1.+.2*bor);bc=mix(bc,diffuseColor.rgb*vec3(.24,.2,.17),max(fen,fin));diffuseColor.rgb=mix(diffuseColor.rgb,bc,bK);}`)
      .replace('#include <lights_physical_fragment>', `if(bK>.01){vec2 bp=vDW.xz*1.1+.2*sin(vDW.zx*1.7);float e=bPlaca(bp).x,ex=bPlaca(bp+vec2(.03,0.)).x,ez=bPlaca(bp+vec2(0.,.03)).x;vec2 bg=vec2(smoothstep(0.,.16,ex)-smoothstep(0.,.16,e),smoothstep(0.,.16,ez)-smoothstep(0.,.16,e))*1.5*bK;normal=normalize(normal-(viewMatrix*vec4(bg.x,0.,bg.y,0.)).xyz);}
#include <lights_physical_fragment>`);
  };
  mat.customProgramCacheKey = () => chave + '|barro562'; return mat;
}
