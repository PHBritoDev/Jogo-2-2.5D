/**
 * Mod 508 — as cinco lutas do Coliseu (Ato V). Só regras, sem Three (tests/arena5-mod508.test.mjs); o desenho está em
 * arena5-3d.js e as peças em ArenaKit.glb.
 *
 * A Ganância muda a regra a cada luta. Cada uma faz uma pergunta diferente e lembra um ato que já passou:
 *  1 JAULAS  soltar três presos antes que as jaulas desçam, com demônios em volta (as gaiolas de Eldória).
 *  2 FOGO    as tampas do chão avisam e soltam fogo; o fogo pega os demônios também (o vulcão de Cinzária).
 *  3 FRIO    ficar perto de um braseiro aceso; um golpe acende de novo (a noite de Invernália).
 *  4 ESCUDO  um demônio de cada Bispo; o escudo dela protege três e um sangra de cada vez.
 *  5 ECO     a sombra do herói: todo poder usado volta no lugar em que ele estava.
 * Coordenadas da arena: centro na origem, raio 16, o herói entra em (-10, 0). Pesquisa: docs/galaxia1/evolucao/pesquisa-ato5.md.
 */
const fz = Object.freeze, dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const REGRAS = fz({
  jaulas: fz({ nome: 'As jaulas', objetivo: 'Quebre os três cadeados com a espada antes que as jaulas desçam', dica: 'Bata nos cadeados. As jaulas estão descendo.', perfeito: 'NINGUÉM DESCEU' }),
  fogo: fz({ nome: 'O chão de fogo', objetivo: 'Vença os demônios. A tampa brilha antes de soltar o fogo', dica: 'Saia da tampa que brilhar. O fogo pega os demônios também.', perfeito: 'O FOGO NÃO TE PEGOU' }),
  frio: fz({ nome: 'O frio', objetivo: 'Vença os demônios sem congelar. Bata no braseiro apagado para acender', dica: 'Fique perto do fogo. Bata no braseiro apagado para acender.', perfeito: 'O FRIO NÃO TE PEGOU' }),
  escudo: fz({ nome: 'O escudo de ouro', objetivo: 'Ataque o demônio marcado de vermelho. O escudo de ouro protege os outros', dica: 'Só o marcado de vermelho sangra. O escudo troca de dono.', perfeito: 'NENHUM TEMPO PERDIDO' }),
  eco: fz({ nome: 'A sua sombra', objetivo: 'Vença a sua sombra. Todo poder que você usar volta em você', dica: 'Usou um poder? Saia do lugar. Ela devolve.', perfeito: 'ELA NÃO TE ACERTOU COM O SEU PODER' })
});

/* ---------- 1 · as jaulas ---------- */
export const JAULAS = fz([[-3, -10.4], [10.2, 0], [-3, 10.4]].map(fz)), JAULA = fz({ desce: 48, fundo: 1.95, golpes: 3, alcance: 2.7, raio: 1.15, dano: .1 });
export function criaJaulas() {
  const L = { caiu: 0, js: JAULAS.map(([x, z]) => ({ x, z, t: 0, golpes: 0, solta: false })),
    get soltas() { return L.js.filter(j => j.solta).length; }, get fim() { return L.js.every(j => j.solta); },
    fundo: j => Math.min(1, j.t / JAULA.desce) * JAULA.fundo,
    perto(x, z) { return L.js.filter(j => !j.solta && dist(x, z, j.x, j.z) < JAULA.alcance).sort((a, b) => dist(x, z, a.x, a.z) - dist(x, z, b.x, b.z))[0] || null; },
    /** Um golpe de espada dado em (x, z): '', 'bateu' ou 'soltou'. */
    golpe(x, z) { const j = L.perto(x, z); if (!j) return { ev: '' }; j.golpes++; if (j.golpes < JAULA.golpes) return { ev: 'bateu', j }; j.solta = true; return { ev: 'soltou', j }; },
    /** A que chega ao fundo volta ao alto e castiga quem demorou; ninguém morre e a luta não recomeça. */
    tick(dt) { let ev = null; for (const j of L.js) if (!j.solta) { j.t += dt; if (j.t >= JAULA.desce) { j.t = 0; j.golpes = 0; L.caiu++; ev = j; } } return ev; } };
  return L;
}

/* ---------- 2 · o chão de fogo ---------- */
export const TAMPAS = fz([[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * Math.PI * 2 + .52) * 8.6, Math.sin(i / 6 * Math.PI * 2 + .52) * 8.6].map(v => Math.round(v * 100) / 100))].map(fz));
export const FOGO = fz({ raio: 2.15, primeira: 3.2, folga: 2.2, avisa: 1.7, queima: 1.5, quantas: 3, dano: .08, danoDemonio: .12 });
export function criaFogo(rand = Math.random) {
  const L = { fase: 'folga', t: FOGO.primeira, vez: 0, acesas: [], queimou: 0, pegos: new Set(),
    /** h = { x, z, alto }, demonios = [{ id, x, z }]. Uma tampa é sempre a mais perto do herói: parado ninguém fica. */
    tick(dt, h, demonios = []) {
      const r = { ev: '', heroi: false, demonios: [] }; L.t -= dt;
      if (L.t <= 0) {
        if (L.fase === 'folga') { const o = TAMPAS.map((_, i) => i).sort((a, b) => dist(h.x, h.z, ...TAMPAS[a]) - dist(h.x, h.z, ...TAMPAS[b])), resto = o.slice(1).sort(() => rand() - .5); L.acesas = [o[0], ...resto.slice(0, FOGO.quantas - 1)]; L.fase = 'avisa'; L.t = FOGO.avisa; r.ev = 'avisa'; }
        else if (L.fase === 'avisa') { L.fase = 'queima'; L.t = FOGO.queima; L.pegos.clear(); r.ev = 'queima'; }
        else { L.fase = 'folga'; L.t = FOGO.folga; L.acesas = []; L.vez++; r.ev = 'apaga'; }
      }
      if (L.fase === 'queima') { const em = (x, z) => L.acesas.some(i => dist(x, z, ...TAMPAS[i]) < FOGO.raio);
        if (!h.alto && !L.pegos.has('heroi') && em(h.x, h.z)) { L.pegos.add('heroi'); L.queimou++; r.heroi = true; }
        for (const d of demonios) if (!L.pegos.has(d.id) && em(d.x, d.z)) { L.pegos.add(d.id); r.demonios.push(d.id); } }
      return r;
    } };
  return L;
}

/* ---------- 3 · o frio ---------- */
export const BRASEIROS5 = fz([[4.6, -8.2], [4.6, 8.2], [-9.2, 0]].map(fz)), FRIO = fz({ enche: 15, esquenta: .42, raio: 4.4, dura: [13, 19, 25], volta: 17, alcance: 2.7, solido: .75, cada: 1.6, dano: .05 });
export function criaFrio() {
  const L = { frio: 0, congelou: 0, dor: 0, fogos: BRASEIROS5.map(([x, z], i) => ({ x, z, t: FRIO.dura[i] })),
    aceso: f => f.t > 0, perto: (x, z) => L.fogos.some(f => f.t > 0 && dist(x, z, f.x, f.z) < FRIO.raio),
    golpe(x, z) { const f = L.fogos.find(f => f.t <= 0 && dist(x, z, f.x, f.z) < FRIO.alcance); if (f) f.t = FRIO.volta; return f || null; },
    /** Devolve { ev: 'apagou'|'', dano }. */
    tick(dt, x, z) { let ev = ''; for (const f of L.fogos) if (f.t > 0) { f.t = Math.max(0, f.t - dt); if (f.t === 0) ev = 'apagou'; }
      L.frio = Math.max(0, Math.min(1, L.frio + (L.perto(x, z) ? -FRIO.esquenta : 1 / FRIO.enche) * dt)); let dano = false;
      if (L.frio >= 1) { L.dor -= dt; if (L.dor <= 0) { L.dor = FRIO.cada; L.congelou++; dano = true; } } else L.dor = 0; return { ev, dano }; } };
  return L;
}

/* ---------- 4 · o escudo de ouro ---------- */
export const ESCUDO = fz({ troca: 12, bom: 6 });
export function criaEscudo() {
  const L = { marcado: null, t: 0, trocas: 0,
    /** vivos = [ids]. Devolve 'trocou' quando o escudo muda de dono. Com um só de pé, ninguém tem escudo. */
    tick(dt, vivos) {
      if (!vivos.length) { L.marcado = null; return ''; } L.t -= dt; const caiu = !vivos.includes(L.marcado); if (!caiu && (L.t > 0 || vivos.length === 1)) return '';
      const i = vivos.indexOf(L.marcado), novo = caiu ? vivos[0] : vivos[(i + 1) % vivos.length]; if (!caiu) L.trocas++; L.marcado = novo; L.t = ESCUDO.troca; return 'trocou';
    },
    protegido: id => !!L.marcado && id !== L.marcado };
  return L;
}

/* ---------- 5 · o eco ---------- */
/** vida: a sombra aguenta duas vezes a vida do herói; com uma só, a última luta acabava em 12 s. */
export const ECO = fz({ vida: 2, espera: 1.25, raio: 2.6, dano: .08 });
export function criaEco() {
  const L = { ecos: [], pegou: 0, devolvidos: 0, lanca(x, z) { L.ecos.push({ x, z, t: ECO.espera }); },
    tick(dt, x, z) { const r = []; for (let i = L.ecos.length - 1; i >= 0; i--) { const e = L.ecos[i]; e.t -= dt; if (e.t <= 0) { L.ecos.splice(i, 1); L.devolvidos++; const pegou = dist(x, z, e.x, e.z) < ECO.raio; if (pegou) L.pegou++; r.push({ x: e.x, z: e.z, pegou }); } } return r; } };
  return L;
}

export const CRIA = fz({ jaulas: criaJaulas, fogo: criaFogo, frio: criaFrio, escudo: criaEscudo, eco: criaEco });
export const semErro5 = (id, L) => id === 'jaulas' ? L.caiu === 0 : id === 'fogo' ? L.queimou === 0 : id === 'frio' ? L.congelou === 0 : id === 'escudo' ? L.trocas <= ESCUDO.bom : L.pegou === 0;
/** Prêmio por regra vencida: xp e quantas "cenas" de moeda do ato (sem erro = metade a mais). */
export const PREMIO5 = fz({ cenas: 1, xp: 90 });
export function solido5(id, L, x, z) { return id === 'jaulas' ? L.js.some(j => !j.solta && dist(x, z, j.x, j.z) < JAULA.raio) : id === 'frio' ? L.fogos.some(f => dist(x, z, f.x, f.z) < FRIO.solido) : false; }
