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
    titulo: 'O CELEIRO FECHADO', lugar: 'ELDÓRIA · O ANO DA GRANDE FOME', virada: 'ouro',
    momentos: [
      { falas: [f('Menino', 'Mãe, hoje tem comida?'), f('Mãe', 'Hoje não. Só tem casca de árvore.'), f(V, 'Eu ouvia isso da minha janela. Toda noite.')] },
      { falas: [f('Lavrador', 'Uma saca, senhor. Só uma. A minha filha está morrendo.'), f(V, 'O trigo é meu. Compre ou vá embora.'), f('Lavrador', 'O senhor tem trigo pra dez anos!'), f(V, 'E vou continuar tendo.')] },
      { falas: [f(G, 'Você não deu nem um grão. Gostei de você.'), f(V, 'Quem está aí?'), f(G, 'Me dê esta vila, e ninguém nunca mais vai tirar nada de você.'), f(V, 'Só a vila? Pode levar.')] }
    ],
    fim: [f(V, 'No dia seguinte a fila ainda estava na minha porta. Toda de ouro.')]
  },
  vorgazhek: {
    titulo: 'A GUERRA PERDIDA', lugar: 'CINZÁRIA · TRINTA ANOS ATRÁS', virada: 'cinza',
    momentos: [
      { falas: [f(O, 'Eu era o comandante. Nesta rua, todo mundo abria caminho para mim.'), f('Moradora', 'Comandante, o meu filho foi com o senhor. Ele volta?')] },
      { falas: [f('Isaura', 'Você voltou sozinho. Onde estão os outros?'), f(O, 'Perdemos. Eu corri.'), f('Isaura', 'Então conta a verdade para as mães deles.'), f(O, 'Ninguém vai saber que eu corri. Ninguém.')] },
      { falas: [f(O, 'Do alto da torre eu ouvi a cidade inteira rir de mim.'), f(G, 'Quer uma força que ninguém vença?'), f(O, 'Quero. O que você cobra?'), f(G, 'Gente. Joga no fogo, e cada um vira força sua.')] }
    ],
    fim: [f(O, 'Comecei por quem sabia que eu tinha fugido.')]
  },
  zarkhael: {
    titulo: 'O CARRASCO', lugar: 'INVERNÁLIA · ANTES DO GELO', virada: 'gelo',
    momentos: [
      { falas: [f('Moradora', 'Vem para cá, filha. Não chega perto dele.'), f(Z, 'Eu era o carrasco do rei. Ninguém nesta rua me dava bom-dia.')] },
      { falas: [f('Condenado', 'Eu só peguei um pão, moço.'), f(Z, 'Aquele dia o machado pesou. Eu olhei para ele e me vi no lugar.'), f(Z, 'Dali em diante eu só pensava no dia em que ia morrer.')] },
      { falas: [f(Z, 'Está vendo aquelas pedras? Eu enchi esse cemitério sozinho.'), f(G, 'Quer ficar fora dele para sempre?'), f(Z, 'Quero. O que você cobra?'), f(G, 'Anos. Pode ser os dos outros.')] }
    ],
    fim: [f(Z, 'Voltei para a escada. Eles ainda estavam de joelhos.')]
  },
  veraxion: {
    titulo: 'A LEI DE UM HOMEM SÓ', lugar: 'ESTRADA DO SUL · CEM ANOS ATRÁS', virada: 'papel',
    momentos: [
      { falas: [f('Dona Firmina', 'Meu filho não roubou nada, doutor. O senhor sabe.'), f(X, 'Eu sabia. Naquele dia ele estava consertando o meu telhado.')] },
      { falas: [f(X, 'O dono da terra me pagou bem. Eu escrevi "culpado" aqui mesmo, sentado nesta pedra.'), f(X, 'O rapaz morreu na prisão. Eu comprei uma casa nova.')] },
      { falas: [f('Dona Firmina', 'Juiz sem palavra não é nada. Ninguém mais acredita no senhor.'), f(X, 'E era verdade. Ninguém me obedecia mais. Isso doeu mais do que o rapaz.'), f(G, 'Eu faço a sua palavra valer. Toda ela. Você só guarda uns contratos para mim.')] }
    ],
    fim: [f(X, 'Naquela noite eu mandei ela calar a boca. Ela nunca mais falou. Nem a vila.')]
  },
  greedB: {
    titulo: 'TUDO O QUE ELA GUARDOU', lugar: 'O MUNDO DA GANÂNCIA', virada: 'solta',
    momentos: [
      { falas: [f(G, 'Isto aqui é o meu mundo. O trigo, o sino, o sol, os contratos. Tudo o que me pediram pra guardar.'), f(G, 'Não perdi nada. Nem um grão.')] },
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
