/**
 * Mod 484 — a abertura do jogo é um FILME já gravado (tools/abertura/), não mais uma cena 3D montada na hora.
 *
 * Antes, a marcha e a batalha eram desenhadas ao vivo enquanto o mundo carregava: as duas coisas disputavam a mesma placa e
 * a mesma linha do programa, e a abertura travava. O vídeo é aberto por uma peça própria do aparelho, fora dessa disputa.
 *
 *  • computador forte  → filme em 1080p;
 *  • celular forte ou computador médio → filme em 720p, bem mais leve;
 *  • aparelho fraco, economia de dados ou internet lenta → uma imagem da batalha com o título (nada pesado baixa);
 *  • se o vídeo perder quadros no meio, desce um degrau; se nem o menor corre bem, fica a imagem.
 */
export const PASTA = 'assets/abertura/';
export const CAPA = 'capa.webp';
/** O título aparece nos últimos segundos do filme. */
const TITULO_S = 5.6;
export const FILMES = Object.freeze({
  1080: Object.freeze({ arquivo: 'abertura-1080.mp4', codec: 'video/mp4; codecs="avc1.64002A"', width: 1920, height: 1080, bitrate: 4600000, framerate: 60 }),
  720: Object.freeze({ arquivo: 'abertura-720.mp4', codec: 'video/mp4; codecs="avc1.64001F"', width: 1280, height: 720, bitrate: 1700000, framerate: 30 }),
});

/** Qual filme este aparelho aguenta: '1080', '720' ou null (só a imagem). `sinais` é injetável para teste. */
export function escolheFilme({ nivel = 'leve', toque = false, memoria = 8, nucleos = 8, economia = false, rede = '4g', caiu = false } = {}) {
  if (economia || caiu || /2g|3g/.test(rede)) return null;
  if (toque) return memoria >= 6 && nucleos >= 6 ? '720' : null;
  if (memoria <= 4 || nucleos <= 2) return null;
  return nivel === 'leve' ? '720' : '1080';
}
/** Confere com o próprio navegador se o vídeo corre liso; na dúvida, um degrau abaixo. */
export async function confirmaFilme(qual, mc = globalThis.navigator && navigator.mediaCapabilities) {
  const ordem = qual === '1080' ? ['1080', '720'] : qual ? ['720'] : [];
  for (const q of ordem) {
    if (!mc || !mc.decodingInfo) return q === '1080' ? '720' : q;
    const f = FILMES[q];
    try {
      const r = await mc.decodingInfo({ type: 'file', video: { contentType: f.codec, width: f.width, height: f.height, bitrate: f.bitrate, framerate: f.framerate } });
      if (r.supported && r.smooth) return q;
    } catch (_) { return '720'; }
  }
  return null;
}
/** Volume do filme: o que o jogador escolheu nos ajustes do jogo. */
export function volumeDoFilme(a = {}) { return a.muted ? 0 : Math.max(0, Math.min(1, Math.max(a.music ?? .55, (a.sfx ?? .8) * .7))); }
function lerVolume() { try { return volumeDoFilme(JSON.parse(localStorage.getItem('seven-sins-3d-audio') || '{}')); } catch (_) { return volumeDoFilme(); } }
async function lerAparelho() {
  let nivel = 'leve', caiu = false;
  try { nivel = (await import('./imagens-leves3d.js')).nivelAtual(); } catch (_) { }
  try { caiu = !!localStorage.getItem('seven-sins-caiu'); } catch (_) { }
  const c = navigator.connection || {};
  return { nivel, caiu, toque: matchMedia('(pointer: coarse)').matches, memoria: navigator.deviceMemory || 8, nucleos: navigator.hardwareConcurrency || 4, economia: !!c.saveData, rede: c.effectiveType || '4g' };
}

/** Mesma porta de entrada da cena antiga: game-flow.js chama com o #cine e o filme cuida do resto até o jogador entrar. */
export function startLoadingCinematic({ host, base = '', build = '', aparelho = null } = {}) {
  const url = f => base + PASTA + f + (build ? '?v=' + encodeURIComponent(build) : '');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, titulo = host.querySelector('.ab-titulo');
  const estado = { qual: null, trocas: 0, log: [], vivo: true };
  let video = null, vigia = 0, rampa = 0;
  host.style.backgroundImage = `url("${url(CAPA)}")`; host.classList.add('ab-capa');
  const soCapa = porque => { estado.log.push(porque); estado.qual = null; solta(); host.classList.add('ab-parado'); if (titulo) titulo.classList.add('ab-on'); };
  /** O navegador só deixa o vídeo começar sozinho sem som; o som entra logo depois, porque o jogador já tocou na tela. */
  function som(v, alvo) {
    clearInterval(rampa); if (alvo > 0) { if (!navigator.userActivation || !navigator.userActivation.hasBeenActive) return; v.volume = 0; v.muted = false; if (v.paused) { v.muted = true; v.play().catch(() => { }); return; } }
    const de = v.volume, t0 = performance.now(); rampa = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 700); v.volume = de + (alvo - de) * k; if (k >= 1) clearInterval(rampa); }, 40);
  }
  function solta() { clearInterval(vigia); clearInterval(rampa); if (!video) return; video.pause(); video.removeAttribute('src'); video.load(); video.remove(); video = null; }
  function toca(qual, de = 0) {
    solta(); if (!estado.vivo) return; estado.qual = qual; estado.log.push('filme ' + qual);
    const v = video = document.createElement('video'); v.className = 'ab-video'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.setAttribute('playsinline', '');
    v.addEventListener('error', () => { if (v === video) soCapa('vídeo não abriu'); });
    v.addEventListener('playing', () => { v.classList.add('ab-on'); const vol = lerVolume(); if (vol) som(v, vol); }, { once: true });
    v.addEventListener('timeupdate', () => { if (titulo) titulo.classList.toggle('ab-on', v.duration > 0 && v.currentTime >= v.duration - TITULO_S); });
    if (de) v.addEventListener('loadedmetadata', () => { v.currentTime = de; }, { once: true });
    v.src = url(FILMES[qual].arquivo); host.prepend(v);
    const p = v.play(); if (p && p.catch) p.catch(() => { if (v === video) soCapa('o navegador não deixou tocar'); });
    let antes = null;
    vigia = setInterval(() => { // de 3 em 3 s: quantos quadros o aparelho jogou fora
      if (v !== video || document.hidden || v.paused || !v.getVideoPlaybackQuality) { antes = null; return; }
      const q = v.getVideoPlaybackQuality(), d = antes && { t: q.totalVideoFrames - antes.t, p: q.droppedVideoFrames - antes.p }; antes = { t: q.totalVideoFrames, p: q.droppedVideoFrames };
      if (!d || d.t < 20 || d.p / d.t < .3) { estado.ruim = 0; return; }
      if (++estado.ruim < 2) return; estado.ruim = 0; estado.trocas++;
      if (qual === '1080') toca('720', v.currentTime); else soCapa('perdendo quadros');
    }, 3000);
  }
  const pronto = (async () => {
    if (reduz) return soCapa('pediu menos movimento');
    const qual = await confirmaFilme(escolheFilme(aparelho || await lerAparelho())); if (!estado.vivo) return;
    if (qual) toca(qual); else soCapa('aparelho leve');
  })();
  const some = () => { if (document.hidden) video && video.pause(); else if (video) video.play().catch(() => { }); };
  document.addEventListener('visibilitychange', some);
  const mo = new MutationObserver(() => { if (host.classList.contains('cine-leaving') || host.hidden) { if (video && !video.muted) som(video, 0); setTimeout(dispose, 900); } });
  mo.observe(host, { attributes: true, attributeFilter: ['class', 'hidden'] });
  function dispose() { if (!estado.vivo) return; estado.vivo = false; mo.disconnect(); document.removeEventListener('visibilitychange', some); solta(); host.style.backgroundImage = ''; if (titulo) titulo.classList.remove('ab-on'); estado.log.push('descartado'); if (window.__loadingCine === api) window.__loadingCine = null; }
  const api = { estado, pronto, dispose, get video() { return video; } };
  window.__loadingCine = api; return api;
}
