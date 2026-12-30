/**
 * Mod 506 (E7) — atividades da história que não se vencem batendo. Só regras, sem Three (tests/atividades-mod506.test.mjs);
 * o desenho está em atividades3d.js e as peças em AtividadesKit.glb.
 *
 * Pedido do criador: "parar com esse negócio repetitivo (...) a única coisa que tem que fazer no jogo é matar inimigo".
 *  - Ato I · SEM SER VISTO: três vigias procuram o herói entre a prisão e o portal da caverna.
 *  - Ato II · AS COMPORTAS: três quedas de lava no caminho e só duas comportas fecham ao mesmo tempo.
 *  - Ato III · A CHAVE DA GRUTA: achar, entre quatro congelados, quem combina com as três pistas do Bjørn.
 * Todas ficam no caminho da história. Pesquisa e fontes: docs/galaxia1/evolucao/pesquisa-atividades.md.
 */
import { CAMINHO_PORTAL } from './celeiro-caverna.js';
const fz = Object.freeze, prende = (v, a, b) => Math.max(a, Math.min(b, v)), volta = a => Math.atan2(Math.sin(a), Math.cos(a));

export const ATIVIDADES = fz({
  vigias: fz({ ato: 1, nome: 'Sem ser visto', perfeito: 'NENHUM VIGIA TE VIU' }),
  comportas: fz({ ato: 2, nome: 'As comportas', perfeito: 'DE PRIMEIRA, SÓ TRÊS GIROS' }),
  chave: fz({ ato: 3, nome: 'A chave da gruta', perfeito: 'ACERTOU DE PRIMEIRA' })
});

/* ---------- I · os vigias: a vista é um leque no chão, correr faz barulho e bater chama todos ---------- */
export const VIGIA = fz({ alcance: 11, abre: .62, enche: 1.5, colado: 3.2, esvazia: .45, passo: 1.7, gira: 2.6, ouve: 9, ouveGolpe: 16, procura: 2.4 });
/** Rondas em coordenadas da caverna. pausa = segundos parado em cada ponta, olhando para onde `olha` manda. */
export const RONDAS = fz([
  { pts: [[24, -46.5], [35, -44]], pausa: 2.6 },
  { pts: [[20, -54], [20, -65]], pausa: 2.4 },
  { pts: [[4, -72], [-6, -79.5]], pausa: 2.6 }
].map(fz));
/** Pontos de volta: quem é visto recomeça do último por onde passou. */
export const ABRIGOS_VIGIA = fz([[48.5, -37.5], [22, -52.5], [14, -68]].map(fz));
export const FIM_VIGIAS = -86; // passou desta linha rumo ao portal: livre

/** Um ponto está à vista do vigia? 0 = não; de 0 a 1 = quão forte. livre(ax, az, bx, bz) diz se não há parede no meio. */
export function vista(v, x, z, livre = () => true) {
  const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d > VIGIA.alcance) return 0;
  const a = Math.abs(volta(Math.atan2(dx, dz) - v.yaw)); if (a > VIGIA.abre) return 0;
  if (!livre(v.x, v.z, x, z)) return 0;
  return d < VIGIA.colado ? 1 : (1 - .62 * (d - VIGIA.colado) / (VIGIA.alcance - VIGIA.colado)) * (1 - .45 * a / VIGIA.abre); // na beira do leque a barra sobe devagar
}
export function criaVigias({ rondas = RONDAS, livre = () => true } = {}) {
  const V = rondas.map((r, i) => ({ i, x: r.pts[0][0], z: r.pts[0][1], yaw: Math.atan2(r.pts[1][0] - r.pts[0][0], r.pts[1][1] - r.pts[0][1]), alvo: 1, t: 0, anda: true, procura: 0, onde: 0, ve: 0 }));
  const L = { V, alerta: 0, vezes: 0, abrigo: 0, fim: false, quem: -1, porque: '',
    recomeca() { L.alerta = 0; L.quem = -1; V.forEach((v, i) => { v.x = rondas[i].pts[0][0]; v.z = rondas[i].pts[0][1]; v.alvo = 1; v.t = 0; v.anda = true; v.procura = 0; v.ve = 0; v.yaw = Math.atan2(rondas[i].pts[1][0] - v.x, rondas[i].pts[1][1] - v.z); }); },
    /** e: { x, z, corre, bate }. Devolve 'notou', 'ouviu', 'visto', 'passou' ou ''. */
    tick(dt, e) {
      if (L.fim) return ''; let ev = '', pior = 0;
      ABRIGOS_VIGIA.forEach(([x, z], i) => { if (i > L.abrigo && Math.hypot(x - e.x, z - e.z) < 5.5) L.abrigo = i; });
      if (e.z < FIM_VIGIAS) { L.fim = true; return 'passou'; }
      V.forEach((v, i) => {
        const r = rondas[i], d = Math.hypot(e.x - v.x, e.z - v.z), som = e.bate ? VIGIA.ouveGolpe : e.corre ? VIGIA.ouve : 0;
        if (d < som && livre(v.x, v.z, e.x, e.z)) { if (v.procura <= 0) { ev = ev || 'ouviu'; L.porque = e.bate ? 'O golpe fez barulho.' : 'Correr faz barulho.'; } v.procura = VIGIA.procura; v.onde = Math.atan2(e.x - v.x, e.z - v.z); }
        let quer = v.yaw;
        if (v.procura > 0) { v.procura -= dt; quer = v.onde; v.anda = false; }
        else {
          const [ax, az] = r.pts[v.alvo], D = Math.hypot(ax - v.x, az - v.z);
          if (D > .12) { quer = Math.atan2(ax - v.x, az - v.z); v.anda = Math.abs(volta(quer - v.yaw)) < .5; if (v.anda) { const q = Math.min(D, VIGIA.passo * dt); v.x += (ax - v.x) / D * q; v.z += (az - v.z) / D * q; } }
          else { v.anda = false; v.t += dt; if (v.t > r.pausa) { v.t = 0; v.alvo = 1 - v.alvo; } }
        }
        v.yaw += prende(volta(quer - v.yaw), -VIGIA.gira * dt, VIGIA.gira * dt);
        v.ve = vista(v, e.x, e.z, livre); if (v.ve > pior) { pior = v.ve; L.quem = i; }
      });
      const antes = L.alerta, calma = 1 + Math.min(1, L.vezes * .25); // cada vez que é visto, o jogo dá um pouco mais de tempo
      L.alerta = prende(L.alerta + (pior > 0 ? pior / VIGIA.enche / calma : -VIGIA.esvazia) * dt, 0, 1);
      if (L.alerta >= 1) { L.vezes++; return 'visto'; }
      return !antes && L.alerta > 0 ? 'notou' : ev;
    } };
  return L;
}
/** Para onde a seta aponta: o próximo ponto do caminho, para o jogador escolher a hora de passar. */
export const saidaVigias = () => CAMINHO_PORTAL[6];

/* ---------- II · as comportas: a pressão só deixa duas fechadas; fechar a terceira abre a mais antiga ---------- */
/** Coordenadas do vulcão. `a` e `b` = as duas pontas da queda, de lado a lado do caminho. */
const queda = (x, z, ux, uz, larga) => { const l = Math.hypot(ux, uz); return fz({ x, z, nx: ux / l, nz: uz / l, meia: larga, yaw: Math.atan2(ux, uz) }); };
export const QUEDAS = fz([queda(-8, 125.3, 15, -25, 5.6), queda(4.6, 103.8, 9, -16, 6), queda(4.5, 88.5, -9, -15, 5.6)]);
/** Onde fica o volante de cada comporta. O da segunda só se alcança passando pela primeira. */
export const VOLANTES = fz([{ x: -17.4, z: 135.4, yaw: 1.45 }, { x: -2.2, z: 108.6, yaw: .75 }, { x: -2.6, z: 153.5, yaw: -1.45 }].map(fz));
export const FECHA_MAX = 2, ALCANCE_VOLANTE = 2.7;
export function criaComportas() {
  const L = { fechadas: [], giros: 0, fim: false,
    fechada: i => L.fim || L.fechadas.includes(i),
    /** Gira o volante i. Devolve { fechou, abriu } com os números das comportas (ou -1). */
    gira(i) {
      if (L.fim) return { fechou: -1, abriu: -1 }; L.giros++;
      if (L.fechadas.includes(i)) { L.fechadas = L.fechadas.filter(k => k !== i); return { fechou: -1, abriu: i }; }
      L.fechadas.push(i); return { fechou: i, abriu: L.fechadas.length > FECHA_MAX ? L.fechadas.shift() : -1 };
    },
    /** A lava não deixa pisar aqui? */
    barra(x, z, folga = .75) { return QUEDAS.some((q, i) => !L.fechada(i) && Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz) < folga && Math.abs((x - q.x) * -q.nz + (z - q.z) * q.nx) < q.meia + 1.2); },
    perto(x, z) { let k = -1, m = ALCANCE_VOLANTE; VOLANTES.forEach((v, i) => { const d = Math.hypot(v.x - x, v.z - z); if (d < m) { m = d; k = i; } }); return k; },
    /** Em que trecho o herói está: 0 antes da primeira, 1 e 2 no meio, 3 depois da última. */
    trecho(x, z) { let n = 0; QUEDAS.forEach((q, i) => { if (n === i && (x - q.x) * q.nx + (z - q.z) * q.nz > 0) n = i + 1; }); return n; }
  };
  return L;
}

/* ---------- III · a chave da gruta: três pistas, quatro congelados, um só combina com as três ---------- */
export const PISTAS = fz(['Usava bengala', 'Era canhoto', 'Levou bagagem']);
/** O que cada um mostra: bengala, mão que segura (canhoto) e trouxa nas costas. Os três errados falham em uma pista só. */
export const CONGELADOS = fz([
  { id: 'destro', sexo: 'man', cabelo: 'grisalho', barba: 'full', bengala: true, canhoto: false, bagagem: true, falta: 'Tem bengala e bagagem, mas segura com a mão direita.' },
  { id: 'leve', sexo: 'man', cabelo: 'castanho', barba: '', bengala: true, canhoto: true, bagagem: false, falta: 'Bengala na mão esquerda, certo. Mas ele não levou nada.' },
  { id: 'ajudante', sexo: 'man', cabelo: 'preto', barba: 'full', bengala: true, canhoto: true, bagagem: true, falta: '' },
  { id: 'lampiao', sexo: 'man', cabelo: 'loiro', barba: '', bengala: false, canhoto: true, bagagem: true, falta: 'Canhoto e com bagagem. Mas isso é um lampião, não uma bengala.' }
].map(fz));
export const combina = c => c.bengala && c.canhoto && c.bagagem;
/** Lugares na frente da gruta: u para o lado, v para fora da boca. */
export const LUGARES_CHAVE = fz([[-4.6, 9.4], [-1.7, 12.2], [2.1, 11.6], [4.9, 8.8]].map(fz));
export function criaChave(sorte = Math.random) {
  const ordem = CONGELADOS.map((_, i) => i); for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
  const L = { gente: ordem.map(i => CONGELADOS[i]), vistos: new Set(), erros: 0, achou: false,
    procura(i) { const c = L.gente[i]; if (!c || L.achou || L.vistos.has(i)) return null; L.vistos.add(i); if (combina(c)) { L.achou = true; return { certo: true, texto: 'Bengala, mão esquerda e bagagem. A chave está no bolso dele.' }; } L.erros++; return { certo: false, texto: c.falta }; } };
  return L;
}

/** Quanto do prêmio extra quem fez perfeito leva (em cima do valor normal da cena). */
export const EXTRA = .5;
export const perfeito = (id, L) => id === 'vigias' ? L.vezes === 0 : id === 'comportas' ? L.giros === 3 : L.erros === 0;
