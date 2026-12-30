/**
 * Mod 501 (E2) — evolução do herói: fragmentos da luz, Despertar e dons. Regras puras; a tela e o efeito ficam em
 * evolucao3d.js. Projeto e fontes: docs/galaxia1/evolucao/PROJETO.md.
 *
 * O que o jogador precisa saber: quando o herói caiu, a luz dele quebrou. Os demônios mais fortes ficaram com os pedaços.
 * Três fragmentos por ato = um Despertar: mais vida, mais dano, o limite de nível sobe e ele escolhe um dom.
 *
 * Cada fragmento é ganho quando a história PASSA do ponto (etapa, sub). Assim ninguém perde um fragmento, ninguém trava e
 * um jogo salvo antigo recebe os que já mereceu.
 */
export const TETOS = Object.freeze([11, 21, 31, 40, 48, 55, 60, 60]);
export const DESPERTAR = Object.freeze({ vida: 1.1, dano: 1.15, moedas: .1 });

const f = (id, dono, lugar, etapa, sub, luta = 0) => Object.freeze({ id, dono, lugar, etapa, sub, luta });
const d = (id, nome, texto) => Object.freeze({ id, nome, texto });
/** `luta` = quantos inimigos tem o grupo em que o dono aparece (0 = não é uma luta de grupo: chefe, prova ou lugar). */
export const ATOS = Object.freeze([
  { ato: 1, nome: 'DESPERTAR DA LÂMINA', cor: 0xffd98a, frag: [f('mata', 'Rasga-Mato', 'na floresta de Eldória', 2, 9, 2), f('mina', 'Dente de Ouro', 'na entrada da mina', 4, 0, 3), f('guardiao', 'Guardião do Portal', 'no fundo da mina', 5, 9, 1)],
    dons: [d('onda', 'Onda de Luz', 'O terceiro golpe seguido solta uma onda que corta todo mundo na sua frente.'),
      d('sede', 'Golpe que Cura', 'Cada inimigo derrotado devolve 6% da sua vida.'),
      d('fonte', 'Fonte de Mana', 'Cada inimigo derrotado devolve 15 de mana e adianta 2 segundos dos seus poderes.')] },
  { ato: 2, nome: 'DESPERTAR DO FOGO', cor: 0xff8a3a, frag: [f('comboio', 'Capitão do Comboio', 'na terceira carroça', 9, 3, 3), f('galeria', 'Queima-Osso', 'na galeria do vulcão', 12, 2, 5), f('carcereiro', 'Carcereiro', 'na porta de ferro do vulcão', 12, 3, 1)],
    dons: [d('rastro', 'Rastro de Brasa', 'O DASH deixa fogo no chão. Quem pisar se queima.'),
      d('revide', 'Revide', 'A Defesa Perfeita explode e fere quem estiver em volta.'),
      d('furia', 'Fúria', 'Com menos de 35% da vida, você bate 35% mais forte.')] },
  { ato: 3, nome: 'DESPERTAR DO GELO', cor: 0x8fd8ff, frag: [f('porta', 'Quebra-Porta', 'na segunda onda da noite', 17, 1, 4), f('capataz', 'Capataz do Gelo', 'na última onda da noite', 17, 3, 1), f('cofre', 'Cofre dos Anos', 'debaixo do trono', 18, 3)],
    dons: [d('nevasca', 'Nevasca', 'A Esquiva Perfeita congela quem estiver perto por 2 segundos.'),
      d('couraca', 'Couraça de Gelo', 'A cada 20 segundos, um golpe inimigo perde 70% da força.'),
      d('estilhaco', 'Estilhaço', 'Depois de usar um poder, o seu próximo golpe de espada bate 80% mais forte.')] },
  { ato: 4, nome: 'DESPERTAR DA SENTENÇA', cor: 0xb79bff, frag: [f('piso3', 'Fiscal do 3º Piso', 'na torre', 22, 3, 3), f('piso6', 'Martelo do Juiz', 'no 6º piso da torre', 22, 6), f('lider', 'Líder dos Guardiões', 'no último piso da torre', 22, 7, 1)],
    dons: [d('raio', 'Raio da Sentença', 'A cada 8 golpes certos, um raio cai no alvo.'),
      d('execucao', 'Execução', 'Inimigo com menos de 25% da vida recebe 50% mais dano.'),
      d('pressa', 'Pressa', 'Todos os seus poderes voltam 20% mais rápido.')] },
  { ato: 5, nome: 'DESPERTAR DAS ASAS', cor: 0xfff3c8, frag: [f('arena1', 'Carcereiro da Arena', 'na primeira luta do Coliseu', 25, 3, 3), f('arena2', 'Fornalheiro da Arena', 'na segunda luta do Coliseu', 25, 4, 3), f('arena3', 'Campeão de Ouro', 'na quarta luta do Coliseu', 25, 6, 4)],
    dons: [d('queda', 'Queda do Anjo', 'O golpe de descida abre uma onda de choque em volta.'),
      d('ceu', 'Dono do Céu', 'No ar, você bate 40% mais forte.'),
      d('folego', 'Novo Fôlego', 'A Esquiva Perfeita cura 8% da sua vida, uma vez a cada 6 segundos.')] },
  { ato: 6, nome: 'DESPERTAR DO OURO', cor: 0xffc23a, frag: [f('rev1', 'VHAZRAEL', 'na casa da Ganância', 28, 0), f('rev2', 'VORGAZHEK', 'na casa da Ganância', 28, 1), f('rev4', 'VÉRAXION', 'na casa da Ganância', 28, 3)],
    dons: [d('critico', 'Olho Certeiro', 'Um em cada quatro golpes de espada sai com 80% mais força.'),
      d('segunda', 'Segunda Chance', 'Uma vez por luta, o golpe que ia te matar deixa você com 30% da vida.'),
      d('partilha', 'Partilha', 'Cada poder que você usa cura 5% da sua vida.')] },
  { ato: 7, nome: 'DESPERTAR DO CORAÇÃO', cor: 0xffffff, frag: [f('volta1', 'Ouro da vila', 'em Eldória', 31, 0), f('volta2', 'Ouro da casa', 'na sua casa, com a Lira', 31, 1), f('volta3', 'Ouro da entrada', 'na entrada de Eldória', 32, 0)],
    dons: [d('aurora', 'Aurora', 'O terceiro golpe seguido explode em luz e acerta tudo em volta do alvo.'),
      d('eterno', 'Luz Eterna', 'A sua mana volta sozinha, três vezes mais rápido.'),
      d('inteiro', 'Inteiro', 'Com a vida acima de 80%, você bate 30% mais forte.')] }
].map(Object.freeze));
export const FRAGMENTOS = Object.freeze(ATOS.flatMap((a, i) => a.frag.map(x => Object.freeze({ ...x, i }))));
const ORDEM = new Map(FRAGMENTOS.map((x, i) => [x.id, i]));
const inteiro = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; };

export const passou = (x, etapa, sub = 0) => etapa > x.etapa || (etapa === x.etapa && sub > x.sub);
/** Os fragmentos que a história já entregou neste ponto. */
export function fragmentosAte(etapa, sub = 0) { return FRAGMENTOS.filter(x => passou(x, Number(etapa) || 0, Number(sub) || 0)); }
export const teto = despertar => TETOS[inteiro(despertar, 7)];
/** Quantos Despertares a história já permite: o 3º fragmento do ato abre o Despertar dele. */
export function despertaresPossiveis(ids) { let n = 0; const s = new Set(ids); while (n < 7 && ATOS[n].frag.every(x => s.has(x.id))) n++; return n; }

/** Lê o que está salvo. Jogo salvo antes do Mod 501 recebe o que a história já deu, sem escolher dom por ninguém. */
export function leEvolucao(raw, etapa = 0, sub = 0) {
  const r = raw && typeof raw === 'object' ? raw : {}, antigo = r.despertar === undefined;
  const pela = fragmentosAte(etapa, sub).map(x => x.id), tem = new Set(pela);
  if (Array.isArray(r.fragmentos)) for (const id of r.fragmentos) if (ORDEM.has(id)) tem.add(id);
  const fragmentos = [...tem].sort((a, b) => ORDEM.get(a) - ORDEM.get(b)), pode = despertaresPossiveis(fragmentos);
  // Só os atos já terminados viram Despertar sozinhos; o do ato atual o jogador vê acontecer.
  const despertar = antigo ? pode : Math.min(pode, inteiro(r.despertar, 7)), dons = [];
  for (let i = 0; i < 7; i++) { const id = Array.isArray(r.dons) ? r.dons[i] : null; dons.push(i < despertar && ATOS[i].dons.some(x => x.id === id) ? id : ''); }
  return { fragmentos, despertar, dons };
}
/** O que mudou ao avançar na história: fragmentos novos, em ordem. */
export function colhe(ev, etapa, sub = 0) {
  const novos = fragmentosAte(etapa, sub).filter(x => !ev.fragmentos.includes(x.id)); for (const x of novos) ev.fragmentos.push(x.id); return novos;
}
export const despertarPronto = ev => despertaresPossiveis(ev.fragmentos) > ev.despertar ? ATOS[ev.despertar] : null;
/** Dons que ficaram por escolher (jogo salvo antigo). */
export const donsPorEscolher = ev => ATOS.filter((a, i) => i < ev.despertar && !ev.dons[i]);
export function desperta(ev, dom) { const a = despertarPronto(ev); if (!a || !a.dons.some(x => x.id === dom)) return false; ev.dons[ev.despertar] = dom; ev.despertar++; return true; }
export function trocaDom(ev, ato, dom) { const a = ATOS[ato - 1]; if (!a || ato > ev.despertar || !a.dons.some(x => x.id === dom)) return false; ev.dons[ato - 1] = dom; return true; }
export const temDom = (ev, id) => ev.dons.includes(id);
/** O quadro da tela: o ato em que o próximo fragmento está, quantos já tem e onde está o próximo. Só aparece perto dele. */
export function proximoFragmento(ev, etapa) {
  const i = Math.min(6, despertaresPossiveis(ev.fragmentos)), a = ATOS[i], falta = a.frag.find(x => !ev.fragmentos.includes(x.id));
  if (!falta) return null; const tem = a.frag.filter(x => ev.fragmentos.includes(x.id)).length;
  const LIMITE = [[1, 7], [8, 13], [15, 19], [21, 23], [25, 26], [27, 29], [30, 33]][i];
  return etapa >= LIMITE[0] && etapa <= LIMITE[1] ? { ...falta, ato: a.ato, tem, de: 3 } : null;
}
/** O dono do fragmento está nesta luta? Vale para o grupo do tamanho certo, no ponto certo da história. */
export function donoNaLuta(ev, etapa, sub, n) { return FRAGMENTOS.find(x => x.luta > 0 && !ev.fragmentos.includes(x.id) && x.etapa === etapa && (x.sub === 9 || x.sub === sub) && n >= x.luta) || null; }

/** Quem do grupo carrega o fragmento: o chefe do grupo ou, se não há chefe, o último. tipos: espécies em ordem. -1 = ninguém. */
export function escolheDono(x, tipos) { const chefe = tipos.findIndex(k => /boss|warden/.test(k)); if (chefe >= 0) return chefe; return x.luta === 1 && tipos.length > 1 ? -1 : tipos.length - 1; }
/** O fragmento sai na queda do dono; a história confirma depois. */
export function ganha(ev, id) { if (!ORDEM.has(id) || ev.fragmentos.includes(id)) return false; ev.fragmentos.push(id); ev.fragmentos.sort((a, b) => ORDEM.get(a) - ORDEM.get(b)); return true; }
/** O Despertar espera a história passar do terceiro fragmento, para não cortar a luta nem a cena. */
export const despertarLiberado = (ev, etapa, sub = 0) => { const a = despertarPronto(ev); return a && a.frag.every(x => passou(x, etapa, sub)) ? a : null; };
/** Força dos dons que dependem do momento do golpe. ctx: vida (0 a 1), alvo (0 a 1), ar, espada, carregado, sorte (0 a 1). */
export function forcaDosDons(ev, ctx = {}) {
  let m = 1; const v = ctx.vida ?? 1;
  if (temDom(ev, 'furia') && v < .35) m *= 1.35;
  if (temDom(ev, 'inteiro') && v > .8) m *= 1.3;
  if (temDom(ev, 'execucao') && (ctx.alvo ?? 1) < .25) m *= 1.5;
  if (temDom(ev, 'ceu') && ctx.ar) m *= 1.4;
  if (ctx.espada && ctx.carregado && temDom(ev, 'estilhaco')) m *= 1.8;
  if (ctx.espada && temDom(ev, 'critico') && (ctx.sorte ?? 1) < .25) m *= 1.8;
  return m;
}
/** XP mínimo de quem está nesta etapa: quem jogou antes do Mod 501 não fica atrás do que a história de hoje paga. */
const PISO = [[8, 700], [15, 1560], [20, 3380], [21, 3380], [25, 4850], [27, 6500], [30, 8600], [35, 9500]];
export function pisoDeXp(etapa) { let x = 0; for (const [e, v] of PISO) if (etapa >= e) x = v; return x; }

/* ---------- Mod 557 (E2): a forma final. Os quatro fragmentos dos Bispos se juntam no inventário, na frente do portão da Ganância. ---------- */
export const FORMA_FINAL = Object.freeze({ etapa: 34, vida: 1.6, dano: 1.5 });
/** Quantos fragmentos dos Bispos ele já tem: um por Bispo vencido de novo (etapa 28). */
export const fragmentosDosBispos = (etapa, sub = 0) => etapa > 28 ? 4 : etapa === 28 ? Math.max(0, Math.min(4, Number(sub) || 0)) : 0;
/** Pode juntar: tem os quatro e está na etapa da última luta, antes de entrar. */
export const podeFormaFinal = (tem, etapa, sub = 0) => !tem && Number(etapa) === FORMA_FINAL.etapa && (Number(sub) || 0) === 0;
/** Do save: quem já passou da última luta tem a forma; antes dela, ninguém tem. */
export const leFormaFinal = (v, etapa, sub = 0) => etapa > FORMA_FINAL.etapa || etapa === FORMA_FINAL.etapa && ((Number(sub) || 0) > 0 || v === true);
export const comFormaFinal = s => ({ ...s, maxHP: Math.round(s.maxHP * FORMA_FINAL.vida / 10) * 10, damageBonus: Math.round(((1 + s.damageBonus) * FORMA_FINAL.dano - 1) * 1e4) / 1e4 });
