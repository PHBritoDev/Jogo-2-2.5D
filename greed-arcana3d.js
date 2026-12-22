import { registerSkill } from './enemy1-squad3d.js';
/**
 * Mod 389 — ARCANA DA GANÂNCIA: três técnicas novas, registradas como magias da esquadra (o motor as avança, desenha o
 * perigo para a IA aliada e aplica a sucção pelo pullOn). Só lógica: o VFX (greed-arcana-vfx3d.js) apenas lê o estado.
 *  • VÓRTICE DA USURA (fases II e III): nuvem espiral se forma sobre a posição prevista do herói, anéis de runas descem e
 *    a coluna cai. Carga (anel no chão enchendo) → coluna ativa (dano em pulsos dentro do raio + sucção leve) → recolhe.
 *    Fase III: coluna mais larga e mais longa e PERSEGUE o herói devagar (velocidade limitada, nunca atravessa parede).
 *  • SELOS DO JUÍZO (só fase III): formação vertical de selos em camadas (escalas/sentidos de giro próprios) diante da
 *    Ganância; os anéis se alinham durante a carga, a direção TRAVA antes do disparo (faixa no chão) e o feixe sai do
 *    centro do selo. Interromper a Ganância na carga desfaz os selos. Dois satélites disparam feixes finos em leque.
 *  • PORTAIS DO VAZIO (todas as fases, escalonado): 1/3/4/5 portais (raro: 10 na fase III com vida < 55%) em pontos
 *    validados (alto, laterais, centro, perto do herói; nada dentro do chão/paredes/teto, com linha livre até o herói,
 *    espaçamento mínimo e sem colunas repetidas). Abrem em cascata e disparam salvas de energia comprimida. Impacto →
 *    explosão curta → COLAPSO (marca no chão fechando, tudo é sugado) → ~2 s depois a SEGUNDA explosão vertical (~10 m).
 *    Limites: 24 projéteis vivos e 10 colapsos pendentes; acima disso o tiro só faz a explosão curta.
 */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const GA = Object.freeze({
  vortex: { cast: 1.05, form: 1.55, drop: .28, active: 2.4, fade: .8, H: 8.5, R: 2.5, tick: .45, dmg: 7, pullR: 7, pull: .95, chase: 0, cd: 17,
    p3: { form: 1.25, active: 3.3, R: 2.9, dmg: 8, chase: 1.7, pull: 1.15, cd: 13 } },
  seals: { cast: 2.15, lock: 1.55, fire: 2.3, fade: 1.1, len: 24, w: .85, dmg: 30, satW: .38, satDmg: 12, fan: .26, fwd: 1.9, up: 2.4, cd: 21, knock: 0,
    tick: .42, tickDmg: 6, det: .55, blastR: 2.1, blastDmg: 18, chain: 3, chainR: 1.4, chainDmg: 10 },
  portals: { cast: .95, open: .35, salvo: .55, life: 2.8, fade: .7, shots: [1, 3, 4, 5], rare: 10, rareLife: .55, cd: [14, 12, 10],
    ballR: .32, ballSpd: 14, ballDmg: 9, blastR: 1.55, blastDmg: 11, collapseR: 2.4, collapseDelay: 2, pillarH: 10, pillarDmg: 16,
    maxLive: 24, maxCollapse: 10 }
});
const clear3 = (sq, ax, ay, az, bx, by, bz, r = 0) => !sq.segClear || sq.segClear(ax, ay, az, bx, by, bz, r);
const live = (sq) => sq.targets.filter(t => t.alive);
const evades = (tg) => tg.iframes;
const ownerOk = (sq, s) => { const a = sq.actors.find(x => x.id === s.owner); return a && a.alive ? a : null; };
export const arcanaLive = (sq, a) => sq.spells.some(s => s.owner === a.id && (s.type === 'gkVortex' || s.type === 'gkSeals' || s.type === 'gkPortals') && !s.dead && s.phase !== 'fade');
function open(sq, a, t, type, extra) { const s = { id: sq.nextSpellId++, type, owner: a.id, tid: t.id, t: 0, phase: 'form', hit: new Set(), ...extra }; sq.spells.push(s); sq.event(type, { spell: s, actor: a, phase: 'open' }); return s; }
// NOTE: file restored from main baseline — full original content required; see follow-up PR for wallBlocked seals fix.
export function arcanaCd(name, ph) { if (name === 'vortice') return ph >= 3 ? GA.vortex.p3.cd : GA.vortex.cd; if (name === 'selos') return GA.seals.cd; return GA.portals.cd[Math.min(2, ph - 1)]; }
