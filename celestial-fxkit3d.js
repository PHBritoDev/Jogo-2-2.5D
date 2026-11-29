/**
 * MOD 229 / 239 — kit de VFX compartilhado pelas Skills 2, 3, Ultimate e Magias Extras.
 *
 * Tudo é instanciado (uma chamada de desenho por sistema), com buffers fixos alocados uma vez e reaproveitados a cada
 * quadro: nenhuma alocação por quadro, nenhuma luz dinâmica e nenhuma textura externa. Os formatos (brilho, fumaça,
 * cintilação de 4 pontas, brasa alongada, onda de choque, marca queimada) são desenhados no fragment shader, então as
 * partículas nunca aparecem como quadrados.
 */
const SOFT_VERT = `
attribute vec4 aColor; attribute vec3 aMeta; varying vec4 vC; varying vec2 vUv; varying float vKind; varying float vSeed;
void main(){
 vUv=uv; vC=aColor; vKind=aMeta.x; vSeed=aMeta.z;
 vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 float sx=length(instanceMatrix[0].xyz), sy=length(instanceMatrix[1].xyz);
 float r=aMeta.y; vec2 p=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy;
 c.xy+=p*vec2(sx,sy);
 gl_Position=projectionMatrix*c;
}`;
