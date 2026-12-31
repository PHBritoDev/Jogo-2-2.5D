/**
 * Mod 503 (E4) — magias que evoluem com o uso e o poder de cada Bispo. Regras puras: nada de tela, som ou desenho aqui.
 * Projeto e fontes: docs/galaxia1/evolucao/PROJETO.md e pesquisa-economia.md, parte B.
 *
 * O que o jogador precisa saber: magia que derrota inimigo ganha pontos e sobe de nível. No nível III ele escolhe um de dois
 * caminhos. Lançar no vazio não dá nada. Cada Bispo vencido deixa um dos poderes dele (legado.js), que evolui do mesmo jeito.
 */
import { LEGADO_ID, doBispo, leLegado, meusPoderes, VAZIO } from './legado.js';
export const NIVEIS = Object.freeze([0, 12, 45, 110, 250]);
export const ROMANO = Object.freeze(['', 'I', 'II', 'III', 'IV', 'V']);
export const MAESTRIA = Object.freeze({ dano: .1, recarga: .85, ajuda: .5, janela: 8000, atraso: 2, fim: 2, bispo: 3, suprema: 5 });

const c = (id, nome, texto) => Object.freeze({ id, nome, texto });
const m = (nome, cor, caminhos, final) => Object.freeze({ nome, cor, caminhos: Object.freeze(caminhos), final });
/** `final` = o que a magia ganha no nível IV. */
export const MAGIAS = Object.freeze({
  magic: m('Cerco das Lâminas', 0xb58aff, [c('laminas', 'Sete Lâminas', 'São sete espadas em vez de cinco, e a explosão alcança mais longe.'), c('guarda', 'Guarda', 'Duas espadas ficam girando em volta de você por 8 segundos. Cada uma segura um golpe e se quebra.')], 'O lugar explode outra vez, maior.'),
  magic2: m('Chuva de Estrelas', 0xe07bff, [c('concentrada', 'Chuva Concentrada', 'Quase todas as estrelas caem em cima do alvo.'), c('ampla', 'Chuva Ampla', 'As estrelas grandes ferem todo mundo em volta de onde caem.')], 'A chuva termina com um cometa.'),
  magic3: m('Fênix', 0xffa52a, [c('ninho', 'Ninho', 'O tornado segura o inimigo por mais 1,5 segundo e bate mais vezes.'), c('brasa', 'Brasa', 'Onde a fênix cai, o chão queima por 5 segundos.')], 'A fênix renasce e explode outra vez.'),
  skill_x_rupture: m('Ruptura em X', 0xff3a5a, [c('perfura', 'Corte que Atravessa', 'O corte passa pelo alvo e acerta todos que estiverem na linha.'), c('volta', 'Corte que Volta', 'Depois de acertar, o corte volta e bate de novo pela metade.')], 'O X se abre outra vez no lugar do golpe.'),
  skill_twin_portals: m('Portais', 0xb04aff, [c('larga', 'Explosão Larga', 'A explosão alcança o dobro da distância.'), c('prisao', 'Prisão', 'Quem estiver perto da explosão fica 2 segundos sem agir.')], 'Os portais puxam todos para o meio antes de explodir.'),
  skill_judgment_dragon: m('Dragão do Julgamento', 0xffb43a, [c('rugido', 'Rugido', 'O dragão ruge ao nascer e atordoa quem estiver perto de você.'), c('fornalha', 'Fornalha', 'A mordida deixa o chão em fogo por 5 segundos.')], 'A mordida solta uma segunda onda de fogo.'),
  skill_storm_eye: m('Olho da Tempestade', 0xbcd0ff, [c('largo', 'Olho Largo', 'O ciclone puxa e fere bem mais longe.'), c('raios', 'Três Raios', 'Durante o ciclone, três raios menores caem nos inimigos presos.')], 'No fim, um raio dourado cai em cada inimigo preso.'),
  ultimate: m('Julgamento Divino', 0xd8c4ff, [c('sentenca', 'Sentença', 'Inimigo com menos de 30% da vida recebe 50% mais dano.'), c('clemencia', 'Clemência', 'Cada inimigo atingido devolve 5% da sua vida.')], 'Quando você volta ao chão, o golpe estoura de novo.')
});
export const IDS = Object.freeze(Object.keys(MAGIAS));
/** Mod 565: os poderes ganhos dos Bispos evoluem com as mesmas regras das magias da loja. */
export const TUDO = Object.freeze({ ...MAGIAS, ...LEGADO_ID });
export const TODOS = Object.freeze(Object.keys(TUDO));
/** Medidas dos efeitos. O dano está na escala da magia no nível I e cresce com o herói. Um final vale perto de 20% da magia inteira. */
export const EFEITO = Object.freeze({
  cerco: { raio: 4, dano: 48 }, laminas: { n: 7, dano: .8, raio: 5.4 }, guarda: { n: 2, espera: 900 }, concentrada: { abre: .42 }, ampla: { raio: 4.5, dano: 9 }, ninho: { mais: 1.5, ticks: 3 }, brasa: { dura: 5, raio: 2.6, dano: 7 },
  perfura: { largura: 1.9, dano: 60 }, volta: { dano: .5 }, larga: { raio: 5.2, dano: 45 }, prisao: { raio: 4.5, dura: 2 }, rugido: { raio: 8, dura: 1.6 }, fornalha: { dura: 5, raio: 3, dano: 9 },
  largo: { puxao: 1.35, golpe: 1.4 }, raios: { raio: 1.8, dano: 18 }, sentenca: { vida: .3, dano: 1.5 }, clemencia: { cura: .05 }
});
export const FINAL = Object.freeze({ magic: { raio: 6, dano: 26 }, magic2: { raio: 5, dano: 55 }, magic3: { raio: 4.2, dano: 36 }, skill_x_rupture: { raio: 3.4, dano: 24 }, skill_twin_portals: { raio: 7, forca: 3.4 }, skill_judgment_dragon: { raio: 6, dano: 48 }, skill_storm_eye: { raio: 1.9, dano: 24 }, ultimate: { raio: 8, dano: 70 } });

const inteiro = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; };
export const nivelDosPontos = p => { let n = 1; for (let i = 1; i < 5; i++) if (p >= NIVEIS[i]) n = i + 1; return n; };
export const nivelDaMagia = (ms, id) => TUDO[id] ? nivelDosPontos(ms.pontos[id] || 0) : 1;
/** O caminho só vale do nível III em diante. */
export const caminhoDaMagia = (ms, id) => nivelDaMagia(ms, id) >= 3 ? ms.caminhos[id] || '' : '';
export const temCaminho = (ms, id, caminho) => caminhoDaMagia(ms, id) === caminho;
export const temFinal = (ms, id) => nivelDaMagia(ms, id) >= 4;
export function forcaDaMagia(ms, id) { const n = nivelDaMagia(ms, id); return 1 + (n >= 2 ? MAESTRIA.dano : 0) + (n >= 4 ? MAESTRIA.dano : 0); }
export const recargaDaMagia = (ms, id) => nivelDaMagia(ms, id) >= 4 ? MAESTRIA.recarga : 1;
/** Quanto falta para o próximo nível, para a barra e o inventário. */
export function progresso(ms, id) { const p = ms.pontos[id] || 0, n = nivelDosPontos(p); return n >= 5 ? { nivel: 5, pontos: p, de: NIVEIS[4], k: 1 } : { nivel: n, pontos: p, de: NIVEIS[n], k: (p - NIVEIS[n - 1]) / (NIVEIS[n] - NIVEIS[n - 1]) }; }

/** Pontos de quem caiu, pela ficha do inimigo: comum 1, forte 2, elite 3, mini-chefe 8, Bispo 20. */
export function valorDoInimigo(perfil) {
  const p = String(perfil);
  if (/^(vhazrael|vorgazhek|zarkhael|veraxion|fallen\d|ganancia|greed\w*|gaspar|dragao)$/.test(p)) return 20;
  if (/^(warden|miniboss\d|leader4)$/.test(p)) return 8;
  if (/^(evo|elite)\d$|^(campeao|verme)$/.test(p)) return 3;
  if (/^(demon[234]|sentry|zealot|hollow)$/.test(p)) return 2;
  return 1;
}
/** Com quantos pontos uma magia comprada nesta etapa começa. */
export const comeca = etapa => etapa >= 21 ? 12 : 2;
/** Teto honesto de pontos somados em cada etapa: o servidor usa a mesma conta para cortar valores inventados. */
export const TETO_DOS_PONTOS = Object.freeze([[1, 40], [7, 60], [14, 109], [20, 200], [24, 249], [26, 400], [30, 900], [35, 9999]]);
export function tetoDosPontos(etapa) { return TETO_DOS_PONTOS.find(([ate]) => etapa <= ate)?.[1] ?? 9999; }

/** Lê o que está salvo. Jogo de antes do Mod 503 recebe pontos pelas magias que já tinha, conforme o ato. */
export function leMaestria(raw, etapa = 0, tem = [], bispos = 0) {
  const r = raw && typeof raw === 'object' ? raw : {}, antigo = !r.magias || typeof r.magias !== 'object' || Array.isArray(r.magias), dono = new Set(tem), pontos = {}, caminhos = {};
  const legado = leLegado(r.legado, bispos, r.poderBispo); for (const id of legado) if (id) dono.add(id);
  const base = etapa >= 25 ? 60 : etapa >= 15 ? 45 : 12, C = r.caminhos && typeof r.caminhos === 'object' ? r.caminhos : {};
  for (const id of TODOS) {
    if (LEGADO_ID[id] && !dono.has(id)) continue;
    if (antigo) { if (dono.has(id)) pontos[id] = LEGADO_ID[id] ? comeca(etapa) : base; } else if (inteiro(r.magias[id], 9999)) pontos[id] = Math.min(inteiro(r.magias[id], 9999), tetoDosPontos(etapa));
    if (LEGADO_ID[id] && !pontos[id]) pontos[id] = comeca(etapa);
    if (TUDO[id].caminhos.some(x => x.id === C[id]) && nivelDosPontos(pontos[id] || 0) >= 3) caminhos[id] = C[id];
  }
  return { pontos, caminhos, legado, poder: legado.includes(r.poderBispo) ? r.poderBispo : legado.findLast(id => id) || '' };
}
/** Para gravar: só o que tem valor. */
export const gravaMaestria = ms => ({ magias: { ...ms.pontos }, caminhos: { ...ms.caminhos }, poderBispo: ms.poder, legado: [...(ms.legado || VAZIO)] });
export function compra(ms, id, etapa) { if (!MAGIAS[id] || ms.pontos[id]) return false; ms.pontos[id] = comeca(etapa); return true; }
/** Mod 545: pontos de um cristal. Devolve quanto entrou de verdade; 0 se a magia não é sua ou já bateu no teto da etapa. */
export function ganhaPontos(ms, id, n, teto = 9999) { const p = ms.pontos[id]; if (!TUDO[id] || !p || p >= teto) return 0; ms.pontos[id] = Math.min(teto, p + n); return ms.pontos[id] - p; }
export function escolheCaminho(ms, id, caminho) { if (nivelDaMagia(ms, id) < 3 || !TUDO[id].caminhos.some(x => x.id === caminho)) return false; ms.caminhos[id] = caminho; return true; }
/** Magias no nível III ou mais que ainda não têm caminho escolhido. */
export const porEscolher = ms => TODOS.filter(id => nivelDaMagia(ms, id) >= 3 && !ms.caminhos[id]);

/** Mod 559 (B1): "mato todo mundo com um único hit". Num bando amontoado, uma magia só tirava 62% da vida de três elites. Cada lançamento bate cheio até
 *  uma parte da vida de cada inimigo comum; o que passa disso entra com 30%. Bispo e mini-chefe ficam de fora. Inimigo fraco de ato antigo cai do mesmo jeito. */
export const FREIO = Object.freeze({ parte: .25, final: .45, suprema: .8, sobra: .18, janela: 3500, quem: /^(common|bandit|e[234])$/ });
export function freiaMagia(M, quem, dano, vidaMax, agora) {
  if (!TUDO[quem] || !(dano > 0) || !(vidaMax > 0)) return dano;
  const C = M.golpe || (M.golpe = {}); let g = C[quem]; if (!g || agora - g.em > FREIO.janela) g = C[quem] = { em: agora, soma: 0 };
  const livre = Math.max(0, vidaMax * (LEGADO_ID[quem]?.suprema ? FREIO.suprema : quem === 'ultimate' || LEGADO_ID[quem] ? FREIO.final : FREIO.parte) - g.soma); g.soma += dano;
  if (g.soma > vidaMax * 3) return dano; // Mod 561: quem ficou muito mais forte varre inimigo antigo com uma magia
  return dano <= livre ? dano : Math.max(1, Math.round(livre + (dano - livre) * FREIO.sobra));
}
/** Quem ajudou a derrubar: marca de cada golpe num inimigo. `quem` é o id da magia, ou outra coisa (espada, dom, fogo). */
export function marca(M, quem, agora) { M.ultimo = quem; if (TUDO[quem]) (M.t || (M.t = {}))[quem] = agora; return M; }
/**
 * Divide os pontos de um inimigo derrotado. Quem deu o golpe final leva tudo; magia que acertou nos últimos 8 segundos leva metade.
 * Magia dois níveis atrás da melhor ganha em dobro, e o Julgamento também (usa pouco). `peso` = 0,25 em luta repetida.
 * Devolve [{ id, pontos, de, para }], com `para` > `de` quando subiu de nível.
 */
export function paga(ms, M, perfil, agora, { peso = 1, tem = null, teto = 9999 } = {}) {
  if (!M) return []; const vale = valorDoInimigo(perfil) * peso, melhor = Math.max(1, ...TODOS.map(id => ms.pontos[id] ? nivelDaMagia(ms, id) : 1)), sai = [];
  for (const id of TODOS) {
    const final = M.ultimo === id; if (!final && !(M.t && agora - M.t[id] <= MAESTRIA.janela)) continue; if (LEGADO_ID[id] ? !ms.legado?.includes(id) : tem && !tem.has(id)) continue;
    const de = nivelDaMagia(ms, id); let n = vale * (final ? 1 : MAESTRIA.ajuda); if (melhor - de >= MAESTRIA.atraso) n *= 2; if (id === 'ultimate') n *= MAESTRIA.fim; if (LEGADO_ID[id]) n *= LEGADO_ID[id].suprema ? MAESTRIA.suprema : MAESTRIA.bispo;
    const soma = (ms.resto?.[id] || 0) + n, cheio = Math.floor(soma + 1e-9); (ms.resto || (ms.resto = {}))[id] = soma - cheio; if (!cheio) continue;
    ms.pontos[id] = Math.max(ms.pontos[id] || 0, Math.min(teto, (ms.pontos[id] || 0) + cheio)); sai.push({ id, pontos: cheio, de, para: nivelDaMagia(ms, id) });
  }
  return sai;
}

/* ---------- Poder de cada Bispo (tabela e sorteio em legado.js) ---------- */
export const poderesGanhos = (ms, bispos) => meusPoderes(ms.legado || VAZIO, bispos);
export function escolhePoder(ms, id, bispos) { if (!poderesGanhos(ms, bispos).some(p => p.id === id)) return false; ms.poder = id; return true; }
/** Guarda o poder sorteado. Um por Bispo, sem troca. */
export function recebePoder(ms, id, bispos, etapa = 0) {
  const p = LEGADO_ID[id]; if (!p || p.bispo > bispos || ms.legado[p.bispo - 1] || !doBispo(p.bispo).includes(p)) return false;
  ms.legado[p.bispo - 1] = id; ms.pontos[id] = Math.max(ms.pontos[id] || 0, comeca(etapa)); if (!ms.poder) ms.poder = id; return true;
}
