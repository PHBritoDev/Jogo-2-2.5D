import {createUsuraScore} from './greed-ultimate-audio3d.js';
/**
 * MOD 186 — Áudio procedural do mundo 3D (Web Audio, sem arquivos novos).
 * Ambiente (vento, folhas, grilos/pássaros, água, portal) e efeitos (passos por superfície,
 * espada, impacto, dano, magias). Inicia só após o primeiro toque/tecla (política de autoplay
 * do celular), pausa quando a aba some e guarda os volumes do jogador.
 */
import { createSampleBank } from './audio-banco3d.js';
import { criaTrilha } from './trilha3d.js';
const STORE_KEY = 'seven-sins-3d-audio';
/* Mod 378 — identidade sonora de combate DEFINITIVA dos 6 combatentes (protagonista, VHAZRAEL, VORGAZHEK, ZAR'KHAEL,
   VÉRAXION, Ganância): corte, corte pesado, contato e dash com variações próprias (audio/sfx/cb_*), ligados aos eventos reais.
   Ganho por família (as variações já vêm niveladas em loudness); o procedural antigo só toca se a amostra ainda não decodificou. */
export const COMBAT_GAIN = Object.freeze({ swing: .82, heavy: .9, hit: .9, dash: .72 });
export const COMBAT_COOLDOWN = .07; // s por evento e combatente: nunca "metralha" o mesmo som
export const COMBATANTS = Object.freeze(['prota', 'vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'greed']);
/** Música adaptativa (resequenciamento horizontal): nível de intensidade da luta → seção da faixa em loop. As seções foram
 *  compostas contínuas e em compassos inteiros; subir de nível só move a janela de loop, então a troca acontece no fim da
 *  seção atual (fronteira de compasso), sem corte nem crossfade no meio de uma nota. */
export function musicWindow(asset, level) {
  const S = asset && asset.secoes_s; if (!S) return null;
  const k = level >= 3 ? 'climax' : level >= 2 ? 'escalada' : 'duelo'; const w = S[k]; return w ? { start: w[0], end: w[1], secao: k } : null;
}
/* Mod 386 — ambiente e passos refeitos a pedido do criador (o procedural genérico de vento/folhas/grilos/pássaros foi
   removido). Princípios (pesquisa: prática de áudio de jogos): camadas LONGAS e lisas sem detalhes reconhecíveis (~51 s,
   loop sem costura) + eventos pontuais aleatórios em tempo, pan e volume (pássaros, folhas, coruja, tronco, gotas); passos
   com 7–10 variações por superfície, sem repetir as últimas, ±4 % de altura e ±1,5 dB, no ritmo REAL do pé (pisada da
   animação) — nunca "metralhando"; ambiente abaixa sob combate; trilha de exploração esparsa com longos silêncios. */
export const STEP_GAIN = Object.freeze({ walk: .34, run: .5 });
/** Comprimento da passada (m) pela velocidade: andar 2,8 m/s → 0,7 m; correr 6,8 m/s → ~1,66 m (≈ 4 passos/s, não 10). */
export function stepStride(speed) { return Math.max(.62, Math.min(1.75, .7 + (speed - 2.8) * .24)); }
/** Superfície do passo → evento do banco. stone = rua/escada/salão; wood = interiores de madeira. */
export function stepEvent(s) {
  const b = s.biome;
  if (s.surface === 'water') return 'step:water';
  if (s.surface === 'wood') return 'step:wood';
  if (s.surface === 'stone') return 'step:path';
  if (b === 'cinzas' || b === 'vulcao') return 'step:ash';
  if (b === 'serra') return 'step:snow';
  if (s.surface === 'path') return b === 'cidade' ? 'step:path' : 'step:dirt';
  return 'step:grass';
}
/** Intervalo até o próximo evento pontual (s): aleatório, mais raro quando o contexto é fraco. */
export function spotGap(kind, k = 1, rnd = Math.random) {
  const r = { bird: [6, 16], owl: [38, 90], leaves: [14, 34], creak: [45, 100], drip: [.9, 4] }[kind] || [10, 20];
  return (r[0] + rnd() * (r[1] - r[0])) / Math.max(.25, k);
}
export function combatantKey(kind) { return kind === 'greedA' || kind === 'greedB' ? 'greed' : kind || ''; }

export function createWorldAudio() {
  let ctx = null, master = null, ambBus = null, sfxBus = null, musicBus = null, musicLp = null, trilha = null, music = null, noiseBuf = null, ready = false;
  let cinematicGain=1,usuraScore=null;
  let pausedByGame=false;
  const cueAt = new Map(); let combatLoaded = false;
  const settings = { ambient: .7, sfx: .8, music: .55, muted: false };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (_) {}
  const layers = {};
  let bank = null; // missão combate/áudio: banco de amostras reais (audio-banco3d.js); o procedural fica só de reserva
  let stepDistance = 0, lastStepAt = 0, plantSeen = -1e9, stepPan = 1, caveVerb = null, caveSend = null;
  const spotAt = { bird: 3, owl: 25, leaves: 8, creak: 30, drip: 1 }; let duckK = 1;

  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (_) {} }
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : cinematicGain, t, .08);
    ambBus.gain.setTargetAtTime(settings.ambient, t, .1);
    if (musicBus) musicBus.gain.setTargetAtTime(settings.music, t, .2);
    sfxBus.gain.setTargetAtTime(settings.sfx, t, .05);
  }
  function makeNoise() {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .55 + b * 2.2; }
    return buf;
  }
  function loopNoise(filterType, freq, q, out) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true; src.loopStart = Math.random();
    const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(out); src.start(0, Math.random() * 1.5);
    return { src, f, g };
  }
  function unlock() {
    if (ready) { if (!pausedByGame && !document.hidden && ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (_) { return; }
    master = ctx.createGain(); master.connect(ctx.destination);
    // Compressor suave evita picos quando vários efeitos coincidem.
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    ambBus = ctx.createGain(); sfxBus = ctx.createGain(); ambBus.connect(comp); sfxBus.connect(comp);
    musicBus = ctx.createGain(); music = createMusic();
    // Mod 471: pouca vida abafa a música (some o agudo) em vez de gritar mais alto
    musicLp = ctx.createBiquadFilter(); musicLp.type = 'lowpass'; musicLp.frequency.value = 18000; musicBus.connect(musicLp); musicLp.connect(comp);
    noiseBuf = makeNoise();
    try { bank = createSampleBank(ctx); bank.preload((ev, a) => a.categoria !== 'ambiente' && a.categoria !== 'clima' && a.categoria !== 'trilha_exploracao' && a.categoria !== 'trilha471' && a.categoria !== 'musica' && a.categoria !== 'combate378'); trilha = criaTrilha(ctx, bank, musicBus); } catch (_) { bank = trilha = null; }
    // Mod 386: vento, folhas, lago, rio, cachoeira, chuva e tom de caverna procedurais REMOVIDOS (ruído filtrado genérico);
    // agora só as camadas gravadas do banco (amb:*), que entram em fade quando decodificam.
    // Zumbido grave do portal (duas senoides levemente desafinadas).
    const hum = ctx.createGain(); hum.gain.value = 0; hum.connect(ambBus);
    for (const [fr, det] of [[55, 0], [82.4, 4], [110, -6]]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr; o.detune.value = det; const g = ctx.createGain(); g.gain.value = fr === 55 ? .55 : .22; o.connect(g); g.connect(hum); o.start(); }
    layers.portal = { g: hum };
    // Caverna C4 — eco por câmara: resposta de sala procedural (ruído com decaimento de 2,6 s, sem arquivo de áudio).
    // Passos, golpes e gotas vão à sala por um envio cujo nível segue o tamanho da câmara. Fora da caverna o envio é 0.
    try { const n = Math.floor(ctx.sampleRate * 2.6), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1); } }
      caveVerb = ctx.createConvolver(); caveVerb.buffer = ir; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      caveSend = ctx.createGain(); caveSend.gain.value = 0; sfxBus.connect(caveSend); ambBus.connect(caveSend); caveSend.connect(lp); lp.connect(caveVerb); caveVerb.connect(comp);
    } catch (_) { caveVerb = caveSend = null; }
    // MOD 208 — multidão do coliseu: murmúrio de vozes (ruído em banda de fala com leve vibrato).
    layers.cart = loopNoise('lowpass', 150, .8, sfxBus); layers.cartHi = loopNoise('bandpass', 900, 4, sfxBus); // MOD 291: rodas na terra + madeira rangendo
    layers.crowd = loopNoise('bandpass', 620, .55, ambBus); layers.crowdHi = loopNoise('bandpass', 1500, 1.2, ambBus);
    ready = true; applyVolumes();
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (!pausedByGame) ctx.resume(); });
    if (pausedByGame || document.hidden) ctx.suspend();
  }
  /* MOD 194 — trilha procedural própria (sem amostras de outras obras): exploração em pad modal (ré dórico,
     calma de dia, mais grave à noite) e combate com tambores graves e ostinato; troca com fade, sem sobrepor loops. */
  function createMusic() {
    const explore = ctx.createGain(), combat = ctx.createGain(); explore.gain.value = 0; combat.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; explore.connect(lp); lp.connect(musicBus); combat.connect(musicBus);
    const chords = [[146.8, 220, 261.6, 349.2], [130.8, 196, 261.6, 329.6], [116.5, 174.6, 233.1, 293.7], [130.8, 196, 246.9, 329.6]];
    let chordAt = 0, chordIdx = 0, beatAt = 0, beat = 0, mode = 'explore';
    function pad(freqs, dur) {
      const t = ctx.currentTime;
      for (const f of freqs) for (const det of [-6, 5]) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = det;
        o.connect(g); g.connect(explore); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.022, t + dur * .35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.05); o.start(t); o.stop(t + dur * 1.1);
      }
      // Sino distante, esparso.
      if (Math.random() < .55) { const f = freqs[1 + (Math.random() * 3 | 0)] * 2; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(explore); g.gain.setValueAtTime(0.0001, t + 1.2); g.gain.exponentialRampToValueAtTime(.03, t + 1.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5); o.start(t + 1.2); o.stop(t + 4.6); }
    }
    function drum(t, f0, peak) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .45, t + .25); o.connect(g); g.connect(combat); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + .4); o.start(t); o.stop(t + .45); }
    function pluck(t, f) { const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; o.type = 'sawtooth'; o.frequency.value = f; o.connect(fl); fl.connect(g); g.connect(combat); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + .22); o.start(t); o.stop(t + .25); }
    return {
      set(next, night) {
        if (next !== mode) { mode = next; }
        const t = ctx.currentTime;
        explore.gain.setTargetAtTime(mode === 'explore' ? .9 : mode === 'silent' ? 0 : .15, t, 1.2);
        combat.gain.setTargetAtTime(mode === 'combat' ? .9 : 0, t, mode === 'combat' ? .5 : 1.4);
        lp.frequency.setTargetAtTime(night > .5 ? 800 : 1500, t, 2);
      },
      tick(dt, night) {
        const t = ctx.currentTime;
        if (mode === 'silent') {
          // Não sintetizar pads inaudíveis em cenas silenciosas; retomar sem atraso ao sair.
          chordAt = t;
        } else if (t >= chordAt) { const c = chords[chordIdx++ % chords.length]; pad(night > .5 ? c.map(f => f * .75) : c, 7.5); chordAt = t + 7.5; }
        if (mode === 'combat' && t >= beatAt) {
          const step = .2, b = beat++ % 16;
          if (b % 4 === 0) drum(t + .02, 70, .5); if (b === 6 || b === 14) drum(t + .02, 95, .28);
          if (b % 2 === 0) pluck(t + .02, [146.8, 174.6, 146.8, 196, 146.8, 174.6, 220, 196][(b / 2) % 8]);
          beatAt = t + step;
        } else if (mode !== 'combat') beatAt = t;
      }
    };
  }
  function env(g, t, a, peak, dec) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function burst(type, freq, q, peak, dur, bus = sfxBus, sweepTo = 0, delay = 0) {
    const t = ctx.currentTime + delay, src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain(); src.connect(f); f.connect(g); g.connect(bus);
    // O buffer de ruído dura 2 s: repetir evita truncar explosões longas ou iniciadas perto do fim.
    // A duração continua sendo limitada por stop(); não são criados buffers adicionais.
    src.loop = true;
    env(g, t, Math.min(.012, dur * .2), peak, dur); src.start(t, Math.random() * 1.6); src.stop(t + dur + .05);
  }
  function tone(type, f0, f1, peak, dur, bus = sfxBus, delay = 0) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); o.connect(g); g.connect(bus); env(g, t, .008, peak, dur); o.start(t); o.stop(t + dur + .05);
  }
  /** Nota longa com ataque lento (coro/pad), para cenas. */
  function pad(f, peak, attack, hold, rel, delay = 0, type = 'sine', detune = 0) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(g); g.connect(sfxBus);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + rel);
    o.start(t); o.stop(t + attack + hold + rel + .05);
  }
  /** Mod 386 — passos: disparados pela PISADA real da animação (s.footPlant, pé que desce e volta a subir); sem esqueleto,
      pela passada que cresce com a velocidade. Nada durante o dash (ele tem som próprio). Sem amostra pronta: silêncio. */
  function stepsOnly(dt, s) {
    const now = performance.now();
    if (!s.grounded || s.dash || s.montado || !(s.speed > .4)) { stepDistance = stepStride(s.speed || 2.8) * .55; return; }
    let fire = false;
    if (s.footPlant) { fire = true; plantSeen = now; stepDistance = 0; }
    else if (now - plantSeen > 900) { stepDistance += s.speed * dt; if (stepDistance >= stepStride(s.speed)) { stepDistance = 0; fire = true; } }
    if (!fire || now - lastStepAt < 170 || !bank) return;
    lastStepAt = now; const run = s.speed > 5; stepPan = -stepPan;
    bank.play(stepEvent(s), sfxBus, { gain: (run ? STEP_GAIN.run : STEP_GAIN.walk) * (.84 + Math.random() * .16), rate: run ? 1.03 : 1, pan: stepPan * .06 });
  }
  /** Evento pontual do ambiente (pássaro, folhas, coruja, tronco, gota): pan, volume e altura sorteados. */
  function spot(ev, gain, pan = (Math.random() * 2 - 1) * .75) { return !!(bank && bank.play(ev, ambBus, { gain: gain * duckK, pan, rate: .97 + Math.random() * .06 })); }
  /** Mod 485 — casco do cavalo: o passo do mesmo chão, mais grave e seco; k = velocidade 0..1. */
  function casco(s, k, pan, perto = 1) {
    if (!ready || !bank || perto <= 0) return;
    bank.play(stepEvent(s), sfxBus, { gain: (.26 + .2 * k) * perto * (.82 + Math.random() * .18), rate: .66 + Math.random() * .07, pan });
  }
  /** Assobio curto para chamar o cavalo: sobe e desce, com um pouco de ar. */
  function assobio() { if (!ready) return; tone('sine', 1250, 2050, .03, .2); burst('bandpass', 1700, 9, .02, .2, sfxBus, 2100); tone('sine', 2050, 1500, .026, .24, sfxBus, .2); }
  /** Mod 505 — relincho: guincho trêmulo que desce, com sopro no fim. */
  function relincho(perto = 1, pan = 0) { if (!ready || perto <= 0) return; const g = .05 * perto; for (let i = 0; i < 9; i++) { const f = 1150 - i * 72 + (i % 2 ? 130 : -60); tone('sawtooth', f, f * .92, g * (.35 + .65 * Math.sin(Math.PI * (i + 1) / 10)) * .55, .1, sfxBus, i * .075); tone('triangle', f * .5, f * .47, g * .6, .1, sfxBus, i * .075); } burst('bandpass', 900, 1.2, g * .8, .32, sfxBus, 420, .66); }
  /** O cavalo solta o ar pelo nariz, calmo. */
  function sopro() { if (!ready) return; burst('bandpass', 520, .9, .05, .42, sfxBus, 260); burst('lowpass', 300, 1, .03, .3, sfxBus, 160, .12); }
  /** Mod 378: som do evento real de um combatente (swing/heavy/hit/dash). false = sem amostra pronta (o chamador usa o procedural). */
  function cue(kind, who, { when = 0, gain = 1, pan = 0, rate } = {}) {
    if (!ready || !bank) return false; const ev = 'cb:' + kind + ':' + who; if (!bank.has(ev)) return false;
    const now = ctx.currentTime + when, last = cueAt.get(ev); if (last !== undefined && Math.abs(now - last) < COMBAT_COOLDOWN) return true;
    if (!bank.play(ev, sfxBus, { gain: (COMBAT_GAIN[kind] || .85) * gain, when, pan, ...(rate ? { rate } : {}) })) return false; cueAt.set(ev, now); return true;
  }
  /* Mod 467: o mesmo corte com o tom e a assinatura de cada espada da loja (fogo, bater de asas, corte que volta, metal claro). */
  const TOM_ESPADA = { aurora: .82, vigilia: 1.2, quantum: 1.05, sakura: 1.12, celeste: .93 };
  const VOZ_ESPADA = {
    aurora: (n, f) => burst('lowpass', f ? 520 : 760, .6, f ? .2 : .11, f ? .5 : .3, sfxBus, 180),
    vigilia: () => { for (let i = 0; i < 3; i++) burst('bandpass', 1500 - i * 260, 1.6, .045, .05, sfxBus, 700, i * .045); },
    quantum: (n, f) => burst('bandpass', 3400, 3, f ? .09 : .055, .16, sfxBus, 900, .2),
    sakura: (n, f) => { const b = [880, 988, 1175, 1319, 1568][Math.abs(n) % 5]; tone('sine', b, b * .998, f ? .05 : .024, f ? 1 : .5); burst('highpass', 5200, .7, f ? .05 : .028, f ? .5 : .28, sfxBus, 2600, .06); },
    celeste: (n, f) => { const b = [659, 784, 988][Math.abs(n) % 3]; tone('sine', b, b, f ? .07 : .035, f ? 1.1 : .55); tone('sine', b * 2.76, b * 2.74, .014, .35); },
  };
  return {
    unlock,
    cue,
    casco,
    assobio, relincho, sopro,

    usura(phase){if(ready){usuraScore??=createUsuraScore(ctx,sfxBus);usuraScore.beat(phase);}},
    setCinematicGain(value){cinematicGain=Math.max(0,Math.min(1,value));applyVolumes();},
    get settings() { return { ...settings }; },
    get state() { return ctx ? ctx.state : 'locked'; },
    setVolume(kind, value) { if (kind in settings) { settings[kind] = kind === 'muted' ? !!value : Math.max(0, Math.min(1, Number(value) || 0)); save(); applyVolumes(); } },
    /** Chamado a cada quadro com o estado do mundo. */
    update(dt, s) {
      if (!ready || ctx.state !== 'running') return;
      const t = ctx.currentTime, night = s.night || 0;
      // Mod 378: sons de combate dos 6 combatentes só baixam/decodificam quando a luta começa (não pesam no carregamento do mundo)
      if (bank && bank.ready && !combatLoaded && (s.music === 'combat' || s.dimension)) { combatLoaded = true; bank.preload((ev, a) => a.categoria === 'combate378'); }
      // missão áudio: trilha REAL de batalha por dimensão de Bispo (audio/musica); onde existe, a música sintética se cala
      let realMusic = false;
      // Mod 378: trilha de batalha por dimensão (4 Bispos + Ganância), uma de cada vez; a janela de loop segue a intensidade da luta
      if (bank && bank.ready) for (const k of ['bishop1', 'bishop2', 'bishop3', 'bishop4', 'greed']) { const on = s.dimension === k, ev = 'mus:' + k; if (!bank.has(ev)) continue; if (bank.loop(ev, musicBus, on ? .9 : 0, { release: true, window: on ? (a => musicWindow(a, s.musicLevel || 0)) : null }) && on) realMusic = true; }
      // Mod 386: os pads sintéticos de exploração saíram (genéricos); a exploração usa a trilha gravada com longos silêncios.
      // O combate fora das dimensões mantém a percussão procedural (som de batalha preservado).
      // Mod 471: o diretor escolhe a faixa do menu, da loja, das memórias, das lutas de campo e de cada região (trilha3d.js)
      if (trilha && bank.ready) { if (trilha.tick(dt, s)) realMusic = true; }
      if (musicLp) musicLp.frequency.setTargetAtTime(s.vida > 0 && s.vida < .25 ? 900 : 18000, t, .7);
      if (music) { music.set(realMusic ? 'silent' : (!s.music || s.music === 'explore') && !s.perigo ? 'silent' : s.music === 'silent' ? 'silent' : 'combat', night); music.tick(dt, night); }
      const cv = s.cave || null, outdoor = !s.dimension, combat = s.music === 'combat' || s.perigo > 0 || !!s.dimension;
      // ambiente abaixa sob combate/dimensão (o ouvido descansa e o combate fica legível)
      duckK += ((combat ? .55 : 1) - duckK) * Math.min(1, dt * 1.5);
      const height = Math.max(0, s.altitude || 0), forest = Math.max(0, Math.min(1, s.forest || 0));
      const falls = Math.pow(Math.max(0, 1 - (s.fallsDistance ?? 999) / 44), 1.6);
      const river = Math.pow(Math.max(0, 1 - (s.riverDistance ?? 99) / 24), 1.4), ford = Math.max(0, Math.min(1, s.fordNear || 0));
      const pond = Math.max(0, 1 - (s.pondDistance || 99) / 26);
      layers.portal.g.gain.setTargetAtTime(.09 * Math.max(0, 1 - (s.portalDistance || 99) / 30) * (s.portalReady ? 1.6 : 1), t, .5);
      // Camadas gravadas por bioma (audio/amb, ~51 s sem costura). Caverna: sem pássaros, grilos nem folhas.
      if (bank && bank.ready) {
        const b = s.biome || null, dim = s.dimension || null, open = cv ? 0 : 1, D = duckK;
        const green = outdoor && (b === 'vale' || b === 'prado' || b === 'floresta') ? 1 : 0, woods = b === 'floresta' ? 1 : Math.max(.35, forest), L = (ev, lv) => bank.loop(ev, ambBus, lv * D);
        L('amb:forestDay', .8 * green * woods * (1 - night) * open); L('amb:meadow', .75 * green * (1 - woods) * (1 - night) * open);
        L('amb:forestNight', .55 * green * night * open * Math.max(.35, s.insects ?? 1));
        L('amb:wind', outdoor ? (b === 'serra' ? .8 : b === 'abismo' ? .3 : .12 + Math.min(.15, height * .01)) * open : 0);
        L('amb:river', Math.max(.9 * river * (1 + .25 * ford), .35 * pond)); L('amb:falls', 1 * falls);
        L('amb:volcano', outdoor && b === 'vulcao' ? .8 * open : 0); L('amb:ash', outdoor && b === 'cinzas' ? .7 * open : 0);
        L('amb:village', outdoor && b === 'cidade' ? .75 * (1 - night) * open : 0); L('amb:villageNight', outdoor && b === 'cidade' ? .6 * night * open : 0);
        L('amb:abyss', outdoor && b === 'abismo' ? .8 : 0); L('amb:cave', cv ? .7 + .25 * (cv.room || 0) : 0); L('amb:dim:bishop1', dim === 'bishop1' ? .5 : 0);
      }
      if (caveSend) caveSend.gain.setTargetAtTime(cv ? .16 + .34 * cv.room : 0, t, .5);
      // eventos pontuais: tempo, pan, volume e altura sorteados (nada de pulso regular)
      for (const k in spotAt) spotAt[k] -= dt;
      if (cv) { const dk = Math.max(.15, cv.drip || 0); if (spotAt.drip <= 0) { spotAt.drip = spotGap('drip', dk); spot('spot:drip', .22 * (.4 + .6 * dk)); }
        return stepsOnly(dt, s); }
      const greenOut = outdoor && (s.biome === 'vale' || s.biome === 'prado' || s.biome === 'floresta');
      if (greenOut && night < .45 && spotAt.bird <= 0) { spotAt.bird = spotGap('bird', .7 + .6 * forest); spot('spot:bird', (.18 + Math.random() * .16) * (1 - night)); }
      if (greenOut && night > .6 && forest > .2 && spotAt.owl <= 0) { spotAt.owl = spotGap('owl'); spot('spot:owl', .2 * night); }
      if (outdoor && forest > .25 && spotAt.leaves <= 0) { spotAt.leaves = spotGap('leaves', forest); spot('spot:leaves', .22 * forest); }
      if (outdoor && forest > .4 && spotAt.creak <= 0) { spotAt.creak = spotGap('creak', forest); spot('spot:creak', .15); }
      stepsOnly(dt, s);
    },
    swing(step=0, sword='', heavy=false) { if (!ready) return; const voz = VOZ_ESPADA[sword]; if (voz) voz(step, heavy); const tom = TOM_ESPADA[sword]; if (heavy && cue('heavy', 'prota', { rate: tom }) || cue('swing', 'prota', { rate: tom })) return; if (bank && bank.play('swing:' + (Math.abs(step) % 3), sfxBus, { gain: .85, rate: sword === 'aurora' ? .9 : 1 })) return; const n=Math.abs(step)%3, dark=sword==='aurora'?.82:1; burst('bandpass', [700,920,540][n]*dark, 1.4, [.16,.13,.20][n], .2, sfxBus, [2600,3100,2100][n]*dark); },
    /** Mod 316 — bando de pássaros passando (chamado pelo sistema de pássaros quando um bando cruza perto). */
    /** Mod 316 — bando de pássaros passando perto (Mod 386: dois cantos gravados com pan oposto, sem tons sintéticos). */
    flock(level = 1) { if (!ready) return; const p = Math.random() < .5 ? -1 : 1; spot('spot:bird', .3 * level, .6 * p); setTimeout(() => ready && spot('spot:bird', .24 * level, -.5 * p), 260 + Math.random() * 300); },
    hit() { if (!ready) return; if (bank && bank.play('hit', sfxBus)) return; tone('sine', 150, 48, .38, .18); burst('lowpass', 1800, .7, .22, .08); },
    energyImpact(strength=1) { if(!ready)return;const k=Math.max(.2,Math.min(1,strength));tone('sine',90,32,.28*k,.4);burst('lowpass',850,.65,.18*k,.22,sfxBus,180); },
    hurt() { if (!ready) return; if (bank && bank.play('hurt', sfxBus)) return; tone('triangle', 110, 70, .26, .22); burst('bandpass', 500, .9, .16, .14); },
    whoosh() { if (!ready) return; if (bank && bank.play('whoosh', sfxBus, { gain: .8 })) return; burst('bandpass', 400, .8, .12, .26, sfxBus, 1300); },
    land() { if (!ready) return; if (bank && bank.play('land', sfxBus, { gain: .7 })) return; burst('lowpass', 420, .6, .16, .12); },
    magic(kind) {
      if (!ready) return;
      const roots = { magic: 523.3, magic2: 440, magic3: 349.2, ultimate: 261.6 }, r = roots[kind] || 440;
      [1, 1.5, 2, 2.52].forEach((m, i) => tone('sine', r * m, r * m * 1.01, .07, .7 + i * .12, sfxBus, i * .045));
      burst('highpass', 4000, .5, .06, .5);
      if (kind === 'ultimate') tone('sawtooth', 65, 40, .12, 1.2);
    },
    /** Pausa todo o som enquanto a dimensão do Bispo está aberta por cima do mundo. */
    pause(on) { pausedByGame=!!on; if (!ctx) return; if (pausedByGame || document.hidden) ctx.suspend(); else ctx.resume(); },
    portalEnter() { if (!ready) return; tone('sine', 220, 55, .2, 1.4); burst('bandpass', 300, .6, .18, 1.3, sfxBus, 3000); },
    shieldUp() { if (!ready) return; tone('sine', 660, 990, .05, .18); },
    /** Mod 506: volante com corrente, comporta de ferro caindo e fechadura. */
    corrente() { if (!ready) return; for (let i = 0; i < 6; i++) { burst('bandpass', 1500 + (i % 3) * 420, 5, .12, .06, sfxBus, 0, i * .085); tone('triangle', 520 - i * 22, 410 - i * 20, .05, .07, sfxBus, i * .085); } },
    comporta() { if (!ready) return; burst('lowpass', 420, .9, .34, .5, sfxBus, 90); tone('sine', 92, 38, .3, .6); [212, 318, 531].forEach((f, i) => tone('triangle', f, f * .985, .07, .8 - i * .15, sfxBus, .03)); burst('highpass', 3200, .6, .06, 1.1, sfxBus, 900, .15); },
    cadeado(k = 1) { if (!ready) return; burst('bandpass', 2600, 6, .16 * k, .05); burst('bandpass', 1700, 6, .2 * k, .07, sfxBus, 0, .13); tone('triangle', 640, 480, .08 * k, .12, sfxBus, .13); },
    block() { if (!ready) return; if (bank && bank.play('block', sfxBus)) return; tone('triangle', 320, 180, .2, .16); burst('bandpass', 2400, 2, .14, .1); },
    parry() { if (!ready) return; if (bank && bank.play('parry', sfxBus)) return; [1318, 1760, 2637].forEach((f, i) => tone('sine', f, f * 1.02, .11, .5, sfxBus, i * .03)); burst('highpass', 5000, .7, .12, .25); },
    lockOn() { if (!ready) return; if (bank && bank.play('lockOn', sfxBus, { gain: .35 })) return; tone('sine', 880, 1320, .06, .12); },
    /* missão combate/áudio: eventos novos com amostra própria (sem procedural antigo correspondente) */
    jump() { if (!ready) return; if (!(bank && bank.play('jump', sfxBus, { gain: .7 }))) burst('bandpass', 400, .8, .12, .26, sfxBus, 1300); },
    /* MOD 394 — água: respingo (mergulho) e braçada, só ruído filtrado (nenhum arquivo novo) */
    splash(k = .6) { if (!ready) return; const g = Math.max(.15, Math.min(1, k)); burst('lowpass', 900 + 900 * g, .7, .34 * g, .5 + .5 * g, sfxBus, 260); burst('bandpass', 2600, 1.1, .12 * g, .32 + .3 * g, sfxBus, 900); tone('sine', 120, 52, .18 * g, .3); },
    // MOD 394: verme de areia — tremor surdo por baixo da areia e rugido grave ao sair
    wormRumble(k = .6) { if (!ready) return; burst('lowpass', 160, .8, .3 * k, 1.6, sfxBus, 60); tone('sine', 46, 32, .26 * k, 1.5); },
    wormRoar(k = 1) { if (!ready) return; burst('lowpass', 700, .9, .32 * k, 1.9, sfxBus, 140); tone('sawtooth', 92, 48, .14 * k, 1.8); tone('sawtooth', 61, 38, .12 * k, 2.1, sfxBus, .1); burst('bandpass', 1900, 1.2, .1 * k, .9, sfxBus, 500); },
    wormBurst(k = 1) { if (!ready) return; burst('lowpass', 1400, .7, .42 * k, 1.1, sfxBus, 120); tone('sine', 70, 28, .3 * k, .9); },
    stroke(k = .5) { if (!ready) return; burst('bandpass', 1100 + Math.random() * 500, 1.4, .05 * k, .34, sfxBus, 520); },
    bodyFall() { if (ready && bank) bank.play('death', sfxBus, { gain: .8 }); },
    /** Mod 471: o menu não chama update(); aqui só a trilha anda. */
    menu(dt, cena = 'menu') { if (ready && ctx.state === 'running' && trilha && bank.ready) trilha.tick(dt, cena === 'menu' ? { menu: true } : { music: 'silent' }); },
    trilhaEstado() { return trilha ? trilha.estado : null; },
    bankStats() { return bank ? bank.stats() : null; },
    /** Chuva do Ato II (0..1): chiado agudo + rumor grave. */
    /** MOD 208 — torcida do coliseu (0..1): murmúrio contínuo; roar() é a explosão de gritos pedindo morte. */
    /** MOD 291 — carroça de Teren: rolamento grave das rodas e rangido de madeira (0 = parada). */
    setCart(level) { if (!ready || !layers.cart) return; const t = ctx.currentTime, k = Math.max(0, Math.min(1, level)); layers.cart.g.gain.setTargetAtTime(.34 * k, t, .5); layers.cartHi.g.gain.setTargetAtTime(.05 * k, t, .6); if (k > 0) layers.cartHi.f.frequency.setTargetAtTime(760 + Math.random() * 260, t, .3); },
    setCrowd(level) { if (!ready || !layers.crowd) return; const t = ctx.currentTime; layers.crowd.g.gain.setTargetAtTime(.26 * level, t, .6); layers.crowdHi.g.gain.setTargetAtTime(.09 * level, t, .6); layers.crowd.f.frequency.setTargetAtTime(560 + Math.random() * 160, t, .5); },
    roar() { if (!ready) return; burst('bandpass', 700, .5, .3, 1.8, ambBus, 260); burst('bandpass', 1400, .9, .14, 1.5, ambBus, 500); [0, .35, .7].forEach(d => tone('sawtooth', 140 + Math.random() * 30, 120, .03, .3, ambBus, d)); },
    setRain(level) { if (!ready || !bank) return; bank.loop('amb:rain', ambBus, .9 * Math.max(0, level)); }, // Mod 386: só a chuva gravada (sem chiado sintético)
    thunder() { if (!ready) return; if (bank && bank.play('thunder', sfxBus, { gain: .9, when: .4 + Math.random() * 1.2 })) return; const t = ctx.currentTime + .4 + Math.random() * 1.2; const src = ctx.createBufferSource(); src.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(70, t + 2.6); const g = ctx.createGain(); src.connect(f); f.connect(g); g.connect(ambBus); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.55, t + .08); g.gain.exponentialRampToValueAtTime(0.0001, t + 3); src.loop = true; src.start(t); src.stop(t + 3.1); },
    /** MOD 203 — coro celeste (acorde maior com leve desafinação) para o prólogo no céu. */
    celestial() { if (!ready) return; [[261.6, 0], [329.6, .4], [392, .8], [523.3, 1.4], [659.3, 2.2]].forEach(([f, d]) => { pad(f, .045, 1.6, 4.5, 3, d); pad(f * 1.003, .03, 1.8, 4.5, 3, d + .05, 'triangle', 6); }); },
    /** Asas que se desfazem: brilho descendente. */
    dissolve() { if (!ready) return; if (bank && bank.play('dissolve', sfxBus, { gain: .8 })) return; for (let i = 0; i < 9; i++) tone('sine', 2093 - i * 140, 1046 - i * 60, .035, .9, sfxBus, i * .12); burst('highpass', 6000, .5, .05, 2.2); },
    /** Novo capítulo ("Ato 1"): tambor grave, acorde que cresce e um brilho no fim. */
    chapter() { if (!ready) return; tone('sine', 110, 42, .5, 1.6); burst('lowpass', 180, .8, .35, 1.4); [146.8, 220, 293.7, 440].forEach((f, i) => pad(f, .06, 1.1, 1.2, 1.6, .15 + i * .05, i % 2 ? 'triangle' : 'sine')); [1174.7, 1568, 2349].forEach((f, i) => tone('sine', f, 0, .04, 1.2, sfxBus, 1.3 + i * .08)); },
    /** MOD 204 — som de descoberta/conquista (chegada a uma cidade, algo novo): fanfarra curta de metais e sino. */
    discovery() { if (!ready) return; [[392, 0], [523.3, .18], [659.3, .36], [784, .54]].forEach(([f, d]) => { tone('sawtooth', f, f * 1.002, .035, .55, sfxBus, d); tone('sine', f * 2, 0, .03, .7, sfxBus, d); }); pad(523.3, .05, .5, .9, 1.4, .7); pad(659.3, .04, .5, .9, 1.4, .72, 'triangle'); pad(784, .035, .5, .9, 1.4, .74); tone('sine', 1568, 0, .05, 1.8, sfxBus, 1.1); },
    /** Saco de moedas trocando de mão. */
    coins() { if (!ready) return; if (bank && bank.play('coins', sfxBus, { gain: .7 })) return; for (let i = 0; i < 7; i++) tone('triangle', 2600 + Math.random() * 1400, 0, .03, .12, sfxBus, i * .06 + Math.random() * .03); burst('bandpass', 3400, 2, .05, .25); },
    /** Choro de criança ao longe (soluços em glissando, abafados). */
    sob() { if (!ready) return; for (let i = 0; i < 4; i++) { const f = 520 + Math.random() * 80; tone('triangle', f, f * .72, .025, .45, ambBus, i * .55 + Math.random() * .15); } },
    /** Clarão de transformação/possessão: grave descendente e chiado. */
    corrupt() { if (!ready) return; tone('sawtooth', 220, 40, .12, 1.4); burst('bandpass', 260, .7, .2, 1.2, sfxBus, 90); },
    reveal() { if (!ready) return; [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f, 0, .06, .5, sfxBus, i * .09)); },
    /** MOD 210 — ultimates dos chefes: buraco negro (zumbido grave que sobe e sopro sugado), fogo abissal,
     *  e a Supernova da Ganância (carga com coro dissonante, silêncio curto e estrondo longo com brilho). */
    voidCharge() { if (!ready) return; tone('sine', 38, 96, .3, 5.6); tone('sawtooth', 55, 30, .06, 5.2); burst('bandpass', 180, 1.2, .16, 5.5, sfxBus, 1400); pad(110, .04, 1.5, 2.5, 1.5, 0, 'triangle'); pad(116.5, .035, 1.5, 2.5, 1.5, .1, 'triangle'); },
    abyss() { if (!ready) return; burst('lowpass', 420, .7, .22, 1.4, sfxBus, 120); tone('sawtooth', 90, 45, .07, 1.2); },
    /** MOD 237 — poderes sombrios do Enemy1: garras que rasgam o chão, espiral que ruge, juízo que trava e cai. */
    dark(kind) {
      if (!ready) return;
      if (kind === 'claws') { tone('sawtooth', 70, 38, .08, 1.1); burst('lowpass', 300, .7, .16, 1, sfxBus, 90); }
      else if (kind === 'rise') { burst('lowpass', 600, .8, .3, .55, sfxBus, 140); tone('triangle', 120, 55, .14, .5); }
      else if (kind === 'spiral') { burst('bandpass', 380, 1.1, .14, .9, sfxBus, 1500); tone('sawtooth', 110, 220, .05, .9); }
      else if (kind === 'impact') { tone('sine', 120, 40, .3, .5); burst('lowpass', 1400, .7, .24, .4); }
      else if (kind === 'judgment') { pad(98, .04, .4, 1.2, .6, 0, 'sawtooth'); pad(103.8, .03, .4, 1.2, .6, .05, 'triangle'); }
      else if (kind === 'lock') { tone('sine', 880, 1760, .05, .25); tone('sine', 1320, 2640, .03, .25, sfxBus, .04); }
      else if (kind === 'beam') { burst('highpass', 3000, .6, .14, .35); tone('sawtooth', 300, 60, .08, .4); }
      else if (kind === 'blast') { tone('sine', 62, 24, .5, 1.6); burst('lowpass', 900, .6, .4, 1.3, sfxBus, 80); burst('bandpass', 2600, .9, .1, .7, sfxBus, 500); }
    },
    /** MOD 245 — Enemy3: carga gravitacional grave, rasgo espacial, disparo de espada, aviso elétrico, trovão e impacto.
     *  gain (0..1) vem da distância até o herói; cada chamada varia o tom um pouco para não soar repetido. */
    /** Mod 565 — a lâmina batendo num entalhe da roda do Bispo: osso seco, mais agudo quando corre. */
    entalhe(k = .5) { if (!ready) return; const v = .94 + Math.random() * .12; tone('triangle', (520 + 420 * k) * v, 210, .045 + .03 * (1 - k), .07); burst('bandpass', (2100 + 1500 * k) * v, 3, .05, .05); },
    abyss3(kind, gain = 1) {
      if (!ready) return; const g = Math.max(.05, Math.min(1, gain)), v = .9 + Math.random() * .2;
      if (kind === 'gravity') { tone('sine', 34 * v, 82 * v, .26 * g, 2.1); tone('sawtooth', 52 * v, 30, .05 * g, 1.9); burst('bandpass', 160, 1.3, .12 * g, 1.9, sfxBus, 900); }
      else if (kind === 'storm') { tone('sawtooth', 48 * v, 36, .08 * g, 2.4); burst('lowpass', 300, .7, .22 * g, 2.6, ambBus, 90); burst('highpass', 2600, .8, .04 * g, 2.2, sfxBus, 6000); }
      else if (kind === 'tear') { burst('bandpass', 900 * v, 2.2, .14 * g, .7, sfxBus, 180); tone('triangle', 420 * v, 70, .05 * g, .6); }
      else if (kind === 'warn') { burst('highpass', 5200 * v, 1.4, .05 * g, .28, sfxBus, 9000); tone('square', 1900 * v, 2600, .012 * g, .18); }
      else if (kind === 'thunder') { burst('lowpass', 2400 * v, .6, .3 * g, .45, sfxBus, 120); tone('sine', 90 * v, 30, .22 * g, .6); }
      else if (kind === 'heavy') { burst('lowpass', 1800 * v, .5, .42 * g, .9, sfxBus, 60); tone('sine', 60 * v, 22, .4 * g, 1.2); burst('highpass', 3800, .7, .08 * g, .4); }
      else if (kind === 'blade') { burst('bandpass', 1500 * v, 1.6, .1 * g, .22, sfxBus, 4200); tone('triangle', 780 * v, 1240, .02 * g, .12); }
      else if (kind === 'stick') { tone('triangle', 260 * v, 90, .1 * g, .2); burst('lowpass', 1200 * v, .8, .1 * g, .18); }
      else if (kind === 'launch') { burst('bandpass', 420 * v, .9, .16 * g, .7, sfxBus, 1600); tone('sawtooth', 70 * v, 140, .06 * g, .6); }
      else if (kind === 'boom') { tone('sine', 58 * v, 20, .55 * g, 1.6); burst('lowpass', 1000 * v, .6, .4 * g, 1.3, sfxBus, 70); burst('bandpass', 2800, .9, .1 * g, .6, sfxBus, 500); }
    },
    novaCharge() { if (!ready) return; tone('sine', 55, 220, .22, 2.9); [196, 207.7, 293.7, 311.1].forEach((f, i) => pad(f, .035, 1.2, 1.4, .4, i * .15, i % 2 ? 'sawtooth' : 'triangle')); burst('highpass', 1800, .6, .08, 2.8, sfxBus, 7000); },
    novaBlast() { if (!ready) return; tone('sine', 70, 22, .7, 3.4); burst('lowpass', 900, .6, .6, 2.8, sfxBus, 60); burst('bandpass', 3200, .8, .12, 1.6, sfxBus, 600); [1046.5, 1318.5, 1568].forEach((f, i) => tone('sine', f, f * .5, .04, 2.2, sfxBus, .25 + i * .07)); }
  };
}
