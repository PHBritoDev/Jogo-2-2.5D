/**
 * MOD 377 — instrumentação das travadas do carregamento (pedido: "travamentos fortes acima de 90%").
 * Mede, por faixa do progresso REAL (0–89 % e 90–100 %): duração de cada quadro (rAF), long tasks (PerformanceObserver
 * 'longtask' quando o navegador oferece), e marcas nomeadas das etapas pesadas (envio de texturas, compilação de shaders,
 * aquecimento, montagem da batalha) com a duração de cada uma. Relatório: p50/p95/p99 do frame time, quadros > 50 ms,
 * maior long task e pico de memória JS (performance.memory, quando existe). Nada aqui muda o progresso nem atrasa o jogo.
 */
export function quantiles(arr, qs = [.5, .95, .99]) { if (!arr.length) return qs.map(() => 0); const a = [...arr].sort((x, y) => x - y); return qs.map(q => +a[Math.min(a.length - 1, Math.floor(q * (a.length - 1) + .5))].toFixed(1)); }
export function createLoadPerf({ now = () => (globalThis.performance ? performance.now() : Date.now()), raf = globalThis.requestAnimationFrame, PO = globalThis.PerformanceObserver, mem = () => globalThis.performance && performance.memory ? performance.memory.usedJSHeapSize : 0 } = {}) {
  const P = { band: 'pre90', frames: { pre90: [], post90: [] }, long: { pre90: [], post90: [] }, marks: [], open: {}, heap: 0, last: 0, on: false, obs: null };
  function tick() { if (!P.on) return; const t = now(); if (P.last) P.frames[P.band].push(t - P.last); P.last = t; const h = mem(); if (h > P.heap) P.heap = h; raf && raf(tick); }
  return {
    start() { if (P.on) return; P.on = true; P.last = 0; raf && raf(tick);
      if (PO) { try { P.obs = new PO(list => { for (const e of list.getEntries()) P.long[P.band].push(+e.duration.toFixed(1)); }); P.obs.observe({ type: 'longtask', buffered: true }); } catch (_) { P.obs = null; } } },
    /** O fluxo informa o progresso real: a faixa ≥ 90 % é medida à parte. */
    progress(p) { P.band = p >= 90 ? 'post90' : 'pre90'; },
    begin(name) { P.open[name] = now(); }, end(name) { const t0 = P.open[name]; if (t0 == null) return; delete P.open[name]; P.marks.push({ name, ms: +(now() - t0).toFixed(1), band: P.band }); },
    stop() { P.on = false; if (P.obs) try { P.obs.disconnect(); } catch (_) {} },
    report() { const out = { heapMB: P.heap ? +(P.heap / 1048576).toFixed(1) : null, marks: P.marks.slice() };
      for (const b of ['pre90', 'post90']) { const f = P.frames[b], [p50, p95, p99] = quantiles(f); out[b] = { frames: f.length, p50, p95, p99, over50: f.filter(x => x > 50).length, worst: f.length ? +Math.max(...f).toFixed(1) : 0, longTasks: P.long[b].length, longestTask: P.long[b].length ? Math.max(...P.long[b]) : 0 }; }
      return out; },
    _state: P
  };
}
