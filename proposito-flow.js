/**
 * Mod 466 (N4) — lutas de missão com propósito. Três lutas longas da história eram "derrote N demônios" num salão vazio.
 * Aqui cada uma tem uma coisa a fazer no meio da luta, tirada da própria fala da cena:
 *  - galeria do vulcão (Ato II): três presos acorrentados no meio de cinco soldados (Mod 499).
 *  - praça da Invernália (Ato III): três moradores acorrentados. Quem é solto puxa a corrente e derruba o demônio mais perto.
 *  - Cofre dos Anos (Ato III, Mod 500): três cristais com os anos roubados. Quebrar um atordoa os guardas.
 *  A torre do Ato IV tem provas próprias desde o Mod 507 (provas-torre.js).
 * Só dados e regras, sem three.js (tests/proposito-mod466.test.mjs). A parte visual fica em proposito3d.js.
 */
export const ATORDOA = { vila: 2.8, anos: 2.6 };
export const ALCANCE = 2.6;

export const PROPOSITOS = Object.freeze({
  // Coordenadas do vulcão (volcanoLocal).
  galeria: {
    tipo: 'corrente', exige: true, premio: 120,
    itens: [{ x: -8.2, z: -43.4, r: 1.4 }, { x: 8.2, z: -43.4, r: -1.4 }, { x: -4.6, z: -54, r: .4 }],
    rotulo: () => 'QUEBRAR A CORRENTE',
    objetivo: (n, t, luta) => n < t ? `${luta ? 'Quebre as correntes dos presos' : 'Ainda tem gente presa aqui. Solte todo mundo'} (${n} de ${t})` : 'Todos soltos. Derrote os soldados que sobraram',
    falas: [['BERTOLDO', 'Quebrou! Obrigado, moço!'], ['IVONE', 'Cuidado! Atrás de você!'], ['ZECA', 'Eu achei que ninguém vinha.']],
    fim: 'Todos os presos estão soltos.'
  },
  // Coordenadas do mundo, preenchidas pela vila (SNOW_CITY.captives).
  vila: {
    tipo: 'corrente', exige: true, premio: 180,
    rotulo: i => ['SOLTAR A MOÇA', 'SOLTAR O FERREIRO', 'SOLTAR A MENINA'][i],
    objetivo: (n, t, luta) => n < t ? `${luta ? 'Solte os moradores acorrentados' : 'Ainda tem gente presa na praça. Solte todo mundo'} (${n} de ${t})` : 'Todo mundo solto. Derrube os que sobraram',
    falas: [['MOÇA', 'Puxa daí que eu puxo daqui!'], ['FERREIRO', 'Essa corrente fui eu que fiz. Eu sei onde ela quebra!'], ['MENINA', 'Eu mordi ele, moço!']],
    fim: 'Todo mundo solto.'
  },
  // Coordenadas do cofre (act3Local 'distorcida').
  anos: {
    tipo: 'ano', exige: true, premio: 180,
    itens: [{ x: -12, z: 3, r: .5 }, { x: 12, z: 3, r: -.5 }, { x: 0, z: -11, r: 0 }],
    rotulo: () => 'QUEBRAR O CRISTAL',
    objetivo: (n, t, luta) => n < t ? `Quebre os cristais com os anos roubados (${n} de ${t})` : luta ? 'Os anos voltaram para os donos. Derrote os guardas' : 'Os anos voltaram para os donos',
    falas: [['VOZ NO CRISTAL', 'Trinta anos! Eles são meus de novo!'], ['VOZ NO CRISTAL', 'A minha filha ainda está me esperando.'], ['VOZ NO CRISTAL', 'Obrigado. Agora acaba com ele.']],
    fim: 'Os três cristais quebraram.'
  }
});

/** Estado de um propósito. `usa(i)` devolve o que aconteceu; quem desenha e quem luta decidem o resto. */
export function criaProposito(key, { itens = null } = {}) {
  const def = PROPOSITOS[key]; if (!def) return null;
  const p = { ...def, itens: itens || def.itens };
  const total = p.itens.length, usados = new Set(); let feitos = 0;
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
      const fala = p.falas[p.tipo === 'corrente' ? i : feitos]; feitos++;
      return { certo: true, fala, fim: feitos >= total };
    }
  };
}
