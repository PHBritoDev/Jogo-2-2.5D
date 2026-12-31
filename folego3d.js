/**
 * Mod 577 — fôlego nos gráficos escolhidos à mão. Em "Alto" ou "Máximo" o jogo nunca se ajustava: num celular isso é quatro
 * vezes mais pontos de tela que o Automático, e ficava preso a 8 quadros. A escolha continua valendo (sombras, plantas,
 * nuvens); só a nitidez cede um pouco enquanto falta quadro, e volta sozinha. Se ceder não ajudou, o gargalo não é a placa:
 * a nitidez volta na hora e fica quieta.
 */
export function criaFolego({ piso = .6, passo = .15, baixo = 30, alto = 52 } = {}) {
  let k = 1, ruim = 0, bom = 0, prova = null, trava = 0, subiu = -1e9, t = 0, q = 0, fps = 0;
  const zera = () => { k = 1; ruim = bom = t = q = 0; prova = null; trava = 0; subiu = -1e9; };
  return { get escala() { return k; }, get fps() { return fps; }, zera,
    /** Devolve true quando a nitidez mudou. */
    quadro(dt, agora) {
      if (!(dt > 0) || dt > .3) { t = q = 0; return false; } t += dt; q++; if (t < 2) return false; fps = q / t; const s = t; t = q = 0;
      if (prova && agora - prova.at > 4000) { const p = prova; prova = null; if (fps < p.fps * 1.06) { k = p.k; trava = agora + 120000; ruim = 0; return true; } }
      ruim = fps < baixo ? ruim + s : 0; bom = fps > alto ? bom + s : 0;
      if (ruim >= 4 && k > piso + .01 && agora >= trava && !prova) { if (agora - subiu < 40000) subiu = agora + 150000; prova = { fps, k, at: agora }; k = Math.max(piso, k - (fps < 18 ? passo * 2 : passo)); ruim = 0; return true; }
      if (bom >= 12 && k < 1 && agora > subiu) { k = Math.min(1, k + passo); subiu = agora; bom = 0; return true; }
      return false;
    } };
}
