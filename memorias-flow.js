/**
 * Mod 465 (N2) — as MEMÓRIAS: quando um Bispo cai, o jogador anda dentro da lembrança do dia em que ele aceitou o pacto.
 * A quinta é da Ganância e mostra o mundo dela: tudo o que ficou guardado e o primeiro pão escondido.
 *
 * Referências (o que foi aproveitado):
 *  - Return of the Obra Dinn: a lembrança é um instante parado, que a pessoa percorre a pé. Aqui a gente fica imóvel de
 *    longe e só se mexe quando o herói chega perto.
 *  - What Remains of Edith Finch: cada lembrança tem material e cor próprios (ouro, cinza, gelo, papel).
 *  - A crítica mais comum às lembranças de vilão (Demon Slayer): elas não funcionam quando o motivo chega do nada no fim.
 *    Por isso cada uma mostra gente e objeto de que o Bispo já tinha falado antes da luta.
 *
 * Cada lembrança tem três momentos e a virada. Só dados e regras puras; o desenho fica em memorias3d.js.
 */
export const MEMORIA_MARCA = 'memoria';
const f = (who, text) => ({ who, text });
const V = 'VHAZRAEL', O = 'VORGAZHEK', Z = "ZAR'KHAEL", X = 'VÉRAXION', G = 'Ganância';

export const MEMORIAS = Object.freeze({
  vhazrael: {
    titulo: 'A GRANDE FOME', lugar: 'ELDORIA · TREZENTOS ANOS ATRÁS', virada: 'ouro',
    momentos: [
      { falas: [f('Mãe', 'É casca de árvore. Ferve bastante, que o gosto sai.'), f('Menino', 'Mãe, hoje é dia de comer?'), f(V, 'Eu ouvi isso de porta em porta. Naquela noite eu não dormi.')] },
      { falas: [f('Lavrador', 'O senhor vendeu a casa pra comprar tudo isso?'), f(V, 'A casa, os bois e a aliança. Leva a saca. Não é pra pagar.'), f(V, 'Naquele inverno ninguém morreu.')] },
      { falas: [f(V, 'Mas eu contei o que sobrou. Não dava pra outro inverno.'), f(G, 'Dá, se ninguém mexer. Anota quem pegou. Só pra não esquecer.'), f(V, 'Só anotar?'), f(G, 'Só anotar. O resto eu guardo pra você.')] }
    ],
    fim: [f(V, 'Na primavera a fila ainda estava lá. De ouro.')]
  },
  vorgazhek: {
    titulo: 'A VEZ DA ISAURA', lugar: 'CINZÁRIA · TRINTA ANOS ATRÁS', virada: 'cinza',
    momentos: [
      { falas: [f(O, 'Eu andava por esta rua com a sineta e dizia o nome de quem tinha ido. A cidade parava pra se despedir.'), f('Moradora', 'O senhor falou o nome do meu pai tão bonito. Obrigada.')] },
      { falas: [f('Isaura', 'Deixa a sineta lá fora hoje. Senta aqui comigo.'), f(O, 'Amanhã você melhora.'), f('Isaura', 'Não melhoro, meu bem. Quando chegar a hora, você toca pra mim?'), f(O, 'Eu mudei de assunto.')] },
      { falas: [f(O, 'Foi numa madrugada. Eu subi até aqui, segurei a corda, e a mão não desceu.'), f(G, 'Então não toca. Se ninguém disser o nome dela, ninguém leva.'), f(O, 'E os outros? Os que estão esperando?'), f(G, 'Cala o sino pra todos. Assim fica justo.')] }
    ],
    fim: [f(O, 'De manhã ela estava sentada na janela. Olhando pra rua, e não pra mim.')]
  },
  zarkhael: {
    titulo: 'A FESTA DO SOL', lugar: 'INVERNÁLIA · CEM ANOS ATRÁS', virada: 'gelo',
    momentos: [
      { falas: [f('Ragnhild', 'Prova, Halvard. Acho que exagerei no creme.'), f(Z, 'Ela tinha farinha até no cabelo.'), f('Menina', 'O sol já tá vindo?')] },
      { falas: [f('Leif', 'Quando a luz bater no primeiro degrau, eu toco. Treinei o ano inteiro.'), f(Z, 'A cidade toda estava ajoelhada nesta escada. Eu sabia o nome de cada um.')] },
      { falas: [f(Z, 'Daqui eu vi. Dezessete carroças de bandeira preta. A peste vinha pela estrada, e eles lá atrás, rindo.'), f(G, 'Quer mais tempo?'), f(Z, 'Só um pouco. Só até a festa acabar.'), f(G, 'Então ela não acaba. Eu guardo a noite inteira pra você.')] }
    ],
    fim: [f(Z, 'O menino já tinha enchido o peito. A trompa nunca tocou.')]
  },
  veraxion: {
    titulo: 'HOJE NÃO VEIO NADA', lugar: 'ESTRADA DO SUL · O ANO DA PESTE', virada: 'papel',
    momentos: [
      { falas: [f('Dona Firmina', 'Bom dia! Chegou alguma coisa do meu menino?'), f(X, 'Todo dia, no mesmo portão, a mesma pergunta. Eu gostava de ver ela perguntar.')] },
      { falas: [f(X, 'Naquele dia tinha carta. Mas a letra não era do filho. Era do coveiro.'), f(X, 'Eu li aqui mesmo, sentado na pedra. Depois dobrei de novo, bem dobradinho.')] },
      { falas: [f('Dona Firmina', 'E então?'), f(X, 'Hoje não veio nada, dona Firmina.'), f('Dona Firmina', 'Então amanhã.'), f(G, 'Viu? Ela sorriu. Me dá as outras também. Eu guardo, e ninguém mais chora.')] }
    ],
    fim: [f(X, 'Depois eu guardei a do vizinho. Depois a da rua. Depois todas, porque carta boa também dá saudade.')]
  },
  greedB: {
    titulo: 'TUDO O QUE ELA GUARDOU', lugar: 'O MUNDO DA GANÂNCIA', virada: 'solta',
    momentos: [
      { falas: [f(G, 'Isto aqui é o meu mundo. O trigo, o sino, o sol, as cartas. Tudo o que me pediram pra guardar.'), f(G, 'Não perdi nada. Nem um grão.')] },
      { falas: [f(G, 'Estes brinquedos são das crianças que ficaram de garantia. Eu limpo todos os dias.'), f('heroi', 'Ninguém brinca com eles.'), f(G, 'Se brincar, quebra.')] },
      { falas: [f('Mãe', 'Este pão fica escondido. Amanhã pode não ter.'), f(G, 'Foi aqui que eu nasci. Ela estava com tanto medo que eu fiquei.'), f('Menino', 'Mãe? Você também tá com fome?'), f('Mãe', '…Tô. Vem cá. A gente parte no meio.'), f(G, 'Dessa parte eu tinha esquecido.')] }
    ],
    fim: [f(G, 'Ela tirou o pão do pano. Ela… repartiu.')]
  }
});

/** Quanto tempo a legenda fica na tela: dá para ler em voz alta, sem arrastar. */
export function tempoDaFala(text) { return Math.min(7, Math.max(2.6, 1.5 + String(text).length * .058)); }
export function duracaoDaMemoria(key) {
  const M = MEMORIAS[key]; return M.momentos.concat({ falas: M.fim }).reduce((s, m) => s + m.falas.reduce((q, x) => q + tempoDaFala(x.text), 0), 0);
}
/** Corta a cena da queda no ponto da lembrança: [antes, depois]. Sem marca, a cena continua inteira. */
export function cortaNaMemoria(cena) {
  const i = cena.findIndex(s => s.type === 'do' && s.id === MEMORIA_MARCA);
  return i < 0 ? [cena, null] : [cena.slice(0, i), cena.slice(i + 1)];
}

/**
 * Ritmo da lembrança: ir até a luz → ouvir → próxima luz → virada → fim. Sem desenho, para poder ser testado.
 * pontos: [{x,z,r}] na mesma ordem dos momentos.
 */
export function criaRoteiro(key, pontos, { fala = () => {}, momento = () => {}, virada = () => {} } = {}) {
  const M = MEMORIAS[key]; let i = 0, fase = 'ir', k = -1, falta = 0;
  const proxima = () => {
    k++; const L = M.momentos[i].falas;
    if (k < L.length) { falta = tempoDaFala(L[k].text); fala(L[k], falta); return; }
    if (i + 1 < M.momentos.length) { i++; k = -1; fase = 'ir'; momento(i); } else { fase = 'virada'; virada(); }
  };
  return {
    get i() { return i; }, get fase() { return fase; }, get linha() { return k; },
    tick(dt, x, z) {
      if (fase === 'ir') { const p = pontos[i]; if (Math.hypot(x - p.x, z - p.z) < p.r) { fase = 'fala'; k = -1; proxima(); } }
      else if (fase === 'fala') { falta -= dt; if (falta <= 0) proxima(); }
    },
    avanca() { if (fase === 'fala') { proxima(); return true; } return false; }
  };
}
