// Mod 472 (N7) — a jornada em números. Usa as mesmas tabelas do jogo; nada aqui é copiado à mão além da ordem das lutas.
// node tools/balanco/jornada.mjs            mostra a tabela
// node tools/balanco/jornada.mjs --grava    refaz docs/galaxia1/BALANCEAMENTO.md
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { ACT1 } from '../../act1-flow.js';
import { ACT2 } from '../../act2-flow.js';
import { ACT3N } from '../../act3-flow.js';
import { ONDAS } from '../../cerco3.js';
import { ESPECIES } from '../../demonios-estrada.js';
import { ACT4N, FLOORS } from '../../act4-flow.js';
import { PREMIO } from '../../provas-torre.js';
import { ROUNDS } from '../../act5-flow.js';
import { PREMIO5 } from '../../arena5.js';
import { ACT6N, REMATCH, GREED_FORMS } from '../../act6-flow.js';
import { ACT7N, GASPAR } from '../../act7-flow.js';
import { DIMENSIONS } from '../../dimensions3d.js';
import { ROAD } from '../../prologue-road-flow.js';
import { XP_REWARDS, KILL_REWARDS, killReward, levelFromXp, statsForLevel, SHOP_ITEMS, SWORDS, LEVELS } from '../../progression3d.js';
import { leEvolucao } from '../../evolucao.js';
import { CENA, COMUM, FORTE, num } from '../../moedas3d.js';
import { larga } from '../../materiais.js';
import * as FORJA from '../../forja.js';
import { forcaDoAto, vidaDoInimigo, pesoDoGolpe, PESO, alivio, lutaSolo } from '../../equilibrio3d.js';

/** Dano por segundo medido no jogo com golpe contínuo, sem poderes, no nível 1 (Mod 467). */
export const DPS_ESPADA = Object.freeze({ prota: 66, aurora: 81, vigilia: 84, quantum: 98, sakura: 104, celeste: 126 });
/** Parte do tempo em que quem joga está de fato batendo: o resto é desviar, correr e esperar a brecha. */
export const TEMPO_BATENDO = .45;
const COBRADOR = { 2: 1.5, 3: 2.8, 5: 3.4, 6: 3.6 }; // COBRADOR_VIDA em mundo-3d-prototype.js (o teste confere)
export { COBRADOR };

const luta = (ato, nome, kind, n, ficha, perfil, step, mais = {}) => ({ ato, nome, kind, n, vida: vidaDoInimigo(kind, ficha, n, step), perfil, step, ...mais });
const cobra = (ato, nome, n, step, mais) => luta(ato, nome, 'bandit', n, ROAD.banditHp * COBRADOR[ato === 1 ? 2 : ato], 'bandit1', step, mais);
/** As quatro ondas da estalagem misturam espécies: uma linha por espécie; o prêmio da onda vai na primeira. */
function ondasDoCerco() {
  return ONDAS.flatMap((o, i) => { const kinds = [...new Set(o.foes.map(f => f[0]))], n = o.foes.length;
    return kinds.map((k, j) => ({ ...luta(3, 'Estalagem, onda ' + (i + 1), k, o.foes.filter(f => f[0] === k).length, 0, ESPECIES[k].perfil, 17, j ? {} : { xp: XP_REWARDS.rescue + (o.presos ? XP_REWARDS.ruin : 0), ouro: CENA[2] + (o.presos ? 180 : 0) }), vida: vidaDoInimigo(k, 0, n, 17) })); });
}
export function lutas() {
  const L = [
    luta(1, 'Trilha', 'common', 1, 100, 'captor', 1), luta(1, 'Trilha (dois)', 'common', 2, 100, 'captor', 1), luta(1, 'Gaiolas', 'common', 2, 110, 'captor', 2),
    luta(1, 'Celeiro', 'common', 5, 110, 'captor', 3, { xp: XP_REWARDS.rescue, ouro: ACT1.rescueReward }), cobra(1, 'Cobradores do Dízimo', 5, 4),
    luta(1, 'A chacina', 'common', 3, ACT1.massacreHp, 'captor', 5, { xp: XP_REWARDS.rescue }), luta(1, 'Guardião do Portal', 'warden', 1, ACT1.wardenHp, 'warden', 6, { ouro: ACT1.wardenReward }),
    luta(1, 'VHAZRAEL', 'vhazrael', 1, DIMENSIONS.bishop1.hp, null, 7, { chefe: true, xp: XP_REWARDS.vhazrael, ouro: ACT1.vhazraelReward }),
    cobra(2, 'Família Arruda', 3, 9, { xp: XP_REWARDS.rescue }), luta(2, 'Portão do vulcão', 'e2', 2, ACT2.enemy2Hp, 'demon2', 11), luta(2, 'Laboratório', 'e2', 3, ACT2.enemy2Hp, 'demon2', 12),
    luta(2, 'Salão dos cinco', 'e2', 5, ACT2.enemy2Hp, 'demon2', 12), luta(2, 'Guardião do Trono', 'e2boss', 1, ACT2.minibossHp, 'miniboss2', 12),
    luta(2, 'VORGAZHEK', 'vorgazhek', 1, ACT2.bossHp, null, 13, { chefe: true, xp: ACT2.xp, ouro: ACT2.reward }),
    luta(3, 'O trenó', 'e3', 3, ACT3N.enemy3Hp, 'demon3', 15, { xp: XP_REWARDS.rescue * 3, ouro: CENA[2] * 2 }),
    ...ondasDoCerco(), luta(3, 'Guarda do trono', 'e3', ACT3N.hallFoes, ACT3N.enemy3Hp, 'demon3', 18), luta(3, 'Cofre dos Anos', 'e3', ACT3N.vaultFoes, ACT3N.enemy3Hp, 'demon3', 18, { xp: XP_REWARDS.ruin, ouro: 180 }),
    luta(3, "ZAR'KHAEL", 'zarkhael', 1, ACT3N.bossHp, null, 19, { chefe: true, xp: ACT3N.xp, ouro: ACT3N.reward }),
    luta(4, 'Posto da Muda', 'bandit', 3, ACT4N.banditHp, 'bandit4', 21)
  ];
  const premio = { xp: 0, ouro: 0 }; // as provas da torre (Mod 507) não são luta: o prêmio delas entra na linha do líder
  FLOORS.forEach((f, i) => { if (!f || f.rest) return; if (f.prova) { premio.xp += PREMIO.xp; premio.ouro += CENA[3] * PREMIO.cenas; } if (f.foes) L.push(luta(4, i + 'º piso', 'e4', f.foes, ACT4N.enemy4Hp, 'demon4', 22));
    if (f.leader) L.push(luta(4, 'Líder dos Guardiões', 'e4boss', 1, ACT4N.leaderHp, 'leader4', 22, premio)); });
  L.push(luta(4, 'VÉRAXION', 'veraxion', 1, ACT4N.bossHp, null, 23, { chefe: true, xp: ACT4N.xp, ouro: ACT4N.reward }), cobra(5, 'O desertor', 3, 25, { xp: XP_REWARDS.rescue }));
  for (const r of ROUNDS) { const mais = { xp: PREMIO5.xp, ouro: Math.round(CENA[4] * PREMIO5.cenas) }; // Mod 508: cinco lutas com espécies misturadas; a última é o campeão de ouro
    if (r.campeao) { L.push({ ato: 5, nome: 'Campeão de ouro', kind: 'campeao', n: 1, vida: vidaDoInimigo('campeao', 0, 1, 25), perfil: 'campeao', step: 25, ...mais }); continue; }
    [...new Set(r.especies)].forEach((k, i) => L.push({ ...luta(5, 'Coliseu ' + r.n + ' · ' + r.nome, k, r.especies.filter(x => x === k).length, 0, ESPECIES[k].perfil, 25, i ? {} : mais), vida: vidaDoInimigo(k, 0, r.especies.length, 25) })); }
  L.push(cobra(6, 'Cobradores da Água', 3, 27, { xp: XP_REWARDS.rescue }));
  const RV = { bishop1: 'vhazrael', bishop2: 'vorgazhek', bishop3: 'zarkhael', bishop4: 'veraxion' };
  for (const r of REMATCH) L.push(luta(6, 'Revanche · ' + r.name, RV[r.key], 1, r.hp, null, 28, { chefe: true, xp: XP_REWARDS.revanche, ouro: ACT6N.revanche }));
  const g = vidaDoInimigo('greedA', GREED_FORMS[0].hp, 1, 34);
  const fim = ({ ato: 7, nome: 'GANÂNCIA (três formas)', kind: 'greedA', n: 1, vida: g + Math.round(g * 1.15) + Math.round(Math.round(g * 1.15) * 1.25), perfil: null, step: 34, chefe: true, xp: ACT6N.xp, ouro: ACT6N.reward });
  L.push({ ato: 7, nome: GASPAR.name, kind: 'dragao', n: 1, vida: Math.round(GASPAR.hp * 1.55 * forcaDoAto(33).vida), perfil: null, step: 33, xp: ACT7N.xp, ouro: ACT7N.reward }); L.push(fim); // Mod 556: o dragão é o penúltimo
  return L;
}

/** Ordem em que um jogador comum gasta: primeiro a espada do momento, depois os poderes. */
const COMPRAS = ['aurora', 'magic', 'magic2', 'magic3', 'vigilia', 'quantum', 'celeste', 'ultimate', 'skill_twin_portals', 'skill_judgment_dragon', 'magic_plus', 'magic2_plus', 'magic3_plus', 'skill_storm_eye', 'skill_x_rupture'];
/** Só as lutas da história, sem missão paralela, conquista nem arquivo: o caso mais pobre. */
export function simula() {
  let xp = 0, ouro = ACT1.purse, espada = 'prota'; const tem = new Set(), linhas = [], bolsa = {}, azar = {}, F = FORJA.leForja(null); let semente = 7; const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const luz = step => leEvolucao({}, step, 0).despertar, grau = step => levelFromXp(xp, luz(step)); let passo = 0;
  const compra = step => { for (const id of COMPRAS) { const i = SHOP_ITEMS.find(q => q.id === id); if (!i) throw Error('poder sem ficha: ' + id); if (tem.has(id) || step < i.step || grau(step) < i.level || ouro < i.cost || (i.requires && !tem.has(i.requires))) continue; tem.add(id); ouro -= i.cost; if (i.kind === 'sword') espada = id; } };
  for (const l of lutas()) {
    compra(l.step); for (const v of FORJA.fundiveis(F, espada, tem)) ouro -= FORJA.funde(F, v, espada, ouro, tem); for (let g; (g = FORJA.melhoraEspada(F, espada, ouro, bolsa)); ) ouro -= g; passo = l.step; const nivel = grau(passo), s = statsForLevel(nivel, luz(passo)), dps = DPS_ESPADA[espada] * (1 + s.damageBonus) * FORJA.forca(F, espada);
    const vida = l.vida, total = vida * l.n;
    linhas.push({ ...l, vida, total, estado: { xp, owned: [...tem], sword: espada, forja: { nivel: { ...F.nivel }, fundidas: [...F.fundidas], cavalo: F.cavalo || 0 } }, nivel, despertar: luz(passo), heroi: s.maxHP, espada, ouroAntes: ouro, lamina: FORJA.nivelDa(F, espada), segundos: total / (dps * TEMPO_BATENDO), peso: pesoDoGolpe(l.step, !!l.chefe, l.kind === 'dragao' || lutaSolo(l.perfil)) });
    const r = l.perfil ? killReward(l.perfil, l.step) : { xp: 0, gold: 0 }; xp += r.xp * l.n + (l.xp || 0); ouro += r.gold * l.n + (l.ouro || 0);
    if (l.perfil) for (let i = 0; i < l.n; i++) for (const d of larga({ ato: l.ato, chefe: /^(warden|miniboss|leader)/.test(l.perfil), azar, sorte })) bolsa[d.id] = (bolsa[d.id] || 0) + d.n;
  }
  compra(99);
  return { linhas, fim: { xp, ouro, nivel: grau(35), tem, forja: F, bolsa } };
}

const min = s => s < 90 ? Math.round(s) + ' s' : (s / 60).toFixed(1).replace('.', ',') + ' min';
export function documento() {
  const { linhas, fim } = simula(), o = [];
  o.push('# Balanceamento da Galáxia 1 (N7)', '', '> Gerado por `node tools/balanco/jornada.mjs --grava` a partir das tabelas do jogo. Não edite à mão: o teste', '> `tests/equilibrio-mod472.test.mjs` compara este arquivo com o código.', '',
    'Regra do criador: Bispo com vida muito grande; nada fácil demais, nada impossível demais.', '',
    '## As lutas, na ordem', '', '“Tempo” é a conta com o jogador batendo ' + Math.round(TEMPO_BATENDO * 100) + '% do tempo, só com a espada. Poder encurta; desviar muito alonga.', '',
    '| Ato | Luta | Quantos | Vida de cada | Herói (nível · Despertar · vida) | Espada (nível) | Tempo | Peso do golpe |', '|---|---|---|---|---|---|---|---|');
  for (const l of linhas) o.push(`| ${l.ato} | ${l.chefe ? '**' + l.nome + '**' : l.nome} | ${l.n} | ${l.vida} | ${l.nivel} · ${l.despertar} · ${l.heroi} | ${SWORDS[l.espada].name} (${l.lamina}) | ${min(l.segundos)} | ×${String(l.peso).replace('.', ',')} |`);
  o.push('', `No fim da história, sem nenhuma missão paralela: nível ${fim.nivel} de ${LEVELS.length}, ${fim.tem.size} de ${SHOP_ITEMS.length} itens da loja e ${fim.ouro} moedas na bolsa.`, '',
    '## O golpe do inimigo por ato', '', 'O herói vai de ' + statsForLevel(1).maxHP + ' a ' + statsForLevel(LEVELS.length, 7).maxHP + ' de vida. Sem peso, o fim do jogo seria a parte mais fácil.', '', '| Ato | Bando | Mini-chefe, rival e bicho grande | Chefe |', '|---|---|---|---|');
  for (const p of PESO) o.push(`| ${p.ato} | ×${String(p.tropa).replace('.', ',')} | ×${String(p.solo).replace('.', ',')} | ×${String(p.chefe).replace('.', ',')} |`);
  o.push('', 'Quem cai para o mesmo chefe passa a receber menos dano dele: ' + [1, 2, 3].map(q => Math.round((1 - alivio(q)) * 100) + '%').join(', ') + ' na 1ª, 2ª e 3ª queda. Lava e queimadura não mudam. Quem cai sai da dimensão, volta para a frente do portal e o Bispo recupera a vida toda (Mod 513). A Ganância segue a luta.', '',
    '## O herói', '', '| Nível | XP somado | Vida | Mana | Dano |', '|---|---|---|---|---|');
  LEVELS.forEach((x, i) => { const s = statsForLevel(i + 1); o.push(`| ${i + 1} | ${x} | ${s.maxHP} | ${s.maxMana} | +${Math.round(s.damageBonus * 100)}% |`); });
  o.push('', 'Cada Despertar multiplica a vida por 1,10 e o dano por 1,15, e sobe o limite de nível: 11, 21, 31, 40, 48, 55 e 60. A tabela acima é sem nenhum Despertar.');
  o.push('', '## Espadas e poderes', '', '| Item | Preço | Nível | Dano por golpe | Dano por segundo |', '|---|---|---|---|---|');
  for (const [id, s] of Object.entries(SWORDS)) { const i = SHOP_ITEMS.find(q => q.id === id); o.push(`| ${s.name} | ${i ? i.cost : 'a primeira'} | ${i ? i.level : 1} | ${s.damage} | ${DPS_ESPADA[id]} |`); }
  for (const i of SHOP_ITEMS.filter(q => q.kind !== 'sword')) o.push(`| ${i.name} | ${i.cost} | ${i.level} | — | — |`);
  o.push('', '## O que cada um paga', '', '| Inimigo | XP | Moedas (um número por ato, do I ao VII, ou o preço próprio) |', '|---|---|---|');
  for (const [k, r] of Object.entries(KILL_REWARDS)) o.push(`| ${k} | ${r.xp} | ${typeof r.gold === 'number' ? num(r.gold) : r.gold.map(num).join(' · ')} |`);
  const med = new URL('./medidas.md', import.meta.url); if (fs.existsSync(med)) o.push('', fs.readFileSync(med, 'utf8').replace(/\r/g, '').trim());
  return o.join('\n') + '\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--grava')) { fs.writeFileSync(fileURLToPath(new URL('../../docs/galaxia1/BALANCEAMENTO.md', import.meta.url)), documento()); console.log('gravado'); } else console.log(documento());
}
