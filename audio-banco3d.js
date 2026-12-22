/**
 * Missão combate/câmera/áudio — banco de amostras REAIS (audio/audio-manifest.json) sobre o Web Audio do audio3d.js.
 *
 *  - Evento → lista de arquivos (variações): sorteio sem repetir o último, leve variação de altura (±4 %).
 *  - Carregamento preguiçoso com cache: o 1º pedido de um evento ainda não decodificado devolve false (o chamador toca o
 *    procedural antigo daquela vez) e o arquivo é baixado/decodificado em segundo plano; a partir daí só a amostra.
 *  - Limite de vozes (one-shots) para não saturar o celular; loops de ambiente com nível suave (setTargetAtTime),
 *    criados uma vez e silenciados quando não usados (sem criar/destruir fonte a cada quadro). Músicas longas (release)
 *    são baixadas só ao entrar na dimensão e liberadas da memória depois do fade-out (≈30 MB decodificados por faixa).
 *  - Sem rede/arquivo: tudo continua funcionando com o procedural (nunca silêncio por falha de carregamento).
 */
export const BANK_LIMITS = Object.freeze({ voices: 12, pitchJitter: .04 });

/** Índice puro evento → assets (testável). */
export function indexManifest(manifest) {
  const byEvent = new Map();
  for (const a of manifest?.assets || []) { if (!byEvent.has(a.evento)) byEvent.set(a.evento, []); byEvent.get(a.evento).push(a); }
  return byEvent;
}
/** Sorteio sem repetir as últimas (Mod 378: evita as 2 últimas quando há ≥ 3 variações; determinístico com rnd injetado).
 *  `last` pode ser o id da última ou a lista das recentes (mais nova no fim). */
export function pickVariant(list, last, rnd = Math.random) {
  if (!list.length) return null; if (list.length === 1) return list[0];
  const recent = Array.isArray(last) ? last : last == null ? [] : [last], avoid = new Set(recent.slice(-Math.min(2, list.length - 1)));
  const pool = list.filter(a => !avoid.has(a.assetId)); return pool[Math.floor(rnd() * pool.length) % pool.length];
}

export function createSampleBank(ctx, { base = './', manifestUrl = './audio/audio-manifest.json', fetchFn = (u) => fetch(u), preloadGapMs = 45 } = {}) {
  let byEvent = new Map(), ready = false;
  const buffers = new Map(), loading = new Map(), lastPick = new Map(), voices = [], loops = new Map();
  const init = fetchFn(manifestUrl).then(r => r.ok ? r.json() : null).then(m => { byEvent = indexManifest(m); ready = true; }).catch(() => { ready = false; });
  function load(asset) {
    if (buffers.has(asset.assetId)) return Promise.resolve(buffers.get(asset.assetId));
    if (loading.has(asset.assetId)) return loading.get(asset.assetId);
    const p = fetchFn(base + asset.arquivo).then(r => r.arrayBuffer()).then(ab => new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)))
      .then(buf => { buffers.set(asset.assetId, buf); loading.delete(asset.assetId); return buf; }).catch(() => { loading.delete(asset.assetId); return null; });
    loading.set(asset.assetId, p); return p;
  }
  // Mod 378: pré-carga ESCALONADA — um arquivo por vez com folga entre eles, para a decodificação não competir com o render
  // (picos de CPU ao decodificar dezenas de MP3 juntos travavam quadros no carregamento/recarga em aparelhos fracos).
  const queue = [], waiters = []; let pumping = false;
  function pump() {
    if (pumping) return; const a = queue.shift();
    if (!a) { while (waiters.length) waiters.shift()(); return; }
    pumping = true; load(a).finally(() => { pumping = false; setTimeout(pump, preloadGapMs); });
  }
  function preload(filter) {
    if (!ready) return init.then(() => preload(filter));
    for (const [ev, list] of byEvent) if (filter(ev, list[0])) for (const a of list) if (!buffers.has(a.assetId) && !queue.includes(a)) queue.push(a);
    const done = new Promise(r => waiters.push(r)); pump(); return done;
  }
  return {
    init, get ready() { return ready; }, has(ev) { return byEvent.has(ev); }, preload,
    /** Toca um evento. Retorna true se a amostra tocou; false = o chamador usa o som antigo (ainda carregando/sem arquivo). */
    play(ev, out, { gain = 1, rate = 1, when = 0, pan = 0 } = {}) {
      if (!ready || !ctx || ctx.state === 'closed') return false; const list = byEvent.get(ev); if (!list) return false;
      const ready_ = list.filter(a => buffers.has(a.assetId)); if (!ready_.length) { for (const a of list) load(a); return false; }
      const hist = lastPick.get(ev) || [], a = pickVariant(ready_, hist); hist.push(a.assetId); if (hist.length > 3) hist.shift(); lastPick.set(ev, hist);
      while (voices.length >= BANK_LIMITS.voices) { const v = voices.shift(); try { v.stop(); } catch (_) {} }
      const src = ctx.createBufferSource(); src.buffer = buffers.get(a.assetId); src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * BANK_LIMITS.pitchJitter);
      const g = ctx.createGain(); g.gain.value = gain; let node = g;
      if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); node = p; }
      src.connect(g); node.connect(out); src.start(ctx.currentTime + when); voices.push(src); src.onended = () => { const i = voices.indexOf(src); if (i >= 0) voices.splice(i, 1); };
      return true;
    },
    /** Loop de ambiente: cria uma vez e ajusta o nível; retorna true se a amostra está ativa (para calar o procedural). */
    loop(ev, out, level, { release = false, window = null } = {}) {
      if (!ready) return false; let L = loops.get(ev);
      if (L && release && level <= .001 && L.g.gain.value < .002) { try { L.src.stop(); } catch (_) {} loops.delete(ev); for (const a of byEvent.get(ev) || []) buffers.delete(a.assetId); return false; }
      if (!L) { const list = byEvent.get(ev); if (!list) return false; const a = list[0]; if (!buffers.has(a.assetId)) { if (level > .001) load(a); return false; }
        const src = ctx.createBufferSource(); src.buffer = buffers.get(a.assetId); src.loop = true; const g = ctx.createGain(); g.gain.value = 0; src.connect(g); g.connect(out);
        // Mod 378: faixa de batalha em seções de compassos inteiros — começa na entrada; o loop fica na seção da intensidade atual
        const w0 = window && window(a); if (w0 && w0.end <= src.buffer.duration + .05) { src.loopStart = w0.start; src.loopEnd = Math.min(w0.end, src.buffer.duration); src.start(0, 0); }
        else if (a.loop_inicio_s > 0 && a.loop_inicio_s < src.buffer.duration) { src.loopStart = a.loop_inicio_s; src.loopEnd = src.buffer.duration; src.start(0, 0); } else src.start(0, Math.random() * src.buffer.duration);
        L = { src, g, a, secao: w0 ? w0.secao : null }; loops.set(ev, L); }
      // Mod 378 (resequenciamento horizontal): intensidade subiu → a janela de loop avança para a próxima seção. A música segue
      // tocando até o fim da seção atual (fronteira de compasso) e entra na nova sem corte; nunca volta para trás no mesmo combate.
      else if (window && L.a) { const w = window(L.a); if (w && w.start >= L.src.loopEnd - .01 && w.end <= L.src.buffer.duration + .05) { L.src.loopEnd = Math.min(w.end, L.src.buffer.duration); L.src.loopStart = w.start; L.secao = w.secao; } }
      L.g.gain.setTargetAtTime(Math.max(0, level), ctx.currentTime, .9); return level > .001 || L.g.gain.value > .01;
    },
    /** Mod 386: buffer decodificado de um evento longo (trilha de exploração) para tocar uma vez; null = ainda carregando. */
    buffer(ev) { if (!ready) return null; const list = byEvent.get(ev); if (!list) return null; const a = list[0]; if (buffers.has(a.assetId)) return buffers.get(a.assetId); load(a); return null; },
    info(ev) { return byEvent.get(ev)?.[0] || null; },
    /** Libera da memória o que um evento longo decodificou (≈50 MB por faixa de 2,5 min). */
    release(ev) { for (const a of byEvent.get(ev) || []) buffers.delete(a.assetId); },
    stats() { return { ready, eventos: byEvent.size, decodificados: buffers.size, vozes: voices.length, loops: loops.size, audiveis: [...loops].filter(([, L]) => L.g.gain.value > .05).map(([k]) => k), secoes: Object.fromEntries([...loops].filter(([, L]) => L.secao).map(([k, L]) => [k, L.secao])) }; }
  };
}
