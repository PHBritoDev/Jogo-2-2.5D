/**
 * Mod 484 — a tela de entrada do jogo: os quatro Bispos no campo e a Ganância no ar, vivos, com o título e a música.
 *
 * É um VÍDEO curto que se repete sem emenda, gravado do próprio jogo (tools/abertura/), e não uma cena 3D montada na hora:
 * a cena ao vivo disputava a placa com o carregamento do mundo e travava. A música é um arquivo à parte, para repetir sem buraco.
 *
 *  • computador forte → 1080p; computador médio e celular forte → 720p; aparelho fraco ou 3G → 480p (cerca de 2 MB);
 *  • se o vídeo perder quadros, desce um degrau; só com economia de dados, 2G ou menos movimento pedido fica a imagem.
 */
export const PASTA = 'assets/abertura/';
export const CAPA = 'capa.webp';
export const FILMES = Object.freeze({
  1080: Object.freeze({ arquivo: 'abertura-1080.mp4', codec: 'video/mp4; codecs="avc1.64002A"', width: 1920, height: 1080, bitrate: 4600000, framerate: 60 }),
  720: Object.freeze({ arquivo: 'abertura-720.mp4', codec: 'video/mp4; codecs="avc1.64001F"', width: 1280, height: 720, bitrate: 1700000, framerate: 30 }),
  480: Object.freeze({ arquivo: 'abertura-480.mp4', codec: 'video/mp4; codecs="avc1.4D401E"', width: 854, height: 480, bitrate: 750000, framerate: 30 }),
});
/** O arquivo tem meio segundo a mais em cada ponta; só o miolo se repete. */
export const MUSICA = Object.freeze({ arquivo: 'musica.mp3', de: .5, volta: 32 });
const DEGRAUS = ['1080', '720', '480'];

/** Qual vídeo este aparelho aguenta: '1080', '720', '480' ou null (só a imagem). `sinais` é injetável para teste. */
export function escolheFilme({ nivel = 'leve', toque = false, memoria = 8, nucleos = 8, economia = false, rede = '4g', caiu = false } = {}) {
  if (economia || /2g/.test(rede)) return null;
  if (caiu || rede === '3g' || memoria <= 4 || nucleos <= (toque ? 4 : 2)) return '480';
  return toque || nivel === 'leve' ? '720' : '1080';
}
/** Confere com o próprio navegador se o vídeo corre liso; na dúvida, um degrau abaixo. */
export async function confirmaFilme(qual, mc = globalThis.navigator && navigator.mediaCapabilities) {
  if (!qual) return null; if (!mc || !mc.decodingInfo) return qual === '1080' ? '720' : qual;
  for (const q of DEGRAUS.slice(DEGRAUS.indexOf(qual))) {
    const f = FILMES[q];
    try {
      const r = await mc.decodingInfo({ type: 'file', video: { contentType: f.codec, width: f.width, height: f.height, bitrate: f.bitrate, framerate: f.framerate } });
      if (r.supported && r.smooth) return q;
    } catch (_) { return q === '1080' ? '720' : q; }
  }
  return '480';
}
/** Volume da música: o que o jogador escolheu nos ajustes do jogo. */
export function volumeDaMusica(a = {}) { return a.muted ? 0 : Math.max(0, Math.min(1, a.music ?? .55)); }
function lerVolume() { try { return volumeDaMusica(JSON.parse(localStorage.getItem('seven-sins-3d-audio') || '{}')); } catch (_) { return volumeDaMusica(); } }
async function lerAparelho() {
  let nivel = 'leve', caiu = false;
  try { nivel = (await import('./imagens-leves3d.js')).nivelAtual(); } catch (_) { }
  try { caiu = !!localStorage.getItem('seven-sins-caiu'); } catch (_) { }
  const c = navigator.connection || {};
  return { nivel, caiu, toque: matchMedia('(pointer: coarse)').matches, memoria: navigator.deviceMemory || 8, nucleos: navigator.hardwareConcurrency || 4, economia: !!c.saveData, rede: c.effectiveType || '4g' };
}

/** Toca o miolo da música em volta contínua. O navegador só libera o som depois de um toque: se ainda não houve, espera por ele. */
function tocaMusica(endereco, log) {
  const vol = lerVolume(), Ctx = globalThis.AudioContext || globalThis.webkitAudioContext; if (!vol || !Ctx) return { para() { }, pausa() { }, estado: () => 'sem som' };
  const ctx = new Ctx(), ganho = ctx.createGain(); ganho.gain.value = 0; ganho.connect(ctx.destination); let fim = false;
  const acorda = () => { if (!fim && ctx.state === 'suspended') ctx.resume().catch(() => { }); };
  addEventListener('pointerdown', acorda, true); addEventListener('keydown', acorda, true);
  fetch(endereco).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(buf => {
    if (fim) return; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = MUSICA.de; s.loopEnd = MUSICA.de + MUSICA.volta; s.connect(ganho);
    s.start(0, MUSICA.de); ganho.gain.setValueAtTime(0, ctx.currentTime); ganho.gain.linearRampToValueAtTime(vol, ctx.currentTime + 1.2); acorda(); log('música');
  }).catch(e => log('música não abriu: ' + e.message));
  return {
    estado: () => ctx.state, volume: () => ganho.gain.value,
    pausa(sim) { if (!fim) (sim ? ctx.suspend() : ctx.resume()).catch(() => { }); },
    para() { if (fim) return; fim = true; removeEventListener('pointerdown', acorda, true); removeEventListener('keydown', acorda, true);
      const t = ctx.currentTime; ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(0, t + .8); setTimeout(() => ctx.close().catch(() => { }), 950); },
  };
}

/** Mesma porta de entrada da cena antiga: game-flow.js chama com o #cine e a tela cuida do resto até o jogador entrar. */
export function startLoadingCinematic({ host, base = '', build = '', aparelho = null } = {}) {
  const url = f => base + PASTA + f + (build ? '?v=' + encodeURIComponent(build) : '');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, titulo = host.querySelector('.ab-titulo');
  const estado = { qual: null, trocas: 0, log: [], vivo: true }, log = s => estado.log.push(s);
  let video = null, foto = null, vigia = 0;
  host.style.backgroundImage = `url("${url(CAPA)}")`; host.classList.add('ab-capa'); if (titulo) setTimeout(() => estado.vivo && titulo.classList.add('ab-on'), 700);
  const musica = tocaMusica(url(MUSICA.arquivo), log);
  function solta() { clearInterval(vigia); if (!video) return; video.pause(); video.removeAttribute('src'); video.load(); video.remove(); video = null; }
  /** Sem vídeo a imagem ainda anda devagar (menos quando o jogador pediu menos movimento). */
  function soCapa(porque) { log(porque); estado.qual = null; solta(); if (foto || !estado.vivo) return; foto = new Image(); foto.className = 'ab-video ab-on' + (reduz ? '' : ' ab-foto'); foto.alt = ''; foto.src = url(CAPA); host.prepend(foto); }
  function toca(qual, de = 0) {
    solta(); if (!estado.vivo) return; estado.qual = qual; log('filme ' + qual);
    const v = video = document.createElement('video'); v.className = 'ab-video'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.setAttribute('playsinline', '');
    v.addEventListener('error', () => { if (v === video) soCapa('vídeo não abriu'); });
    v.addEventListener('playing', () => v.classList.add('ab-on'), { once: true });
    if (de) v.addEventListener('loadedmetadata', () => { v.currentTime = de; }, { once: true });
    v.src = url(FILMES[qual].arquivo); host.prepend(v);
    const p = v.play(); if (p && p.catch) p.catch(() => { if (v === video) soCapa('o navegador não deixou tocar'); });
    let antes = null;
    vigia = setInterval(() => { // de 3 em 3 s: quantos quadros o aparelho jogou fora
      if (v !== video || document.hidden || v.paused || !v.getVideoPlaybackQuality) { antes = null; return; }
      const q = v.getVideoPlaybackQuality(), d = antes && { t: q.totalVideoFrames - antes.t, p: q.droppedVideoFrames - antes.p }; antes = { t: q.totalVideoFrames, p: q.droppedVideoFrames };
      if (!d || d.t < 20 || d.p / d.t < .3) { estado.ruim = 0; return; }
      if (++estado.ruim < 2) return; estado.ruim = 0; const abaixo = DEGRAUS[DEGRAUS.indexOf(qual) + 1]; if (abaixo) { estado.trocas++; toca(abaixo, v.currentTime); }
    }, 3000);
  }
  const pronto = (async () => {
    if (reduz) return soCapa('pediu menos movimento');
    const qual = await confirmaFilme(escolheFilme(aparelho || await lerAparelho())); if (!estado.vivo) return;
    if (qual) toca(qual); else soCapa('economia de dados');
  })();
  const some = () => { musica.pausa(document.hidden); if (document.hidden) video && video.pause(); else if (video) video.play().catch(() => { }); };
  document.addEventListener('visibilitychange', some);
  const mo = new MutationObserver(() => { if (host.classList.contains('cine-leaving') || host.hidden) { musica.para(); setTimeout(dispose, 900); } });
  mo.observe(host, { attributes: true, attributeFilter: ['class', 'hidden'] });
  function dispose() { if (!estado.vivo) return; estado.vivo = false; mo.disconnect(); document.removeEventListener('visibilitychange', some); musica.para(); solta(); if (foto) foto.remove(); host.style.backgroundImage = ''; if (titulo) titulo.classList.remove('ab-on'); log('descartado'); if (window.__loadingCine === api) window.__loadingCine = null; }
  const api = { estado, pronto, dispose, musica, get video() { return video; } };
  window.__loadingCine = api; return api;
}
