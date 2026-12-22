/**
 * Mod 466 (N4) — lutas de missão com propósito. Três lutas longas da história eram "derrote N demônios" num salão vazio.
 * Aqui cada uma tem uma coisa a fazer no meio da luta, tirada da própria fala da cena:
 *  - galeria do vulcão (Ato II): a vela deles nunca apaga ("esse era o trato"). Enquanto a vela queima, o demônio levanta.
 *  - praça da Invernália (Ato III): três moradores acorrentados. Quem é solto puxa a corrente e derruba o demônio mais perto.
 *  - torre (Ato IV): no 2º piso o herói acha a mala 1.204 do Joaquim; no 4º, lê em voz alta as cartas que ninguém lê.
 * Só dados e regras, sem three.js (tests/proposito-mod466.test.mjs). A parte visual fica em proposito3d.js.
 */
export const VELA_VOLTA = .35;      // fração da vida com que o demônio levanta enquanto a vela dele queima
export const VELA_CUSTO = .25;      // fração da vida que ele perde quando a própria vela apaga
export const ATORDOA = { vila: 2.8, torre4: 3.4 };
export const ALCANCE = 2.6;

export const PROPOSITOS = Object.freeze({
  // Coordenadas do vulcão (volcanoLocal). `liga` = quais dos cinco demônios cada vela sustenta.
  galeria: {
    tipo: 'vela', exige: true, premio: 6,
    itens: [{ x: -8.2, z: -43.4, liga: [0, 2] }, { x: 8.2, z: -43.4, liga: [1, 3] }, { x: -4.6, z: -54, liga: [4] }],
    rotulo: () => 'APAGAR A VELA',
    objetivo: (n, t) => n < t ? `Apague as velas dos Cobradores (${n} de ${t}): enquanto elas queimam, eles não caem` : 'As velas apagaram. Agora eles caem: abra caminho até o trono',
    falas: [['COBRADOR DA VELA', 'A minha vela! Você não sabe quanto eu paguei por ela!'], ['COBRADOR DA VELA', 'Tá frio. Por que é que ficou frio?'], ['COBRADOR DA VELA', 'Era só mais um ano… só mais um.']],
    fim: 'As velas apagaram. Agora eles caem.'
  },
  // Coordenadas do mundo, preenchidas pela vila (SNOW_CITY.captives).
  vila: {
    tipo: 'corrente', exige: true, premio: 9,
    rotulo: i => ['SOLTAR A MOÇA', 'SOLTAR O FERREIRO', 'SOLTAR A MENINA'][i],
    objetivo: (n, t, luta) => n < t ? `${luta ? 'Solte os moradores acorrentados' : 'Ainda tem gente presa na praça. Solte todo mundo'} (${n} de ${t})` : 'Todo mundo solto. Derrube os que sobraram',
    falas: [['MOÇA', 'Puxa daí que eu puxo daqui!'], ['FERREIRO', 'Essa corrente fui eu que fiz. Eu sei onde ela quebra!'], ['MENINA', 'Eu mordi ele, moço!']],
    fim: 'Todo mundo solto.'
  },
  torre2: {
    tipo: 'mala', exige: false, premio: 8, certa: '1.204',
    itens: [{ x: -9.6, z: -3.2, r: .5 }, { x: 9.3, z: -4.6, r: -.7 }, { x: -4.4, z: -10.2, r: .2 }, { x: 9.8, z: 1.2, r: -1.4 }],
    numeros: ['1.024', '1.240', '1.204', '2.104'],
    rotulo: (i, p) => 'VER A MALA ' + p.numeros[i],
    objetivo: (n, t) => n < t ? 'Ache a mala 1.204 no meio das outras, ou vença os dois demônios' : 'O dono da mala parou de lutar. Falta o outro',
    errada: ['DEMÔNIO', 'Essa não! Essa é de outro. A minha é a 1.204!'],
    falas: [['DEMÔNIO', 'É ela. Olha a fivela… é a minha mala. Eu posso voltar pra casa.']],
    fim: 'Ele parou de lutar.'
  },
  torre4: {
    tipo: 'carta', exige: false, premio: 8,
    itens: [{ x: -9.2, z: -5.4, r: .9 }, { x: 9.2, z: -5.4, r: -.9 }, { x: -7.2, z: 7.6, r: 2.3 }],
    rotulo: () => 'LER A CARTA EM VOZ ALTA',
    objetivo: (n, t) => n < t ? `Leia as cartas em voz alta (${n} de ${t}): eles param para escutar` : 'Você leu todas. Vença os que ainda guardam o piso',
    falas: [
      ['CARTA', '"Pai, a cabra teve dois filhotes. Um é seu. Eu não deixei ninguém dar nome pra ele."'],
      ['CARTA', '"Eu não tô mais brava. Vem do jeito que der. A chave continua debaixo do vaso."'],
      ['CARTA', '"Hoje o menino perguntou como era a sua voz, e eu imitei. Saiu errado. Vem corrigir."']],
    fim: 'Não sobrou nenhuma carta fechada neste piso.'
  }
});

/** Embaralha com uma fonte de acaso injetável (a mala certa não fica sempre no mesmo canto). */
export function embaralha(lista, rand = Math.random) {
  const v = lista.slice();
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return v;
}

/** Estado de um propósito. `usa(i)` devolve o que aconteceu; quem desenha e quem luta decidem o resto. */
export function criaProposito(key, { itens = null, rand = Math.random } = {}) {
  const def = PROPOSITOS[key]; if (!def) return null;
  const p = { ...def, itens: itens || def.itens, numeros: def.numeros ? embaralha(def.numeros, rand) : null };
  const total = def.certa ? 1 : p.itens.length, usados = new Set(); let feitos = 0;
  return {
    key, def: p, total, usados,
    get feitos() { return feitos; },
    get pronto() { return feitos >= total; },
    livre(i) { return i >= 0 && i < p.itens.length && !usados.has(i) && feitos < total; },
    rotulo(i) { return p.rotulo(i, p); },
    objetivo(luta = true) { return p.objetivo(feitos, total, luta); },
    /** Item livre mais perto, dentro do alcance (Infinity = o mais perto de todos). */
    perto(x, z, raio = ALCANCE) {
      let melhor = -1, d = raio;
      p.itens.forEach((it, i) => { if (!this.livre(i)) return; const k = Math.hypot(it.x - x, it.z - z); if (k <= d) { d = k; melhor = i; } });
      return melhor;
    },
    usa(i) {
      if (!this.livre(i)) return null;
      usados.add(i);
      if (p.certa && p.numeros[i] !== p.certa) return { certo: false, fala: p.errada, fim: false };
      const fala = p.falas[p.tipo === 'corrente' ? i : feitos]; feitos++;
      return { certo: true, fala, liga: p.itens[i].liga || [], fim: feitos >= total };
    },
    /** O demônio `n` ainda tem vela acesa? */
    sustenta(n) { return p.tipo === 'vela' && p.itens.some((it, i) => !usados.has(i) && (it.liga || []).includes(n)); }
  };
}
