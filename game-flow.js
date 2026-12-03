/**
 * MOD 377 — fluxo de entrada em ETAPAS EXPLÍCITAS, na ordem pedida pelo criador (sem temporizadores):
 *
 *   boot ──▶ planets ──(ENTRAR/portão)──▶ world ──(o jogador conclui o diálogo com DEUS)──▶ cinematic ──(READY + toque)──▶ world
 *
 * • boot: #loading mostra o progresso REAL do grafo de módulos (mod181-loader.js). Nenhuma cinemática aqui.
 * • planets: a tela original dos planetas/galáxias (ou o portão do primeiro acesso). A abertura é pré-carregada em segundo
 *   plano, sem competir com o grafo de módulos.
 * • MOD 385 — a abertura cobre o carregamento: quem já passou pelo céu e ainda não a viu entra nela NO TOQUE do planeta
 *   (opening() direto, sem esperar o mundo); o elenco vem pré-baixado do boot (prefetch) e o céu/estrada aparecem no 1º quadro.
 * • world: ENTRAR segue direto para o jogo. Se o que a continuação precisa (o mundo, ou os modelos do céu no portão) ainda
 *   não estiver pronto, o boot volta a mostrar o progresso real até ficar — nada de abertura neste ponto.
 * • cinematic: SÓ depois do diálogo com Deus concluído (estado narrativo real informado pelo mundo via opening()), a
 *   abertura ("A Marcha dos Pecados" + o Campo da Última Guerra) ocupa #cine enquanto o jogo termina de preparar o mundo.
 *   Uma única vez por aparelho (OPENING_STORE): não se repete a cada inicialização. READY + toque/clique/Enter/espaço segue.
 *
 * Automação (navigator.webdriver) não é jogador: o fluxo fica inativo e o mundo mantém o comportamento clássico, a menos
 * que a URL peça ?loadingcine=1 (testa a cinemática) — ?loadinggate=1 também impede a entrada automática.
 */
export const STEPS = Object.freeze(['boot', 'planets', 'world', 'cinematic']);
export const MODULES_SHARE = 90; // o grafo de módulos vale até 90%; o resto é a preparação real do mundo
export const OPENING_STORE = 'seven-sins-3d-abertura-vista';
/** Silhuetas do elenco da abertura (loading-cinematic3d.js CAST), baixadas no boot para a cena aparecer de imediato. */
export const CINE_PREFETCH = Object.freeze(['ganancia-silhueta.glb', 'bispo1-silhueta.glb', 'bispo2-silhueta.glb', 'bispo3-silhueta.glb', 'bispo4-silhueta.glb']);

export function createGameFlow({ storage = (() => { try { return globalThis.localStorage || null; } catch (_) { return null; } })(), doc = globalThis.document, params = new URLSearchParams(globalThis.location ? location.search : ''), webdriver = !!(globalThis.navigator && navigator.webdriver), loadCinematic = null, build = '' } = {}) {
  const $ = id => doc && doc.getElementById(id);
  const active = !params.has('noloadingcine') && (!webdriver || params.has('loadingcine'));
  const autoEnter = webdriver && !params.has('loadinggate');
  const flow = {
    STEPS, active, step: 'boot', progress: 0, label: '', worldIsReady: false, extraReady: true, entered: false, armed: false, cine: null, cont: null, log: [],
    /** Progresso honesto e monotônico (nunca regride), espelhado na barra do boot e na da cinemática. */
    setProgress(p, label) {
      const v = Math.max(this.progress, Math.min(100, Math.round(Number(p) || 0))); this.progress = v; if (label) this.label = label; if (this.perf) this.perf.progress(v); // MOD 377: travadas medidas por faixa
      for (const pre of ['loading', 'cine']) {
        const f = $(pre + '-progress-fill'), pc = $(pre + '-percent'), pb = $(pre + '-progress'), st = $(pre + '-state');
        if (f) f.style.width = v + '%'; if (pc) pc.textContent = v + '%'; if (pb) pb.setAttribute('aria-valuenow', String(v)); if (st && label) st.textContent = label;
      }
    },
    /** O mundo montou a tela dos planetas: o boot sai, a abertura começa a ser preparada em segundo plano. */
    planets() {
      if (!active || this.step !== 'boot') return false;
      this.step = 'planets'; this.log.push('planets');
      const L = $('loading'); if (L) { L.classList.add('boot-done'); L.setAttribute('aria-hidden', 'true'); }
      this.preload(); return true;
    },
    preload() { if (!this.cine && loadCinematic) this.cine = loadCinematic().catch(e => { this.log.push('cine indisponível: ' + (e && e.message)); return null; }); return this.cine; },
    /** MOD 385: baixa JÁ no boot (prioridade alta) as silhuetas do elenco da abertura, só para quem ainda vai vê-la. A abertura
        usa esses bytes direto (globalThis.__cinePrefetch) e começa no primeiro segundo, sem esperar a fila de GLBs do mundo. */
    prefetch(files = CINE_PREFETCH, base = '') {
      if (!active || this.openingSeen || globalThis.__cinePrefetch || typeof fetch !== 'function') return false;
      const map = globalThis.__cinePrefetch = new Map();
      for (const f of files) map.set(f, fetch(base + 'assets/loading/' + f + (build ? '?v=' + encodeURIComponent(build) : ''), { priority: 'high' }).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
      this.log.push('prefetch ' + files.length); return true;
    },
    /** Já viu a abertura neste aparelho? (o diálogo com Deus só acontece uma vez por save; a abertura, uma vez por aparelho) */
    /** Mod 388: no modo ADM (?adm=1) a abertura volta a tocar sempre que o jogo pede (ferramenta de teste); no jogo normal, uma vez por aparelho. */
    get openingSeen() { if (params.get('adm') === '1') return false; try { return !!(storage && storage.getItem(OPENING_STORE)); } catch (_) { return false; } },
    /** Entrada a partir da tela dos planetas: segue para o JOGO (sem abertura). `cont` é a continuação ORIGINAL; ela roda
        quando `extra` (Promise opcional) e, se needWorld, o mundo estiverem prontos — até lá o boot mostra o progresso real. */
    enter(cont, extra, { needWorld = true } = {}) {
      if (!active || this.step !== 'planets') { cont && cont(); return false; }
      this.step = 'world'; this.cont = cont; this.needWorld = needWorld; this.log.push('world');
      if (extra && typeof extra.then === 'function') { this.extraReady = false; extra.then(() => { this.extraReady = true; this.release(); }, () => { this.extraReady = true; this.release(); }); }
      if (!this.release()) { const L = $('loading'); if (L) { L.classList.remove('boot-done'); L.removeAttribute && L.removeAttribute('aria-hidden'); } this.setProgress(this.progress, 'MONTANDO O MUNDO'); }
      return true;
    },
    /** Continuação da entrada assim que o necessário está pronto (sem toque extra: o gesto da entrada já destravou o áudio). */
    release() {
      if (this.step !== 'world' || !this.cont || !this.extraReady || (this.needWorld && !this.worldIsReady)) return false;
      const L = $('loading'); if (L) { L.classList.add('boot-done'); L.setAttribute('aria-hidden', 'true'); }
      const cont = this.cont; this.cont = null; this.log.push('play'); cont(); return true;
    },
    /** O mundo informa: o diálogo com DEUS foi concluído. Só então (e uma única vez) a abertura cobre a preparação restante. */
    opening(cont) {
      if (!active || this.openingSeen || this.step === 'cinematic') { cont && cont(); return false; }
      this.step = 'cinematic'; this.entered = false; this.cont = cont; this.log.push('cinematic');
      try { storage && storage.setItem(OPENING_STORE, '1'); } catch (_) {}
      const C = $('cine'); if (C) { C.hidden = false; C.dataset.state = 'loading'; C.classList.remove('cine-leaving'); }
      this.setProgress(this.progress, this.worldIsReady ? 'O MUNDO ESTÁ PRONTO' : 'MONTANDO O MUNDO');
      Promise.resolve(this.preload()).then(m => { if (m && this.step === 'cinematic' && C && !this.player) this.player = m.startLoadingCinematic({ host: C, build }); });
      this.check(); return true;
    },
    /** O mundo confirmou prontidão real (texturas enviadas e shaders preparados). */
    worldReady() { if (this.worldIsReady) return; this.worldIsReady = true; this.log.push('worldReady'); this.setProgress(100, this.step === 'boot' ? 'PRONTO' : 'O MUNDO ESTÁ PRONTO'); this.release(); this.check(); },
    check() {
      if (this.step !== 'cinematic' || !this.worldIsReady) return false;
      const C = $('cine'); if (!C || C.dataset.state === 'ready' || C.dataset.state === 'entering') return false;
      C.dataset.state = 'ready'; const b = $('cine-enter'); if (b) { b.hidden = false; try { b.focus({ preventScroll: true }); } catch (_) {} }
      const lb = $('cine-progress-label'); if (lb) lb.textContent = 'PRONTO';
      this.log.push('ready'); if (autoEnter) this.go();
      return true;
    },
    /** pointerdown dentro da abertura já pronta: arma a entrada para o pointerup seguinte. */
    arm(e) { const C = $('cine'); this.armed = !!(C && C.dataset.state === 'ready' && this.step === 'cinematic'); return this.armed; },
    /** Toque/clique/tecla do jogador. Antes do READY não faz nada; depois, entra uma única vez. */
    go(e) {
      if (this.step !== 'cinematic' || this.entered) return false;
      const C = $('cine'); if (!C || C.dataset.state !== 'ready') return false;
      if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return false;
      // um toque precisa COMEÇAR na abertura já pronta: o mesmo gesto que abriu a etapa (pointerdown no planeta) não entra
      if (e && e.type === 'pointerup' && !this.armed) return false;
      if (e && e.preventDefault) e.preventDefault();
      this.entered = true; this.step = 'world'; C.dataset.state = 'entering'; const b = $('cine-enter'); if (b) b.hidden = true;
      C.classList.add('cine-leaving'); this.log.push('enter');
      const cont = this.cont; this.cont = null; if (cont) cont(); // ainda dentro do gesto do jogador: o áudio destrava
      return true;
    }
  };
  return flow;
}
