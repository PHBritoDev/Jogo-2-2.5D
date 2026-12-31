/**
 * Mod 565 — o que cada Bispo deixa para o herói. Regras puras: nada de tela, som ou desenho aqui.
 * Na primeira vitória contra um Bispo, a marca da mão sorteia UM dos poderes DELE. A chance de cada um aparece na tela, a suprema é a mais rara
 * e o resultado é gravado antes da animação: fechar o jogo no meio não perde nem troca o poder.
 * Estudo e fontes: docs/galaxia1/evolucao/PODERES-DOS-BISPOS.md.
 */
const congela = o => Object.freeze(o);
/** Os jeitos de um poder crescer. Cada poder escolhe dois que combinam com ele; o ícone é do tipo, o texto é do poder. */
export const TIPOS = congela({
  mais: congela({ vezes: 1.5 }), largo: congela({ raio: 1.35 }), prende: congela({ dura: 1.6 }), queima: congela({ dura: 5, raio: 2.8, dano: 14 }),
  cura: congela({ parte: .03, max: .12 }), fim: congela({ vida: .35, dano: 1.5 }), rapido: congela({ recarga: .75 })
});
const p = (id, bispo, chance, nome, cor, recarga, texto, a, b, final, suprema = false) => congela({ id, bispo, chance, nome, cor, recarga, texto, final, suprema,
  caminhos: congela([a, b].map(([tipo, titulo, fala]) => congela({ id: id + '-' + tipo, tipo, nome: titulo, texto: fala }))) });
export const BISPOS = congela(['VHAZRAEL', 'VORGAZHEK', "ZAR'KHAEL", 'VÉRAXION']);
/** `chance` soma 100 em cada Bispo. `final` = o que o poder ganha no nível IV. Nenhum gasta mana: a recarga longa é o preço. */
export const LEGADO = congela([
  p('espinhos', 1, 34, 'Floresta de Espinhos', 0xe0308a, 32000, 'Espinhos saem do chão em três ondas em volta do inimigo.',
    ['mais', 'Mata Fechada', 'São cinco ondas de espinhos em vez de três.'], ['prende', 'Raiz Funda', 'Quem é espetado fica preso por um instante.'], 'A última onda nasce bem maior.'),
  p('bombardeio', 1, 32, 'Bombardeio Abissal', 0xc23aff, 34000, 'Um rasgo se abre no céu e despeja fogo sem parar no inimigo.',
    ['queima', 'Terra Queimada', 'O chão atingido continua queimando por 5 segundos.'], ['largo', 'Céu Aberto', 'Cada explosão alcança mais longe.'], 'O rasgo fica aberto por mais tempo.'),
  p('crepusculo', 1, 24, 'Lâmina do Crepúsculo', 0xff2a5a, 40000, 'Sua espada vira uma lâmina enorme de luz e corta tudo em linha reta.',
    ['fim', 'Corte Final', 'Inimigo com pouca vida recebe 50% mais dano.'], ['rapido', 'Mão Leve', 'O poder volta bem mais rápido.'], 'O corte explode de novo no fim da linha.'),
  p('extincao', 1, 10, 'Extinção Orbital', 0xff6a1a, 78000, 'Um meteoro cai do espaço em cima do inimigo e arrasa tudo em volta.',
    ['queima', 'Cratera Viva', 'A cratera continua queimando por 5 segundos.'], ['largo', 'Fim do Mundo', 'A explosão alcança bem mais longe.'], 'Um segundo tremor fere quem sobrou perto.', true),

  p('vortices', 2, 28, 'Vórtices de Fogo', 0xff3a2a, 38000, 'Cinco redemoinhos de fogo cercam o inimigo, puxam e queimam.',
    ['mais', 'Tempestade', 'Os redemoinhos duram bem mais tempo.'], ['cura', 'Juros', 'Os redemoinhos devolvem vida enquanto queimam.'], 'No fim, os redemoinhos explodem juntos.'),
  p('laminas', 2, 26, 'Lâminas Endividadas', 0xe02440, 36000, 'Portais se abrem no alto e lançam espadas no inimigo, uma atrás da outra.',
    ['mais', 'Dívida Alta', 'Cada portal lança mais espadas.'], ['fim', 'Cobrança', 'Inimigo com pouca vida recebe 50% mais dano.'], 'A última espada de cada portal explode.'),
  p('crescente', 2, 24, 'Crescente do Eclipse', 0xff5a3a, 26000, 'Três luas de fogo saem do seu corte e atravessam quem estiver na frente.',
    ['mais', 'Cinco Luas', 'São cinco luas em vez de três.'], ['rapido', 'Mão Rápida', 'O poder volta bem mais rápido.'], 'As luas voltam e cortam outra vez.'),
  p('eclipse', 2, 14, 'Eclipse da Dívida', 0xd02040, 46000, 'Um eclipse nasce atrás de você e um corte gigante voa até o inimigo.',
    ['largo', 'Noite Inteira', 'O corte explode bem maior.'], ['cura', 'Dívida Paga', 'Cada inimigo atingido devolve um pouco da sua vida.'], 'Um segundo corte vem logo atrás do primeiro.'),
  p('juizo', 2, 8, 'Juízo da Espada Cósmica', 0xffc24a, 84000, 'Três selos se abrem no céu e uma espada gigante cai no meio deles.',
    ['prende', 'Peso do Céu', 'Quem está embaixo fica preso até a espada cair.'], ['fim', 'Sentença', 'Inimigo com pouca vida recebe 50% mais dano.'], 'O fogo do impacto corre mais uma vez pelo chão.', true),

  p('fera', 3, 28, 'Fera dos Mil Olhos', 0x9a6bff, 36000, 'A fera corre até o inimigo e morde. Depois, explode.',
    ['cura', 'Mordida Faminta', 'A mordida devolve parte da sua vida.'], ['largo', 'Boca Enorme', 'A explosão da fera alcança mais longe.'], 'A fera explode duas vezes.'),
  p('hidra', 3, 26, 'Hidra do Juízo', 0xd23aa0, 44000, 'Uma hidra de três cabeças sai do chão e cospe três esferas no inimigo.',
    ['largo', 'Esferas Pesadas', 'As esferas explodem bem maiores.'], ['prende', 'Olhar da Hidra', 'Cada esfera deixa o inimigo parado por um instante.'], 'A última esfera causa o dobro de dano.'),
  p('chamas', 3, 24, 'Chamas Negras', 0x8a7ad8, 34000, 'Você lança cinco chamas negras. Elas grudam no chão e queimam.',
    ['mais', 'Fogo Sem Fim', 'São oito chamas em vez de cinco.'], ['queima', 'Cinza Negra', 'O fogo no chão dura mais e dói mais.'], 'Uma chama gigante fecha o ataque.'),
  p('onda', 3, 14, 'Sentença de Todos os Lados', 0xff3a6a, 40000, 'Você gira e solta uma onda de luz que corta todos em volta.',
    ['prende', 'Ninguém se Mexe', 'Quem a onda acerta fica parado por um instante.'], ['largo', 'Volta Maior', 'A onda alcança bem mais longe.'], 'Uma segunda onda sai logo depois.'),
  p('selos', 3, 8, 'Seis Selos do Juízo Eterno', 0xff2440, 86000, 'Seis selos se empilham em cima do inimigo e o chão explode embaixo deles.',
    ['prende', 'Preso no Selo', 'Quem está nos selos não consegue sair.'], ['largo', 'Sétimo Selo', 'Os selos cobrem uma área bem maior.'], 'A explosão deixa o chão em fogo.', true),

  p('sentencas', 4, 33, 'Quatro Sentenças', 0x5ab8ff, 42000, 'Quatro espadas gigantes caem do alto e explodem no chão.',
    ['fim', 'Sem Perdão', 'Inimigo com pouca vida recebe 50% mais dano.'], ['largo', 'Queda Pesada', 'Cada espada explode mais longe.'], 'As quatro espadas explodem duas vezes.'),
  p('florescer', 4, 32, 'Florescer Abissal', 0xff4a9a, 28000, 'Lâminas nascem em volta de você e abrem como uma flor.',
    ['mais', 'Flor Dupla', 'Uma segunda flor abre logo depois da primeira.'], ['cura', 'Pétala Vermelha', 'Cada inimigo cortado devolve um pouco da sua vida.'], 'A flor fecha e corta outra vez.'),
  p('ciclone', 4, 28, 'Quatro Vórtices Azuis', 0x3a7bff, 48000, 'Quatro tornados azuis se juntam em cima do inimigo e explodem.',
    ['queima', 'Fogo Azul', 'O fogo azul fica no chão por 5 segundos.'], ['mais', 'Olho Faminto', 'Os tornados batem mais vezes antes de explodir.'], 'A explosão final fica bem mais forte.'),
  p('devorador', 4, 7, 'Queda do Devorador Lunar', 0xb06aff, 90000, 'O Devorador da Lua nasce atrás do inimigo e cospe o fim em cima dele.',
    ['cura', 'Fome da Lua', 'Cada inimigo atingido devolve um pouco da sua vida.'], ['fim', 'Última Mordida', 'Inimigo com pouca vida recebe 50% mais dano.'], 'O golpe do Devorador deixa o chão em fogo.', true)
]);
export const LEGADO_ID = congela(Object.fromEntries(LEGADO.map(x => [x.id, x])));
export const doBispo = n => LEGADO.filter(x => x.bispo === n);

/** Dano no nível I, na escala das magias da loja. Cresce com o herói e com o nível do poder. */
export const GOLPE = congela({
  espinhos: { onda: 62, ondas: 3 }, bombardeio: { tiro: 15, raio: 2.1, dura: 3.6 }, crepusculo: { corte: 170, onda: 60, raio: 5.5 }, extincao: { corpo: 230, onda: 170, raio: 11 },
  vortices: { tique: 28, raio: 1.7 }, laminas: { espada: 19, raio: 1.25, tiros: 2 }, crescente: { lua: 50, luas: 3 }, eclipse: { corte: 235, raio: 4.2 }, juizo: { queda: 250, onda: 180, raio: 10 },
  fera: { mordida: 150, estouro: 70, raio: 3.4 }, hidra: { esfera: 80, raio: 3.4 }, chamas: { chama: 30, raio: 2, brasa: 9, brasas: 4 }, onda: { onda: 215, raio: 14 }, selos: { estouro: 440, raio: 11 },
  sentencas: { queda: 28, estouro: 60, raio: 3.6 }, florescer: { corte: 150, raio: 12 }, ciclone: { toque: 18, estouro: 130, raio: 7 }, devorador: { golpe: 460, raio: 11 }
});
/** Texto curto do dano para o inventário. */
export function danoEscrito(id) {
  const g = GOLPE[id]; return { espinhos: () => g.ondas + ' × ' + g.onda, bombardeio: () => g.tiro + ' por tiro', crepusculo: () => g.corte + ' + ' + g.onda, extincao: () => g.corpo + ' + ' + g.onda, vortices: () => g.tique + ' por meio segundo',
    laminas: () => g.espada + ' por espada', crescente: () => g.luas + ' × ' + g.lua, eclipse: () => String(g.corte), juizo: () => g.queda + ' + ' + g.onda, fera: () => g.mordida + ' + ' + g.estouro, hidra: () => '3 × ' + g.esfera, chamas: () => '5 × ' + g.chama + ' + fogo',
    onda: () => String(g.onda), selos: () => String(g.estouro), sentencas: () => '4 × (' + g.queda + ' + ' + g.estouro + ')', florescer: () => String(g.corte), ciclone: () => g.toque + ' por toque + ' + g.estouro, devorador: () => String(g.golpe) }[id]();
}

/* ---------- O sorteio ---------- */
/** r de 0 a 1. A soma das chances é 100, na ordem da lista. */
export function sorteia(bispo, r = Math.random()) { const L = doBispo(bispo); let x = Math.max(0, Math.min(.999999, r)) * 100; for (const q of L) { if (x < q.chance) return q.id; x -= q.chance; } return L.at(-1).id; }
/** Onde a roda para: `volta` de 0 a 1, dentro da fatia do poder sorteado e longe da beirada. */
export function paraEm(id, r = Math.random()) { const q = LEGADO_ID[id]; let a = 0; for (const z of doBispo(q.bispo)) { if (z.id === id) break; a += z.chance; } return (a + q.chance * (.18 + .64 * r)) / 100; }
export const VAZIO = congela(['', '', '', '']);
/** Lê a lista de poderes ganhos, um por Bispo. Save de antes do Mod 565 fica com o poder que estava em uso; os outros Bispos vencidos ainda devem o sorteio. */
export function leLegado(raw, bispos = 0, emUso = '') {
  const L = Array.isArray(raw) ? raw : null, sai = [...VAZIO];
  for (let n = 1; n <= 4; n++) if (n <= bispos && L && LEGADO_ID[L[n - 1]]?.bispo === n) sai[n - 1] = L[n - 1];
  const u = LEGADO_ID[emUso]; if (!L && u && u.bispo <= bispos) sai[u.bispo - 1] = u.id; return sai;
}
/** Bispo mais antigo que já caiu e ainda não entregou o poder. 0 se não falta nenhum. */
export function devendo(legado, bispos) { for (let n = 1; n <= Math.min(4, bispos); n++) if (!legado[n - 1]) return n; return 0; }
export const meusPoderes = (legado, bispos) => legado.filter((id, i) => id && i < bispos).map(id => LEGADO_ID[id]);

/* ---------- O que o nível e o caminho mudam em cada lançamento ---------- */
/** `vias` = caminho escolhido (id) e se o nível IV já chegou. Devolve os números deste lançamento. */
export function feitio(id, caminho = '', final = false) {
  const tipo = LEGADO_ID[id]?.caminhos.find(c => c.id === caminho)?.tipo || '';
  return { tipo, final, vezes: tipo === 'mais' ? TIPOS.mais.vezes : 1, raio: tipo === 'largo' ? TIPOS.largo.raio : 1, prende: tipo === 'prende' ? TIPOS.prende.dura : 0, queima: tipo === 'queima', cura: tipo === 'cura' ? TIPOS.cura.parte : 0, fim: tipo === 'fim' };
}
export const recargaDoPoder = (id, caminho = '') => LEGADO_ID[id].recarga * (feitio(id, caminho).tipo === 'rapido' ? TIPOS.rapido.recarga : 1);
