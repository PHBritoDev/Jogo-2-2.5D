/**
 * Mod 507 — as provas da torre do VÉRAXION (Ato IV). Só regras, sem Three (tests/provas-torre-mod507.test.mjs);
 * o desenho está em provas-torre3d.js e as peças em TribunalKit.glb.
 *
 * O juiz pediu à Ganância que toda palavra dele valesse: em cada andar ele dá uma lei, e a lei vale de verdade.
 *  1 BALANCA    igualar o prato com exatamente três pesos.
 *  2 CAMINHO    decorar as lajes que acendem e pisar só nelas.
 *  3 LEIS       lutar enquanto ele proíbe coisas (correr, pular, parar, atacar). A lei vale para os demônios também.
 *  4 DEPOIMENTO responder a verdade: mentira queima.
 *  5            o arquivo, descanso.
 *  6 MARTELO    fazer o martelo dele acertar as quatro trancas.
 *  7            o líder, luta.
 * Coordenadas do salão (centro na origem, entrada em +z). Pesquisa: docs/galaxia1/evolucao/pesquisa-ato4.md.
 */
const fz = Object.freeze, prende = (v, a, b) => Math.max(a, Math.min(b, v));
export const PROVAS = fz({
  balanca: fz({ piso: 1, nome: 'A balança', objetivo: 'Ponha três pesos na balança até os pratos ficarem iguais', perfeito: 'ACERTOU DE PRIMEIRA' }),
  caminho: fz({ piso: 2, nome: 'O chão que condena', objetivo: 'Decore as lajes que acendem e pise só nelas', perfeito: 'NENHUM PASSO ERRADO' }),
  leis: fz({ piso: 3, nome: 'As leis do juiz', objetivo: 'Vença os três demônios e obedeça à lei que aparecer', perfeito: 'NENHUMA LEI QUEBRADA' }),
  depoimento: fz({ piso: 4, nome: 'O depoimento', objetivo: 'Suba no banco dos réus e responda a verdade', perfeito: 'SÓ A VERDADE' }),
  martelo: fz({ piso: 6, nome: 'O martelo', objetivo: 'Faça o martelo acertar as quatro trancas', perfeito: 'O MARTELO NÃO TE PEGOU' })
});
export const provaDoPiso = n => Object.keys(PROVAS).find(k => PROVAS[k].piso === n) || '';

/* ---------- 1 · a balança ---------- */
export const PESOS = fz([2, 4, 5, 7, 9]), CULPA = 16, TANTOS = 3;
export const BALANCA = fz({ x: 0, z: -3.2 }), ALCANCE_BALANCA = 4.5, ALCANCE_PESO = 2.1;
export const LUGAR_PESO = fz([[-7.8, 1.6], [-5.4, 5.2], [0, 3.2], [5.4, 5.2], [7.8, 1.6]].map(fz));
export function criaBalanca() {
  const L = { postos: [], mao: -1, erros: 0, fim: false,
    get soma() { return L.postos.reduce((s, i) => s + PESOS[i], 0); },
    /** De -1 (o prato da culpa em baixo) a 1. */
    get inclina() { return prende((L.soma - CULPA) / 10, -1, 1); },
    perto(x, z) { if (L.mao >= 0) return -1; let k = -1, m = ALCANCE_PESO; LUGAR_PESO.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - z); if (d < m && !L.postos.includes(i)) { m = d; k = i; } }); return k; },
    naBalanca: (x, z) => Math.hypot(x - BALANCA.x, z - BALANCA.z) < ALCANCE_BALANCA,
    pega(i) { if (L.fim || L.mao >= 0 || L.postos.includes(i)) return false; L.mao = i; return true; },
    larga() { const i = L.mao; L.mao = -1; return i; },
    /** Põe o que está na mão. Devolve '', 'pos', 'certo' ou 'errado' (os três pesos voltam para o chão). */
    poe() {
      if (L.fim || L.mao < 0) return ''; L.postos.push(L.mao); L.mao = -1; if (L.postos.length < TANTOS) return 'pos';
      if (L.soma === CULPA) { L.fim = true; return 'certo'; } L.ultima = L.soma; L.erros++; return 'errado';
    },
    limpa() { L.postos = []; } };
  return L;
}

/* ---------- 2 · o chão que condena ---------- */
export const GRADE = fz({ col: 5, lin: 5, lado: 2.1, x0: -5.25, z0: 4.2 }), TOLERA = .3;
export const centroDaLaje = (c, l) => [GRADE.x0 + (c + .5) * GRADE.lado, GRADE.z0 - (l + .5) * GRADE.lado];
/** Caminho da entrada até o fundo: anda para os lados, nunca volta e nunca encosta nele mesmo. */
export function sorteiaCaminho(rand = Math.random) {
  let c = 1 + Math.floor(rand() * 3); const p = [[c, 0]];
  for (let l = 1; l < GRADE.lin; l++) {
    p.push([c, l]); if (l === GRADE.lin - 1) break; if (l % 2 === 0 && rand() < .35) continue;
    let lado = rand() < .5 ? -1 : 1; if (c + lado < 0 || c + lado >= GRADE.col) lado = -lado;
    const n = rand() < .45 && c + 2 * lado >= 0 && c + 2 * lado < GRADE.col ? 2 : 1; if (l % 2 === 1) for (let i = 0; i < n; i++) { c += lado; p.push([c, l]); }
  }
  return p;
}
export function criaCaminho(rand = Math.random) {
  const L = { p: sorteiaCaminho(rand), i: -1, erros: 0, fim: false, mostra: 0, visto: false,
    get tempo() { return L.p.length * L.passo + 1.1; }, get passo() { return .36 + Math.min(.3, L.erros * .08); },
    /** Quantas lajes já acenderam na demonstração. */
    get acesas() { return L.mostra > 0 ? Math.min(L.p.length, Math.floor((L.tempo - L.mostra) / L.passo) + 1) : 0; },
    ensina() { L.i = -1; L.mostra = L.tempo; L.visto = true; },
    /** 'chegou', 'pisou', 'errou' ou ''. Enquanto a demonstração dura, a grade não deixa entrar. */
    tick(dt, x, z) {
      if (L.fim) return ''; if (L.mostra > 0) { L.mostra = Math.max(0, L.mostra - dt); return ''; } if (!L.visto) return '';
      const g = GRADE, fundo = g.z0 - g.lin * g.lado; if (z > g.z0 - TOLERA) return '';
      if (z < fundo + TOLERA) { if (L.i === L.p.length - 1) { L.fim = true; return 'chegou'; } L.erros++; return 'errou'; }
      const u = (x - g.x0) / g.lado, v = (g.z0 - z) / g.lado, c = Math.floor(u), l = Math.floor(v), t = TOLERA / g.lado;
      const e = L.p[L.i + 1]; if (e && e[0] === c && e[1] === l) { L.i++; return 'pisou'; }
      // dentro (ou na beira) de uma laje já liberada: tudo certo
      for (let k = Math.max(0, L.i); k <= Math.min(L.i + 1, L.p.length - 1); k++) { const [a, b] = L.p[k]; if (u > a - t && u < a + 1 + t && v > b - t && v < b + 1 + t) return ''; }
      for (let k = 0; k < L.i; k++) { const [a, b] = L.p[k]; if (u > a - t && u < a + 1 + t && v > b - t && v < b + 1 + t) return ''; }
      L.erros++; return 'errou';
    } };
  return L;
}

/* ---------- 3 · as leis ---------- */
export const LEIS = fz([
  fz({ id: 'correr', nome: 'PROIBIDO CORRER', dica: 'Ande. Correr e DASH quebram a lei.', dura: 7 }),
  fz({ id: 'pular', nome: 'PROIBIDO PULAR', dica: 'Fique com os pés no chão.', dura: 7.5 }),
  fz({ id: 'parar', nome: 'PROIBIDO PARAR', dica: 'Não fique parado.', dura: 7 }),
  fz({ id: 'atacar', nome: 'PROIBIDO ATACAR', dica: 'Não ataque. O demônio que atacar também paga.', dura: 5.5 })
]);
export const LEI = fz({ primeira: 4, folga: 4.5, aviso: 2.4, espera: 1.7, parado: 1.15, dano: .07, danoDemonio: .16 });
export function criaLeis(rand = Math.random) {
  let fila = [], quieto = 0;
  const proxima = u => { if (!fila.length) { fila = LEIS.map((_, i) => i).sort(() => rand() - .5); if (fila[0] === u) fila.push(fila.shift()); } return fila.shift(); };
  const L = { lei: null, vem: null, t: LEI.primeira, castigo: 0, erros: 0, fase: 'folga', ultima: -1, demonio: new Map(),
    /** e: { corre, anda, noAr, ataca, demonios: [{ id, ataca }] }. Devolve { ev, demonios: [ids castigados] }. */
    tick(dt, e) {
      const r = { ev: '', demonios: [] }; L.t -= dt; L.castigo = Math.max(0, L.castigo - dt); quieto = e.anda ? 0 : quieto + dt;
      if (L.fase === 'folga' && L.t <= LEI.aviso && !L.vem) { L.ultima = proxima(L.ultima); L.vem = LEIS[L.ultima]; r.ev = 'aviso'; }
      if (L.t <= 0) {
        if (L.fase === 'folga') { L.lei = L.vem; L.vem = null; L.t = L.lei.dura; L.fase = 'lei'; L.castigo = .45; quieto = 0; L.demonio.clear(); r.ev = 'vale'; }
        else { L.lei = null; L.t = LEI.folga; L.fase = 'folga'; r.ev = 'acabou'; } return r;
      }
      if (!L.lei) return r; const id = L.lei.id;
      if (id === 'atacar') for (const d of e.demonios || []) { const q = (L.demonio.get(d.id) || 0) - dt; if (d.ataca && q <= 0) { r.demonios.push(d.id); L.demonio.set(d.id, 2); } else L.demonio.set(d.id, q); }
      const quebrou = id === 'correr' ? e.corre : id === 'pular' ? e.noAr : id === 'parar' ? quieto > LEI.parado : e.ataca;
      if (quebrou && L.castigo <= 0) { L.castigo = LEI.espera; quieto = 0; L.erros++; r.ev = 'quebrou'; }
      return r;
    } };
  return L;
}

/* ---------- 4 · o depoimento ---------- */
export const BANCO = fz({ x: 0, z: -1.2 });
/** certa = 0 (primeiro botão) ou 1. `erro` diz por que é mentira. */
export const PERGUNTAS = fz([
  fz({ p: 'Os sete Pecados fugiram da prisão. Quem estava de guarda?', r: ['EU ESTAVA', 'NÃO FUI EU'], certa: 0, erro: 'Mentira. Você guardava a prisão e caiu junto com eles.' }),
  fz({ p: 'VHAZRAEL matou você em Eldória. Quem te trouxe de volta?', r: ['O ANJO', 'DEUS'], certa: 1, erro: 'Mentira. O anjo só foi te buscar. Quem te trouxe foi Deus.' }),
  fz({ p: 'Três Bispos morreram pela sua espada. Por quê?', r: ['PARA QUEBRAR OS SELOS', 'PELO OURO DELES'], certa: 0, erro: 'Mentira. Você quer os quatro selos, para poder matar a Ganância.' }),
  fz({ p: 'E o seu anjo? Ele já contou tudo para você?', r: ['CONTOU TUDO', 'EU NÃO SEI'], certa: 1, erro: 'Mentira. Você já desconfia dele.' })
]);
export function criaDepoimento() {
  const L = { i: 0, erros: 0, fim: false, responde(k) { if (L.fim) return ''; if (k !== PERGUNTAS[L.i].certa) { L.erros++; return 'mentira'; } L.i++; if (L.i >= PERGUNTAS.length) { L.fim = true; return 'fim'; } return 'verdade'; } };
  return L;
}

/* ---------- 6 · o martelo ---------- */
export const TRANCAS = fz([[-7.4, -4.6], [7.4, -4.6], [-6.4, 5.4], [6.4, 5.4]].map(fz));
export const GOLPE = fz({ raio: 2.5, segue: 1.7, trava: .62, sobe: 1.15, dano: .15, onda: 8.5, danoOnda: .07, vence: 9 });
export function criaMartelo() {
  const L = { x: 0, z: 0, fase: 'segue', t: GOLPE.segue + 1.2, quebradas: [], batidas: 0, pegou: 0, fim: false, onda: null,
    /** Quanto mais trancas caem, mais rápido ele bate. */
    get ritmo() { return 1 - L.quebradas.length * .11; },
    /** e: { x, z, chao }. Devolve { ev, tranca, dano } com ev = '', 'trava', 'bateu', 'fim'. */
    tick(dt, e) {
      const r = { ev: '', tranca: -1, dano: '' }; if (L.fim) return r; L.t -= dt;
      if (L.onda) { const a = L.onda.r; L.onda.r += GOLPE.vence * dt; const d = Math.hypot(e.x - L.onda.x, e.z - L.onda.z); if (!L.onda.foi && d >= a - .25 && d < L.onda.r + .1) { L.onda.foi = true; if (e.chao) { L.pegou++; r.dano = 'onda'; } } if (L.onda.r > GOLPE.onda) L.onda = null; }
      if (L.fase === 'segue') { const k = 1 - Math.exp(-5.5 * dt); L.x += (e.x - L.x) * k; L.z += (e.z - L.z) * k; if (L.t <= 0) { L.fase = 'trava'; L.t = GOLPE.trava; r.ev = 'trava'; } }
      else if (L.fase === 'trava') { if (L.t <= 0) {
        L.fase = 'sobe'; L.t = GOLPE.sobe * L.ritmo; L.batidas++; r.ev = 'bateu'; if (Math.hypot(e.x - L.x, e.z - L.z) < GOLPE.raio) { L.pegou++; r.dano = 'golpe'; }
        TRANCAS.forEach(([a, b], i) => { if (r.tranca < 0 && !L.quebradas.includes(i) && Math.hypot(a - L.x, b - L.z) < GOLPE.raio + .75) r.tranca = i; });
        if (r.tranca >= 0) { L.quebradas.push(r.tranca); if (L.quebradas.length === TRANCAS.length) { L.fim = true; L.onda = null; r.ev = 'fim'; return r; } }
        if (L.quebradas.length >= 2) L.onda = { x: L.x, z: L.z, r: GOLPE.raio * .7, foi: r.dano === 'golpe' }; } }
      else if (L.t <= 0) { L.fase = 'segue'; L.t = GOLPE.segue * L.ritmo; }
      return r;
    } };
  return L;
}
/** Prêmio de cada prova: paga o mesmo que as lutas que ela substituiu. Sem errar, 50% a mais. */
export const PREMIO = Object.freeze({ cenas: 2, xp: 110 });
export const semErro = (id, L) => id === 'martelo' ? L.pegou === 0 : L.erros === 0;
/** Pilar, balança, banco e pesos: o herói não atravessa. */
export function solidoDaProva(id, L, x, z) {
  if (id === 'balanca') return Math.hypot(x - BALANCA.x, z - BALANCA.z) < 1.25 || LUGAR_PESO.some(([a, b], i) => L.mao !== i && !L.postos.includes(i) && Math.hypot(a - x, b - z) < .5);
  if (id === 'martelo') return TRANCAS.some(([a, b], i) => Math.hypot(a - x, b - z) < (L.quebradas.includes(i) ? 0 : 1));
  if (id === 'caminho') return L.mostra > 0 && z < GRADE.z0 + .3;
  return false;
}
