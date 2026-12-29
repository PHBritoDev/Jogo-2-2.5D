/**
 * Mod 395 — TESTAR na Loja Central (Relicário): roteiro da demonstração de cada item. Regras puras (testes em
 * tests/loja3d-mod395.test.mjs). A demonstração usa o herói, a espada e as habilidades REAIS do jogo contra a Sentinela
 * de treino, com posse TEMPORÁRIA: nada é comprado, nada é salvo, e tudo volta ao estado anterior no fim.
 */
const SKILL_DUR = { magic: 6.4, magic2: 7.5, magic3: 7.5, ultimate: 12, skill_x_rupture: 5.5, skill_twin_portals: 7, skill_judgment_dragon: 7.5, skill_storm_eye: 6 };
const UPGRADE_BASE = { magic_plus: 'magic', magic2_plus: 'magic2', magic3_plus: 'magic3' };

/** Roteiro: { grant: {own:[ids], skill, sword, coat}, steps: [{t, act, arg}], dur, label } ou null quando não há o que mostrar. */
export function demoScript(item) {
  if (!item) return null;
  if (item.kind === 'coat') return { label: 'Casaco de Pele', grant: { own: [], coat: true }, steps: [{ t: .2, act: 'coat' }, { t: 1.4, act: 'attack' }, { t: 1.85, act: 'attack' }], dur: 4.2 };
  if (item.kind === 'sword') {
    const id = item.id, steps = [{ t: .15, act: 'equip', arg: id }];
    for (const t of [.7, 1.1, 1.5, 1.95]) steps.push({ t, act: 'attack' });
    steps.push({ t: 3.1, act: 'rite' });
    return { label: item.name, grant: { own: id === 'prota' ? [] : [id], sword: id }, steps, dur: 7 };
  }
  if (item.kind === 'forja') return { label: item.name, grant: { own: [item.id] }, steps: [.4, .85, 1.3, 1.8].map(t => ({ t, act: 'attack' })).concat({ t: 3, act: 'rite' }), dur: 6.5 };
  if (item.kind === 'skill' || item.kind === 'upgrade') {
    const skill = UPGRADE_BASE[item.id] || item.id, own = item.kind === 'upgrade' ? [item.id, skill] : [item.id];
    const steps = [{ t: .5, act: 'cast', arg: skill }];
    if (skill === 'magic') for (let i = 0; i < 5; i++) steps.push({ t: 1.5 + i * .55, act: 'attack' }); // o Cerco dispara uma lâmina por GOLPE
    return { label: item.name, grant: { own, skill }, steps, dur: SKILL_DUR[skill] || 6.5 };
  }
  return null;
}

/** Linha do tempo: devolve as ações entre (t0, t1]. */
export function dueSteps(script, t0, t1) { return script.steps.filter(s => s.t > t0 && s.t <= t1); }

/** Estado que precisa voltar exatamente como estava depois do TESTAR (o que o jogo salva). */
export const DEMO_RESTORE_KEYS = Object.freeze(['owned', 'skillSet', 'equippedSword', 'coatOwned', 'coatOn', 'mana', 'hp', 'cooldowns']);
export function snapshotDemo(s) {
  return { owned: new Set(s.owned), skillSet: s.skillSet ? new Set(s.skillSet) : null, equippedSword: s.equippedSword, coatOwned: !!s.coatOwned, coatOn: !!s.coatOn, mana: s.mana, hp: s.hp, cooldowns: { ...s.cooldowns } };
}
