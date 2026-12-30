/**
 * Mod 470 (R4 / N6) — O RELICÁRIO: a loja saiu de Eldória e tem quem cuide dela. Regras puras e falas (sem Three nem DOM).
 *
 * Pedido do criador: "não prefiro que coloque essa loja de equipamento na cidade 1 [...] um lugar próprio [...] aquela mulher
 * lá de cabelo vermelho [...] eu quero ela como recepcionista" e, depois da morte dela, outra mulher.
 *
 * Quem atende acompanha a história (docs/historia/BIBLIA.md):
 *  - antes da gaiola (etapas 0 a 3) ninguém conhece a mulher de vermelho: o balcão está vazio, com um bilhete;
 *  - do fim da gaiola até a morte do Leif, a MIRA. Ela só diz o nome depois de lutar contra o Guardião, como no Ato I;
 *  - nos Atos IV e V a Mira está na estrada com o herói: quem atende é a SOCORRO, a carpideira de Cinzária, que ganhou a chave e um teto;
 *  - na partida para o deserto a Mira está de volta. Depois que a Ganância a leva, a Socorro fica, para sempre.
 *
 * O que se lembra das boas lojas de jogo (Mercador de Resident Evil 4, Duque de Village, os irmãos de God of War): a pessoa
 * vale mais que a mercadoria, comenta o que você olha, sabe o que você acabou de viver e tem um assunto novo a cada volta.
 */
const fz = Object.freeze;
export const RELICARIO_BUILD = 'mod470';
/** Lugar próprio: clareira na mata, ao lado da estrada do oeste, fora das casas de Eldória. */
export const RELICARIO = fz({ x: -57, z: -44, yaw: Math.PI, door: fz({ x: -57, z: -49.4 }), clear: 8.5 });
export const RELICARIO_TRILHA = fz([fz([-56.4, -55.6]), fz([-57.2, -52.6]), fz([-57, -49.6])]);

export const ETAPA = fz({ mira: 4, luto: 21, volta: 27 });
/** { id: 'bilhete'|'mira'|'socorro', nome, fase } conforme a história. */
export function quemAtende({ step = 0, sub = 0, nomeDito = false } = {}) {
  if (step < ETAPA.mira) return fz({ id: 'bilhete', nome: 'Bilhete no balcão', fase: 'vazio' });
  if (step < ETAPA.luto) return fz({ id: 'mira', nome: nomeDito || step >= 9 ? 'Mira' : 'Mulher de Vermelho', fase: step < 9 ? 'ato1' : step < 15 ? 'ato2' : 'ato3' });
  if (step < ETAPA.volta) return fz({ id: 'socorro', nome: 'Socorro', fase: step < 25 ? 'ato4' : 'ato5' });
  if (step === ETAPA.volta && sub < 1) return fz({ id: 'mira', nome: 'Mira', fase: 'ato6' });
  return fz({ id: 'socorro', nome: 'Socorro', fase: step < 30 ? 'levada' : 'depois' });
}

/** Primeira visita com alguém no balcão: explica a loja sem parar o jogo (nível, moedas e TESTAR). */
export const APRESENTA = fz({
  bilhete: fz(['"Fui trabalhar. Volto de noite."', '"Tudo aqui tem preço e um nível para usar. Dá para testar de graça, é só tocar em TESTAR."', '"Se for roubar, rouba direito e fecha a cortina."']),
  mira: fz(['Você é o da gaiola, né? Você desmaiou. Eu matei o demônio que sobrou e saí antes do seu anjo chegar.', 'Isto aqui era uma capela. As espadas são de caçadores de demônio que não voltaram. Eu cuido delas.', 'Cada coisa tem um preço e um nível. Toca em TESTAR antes de gastar, é de graça. Não gosto de gente voltando pra reclamar.']),
  socorro: fz(['Entra, meu filho. A Mira me deu a chave. Ela me achou na estrada, depois que Cinzária acabou, e perguntou se eu sabia fazer conta.', 'Eu sei cantar pra morto. Conta eu tô aprendendo. Os preços ela deixou anotados, e dá pra testar tudo antes, viu?'])
});

/** Cumprimento por fase: gira sem repetir o último. */
export const CUMPRIMENTO = fz({
  vazio: fz(['O balcão está vazio. Tem um bilhete preso com uma moeda.']),
  ato1: fz(['Limpa o pé. Aqui dentro demônio não entra.', 'Voltou inteiro. Eu tinha dúvida.', 'O seu anjo não gosta de mim. Ele tem razão, mas quem tem as espadas sou eu.', 'Pode olhar. Se eu sumir, é porque ouvi moeda caindo lá fora.']),
  ato2: fz(['Cheiro de cinza. Você foi pro oeste mesmo.', 'Cinzária fica embaixo do vulcão. Se o chão tremer, corre. Não olha para trás.', 'Você anda dormindo? Não parece.', 'Chegou página nova hoje. Aquela ali, a do canto. O dono faz doce de leite.']),
  ato3: fz(['Você tem neve no ombro. Eu conheço essa neve.', 'Na escadaria do castelo, cuidado por onde anda. Aquela gente congelada está viva.', 'Se for defender porta, compra antes. Depois não dá tempo.', 'Fala rápido que eu tô de saída. Tenho que ver uma pessoa.']),
  ato4: fz(['Ô meu filho, senta. Você tá com cara de quem subiu escada.', 'A Mira não veio. Deixou o dinheiro do pão embaixo da porta, então viva ela tá.', 'Hoje eu limpei todas as espadas. Falei com cada uma. Não custa.']),
  ato5: fz(['O Coliseu fica no fim da estrada. O povo de lá anda com colar de ouro no pescoço, e não é enfeite.', 'A Mira passou cedo e levou dois pães. Falou que um era seu. Ela já comeu os dois.', 'Come alguma coisa antes de comprar arma. Arma não some.']),
  ato6: fz(['Hoje sou eu no balcão. A Socorro está fazendo sopa para o Leif.', 'A Socorro arrumou tudo por cor. Eu não acho mais nada.', 'O deserto é longe. Leva o que você precisar, e não faz essa cara de despedida.']),
  levada: fz(['Você veio sozinho. Então é verdade, a Ganância levou ela.', 'Eu deixei o lugar dela arrumado. Vai buscar, vai.', 'O Leif pergunta dela toda hora. Eu falo que você está cuidando disso.']),
  depois: fz(['Entra, meu filho. Eu fiz café para três. Ainda não me acostumei.', 'O povo de ouro acordou. Vem gente aqui só para perguntar que dia é hoje.', 'O Leif sentou no banquinho dela ontem e ficou a tarde toda. Eu deixei.'])
});

/** CONVERSAR: um assunto por visita, na ordem; depois do último, volta ao cumprimento. */
export const CONVERSA = fz({
  vazio: fz(['O bilhete tem uma marca de copo. Quem escreveu tomou café sem pressa.', 'Atrás do balcão tem um banquinho, uma capa velha e um pote de mel fechado.']),
  ato1: fz([
    fz(['Nome? Pra quê? Você já sabe onde me achar.', 'Tá vendo as páginas no varal? Cada uma tem o nome de alguém que os demônios levaram. Eu procuro todos.', 'O seu dinheiro paga a caçada. Você ganha uma espada, eu mato mais um demônio. Bom negócio.']),
    fz(['O Bento me dá pão de graça quando eu passo na vila. Ele finge que esqueceu de cobrar.', 'Se VHAZRAEL fizer alguma coisa com ele, me chama.']),
    fz(['Esse pote? É mel. Ninguém compra o mel.'])
  ]),
  ato2: fz([
    fz(['O VORGAZHEK comandava o exército de Cinzária. Perdeu uma guerra e nunca aceitou.', 'Ele queima gente para ficar mais forte. Solta os presos primeiro, luta depois.']),
    fz(['Meu irmão mora em Invernália. O nome dele é Leif.', 'Faz três invernos que eu não escuto a voz dele. Depois eu te conto.']),
    fz(['Tem uma mulher lá, a Socorro. Mora com o filho, o Tito. Se eles precisarem de ajuda, ajuda.'])
  ]),
  ato3: fz([
    fz(['O Leif é mais novo que eu. Teimoso. No dia do gelo ele foi buscar gente na escadaria.', 'Eu mandei ele ir. Eu penso nisso todo dia.']),
    fz(['O ZAR\'KHAEL era carrasco. Quem ele toca congela, e os anos da pessoa ficam com ele.', 'Tira os anos dele e ele volta a ser só um homem com medo.']),
    fz(['Se o Leif acordar antes de eu chegar, fala que eu estou indo. Só isso.'])
  ]),
  ato4: fz([
    fz(['Ela passou aqui com o Leif. Os dois comeram tudo que eu tinha. Que alegria, meu filho.', 'Depois ela deixou o irmão comigo e saiu pro sul sozinha. Tem coisa que ela não me contou.']),
    fz(['Os meus velhos de Cinzária descansaram todos. Eu cantei até perder a voz.', 'A minha mãe foi a última. Ela riu, sabia? Eu nunca tinha visto estátua rir.']),
    fz(['Essa Mira esconde alguma coisa de você. Eu não sei o que é. Mas quem deve olha pro chão, e ela tava olhando.'])
  ]),
  ato5: fz([
    fz(['O Leif está lá em casa. Come por quatro, dorme de dia e pergunta da irmã de noite.']),
    fz(['Eu vi a Mira segurando o braço, como se doesse. Perguntei, e ela mudou de assunto.', 'Presta atenção nela, meu filho. Ela não vai pedir ajuda.']),
    fz(['Se te oferecerem alguma coisa para assinar, você fala que não sabe escrever. O meu pai escapou de duas guerras assim.'])
  ]),
  ato6: fz([
    fz(['Abre este pote de mel para mim? A minha mão está tremendo, que ridículo.', 'Obrigada. Este mel é do Leif. Eu guardei três invernos para dar no dia em que ele acordasse.']),
    fz(['Se eu demorar, a Socorro sabe onde fica tudo. Eu escrevi os preços. Escrevi até como o Leif gosta do pão.']),
    fz(['Quando eu assinei com a Ganância, ela pôs um pedaço dela no meu sangue. É daí que vem o meu poder.', 'Eu não sei o que acontece comigo quando ela morrer. Mas ela vai morrer do mesmo jeito.'])
  ]),
  levada: fz([
    fz(['O café dela esfriou. Eu deixei a xícara. Bobagem minha.', 'Traz essa menina de volta, ou traz notícia. As duas eu aguento.'])
  ]),
  depois: fz([
    fz(['Eu cantei para ela a noite inteira. No fim eu esqueci a letra e inventei. Ela ia rir de mim.']),
    fz(['Quando a Ganância morreu, as páginas do varal ficaram em branco, todas de uma vez.', 'Quer dizer que aquela gente está livre. Eu deixei no varal. A Mira ia querer ver.']),
    fz(['O pote de mel está pela metade. O Leif come uma colher por dia. Fala que é para durar.']),
    fz(['As crianças perguntam se a mulher de vermelho era fada. Eu falo que era caçadora de demônio. Elas gostam mais.'])
  ])
});

/** O que cada uma diz do item na frente do jogador. [Mira, Socorro] */
export const SOBRE = fz({
  prota: fz(['Essa eu não vendo e nem compro. Ela veio com você, então ela fica com você.', 'Essa é sua desde o começo. Cuida do fio, que ela cuida de você.']),
  magic: fz(['Cinco cópias da sua espada em volta do coitado. Solta uma de cada vez, não joga tudo fora de raiva.', 'São cinco. Eu contei. Você solta uma por uma, no toque do golpe.']),
  magic2: fz(['Boa pra quando eles vêm em bando. E é bonito, eu admito.', 'Parece noite de São João. Só que cai em cima dos outros.']),
  magic3: fz(['Prende primeiro, queima depois. Usa quando o grandão parar pra gritar.', 'O passarinho de fogo. Fica olhando pra cima não, que ele sabe onde vai.']),
  ultimate: fz(['Eu testei no quintal. Não tem mais quintal.', 'Essa eu tiro do vidro com pano. Guarda pro pior dia.']),
  magic_plus: fz(['As mesmas cinco lâminas, mais afiadas. Só vale a pena se você já usa sempre.', 'É a mesma reza, só que decorada.']),
  magic2_plus: fz(['Uma estrela não muda nada. Noventa mudam.', 'Fica mais forte, cada estrelinha. Junta tudo e você vê.']),
  magic3_plus: fz(['Quando a fênix cai, sai uma espada do chão. Alguém achou que faltava isso, e achou certo.', 'Sobe uma espada do chão, do tamanho de um poste. Não fica em cima.']),
  skill_x_rupture: fz(['Vai reto. Então espera ele ficar reto também.', 'É um xis bem grande. Mira bem antes, que ela não faz curva.']),
  skill_twin_portals: fz(['Dois portais, um alvo no meio. Segura o quanto der.', 'Abre um de cada lado e aperta. Parece minha tia fechando mala.']),
  skill_judgment_dragon: fz(['Um dragão. Você ainda tá lendo? É um dragão.', 'Ele é manso com você. Com os outros, não.']),
  skill_storm_eye: fz(['Junta todo mundo no meio e chama um raio. Os chefes são pesados demais pra puxar, mas o raio pega.', 'Vento, vento, e depois o clarão. Fecha a boca pra não engolir areia.']),
  aurora: fz(['Era de um bandido. A caveira é ele, dizem. Bate devagar e deixa fogo no chão.', 'Essa pesa. Eu levo com as duas mãos e paro no meio do caminho.']),
  vigilia: fz(['Rápida. Gruda no inimigo e não para. É a minha preferida, não conta pras outras.', 'A Mira falava que essa era a preferida dela. Trata bem.']),
  quantum: fz(['O corte fica aberto e machuca de novo. Quem forjou tinha muita raiva e muito tempo.', 'Tem uns dragões aí dentro. De noite eles roncam.']),
  celeste: fz(['Era o prêmio do Coliseu. Caiu tudo em volta e ela ficou em pé. Eu só busquei.', 'Quente, né? Pão em cima dela assa. Eu não devia ter testado.']),
  forja: fz(['Me dá aqui. O fogo faz o resto. Volta com a mesma espada, só que mais brava.', 'Eu esquento, você segura firme. Fica mais forte e continua sendo sua.']),
  coat: fz(['Combina com você. Mentira, mas compra vida.', 'Leva, que dá mais saúde.'])
});

/** Depois de comprar, sem moedas, sem nível, depois de TESTAR e na saída. {pagina} = dono da página que se solta. */
export const REACAO = fz({
  mira: fz({
    compra: fz(['Fechado. E esta página aqui… volta pra casa: {pagina}.', 'Obrigada. Você acabou de soltar {pagina}. Nem doeu.', 'Vai, {pagina}. Tá livre. …E você, cuida disso aí.']),
    moedas: fz(['Falta moeda. Não faço fiado, eu sei como fiado termina.', 'Ainda não dá. Tem gente ruim cheia de ouro lá fora, aproveita.']),
    nivel: fz(['Você ainda não segura isso. Não é ofensa, é o seu pulso.', 'Volta mais forte. Eu guardo.']),
    teste: fz(['E aí? Bem melhor que ouvir vendedor.', 'A Sentinela reclama de todo mundo, não liga.', 'Gostou? Eu vi que gostou.']),
    saida: fz(['Não morre. Dá trabalho.', 'Fecha a cortina.', 'Se perguntarem, você nunca me viu.'])
  }),
  socorro: fz({
    compra: fz(['Deus te acompanhe. Olha a página subindo: {pagina}.', 'Isso. Ela me ensinou: comprou, soltou. Vai em paz, {pagina}.', 'Tá pago. {pagina} vai dormir bem hoje.']),
    moedas: fz(['Falta um pouquinho. Eu dava, mas ela deixou escrito "SOCORRO, NÃO DÁ". Com letra grande.', 'Hoje não dá, meu filho. Volta que eu guardo pra você.']),
    nivel: fz(['Ainda não. Deixa crescer mais esse braço.', 'Tem escrito aqui o nível. Eu confiro duas vezes, que eu não quero cantar pra você.']),
    teste: fz(['Eita! Eu fecho o olho nessa hora.', 'Quase derrubou o meu café, mas foi bonito.', 'Bateu direitinho. A Sentinela que não achou graça.']),
    saida: fz(['Vai com Deus. E volta, que é a parte que importa.', 'Leva um biscoito.', 'Eu deixo a luz acesa.'])
  }),
  bilhete: fz({
    compra: fz(['Você deixa as moedas no prato. Uma página do varal pega fogo sozinha e sobe: {pagina}.']),
    moedas: fz(['No bilhete, bem pequeno: "fiado, só pra quem já morreu".']), nivel: fz(['No bilhete: "se não aguenta o peso, não leva".']),
    teste: fz(['A Sentinela volta para o lugar dela, sem reclamar.']), saida: fz(['A cortina se mexe, e não tem vento.'])
  })
});

/** Donos das páginas do varal: uma volta para casa a cada compra. Gente que já existe na história ou que ela pede para lembrar. */
export const PAGINAS = fz(['o moleiro do Remanso', 'a filha do ferreiro', 'um pescador que devia o próprio barco', 'as três irmãs do vau', 'um homem que assinou bêbado', 'a parteira de Cinzária', 'o menino que apostou a voz', 'a viúva da figueira', 'um músico de Invernália', 'o mineiro que não sabia ler', 'uma noiva de trinta anos atrás', 'o escrivão da torre', 'a dona da estalagem', 'um soldado e o cavalo dele', 'a avó de alguém']);
export const pagina = n => PAGINAS[((Math.floor(n) || 0) % PAGINAS.length + PAGINAS.length) % PAGINAS.length];

const vez = (lista, n) => lista[((n % lista.length) + lista.length) % lista.length];
/** Estado de conversa salvo só neste aparelho: visitas por fase, conversas já ouvidas, quem já se apresentou e compras. */
export function novaMemoria(v) {
  const o = v && typeof v === 'object' ? v : {}, num = x => Number.isFinite(x) ? Math.max(0, Math.min(9999, Math.floor(x))) : 0;
  const mapa = m => { const r = {}; if (m && typeof m === 'object') for (const k of Object.keys(CUMPRIMENTO)) if (num(m[k])) r[k] = num(m[k]); return r; };
  return { visitas: mapa(o.visitas), conversas: mapa(o.conversas), vistos: Array.isArray(o.vistos) ? o.vistos.filter(x => x in APRESENTA).slice(0, 3) : [], compras: num(o.compras), reacoes: num(o.reacoes) };
}
export function chegada(quem, mem) {
  const f = quem.fase;
  if (!mem.vistos.includes(quem.id)) { mem.vistos.push(quem.id); return [...APRESENTA[quem.id]]; }
  const n = mem.visitas[f] || 0; mem.visitas[f] = n + 1; return [vez(CUMPRIMENTO[f], n)];
}
/** Próximo assunto. `novo` = ainda não ouvido nesta fase (o botão avisa). */
export function conversa(quem, mem) {
  const L = CONVERSA[quem.fase], n = mem.conversas[quem.fase] || 0, x = vez(L, n); mem.conversas[quem.fase] = n + 1;
  return Array.isArray(x) ? [...x] : [x];
}
export const temConversaNova = (quem, mem) => (mem.conversas[quem.fase] || 0) < CONVERSA[quem.fase].length;
export function sobre(quem, id) { const s = SOBRE[/^forja/.test(id) ? 'forja' : id]; if (!s || quem.id === 'bilhete') return ''; return quem.id === 'mira' ? s[0] : s[1]; }
export function reage(quem, tipo, mem) {
  const L = REACAO[quem.id]?.[tipo]; if (!L) return ''; const n = mem.reacoes++; let t = vez(L, n);
  if (tipo === 'compra') t = t.replace('{pagina}', pagina(mem.compras++)); return t;
}
/** Páginas ainda no varal (visual): diminui com as compras, nunca some; depois da Ganância ficam, em branco. */
export const paginasNoVaral = (total, compras) => Math.max(Math.ceil(total * .45), total - Math.min(total, compras * 2));
