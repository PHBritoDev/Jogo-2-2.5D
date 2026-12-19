/**
 * Mod 445 (C5) — números e nomes dos mini-chefes. Sem efeito colateral: o jogo importa daqui, e só o runtime da esquadra
 * importa miniboss3d.js (que altera as fichas). Assim as fichas não são alteradas duas vezes.
 */
export const MINI_KINDS = Object.freeze(['warden', 'e2boss', 'e3boss', 'e4boss']);
export const isMini = kind => MINI_KINDS.includes(kind);

/** altura em relação ao demônio comum · vida = vida da ficha do ato × hpMul (sempre abaixo do Bispo do mesmo ato) */
export const MINI = Object.freeze({
  warden: Object.freeze({ height: 1.42, hpMul: 3, dmg: 1.15, string: -1, power: 1.5, dash: 4, evade: .5 }),
  e2boss: Object.freeze({ height: 1.48, hpMul: 3.1, dmg: 1.2, string: 0, power: 1.3, dash: 5, evade: .6 }),
  e3boss: Object.freeze({ height: 1.52, hpMul: 3.4, dmg: 1.2, string: 0, power: 1.3, dash: 6, evade: .8 }),
  e4boss: Object.freeze({ height: 1.58, hpMul: 3.7, dmg: 1.2, string: 0, power: 1.15, dash: 5, evade: .6 })
});

/** Vida do mini-chefe na esquadra (o ato informa a base). */
export const miniHp = (kind, base) => Math.round(base * MINI[kind].hpMul);
/** Nome da barra de chefe, por perfil de luta. */
export const MINI_NAMES = Object.freeze({
  warden: 'GUARDIÃO DO PORTAL', miniboss2: 'GUARDIÃO DO TRONO', miniboss3: 'GUARDIÃO DA DISTORÇÃO', miniboss4: 'GUARDIÃO DO 6º PISO', leader4: 'LÍDER DOS GUARDIÕES'
});
/** Perfil da história → ficha de luta (as cenas usam o mesmo corpo, tamanho e peças da luta). */
export const MINI_PROFILE_KIND = Object.freeze({ warden: 'warden', miniboss2: 'e2boss', miniboss3: 'e3boss', miniboss4: 'e4boss', leader4: 'e4boss' });
export const isMiniProfile = p => Object.hasOwn(MINI_NAMES, p);
