/**
 * Mod 471 (R5) — o diretor da trilha: decide QUAL música toca, QUANDO entra e quando o jogo fica em silêncio.
 *
 * O que a pesquisa pediu e como virou regra (fontes em docs/audio/MOD471-TRILHA.md):
 *  - O que cansa é o laço fixo ouvido sempre do começo. Uma luta curta tocava sempre os mesmos 10 s: agora cada faixa
 *    lembra onde parou e volta dali, no começo de um compasso.
 *  - Gostar cresce com a familiaridade até a saciedade. Quem escolhe a variação é a menos ouvida, e uma faixa muito
 *    ouvida seguida abaixa um pouco sozinha.
 *  - Silêncio também é trilha: a música do lugar toca uma vez e some por mais de um minuto. O ouvido descansa no ambiente.
 *  - O mesmo tema curto (menu) volta baixo só nas memórias: o cérebro liga a melodia ao que importa na história.
 *  - Pouca vida abafa a música (some o agudo) em vez de aumentar o volume.
 * As regras são puras e testadas; `criaTrilha` só liga e desliga as fontes do Web Audio.
 */
const fz = Object.freeze;
export const TRILHA = fz({
  menu: fz({ evs: fz(['mus:tema']), laco: true, ganho: .62, entra: 1.4, sai: .9 }),
  memoria: fz({ evs: fz(['mus:tema']), laco: true, ganho: .34, entra: 2.4, sai: 1.2 }),
  loja: fz({ evs: fz(['mus:loja']), laco: true, ganho: .42, entra: 1.6, sai: .8 }),
  luta: fz({ evs: fz(['mus:luta1', 'mus:luta2']), laco: true, ganho: .68, entra: .35, sai: 1.5 }),
  elite: fz({ evs: fz(['mus:elite', 'mus:luta2']), laco: true, ganho: .74, entra: .3, sai: 1.5 }),
  lugar: fz({ laco: false, ganho: .5, entra: 2.2, sai: 1 })
});
/** Cenas em que as faixas dos Bispos e da Ganância (audio3d.js) mandam sozinhas. */
export const DOS_BISPOS = fz(['bishop1', 'bishop2', 'bishop3', 'bishop4', 'greed']);
export const RITMO = fz({ confirma: .5, solta: 4.5, primeiro: 20, silencio: fz([85, 170]), depoisDaLuta: fz([28, 50]), cansa: 150, minimo: .62 });

/** A cena musical do instante; null = só o ambiente. */
export function cenaMusical(s = {}) {
  if (s.menu) return 'menu';
  if (s.music === 'silent') return null;
  const d = s.dimension || null;
  if (DOS_BISPOS.includes(d)) return null;
  if (d === 'memoria') return 'memoria';
  if (s.perigo >= 2) return 'elite'; if (s.perigo >= 1 || s.music === 'combat') return 'luta';
  if (d === 'reliquia') return 'loja';
  return d || s.cave ? null : 'lugar';
}
/** Faixas de um lugar: a da região e a de sempre, para não repetir a mesma na volta. */
export function faixasDoLugar(regiao, night = 0) {
  const base = night > .5 ? 'mus:exploreNight' : 'mus:exploreDay';
  const propria = { vale: 'mus:brasa', inverno: 'mus:gelo', via: 'mus:areia', rio: 'mus:areia', deserto: 'mus:areia' }[regiao];
  return propria ? [propria, propria, base] : [base];
}
/** Menos ouvida primeiro, nunca a última se houver outra; faixas iguais na lista pesam a favor. */
export function escolheFaixa(lista, ouvido = {}, ultima = '', rnd = Math.random) {
  const outras = lista.filter(e => e !== ultima), pool = outras.length ? outras : lista; if (!pool.length) return null;
  const peso = e => (ouvido[e] || 0) / pool.filter(x => x === e).length, menor = Math.min(...pool.map(peso)), boas = [...new Set(pool.filter(e => peso(e) <= menor + 8))];
  return boas[Math.floor(rnd() * boas.length) % boas.length];
}
/** Uma faixa muito ouvida seguida abaixa devagar até `minimo` (nunca some no meio da luta). */
export const ganhoCansado = seguidos => Math.max(RITMO.minimo, 1 - Math.max(0, seguidos - RITMO.cansa) / 400);
/** Onde a faixa volta a tocar: começo do compasso em que parou, dentro do laço. */
export function retoma(pos, laco, bpm) {
  const [a, b] = laco; if (!(pos > a) || pos >= b) return pos > a ? a : Math.max(0, pos || 0) < a ? 0 : a;
  const c = 240 / (bpm || 120), n = a + Math.floor((pos - a) / c + 1e-6) * c; return n > b - c * 2 ? a : n;
}
/** Posição real na faixa depois de `t` segundos tocando desde `de`, com o laço dando voltas. */
export function posicao(de, t, laco) {
  const p = de + t; if (!laco || p < laco[1]) return p; const l = laco[1] - laco[0]; return laco[0] + (p - laco[1]) % l;
}

/** O diretor: recebe o estado do mundo e devolve a faixa que deveria estar tocando agora. */
export function criaDiretor({ rnd = Math.random, tem = () => true } = {}) {
  let cena = null, ev = null, t = 0, vendo = null, vendoT = 0, calmo = 0, proxima = RITMO.primeiro, seguidos = 0; const ouvido = {}, ultima = {};
  const sorteia = ([a, b]) => a + rnd() * (b - a);
  function troca(c, s) {
    const saiuDaLuta = cena === 'luta' || cena === 'elite'; cena = c; ev = null; seguidos = 0;
    if (c === 'lugar') { proxima = Math.max(proxima, t + (saiuDaLuta ? sorteia(RITMO.depoisDaLuta) : 6)); return; }
    if (c) toca(TRILHA[c].evs, c);
  }
  function toca(lista, c) { const pode = lista.filter(tem); ev = pode.length ? escolheFaixa(pode, ouvido, c === 'luta' || c === 'lugar' ? ultima[c] : '', rnd) : null; if (ev) ultima[c] = ev; }
  return {
    passo(dt, s) {
      t += dt; let quer = cenaMusical(s);
      const luta = c => c === 'luta' || c === 'elite';
      if (luta(cena) && !luta(quer) && quer !== 'menu' && !DOS_BISPOS.includes(s.dimension)) { calmo += dt; if (calmo < RITMO.solta) quer = cena; } else calmo = 0; // o inimigo some por um instante e a música não pisca
      if (cena === 'elite' && quer === 'luta') quer = 'elite'; // o chefe já entrou: não volta para a luta comum
      if (quer !== cena) { if (quer !== vendo) { vendo = quer; vendoT = 0; } vendoT += dt; if (vendoT >= (luta(quer) || quer === 'lugar' ? RITMO.confirma : 0)) { vendo = null; troca(quer, s); } } else vendo = null;
      if (cena === 'lugar' && !ev && t >= proxima && !s.fala) toca(faixasDoLugar(s.regiao, s.night), 'lugar');
      if (!ev) return { cena, ev: null, ganho: 0 };
      ouvido[ev] = (ouvido[ev] || 0) + dt; seguidos += dt; const C = TRILHA[cena];
      return { cena, ev, laco: C.laco, entra: C.entra, sai: C.sai, ganho: C.ganho * (C.laco && cena !== 'menu' ? ganhoCansado(seguidos) : 1) * (s.fala ? .5 : 1) };
    },
    /** A faixa do lugar acabou: começa o silêncio. */
    acabou(qual) { if (cena === 'lugar' && ev === qual) { ev = null; proxima = t + sorteia(RITMO.silencio); } },
    get estado() { return { cena, ev, t, proxima, seguidos, ouvido: { ...ouvido } }; }
  };
}

/** Liga o diretor ao Web Audio. `bank` = banco de amostras, `out` = barramento da música. */
export function criaTrilha(ctx, bank, out, { rnd } = {}) {
  const dir = criaDiretor({ rnd, tem: ev => bank.has(ev) }), parou = new Map(), usados = new Map(); let som = null, varre = 0;
  function para(sai) {
    if (!som) return; const S = som; som = null; const now = ctx.currentTime;
    if (S.laco) parou.set(S.ev, posicao(S.de, now - S.em, S.laco)); S.g.gain.cancelScheduledValues?.(now); S.g.gain.setTargetAtTime(0, now, sai / 2.2); try { S.src.stop(now + sai * 2.4); } catch (_) {}
  }
  function comeca(p) {
    const buf = bank.buffer(p.ev); if (!buf) return false; const a = bank.info(p.ev) || {}, now = ctx.currentTime, laco = p.laco ? (a.laco_s && a.laco_s[1] <= buf.duration + .05 ? [a.laco_s[0], Math.min(a.laco_s[1], buf.duration)] : [0, buf.duration]) : null;
    if (som) para(p.sai); const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; g.gain.value = 0; src.connect(g); g.connect(out);
    const de = laco ? retoma(parou.get(p.ev) || 0, laco, a.bpm) : 0; if (laco) { src.loop = true; src.loopStart = laco[0]; src.loopEnd = laco[1]; }
    src.start(now, de); g.gain.setTargetAtTime(p.ganho, now, p.entra / 2); const S = som = { ev: p.ev, src, g, laco, de, em: now, ganho: p.ganho };
    src.onended = () => { if (som === S) { som = null; dir.acabou(S.ev); } }; return true;
  }
  return {
    /** Devolve true enquanto uma faixa desta trilha está no ar (a percussão de reserva se cala). */
    tick(dt, s) {
      const p = dir.passo(dt, s), now = ctx.currentTime;
      if (!p.ev) para(p.cena ? .9 : 1.6);
      else { usados.set(p.ev, now); if (!som || som.ev !== p.ev) comeca(p); else if (Math.abs(som.ganho - p.ganho) > .01) { som.ganho = p.ganho; som.g.gain.setTargetAtTime(p.ganho, now, .6); } }
      // memória: ~30 MB por faixa decodificada; o que ninguém usa há 40 s sai
      varre += dt; if (varre > 5) { varre = 0; for (const [ev, em] of usados) if (now - em > 40 && !(som && som.ev === ev)) { usados.delete(ev); bank.release(ev); } }
      return !!som;
    },
    get estado() { return { ...dir.estado, tocando: som ? som.ev : null, ganho: som ? som.ganho : 0, parou: Object.fromEntries(parou) }; }
  };
}
