/**
 * Mod 388 — ferramentas do modo ADM (só com ?adm=1). Funções puras sobre os atores da esquadra; nada aqui grava save.
 *
 * PODERES: por padrão o jogo publicado roda o "treino dos Bispos" (BISHOP_DUEL_ONLY) e vários inimigos nascem sem magia
 * (kit vazio). O botão Poderes alterna, POR INIMIGO no alcance: quem está sem poderes ganha o kit canônico da espécie;
 * quem já tem poderes fica só no físico. O tuning de cada poder (alcance, dano, recarga) já existe no ator — só o kit,
 * reap/feint e a leitura de conjuração mudam. A troca é por ator (a.T copiado), nunca no tuning compartilhado da espécie.
 */
export const ADM_RANGE = 15; // m — alcance do Kill e dos Poderes

/** Kit canônico de magias por espécie (o mesmo que cada arquivo usa quando o treino dos Bispos está desligado). */
export const ADM_POWER_KITS = Object.freeze({
  common: { kit: undefined },          // Demônio 1: garras, espiral e juízo (kit indefinido = poderes padrão do Enemy1)
  warden: { kit: undefined, reap: 'claws', feint: 'spiral' },
  e2: { kit: ['vortex', 'trinity', 'collapse'] },
  e2boss: { kit: ['vortex', 'trinity', 'collapse'], reap: 'trinity', feint: 'collapse' },
  e3: { kit: ['nadir', 'barrage', 'singularity'] },
  e3boss: { kit: ['nadir', 'barrage', 'singularity'] },
  e4: { kit: ['d4tail', 'd4sweep', 'd4belly', 'd4bite'] },
  e4boss: { kit: ['d4tail', 'd4sweep', 'd4belly', 'd4bite', 'd4rings'] }, // Mod 389: Demônio 4 (anéis só no mini-chefe)
  vhazrael: { kit: ['throne', 'thorns', 'bombard', 'orbital'], feint: 'throne', interrupt: true }
});

/** O ator tem poderes ligados agora? (kit indefinido = poderes padrão; kit com itens = poderes; kit vazio = só físico) */
const tuningHasPowers = T => !!T && (T.kit === undefined || (Array.isArray(T.kit) && T.kit.length > 0));
export function actorHasPowers(a) { return tuningHasPowers(a && a.T); }

/** Alterna os poderes de um ator. Devolve 'on' | 'off' | null (espécie sem poderes alternáveis: Bispos 2–4 e Ganância). */
export function toggleActorPowers(a) {
  if (!a || !a.T || !a.alive) return null;
  const full = ADM_POWER_KITS[a.kind];
  if (actorHasPowers(a)) {
    if (!full) return null;
    a.admPowersOrig = a.admPowersOrig || a.T;
    a.T = { ...a.T, kit: [], reap: null, feint: null, interrupt: false };
    return 'off';
  }
  if (!full) return null;
  const base = tuningHasPowers(a.admPowersOrig) ? a.admPowersOrig : null;
  a.admPowersOrig = a.admPowersOrig || a.T;
  a.T = base || { ...a.T, ...full };
  return 'on';
}

/** Alterna os poderes de todos os vivos no alcance; resumo para a mensagem do painel. */
export function togglePowersInRange(actors, px, pz, range = ADM_RANGE) {
  const out = { on: 0, off: 0, skip: 0 };
  for (const a of actors || []) {
    if (!a || !a.alive || Math.hypot(a.x - px, a.z - pz) > range + ((a.T && a.T.radius) || 0)) continue;
    const r = toggleActorPowers(a); if (r === 'on') out.on++; else if (r === 'off') out.off++; else out.skip++;
  }
  return out;
}

/** Invocações do ADM: rig + perfil + vida (mesmos números do laboratório de inimigos). */
export const ADM_SUMMONS = Object.freeze({
  d1: { name: 'Demônio 1', rig: 'enemy1', profile: 'captor' },
  d2: { name: 'Demônio 2', rig: 'demonio2', profile: 'demon2' },
  d3: { name: 'Demônio 3', rig: 'demonio3', profile: 'demon3' },
  e4: { name: 'Demônio 4', rig: 'enemy4', profile: 'demon4' }
});

/** Destinos de teleporte do ADM. */
export const ADM_TELEPORTS = Object.freeze({
  caverna1: 'Caverna do Ato 1',
  caverna2: 'Caverna do Ato 2 (vulcão)',
  vale: 'Vale do Entardecer (planície com montanhas)',
  cinzaria: 'Cinzária (cidade do vulcão)',
  ato3: 'Início do Ato III (jornada das cerejeiras)',
  invernalia: 'Invernália (cidade do Ato 3)'
});
