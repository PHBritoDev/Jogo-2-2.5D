/**
 * Mod 469 (R3) — voo do herói com as asas devolvidas no fim do Ato IV. Só regras e movimento: sem Three, testável no Node.
 *
 * Pesquisa: Genshin (o planador sai de um segundo toque no pulo e a resistência é o freio), Wuthering Waves 2.0 (o voo chega na
 * metade da história, vira caminho para as regiões grandes, subir gasta mais e mergulhar gasta menos) e a crítica comum ao voo
 * livre ("o que impede o jogador de pular tudo o que você preparou?"). Daí as regras: asas fecham com inimigo por perto, em
 * lugar fechado e onde a história precisa dos pés no chão; portas e muralhas da história continuam fechadas também no alto.
 */
export const VOO = Object.freeze({
  item: 'asas', vel: 12.5, velCorrer: 16.5, velMergulho: 24, velParado: 0, acel: 2.4, freio: 1.5, giro: 3.6,
  plana: -.95, paira: -.35, cansado: -3.4, batida: 6.6, entreBatidas: .52, decola: 8.4, mergulho: -15, mergulhoMin: .55, saida: 5.2, teto: 32, tetoMacio: 7,
  gratis: 5, gastoPlanar: 1.3, gastoCorrer: 2.4, gastoBatida: 2.6, manaMin: 6,
  alto: 9.5, perigo: 42, pouso: .35
});

/** Motivo para não abrir as asas ('' = pode). As mensagens são o que aparece na tela. */
export function porQueNaoVoa(c) {
  if (!c.tem) return 'nada';
  if (c.fechado) return 'Aqui dentro não há espaço para abrir as asas.';
  if (c.perigo) return 'Com inimigo por perto as asas não abrem.';
  if (c.zona) return c.zona;
  if (c.ocupado) return 'nada';
  if ((c.mana ?? 100) < VOO.manaMin) return 'Sem mana para abrir as asas.';
  return '';
}

export function novoVoo() { return { on: false, t: 0, vy: 0, vel: 0, batidaEm: 0, mergulho: 0, mergulhoT: 0, cansado: false, gasto: 0, forcado: false, abre: 0, batidas: 0 }; }

/** Abre as asas. */
export function abreVoo(v, velAtual = 0) { Object.assign(v, novoVoo(), { on: true, vy: VOO.decola, vel: velAtual, batidaEm: .3, batidas: 1 }); return v; }

/**
 * Um quadro de voo. e: { dt, mana, anda (0..1 analógico), corre, sobe (botão de pulo segurado), bate (toque), mergulha, altura
 * (m acima do chão), forca (obriga a descer) }. Devolve { mana gasta, vy, vel (velocidade-alvo), bateu, eventos }.
 */
export function passoVoo(v, e) {
  const dt = e.dt; v.t += dt; let gasto = 0, bateu = false; v.batidaEm = Math.max(0, v.batidaEm - dt); v.forcado = !!e.forca;
  const mana = e.mana; v.cansado = mana <= .5;
  if (e.mergulha && !v.forcado && e.altura > 2.5) { v.mergulho = 1; v.mergulhoT = 0; }
  if (v.mergulho) { v.mergulhoT += dt; if (v.mergulhoT > VOO.mergulhoMin && !e.seguraMergulho || e.altura < 2.2) { /* sai do mergulho planando: a queda vira velocidade e um pouco de altura */ if (e.altura >= 2.2) v.vy = VOO.saida * .55; v.mergulho = 0; } }
  const podeBater = !v.cansado && !v.forcado && !v.mergulho && v.batidaEm <= 0 && e.altura < VOO.teto && mana >= VOO.gastoBatida;
  if (podeBater && (e.bate || e.sobe)) { bateu = true; v.batidas++; v.batidaEm = VOO.entreBatidas; gasto += VOO.gastoBatida; v.vy = Math.max(v.vy, 0) * .35 + VOO.batida; }
  const perto = Math.max(0, Math.min(1, (VOO.teto - e.altura) / VOO.tetoMacio)); if (v.vy > 0) v.vy *= 1 - (1 - perto) * Math.min(1, dt * 6);
  const alvo = v.mergulho ? VOO.mergulho : v.forcado ? -7 : v.cansado ? VOO.cansado : e.anda > .12 ? VOO.plana : VOO.paira;
  v.vy += (alvo - v.vy) * (1 - Math.exp(-dt * (v.mergulho ? 5 : v.vy > 0 ? 1.9 : 2.6)));
  if (e.altura > VOO.teto + 1 && v.vy > -2) v.vy = -2;
  v.vel = v.mergulho ? VOO.velMergulho : v.forcado ? 5 : (e.corre && !v.cansado ? VOO.velCorrer : VOO.vel) * Math.min(1, e.anda);
  if (v.t > VOO.gratis && !v.mergulho && !v.cansado) gasto += dt * (e.corre && e.anda > .12 ? VOO.gastoCorrer : VOO.gastoPlanar);
  gasto = Math.min(mana, gasto); v.gasto += gasto; return { gasto, vy: v.vy, vel: v.vel, bateu };
}

/** Lugares em que a história precisa do herói no chão. x,z em metros do mapa; passo = questStep. */
export function zonaSemVoo(x, z, { passo = 0, coliseu = null, deserto = false, passos }) {
  if (coliseu && passo <= passos.ato5 && Math.hypot(x - coliseu.x, z - coliseu.z) < 105) return 'Perto do Coliseu as asas não abrem. Entre pelo portão.';
  if (deserto && passo < passos.ato7) return 'O Verme caça tudo que voa aqui. Espere ele se acalmar.';
  return '';
}
