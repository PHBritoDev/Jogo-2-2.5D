/**
 * Mod 505 (E6) — cada cavalo é ganho numa missão da história e deixa um bônus para sempre. Só regras, sem Three
 * (tests/missoes-cavalo-mod505.test.mjs); o desenho está em missoes-cavalo3d.js.
 *
 * Pedido do criador: missão para cada cavalo, com bônus, e "não pode ser missões que o player ignora". Por isso todas ficam no
 * caminho da história e o dono do cavalo sai do ponto da história: não há campo novo no save nem nada para forjar.
 * Pesquisa e fontes: docs/galaxia1/evolucao/pesquisa-cavalo-missoes.md, seção 10.
 */
const fz = Object.freeze, prende = (v, a, b) => Math.max(a, Math.min(b, v));

/** ganha: [etapa, sub] a partir de onde o cavalo já é do jogador; marca: a bandeira guardada no meio da etapa. */
export const MISSOES = fz([
  { id: 'baio', ato: 1, ganha: [1, 1], marca: '', nome: 'A menina ferida', bonus: 'Firme', efeito: 'O cavalo tem 20% mais vida.', como: 'Ato I: leve a Nyra até Eldória sem assustar o cavalo.' },
  { id: 'alazao', ato: 2, ganha: [9, 3], marca: 'cavalo-alazao', nome: 'O cavalo solto', bonus: 'Alforje', efeito: 'Inimigos vencidos rendem 5% mais moedas.', como: 'Ato II: acalme o cavalo que fugiu da segunda carroça.' },
  { id: 'tordilho', ato: 3, ganha: [15, 3], marca: 'cavalo-tordilho', nome: 'Pegadas na nevasca', bonus: 'Casco largo', efeito: 'Areia e água rasa atrasam o cavalo só pela metade.', como: 'Ato III: siga as pegadas no meio da nevasca.' },
  { id: 'palomino', ato: 4, ganha: [21, 2], marca: 'cavalo-palomino', nome: 'As páginas do escrivão', bonus: 'Fôlego', efeito: 'O galope fica 5% mais rápido.', como: 'Ato IV: pegue as páginas no galope antes que o vento leve.' },
  { id: 'preto', ato: 5, ganha: [25, 1], marca: 'cavalo-preto', nome: 'O último guarda', bonus: 'Peso de guerra', efeito: 'A Investida causa 8% mais dano.', como: 'Ato V: acalme o cavalo de guerra que guarda o túmulo do dono.' }
].map(m => fz({ ...m, ganha: fz(m.ganha) })));
export const missaoDo = id => MISSOES.find(m => m.id === id);
/** O cavalo já é do jogador? marcas = listas de acontecimentos que o jogo já guarda. */
export function ganhou(id, passo, sub = 0, marcas = []) {
  const m = missaoDo(id); if (!m) return false; const [p, s] = m.ganha;
  return passo > p || passo === p && (sub >= s || !!m.marca && marcas.includes(m.marca));
}
export const cavalosGanhos = (passo, sub, marcas) => MISSOES.filter(m => ganhou(m.id, passo, sub, marcas)).map(m => m.id);
/** Bônus somados. Valem com qualquer cavalo; o efeito visual é só de quem está em uso. */
export function bonusDosCavalos(ids) { const t = id => ids.includes(id); return { vida: (t('baio') ? .2 : 0) + (t('meianoite') ? .35 : 0), moedas: t('alazao') ? 1.05 : 1, terreno: t('tordilho') ? .5 : 0, galope: (t('palomino') ? 1.05 : 1) * (t('fantasma') ? 1.08 : 1), investida: (t('preto') ? 1.08 : 1) * (t('rubi') ? 1.2 : 1), espada: t('rubi') ? 1.2 : 1 }; }
/** Um freio do chão (0..1) com o Casco largo: perde só metade. */
export const freioDoChao = (k, terreno) => 1 - (1 - k) * (1 - terreno);

/* ---------- I · levar a Nyra: curva fechada, pulo e tranco assustam; reta e curva aberta acalmam ---------- */
export const CARGA = fz({ curva: 1.05, queda: .62, pulo: .3, volta: .16, aviso: .4, folga: 17, teto: 24, bandido: 11.2 });
export function criaCarga() {
  const L = { calma: 1, folga: CARGA.folga, caiu: '', persegue: false, vezes: 0,
    comeca() { L.calma = 1; L.folga = CARGA.folga; L.caiu = ''; },
    /** e: { vel, giro (rad/s), pulou, montado }. Devolve 'medo', 'caiu', 'pego' ou ''. */
    tick(dt, e) {
      if (L.caiu) return ''; const antes = L.calma, aperto = Math.max(0, Math.abs(e.giro) - CARGA.curva) * prende((e.vel - 6) / 6, 0, 1);
      if (e.pulou) L.calma -= CARGA.pulo; L.calma += aperto > 0 ? -aperto * CARGA.queda * dt : CARGA.volta * dt; L.calma = prende(L.calma, 0, 1);
      if (L.calma <= 0) { L.caiu = 'caiu'; L.vezes++; return 'caiu'; }
      if (L.persegue) { const v = CARGA.bandido - Math.min(1.8, L.vezes * .6); L.folga = Math.min(CARGA.teto, L.folga + (Math.min(e.vel, 13.6) - v) * dt * .8); if (L.folga <= 0) { L.caiu = 'pego'; L.vezes++; return 'pego'; } }
      return antes >= CARGA.aviso && L.calma < CARGA.aviso ? 'medo' : '';
    } };
  return L;
}

/* ---------- II · o cavalo solto: devagar, pelo ombro, e parado quando ele levanta a cabeça ---------- */
export const SOLTO = fz({ ve: 15, corre: 3.4, toque: 2.5, pasta: [2.6, 3.8], alerta: 1.9, avisa: .42, acalma: 3, pulso: 1.15 });
export function criaSolto(sorte = Math.random) {
  const L = { fase: 'pasta', t: 0, dura: 3, medo: 0, toques: 0, fugas: 0, pulso: 0, porque: '',
    /** e: { dist, vel do herói, atras: 0 (de lado ou de frente) a 1 (pelas costas) }. Devolve 'alerta', 'fugiu', 'perto' ou ''. */
    tick(dt, e) {
      if (L.fase === 'manso' || L.fase === 'foge') return ''; L.t += dt; let ev = ''; const facil = 1 / (1 + L.fugas * .35);
      if (L.fase === 'toque') { L.pulso += dt; if (e.dist > SOLTO.toque + 1.6) { L.fase = 'pasta'; L.t = 0; } return ''; }
      if (L.t >= L.dura) { L.t = 0; if (L.fase === 'pasta') { L.fase = 'alerta'; L.dura = SOLTO.avisa + SOLTO.alerta; ev = 'alerta'; } else { L.fase = 'pasta'; L.dura = SOLTO.pasta[0] + sorte() * (SOLTO.pasta[1] - SOLTO.pasta[0]); } }
      let m = -.16; if (e.dist < SOLTO.ve) {
        if (e.vel > SOLTO.corre) { m = .75; L.porque = 'Você correu. Chegue andando.'; }
        else if (L.fase === 'alerta' && L.t > SOLTO.avisa && e.vel > .5) { m = .62; L.porque = 'Você andou com ele olhando. Pare quando ele levantar a cabeça.'; }
        else if (e.atras > .72 && e.dist < 7 && e.vel > .5) { m = .5; L.porque = 'Você chegou por trás. Dê a volta e chegue pelo ombro.'; }
      }
      L.medo = prende(L.medo + m * (m > 0 ? facil : 1) * dt, 0, 1);
      if (L.medo >= 1) { L.fase = 'foge'; L.fugas++; return 'fugiu'; }
      if (e.dist < SOLTO.toque && L.fase === 'pasta' && L.medo < .75) { L.fase = 'toque'; L.pulso = 0; return 'perto'; }
      return ev;
    },
    /** De 0 a 1: a respiração dele. O toque vale na parte calma. */
    respira() { return .5 - .5 * Math.cos(L.pulso / SOLTO.pulso * Math.PI); },
    toca() { if (L.fase !== 'toque') return ''; const bom = L.respira() > .45; L.pulso = 0; if (bom) { L.toques++; if (L.toques >= SOLTO.acalma) { L.fase = 'manso'; return 'manso'; } return 'bom'; } L.medo = Math.min(.7, L.medo + .12); return 'cedo'; },
    /** Mod 552: caiu na doma. Ele já conhece o herói: falta um toque só. */
    caiu() { L.volta(); L.toques = SOLTO.acalma - 1; },
    volta() { L.fase = 'pasta'; L.t = 0; L.dura = 3; L.medo = 0; L.toques = 0; } };
  return L;
}

/* ---------- III · pegadas na nevasca: o frio sobe fora da trilha e a rajada apaga as marcas ---------- */
export const RASTRO = fz({ perto: 7.5, frio: .15, longe: .1, esquenta: .22, rajada: [7, 10], apaga: 2.8, fim: 7 });
export function criaRastro(pontos) {
  const L = { i: 0, frio: 0, t: 0, prox: 6, apaga: 0, achou: false, vezes: 0,
    /** Devolve 'rajada', 'perdeu', 'achou' ou ''. */
    tick(dt, x, z) {
      if (L.achou) return ''; let d = Infinity, k = L.i; for (let i = Math.max(0, L.i - 4); i < Math.min(pontos.length, L.i + 14); i++) { const q = Math.hypot(pontos[i].x - x, pontos[i].z - z); if (q < d) { d = q; k = i; } }
      L.dist = d; if (d < RASTRO.perto && k > L.i) L.i = k; let ev = ''; L.t += dt; L.apaga = Math.max(0, L.apaga - dt);
      if (L.t >= L.prox) { L.t = 0; L.prox = RASTRO.rajada[0] + (L.i * 7 % 10) / 10 * (RASTRO.rajada[1] - RASTRO.rajada[0]); L.apaga = RASTRO.apaga; ev = 'rajada'; }
      L.frio = prende(L.frio + (d < RASTRO.perto ? -RASTRO.esquenta : RASTRO.frio + Math.min(.12, (d - RASTRO.perto) * .01)) / (1 + L.vezes * .3) * dt, 0, 1);
      if (L.frio >= 1) { L.frio = 0; L.vezes++; return 'perdeu'; }
      const f = pontos[pontos.length - 1]; if (L.i >= pontos.length - 6 && Math.hypot(f.x - x, f.z - z) < RASTRO.fim) { L.achou = true; return 'achou'; } return ev;
    } };
  return L;
}

/* ---------- IV · as páginas no galope: cada uma devolve tempo; perdeu, volta à anterior ---------- */
export const CORREIO = fz({ paginas: 8, tempo: 8, soma: 2.9, teto: 9.5, largura: 3.1, passou: 7 });
export function criaCorreio(paginas) {
  const L = { n: 0, resta: CORREIO.tempo, corre: false, fim: false, vezes: 0, porque: '',
    /** x, z do herói; s = metros da estrada. Devolve 'pegou', 'perdeu', 'acabou' ou ''. */
    tick(dt, x, z, s) {
      if (L.fim || !L.corre) return ''; const p = paginas[L.n]; L.resta -= dt / (1 + L.vezes * .2);
      if (Math.hypot(p.x - x, p.z - z) < CORREIO.largura) { L.n++; L.resta = Math.min(CORREIO.teto, L.resta + CORREIO.soma); if (L.n >= paginas.length) { L.fim = true; return 'acabou'; } return 'pegou'; }
      if (L.resta <= 0 || s > p.s + CORREIO.passou) { L.porque = L.resta <= 0 ? 'O vento levou a página. Galope!' : 'Você passou direto. A página está na beira da estrada.'; L.corre = false; L.vezes++; return 'perdeu'; }
      return '';
    },
    volta() { L.resta = CORREIO.tempo; L.corre = true; } };
  return L;
}

/* ---------- V · o cavalo de guerra: raspa o chão, avisa a linha e carrega; saia da frente três vezes ---------- */
export const GUARDA = fz({ avisa: 1.05, trava: .22, vel: 19, corre: 19, cansa: 1.35, largura: 1.35, vezes: 3, dano: .12 });
export function criaGuarda() {
  const L = { fase: 'olha', t: 0, livres: 0, golpes: 0, yaw: 0, d: 0, bateu: false,
    /** e: { yaw até o herói, lado: distância do herói à linha, frente: metros à frente do focinho }. Devolve 'avisa', 'corre', 'bateu', 'livrou', 'manso' ou ''. */
    tick(dt, e) {
      if (L.fase === 'manso') return ''; L.t += dt; const avisa = GUARDA.avisa + Math.min(.5, L.golpes * .12);
      if (L.fase === 'olha') { L.yaw = e.yaw; if (L.t > .8) { L.fase = 'avisa'; L.t = 0; return 'avisa'; } return ''; }
      if (L.fase === 'avisa') { if (L.t < avisa - GUARDA.trava) L.yaw = e.yaw; if (L.t >= avisa) { L.fase = 'corre'; L.t = 0; L.d = 0; L.bateu = false; return 'corre'; } return ''; }
      if (L.fase === 'corre') { L.d += GUARDA.vel * dt; if (!L.bateu && Math.abs(e.lado) < GUARDA.largura && e.frente > -1.4 && e.frente < 1.6) { L.bateu = true; L.golpes++; return 'bateu'; }
        if (L.d >= GUARDA.corre) { L.fase = 'cansa'; L.t = 0; if (!L.bateu) { L.livres++; return 'livrou'; } } return ''; }
      if (L.t > GUARDA.cansa) { L.t = 0; if (L.livres >= GUARDA.vezes) { L.fase = 'manso'; return 'manso'; } L.fase = 'olha'; } return '';
    } };
  return L;
}
