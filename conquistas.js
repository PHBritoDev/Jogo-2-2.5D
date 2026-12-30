/**
 * Mod 530 (A12) — conquistas. Regras puras: a lista, os contadores e quem os alimenta.
 * Pesquisa: docs/galaxia1/evolucao/pesquisa-loja-mod530.md. Barra de progresso em todas, nada de sorte, nada escondido, nenhuma pede
 * mais do que o jogo oferece, e o prêmio cresce com o ato. A foto de cada uma é do próprio jogo.
 * Todo contador vive em `stats` do save, porque o servidor confere a conquista por ele.
 */
const fz = Object.freeze;
export const GRUPOS = fz([['jornada', 'A jornada'], ['luta', 'Luta'], ['caca', 'Caça'], ['mundo', 'Mundo e desafios'], ['forca', 'Força do herói']].map(fz));
const c = (id, grupo, ato, name, desc, reward, goal, stat, img) => fz({ id, grupo, ato, name, desc, reward, goal, stat, img: 'assets/ui/' + img });
export const ACHIEVEMENTS = fz([
  c('primeiro-golpe', 'jornada', 1, 'Primeira Luz', 'Derrote o primeiro inimigo.', 60, 1, 'kills', 'poderes/espada-chamado.webp'),
  c('libertador', 'jornada', 1, 'Libertador', 'Liberte as crianças das gaiolas.', 100, 1, 'rescues', 'cenas/eldoria.webp'),
  c('purificacao', 'jornada', 1, 'Primeiro Selo', 'Vença VHAZRAEL, o Primeiro Bispo.', 250, 1, 'bishops', 'inimigos/vhazrael.webp'),
  c('segundo-selo', 'jornada', 2, 'Segundo Selo', 'Vença VORGAZHEK no vulcão.', 300, 2, 'bishops', 'inimigos/vorgazhek.webp'),
  c('terceiro-selo', 'jornada', 3, 'Terceiro Selo', "Vença ZAR'KHAEL no castelo.", 400, 3, 'bishops', 'inimigos/zarkhael.webp'),
  c('quarto-selo', 'jornada', 4, 'Quarto Selo', 'Vença VÉRAXION no alto da Torre.', 600, 4, 'bishops', 'inimigos/veraxion.webp'),
  c('sem-preco', 'jornada', 6, 'Sem Preço', 'Derrote a Ganância.', 1500, 6, 'atos', 'inimigos/ganancia.webp'),
  c('dia-seguinte', 'jornada', 7, 'O Dia Seguinte', 'Termine a história da Galáxia 1.', 2000, 7, 'atos', 'cenas/ruinas.webp'),

  c('cacador', 'luta', 1, 'Mão Firme', 'Derrote 6 inimigos.', 150, 6, 'kills', 'espadas/caveira.webp'),
  c('linha-de-frente', 'luta', 2, 'Linha de Frente', 'Derrote 50 inimigos.', 200, 50, 'kills', 'poderes/cerco.webp'),
  c('ninguem-passa', 'luta', 4, 'Ninguém Passa', 'Derrote 90 inimigos.', 500, 90, 'kills', 'poderes/cerco-2.webp'),
  c('defesa-perfeita', 'luta', 1, 'Escudo da Fé', 'Faça uma Defesa Perfeita.', 80, 1, 'perfectBlocks', 'poderes/ruptura.webp'),
  c('muralha', 'luta', 2, 'Muralha', 'Faça 15 Defesas Perfeitas.', 200, 15, 'perfectBlocks', 'espadas/asa.webp'),
  c('nada-entra', 'luta', 4, 'Nada Entra', 'Faça 40 Defesas Perfeitas.', 500, 40, 'perfectBlocks', 'espadas/dragao.webp'),
  c('intocavel', 'luta', 1, 'Intocável', 'Derrote um inimigo sem levar golpe.', 120, 1, 'flawless', 'poderes/portais.webp'),
  c('fantasma', 'luta', 3, 'Fantasma', 'Derrote 25 inimigos sem levar golpe.', 300, 25, 'flawless', 'poderes/tempestade.webp'),
  c('ninguem-toca', 'luta', 5, 'Ninguém Toca', 'Derrote 50 inimigos sem levar golpe.', 700, 50, 'flawless', 'poderes/buraco-branco.webp'),

  c('contra-foices', 'caca', 1, 'Contra as Foices', 'Derrote 10 Seguidores da Ganância.', 100, 10, 'seguidores', 'inimigos/captor.webp'),
  c('fogo-apagado', 'caca', 2, 'Fogo Apagado', 'Derrote 10 Soldados do Vulcão.', 200, 10, 'vulcao', 'inimigos/demon2.webp'),
  c('olho-fechado', 'caca', 3, 'Olho Fechado', 'Derrote 12 Demônios da Foice.', 300, 12, 'foices', 'inimigos/zealot.webp'),
  c('boca-calada', 'caca', 4, 'Boca Calada', 'Derrote 8 Demônios da Torre.', 500, 8, 'torre', 'inimigos/hollow.webp'),
  c('conta-encerrada', 'caca', 1, 'Conta Encerrada', 'Derrote 5 Cobradores do Gaspar.', 80, 5, 'cobradores', 'inimigos/cobrador.webp'),
  c('sem-cobranca', 'caca', 6, 'Sem Cobrança', 'Derrote 14 Cobradores do Gaspar.', 600, 14, 'cobradores', 'inimigos/chefe-cobrador.webp'),
  c('porta-aberta', 'caca', 1, 'Porta Aberta', 'Derrote o Guardião do Portal.', 100, 1, 'fortes', 'inimigos/warden.webp'),
  c('chefe-de-ninguem', 'caca', 4, 'Chefe de Ninguém', 'Derrote 3 mini-chefes.', 500, 3, 'fortes', 'inimigos/warden.webp'),
  c('dunas', 'caca', 6, 'Senhor das Dunas', 'Vença três lutas contra os Monstros de Areia.', 6000, 3, 'worms', '../../MonstroDeAreia-ui.webp'),

  c('explorador', 'mundo', 1, 'Explorador', 'Descubra 5 lugares no mapa.', 100, 5, 'places', 'artes/pergaminho.webp'),
  c('pe-na-estrada', 'mundo', 2, 'Pé na Estrada', 'Descubra 12 lugares no mapa.', 200, 12, 'places', 'cenas/cinzaria.webp'),
  c('mapa-cheio', 'mundo', 4, 'Mapa Cheio', 'Descubra 20 lugares no mapa.', 500, 20, 'places', 'cenas/invernalia.webp'),
  c('ruina', 'mundo', 1, 'O Que Foi Esquecido', 'Encontre um segredo do caminho.', 60, 1, 'ruins', 'cenas/ruinas.webp'),
  c('olho-atento', 'mundo', 4, 'Olho Atento', 'Encontre 5 segredos ou pedidos do caminho.', 500, 5, 'ruins', 'artes/selada.webp'),
  c('sem-erro', 'mundo', 1, 'Sem Errar', 'Termine um desafio sem errar.', 80, 1, 'semErro', 'artes/conquista.webp'),
  c('mestre-das-provas', 'mundo', 4, 'Mestre das Provas', 'Termine 6 desafios sem errar.', 600, 6, 'semErro', 'artes/conquista.webp'),
  c('na-sela', 'mundo', 2, 'Na Sela', 'Ande 3 km a cavalo.', 200, 3, 'kmCavalo', 'cavalos/baio.webp'),
  c('dono-da-estrada', 'mundo', 5, 'Dono da Estrada', 'Ande 12 km a cavalo.', 700, 12, 'kmCavalo', 'cavalos/preto.webp'),

  c('nivel-5', 'forca', 1, 'Ficando Forte', 'Chegue ao nível 10.', 100, 10, 'nivel', 'atos/heroi.webp'),
  c('nivel-13', 'forca', 3, 'Outro Nível', 'Chegue ao nível 30.', 300, 30, 'nivel', 'atos/heroi.webp'),
  c('nivel-20', 'forca', 5, 'Luz Inteira', 'Chegue ao nível 48.', 700, 48, 'nivel', 'atos/heroi.webp'),
  c('despertar-3', 'forca', 3, 'Três Despertares', 'Desperte três vezes.', 300, 3, 'despertares', 'poderes/fenix.webp'),
  c('despertar-7', 'forca', 7, 'Desperto', 'Desperte sete vezes.', 1500, 7, 'despertares', 'poderes/fenix-2.webp'),
  c('tres-poderes', 'forca', 1, 'Três Poderes', 'Aprenda 3 poderes.', 100, 3, 'poderes', 'poderes/chuva-estrelas.webp'),
  c('livro-cheio', 'forca', 4, 'Livro Cheio', 'Aprenda 7 poderes.', 600, 7, 'poderes', 'poderes/chuva-estrelas-2.webp'),
  c('magia-maxima', 'forca', 5, 'Magia Máxima', 'Leve um poder ao nível V.', 800, 5, 'magia', 'poderes/dragao.webp'),
  c('duas-laminas', 'forca', 2, 'Mão de Ferreiro', 'Tenha 3 espadas.', 200, 3, 'espadas', 'espadas/caveira.webp'),
  c('arsenal-cheio', 'forca', 6, 'Arsenal Cheio', 'Tenha as 5 espadas.', 1000, 5, 'espadas', 'espadas/sol.webp'),
  c('forja-3', 'forca', 3, 'Aço Bom', 'Suba uma espada até o nível 3.', 300, 3, 'forja', 'poderes/espada-chamado.webp')
]);

/** Contadores do save, na ordem. O servidor guarda exatamente estes (tools/seguranca/monta-migracao.mjs). */
export const CONTADORES = fz(['kills', 'rescues', 'perfectBlocks', 'flawless', 'places', 'ruins', 'bishops', 'worms',
  'atos', 'seguidores', 'vulcao', 'foices', 'torre', 'cobradores', 'fortes', 'semErro', 'kmCavalo', 'nivel', 'despertares', 'poderes', 'magia', 'espadas', 'forja']);
const DO_PERFIL = fz({ captor: 'seguidores', demon2: 'vulcao', demon3: 'foices', demon4: 'torre', bandit1: 'cobradores', bandit4: 'cobradores', warden: 'fortes', miniboss2: 'fortes', miniboss3: 'fortes', miniboss4: 'fortes', leader4: 'fortes' });
export const contadorDoPerfil = perfil => DO_PERFIL[perfil] || '';
/** Última etapa de cada ato: passou dela, o ato conta. */
const FIM_DO_ATO = fz([8, 14, 20, 24, 26, 30, 34]);
export const atosProntos = etapa => FIM_DO_ATO.filter(f => (Number(etapa) || 0) > f).length;
/** O que se lê do estado do herói. Só sobe: trocar de espada ou recarregar não tira conquista de ninguém. */
export function espelha(stats, { etapa = 0, bispos = 0, nivel = 1, despertar = 0, tem = [], magias = {}, nivelDaMagia = () => 1, itens = [], degraus = 0 } = {}) {
  const dono = new Set(tem), agora = { atos: atosProntos(etapa), bishops: Math.min(4, bispos), nivel, despertares: despertar, forja: degraus,
    poderes: itens.filter(i => i.kind === 'skill' && dono.has(i.id)).length, espadas: 1 + itens.filter(i => i.kind === 'sword' && dono.has(i.id)).length,
    magia: Object.values(magias).reduce((m, p) => Math.max(m, nivelDaMagia(p)), 0) };
  let mudou = false; for (const [k, v] of Object.entries(agora)) if (v > (stats[k] || 0)) { stats[k] = v; mudou = true; }
  return mudou;
}
